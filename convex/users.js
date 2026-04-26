import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

// Create or update user
export const createOrUpdateUser = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        picture: v.string(),
        uid: v.string(),
    },
    handler: async (ctx, args) => {
        // Check if user already exists
        const existingUser = await ctx.db
            .query('users')
            .filter(q => q.eq(q.field('uid'), args.uid))
            .first();

        if (existingUser) {
            // Update existing user
            await ctx.db.patch(existingUser._id, {
                name: args.name,
                email: args.email,
                picture: args.picture,
                lastLogin: Date.now(),
                isActive: true
            });
            return existingUser._id;
        } else {
            // Create new user
            const userId = await ctx.db.insert('users', {
                name: args.name,
                email: args.email,
                picture: args.picture,
                uid: args.uid,
                createdAt: Date.now(),
                lastLogin: Date.now(),
                isActive: true
            });
            return userId;
        }
    }
});

// Get user by ID
export const getUser = query({
    args: { userId: v.id('users') },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.userId);
    }
});

// Get user by UID
export const getUserByUid = query({
    args: { uid: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query('users')
            .filter(q => q.eq(q.field('uid'), args.uid))
            .first();
    }
});

// Get all users (for sharing)
export const getAllUsers = query({
    handler: async (ctx) => {
        return await ctx.db.query('users').collect();
    }
});

// Update user profile
export const updateUserProfile = mutation({
    args: {
        userId: v.id('users'),
        name: v.optional(v.string()),
        picture: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const updateData = {};
        if (args.name) updateData.name = args.name;
        if (args.picture) updateData.picture = args.picture;
        
        await ctx.db.patch(args.userId, updateData);
    }
}); 