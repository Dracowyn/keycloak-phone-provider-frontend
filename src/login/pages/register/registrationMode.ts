import type { KcContext } from "../../KcContext";

export type RegisterKcContext = Extract<KcContext, { pageId: "register.ftl" }>;

export type CredentialType = "phone" | "email";

export type RegistrationMode = {
    /** registration-phone、registration-phone-or-email 或手机号作为用户名的创建动作在流程中。 */
    phoneEnabled: boolean;
    /**
     * 是否显示「手机号 / 邮箱」二选一并提交 credentialType。
     * 后端没有专门标记 registration-phone-or-email 的属性，只能按它同时设置 phoneNumberRequired 与 passwordRequired 推断；
     * 与 Keycloak 自带 Password Validation 并用 registration-phone 时也会出现二选一，选「邮箱」会被要求填写手机号。
     */
    credentialTypeChoice: boolean;
    phoneAsUsername: boolean;
    least: boolean;
};

export function getRegistrationMode(kcContext: RegisterKcContext): RegistrationMode {
    const phoneEnabled =
        kcContext.phoneNumberRequired === true ||
        kcContext.registrationPhoneAsUsername === true;
    return {
        phoneEnabled,
        credentialTypeChoice:
            kcContext.phoneNumberRequired === true &&
            kcContext.passwordRequired === true &&
            kcContext.registrationPhoneAsUsername !== true,
        phoneAsUsername: kcContext.registrationPhoneAsUsername === true,
        least: kcContext.registrationLeast === true
    };
}

/** 号码由插件写入，不经过 User Profile；即使声明了这两个属性也不在注册页重复渲染。 */
const PHONE_PROFILE_ATTRIBUTES = ["phoneNumber", "phoneNumberVerified"];

/**
 * 给 UserProfileFormFields 用的 kcContext：去掉插件自己渲染的号码属性；精简注册页只保留必填属性；
 * 手机号作为用户名时把 username 改成 inputType=hidden（不能删：keycloakify 只在 username 之后插入
 * password / password-confirm，删掉后密码框会消失），值由 PhoneUsernameSync 同步为号码。
 * 返回新对象，不修改原 kcContext。
 */
export function getProfileKcContext(
    kcContext: RegisterKcContext,
    mode: RegistrationMode
): RegisterKcContext {
    const hidden = new Set(mode.phoneEnabled ? PHONE_PROFILE_ATTRIBUTES : []);
    const attributesByName = Object.fromEntries(
        Object.entries(kcContext.profile.attributesByName)
            .filter(
                ([name, attribute]) =>
                    !hidden.has(name) &&
                    (!mode.least || attribute.required || name === "username")
            )
            .map(([name, attribute]) => [
                name,
                mode.phoneAsUsername && name === "username"
                    ? {
                          ...attribute,
                          annotations: { ...attribute.annotations, inputType: "hidden" }
                      }
                    : attribute
            ])
    );
    return { ...kcContext, profile: { ...kcContext.profile, attributesByName } };
}
