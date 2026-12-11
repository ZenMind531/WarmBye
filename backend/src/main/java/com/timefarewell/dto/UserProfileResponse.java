package com.timefarewell.dto;

import com.timefarewell.entity.User;

public record UserProfileResponse(Long id, String nickname, String avatarUrl, String phone, boolean isAdmin) {
    public static UserProfileResponse from(User user, boolean isAdmin) {
        return new UserProfileResponse(user.getId(), user.getNickname(), user.getAvatarUrl(), user.getPhone(), isAdmin);
    }

    public static UserProfileResponse from(User user) {
        return from(user, "admin".equalsIgnoreCase(user.getRole()));
    }
}
