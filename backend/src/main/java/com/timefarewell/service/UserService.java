package com.timefarewell.service;

import com.timefarewell.vo.WxLoginVO;
import com.timefarewell.dto.WxLoginRequest;

public interface UserService {

    /** 微信登录（静默 + 获取用户信息） */
    WxLoginVO wxLogin(WxLoginRequest request);
}
