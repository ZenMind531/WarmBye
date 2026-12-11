package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JoinSpaceRequest {

    @NotBlank(message = "请输入邀请码")
    private String inviteCode;
}
