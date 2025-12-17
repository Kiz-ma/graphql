import type { User } from "../types";

export interface Message {
  id: string;
  chatId: string;
  senderId: number;
  recipientId: number;
  content: string;
  timestamp: Date;
  read: boolean;
}

export interface Chat {
  id: string; // ← Changed from number to string
  participants: number[];
  lastMessage?: Message;
  updatedAt: Date;
  unreadCount: number;
}

export interface ChatUser {
  id: number;
  name: string;
  profilePicture: string;
  isOnline?: boolean;
  isTyping?: boolean;
}

export interface SendMessagePayload {
  chatId: string;
  recipientId: number;
  content: string;
}

export const SocketEvents = {
  SEND_MESSAGE: "send_message",
  START_TYPING: "start_typing",
  STOP_TYPING: "stop_typing",
  MARK_AS_READ: "mark_as_read",
  NEW_MESSAGE: "new_message",
  USER_TYPING: "user_typing",
  USER_STOPPED_TYPING: "user_stopped_typing",
  MESSAGE_READ: "message_read",
} as const;

export type SocketEvent = (typeof SocketEvents)[keyof typeof SocketEvents];

export function userToChatUser(user: User): ChatUser {
  return {
    id: user.id,
    name: user.username,
    profilePicture:
      user.userProfile?.profilePictureUrl || "https://i.pravatar.cc/150",
    isOnline: false,
    isTyping: false,
  };
}
