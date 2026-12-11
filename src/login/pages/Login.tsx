import { useState } from "react";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { useScript } from "keycloakify/login/pages/Login.useScript";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import { PhoneLoginForm } from "../phone/components/PhoneLoginForm";
import { ModeSwitch } from "../phone/components/ModeSwitch";
import { getPhoneFieldErrors } from "../phone/fieldErrors";
import type { LoginMode } from "../phone/loginFormMemory";
import { useRememberedLoginForm } from "../phone/rememberedLoginForm";
import { useRealmBaseUrl } from "../phone/useRealmBaseUrl";
import { PasswordLoginForm } from "./login/PasswordLoginForm";
import { SocialProviders } from "./login/SocialProviders";
import { WebAuthnConditional } from "./login/WebAuthnConditional";

const WEB_AUTHN_BUTTON_ID = "authenticateWebAuthnButton";

/**
 * login.ftl：Keycloak 标准用户名密码表单，以及 PhoneOrPasswordLoginForm（auth-phone-password-login-form）。
 * 「短信验证码」方式提交 loginType=phone，只有流程里用的是 PhoneOrPasswordLoginForm 时才会被处理。
 */
export default function Login(props: PageProps<Extract<KcContext, { pageId: "login.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { social, realm, url, login, registrationDisabled, messagesPerField, enableWebAuthnConditionalUI } = kcContext;
    const { msg, msgStr } = i18n;

    const realmBaseUrl = useRealmBaseUrl(kcContext);
    const remembered = useRememberedLoginForm();
    const [mode, setMode] = useState<LoginMode>(remembered?.mode ?? "password");

    useScript({ webAuthnButtonId: WEB_AUTHN_BUTTON_ID, kcContext, i18n });

    const isPasswordMode = realm.password && mode === "password";

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!isPasswordMode || !messagesPerField.existsError("username", "password")}
            headerNode={msg("loginAccountTitle")}
            displayInfo={realm.password && realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <div id="kc-registration-container">
                    <div id="kc-registration">
                        <span>
                            {msg("noAccount")}{" "}
                            <a tabIndex={8} href={url.registrationUrl}>
                                {msg("doRegister")}
                            </a>
                        </span>
                    </div>
                </div>
            }
            socialProvidersNode={realm.password && <SocialProviders kcClsx={kcClsx} i18n={i18n} providers={social?.providers} />}
        >
            <div id="kc-form">
                <div id="kc-form-wrapper">
                    {realm.password && (
                        <ModeSwitch
                            kcClsx={kcClsx}
                            id="kc-login-mode"
                            current={mode}
                            onChange={setMode}
                            options={[
                                { mode: "password", label: msgStr("phoneLoginTabPassword") },
                                { mode: "phone", label: msgStr("phoneLoginTabSms") }
                            ]}
                        />
                    )}
                    {isPasswordMode ? (
                        <PasswordLoginForm kcContext={kcContext} i18n={i18n} kcClsx={kcClsx} />
                    ) : (
                        <PhoneLoginForm
                            kcClsx={kcClsx}
                            i18n={i18n}
                            realmBaseUrl={realmBaseUrl}
                            realmName={realm.name}
                            loginAction={url.loginAction}
                            fieldErrors={getPhoneFieldErrors(messagesPerField)}
                            initialPhone={remembered?.phone}
                            showRememberMe={realm.rememberMe}
                            rememberMeChecked={!!login.rememberMe}
                        />
                    )}
                </div>
            </div>
            {enableWebAuthnConditionalUI && (
                <WebAuthnConditional kcContext={kcContext} i18n={i18n} kcClsx={kcClsx} webAuthnButtonId={WEB_AUTHN_BUTTON_ID} />
            )}
        </Template>
    );
}
