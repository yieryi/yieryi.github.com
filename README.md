# 王康 · 萧安

个人技术主页，记录 AI 应用、图形学与三维地图实践。

- 线上地址：<https://yieryi.github.io>
- 技术栈：Astro + MDX + 原生 CSS + WebGL
- 双语：中文默认 `/`，英文 `/en/`，Header 可切换
- 主题：日间 / 夜间切换，默认日间，选择持久化
- 部署：`astro` 源码 → GitHub Actions → `main` 部署产物 → GitHub Pages

## 协作与文档

**新协作者和 AI 请先读 [AGENTS.md](AGENTS.md)**。如果只看到构建后的 HTML，请切换到 [astro 源码分支](https://github.com/yieryi/yieryi.github.com/tree/astro)。

| 想完成的事 | 参考文档 |
| --- | --- |
| 了解品牌、视觉、工作台和响应式验收 | [设计基线](docs/DESIGN.md) |
| 本地开发、增加页面、修改双语和数据流 | [开发指南](docs/DEVELOPMENT.md) |
| 写文章、加案例、部署应用和 Shader | [内容发布](docs/PUBLISHING.md) |
| 使用网站、管理媒体和下载、排查常见问题 | [使用说明](docs/USAGE.md) |
| 更新镜途、发布、线上验证和回滚 | [维护手册](docs/OPERATIONS.md) |

## 本地开发

推荐 Node.js 24 和 [Bun](https://bun.sh/) 1.1+。

```bash
bun install --frozen-lockfile
bun run dev        # http://localhost:4321
bun run build      # 构建到 dist/
bun run preview    # 预览构建结果
bun run check      # 类型与内容校验
bun run check:links # 构建后检查内部链接和静态资源
```

## 内容维护

[文章、项目、App 和 Shader 的完整发布流程](./docs/PUBLISHING.md)

```bash
bun run verify       # 类型、构建和链接检查
bun run new:app      # 登记应用，带 --shader 时生成 GLSL 模板
bun run import:app --name my-app --source ../my-app/dist
bun run new:post     # 新建文章
bun run new:project  # 新建项目案例
```

- 文章：`src/content/blog/*.md`（含英文标题/摘要）
- 中文项目：`src/content/projects/*.mdx`
- 英文项目：`src/content/projects-en/*.mdx`
- 界面翻译：`src/i18n/`
- 下载资源：`src/data/downloads.ts` + `public/downloads/`
- 站点信息/导航：`src/data/site.ts`
- 图片：`public/assets/images/`
- 视频：`public/assets/videos/`

- 应用配置与可公开的运行包分别位于 `src/content/apps/` 和 `app-bundles/`。镜途原工程与源码映射留在站外。

## 目录

```
app-bundles/           已导入的静态应用生产包
docs/                  当前指南与历史方案
public/                静态资源、下载文件、favicon、OG 图
scripts/               新建内容脚本
src/
  components/          组件
  content/             文章与项目内容（中/英）
  i18n/                界面文案、语言路径、标签翻译
  data/                站点信息、下载注册表、旧链接
  layouts/             布局
  pages/               路由
  scripts/             首屏 3D 等客户端逻辑
  styles/              设计 tokens（日/夜）与全局样式
  utils/               内容工具函数
.github/workflows/     GitHub Pages 自动部署
```

## 部署

采用「源码分支 + 部署产物分支」：

- `astro`：源码、内容、脚本。日常只改这里。
- `main`：构建后的静态站点，由 `.github/workflows/publish.yml` 自动发布。
- `legacy-jekyll`：旧 Jekyll 站点备份，用于回滚。

推送到 `astro` 后，GitHub Actions 会执行检查、构建，并把 `dist/` 发布到 `main`。GitHub Pages 保持 **Deploy from a branch → main / (root)** 即可。

不要直接在 `main` 上修改源码。

## 历史资料

[早期重构方案](docs/REFACTOR_PLAN.md)、[极客风设计](docs/DESIGN_GEEK_TECH.md) 和 [数字地形首屏](docs/HERO_3D_PLAN.md) 记录当时的探索。现行行为请查上面的协作与文档表。

## License

代码 MIT。文章与图片内容版权归萧安所有，转载请联系。
