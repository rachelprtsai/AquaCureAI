/// <reference lib="webworker" />
// 在 Web Worker 中執行 Transformers.js，避免模型下載與推論卡住主畫面
import { pipeline, env } from '@huggingface/transformers';

const MODEL_ID = 'Xenova/clip-vit-base-patch32';

env.allowLocalModels = false; // 一律自 Hugging Face Hub 下載並由瀏覽器快取

type Labels = { key: string; zh: string; prompt: string }[];

let classifierPromise: Promise<any> | null = null;
// 固定使用 WASM + 8 位元量化模型（約 150MB）：相容性最好，也避免 WebGPU 全精度模型高達 600MB
const device = 'wasm' as const;

async function getClassifier(onProgress: (p: any) => void) {
  if (!classifierPromise) {
    classifierPromise = pipeline('zero-shot-image-classification', MODEL_ID, {
      device,
      dtype: 'q8',
      progress_callback: onProgress,
    });
    classifierPromise.catch(() => {
      classifierPromise = null; // 失敗時允許重試
    });
  }
  return classifierPromise;
}

self.addEventListener('message', async (e: MessageEvent) => {
  const { id, type, image, labels } = e.data || {};
  if (type !== 'classify') return;
  try {
    const t0 = performance.now();
    const classifier = await getClassifier((p) => self.postMessage({ id, type: 'progress', data: p }));
    self.postMessage({ id, type: 'progress', data: { status: 'inferring' } });
    const prompts = (labels as Labels).map((l) => l.prompt);
    const output = await classifier(image, prompts, { hypothesis_template: 'a photo of {}' });
    const items = (output as { label: string; score: number }[])
      .map((o) => {
        const found = (labels as Labels).find((l) => l.prompt === o.label);
        return { key: found?.key || o.label, label: found?.zh || o.label, score: o.score };
      })
      .sort((a, b) => b.score - a.score);
    self.postMessage({
      id,
      type: 'result',
      data: { model: MODEL_ID, device, elapsedMs: Math.round(performance.now() - t0), items },
    });
  } catch (err: any) {
    self.postMessage({ id, type: 'error', error: err?.message || String(err) });
  }
});
