import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";
import { ModeSwitch } from "../../phone/components/ModeSwitch";
import { PhoneVerificationFields } from "../../phone/components/PhoneVerificationFields";
import type { PhoneFieldErrors } from "../../phone/fieldErrors";
import type {
    CredentialType,
    RegisterKcContext,
    RegistrationMode
} from "./registrationMode";

/**
 * 注册页的手机号部分：areaCode、phoneNumber、smsCode（来自 /sms/registration-code，REGISTRATION 类型），
 * registration-phone-or-email 时附 credentialType。手机号作为用户名时 username 由 User Profile 的隐藏字段提交，
 * 号码通过 onPhoneNumberChange 交给页面同步。
 */
export function PhoneRegistrationSection(props: {
    kcContext: RegisterKcContext;
    i18n: I18n;
    kcClsx: KcClsx;
    realmBaseUrl: string;
    mode: RegistrationMode;
    credentialType: CredentialType;
    onCredentialTypeChange: (credentialType: CredentialType) => void;
    fieldErrors: PhoneFieldErrors;
    onPhoneNumberChange: (phoneNumber: string) => void;
}) {
    const {
        kcContext,
        i18n,
        kcClsx,
        realmBaseUrl,
        mode,
        credentialType,
        onCredentialTypeChange,
        fieldErrors,
        onPhoneNumberChange
    } = props;
    const formData = kcContext.register?.formData ?? {};

    return (
        <>
            {mode.credentialTypeChoice && (
                <>
                    <ModeSwitch
                        kcClsx={kcClsx}
                        id="kc-register-credential-type"
                        current={credentialType}
                        onChange={onCredentialTypeChange}
                        options={[
                            { mode: "phone", label: i18n.msgStr("registerByPhone") },
                            { mode: "email", label: i18n.msgStr("registerByEmail") }
                        ]}
                    />
                    <input type="hidden" name="credentialType" value={credentialType} />
                </>
            )}
            {credentialType === "phone" && (
                <PhoneVerificationFields
                    kcClsx={kcClsx}
                    i18n={i18n}
                    realmBaseUrl={realmBaseUrl}
                    endpoint="registration-code"
                    fieldErrors={fieldErrors}
                    initialAreaCode={formData.areaCode}
                    initialPhoneNumber={formData.phoneNumber}
                    onPhoneNumberChange={onPhoneNumberChange}
                />
            )}
        </>
    );
}
