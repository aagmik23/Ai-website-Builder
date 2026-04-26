import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
    users: defineTable({
        name: v.string(),
        email: v.string(),
        picture: v.string(),
        uid: v.string(),
        createdAt: v.number(),
        lastLogin: v.number(),
        isActive: v.boolean()
    }),
    workspace: defineTable({
        messages: v.any(),
        fileData: v.optional(v.any()),
        projectName: v.optional(v.string()),
        createdAt: v.optional(v.number()),
        lastModified: v.optional(v.number()),
        isBookmarked: v.optional(v.boolean()),
        createdBy: v.optional(v.id('users')),
        sharedWith: v.optional(v.array(v.id('users'))),
        isPublic: v.optional(v.boolean())
    }),
    projectShares: defineTable({
        workspaceId: v.id('workspace'),
        sharedBy: v.id('users'),
        sharedWith: v.id('users'),
        permission: v.string(), // 'read', 'write', 'admin'
        sharedAt: v.number()
    })
});