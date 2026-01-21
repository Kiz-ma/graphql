import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { authService } from '../services/authService';
import type { Message } from '../types/chat.types';

type MessageListener = (message: Message) => void;

interface WebSocketContextType {
    client: Client | null;
    isConnected: boolean;
    unreadCount: number;
    sendMessage: (recipientId: number, content: string) => void;
    markAsRead: (senderId: number) => void;
    disconnectSocket: () => void;
    addMessageListener: (listener: MessageListener) => void;
    removeMessageListener: (listener: MessageListener) => void;
    refreshUnreadCount: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [client, setClient] = useState<Client | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const stompClientRef = useRef<Client | null>(null);
    const listenersRef = useRef<Set<MessageListener>>(new Set());

    const addMessageListener = (listener: MessageListener) => {
        listenersRef.current.add(listener);
    };

    const removeMessageListener = (listener: MessageListener) => {
        listenersRef.current.delete(listener);
    };

    const refreshUnreadCount = async () => {
        const token = authService.getToken();
        if (!token) return;
        try {
            const response = await fetch("http://localhost:9090/api/chat/unread-count", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const count = await response.json();
                setUnreadCount(count);
            }
        } catch (e) {
            console.error("Failed to fetch unread count:", e);
        }
    };

    const disconnectSocket = () => {
        if (stompClientRef.current) {
            console.log('🔌 Manually disconnecting WebSocket...');
            stompClientRef.current.deactivate();
            stompClientRef.current = null;
            setClient(null);
            setIsConnected(false);
        }
    };

    const connectSocket = () => {
        const token = authService.getToken();
        if (!token) {
            console.warn('⚠️ No token found, skipping WebSocket connection');
            return;
        }

        if (stompClientRef.current?.active) {
            console.log('📡 WebSocket already active, deactivating old connection first');
            stompClientRef.current.deactivate();
        }

        console.log('🌐 Initializing WebSocket connection...');
        const stompClient = new Client({
            webSocketFactory: () => {
                const currentToken = authService.getToken();
                const url = `http://localhost:9090/ws?token=${encodeURIComponent(currentToken || '')}`;
                console.log('🌐 Creating SockJS connection to:', url);
                return new SockJS(url);
            },
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            reconnectDelay: 5000,
            debug: () => {
                // console.log('📡 STOMP Debug:', str);
            },
            onConnect: () => {
                console.log('✅ Connected to WebSocket');
                setIsConnected(true);

                // 1. Initial Unread Count
                refreshUnreadCount();

                // 2. Global Message Subscription
                stompClient.subscribe('/user/queue/messages', (message) => {
                    try {
                        const newMessage: Message = JSON.parse(message.body);
                        console.log("📨 Global WebSocket Msg Received:", newMessage);

                        // Update global unread count: if I am NOT the sender, increment
                        const userJson = localStorage.getItem("user");
                        let myId = 0;
                        if (userJson) {
                            const parsed = JSON.parse(userJson);
                            myId = typeof parsed === 'object' ? parsed.id : parsed;
                        }

                        if (newMessage.senderId !== myId) {
                            setUnreadCount(prev => prev + 1);
                        }

                        // Notify all listeners (e.g., ChatPage)
                        listenersRef.current.forEach(listener => listener(newMessage));
                    } catch (err) {
                        console.error("Error processing incoming message in context:", err);
                    }
                });
            },
            onStompError: () => {
                console.error('❌ Broker reported error');
            },
            onWebSocketClose: () => {
                console.warn('⚠️ WebSocket closed');
                setIsConnected(false);
            },
            onDisconnect: () => {
                console.log('🔌 Disconnected from WebSocket');
                setIsConnected(false);
            }
        });

        stompClient.activate();
        stompClientRef.current = stompClient;
        setClient(stompClient);
    };

    useEffect(() => {
        connectSocket();

        // expose globally for login/logout
        (window as any).reconnectSocket = connectSocket;
        (window as any).disconnectSocket = disconnectSocket;

        return () => {
            disconnectSocket();
        };
    }, []);

    const sendMessage = (recipientId: number, content: string) => {
        console.log("📤 WebSocketContext: Sending message to", recipientId);
        if (stompClientRef.current && stompClientRef.current.connected) {
            stompClientRef.current.publish({
                destination: '/app/chat.send',
                body: JSON.stringify({ recipientId, content })
            });
            console.log("✅ Message published to /app/chat.send");
        } else {
            console.error("⚠️ Cannot send message, socket not connected.");
        }
    };

    const markAsRead = (senderId: number) => {
        if (stompClientRef.current && stompClientRef.current.connected) {
            stompClientRef.current.publish({
                destination: '/app/chat.read',
                body: JSON.stringify({ senderId })
            });
            // After marking as read, we might want to refresh the count
            // Or the backend could send a update, for now let's just refresh
            setTimeout(refreshUnreadCount, 500);
        }
    };

    return (
        <WebSocketContext.Provider value={{
            client,
            isConnected,
            unreadCount,
            sendMessage,
            markAsRead,
            disconnectSocket,
            addMessageListener,
            removeMessageListener,
            refreshUnreadCount
        }}>
            {children}
        </WebSocketContext.Provider>
    );
};

export const useWebSocket = () => {
    const context = useContext(WebSocketContext);
    if (!context) {
        throw new Error('useWebSocket must be used within a WebSocketProvider');
    }
    return context;
};
