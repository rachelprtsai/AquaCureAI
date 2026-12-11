// AI 影像初篩：在瀏覽器內以 Transformers.js 執行 CLIP 零樣本影像分類
// 參考 huggingface/skills 的 transformers-js Skill：
//   https://github.com/huggingface/skills/tree/main/skills/transformers-js
// 做法：pipeline API、Web Worker 背景執行、指定 dtype 量化模型、重用單一 pipeline、以 progress_callback 顯示下載進度。

export const PRESCREEN_MODEL_ID = 'Xenova/clip-vit-base-patch32';

export interface PrescreenLabel {
  key: string;
  zh: string;
  prompt: string; // CLIP 以英文描述效果較佳
}

export const PRESCREEN_LABELS: PrescreenLabel[] = [
  { key: 'efflorescence', zh: '壁癌白華粉化', prompt: 'a wall with white powdery efflorescence salt deposits' },
  { key: 'water_stain', zh: '滲水水漬黃斑', prompt: 'a ceiling or wall with yellow brown water stains from a leak' },
  { key: 'mold', zh: '黑色黴斑', prompt: 'a wall with black mold spots' },
  { key: 'peeling_paint', zh: '漆面起泡剝落', prompt: 'a wall with peeling and blistering paint' },
  { key: 'crack', zh: '牆面裂縫', prompt: 'a concrete wall with a crack' },
  { key: 'normal', zh: '正常牆面', prompt: 'a clean undamaged painted wall' },
];

export interface PrescreenItem {
  key: string;
  label: string; // 中文類別
  score: number; // 0-1
}

export interface PrescreenResult {
  model: string;
  device: 'webgpu' | 'wasm';
  elapsedMs: number;
  items: PrescreenItem[]; // 依分數由高到低
}

export type PrescreenProgress = {
  status: string;
  file?: string;
  progress?: number;
};

let worker: Worker | null = null;
let seq = 0;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('../workers/prescreen.worker.ts', import.meta.url), { type: 'module' });
  }
  return worker;
}

/** 將圖片來源轉成 Worker 可讀取的絕對網址或 data URL */
function toAbsoluteImageUrl(src: string): string {
  if (src.startsWith('data:') || /^https?:\/\//.test(src)) return src;
  return new URL(src, window.location.origin).href;
}

export function runPrescreen(
  imageSrc: string,
  onProgress?: (p: PrescreenProgress) => void,
): Promise<PrescreenResult> {
  const w = getWorker();
  const id = ++seq;
  return new Promise((resolve, reject) => {
    const handler = (e: MessageEvent) => {
      const msg = e.data;
      if (msg?.id !== id) return;
      if (msg.type === 'progress') {
        onProgress?.(msg.data);
      } else if (msg.type === 'result') {
        w.removeEventListener('message', handler);
        resolve(msg.data as PrescreenResult);
      } else if (msg.type === 'error') {
        w.removeEventListener('message', handler);
        reject(new Error(msg.error));
      }
    };
    w.addEventListener('message', handler);
    w.postMessage({
      id,
      type: 'classify',
      image: toAbsoluteImageUrl(imageSrc),
      labels: PRESCREEN_LABELS,
    });
  });
}

export { prescreenToPromptText } from './prescreenPrompt';
