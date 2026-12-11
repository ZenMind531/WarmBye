package com.timefarewell.service;

import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;

/**
 * 时光胶囊到期主动触达通知扩展接口（支持站内提醒、Webhook/短信/邮件/微信模板消息网关接入）
 */
public interface CapsuleNotificationService {

    void notifyCapsuleReady(TimeCapsule capsule, User creator);
}
