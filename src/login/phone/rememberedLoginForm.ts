import { createContext, useContext } from "react";
import type { RememberedLoginForm } from "./loginFormMemory";

/** KcPage 层读取到的上一次登录方式与号码；由 RememberedLoginFormProvider 提供。 */
export const RememberedLoginFormContext = createContext<RememberedLoginForm | undefined>(
    undefined
);

export function useRememberedLoginForm(): RememberedLoginForm | undefined {
    return useContext(RememberedLoginFormContext);
}
