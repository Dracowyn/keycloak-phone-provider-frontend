import { useContext, useEffect } from "react";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import { PhoneUsernameContext } from "./phoneUsernameContext";

type BeforeFieldProps = Parameters<
    NonNullable<UserProfileFormFieldsProps["BeforeField"]>
>[0];

/**
 * 作为 UserProfileFormFields 的 BeforeField 使用：把隐藏的 username 属性的值同步成号码。
 * username 必须保留在 User Profile 属性里，keycloakify 才会在它后面插入 password / password-confirm；
 * 它以 inputType=hidden 渲染为唯一一个 name="username" 的输入。
 */
export function PhoneUsernameSync(props: BeforeFieldProps) {
    const { attribute, dispatchFormAction, valueOrValues } = props;
    const phoneNumber = useContext(PhoneUsernameContext);
    const shouldSync =
        attribute.name === "username" &&
        phoneNumber !== undefined &&
        valueOrValues !== phoneNumber;

    useEffect(() => {
        if (shouldSync && phoneNumber !== undefined) {
            dispatchFormAction({
                action: "update",
                name: "username",
                valueOrValues: phoneNumber
            });
        }
    }, [shouldSync, phoneNumber, dispatchFormAction]);

    return null;
}
