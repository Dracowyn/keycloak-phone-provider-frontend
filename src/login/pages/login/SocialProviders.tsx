import { kcSanitize } from "keycloakify/lib/kcSanitize";
import { clsx } from "keycloakify/tools/clsx";
import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";

type SocialProvider = {
    alias: string;
    loginUrl: string;
    displayName: string;
    iconClasses?: string;
};

/** 第三方身份提供商登录按钮，取自 keycloakify 自带 Login 页。 */
export function SocialProviders(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    providers: readonly SocialProvider[] | undefined;
}) {
    const { kcClsx, i18n, providers } = props;

    if (providers === undefined || providers.length === 0) {
        return null;
    }
    const isGrid = providers.length > 3;

    return (
        <div
            id="kc-social-providers"
            className={kcClsx("kcFormSocialAccountSectionClass")}
        >
            <hr />
            <h2>{i18n.msg("identity-provider-login-label")}</h2>
            <ul
                className={kcClsx(
                    "kcFormSocialAccountListClass",
                    isGrid && "kcFormSocialAccountListGridClass"
                )}
            >
                {providers.map(p => (
                    <li key={p.alias}>
                        <a
                            id={`social-${p.alias}`}
                            className={kcClsx(
                                "kcFormSocialAccountListButtonClass",
                                isGrid && "kcFormSocialAccountGridItem"
                            )}
                            type="button"
                            href={p.loginUrl}
                        >
                            {p.iconClasses && (
                                <i
                                    className={clsx(
                                        kcClsx("kcCommonLogoIdP"),
                                        p.iconClasses
                                    )}
                                    aria-hidden="true"
                                ></i>
                            )}
                            <span
                                className={clsx(
                                    kcClsx("kcFormSocialAccountNameClass"),
                                    p.iconClasses && "kc-social-icon-text"
                                )}
                                dangerouslySetInnerHTML={{
                                    __html: kcSanitize(p.displayName)
                                }}
                            ></span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}
