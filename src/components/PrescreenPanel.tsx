import React, { useState } from 'react';
import { ScanSearch, Loader2, Cpu, AlertCircle } from 'lucide-react';
import { runPrescreen, PrescreenResult, PrescreenProgress, isLikelyWall, isConfident } from '../lib/prescreen';

interface PrescreenPanelProps {
  imageSrc: string;
  result: PrescreenResult | null;
  onResult: (r: PrescreenResult | null) => void;
}

/** 照片不像牆面、或分數太接近時的提醒 */
export const PrescreenNotice: React.FC<{ result: PrescreenResult }> = ({ result }) => {
  if (!isLikelyWall(result)) {
    const like = result.nonWallTop ? `，看起來比較像「${result.nonWallTop.label}」` : '';
    return (
      <div className="mb-2 flex items-start gap-1.5 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900" role="alert" data-testid="prescreen-not-wall">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>這張照片可能不是牆面</strong>（牆面可能性 {((result.wallScore ?? 0) * 100).toFixed(0)}%{like}）。
          下方分數只是在 6 種牆面狀況中比較相對接近哪一個，沒有參考價值。請改上傳牆面、天花板或窗框的照片。
        </span>
      </div>
    );
  }
  if (!isConfident(result)) {
    return (
      <div className="mb-2 flex items-start gap-1.5 rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs text-slate-700" data-testid="prescreen-low-confidence">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>各類分數很接近，模型沒有把握，請以專家鑑定結果為準。</span>
      </div>
    );
  }
  return null;
};

export const PrescreenBars: React.FC<{ result: PrescreenResult; compact?: boolean }> = ({ result, compact }) => (
  <div className="space-y-1.5">
    {result.items.map((item, idx) => (
      <div key={item.key} className="flex items-center gap-2 text-xs">
        <span className={`w-24 shrink-0 ${idx === 0 ? 'font-bold text-slate-900' : 'text-slate-600'}`}>{item.label}</span>
        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${idx === 0 ? 'bg-cyan-700' : 'bg-cyan-300'}`}
            style={{ width: `${Math.max(2, item.score * 100)}%` }}
          />
        </div>
        <span className="w-12 text-right tabular-nums text-slate-700">{(item.score * 100).toFixed(1)}%</span>
      </div>
    ))}
    {!compact && (
      <p className="text-[11px] text-slate-500 pt-1">
        模型 {result.model}｜{result.device === 'webgpu' ? 'WebGPU' : 'WASM'}｜{(result.elapsedMs / 1000).toFixed(1)} 秒
      </p>
    )}
  </div>
);

export const PrescreenPanel: React.FC<PrescreenPanelProps> = ({ imageSrc, result, onResult }) => {
  const [running, setRunning] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!imageSrc) return;
    setRunning(true);
    setError(null);
    setProgressText('準備模型中');
    try {
      const r = await runPrescreen(imageSrc, (p: PrescreenProgress) => {
        if (p.status === 'progress' && typeof p.progress === 'number') {
          setProgressText(`下載模型 ${Math.round(p.progress)}%`);
        } else if (p.status === 'inferring') {
          setProgressText('分析照片中');
        }
      });
      onResult(r);
    } catch (err: any) {
      setError(`初篩失敗：${err?.message || '未知錯誤'}。仍可直接進行專家鑑定。`);
      onResult(null);
    } finally {
      setRunning(false);
      setProgressText('');
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50/40 p-3.5" data-testid="prescreen-panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-cyan-700" />
            AI 影像初篩（瀏覽器本機執行）
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            以 Transformers.js 執行 CLIP 模型，照片不會上傳。第一次使用需下載約 150MB 模型，之後由瀏覽器快取。
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={!imageSrc || running}
          className="px-3 py-1.5 text-xs font-bold text-cyan-900 bg-white border border-cyan-700 rounded-lg hover:bg-cyan-50 disabled:opacity-50 flex items-center gap-1.5"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanSearch className="w-3.5 h-3.5" />}
          <span>{running ? progressText || '執行中' : result ? '重新初篩' : '開始初篩'}</span>
        </button>
      </div>

      {!imageSrc && <p className="text-[11px] text-slate-500 mt-2">請先選擇範例或上傳照片。</p>}

      {error && (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-rose-700">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && !running && (
        <div className="mt-3">
          <PrescreenNotice result={result} />
          <PrescreenBars result={result} />
          <p className="text-[11px] text-slate-500 mt-1">初篩結果會一併提供給專家鑑定模型參考，僅供初步判斷。</p>
        </div>
      )}
    </div>
  );
};
