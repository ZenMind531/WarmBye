package com.timefarewell.service.impl;

import com.qcloud.cos.COSClient;
import com.qcloud.cos.model.PutObjectRequest;
import com.qcloud.cos.model.PutObjectResult;
import com.timefarewell.common.BizException;
import com.timefarewell.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileServiceImpl implements FileService {

    private final COSClient cosClient;

    @Value("${cos.bucket}")
    private String bucket;

    @Override
    public String upload(MultipartFile file, String folder) {
        // 生成唯一文件名
        String originalName = file.getOriginalFilename();
        String ext = "";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf("."));
        }
        String key = folder + "/" + UUID.randomUUID().toString().replace("-", "") + ext;

        // MultipartFile → 临时文件 → 上传
        File tempFile = null;
        try {
            tempFile = File.createTempFile("cos-upload-", ext);
            try (FileOutputStream fos = new FileOutputStream(tempFile)) {
                fos.write(file.getBytes());
            }

            PutObjectRequest request = new PutObjectRequest(bucket, key, tempFile);
            PutObjectResult result = cosClient.putObject(request);
            log.info("COS上传成功: key={}, etag={}", key, result.getETag());

        } catch (IOException e) {
            log.error("COS上传失败", e);
            throw new BizException("文件上传失败");
        } finally {
            if (tempFile != null && tempFile.exists()) {
                tempFile.delete();
            }
        }

        // 返回访问 URL（公开读Bucket）
        return String.format("https://%s.cos.%s.myqcloud.com/%s",
                bucket,
                cosClient.getClientConfig().getRegion().getRegionName(),
                key);
    }
}
