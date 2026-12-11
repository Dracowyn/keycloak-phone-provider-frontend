import { useState } from "react";
import type { PhoneInput } from "../api/types";
import type { SmsConfigState } from "./useSmsConfig";

export type PhoneNumberState = {
    /** 实际提交的号码：区号锁定时恒为默认区号，未选择时取默认区号。 */
    phone: PhoneInput;
    setAreaCode: (areaCode: string) => void;
    setPhoneNumber: (phoneNumber: string) => void;
};

export function usePhoneNumberState(params: {
    smsConfig: SmsConfigState;
    initialAreaCode?: string;
    initialPhoneNumber?: string;
}): PhoneNumberState {
    const { smsConfig, initialAreaCode, initialPhoneNumber } = params;
    const [areaCode, setAreaCode] = useState(normalizeAreaCode(initialAreaCode));
    const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber ?? "");

    const config = smsConfig.status === "ready" ? smsConfig.config : undefined;
    const effectiveAreaCode =
        config === undefined
            ? areaCode
            : config.areaLocked || areaCode === ""
              ? config.defaultAreaCode
              : areaCode;

    return {
        phone: { areaCode: effectiveAreaCode, phoneNumber: phoneNumber.trim() },
        setAreaCode: value => setAreaCode(normalizeAreaCode(value)),
        setPhoneNumber
    };
}

/** 回填的区号可能带 +（如 +86），下拉框的值统一不带 +。 */
function normalizeAreaCode(value: string | undefined): string {
    return (value ?? "").trim().replace(/^\+/, "");
}
