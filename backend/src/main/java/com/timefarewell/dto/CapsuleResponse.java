package com.timefarewell.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.timefarewell.entity.TimeCapsule;

import java.time.LocalDateTime;

public record CapsuleResponse(
        Long id,
        Long deceasedId,
        String title,
        String type,
        @JsonInclude(JsonInclude.Include.NON_NULL) String message,
        @JsonInclude(JsonInclude.Include.NON_NULL) String mediaUrl,
        String customDate,
        String repeatType,
        LocalDateTime nextTriggerDate,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static CapsuleResponse sealedFrom(TimeCapsule capsule) {
        return new CapsuleResponse(
                capsule.getId(),
                capsule.getDeceasedId(),
                capsule.getTitle(),
                capsule.getType(),
                null,
                null,
                capsule.getCustomDate(),
                capsule.getRepeatType(),
                capsule.getNextTriggerDate(),
                capsule.getStatus(),
                capsule.getCreatedAt(),
                capsule.getUpdatedAt()
        );
    }

    public static CapsuleResponse openedFrom(TimeCapsule capsule) {
        return new CapsuleResponse(
                capsule.getId(),
                capsule.getDeceasedId(),
                capsule.getTitle(),
                capsule.getType(),
                capsule.getMessage(),
                capsule.getMediaUrl(),
                capsule.getCustomDate(),
                capsule.getRepeatType(),
                capsule.getNextTriggerDate(),
                capsule.getStatus(),
                capsule.getCreatedAt(),
                capsule.getUpdatedAt()
        );
    }

    public static CapsuleResponse from(TimeCapsule capsule) {
        return "opened".equals(capsule.getStatus())
                ? openedFrom(capsule)
                : sealedFrom(capsule);
    }
}
