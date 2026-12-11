import { PhoneError, isApiErrorCode, type PhoneErrorDetails } from "./PhoneError";

export type RequestOptions = {
    method: "GET" | "POST";
    /** 表单字段，按 application/x-www-form-urlencoded 提交。 */
    form?: Readonly<Record<string, string>>;
    signal?: AbortSignal;
};

export type RawResponse = {
    status: number;
    ok: boolean;
    body: unknown;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "AbortError";
}

/**
 * 发请求并把响应体解析成 unknown，不按状态码抛错；网络失败转成 NETWORK_ERROR。
 * 204 和空响应体得到 body = undefined，不会对 204 调用 JSON 解析。
 */
export async function fetchRaw(
    url: string,
    options: RequestOptions
): Promise<RawResponse> {
    let response: Response;
    try {
        response = await fetch(url, {
            method: options.method,
            credentials: "same-origin",
            headers: buildHeaders(options),
            body:
                options.form === undefined
                    ? undefined
                    : new URLSearchParams(options.form),
            signal: options.signal
        });
    } catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new PhoneError({
            code: "NETWORK_ERROR",
            message: error instanceof Error ? error.message : undefined
        });
    }
    const body = response.status === 204 ? undefined : await readJsonBody(response);
    return { status: response.status, ok: response.ok, body };
}

/**
 * 插件 REST 资源的请求封装：成功与否只看 HTTP 状态，不读 `status` 字段；
 * 失败时按统一错误格式（code / message / details / timestamp）转成 PhoneError。
 */
export async function requestJson(
    url: string,
    options: RequestOptions
): Promise<unknown> {
    const response = await fetchRaw(url, options);
    if (!response.ok) {
        throw toPhoneApiError(response.status, response.body);
    }
    return response.body;
}

function buildHeaders(options: RequestOptions): Record<string, string> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (options.form !== undefined) {
        headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
    }
    return headers;
}

async function readJsonBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.trim() === "") {
        return undefined;
    }
    try {
        return JSON.parse(text) as unknown;
    } catch {
        // 非 JSON 响应（例如资源未部署时 Keycloak 返回的 404 页面）按无响应体处理
        return undefined;
    }
}

function toPhoneApiError(status: number, body: unknown): PhoneError {
    if (isRecord(body) && isApiErrorCode(body.code)) {
        return new PhoneError({
            code: body.code,
            httpStatus: status,
            message: typeof body.message === "string" ? body.message : undefined,
            details: readDetails(body.details)
        });
    }
    return new PhoneError({ code: "UNEXPECTED_RESPONSE", httpStatus: status });
}

function readDetails(details: unknown): PhoneErrorDetails {
    if (!isRecord(details)) {
        return {};
    }
    const { resendExpires } = details;
    return typeof resendExpires === "number" && Number.isFinite(resendExpires)
        ? { resendExpires }
        : {};
}

/** 读取有限数字字段，其余一律视为缺失。 */
export function readNumber(
    record: Record<string, unknown>,
    key: string
): number | undefined {
    const value = record[key];
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** 读取非空字符串字段，其余一律视为缺失。 */
export function readString(
    record: Record<string, unknown>,
    key: string
): string | undefined {
    const value = record[key];
    return typeof value === "string" && value.trim() !== "" ? value : undefined;
}
