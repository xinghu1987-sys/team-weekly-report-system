# 团队周报系统 - 项目地图

## 项目目标

在作业约束下完成一个最小可用的团队周报系统。这里真正要交付的不只是 H5 页面，还必须证明工程流程被执行过：项目地图、计划、小步提交、带退出码的命令输出、独立 review 结果，以及可复用的 `SKILL.md`。

## 必做范围

- 资源：`WeeklyReport`
- 数据字段：`id`、`author`、`week`、`done`、`nextPlan`、`risk`、`createdAt`
- API：
  - `GET /api/reports`
  - `GET /api/reports?author=<name>`
  - `GET /api/reports/:id`
  - `POST /api/reports`
  - `PUT /api/reports/:id`
  - `DELETE /api/reports/:id`
- 页面：
  - 一个周报列表页
  - 一个创建/编辑共用的表单组件
- 校验：
  - `author` 必填
  - `week` 必填
  - `week` 必须匹配 `YYYY-Www`，例如 `2026-W26`
- 存储：
  - 最小实现采用内存存储。题目允许 SQLite，但当前目标是两小时内降低环境风险，暂不引入数据库配置。

## 已声明技术栈

- Node.js 24
- TypeScript：用于后端代码与类型检查
- Node 内置 `http` 服务：不引入运行时 Web 框架
- 原生 H5 前端：HTML、CSS、浏览器 JavaScript
- Node 内置 `node:test`：用于 API 与领域逻辑测试
- Biome：用于 lint
- 内存持久化

## 入口

- 开发服务：`pnpm start`
- 构建产物目录：`dist/`
- H5 入口页：`public/index.html`
- API 服务入口：`src/server.ts`

## 验证命令

- 测试：`pnpm test`
- 类型检查：`pnpm typecheck`
- Lint：`pnpm lint`

每条命令都必须在证据文档中记录真实退出码和关键输出片段。只写“已验证”没有验收价值。

## 计划模块

- `src/domain/report.ts`：周报类型、输入校验、ID 与时间辅助逻辑。
- `src/store/memoryStore.ts`：内存 CRUD 存储与按作者筛选。
- `src/http/app.ts`：请求路由、JSON 解析、状态码、静态文件服务。
- `src/server.ts`：启动 HTTP 服务。
- `public/index.html`：H5 页面骨架，包含列表区和编辑区。
- `public/styles.css`：响应式界面样式。
- `public/app.js`：前端列表、筛选、创建、编辑、删除和共用表单交互。
- `tests/*.test.ts`：单元测试与 API 行为测试。
- `docs/evidence.md`：按题目顺序整理 6 项证据。
- `SKILL.md`：沉淀该类作业的可复用流程。

## 风险区

- `week` 校验如果正则过宽，会错误接受无效周次。
- 如果单次提交超过 3 个文件，小步提交证据会扣分。
- UI 手测可用不代表 API 正确；测试必须覆盖校验失败和资源不存在路径。
- 如果没有远程仓库权限或令牌，无法直接生成 Git 仓库链接；但本地完整 commit 历史仍然可以先完成。
- 证据必须包含真实退出码，不能用总结性语言替代命令输出。
