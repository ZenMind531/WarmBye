package com.timefarewell.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 仅限课题组后台管理人员查看的心理评估明细与汇总
 */
public record AdminAssessmentOverviewResponse(
        long totalCount,
        long highAttentionCount,
        Double avgSasStandardScore,
        Double avgScl90MeanScore,
        List<RecordItem> records
) {
    public record RecordItem(
            Long id,
            Long userId,
            String userNickname,
            String userPhone,
            String scaleCode,
            String stage,
            Integer rawScore,
            BigDecimal standardScore,
            Map<String, Object> subscales,
            String riskLevel,
            String clinicalSummary,
            List<Integer> answers,
            LocalDateTime createdAt
    ) {
    }
}
