package com.timefarewell.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("psych_assessment")
public class PsychAssessment {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    /** 量表编码：SAS / SCL90 */
    private String scaleCode;

    /** 测评阶段：pre-前测 / post-后测 / routine-日常 */
    private String stage;

    /** 原始作答数组 JSON */
    private String answersJson;

    /** 原始总分（仅课题组后台可读） */
    private Integer rawScore;

    /** 标准分或总均分（仅课题组后台可读） */
    private BigDecimal standardScore;

    /** 因子/维度明细 JSON（仅课题组后台可读） */
    private String subscaleJson;

    /** 风险分级：normal / mild / moderate / high（仅课题组后台可读） */
    private String riskLevel;

    /** 科研评估参考结论（仅课题组后台可读） */
    private String clinicalSummary;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableLogic
    private Integer deleted;
}
