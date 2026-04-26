"use client"
import React, { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { 
    User, 
    LogOut, 
    Settings, 
    Folder, 
    Share2, 
    Users, 
    Bookmark,
    Plus,
    Search,
    Filter
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const UserProfile = ({ isOpen, onClose }) => {
    const { currentUser, isAuthenticated } = useUser();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('projects');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');

    const userWorkspaces = useQuery(api.workspace.GetUserWorkspaces, 
        currentUser?._id ? { userId: currentUser._id } : 'skip'
    );

    const allUsers = useQuery(api.users.getAllUsers);
    const shareWorkspace = useMutation(api.workspace.ShareWorkspace);
    const toggleBookmark = useMutation(api.workspace.ToggleBookmark);

    const [selectedWorkspace, setSelectedWorkspace] = useState(null);
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState('');
    const [sharePermission, setSharePermission] = useState('read');

    if (!isOpen || !currentUser) return null;

    const handleShare = async () => {
        if (!selectedWorkspace || !selectedUser) return;
        
        try {
            await shareWorkspace({
                workspaceId: selectedWorkspace._id,
                sharedWithUserId: selectedUser,
                permission: sharePermission,
                sharedByUserId: currentUser._id
            });
            setShareModalOpen(false);
            setSelectedWorkspace(null);
            setSelectedUser('');
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    const handleBookmark = async (workspaceId) => {
        try {
            await toggleBookmark({
                workspaceId,
                userId: currentUser._id
            });
        } catch (error) {
            console.error('Bookmark error:', error);
        }
    };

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

    // Get user name by ID
    const getUserName = (userId) => {
        if (!allUsers) return 'Unknown User';
        const user = allUsers.find(u => u._id === userId);
        return user ? user.name : 'Unknown User';
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-6 w-full max-w-4xl h-[80vh] border border-electric-blue-500/30">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <img 
                            src={currentUser.picture} 
                            alt={currentUser.name}
                            className="w-12 h-12 rounded-full"
                        />
                        <div>
                            <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
                            <p className="text-gray-400">{currentUser.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <LogOut className="h-6 w-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setActiveTab('projects')}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                            activeTab === 'projects' 
                                ? 'bg-electric-blue-500 text-white' 
                                : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        <Folder className="h-4 w-4 inline mr-2" />
                        My Projects ({workspaces.created.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('shared')}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                            activeTab === 'shared' 
                                ? 'bg-electric-blue-500 text-white' 
                                : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        <Share2 className="h-4 w-4 inline mr-2" />
                        Shared With Me ({workspaces.shared.length})
                    </button>
                </div>

                {/* Search and Filter */}
                <div className="flex gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:border-electric-blue-500 focus:ring-0 outline-none"
                        />
                    </div>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:border-electric-blue-500 focus:ring-0 outline-none"
                    >
                        <option value="all">All Projects</option>
                        <option value="created">Created by me</option>
                        <option value="shared">Shared with me</option>
                    </select>
                </div>

                {/* Projects List */}
                <div className="flex-1 overflow-y-auto">
                    <div className="grid gap-4">
                        {activeTab === 'projects' && workspaces.created.map((workspace) => (
                            <div key={workspace._id} className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg hover:border-electric-blue-500/50 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-white mb-2">
                                            {workspace.projectName || 'Untitled Project'}
                                        </h3>
                                        <p className="text-gray-400 text-sm mb-2">
                                            Last modified: {new Date(workspace.lastModified || workspace.createdAt).toLocaleDateString()}
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => router.push(`/workspace/${workspace._id}`)}
                                                className="px-3 py-1 bg-electric-blue-500 text-white rounded text-sm hover:bg-electric-blue-600 transition-colors"
                                            >
                                                Open
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedWorkspace(workspace);
                                                    setShareModalOpen(true);
                                                }}
                                                className="px-3 py-1 bg-gray-700 text-white rounded text-sm hover:bg-gray-600 transition-colors"
                                            >
                                                Share
                                            </button>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleBookmark(workspace._id)}
                                        className={`p-2 rounded ${
                                            workspace.isBookmarked 
                                                ? 'text-yellow-400' 
                                                : 'text-gray-400 hover:text-yellow-400'
                                        }`}
                                    >
                                        <Bookmark className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {activeTab === 'shared' && workspaces.shared.map((workspace) => (
                            <div key={workspace._id} className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-white mb-2">
                                            {workspace.projectName || 'Untitled Project'}
                                        </h3>
                                        <p className="text-gray-400 text-sm mb-2">
                                            Shared by: {getUserName(workspace.createdBy)}
                                        </p>
                                        <button
                                            onClick={() => router.push(`/workspace/${workspace._id}`)}
                                            className="px-3 py-1 bg-electric-blue-500 text-white rounded text-sm hover:bg-electric-blue-600 transition-colors"
                                        >
                                            Open
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty State */}
                        {((activeTab === 'projects' && workspaces.created.length === 0) || 
                          (activeTab === 'shared' && workspaces.shared.length === 0)) && (
                            <div className="text-center py-8">
                                <Folder className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-white mb-2">
                                    {activeTab === 'projects' ? 'No projects yet' : 'No shared projects'}
                                </h3>
                                <p className="text-gray-400">
                                    {activeTab === 'projects' 
                                        ? 'Create your first AI-generated project!' 
                                        : 'Projects shared with you will appear here.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Share Modal */}
                {shareModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
                        <div className="bg-gray-900 rounded-xl p-6 w-full max-w-md border border-electric-blue-500/30">
                            <h3 className="text-xl font-bold text-white mb-4">Share Project</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Select User
                                    </label>
                                    <select
                                        value={selectedUser}
                                        onChange={(e) => setSelectedUser(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-electric-blue-500 focus:ring-0 outline-none"
                                    >
                                        <option value="">Choose a user...</option>
                                        {allUsers?.filter(user => user._id !== currentUser._id).map(user => (
                                            <option key={user._id} value={user._id}>
                                                {user.name} ({user.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Permission
                                    </label>
                                    <select
                                        value={sharePermission}
                                        onChange={(e) => setSharePermission(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-electric-blue-500 focus:ring-0 outline-none"
                                    >
                                        <option value="read">Read Only</option>
                                        <option value="write">Read & Write</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleShare}
                                        className="flex-1 px-4 py-2 bg-electric-blue-500 text-white rounded-lg hover:bg-electric-blue-600 transition-colors"
                                    >
                                        Share
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShareModalOpen(false);
                                            setSelectedUser('');
                                        }}
                                        className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserProfile; 