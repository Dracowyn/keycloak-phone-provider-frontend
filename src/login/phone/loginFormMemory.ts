import type { PhoneInput } from "./api/types";

/**
 * 手机号登录分支失败后，后端用 LoginBean 回显表单，只带 username / rememberMe，不带号码，
 * 也不告诉主题上一次用的是哪种登录方式。这里在提交前把方式和号码（不含验证码）记到 sessionStorage，
 * 页面带错误重新渲染时恢复。
 *
 * 记录带 realm 名与写入时间：只在同一 realm、5 分钟内有效；KcPage 每次渲染任何页面后都会清除，
 * 进入 MFA、必需操作等后续页面后号码不会继续留在 sessionStorage 里。
 */
const STORAGE_KEY = "kc-phone-theme.login-form";
const MAX_AGE_MS = 5 * 60 * 1000;

export type LoginMode = "password" | "phone";

export type RememberedLoginForm = {
    mode: LoginMode;
    phone?: PhoneInput;
};

type StoredLoginForm = RememberedLoginForm & {
    realm: string;
    savedAt: number;
};

export function rememberLoginForm(realm: string, form: RememberedLoginForm): void {
    const record: StoredLoginForm = { ...form, realm, savedAt: Date.now() };
    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (error) {
        console.warn("[phone] sessionStorage unavailable", error);
    }
}

/** 只读不删（可在渲染期调用）；realm 不同或超过 5 分钟的记录一律不用。 */
export function readRememberedLoginForm(realm: string): RememberedLoginForm | undefined {
    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (raw === null) {
            return undefined;
        }
        const stored = parse(raw);
        if (stored === undefined || !isFresh(stored, realm, Date.now())) {
            return undefined;
        }
        return { mode: stored.mode, phone: stored.phone };
    } catch (error) {
        console.warn("[phone] failed to read remembered login form", error);
        return undefined;
    }
}

/** 清除记录；由 KcPage 在每个页面渲染后调用。 */
export function clearRememberedLoginForm(): void {
    try {
        window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.warn("[phone] sessionStorage unavailable", error);
    }
}

function isFresh(stored: StoredLoginForm, realm: string, now: number): boolean {
    const age = now - stored.savedAt;
    return stored.realm === realm && age >= 0 && age <= MAX_AGE_MS;
}

function parse(raw: string): StoredLoginForm | undefined {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) {
        return undefined;
    }
    const { mode, phone, realm, savedAt } = value as Record<string, unknown>;
    if (mode !== "password" && mode !== "phone") {
        return undefined;
    }
    if (typeof realm !== "string" || typeof savedAt !== "number") {
        return undefined;
    }
    return { mode, phone: isPhoneInput(phone) ? phone : undefined, realm, savedAt };
}

function isPhoneInput(value: unknown): value is PhoneInput {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const { areaCode, phoneNumber } = value as {
        areaCode?: unknown;
        phoneNumber?: unknown;
    };
    return typeof areaCode === "string" && typeof phoneNumber === "string";
}
