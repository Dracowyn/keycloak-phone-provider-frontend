import type { Meta, StoryObj } from "@storybook/react-vite";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "login-sms-otp-config.ftl" });

const meta = {
    title: "login/login-sms-otp-config.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

/**
 * WithPhoneNumberMismatch:
 * - 已有已验证号码的用户提交其他号码：smsOtpPhoneNumberMismatch，并回填 areaCode、phoneNumber。
 */
export const WithPhoneNumberMismatch: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                areaCode: "86",
                phoneNumber: "13900000000",
                message: {
                    type: "error",
                    summary: "只能使用已验证的手机号开启短信验证；如需更换号码，请到账户中心修改。"
                }
            }}
        />
    )
};
