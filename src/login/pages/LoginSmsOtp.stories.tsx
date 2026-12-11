import type { Meta, StoryObj } from "@storybook/react-vite";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "login-sms-otp.ftl" });

const meta = {
    title: "login/login-sms-otp.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

/**
 * WithCodeMismatch:
 * - 验证码错误时后端渲染 authenticationCodeDoesNotMatch。
 */
export const WithCodeMismatch: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                message: {
                    type: "error",
                    summary: "短信验证码不正确。"
                }
            }}
        />
    )
};
