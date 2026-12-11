package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.dto.AssessmentSubmitRequest;
import com.timefarewell.dto.AssessmentSupportResponse;
import com.timefarewell.service.PsychAssessmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 面向普通用户的心灵关怀问卷提交接口
 * 严格遵循前后台隔离原则：绝不向普通用户返回任何量表得分、因子分或心理评估结论，仅返回温和调适指引与24小时心理援助热线。
 */
@RestController
@RequestMapping("/api/assessments")
@RequiredArgsConstructor
public class AssessmentController {

    private final PsychAssessmentService assessmentService;

    @PostMapping
    public ApiResponse<AssessmentSupportResponse> submit(@RequestAttribute Long userId,
                                                         @Valid @RequestBody AssessmentSubmitRequest request) {
        return ApiResponse.success(assessmentService.submit(userId, request));
    }

    @GetMapping("/support-resources")
    public ApiResponse<AssessmentSupportResponse> supportResources() {
        return ApiResponse.success(assessmentService.defaultSupportResources());
    }
}
