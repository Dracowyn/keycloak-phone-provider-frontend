import { useMemo } from "react";
import { getRealmBaseUrl } from "./api/realmUrl";

/** 当前 realm 的基础地址，插件 REST 资源都在它下面。 */
export function useRealmBaseUrl(kcContext: {
    url: { loginAction: string };
    realm: { name: string };
}): string {
    const { loginAction } = kcContext.url;
    const realmName = kcContext.realm.name;
    return useMemo(
        () => getRealmBaseUrl({ loginAction, realmName }),
        [loginAction, realmName]
    );
}
