package com.timefarewell.service;

import com.timefarewell.dto.MediaDownload;
import com.timefarewell.entity.MediaAsset;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collection;

public interface MediaService {

    MediaAsset store(long userId, MultipartFile file, String purpose);

    MediaDownload loadById(long userId, long mediaId);

    MediaDownload loadLegacyPath(long userId, String legacyPath);

    void bindMediaReferences(long userId, String purpose, long resourceId, String mediaUrls);

    void deleteByResource(String purpose, Collection<Long> resourceIds);
}
