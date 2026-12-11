package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.entity.MediaAsset;
import com.timefarewell.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/file")
@RequiredArgsConstructor
public class FileController {

    private final MediaService mediaService;

    @PostMapping("/upload")
    public ApiResponse<String> upload(@RequestAttribute Long userId,
                                      @RequestParam("file") MultipartFile file,
                                      @RequestParam(value = "folder", defaultValue = "memory") String folder) {
        MediaAsset asset = mediaService.store(userId, file, folder);
        return ApiResponse.success("/api/media/" + asset.getId());
    }
}
