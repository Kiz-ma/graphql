package com.matchme.controller;

import com.matchme.dto.ChatMessageDto;
import com.matchme.dto.SendMessageRequest;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.ChatMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:3000")
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @Autowired
    public ChatMessageController(ChatMessageService chatMessageService) {
        this.chatMessageService = chatMessageService;
    }

    // Get messages for a chat
    @GetMapping("/messages/{chatId}")
    public ResponseEntity<List<ChatMessageDto>> getMessages(
            @PathVariable String chatId,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        List<ChatMessageDto> messages = chatMessageService.getMessagesByChatId(chatId);
        return ResponseEntity.ok(messages);
    }

    // Save a message (called by chat backend)
    @PostMapping("/messages")
    public ResponseEntity<ChatMessageDto> saveMessage(
            @RequestBody SendMessageRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        ChatMessageDto saved = chatMessageService.saveMessage(request, userDetails.getUserId());
        return ResponseEntity.ok(saved);
    }

    // Mark chat as read
    @PostMapping("/messages/{chatId}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable String chatId,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        chatMessageService.markChatAsRead(chatId, userDetails.getUserId());
        return ResponseEntity.ok().build();
    }

    // Get unread message count
    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        Long count = chatMessageService.getUnreadCount(userDetails.getUserId());
        return ResponseEntity.ok(count);
    }

    // Get user's chats
    @GetMapping("/my-chats")
    public ResponseEntity<List<String>> getMyChats(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        List<String> chats = chatMessageService.getUserChats(userDetails.getUserId());
        return ResponseEntity.ok(chats);
    }
}