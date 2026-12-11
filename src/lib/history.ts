// 使用者數據累積（第一層、第二層）：鑑定紀錄與回饋只存在使用者自己的瀏覽器（localStorage），不上傳。
// 使用者可自行匯出成 JSON，作為日後微調模型的標註資料。

import type { DiagnosisReport } from '../types/diagnosis';

const STORAGE_KEY = 'aquacure.history.v1';
const MAX_RECORDS = 50;

export interface HistoryRecord {
  id: string;
  savedAt: string; // ISO 時間
  reportId: string;
  caseTitle: string;
  houseAge: number | string;
  locationCategory: string;
  urgency: number;
  radar: DiagnosisReport['radar_scores'];
  prescreenTop?: { key: string; label: string; score: number };
  prescreenModel?: string;
  feedback?: {
    verdict: 'correct' | 'incorrect' | 'unsure';
    correctKey?: string; // 使用者認為正確的病徵類別
  };
  thumbnail?: string; // 使用者勾選時才保存的 224px 縮圖（data URL）
}

export function loadHistory(): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function persist(list: HistoryRecord[]): HistoryRecord[] {
  const trimmed = list.slice(0, MAX_RECORDS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function buildRecord(
  report: DiagnosisReport,
  feedback: HistoryRecord['feedback'],
  thumbnail?: string,
): HistoryRecord {
  const top = report.prescreen?.items[0];
  return {
    id: `rec-${Date.now().toString(36)}`,
    savedAt: new Date().toISOString(),
    reportId: report.id,
    caseTitle: report.caseTitle,
    houseAge: report.houseAge,
    locationCategory: report.locationCategory,
    urgency: report.radar_scores.urgency_index,
    radar: report.radar_scores,
    prescreenTop: top ? { key: top.key, label: top.label, score: top.score } : undefined,
    prescreenModel: report.prescreen?.model,
    feedback,
    thumbnail,
  };
}

export function addRecord(record: HistoryRecord): HistoryRecord[] {
  return persist([record, ...loadHistory()]);
}

export function removeRecord(id: string): HistoryRecord[] {
  return persist(loadHistory().filter((r) => r.id !== id));
}

export function clearHistory(): HistoryRecord[] {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

/** 下載成 JSON 檔，供使用者自行保存或提供給研究使用 */
export function exportHistory(list: HistoryRecord[]): void {
  const blob = new Blob(
    [JSON.stringify({ app: 'AquaCure AI', version: 1, exportedAt: new Date().toISOString(), records: list }, null, 2)],
    { type: 'application/json' },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aquacure-records-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** 將照片縮成 224px 的 JPEG 縮圖（CLIP 的輸入尺寸），不保留 EXIF 與定位資訊 */
export function makeThumbnail(src: string, size = 224): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = size / Math.max(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(undefined);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}
