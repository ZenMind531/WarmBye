package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.entity.Comment;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.mapper.CommentMapper;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.TimeCapsuleMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {
    private final CommentMapper commentMapper;
    private final MemoryMapper memoryMapper;
    private final TimeCapsuleMapper capsuleMapper;
    private final DeceasedMapper deceasedMapper;
    @GetMapping
    public ApiResponse<List<Comment>> list(@RequestAttribute Long userId, @RequestParam String targetType, @RequestParam Long targetId) { requireTargetAccess(userId, targetType, targetId); return ApiResponse.success(commentMapper.selectList(new LambdaQueryWrapper<Comment>().eq(Comment::getTargetType, targetType).eq(Comment::getTargetId, targetId).orderByAsc(Comment::getCreatedAt))); }
    @PostMapping
    public ApiResponse<Comment> create(@RequestAttribute Long userId, @RequestBody Comment comment) { if (comment.getTargetType() == null || comment.getTargetId() == null || comment.getContent() == null || comment.getContent().isBlank()) throw new BizException("评论信息不完整"); requireTargetAccess(userId, comment.getTargetType(), comment.getTargetId()); comment.setId(null); comment.setUserId(userId); commentMapper.insert(comment); return ApiResponse.success(comment); }
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) { Comment comment = commentMapper.selectById(id); if (comment == null) throw new BizException("留言不存在"); if (!userId.equals(comment.getUserId())) throw new BizException("只能删除自己的留言"); commentMapper.deleteById(id); return ApiResponse.success(); }

    private void requireTargetAccess(Long userId, String targetType, Long targetId) {
        if ("memory".equals(targetType)) {
            Memory memory = memoryMapper.selectById(targetId);
            if (memory == null) throw new BizException("记忆不存在");
            if (!deceasedMapper.findAccessibleIds(userId).contains(memory.getDeceasedId())) throw new BizException("无权访问该记忆");
            return;
        }
        if ("capsule".equals(targetType)) {
            TimeCapsule capsule = capsuleMapper.selectById(targetId);
            if (capsule == null) throw new BizException("胶囊不存在");
            if (!userId.equals(capsule.getCreatorId())) throw new BizException("无权访问该胶囊");
            return;
        }
        if ("deceased".equals(targetType)) {
            if (!deceasedMapper.findAccessibleIds(userId).contains(targetId)) {
                throw new BizException("无权访问该共忆空间");
            }
            return;
        }
        throw new BizException("不支持的评论类型");
    }
}
