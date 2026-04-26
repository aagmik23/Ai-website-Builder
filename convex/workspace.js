import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const CreateWorkspace = mutation({
    args:{
        messages:v.any(),
        projectName: v.optional(v.string()),
        createdBy: v.id('users'),
    },
    handler:async(ctx,args)=>{
        const workspaceId = await ctx.db.insert('workspace',{
            messages:args.messages,
            projectName: args.projectName || 'Untitled Project',
            createdAt: Date.now(),
            lastModified: Date.now(),
            createdBy: args.createdBy,
            isPublic: false,
            isBookmarked: false
        });
        return workspaceId;
    }
})

export const GetWorkspace = query({ 
    args:{
        workspaceId:v.id('workspace'),
        userId: v.optional(v.id('users'))
    },
    handler:async(ctx,args)=>{
        const result = await ctx.db.get(args.workspaceId);
        
        // Check if user has access to this workspace
        if (result && args.userId) {
            const hasAccess = result.createdBy === args.userId || 
                            result.isPublic || 
                            (result.sharedWith && result.sharedWith.includes(args.userId));
            
            if (!hasAccess) {
                throw new Error('Access denied');
            }
        }
        
        return result;
    }
})

export const GetUserWorkspaces = query({
    args: {
        userId: v.id('users')
    },
    handler: async (ctx, args) => {
        // Get workspaces created by user
        const createdWorkspaces = await ctx.db
            .query('workspace')
            .filter(q => q.eq(q.field('createdBy'), args.userId))
            .collect();
            
        // Get workspaces shared with user
        const sharedWorkspaces = await ctx.db
            .query('workspace')
            .filter(q => q.and(
                q.neq(q.field('createdBy'), args.userId),
                q.or(
                    q.eq(q.field('isPublic'), true),
                    q.and(
                        q.neq(q.field('sharedWith'), undefined),
                        q.eq(q.field('sharedWith'), args.userId)
                    )
                )
            ))
            .collect();
            
        return {
            created: createdWorkspaces.map(w => ({
                ...w,
                projectName: w.projectName || 'Untitled Project',
                createdAt: w.createdAt || Date.now(),
                lastModified: w.lastModified || w.createdAt || Date.now(),
                isBookmarked: w.isBookmarked || false
            })),
            shared: sharedWorkspaces.map(w => ({
                ...w,
                projectName: w.projectName || 'Untitled Project',
                createdAt: w.createdAt || Date.now(),
                lastModified: w.lastModified || w.createdAt || Date.now(),
                isBookmarked: w.isBookmarked || false
            }))
        };
    }
})

export const UpdateWorkspace = mutation({
    args:{
        workspaceId:v.id('workspace'),
        messages:v.any(),
        userId: v.id('users')
    },
    handler:async(ctx,args)=>{
        const workspace = await ctx.db.get(args.workspaceId);
        
        // Check permissions
        if (workspace.createdBy !== args.userId && 
            (!workspace.sharedWith || !workspace.sharedWith.includes(args.userId))) {
            throw new Error('Permission denied');
        }
        
        const result=await ctx.db.patch(args.workspaceId,{
            messages:args.messages,
            lastModified: Date.now()
        });
        return result;
    }
})

export const UpdateFiles = mutation({
    args:{
        workspaceId:v.id('workspace'),
        files:v.any(),
        userId: v.id('users')
    },
    handler:async(ctx,args)=>{
        const workspace = await ctx.db.get(args.workspaceId);
        
        // Check permissions
        if (workspace.createdBy !== args.userId && 
            (!workspace.sharedWith || !workspace.sharedWith.includes(args.userId))) {
            throw new Error('Permission denied');
        }
        
        const result=await ctx.db.patch(args.workspaceId,{
            fileData:args.files,
            lastModified: Date.now()
        });
        return result;
    }
})

export const ShareWorkspace = mutation({
    args: {
        workspaceId: v.id('workspace'),
        sharedWithUserId: v.id('users'),
        permission: v.string(), // 'read', 'write', 'admin'
        sharedByUserId: v.id('users')
    },
    handler: async (ctx, args) => {
        const workspace = await ctx.db.get(args.workspaceId);
        
        // Only workspace creator can share
        if (workspace.createdBy !== args.sharedByUserId) {
            throw new Error('Only workspace creator can share');
        }
        
        // Add to sharedWith array
        const currentSharedWith = workspace.sharedWith || [];
        if (!currentSharedWith.includes(args.sharedWithUserId)) {
            await ctx.db.patch(args.workspaceId, {
                sharedWith: [...currentSharedWith, args.sharedWithUserId]
            });
        }
        
        // Create share record
        await ctx.db.insert('projectShares', {
            workspaceId: args.workspaceId,
            sharedBy: args.sharedByUserId,
            sharedWith: args.sharedWithUserId,
            permission: args.permission,
            sharedAt: Date.now()
        });
    }
})

export const UnshareWorkspace = mutation({
    args: {
        workspaceId: v.id('workspace'),
        sharedWithUserId: v.id('users'),
        sharedByUserId: v.id('users')
    },
    handler: async (ctx, args) => {
        const workspace = await ctx.db.get(args.workspaceId);
        
        // Only workspace creator can unshare
        if (workspace.createdBy !== args.sharedByUserId) {
            throw new Error('Only workspace creator can unshare');
        }
        
        // Remove from sharedWith array
        const currentSharedWith = workspace.sharedWith || [];
        const updatedSharedWith = currentSharedWith.filter(id => id !== args.sharedWithUserId);
        
        await ctx.db.patch(args.workspaceId, {
            sharedWith: updatedSharedWith
        });
    }
})

export const UpdateProjectName = mutation({
    args: {
        workspaceId: v.id('workspace'),
        projectName: v.string(),
        userId: v.id('users')
    },
    handler: async (ctx, args) => {
        const workspace = await ctx.db.get(args.workspaceId);
        
        // Only workspace creator can rename
        if (workspace.createdBy !== args.userId) {
            throw new Error('Only workspace creator can rename');
        }
        
        await ctx.db.patch(args.workspaceId, {
            projectName: args.projectName,
            lastModified: Date.now()
        });
    }
})

export const ToggleBookmark = mutation({
    args: {
        workspaceId: v.id('workspace'),
        userId: v.id('users')
    },
    handler: async (ctx, args) => {
        const workspace = await ctx.db.get(args.workspaceId);
        const hasAccess = workspace.createdBy === args.userId || 
                         workspace.isPublic || 
                         (workspace.sharedWith && workspace.sharedWith.includes(args.userId));
        
        if (!hasAccess) {
            throw new Error('Access denied');
        }
        
        await ctx.db.patch(args.workspaceId, {
            isBookmarked: !workspace.isBookmarked
        });
    }
})

