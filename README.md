---
title: AquaCure AI 結構健檢師
emoji: 🏠
colorFrom: yellow
colorTo: pink
sdk: static
pinned: false
short_description: 老屋壁癌與滲漏水多模態影像智能診斷（Gemma）
---

# AquaCure AI 結構健檢師

20 年老屋結構鑑定與防水抓漏專家系統（由 AI Studio 初版移植，推論模型改為 Hugging Face Gemma）。目前採用**高對比、活潑可愛**的介面風格。

- **Hugging Face Space（靜態預覽）**：<https://huggingface.co/spaces/rachelprtsai/Project_GenAIApp>
- **GitHub**：<https://github.com/rachelprtsai/GenAIApp>

> 架構說明：專案已調整為可部署至 **Vercel**（Vite 前端 + `api/` Serverless Functions）。根目錄 `index.html` 現為 Vite/React 建置入口；HF 靜態預覽頁備份為 `index.static.html`（`index.vite.html` 亦保留原始 Vite 入口備份）。

## 功能
- 多模態影像診斷：上傳壁癌/滲水/窗框/天花板照片，結合屋齡、位置與屋況情境分析
- 五維結構健康雷達：潮濕滲透度、表面粉化度、鋼筋受損風險、黴菌致敏危害、修繕急迫度
- 滲漏根源與水氣路徑推理、三階段修繕處方箋（含預算/材料/工期）
- 師傅語音播報（瀏覽器 TTS）與線上師傅諮詢（Q&A）
- 鑑定書預覽與列印
- 介面風格：高對比配色、活潑可愛的視覺設計（靜態預覽頁與 React 互動版基底已同步調整）

## AI 影像初篩（Transformers.js，瀏覽器本機執行）

在「新照片健檢」視窗選擇照片後，可按「開始初篩」，於瀏覽器內以 CLIP 零樣本影像分類判斷照片較接近哪一類病徵（壁癌白華粉化、滲水水漬黃斑、黑色黴斑、漆面起泡剝落、牆面裂縫、正常牆面）。結果會顯示在報告中，並作為提示一併送給後端專家鑑定模型參考。

- 模型：[`Xenova/clip-vit-base-patch32`](https://huggingface.co/Xenova/clip-vit-base-patch32)（8 位元量化版，約 150MB，首次下載後由瀏覽器快取）
- 不需 Hugging Face 金鑰、不產生推論費用，照片不會上傳到伺服器
- 程式：`src/workers/prescreen.worker.ts`（Web Worker）、`src/lib/prescreen.ts`、`src/components/PrescreenPanel.tsx`

### 參考的 Skill

- **transformers-js**（[huggingface/skills](https://github.com/huggingface/skills/tree/main/skills/transformers-js)）：Hugging Face 官方 Agent Skill，說明如何以 Transformers.js 在瀏覽器或 Node.js 執行 Hub 上的模型。本專案參考其 pipeline API、指定模型與 dtype、progress_callback 下載進度、在 Web Worker 中執行以免卡住畫面，以及重用單一 pipeline 的做法。

## 技術架構
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS
- **Backend（可選/依部署方式）**:
  - **Vercel**：`api/diagnose.ts`、`api/ask-master.ts`（Serverless Functions，呼叫 Hugging Face Inference）
  - **本機/自架**：`server.ts`（Express + Vite middleware / 靜態檔服務）
- **AI 模型（預設）**: `google/gemma-3-12b-it`（多模態 Gemma，支援影像+文字，兼顧品質與速度/成本）
  - 備選：`google/gemma-3-27b-it`（品質更高、資源需求較大）、`google/gemma-3-4b-it`（更輕量，複雜結構化輸出品質可能較低）
- **推論方式**: Hugging Face Inference（`@huggingface/inference`）

## 本機執行（完整互動版）

**前置需求**：Node.js 20+

1. 安裝依賴
   ```bash
   npm install
   ```
2. 設定環境變數（建立 `.env` 或 `.env.local`）
   ```bash
   HF_TOKEN=your_huggingface_token
   # 可選，預設使用 google/gemma-3-12b-it
   HF_MODEL=google/gemma-3-12b-it
   PORT=7860
   ```
3. 啟動開發伺服器（Express + Vite）
   ```bash
   npm run dev
   ```
4. 開啟瀏覽器：`http://localhost:7860`（或終端顯示的埠號）

> 未設定 `HF_TOKEN` 時，`/api/diagnose` 與 `/api/ask-master` 會回傳 fallback（範例資料/模擬回覆），方便在無金鑰環境下檢視 UI。  
> 根目錄 `index.html` 已為 Vite 入口（可供本機開發與 Vercel 建置）；HF 靜態預覽頁備份於 `index.static.html`。若需恢復 HF `sdk: static` 預覽，請將 `index.static.html` 還原為 `index.html` 後再推送至對應 Space。

## Vercel 部署（建議作為公開 Web App）
1. 將專案推送至 GitHub（本 repo：`github` remote）。
2. 到 [Vercel](https://vercel.com) 匯入 GitHub 專案（Framework 可選 Vite）。
3. 建置設定（通常可自動偵測）：
   - Build Command：`npm run build`
   - Output Directory：`dist`
4. 在 Vercel Project Settings → Environment Variables 設定：
   - `HF_TOKEN`：Hugging Face Access Token（必要，供 `api/diagnose`、`api/ask-master` 呼叫 Gemma）
   - `HF_MODEL`：`google/gemma-3-12b-it`（可選）
5. 部署後即可取得公開網址。`vercel.json` 已包含 SPA rewrite 設定（API 路徑除外）。

> 注意：請勿將 `HF_TOKEN` 提交至程式庫；Vercel Hobby 方案與 Hugging Face 推論皆可能有用量/額度限制。

## Hugging Face Spaces 部署
- **靜態預覽（先前狀態）**：曾以 `sdk: static` + 根目錄靜態 `index.html` 提供預覽（節省資源）。目前 repo 根目錄 `index.html` 已改為 Vite 入口以支援 Vercel 建置；靜態預覽頁請見 `index.static.html`。
  - 若要維持/恢復 HF 靜態預覽：可在推送至 HF 時將 `index.static.html` 還原為 `index.html`（或維持獨立分支/流程），並保持 `sdk: static`。
- **完整互動版（Docker，自架/有配額時）**：保留 `server.ts` 與 `Dockerfile`，可在本機或具備運算配額的環境執行。
  - Docker：`docker build -t aquacure . && docker run -p 7860:7860 -e HF_TOKEN=... aquacure`

## 模型選用建議
- **`google/gemma-3-12b-it`（目前預設）**：在品質與成本/延遲間取得平衡的多模態 Gemma 3 指令模型，支援影像輸入，適合作為本專案在 HF Space 上的預設推論模型。
- **`google/gemma-3-27b-it`**：Gemma 3 系列中理解與推理能力更強，對複雜繁中結構化 JSON（雷達分數、根因、三階段處方等）通常更穩定，但資源需求與延遲較高。
- **`google/gemma-3-4b-it`**：最輕量，適合快速原型；對長篇、嚴格 schema 的 JSON 輸出穩定性需額外處理/重試。

> 注意：實際可用性與費率依 Hugging Face Inference/Provider 當下狀態而定；若需穩定大量推論，建議搭配付費推論端點或專用硬體。
