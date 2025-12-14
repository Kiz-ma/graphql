package com.matchme.dto;

import com.matchme.entity.ConnectionStatus.Status;
import lombok.Builder;

@Builder
public record ConnectionStatusDto(
        Long userId,
        Status status,
        Long connectionId
) { }