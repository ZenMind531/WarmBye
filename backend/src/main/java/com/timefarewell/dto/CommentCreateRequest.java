package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CommentCreateRequest {

    @NotBlank(message = "评论目标类型不能为空")
    @Pattern(regexp = "^(memory|capsule|deceased)$", message = "不支持的评论类型")
    private String targetType;

    @NotNull(message = "评论目标不能为空")
    private Long targetId;

    private Long parentId;

    @NotBlank(message = "写下一句话后再发布")
    @Size(max = 1024, message = "留言不能超过 1024 个字符")
    private String content;
}
