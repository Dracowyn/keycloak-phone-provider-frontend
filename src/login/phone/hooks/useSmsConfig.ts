import { useEffect, useState } from "react";
import { fetchSmsConfig } from "../api/smsApi";
import { toPhoneError, type PhoneError } from "../api/PhoneError";
import type { SmsConfig } from "../api/types";

export type SmsConfigState =
    | { status: "loading" }
    | { status: "ready"; config: SmsConfig }
    | { status: "error"; error: PhoneError };

/** 同一页面的多个表单共用一次 GET /sms；失败后下次挂载重新请求。 */
const pendingByRealm = new Map<string, Promise<SmsConfig>>();

function loadSmsConfig(realmBaseUrl: string): Promise<SmsConfig> {
    const pending = pendingByRealm.get(realmBaseUrl);
    if (pending !== undefined) {
        return pending;
    }
    const promise = fetchSmsConfig(realmBaseUrl).catch((error: unknown) => {
        pendingByRealm.delete(realmBaseUrl);
        throw error;
    });
    pendingByRealm.set(realmBaseUrl, promise);
    return promise;
}

export function useSmsConfig(realmBaseUrl: string): SmsConfigState {
    const [state, setState] = useState<SmsConfigState>({ status: "loading" });

    useEffect(() => {
        let isActive = true;
        loadSmsConfig(realmBaseUrl).then(
            config => isActive && setState({ status: "ready", config }),
            (error: unknown) => {
                console.error("[phone] failed to load /sms config", error);
                if (isActive) {
                    setState({ status: "error", error: toPhoneError(error) });
                }
            }
        );
        return () => {
            isActive = false;
        };
    }, [realmBaseUrl]);

    return state;
}
