import type { KcClsx } from "keycloakify/login/lib/kcClsx";
import type { I18n } from "../../i18n";
import { buildAreaCodeOptions } from "../areaCodeOptions";
import type { SmsConfigState } from "../hooks/useSmsConfig";

/**
 * 区号下拉框，提交字段名 areaCode。区号锁定时下拉框禁用（禁用控件不会提交），
 * 另用隐藏字段提交默认区号；配置未就绪时只提交已有的回填值，缺省由后端按默认区号补齐。
 */
export function AreaCodeSelect(props: {
    kcClsx: KcClsx;
    i18n: I18n;
    smsConfig: SmsConfigState;
    value: string;
    onChange: (areaCode: string) => void;
}) {
    const { kcClsx, i18n, smsConfig, value, onChange } = props;

    if (smsConfig.status !== "ready") {
        return value === "" ? null : (
            <input type="hidden" name="areaCode" value={value} />
        );
    }

    const { config } = smsConfig;
    const options = buildAreaCodeOptions({
        items: config.areaCodeList,
        languageTag: i18n.currentLanguage.languageTag,
        currentValue: value
    });

    return (
        <>
            <select
                id="areaCode"
                name={config.areaLocked ? undefined : "areaCode"}
                className={kcClsx("kcInputClass")}
                style={{ maxWidth: "11em" }}
                aria-label={i18n.msgStr("phoneAreaCode")}
                value={value}
                disabled={config.areaLocked}
                onChange={event => onChange(event.target.value)}
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {config.areaLocked && <input type="hidden" name="areaCode" value={value} />}
        </>
    );
}
