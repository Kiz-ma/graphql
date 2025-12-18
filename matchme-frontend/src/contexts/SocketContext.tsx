import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { authService } from "../services/authService";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

useEffect(() => {
    console.log('SocketProvider mounted!');
    
    if (!authService.isAuthenticated()) {
        console.log("User is NOT authenticated, skip socket connection");
        return;
    }
    
    console.log("🔌 Attempting to connect socket...");
    const token = authService.getToken();
    const userId = authService.getUserId();
    
    console.log("🎫 Token:", token);
    console.log("👤 User ID:", userId);

    if (!userId) {
        console.error("NO userId found in localStorage!");
        return;
    }

    // Socket connect - Send BOTH token and userId

    const newSocket = io("http://localhost:3001", {
        auth: { 
            token,
            userId
        },
        autoConnect: true,
        reconnection: true, 
        reconnectionAttempts: 5, 
        reconnectionDelay: 1000, 
        reconnectionDelayMax: 5000, 
        timeout: 10000, 
    });

    // Listen for successful connection
    newSocket.on("connect", () => {
      console.log("Socket connected!!!", newSocket.id);
      setIsConnected(true);
    });

    // Listen for disconnection
    newSocket.on("disconnect", () => {
      console.log("Socket DISCONNECTED", newSocket.id);
      setIsConnected(false);
    });

    // Listen for connection error
    newSocket.on("connect_error", (error: Error) => {
      console.log("SOCKET CONNECTION ERROR:", error.message);
    });

    // Save socket state
    setSocket(newSocket);

    // Clean up when component unmounts
    return () => {
      console.log("Cleaning up socket connection");
      newSocket.close();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
