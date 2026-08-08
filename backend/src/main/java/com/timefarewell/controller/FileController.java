package com.timefarewell.controller;

import com.timefarewell.common.ApiResponse;
import com.timefarewell.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/file")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @PostMapping("/upload")
    public ApiResponse<String> upload(@RequestParam("file") MultipartFile file,
                                      @RequestParam(value = "folder", defaultValue = "memory") String folder) {
        String url = fileService.upload(file, folder);
        return ApiResponse.success(url);
    }
}
