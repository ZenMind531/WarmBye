package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.entity.Memory;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MemoryMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/memories")
@RequiredArgsConstructor
public class MemoryController {
    private final MemoryMapper memoryMapper;
    private final DeceasedMapper deceasedMapper;

    @GetMapping
    public ApiResponse<List<Memory>> list(@RequestAttribute Long userId, @RequestParam Long deceasedId) { requireAccess(userId, deceasedId); return ApiResponse.success(memoryMapper.selectList(new LambdaQueryWrapper<Memory>().eq(Memory::getDeceasedId, deceasedId).orderByDesc(Memory::getMemoryDate).orderByDesc(Memory::getId))); }
    @PostMapping
    public ApiResponse<Memory> create(@RequestAttribute Long userId, @RequestBody Memory memory) { if (memory.getDeceasedId() == null) throw new BizException("请选择纪念空间"); requireAccess(userId, memory.getDeceasedId()); memory.setId(null); memory.setUserId(userId); if (memory.getType() == null) memory.setType("photo"); memoryMapper.insert(memory); return ApiResponse.success(memory); }
    @PutMapping("/{id}")
    public ApiResponse<Memory> update(@RequestAttribute Long userId, @PathVariable Long id, @RequestBody Memory request) { Memory current = requireOwner(userId, id); request.setId(id); request.setUserId(current.getUserId()); request.setDeceasedId(current.getDeceasedId()); memoryMapper.updateById(request); return ApiResponse.success(memoryMapper.selectById(id)); }
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) { memoryMapper.deleteById(requireOwner(userId, id).getId()); return ApiResponse.success(); }
    private void requireAccess(Long userId, Long deceasedId) { if (!deceasedMapper.findAccessibleIds(userId).contains(deceasedId)) throw new BizException("无权访问该纪念空间"); }
    private Memory requireOwner(Long userId, Long id) { Memory memory = memoryMapper.selectById(id); if (memory == null) throw new BizException("记忆不存在"); if (!userId.equals(memory.getUserId())) throw new BizException("仅上传者可以修改或删除"); return memory; }
}
