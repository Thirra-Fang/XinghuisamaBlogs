# XHBlogs（公网站点）

本目录是面向访客的 Next.js 博客前端。本地写作与同步请使用同级仓库中的 `my-blog-manager` 控制台。

## 本 fork 生产部署（优先）

本 fork 生产默认走 **纯静态导出**，不是本目录 `deploy/` 的 Node standalone：

```bash
STATIC_EXPORT=1   # 由 npm run build:static / 脚本设置
npm run build:static   # 产物 out/
# 先按 ../scripts/*.example 在本机准备 hosts.conf 与 deploy.local.env（均被 git 忽略），再运行：
#   ../scripts/deploy-static-site-remote.sh --yes   # Linux (rsync -azc)
#   python ../scripts/deploy-static-site-remote.py --yes  # Windows / 跨平台 (SHA256 增量)
# 将 out/ 增量同步到各机静态站点目录（staging 后原子切换）
```

部署脚本在 **[`../scripts/deploy-static-site-remote.sh`](../scripts/deploy-static-site-remote.sh)** / **[`deploy-static-site-remote.py`](../scripts/deploy-static-site-remote.py)**。

改本站或控制台行为时，请同步更新仓库根 `README.md` fork 表与 `UpdateLog.md`。

杂谈列表为本站瀑布流动画；控制台侧故意用 grid 实色卡。归档 `/timeline` 仅矩阵网格（无中枢链路 / 视图切换）。项目数据为 `url` + `linkType`（`github` | `pan`），网盘图标见 `public/icons/pan-drive.png`。

## 本地开发

需要 Node.js **≥ 20.9**。

```bash
npm ci
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 其它生产路径（备选）

- **Vercel**：将本目录作为 Next.js 项目导入（见仓库根目录 README 上游说明）。
- **Node 自托管（Debian 等）**：`output: 'standalone'`，在 Linux 构建机打包后 rsync 到服务器。步骤见 **[deploy/README.md](deploy/README.md)**（备选；与默认纯静态导出路径不同）。

```bash
# 仅在刻意使用 Node standalone 时
./deploy/build-release.sh
./deploy/rsync-deploy.sh user@your-debian-host
```

请勿将 Windows 下的 `node_modules` 拷贝到 Linux。本 fork 已退役说说（`moments`）。

## 相关文档

- 仓库总览与控制台：[`../README.md`](../README.md)
- 静态上线脚本：[`../scripts/deploy-static-site-remote.sh`](../scripts/deploy-static-site-remote.sh) / [`deploy-static-site-remote.py`](../scripts/deploy-static-site-remote.py)
- Node 自托管备选：[`deploy/README.md`](deploy/README.md)
- 环境变量示例：[`.env.production.example`](.env.production.example)
