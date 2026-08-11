package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("deceased")
public class Deceased {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 创建者用户ID */
    private Long creatorId;

    /** 姓名 */
    private String name;

    /** 头像/照片 URL */
    private String avatarUrl;

    /** 出生日期 */
    private LocalDate birthDate;

    /** 逝世日期 */
    private LocalDate deathDate;

    /** 生平简介 */
    private String biography;

    /** 关系标签（如"父亲"、"母亲"） */
    private String relationTag;

    /** 可见性: public-公开, family-仅家属 */
    private String visibility;

    /** 纪念空间封面图 */
    private String coverUrl;

    /** 邀请码 */
    private String inviteCode;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableLogic
    private Integer deleted;
}
