import { fetchRaw, isRecord, readNumber, readString } from "../api/http";
import { PhoneError } from "../api/PhoneError";
import type { CaptchaPlan, CaptchaProvider } from "./types";

/**
 * 三个人机验证模块各自注册一个配置资源，没部署的模块对应路径返回 404。
 * 每个资源都向「当前默认 CaptchaService」取前端数据，但响应里的 type 是按资源写死的，
 * 所以要看哪一个资源返回了完整配置（极验有 geetestId、腾讯有 captchaAppId），以它为准。
 */
const CAPTCHA_RESOURCES: readonly { provider: CaptchaProvider; path: string }[] = [
    { provider: "geetest", path: "/geetest/code" },
    { provider: "tencent", path: "/tencent/code" },
    { provider: "recaptcha", path: "/recaptcha/code" }
];

type Probe =
    | { provider: CaptchaProvider; deployed: false }
    | { provider: CaptchaProvider; deployed: true; body: unknown };

/** 已识别出的默认厂商（null 表示没有部署人机验证），按 realm 地址缓存。 */
const providerByRealm = new Map<string, CaptchaProvider | null>();

/** 清除该 realm 的识别结果（如发码返回 CAPTCHA_REQUIRED），下次发码重新探测三个配置资源。 */
export function invalidateCaptchaPlan(realmBaseUrl: string): void {
    providerByRealm.delete(realmBaseUrl);
}

/**
 * 发码前调用：返回这一次要执行的人机验证。
 * 极验 v3 的 challenge 一次性有效，所以识别出厂商后每次发码仍重新请求一次配置。
 */
export async function resolveCaptchaPlan(realmBaseUrl: string): Promise<CaptchaPlan> {
    const known = providerByRealm.get(realmBaseUrl);
    if (known === null) {
        return { kind: "none" };
    }
    if (known !== undefined) {
        const probe = await probeResource(realmBaseUrl, known);
        const plan = probe.deployed ? toPlan(known, probe.body) : undefined;
        if (plan === undefined) {
            throw new PhoneError({ code: "CAPTCHA_MISCONFIGURED" });
        }
        return plan;
    }
    const probes = await Promise.all(
        CAPTCHA_RESOURCES.map(resource => probeResource(realmBaseUrl, resource.provider))
    );
    return decide(realmBaseUrl, probes);
}

function decide(realmBaseUrl: string, probes: readonly Probe[]): CaptchaPlan {
    const deployed = probes.filter(
        (probe): probe is Extract<Probe, { deployed: true }> => probe.deployed
    );
    if (deployed.length === 0) {
        providerByRealm.set(realmBaseUrl, null);
        return { kind: "none" };
    }
    const complete = deployed.flatMap(probe => {
        const plan = toPlan(probe.provider, probe.body);
        return plan === undefined ? [] : [{ provider: probe.provider, plan }];
    });
    if (complete.length === 1) {
        providerByRealm.set(realmBaseUrl, complete[0].provider);
        return complete[0].plan;
    }
    if (complete.length === 0 && deployed.some(probe => probe.provider === "recaptcha")) {
        // reCAPTCHA 配置接口不提供 siteKey，本主题不支持；也可能是同时部署的其他模块配置不完整
        throw new PhoneError({ code: "CAPTCHA_RECAPTCHA_UNSUPPORTED" });
    }
    throw new PhoneError({ code: "CAPTCHA_MISCONFIGURED" });
}

async function probeResource(
    realmBaseUrl: string,
    provider: CaptchaProvider
): Promise<Probe> {
    const resource = CAPTCHA_RESOURCES.find(item => item.provider === provider);
    if (resource === undefined) {
        return { provider, deployed: false };
    }
    let response;
    try {
        response = await fetchRaw(`${realmBaseUrl}${resource.path}`, { method: "GET" });
    } catch (error) {
        throw new PhoneError({
            code: "CAPTCHA_CONFIG_FAILED",
            message: error instanceof Error ? error.message : undefined
        });
    }
    if (response.status === 404) {
        return { provider, deployed: false };
    }
    if (!response.ok) {
        // 部署了却取不到配置（如 500 INTERNAL_ERROR）：无法确定该做哪种验证，直接报错
        throw new PhoneError({
            code: "CAPTCHA_CONFIG_FAILED",
            httpStatus: response.status
        });
    }
    return { provider, deployed: true, body: response.body };
}

/** 把配置响应转成执行计划；配置不完整（缺应用 ID）时返回 undefined。 */
function toPlan(provider: CaptchaProvider, body: unknown): CaptchaPlan | undefined {
    if (!isRecord(body)) {
        return undefined;
    }
    switch (provider) {
        case "geetest":
            return toGeetestPlan(body);
        case "tencent": {
            const appId = readString(body, "captchaAppId");
            return appId === undefined ? undefined : { kind: "tencent", appId };
        }
        case "recaptcha":
            return undefined;
    }
}

function toGeetestPlan(body: Record<string, unknown>): CaptchaPlan | undefined {
    const challenge = readString(body, "challenge");
    if (challenge === undefined) {
        const captchaId =
            readString(body, "geetestId") ?? readString(body, "captchaAppId");
        return captchaId === undefined ? undefined : { kind: "geetest-v4", captchaId };
    }
    const gt = readString(body, "gt");
    if (gt === undefined) {
        return undefined;
    }
    return {
        kind: "geetest-v3",
        init: {
            gt,
            challenge,
            offline: readNumber(body, "success") !== 1,
            newCaptcha: body.new_captcha === true
        }
    };
}
