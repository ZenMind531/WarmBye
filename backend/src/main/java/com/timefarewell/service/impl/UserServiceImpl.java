package com.timefarewell.service.impl;

import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.timefarewell.common.BizException;
import com.timefarewell.config.SecurityConfig;
import com.timefarewell.dto.WxLoginRequest;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.UserService;
import com.timefarewell.vo.UserInfoVO;
import com.timefarewell.vo.WxLoginVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final SecurityConfig securityConfig;

    @Value("${wechat.app-id}")
    private String appId;

    @Value("${wechat.app-secret}")
    private String appSecret;

    private static final String WX_CODE2SESSION_URL =
            "https://api.weixin.qq.com/sns/jscode2session?appid=%s&secret=%s&js_code=%s&grant_type=authorization_code";

    @Override
    @Transactional
    public WxLoginVO wxLogin(WxLoginRequest request) {
        // 1. 调微信接口获取 openid
        String url = String.format(WX_CODE2SESSION_URL, appId, appSecret, request.getCode());
        String openid;
        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .GET()
                    .build();
            HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
            JSONObject json = JSONUtil.parseObj(resp.body());

            if (json.containsKey("errcode") && json.getInt("errcode") != 0) {
                log.error("微信登录失败: {}", resp.body());
                throw new BizException("微信登录失败，请重试");
            }
            openid = json.getStr("openid");
        } catch (BizException e) {
            throw e;
        } catch (Exception e) {
            log.error("调用微信接口异常", e);
            throw new BizException("登录服务异常");
        }

        // 2. 查找或创建用户
        User user = userMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<User>()
                        .eq(User::getOpenid, openid));
        if (user == null) {
            user = new User();
            user.setOpenid(openid);
            user.setNickname(request.getNickname() != null ? request.getNickname() : "纪念者");
            user.setAvatarUrl(request.getAvatarUrl());
            userMapper.insert(user);
        } else {
            // 更新头像昵称
            if (request.getNickname() != null) {
                user.setNickname(request.getNickname());
            }
            if (request.getAvatarUrl() != null) {
                user.setAvatarUrl(request.getAvatarUrl());
            }
            userMapper.updateById(user);
        }

        // 3. 生成 JWT
        String token = securityConfig.generateToken(user.getId());

        return WxLoginVO.builder()
                .token(token)
                .user(UserInfoVO.builder()
                        .id(user.getId())
                        .nickname(user.getNickname())
                        .avatarUrl(user.getAvatarUrl())
                        .phone(user.getPhone())
                        .build())
                .build();
    }
}
