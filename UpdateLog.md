## Unreleased

- **编辑器 MD 源码 / 效果预览切换与表格格式编辑**：
  - 归档（文章）、杂谈与关于页编辑器顶部新增 **富文本 / MD 源码 / 效果预览** 视图切换（MD 源码支持一键开启左右分栏实时预览、Tab 缩进与快捷插入 GFM 表格模板）；新增 `/api/render-markdown` 复用与展示站一致的 `renderMarkdown` 引擎。
  - 后端 `/api/drafts/get` 返回原始 `rawMarkdown`，新增 `/api/drafts/convert` 统一双向转换；在 MD 源码/预览模式下保存草稿或发布时走 `contentFormat: "markdown"` 无损直出，完整保留 GFM 表格列对齐（`:---:` / `---:`）与原格式。
  - 富文本工具栏新增「插入 3×3 表格」按钮及表格内上下文操作条（增删行/列、切换表头、删表）。
- **迁移目录 `.next` 缓存自愈与 R2 文件名规范**：`launcher.py` 与 `XHBlogs/scripts/build-static.mjs` 启动/构建前校验 `.next/.workspace-root`，检测到项目路径变更自动清理失效 Turbopack 缓存；`picbed.py` 上传文件名规范为纯 ASCII 避免中文截图名触发预加载头 `ByteString` 警告。
- **跨机拉取依赖自愈**：`sync.py`（「本地同步」）与 `deploy-static-site-remote.py` 自动检测 `package.json` / `package-lock.json` 更新并触发 `npm ci`（并修复 Windows 下流式调用 `npm.cmd` 的 `shell` 参数），避免拉取新增前端依赖后构建报 `Module not found`。

- **控制台「同步 Blog」拆分与增量上传优化**：
  - 将操作栏原「同步 Blog」拆分为 **本地同步**（原位：镜像到 `XHBlogs` + 本地静态打包生成 `out/`）与 **远程上传**（位于本地同步与 `git commit message` 输入框之间：`--skip-build` 跳过打包直接增量上传远端主机），新增 `/api/sync/sync-local-build` 与 `/api/sync/upload-remote` 接口（兼容 Linux 与 Windows）。
  - `scripts/deploy-static-site-remote.sh` 与 `scripts/deploy-static-site-remote.py` 的 `rsync` 参数由 `-az` 改为 `-azc`（按文件内容校验和比对），避免每次打包刷新 `mtime` 导致未改动的大静态资源重复传输；远端目录、域名与端口抽离到 git 忽略的 `scripts/deploy.local.env`（仓库提供 `.example` 模板）。
- **Markdown 中文标点加粗/斜体修复**：`XHBlogs` 与 `my-blog-manager` 的 `renderMarkdown.mjs` 接入 `remark-cjk-friendly` 及混合英文+中文弯引号加粗兜底插件（仅作用于纯文本节点，不影响代码与公式），修复 `**“需求”**有**“欲望”**`、`ai**“自己来选择”**` 等紧邻中文标点时露出 `**` 或错位加粗的问题；控制台编辑器 `RichTextEditor.tsx` 接入 `markdown-it-cjk-friendly` 以修复粘贴 Markdown 时的解析；补充 `renderMarkdown.test.mjs` 单元测试。
- **Windows + Linux 跨平台适配**：
  - 部署脚本 `scripts/deploy-static-site-remote.sh` 与 `scripts/deploy-static-site-remote.py` 从本机 `scripts/hosts.conf`（git 忽略，仓库提供 `hosts.conf.example`）读取 SSH 主机别名（Linux 走 `rsync`，Windows 走 SHA256 增量 `tar-over-ssh`）。
  - `picbed.py` 从本机 `~/.config/r2.env`（或 `R2_ENV_PATH` 环境变量）读取 Cloudflare R2 图床配置。
  - `deploy_config.json` 改用相对路径 `../XHBlogs`；`launcher.py`、`deploy.py`、`sync.py`（含 `taskkill` 取消与锁等待）、`build-static.mjs`（直接调用本地 Next.js CLI + 中断自愈 `.static-park` / `.next/lock`）适配 Windows 与 Linux。
- **归档排版**：去掉「中枢链路」与视图切换滑块，仅保留矩阵网格；标签栏占满玻璃框。
- **项目链接类型**：`githubUrl` 重命名为通用 `url`；新增 `linkType: github | pan`；网盘用原图轮廓 `pan-drive.png` mask 图标（不反相）；控制台可切换类型。
- **控制台杂谈列表**：去掉瀑布流 / 进出场动画与卡片 `backdrop-blur`，改回 grid + 实色卡，避免 WebKit 显示不全；展示站动画保留。
- **杂谈动画 / 首页简介**：杂谈列表恢复 CSS columns 瀑布流、玻璃卡片与 framer-motion 进出场（仍不包 PageTransition）；首页自我介绍去掉 `max-w-md`、加 `whitespace-pre-line` 以撑满并显示换行。
- **返回上一级**：文章 / 杂谈详情固定回到归档、杂谈列表（不再 `history.back`）；项目与友链页去掉该按钮；移动端悬浮返回仅在详情页出现。
- **内置静态部署脚本**：静态增量部署脚本内置于 monorepo `scripts/` 目录，控制台 `sync.py` 默认调用此处。
- **正文 TOC / 外链**：`rehype-slug` 为标题生成 GFM ID，目录锚点可跳转；http(s) 外链新标签打开（`noopener noreferrer`）；侧栏 TOC 保留渲染 ID 不再覆盖。
- **纯静态导出模式**：公网默认以 `STATIC_EXPORT=1` 导出纯静态 `out/`，通过增量同步 + 远端原子切换上线。
- **说说退役**：删除 `moments/` 数据、`app/moments`、About 动态聚合、CMS `/api/moments` 与 sync 目录；编辑器与展示站均不可再访问。
- **杂谈展示**：列表改为 CSS grid、卡片去 `backdrop-blur`；`/chatter` 去掉 PageTransition；去掉全局 `backdrop-blur` 永久 `will-change`，修复编辑器 WebKit 下悬停才显示。
- **Markdown 公式**：CMS 保存时保护 `$...$` / `$$...$$`，避免下标 `_` 被转义；管理端详情复用 `renderMarkdown`；杂谈列表与归档卡片用纯文本摘要（公式显示为 `[公式]`）。
- **详情标签标题**：文章 / 杂谈详情页 `generateMetadata`，浏览器标签显示「篇名 | 站点名」。
- **控制台窗口**：启动默认最大化；顶栏绿色按钮改为真正 maximize（不再 toggle 全屏）。
- **保存转换**：HTML→MD 时先保护 `<code>`/`<pre>` 再识别公式，避免 `$ git` / `<code>$</code>` 被误当 KaTeX 撕坏表格。
- **控制台上线**：去掉 GitHub/Vercel 双轨 UI；操作栏支持本地同步打包、远程增量上传与 monorepo **git推送**；支持桌面/开始菜单「XHBlogs 控制台」快捷方式。
- **图床**：设置 → 图库支持 R2 **批量上传**；编辑器图床工作台仍单张上传。
- **详情页**：控制台去掉 `MusicProvider` 后，文章/杂谈详情移除 `SidebarLyric`，避免 `useMusic` 崩溃。
- 支持 Debian 自托管：`XHBlogs` 启用 Next.js `standalone`，新增 `deploy/` 构建与 rsync 脚本、systemd/nginx 模板与技术文档；根 README 增加自托管入口。推荐在 Linux 机构建，服务器只运行 Node + nginx（443/80 → `127.0.0.1:3000`）。**注意**：`deploy/` 为 Node standalone **备选**路径；本 fork 生产默认以纯静态导出为准。

## 0.4.5 - 2026-11-11

- 基于 Kai0809v 的 PR #30 加入大肥鱼，与煤球二选一。支持拖动、调整大小、点击动画、复用已有的手动聊天，以及可选的浏览器本地待办和固定台词。改用透明画布，避免切换动画时偶发白框。
- 采纳 Lumid0uce 的 PR #32 中的 Markdown 净化，覆盖文章、杂谈详情和关于页，保留表格、代码高亮、公式、脚注与站内锚点。Gitalk 保持原样。
- 0.4.4 升级模拟中，文章、友链、个人配置和图片等 63 个已有文件逐字节保持一致。

## 0.4.4 - 2026-11-09

- 补齐旧版更新器遗漏的每日选刊模块，保留文章、友链、个性化配置、图片和已有选刊数据。更新器固定从官方仓库取程序文件，不改动用户的 Git 分支、索引和远程配置。
- 修复 `Start.bat` 的 Python 版本检测与失败退出码。启动失败时保留窗口，进入启动程序后的诊断信息写入 `my-blog-manager/startup.log`。
- 源码版控制台启动时使用当前代码，不会误启动以前留下的独立构建。

## 0.4.1 - 2026-10-23

- 基于 0.4.0，合并 pr-review 的两个原作者提交及维护者兼容性修复，保留原始历史与署名。
- PR #25：壁纸分组创建、命名、删除、切换和组内图片管理；激活空组不回退旧列表，字符串感知配置解析保留特殊字符，兼容旧配置字段。
- PR #15：表格支持与 HTML 加载；正文保留 Markdown 转义与删除线，代码块保留语言、缩进、空行、字面 `<br>` 和嵌套围栏；目录不收录围栏内示例标题。
- 贡献致谢：原 Git 提交署名 Kai（#25）、ILoveFurina（#15）。功能与维护者修复共同纳入，未用旧分支整体覆盖选刊功能。
- 启动器在导入后台前统一私有数据根目录，兼容打包模式的真实程序目录与网页代理寻址。
- 合并后重新检查选刊、动态端口、私有数据隔离、原文章往返及背景组件；全量类型问题沿用原工程已知限制。
- 最终组合版本：39 项选刊/整合检查及 11 项 PR 后端回归通过，共 50 项；实际背景与编辑器组件验证、前后台生产构建、新模块定向类型检查及真实后台/生产代理/客户端联调通过。

## 0.4.0 - 2026-10-23

- 每日选刊整合进原设置侧栏；默认关闭、不绑定专业、无作者个人期刊。
- 展示与选题配置、栏目、草稿、封面、阅读预览、人工审核、本地发布/撤下。
- Agent 独立授权、关闭与撤销、幂等提交、回执、人工内容保护、操作记录。
- JSON 四步连接引导、配套 Python 客户端和可复制的 Codex 指令；不自动建立任务或调用模型。
- 与原 CMS 共用启动与动态端口，按网站隔离私有配置、草稿及授权；未配置路径时提供提示。
- 新安装空内容正常工作，第一期可发布；首次启用保留已有公开选题配置。
- 更新器保留个人数据、已有图片和私有目录，补齐缺失模块数据；备份程序替换并阻止覆盖未保存程序修改。
- 前后台生产构建通过；配置 11 项、编辑发布 16 项、HTTP/客户端 5 项、正式整合 7 项检查通过。项目原有全量类型问题不在本次清理范围，新增模块另做定向检查。
- 本地发布仅写所选网站目录，线上部署仍使用原有流程；电脑和后台需运行，DSH 暂未接入。

## 更新日志 (版本0.2.1~版本0.2.3)

#### 1. 优化在移动端显示卡顿情况

> 调整在移动端显示特效，减轻移动端卡顿情况

#### 2. 增加各个页面对移动端适配

> 实现首页、杂谈、归档等页面的移动端适配，增加移动端导航栏。

#### 3. 关于新增动态

> 可以看到提交记录

#### 4. 友链介绍可修改

> 现在你可以在控制台中编辑可复制信息了

#### 5. 存在的几个bug修复

> Start.dat闪退，标题无法修改问题已修复

#### 6. 更新博客源码

> 实现更新源码

## 更新日志 (版本0.1.1)

#### 1. 标题页与图标更新

> 实现自定义网页标题和图标按钮，详细见设置中的个人名片设置

#### 2. 文章支持Latex格式

> 实现Latex格式公式显示，具体使用如
>
> 输入公式如 $ E = mc^2 $ 下划线需使用转义符"\\_"。
>
> 此处感谢同学支持更新Latex公式显示 @inWunsch

#### 3. 评论系统bug修复

> 修复评论系统无法正常获取bug

#### 4. siteconfig设置新增

> 新增faviconUrl、navTitle等多项，更新同步拉取代码时请注意保存之前信息！！

#### 5. 环境变量

> 所需环境变量增多，请注意！
