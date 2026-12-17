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
  const { id, type, image, labels, nonWallLabels = [] } = e.data || {};
  if (type !== 'classify') return;
  try {
    const t0 = performance.now();
    const classifier = await getClassifier((p) => self.postMessage({ id, type: 'progress', data: p }));
    self.postMessage({ id, type: 'progress', data: { status: 'inferring' } });
    const wall = labels as Labels;
    const other = nonWallLabels as Labels;
    const prompts = [...wall, ...other].map((l) => l.prompt);
    const output = (await classifier(image, prompts, { hypothesis_template: 'a photo of {}' })) as {
      label: string;
      score: number;
    }[];
    const scoreOf = (l: { prompt: string }) => output.find((o) => o.label === l.prompt)?.score ?? 0;
    // 牆面類別的總機率；6 個牆面類別在其中重新正規化，方便比較
    const wallScore = wall.reduce((s, l) => s + scoreOf(l), 0);
    const items = wall
      .map((l) => ({ key: l.key, label: l.zh, score: wallScore > 0 ? scoreOf(l) / wallScore : 0 }))
      .sort((a, b) => b.score - a.score);
    const nonWallTop = other
      .map((l) => ({ label: l.zh, score: scoreOf(l) }))
      .sort((a, b) => b.score - a.score)[0];
    self.postMessage({
      id,
      type: 'result',
      data: { model: MODEL_ID, device, elapsedMs: Math.round(performance.now() - t0), items, wallScore, nonWallTop },
    });
  } catch (err: any) {
    self.postMessage({ id, type: 'error', error: err?.message || String(err) });
  }
});
