import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";
import type { PhoneInput } from "../api/types";
import { formatPhoneError } from "../errorMessages";
import type { SmsConfigState } from "../hooks/useSmsConfig";
import { AreaCodeSelect } from "./AreaCodeSelect";
import { FieldMessage } from "./FieldMessage";

/** 区号下拉 + 手机号输入，提交字段 areaCode、phoneNumber。 */
export function PhoneNumberField(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    smsConfig: SmsConfigState;
    phone: PhoneInput;
    onAreaCodeChange: (areaCode: string) => void;
    onPhoneNumberChange: (phoneNumber: string) => void;
    serverError?: string;
    autoFocus?: boolean;
}) {
    const {
        kcClsx,
        i18n,
        smsConfig,
        phone,
        onAreaCodeChange,
        onPhoneNumberChange,
        serverError,
        autoFocus
    } = props;
    const { msg, msgStr } = i18n;

    return (
        <div className={kcClsx("kcFormGroupClass")}>
            <div className={kcClsx("kcLabelWrapperClass")}>
                <label htmlFor="phoneNumber" className={kcClsx("kcLabelClass")}>
                    {msg("phoneNumber")}
                </label>
            </div>
            <div className={kcClsx("kcInputWrapperClass")}>
                <div className={kcClsx("kcInputGroup")}>
                    <AreaCodeSelect
                        kcClsx={kcClsx}
                        i18n={i18n}
                        smsConfig={smsConfig}
                        value={phone.areaCode}
                        onChange={onAreaCodeChange}
                    />
                    <input
                        id="phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        autoFocus={autoFocus}
                        className={kcClsx("kcInputClass")}
                        placeholder={msgStr("phoneNumberPlaceholder")}
                        value={phone.phoneNumber}
                        onChange={event => onPhoneNumberChange(event.target.value)}
                        aria-invalid={serverError !== undefined}
                    />
                </div>
                <FieldMessage
                    kcClsx={kcClsx}
                    id="input-error-phone-number"
                    kind="error"
                    serverHtml={serverError}
                />
                {smsConfig.status === "loading" && (
                    <FieldMessage
                        kcClsx={kcClsx}
                        id="sms-config-loading"
                        kind="info"
                        text={msgStr("smsConfigLoading")}
                    />
                )}
                {smsConfig.status === "error" && (
                    <FieldMessage
                        kcClsx={kcClsx}
                        id="sms-config-error"
                        kind="error"
                        text={`${msgStr("smsConfigLoadFailed")} ${formatPhoneError(smsConfig.error, i18n)}`}
                    />
                )}
            </div>
        </div>
    );
}
