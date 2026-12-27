# mbti-test 交接紀錄

## 目前狀態（必讀）

- **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**
- **產品名稱**：`16型人格測驗`（英文：`MBTI Quick`，9 人陪審團公投榜 #029）
- **專案路徑**：`C:\projects\webApp\mbti-test`（獨立 Git 儲存庫，分支 `main`，尚無遠端 `origin`）
- **當前版號**：`v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta`）
- **產品分類**：`(C) 可泛化工具`（`webApps` 公開清單不標記 `data-region`）
- **GH 發布規格（供「GH 發布員」使用）**：
  - Repo：`<owner>/mbti-test`（公開、`main` 根目錄 GitHub Pages）
  - 預期正式網址：`https://peterkuo.github.io/mbti-test/`
  - GoatCounter 統計路徑：`/mbti-test/`（端點 `https://taione.goatcounter.com/count`）
  - 英文 About：`Free, no-login 60-question Jungian personality test with 8-function radar chart & 16×16 compatibility matrix. Works offline.`
  - `tools/directory-names.json`：已填妥完整 18 語系名稱並通過驗證。
  - 公開清單建議標記：`Beta`（尚未轉正式版）。

## 施工前查核與適用條件

- 查核日期：`2026-12-26`
- 規範依據：`../webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`design.md`、`languages.md`、`legal.md`、`docs/TASTE.md`
- 授權依據：使用者於本次對話明確授權一次完成實作、自動化測試驗收、本機 Git 首次提交、填妥多語目錄名稱與交接文件（標註待 GH 發布）、登記 Local `catalog.mjs` 並釋放鎖，**禁止執行 `gh repo create` 或修改 `webApps`**。
- 適用條件確認：純前端靜態網頁（零後端、無 40MB+ AI 模型、無 COOP/COEP 需求、零外部執行期 CDN）、全裝置 RWD（桌面 `1280×800` 與手機 `390×844`／橫向 `844×390`）、成果型工具分享鍵置於主頁（R053）、無 Siri 捷徑、有紀錄型 JSON 匯出／匯入備份與 PWA 加入主畫面引導。

## 預覽編號與離線單檔

- `node tools/prepare-preview.mjs` 產出預覽版號 `v001` 與最新 `offline.html`。
- `tools/icons.mjs` 客製產生八維雷達羅盤幾何 PNG 圖示（`180`/`192`/`512`）。
- 歷史版本 `history/index.json` 初始為 `[]`。

## 正式站瀏覽統計與意見箱

- `site.js` 已配置 GoatCounter `/mbti-test/`，僅於 `https://peterkuo.github.io/mbti-test/` 或 `index.html`、頂層線上可見狀態統計一次，排除 `?type=`、`?p=`、`?f=`、`?lang=` 與 `#hash`、本機預覽與離線檔。
- 「？」說明頁底部保留 `#feedback` 連結（指向 `https://peterkuo.github.io/webApps/feedback/?app=mbti-test&v=v001&lang=<lang>`），`offline.html` 保留並符合精確白名單。

## 共用測試清單與 GH 發布狀態

- Local `catalog.mjs`：已於收尾時執行 `--add mbti-test "16型人格測驗"` 與 `--refresh` 登記（詳見本輪回報）。
- GitHub 遠端建倉／推送／Pages 啟用／`webApps` 公開目錄同步：**尚未執行（待 GH 發布員單線處理）**。

## 測試與驗收紀錄（2026-12-26 實跑結果）

- 靜態與單元驗證：
  - `node tools/icons.mjs`：已產生 `icons/app-180.png`、`app-192.png`、`app-512.png`。
  - `node tools/prepare-preview.mjs`：`Preview v001`（重建 `offline.html`）。
  - `node --test tools/verify.mjs`：**19/19 PASS**（0 fail / 0 skipped；含 18 語系目錄名稱、離線單檔與白名單、SW 雙模式快取、歷史封存隔離、GoatCounter 路徑與參數隔離、無孤兒互動控件）。
  - `node ../webapp-kit/tools/stability-lint.mjs mbti-test`：**PASS（0 error, 0 warn）**。
  - 資料與數學檢驗：60 題唯一 ID、4 軸各 15 題（極性 8/7 採平均值差正規化）、八維功能直接探針 7～8 題均勻覆蓋（`Ni:7, Fe:7, Ti:8, Ne:8, Si:8, Se:7, Fi:7, Te:8`）；全中立得 `[50,50,50,50]`；極端 `INTJ`/`ESFP`/`ENTP`/`ISFJ` 準確命中且主輔功能居前 2 名；16×16 相容矩陣不對稱數為 `0`。
- 無頭瀏覽器煙霧與 E2E（Microsoft Edge Headless）：
  - `node ../webapp-kit/tools/stability-smoke.mjs mbti-test`：**PASS 5/5 gates**。
  - 暫存 E2E 腳本（測畢已刪除）：桌面 `1280×800`、手機直向 `390×844`（全 3 分頁無水平溢位、主按鈕首屏可見、可見按鈕皆 ≥ 44px）、橫向 `844×390` 無溢位；`zh-TW` / `ar`（`dir="rtl"`） / `de` 長字串不爆版；範例切換、雷達圖疊加與頂點/長條點選、`？` 說明頁與意見箱連結正常；完整答完 60 題（每頁 5 題模式）提交後得 `ENTJ` 並存檔，重整頁面正確還原；16×16 相容矩陣（256 格）點選與 `NT` 篩選（4 張）正常；`file://` 實開 `offline.html` 互動正常（`v001 · Beta`、無 `#update` 按鈕）；**0 `console.error` / 0 `pageerror` / 0 失敗請求**。
- 實機待測：iOS Safari（主畫面安裝、安全區留白、分享面板與觸控手感）、Android Chrome 安裝與更新按鈕、正式上線後 GoatCounter 實際入帳與 GH Pages 雙模式快取更新。

## 已知限制與下一步

1. **Beta 語系範圍**：外殼、說明頁與 `tools/directory-names.json` 為完整 18 語系；60 題題庫、16 型與八維功能解析在 `v001 · Beta` 階段先完成繁中 (`zh-TW`) 與英文 (`en`)，其餘 16 語系自動回退英文。轉正式版前須評估補齊其他語系並執行 5 角色黑盒假人驗貨（Persona QA）。
2. **待 GH 發布員接手**：單線執行 `gh repo create peterkuo/mbti-test --public`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`（並標記 `Beta`）。
3. **本機指令**：
   - `node tools/prepare-preview.mjs`
   - `node --test tools/verify.mjs`
   - `node tools/preview.mjs`

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T13:02:43.668Z
- **GitHub 儲存庫**：https://github.com/peterkuo/mbti-test（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/mbti-test/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs mbti-test --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002，2026-12-27）
- 將 `#language` 語言選單移入「？」說明彈窗頂端（R100/R127），並設定 `.brand-text strong` 與 `.meta-line` 不斷行，根治手機頂列「16型人格測/驗」與「v001/·/Beta」三行破版（`hdrH: 89px → 44px`）。
- 補齊 R110 `#moreApps` 回主頁連結與全 18 語系 `viewMoreApps`（同步放行於 `tools/history.mjs` 與 `tools/verify.mjs`）。
- 補齊全域 `[hidden] { display: none !important; }` 與 `#toast:not(:popover-open) { display: none; }`。
- 驗收：`tools/prepare-preview.mjs`（v002＋`offline.html`）、`tools/verify.mjs`（19/19 PASS）、`stability-lint.mjs mbti-test`（0 error / 0 warn）、`stability-smoke.mjs mbti-test`（8/8 gates PASS）。
