# AquaCure AI 結構健檢師

老屋壁癌與滲漏水的 AI 初步健檢網頁。拍一張牆面照片，填上屋齡、位置與屋況，就能得到「屋主重點」與一份結構化的鑑定報告（五維雷達、滲漏根因、三階段修繕處方）。

> **English summary:** AquaCure AI is a web app for a first-pass check of efflorescence, water stains and leaks in older homes. A CLIP model runs in the browser to prescreen the photo, then a multimodal Gemma 3 model writes a structured report in Traditional Chinese. It is a learning project, not a substitute for an on-site inspection.

- **網站**：<https://aqua-cure-rouge.vercel.app>
- **專題說明頁**：<https://aqua-cure-rouge.vercel.app/about.html>
- **簡報（10 頁）**：<https://aqua-cure-rouge.vercel.app/deck.html>
- **一頁摘要**：<https://aqua-cure-rouge.vercel.app/summary.html>

> ⚠️ 本工具只提供初步參考，不能取代專業技師的現場勘查。

## 解決什麼問題

老屋屋主看到牆面起泡、白華或水漬時，常不知道問題多嚴重、水從哪裡來、該先找誰修。AquaCure AI 把「看照片 → 判斷病徵 → 推理水路 → 排出修繕順序」整理成一份看得懂的報告，讓屋主找師傅前心裡有底。

## 功能

| 功能 | 說明 | 主要程式 |
| --- | --- | --- |
| 照片上傳與壓縮 | 點選或拖放照片，前端轉成 JPEG 並縮到長邊 1280px，避免超過 Vercel 4.5MB 請求上限 | `src/components/NewInspectionModal.tsx`、`src/lib/compressImage.ts` |
| AI 影像初篩 | 在瀏覽器內以 CLIP 零樣本分類，判斷照片較接近 6 類中的哪一類：壁癌白華粉化、滲水水漬黃斑、黑色黴斑、漆面起泡剝落、牆面裂縫、正常牆面 | `src/workers/prescreen.worker.ts`、`src/lib/prescreen.ts`、`src/components/PrescreenPanel.tsx` |
| 專家鑑定報告 | 後端呼叫 Gemma 3 多模態模型，輸出病徵辨識、五維結構健康雷達（潮濕滲透度、表面粉化度、鋼筋受損風險、黴菌致敏危害、修繕急迫度）、滲漏根因與水氣路徑、三階段修繕處方（材料／預算／工期） | `api/diagnose.ts`、`server.ts` |
| 屋主重點 | 報告最上方用白話整理嚴重程度與急迫度、水最可能從哪裡來、大概要花多少與找誰修、下一步 | `src/components/OwnerSummary.tsx` |
| 師傅語音播報 | 使用瀏覽器內建語音合成（Web Speech API）朗讀報告 | `src/components/AudioMasterBroadcast.tsx` |
| 鑑定書列印 | 預覽鑑定書並用瀏覽器列印（可另存 PDF） | `src/components/CertificateExportModal.tsx` |
| 使用者回饋 | 「有幫助嗎」「好操作嗎」1～5 分、哪些部分有用、下一步打算、文字意見 | `src/components/UserFeedback.tsx`、`src/lib/experience.ts` |
| 本機紀錄 | 每次鑑定與回饋存在瀏覽器（最多 50 筆紀錄、100 筆回饋），可匯出 JSON 或清除 | `src/components/FeedbackHistory.tsx`、`src/lib/history.ts` |

### 使用者資料如何累積

- 鑑定紀錄與回饋只存在使用者自己的瀏覽器（localStorage：`aquacure.history.v1`、`aquacure.experience.v1`），不會上傳到伺服器，也沒有帳號系統。
- 使用者可在頁面上匯出 JSON 或清除全部紀錄。
- 初篩在瀏覽器內執行，照片不會為了初篩而上傳；按下「開始專家鑑定分析」時，壓縮後的照片才會送到後端給 Gemma 分析，後端不保存照片。

## AI 模型

- **影像初篩**：[`Xenova/clip-vit-base-patch32`](https://huggingface.co/Xenova/clip-vit-base-patch32)，透過 Transformers.js 在 Web Worker 執行（8 位元量化，約 150MB，第一次下載後由瀏覽器快取）。不需金鑰、沒有推論費用。初篩結果會一併提供給後端模型參考。
- **鑑定報告**：預設 `google/gemma-3-12b-it`，經 Hugging Face Inference（`@huggingface/inference`）呼叫，可用環境變數 `HF_MODEL` 更換。
- **沒有設定 `HF_TOKEN` 時（示範模式）**：後端不呼叫模型，改依「AI 影像初篩」最接近的類別挑一份對應的示範報告，並在報告上方標示「示範報告」；初篩判斷不是牆面時不產生報告。沒有先做初篩則回傳預設範例。

## 參考的 Skills

- **transformers-js**（[huggingface/skills](https://github.com/huggingface/skills/tree/main/skills/transformers-js)）：用 pipeline API、指定模型與 dtype、顯示下載進度、在 Web Worker 執行並重用同一個 pipeline。
- **frontend-design**（[anthropics/skills](https://github.com/anthropics/skills)）：設計報告最上方的「屋主重點」摘要卡。
- **webapp-testing**（[anthropics/skills](https://github.com/anthropics/skills)）：以瀏覽器自動化測試上傳、初篩與報告流程。

## 技術架構

- **前端**：React 19、Vite、TypeScript、Tailwind CSS、motion、lucide-react
- **後端**：
  - Vercel：`api/diagnose.ts`（Serverless Function）
  - 本機或 Docker：`server.ts`（Express，開發時搭配 Vite middleware）
- **共用防護**：`src/lib/requestGuard.ts` 限制輸入長度（情境 600 字、位置 60 字、屋齡 0～150）、只接受 JPG／PNG／WebP 且小於約 4MB 的圖片、只允許讀取 `/assets` 內的範例圖，並檢查模型回傳的報告欄位是否完整
- **安全標頭**：`vercel.json` 設定 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`

```
api/diagnose.ts          Vercel 鑑定 API
server.ts                本機／Docker 伺服器
src/components/          介面元件
src/lib/                 初篩、壓縮、紀錄、回饋、輸入防護
src/workers/             CLIP 初篩 Web Worker
public/about.html        專題說明頁
public/deck.html         10 頁簡報
public/summary.html      一頁摘要
```

## 本機執行

需要 Node.js 20 以上。

```bash
npm install
cp .env.example .env    # 填入 HF_TOKEN（可省略，省略時為示範模式）
npm run dev             # 開啟 http://localhost:7860
```

`.env` 可設定：

```bash
HF_TOKEN=你的_huggingface_token
HF_MODEL=google/gemma-3-12b-it   # 可省略
PORT=7860                        # 可省略
```

其他指令：`npm run build`（建置到 `dist/`）、`npm run lint`（TypeScript 型別檢查）、`npm start`（以 production 模式啟動 `server.ts`）。

Docker：

```bash
docker build -t aquacure .
docker run -p 7860:7860 -e HF_TOKEN=你的_token aquacure
```

## 部署到 Vercel

1. 在 Vercel 匯入此 GitHub repo（Framework 選 Vite，Build Command `npm run build`，Output `dist`）。
2. 在 Project Settings → Environment Variables 設定 `HF_TOKEN`（必要，否則為示範模式），`HF_MODEL` 可選。
3. `vercel.json` 已設定 SPA rewrite（`/api/*` 除外）與安全標頭。

> 請勿把 `HF_TOKEN` 提交到程式庫（`.env` 已列入 `.gitignore`）。Vercel 與 Hugging Face 推論都有用量限制。

## 限制

- AI 只看得到照片表面，無法量測含水率或看到牆內管線，結果僅供參考。
- 初篩是零樣本分類，對光線差或多種病徵混在一起的照片可能判斷錯誤。
- 紀錄只存在單一瀏覽器，換裝置或清除瀏覽資料就會消失。

## 其他檔案

`index.static.html` 與 `index.vite.html` 是早期 Hugging Face 靜態預覽頁與 Vite 入口的備份，目前網站不使用。
