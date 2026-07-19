# mini_mall

微型电商全栈学习项目，Node.js 全栈，前后端分离。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Express.js 5 + TypeScript + Prisma 5 + SQLite |
| 用户端前端 | React 18 + TypeScript + Vite + Tailwind CSS v4 |
| 管理后台前端 | React 18 + TypeScript + Vite + Ant Design 5 |
| 认证 | JWT (jsonwebtoken) |
| 文件上传 | Multer + 本地存储 |

## 项目结构

```
mini_mall/
├── server/           # Express API 服务 (:3001)
│   ├── src/
│   │   ├── app.ts            # Express 应用入口（中间件、路由注册）
│   │   ├── index.ts          # 启动监听
│   │   ├── seed.ts           # 种子数据
│   │   ├── routes/           # 路由定义
│   │   ├── controllers/      # 请求处理
│   │   ├── services/         # 业务逻辑 + 数据库操作
│   │   ├── middlewares/      # auth（JWT校验）、errorHandler
│   │   └── utils/prisma.ts   # PrismaClient 单例
│   └── prisma/
│       └── schema.prisma     # 数据模型（User/Category/Product/CartItem/Address/Order/OrderItem）
├── web/              # 用户端商城 (:5173)
│   └── src/
│       ├── components/Layout.tsx
│       ├── pages/            # Home/ProductDetail/Login/Register/Cart/Orders/Address/Profile
│       └── api/              # axios 封装 + 接口函数
└── admin/            # 管理后台 (:5174)
    └── src/
        ├── components/AdminLayout.tsx
        ├── pages/            # Dashboard/Products/Categories/Orders/Users/Login
        └── api/
```

## 启动命令

```bash
# 后端（先启动）
cd server && npm run dev

# 用户端
cd web && npm run dev

# 管理后台
cd admin && npm run dev
```

## 数据库

- SQLite 文件：`server/prisma/dev.db`
- 迁移：`npx prisma migrate dev --name <name>`
- 种子数据（4分类 + 8商品 + 2用户）：`npm run db:seed`
- 重置：删除 `prisma/dev.db` + `prisma/migrations/`，重新 migrate + seed

## 测试账号

| 角色 | 用户名 | 密码 | 用途 |
|------|--------|------|------|
| 管理员 | admin | Admin@123 | 登录管理后台 |
| 用户 | testuser | Test@1234 | 用户端购物 |

## API 概览

所有接口前缀 `/api`，响应 JSON。分页参数 `page`/`pageSize`。

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | /products | - | 商品列表（仅上架，公开） |
| GET | /products/:id | - | 商品详情 |
| GET | /products/admin/all | Admin | 全部商品（含下架） |
| POST | /products | Admin | 创建商品 |
| PUT | /products/:id | Admin | 更新商品 |
| DELETE | /products/:id | Admin | 删除商品 |
| GET | /categories | - | 分类列表 |
| POST/PUT/DELETE | /categories | Admin | 分类管理 |
| POST | /auth/register | - | 注册 |
| POST | /auth/login | - | 登录 |
| GET | /auth/profile | JWT | 个人信息 |
| GET/POST/PUT | /cart | JWT | 购物车 CRUD |
| DELETE | /cart/:productId | JWT | 移出购物车 |
| POST | /orders | JWT | 创建订单（需 addressId） |
| GET | /orders/my | JWT | 我的订单 |
| GET | /orders | Admin | 全部订单 |
| PUT | /orders/:id/status | Admin | 更新订单状态 |
| GET/POST/PUT/DELETE | /addresses | JWT | 收货地址 CRUD |
| POST | /upload | Admin | 上传图片（multipart） |

## 关键约定

- Controller 直接调用 Service，Service 内使用 Prisma 操作数据库
- 认证中间件：`authenticate`（必须登录）、`optionalAuth`（可选）、`requireAdmin`（管理员）
- 图片字段 `images` 在数据库中存 JSON 字符串，Service 层做 parse/stringify 转换
- CORS 允许 `localhost:5173` 和 `localhost:5174`
- 前端 Vite 开发模式通过 proxy 转发 `/api` 和 `/uploads` 到 `localhost:3001`
- 订单状态流转：pending → paid → shipped → completed（可 cancelled）

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
