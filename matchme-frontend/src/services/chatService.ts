import axios from "axios";
import type { Message, Chat, ChatUser } from "../types/chat.types";

class ChatService {
  private readonly API_URL = "http://localhost:9090/api/chat";

  // Get all messages for a specific chat from database
  async getMessages(chatId: string): Promise<Message[]> {
    try {
      const response = await axios.get(`${this.API_URL}/messages/${chatId}`);
      return response.data;
    } catch (error) {
      console.error("Error loading messages:", error);
      return [];
    }
  }

  // Get all chats for current user
  async getMyChats(): Promise<string[]> {
    try {
      const response = await axios.get(`${this.API_URL}/my-chats`);
      return response.data;
    } catch (error) {
      console.error("Error loading chats:", error);
      return [];
    }
  }

  // Mark chat as read
  async markChatAsRead(chatId: string): Promise<void> {
    try {
      await axios.post(`${this.API_URL}/messages/${chatId}/read`);
    } catch (error) {
      console.error("Error marking chat as read:", error);
    }
  }

  // Get unread message count
  async getUnreadCount(): Promise<number> {
    try {
      const response = await axios.get(`${this.API_URL}/unread-count`);
      return response.data;
    } catch (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }
  }

  // Get user by ID (mock for now)
  async getUserById(userId: number): Promise<ChatUser> {
    // Mock data - in production, this would call your backend
    const mockUsers: Record<number, ChatUser> = {
      101: {
        id: 101,
        name: "Alice Johnson",
        profilePicture: "https://i.pravatar.cc/150?img=1",
        isOnline: true,
      },
      102: {
        id: 102,
        name: "Bob Smith",
        profilePicture: "https://i.pravatar.cc/150?img=2",
        isOnline: false,
      },
      103: {
        id: 103,
        name: "Charlie Brown",
        profilePicture: "https://i.pravatar.cc/150?img=3",
        isOnline: true,
      },
    };

    return (
      mockUsers[userId] || {
        id: userId,
        name: `User ${userId}`,
        profilePicture: `https://i.pravatar.cc/150?img=${userId}`,
        isOnline: false,
      }
    );
  }

  // Get chats (using proper Chat type)
  getChats(): Chat[] {
    return [
      {
        id: "chat101",
        participants: [160, 101], // Current user + other user
        lastMessage: "Hey! How are you?",
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
      },
      {
        id: "chat102",
        participants: [160, 102],
        lastMessage: "See you tomorrow!",
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
      },
      {
        id: "chat103",
        participants: [160, 103],
        lastMessage: "Thanks for your help",
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
      },
    ];
  }

  // Legacy method for backward compatibility
  getMockChats(): Chat[] {
    return this.getChats();
  }
}

export const chatService = new ChatService();
