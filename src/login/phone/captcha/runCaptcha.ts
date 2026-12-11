import { runGeetestV3, runGeetestV4 } from "./geetest";
import { resolveCaptchaPlan } from "./resolveCaptchaPlan";
import { runTencentCaptcha } from "./tencent";
import type { CaptchaFields } from "./types";

/**
 * 发码前执行人机验证，返回要随发码请求提交的字段；没有部署人机验证时返回空对象。
 *
 * @param languageTag 当前界面语言（如 zh-CN、en），用于 SDK 的界面语言
 */
export async function runCaptcha(
    realmBaseUrl: string,
    languageTag: string
): Promise<CaptchaFields> {
    const plan = await resolveCaptchaPlan(realmBaseUrl);
    const isChinese = languageTag.toLowerCase().startsWith("zh");
    switch (plan.kind) {
        case "none":
            return {};
        case "geetest-v3":
            return runGeetestV3(plan.init, isChinese ? "zh-cn" : "en");
        case "geetest-v4":
            return runGeetestV4(plan.captchaId, isChinese ? "zho" : "eng");
        case "tencent":
            return runTencentCaptcha(plan.appId, isChinese ? "zh-cn" : "en");
    }
}
