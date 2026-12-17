// 伺服器端共用的輸入檢查與模型輸出驗證（api/diagnose.ts 與 server.ts 共用）。

export const LIMITS = {
  context: 600, // 屋況補充情境最多字數
  location: 60, // 病徵位置最多字數
  imageBase64: 4_000_000, // 約 3MB 圖片；前端已縮圖到 1280px，正常遠小於此
};

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

export function sanitizeDiagnoseInput(body: any) {
  const ageNum = Number(body?.houseAge);
  const houseAge = Number.isFinite(ageNum) ? Math.min(150, Math.max(0, Math.round(ageNum))) : 28;
  return {
    houseAge,
    locationCategory: clip(body?.locationCategory, LIMITS.location),
    userContext: clip(body?.userContext, LIMITS.context),
    imageBase64: typeof body?.imageBase64 === 'string' ? body.imageBase64 : undefined,
    imagePath: safeAssetPath(body?.imagePath),
    prescreen: body?.prescreen && typeof body.prescreen === 'object' ? body.prescreen : null,
  };
}

/** 只接受站內 /assets/ 底下的圖片路徑，其餘一律忽略（避免路徑穿越讀取任意檔案）。 */
export function safeAssetPath(p: unknown): string | undefined {
  if (typeof p !== 'string') return undefined;
  if (!/^\/assets\/[\w\-./\u4e00-\u9fff]+\.(jpe?g|png|webp)$/i.test(p)) return undefined;
  if (p.includes('..')) return undefined;
  return p;
}

export function parseImageDataUrl(imageBase64?: string): { mimeType: string; data: string } | null {
  if (!imageBase64) return null;
  if (imageBase64.length > LIMITS.imageBase64) throw new RangeError('IMAGE_TOO_LARGE');
  const m = imageBase64.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new TypeError('IMAGE_INVALID');
  return { mimeType: m[1], data: m[2] };
}

const score = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : null;
};

/** 檢查模型回傳的 JSON 是否具備報告必要欄位；不完整就回傳 null，由呼叫端改用範例報告。 */
export function validateReport(data: any): any | null {
  if (!data || typeof data !== 'object') return null;
  const r = data.radar_scores;
  const keys = ['moisture_saturation', 'efflorescence_severity', 'rebar_rust_risk', 'mold_hazard', 'urgency_index'];
  if (!r || typeof r !== 'object') return null;
  const radar: Record<string, number> = {};
  for (const k of keys) {
    const s = score(r[k]);
    if (s === null) return null;
    radar[k] = s;
  }
  if (!data.exterior_symptoms || !Array.isArray(data.exterior_symptoms.features)) return null;
  if (!data.root_cause_analysis || typeof data.root_cause_analysis !== 'object') return null;
  if (!data.repair_prescription || typeof data.repair_prescription !== 'object') return null;
  return {
    ...data,
    radar_scores: radar,
    audio_speech_script: typeof data.audio_speech_script === 'string' ? data.audio_speech_script : '',
  };
}
