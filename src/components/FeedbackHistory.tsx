import React, { useEffect, useState } from 'react';
import { DiagnosisReport } from '../types/diagnosis';
import { PRESCREEN_LABELS } from '../lib/prescreen';
import {
  HistoryRecord,
  addRecord,
  buildRecord,
  clearHistory,
  exportHistory,
  loadHistory,
  makeThumbnail,
  removeRecord,
} from '../lib/history';

type Verdict = 'correct' | 'incorrect' | 'unsure';

const VERDICTS: { key: Verdict; label: string }[] = [
  { key: 'correct', label: '準，和我看到的一樣' },
  { key: 'incorrect', label: '不太準' },
  { key: 'unsure', label: '不確定' },
];

export const FeedbackHistory: React.FC<{ report: DiagnosisReport }> = ({ report }) => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [correctKey, setCorrectKey] = useState<string>('');
  const [withThumb, setWithThumb] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => setHistory(loadHistory()), []);
  // 換一份報告就重置表單
  useEffect(() => {
    setVerdict(null);
    setCorrectKey('');
    setSaved(false);
  }, [report.id, report.prescreen]);

  const top = report.prescreen?.items[0];

  const handleSave = async () => {
    const thumb = withThumb && report.imagePath ? await makeThumbnail(report.imagePath) : undefined;
    const feedback = verdict
      ? { verdict, correctKey: verdict === 'correct' ? top?.key : correctKey || undefined }
      : undefined;
    setHistory(addRecord(buildRecord(report, feedback, thumb)));
    setSaved(true);
  };

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div
      className="bg-white rounded-2xl border-4 border-gray-900 p-5 sm:p-6"
      style={{ boxShadow: '6px 6px 0 #111827' }}
      data-testid="feedback-history"
    >
      <h2 className="text-xl font-bold text-slate-900">這次的判斷準嗎？存進我的鑑定紀錄</h2>
      <p className="text-lg text-slate-600 mt-1">
        紀錄只存在你這台裝置的瀏覽器裡，不會上傳。你的回饋可以匯出成檔案，日後用來訓練更準的模型。
      </p>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        {/* 回饋表單 */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <p className="text-lg font-bold text-slate-900">
            {top ? (
              <>AI 初篩判斷為「{top.label}」（{(top.score * 100).toFixed(1)}%），和你看到的一樣嗎？</>
            ) : (
              <>這份報告的判斷和你看到的一樣嗎？（開始初篩後，可以回饋初篩類別）</>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="判斷是否準確">
            {VERDICTS.map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => {
                  setVerdict(v.key);
                  setSaved(false);
                }}
                aria-pressed={verdict === v.key}
                className={`px-3 py-1.5 text-lg font-bold rounded-lg border-2 border-gray-900 ${
                  verdict === v.key ? 'bg-cyan-800 text-white' : 'bg-white text-gray-900 hover:bg-cyan-50'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {verdict === 'incorrect' && (
            <label className="block mt-3 text-lg text-slate-700">
              你覺得比較像哪一種？
              <select
                value={correctKey}
                onChange={(e) => setCorrectKey(e.target.value)}
                className="mt-1 block w-full rounded-lg border-2 border-gray-900 bg-white px-2 py-1.5 text-lg"
              >
                <option value="">請選擇</option>
                {PRESCREEN_LABELS.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.zh}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="mt-3 flex items-start gap-2 text-lg text-slate-700">
            <input
              type="checkbox"
              checked={withThumb}
              onChange={(e) => setWithThumb(e.target.checked)}
              className="mt-1"
            />
            <span>一併保存照片縮圖（224 像素，不含拍攝地點等資訊），匯出時可作為標註資料</span>
          </label>

          <button
            type="button"
            onClick={handleSave}
            className="mt-4 px-4 py-2 text-lg font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg border-2 border-gray-900"
            style={{ boxShadow: '3px 3px 0 #111827' }}
          >
            儲存到我的紀錄
          </button>
          {saved && <p className="mt-2 text-lg font-bold text-emerald-700" role="status">已儲存到這台裝置。</p>}
        </div>

        {/* 歷史紀錄 */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900">我的鑑定紀錄（{history.length} 筆）</h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => exportHistory(history)}
                disabled={!history.length}
                className="px-3 py-1 text-base font-bold rounded-lg border-2 border-gray-900 bg-white hover:bg-cyan-50 disabled:opacity-40"
              >
                匯出紀錄
              </button>
              <button
                type="button"
                onClick={() => setHistory(clearHistory())}
                disabled={!history.length}
                className="px-3 py-1 text-base font-bold rounded-lg border-2 border-gray-900 bg-white hover:bg-rose-50 disabled:opacity-40"
              >
                清除全部
              </button>
            </div>
          </div>
          {history.length === 0 ? (
            <p className="mt-3 text-lg text-slate-500">還沒有紀錄。儲存後，可以比較同一面牆不同時間的急迫度變化。</p>
          ) : (
            <ul className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
              {history.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5">
                  {r.thumbnail ? (
                    <img src={r.thumbnail} alt="" className="w-12 h-12 rounded object-cover border border-slate-200" />
                  ) : (
                    <div className="w-12 h-12 rounded bg-slate-100 border border-slate-200" aria-hidden="true" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-lg font-bold text-slate-900 truncate">{r.caseTitle}</p>
                    <p className="text-base text-slate-600">
                      {fmt(r.savedAt)}｜急迫度 {r.urgency}
                      {r.prescreenTop && <>｜初篩 {r.prescreenTop.label}</>}
                      {r.feedback && (
                        <>｜回饋：{r.feedback.verdict === 'correct' ? '準' : r.feedback.verdict === 'incorrect' ? '不太準' : '不確定'}</>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHistory(removeRecord(r.id))}
                    className="text-base font-bold text-rose-700 hover:underline"
                    aria-label={`刪除 ${r.caseTitle} 的紀錄`}
                  >
                    刪除
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
