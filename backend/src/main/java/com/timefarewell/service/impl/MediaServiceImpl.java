package com.timefarewell.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.timefarewell.common.BizException;
import com.timefarewell.dto.MediaDownload;
import com.timefarewell.entity.MediaAsset;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MediaAssetMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.TimeCapsuleMapper;
import com.timefarewell.service.MediaService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.PathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
public class MediaServiceImpl implements MediaService {

    private static final int SIGNATURE_LENGTH = 32;
    private static final Pattern MEDIA_ID_REF = Pattern.compile("/api/media/(\\d+)");
    private static final Pattern LEGACY_PATH_PATTERN = Pattern.compile("^/uploads/(memory|capsule)/([A-Za-z0-9._-]+)$");

    private static final Map<String, String> EXT_CONTENT_TYPES = Map.of(
            ".jpg", "image/jpeg",
            ".jpeg", "image/jpeg",
            ".png", "image/png",
            ".webp", "image/webp",
            ".mp4", "video/mp4",
            ".mov", "video/quicktime",
            ".mp3", "audio/mpeg",
            ".wav", "audio/wav"
    );

    private final Path uploadRoot;
    private final MediaAssetMapper mediaAssetMapper;
    private final MemoryMapper memoryMapper;
    private final TimeCapsuleMapper capsuleMapper;
    private final DeceasedMapper deceasedMapper;

    public MediaServiceImpl(
            @Value("${app.upload-dir:/opt/WarmBye/uploads}") String uploadDir,
            MediaAssetMapper mediaAssetMapper,
            MemoryMapper memoryMapper,
            TimeCapsuleMapper capsuleMapper,
            DeceasedMapper deceasedMapper
    ) {
        this.uploadRoot = Path.of(uploadDir).toAbsolutePath().normalize();
        this.mediaAssetMapper = mediaAssetMapper;
        this.memoryMapper = memoryMapper;
        this.capsuleMapper = capsuleMapper;
        this.deceasedMapper = deceasedMapper;
    }

    @Override
    @Transactional
    public MediaAsset store(long userId, MultipartFile file, String purpose) {
        if (file == null || file.isEmpty()) {
            throw BizException.badRequest("请选择要上传的文件");
        }
        if (!"memory".equals(purpose) && !"capsule".equals(purpose)) {
            throw BizException.badRequest("不支持的上传目录");
        }

        String ext = detectExtension(file);
        String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
        String relativePath = purpose + "/" + fileName;
        Path target = resolveSafePath(relativePath);

        try {
            Files.createDirectories(target.getParent());
            file.transferTo(target);
        } catch (IOException e) {
            log.error("文件写入失败", e);
            throw new BizException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, 500, "文件上传失败");
        }

        MediaAsset asset = new MediaAsset();
        asset.setOwnerId(userId);
        asset.setPurpose(purpose);
        asset.setRelativePath(relativePath);
        asset.setContentType(EXT_CONTENT_TYPES.getOrDefault(ext, "application/octet-stream"));
        String original = file.getOriginalFilename();
        asset.setOriginalName(original != null && original.length() > 200 ? original.substring(0, 200) : original);
        asset.setSizeBytes(file.getSize());
        mediaAssetMapper.insert(asset);

        log.info("受保护媒体已保存: id={}, path={}", asset.getId(), relativePath);
        return asset;
    }

    @Override
    public MediaDownload loadById(long userId, long mediaId) {
        MediaAsset asset = mediaAssetMapper.selectById(mediaId);
        if (asset == null) {
            throw BizException.notFound("媒体文件不存在");
        }
        Path filePath = resolveSafePath(asset.getRelativePath());
        authorizeAssetAccess(userId, asset);
        return buildDownload(filePath, asset.getContentType(), asset.getOriginalName());
    }

    @Override
    public MediaDownload loadLegacyPath(long userId, String legacyPath) {
        if (legacyPath == null || legacyPath.isBlank()) {
            throw BizException.badRequest("媒体路径不能为空");
        }
        Matcher matcher = LEGACY_PATH_PATTERN.matcher(legacyPath.trim());
        if (!matcher.matches()) {
            throw BizException.badRequest("非法的历史媒体路径");
        }
        String folder = matcher.group(1);
        String fileName = matcher.group(2);
        if (fileName.contains("..")) {
            throw BizException.badRequest("非法的历史媒体路径");
        }
        Path filePath = resolveSafePath(folder + "/" + fileName);
        authorizeLegacyReference(userId, folder, legacyPath.trim());

        String lower = fileName.toLowerCase();
        String ext = lower.contains(".") ? lower.substring(lower.lastIndexOf('.')) : "";
        String contentType = EXT_CONTENT_TYPES.getOrDefault(ext, "application/octet-stream");
        return buildDownload(filePath, contentType, fileName);
    }

    @Override
    @Transactional
    public void bindMediaReferences(long userId, String purpose, long resourceId, String mediaUrls) {
        if (mediaUrls == null || mediaUrls.isBlank()) {
            return;
        }
        List<Long> ids = extractMediaIds(mediaUrls);
        for (Long id : ids) {
            MediaAsset asset = mediaAssetMapper.selectById(id);
            if (asset != null && Long.valueOf(userId).equals(asset.getOwnerId())) {
                asset.setPurpose(purpose);
                asset.setResourceId(resourceId);
                mediaAssetMapper.updateById(asset);
            }
        }
    }

    @Override
    @Transactional
    public void deleteByResource(String purpose, Collection<Long> resourceIds) {
        if (resourceIds == null || resourceIds.isEmpty()) {
            return;
        }
        List<MediaAsset> assets = mediaAssetMapper.selectList(
                new LambdaQueryWrapper<MediaAsset>()
                        .eq(MediaAsset::getPurpose, purpose)
                        .in(MediaAsset::getResourceId, resourceIds)
        );
        if (assets.isEmpty()) {
            return;
        }
        mediaAssetMapper.deleteBatchIds(assets.stream().map(MediaAsset::getId).toList());
        for (MediaAsset asset : assets) {
            try {
                Path path = resolveSafePath(asset.getRelativePath());
                Files.deleteIfExists(path);
            } catch (Exception e) {
                log.warn("清理磁盘媒体文件失败，留待后续回收: {}", asset.getRelativePath());
            }
        }
    }

    private void authorizeAssetAccess(long userId, MediaAsset asset) {
        String refToken = "/api/media/" + asset.getId();

        if ("memory".equals(asset.getPurpose())) {
            if (asset.getResourceId() != null) {
                Memory memory = memoryMapper.selectById(asset.getResourceId());
                if (memory == null) {
                    throw BizException.notFound("关联记忆已删除");
                }
                if (!deceasedMapper.findAccessibleIds(userId).contains(memory.getDeceasedId())) {
                    throw BizException.forbidden("无权访问该记忆媒体");
                }
                return;
            }
            List<Memory> matched = memoryMapper.selectList(
                    new LambdaQueryWrapper<Memory>().like(Memory::getMediaUrls, refToken)
            );
            if (!matched.isEmpty()) {
                List<Long> accessible = deceasedMapper.findAccessibleIds(userId);
                boolean allowed = matched.stream()
                        .anyMatch(m -> hasExactToken(m.getMediaUrls(), refToken) && accessible.contains(m.getDeceasedId()));
                if (!allowed) {
                    throw BizException.forbidden("无权访问该记忆媒体");
                }
                return;
            }
        }

        if ("capsule".equals(asset.getPurpose())) {
            if (asset.getResourceId() != null) {
                TimeCapsule capsule = capsuleMapper.selectById(asset.getResourceId());
                if (capsule == null) {
                    throw BizException.notFound("关联胶囊已删除");
                }
                if (!Long.valueOf(userId).equals(capsule.getCreatorId())) {
                    throw BizException.forbidden("无权访问该胶囊媒体");
                }
                if (!"opened".equals(capsule.getStatus())) {
                    throw BizException.forbidden("时光胶囊尚未开启，无法读取媒体");
                }
                return;
            }
            List<TimeCapsule> matched = capsuleMapper.selectList(
                    new LambdaQueryWrapper<TimeCapsule>().eq(TimeCapsule::getMediaUrl, refToken)
            );
            if (!matched.isEmpty()) {
                TimeCapsule capsule = matched.getFirst();
                if (!Long.valueOf(userId).equals(capsule.getCreatorId())) {
                    throw BizException.forbidden("无权访问该胶囊媒体");
                }
                if (!"opened".equals(capsule.getStatus())) {
                    throw BizException.forbidden("时光胶囊尚未开启，无法读取媒体");
                }
                return;
            }
        }

        // 尚未绑定业务记录的新上传临时预览：仅上传者本人可读
        if (!Long.valueOf(userId).equals(asset.getOwnerId())) {
            throw BizException.forbidden("无权访问该媒体文件");
        }
    }

    private void authorizeLegacyReference(long userId, String folder, String legacyPath) {
        if ("memory".equals(folder)) {
            List<Memory> matched = memoryMapper.selectList(
                    new LambdaQueryWrapper<Memory>().like(Memory::getMediaUrls, legacyPath)
            );
            List<Long> accessible = deceasedMapper.findAccessibleIds(userId);
            boolean allowed = matched.stream()
                    .anyMatch(m -> hasExactToken(m.getMediaUrls(), legacyPath) && accessible.contains(m.getDeceasedId()));
            if (!allowed) {
                throw BizException.forbidden("无权访问该历史记忆媒体");
            }
            return;
        }
        if ("capsule".equals(folder)) {
            List<TimeCapsule> matched = capsuleMapper.selectList(
                    new LambdaQueryWrapper<TimeCapsule>().eq(TimeCapsule::getMediaUrl, legacyPath)
            );
            boolean allowed = matched.stream()
                    .anyMatch(c -> Long.valueOf(userId).equals(c.getCreatorId()) && "opened".equals(c.getStatus()));
            if (!allowed) {
                throw BizException.forbidden("无权访问该历史胶囊媒体");
            }
            return;
        }
        throw BizException.forbidden("无权访问该媒体");
    }

    private boolean hasExactToken(String csv, String target) {
        if (csv == null || csv.isBlank()) {
            return false;
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .anyMatch(target::equals);
    }

    private List<Long> extractMediaIds(String mediaUrls) {
        List<Long> ids = new ArrayList<>();
        Matcher matcher = MEDIA_ID_REF.matcher(mediaUrls);
        while (matcher.find()) {
            ids.add(Long.parseLong(matcher.group(1)));
        }
        return ids;
    }

    private Path resolveSafePath(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            throw BizException.badRequest("媒体路径无效");
        }
        Path resolved = uploadRoot.resolve(relativePath).normalize();
        if (!resolved.startsWith(uploadRoot)) {
            throw BizException.badRequest("非法的媒体路径");
        }
        return resolved;
    }

    private MediaDownload buildDownload(Path filePath, String contentType, String fileName) {
        if (!Files.exists(filePath) || !Files.isRegularFile(filePath)) {
            throw BizException.notFound("媒体文件不存在");
        }
        try {
            long size = Files.size(filePath);
            return new MediaDownload(
                    new PathResource(filePath),
                    contentType != null ? contentType : "application/octet-stream",
                    fileName != null ? fileName : filePath.getFileName().toString(),
                    size
            );
        } catch (IOException e) {
            throw new BizException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, 500, "媒体读取失败");
        }
    }

    private String detectExtension(MultipartFile file) {
        byte[] signature = new byte[SIGNATURE_LENGTH];
        int count;
        try (InputStream input = file.getInputStream()) {
            count = input.read(signature);
        } catch (IOException e) {
            throw BizException.badRequest("无法读取上传文件");
        }
        if (count < 4) {
            throw BizException.badRequest("上传文件不完整或格式不支持");
        }

        if (isJpeg(signature, count) && canReadImage(file)) return ".jpg";
        if (isPng(signature, count) && canReadImage(file)) return ".png";
        if (isWebp(signature, count)) return ".webp";
        if (isIsoMedia(signature, count)) return extensionForIsoMedia(file.getContentType());
        if (isMp3(signature, count)) return ".mp3";
        if (isWav(signature, count)) return ".wav";
        throw BizException.badRequest("仅支持有效的 JPG、PNG、WebP、MP4、MOV、MP3 或 WAV 文件");
    }

    private boolean canReadImage(MultipartFile file) {
        try (InputStream input = file.getInputStream()) {
            return ImageIO.read(input) != null;
        } catch (IOException e) {
            return false;
        }
    }

    private boolean isJpeg(byte[] data, int count) {
        return count >= 3 && data[0] == (byte) 0xFF && data[1] == (byte) 0xD8 && data[2] == (byte) 0xFF;
    }

    private boolean isPng(byte[] data, int count) {
        return count >= 8 && Arrays.equals(Arrays.copyOf(data, 8),
                new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A});
    }

    private boolean isWebp(byte[] data, int count) {
        return count >= 12 && startsWith(data, "RIFF", 0) && startsWith(data, "WEBP", 8);
    }

    private boolean isIsoMedia(byte[] data, int count) {
        return count >= 12 && startsWith(data, "ftyp", 4);
    }

    private boolean isMp3(byte[] data, int count) {
        return count >= 3 && (startsWith(data, "ID3", 0)
                || ((data[0] & 0xFF) == 0xFF && (data[1] & 0xE0) == 0xE0));
    }

    private boolean isWav(byte[] data, int count) {
        return count >= 12 && startsWith(data, "RIFF", 0) && startsWith(data, "WAVE", 8);
    }

    private boolean startsWith(byte[] data, String value, int offset) {
        return new String(data, offset, value.length(), StandardCharsets.US_ASCII).equals(value);
    }

    private String extensionForIsoMedia(String contentType) {
        return "video/quicktime".equalsIgnoreCase(contentType) ? ".mov" : ".mp4";
    }
}
