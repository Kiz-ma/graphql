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

export const SocketProvider = ({ children }: { children: ReactNode}) => {
    const [socket, setSocket ] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    //Only connests if a user is authenticated.
    useEffect(() => {
        if (!authService.isAuthenticated()) {
            console.log("user is not authenticated, skip socket connection");
            return;
        }

        console.log("")
        const token = authService.getToken();
        console.log("token: ", token);

        //Socket connect (url needs to be changed later!)
        const newSocket = io("http://localhost:3001", {
          auth: { token },
          autoConnect: true,
          reconnection: true, 
          reconnectionAttempts: 5, 
          reconnectionDelay: 1000, 
          reconnectionDelayMax: 5000, 
          timeout: 10000, 
        });

        //listen for successful connection
        newSocket.on('connect', () => {
            console.log("!!!Socket connected!!!", newSocket.id);
            setIsConnected(true);
        });

        //listen for disconnection
        newSocket.on('disconnect', () => {
            console.log("!X! Socket DISCONNECTED !X!", newSocket.id);
            setIsConnected(false);
        });

        //listen for connnection error 
        newSocket.on("connect_error", (error: Error ) => {
            console.log("🚨 Socket connection error:", error.message);
        });
        
        
        //save socket state
        setSocket(newSocket);

        //clean up when component unmounts
        return () => {
            console.log("cleaning up socket connection")
            newSocket.close();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};