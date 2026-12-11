import type { ExtendKcContext } from "keycloakify/login";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string>;
};

/** 手机号登录表单（login-with-phone.ftl）用到、但 keycloakify 公共类型里没有的 Keycloak 标准属性。 */
type PhoneLoginFormAttributes = {
    realm: {
        password: boolean;
        rememberMe: boolean;
        registrationAllowed: boolean;
        resetPasswordAllowed: boolean;
    };
    url: {
        registrationUrl: string;
        loginResetCredentialsUrl: string;
    };
    /** PhoneLoginFormSupport 用表单数据构造的 LoginBean（密码与验证码已移除）。 */
    login: {
        username?: string;
        rememberMe?: string;
    };
    registrationDisabled?: boolean;
};

/**
 * 后端（keycloak-phone-provider 2.4.x）自定义模板及其 setAttribute 传入的属性。
 * 标准模板 register.ftl 在 keycloakify 自带类型的基础上补充插件属性；login.ftl 沿用自带类型。
 */
export type KcContextExtensionPerPage = {
    /** PhoneLoginForm（auth-phone-login-form）。 */
    "login-with-phone.ftl": PhoneLoginFormAttributes;
    /** SmsOtpMfaAuthenticator（sms-otp-authenticator）：进入页面前服务端已向凭据登记的号码发码，不传号码。 */
    "login-sms-otp.ftl": Record<never, never>;
    /** ConfigSmsOtpRequiredAction（CONFIGURE_SMS_OTP）：失败时回填 areaCode、phoneNumber。 */
    "login-sms-otp-config.ftl": {
        areaCode?: string;
        phoneNumber?: string;
    };
    /** ResetCredentialWithPhone（reset-credentials-with-phone）。 */
    "login-reset-password-with-phone.ftl": {
        realm: {
            duplicateEmailsAllowed: boolean;
            loginWithEmailAllowed: boolean;
        };
        auth: {
            attemptedUsername?: string;
        };
        /** 固定为 "reset-credential"。 */
        verificationCodeKind?: string;
    };
    /** 注册表单动作通过 buildPage 设置的属性。 */
    "register.ftl": {
        /** registration-phone / registration-phone-or-email 设置。 */
        phoneNumberRequired?: boolean;
        /** registration-phone-as-username-creation：用户名须以号码提交。 */
        registrationPhoneAsUsername?: boolean;
        /** registration-least：精简注册页。 */
        registrationLeast?: boolean;
        /** Keycloak RegisterBean：校验失败时回填的表单数据。 */
        register?: {
            formData?: Record<string, string | undefined>;
        };
    };
};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;
