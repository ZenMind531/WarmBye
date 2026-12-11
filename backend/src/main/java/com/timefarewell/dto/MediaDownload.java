package com.timefarewell.dto;

import org.springframework.core.io.Resource;

public record MediaDownload(Resource resource, String contentType, String fileName, long contentLength) {
}
