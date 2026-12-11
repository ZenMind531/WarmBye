package com.timefarewell.service.impl;

import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;
import com.timefarewell.service.CapsuleNotificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Service
public class CapsuleNotificationServiceImpl implements CapsuleNotificationService {

    private final String webhookUrl;
    private final RestClient restClient;

    public CapsuleNotificationServiceImpl(
            @Value("${app.capsule.notify-webhook-url:}") String webhookUrl
    ) {
        this.webhookUrl = webhookUrl == null ? "" : webhookUrl.trim();
        this.restClient = RestClient.create();
    }

    @Override
    public void notifyCapsuleReady(TimeCapsule capsule, User creator) {
        String recipientName = creator != null ? creator.getNickname() : ("用户#" + capsule.getCreatorId());
        String phone = creator != null ? creator.getPhone() : "";
        log.info("[时光胶囊到期触达] capsuleId={}, title=\"{}\", recipient={}, unlockAt={}",
                capsule.getId(), capsule.getTitle(), recipientName, capsule.getNextTriggerDate());

        if (webhookUrl.isEmpty()) {
            return;
        }

        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("event", "CAPSULE_READY");
            payload.put("capsuleId", capsule.getId());
            payload.put("title", capsule.getTitle());
            payload.put("recipientName", recipientName);
            payload.put("recipientPhone", phone);
            payload.put("unlockAt", String.valueOf(capsule.getNextTriggerDate()));
            payload.put("gentleCopy", "您在「时光告别」封存的一段时光已到达设定时刻，可以在安静准备好时前往开启。");

            restClient.post()
                    .uri(webhookUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            // 外部网关波动不影响胶囊状态流转
            log.warn("[时光胶囊到期触达] 外部通知网关调用失败 capsuleId={}: {}", capsule.getId(), e.getMessage());
        }
    }
}
