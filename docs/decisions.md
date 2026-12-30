# 改版決策紀錄

這份紀錄說明 2026 年底改版時自行判斷的事項，依主題整理。

## 版本與部署
- 舊版保存：舊版 main（9dfb5a3）已推送為分支 `archive/v1`。這個工作環境不允許直接推送 tag，所以 `v1-archive` 這個 tag 改由 GitHub Actions 工作流程（`.github/workflows/build.yml`）在第一次執行時，於 9dfb5a3 建立。
- 部署方式：GitHub Pages 目前設定為「從 main 分支根目錄發佈」，而這個環境無法用 API 改成 Actions 來源。因此：
  - 原始碼放在 `site/`（Astro）。
  - 建置後的靜態檔放在 repo 根目錄。
  - `site/` 有變動時，`build.yml` 會自動重新建置，並把結果提交回根目錄。
  - 之後如果把 Pages 來源改為 GitHub Actions，可改用 `actions/deploy-pages`。
- 已移除：舊的單頁 `index.html`、`assets/`、`add-accessories.yml`、`fix-video4.yml`、`fix_video4.py`。
- 已保留：`swile-guide-worker/` 與 `wrangler.jsonc`。這是獨立的 Cloudflare Worker，網站不再呼叫它，但它不屬於網站本身，所以不刪。
- 轉址用的公開 repo `chuanontree.github.io` 沒有建立：這個環境只能建立私人 repo，需要本人在 GitHub 上建立。

## 內容
- 作品論述、簡介、圖說全部取自原網站、雲端「作品資料表」與「展歷與獲獎紀錄.docx」的原文，只做節選。作品資料表中的售價欄位一律不讀入網站。
- Bonny&Read 獎項：展歷檔寫「銀獎」，舊網站寫「亞軍」。CV 依指示以展歷檔為準，寫「銀獎」；作品頁論述是原文，保留「亞軍」。
- 2023 年兩檔凌華科技文化走廊個展（Univase、FLOW-ER）分別掛在《瓶形宇宙 UniVase》與《FLOW-ER 1st Exhibition》作品頁，依據是展名與作品名相同。
- 「回返 設計聯展」只出現在 CV，不列在《系統：不在此處》頁面。
- 《系統：不在此處》各件名稱（No. Here／No. Future／No. Past／No. Mix i & ii／UNTITLED／蝠身尾蠍／L.W.C）取自雲端檔名與原網站標示。花園廢墟場景那張是合成圖，標「情境模擬」。
- 《草字擺》的情境合成圖標「情境模擬」；《蜂窩性組織言》的所有圖片都標「3D 模擬圖」。
- 舊網站列的 Facebook 未在提示中提到，只保留 Instagram 與 Email。電話、生日已移除。
- 媒體報導：
  - 非池中藝術網（2026-09-02）：已實際讀取頁面，確認標題提到武威桀。
  - 典藏 ARTouch（2026-08-04）：網站擋自動讀取，改用搜尋摘要確認是武威桀的專訪；日期取自論文參考資料。
- 無標題飾品只標「戒指 01」這類「類別＋編號」，不另取名。飾品共 24 張，依造型分為戒指、頸飾、腕飾、其他；模特兒照與宣傳照不用。

## 略過的素材
- 雲端「關係中的逆向行駛」資料夾的照片沒有開放連結權限，無法下載；作品頁改用 YouTube 影片與縮圖。
- 一張戒指照片是 HEIC 格式（無法轉檔），略過。
- 有其他觀眾臉孔的現場照一律不用。

## 技術
- 情感迴路的原始 3D 模型為 37 MB，已減面到約 6 萬面，並預先計算輪廓線（邊界線與夾角大於 30° 的折線），輸出約 630 KB 的二進位檔。蜂窩性組織言約 20 KB。
- 透視 X-RAY 的做法：黑色實體搭配白色邊緣光與白色輪廓線，不加零件標示。three.js 只在按下按鈕時才載入。
- 字型：
  - Inter Tight 與 Noto Sans TC 都取自 Google Fonts（OFL 授權），固定為 400 與 900 兩種字重。
  - 只保留網站用到的字元，輸出為 woff2，放在本站。
  - 新增文字後，執行 `python3 site/scripts/subset-fonts.py <字型資料夾>` 重新產生。
- 圖片原檔最長邊縮到 2000 px 再提交；網站上的 AVIF／WebP 多尺寸版本由 Astro 建置時產生。
