"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';

export const UserContext = createContext();

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

export const UserProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const createOrUpdateUser = useMutation(api.users.createOrUpdateUser);
    const getUserByUid = useQuery(api.users.getUserByUid, 
        currentUser?.uid ? { uid: currentUser.uid } : 'skip'
    );

    // Mock authentication for now (you can integrate with Firebase, Auth0, etc.)
    const signIn = async (userData) => {
        try {
            setIsLoading(true);
            
            // Create or update user in database
            const userId = await createOrUpdateUser({
                name: userData.name,
                email: userData.email,
                picture: userData.picture,
                uid: userData.uid
            });
            
            setCurrentUser({
                ...userData,
                _id: userId
            });
            
            // Store in localStorage
            localStorage.setItem('user', JSON.stringify({
                ...userData,
                _id: userId
            }));
            
        } catch (error) {
            console.error('Sign in error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const signOut = () => {
        setCurrentUser(null);
        localStorage.removeItem('user');
    };

    const signInWithGoogle = async () => {
        // Mock Google sign-in with consistent user ID
        const mockUser = {
            name: 'John Doe',
            email: 'john@example.com',
            picture: 'https://via.placeholder.com/150',
            uid: 'google_user_123' // Fixed ID for consistency
        };
        
        await signIn(mockUser);
    };

    const signInWithEmail = async (email, password) => {
        // Mock email sign-in with consistent user ID based on email
        const mockUser = {
            name: email.split('@')[0],
            email: email,
            picture: 'https://via.placeholder.com/150',
            uid: `email_${email.replace('@', '_').replace('.', '_')}` // Consistent ID based on email
        };
        
        await signIn(mockUser);
    };

    // Add a second test user for sharing
    const signInAsTestUser = async () => {
        const mockUser = {
            name: 'Jane Smith',
            email: 'jane@example.com',
            picture: 'https://via.placeholder.com/150',
            uid: 'test_user_456'
        };
        
        await signIn(mockUser);
    };

    // Check for existing user on app load
    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setCurrentUser(JSON.parse(savedUser));
        }
        setIsLoading(false);
    }, []);

    const value = {
        currentUser,
        isLoading,
        signIn,
        signOut,
        signInWithGoogle,
        signInWithEmail,
        signInAsTestUser,
        isAuthenticated: !!currentUser
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
}; 