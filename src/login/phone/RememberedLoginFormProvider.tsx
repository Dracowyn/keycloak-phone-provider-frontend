import { useEffect, useState, type ReactNode } from "react";
import type { KcContext } from "../KcContext";
import {
    clearRememberedLoginForm,
    readRememberedLoginForm,
    type RememberedLoginForm
} from "./loginFormMemory";
import { RememberedLoginFormContext } from "./rememberedLoginForm";

/** 会用到登录方式 / 号码回显的页面；只有它们带错误消息时才读取记录。 */
const RESTORING_PAGE_IDS: ReadonlySet<string> = new Set([
    "login.ftl",
    "login-with-phone.ftl"
]);

/**
 * 挂在 KcPage 外层：每个页面（含 MFA、必需操作等）渲染时先按需读取，再在 effect 里清除。
 * 页面组件是懒加载的，所以读取必须在这里完成，不能等页面挂载后再读。
 */
export function RememberedLoginFormProvider(props: {
    kcContext: KcContext;
    children: ReactNode;
}) {
    const { kcContext, children } = props;
    const [remembered] = useState(() => readForPage(kcContext));
    useEffect(() => clearRememberedLoginForm(), []);
    return (
        <RememberedLoginFormContext.Provider value={remembered}>
            {children}
        </RememberedLoginFormContext.Provider>
    );
}

function readForPage(kcContext: KcContext): RememberedLoginForm | undefined {
    if (
        !RESTORING_PAGE_IDS.has(kcContext.pageId) ||
        kcContext.message?.type !== "error"
    ) {
        return undefined;
    }
    return readRememberedLoginForm(kcContext.realm.name);
}
