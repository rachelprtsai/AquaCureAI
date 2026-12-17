import React from 'react';
import { RootCauseAnalysis } from '../types/diagnosis';
import { GitBranch, ShieldAlert, ArrowRight, CheckCircle2, Waves, Building2 } from 'lucide-react';

interface RootCauseCardProps {
  analysis: RootCauseAnalysis;
  houseAge: number | string;
  userContext: string;
}

export const RootCauseCard: React.FC<RootCauseCardProps> = ({
  analysis,
  houseAge,
  userContext,
}) => {
  // Pathway steps breakdown
  const pathwaySteps = analysis.moisture_pathway
    ? analysis.moisture_pathway.split(/→|->/).map((s) => s.trim())
    : [
        '衛浴淋浴噴濺水',
        '磁磚接縫破損處',
        '地磚下砂漿層蓄水',
        '虹吸上升至隔間牆',
        '窗檯下蒸發析出白華',
      ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              推測滲漏根源與水氣路徑推理
            </h3>
            <p className="text-base text-slate-500">
              結合多模態影像特徵與屋齡（{houseAge}年）衛浴隔間動態交叉比對
            </p>
          </div>
        </div>

        {analysis.confidence_rating && (
          <div className="flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-base font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>AI 診斷信心度：{analysis.confidence_rating}</span>
          </div>
        )}
      </div>

      {/* Primary Root Cause Highlight Banner */}
      <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-amber-50/80 via-white to-cyan-50/60 border border-amber-200/80">
        <span className="text-base font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
          <Waves className="w-3.5 h-3.5 text-amber-700" />
          主要推估滲水源頭
        </span>
        <p className="text-lg sm:text-lg font-semibold text-slate-900 mt-1.5 leading-relaxed">
          {analysis.primary_cause}
        </p>

        {userContext && (
          <div className="mt-3 pt-3 border-t border-amber-200/60 flex items-start gap-2 text-base text-slate-600">
            <span className="font-semibold text-slate-700 shrink-0">現場情境印證：</span>
            <span className="italic">「{userContext}」</span>
          </div>
        )}
      </div>

      {/* Water Pathway Step-by-Step Flow */}
      <div className="mt-6">
        <span className="text-base font-bold text-slate-700 block mb-3">
          微觀水氣滲透與蒸發路徑推理（Moisture Pathway）：
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 relative">
          {pathwaySteps.map((step, idx) => (
            <div
              key={idx}
              className="bg-slate-50 border border-slate-200 rounded-lg p-3 relative flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-base font-mono font-bold text-cyan-800 bg-cyan-100/70 px-1.5 py-0.5 rounded">
                  階段 0{idx + 1}
                </span>
                {idx < pathwaySteps.length - 1 && (
                  <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-slate-400 absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-0.5" />
                )}
              </div>
              <p className="text-base font-medium text-slate-800 leading-snug">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contributing Factors & Structural Risk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 pt-5 border-t border-slate-100">
        {/* Contributing Factors */}
        <div>
          <h4 className="text-base font-bold text-slate-700 mb-2.5 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-500" />
            次要促發與加劇因子
          </h4>
          <ul className="space-y-2">
            {analysis.contributing_factors.map((factor, idx) => (
              <li key={idx} className="flex items-start gap-2 text-base text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-700 shrink-0 mt-1.5" />
                <span className="leading-relaxed">{factor}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Structural Context Impact */}
        <div className="bg-rose-50/50 rounded-xl p-4 border border-rose-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-rose-800 text-base font-bold mb-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>結構安全性與長期壽命評估</span>
            </div>
            <p className="text-base text-slate-700 leading-relaxed">
              {analysis.structural_context}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-rose-200/60 text-base text-rose-700 font-medium">
            提示：水泥中性化與酸鹼失衡若任由水氣侵入超過 6 個月，修繕難度與泥作工資將增加 80% 以上。
          </div>
        </div>
      </div>
    </div>
  );
};
