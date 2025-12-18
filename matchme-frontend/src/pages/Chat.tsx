import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { chatService } from "../services/chatService";
import { useSocket } from "../contexts/SocketContext";
import { SocketEvents } from "../types/chat.types";
import type { Chat, Message, ChatUser } from "../types/chat.types";

function ChatPage() {
  const { chatId } = useParams<{ chatId?: string }>();
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();

  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false); // Added
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = parseInt(localStorage.getItem("user") || "1");

  // Load all chats on mount
  useEffect(() => {
    loadChats();
  }, []);

  // Load messages when chat is selected
  useEffect(() => {
    if (chatId) {
      loadChatById(chatId);
    }
  }, [chatId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Listen for incoming messages via Socket.io
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      console.log("📨 Received new message:", message);

      // If message is for current chat, add it to messages
      if (selectedChat && message.chatId === selectedChat.id) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.find((m) => m.id === message.id)) {
            return prev;
          }
          return [...prev, message];
        });
      }

      // Update chat list
      setChats((prevChats) => {
        return prevChats
          .map((chat) => {
            if (chat.id === message.chatId) {
              return {
                ...chat,
                lastMessage: message,
                updatedAt: message.timestamp,
                unreadCount:
                  message.senderId !== currentUserId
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

    socket.on(SocketEvents.NEW_MESSAGE, handleNewMessage);

    return () => {
      socket.off(SocketEvents.NEW_MESSAGE, handleNewMessage);
    };
  }, [socket, selectedChat, currentUserId]);

const loadChats = async () => {
  try {
    setLoading(true);
    const chatsData = chatService.getChats(); 
    setChats(chatsData);
  } catch (error) {
    console.error("Error loading chats:", error);
  } finally {
    setLoading(false);
  }
};

  const loadChatById = async (chatId: string) => {
    setIsLoadingMessages(true);

    try {
      // Find chat and user
      const chat = chats.find((c) => c.id === chatId);
      if (!chat) {
        console.error("Chat not found");
        return;
      }

      setSelectedChat(chat);

      // Load user info
      const otherUserId = chat.participants.find((p) => p !== currentUserId);
      if (otherUserId) {
        const userData = await chatService.getUserById(otherUserId);
        setSelectedUser(userData);
      }

      // Load messages from database
      const dbMessages = await chatService.getMessages(chatId);

      // Convert database format to frontend format
      const formattedMessages: Message[] = dbMessages.map((msg) => ({
        id: msg.id,
        chatId: msg.chatId,
        senderId: msg.senderId,
        recipientId: msg.recipientId,
        content: msg.content,
        timestamp: msg.timestamp,
        read: msg.read || false,
        fileUrl: msg.fileUrl,
        fileType: msg.fileType,
      }));

      setMessages(formattedMessages);

      // Mark chat as read
      await chatService.markChatAsRead(chatId);

      // Clear unread count in UI
      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === chatId ? { ...chat, unreadCount: 0 } : chat
        )
      );
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleChatClick = (chat: Chat) => {
    navigate(`/chat/${chat.id}`);
  };

  const handleSendMessage = async () => {
    if (
      !messageInput.trim() ||
      !selectedChat ||
      !selectedUser ||
      sending ||
      !socket
    ) {
      return;
    }

    try {
      setSending(true);

      // Send via Socket.io
      socket.emit(SocketEvents.SEND_MESSAGE, {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
        content: messageInput.trim(),
      });

      console.log("💬 Message sent via socket!");

      // Clear input
      setMessageInput("");
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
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

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-3xl" style={{ fontFamily: "impact" }}>
          Loading chats...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex h-screen">
        {/* Connection Status Indicator */}
        <div className="fixed top-4 right-4 z-50">
          {!isConnected && (
            <div
              className="bg-red-500 text-white px-4 py-2 rounded"
              style={{ fontFamily: "impact" }}
            >
              ⚠️ DISCONNECTED
            </div>
          )}
        </div>

        {/* Left Sidebar - Chat List */}
        <div className="w-1/4 border-r-4 border-black overflow-y-auto">
          <div className="border-b-4 border-black p-4">
            <h2 className="text-3xl" style={{ fontFamily: "impact" }}>
              MESSAGES
            </h2>
          </div>

          <div className="divide-y-2 divide-black">
            {chats.length === 0 ? (
              <div className="p-8 text-center">
                <p style={{ fontFamily: "impact" }} className="text-gray-500">
                  No conversations yet
                </p>
              </div>
            ) : (
              chats.map((chat) => (
                <ChatListItem
                  key={chat.id}
                  chat={chat}
                  currentUserId={currentUserId}
                  isSelected={selectedChat?.id === chat.id}
                  onClick={() => handleChatClick(chat)}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Side - Chat Window */}
        <div className="flex-1 flex flex-col">
          {selectedChat && selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="border-b-4 border-black p-4 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full border-4 border-black overflow-hidden">
                  <img
                    src={selectedUser.profilePicture}
                    alt={selectedUser.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3
                    className="text-2xl font-bold"
                    style={{ fontFamily: "impact" }}
                  >
                    {selectedUser.name}
                  </h3>
                  {selectedUser.isOnline && (
                    <p
                      className="text-sm text-green-600"
                      style={{ fontFamily: "impact" }}
                    >
                      🟢 ONLINE
                    </p>
                  )}
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {isLoadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <p style={{ fontFamily: "impact" }} className="text-xl">
                      Loading messages...
                    </p>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        isOwn={message.senderId === currentUserId}
                      />
                    ))}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input Area */}
              <div className="border-t-4 border-black p-4 bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    disabled={sending || !isConnected}
                    className="flex-1 border-4 border-black p-3 text-lg disabled:bg-gray-100"
                    style={{ fontFamily: "impact" }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sending || !isConnected}
                    className="bg-black text-white px-8 py-3 hover:bg-gray-800 border-4 border-black disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                    style={{ fontFamily: "impact" }}
                  >
                    {sending ? "SENDING..." : "SEND"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <p
                  className="text-3xl text-gray-400 mb-2"
                  style={{ fontFamily: "impact" }}
                >
                  Select a chat to start messaging
                </p>
                <p
                  className="text-lg text-gray-500"
                  style={{ fontFamily: "impact" }}
                >
                  Choose a conversation from the left
                </p>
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
}

function ChatListItem({
  chat,
  currentUserId,
  isSelected,
  onClick,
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
      onClick={onClick}
      className={`p-4 cursor-pointer hover:bg-gray-100 transition ${
        isSelected ? "bg-gray-200" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-full border-2 border-black overflow-hidden flex-shrink-0">
          <img
            src={user.profilePicture}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <p
              className="font-bold text-lg truncate"
              style={{ fontFamily: "impact" }}
            >
              {user.name}
            </p>
            {chat.unreadCount > 0 && (
              <span className="bg-black text-white text-xs px-2 py-1 rounded-full ml-2">
                {chat.unreadCount}
              </span>
            )}
          </div>

          {chat.lastMessage && (
            <p
              className="text-sm text-gray-600 truncate"
              style={{ fontFamily: "impact" }}
            >
              {typeof chat.lastMessage === "string"
                ? chat.lastMessage
                : chat.lastMessage.content}
            </p>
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
  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[70%] p-3 border-4 border-black ${
          isOwn ? "bg-lime-400" : "bg-white"
        }`}
      >
        <p style={{ fontFamily: "impact" }} className="text-lg break-words">
          {message.content}
        </p>
        <p
          style={{ fontFamily: "impact" }}
          className="text-xs text-gray-600 mt-1"
        >
          {new Date(message.timestamp).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}

export default ChatPage;
