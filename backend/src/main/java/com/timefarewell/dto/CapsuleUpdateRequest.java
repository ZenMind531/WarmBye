package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CapsuleUpdateRequest {

    @Pattern(regexp = "^(voice|video|image)$", message = "不支持的胶囊类型")
    private String type;

    @Size(max = 512, message = "媒体地址过长")
    private String mediaUrl;

    @Size(max = 512, message = "封面地址过长")
    private String coverUrl;

    @NotBlank(message = "胶囊标题不能为空")
    @Size(max = 128, message = "胶囊标题不能超过 128 个字符")
    private String title;

    @Size(max = 5000, message = "胶囊文字不能超过 5000 个字符")
    private String message;

    private String customDate;

    @Pattern(regexp = "^(once|yearly)$", message = "不支持的重复类型")
    private String repeatType;

    private String nextTriggerDate;
}
