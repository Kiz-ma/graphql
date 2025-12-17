import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";

interface AuthenticatedSocket extends Socket {
  userId?: number;
  username?: string;
}

interface JWTPayload {
  userId: number;
  username: string;
  email: string;
}

// Store online users (userId -> socketId)
const onlineUsers = new Map<number, string>();

export function setupSocketHandlers(io: Server) {
  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      console.log("❌ Connection rejected: No token provided");
      return next(new Error("Authentication error: No token"));
    }

    try {
      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;

      // Attach user info to socket
      socket.userId = decoded.userId;
      socket.username = decoded.username;

      console.log(
        `✅ User authenticated: ${decoded.username} (ID: ${decoded.userId})`
      );
      next();
    } catch (err) {
      console.log("❌ Connection rejected: Invalid token");
      return next(new Error("Authentication error: Invalid token"));
    }
  });

  // Connection event
  io.on("connection", (socket: AuthenticatedSocket) => {
    console.log(`🔗 User connected: ${socket.username} (${socket.id})`);

    // Add user to online users
    if (socket.userId) {
      onlineUsers.set(socket.userId, socket.id);
      io.emit("user_online", { userId: socket.userId });
    }

    // Listen for send_message event
    socket.on("send_message", async (data) => {
      console.log(`💬 Message from ${socket.username}:`, data);

      try {
        const message = {
          id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          chatId: data.chatId,
          senderId: socket.userId,
          recipientId: data.recipientId,
          content: data.content,
          timestamp: new Date(),
          read: false,
        };

        // Send to recipient if online
        const recipientSocketId = onlineUsers.get(data.recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("new_message", message);
          console.log(`📨 Delivered to user ${data.recipientId}`);
        }

        // Confirm to sender
        socket.emit("new_message", message);
      } catch (error) {
        console.error("Error handling message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Typing indicators
    socket.on("start_typing", (data) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit("user_typing", {
          userId: socket.userId,
          chatId: data.chatId,
        });
      }
    });

    socket.on("stop_typing", (data) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit("user_stopped_typing", {
          userId: socket.userId,
          chatId: data.chatId,
        });
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`👋 User disconnected: ${socket.username}`);

      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("user_offline", { userId: socket.userId });
      }
    });
  });
}