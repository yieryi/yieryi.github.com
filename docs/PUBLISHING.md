# 写文章、发项目与部署 App

使用 Node.js 24 和 Bun。在网站根目录运行 `bun install --frozen-lockfile`，然后用 `bun run dev` 预览。新内容使用小写英文、数字与短横线命名。文件名决定网址，发布后尽量保持稳定。

| 要做什么 | 命令 | 修改位置 |
| --- | --- | --- |
| 写技术文章 | `bun run new:post` | `src/content/blog/<slug>.md` |
| 写项目案例 | `bun run new:project` | `src/content/projects/<slug>.mdx` |
| 登记在线应用 | `bun run new:app` | `src/content/apps/<name>.yaml` |
| 发布一段 GLSL | `bun run new:app --shader` | YAML 和 `src/shaders/<name>.frag` |
| 导入前端构建结果 | 见下文 | `app-bundles/<name>/` 和 YAML |

三个 new 命令都默认创建草稿。完成后把文件中的 `draft` 改为 `false`，保存即可预览。只在本地改为 false 不会触发上线。草稿会从列表、搜索及自动生成的页面中移除。独立 Astro 页面、外部地址和 public 下的资源仍能直接访问。草稿和导入的源文件如提交到公开仓库也会公开。

## 文章

```sh
bun run new:post --title "本地部署视觉模型" --slug local-vision --category AI --tags "视觉模型,推理" --series "模型部署" --description "记录一次显存优化"
```

正文用 Markdown。图片可放在 `public/images/local-vision/`，正文写 `![显存变化](/images/local-vision/memory.webp)`。日期决定首页最近文章顺序。分类、标签、系列、RSS 和搜索随构建更新。英文可补 titleEn、descriptionEn、categoryEn、seriesEn，同系列文章保持译名一致，正文共用。

## 项目案例

```sh
bun run new:project --title "地图助手" --slug map-agent --summary "用自然语言查询空间数据" --stack "TypeScript,PostGIS" --category AI --cover /images/map-agent.webp --order 1 --featured true --url /apps/map-agent/
```

正文适合写背景、技术决策、效果和复盘。可填 github 和 url，分别用于源码和在线体验。没有演示就省略 url。封面可用 engine、gis、map、data、站内路径或 HTTPS 地址。英文全文放在同名的 `src/content/projects-en/<slug>.mdx`。未提供时沿用中文正文，也可只补 titleEn 和 summaryEn。

## 已有线上地址

```sh
bun run new:app --name vision-demo --title "图像识别" --description "上传图片查看分类" --url https://example.org/vision/ --tags "CV,ONNX" --category AI
```

把示例地址换成实际地址。依赖 Python、GPU 或密钥的服务保留在独立服务器，本站只登记入口。也可以登记站内已有页面，参考 [desk.yaml](../src/content/apps/desk.yaml)。urlEn 可指向另一个英文页面。

## 独立静态应用

更新现有的镜途时请先看[维护手册](OPERATIONS.md)。仅允许发布生产包，不上传模拟器源码和源码映射。导入命令检查目录结构，不能判断每个文件是否适合公开。

先在应用工程构建，确保产物根目录有 index.html。以 Vite 为例，把 base 设置为 `'/apps/shader-playground/'` 或 `'./'`，单页应用建议用哈希路由。回到网站根目录执行

```sh
bun run import:app --name shader-playground --source ../shader-playground/dist
```

第一次直接导入会创建 **draft 为 false** 的 YAML。编辑标题、简介和封面后打开 `/apps/shader-playground/` 检查。想先隐藏可先用同名 new:app 创建草稿，不填 url。后续更新执行

```sh
bun run import:app --name shader-playground --source ../shader-playground/dist --replace
```

更新会整体替换同名产物目录，保留原有 YAML 和草稿状态。仅导入自己信任的可公开静态文件，检查密钥、源码映射及敏感数据。隐藏文件、软链接、node_modules 不支持。开发服务器直接读取登记的产物，生产构建只复制已发布的应用。把 YAML 和 app-bundles 对应目录一起提交，避免直接修改 dist。不要在 public/apps 下放同名目录。

## Shader 实验

```sh
bun run new:app --shader --name ripple --title "涟漪" --description "移动指针调整波心"
```

编辑 `src/shaders/ripple.frag`，使用 WebGL 1 片元着色器。u_time 为播放秒数，u_resolution 为画布像素尺寸，u_mouse 为左下角原点的归一化坐标。设为发布后查看 `/lab/shaders/ripple/` 和 `/en/lab/shaders/ripple/`。可参考 [流动等高线](../src/shaders/contours.frag)。shader 和 url 二选一。构建不编译 GLSL，需在浏览器查看效果。

## 首页与列表

项目案例和 App 共用首页的三个名额，设置 featured 为 true 后按 order 从小到大排序。数字相同时按文件名排序。文章按日期显示最近三篇。数量、自我介绍和探索方向在 [home.ts](../src/data/home.ts) 调整。已发布 App 自动进入项目页、实验室和站内搜索。配置示例

```yaml
title: 地图助手
titleEn: Map assistant
description: 用自然语言查询空间数据。
descriptionEn: Query spatial data in natural language.
category: 空间智能
categoryEn: Spatial AI
tags: [GIS, Agent]
url: /apps/map-agent/
cover: /studio/map.webp
status: beta
featured: true
order: 2
draft: false
```

status 支持 stable、beta、experimental。封面推荐横图。案例和可运行的 App 可以同时登记，建议只让其中一个进入首页。

## 验证与上线

1. 运行 `bun run verify` 完成类型检查、构建和站内链接检查。使用 `bun run preview` 检查交互、外链和应用资源。脚本无法检测运行时请求和服务端响应。
2. 修改维护脚本后按[内容测试说明](DEVELOPMENT.md#内容测试)验证新增内容、草稿隐藏、英文回退和应用更新。当前测试脚本的临时副本漏拷了镜途产物，指南提供了临时验证办法。
3. 将已检查的修改合入并推送到源码分支 `astro`。现有 [发布工作流](../.github/workflows/publish.yml) 验证后把 dist 发布到 main。开发分支不会自动上线。

可选的跨仓库同步需要先将本站改动合入 astro。将 [同步模板](./sync-app.yml.example) 复制到自己信任的应用仓库的 .github/workflows/sync-app.yml，调整 APP_NAME、构建命令和产物路径。在应用仓库配置 SITE_WRITE_TOKEN，仅授予这个网站仓库的 Contents 读写权限。手动运行该工作流会将产物同步到网站 astro 分支并触发发布，首次导入默认公开。按需增加仅限受信分支的 push 触发器。无需跨仓库同步时不必配置令牌。
