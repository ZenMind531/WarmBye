package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.dto.CapsuleCreateRequest;
import com.timefarewell.dto.CapsuleResponse;
import com.timefarewell.dto.CapsuleUpdateRequest;
import com.timefarewell.service.TimeCapsuleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/capsules")
@RequiredArgsConstructor
public class TimeCapsuleController {

    private final TimeCapsuleService capsuleService;

    @GetMapping
    public ApiResponse<List<CapsuleResponse>> list(@RequestAttribute Long userId) {
        return ApiResponse.success(capsuleService.list(userId));
    }

    @GetMapping("/ready-count")
    public ApiResponse<Long> readyCount(@RequestAttribute Long userId) {
        return ApiResponse.success(capsuleService.countReadyCapsules(userId));
    }

    @PostMapping
    public ApiResponse<CapsuleResponse> create(@RequestAttribute Long userId,
                                               @Valid @RequestBody CapsuleCreateRequest request) {
        return ApiResponse.success(capsuleService.create(userId, request));
    }

    @GetMapping("/{id}")
    public ApiResponse<CapsuleResponse> detail(@RequestAttribute Long userId, @PathVariable Long id) {
        return ApiResponse.success(capsuleService.detail(userId, id));
    }

    @PostMapping("/{id}/open")
    public ApiResponse<CapsuleResponse> open(@RequestAttribute Long userId, @PathVariable Long id) {
        return ApiResponse.success(capsuleService.open(userId, id));
    }

    @PutMapping("/{id}")
    public ApiResponse<CapsuleResponse> update(@RequestAttribute Long userId,
                                               @PathVariable Long id,
                                               @Valid @RequestBody CapsuleUpdateRequest request) {
        return ApiResponse.success(capsuleService.update(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@RequestAttribute Long userId, @PathVariable Long id) {
        capsuleService.delete(userId, id);
        return ApiResponse.success();
    }
}
