# 阶段 0 实施报告：合同与安全基础

> 状态：代码完成并通过本地验证
> 日期：2026-07-10
> 范围：`mp_yanchuaner` 与 `web_yanchuaner`

## 1. 已完成

### Web 后端

- 构建与数据库操作拆分：`build` 不再执行 `db push` 或 seed。
- 建立 Prisma migration 基线与 `WechatIdentity` 增量迁移。
- 新增仅限非生产环境的 `db:init`，生产环境硬拒绝创建空数据库。
- 新增 `/api/mp/auth/dev-login`、`/api/mp/auth/wechat-login` 和 `/api/mp/auth/me`。
- `/api/mp/*` 使用 Bearer Token；现有 Web 页面和 API 继续使用 httpOnly Cookie。
- 两种传输方式复用 HMAC 验签、用户状态、角色和 `sessionVersion` 校验。
- 小程序访问令牌有效期为 24 小时。
- 开发模拟登录需要同时满足：非生产环境、显式开关、用户 ID 白名单。
- 建立统一成功/失败 envelope、稳定错误码和 `requestId`。
- `better-sqlite3` 固定为与项目 Node 20 运行时兼容且提供预编译包的 `12.9.0`。
- 备份脚本改用 SQLite 在线备份 API，并增加完整性与 SHA-256 校验。

### 小程序

- 移除客户端伪 HMAC、旧网页口令登录和未使用的业务 API 占位。
- 新增类型化 API 合同、运行时响应校验和 Bearer 注入。
- 收到 401 时清理本地 Token，并统一刷新会话状态。
- 会话状态支持 `VISITOR / LOGGED_IN / PENDING / VERIFIED / REJECTED`，管理员权限单独表达。
- 启动时通过 `/api/mp/auth/me` 验证 Token，不再根据 Storage 中是否存在字符串推断登录。
- 首页允许访客访问，“我的”页面要求登录。
- 开发模拟登录入口仅在开发构建显式开启，生产包中不包含入口和请求路径。
- API 地址通过构建环境配置，默认指向 `https://yanchuaner.cn`。

## 2. 验证结果

| 检查 | 结果 |
| --- | --- |
| Web TypeScript | 通过 |
| Web ESLint | 通过 |
| 小程序 TypeScript（跳过第三方声明检查） | 通过 |
| 小程序微信生产构建 | 通过 |
| Web 隔离数据库生产构建 | 通过 |
| 小程序生产包模拟登录剔除 | 通过 |
| 鉴权合同测试 | 8/8 通过 |
| Prisma Schema 校验 | 通过 |
| migrations 与 Schema diff | 无差异 |
| 既有数据库副本 baseline + deploy 演练 | 通过 |
| 迁移后 `PRAGMA quick_check` | `ok` |
| WAL 在线备份、SHA-256 和恢复检查 | 通过 |
| HTTP 鉴权冒烟 | 健康检查 200；缺 Token 401；非白名单 403；登录 200；`auth/me` 200 |
| 原开发数据库构建前后哈希 | 未变化 |
| 生产环境执行 `db:init` | 被拒绝，未创建文件 |
| 生产依赖高危审计 | high 门槛通过；剩余 2 项 moderate |

Windows 构建用于额外编译验证；正式生产构建仍以 CI 或 WSL/Linux 原生文件系统结果为准。

## 3. 未执行的生产操作

- 未修改或迁移生产数据库。
- 未启用真实微信 `code2Session`。
- 未配置 AppID、AppSecret 或微信合法域名。
- 未启动真实用户测试。

首次纳管生产数据库时，必须严格按 Web 项目部署文档执行：先备份并在生产副本确认差异，只将 baseline 标记为已应用，再执行增量 migration。不得在生产运行 `db push`、`migrate dev` 或 `migrate reset`。

## 4. 阶段 1 前置条件

进入“登录、认证和个人资料”实现前：

1. 可以继续使用开发模拟登录，不阻塞认证业务开发。
2. 若要联调真实微信登录，需要提供可用的小程序 AppID 与 AppSecret；AppSecret 只配置在服务器。
3. 需要新增 `IdentityVerificationRequest`，解决现有 `User.status` 无法区分“刚登录未申请”和“已提交待审核”的问题。
4. 认证只使用姓名和年份进行辅助匹配，最终由管理员确认。
5. 生产迁移前必须再次使用最新生产数据库副本执行 baseline 和回滚演练。

## 5. 已知非阻塞项

- Taro 4.2 的第三方声明文件在裸 `tsc` 下存在上游类型错误；项目源码在 `--skipLibCheck` 下通过，微信构建通过。
- `npm audit` 报告 Next 内部 PostCSS 的 2 个 moderate 问题；高危门槛通过。当前自动修复建议会引入破坏性 Next 版本变化，因此未自动执行。
- `/api/mp/auth/wechat-login` 在未配置真实微信能力前稳定返回 `MP_WECHAT_NOT_CONFIGURED`，属于预期行为。
