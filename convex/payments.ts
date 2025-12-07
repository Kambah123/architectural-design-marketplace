import { v } from "convex/values";
import { action, mutation, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

// 1. Action: Verify with Flutterwave (External API)
export const verifyTransaction = action({
    args: {
        transactionId: v.string(), // Flutterwave returns this
        designId: v.id("designs"),
    },
    handler: async (ctx, args) => {
        // In a real app, use process.env.FLUTTERWAVE_SECRET_KEY
        // For now, we mock verification if no key is present to allow testing
        const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;

        let status = "success";
        let amount = 0;
        let currency = "NGN";

        if (secretKey) {
            try {
                const response = await fetch(`https://api.flutterwave.com/v3/transactions/${args.transactionId}/verify`, {
                    headers: {
                        Authorization: `Bearer ${secretKey}`,
                        "Content-Type": "application/json",
                    },
                });
                const data = await response.json();
                if (data.status !== "success") {
                    throw new Error("Payment verification failed at Flutterwave");
                }
                status = data.data.status; // "successful"
                amount = data.data.amount;
                currency = data.data.currency;
            } catch (err) {
                console.error("Flutterwave verification error", err);
                throw new Error("Could not verify payment");
            }
        } else {
            console.warn("Using MOCK verification (No FLUTTERWAVE_SECRET_KEY set)");
            // Mock success for development functionality
            status = "successful";
            // We would ideally fetch the design price to verify amount, but for mock we assume match
        }

        if (status === "successful") {
            await ctx.runMutation(internal.payments.processPurchase, {
                paymentReference: args.transactionId,
                designId: args.designId,
                amount: amount,
                currency: currency,
                provider: "flutterwave"
            });
            return { success: true };
        }

        return { success: false };
    },
});

// 2. Mutation: Record Purchase & Split Funds (Internal)
export const processPurchase = internalMutation({
    args: {
        paymentReference: v.string(),
        designId: v.id("designs"),
        amount: v.number(),
        currency: v.string(),
        provider: v.string()
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated");

        const user = await ctx.db.query("users")
            .withIndex("email", (q) => q.eq("email", identity.email!))
            .first();

        if (!user) throw new Error("User not found");

        const design = await ctx.db.get(args.designId);
        if (!design) throw new Error("Design not found");

        // Check if duplicate
        const existing = await ctx.db.query("purchases")
            .withIndex("by_payment_ref", (q) => q.eq("paymentReference", args.paymentReference))
            .first();

        if (existing) return; // Already processed

        // 1. Record Purchase
        await ctx.db.insert("purchases", {
            buyerId: user._id,
            designId: args.designId,
            amount: args.amount,
            currency: args.currency,
            paymentProvider: args.provider,
            paymentReference: args.paymentReference,
            status: "completed",
            downloadCount: 0,
            maxDownloads: 5
        });

        // 2. Calculate Split (80% Author / 20% Platform)
        // Note: Amount usually comes in minor units or whole? Flutterwave creates NGN raw (e.g. 5000)
        // We treat wallet as raw amount for now.
        const authorShare = args.amount * 0.8;
        // const platformShare = args.amount * 0.2; 

        // 3. Update Author Wallet
        const existingWallet = await ctx.db.query("wallets")
            .withIndex("by_user", (q) => q.eq("userId", design.authorId))
            .first();

        if (existingWallet) {
            await ctx.db.patch(existingWallet._id, {
                balance: existingWallet.balance + authorShare,
                totalEarnings: existingWallet.totalEarnings + authorShare
            });
        } else {
            await ctx.db.insert("wallets", {
                userId: design.authorId,
                balance: authorShare,
                currency: args.currency,
                totalEarnings: authorShare,
                pendingEarnings: 0
            });
        }

        // 4. Record Transaction for Author
        await ctx.db.insert("transactions", {
            userId: design.authorId,
            type: "earning",
            amount: authorShare,
            currency: args.currency,
            description: `Sale of "${design.title}"`,
            reference: args.paymentReference,
            status: "completed",
            relatedId: design._id
        });
    }
});
