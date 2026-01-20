import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { authService } from '../services/authService';

interface WebSocketContextType {
    client: Client | null;
    isConnected: boolean;
    sendMessage: (recipientId: number, content: string) => void;
    markAsRead: (senderId: number) => void;
    disconnectSocket: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [client, setClient] = useState<Client | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const stompClientRef = useRef<Client | null>(null);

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
            debug: (str) => {
                console.log('📡 STOMP Debug:', str);
            },
            onConnect: () => {
                console.log('✅ Connected to WebSocket');
                setIsConnected(true);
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
        }
    };

    return (
        <WebSocketContext.Provider value={{ client, isConnected, sendMessage, markAsRead, disconnectSocket }}>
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
