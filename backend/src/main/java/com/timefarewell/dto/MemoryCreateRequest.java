package com.timefarewell.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MemoryCreateRequest {

    @NotNull(message = "请选择纪念空间")
    private Long deceasedId;

    @Pattern(regexp = "^(photo|live|voice|video|text)$", message = "不支持的记忆类型")
    private String type;

    @Size(max = 2048, message = "媒体地址过长")
    private String mediaUrls;

    @Size(max = 4000, message = "记忆文字不能超过 4000 个字符")
    private String content;

    private LocalDate memoryDate;

    @Size(max = 128, message = "标题不能超过 128 个字符")
    private String title;

    private Integer sortOrder;
}
