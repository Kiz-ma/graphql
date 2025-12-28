package com.matchme.service;

import com.matchme.dto.ChatMessageDto;
import com.matchme.dto.SendMessageRequest;
import com.matchme.entity.ChatMessage;
import com.matchme.repository.ChatMessageRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service // lol
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;

    @Autowired
    public ChatMessageService(ChatMessageRepository chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }

    public ChatMessageDto saveMessage(SendMessageRequest request, Long senderId) {
        ChatMessage message = ChatMessage.builder()
                .chatId(request.getChatId())
                .senderId(senderId)
                .recipientId(request.getRecipientId())
                .content(request.getContent())
                .timestamp(LocalDateTime.now())
                .isRead(false)
                .fileUrl(request.getFileUrl())
                .fileType(request.getFileType())
                .build();

        ChatMessage saved = chatMessageRepository.save(message);
        return toDto(saved);
    }

    public List<ChatMessageDto> getMessagesByChatId(String chatId) {
        return chatMessageRepository.findByChatIdOrderByTimestampAsc(chatId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markChatAsRead(String chatId, Long userId) {
        chatMessageRepository.markChatAsRead(chatId, userId);
    }

    public Long getUnreadCount(Long userId) {
        return chatMessageRepository.countUnreadMessagesByUserId(userId);
    }

    public List<String> getUserChats(Long userId) {
        return chatMessageRepository.findChatIdsByUserId(userId);
    }

    private ChatMessageDto toDto(ChatMessage message) {
        return ChatMessageDto.builder()
                .id(message.getId())
                .chatId(message.getChatId())
                .senderId(message.getSenderId())
                .recipientId(message.getRecipientId())
                .content(message.getContent())
                .timestamp(message.getTimestamp())
                .isRead(message.getIsRead())
                .fileUrl(message.getFileUrl())
                .fileType(message.getFileType())
                .build();
    }
}