import { useState } from "react";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import { SmsCodeField } from "../phone/components/SmsCodeField";
import { getPhoneFieldErrors } from "../phone/fieldErrors";

/**
 * login-sms-otp.ftl：短信 MFA（sms-otp-authenticator）。
 * 服务端渲染本页前已向短信 OTP 凭据登记的号码发码，页面拿不到号码，所以只提交 smsCode，不提供发送按钮。
 * 失败消息：authenticationCodeDoesNotMatch、abusedMessageService。
 */
export default function LoginSmsOtp(props: PageProps<Extract<KcContext, { pageId: "login-sms-otp.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { url, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const [isSubmitting, setIsSubmitting] = useState(false);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            headerNode={msg("smsOtpTitle")}
            displayInfo
            infoNode={<span>{msg("smsOtpInstruction")}</span>}
        >
            <form
                id="kc-sms-otp-form"
                className={kcClsx("kcFormClass")}
                action={url.loginAction}
                method="post"
                onSubmit={() => setIsSubmitting(true)}
            >
                <SmsCodeField kcClsx={kcClsx} i18n={i18n} serverError={getPhoneFieldErrors(messagesPerField).smsCode} autoFocus />
                <div className={kcClsx("kcFormGroupClass")}>
                    <div id="kc-form-buttons" className={kcClsx("kcFormButtonsClass")}>
                        <input
                            className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                            name="login"
                            id="kc-login"
                            type="submit"
                            disabled={isSubmitting}
                            value={msgStr("doLogIn")}
                        />
                    </div>
                </div>
            </form>
        </Template>
    );
}
