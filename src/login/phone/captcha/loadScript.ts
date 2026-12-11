import { PhoneError } from "../api/PhoneError";

const SCRIPT_TIMEOUT_MS = 15_000;

const pendingBySrc = new Map<string, Promise<void>>();

/**
 * 按需加载第三方 SDK 脚本；同一地址只加载一次，失败后允许重试。
 * 加载失败统一抛 CAPTCHA_LOAD_FAILED，调用方直接报错，不生成任何替代票据。
 */
export function loadScript(src: string): Promise<void> {
    const pending = pendingBySrc.get(src);
    if (pending !== undefined) {
        return pending;
    }
    const promise = injectScript(src).catch((error: unknown) => {
        pendingBySrc.delete(src);
        throw error;
    });
    pendingBySrc.set(src, promise);
    return promise;
}

function injectScript(src: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        const fail = () => {
            window.clearTimeout(timer);
            script.remove();
            reject(
                new PhoneError({
                    code: "CAPTCHA_LOAD_FAILED",
                    message: `failed to load ${src}`
                })
            );
        };
        const timer = window.setTimeout(fail, SCRIPT_TIMEOUT_MS);
        script.src = src;
        script.async = true;
        script.onload = () => {
            window.clearTimeout(timer);
            resolve();
        };
        script.onerror = fail;
        document.head.appendChild(script);
    });
}
