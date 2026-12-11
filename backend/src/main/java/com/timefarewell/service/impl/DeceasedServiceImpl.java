package com.timefarewell.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.DeceasedCreateRequest;
import com.timefarewell.dto.DeceasedUpdateRequest;
import com.timefarewell.entity.Comment;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.CommentMapper;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.FamilyMemberMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.UserMapper;
import com.timefarewell.service.DeceasedService;
import com.timefarewell.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class DeceasedServiceImpl implements DeceasedService {

    private static final String INVITE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final char[] INVITE_ALPHABET = INVITE_CHARS.toCharArray();
    private static final Pattern INVITE_PATTERN = Pattern.compile("^[" + INVITE_CHARS + "]{12}$");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final DeceasedMapper deceasedMapper;
    private final FamilyMemberMapper familyMemberMapper;
    private final UserMapper userMapper;
    private final MemoryMapper memoryMapper;
    private final CommentMapper commentMapper;
    private final MediaService mediaService;

    @Override
    public String normalizeInviteCode(String value) {
        if (value == null || value.isBlank()) {
            throw BizException.badRequest("请输入 12 位邀请码");
        }
        String normalized = value.trim().toUpperCase();
        if (!INVITE_PATTERN.matcher(normalized).matches()) {
            throw BizException.badRequest("邀请码格式不正确，请输入 12 位有效邀请码");
        }
        return normalized;
    }

    @Override
    public List<Deceased> list(long userId) {
        List<Long> ids = deceasedMapper.findAccessibleIds(userId);
        return ids.isEmpty()
                ? List.of()
                : deceasedMapper.selectList(new LambdaQueryWrapper<Deceased>().in(Deceased::getId, ids));
    }

    @Override
    @Transactional
    public Deceased create(long userId, DeceasedCreateRequest request) {
        if (request == null || request.getName() == null || request.getName().isBlank()) {
            throw BizException.badRequest("姓名不能为空");
        }
        Deceased deceased = new Deceased();
        deceased.setCreatorId(userId);
        deceased.setName(request.getName().trim());
        deceased.setAvatarUrl(request.getAvatarUrl());
        deceased.setBirthDate(request.getBirthDate());
        deceased.setDeathDate(request.getDeathDate());
        deceased.setBiography(request.getBiography());
        deceased.setRelationTag(request.getRelationTag());
        deceased.setVisibility(request.getVisibility() == null || request.getVisibility().isBlank()
                ? "family"
                : request.getVisibility());
        deceased.setCoverUrl(request.getCoverUrl());
        deceased.setInviteCode(createInviteCode());

        deceasedMapper.insert(deceased);

        FamilyMember member = new FamilyMember();
        member.setDeceasedId(deceased.getId());
        member.setUserId(userId);
        member.setRole("creator");
        familyMemberMapper.insert(member);

        return deceased;
    }

    @Override
    public Deceased detail(long userId, long id) {
        return requireAccess(userId, id);
    }

    @Override
    @Transactional
    public Deceased update(long userId, long id, DeceasedUpdateRequest request) {
        Deceased current = requireOwner(userId, id);
        current.setName(request.getName().trim());
        current.setAvatarUrl(request.getAvatarUrl());
        current.setBirthDate(request.getBirthDate());
        current.setDeathDate(request.getDeathDate());
        current.setBiography(request.getBiography());
        current.setRelationTag(request.getRelationTag());
        if (request.getVisibility() != null && !request.getVisibility().isBlank()) {
            current.setVisibility(request.getVisibility());
        }
        current.setCoverUrl(request.getCoverUrl());
        deceasedMapper.updateById(current);
        return deceasedMapper.selectById(id);
    }

    @Override
    @Transactional
    public void delete(long userId, long id) {
        Deceased current = requireOwner(userId, id);

        commentMapper.delete(new LambdaQueryWrapper<Comment>()
                .eq(Comment::getTargetType, "deceased")
                .eq(Comment::getTargetId, id));

        List<Memory> memories = memoryMapper.selectList(
                new LambdaQueryWrapper<Memory>().eq(Memory::getDeceasedId, id));
        if (!memories.isEmpty()) {
            List<Long> memoryIds = memories.stream().map(Memory::getId).toList();
            commentMapper.delete(new LambdaQueryWrapper<Comment>()
                    .eq(Comment::getTargetType, "memory")
                    .in(Comment::getTargetId, memoryIds));
            memoryMapper.delete(new LambdaQueryWrapper<Memory>().eq(Memory::getDeceasedId, id));
            mediaService.deleteByResource("memory", memoryIds);
        }

        familyMemberMapper.delete(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, id));
        deceasedMapper.deleteById(current.getId());
    }

    @Override
    @Transactional
    public void addMember(long userId, long id, String phone) {
        requireOwner(userId, id);
        if (phone == null || phone.isBlank()) {
            throw BizException.badRequest("请输入手机号");
        }
        User memberUser = userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone.trim()));
        if (memberUser == null) {
            throw BizException.notFound("该手机号尚未注册");
        }
        if (familyMemberMapper.selectCount(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, id)
                .eq(FamilyMember::getUserId, memberUser.getId())) > 0) {
            throw BizException.conflict("该成员已在空间中");
        }
        FamilyMember member = new FamilyMember();
        member.setDeceasedId(id);
        member.setUserId(memberUser.getId());
        member.setRole("member");
        try {
            familyMemberMapper.insert(member);
        } catch (DuplicateKeyException e) {
            throw BizException.conflict("该成员已在空间中");
        }
    }

    @Override
    @Transactional
    public Deceased join(long userId, String inviteCode) {
        String normalized = normalizeInviteCode(inviteCode);
        Deceased deceased = deceasedMapper.selectOne(new LambdaQueryWrapper<Deceased>()
                .eq(Deceased::getInviteCode, normalized));
        if (deceased == null) {
            throw BizException.notFound("邀请码无效或空间不存在");
        }
        if (familyMemberMapper.selectCount(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, deceased.getId())
                .eq(FamilyMember::getUserId, userId)) == 0) {
            FamilyMember member = new FamilyMember();
            member.setDeceasedId(deceased.getId());
            member.setUserId(userId);
            member.setRole("member");
            try {
                familyMemberMapper.insert(member);
            } catch (DuplicateKeyException ignored) {
                // 幂等处理并发重复加入
            }
        }
        return deceased;
    }

    @Override
    public List<FamilyMember> members(long userId, long id) {
        requireAccess(userId, id);
        return familyMemberMapper.selectList(
                new LambdaQueryWrapper<FamilyMember>()
                        .eq(FamilyMember::getDeceasedId, id)
                        .orderByAsc(FamilyMember::getCreatedAt));
    }

    @Override
    @Transactional
    public void removeMember(long userId, long id, long memberUserId) {
        Deceased deceased = requireOwner(userId, id);
        if (deceased.getCreatorId().equals(memberUserId)) {
            throw BizException.conflict("创建者不能从空间中移除");
        }
        int deleted = familyMemberMapper.delete(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, id)
                .eq(FamilyMember::getUserId, memberUserId));
        if (deleted == 0) {
            throw BizException.notFound("成员不存在");
        }
    }

    private Deceased requireAccess(long userId, long id) {
        Deceased item = deceasedMapper.selectById(id);
        if (item == null) {
            throw BizException.notFound("纪念空间不存在");
        }
        if (!deceasedMapper.findAccessibleIds(userId).contains(id)) {
            throw BizException.forbidden("无权访问该纪念空间");
        }
        return item;
    }

    private Deceased requireOwner(long userId, long id) {
        Deceased item = requireAccess(userId, id);
        if (!Long.valueOf(userId).equals(item.getCreatorId())) {
            throw BizException.forbidden("仅创建者可以执行此操作");
        }
        return item;
    }

    private String createInviteCode() {
        String code;
        do {
            StringBuilder builder = new StringBuilder(12);
            for (int index = 0; index < 12; index++) {
                builder.append(INVITE_ALPHABET[RANDOM.nextInt(INVITE_ALPHABET.length)]);
            }
            code = builder.toString();
        } while (deceasedMapper.selectCount(new LambdaQueryWrapper<Deceased>().eq(Deceased::getInviteCode, code)) > 0);
        return code;
    }
}
