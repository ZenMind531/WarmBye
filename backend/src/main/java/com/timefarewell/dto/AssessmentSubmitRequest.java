package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.util.List;

@Data
public class AssessmentSubmitRequest {

    @NotBlank(message = "请选择问卷类型")
    @Pattern(regexp = "^(SAS|SCL90)$", message = "不支持的问卷类型")
    private String scaleCode;

    @Pattern(regexp = "^(pre|post|routine)$", message = "不支持的记录阶段")
    private String stage;

    @NotEmpty(message = "请完成所有题目后再提交")
    private List<Integer> answers;
}
