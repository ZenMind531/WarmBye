package com.timefarewell.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileService {

    /** 上传文件到 COS，返回访问 URL */
    String upload(MultipartFile file, String folder);
}
