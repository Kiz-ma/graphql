package com.matchme.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SendMessageRequest {
    private String chatId;
    private Long recipientId;
    private String content;
    private String fileUrl;
    private String fileType;
}