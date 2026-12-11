import { useState } from "react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx, type KcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import { ModeSwitch } from "../phone/components/ModeSwitch";
import { PhoneVerificationFields } from "../phone/components/PhoneVerificationFields";
import { getPhoneFieldErrors } from "../phone/fieldErrors";
import { useRealmBaseUrl } from "../phone/useRealmBaseUrl";

type ResetKcContext = Extract<KcContext, { pageId: "login-reset-password-with-phone.ftl" }>;
type ResetMode = "username" | "phone";

/**
 * login-reset-password-with-phone.ftl：ResetCredentialWithPhone（reset-credentials-with-phone）。
 * 用户名 / 邮箱分支只提交 username，走邮件；手机号分支不提交 username，提交 areaCode、phoneNumber、smsCode，
 * 验证码来自 /sms/reset-code（RESET 类型）。失败消息：missingUsernameMessage、invalidUserMessage（页面级）。
 */
export default function LoginResetPasswordWithPhone(props: PageProps<ResetKcContext, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { url, realm, auth, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;

    const realmBaseUrl = useRealmBaseUrl(kcContext);
    const [mode, setMode] = useState<ResetMode>(auth.attemptedUsername ? "username" : "phone");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayInfo
            displayMessage={!messagesPerField.existsError("username")}
            infoNode={
                mode === "phone"
                    ? msg("resetPasswordPhoneInstruction")
                    : realm.duplicateEmailsAllowed
                      ? msg("emailInstructionUsername")
                      : msg("emailInstruction")
            }
            headerNode={msg("emailForgotTitle")}
        >
            <ModeSwitch
                kcClsx={kcClsx}
                id="kc-reset-mode"
                current={mode}
                onChange={setMode}
                options={[
                    { mode: "phone", label: msgStr("resetPasswordByPhone") },
                    { mode: "username", label: msgStr("resetPasswordByUsername") }
                ]}
            />
            <form id="kc-reset-password-form" className={kcClsx("kcFormClass")} action={url.loginAction} method="post">
                {mode === "phone" ? (
                    <PhoneVerificationFields
                        kcClsx={kcClsx}
                        i18n={i18n}
                        realmBaseUrl={realmBaseUrl}
                        endpoint="reset-code"
                        fieldErrors={getPhoneFieldErrors(messagesPerField)}
                        autoFocus
                    />
                ) : (
                    <UsernameField kcContext={kcContext} i18n={i18n} kcClsx={kcClsx} />
                )}
                <div className={kcClsx("kcFormGroupClass", "kcFormSettingClass")}>
                    <div id="kc-form-options" className={kcClsx("kcFormOptionsClass")}>
                        <div className={kcClsx("kcFormOptionsWrapperClass")}>
                            <span>
                                <a href={url.loginUrl}>{msg("backToLogin")}</a>
                            </span>
                        </div>
                    </div>
                    <div id="kc-form-buttons" className={kcClsx("kcFormButtonsClass")}>
                        <input
                            className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                            type="submit"
                            value={msgStr("doSubmit")}
                        />
                    </div>
                </div>
            </form>
        </Template>
    );
}

function UsernameField(props: { kcContext: ResetKcContext; i18n: I18n; kcClsx: KcClsx }) {
    const { kcContext, i18n, kcClsx } = props;
    const { realm, auth, messagesPerField } = kcContext;
    const { msg } = i18n;

    return (
        <div className={kcClsx("kcFormGroupClass")}>
            <div className={kcClsx("kcLabelWrapperClass")}>
                <label htmlFor="username" className={kcClsx("kcLabelClass")}>
                    {!realm.loginWithEmailAllowed ? msg("username") : !realm.registrationEmailAsUsername ? msg("usernameOrEmail") : msg("email")}
                </label>
            </div>
            <div className={kcClsx("kcInputWrapperClass")}>
                <input
                    type="text"
                    id="username"
                    name="username"
                    className={kcClsx("kcInputClass")}
                    autoFocus
                    defaultValue={auth.attemptedUsername ?? ""}
                    aria-invalid={messagesPerField.existsError("username")}
                />
                {messagesPerField.existsError("username") && (
                    <span
                        id="input-error-username"
                        className={kcClsx("kcInputErrorMessageClass")}
                        aria-live="polite"
                        dangerouslySetInnerHTML={{ __html: kcSanitize(messagesPerField.get("username")) }}
                    />
                )}
            </div>
        </div>
    );
}
