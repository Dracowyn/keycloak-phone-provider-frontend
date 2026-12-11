import { PhoneError } from "../api/PhoneError";
import { loadScript } from "./loadScript";
import type { GeetestV3Captcha, GeetestV4Captcha } from "./sdkTypes";
import type { CaptchaFields, GeetestV3Init } from "./types";

const GEETEST_V3_SDK = "https://static.geetest.com/static/js/gt.0.5.0.js";
const GEETEST_V4_SDK = "https://static.geetest.com/v4/gt4.js";

/** 极验 v3：提交 geetest_challenge、geetest_validate、geetest_seccode 三个字段。 */
export async function runGeetestV3(
    init: GeetestV3Init,
    lang: string
): Promise<CaptchaFields> {
    await loadScript(GEETEST_V3_SDK);
    const initGeetest = window.initGeetest;
    if (initGeetest === undefined) {
        throw new PhoneError({ code: "CAPTCHA_LOAD_FAILED" });
    }
    return new Promise<CaptchaFields>((resolve, reject) => {
        initGeetest(
            {
                gt: init.gt,
                challenge: init.challenge,
                offline: init.offline,
                new_captcha: init.newCaptcha,
                product: "bind",
                lang
            },
            (captcha: GeetestV3Captcha) => {
                captcha
                    .onReady(() => captcha.verify())
                    .onSuccess(() => {
                        const result = captcha.getValidate();
                        if (result === false) {
                            reject(new PhoneError({ code: "CAPTCHA_FAILED" }));
                            return;
                        }
                        resolve({
                            geetest_challenge: result.geetest_challenge,
                            geetest_validate: result.geetest_validate,
                            geetest_seccode: result.geetest_seccode
                        });
                    })
                    .onClose(() => reject(new PhoneError({ code: "CAPTCHA_CANCELLED" })))
                    .onError(() => reject(new PhoneError({ code: "CAPTCHA_FAILED" })));
            }
        );
    });
}

/** 极验 v4：提交 lot_number、captcha_output、pass_token、gen_time 四个字段。 */
export async function runGeetestV4(
    captchaId: string,
    language: string
): Promise<CaptchaFields> {
    await loadScript(GEETEST_V4_SDK);
    const initGeetest4 = window.initGeetest4;
    if (initGeetest4 === undefined) {
        throw new PhoneError({ code: "CAPTCHA_LOAD_FAILED" });
    }
    return new Promise<CaptchaFields>((resolve, reject) => {
        initGeetest4(
            { captchaId, product: "bind", language },
            (captcha: GeetestV4Captcha) => {
                const settle = (outcome: () => void) => {
                    captcha.destroy?.();
                    outcome();
                };
                captcha
                    .onReady(() => captcha.showCaptcha())
                    .onSuccess(() => {
                        const result = captcha.getValidate();
                        if (result === false) {
                            settle(() =>
                                reject(new PhoneError({ code: "CAPTCHA_FAILED" }))
                            );
                            return;
                        }
                        const { lot_number, captcha_output, pass_token, gen_time } =
                            result;
                        settle(() =>
                            resolve({ lot_number, captcha_output, pass_token, gen_time })
                        );
                    })
                    .onClose(() =>
                        settle(() =>
                            reject(new PhoneError({ code: "CAPTCHA_CANCELLED" }))
                        )
                    )
                    .onError(() =>
                        settle(() => reject(new PhoneError({ code: "CAPTCHA_FAILED" })))
                    );
            }
        );
    });
}
