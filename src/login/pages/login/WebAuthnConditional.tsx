import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../../KcContext";
import type { I18n } from "../../i18n";

type LoginKcContext = Extract<KcContext, { pageId: "login.ftl" }>;

/** 通行密钥（passkey）条件式登录区块，取自 keycloakify 自带 Login 页；按钮行为由 Login.useScript 绑定。 */
export function WebAuthnConditional(props: {
    kcContext: LoginKcContext;
    i18n: I18n;
    kcClsx: KcClsx;
    webAuthnButtonId: string;
}) {
    const { kcContext, i18n, kcClsx, webAuthnButtonId } = props;
    const { url, authenticators } = kcContext;

    return (
        <>
            <form id="webauth" action={url.loginAction} method="post">
                <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                <input type="hidden" id="authenticatorData" name="authenticatorData" />
                <input type="hidden" id="signature" name="signature" />
                <input type="hidden" id="credentialId" name="credentialId" />
                <input type="hidden" id="userHandle" name="userHandle" />
                <input type="hidden" id="error" name="error" />
            </form>
            {authenticators !== undefined &&
                authenticators.authenticators.length !== 0 && (
                    <form id="authn_select" className={kcClsx("kcFormClass")}>
                        {authenticators.authenticators.map(authenticator => (
                            <input
                                key={authenticator.credentialId}
                                type="hidden"
                                name="authn_use_chk"
                                readOnly
                                value={authenticator.credentialId}
                            />
                        ))}
                    </form>
                )}
            <br />
            <input
                id={webAuthnButtonId}
                type="button"
                className={kcClsx(
                    "kcButtonClass",
                    "kcButtonDefaultClass",
                    "kcButtonBlockClass",
                    "kcButtonLargeClass"
                )}
                value={i18n.msgStr("passkey-doAuthenticate")}
            />
        </>
    );
}
