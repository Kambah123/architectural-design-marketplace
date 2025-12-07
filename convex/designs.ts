import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    limit: v.optional(v.number()),
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    minPrice: v.optional(v.number()),
    maxPrice: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let designs;

    if (args.search) {
      designs = await ctx.db
        .query("designs")
        .withSearchIndex("search_designs", (q) =>
          q.search("title", args.search!)
        )
        .take(args.limit || 50);
    }
    else if (args.category && args.category !== "all") {
      designs = await ctx.db
        .query("designs")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .take(args.limit || 50);
    }
    else {
      designs = await ctx.db
        .query("designs")
        .order("desc")
        .take(args.limit || 50);
    }

    let filteredDesigns = designs;

    if (args.category && args.category !== "all" && args.search) {
      filteredDesigns = filteredDesigns.filter(d => d.category === args.category);
    }

    if (args.minPrice !== undefined) {
      filteredDesigns = filteredDesigns.filter(d => d.price >= args.minPrice!);
    }
    if (args.maxPrice !== undefined && args.maxPrice > 0) {
      filteredDesigns = filteredDesigns.filter(d => d.price <= args.maxPrice!);
    }

    return await Promise.all(
      filteredDesigns.map(async (design) => {
        const author = await ctx.db.get(design.authorId);
        return { ...design, author };
      })
    );
  },
});

export const get = query({
  args: { id: v.id("designs") },
  handler: async (ctx, args) => {
    const design = await ctx.db.get(args.id);
    if (!design) return null;
    const author = await ctx.db.get(design.authorId);

    // Check if current user has purchased
    const identity = await ctx.auth.getUserIdentity();
    let hasPurchased = false;

    if (identity) {
      const user = await ctx.db.query("users")
        .withIndex("email", (q) => q.eq("email", identity.email!))
        .first();

      if (user) {
        // Check purchases table
        const purchase = await ctx.db.query("purchases")
          .withIndex("by_payment_ref") // optimization: use proper index if available or filtering
          .filter(q =>
            q.and(
              q.eq(q.field("buyerId"), user._id),
              q.eq(q.field("designId"), design._id),
              q.eq(q.field("status"), "completed")
            )
          )
          .first();

        if (purchase) hasPurchased = true;

        // Also author owns their design
        if (user._id === design.authorId) hasPurchased = true;
      }
    }

    return { ...design, author, hasPurchased };
  }
});

export const generateUploadUrl = mutation(async (ctx) => {
  return await ctx.storage.generateUploadUrl();
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    category: v.string(),
    price: v.number(),
    thumbnailId: v.id("_storage"),
    imageIds: v.array(v.id("_storage")),
    tags: v.array(v.string())
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    let authorId;

    if (!identity) {
      const firstUser = await ctx.db.query("users").first();
      if (firstUser) {
        authorId = firstUser._id;
      } else {
        authorId = await ctx.db.insert("users", {
          name: "Demo Architect",
        });
      }
    } else {
      const user = await ctx.db.query("users").first();
      if (user) authorId = user._id;
      else {
        authorId = await ctx.db.insert("users", {
          name: identity.name || "User",
        });
      }
    }

    const designId = await ctx.db.insert("designs", {
      title: args.title,
      description: args.description,
      category: args.category,
      price: args.price,
      thumbnailId: args.thumbnailId,
      imageIds: args.imageIds,
      tags: args.tags,
      authorId: authorId,
      status: "approved",
      isPublic: true,
      isFeatured: false,
      downloadCount: 0,
      likeCount: 0,
      saveCount: 0,
      viewCount: 0,
      currency: "USD",
      createdAt: Date.now(),
    });

    return designId;
  },
});
