package com.timefarewell.dto;

import com.timefarewell.entity.Comment;

import java.time.LocalDateTime;

public record CommentResponse(
        Long id,
        String targetType,
        Long targetId,
        Long userId,
        String authorName,
        Long parentId,
        String content,
        LocalDateTime createdAt
) {
    public static CommentResponse from(Comment comment, String authorName) {
        return new CommentResponse(
                comment.getId(),
                comment.getTargetType(),
                comment.getTargetId(),
                comment.getUserId(),
                (authorName == null || authorName.isBlank()) ? "一位家人" : authorName,
                comment.getParentId(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}
