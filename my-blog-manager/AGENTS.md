<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Fork docs (required)

When changing console UI, settings, picbed, sync, or preview parity with the static site:

1. Update repo root [`README.md`](../README.md) (and `README_en.md`) fork notes if user-facing.
2. Add a bullet under [`UpdateLog.md`](../UpdateLog.md) Unreleased.

Keep manager and `XHBlogs` behavior documented together. No `MusicProvider` / no detail `SidebarLyric` in this fork; R2 batch upload lives under Settings → 图库 (reads `~/.config/r2.env` or `R2_ENV_PATH`). No GitHub/Vercel dual-track UI; **本地同步** = mirror + `build:static`, **远程上传** = `--skip-build` via [`scripts/deploy-static-site-remote.sh`](../scripts/deploy-static-site-remote.sh) / [`deploy-static-site-remote.py`](../scripts/deploy-static-site-remote.py) (reads git-ignored `scripts/hosts.conf` & `scripts/deploy.local.env`); ops **git推送** = monorepo root only. Manager chatter list: grid + solid (no columns/list framer) for WebKit; public site keeps waterfall animation. Archive `/timeline`: matrix grid only (no hub-chain). Projects: `url` + `linkType` (`github` | `pan`), not `githubUrl`.
