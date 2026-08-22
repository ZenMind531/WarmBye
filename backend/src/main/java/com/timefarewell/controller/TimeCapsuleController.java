package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.mapper.TimeCapsuleMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/capsules")
@RequiredArgsConstructor
public class TimeCapsuleController {
    private final TimeCapsuleMapper capsuleMapper;

    @GetMapping
    public ApiResponse<List<TimeCapsule>> list(@RequestAttribute Long userId) {
        refreshDue(userId);
        return ApiResponse.success(capsuleMapper.selectList(new LambdaQueryWrapper<TimeCapsule>().eq(TimeCapsule::getCreatorId, userId).orderByDesc(TimeCapsule::getCreatedAt)));
    }

    @PostMapping
    public ApiResponse<TimeCapsule> create(@RequestAttribute Long userId, @RequestBody TimeCapsule capsule) {
        if (capsule.getTitle() == null || capsule.getTitle().isBlank()) throw new BizException("胶囊标题不能为空");
        if (capsule.getNextTriggerDate() == null) throw new BizException("请设定开启日期");
        if (capsule.getMessage() == null && capsule.getMediaUrl() == null) throw new BizException("请写下文字或上传媒体");
        capsule.setId(null); capsule.setCreatorId(userId); capsule.setStatus("pending"); capsule.setEnabled(1); capsule.setDeliveryCount(0);
        if (capsule.getRepeatType() == null) capsule.setRepeatType("once");
        if (capsule.getType() == null) capsule.setType("voice");
        capsuleMapper.insert(capsule); return ApiResponse.success(capsule);
    }

    @GetMapping("/{id}")
    public ApiResponse<TimeCapsule> detail(@RequestAttribute Long userId, @PathVariable Long id) { return ApiResponse.success(requireOwner(userId, id)); }

    @PostMapping("/{id}/open")
    public ApiResponse<TimeCapsule> open(@RequestAttribute Long userId, @PathVariable Long id) {
        TimeCapsule capsule = requireOwner(userId, id);
        if (capsule.getNextTriggerDate().isAfter(LocalDateTime.now())) throw new BizException("尚未到开启时间");
        if (!"opened".equals(capsule.getStatus())) { capsule.setStatus("opened"); capsule.setDeliveryCount(capsule.getDeliveryCount() + 1); capsuleMapper.updateById(capsule); }
        return ApiResponse.success(capsule);
    }

    @PutMapping("/{id}")
    public ApiResponse<TimeCapsule> update(@RequestAttribute Long userId, @PathVariable Long id, @RequestBody TimeCapsule request) { TimeCapsule current = requireOwner(userId, id); request.setId(id); request.setCreatorId(current.getCreatorId()); request.setDeliveryCount(current.getDeliveryCount()); request.setStatus(current.getStatus()); capsuleMapper.updateById(request); return ApiResponse.success(capsuleMapper.selectById(id)); }
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) { capsuleMapper.deleteById(requireOwner(userId, id).getId()); return ApiResponse.success(); }

    private void refreshDue(Long userId) { List<TimeCapsule> pending = capsuleMapper.selectList(new LambdaQueryWrapper<TimeCapsule>().eq(TimeCapsule::getCreatorId, userId).eq(TimeCapsule::getStatus, "pending").le(TimeCapsule::getNextTriggerDate, LocalDateTime.now())); pending.forEach(capsule -> { capsule.setStatus("ready"); capsuleMapper.updateById(capsule); }); }
    private TimeCapsule requireOwner(Long userId, Long id) { TimeCapsule capsule = capsuleMapper.selectById(id); if (capsule == null) throw new BizException("胶囊不存在"); if (!userId.equals(capsule.getCreatorId())) throw new BizException("无权访问该胶囊"); return capsule; }
}
