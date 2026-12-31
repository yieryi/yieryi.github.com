# 王康个人站协作指南

给接手本仓库的人和 AI。只拿到网页地址时，先确认打开的是 [astro 源码分支](https://github.com/yieryi/yieryi.github.com/tree/astro)。GitHub 默认展示的分支可能只有构建结果。无需访问历史聊天即可完成日常维护。

## 开始工作

1. 读 [README](README.md) 和下表中与任务有关的一份文档。用户本次明确要求优先。发现说明和实际行为不一致时，核对对应代码、工作流及构建输出，记录差异。
2. 在仓库根目录执行 `git status -sb`、`git log -1 --oneline`、`git diff --stat` 和 `git diff --cached --stat`。保留已有改动。多人或多个 AI 同时开发时，从最新的 `origin/astro` 分出独立分支或工作树，约定各自负责的文件。
3. 使用 Node.js 24 和 Bun。首次运行 `bun install --frozen-lockfile`，开发用 `bun run dev`。本地预览地址以终端输出为准。不要在 `main`、`dist/` 或 `.astro/` 编辑站点。
4. 按请求区分评估、改文件、提交推送与上线。只要求方案或文档时保持实现不变。**推送到 astro 会自动发布，文档提交也会触发。** 仅希望远程评审时推送独立分支，PR 目标选 `astro`。

| 任务 | 首选资料 | 关键入口 |
| --- | --- | --- |
| 视觉、品牌、文案、工作台 | [设计基线](docs/DESIGN.md) | `src/data/home.ts`、`src/styles/studio.css`、`src/components/Desk.astro` |
| 日常使用、媒体、下载 | [使用说明](docs/USAGE.md) | `public/`、`src/data/downloads.ts` |
| 新文章、案例、App、Shader | [内容指南](docs/PUBLISHING.md) | `src/content.config.ts`、`src/content/`、`src/utils/catalog.ts` |
| 新页面、搜索、双语、构建 | [开发指南](docs/DEVELOPMENT.md) | `src/pages/`、`src/components/pages/`、`src/layouts/BaseLayout.astro` |
| 更新镜途、上线、排错、回滚 | [维护手册](docs/OPERATIONS.md) | `scripts/import-app.ts`、`.github/workflows/publish.yml` |

## 项目约定

- 王康是主署名，萧安是高德时期的花名。职业定位为软件工程师，高德属于过往经历。沿用已公开的表述，避免补写未经确认的任职、指标、客户和联系方式。
- 保留中英文路由、昼夜主题、移动端和静态降级。新增内容优先走已有集合，首页项目由 `featured` 和 `order` 决定。历史设计文档里的待办没有自动执行授权。
- **镜途只允许发布生产构建结果。** 其独立工程、源码、源码映射、测试、配置、环境变量和私有素材均留在站外。发布前检查运行包及暂存清单。不要把密钥放到客户端。公开仓库中的草稿也可被读取。
- 只修改任务涉及的文件。不要顺带重排其他文章、替换锁文件、清理用户文件或覆盖远程历史。不要从提交后的分支删除敏感文件来代替发布前审查。

## 验证与交接

- 运行 `git diff --check`、`bun run verify`。涉及生成脚本时参考[内容测试说明](docs/DEVELOPMENT.md#内容测试)。改界面需在浏览器检查受影响页面，改 App 要直接打开子路径验证运行时资源。文档链接另行检查，站点构建不会检查仓库 Markdown。
- 按文件暂存，查看 `git diff --cached --name-status`、`git diff --cached --stat`、`git diff --cached --check`。核对分支与发布范围。不要把构建完成等同于线上可访问。
- 交接时记录目标、改动位置、已执行验证、未验证项、分支和提交。如已上线，补充实际访问地址。变更命令、目录、设计或发布方式时，更新对应现行文档。

## 给新协作者的任务模板

> 请先读根目录 AGENTS.md，确认分支和已有改动，再按任务选择现行指南。目标是……。可修改……，保留……。验收页面与操作为……。本次交付范围为本地修改 / 推送评审分支 / 发布上线（三选一）。交付时说明检查结果与尚未验证的部分。
