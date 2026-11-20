---
title: AquaCure AI 結構健檢師
emoji: 🏠
colorFrom: blue
colorTo: indigo
sdk: static
pinned: false
short_description: 老屋壁癌與滲漏水多模態影像智能診斷（Gemma）
---

# AquaCure AI 結構健檢師

20 年老屋結構鑑定與防水抓漏專家系統（由 AI Studio 初版移植，推論模型改為 Hugging Face Gemma）。目前採用**高對比、活潑可愛**的介面風格。

- **Hugging Face Space（靜態預覽）**：<https://huggingface.co/spaces/rachelprtsai/Project_GenAIApp>
- **GitHub**：<https://github.com/rachelprtsai/GenAIApp>

## 功能
- 多模態影像診斷：上傳壁癌/滲水/窗框/天花板照片，結合屋齡、位置與屋況情境分析
- 五維結構健康雷達：潮濕滲透度、表面粉化度、鋼筋受損風險、黴菌致敏危害、修繕急迫度
- 滲漏根源與水氣路徑推理、三階段修繕處方箋（含預算/材料/工期）
- 師傅語音播報（瀏覽器 TTS）與線上師傅諮詢（Q&A）
- 鑑定書預覽與列印
- 介面風格：高對比配色、活潑可愛的視覺設計（靜態預覽頁與 React 互動版基底已同步調整）

## 技術架構
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS
- **Backend**: Express (`server.ts`) + Vite middleware（開發）/ 靜態檔服務（正式）
- **AI 模型（預設）**: `google/gemma-3-12b-it`（多模態 Gemma，支援影像+文字，兼顧品質與速度/成本）
  - 備選：`google/gemma-3-27b-it`（品質更高、資源需求較大）、`google/gemma-3-4b-it`（更輕量，複雜結構化輸出品質可能較低）
- **推論方式**: Hugging Face Inference（`@huggingface/inference`）

## 本機執行（完整互動版）

**前置需求**：Node.js 20+

> 目前根目錄 `index.html` 為 **HF 靜態預覽頁**；Vite/React 開發入口已備份為 `index.vite.html`。本機開發互動版前請先切換入口（避免覆蓋後忘記還原，建議另存或於完成後恢復）：
> ```bash
> cp index.html index.static.html   # 備份靜態預覽（可選）
> cp index.vite.html index.html     # 切換為 Vite 開發入口
> ```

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
3. 啟動開發伺服器
   ```bash
   npm run dev
   ```
4. 開啟瀏覽器：`http://localhost:7860`（或終端顯示的埠號）

> 未設定 `HF_TOKEN` 時，`/api/diagnose` 會回傳內建範例案例資料（fallback），`/api/ask-master` 會回傳模擬回覆，方便在無金鑰環境下檢視 UI。  
> 若要再次部署 HF 靜態預覽，請將 `index.html` 還原為靜態預覽版本後再推送。

## Hugging Face Spaces 部署
- **目前（靜態預覽）**：Space SDK 設為 `static`，以根目錄 `index.html` 提供 AquaCure AI 診斷報告預覽畫面（節省運算資源，無需 GPU/CPU 配額）。
  - 同步推送：HF `origin/main` 與 GitHub `github/main`
- **完整互動版（本機/伺服器/Docker）**：保留 React + Vite + Express 原始碼與 `Dockerfile`，可在本機或具備運算配額的環境執行（需 `HF_TOKEN` 以啟用 Gemma 推論）。
  - 本機：切換至 `index.vite.html` 作為開發入口 → `npm install` → 設定 `.env` → `npm run dev`
  - Docker：`docker build -t aquacure . && docker run -p 7860:7860 -e HF_TOKEN=... aquacure`
  - 若要在 HF 以 Docker Space 執行：將 `README.md` frontmatter 改為 `sdk: docker`（並設 `app_port: 7860`），確保使用可建置/執行的應用入口與設定，於 Space Secrets 設定 `HF_TOKEN` 後推送（需可用硬體配額）

## 模型選用建議
- **`google/gemma-3-12b-it`（目前預設）**：在品質與成本/延遲間取得平衡的多模態 Gemma 3 指令模型，支援影像輸入，適合作為本專案在 HF Space 上的預設推論模型。
- **`google/gemma-3-27b-it`**：Gemma 3 系列中理解與推理能力更強，對複雜繁中結構化 JSON（雷達分數、根因、三階段處方等）通常更穩定，但資源需求與延遲較高。
- **`google/gemma-3-4b-it`**：最輕量，適合快速原型；對長篇、嚴格 schema 的 JSON 輸出穩定性需額外處理/重試。

> 注意：實際可用性與費率依 Hugging Face Inference/Provider 當下狀態而定；若需穩定大量推論，建議搭配付費推論端點或專用硬體。
