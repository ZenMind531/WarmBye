package com.timefarewell.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.CapsuleCreateRequest;
import com.timefarewell.dto.CapsuleResponse;
import com.timefarewell.dto.CapsuleUpdateRequest;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.TimeCapsuleMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.CapsuleNotificationService;
import com.timefarewell.service.MediaService;
import com.timefarewell.service.TimeCapsuleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TimeCapsuleServiceImpl implements TimeCapsuleService {

    private static final List<DateTimeFormatter> SUPPORTED_FORMATTERS = List.of(
            DateTimeFormatter.ISO_LOCAL_DATE_TIME,
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
    );

    private final TimeCapsuleMapper capsuleMapper;
    private final MediaService mediaService;
    private final UserMapper userMapper;
    private final CapsuleNotificationService notificationService;

    @Override
    @Transactional
    public List<CapsuleResponse> list(long userId) {
        refreshDueForUser(userId);
        List<TimeCapsule> items = capsuleMapper.selectList(
                new LambdaQueryWrapper<TimeCapsule>()
                        .eq(TimeCapsule::getCreatorId, userId)
                        .orderByDesc(TimeCapsule::getCreatedAt)
        );
        return items.stream()
                .map(item -> "opened".equals(item.getStatus())
                        ? new CapsuleResponse(
                        item.getId(), item.getDeceasedId(), item.getTitle(), item.getType(),
                        item.getMessage(), null, item.getCustomDate(), item.getRepeatType(),
                        item.getNextTriggerDate(), item.getStatus(), item.getCreatedAt(), item.getUpdatedAt())
                        : CapsuleResponse.sealedFrom(item))
                .toList();
    }

    @Override
    @Transactional
    public CapsuleResponse create(long userId, CapsuleCreateRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw BizException.badRequest("胶囊标题不能为空");
        }
        boolean hasMessage = request.getMessage() != null && !request.getMessage().isBlank();
        boolean hasMedia = request.getMediaUrl() != null && !request.getMediaUrl().isBlank();
        if (!hasMessage && !hasMedia) {
            throw BizException.badRequest("请写下文字或上传媒体");
        }
        LocalDateTime unlockAt = parseUnlockTime(request.getNextTriggerDate());
        if (!unlockAt.isAfter(LocalDateTime.now())) {
            throw BizException.badRequest("开启时间需要晚于当前时间");
        }

        TimeCapsule capsule = new TimeCapsule();
        capsule.setCreatorId(userId);
        capsule.setDeceasedId(request.getDeceasedId());
        capsule.setTitle(request.getTitle().trim());
        capsule.setType(request.getType() == null || request.getType().isBlank() ? "voice" : request.getType());
        capsule.setMessage(hasMessage ? request.getMessage().trim() : null);
        capsule.setMediaUrl(hasMedia ? request.getMediaUrl().trim() : null);
        capsule.setCoverUrl(request.getCoverUrl());
        capsule.setTriggerRule(request.getTriggerRule() == null || request.getTriggerRule().isBlank() ? "custom" : request.getTriggerRule());
        capsule.setCustomDate(request.getCustomDate() != null ? request.getCustomDate() : request.getNextTriggerDate());
        capsule.setRepeatType(request.getRepeatType() == null || request.getRepeatType().isBlank() ? "once" : request.getRepeatType());
        capsule.setNextTriggerDate(unlockAt);
        capsule.setStatus("pending");
        capsule.setEnabled(1);
        capsule.setDeliveryCount(0);

        capsuleMapper.insert(capsule);
        mediaService.bindMediaReferences(userId, "capsule", capsule.getId(), capsule.getMediaUrl());
        return CapsuleResponse.sealedFrom(capsule);
    }

    @Override
    @Transactional
    public CapsuleResponse detail(long userId, long id) {
        TimeCapsule capsule = requireOwner(userId, id);
        if ("pending".equals(capsule.getStatus())
                && capsule.getNextTriggerDate() != null
                && !capsule.getNextTriggerDate().isAfter(LocalDateTime.now())) {
            capsule.setStatus("ready");
            capsuleMapper.updateById(capsule);
            dispatchNotificationSafely(capsule, userMapper.selectById(userId));
        }
        return CapsuleResponse.from(capsule);
    }

    @Override
    @Transactional
    public CapsuleResponse open(long userId, long id) {
        TimeCapsule capsule = requireOwner(userId, id);
        if (capsule.getNextTriggerDate() != null && capsule.getNextTriggerDate().isAfter(LocalDateTime.now())) {
            throw BizException.conflict("尚未到开启时间");
        }
        if (!"opened".equals(capsule.getStatus())) {
            capsule.setStatus("opened");
            int currentCount = capsule.getDeliveryCount() == null ? 0 : capsule.getDeliveryCount();
            capsule.setDeliveryCount(currentCount + 1);
            capsuleMapper.updateById(capsule);
        }
        return CapsuleResponse.openedFrom(capsule);
    }

    @Override
    @Transactional
    public CapsuleResponse update(long userId, long id, CapsuleUpdateRequest request) {
        TimeCapsule current = requireOwner(userId, id);
        if ("opened".equals(current.getStatus())) {
            throw BizException.conflict("已开启的胶囊不可修改");
        }
        current.setTitle(request.getTitle().trim());
        if (request.getType() != null && !request.getType().isBlank()) {
            current.setType(request.getType());
        }
        if (request.getMessage() != null) {
            current.setMessage(request.getMessage().trim());
        }
        if (request.getMediaUrl() != null) {
            current.setMediaUrl(request.getMediaUrl().trim());
        }
        if (request.getCoverUrl() != null) {
            current.setCoverUrl(request.getCoverUrl());
        }
        if (request.getCustomDate() != null) {
            current.setCustomDate(request.getCustomDate());
        }
        if (request.getRepeatType() != null && !request.getRepeatType().isBlank()) {
            current.setRepeatType(request.getRepeatType());
        }
        if (request.getNextTriggerDate() != null && !request.getNextTriggerDate().isBlank()) {
            LocalDateTime nextTime = parseUnlockTime(request.getNextTriggerDate());
            current.setNextTriggerDate(nextTime);
            current.setStatus(nextTime.isAfter(LocalDateTime.now()) ? "pending" : "ready");
        }
        capsuleMapper.updateById(current);
        TimeCapsule updated = capsuleMapper.selectById(id);
        return CapsuleResponse.from(updated != null ? updated : current);
    }

    @Override
    @Transactional
    public void delete(long userId, long id) {
        TimeCapsule current = requireOwner(userId, id);
        capsuleMapper.deleteById(current.getId());
        mediaService.deleteByResource("capsule", List.of(current.getId()));
    }

    @Override
    @Transactional
    public long countReadyCapsules(long userId) {
        refreshDueForUser(userId);
        Long count = capsuleMapper.selectCount(
                new LambdaQueryWrapper<TimeCapsule>()
                        .eq(TimeCapsule::getCreatorId, userId)
                        .eq(TimeCapsule::getStatus, "ready")
        );
        return count == null ? 0L : count;
    }

    @Override
    @Scheduled(fixedDelayString = "${app.capsule.refresh-interval-ms:60000}")
    @Transactional
    public int refreshAllDueCapsules() {
        List<TimeCapsule> dueList = capsuleMapper.selectList(
                new LambdaQueryWrapper<TimeCapsule>()
                        .eq(TimeCapsule::getStatus, "pending")
                        .eq(TimeCapsule::getEnabled, 1)
                        .le(TimeCapsule::getNextTriggerDate, LocalDateTime.now())
        );
        if (dueList.isEmpty()) {
            return 0;
        }
        Set<Long> creatorIds = dueList.stream().map(TimeCapsule::getCreatorId).collect(Collectors.toSet());
        Map<Long, User> creatorMap = userMapper.selectBatchIds(creatorIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        for (TimeCapsule capsule : dueList) {
            capsule.setStatus("ready");
            capsuleMapper.updateById(capsule);
            dispatchNotificationSafely(capsule, creatorMap.get(capsule.getCreatorId()));
        }
        log.info("定时调度刷新到期时光胶囊 {} 颗 -> ready 并触发通知钩子", dueList.size());
        return dueList.size();
    }

    private void refreshDueForUser(long userId) {
        List<TimeCapsule> pending = capsuleMapper.selectList(
                new LambdaQueryWrapper<TimeCapsule>()
                        .eq(TimeCapsule::getCreatorId, userId)
                        .eq(TimeCapsule::getStatus, "pending")
                        .le(TimeCapsule::getNextTriggerDate, LocalDateTime.now())
        );
        if (pending.isEmpty()) {
            return;
        }
        User creator = userMapper.selectById(userId);
        for (TimeCapsule capsule : pending) {
            capsule.setStatus("ready");
            capsuleMapper.updateById(capsule);
            dispatchNotificationSafely(capsule, creator);
        }
    }

    private void dispatchNotificationSafely(TimeCapsule capsule, User creator) {
        try {
            notificationService.notifyCapsuleReady(capsule, creator);
        } catch (Exception e) {
            log.warn("胶囊到期通知分发异常 capsuleId={}: {}", capsule.getId(), e.getMessage());
        }
    }

    private TimeCapsule requireOwner(long userId, long id) {
        TimeCapsule capsule = capsuleMapper.selectById(id);
        if (capsule == null) {
            throw BizException.notFound("胶囊不存在");
        }
        if (!Long.valueOf(userId).equals(capsule.getCreatorId())) {
            throw BizException.forbidden("无权访问该胶囊");
        }
        return capsule;
    }

    public static LocalDateTime parseUnlockTime(String raw) {
        if (raw == null || raw.isBlank()) {
            throw BizException.badRequest("请设定开启时间");
        }
        String trimmed = raw.trim();
        for (DateTimeFormatter formatter : SUPPORTED_FORMATTERS) {
            try {
                return LocalDateTime.parse(trimmed, formatter);
            } catch (DateTimeParseException ignored) {
            }
        }
        try {
            return LocalDate.parse(trimmed, DateTimeFormatter.ISO_LOCAL_DATE).atStartOfDay();
        } catch (DateTimeParseException e) {
            throw BizException.badRequest("开启时间格式不正确");
        }
    }
}
