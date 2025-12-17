// import { createContext, useContext, useEffect, useState } from "react";
// import type { ReactNode } from "react";
// import { io } from "socket.io-client";
// import type { Socket } from "socket.io-client";
// import { authService } from "../services/authService";
//
// interface SocketContextType {
//     socket: Socket | null;
//     isConnected: boolean;
// }
//
// const SocketContext = createContext<SocketContextType>({
//     socket: null,
//     isConnected: false,
// });
//
// export const useSocket = () => {
//     return useContext(SocketContext);
// };
//
// export const SocketProvider = ({ children }: { children: ReactNode}) => {
//     const [socket, setSocket ] = useState<Socket | null>(null);
//     const [isConnected, setIsConnected] = useState(false);
//
//     useEffect(() => {
//         if (!authService.isAuthenticated()) {
//             return;
//         }
//
//         const token = authService.getToken();
//
//         //url needs to be changed later
//         const newSocket =io("http://localhost:3000", {
//             auth: { token},
//             autoConnect: false,
//         });
//     })
// }