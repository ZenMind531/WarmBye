package com.timefarewell.service.impl;

import com.timefarewell.common.BizException;
import com.timefarewell.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    @Value("${app.upload-dir:/opt/WarmBye/uploads}")
    private String uploadDir;

    @Override
    public String upload(MultipartFile file, String folder) {
        if (file.isEmpty()) throw new BizException("请选择要上传的文件");
        if (!"memory".equals(folder) && !"capsule".equals(folder)) throw new BizException("不支持的上传目录");
        String contentType = file.getContentType();
        if (contentType == null || !(contentType.startsWith("image/") || contentType.startsWith("audio/") || contentType.startsWith("video/"))) {
            throw new BizException("仅支持图片、音频或视频文件");
        }
        String originalName = file.getOriginalFilename();
        String ext = "";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf("."));
        }
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext.toLowerCase();
        Path targetDir = Path.of(uploadDir, folder).toAbsolutePath().normalize();
        Path target = targetDir.resolve(fileName).normalize();

        try {
            Files.createDirectories(targetDir);
            file.transferTo(target);
            log.info("文件上传成功: {}", target);
        } catch (IOException e) {
            log.error("文件上传失败", e);
            throw new BizException("文件上传失败");
        }
        return "/uploads/" + folder + "/" + fileName;
    }
}
