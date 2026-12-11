import type { I18n, MessageKey } from "../i18n";
import {
    isApiErrorCode,
    type ApiErrorCode,
    type ClientErrorCode,
    type PhoneError
} from "./api/PhoneError";

const API_ERROR_MESSAGE_KEYS: Record<ApiErrorCode, MessageKey> = {
    PHONE_NUMBER_REQUIRED: "phoneApiError_PHONE_NUMBER_REQUIRED",
    PHONE_NUMBER_INVALID: "phoneApiError_PHONE_NUMBER_INVALID",
    VERIFICATION_CODE_REQUIRED: "phoneApiError_VERIFICATION_CODE_REQUIRED",
    VERIFICATION_CODE_INVALID: "phoneApiError_VERIFICATION_CODE_INVALID",
    VERIFICATION_CODE_EXPIRED: "phoneApiError_VERIFICATION_CODE_EXPIRED",
    CAPTCHA_REQUIRED: "phoneApiError_CAPTCHA_REQUIRED",
    CAPTCHA_INVALID: "phoneApiError_CAPTCHA_INVALID",
    INVALID_REQUEST: "phoneApiError_INVALID_REQUEST",
    AREA_NOT_SUPPORTED: "phoneApiError_AREA_NOT_SUPPORTED",
    USER_NOT_FOUND: "phoneApiError_USER_NOT_FOUND",
    AUTHENTICATION_REQUIRED: "phoneApiError_AUTHENTICATION_REQUIRED",
    CLIENT_NOT_ALLOWED: "phoneApiError_CLIENT_NOT_ALLOWED",
    EMAIL_NOT_VERIFIED: "phoneApiError_EMAIL_NOT_VERIFIED",
    PHONE_UNSET_NOT_ALLOWED: "phoneApiError_PHONE_UNSET_NOT_ALLOWED",
    TOKEN_NOT_FOUND: "phoneApiError_TOKEN_NOT_FOUND",
    RESEND_TOO_SOON: "phoneApiError_RESEND_TOO_SOON",
    SMS_SEND_LIMIT_EXCEEDED: "phoneApiError_SMS_SEND_LIMIT_EXCEEDED",
    SMS_SEND_FAILED: "phoneApiError_SMS_SEND_FAILED",
    LOCATION_CHECK_FAILED: "phoneApiError_LOCATION_CHECK_FAILED",
    ILLEGAL_PHONE_NUMBER: "phoneApiError_ILLEGAL_PHONE_NUMBER",
    INTERNAL_ERROR: "phoneApiError_INTERNAL_ERROR"
};

const CLIENT_ERROR_MESSAGE_KEYS: Record<
    Exclude<ClientErrorCode, "UNEXPECTED_RESPONSE">,
    MessageKey
> = {
    NETWORK_ERROR: "phoneErrorNetwork",
    SMS_CONFIG_UNAVAILABLE: "phoneErrorSmsConfig",
    CAPTCHA_CONFIG_FAILED: "phoneErrorCaptchaConfig",
    CAPTCHA_LOAD_FAILED: "phoneErrorCaptchaLoad",
    CAPTCHA_CANCELLED: "phoneErrorCaptchaCancelled",
    CAPTCHA_FAILED: "phoneErrorCaptchaFailed",
    CAPTCHA_MISCONFIGURED: "phoneErrorCaptchaMisconfigured",
    CAPTCHA_RECAPTCHA_UNSUPPORTED: "phoneErrorCaptchaRecaptcha"
};

/**
 * 按错误码给出本地化提示；不使用后端 message 文本判断类型（它可能来自短信服务商，语言不定）。
 */
export function formatPhoneError(error: PhoneError, i18n: I18n): string {
    const { code } = error;
    if (code === "UNEXPECTED_RESPONSE") {
        return i18n.msgStr(
            "phoneErrorUnexpected",
            error.httpStatus === 0 ? "-" : String(error.httpStatus)
        );
    }
    if (isApiErrorCode(code)) {
        return i18n.msgStr(API_ERROR_MESSAGE_KEYS[code]);
    }
    return i18n.msgStr(CLIENT_ERROR_MESSAGE_KEYS[code]);
}
