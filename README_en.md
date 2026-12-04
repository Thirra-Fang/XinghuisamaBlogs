# XinghuisamaBlogs (this fork)

A glassmorphism personal blog built with Next.js: **XHBlogs** is the public site, **my-blog-manager** is the local console. This repo is a fork/configuration of [heiehiehi/XinghuisamaBlogs](https://github.com/heiehiehi/XinghuisamaBlogs). Production ships as a **static export**.

## Author & license

- **Original author**: XingHuiSama  
- **Upstream**: [heiehiehi/XinghuisamaBlogs](https://github.com/heiehiehi/XinghuisamaBlogs)  
- **License**: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) (attribution, non-commercial)

Keep LICENSE and credit. Keep secrets and local deployment configs (e.g. `~/.config/r2.env`, `scripts/hosts.conf`, `scripts/deploy.local.env`) on your machine only, never in git.

Languages: [中文](README.md) · [English](README_en.md)

---

## This fork vs upstream

| Item | Behavior |
|------|----------|
| Public site | `STATIC_EXPORT=1` → `out/` → monorepo [`scripts/deploy-static-site-remote.sh`](scripts/deploy-static-site-remote.sh) / [`deploy-static-site-remote.py`](scripts/deploy-static-site-remote.py) (atomic swap; reads git-ignored `scripts/hosts.conf` & `scripts/deploy.local.env`, see `.example` templates). **Not** Vercel dual-track |
| Removed | Moments, public music / tree lab / danmaku / Gitalk / pets / AI |
| Chatter | **Public**: CSS columns masonry + glass + framer enter/exit (no `PageTransition`). **Console**: grid + solid cards (WebKit-safe) |
| Archive | Matrix grid only; hub-chain timeline and view toggle removed; tag bar fills the glass strip |
| Projects | `url` + `linkType: github \| pan`; pan icon is original silhouette `public/icons/pan-drive.png` via CSS mask |
| Back button | Post → `/timeline`, chatter detail → `/chatter`; none on projects/friends |
| Profile bio | Newlines honored; fills the card width |
| Markdown | Editor supports **Rich Text / Markdown Source (with optional split preview) / Live Preview** switching with lossless Markdown save & publish; rich-text table row/column controls; `$...$` / `$$...$$` KaTeX math; CJK punctuation bold/italic (`remark-cjk-friendly` + `markdown-it-cjk-friendly`); plain-text excerpts |
| Console | **Local Sync** = mirror `XHBlogs` + local static build (`out/`); **Remote Upload** = `--skip-build` incremental deploy (Linux `rsync -azc` / Windows SHA256); **git push** = monorepo root; R2 picbed (batch upload in Settings → Gallery) |

See [UpdateLog.md](UpdateLog.md). When changing features, update this README and UpdateLog together.

---

## Site surface

Home, timeline/archive (posts, matrix grid only), chatter, projects, friends, photowall, about. No public music widget, moments, comment OAuth, or desktop pets.

---

## Requirements

- **Node.js** ≥ 20.9, **npm**, **Git**  
- **Python** ≥ 3.10 (console)  
- Optional: Cloudflare R2

---

## Local console

```bash
cd my-blog-manager
python run_me.py   # or the desktop “XHBlogs 控制台” shortcut
```

On Windows, `Start.bat` is available. Point **Settings → project path** at sibling `XHBlogs` (no dual-track GitHub/Vercel UI in this fork).

### Publish

1. Edit content; queue ops → **Update local**  
2. **Local Sync** (mirror to `XHBlogs` + static build into `out/`, live log)  
3. **Remote Upload** (`--skip-build` checksum-based incremental upload + atomic swap)  
4. Optional **git push** of the monorepo root (backup only; not go-live)

```bash
# First-time setup: copy templates and fill in your local values (git-ignored)
cp scripts/hosts.conf.example scripts/hosts.conf
cp scripts/deploy.local.env.example scripts/deploy.local.env

cd XHBlogs && npm ci && npm run build:static
cd ../scripts && ./deploy-static-site-remote.sh --yes
```

Picbed: configure `~/.config/r2.env` (or set `R2_ENV_PATH`), then use Settings → Gallery (batch) or the editor upload tool.

---

## Public site dev

```bash
cd XHBlogs
npm ci
npm run dev
```

Static build: `npm run build:static` → `out/`. See [XHBlogs/README.md](XHBlogs/README.md).

---

## Alternate deploys (not production here)

- [`XHBlogs/deploy/`](XHBlogs/deploy/README.md): Node `standalone` + nginx — optional; this fork defaults to pure static export instead.  
- Upstream Vercel dual-track: removed from this fork’s console; follow upstream docs only if you track upstream.

---

## License

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc/4.0/)

CC BY-NC 4.0: share and adapt with attribution for non-commercial use only.
