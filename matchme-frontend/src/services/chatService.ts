import axiosInstance from "../api/axios";
import type { Message, Chat, ChatUser } from "../types/chat.types";

class ChatService {
  private readonly API_URL = "/api/chat";

  // Get all messages for a specific chat from database
  async getMessages(chatId: string): Promise<Message[]> {
    try {
      const response = await axiosInstance.get(
        `${this.API_URL}/messages/${chatId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error loading messages:", error);
      return [];
    }
  }

  // Get all chats for current user
  async getMyChats(): Promise<string[]> {
    try {
      const response = await axiosInstance.get(`${this.API_URL}/my-chats`);
      return response.data;
    } catch (error) {
      console.error("Error loading chats:", error);
      return [];
    }
  }

  // Mark chat as read
  async markChatAsRead(chatId: string): Promise<void> {
    try {
      await axiosInstance.post(`${this.API_URL}/messages/${chatId}/read`);
    } catch (error) {
      console.error("Error marking chat as read:", error);
    }
  }

  // Get unread message count
  async getUnreadCount(): Promise<number> {
    try {
      const response = await axiosInstance.get(`${this.API_URL}/unread-count`);
      return response.data;
    } catch (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }
  }

  // ... rest of the methods stay the same
  async getUserById(userId: number): Promise<ChatUser> {
    const mockUsers: Record<number, ChatUser> = {
      5: {
        // 🔧 User from Browser 1
        id: 5,
        name: "User A (lol@gmail.com)",
        profilePicture: "https://i.pravatar.cc/150?img=5",
        isOnline: true,
      },
      7: {
        // 🔧 User from Browser 2
        id: 7,
        name: "User B (gf@t.com)",
        profilePicture: "https://i.pravatar.cc/150?img=7",
        isOnline: true,
      },
      8: {
        // 🔧 Optional third user
        id: 8,
        name: "User C",
        profilePicture: "https://i.pravatar.cc/150?img=8",
        isOnline: false,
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

  getChats(): Chat[] {
    // Just return the mock chats directly
    return [
      {
        id: "chat101",
        participants: [26, 27], // 🔧 Put YOUR actual user IDs here
        lastMessage: "Hey! How are you?",
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
      },
      {
        id: "chat102",
        participants: [5, 8],
        lastMessage: "See you tomorrow!",
        updatedAt: new Date().toISOString(),
        unreadCount: 0,
      },
    ];
  }

  getMockChats(): Chat[] {
    return this.getChats();
  }
}

export const chatService = new ChatService();
