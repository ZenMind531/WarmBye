package com.timefarewell.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.upload-dir:/opt/WarmBye/uploads}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 仅允许首页公开背景视频等系统公共素材匿名读取，用户上传的 memory/capsule 私密媒体全部走 /api/media 鉴权
        String systemLocation = Path.of(uploadDir, "system").toAbsolutePath().normalize().toUri().toString();
        if (!systemLocation.endsWith("/")) {
            systemLocation = systemLocation + "/";
        }
        registry.addResourceHandler("/uploads/system/**").addResourceLocations(systemLocation).setCachePeriod(604800);
    }
}
