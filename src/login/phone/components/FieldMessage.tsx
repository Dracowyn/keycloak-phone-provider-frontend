import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { KcClsx } from "keycloakify/login/lib/kcClsx";

/**
 * 字段下方的提示。serverHtml 是服务端已格式化的错误（可能含 HTML 实体），先过 kcSanitize 再渲染；
 * text 是前端本地化文案，按纯文本渲染。
 */
export function FieldMessage(props: {
    kcClsx: KcClsx;
    id: string;
    kind: "error" | "info";
    text?: string;
    serverHtml?: string;
}) {
    const { kcClsx, id, kind, text, serverHtml } = props;
    if (text === undefined && serverHtml === undefined) {
        return null;
    }
    const className = kcClsx(
        kind === "error" ? "kcInputErrorMessageClass" : "kcInputHelperTextAfterClass"
    );
    if (serverHtml !== undefined) {
        return (
            <span
                id={id}
                className={className}
                aria-live="polite"
                dangerouslySetInnerHTML={{ __html: kcSanitize(serverHtml) }}
            />
        );
    }
    return (
        <span id={id} className={className} aria-live="polite">
            {text}
        </span>
    );
}
