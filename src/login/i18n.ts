import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/**
 * 文案说明：
 * - 第一组 key 是后端 setError / addError 直接使用的消息 key（见 keycloak-phone-provider 源码），
 *   keycloakify 构建时会把这里的翻译写进主题的 messages_*.properties，服务端渲染 message.summary 时用到。
 * - phoneApiError_<CODE> 对应 REST 统一错误格式里的 `code`（ErrorCode 枚举）。
 * - withCustomTranslations 的参数必须是可静态求值的字面量，不能改成从别的文件导入。
 *
 * @see https://docs.keycloakify.dev/features/i18n
 */
// ofTypeI18n 只用于推导类型（keycloakify 的约定写法）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        en: {
            requiredPhoneNumber: "Please enter your phone number.",
            requireSmsCode: "Please enter the SMS verification code.",
            phoneNumberExists: "This phone number is already in use.",
            smsCodeMismatch: "The SMS verification code is incorrect or has expired.",
            userNotExists: "This phone number is not registered or not verified.",
            requiredPhoneNumberOrEmail:
                "Please register with a phone number or an email address.",
            abusedMessageService: "Too many SMS requests. Please try again later.",
            authenticationCodeDoesNotMatch: "The SMS verification code is incorrect.",
            verificationCodeDoesNotMatch:
                "The phone number or SMS verification code is missing or incorrect.",
            smsOtpPhoneNumberMismatch:
                "SMS verification can only be enabled with your verified phone number. To change the number, please use the account console.",
            phoneNumber: "Phone number",
            phoneNumberVerified: "Phone number verified",

            phoneAreaCode: "Country code",
            phoneNumberPlaceholder: "Mobile number",
            smsCode: "SMS code",
            smsCodePlaceholder: "Verification code",
            sendSmsCode: "Send code",
            sendingSmsCode: "Sending...",
            resendSmsCodeIn: "Resend in {0}s",
            smsCodeSent:
                "The code has been sent. If you receive several messages, use the latest one.",
            smsConfigLoading: "Loading SMS settings...",
            smsConfigLoadFailed: "Failed to load SMS settings. Please refresh the page.",
            phoneLoginTabPassword: "Password",
            phoneLoginTabSms: "SMS code",
            phoneLoginTitle: "Sign in with phone number",
            smsOtpTitle: "SMS verification",
            smsOtpInstruction:
                "A verification code has been sent to your registered phone number.",
            smsOtpConfigTitle: "Set up SMS verification",
            smsOtpConfigInstruction:
                "Verify your phone number to enable SMS two-factor authentication.",
            resetPasswordByUsername: "Username or email",
            resetPasswordByPhone: "Phone number",
            resetPasswordPhoneInstruction:
                "Enter your phone number and the SMS code you receive to reset your password.",
            registerByPhone: "Phone number",
            registerByEmail: "Email",

            phoneErrorNetwork: "Network error. Please try again later.",
            phoneErrorUnexpected: "Request failed ({0}). Please try again later.",
            phoneErrorSmsConfig:
                "SMS settings are not available. Please refresh the page.",
            phoneErrorCaptchaConfig:
                "Failed to load the human verification settings. Please try again later.",
            phoneErrorCaptchaLoad:
                "Failed to load the human verification component. Please check your network.",
            phoneErrorCaptchaCancelled: "Human verification was cancelled.",
            phoneErrorCaptchaFailed: "Human verification failed. Please try again.",
            phoneErrorCaptchaMisconfigured:
                "Human verification is not configured correctly. Please contact the administrator.",
            phoneErrorCaptchaRecaptcha:
                "reCAPTCHA is not supported by this theme. Please contact the administrator.",

            phoneApiError_PHONE_NUMBER_REQUIRED:
                "Please enter the phone number and country code.",
            phoneApiError_PHONE_NUMBER_INVALID: "The phone number format is invalid.",
            phoneApiError_VERIFICATION_CODE_REQUIRED:
                "Please enter the verification code.",
            phoneApiError_VERIFICATION_CODE_INVALID:
                "The verification code is incorrect.",
            phoneApiError_VERIFICATION_CODE_EXPIRED:
                "The verification code has expired. Please request a new one.",
            phoneApiError_CAPTCHA_REQUIRED:
                "Human verification was not passed. Please try again.",
            phoneApiError_CAPTCHA_INVALID: "Human verification failed. Please try again.",
            phoneApiError_INVALID_REQUEST: "Invalid request.",
            phoneApiError_AREA_NOT_SUPPORTED: "This country or region is not supported.",
            phoneApiError_USER_NOT_FOUND:
                "This phone number is not registered or not verified.",
            phoneApiError_AUTHENTICATION_REQUIRED: "Sign-in required.",
            phoneApiError_CLIENT_NOT_ALLOWED:
                "This application is not allowed to change the phone number.",
            phoneApiError_EMAIL_NOT_VERIFIED: "Email address not verified.",
            phoneApiError_PHONE_UNSET_NOT_ALLOWED:
                "Removing the phone number is not allowed.",
            phoneApiError_TOKEN_NOT_FOUND: "No pending verification code.",
            phoneApiError_RESEND_TOO_SOON:
                "Too many requests. Please wait before requesting another code.",
            phoneApiError_SMS_SEND_LIMIT_EXCEEDED:
                "Too many SMS requests for this number. Please try again later.",
            phoneApiError_SMS_SEND_FAILED:
                "Failed to send the SMS. Please try again later.",
            phoneApiError_LOCATION_CHECK_FAILED: "Phone number location check failed.",
            phoneApiError_ILLEGAL_PHONE_NUMBER:
                "Phone numbers from this location are not allowed.",
            phoneApiError_INTERNAL_ERROR: "Server error. Please try again later."
        },
        "zh-CN": {
            requiredPhoneNumber: "请填写手机号码。",
            requireSmsCode: "请填写短信验证码。",
            phoneNumberExists: "该手机号已被使用。",
            smsCodeMismatch: "短信验证码错误或已失效。",
            userNotExists: "该手机号未注册或未验证。",
            requiredPhoneNumberOrEmail: "请选择使用手机号或邮箱注册。",
            abusedMessageService: "短信发送过于频繁，请稍后再试。",
            authenticationCodeDoesNotMatch: "短信验证码不正确。",
            verificationCodeDoesNotMatch: "手机号或短信验证码缺失或不正确。",
            smsOtpPhoneNumberMismatch:
                "只能使用已验证的手机号开启短信验证；如需更换号码，请到账户中心修改。",
            phoneNumber: "手机号码",
            phoneNumberVerified: "手机号已验证",

            phoneAreaCode: "区号",
            phoneNumberPlaceholder: "请输入手机号",
            smsCode: "短信验证码",
            smsCodePlaceholder: "请输入验证码",
            sendSmsCode: "获取验证码",
            sendingSmsCode: "发送中…",
            resendSmsCodeIn: "{0} 秒后重发",
            smsCodeSent: "验证码已发送；收到多条短信时以最新一条为准。",
            smsConfigLoading: "正在加载短信配置…",
            smsConfigLoadFailed: "短信配置加载失败，请刷新页面重试。",
            phoneLoginTabPassword: "密码登录",
            phoneLoginTabSms: "短信验证码登录",
            phoneLoginTitle: "手机号登录",
            smsOtpTitle: "短信验证",
            smsOtpInstruction: "验证码已发送到您登记的手机号，请输入收到的验证码。",
            smsOtpConfigTitle: "设置短信验证",
            smsOtpConfigInstruction: "验证手机号以开启短信二次验证。",
            resetPasswordByUsername: "用户名或邮箱",
            resetPasswordByPhone: "手机号",
            resetPasswordPhoneInstruction: "输入手机号并填写收到的短信验证码以重置密码。",
            registerByPhone: "手机号",
            registerByEmail: "邮箱",

            phoneErrorNetwork: "网络错误，请稍后重试。",
            phoneErrorUnexpected: "请求失败（{0}），请稍后重试。",
            phoneErrorSmsConfig: "短信配置不可用，请刷新页面重试。",
            phoneErrorCaptchaConfig: "人机验证配置获取失败，请稍后重试。",
            phoneErrorCaptchaLoad: "人机验证组件加载失败，请检查网络后重试。",
            phoneErrorCaptchaCancelled: "已取消人机验证。",
            phoneErrorCaptchaFailed: "人机验证未通过，请重试。",
            phoneErrorCaptchaMisconfigured: "人机验证配置不完整，请联系管理员。",
            phoneErrorCaptchaRecaptcha:
                "当前主题不支持 reCAPTCHA 人机验证，请联系管理员。",

            phoneApiError_PHONE_NUMBER_REQUIRED: "请填写手机号码和区号。",
            phoneApiError_PHONE_NUMBER_INVALID: "手机号码格式不正确。",
            phoneApiError_VERIFICATION_CODE_REQUIRED: "请填写验证码。",
            phoneApiError_VERIFICATION_CODE_INVALID: "验证码不正确。",
            phoneApiError_VERIFICATION_CODE_EXPIRED: "验证码已失效，请重新获取。",
            phoneApiError_CAPTCHA_REQUIRED: "人机验证未通过，请重试。",
            phoneApiError_CAPTCHA_INVALID: "人机验证失败，请重试。",
            phoneApiError_INVALID_REQUEST: "请求格式错误。",
            phoneApiError_AREA_NOT_SUPPORTED: "该地区暂不支持。",
            phoneApiError_USER_NOT_FOUND: "该手机号未注册或未验证。",
            phoneApiError_AUTHENTICATION_REQUIRED: "需要登录。",
            phoneApiError_CLIENT_NOT_ALLOWED: "当前应用无权修改手机号。",
            phoneApiError_EMAIL_NOT_VERIFIED: "邮箱未验证。",
            phoneApiError_PHONE_UNSET_NOT_ALLOWED: "不允许取消绑定手机号。",
            phoneApiError_TOKEN_NOT_FOUND: "没有待重发的验证码。",
            phoneApiError_RESEND_TOO_SOON: "请求过于频繁，请稍后再获取验证码。",
            phoneApiError_SMS_SEND_LIMIT_EXCEEDED: "该号码短信请求次数过多，请稍后再试。",
            phoneApiError_SMS_SEND_FAILED: "短信发送失败，请稍后再试。",
            phoneApiError_LOCATION_CHECK_FAILED: "归属地检测失败。",
            phoneApiError_ILLEGAL_PHONE_NUMBER: "该手机号归属地不允许使用。",
            phoneApiError_INTERNAL_ERROR: "服务器内部错误，请稍后再试。"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

/** 主题内可用的全部消息 key（Keycloak 默认集 + 上面自定义的）。 */
type MessageKey = Parameters<I18n["msgStr"]>[0];

export { useI18n, type I18n, type MessageKey };
