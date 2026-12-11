package com.timefarewell.controller;

import com.timefarewell.dto.MediaDownload;
import com.timefarewell.service.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/api/media")
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;

    @GetMapping("/{id}")
    public ResponseEntity<Resource> getById(@RequestAttribute Long userId, @PathVariable Long id) {
        MediaDownload download = mediaService.loadById(userId, id);
        return toResponse(download);
    }

    @GetMapping("/legacy")
    public ResponseEntity<Resource> getLegacy(@RequestAttribute Long userId, @RequestParam("path") String path) {
        MediaDownload download = mediaService.loadLegacyPath(userId, path);
        return toResponse(download);
    }

    private ResponseEntity<Resource> toResponse(MediaDownload download) {
        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(download.contentType());
        } catch (Exception e) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .contentLength(download.contentLength())
                .cacheControl(CacheControl.maxAge(Duration.ofHours(2)).cachePrivate())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(download.resource());
    }
}
