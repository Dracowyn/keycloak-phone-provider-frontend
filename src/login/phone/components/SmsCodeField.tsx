import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { ReactNode } from "react";
import type { I18n } from "../../i18n";
import { FieldMessage } from "./FieldMessage";

/** 短信验证码输入框，提交字段 smsCode；action 位置放发送按钮（可选）。 */
export function SmsCodeField(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    serverError?: string;
    action?: ReactNode;
    feedback?: ReactNode;
    autoFocus?: boolean;
}) {
    const { kcClsx, i18n, serverError, action, feedback, autoFocus } = props;
    const { msg, msgStr } = i18n;

    return (
        <div className={kcClsx("kcFormGroupClass")}>
            <div className={kcClsx("kcLabelWrapperClass")}>
                <label htmlFor="smsCode" className={kcClsx("kcLabelClass")}>
                    {msg("smsCode")}
                </label>
            </div>
            <div className={kcClsx("kcInputWrapperClass")}>
                <div className={kcClsx("kcInputGroup")}>
                    <input
                        id="smsCode"
                        name="smsCode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus={autoFocus}
                        className={kcClsx("kcInputClass")}
                        placeholder={msgStr("smsCodePlaceholder")}
                        aria-invalid={serverError !== undefined}
                    />
                    {action}
                </div>
                <FieldMessage
                    kcClsx={kcClsx}
                    id="input-error-sms-code"
                    kind="error"
                    serverHtml={serverError}
                />
                {feedback}
            </div>
        </div>
    );
}
