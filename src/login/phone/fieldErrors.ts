import type { KcContext } from "../KcContext";

/** 表单动作 / 认证器通过 FormMessage 挂到这些字段上的错误（服务端已格式化的文案）。 */
export type PhoneFieldErrors = {
    phoneNumber?: string;
    smsCode?: string;
};

/**
 * 注意：keycloakify 构建时静态扫描源码里 messagesPerField.existsError("字段名") 等调用的字面量，
 * 只为扫到的字段生成错误数据，所以这里的字段名必须写成字面量，不能用变量。
 */
export function getPhoneFieldErrors(
    messagesPerField: KcContext["messagesPerField"]
): PhoneFieldErrors {
    return {
        phoneNumber: messagesPerField.existsError("phoneNumber")
            ? messagesPerField.get("phoneNumber")
            : undefined,
        smsCode: messagesPerField.existsError("smsCode")
            ? messagesPerField.get("smsCode")
            : undefined
    };
}
