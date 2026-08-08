package com.timefarewell.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class WxLoginRequest {

    @NotBlank(message = "微信登录code不能为空")
    private String code;

    /** 用户头像（微信新版头像获取需 button open-type="chooseAvatar"） */
    private String avatarUrl;

    /** 用户昵称 */
    private String nickname;
}
