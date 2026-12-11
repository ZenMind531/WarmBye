package com.timefarewell.common;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void badRequestUsesHttp400() {
        ResponseEntity<ApiResponse<Void>> response = handler.handleBizException(BizException.badRequest("参数有误"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCode()).isEqualTo(400);
        assertThat(response.getBody().getMessage()).isEqualTo("参数有误");
    }

    @Test
    void forbiddenUsesHttp403() {
        ResponseEntity<ApiResponse<Void>> response = handler.handleBizException(BizException.forbidden("无权访问"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCode()).isEqualTo(403);
    }

    @Test
    void notFoundUsesHttp404() {
        ResponseEntity<ApiResponse<Void>> response = handler.handleBizException(BizException.notFound("资源不存在"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCode()).isEqualTo(404);
    }

    @Test
    void conflictUsesHttp409() {
        ResponseEntity<ApiResponse<Void>> response = handler.handleBizException(BizException.conflict("状态冲突"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCode()).isEqualTo(409);
    }

    @Test
    void unexpectedExceptionUsesHttp500WithoutLeakingInternalDetails() {
        ResponseEntity<ApiResponse<Void>> response = handler.handleException(new RuntimeException("SQL secret detail"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getCode()).isEqualTo(500);
        assertThat(response.getBody().getMessage()).isEqualTo("服务器内部错误");
    }
}
