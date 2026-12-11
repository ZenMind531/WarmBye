package com.timefarewell.service;

import com.timefarewell.common.BizException;
import com.timefarewell.dto.MediaDownload;
import com.timefarewell.entity.MediaAsset;
import com.timefarewell.entity.Memory;
import com.timefarewell.entity.TimeCapsule;
import com.timefarewell.mapper.DeceasedMapper;
import com.timefarewell.mapper.MediaAssetMapper;
import com.timefarewell.mapper.MemoryMapper;
import com.timefarewell.mapper.TimeCapsuleMapper;
import com.timefarewell.service.impl.MediaServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MediaServiceTest {

    @TempDir
    Path tempUploadRoot;

    @Mock
    private MediaAssetMapper mediaAssetMapper;
    @Mock
    private MemoryMapper memoryMapper;
    @Mock
    private TimeCapsuleMapper capsuleMapper;
    @Mock
    private DeceasedMapper deceasedMapper;

    private MediaServiceImpl mediaService;

    @BeforeEach
    void setUp() {
        mediaService = new MediaServiceImpl(
                tempUploadRoot.toString(),
                mediaAssetMapper,
                memoryMapper,
                capsuleMapper,
                deceasedMapper
        );
    }

    @Test
    void pathTraversalIsRejectedWithHttp400() {
        MediaAsset traversalAsset = new MediaAsset();
        traversalAsset.setId(1L);
        traversalAsset.setOwnerId(10L);
        traversalAsset.setPurpose("memory");
        traversalAsset.setRelativePath("../../etc/passwd");
        when(mediaAssetMapper.selectById(1L)).thenReturn(traversalAsset);

        assertThatThrownBy(() -> mediaService.loadById(10L, 1L))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void unauthorizedUserCannotReadMemoryMedia() throws IOException {
        Path memoryDir = Files.createDirectories(tempUploadRoot.resolve("memory"));
        Files.writeString(memoryDir.resolve("photo1.jpg"), "fake-img", StandardCharsets.UTF_8);

        MediaAsset asset = new MediaAsset();
        asset.setId(2L);
        asset.setOwnerId(10L);
        asset.setPurpose("memory");
        asset.setResourceId(55L);
        asset.setRelativePath("memory/photo1.jpg");
        asset.setContentType("image/jpeg");

        Memory memory = new Memory();
        memory.setId(55L);
        memory.setDeceasedId(100L);

        when(mediaAssetMapper.selectById(2L)).thenReturn(asset);
        when(memoryMapper.selectById(55L)).thenReturn(memory);
        when(deceasedMapper.findAccessibleIds(99L)).thenReturn(List.of());

        assertThatThrownBy(() -> mediaService.loadById(99L, 2L))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
    }

    @Test
    void sealedCapsuleMediaIsBlockedEvenForCreatorBeforeOpening() throws IOException {
        Path capsuleDir = Files.createDirectories(tempUploadRoot.resolve("capsule"));
        Files.writeString(capsuleDir.resolve("voice1.mp3"), "audio-bytes", StandardCharsets.UTF_8);

        MediaAsset asset = new MediaAsset();
        asset.setId(3L);
        asset.setOwnerId(10L);
        asset.setPurpose("capsule");
        asset.setResourceId(77L);
        asset.setRelativePath("capsule/voice1.mp3");
        asset.setContentType("audio/mpeg");

        TimeCapsule capsule = new TimeCapsule();
        capsule.setId(77L);
        capsule.setCreatorId(10L);
        capsule.setStatus("pending");

        when(mediaAssetMapper.selectById(3L)).thenReturn(asset);
        when(capsuleMapper.selectById(77L)).thenReturn(capsule);

        assertThatThrownBy(() -> mediaService.loadById(10L, 3L))
                .isInstanceOf(BizException.class)
                .satisfies(ex -> assertThat(((BizException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));
    }

    @Test
    void authorizedSpaceMemberCanLoadMemoryMedia() throws IOException {
        Path memoryDir = Files.createDirectories(tempUploadRoot.resolve("memory"));
        Files.writeString(memoryDir.resolve("family.jpg"), "family-image-data", StandardCharsets.UTF_8);

        MediaAsset asset = new MediaAsset();
        asset.setId(4L);
        asset.setOwnerId(10L);
        asset.setPurpose("memory");
        asset.setResourceId(66L);
        asset.setRelativePath("memory/family.jpg");
        asset.setContentType("image/jpeg");
        asset.setOriginalName("family.jpg");

        Memory memory = new Memory();
        memory.setId(66L);
        memory.setDeceasedId(200L);

        when(mediaAssetMapper.selectById(4L)).thenReturn(asset);
        when(memoryMapper.selectById(66L)).thenReturn(memory);
        when(deceasedMapper.findAccessibleIds(25L)).thenReturn(List.of(200L));

        MediaDownload download = mediaService.loadById(25L, 4L);
        assertThat(download.contentType()).isEqualTo("image/jpeg");
        assertThat(download.contentLength()).isGreaterThan(0);
    }
}
