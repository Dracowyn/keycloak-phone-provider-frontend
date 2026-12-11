import type { JSX } from "keycloakify/tools/JSX";
import { useLayoutEffect, useMemo, useState } from "react";
import type { LazyOrNot } from "keycloakify/tools/LazyOrNot";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { clsx } from "keycloakify/tools/clsx";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import type { I18n } from "../i18n";
import { getPhoneFieldErrors, type PhoneFieldErrors } from "../phone/fieldErrors";
import { useRealmBaseUrl } from "../phone/useRealmBaseUrl";
import { PhoneRegistrationSection } from "./register/PhoneRegistrationSection";
import { PhoneUsernameContext } from "./register/phoneUsernameContext";
import { PhoneUsernameSync } from "./register/PhoneUsernameSync";
import { getProfileKcContext, getRegistrationMode, type CredentialType, type RegisterKcContext } from "./register/registrationMode";
import { TermsAcceptance } from "./register/TermsAcceptance";

type RegisterProps = PageProps<RegisterKcContext, I18n> & {
    UserProfileFormFields: LazyOrNot<(props: UserProfileFormFieldsProps) => JSX.Element>;
    doMakeUserConfirmPassword: boolean;
};

const RECAPTCHA_CALLBACK = "onSubmitRecaptcha";

/**
 * register.ftl：Keycloak 注册页 + 插件表单动作。
 * phoneNumberRequired（registration-phone / registration-phone-or-email）、registrationPhoneAsUsername、registrationLeast
 * 决定是否渲染手机号部分、是否提交 credentialType 与 username=号码、是否精简资料字段。
 */
export default function Register(props: RegisterProps) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes, UserProfileFormFields, doMakeUserConfirmPassword } = props;
    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });
    const { messageHeader, url, messagesPerField, recaptchaRequired, recaptchaVisible, recaptchaSiteKey, recaptchaAction, termsAcceptanceRequired } =
        kcContext;
    const { msg, msgStr, advancedMsg } = i18n;

    const realmBaseUrl = useRealmBaseUrl(kcContext);
    const mode = getRegistrationMode(kcContext);
    // 依赖 kcContext 引用：keycloakify 按 kcContext 对象缓存表单状态，派生对象必须保持同一引用
    const profileKcContext = useMemo(() => getProfileKcContext(kcContext, getRegistrationMode(kcContext)), [kcContext]);
    const [credentialType, setCredentialType] = useState<CredentialType>(
        kcContext.register?.formData?.credentialType === "email" ? "email" : "phone"
    );
    const [phoneNumber, setPhoneNumber] = useState((kcContext.register?.formData?.phoneNumber ?? "").trim());
    const phoneFieldErrors = getRegisterPhoneFieldErrors(messagesPerField, mode.phoneAsUsername);
    const [isFormSubmittable, setIsFormSubmittable] = useState(false);
    const [areTermsAccepted, setAreTermsAccepted] = useState(false);

    useLayoutEffect(() => {
        const callbacks = window as unknown as Record<string, unknown>;
        callbacks[RECAPTCHA_CALLBACK] = () => {
            const form = document.getElementById("kc-register-form");
            if (form instanceof HTMLFormElement) {
                form.requestSubmit();
            }
        };
        return () => {
            delete callbacks[RECAPTCHA_CALLBACK];
        };
    }, []);

    const isSubmitDisabled = !isFormSubmittable || (termsAcceptanceRequired === true && !areTermsAccepted);
    const buttonClass = kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            headerNode={messageHeader !== undefined ? advancedMsg(messageHeader) : msg("registerTitle")}
            displayMessage={messagesPerField.exists("global")}
            displayRequiredFields
        >
            <form id="kc-register-form" className={kcClsx("kcFormClass")} action={url.registrationAction} method="post">
                {mode.phoneEnabled && (
                    <PhoneRegistrationSection
                        kcContext={kcContext}
                        i18n={i18n}
                        kcClsx={kcClsx}
                        realmBaseUrl={realmBaseUrl}
                        mode={mode}
                        credentialType={credentialType}
                        onCredentialTypeChange={setCredentialType}
                        fieldErrors={phoneFieldErrors}
                        onPhoneNumberChange={setPhoneNumber}
                    />
                )}
                <PhoneUsernameContext.Provider value={mode.phoneAsUsername ? phoneNumber : undefined}>
                    <UserProfileFormFields
                        kcContext={profileKcContext}
                        i18n={i18n}
                        kcClsx={kcClsx}
                        onIsFormSubmittableValueChange={setIsFormSubmittable}
                        doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                        BeforeField={mode.phoneAsUsername ? PhoneUsernameSync : undefined}
                    />
                </PhoneUsernameContext.Provider>
                {termsAcceptanceRequired && (
                    <TermsAcceptance
                        i18n={i18n}
                        kcClsx={kcClsx}
                        messagesPerField={messagesPerField}
                        areTermsAccepted={areTermsAccepted}
                        onAreTermsAcceptedValueChange={setAreTermsAccepted}
                    />
                )}
                {recaptchaRequired && (recaptchaVisible || recaptchaAction === undefined) && (
                    <div className="form-group">
                        <div className={kcClsx("kcInputWrapperClass")}>
                            <div className="g-recaptcha" data-size="compact" data-sitekey={recaptchaSiteKey} data-action={recaptchaAction}></div>
                        </div>
                    </div>
                )}
                <div className={kcClsx("kcFormGroupClass")}>
                    <div id="kc-form-options" className={kcClsx("kcFormOptionsClass")}>
                        <div className={kcClsx("kcFormOptionsWrapperClass")}>
                            <span>
                                <a href={url.loginUrl}>{msg("backToLogin")}</a>
                            </span>
                        </div>
                    </div>
                    <div id="kc-form-buttons" className={kcClsx("kcFormButtonsClass")}>
                        {recaptchaRequired && !recaptchaVisible && recaptchaAction !== undefined ? (
                            <button
                                className={clsx(buttonClass, "g-recaptcha")}
                                data-sitekey={recaptchaSiteKey}
                                data-callback={RECAPTCHA_CALLBACK}
                                data-action={recaptchaAction}
                                type="submit"
                            >
                                {msg("doRegister")}
                            </button>
                        ) : (
                            <input disabled={isSubmitDisabled} className={buttonClass} type="submit" value={msgStr("doRegister")} />
                        )}
                    </div>
                </div>
            </form>
        </Template>
    );
}

/**
 * 手机号作为用户名时 username 是隐藏字段，Keycloak 自带校验挂在 username 上的错误（如格式、长度）
 * 改显示在号码下面，避免错误被藏起来。字段名必须写字面量，见 fieldErrors.ts 的说明。
 */
function getRegisterPhoneFieldErrors(messagesPerField: RegisterKcContext["messagesPerField"], phoneAsUsername: boolean): PhoneFieldErrors {
    const errors = getPhoneFieldErrors(messagesPerField);
    if (!phoneAsUsername || errors.phoneNumber !== undefined || !messagesPerField.existsError("username")) {
        return errors;
    }
    return { ...errors, phoneNumber: messagesPerField.get("username") };
}
