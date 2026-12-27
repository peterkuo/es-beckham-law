# es-beckham-law 交接紀錄

## 目標與使用情境
- **產品名稱**：ES Beckham Law vs IRPF（中文：西班牙貝克漢法案損益比較）
- **資料夾 / Slug**：`es-beckham-law`（預定正式倉：`peterkuo/es-beckham-law`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼：**`data-region="ES"`**（Spain）。
- **版本狀態**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **語系政策**：Beta 期產品內文 UI 支援 `es` + `en`（不支援之首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並標示適用西班牙。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：西班牙貝克漢法案（Art. 93 LIRPF：€600k 以下 24%、以上 47%、海外被動所得免稅、無個人／社保險抵減）vs 一般累進制 IRPF（2025–2026 國家＋Madrid／Catalunya／General 級距、儲蓄所得 19–30%、員工社會保險 ~6.50% 上限 €61,214、€2,000 工作費用與低收入減免、€5,550/€7,950 個人最低額）。
- `app.js` / `index.html` / `style.css` / `locales.js`：單頁本機計算器、純內聯 SVG 稅負曲線、R053 主頁結果分享按鈕 `#shareBtn`（`navigator.share` + 剪貼簿降級）、`#copySummary`、`#resetBtn`（附 Undo Toast）與「？」說明彈窗（含子女免稅額／A1 社保險選項、免責聲明與 `#moreApps` 作品主頁連結）。
- 資料保存：僅使用瀏覽器本機 `localStorage`（`es-beckham-law.language`、`es-beckham-law.state.v1`），無後端、無外部 CDN。

## 單檔離線版產生與驗收、授權和素材來源
- 執行 `node tools/icons.mjs` 產生 `icons/app-{180,192,512}.png`；執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩項精確白名單外部連結，並內嵌完整 MIT License。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```powershell
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-beckham-law --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-beckham-law
```

## GitHub 儲存庫、Pages 與公開目錄狀態（待 GH 發布員接手）
- **本機狀態**：已完成獨立 Git 初始化（`main` 分支）與首版乾淨提交；**尚未建倉或推送**。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（`data-region="ES"`、`v001 · Beta`、`es-beckham-law`）。
- **預定正式網址**：`https://peterkuo.github.io/es-beckham-law/`（Pages 來源：`main` 分支 `/` 根目錄）。
- **Local 測試清單**：已透過 `catalog.mjs --add es-beckham-law "ES Beckham Law vs IRPF"` 登記。

## 已測項目與結果、實機待測項目
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001` 並產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 24%/47% 階梯、三自治區兩平排序、海外被動所得／子女／A1 邊界測試、`(A)` 類 `es`+`en` 語系回退、18 語 `directory-names.json`、`#moreApps` 與 `#shareBtn` 位置規範、離線白名單、SW 與預覽一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-beckham-law --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-beckham-law`：PASS（5/5 gates，已透過 `concurrency-gate.mjs` 取得並釋放槽位）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、Madrid €63,100 / Catalunya €55,100 兩平、西語切換、`?` 彈窗與 `#moreApps`、Reset+Undo、`file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）
- 實機待測：iPhone Safari / Android Chrome 加入主畫面與分享動作實測。

## 已知限制與下一步
- 西班牙部分自治區另有特定減免項目，本試算採 Madrid / Catalunya / General 三典型官方級距模型供本機快速損益比對。
- Beta 轉正式版前需補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:34:47.442Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-beckham-law（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-beckham-law/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-beckham-law --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
