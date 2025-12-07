import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  profiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    bio: v.optional(v.string()),
    location: v.optional(v.string()),
    website: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    isVerified: v.boolean(),
    totalEarnings: v.number(),
    totalSales: v.number(),
  }).index("by_user", ["userId"]),

  designs: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(), // "residential", "commercial", "interior", "landscape", "concept"
    tags: v.array(v.string()),
    authorId: v.id("users"),
    thumbnailId: v.id("_storage"),
    imageIds: v.array(v.id("_storage")),
    price: v.number(), // in cents
    currency: v.string(),
    downloadCount: v.number(),
    likeCount: v.number(),
    saveCount: v.number(),
    viewCount: v.number(),
    status: v.string(), // "pending", "approved", "rejected"
    isPublic: v.boolean(),
    isFeatured: v.boolean(),
    moderationNotes: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_author", ["authorId"])
    .index("by_status", ["status"])
    .index("by_category", ["category"])
    .index("by_featured", ["isFeatured"])
    .searchIndex("search_designs", {
      searchField: "title",
      filterFields: ["category", "status", "isPublic"]
    }),

  designFiles: defineTable({
    designId: v.id("designs"),
    fileId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
  }).index("by_design", ["designId"]),

  purchases: defineTable({
    buyerId: v.id("users"),
    designId: v.id("designs"),
    amount: v.number(),
    currency: v.string(),
    paymentProvider: v.string(),
    paymentReference: v.string(),
    status: v.string(), // "pending", "completed", "failed", "refunded"
    downloadCount: v.number(),
    maxDownloads: v.number(),
  })
    .index("by_buyer", ["buyerId"])
    .index("by_design", ["designId"])
    .index("by_payment_ref", ["paymentReference"]),

  likes: defineTable({
    userId: v.id("users"),
    designId: v.id("designs"),
  })
    .index("by_user", ["userId"])
    .index("by_design", ["designId"])
    .index("by_user_design", ["userId", "designId"]),

  saves: defineTable({
    userId: v.id("users"),
    designId: v.id("designs"),
  })
    .index("by_user", ["userId"])
    .index("by_design", ["designId"])
    .index("by_user_design", ["userId", "designId"]),

  comments: defineTable({
    userId: v.id("users"),
    designId: v.id("designs"),
    content: v.string(),
    parentId: v.optional(v.id("comments")),
    isDeleted: v.boolean(),
  })
    .index("by_design", ["designId"])
    .index("by_user", ["userId"])
    .index("by_parent", ["parentId"]),

  challenges: defineTable({
    title: v.string(),
    description: v.string(),
    brief: v.string(),
    category: v.string(),
    prize: v.number(),
    currency: v.string(),
    startDate: v.number(),
    endDate: v.number(),
    status: v.string(), // "upcoming", "active", "judging", "completed"
    maxSubmissions: v.number(),
    submissionCount: v.number(),
    winnerId: v.optional(v.id("users")),
    bannerImage: v.optional(v.id("_storage")),
  }).index("by_status", ["status"]),

  submissions: defineTable({
    challengeId: v.id("challenges"),
    userId: v.id("users"),
    designId: v.id("designs"),
    description: v.string(),
    isWinner: v.boolean(),
  })
    .index("by_challenge", ["challengeId"])
    .index("by_user", ["userId"])
    .index("by_challenge_user", ["challengeId", "userId"]),

  wallets: defineTable({
    userId: v.id("users"),
    balance: v.number(),
    currency: v.string(),
    totalEarnings: v.number(),
    pendingEarnings: v.number(),
  }).index("by_user", ["userId"]),

  transactions: defineTable({
    userId: v.id("users"),
    type: v.string(), // "earning", "payout", "refund"
    amount: v.number(),
    currency: v.string(),
    description: v.string(),
    reference: v.string(),
    status: v.string(), // "pending", "completed", "failed"
    relatedId: v.optional(v.string()), // purchase ID, payout ID, etc.
  }).index("by_user", ["userId"]),

  reports: defineTable({
    reporterId: v.id("users"),
    designId: v.id("designs"),
    reason: v.string(),
    description: v.string(),
    status: v.string(), // "pending", "reviewed", "resolved"
    moderatorId: v.optional(v.id("users")),
    moderatorNotes: v.optional(v.string()),
  })
    .index("by_design", ["designId"])
    .index("by_status", ["status"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.string(),
    title: v.string(),
    message: v.string(),
    isRead: v.boolean(),
    relatedId: v.optional(v.string()),
    actionUrl: v.optional(v.string()),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
