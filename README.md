# chuanontree／舛木 — 作品集網站

https://chuanontree.github.io/wuweichieh/

- `site/`：網站原始碼（Astro）。每件作品是一個 Markdown 檔，在 `site/src/content/works/`。
- repo 根目錄：建置好的靜態網站，由 GitHub Pages 發佈。
- `docs/decisions.md`：改版時的判斷紀錄。

## 更新作品
1. 在 `site/src/content/works/` 新增或修改 `.md`，圖片放在 `site/src/assets/works/<作品>/`。
2. 推送到 main。GitHub Actions（`build.yml`）會自動建置並更新網站。

本機預覽：`cd site && npm install && npm run dev`。
舊版網站保存在分支 `archive/v1`，以及 tag `v1-archive`。
