import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import { useState, type FormEvent } from "react";
import type { I18n } from "../../i18n";
import type { PhoneFieldErrors } from "../fieldErrors";
import { rememberLoginForm } from "../loginFormMemory";
import type { PhoneInput } from "../api/types";
import { PhoneVerificationFields } from "./PhoneVerificationFields";

/**
 * 手机号验证码登录表单，login.ftl（PhoneOrPasswordLoginForm）与 login-with-phone.ftl（PhoneLoginForm）共用。
 * 提交 loginType=phone、areaCode、phoneNumber、smsCode、rememberMe；验证码来自 /sms/login-code（LOGIN 类型）。
 */
export function PhoneLoginForm(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    realmBaseUrl: string;
    realmName: string;
    loginAction: string;
    fieldErrors: PhoneFieldErrors;
    initialPhone?: PhoneInput;
    showRememberMe: boolean;
    rememberMeChecked: boolean;
}) {
    const {
        kcClsx,
        i18n,
        realmBaseUrl,
        realmName,
        loginAction,
        fieldErrors,
        initialPhone,
        showRememberMe,
        rememberMeChecked
    } = props;
    const { msg, msgStr } = i18n;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        const data = new FormData(event.currentTarget);
        rememberLoginForm(realmName, {
            mode: "phone",
            phone: {
                areaCode: String(data.get("areaCode") ?? ""),
                phoneNumber: String(data.get("phoneNumber") ?? "")
            }
        });
        setIsSubmitting(true);
    };

    return (
        <form
            id="kc-form-login-phone"
            className={kcClsx("kcFormClass")}
            action={loginAction}
            method="post"
            onSubmit={onSubmit}
        >
            <input type="hidden" name="loginType" value="phone" />
            <PhoneVerificationFields
                kcClsx={kcClsx}
                i18n={i18n}
                realmBaseUrl={realmBaseUrl}
                endpoint="login-code"
                fieldErrors={fieldErrors}
                initialAreaCode={initialPhone?.areaCode}
                initialPhoneNumber={initialPhone?.phoneNumber}
                autoFocus
            />
            {showRememberMe && (
                <div className={kcClsx("kcFormGroupClass")}>
                    <div className="checkbox">
                        <label>
                            <input
                                id="rememberMe-phone"
                                name="rememberMe"
                                type="checkbox"
                                defaultChecked={rememberMeChecked}
                            />{" "}
                            {msg("rememberMe")}
                        </label>
                    </div>
                </div>
            )}
            <div id="kc-form-buttons-phone" className={kcClsx("kcFormGroupClass")}>
                <input
                    className={kcClsx(
                        "kcButtonClass",
                        "kcButtonPrimaryClass",
                        "kcButtonBlockClass",
                        "kcButtonLargeClass"
                    )}
                    name="login"
                    type="submit"
                    disabled={isSubmitting}
                    value={msgStr("doLogIn")}
                />
            </div>
        </form>
    );
}
