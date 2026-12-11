# Keycloak Phone Provider 前端主题

[keycloak-phone-provider](https://github.com/Dracowyn/keycloak-phone-provider) 的配套登录主题 `phone`，基于 [Keycloakify](https://keycloakify.dev) 11 构建，提供手机号验证码登录、手机号 + 密码登录、手机号注册、手机号重置密码和短信 MFA 页面。

| 仓库 | 地址 |
| --- | --- |
| 前端（本仓库） | [GitHub](https://github.com/Dracowyn/keycloak-phone-provider-frontend) · [Gitee](https://gitee.com/Dracowyn/keycloak-phone-provider-frontend) |
| 后端插件 | [GitHub](https://github.com/Dracowyn/keycloak-phone-provider) · [Gitee](https://gitee.com/Dracowyn/keycloak-phone-provider) |

> 本主题是最小实现：样式沿用 Keycloak 默认登录页，只补齐手机号相关的页面与交互。生产使用前请按自己的品牌调整样式，并在真实 Keycloak 上完成联调。

## 版本对应

| 前端 | 后端插件 | Keycloak |
| --- | --- | --- |
| 1.0.0 | 2.4.x | 26.x（按 26.8 构建） |

后端 2.0.0 起接口有破坏性变更（按 HTTP 状态判断成败、统一错误格式、字段统一为 `areaCode` / `phoneNumber` / `smsCode`），2.3.0 起人机验证容灾默认关闭。本主题只对接 v2 契约，不兼容 1.x 后端。接口细节以后端 [API.md](https://github.com/Dracowyn/keycloak-phone-provider/blob/master/API.md) 为准。

## 页面

| 后端模板 | 页面 | 发码端点 | 说明 |
| --- | --- | --- | --- |
| `login.ftl` | `pages/Login.tsx` | `/sms/login-code` | 手机号或密码登录（`PhoneOrPasswordLoginForm`），可在密码与短信方式之间切换 |
| `login-with-phone.ftl` | `pages/LoginWithPhone.tsx` | `/sms/login-code` | 手机号验证码登录（`PhoneLoginForm`） |
| `login-sms-otp.ftl` | `pages/LoginSmsOtp.tsx` | 无（服务端已发码） | 短信 MFA 输入验证码 |
| `login-sms-otp-config.ftl` | `pages/LoginSmsOtpConfig.tsx` | `/sms/verification-code` | 首次配置短信 MFA（`CONFIGURE_SMS_OTP`） |
| `login-reset-password-with-phone.ftl` | `pages/LoginResetPasswordWithPhone.tsx` | `/sms/reset-code` | 用手机号或用户名重置密码 |
| `register.ftl` | `pages/Register.tsx` | `/sms/registration-code` | 按后端表单动作显示手机号、验证码、手机号或邮箱二选一等字段 |

其余页面（包括 `UPDATE_PHONE_NUMBER` 使用的 `login-update-profile.ftl`）使用 Keycloakify 默认实现。账户主题为 Keycloakify 同步的 Single-Page 账户中心，未做定制。

## 人机验证

发送验证码前，主题会探测已部署的人机验证配置接口，以返回完整配置的那一家为准：

| 服务商 | 支持情况 |
| --- | --- |
| 未部署 | 直接发送 |
| 极验 v3 / v4 | 支持；v3 按 `success !== 1` 进入离线模式，每次发码重新获取 challenge |
| 腾讯云验证码 | 支持；SDK 加载失败时直接报错，不构造容灾票据 |
| reCAPTCHA | 不支持（后端配置接口不提供 siteKey），页面提示联系管理员 |

配置拉取失败、配置不完整或无法判断厂商时一律拒绝发送。

人机验证 SDK 在点击「获取验证码」时从厂商 CDN 动态加载（`static.geetest.com`、`turing.captcha.qcloud.com`），加载后与登录表单处于同一页面，部署方需要接受这两个 CDN 进入信任边界。腾讯验证码通过 iframe 加载，而 Keycloak 默认 CSP 为 `frame-src 'self'`，需要在 realm 设置（Realm settings）> 安全防御（Security defenses）> Headers 中放行 `https://turing.captcha.qcloud.com`；自行配置了更严格 `script-src` 的站点还要放行上述两个域名。

## 开发

需要 Node.js `^20.19.0 || >=22.12.0`、yarn 1.x；构建主题 jar 还需要 Maven（`mvn` 在 PATH 中）。

```bash
yarn install                     # postinstall 会执行 keycloakify sync-extensions
yarn storybook                   # 在 Storybook 中预览各页面（http://localhost:6006）
npx keycloakify start-keycloak   # 用 Docker 起一个带本主题的 Keycloak 调试
npx eslint .
yarn build                       # tsc + vite
```

目录约定：

```
src/login/
├── KcPage.tsx / KcContext.ts / i18n.ts   # 页面分发、后端扩展属性声明、中英文文案
├── pages/                                # 各模板对应的页面，只做组合
└── phone/                                # 手机号相关逻辑
    ├── api/          # /sms REST 封装、统一错误格式解析
    ├── captcha/      # 人机验证厂商探测与 SDK 适配
    ├── components/   # 区号选择、手机号、验证码、发送按钮等
    └── hooks/        # 短信配置、发码与重发倒计时
```

`src/account`、`src/shared` 由 `keycloakify sync-extensions` 管理，不要手改。后端新增错误码时，同步 `src/login/phone/errorMessages.ts` 与 `i18n.ts` 的文案。

## 构建与部署

```bash
yarn build-keycloak-theme
```

产物为 `dist_keycloak/keycloak-theme-phone-kc-26.jar`。部署步骤：

1. 先按后端 README 部署插件 jar 与 `areacode.json`。
2. 把主题 jar 复制到 `$KEYCLOAK_HOME/providers/`，执行 `kc.sh build` 后重启。
3. realm 设置 > 主题 > 登录主题选择 `phone`；中文界面需在 realm 国际化中启用 `zh-CN`。

## 已知限制

- 短信 MFA 页拿不到号码，没有重发按钮；冷却期内刷新会提示发送过于频繁。
- `login.ftl` 无法区分流程里用的是插件的 `PhoneOrPasswordLoginForm` 还是 Keycloak 自带表单，短信登录入口总会显示。流程使用自带表单时，选短信方式提交会报错。
- 「手机号或邮箱」注册（`registration-phone-or-email`）的页面总会要求填写密码，但后端手机号分支自身不保存密码，密码由流程里 Keycloak 自带的 `Password Validation` 写入。使用这个表单动作时必须保留 `Password Validation`，否则用户选手机号注册时填写的密码会被丢弃。
- 手机号登录失败后后端不回填号码，主题在提交时把登录方式和号码（不含验证码）连同 realm 名、时间暂存在 sessionStorage，只在同一 realm 的登录页带错误重新渲染、且距写入不超过 5 分钟时用于回填；之后渲染的任何页面都会清除这条记录。
- 依赖审计（`yarn audit --groups dependencies`）剩余 1 个 high：react-router 6.x 的 ReDoS（GHSA-x8j4-g9rr-8j87），修复版本只在 7.x，受 `@keycloakify/keycloak-account-ui` 的 peer 依赖约束暂不能升级；它只用于账户主题，登录主题不引用。lodash 已用 `resolutions` 钉到 4.18.1。
- 页面未做浏览器端到端测试，上线前需在真实 Keycloak 上逐页联调。

## 许可

[MIT](./LICENSE)
