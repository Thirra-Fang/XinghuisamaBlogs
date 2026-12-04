<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Fork docs (required)

When changing site features, console parity, picbed, or deploy behavior for this static fork:

1. Update repo root [`README.md`](../README.md) (and `README_en.md`) fork table if user-facing.
2. Add a bullet under [`UpdateLog.md`](../UpdateLog.md) Unreleased.

Do not ship code-only changes that leave those docs stale. Production deploy uses incremental sync of `out/` via monorepo [`scripts/deploy-static-site-remote.sh`](../scripts/deploy-static-site-remote.sh) (Linux/rsync `-azc`) or [`scripts/deploy-static-site-remote.py`](../scripts/deploy-static-site-remote.py) (cross-platform; reads git-ignored `scripts/hosts.conf` & `scripts/deploy.local.env`); the console splits **本地同步** (mirror + `build:static`) and **远程上传** (`--skip-build` deploy). No Vercel dual-track in this fork.

Public chatter list uses columns + glass + framer enter/exit (no `PageTransition` wrapper). Manager chatter list stays grid + solid cards. Archive `/timeline` is matrix-grid only (no hub-chain / view toggle). Projects use `url` + `linkType` (`github` | `pan`).
