"use client"
import { createContext, useContext, useState } from "react";

export const MessagesContext = createContext();

export const useMessages = () => {
    const context = useContext(MessagesContext);
    if (!context) {
        throw new Error('useMessages must be used within a MessagesProvider');
    }
    return context;
};

export const MessagesProvider = ({ children }) => {
    const [messages, setMessages] = useState([]);

    const value = {
        messages,
        setMessages
    };

    return (
        <MessagesContext.Provider value={value}>
            {children}
        </MessagesContext.Provider>
    );
};