# mbti-test 專案規則

此為獨立的 GitHub Pages 純靜態 Web App（產品顯示名稱：繁中 `16型人格測驗`／英文 `MBTI Quick`，9 人陪審團公投榜 #029）。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案例外優先，用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新，再依序讀 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先完整讀完第一層與第二層，絕不擅改真人原話與憲法）、`docs/RIGHTS.md` 與 Git 工作區；預設嚴格隔離不讀其他專案。
- 收到「`收尾`」時依共用庫標準收尾 SOP 執行；修改交付內容後於首次預覽前執行 `node tools/prepare-preview.mjs` 編版並重建 `offline.html`，跑 `node --test tools/verify.mjs` 與靜態／無頭瀏覽器驗證。
- **新 App 首發 GH 單線解耦**：本專案目前已完成本機驗收與首次提交，**待常駐窗口「GH 發布員」單線建倉、推送、啟用 Pages 與投遞 `directory-queue`**。未獲使用者另行指定前，勿於其他平行對話執行 `gh repo create`。

## 本專案特有規格與邊界

- **產品類別**：依 `languages.md` 屬於 **(C) 可泛化工具**（不標記 `data-region`）。
- **核心 80/20 功能**：
  - 免費、免登入、無信箱牆、無付費牆、無廣告、零後端、離線單檔完整可用。
  - 開箱即顯示預設範例（`INTJ · 建築師`）與可點擊切換 16 型的八維榮格功能 SVG 雷達圖。
  - 60 題原創雙語（`en` / `zh-TW`）快速施測（逐題專注 / 每頁 5 題切換、鍵盤 `1–5` 與 `←/→`、`localStorage` 自動存檔續答）。
  - 16×16 認知功能相容性速查矩陣、配對解析與一鍵雷達疊加比較。
  - 本機測驗紀錄、一鍵 JSON 備份／匯入與 2-tap 安全清除。
  - 成果型工具（R053）：主頁提供 `分享結果` 按鈕（僅編碼四維字母與數值百分比，不含個資，且 GoatCounter 排除所有 query 參數）。
- **Beta 期狀態**：`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示低調的 **`v001 · Beta`**。
  - 外殼／說明頁／`tools/directory-names.json` 已具備完整 **18 語系**。
  - 60 題題庫、16 型解析與八維功能內文目前完整提供 **`zh-TW` 與 `en` 雙語**（其餘 16 語系自動回退英文）；轉正式版（移除 `Beta`）前須通過 5 角色黑盒假人驗貨並評估補齊其他語系。
- **商標與教育聲明**：介面、說明與 `docs/RIGHTS.md` 須保留獨立教育工具聲明，表明與 The Myers-Briggs Company 無隸屬或背書關係，並避免使用 `-A/-T` 等第三方衍生標籤。
- **安全與離線紅線**：不載入外部字型或 CDN、無 AI 大模型、無 FFmpeg.wasm；所有 `localStorage` 與 `JSON.parse` 包裹 `try/catch`；所有互動控件 `>= 44×44px`。
