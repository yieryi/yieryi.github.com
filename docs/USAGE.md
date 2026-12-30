# 萧安（WANGKANG）个人站使用说明

> 新增内容请先看 [文章、项目、App 和 Shader 发布指南](./PUBLISHING.md)。

## 1. 环境要求

- [Bun](https://bun.sh/) 1.1+ 和 Node.js 24
- Git
- 可选：VS Code + Astro 插件

当前机器已安装 Bun，可直接使用。

```bash
bun --version
```

## 2. 本地开发

```bash
# 安装依赖（首次或 package.json 变化后）
bun install

# 启动开发服务器
bun run dev

# 生产构建
bun run build

# 本地预览构建结果
bun run preview

# 类型与内容校验
bun run check
bun run check:links # 先 build，再检查内部链接
```

开发地址通常是 `http://localhost:4321`。

Astro Dev Toolbar 已在 `astro.config.mjs` 中显式关闭（`devToolbar.enabled: false`），本地和线上都不会显示调试面板。

## 3. 目录速查

```
src/
  content/blog/        中文文章（Markdown，含英文标题/摘要）
  content/projects/    中文项目案例（MDX）
  content/projects-en/ 英文项目案例（MDX）
  i18n/                界面文案、语言路径、标签翻译
  data/site.ts         主标识、当前角色、联系方式、导航
  data/downloads.ts    下载资源注册表
  data/legacy.ts       旧站 URL 重定向（补充项）
  scripts/desk.js      首屏工作台交互
  content/apps/        应用配置
  shaders/             实验室着色器
  data/home.ts         首页文案和数量
  pages/               路由
  components/          组件
  styles/              全局样式
public/
  assets/images/       文章图片
  assets/videos/       演示视频（Cesium 示例录屏在 Cesium/）
  downloads/           可下载文件
  favicon.svg          站点图标
docs/                  方案与使用说明
scripts/               新建内容脚本
```

## 4. 新增一篇文章

### 4.1 推荐方式：脚本

```bash
bun run new:post
```

按提示输入标题、分类、标签、简介，会在 `src/content/blog/` 下生成 Markdown 文件。

也支持参数，方便脚本化：

```bash
bun run new:post --title "标题" --slug my-post --description "摘要" --category Cesium --series "Cesium 实战" --tags "Cesium, 性能"
```

### 4.2 手动方式

在 `src/content/blog/` 新建 `<slug>.md`，`slug` 用英文短横线，例如 `cesium-terrain-lod.md`：

```markdown
---
title: Cesium 地形 LOD 实践
description: 一句话说明这篇文章解决什么问题。
date: 2026-11-11
updated: 2026-11-11
category: Cesium
series: Cesium 实战
tags: [Cesium, 地形, 性能]
draft: false
featured: false
---

正文从这里开始。
```

字段说明：

| 字段 | 必填 | 说明 |
|---|---|---|
| `title` | 是 | 中文文章标题 |
| `titleEn` | 否 | 英文标题；英文页会优先使用 |
| `description` | 是 | 中文列表和 SEO 摘要 |
| `descriptionEn` | 否 | 英文摘要 |
| `date` | 是 | 发布日期，`YYYY-MM-DD` |
| `updated` | 否 | 最后更新时间 |
| `category` | 是 | 单个中文分类 |
| `categoryEn` | 否 | 英文分类 |
| `series` | 否 | 中文系列名 |
| `seriesEn` | 否 | 英文系列名 |
| `tags` | 否 | 标签数组 |
| `cover` | 否 | 封面图路径，例如 `/assets/images/...` |
| `draft` | 否 | `true` 时不在生产构建中展示 |
| `featured` | 否 | `true` 为保留字段，首页文章仍按日期排列 |
| `legacy` | 否 | 旧站路径，自动生成跳转页 |

### 4.3 插入图片

把图片放到 `public/assets/images/<分类>/`，正文用绝对路径：

```markdown
![截图](/assets/images/Cesium/terrain-lod.png)
```

建议：

- 宽度压到 1600px 以内
- 优先 WebP/JPG（站点图片已统一转 WebP）
- 文件名用英文短横线，避免中文和空格
- 大图不要直接放仓库根目录
- 单张图建议压到 300KB 以内

### 4.4 插入视频与示例录屏

把视频放到 `public/assets/videos/<分类>/`，封面放到 `public/assets/images/<分类>/`，用 HTML：

```html
<figure class="demo-figure">
<video class="demo-video" controls preload="none" playsinline controlslist="nodownload" disablepictureinpicture poster="/assets/images/Cesium/draw-polygon-poster.webp">
<source src="/assets/videos/Cesium/draw-polygon.mp4" type="video/mp4" />
</video>
<figcaption><span class="demo-meta">54 秒 · 0.9 MB</span>示例说明。</figcaption>
</figure>
```

约定：

- 浏览器不能直接播放 MKV，演示视频统一转 **H.264 MP4**，并加 `-movflags +faststart` 支持边下边播。
- 屏幕录制去掉音轨；宽度不超过 1280；CRF 22–25，兼顾 UI 文字清晰度和体积。
- 封面从视频抽帧转 WebP，宽度 1280 左右，尽量控制在 100KB 以内。
- 列表/录屏索引页用 `preload="none"`，点击播放后再加载；单篇正文可以用 `metadata`。
- 不提供下载入口：使用 `controlslist="nodownload"`，不要加 `<a download>` 或额外的直链下载。
- 文件名用英文短横线，例如 `draw-polygon.mp4`、`draw-polygon-poster.webp`，避免中文和空格。
- 不要用 `autoplay`，避免首屏流量和性能问题。

压缩命令：

```bash
ffmpeg -i input.mkv -map 0:v:0 -an \
  -vf "scale='if(gt(iw,1280),1280,iw)':-2" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -movflags +faststart output.mp4
```

Cesium 示例录屏的归档文章是 `src/content/blog/cesium-demo-index.md`，视频在 `public/assets/videos/Cesium/`，封面在 `public/assets/images/Cesium/`。

### 4.5 删除文章

直接删除 `src/content/blog/<slug>.md`，以及它独占的图片/视频（如果不再被其他文章引用），然后构建确认。

## 5. 新增项目案例

项目案例用 MDX，位于 `src/content/projects/`。

### 5.1 脚本

```bash
bun run new:project
```

也支持参数：

```bash
bun run new:project --title "项目名" --slug my-project --summary "摘要" --stack "TypeScript, WebGL" --cover engine --order 10
```

### 5.2 手动方式

新建 `src/content/projects/my-project.mdx`：

```mdx
---
title: 某三维引擎项目
summary: 一句话说明项目价值。
stack: [C++, WebGL, GLSL, Cesium]
order: 4
cover: engine
featured: false
---

## 背景与约束

……

## 技术工作

……

## 关键设计

……

## 结果与复盘

……
```

项目命令默认创建草稿。发布时将 draft 改为 false。封面、展示顺序、英文回退及在线应用见 [发布指南](./PUBLISHING.md)。

## 6. 新增下载资源

### 6.1 小文件（< 20MB）

1. 把文件放到 `public/downloads/`。
2. 编辑 `src/data/downloads.ts`，增加一项：

```ts
{
  id: 'sample-buildings',
  title: '示例建筑白模 GeoJSON',
  description: '用于演示三维建筑拉伸的最小数据集。',
  file: '/downloads/sample-buildings.geojson',
  type: 'GeoJSON',
  size: '12 KB',
  version: '1.0',
  updated: '2026-11-11',
  tags: ['GIS', '示例数据'],
}
```

3. 构建后访问 `/downloads/` 查看。

### 6.2 大文件（> 20MB）

不要把大文件直接提交到 Git。建议：

1. 在 GitHub 仓库的 **Releases** 上传文件。
2. 在 `src/data/downloads.ts` 里把 `file` 写成 Release 的下载地址。
3. 在 `description` 里说明版本和适用平台。

### 6.3 计算 SHA256（可选）

```bash
shasum -a 256 public/downloads/your-file.zip
```

把结果填到 `sha256` 字段，页面会展示。

## 7. 修改个人信息和导航

站点身份、描述与导航在 `src/data/site.ts`，首页介绍在 `src/data/home.ts`，经历在 `src/components/pages/AboutPage.astro`。

## 8. 中英双语与主题

### 8.1 语言

- 中文默认在根路径：`/`、`/work/`、`/writing/`。
- 英文在 `/en/` 下：`/en/`、`/en/work/`、`/en/writing/`。
- Header 右上角的 `EN / 中文` 用于切换，切换时会尽量保留当前页面。
- 系列页会在中英系列名之间映射；标签页沿用原始标签路径，只翻译显示名。
- 文章的英文页目前提供英文标题、摘要、分类、系列和站点导航，正文仍为中文，并在正文前显示说明。**英文正文全文翻译已记为 P2 待做事项，暂时搁置**；恢复时按篇翻译，并在 `/en/writing/<slug>/` 替换中文正文。

英文内容字段：

```yaml
titleEn: English title
descriptionEn: English summary
categoryEn: Frontend Engineering
seriesEn: Frontend Fundamentals
```

项目案例的英文正文位于 `src/content/projects-en/`，文件名与中文项目保持一致，例如 `webgl-digital-earth-engine.mdx`。新增英文项目时复制一个文件并翻译正文即可。

界面文案在 `src/i18n/ui.ts`，语言路径工具在 `src/i18n/utils.ts`，标签翻译在 `src/i18n/tags.ts`。

### 8.2 主题

首次访问默认日间，切换后写入 localStorage 的 wangkang-theme。配色见 src/styles/studio.css。

### 8.3 检查两种模式

```bash
bun run check
bun run build
bun run check:links
```

手动检查：

- 中文 / 英文各看一遍首页、文章、项目、下载、Lab、关于
- 日间 / 夜间各看一遍，重点看卡片、表格、标签、按钮、代码块
- 移动端 390px 下检查 Header 是否溢出
- 搜索在中文页只返回中文条目，在英文页只返回英文条目

## 9. 分享图片

文章分类图片由 `src/utils/og.ts` 管理。

## 10. 首页工作台

组件为 `src/components/Desk.astro`，交互与着色器在 src/scripts 下的 desk.js、desk.vert 和 desk.frag，静态资源在 public/studio。

## 11. 站内搜索

- 搜索数据由 `src/pages/search.json.ts` 在构建时生成（静态 JSON，中英双语条目）。
- 前端搜索组件在 `src/components/SearchDialog.astro`，会按当前页面语言过滤结果。
- 支持 `⌘K` / `Ctrl+K` 打开，输入标题、摘要、标签过滤。
- 新增文章后无需手动维护索引，构建会自动更新；记得补 `titleEn` / `descriptionEn`，否则英文搜索会回退到中文。

## 12. 构建与部署

### 12.1 本地构建检查

```bash
bun run check
bun run build
bun run check:links
bun run preview
```

构建产物在 `dist/`。

### 12.2 部署结构

当前采用「源码分支 + 部署产物分支」的方式：

| 分支 | 用途 |
|---|---|
| `astro` | Astro 源码、内容、脚本（日常只改这里） |
| `main` | 构建后的静态站点，由 GitHub Actions 自动发布 |
| `legacy-jekyll` | 旧 Jekyll 站点备份，用于回滚 |

GitHub Pages 设置保持：

- **Settings → Pages → Build and deployment → Source**：**Deploy from a branch**
- 分支：`main` / `(root)`

`.github/workflows/publish.yml` 会在推送到 `astro` 后：

1. `bun install --frozen-lockfile`
2. `bun run check`
3. `bun run build`
4. `bun run check:links`
5. 把 `dist/` 强制发布到 `main`（orphan commit）

发布成功后访问 <https://yieryi.github.io> 验证。

> 注意：`main` 是构建产物，不要直接在 `main` 上改源码。所有内容修改都提交到 `astro`。

### 12.3 日常发布

```bash
git checkout astro
# 修改内容
bun run check
bun run build
bun run check:links
git add -A
git commit -m "content: ..."
git push origin astro
```

推送后 GitHub Actions 会自动发布到 `main`。也可以在 Actions 页面手动运行 `Publish to main`（`workflow_dispatch`）。

### 12.4 手动兜底发布

如果 Actions 不可用，可以在本地构建后手动发布：

```bash
bun run build
rm -rf /tmp/wk-deploy
mkdir -p /tmp/wk-deploy
cp -R dist/. /tmp/wk-deploy/
cd /tmp/wk-deploy
git init
git checkout -b main
git add -A
git -c user.name="yieryi" -c user.email="yieryi@users.noreply.github.com" commit -m "deploy: manual"
git remote add origin git@github.com:yieryi/yieryi.github.com.git
git push --force origin main
```

### 12.5 回滚

旧 Jekyll 站备份在 `legacy-jekyll` 分支：

```bash
git push --force origin legacy-jekyll:main
```

GitHub Pages 会重新发布旧站。也可以在 Pages 设置里把 Source 临时指向 `legacy-jekyll` 分支。

如果只是新站某个改动有问题，优先在 `astro` 上 revert 对应 commit，再推送触发重新发布。

## 13. 常见问题

### Q1：新增文章后列表没有出现？

- 检查 `draft` 是否为 `true`
- 检查 `date` 是否是未来日期
- 运行 `bun run check` 看 frontmatter 是否报错

### Q2：图片 404？

- 确认文件在 `public/assets/images/...`
- 正文路径以 `/assets/...` 开头，不要写 `../`
- 注意大小写，Linux 构建区分大小写

### Q3：构建报 `content collection` 错误？

- 检查 frontmatter 字段类型，尤其是 `tags` 必须是数组
- 日期写成 `YYYY-MM-DD`
- 运行 `bun run check` 查看具体文件

### Q4：3D 首屏不显示？

- 检查浏览器是否禁用 WebGL
- 检查控制台是否有 WebGL 或着色器错误
- 页面本身有静态兜底，不影响阅读
- 本地 `bun run dev` 下如果热更新异常，重启 dev server

### Q5：旧文章链接 404？

- 在文章 frontmatter 增加 `legacy` 字段（会自动生成跳转页）
- 或者把特殊路径补到 `src/data/legacy.ts`
- 重新构建后会生成跳转页

### Q6：下载文件很大，构建很慢？

- 把文件移到 GitHub Releases
- `public/downloads/` 只保留小文件

## 14. 维护节奏

- **每次发文**：`bun run check` + 本地预览
- **每月**：`bun update` 检查依赖，跑一次构建
- **每季度**：检查失效链接、更新 About/项目
- **每年**：回顾设计 tokens，必要时做一次视觉微调

## 15. 文档更新约定

改动以下内容时，请同步更新本文件：

- 新增/删除内容类型
- 新增/修改脚本命令
- 目录结构变化
- 部署方式变化
- 3D / 搜索 / 下载的实现方式变化

改动完成后，在 `docs/REFACTOR_PLAN.md` 勾选对应阶段。

## 16. 更新记录

| 日期 | 变更 |
|---|---|
| 2026-11-11 | 初版：本地开发、文章/项目/下载维护、3D/搜索说明、部署与回滚 |
| 2026-11-11 | 补充内部链接检查、分类 OG 图、Manifest 与 Lighthouse 结果 |
| 2026-11-11 | 增加中英双语、语言切换、日夜主题与主题化 3D 场景说明 |
| 2026-11-11 | 英文正文全文翻译标记为 P2 搁置事项 |
| 2026-11-12 | 主 IP 改为萧安（WANGKANG 辅助）；移除简历模块与详细履历/时间线；项目案例匿名化；保留当前角色、邮箱和微信用于合作联系 |
