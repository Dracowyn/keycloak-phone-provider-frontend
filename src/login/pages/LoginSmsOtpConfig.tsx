import { useState } from "react";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";
import { PhoneVerificationFields } from "../phone/components/PhoneVerificationFields";
import { getPhoneFieldErrors } from "../phone/fieldErrors";
import { useRealmBaseUrl } from "../phone/useRealmBaseUrl";

/**
 * login-sms-otp-config.ftl：必需操作 CONFIGURE_SMS_OTP。
 * 提交 areaCode、phoneNumber、smsCode；验证码来自 /sms/verification-code（VERIFY 类型）。
 * 失败消息：verificationCodeDoesNotMatch、smsOtpPhoneNumberMismatch、error-invalid-value，并回填号码。
 */
export default function LoginSmsOtpConfig(props: PageProps<Extract<KcContext, { pageId: "login-sms-otp-config.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { url, messagesPerField, areaCode, phoneNumber, isAppInitiatedAction } = kcContext;
    const { msg, msgStr } = i18n;

    const realmBaseUrl = useRealmBaseUrl(kcContext);
    const [isSubmitting, setIsSubmitting] = useState(false);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            headerNode={msg("smsOtpConfigTitle")}
            displayInfo
            infoNode={<span>{msg("smsOtpConfigInstruction")}</span>}
        >
            <form
                id="kc-sms-otp-config-form"
                className={kcClsx("kcFormClass")}
                action={url.loginAction}
                method="post"
                onSubmit={() => setIsSubmitting(true)}
            >
                <PhoneVerificationFields
                    kcClsx={kcClsx}
                    i18n={i18n}
                    realmBaseUrl={realmBaseUrl}
                    endpoint="verification-code"
                    fieldErrors={getPhoneFieldErrors(messagesPerField)}
                    initialAreaCode={areaCode}
                    initialPhoneNumber={phoneNumber}
                    autoFocus
                />
                <div className={kcClsx("kcFormGroupClass")}>
                    <div id="kc-form-buttons" className={kcClsx("kcFormButtonsClass")}>
                        <input
                            className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                            type="submit"
                            disabled={isSubmitting}
                            value={msgStr("doSubmit")}
                        />
                        {isAppInitiatedAction && (
                            <button
                                className={kcClsx("kcButtonClass", "kcButtonDefaultClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                                type="submit"
                                name="cancel-aia"
                                value="true"
                                formNoValidate
                            >
                                {msg("doCancel")}
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </Template>
    );
}
