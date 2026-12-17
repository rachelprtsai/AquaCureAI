import React, { useEffect, useState } from 'react';
import { DiagnosisReport } from '../types/diagnosis';
import {
  ExperienceEntry,
  HELPFUL_PARTS,
  NEXT_STEPS,
  addExperience,
  clearExperience,
  exportExperience,
  loadExperience,
  summarize,
} from '../lib/experience';

const SCALE = [
  { v: 1, face: '😣', label: '很沒幫助' },
  { v: 2, face: '🙁', label: '沒什麼幫助' },
  { v: 3, face: '😐', label: '普通' },
  { v: 4, face: '🙂', label: '有幫助' },
  { v: 5, face: '🤩', label: '很有幫助' },
];
const EASE_LABELS = ['很難用', '有點難', '普通', '容易', '非常容易'];

const Scale: React.FC<{
  name: string;
  value: number;
  onChange: (v: number) => void;
  labels: string[];
}> = ({ name, value, onChange, labels }) => (
  <div className="mt-2 grid grid-cols-5 gap-2" role="radiogroup" aria-label={name}>
    {SCALE.map((s, i) => (
      <button
        key={s.v}
        type="button"
        role="radio"
        aria-checked={value === s.v}
        onClick={() => onChange(s.v)}
        className={`flex flex-col items-center gap-1 rounded-xl border-2 border-gray-900 px-1 py-2 text-base font-bold transition-colors ${
          value === s.v ? 'bg-cyan-800 text-white' : 'bg-white text-gray-900 hover:bg-cyan-50'
        }`}
      >
        <span className="text-3xl leading-none" aria-hidden="true">
          {s.face}
        </span>
        <span>{labels[i]}</span>
      </button>
    ))}
  </div>
);

export const UserFeedback: React.FC<{ report: DiagnosisReport }> = ({ report }) => {
  const [entries, setEntries] = useState<ExperienceEntry[]>([]);
  const [helpfulness, setHelpfulness] = useState(0);
  const [ease, setEase] = useState(0);
  const [parts, setParts] = useState<string[]>([]);
  const [nextStep, setNextStep] = useState('');
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => setEntries(loadExperience()), []);
  useEffect(() => {
    setHelpfulness(0);
    setEase(0);
    setParts([]);
    setNextStep('');
    setComment('');
    setSent(false);
  }, [report.id]);

  const togglePart = (k: string) =>
    setParts((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  const canSubmit = helpfulness > 0 && ease > 0;

  const submit = () => {
    if (!canSubmit) return;
    setEntries(
      addExperience({
        reportId: report.id,
        caseTitle: report.caseTitle,
        helpfulness,
        ease,
        helpfulParts: parts,
        nextStep: nextStep || undefined,
        comment: comment.trim() || undefined,
      }),
    );
    setSent(true);
  };

  const stats = summarize(entries);

  return (
    <div
      className="bg-white rounded-2xl border-4 border-gray-900 p-5 sm:p-6"
      style={{ boxShadow: '6px 6px 0 #111827' }}
      data-testid="user-feedback"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900">使用者回饋：這份報告幫上忙了嗎？</h2>
        <span className="text-base text-slate-500">約 30 秒・只存在這台裝置</span>
      </div>
      <p className="text-lg text-slate-600 mt-1">
        你的回饋會用來評估這個工具的實用度與易用性，並決定下一版要先改善哪個部分。
      </p>

      {sent ? (
        <div className="mt-4 rounded-xl border-2 border-emerald-600 bg-emerald-50 p-4" role="status">
          <p className="font-extrabold text-emerald-800">謝謝你的回饋！已儲存到這台裝置。</p>
          <p className="mt-1 text-lg text-emerald-900">
            {nextStep === 'contractor'
              ? '找師傅時，可以先按上方「匯出鑑定書」，把報告給師傅看，比較好溝通與比價。'
              : nextStep === 'observe'
                ? '觀察期間可以隔幾週再拍一次同一面牆，存進「我的鑑定紀錄」比較急迫度有沒有變化。'
                : '記得 AI 只是輔助判讀，情況變嚴重時請找師傅現場確認。'}
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-3 text-lg font-bold text-emerald-800 underline"
          >
            再填一次
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-lg font-bold text-slate-900">
                1. 這份報告對你有幫助嗎？<span className="text-rose-600">*</span>
              </legend>
              <Scale name="報告幫助程度" value={helpfulness} onChange={setHelpfulness} labels={SCALE.map((s) => s.label)} />
            </fieldset>
            <fieldset>
              <legend className="text-lg font-bold text-slate-900">
                2. 整個操作過程容易嗎？<span className="text-rose-600">*</span>
              </legend>
              <Scale name="操作容易程度" value={ease} onChange={setEase} labels={EASE_LABELS} />
            </fieldset>
          </div>

          <div className="space-y-5">
            <fieldset>
              <legend className="text-lg font-bold text-slate-900">3. 哪些部分最有用？（可複選）</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {HELPFUL_PARTS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    aria-pressed={parts.includes(p.key)}
                    onClick={() => togglePart(p.key)}
                    className={`px-3 py-1.5 text-lg font-bold rounded-full border-2 border-gray-900 ${
                      parts.includes(p.key) ? 'bg-amber-300 text-gray-900' : 'bg-white text-gray-900 hover:bg-amber-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-lg font-bold text-slate-900">4. 看完報告，你接下來打算？</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {NEXT_STEPS.map((s) => (
                  <label
                    key={s.key}
                    className={`flex items-center gap-2 rounded-lg border-2 border-gray-900 px-3 py-2 text-lg font-bold cursor-pointer ${
                      nextStep === s.key ? 'bg-cyan-50' : 'bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="next-step"
                      value={s.key}
                      checked={nextStep === s.key}
                      onChange={() => setNextStep(s.key)}
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block text-lg font-bold text-slate-900">
              5. 還希望 App 多做什麼？（選填）
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, 300))}
                rows={3}
                placeholder="例如：希望能比較兩次拍照的變化、想知道附近的師傅…"
                className="mt-2 block w-full rounded-lg border-2 border-gray-900 px-3 py-2 text-lg font-normal"
              />
              <span className="block text-right text-base font-normal text-slate-500">{comment.length}/300</span>
            </label>
          </div>

          <div className="lg:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="px-5 py-2.5 text-lg font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg border-2 border-gray-900 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ boxShadow: '3px 3px 0 #111827' }}
            >
              送出回饋
            </button>
            {!canSubmit && <span className="text-base text-slate-500">請先回答第 1、2 題</span>}
          </div>
        </div>
      )}

      {stats && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
          <p className="text-lg text-slate-700">
            這台裝置已有 <strong>{stats.count}</strong> 則回饋｜平均幫助程度{' '}
            <strong>{stats.helpfulness.toFixed(1)}</strong>／5｜平均容易程度 <strong>{stats.ease.toFixed(1)}</strong>／5
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => exportExperience(entries)}
              className="px-3 py-1 text-base font-bold rounded-lg border-2 border-gray-900 bg-white hover:bg-cyan-50"
            >
              匯出回饋
            </button>
            <button
              type="button"
              onClick={() => setEntries(clearExperience())}
              className="px-3 py-1 text-base font-bold rounded-lg border-2 border-gray-900 bg-white hover:bg-rose-50"
            >
              清除
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
