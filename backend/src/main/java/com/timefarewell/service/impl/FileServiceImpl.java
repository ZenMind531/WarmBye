package com.timefarewell.service.impl;

import com.timefarewell.common.BizException;
import com.timefarewell.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.io.InputStream;
import java.io.PushbackInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    private static final int SIGNATURE_LENGTH = 32;

    @Value("${app.upload-dir:/opt/WarmBye/uploads}")
    private String uploadDir;

    @Override
    public String upload(MultipartFile file, String folder) {
        if (file.isEmpty()) throw new BizException("请选择要上传的文件");
        if (!"memory".equals(folder) && !"capsule".equals(folder)) throw new BizException("不支持的上传目录");
        String ext = detectExtension(file);
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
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

    private String detectExtension(MultipartFile file) {
        byte[] signature = new byte[SIGNATURE_LENGTH];
        int count;
        try (InputStream input = file.getInputStream()) {
            count = input.read(signature);
        } catch (IOException e) {
            throw new BizException("无法读取上传文件");
        }
        if (count < 4) throw new BizException("上传文件不完整或格式不支持");

        if (isJpeg(signature, count) && canReadImage(file)) return ".jpg";
        if (isPng(signature, count) && canReadImage(file)) return ".png";
        if (isWebp(signature, count)) return ".webp";
        if (isIsoMedia(signature, count)) return extensionForIsoMedia(file.getContentType());
        if (isMp3(signature, count)) return ".mp3";
        if (isWav(signature, count)) return ".wav";
        throw new BizException("仅支持有效的 JPG、PNG、WebP、MP4、MOV、MP3 或 WAV 文件");
    }

    private boolean canReadImage(MultipartFile file) {
        try (InputStream input = file.getInputStream()) {
            return ImageIO.read(input) != null;
        } catch (IOException e) {
            return false;
        }
    }

    private boolean isJpeg(byte[] data, int count) { return count >= 3 && data[0] == (byte) 0xFF && data[1] == (byte) 0xD8 && data[2] == (byte) 0xFF; }
    private boolean isPng(byte[] data, int count) { return count >= 8 && Arrays.equals(Arrays.copyOf(data, 8), new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A}); }
    private boolean isWebp(byte[] data, int count) { return count >= 12 && startsWith(data, "RIFF", 0) && startsWith(data, "WEBP", 8); }
    private boolean isIsoMedia(byte[] data, int count) { return count >= 12 && startsWith(data, "ftyp", 4); }
    private boolean isMp3(byte[] data, int count) { return count >= 3 && (startsWith(data, "ID3", 0) || (data[0] & 0xFF) == 0xFF && (data[1] & 0xE0) == 0xE0); }
    private boolean isWav(byte[] data, int count) { return count >= 12 && startsWith(data, "RIFF", 0) && startsWith(data, "WAVE", 8); }
    private boolean startsWith(byte[] data, String value, int offset) { return new String(data, offset, value.length(), java.nio.charset.StandardCharsets.US_ASCII).equals(value); }
    private String extensionForIsoMedia(String contentType) { return "video/quicktime".equalsIgnoreCase(contentType) ? ".mov" : ".mp4"; }
}
