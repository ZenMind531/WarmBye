package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.dto.AdminAssessmentOverviewResponse;
import com.timefarewell.service.PsychAssessmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 仅限课题组后台管理人员访问的心理评估数据与结论接口
 */
@RestController
@RequestMapping("/api/admin/assessments")
@RequiredArgsConstructor
public class AdminAssessmentController {

    private final PsychAssessmentService assessmentService;

    @GetMapping
    public ApiResponse<AdminAssessmentOverviewResponse> list(
            @RequestAttribute Long userId,
            @RequestParam(required = false) String scaleCode,
            @RequestParam(required = false) String riskLevel
    ) {
        return ApiResponse.success(assessmentService.listForAdmin(userId, scaleCode, riskLevel));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
            @RequestAttribute Long userId,
            @RequestParam(required = false) String scaleCode
    ) {
        byte[] csvBytes = assessmentService.exportCsvForAdmin(userId, scaleCode);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"warmbye-assessments.csv\"")
                .body(csvBytes);
    }
}
