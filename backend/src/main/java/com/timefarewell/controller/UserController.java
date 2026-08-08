package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.dto.WxLoginRequest;
import com.timefarewell.service.UserService;
import com.timefarewell.vo.WxLoginVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/wx-login")
    public ApiResponse<WxLoginVO> wxLogin(@Valid @RequestBody WxLoginRequest request) {
        WxLoginVO result = userService.wxLogin(request);
        return ApiResponse.success(result);
    }
}
