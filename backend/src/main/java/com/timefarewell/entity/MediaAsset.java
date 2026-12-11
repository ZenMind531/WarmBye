package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("media_asset")
public class MediaAsset {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long ownerId;

    /** 用途：memory | capsule */
    private String purpose;

    /** 绑定的业务资源 ID（未绑定前为 null） */
    private Long resourceId;

    /** 相对于上传根目录的路径，例如 memory/abc.jpg */
    private String relativePath;

    private String contentType;

    private String originalName;

    private Long sizeBytes;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableLogic
    private Integer deleted;
}
