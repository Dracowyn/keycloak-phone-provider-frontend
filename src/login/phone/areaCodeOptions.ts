import type { AreaCodeItem } from "./api/types";

export type AreaCodeOption = {
    value: string;
    label: string;
};

/**
 * 区号下拉选项：同一区号的多个国家（如 +1 美国、加拿大）合并成一项，避免重复的 option value。
 */
export function buildAreaCodeOptions(params: {
    items: readonly AreaCodeItem[];
    languageTag: string;
    currentValue: string;
}): AreaCodeOption[] {
    const { items, languageTag, currentValue } = params;
    const namesByCode = new Map<string, string[]>();
    for (const item of items) {
        const value = String(item.areaCode);
        const names = namesByCode.get(value) ?? [];
        namesByCode.set(value, [...names, pickName(item, languageTag)]);
    }
    const options = Array.from(namesByCode, ([value, names]) => ({
        value,
        label: `+${value} ${names.join(" / ")}`
    }));
    if (currentValue !== "" && !namesByCode.has(currentValue)) {
        return [{ value: currentValue, label: `+${currentValue}` }, ...options];
    }
    return options;
}

function pickName(item: AreaCodeItem, languageTag: string): string {
    const baseLanguage = languageTag.split("-")[0];
    return (
        item.name[languageTag] ??
        item.name[baseLanguage] ??
        item.name.en ??
        item.countryCode
    );
}
