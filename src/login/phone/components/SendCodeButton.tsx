import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";
import type { SendCodeState } from "../hooks/useSendCode";

/** 发送验证码按钮：发送中或冷却中不可点，冷却秒数来自服务端时间戳。 */
export function SendCodeButton(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    sendCode: SendCodeState;
    disabled: boolean;
}) {
    const { kcClsx, i18n, sendCode, disabled } = props;
    const { msgStr } = i18n;

    const label =
        sendCode.status === "sending"
            ? msgStr("sendingSmsCode")
            : sendCode.secondsLeft > 0
              ? msgStr("resendSmsCodeIn", String(sendCode.secondsLeft))
              : msgStr("sendSmsCode");

    return (
        <button
            id="send-sms-code"
            type="button"
            className={kcClsx("kcButtonClass", "kcButtonDefaultClass")}
            style={{ whiteSpace: "nowrap" }}
            disabled={
                disabled || sendCode.status === "sending" || sendCode.secondsLeft > 0
            }
            onClick={() => void sendCode.send()}
        >
            {label}
        </button>
    );
}
