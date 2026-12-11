/**
 * 后端 ErrorCode 枚举（ErrorCode.java）的全部取值；REST 错误体 `code` 字段使用。
 */
export const API_ERROR_CODES = [
    "PHONE_NUMBER_REQUIRED",
    "PHONE_NUMBER_INVALID",
    "VERIFICATION_CODE_REQUIRED",
    "VERIFICATION_CODE_INVALID",
    "VERIFICATION_CODE_EXPIRED",
    "CAPTCHA_REQUIRED",
    "CAPTCHA_INVALID",
    "INVALID_REQUEST",
    "AREA_NOT_SUPPORTED",
    "USER_NOT_FOUND",
    "AUTHENTICATION_REQUIRED",
    "CLIENT_NOT_ALLOWED",
    "EMAIL_NOT_VERIFIED",
    "PHONE_UNSET_NOT_ALLOWED",
    "TOKEN_NOT_FOUND",
    "RESEND_TOO_SOON",
    "SMS_SEND_LIMIT_EXCEEDED",
    "SMS_SEND_FAILED",
    "LOCATION_CHECK_FAILED",
    "ILLEGAL_PHONE_NUMBER",
    "INTERNAL_ERROR"
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/** 前端自身产生的错误（网络、响应格式、人机验证等），不来自后端。 */
export type ClientErrorCode =
    | "NETWORK_ERROR"
    | "UNEXPECTED_RESPONSE"
    | "SMS_CONFIG_UNAVAILABLE"
    | "CAPTCHA_CONFIG_FAILED"
    | "CAPTCHA_LOAD_FAILED"
    | "CAPTCHA_CANCELLED"
    | "CAPTCHA_FAILED"
    | "CAPTCHA_MISCONFIGURED"
    | "CAPTCHA_RECAPTCHA_UNSUPPORTED";

export type PhoneErrorCode = ApiErrorCode | ClientErrorCode;

export type PhoneErrorDetails = {
    resendExpires?: number;
};

/**
 * 统一的错误类型：后端 ApiError（HTTP 非 2xx）与前端错误都转成它，页面只按 code 分支。
 * httpStatus 为 0 表示请求没有拿到 HTTP 响应。
 */
export class PhoneError extends Error {
    readonly code: PhoneErrorCode;
    readonly httpStatus: number;
    readonly details: PhoneErrorDetails;

    constructor(params: {
        code: PhoneErrorCode;
        httpStatus?: number;
        message?: string;
        details?: PhoneErrorDetails;
    }) {
        super(params.message ?? params.code);
        this.name = "PhoneError";
        this.code = params.code;
        this.httpStatus = params.httpStatus ?? 0;
        this.details = params.details ?? {};
    }
}

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
    return (
        typeof value === "string" &&
        (API_ERROR_CODES as readonly string[]).includes(value)
    );
}

export function toPhoneError(error: unknown): PhoneError {
    if (error instanceof PhoneError) {
        return error;
    }
    return new PhoneError({
        code: "UNEXPECTED_RESPONSE",
        message: error instanceof Error ? error.message : String(error)
    });
}
