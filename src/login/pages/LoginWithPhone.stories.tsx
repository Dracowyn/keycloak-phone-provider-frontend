import type { Meta, StoryObj } from "@storybook/react-vite";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "login-with-phone.ftl" });

const meta = {
    title: "login/login-with-phone.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

/**
 * WithUserNotExists:
 * - PhoneLoginForm 找不到已验证号码用户时的页面级错误 userNotExists。
 */
export const WithUserNotExists: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                message: {
                    type: "error",
                    summary: "该手机号未注册或未验证。"
                }
            }}
        />
    )
};
