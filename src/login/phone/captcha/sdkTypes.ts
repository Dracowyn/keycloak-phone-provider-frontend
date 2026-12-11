/** 第三方人机验证 SDK 的最小类型声明，只覆盖本主题用到的部分。 */

export type GeetestV3Result = {
    geetest_challenge: string;
    geetest_validate: string;
    geetest_seccode: string;
};

export type GeetestV3Captcha = {
    onReady: (callback: () => void) => GeetestV3Captcha;
    onSuccess: (callback: () => void) => GeetestV3Captcha;
    onError: (callback: (error?: unknown) => void) => GeetestV3Captcha;
    onClose: (callback: () => void) => GeetestV3Captcha;
    verify: () => void;
    getValidate: () => GeetestV3Result | false;
};

export type GeetestV3Config = {
    gt: string;
    challenge: string;
    offline: boolean;
    new_captcha: boolean;
    product: "bind";
    lang?: string;
};

export type GeetestV4Result = {
    lot_number: string;
    captcha_output: string;
    pass_token: string;
    gen_time: string;
};

export type GeetestV4Captcha = {
    onReady: (callback: () => void) => GeetestV4Captcha;
    onSuccess: (callback: () => void) => GeetestV4Captcha;
    onError: (callback: (error?: unknown) => void) => GeetestV4Captcha;
    onClose: (callback: () => void) => GeetestV4Captcha;
    showCaptcha: () => void;
    getValidate: () => GeetestV4Result | false;
    destroy?: () => void;
};

export type GeetestV4Config = {
    captchaId: string;
    product: "bind";
    language?: string;
};

export type TencentCaptchaResult = {
    ret: number;
    ticket?: string;
    randstr?: string;
    errorCode?: number;
    errorMessage?: string;
};

export type TencentCaptchaInstance = {
    show: () => void;
    destroy?: () => void;
};

export type TencentCaptchaConstructor = new (
    appId: string,
    callback: (result: TencentCaptchaResult) => void,
    options?: Record<string, unknown>
) => TencentCaptchaInstance;

declare global {
    interface Window {
        initGeetest?: (
            config: GeetestV3Config,
            callback: (captcha: GeetestV3Captcha) => void
        ) => void;
        initGeetest4?: (
            config: GeetestV4Config,
            callback: (captcha: GeetestV4Captcha) => void
        ) => void;
        TencentCaptcha?: TencentCaptchaConstructor;
    }
}
