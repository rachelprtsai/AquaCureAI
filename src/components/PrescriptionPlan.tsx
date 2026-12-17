import React, { useState } from 'react';
import { RepairPrescription } from '../types/diagnosis';
import {
  Wrench,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface PrescriptionPlanProps {
  prescription: RepairPrescription;
}

export const PrescriptionPlan: React.FC<PrescriptionPlanProps> = ({ prescription }) => {
  const [showBudgetBreakdown, setShowBudgetBreakdown] = useState(false);

  // Phases formatting
  const phases = [
    {
      step: '01',
      title: '第一階段：止水與源頭阻斷',
      desc: prescription.phase_1,
      badge: '首要關鍵',
      badgeColor: 'text-rose-800 bg-rose-50 border-rose-200',
      timing: '第 1~2 天',
      focus: '阻絕水源進入（衛浴暗管、磁磚填縫、窗框填縫）',
    },
    {
      step: '02',
      title: '第二階段：除鹼去霉與基底刮除',
      desc: prescription.phase_2,
      badge: '基底處理',
      badgeColor: 'text-amber-800 bg-amber-50 border-amber-200',
      timing: '第 3~4 天（含吹乾）',
      focus: '剷除白華碳酸鈣、高溫或弱酸草酸中和、通風乾燥',
    },
    {
      step: '03',
      title: '第三階段：深層滲透結晶防水與透氣面漆',
      desc: prescription.phase_3,
      badge: '長效復原',
      badgeColor: 'text-cyan-800 bg-cyan-50 border-cyan-200',
      timing: '第 5~6 天',
      focus: '矽酸質結晶深入毛細孔、抗鹼封閉底漆、防霉透氣面漆',
    },
  ];

  // Realistic budget cost breakdown (in TWD)
  const budgetBreakdown = [
    { item: '衛浴給水暗管打壓測漏與窗檯外側高空填縫檢測', estimate: 'NT$ 4,000 ~ 6,000', note: '確認無水壓暗漏' },
    { item: '衛浴淋浴區地磚重新施作環氧樹脂抗裂防霉填縫', estimate: 'NT$ 5,000 ~ 8,000', note: '含舊泥剔除與止水墩' },
    { item: '室內受損牆體大面積剔除粉刷層、草酸去鹼與強效除霉', estimate: 'NT$ 3,500 ~ 5,500', note: '刮除至堅實水泥層' },
    { item: '雙道無機矽酸質滲透結晶防水施作與抗鹼整平打磨', estimate: 'NT$ 4,500 ~ 7,500', note: '抗負水壓毛細結晶' },
    { item: '抗鹼封底漆與兩道防霉透氣乳膠面漆復原', estimate: 'NT$ 2,500 ~ 4,000', note: '含色票調色復原' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-800">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              師傅修繕處方箋（三階段標準工序）
            </h3>
            <p className="text-base text-slate-500">
              老屋防水抓漏核心：先斷水、再除鹼、後結晶（切忌表面直接上漆）
            </p>
          </div>
        </div>

        {/* Difficulty & Budget Top Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-lg text-base font-semibold text-slate-700">
            <span>難度評級：</span>
            <span className="text-cyan-800">{prescription.difficulty_level}</span>
          </div>
          <div className="flex items-center gap-1 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-base font-bold text-emerald-800 font-mono">
            <DollarSign className="w-3.5 h-3.5" />
            <span>{prescription.budget_range}</span>
          </div>
        </div>
      </div>

      {/* 3 Step Protocol Cards */}
      <div className="space-y-4 mt-6">
        {phases.map((p) => (
          <div
            key={p.step}
            className="border border-slate-200 rounded-xl p-4 sm:p-5 hover:border-slate-300 transition-all bg-white"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-bold text-base flex items-center justify-center shrink-0">
                  {p.step}
                </span>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">{p.title}</h4>
                  <span className="text-base text-slate-500">{p.focus}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className={`text-base px-2 py-0.5 rounded border font-semibold ${p.badgeColor}`}>
                  {p.badge}
                </span>
                <span className="text-base text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  {p.timing}
                </span>
              </div>
            </div>

            <div className="mt-3 text-base sm:text-lg text-slate-700 whitespace-pre-line leading-relaxed">
              {p.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Itemized Budget Breakdown Drawer */}
      <div className="mt-6 bg-slate-50 rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-700" />
            <span className="text-base font-bold text-slate-800">工程預算參考明細（含材料與水電泥作工資）</span>
            <span className="text-base font-mono font-bold text-emerald-700">
              約 {prescription.budget_range}
            </span>
          </div>

          <button
            onClick={() => setShowBudgetBreakdown(!showBudgetBreakdown)}
            className="text-base text-cyan-800 hover:text-cyan-950 font-medium flex items-center gap-1 transition-colors"
          >
            <span>{showBudgetBreakdown ? '收合估價單' : '展開施工分項明細'}</span>
            {showBudgetBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {showBudgetBreakdown && (
          <div className="mt-3 overflow-x-auto border-t border-slate-200 pt-3">
            <table className="w-full text-base text-left">
              <thead className="text-base text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-1.5 font-semibold">施作項目與工法</th>
                  <th className="py-1.5 font-semibold text-right">費用級距（新台幣）</th>
                  <th className="py-1.5 font-semibold pl-4">專業備註</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {budgetBreakdown.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/80">
                    <td className="py-2 font-medium text-slate-800">{row.item}</td>
                    <td className="py-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {row.estimate}
                    </td>
                    <td className="py-2 pl-4 text-slate-500 text-base">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Materials & Pro Tips Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-100">
        {/* Recommended Key Materials */}
        <div className="bg-cyan-50/50 rounded-xl p-4 border border-cyan-100">
          <span className="text-base font-bold text-cyan-900 flex items-center gap-1.5 mb-2.5">
            <CheckCircle className="w-3.5 h-3.5 text-cyan-700" />
            建議指定專業材料
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(prescription.key_materials || [
              '無機矽酸質滲透結晶防水材',
              '變性矽酮 MS Polymer 耐候密封膠',
              '環氧樹脂 Epoxy 耐磨磁磚填縫劑',
              '高耐鹼封閉底漆',
              '防霉透氣乳膠面漆',
            ]).map((mat, i) => (
              <span
                key={i}
                className="text-base bg-white text-cyan-900 border border-cyan-200 px-2.5 py-1 rounded-md shadow-2xs font-medium"
              >
                {mat}
              </span>
            ))}
          </div>
        </div>

        {/* 20-Year Master Pro Tips */}
        <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100">
          <span className="text-base font-bold text-amber-900 flex items-center gap-1.5 mb-2.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            20 年老師傅實務防雷警告
          </span>
          <ul className="space-y-1.5 text-base text-slate-700">
            {(prescription.pro_tips || [
              '切忌直接塗油性水泥漆或貼壁紙遮蓋，這樣水氣被悶在內部只會加速水泥砂漿粉化並爛進鋼筋！',
              '施工前請至少 3 天避免使用該側衛浴重度沖水，讓牆體內部蓄積水份先行蒸散。',
              '驗收時使用木材/建築含水率針刺檢測儀，測量值低於 12% 才能施作最後面漆。',
            ]).map((tip, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-amber-600 font-bold">・</span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
