/** 随发码请求提交的人机验证字段，字段名由当前选中的厂商决定。 */
export type CaptchaFields = Readonly<Record<string, string>>;

/** 极验 v3 初始化参数，保留 register 的四个字段（success 转成 offline）。 */
export type GeetestV3Init = {
    gt: string;
    challenge: string;
    /** success !== 1 时为 true（后端登记了宕机 challenge 或 register 失败）。 */
    offline: boolean;
    newCaptcha: boolean;
};

/** 一次发码前要执行的人机验证。 */
export type CaptchaPlan =
    | { kind: "none" }
    | { kind: "geetest-v3"; init: GeetestV3Init }
    | { kind: "geetest-v4"; captchaId: string }
    | { kind: "tencent"; appId: string };

export type CaptchaProvider = "geetest" | "tencent" | "recaptcha";
