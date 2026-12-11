package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.config.SecurityConfig;
import com.timefarewell.dto.PasswordLoginRequest;
import com.timefarewell.dto.RegisterRequest;
import com.timefarewell.dto.UserProfileResponse;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.AdminAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final SecurityConfig securityConfig;
    private final AdminAuthService adminAuthService;

    @PostMapping("/register")
    public ApiResponse<Map<String, Object>> register(@Valid @RequestBody RegisterRequest request) {
        if (userMapper.selectCount(new LambdaQueryWrapper<User>().eq(User::getPhone, request.getPhone())) > 0) {
            throw BizException.conflict("该手机号已注册");
        }
        User user = new User();
        user.setPhone(request.getPhone());
        user.setNickname(request.getNickname().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(adminAuthService.isAdmin(user) ? "admin" : "user");
        try {
            userMapper.insert(user);
        } catch (DuplicateKeyException e) {
            throw BizException.conflict("该手机号已注册");
        }
        return ApiResponse.success(authResult(user));
    }

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@Valid @RequestBody PasswordLoginRequest request) {
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, request.getPhone()));
        if (user == null || user.getPasswordHash() == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw BizException.unauthorized("手机号或密码错误");
        }
        return ApiResponse.success(authResult(user));
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> me(@RequestAttribute Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw BizException.notFound("用户不存在");
        }
        return ApiResponse.success(UserProfileResponse.from(user, adminAuthService.isAdmin(user)));
    }

    private Map<String, Object> authResult(User user) {
        return Map.of(
                "token", securityConfig.generateToken(user.getId()),
                "user", UserProfileResponse.from(user, adminAuthService.isAdmin(user))
        );
    }
}
