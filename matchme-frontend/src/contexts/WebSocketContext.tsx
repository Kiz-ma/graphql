import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { authService } from '../services/authService';

interface WebSocketContextType {
    client: Client | null;
    isConnected: boolean;
    sendMessage: (recipientId: number, content: string) => void;
    markAsRead: (senderId: number) => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [client, setClient] = useState<Client | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const stompClientRef = useRef<Client | null>(null);

    useEffect(() => {
        const token = authService.getToken();
        if (!token) return;

        // Create SockJS client
        // Reconnect function to be called after login/register when token changes
        const reconnectSocket = () => {
            if (stompClientRef.current) { // Use stompClientRef.current instead of client state
                stompClientRef.current.deactivate();
                // Re-initialize the client with the new token if necessary, or just reactivate
                // For simplicity, just reactivating here. A more robust solution might re-create the client.
                const newToken = authService.getToken(); // Get potentially new token
                if (newToken) {
                    stompClientRef.current.connectHeaders = { Authorization: `Bearer ${newToken}` };
                }
                stompClientRef.current.activate();
            } else {
                // If client doesn't exist, create a new one
                const newStompClient = new Client({
                    webSocketFactory: () => new SockJS(`http://localhost:9090/ws?token=${encodeURIComponent(token)}`),
                    connectHeaders: {
                        Authorization: `Bearer ${token}`
                    },
                    reconnectDelay: 5000,
                    onConnect: () => {
                        console.log('✅ Connected to WebSocket');
                        setIsConnected(true);
                    },
                    onStompError: (frame) => {
                        console.error('❌ Broker reported error: ' + frame.headers['message']);
                        console.error('Additional details: ' + frame.body);
                    },
                    onDisconnect: () => {
                        console.log('Disconnected from WebSocket');
                        setIsConnected(false);
                    }
                });
                newStompClient.activate();
                stompClientRef.current = newStompClient;
                setClient(newStompClient);
            }
        };
        // expose globally for login component
        (window as any).reconnectSocket = reconnectSocket;

        // Note: For Stomp 5+, allow using factory 
        const stompClient = new Client({
            webSocketFactory: () => {
                const url = `http://localhost:9090/ws?token=${encodeURIComponent(token)}`;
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
            onConnect: (frame) => {
                console.log('✅ Connected to WebSocket. Transport:', stompClient.webSocket?.binaryType || 'unknown');
                console.log('Full connect frame:', frame);
                setIsConnected(true);
            },
            onStompError: (frame) => {
                console.error('❌ Broker reported error: ' + frame.headers['message']);
                console.debug('Additional details: ' + frame.body);
            },
            onWebSocketClose: (evt) => {
                console.warn('⚠️ WebSocket closed:', evt);
                setIsConnected(false);
            },
            onWebSocketError: (evt) => {
                console.error('🚫 WebSocket error observed:', evt);
            },
            onDisconnect: () => {
                console.log('🔌 Disconnected from WebSocket');
                setIsConnected(false);
            }
        });

        stompClient.activate();
        stompClientRef.current = stompClient;
        setClient(stompClient);

        return () => {
            if (stompClient.active) {
                stompClient.deactivate();
            }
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
            console.error("⚠️ Cannot send message, socket not connected. Ref:", stompClientRef.current);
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
        <WebSocketContext.Provider value={{ client, isConnected, sendMessage, markAsRead }}>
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
