/**
 * 从 kcContext.url.loginAction 推出当前 realm 的基础地址（含部署时的相对路径），
 * 插件资源 /sms、/geetest 等都挂在它下面。登录页由 Keycloak 同源提供，请求不跨域。
 */
export function getRealmBaseUrl(params: {
    loginAction: string;
    realmName: string;
}): string {
    const { loginAction, realmName } = params;
    const realmSegment = `/realms/${encodeURIComponent(realmName)}`;
    try {
        const url = new URL(loginAction, window.location.href);
        const index = url.pathname.indexOf(`${realmSegment}/`);
        if (index !== -1) {
            return `${url.origin}${url.pathname.slice(0, index)}${realmSegment}`;
        }
    } catch {
        // loginAction 不是合法 URL 时退回到当前页面的源
    }
    return `${window.location.origin}${realmSegment}`;
}
