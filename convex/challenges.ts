import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
    args: {
        status: v.optional(v.string()), // "active", "completed", "upcoming"
    },
    handler: async (ctx, args) => {
        let challenges;

        // Simplistic fetching. In prod, use index by status.
        if (args.status) {
            challenges = await ctx.db.query("challenges")
                .withIndex("by_status", (q) => q.eq("status", args.status!))
                .order("desc") // sort by creation or end date usually. Schema doesn't have creationTime explicitly indexed for sorting in strict mode easily without custom index, but desc() on index works for recent.
                .collect();
        } else {
            challenges = await ctx.db.query("challenges").order("desc").collect();
        }

        return challenges;
    },
});

export const get = query({
    args: { id: v.id("challenges") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    }
});

export const getSubmissions = query({
    args: { challengeId: v.id("challenges") },
    handler: async (ctx, args) => {
        const submissions = await ctx.db.query("submissions")
            .withIndex("by_challenge", (q) => q.eq("challengeId", args.challengeId))
            .collect();

        // Join with User and Design info
        return await Promise.all(submissions.map(async (sub) => {
            const user = await ctx.db.get(sub.userId);
            const design = await ctx.db.get(sub.designId);
            return { ...sub, user, design };
        }));
    }
});

// Admin helper to seed a challenge (since we don't have admin UI yet)
export const createChallenge = mutation({
    args: {
        title: v.string(),
        description: v.string(),
        brief: v.string(),
        category: v.string(),
        prize: v.number(),
        endDate: v.number(),
        bannerImage: v.optional(v.id("_storage")),
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("challenges", {
            ...args,
            currency: "USD",
            startDate: Date.now(),
            status: "active",
            maxSubmissions: 100,
            submissionCount: 0,
        });
    }
})

export const submit = mutation({
    args: {
        challengeId: v.id("challenges"),
        designId: v.id("designs"),
        description: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthenticated");

        const user = await ctx.db.query("users").filter(q => q.eq(q.field("name"), identity.name)).first();
        if (!user) throw new Error("User not found");

        const challenge = await ctx.db.get(args.challengeId);
        if (!challenge || challenge.status !== "active") throw new Error("Challenge not active");

        // Check if already submitted? (Optional rule)

        await ctx.db.insert("submissions", {
            challengeId: args.challengeId,
            userId: user._id,
            designId: args.designId,
            description: args.description,
            isWinner: false,
        });

        // Update count
        await ctx.db.patch(args.challengeId, {
            submissionCount: (challenge.submissionCount || 0) + 1
        });
    }
});
