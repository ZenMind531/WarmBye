package com.timefarewell.vo;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class WxLoginVO {

    private String token;
    private UserInfoVO user;
}
