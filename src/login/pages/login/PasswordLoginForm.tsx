import type { JSX } from "keycloakify/tools/JSX";
import { useState } from "react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import { useIsPasswordRevealed } from "keycloakify/tools/useIsPasswordRevealed";
import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { KcContext } from "../../KcContext";
import type { I18n } from "../../i18n";
import { rememberLoginForm } from "../../phone/loginFormMemory";

type LoginKcContext = Extract<KcContext, { pageId: "login.ftl" }>;

/**
 * 用户名 / 邮箱（开启 phoneAsUsername 后也可填已验证手机号）+ 密码表单，取自 keycloakify 自带 Login 页。
 */
export function PasswordLoginForm(props: {
    kcContext: LoginKcContext;
    i18n: I18n;
    kcClsx: KcClsx;
}) {
    const { kcContext, i18n, kcClsx } = props;
    const {
        realm,
        url,
        usernameHidden,
        login,
        auth,
        messagesPerField,
        enableWebAuthnConditionalUI
    } = kcContext;
    const { msg, msgStr } = i18n;
    const [isLoginButtonDisabled, setIsLoginButtonDisabled] = useState(false);
    const hasError = messagesPerField.existsError("username", "password");

    const errorNode = (
        <span
            id="input-error"
            className={kcClsx("kcInputErrorMessageClass")}
            aria-live="polite"
            dangerouslySetInnerHTML={{
                __html: kcSanitize(messagesPerField.getFirstError("username", "password"))
            }}
        />
    );

    return (
        <form
            id="kc-form-login"
            onSubmit={() => {
                rememberLoginForm(realm.name, { mode: "password" });
                setIsLoginButtonDisabled(true);
                return true;
            }}
            action={url.loginAction}
            method="post"
        >
            {!usernameHidden && (
                <div className={kcClsx("kcFormGroupClass")}>
                    <label htmlFor="username" className={kcClsx("kcLabelClass")}>
                        {!realm.loginWithEmailAllowed
                            ? msg("username")
                            : !realm.registrationEmailAsUsername
                              ? msg("usernameOrEmail")
                              : msg("email")}
                    </label>
                    <input
                        tabIndex={2}
                        id="username"
                        className={kcClsx("kcInputClass")}
                        name="username"
                        defaultValue={login.username ?? ""}
                        type="text"
                        autoFocus
                        autoComplete={
                            enableWebAuthnConditionalUI ? "username webauthn" : "username"
                        }
                        aria-invalid={hasError}
                    />
                    {hasError && errorNode}
                </div>
            )}

            <div className={kcClsx("kcFormGroupClass")}>
                <label htmlFor="password" className={kcClsx("kcLabelClass")}>
                    {msg("password")}
                </label>
                <PasswordWrapper kcClsx={kcClsx} i18n={i18n} passwordInputId="password">
                    <input
                        tabIndex={3}
                        id="password"
                        className={kcClsx("kcInputClass")}
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={hasError}
                    />
                </PasswordWrapper>
                {usernameHidden && hasError && errorNode}
            </div>

            <div className={kcClsx("kcFormGroupClass", "kcFormSettingClass")}>
                <div id="kc-form-options">
                    {realm.rememberMe && !usernameHidden && (
                        <div className="checkbox">
                            <label>
                                <input
                                    tabIndex={5}
                                    id="rememberMe"
                                    name="rememberMe"
                                    type="checkbox"
                                    defaultChecked={!!login.rememberMe}
                                />{" "}
                                {msg("rememberMe")}
                            </label>
                        </div>
                    )}
                </div>
                <div className={kcClsx("kcFormOptionsWrapperClass")}>
                    {realm.resetPasswordAllowed && (
                        <span>
                            <a tabIndex={6} href={url.loginResetCredentialsUrl}>
                                {msg("doForgotPassword")}
                            </a>
                        </span>
                    )}
                </div>
            </div>

            <div id="kc-form-buttons" className={kcClsx("kcFormGroupClass")}>
                <input
                    type="hidden"
                    id="id-hidden-input"
                    name="credentialId"
                    value={auth.selectedCredential}
                />
                <input
                    tabIndex={7}
                    disabled={isLoginButtonDisabled}
                    className={kcClsx(
                        "kcButtonClass",
                        "kcButtonPrimaryClass",
                        "kcButtonBlockClass",
                        "kcButtonLargeClass"
                    )}
                    name="login"
                    id="kc-login"
                    type="submit"
                    value={msgStr("doLogIn")}
                />
            </div>
        </form>
    );
}

function PasswordWrapper(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    passwordInputId: string;
    children: JSX.Element;
}) {
    const { kcClsx, i18n, passwordInputId, children } = props;
    const { msgStr } = i18n;
    const { isPasswordRevealed, toggleIsPasswordRevealed } = useIsPasswordRevealed({
        passwordInputId
    });

    return (
        <div className={kcClsx("kcInputGroup")}>
            {children}
            <button
                type="button"
                className={kcClsx("kcFormPasswordVisibilityButtonClass")}
                aria-label={msgStr(isPasswordRevealed ? "hidePassword" : "showPassword")}
                aria-controls={passwordInputId}
                onClick={toggleIsPasswordRevealed}
                tabIndex={4}
            >
                <i
                    className={kcClsx(
                        isPasswordRevealed
                            ? "kcFormPasswordVisibilityIconHide"
                            : "kcFormPasswordVisibilityIconShow"
                    )}
                    aria-hidden
                />
            </button>
        </div>
    );
}
