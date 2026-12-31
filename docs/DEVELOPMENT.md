# 开发指南

日常内容操作见[发布指南](PUBLISHING.md)，设计取舍见[设计基线](DESIGN.md)。本文解释改动如何影响其他页面，以及怎样在本地复现和验证。

## 建立环境

使用 Git、Node.js 24 和 Bun，在仓库根目录执行以下命令。新克隆时指定 `astro` 分支。已有仓库先检查工作区，保留未提交的修改。

```sh
git clone --branch astro https://github.com/yieryi/yieryi.github.com.git
cd yieryi.github.com
node --version
bun --version
bun install --frozen-lockfile
bun run dev
```

[package.json](../package.json) 定义命令，[bun.lock](../bun.lock) 固定依赖。开发服务通常位于 `http://localhost:4321/`。需要复现发布结果时先 `bun run verify` 再 `bun run preview`。后者读取上一次构建的 dist，修改后要重新构建。

## 从数据到页面

Astro 静态生成页面，GitHub Pages 提供静态文件。站内没有常驻 API 进程或数据库。运行期交互由浏览器完成。站点地址、尾斜杠、MDX、sitemap 和 App 集成在 [astro.config.mjs](../astro.config.mjs)。

| 输入 | 处理与输出 | 修改时一起检查 |
| --- | --- | --- |
| `src/content/blog/*.md` | [内容工具](../src/utils/content.ts) 和 writing 路由生成正文、标签、系列及上下篇 | 首页最近文章、分类筛选、双语 RSS、搜索、历史链接 |
| `projects/` 与 `projects-en/` | [目录逻辑](../src/utils/catalog.ts) 按相同 ID 配对，生成 `/work/<slug>/` | 首页顺序、前后案例、英文缺译时能否打开 |
| `src/content/apps/*.yaml` | `appsFor` 生成列表数据，[AppList](../src/components/AppList.astro) 同时用于项目和实验室 | 分类筛选、搜索、首页名额、启动地址 |
| `src/shaders/*.frag` | [ShaderPage](../src/components/pages/ShaderPage.astro) 在构建时读取片元代码，[shader.ts](../src/scripts/shader.ts) 在浏览器编译 | 中英文路径、暂停、指针、缩放、失败提示 |
| `app-bundles/<name>/` | [静态应用集成](../scripts/static-apps.mjs) 开发期由中间件响应，构建结束后复制到 `dist/apps/<name>/` | YAML 文件名、url 和目录必须一致，资源请求也要带子路径 |
| `public/` | 原路径直接复制到输出目录 | 与同路径的 App 或生成页面冲突，草稿资源泄露 |

字段类型与默认值以 [content.config.ts](../src/content.config.ts) 为准。手写配置省略 draft 默认公开，三个 new 命令会显式写入草稿。未来日期不会定时发布。项目中文原文控制上线、封面和排序，缺译文时英文路由仍会生成。App 的英文入口默认沿用 url。只有显式 urlEn 或站内 Shader 路由才需要对应的另一地址。

## 常见开发任务

### 新增双语页面

1. 仿照 [首页中文路由](../src/pages/index.astro) 和 [英文路由](../src/pages/en/index.astro)，分别建 `src/pages/tools.astro` 与 `src/pages/en/tools.astro`，都引用同一个 `src/components/pages/ToolsPage.astro` 并传入 lang。
2. 共享组件用 [BaseLayout](../src/layouts/BaseLayout.astro) 设置 lang、title、description。站内语言路径交给 [localizePath](../src/i18n/utils.ts)，外部链接和独立应用地址保留原值。系列名有翻译时参考 SeriesPage 的 seriesPaths。
3. 如需主导航，在 [site.ts](../src/data/site.ts) 添加路径、[Header](../src/components/Header.astro) 更新 navKeys 及其类型、[ui.ts](../src/i18n/ui.ts) 补双语键。下载项由 Header 主动过滤，页脚独立维护。
4. 新固定页面需要搜索时，在 [search.json.ts](../src/pages/search.json.ts) 的 pageEntries 添加两种语言。已有文章、项目、App 自动进入索引。搜索框读取整个 `/search.json` 后按语言过滤。
5. 直接访问两个路径，测试互切语言、刷新、导航高亮、搜索、canonical 和 alternate。已有页面改名还要检查外链兼容。

### 调整数据或排序

先改 schema，再同步创建脚本、类型、转换函数、列表与详情、搜索和文档。App schema 拒绝未知字段。项目与 App 在首页合并后先筛 featured，按 order 升序及 ID 排序，再截取 projectLimit。文章按日期降序截取 articleLimit。两个数量都在 [home.ts](../src/data/home.ts)。不要在页面另写一份条目清单。

### 保留历史链接

文章可用 legacy，其他映射见 [legacy.ts](../src/data/legacy.ts)。生成器位于 `src/pages/[...legacy].astro`，只接受指向已发布文章或案例的目标。同一来源只保留首个映射。迁移独立 App 或普通页面时需另设计兼容入口。验证时直接访问旧 URL，确认最终页面和语言。

## 验证边界

| 命令 | 能验证什么 | 仍需人工检查 |
| --- | --- | --- |
| `bun run check` | Astro 类型和内容诊断 | 布局、文案、运行时行为 |
| `bun run build` | 静态路由和应用复制 | 远程数据、WebGL 编译 |
| `bun run check:links` | 已构建 HTML 中内部 href、src 的目标文件 | 外链、锚点、JS 请求、CSS 资源、仓库文档链接 |
| `bun run verify` | 依次运行以上三项，也是发布前的本地基线 | 对应页面的交互与网络请求 |

## 内容测试

[scripts/test-content.mjs](../scripts/test-content.mjs) 在临时目录测试文章、案例、外链、Shader、应用更新和草稿隔离。当前 `bun run test:content` 的复制清单遗漏了 app-bundles，镜途登记后会在构建阶段报 `ENOENT …/app-bundles/roadview`。先确认仓库确有 `app-bundles/roadview/index.html`。正式构建成功而测试副本缺文件时，不要为通过测试而删除线上配置。

在 macOS 或 Linux 仓库根目录可运行下列临时验证。它只在临时脚本里给复制清单补一项，沿用当前目录和原有断言。此方法已在含镜途的版本验证。修复原脚本后直接使用 `bun run test:content`，同步移除此说明。

```sh
(
  set -e
  tmp=$(mktemp -d)
  sed "/^    'public',/a\\
    'app-bundles',
" scripts/test-content.mjs > "$tmp/test-content.mjs"
  node "$tmp/test-content.mjs"
)
```
