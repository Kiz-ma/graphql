import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { chatService } from "../services/chatService";
import { useSocket } from "../contexts/SocketContext";
import { SocketEvents } from "../types/chat.types";
import type { Chat, Message, ChatUser } from "../types/chat.types";

function ChatPage() {
  const { chatId } = useParams<{ chatId?: string }>();
  const navigate = useNavigate();
  const { socket } = useSocket();

  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const currentUserId = parseInt(localStorage.getItem("user") || "1");
  const isLoadingRef = useRef(false);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    if (chatId) {
      loadChatById(chatId);
    } else {
      setSelectedChat(null);
      setMessages([]);
      setSelectedUser(null);
    }
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      if (message.chatId === chatId) {
        setMessages((prev) => {
          if (prev.find((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      }

      setChats((prevChats) => {
        const existingChat = prevChats.find((c) => c.id === message.chatId);

        if (!existingChat) {
          // New chat - add it to the list
          const newChat: Chat = {
            id: message.chatId,
            participants: [message.senderId, message.recipientId],
            lastMessage: message.content,
            updatedAt: message.timestamp,
            unreadCount:
              message.senderId !== currentUserId && message.chatId !== chatId
                ? 1
                : 0,
          };
          return [newChat, ...prevChats];
        }

        // Existing chat - update it
        return prevChats
          .map((chat) => {
            if (chat.id === message.chatId) {
              return {
                ...chat,
                lastMessage: message.content,
                updatedAt: message.timestamp,
                unreadCount:
                  message.senderId !== currentUserId &&
                  message.chatId !== chatId
                    ? chat.unreadCount + 1
                    : chat.unreadCount,
              };
            }
            return chat;
          })
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
      });
    };

    const handleUserOnline = (data: { userId: number }) => {
      setOnlineUsers((prev) => new Set(prev).add(data.userId));
      setSelectedUser((prev) =>
        prev && prev.id === data.userId ? { ...prev, isOnline: true } : prev
      );
    };

    const handleUserOffline = (data: { userId: number }) => {
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(data.userId);
        return updated;
      });
      setSelectedUser((prev) =>
        prev && prev.id === data.userId ? { ...prev, isOnline: false } : prev
      );
    };

    const handleUserTyping = (data: { chatId: string; userId: number }) => {
      if (data.chatId === chatId && data.userId !== currentUserId) {
        setIsTyping(true);
      }
    };

    const handleUserStoppedTyping = (data: {
      chatId: string;
      userId: number;
    }) => {
      if (data.chatId === chatId && data.userId !== currentUserId) {
        setIsTyping(false);
      }
    };

    socket.on(SocketEvents.NEW_MESSAGE, handleNewMessage);
    socket.on("user_online", handleUserOnline);
    socket.on("user_offline", handleUserOffline);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stopped_typing", handleUserStoppedTyping);

    return () => {
      socket.off(SocketEvents.NEW_MESSAGE, handleNewMessage);
      socket.off("user_online", handleUserOnline);
      socket.off("user_offline", handleUserOffline);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stopped_typing", handleUserStoppedTyping);
    };
  }, [socket, chatId, currentUserId]);

  const loadChats = async () => {
    try {
      setLoading(true);
      const chatsData = await chatService.getChats();
      setChats(chatsData);
    } catch (error) {
      console.error("Error loading chats:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadChatById = async (chatId: string) => {
    if (isLoadingRef.current) return;

    isLoadingRef.current = true;
    setIsLoadingMessages(true);

    try {
      let chatList = chats;
      if (chatList.length === 0) {
        chatList = await chatService.getChats();
        setChats(chatList);
      }

      const chat = chatList.find((c) => c.id === chatId);

      if (!chat) {
        console.log(
          "🆕 Chat doesn't exist yet - will be created on first message"
        );

        // Extract other user ID from chatId (e.g., "chat64_65" for user 64 → returns 65)
        const match = chatId.match(/chat(\d+)_(\d+)/);
        if (!match) {
          console.error("❌ Invalid chat ID format:", chatId);
          return;
        }

        const id1 = parseInt(match[1]);
        const id2 = parseInt(match[2]);
        const otherUserId = id1 === currentUserId ? id2 : id1;

        // Load other user info
        const userData = await chatService.getUserById(otherUserId);
        userData.isOnline = onlineUsers.has(otherUserId);
        setSelectedUser(userData);

        // Create temporary chat object (will be saved when first message is sent)
        setSelectedChat({
          id: chatId,
          participants: [currentUserId, otherUserId],
          lastMessage: "",
          updatedAt: new Date().toISOString(),
          unreadCount: 0,
        });

        // No messages yet
        setMessages([]);
        setIsLoadingMessages(false);
        isLoadingRef.current = false;
        return;
      }

      setSelectedChat(chat);

      const otherUserId = chat.participants.find((p) => p !== currentUserId);
      if (otherUserId) {
        const userData = await chatService.getUserById(otherUserId);
        userData.isOnline = onlineUsers.has(otherUserId);
        setSelectedUser(userData);
      }

      const dbMessages = await chatService.getMessages(chatId, 0, 20);
      setMessages(dbMessages);

      await chatService.markChatAsRead(chatId);

      setChats((prevChats) =>
        prevChats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
      );
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
      isLoadingRef.current = false;
    }
  };

  const handleChatClick = (chat: Chat) => {
    navigate(`/chat/${chat.id}`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);

    if (socket && selectedChat && selectedUser) {
      socket.emit("start_typing", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
      });

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = window.setTimeout(() => {
        socket.emit("stop_typing", {
          chatId: selectedChat.id,
          recipientId: selectedUser.id,
        });
      }, 1000);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !socket || !selectedChat || !selectedUser) {
      return;
    }

    try {
      setSending(true);

      socket.emit("send_message", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
        content: messageInput.trim(),
      });

      setMessageInput("");

      socket.emit("stop_typing", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
      });
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleProfileClick = (userId: number) => {
    navigate(`/ViewProfile?userId=${userId}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="flex flex-col md:flex-row max-w-7xl w-full mx-auto h-screen">
        {/* Sidebar - Chat List */}
        <div className="w-full md:w-80 border-r border-black flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-black bg-white flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full border-2 border-black bg-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-300"
              onClick={() => navigate("/EditProfile")}
            >
              <span className="text-2xl">👤</span>
            </div>
            <h2 className="text-2xl font-bold">CHATS</h2>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center">Loading chats...</div>
            ) : chats.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No chats yet
                <br />
                <button
                  onClick={() => navigate("/MainPage")}
                  className="mt-4 px-4 py-2 border-2 border-black hover:bg-gray-100"
                >
                  Go to Main Page
                </button>
              </div>
            ) : (
              chats.map((chat) => {
                const otherUserId = chat.participants.find(
                  (p) => p !== currentUserId
                );
                return (
                  <ChatListItem
                    key={chat.id}
                    chat={chat}
                    currentUserId={currentUserId}
                    isSelected={selectedChat?.id === chat.id}
                    onClick={() => handleChatClick(chat)}
                    onProfileClick={handleProfileClick}
                    isUserOnline={
                      otherUserId ? onlineUsers.has(otherUserId) : false
                    }
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col">
          {selectedChat && selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-black bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full border-2 border-black overflow-hidden cursor-pointer hover:opacity-80"
                    onClick={() => handleProfileClick(selectedUser.id)}
                  >
                    <img
                      src={selectedUser.profilePicture}
                      alt={selectedUser.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3
                      className="text-xl font-bold cursor-pointer hover:underline"
                      onClick={() => handleProfileClick(selectedUser.id)}
                    >
                      {selectedUser.name}
                    </h3>
                    {selectedUser.isOnline ? (
                      <p className="text-sm text-green-600 flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        ONLINE
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">OFFLINE</p>
                    )}
                  </div>
                </div>

                {/* Main Page Button */}
                <button
                  onClick={() => navigate("/MainPage")}
                  className="px-6 py-2 border-2 border-black hover:bg-gray-100 font-bold"
                >
                  Main page
                </button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {isLoadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-xl">Loading messages...</p>
                  </div>
                ) : (
                  <>
                    {messages.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <p className="text-3xl mb-2">💬</p>
                          <p className="text-xl font-bold mb-1">
                            No messages yet
                          </p>
                          <p className="text-gray-500">
                            Send a message to start the conversation!
                          </p>
                        </div>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          message={message}
                          isOwn={message.senderId === currentUserId}
                        />
                      ))
                    )}

                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-white p-3 border-2 border-black">
                          <p className="text-sm text-gray-600">typing...</p>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input Area */}
              <div className="border-t border-black p-4 bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    disabled={sending}
                    className="flex-1 border-2 border-black p-3 text-lg disabled:bg-gray-100"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sending}
                    className="bg-black text-white px-8 py-3 hover:bg-gray-800 border-2 border-black disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {sending ? "..." : "SEND"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <p className="text-2xl text-gray-400 mb-4">
                  Select a chat to start messaging
                </p>
                <button
                  onClick={() => navigate("/MainPage")}
                  className="px-6 py-3 border-2 border-black hover:bg-gray-100 font-bold"
                >
                  Go to Main Page
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Chat List Item Component
interface ChatListItemProps {
  chat: Chat;
  currentUserId: number;
  isSelected: boolean;
  onClick: () => void;
  onProfileClick: (userId: number) => void;
  isUserOnline: boolean;
}

function ChatListItem({
  chat,
  currentUserId,
  isSelected,
  onClick,
  onProfileClick,
  isUserOnline,
}: ChatListItemProps) {
  const [user, setUser] = useState<ChatUser | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const otherUserId = chat.participants.find((p) => p !== currentUserId);
      if (otherUserId) {
        const userData = await chatService.getUserById(otherUserId);
        setUser(userData);
      }
    };
    loadUser();
  }, [chat, currentUserId]);

  if (!user) return null;

  return (
    <div
      className={`p-4 cursor-pointer hover:bg-gray-100 border-b border-gray-200 ${
        isSelected ? "bg-gray-200" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div
            className="w-14 h-14 rounded-full border-2 border-black overflow-hidden flex-shrink-0 cursor-pointer hover:opacity-80"
            onClick={(e) => {
              e.stopPropagation();
              onProfileClick(user.id);
            }}
          >
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          {isUserOnline && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
          )}
        </div>

        <div className="flex-1 min-w-0" onClick={onClick}>
          <div className="flex justify-between items-start">
            <p className="font-bold text-lg truncate">{user.name}</p>
            {chat.unreadCount > 0 && (
              <span className="bg-black text-white text-xs px-2 py-1 rounded-full ml-2">
                {chat.unreadCount}
              </span>
            )}
          </div>

          {chat.lastMessage && (
            <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Message Bubble Component
interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24 && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }

    if (diffInHours < 168) {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      });
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[70%] p-3 border-2 border-black ${
          isOwn ? "bg-blue-100" : "bg-white"
        }`}
      >
        <p className="text-lg break-words">{message.content}</p>
        <p className="text-xs text-gray-600 mt-1">
          {formatTimestamp(message.timestamp)}
        </p>
      </div>
    </div>
  );
}

export default ChatPage;
