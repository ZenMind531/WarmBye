package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.dto.DeceasedCreateRequest;
import com.timefarewell.dto.DeceasedUpdateRequest;
import com.timefarewell.dto.JoinSpaceRequest;
import com.timefarewell.entity.Deceased;
import com.timefarewell.entity.FamilyMember;
import com.timefarewell.service.DeceasedService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deceased")
@RequiredArgsConstructor
public class DeceasedController {

    private final DeceasedService deceasedService;

    @GetMapping
    public ApiResponse<List<Deceased>> list(@RequestAttribute Long userId) {
        return ApiResponse.success(deceasedService.list(userId));
    }

    @PostMapping
    public ApiResponse<Deceased> create(@RequestAttribute Long userId,
                                        @Valid @RequestBody DeceasedCreateRequest request) {
        return ApiResponse.success(deceasedService.create(userId, request));
    }

    @GetMapping("/{id}")
    public ApiResponse<Deceased> detail(@RequestAttribute Long userId, @PathVariable Long id) {
        return ApiResponse.success(deceasedService.detail(userId, id));
    }

    @PutMapping("/{id}")
    public ApiResponse<Deceased> update(@RequestAttribute Long userId,
                                        @PathVariable Long id,
                                        @Valid @RequestBody DeceasedUpdateRequest request) {
        return ApiResponse.success(deceasedService.update(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) {
        deceasedService.delete(userId, id);
        return ApiResponse.success();
    }

    @PostMapping("/{id}/members")
    public ApiResponse<Void> addMember(@RequestAttribute Long userId,
                                       @PathVariable Long id,
                                       @RequestParam String phone) {
        deceasedService.addMember(userId, id, phone);
        return ApiResponse.success();
    }

    @PostMapping("/join")
    public ApiResponse<Deceased> join(@RequestAttribute Long userId,
                                      @RequestParam(required = false) String inviteCode,
                                      @RequestBody(required = false) JoinSpaceRequest body) {
        String code = (body != null && body.getInviteCode() != null && !body.getInviteCode().isBlank())
                ? body.getInviteCode()
                : inviteCode;
        return ApiResponse.success(deceasedService.join(userId, code));
    }

    @GetMapping("/{id}/members")
    public ApiResponse<List<FamilyMember>> members(@RequestAttribute Long userId, @PathVariable Long id) {
        return ApiResponse.success(deceasedService.members(userId, id));
    }

    @DeleteMapping("/{id}/members/{memberUserId}")
    public ApiResponse<Void> removeMember(@RequestAttribute Long userId,
                                          @PathVariable Long id,
                                          @PathVariable Long memberUserId) {
        deceasedService.removeMember(userId, id, memberUserId);
        return ApiResponse.success();
    }
}
