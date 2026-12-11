package com.timefarewell.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 面向普通用户前台返回的关怀指引响应（严格不包含任何量表得分、风险等级或诊断结论）
 */
public record AssessmentSupportResponse(
        String gentleTitle,
        String comfortMessage,
        boolean recommendPrioritySupport,
        List<GuidanceItem> guidanceItems,
        List<HelplineItem> helplines,
        LocalDateTime submittedAt
) {
    public record GuidanceItem(String category, String title, String detail) {
    }

    public record HelplineItem(String name, String displayPhone, String dialPhone, String hours, String description) {
    }
}
