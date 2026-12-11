import type { DeepPartial } from "keycloakify/tools/DeepPartial";
import type { KcContext } from "./KcContext";
import KcPage from "./KcPage";
import { createGetKcContextMock } from "keycloakify/login/KcContext";
import type { KcContextExtension, KcContextExtensionPerPage } from "./KcContext";
import { themeNames, kcEnvDefaults } from "../kc.gen";

const kcContextExtension: KcContextExtension = {
    themeName: themeNames[0],
    properties: {
        ...kcEnvDefaults
    }
};

const kcContextExtensionPerPage: KcContextExtensionPerPage = {
    "login-with-phone.ftl": {
        realm: {
            password: true,
            rememberMe: true,
            registrationAllowed: true,
            resetPasswordAllowed: true
        },
        url: {
            registrationUrl: "#",
            loginResetCredentialsUrl: "#"
        },
        login: {},
        registrationDisabled: false
    },
    "login-sms-otp.ftl": {},
    "login-sms-otp-config.ftl": {},
    "login-reset-password-with-phone.ftl": {
        realm: {
            duplicateEmailsAllowed: false,
            loginWithEmailAllowed: true
        },
        auth: {
            attemptedUsername: undefined
        },
        verificationCodeKind: "reset-credential"
    },
    "register.ftl": {
        phoneNumberRequired: true,
        registrationPhoneAsUsername: false,
        registrationLeast: false
    }
};

export const { getKcContextMock } = createGetKcContextMock({
    kcContextExtension,
    kcContextExtensionPerPage,
    overrides: {},
    overridesPerPage: {}
});

export function createKcPageStory<PageId extends KcContext["pageId"]>(params: {
    pageId: PageId;
}) {
    const { pageId } = params;

    function KcPageStory(props: {
        kcContext?: DeepPartial<Extract<KcContext, { pageId: PageId }>>;
    }) {
        const { kcContext: overrides } = props;

        const kcContextMock = getKcContextMock({
            pageId,
            overrides
        });

        return <KcPage kcContext={kcContextMock} />;
    }

    return { KcPageStory };
}
