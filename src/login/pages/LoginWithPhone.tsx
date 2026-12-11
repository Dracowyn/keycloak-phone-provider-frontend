import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import { PhoneLoginForm } from "../phone/components/PhoneLoginForm";
import { getPhoneFieldErrors } from "../phone/fieldErrors";
import { useRememberedLoginForm } from "../phone/rememberedLoginForm";
import { useRealmBaseUrl } from "../phone/useRealmBaseUrl";

/**
 * login-with-phone.ftl：PhoneLoginForm（auth-phone-login-form），只处理 loginType=phone 的手机号验证码登录。
 * 错误（requiredPhoneNumber、userNotExists、requireSmsCode、smsCodeMismatch 等）以页面级消息返回。
 */
export default function LoginWithPhone(props: PageProps<Extract<KcContext, { pageId: "login-with-phone.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { realm, url, login, registrationDisabled, messagesPerField } = kcContext;
    const { msg } = i18n;

    const realmBaseUrl = useRealmBaseUrl(kcContext);
    const remembered = useRememberedLoginForm();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            headerNode={msg("phoneLoginTitle")}
            displayInfo={realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <div id="kc-registration-container">
                    <div id="kc-registration">
                        <span>
                            {msg("noAccount")} <a href={url.registrationUrl}>{msg("doRegister")}</a>
                        </span>
                    </div>
                </div>
            }
        >
            <div id="kc-form">
                <div id="kc-form-wrapper">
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
                </div>
            </div>
        </Template>
    );
}
