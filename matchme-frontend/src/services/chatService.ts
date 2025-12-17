import type { Chat, Message, ChatUser } from "../types/chat.types";

// Mock users with number IDs
const MOCK_USERS: ChatUser[] = [
  {
    id: 101,
    name: "Casey Smith",
    profilePicture: "https://i.pravatar.cc/150?img=4",
    isOnline: true,
  },
  {
    id: 102,
    name: "Riley Brown",
    profilePicture: "https://i.pravatar.cc/150?img=5",
    isOnline: false,
  },
  {
    id: 103,
    name: "Jordan Lee",
    profilePicture: "https://i.pravatar.cc/150?img=6",
    isOnline: true,
  },
];

const MOCK_MESSAGES: Message[] = [
  // Chat with Casey Smith (101)
  {
    id: "msg1",
    chatId: "chat101",
    senderId: 101,
    recipientId: 1,
    content: "Hey! Have you seen the new Nolan film?",
    timestamp: new Date("2024-01-15T10:30:00"),
    read: false,
  },
  {
    id: "msg2",
    chatId: "chat101",
    senderId: 1,
    recipientId: 101,
    content: "Not yet! Is it good?",
    timestamp: new Date("2024-01-15T10:35:00"),
    read: true,
  },
  {
    id: "msg3",
    chatId: "chat101",
    senderId: 101,
    recipientId: 1,
    content:
      "Amazing! The cinematography is incredible. We should go together!",
    timestamp: new Date("2024-01-15T10:36:00"),
    read: false,
  },

  // Chat with Riley Brown (102)
  {
    id: "msg4",
    chatId: "chat102",
    senderId: 102,
    recipientId: 1,
    content: "I loved that movie too! What did you think of the ending?",
    timestamp: new Date("2024-01-14T15:20:00"),
    read: true,
  },
  {
    id: "msg5",
    chatId: "chat102",
    senderId: 1,
    recipientId: 102,
    content: "Mind-blowing! Didn't see that twist coming at all.",
    timestamp: new Date("2024-01-14T15:25:00"),
    read: true,
  },

  // Chat with Jordan Lee (103)
  {
    id: "msg6",
    chatId: "chat103",
    senderId: 103,
    recipientId: 1,
    content: "Want to catch a movie this weekend?",
    timestamp: new Date("2024-01-13T18:00:00"),
    read: true,
  },
];

class ChatService {
  private USE_MOCK_DATA = true;
  private currentUserId = 1;

  async getChats(): Promise<Chat[]> {
    if (this.USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));

      const chatMap = new Map<string, Message[]>();
      MOCK_MESSAGES.forEach((msg) => {
        if (!chatMap.has(msg.chatId)) {
          chatMap.set(msg.chatId, []);
        }
        chatMap.get(msg.chatId)!.push(msg);
      });

      const chats: Chat[] = [];
      chatMap.forEach((messages, chatId) => {
        messages.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        const lastMessage = messages[0];
        const unreadCount = messages.filter(
          (m) => !m.read && m.senderId !== this.currentUserId
        ).length;

        const otherUserId =
          lastMessage.senderId === this.currentUserId
            ? lastMessage.recipientId
            : lastMessage.senderId;

        chats.push({
          id: chatId,
          participants: [this.currentUserId, otherUserId],
          lastMessage,
          updatedAt: lastMessage.timestamp,
          unreadCount,
        });
      });

      chats.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
      return chats;
    }

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("/api/chats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch chats");
      return await response.json();
    } catch (error) {
      console.error("Error fetching chats:", error);
      throw error;
    }
  }

  async getMessages(
    chatId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<Message[]> {
    if (this.USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));

      const messages = MOCK_MESSAGES.filter((m) => m.chatId === chatId);
      messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

      const start = (page - 1) * limit;
      const end = start + limit;
      return messages.slice(start, end);
    }

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `/api/chats/${chatId}/messages?page=${page}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch messages");
      return await response.json();
    } catch (error) {
      console.error("Error fetching messages:", error);
      throw error;
    }
  }

  async getUserById(userId: number): Promise<ChatUser | null> {
    if (this.USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return MOCK_USERS.find((u) => u.id === userId) || null;
    }

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`/api/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch user");
      return await response.json();
    } catch (error) {
      console.error("Error fetching user:", error);
      throw error;
    }
  }

  setUseMockData(useMock: boolean) {
    this.USE_MOCK_DATA = useMock;
  }
}

export const chatService = new ChatService();
