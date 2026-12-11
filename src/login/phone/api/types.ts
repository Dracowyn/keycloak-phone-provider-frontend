/**
 * 与 keycloak-phone-provider 2.4.x REST 契约（API.md）对应的数据结构。
 * 时间字段 expiresIn / resendExpires / resendExpire 都是 epoch 毫秒时间戳。
 */

/** 五个发码端点的实际子路径，决定验证码类型。 */
export type CodeEndpoint =
    | "registration-code"
    | "authentication-code"
    | "login-code"
    | "reset-code"
    | "verification-code";

export type AreaCodeItem = {
    areaCode: number;
    countryCode: string;
    name: Readonly<Record<string, string>>;
};

/** GET /sms 的响应。 */
export type SmsConfig = {
    tokenExpires: number;
    defaultAreaCode: string;
    areaLocked: boolean;
    areaCodeList: readonly AreaCodeItem[];
};

/** 发码请求里的号码：区号不带 +，号码不含区号。 */
export type PhoneInput = {
    areaCode: string;
    phoneNumber: string;
};

/** 发码成功（200）的响应。 */
export type SendCodeResult = {
    expiresIn?: number;
    resendExpires?: number;
};
