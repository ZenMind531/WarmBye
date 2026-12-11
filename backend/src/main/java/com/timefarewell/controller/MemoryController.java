package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.MemoryCreateRequest;
import com.timefarewell.dto.MemoryUpdateRequest;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.Memory;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.service.MediaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/memories")
@RequiredArgsConstructor
public class MemoryController {

    private final MemoryMapper memoryMapper;
    private final DeceasedMapper deceasedMapper;
    private final MediaService mediaService;

    @GetMapping
    public ApiResponse<List<Memory>> list(@RequestAttribute Long userId, @RequestParam Long deceasedId) {
        requireAccess(userId, deceasedId);
        return ApiResponse.success(memoryMapper.selectList(
                new LambdaQueryWrapper<Memory>()
                        .eq(Memory::getDeceasedId, deceasedId)
                        .orderByDesc(Memory::getMemoryDate)
                        .orderByDesc(Memory::getId)
        ));
    }

    @PostMapping
    public ApiResponse<Memory> create(@RequestAttribute Long userId,
                                      @Valid @RequestBody MemoryCreateRequest request) {
        requireAccess(userId, request.getDeceasedId());
        Memory memory = new Memory();
        memory.setDeceasedId(request.getDeceasedId());
        memory.setUserId(userId);
        memory.setType(request.getType() == null || request.getType().isBlank() ? "photo" : request.getType());
        memory.setMediaUrls(request.getMediaUrls());
        memory.setContent(request.getContent());
        memory.setMemoryDate(request.getMemoryDate());
        memory.setTitle(request.getTitle());
        memory.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());
        memoryMapper.insert(memory);
        mediaService.bindMediaReferences(userId, "memory", memory.getId(), memory.getMediaUrls());
        return ApiResponse.success(memory);
    }

    @PutMapping("/{id}")
    public ApiResponse<Memory> update(@RequestAttribute Long userId,
                                      @PathVariable Long id,
                                      @Valid @RequestBody MemoryUpdateRequest request) {
        Memory current = requireOwner(userId, id);
        if (request.getType() != null && !request.getType().isBlank()) {
            current.setType(request.getType());
        }
        current.setMediaUrls(request.getMediaUrls());
        current.setContent(request.getContent());
        current.setMemoryDate(request.getMemoryDate());
        current.setTitle(request.getTitle());
        if (request.getSortOrder() != null) {
            current.setSortOrder(request.getSortOrder());
        }
        memoryMapper.updateById(current);
        mediaService.bindMediaReferences(userId, "memory", current.getId(), current.getMediaUrls());
        return ApiResponse.success(memoryMapper.selectById(id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) {
        Memory memory = requireOwner(userId, id);
        memoryMapper.deleteById(memory.getId());
        mediaService.deleteByResource("memory", List.of(memory.getId()));
        return ApiResponse.success();
    }

    private void requireAccess(Long userId, Long deceasedId) {
        Deceased space = deceasedMapper.selectById(deceasedId);
        if (space == null) {
            throw BizException.notFound("纪念空间不存在");
        }
        if (!deceasedMapper.findAccessibleIds(userId).contains(deceasedId)) {
            throw BizException.forbidden("无权访问该纪念空间");
        }
    }

    private Memory requireOwner(Long userId, Long id) {
        Memory memory = memoryMapper.selectById(id);
        if (memory == null) {
            throw BizException.notFound("记忆不存在");
        }
        if (!userId.equals(memory.getUserId())) {
            throw BizException.forbidden("仅上传者可以修改或删除");
        }
        return memory;
    }
}
