package com.matchme.repository;

import com.matchme.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // Get all messages for a specific chat
    List<ChatMessage> findByChatIdOrderByTimestampAsc(String chatId);

    // Get unread message count for a user
    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.recipientId = :userId AND m.isRead = false")
    Long countUnreadMessagesByUserId(@Param("userId") Long userId);

    // Mark all messages in a chat as read
    @Modifying
    @Query("UPDATE ChatMessage m SET m.isRead = true WHERE m.chatId = :chatId AND m.recipientId = :userId")
    void markChatAsRead(@Param("chatId") String chatId, @Param("userId") Long userId);

    // Get all chats for a user (distinct chat IDs)
    @Query("SELECT DISTINCT m.chatId FROM ChatMessage m WHERE m.senderId = :userId OR m.recipientId = :userId")
    List<String> findChatIdsByUserId(@Param("userId") Long userId);
}