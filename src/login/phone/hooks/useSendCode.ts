import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { isAbortError } from "../api/http";
import { PhoneError, toPhoneError } from "../api/PhoneError";
import { fetchResendExpire, sendSmsCode } from "../api/smsApi";
import type { CodeEndpoint, PhoneInput } from "../api/types";
import { invalidateCaptchaPlan } from "../captcha/resolveCaptchaPlan";
import { runCaptcha } from "../captcha/runCaptcha";
import { useCountdown } from "./useCountdown";

/** 号码看起来完整时才去查重发时间，避免每敲一个字都请求。 */
const MIN_DIGITS_FOR_QUERY = 5;
const RESEND_QUERY_DEBOUNCE_MS = 400;

export type SendCodeStatus = "idle" | "sending" | "sent";

export type SendCodeState = {
    status: SendCodeStatus;
    error: PhoneError | undefined;
    /** 距可重发还剩的秒数，以服务端返回的时间戳为准。 */
    secondsLeft: number;
    send: () => Promise<void>;
};

export function useSendCode(params: {
    realmBaseUrl: string;
    endpoint: CodeEndpoint;
    phone: PhoneInput;
    languageTag: string;
}): SendCodeState {
    const { realmBaseUrl, endpoint, phone, languageTag } = params;
    const [status, setStatus] = useState<SendCodeStatus>("idle");
    const [error, setError] = useState<PhoneError | undefined>(undefined);
    const [resendAt, setResendAt] = useState<number | undefined>(undefined);
    const secondsLeft = useCountdown(resendAt);
    // 每次点击发送递增；发送前发出的重发时间查询结果作废，避免旧的 404 清掉刚拿到的冷却时间
    const sendSequence = useRef(0);

    useResendExpireQuery({
        realmBaseUrl,
        endpoint,
        phone,
        sendSequence,
        onResult: setResendAt
    });

    const send = async () => {
        if (phone.phoneNumber === "" || phone.areaCode === "") {
            setError(new PhoneError({ code: "PHONE_NUMBER_REQUIRED" }));
            return;
        }
        sendSequence.current += 1;
        setStatus("sending");
        setError(undefined);
        try {
            const captchaFields = await runCaptcha(realmBaseUrl, languageTag);
            const result = await sendSmsCode({
                realmBaseUrl,
                endpoint,
                phone,
                captchaFields
            });
            setResendAt(result.resendExpires);
            setStatus("sent");
        } catch (caught) {
            const phoneError = toPhoneError(caught);
            if (phoneError.code === "CAPTCHA_REQUIRED") {
                // 后端要求人机验证但本地缓存认为未部署（或厂商已更换）：下次发码重新探测
                invalidateCaptchaPlan(realmBaseUrl);
            }
            if (
                phoneError.code === "RESEND_TOO_SOON" &&
                phoneError.details.resendExpires !== undefined
            ) {
                setResendAt(phoneError.details.resendExpires);
            }
            setError(phoneError);
            setStatus("idle");
        }
    };

    return { status, error, secondsLeft, send };
}

/**
 * 号码变化（含页面因表单错误重新渲染后回填号码）时向服务端查询重发冷却，恢复倒计时。
 * 查询失败不影响发码，只记录日志。
 */
function useResendExpireQuery(params: {
    realmBaseUrl: string;
    endpoint: CodeEndpoint;
    phone: PhoneInput;
    sendSequence: MutableRefObject<number>;
    onResult: (resendAt: number | undefined) => void;
}): void {
    const { realmBaseUrl, endpoint, phone, sendSequence, onResult } = params;
    const { areaCode, phoneNumber } = phone;

    useEffect(() => {
        if (
            areaCode === "" ||
            !/^\d+$/.test(phoneNumber) ||
            phoneNumber.length < MIN_DIGITS_FOR_QUERY
        ) {
            return;
        }
        const controller = new AbortController();
        // 在安排查询时就记下序号：防抖期间或请求途中点了发送，这次查询的结果一律作废
        const sequenceAtStart = sendSequence.current;
        const timer = window.setTimeout(() => {
            fetchResendExpire({
                realmBaseUrl,
                endpoint,
                phone: { areaCode, phoneNumber },
                signal: controller.signal
            }).then(
                resendAt => {
                    if (sendSequence.current === sequenceAtStart) {
                        onResult(resendAt);
                    }
                },
                (error: unknown) => {
                    if (!isAbortError(error)) {
                        console.warn("[phone] failed to query resend-expires", error);
                    }
                }
            );
        }, RESEND_QUERY_DEBOUNCE_MS);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [realmBaseUrl, endpoint, areaCode, phoneNumber]);
}
