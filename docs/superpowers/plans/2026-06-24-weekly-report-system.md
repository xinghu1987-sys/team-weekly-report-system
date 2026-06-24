# 团队周报系统实现计划

> **给后续执行者的要求：** 按任务逐项执行，优先使用独立上下文做 review。任务使用复选框语法（`- [ ]`）跟踪状态，不能跳过验证命令，也不能把“已验证”当作证据。

**目标：** 完成一个最小可用的团队周报系统，包含 5 个 REST API、一个 H5 列表页、一个创建/编辑共用表单、完整流程证据和可复用的技能沉淀。

**架构：** 单个 Node.js 进程同时提供 JSON API 和静态 H5 页面。业务规则拆到小型 TypeScript 模块中，数据暂存在内存仓库里，浏览器端 JavaScript 直接调用 API。该方案优先降低环境风险；题目明确预警不要把时间耗在数据库或框架配置上，这一点必须严肃对待。

**技术栈：** Node.js 24、TypeScript、Node 内置 `http`、原生 H5、`node:test`、Biome、内存存储。

---

## 需求理解

交付一个符合流程验收的最小团队周报系统：后端提供 5 个 REST 端点，前端提供可用的 H5 列表和共用表单，并用证据证明 6 步流程真实执行过。

## 已比较方案

1. **推荐方案：Node.js 24 + TypeScript + 原生 H5**
   - 优点：运行时依赖少，类型检查和 API 测试可落地，容易控制单次提交不超过 3 个文件。
   - 缺点：没有 React 的组件状态管理，需要刻意保持前端表单逻辑简单。

2. **Express/Fastify + React/Vite**
   - 优点：生态成熟，前端组件模型更熟悉。
   - 缺点：需要安装更多依赖，文件数量更多，更容易违反 `<=3 files per commit` 的证据要求。

3. **Python FastAPI + React**
   - 优点：如果依赖齐全，API 类型和校验表达比较清晰。
   - 缺点：当前环境未安装 FastAPI、pytest、ruff、mypy，贸然选择会把时间浪费在环境上。

## 精确文件清单

- 新建：`package.json`
- 新建：`tsconfig.json`
- 新建：`biome.json`
- 新建：`src/domain/report.ts`
- 新建：`src/store/memoryStore.ts`
- 新建：`src/http/app.ts`
- 新建：`src/server.ts`
- 新建：`public/index.html`
- 新建：`public/styles.css`
- 新建：`public/app.js`
- 新建：`tests/report.test.ts`
- 新建：`tests/memoryStore.test.ts`
- 新建：`tests/api.test.ts`
- 新建：`docs/evidence.md`
- 新建：`SKILL.md`
- 新建：`reflection.md`

## 最小实现路径

1. 搭建 TypeScript 脚本和工具配置，然后提交。
2. 先写失败的领域校验测试，再实现 `WeeklyReport` 校验，然后提交。
3. 先写失败的内存存储 CRUD/筛选测试，再实现内存仓库，然后提交。
4. 先写失败的 API 测试，覆盖列表、详情、创建、更新、删除和校验失败，再实现 HTTP 路由，然后提交。
5. 实现 H5 列表和创建/编辑共用表单，然后提交。
6. 运行测试、类型检查、lint，记录退出码；执行独立 review；修复所有 P0；最后提交证据文档和 `SKILL.md`。

## 三个最可能失败点

1. **依赖安装风险：** `pnpm add -D typescript @types/node @biomejs/biome` 可能需要联网权限。如果失败，必须停下报告，不能假装类型检查或 lint 已经存在。
2. **API 路径解析风险：** `/api/reports/:id` 与 `/api/reports?author=` 必须区分清楚，尤其是资源不存在和作者筛选场景。
3. **证据缺失风险：** 应用能运行不等于作业能通过；`git log`、`git show --stat`、命令退出码、review findings 必须按顺序贴入证据文档。

## 验证命令

- 测试：`pnpm test`
- 类型检查：`pnpm typecheck`
- Lint：`pnpm lint`

最终证据里每条命令都必须包含命令文本、退出码和关键输出片段。

## 提交纪律

每次提交最多触碰 3 个文件。计划提交分组如下：

1. `docs: add project map and implementation plan`
   - `AGENTS.md`
   - `docs/superpowers/plans/2026-06-24-weekly-report-system.md`
2. `chore: add typescript toolchain`
   - `package.json`
   - `tsconfig.json`
   - `biome.json`
3. `feat: add report validation`
   - `src/domain/report.ts`
   - `tests/report.test.ts`
4. `feat: add memory report store`
   - `src/store/memoryStore.ts`
   - `tests/memoryStore.test.ts`
5. `feat: add reports api`
   - `src/http/app.ts`
   - `src/server.ts`
   - `tests/api.test.ts`
6. `feat: add h5 weekly report ui`
   - `public/index.html`
   - `public/styles.css`
   - `public/app.js`
7. `docs: add evidence and reusable skill`
   - `docs/evidence.md`
   - `SKILL.md`
   - `reflection.md`

## Review 计划

在最终 diff 和 PDF 需求基础上做独立 review。Findings 必须使用 P0/P1/P2 标签，并包含 `file:line`。所有 P0 必须在最终证据写入前修复。

## 停止点

这里是题目要求的 Plan 阶段。业务代码必须等用户给出明确实现信号后再开始，例如：`按计划实现`。
