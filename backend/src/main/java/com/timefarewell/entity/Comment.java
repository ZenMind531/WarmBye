package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("comment")
public class Comment {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 目标类型: memory, capsule */
    private String targetType;

    /** 目标ID */
    private Long targetId;

    /** 评论者用户ID */
    private Long userId;

    /** 回复目标评论ID（一级评论为null） */
    private Long parentId;

    /** 评论内容 */
    private String content;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableLogic
    private Integer deleted;
}
