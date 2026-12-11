import type { KcClsx } from "keycloakify/login/lib/kcClsx";

export type ModeOption<Mode extends string> = {
    mode: Mode;
    label: string;
};

/** 两种填写方式之间切换（密码 / 短信、用户名 / 手机号、手机号 / 邮箱），沿用默认按钮样式。 */
export function ModeSwitch<Mode extends string>(props: {
    kcClsx: KcClsx;
    id: string;
    options: readonly ModeOption<Mode>[];
    current: Mode;
    onChange: (mode: Mode) => void;
}) {
    const { kcClsx, id, options, current, onChange } = props;

    return (
        <div
            id={id}
            role="tablist"
            className={kcClsx("kcFormGroupClass")}
            style={{ display: "flex", gap: "0.5em" }}
        >
            {options.map(option => (
                <button
                    key={option.mode}
                    id={`${id}-${option.mode}`}
                    type="button"
                    role="tab"
                    aria-selected={option.mode === current}
                    className={kcClsx(
                        "kcButtonClass",
                        option.mode === current
                            ? "kcButtonPrimaryClass"
                            : "kcButtonDefaultClass"
                    )}
                    style={{ flex: 1 }}
                    onClick={() => onChange(option.mode)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
