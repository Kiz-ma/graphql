import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { chatService } from "../services/chatService";
import { useSocket } from "../contexts/SocketContext";
import { SocketEvents } from "../types/chat.types";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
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
  const isLoadingRef = useRef(false);
  const userJson = localStorage.getItem("user");
  const currentUserId = userJson ? JSON.parse(userJson).id : 0;

  // Check if we're in chat view or list view
  const isInChatView = !!chatId;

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

        const match = chatId.match(/chat(\d+)_(\d+)/);
        if (!match) {
          console.error("❌ Invalid chat ID format:", chatId);
          return;
        }

        const id1 = parseInt(match[1]);
        const id2 = parseInt(match[2]);
        const otherUserId = id1 === currentUserId ? id2 : id1;

        const userData = await chatService.getUserById(otherUserId);
        userData.isOnline = onlineUsers.has(otherUserId);
        setSelectedUser(userData);

        setSelectedChat({
          id: chatId,
          participants: [currentUserId, otherUserId],
          lastMessage: "",
          updatedAt: new Date().toISOString(),
          unreadCount: 0,
        });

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

  const handleBackToList = () => {
    navigate("/chat");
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
    navigate(`/user/${userId}`);
  };

  return (
    <>
      <AlienBackground />
      <div className="min-h-screen flex relative z-10">
        {/* CHAT LIST VIEW (Mobile: shows when no chatId, Desktop: always shows) */}
        <div
          className={`${
            isInChatView ? "hidden md:flex" : "flex"
          } w-full md:w-96 h-screen border-r-4 border-green-500 flex-col bg-black/90`}
        >
          {/* Header */}
          <div className="p-4 border-b-4 border-green-500 bg-black/80">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/MainPage")}
                className="text-green-400 hover:text-green-300 text-3xl font-bold alien-glow"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                ← MAIN
              </button>

            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div
                className="p-4 text-center text-3xl font-bold animate-pulse alien-glow"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                LOADING TRANSMISSIONS...
              </div>
            ) : chats.length === 0 ? (
              <div className="p-4 text-center">
                <p
                  className="mb-4 text-3xl font-bold alien-glow"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  NO ACTIVE TRANSMISSIONS
                </p>
                <button
                  onClick={() => navigate("/MainPage")}
                  className="px-6 py-3 border-4 border-green-500 bg-green-600 hover:bg-green-700 text-black hover:text-white text-xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  INITIATE CONTACT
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

        {/* CHAT VIEW (Mobile: shows when chatId exists, Desktop: always shows) */}
        <div
          className={`${
            isInChatView ? "flex" : "hidden md:flex"
          } flex-1 flex-col h-screen bg-black/80`}
        >
          {selectedChat && selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b-4 border-green-500 bg-black/90">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBackToList}
                      className="md:hidden text-green-400 hover:text-green-300 text-3xl font-bold alien-glow"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      ← BACK
                    </button>
                    <div
                      className="w-16 h-16 border-4 border-green-500 overflow-hidden cursor-pointer hover:opacity-80 hover:border-green-400 transition-all bg-black alien-glow"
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
                        className="text-3xl font-bold cursor-pointer hover:text-green-200 transition-all text-green-300"
                        onClick={() => handleProfileClick(selectedUser.id)}
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        USER: {selectedUser.name.toUpperCase()}
                      </h3>
                      <p
                        className="text-2xl font-bold text-green-400"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        STATUS:{" "}
                        {selectedUser.isOnline ? (
                          <span className="text-green-300 alien-glow">
                            ONLINE
                          </span>
                        ) : (
                          <span className="text-red-400 alien-glow-red">
                            OFFLINE
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <p
                      className="text-3xl font-bold animate-pulse alien-glow"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      LOADING TRANSMISSION DATA...
                    </p>
                  </div>
                ) : (
                  <>
                    {messages.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center border-4 border-green-500 p-8 bg-black/80 relative overflow-hidden">
                          {/* VHS Scanline Effect */}
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/5 to-transparent animate-scan" />
                            <div
                              className="absolute inset-0 opacity-10"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 0, 0.1) 2px, rgba(0, 255, 0, 0.1) 4px)",
                              }}
                            />
                          </div>

                          <p
                            className="text-4xl font-bold mb-4 text-green-300 relative z-10"
                            style={{ fontFamily: "Sevastopol Interface" }}
                          >
                            CHANNEL ESTABLISHED
                          </p>
                          <p
                            className="text-2xl font-bold text-green-300 relative z-10"
                            style={{ fontFamily: "Sevastopol Interface" }}
                          >
                            AWAITING TRANSMISSION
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
                        <div className="border-4 border-green-500 p-4 bg-black/90 relative overflow-hidden">
                          {/* VHS Scanline Effect */}
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/5 to-transparent animate-scan" />
                            <div
                              className="absolute inset-0 opacity-10"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 0, 0.1) 2px, rgba(0, 255, 0, 0.1) 4px)",
                              }}
                            />
                          </div>

                          <p
                            className="text-2xl font-bold text-green-300 relative z-10"
                            style={{ fontFamily: "Sevastopol Interface" }}
                          >
                            {">"} USER IS TRANSMITTING...
                          </p>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input Area */}
              <div className="border-t-4 border-green-500 p-4 bg-black/90">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    placeholder="> ENTER MESSAGE..."
                    disabled={sending}
                    className="flex-1 border-4 border-green-200 bg-black text-white p-3 placeholder-green-700 disabled:opacity-50 text-2xl font-bold alien-glow"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sending}
                    className="px-8 py-3 border-4 border-green-500 bg-green-600 hover:bg-green-700 text-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xl font-bold alien-glow transition-all"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    {sending ? "SENDING..." : "SEND"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center border-4 border-green-500 p-8 bg-black/80 alien-glow">
                <p
                  className="text-3xl font-bold mb-4"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  SELECT TRANSMISSION CHANNEL
                </p>
                <button
                  onClick={() => navigate("/MainPage")}
                  className="px-8 py-4 border-4 border-green-500 bg-green-600 hover:bg-green-700 text-black hover:text-white text-xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  RETURN TO MAIN
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// CHAT LIST ITEM COMPONENT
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
      className={`p-4 cursor-pointer hover:bg-green-900/30 border-b-4 border-green-500 transition-all ${
        isSelected ? "bg-green-900/50 alien-glow" : "bg-black/70"
      }`}
    >
      <div className="flex items-center gap-3" onClick={onClick}>
        <div className="relative flex-shrink-0">
          <div
            className="w-16 h-16 border-4 border-green-500 overflow-hidden cursor-pointer hover:opacity-80 hover:border-green-400 bg-black transition-all alien-glow"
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
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <p
              className="text-2xl font-bold truncate text-green-300"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              USER: {user.name.toUpperCase()}
            </p>
            {chat.unreadCount > 0 && (
              <span
                className="bg-green-400 text-black text-lg font-bold px-3 py-1 ml-2"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {chat.unreadCount}
              </span>
            )}
          </div>

          {/* Online/Offline Status */}
          <p
            className="text-lg font-bold mb-1"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            {isUserOnline ? (
              <span className="text-green-300">ONLINE</span>
            ) : (
              <span className="text-red-400">OFFLINE</span>
            )}
          </p>

          {/* Last Message */}
          {chat.lastMessage && (
            <p
              className="text-lg text-green-400 truncate font-bold"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              {">"} {chat.lastMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// MESSAGE BUBBLE COMPONENT
interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isSystem = message.senderId === 0;

  if (isSystem) {
    return (
        <div className="flex justify-center my-6">
          <div className="border-y-4 border-green-500/20 py-3 px-12 bg-green-900/10 relative overflow-hidden">
            {/* Subtle pulse animation for the system alert */}
            <p className="text-2xl font-bold text-green-400 alien-glow animate-pulse"
               style={{ fontFamily: "Sevastopol Interface" }}>
              {">>>"} {message.content} {"<<<"}
            </p>
          </div>
        </div>
    );
  }

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[80%]">
        <div
          className="text-xl mb-2 font-bold text-green-300"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          {isOwn ? "> OUTGOING TRANSMISSION" : "> INCOMING TRANSMISSION"}
        </div>
        <div
          className={`p-4 border-4 relative overflow-hidden ${
            isOwn
              ? "border-green-500 bg-green-900/40"
              : "border-green-500 bg-black/80"
          }`}
        >
          {/* VHS Scanline Effect */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/5 to-transparent animate-scan" />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 0, 0.1) 2px, rgba(0, 255, 0, 0.1) 4px)",
              }}
            />
          </div>

          <p
            className="break-words text-2xl font-bold text-green-300 relative z-10"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            {message.content}
          </p>
          <p
            className="text-lg text-green-400 mt-2 font-bold relative z-10"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            [{formatTimestamp(message.timestamp)}]
          </p>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;