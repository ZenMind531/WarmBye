package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class DeceasedCreateRequest {

    @NotBlank(message = "姓名不能为空")
    @Size(max = 64, message = "姓名不能超过 64 个字符")
    private String name;

    @Size(max = 512, message = "头像地址过长")
    private String avatarUrl;

    private LocalDate birthDate;

    private LocalDate deathDate;

    @Size(max = 4000, message = "简介不能超过 4000 个字符")
    private String biography;

    @Size(max = 32, message = "关系标签不能超过 32 个字符")
    private String relationTag;

    @Pattern(regexp = "^(private|family|public)$", message = "不支持的可见范围")
    private String visibility;

    @Size(max = 512, message = "封面图地址过长")
    private String coverUrl;
}
