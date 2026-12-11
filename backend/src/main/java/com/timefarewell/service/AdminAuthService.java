package com.timefarewell.service;

import com.timefarewell.common.BizException;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AdminAuthService {

    private final UserMapper userMapper;
    private final Set<String> adminPhones;

    public AdminAuthService(
            UserMapper userMapper,
            @Value("${app.admin-phones:13272234156,13900000000}") String adminPhonesConfig
    ) {
        this.userMapper = userMapper;
        this.adminPhones = Arrays.stream(adminPhonesConfig.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
    }

    public boolean isAdmin(User user) {
        if (user == null) {
            return false;
        }
        if ("admin".equalsIgnoreCase(user.getRole())) {
            return true;
        }
        return user.getPhone() != null && adminPhones.contains(user.getPhone().trim());
    }

    public User requireAdmin(Long userId) {
        if (userId == null) {
            throw BizException.unauthorized("未登录");
        }
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw BizException.notFound("用户不存在");
        }
        if (!isAdmin(user)) {
            throw BizException.forbidden("仅课题组后台研究人员可查看心理评估结论数据");
        }
        return user;
    }
}
