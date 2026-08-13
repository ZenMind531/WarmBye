package com.timefarewell.dto;

import com.timefarewell.entity.User;

public record UserProfileResponse(Long id, String nickname, String avatarUrl, String phone) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(user.getId(), user.getNickname(), user.getAvatarUrl(), user.getPhone());
    }
}
