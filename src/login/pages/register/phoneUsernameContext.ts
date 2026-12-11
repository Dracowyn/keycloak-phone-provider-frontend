import { createContext } from "react";

/** 手机号作为用户名时，注册页当前输入的号码；未启用时为 undefined。由 PhoneUsernameSync 读取。 */
export const PhoneUsernameContext = createContext<string | undefined>(undefined);
