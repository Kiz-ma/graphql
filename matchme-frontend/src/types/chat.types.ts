// src/types/chat.types.ts
export interface Message {
  id: string | number; // Allow both
  chatId: string;
  senderId: number;
  recipientId: number;
  content: string;
  timestamp: string;
  read: boolean;
  fileUrl?: string;
  fileType?: string;
}

export interface Chat {
  id: string;
  participants: number[];
  lastMessage?: Message | string;
  updatedAt: string;
  unreadCount: number;
}

export interface ChatUser {
  id: number;
  name: string;
  profilePicture: string;
  isOnline: boolean;
}

export const SocketEvents = {
  CONNECT : "connect",
  DISCONNECT : "disconnect",
  NEW_MESSAGE : "new_message",
  SEND_MESSAGE : "send_message",
  START_TYPING : "start_typing",
  STOP_TYPING : "stop_typing",
  USER_ONLINE : "user_online",
  USER_OFFLINE : "user_offline",
  USER_TYPING : "user_typing",
  USER_STOPPED_TYPING : "user_stopped_typing",
}
