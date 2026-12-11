package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.CommentCreateRequest;
import com.timefarewell.dto.CommentResponse;
import com.timefarewell.entity.Comment;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.CommentMapper;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.TimeCapsuleMapper;
import com.timefarewell.mapper.UserMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentMapper commentMapper;
    private final MemoryMapper memoryMapper;
    private final TimeCapsuleMapper capsuleMapper;
    private final DeceasedMapper deceasedMapper;
    private final UserMapper userMapper;

    @GetMapping
    public ApiResponse<List<CommentResponse>> list(@RequestAttribute Long userId,
                                                   @RequestParam String targetType,
                                                   @RequestParam Long targetId) {
        requireTargetAccess(userId, targetType, targetId);
        List<Comment> comments = commentMapper.selectList(
                new LambdaQueryWrapper<Comment>()
                        .eq(Comment::getTargetType, targetType)
                        .eq(Comment::getTargetId, targetId)
                        .orderByAsc(Comment::getCreatedAt)
        );
        if (comments.isEmpty()) {
            return ApiResponse.success(List.of());
        }
        Set<Long> authorIds = comments.stream().map(Comment::getUserId).collect(Collectors.toSet());
        Map<Long, String> authorNames = userMapper.selectBatchIds(authorIds).stream()
                .collect(Collectors.toMap(User::getId, User::getNickname, (a, b) -> a));

        List<CommentResponse> result = comments.stream()
                .map(comment -> CommentResponse.from(comment, authorNames.get(comment.getUserId())))
                .toList();
        return ApiResponse.success(result);
    }

    @PostMapping
    public ApiResponse<CommentResponse> create(@RequestAttribute Long userId,
                                               @Valid @RequestBody CommentCreateRequest request) {
        requireTargetAccess(userId, request.getTargetType(), request.getTargetId());
        Comment comment = new Comment();
        comment.setTargetType(request.getTargetType());
        comment.setTargetId(request.getTargetId());
        comment.setParentId(request.getParentId());
        comment.setUserId(userId);
        comment.setContent(request.getContent().trim());
        commentMapper.insert(comment);

        User author = userMapper.selectById(userId);
        return ApiResponse.success(CommentResponse.from(comment, author != null ? author.getNickname() : null));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) {
        Comment comment = commentMapper.selectById(id);
        if (comment == null) {
            throw BizException.notFound("留言不存在");
        }
        boolean isAuthor = userId.equals(comment.getUserId());
        boolean isSpaceCreator = false;
        if ("deceased".equals(comment.getTargetType())) {
            Deceased space = deceasedMapper.selectById(comment.getTargetId());
            isSpaceCreator = space != null && userId.equals(space.getCreatorId());
        }
        if (!isAuthor && !isSpaceCreator) {
            throw BizException.forbidden("只能删除自己的留言");
        }
        commentMapper.deleteById(id);
        return ApiResponse.success();
    }

    private void requireTargetAccess(Long userId, String targetType, Long targetId) {
        if ("memory".equals(targetType)) {
            Memory memory = memoryMapper.selectById(targetId);
            if (memory == null) {
                throw BizException.notFound("记忆不存在");
            }
            if (!deceasedMapper.findAccessibleIds(userId).contains(memory.getDeceasedId())) {
                throw BizException.forbidden("无权访问该记忆");
            }
            return;
        }
        if ("capsule".equals(targetType)) {
            TimeCapsule capsule = capsuleMapper.selectById(targetId);
            if (capsule == null) {
                throw BizException.notFound("胶囊不存在");
            }
            if (!userId.equals(capsule.getCreatorId())) {
                throw BizException.forbidden("无权访问该胶囊");
            }
            return;
        }
        if ("deceased".equals(targetType)) {
            Deceased space = deceasedMapper.selectById(targetId);
            if (space == null) {
                throw BizException.notFound("共忆空间不存在");
            }
            if (!deceasedMapper.findAccessibleIds(userId).contains(targetId)) {
                throw BizException.forbidden("无权访问该共忆空间");
            }
            return;
        }
        throw BizException.badRequest("不支持的评论类型");
    }
}
