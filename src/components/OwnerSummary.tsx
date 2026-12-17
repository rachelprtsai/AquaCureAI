import React from 'react';
import { DiagnosisReport } from '../types/diagnosis';

// 依 frontend-design Skill 的寫作原則：以屋主看得懂的白話，先回答「嚴不嚴重、為什麼、要花多少、下一步做什麼」。

interface Verdict {
  label: string;
  advice: string;
  tone: string; // Tailwind classes for the verdict badge
}

function verdictFor(urgency: number): Verdict {
  if (urgency >= 80) {
    return { label: '需要盡快處理', advice: '漏水還在持續，建議這一兩週內請師傅來看。', tone: 'bg-rose-600 text-white' };
  }
  if (urgency >= 60) {
    return { label: '建議近期處理', advice: '問題正在擴大，建議一個月內安排檢修。', tone: 'bg-orange-500 text-gray-900' };
  }
  if (urgency >= 40) {
    return { label: '可以排時間處理', advice: '目前影響有限，可在下次整修時一起處理。', tone: 'bg-yellow-400 text-gray-900' };
  }
  return { label: '先觀察即可', advice: '保持通風並留意範圍是否擴大。', tone: 'bg-emerald-500 text-gray-900' };
}

export const OwnerSummary: React.FC<{ report: DiagnosisReport }> = ({ report }) => {
  const urgency = report.radar_scores.urgency_index;
  const verdict = verdictFor(urgency);
  const rx = report.repair_prescription;

  return (
    <section
      aria-labelledby="owner-summary-title"
      className="bg-white rounded-2xl border-4 border-gray-900 p-5 sm:p-6"
      style={{ boxShadow: '6px 6px 0 #111827' }}
      data-testid="owner-summary"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
        <div className="shrink-0">
          <span className={`inline-block rounded-xl border-2 border-gray-900 px-4 py-2 text-xl sm:text-2xl font-extrabold ${verdict.tone}`}>
            {verdict.label}
          </span>
          <p className="mt-1.5 text-base text-slate-600">急迫度 {urgency} 分（滿分 100）</p>
        </div>
        <div>
          <h2 id="owner-summary-title" className="text-xl sm:text-2xl font-bold text-slate-900">
            屋主重點：{verdict.advice}
          </h2>
          <p className="text-base text-slate-500 mt-1">以下為 AI 依照片與屋況推估的結果，實際狀況請以師傅現場檢查為準。</p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <dt className="text-lg font-bold text-slate-900">水最可能從哪裡來</dt>
          <dd className="mt-1.5 text-lg text-slate-700 leading-relaxed line-clamp-4">{report.root_cause_analysis.primary_cause}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <dt className="text-lg font-bold text-slate-900">大概要花多少、找誰修</dt>
          <dd className="mt-1.5 text-lg text-slate-700 leading-relaxed">
            <span className="block text-lg font-bold text-slate-900">{rx.budget_range}</span>
            <span className="block">{rx.difficulty_level}</span>
            {rx.recommended_timeline && <span className="block">工期：{rx.recommended_timeline}</span>}
          </dd>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <dt className="text-lg font-bold text-slate-900">下一步</dt>
          <dd className="mt-1.5 text-lg text-slate-700 leading-relaxed">
            先止水、找出漏水源頭，再處理壁癌與重新油漆。
            <a href="#section-prescription" className="block mt-2 font-bold text-cyan-800 underline underline-offset-2 hover:text-cyan-950">
              查看三階段修繕步驟
            </a>
          </dd>
        </div>
      </dl>
    </section>
  );
};
