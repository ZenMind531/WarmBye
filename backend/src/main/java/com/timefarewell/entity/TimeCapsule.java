package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("time_capsule")
public class TimeCapsule {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 创建者用户ID */
    private Long creatorId;

    /** 关联逝者ID */
    private Long deceasedId;

    /** 胶囊类型: voice, video, image */
    private String type;

    /** 媒体文件 URL */
    private String mediaUrl;

    /** 封面图 */
    private String coverUrl;

    /** 标题 */
    private String title;

    /** 文字附言 */
    private String message;

    /** 触发规则: birthday, death_anniversary, spring_festival, mid_autumn, custom */
    private String triggerRule;

    /** 自定义日期（trigger_rule=custom时） */
    private String customDate;

    /** 重复: yearly-每年, once-仅一次 */
    private String repeatType;

    /** 下次推送日期 */
    private java.time.LocalDate nextTriggerDate;

    /** 推送次数 */
    private Integer deliveryCount;

    /** 状态: pending, delivered, expired */
    private String status;

    /** 是否启用: 0-停用, 1-启用 */
    private Integer enabled;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
