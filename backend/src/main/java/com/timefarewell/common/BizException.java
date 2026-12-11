package com.timefarewell.common;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * 业务异常（携带明确的 HTTP 状态码与业务错误码）
 */
@Getter
public class BizException extends RuntimeException {

    private final HttpStatus status;
    private final int code;

    public BizException(HttpStatus status, int code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public BizException(int code, String message) {
        this(HttpStatus.valueOf(code), code, message);
    }

    public BizException(String message) {
        this(HttpStatus.BAD_REQUEST, 400, message);
    }

    public static BizException badRequest(String message) {
        return new BizException(HttpStatus.BAD_REQUEST, 400, message);
    }

    public static BizException unauthorized(String message) {
        return new BizException(HttpStatus.UNAUTHORIZED, 401, message);
    }

    public static BizException forbidden(String message) {
        return new BizException(HttpStatus.FORBIDDEN, 403, message);
    }

    public static BizException notFound(String message) {
        return new BizException(HttpStatus.NOT_FOUND, 404, message);
    }

    public static BizException conflict(String message) {
        return new BizException(HttpStatus.CONFLICT, 409, message);
    }
}
