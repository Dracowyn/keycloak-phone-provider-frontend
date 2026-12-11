import { fetchRaw, isRecord, readNumber, readString, requestJson } from "./http";
import { PhoneError } from "./PhoneError";
import type {
    AreaCodeItem,
    CodeEndpoint,
    PhoneInput,
    SendCodeResult,
    SmsConfig
} from "./types";

/** GET /sms：短信配置与区号列表。 */
export async function fetchSmsConfig(
    realmBaseUrl: string,
    signal?: AbortSignal
): Promise<SmsConfig> {
    const body = await requestJson(`${realmBaseUrl}/sms`, { method: "GET", signal });
    const config = parseSmsConfig(body);
    if (config === undefined) {
        throw new PhoneError({
            code: "UNEXPECTED_RESPONSE",
            httpStatus: 200,
            message: "invalid /sms response"
        });
    }
    return config;
}

/**
 * 发送验证码：form 提交，始终带上区号；人机验证字段按当前实现原样附加。
 * 不提交 client_id / client_secret（密钥只能放在可信后端）。
 */
export async function sendSmsCode(params: {
    realmBaseUrl: string;
    endpoint: CodeEndpoint;
    phone: PhoneInput;
    captchaFields: Readonly<Record<string, string>>;
}): Promise<SendCodeResult> {
    const { realmBaseUrl, endpoint, phone, captchaFields } = params;
    const body = await requestJson(`${realmBaseUrl}/sms/${endpoint}`, {
        method: "POST",
        form: {
            ...captchaFields,
            areaCode: phone.areaCode,
            phoneNumber: phone.phoneNumber
        }
    });
    if (!isRecord(body)) {
        return {};
    }
    return {
        expiresIn: readNumber(body, "expiresIn"),
        resendExpires: readNumber(body, "resendExpires")
    };
}

/**
 * 查询重发时间：POST form（号码放请求体，不进 URL 与访问日志），参数只认 areaCode、phoneNumber。
 * 200 返回 `resendExpire`（单数），404 TOKEN_NOT_FOUND 表示没有进行中的冷却，返回 undefined。
 */
export async function fetchResendExpire(params: {
    realmBaseUrl: string;
    endpoint: CodeEndpoint;
    phone: PhoneInput;
    signal?: AbortSignal;
}): Promise<number | undefined> {
    const { realmBaseUrl, endpoint, phone, signal } = params;
    const response = await fetchRaw(`${realmBaseUrl}/sms/${endpoint}/resend-expires`, {
        method: "POST",
        form: { areaCode: phone.areaCode, phoneNumber: phone.phoneNumber },
        signal
    });
    if (response.ok) {
        return isRecord(response.body)
            ? readNumber(response.body, "resendExpire")
            : undefined;
    }
    if (response.status === 404) {
        return undefined;
    }
    throw new PhoneError({ code: "UNEXPECTED_RESPONSE", httpStatus: response.status });
}

function parseSmsConfig(body: unknown): SmsConfig | undefined {
    if (!isRecord(body) || !Array.isArray(body.areaCodeList)) {
        return undefined;
    }
    const defaultAreaCode = readString(body, "defaultAreaCode");
    if (defaultAreaCode === undefined) {
        return undefined;
    }
    return {
        tokenExpires: readNumber(body, "tokenExpires") ?? 300,
        defaultAreaCode,
        areaLocked: body.areaLocked === true,
        areaCodeList: body.areaCodeList
            .map(parseAreaCodeItem)
            .filter((item): item is AreaCodeItem => item !== undefined)
    };
}

function parseAreaCodeItem(value: unknown): AreaCodeItem | undefined {
    if (!isRecord(value)) {
        return undefined;
    }
    const areaCode = readNumber(value, "areaCode");
    if (areaCode === undefined) {
        return undefined;
    }
    const names = isRecord(value.name) ? value.name : {};
    const name = Object.fromEntries(
        Object.entries(names).filter(
            (entry): entry is [string, string] => typeof entry[1] === "string"
        )
    );
    return { areaCode, countryCode: readString(value, "countryCode") ?? "", name };
}
