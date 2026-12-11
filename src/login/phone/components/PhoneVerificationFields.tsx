import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";
import type { CodeEndpoint } from "../api/types";
import { formatPhoneError } from "../errorMessages";
import type { PhoneFieldErrors } from "../fieldErrors";
import { usePhoneNumberState } from "../hooks/usePhoneNumberState";
import { useSendCode } from "../hooks/useSendCode";
import { useSmsConfig } from "../hooks/useSmsConfig";
import { FieldMessage } from "./FieldMessage";
import { PhoneNumberField } from "./PhoneNumberField";
import { SendCodeButton } from "./SendCodeButton";
import { SmsCodeField } from "./SmsCodeField";

export type PhoneVerificationFieldsProps = {
    kcClsx: KcClsx;
    i18n: I18n;
    realmBaseUrl: string;
    /** 本页面对应的发码端点（验证码类型），见 API.md「五个端点的用途」。 */
    endpoint: CodeEndpoint;
    fieldErrors: PhoneFieldErrors;
    initialAreaCode?: string;
    initialPhoneNumber?: string;
    autoFocus?: boolean;
    /** 号码变化时通知页面（如手机号作为用户名时同步隐藏的 username 字段）。 */
    onPhoneNumberChange?: (phoneNumber: string) => void;
};

/** 手机号 + 短信验证码 + 发送按钮的组合，表单字段 areaCode、phoneNumber、smsCode。 */
export function PhoneVerificationFields(props: PhoneVerificationFieldsProps) {
    const {
        kcClsx,
        i18n,
        realmBaseUrl,
        endpoint,
        fieldErrors,
        initialAreaCode,
        initialPhoneNumber,
        autoFocus,
        onPhoneNumberChange
    } = props;

    const smsConfig = useSmsConfig(realmBaseUrl);
    const { phone, setAreaCode, setPhoneNumber } = usePhoneNumberState({
        smsConfig,
        initialAreaCode,
        initialPhoneNumber
    });
    const sendCode = useSendCode({
        realmBaseUrl,
        endpoint,
        phone,
        languageTag: i18n.currentLanguage.languageTag
    });

    const feedback =
        sendCode.error !== undefined ? (
            <FieldMessage
                kcClsx={kcClsx}
                id="send-sms-code-error"
                kind="error"
                text={formatPhoneError(sendCode.error, i18n)}
            />
        ) : sendCode.status === "sent" ? (
            <FieldMessage
                kcClsx={kcClsx}
                id="send-sms-code-info"
                kind="info"
                text={i18n.msgStr("smsCodeSent")}
            />
        ) : null;

    return (
        <>
            <PhoneNumberField
                kcClsx={kcClsx}
                i18n={i18n}
                smsConfig={smsConfig}
                phone={phone}
                onAreaCodeChange={setAreaCode}
                onPhoneNumberChange={value => {
                    setPhoneNumber(value);
                    onPhoneNumberChange?.(value.trim());
                }}
                serverError={fieldErrors.phoneNumber}
                autoFocus={autoFocus && phone.phoneNumber === ""}
            />
            <SmsCodeField
                kcClsx={kcClsx}
                i18n={i18n}
                serverError={fieldErrors.smsCode}
                autoFocus={autoFocus && phone.phoneNumber !== ""}
                action={
                    <SendCodeButton
                        kcClsx={kcClsx}
                        i18n={i18n}
                        sendCode={sendCode}
                        disabled={smsConfig.status !== "ready"}
                    />
                }
                feedback={feedback}
            />
        </>
    );
}
