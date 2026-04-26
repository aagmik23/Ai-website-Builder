"use client"
import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'next/navigation';
import { Folder, Share2, Calendar, User, Search, Filter } from 'lucide-react';

const HistoryPage = () => {
    const { currentUser, isAuthenticated } = useUser();
    const router = useRouter();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');

    const userWorkspaces = useQuery(api.workspace.GetUserWorkspaces, 
        currentUser?._id ? { userId: currentUser._id } : 'skip'
    );

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-4">Authentication Required</h2>
                    <p className="text-gray-400">Please sign in to view your project history.</p>
                </div>
            </div>
        );
    }

    const filteredWorkspaces = () => {
        if (!userWorkspaces) return { created: [], shared: [] };
        
        const allWorkspaces = [
            ...userWorkspaces.created.map(w => ({ ...w, type: 'created' })),
            ...userWorkspaces.shared.map(w => ({ ...w, type: 'shared' }))
        ];

        let filtered = allWorkspaces;

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(w => 
                w.projectName?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by type
        if (filterType !== 'all') {
            filtered = filtered.filter(w => w.type === filterType);
        }

        return {
            created: filtered.filter(w => w.type === 'created'),
            shared: filtered.filter(w => w.type === 'shared')
        };
    };

    const workspaces = filteredWorkspaces();

    return (
        <div className="min-h-screen bg-gray-950 relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]">
                <div className="absolute left-1/2 top-0 h-[500px] w-[1000px] -translate-x-1/2 bg-[radial-gradient(circle_400px_at_50%_300px,#3b82f625,transparent)]" />
            </div>

            <div className="relative z-10 p-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold text-white mb-2">Project History</h1>
                        <p className="text-gray-400">Manage and access your AI-generated projects</p>
                    </div>

                    {/* Search and Filter */}
                    <div className="flex gap-4 mb-8">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search projects..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:border-electric-blue-500 focus:ring-0 outline-none"
                            />
                        </div>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-white focus:border-electric-blue-500 focus:ring-0 outline-none"
                        >
                            <option value="all">All Projects</option>
                            <option value="created">Created by me</option>
                            <option value="shared">Shared with me</option>
                        </select>
                    </div>

                    {/* Projects Grid */}
                    <div className="grid gap-6">
                        {/* Created Projects */}
                        {workspaces.created.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                                    <Folder className="h-5 w-5" />
                                    My Projects ({workspaces.created.length})
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {workspaces.created.map((workspace) => (
                                        <div key={workspace._id} className="p-6 bg-gray-900/50 border border-gray-700 rounded-xl hover:border-electric-blue-500/50 transition-all duration-300">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-semibold text-white">
                                                    {workspace.projectName || 'Untitled Project'}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                                    <Calendar className="h-4 w-4" />
                                                    {new Date(workspace.lastModified).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => router.push(`/workspace/${workspace._id}`)}
                                                    className="flex-1 px-4 py-2 bg-electric-blue-500 text-white rounded-lg hover:bg-electric-blue-600 transition-colors"
                                                >
                                                    Open Project
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Shared Projects */}
                        {workspaces.shared.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                                    <Share2 className="h-5 w-5" />
                                    Shared With Me ({workspaces.shared.length})
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {workspaces.shared.map((workspace) => (
                                        <div key={workspace._id} className="p-6 bg-gray-900/50 border border-gray-700 rounded-xl">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-lg font-semibold text-white">
                                                    {workspace.projectName || 'Untitled Project'}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                                    <User className="h-4 w-4" />
                                                    Shared by: {workspace.createdBy}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => router.push(`/workspace/${workspace._id}`)}
                                                    className="flex-1 px-4 py-2 bg-electric-blue-500 text-white rounded-lg hover:bg-electric-blue-600 transition-colors"
                                                >
                                                    Open Project
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Empty State */}
                        {workspaces.created.length === 0 && workspaces.shared.length === 0 && (
                            <div className="text-center py-12">
                                <Folder className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-white mb-2">No projects found</h3>
                                <p className="text-gray-400 mb-4">
                                    {searchTerm ? 'No projects match your search criteria.' : 'Start by creating your first AI-generated project.'}
                                </p>
                                <button
                                    onClick={() => router.push('/')}
                                    className="px-6 py-3 bg-electric-blue-500 text-white rounded-lg hover:bg-electric-blue-600 transition-colors"
                                >
                                    Create New Project
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HistoryPage;