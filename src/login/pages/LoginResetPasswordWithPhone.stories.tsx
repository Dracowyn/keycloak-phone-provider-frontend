import type { Meta, StoryObj } from "@storybook/react-vite";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "login-reset-password-with-phone.ftl" });

const meta = {
    title: "login/login-reset-password-with-phone.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

/**
 * WithInvalidUser:
 * - 手机号未找到用户或 RESET 验证码不通过时，后端以页面级消息 invalidUserMessage 返回。
 */
export const WithInvalidUser: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                message: {
                    type: "error",
                    summary: "Invalid username or password."
                }
            }}
        />
    )
};
