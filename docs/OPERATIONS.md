# 维护、部署与回滚

[线上站点](https://yieryi.github.io/) · [源码](https://github.com/yieryi/yieryi.github.com/tree/astro) · [工作流记录](https://github.com/yieryi/yieryi.github.com/actions) · [发布工作流](../.github/workflows/publish.yml)

## 选择交付范围

| 目标 | 操作 | 影响 |
| --- | --- | --- |
| 本地看效果 | `bun run dev` 或构建后 `bun run preview` | 不改远端 |
| 多人评审 | 从最新 origin/astro 建任务分支，推送同名分支，PR 目标选 astro | 当前工作流不会因普通任务分支的 push 上线 |
| 正式更新 | 合并到 astro 或在确认发布范围后推送 astro | 每次 push 都会重建，包括只改文档 |
| 恢复已知版本 | 在 astro 创建撤销提交并按正常流程重新发布 | 保留源码历史，避免覆盖其他人的后续工作 |

## 日常上线

1. 执行 `git fetch origin astro`、`git status -sb`、`git log --oneline origin/astro..HEAD`。确认工作区归属、远端和待发布范围。远端有新提交时先整合，重新验证。不要从过时的设计分支直接覆盖线上。
2. 执行 `bun run verify` 和 `git diff --check`。按任务检查双语页面、主题、移动端或运行资源。修改维护脚本时再做[内容测试](DEVELOPMENT.md#内容测试)。
3. 指定文件暂存，查看 `git diff --cached --name-status`、`git diff --cached --stat` 与 `git diff --cached --check`。如有第三方压缩产物，单独审查来源和文件清单。提交后记录 `git rev-parse HEAD`。只在已确认的 astro 分支执行 `git push origin astro`，评审分支按 PR 流程合并。
4. 在 Actions 找到与本次源码 SHA 匹配的 **Publish to main**。工作流安装 Node.js 24 和 Bun，冻结锁文件安装依赖，再做类型检查、构建和站内链接检查。成功后将 dist 写入 main 的独立提交，提交说明包含源码 SHA。main 的历史会被重建，长期回溯使用 astro。
5. 等待对应 main 提交的 **pages build and deployment** 完成。Pages 设置为从 main 根目录发布。连续推送可能取消较早的构建，检查最后一次实际发布的版本。
6. 打开正式地址，核对本次变更的独特文字、入口与资源。文档只在源码分支可见，核对远程文档和提交即可。记录已验证内容，未执行的浏览器操作不要写成已通过。

## 镜途更新示例

[正式应用](https://yieryi.github.io/apps/roadview/) · [入口配置](../src/content/apps/roadview.yaml) · [首发记录](https://github.com/yieryi/yieryi.github.com/commit/0fe6c89)

镜途由独立工程维护。本站保留入口配置和可运行产物。首发使用模拟器提交 `d0d2556`，包括 HTML、压缩 JS/CSS 和 10 份 XODR 道路数据。以后版本的资源数量与散列文件名可能变化。

1. 只调整介绍、类别、排序或封面时，改 YAML 即可。当前 `featured: false`，项目、实验室和搜索提供入口，首页保留原有三个项目。
2. 更新程序时，在独立工程测试并生成生产包。首发工程使用 Vite，部署基路径为 `/apps/roadview/`。检查读取初始直道及切换场景的两处 fetch。旧版写死的 `/roads/` 需要在构建时适配到 `/apps/roadview/roads/`，单改 Vite base 不能改写普通字符串。优先从应用端基路径拼接，或在本地构建时转换。
3. 只接受准备公开的生产包。检查所有文件、注释和内联数据，排除原工程、TS/TSX、未压缩开发脚本、测试、配置、凭据、.map、sourceMappingURL 和 sourcesContent。检查 Vite 的 public 复制内容。浏览器可以下载运行所需的 JS 和道路数据，压缩不提供保密。没有合适的产物时保留现有版本。
4. 在网站根目录运行下列命令。将示例路径改成已核验的发布目录。替换操作会整体更新目标目录，并保留原有 YAML。

```sh
bundle="../roadview/dist"
find "$bundle" -type f | sort
bun run import:app --name roadview --source "$bundle" --replace
bun run verify
diff -qr "$bundle" dist/apps/roadview
git status --short --untracked-files=all -- app-bundles/roadview src/content/apps/roadview.yaml
```

5. 在预览服务直接访问 `/apps/roadview/` 并刷新。查看网络面板中的 JS、CSS、straight.xodr 和切换道路后的请求。观察镜面与地图同步，试一次训练和回退。检查中英文项目、实验室与搜索均能进入同一应用。发布后在正式域名复查。
6. 只暂存网站的 `app-bundles/roadview/` 与发生变更的入口配置，确认旧散列资源已删除、新文件未被忽略。不要把独立工程加入网站仓库。跨仓库同步模板需要另行配置和授权，使用前仍要在产物上传前做源码排除检查。

## 排障与恢复

| 现象 | 优先检查 |
| --- | --- |
| 新项目没进首页 | 中文原文或 YAML 的 draft、featured、order 和首页数量，确认未被排到第四名以后 |
| 新文章没出现 | 检查 draft、slug、构建日志与实际浏览的语言。日期只影响排序 |
| 应用白屏或道路为空 | 直接访问资源，检查返回内容是否是错误页，区分 base、JS 绝对路径与大小写问题 |
| 构建找不到应用 | 配置文件名、url、目录、index.html 和 Git 跟踪状态。仅临时测试失败时查看开发指南 |
| 已推送但网站未变 | 查分支、两阶段工作流和 SHA，再查缓存。可用带提交号的查询参数对照，最后复核普通 URL |
| 希望临时隐藏应用 | 对受管理的静态包设 draft 为 true 后重建。已公开的 Git 历史、外部 URL、独立页面和 public 文件仍在 |

构建失败时先看首个失败步骤。环境临时故障可重跑同一任务，代码或内容错误应在源码分支修复。手动触发工作流会发布所选引用，务必核对分支。

线上回归时，先从 astro 历史定位引入故障的提交，用 `git show --stat <SHA>` 核对范围。单一普通提交可用 `git revert <SHA>`，涉及多个功能时只恢复有问题的文件，合并提交先确认父分支。重新执行验证、推送和线上复查。不要向 main 强推旧站。涉及泄露时优先撤销或轮换凭据，并单独处理公开历史与缓存。

## 定期维护

- 每次发布留存源码提交、部署任务、验收 URL 和遗留问题。
- 定期抽查外链、下载校验值、RSS、旧链接和移动端交互。站内链接检查不会访问外部服务。
- 更新依赖时在独立分支核对 package.json 与 bun.lock，冻结安装后运行整站验证，重点复查 MDX、WebGL、静态 App 和中英文路由。
