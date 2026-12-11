// 使用體驗回饋：報告是否有幫助、好不好用、哪些區塊有用、接下來的打算。
// 和鑑定紀錄一樣只存在使用者自己的瀏覽器（localStorage），不上傳，可自行匯出。
// 對應專題成效指標：報告實用度、易用性。

const STORAGE_KEY = 'aquacure.experience.v1';
const MAX_ENTRIES = 100;

export const HELPFUL_PARTS = [
  { key: 'owner_summary', label: '屋主重點' },
  { key: 'symptoms', label: '病徵判讀' },
  { key: 'prescreen', label: 'AI 影像初篩' },
  { key: 'radar', label: '五維雷達圖' },
  { key: 'root_cause', label: '漏水成因' },
  { key: 'prescription', label: '修繕處方與預算' },
  { key: 'audio', label: '語音播報' },
  { key: 'certificate', label: '鑑定書' },
] as const;

export const NEXT_STEPS = [
  { key: 'observe', label: '先觀察一陣子' },
  { key: 'contractor', label: '找師傅現場估價' },
  { key: 'diy', label: '自己先處理' },
  { key: 'undecided', label: '還不確定' },
] as const;

export interface ExperienceEntry {
  id: string;
  savedAt: string;
  reportId: string;
  caseTitle: string;
  helpfulness: number; // 1～5：這份報告對你有幫助嗎
  ease: number; // 1～5：操作容易嗎
  helpfulParts: string[];
  nextStep?: string;
  comment?: string;
}

export function loadExperience(): ExperienceEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addExperience(entry: Omit<ExperienceEntry, 'id' | 'savedAt'>): ExperienceEntry[] {
  const full: ExperienceEntry = {
    ...entry,
    id: `fb-${Date.now()}`,
    savedAt: new Date().toISOString(),
  };
  const list = [full, ...loadExperience()].slice(0, MAX_ENTRIES);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function clearExperience(): ExperienceEntry[] {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

export function summarize(list: ExperienceEntry[]) {
  if (!list.length) return null;
  const avg = (k: 'helpfulness' | 'ease') => list.reduce((s, e) => s + e[k], 0) / list.length;
  return { count: list.length, helpfulness: avg('helpfulness'), ease: avg('ease') };
}

export function exportExperience(list: ExperienceEntry[]): void {
  const blob = new Blob(
    [JSON.stringify({ app: 'AquaCure AI', kind: 'experience-feedback', version: 1, exportedAt: new Date().toISOString(), entries: list }, null, 2)],
    { type: 'application/json' },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aquacure-feedback-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
