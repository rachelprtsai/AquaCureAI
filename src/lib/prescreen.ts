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

// 「不是牆面」的對照類別：CLIP 零樣本分類一定會在給定類別中挑一個，
// 如果只給 6 個牆面類別，連電腦截圖也會被硬分成「黑色黴斑」之類。
// 加入這些對照類別後，若照片比較像它們，就判定為「可能不是牆面照片」。
export const NON_WALL_LABELS: PrescreenLabel[] = [
  { key: 'screenshot', zh: '電腦或手機畫面截圖', prompt: 'a screenshot of a computer or phone screen with text and buttons' },
  { key: 'document', zh: '文件或文字', prompt: 'a document or page with printed text' },
  { key: 'person', zh: '人物', prompt: 'a person or a face' },
  { key: 'animal', zh: '動物', prompt: 'an animal or a pet' },
  { key: 'food', zh: '食物', prompt: 'a plate of food' },
  { key: 'outdoor', zh: '戶外風景', prompt: 'an outdoor landscape with sky and trees' },
  { key: 'object', zh: '一般物品', prompt: 'a product or object on a table' },
];

/** 牆面可能性低於這個值，就提醒使用者照片可能不是牆面 */
export const WALL_SCORE_THRESHOLD = 0.5;
/** 最高分類別低於這個值，代表模型沒有把握 */
export const LOW_CONFIDENCE_THRESHOLD = 0.35;

export interface PrescreenItem {
  key: string;
  label: string; // 中文類別
  score: number; // 0-1
}

export interface PrescreenResult {
  model: string;
  device: 'webgpu' | 'wasm';
  elapsedMs: number;
  items: PrescreenItem[]; // 6 個牆面類別，依分數由高到低（已在牆面類別內重新正規化）
  wallScore?: number; // 0-1：照片屬於牆面類別的總機率
  nonWallTop?: { label: string; score: number }; // 最像的非牆面類別
}

/** 照片是否像牆面（舊紀錄沒有 wallScore 時視為是） */
export function isLikelyWall(r: Pick<PrescreenResult, 'wallScore'>): boolean {
  return (r.wallScore ?? 1) >= WALL_SCORE_THRESHOLD;
}

/** 最高分類別是否夠明確 */
export function isConfident(r: Pick<PrescreenResult, 'items'>): boolean {
  return (r.items[0]?.score ?? 0) >= LOW_CONFIDENCE_THRESHOLD;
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
      nonWallLabels: NON_WALL_LABELS,
    });
  });
}

export { prescreenToPromptText } from './prescreenPrompt';
