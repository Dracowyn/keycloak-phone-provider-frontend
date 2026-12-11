import { PhoneError } from "../api/PhoneError";
import { loadScript } from "./loadScript";
import type { TencentCaptchaResult } from "./sdkTypes";
import type { CaptchaFields } from "./types";

const TENCENT_SDK = "https://turing.captcha.qcloud.com/TCaptcha.js";

/** 用户主动关闭验证码时 SDK 返回的 ret 值。 */
const RET_USER_CLOSED = 2;

/**
 * 腾讯云验证码：提交 ticket、randstr。
 * SDK 脚本加载失败时直接报错，不自行构造 trerror_ 容灾票据（后端默认拒绝这类票据）。
 * SDK 自身返回的票据原样提交，是否接受由后端 allow-disaster-ticket 配置决定。
 */
export async function runTencentCaptcha(
    appId: string,
    lang: string
): Promise<CaptchaFields> {
    await loadScript(TENCENT_SDK);
    const TencentCaptcha = window.TencentCaptcha;
    if (TencentCaptcha === undefined) {
        throw new PhoneError({ code: "CAPTCHA_LOAD_FAILED" });
    }
    return new Promise<CaptchaFields>((resolve, reject) => {
        const onResult = (result: TencentCaptchaResult) => {
            if (result.ret === RET_USER_CLOSED) {
                reject(new PhoneError({ code: "CAPTCHA_CANCELLED" }));
                return;
            }
            if (result.ret !== 0 || !result.ticket || !result.randstr) {
                reject(
                    new PhoneError({
                        code: "CAPTCHA_FAILED",
                        message: result.errorMessage
                    })
                );
                return;
            }
            resolve({ ticket: result.ticket, randstr: result.randstr });
        };
        try {
            new TencentCaptcha(appId, onResult, { userLanguage: lang }).show();
        } catch (error) {
            reject(
                new PhoneError({
                    code: "CAPTCHA_FAILED",
                    message: error instanceof Error ? error.message : undefined
                })
            );
        }
    });
}
