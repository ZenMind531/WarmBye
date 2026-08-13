package com.timefarewell.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.ApiResponse;
import com.timefarewell.common.BizException;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;
import com.timefarewell.entity.User;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.FamilyMemberMapper;
import com.timefarewell.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.security.SecureRandom;

@RestController
@RequestMapping("/api/deceased")
@RequiredArgsConstructor
public class DeceasedController {
    private static final char[] INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".toCharArray();
    private static final SecureRandom RANDOM = new SecureRandom();
    private final DeceasedMapper deceasedMapper;
    private final FamilyMemberMapper familyMemberMapper;
    private final UserMapper userMapper;

    @GetMapping
    public ApiResponse<List<Deceased>> list(@RequestAttribute Long userId) {
        List<Long> ids = deceasedMapper.findAccessibleIds(userId);
        return ApiResponse.success(ids.isEmpty()
                ? List.of()
                : deceasedMapper.selectList(new LambdaQueryWrapper<Deceased>().in(Deceased::getId, ids)));
    }

    @PostMapping
    public ApiResponse<Deceased> create(@RequestAttribute Long userId, @RequestBody Deceased deceased) {
        if (deceased.getName() == null || deceased.getName().isBlank()) throw new BizException("姓名不能为空");
        deceased.setId(null); deceased.setCreatorId(userId);
        if (deceased.getVisibility() == null) deceased.setVisibility("family");
        if (deceased.getInviteCode() == null || deceased.getInviteCode().isBlank()) {
            deceased.setInviteCode(createInviteCode());
        }
        deceasedMapper.insert(deceased);
        FamilyMember member = new FamilyMember(); member.setDeceasedId(deceased.getId()); member.setUserId(userId); member.setRole("creator");
        familyMemberMapper.insert(member);
        return ApiResponse.success(deceased);
    }

    @GetMapping("/{id}")
    public ApiResponse<Deceased> detail(@RequestAttribute Long userId, @PathVariable Long id) { return ApiResponse.success(requireAccess(userId, id)); }

    @PutMapping("/{id}")
    public ApiResponse<Deceased> update(@RequestAttribute Long userId, @PathVariable Long id, @RequestBody Deceased request) {
        Deceased current = requireOwner(userId, id);
        request.setId(id); request.setCreatorId(current.getCreatorId());
        deceasedMapper.updateById(request);
        return ApiResponse.success(deceasedMapper.selectById(id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) { deceasedMapper.deleteById(requireOwner(userId, id).getId()); return ApiResponse.success(); }

    @PostMapping("/{id}/members")
    public ApiResponse<Void> addMember(@RequestAttribute Long userId, @PathVariable Long id, @RequestParam String phone) {
        requireOwner(userId, id);
        User memberUser = userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (memberUser == null) throw new BizException("该手机号尚未注册");
        if (familyMemberMapper.selectCount(new LambdaQueryWrapper<FamilyMember>().eq(FamilyMember::getDeceasedId, id).eq(FamilyMember::getUserId, memberUser.getId())) > 0) throw new BizException("该成员已在空间中");
        FamilyMember member = new FamilyMember(); member.setDeceasedId(id); member.setUserId(memberUser.getId()); member.setRole("member"); familyMemberMapper.insert(member);
        return ApiResponse.success();
    }

    @PostMapping("/join")
    public ApiResponse<Deceased> join(@RequestAttribute Long userId, @RequestParam String inviteCode) {
        Deceased deceased = deceasedMapper.selectOne(new LambdaQueryWrapper<Deceased>()
                .eq(Deceased::getInviteCode, inviteCode.trim().toUpperCase()));
        if (deceased == null) throw new BizException("邀请码无效");
        if (familyMemberMapper.selectCount(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, deceased.getId())
                .eq(FamilyMember::getUserId, userId)) == 0) {
            FamilyMember member = new FamilyMember();
            member.setDeceasedId(deceased.getId());
            member.setUserId(userId);
            member.setRole("member");
            familyMemberMapper.insert(member);
        }
        return ApiResponse.success(deceased);
    }

    @GetMapping("/{id}/members")
    public ApiResponse<List<FamilyMember>> members(@RequestAttribute Long userId, @PathVariable Long id) {
        requireAccess(userId, id);
        return ApiResponse.success(familyMemberMapper.selectList(
                new LambdaQueryWrapper<FamilyMember>()
                        .eq(FamilyMember::getDeceasedId, id)
                        .orderByAsc(FamilyMember::getCreatedAt)));
    }

    @DeleteMapping("/{id}/members/{memberUserId}")
    public ApiResponse<Void> removeMember(@RequestAttribute Long userId,
                                          @PathVariable Long id,
                                          @PathVariable Long memberUserId) {
        Deceased deceased = requireOwner(userId, id);
        if (deceased.getCreatorId().equals(memberUserId)) {
            throw new BizException("创建者不能从空间中移除");
        }
        int deleted = familyMemberMapper.delete(new LambdaQueryWrapper<FamilyMember>()
                .eq(FamilyMember::getDeceasedId, id)
                .eq(FamilyMember::getUserId, memberUserId));
        if (deleted == 0) throw new BizException("成员不存在");
        return ApiResponse.success();
    }

    private Deceased requireAccess(Long userId, Long id) { if (!deceasedMapper.findAccessibleIds(userId).contains(id)) throw new BizException("无权访问该纪念空间"); Deceased item = deceasedMapper.selectById(id); if (item == null) throw new BizException("纪念空间不存在"); return item; }
    private Deceased requireOwner(Long userId, Long id) { Deceased item = requireAccess(userId, id); if (!userId.equals(item.getCreatorId())) throw new BizException("仅创建者可以执行此操作"); return item; }
    private String createInviteCode() {
        String code;
        do {
            StringBuilder builder = new StringBuilder(12);
            for (int index = 0; index < 12; index++) builder.append(INVITE_ALPHABET[RANDOM.nextInt(INVITE_ALPHABET.length)]);
            code = builder.toString();
        } while (deceasedMapper.selectCount(new LambdaQueryWrapper<Deceased>().eq(Deceased::getInviteCode, code)) > 0);
        return code;
    }
}
