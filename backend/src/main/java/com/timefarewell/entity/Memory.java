package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("memory")
public class Memory {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 关联逝者ID */
    private Long deceasedId;

    /** 上传者用户ID */
    private Long userId;

    /** 记忆类型: photo, voice, video, text */
    private String type;

    /** 媒体文件 URL（多文件逗号分隔） */
    @TableField("media_urls")
    private String mediaUrls;

    /** 文字内容 */
    private String content;

    /** 记忆发生日期 */
    private LocalDate memoryDate;

    /** 标题 */
    private String title;

    /** 排序权重 */
    private Integer sortOrder;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
