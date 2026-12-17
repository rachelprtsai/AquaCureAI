import React, { useState } from 'react';
import { RadarScores } from '../types/diagnosis';
import { ShieldCheck, AlertTriangle, Flame, Droplets, Sparkles } from 'lucide-react';

interface RadarChartProps {
  scores: RadarScores;
}

interface DimensionMeta {
  key: keyof RadarScores;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  desc: string;
  safeThreshold: number;
}

const DIMENSIONS: DimensionMeta[] = [
  {
    key: 'moisture_saturation',
    label: '潮濕滲透度',
    shortLabel: '含水量',
    icon: <Droplets className="w-4 h-4 text-cyan-600" />,
    desc: '水氣侵入水泥砂漿孔隙深度與飽和含水率（洗澡後有明顯擴大跡象）',
    safeThreshold: 35,
  },
  {
    key: 'efflorescence_severity',
    label: '表面粉化度',
    shortLabel: '白華粉化',
    icon: <Sparkles className="w-4 h-4 text-amber-600" />,
    desc: '白華（毛狀碳酸鈣結晶）析出密度與底漆脫層碎裂比例',
    safeThreshold: 30,
  },
  {
    key: 'rebar_rust_risk',
    label: '鋼筋受損風險',
    shortLabel: '鋼筋鏽蝕',
    icon: <ShieldCheck className="w-4 h-4 text-blue-600" />,
    desc: '評估水氣與中性化是否已突破保護層侵蝕結構樑柱內部鋼筋',
    safeThreshold: 40,
  },
  {
    key: 'mold_hazard',
    label: '黴菌致敏危害',
    shortLabel: '黴菌威脅',
    icon: <Flame className="w-4 h-4 text-rose-600" />,
    desc: '黑黴斑孢子對居家呼吸道、皮膚過敏之生物危害指標',
    safeThreshold: 30,
  },
  {
    key: 'urgency_index',
    label: '修繕急迫度',
    shortLabel: '急迫指數',
    icon: <AlertTriangle className="w-4 h-4 text-orange-600" />,
    desc: '綜合滲水頻率、居住健康與後續結構修復成本之立即處置權重',
    safeThreshold: 45,
  },
];

export const RadarChart: React.FC<RadarChartProps> = ({ scores }) => {
  const [showBaseline, setShowBaseline] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const size = 320;
  const center = size / 2;
  const radius = size * 0.38;

  // Calculate coordinates for 5 dimensions (top is -90 deg)
  const getCoordinates = (index: number, value: number, maxRadius: number) => {
    const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2;
    const r = (value / 100) * maxRadius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y, angle };
  };

  // Concentric polygon points (for 20, 40, 60, 80, 100)
  const gridLevels = [20, 40, 60, 80, 100];
  const gridPolygons = gridLevels.map((level) => {
    const points = DIMENSIONS.map((_, i) => {
      const { x, y } = getCoordinates(i, level, radius);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return { level, points };
  });

  // Current scores polygon
  const scorePoints = DIMENSIONS.map((dim, i) => {
    const value = Math.min(100, Math.max(0, scores[dim.key] ?? 50));
    const { x, y } = getCoordinates(i, value, radius);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  // Safe baseline polygon (fixed at 20-25)
  const baselinePoints = DIMENSIONS.map((_, i) => {
    const { x, y } = getCoordinates(i, 20, radius);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  // Helper for status badge
  const getSeverityTier = (val: number) => {
    if (val >= 80) return { label: '極重度警戒', color: 'text-rose-700 bg-rose-50 border-rose-200' };
    if (val >= 60) return { label: '顯著危害', color: 'text-orange-700 bg-orange-50 border-orange-200' };
    if (val >= 40) return { label: '中度異常', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: '安全範圍', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  const overallScore = Math.round(
    (scores.moisture_saturation +
      scores.efflorescence_severity +
      scores.rebar_rust_risk +
      scores.mold_hazard +
      scores.urgency_index) /
      5
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">
            五維結構健康與安全評估雷達
          </h3>
          <p className="text-base text-slate-500 mt-0.5">
            依據 20 年結構防水鑑定標準，量化水氣滲透、粉化及鋼筋危害程度（0-100）
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-base text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showBaseline}
              onChange={(e) => setShowBaseline(e.target.checked)}
              className="rounded border-slate-300 text-cyan-700 focus:ring-cyan-500"
            />
            <span>對照標準健康宅基準（20分）</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-5">
        {/* Radar SVG Area */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
          <div className="relative w-full max-w-[480px] aspect-[440/348]">
            <svg
              viewBox={`-60 -14 ${size + 120} ${size + 28}`}
              className="w-full h-full overflow-visible"
              aria-label="結構健康雷達圖"
            >
              {/* Background Concentric Pentagons */}
              {gridPolygons.map(({ level, points }) => (
                <polygon
                  key={level}
                  points={points}
                  fill={level === 100 ? '#f8fafc' : 'none'}
                  stroke={level === 100 ? '#cbd5e1' : '#e2e8f0'}
                  strokeWidth={level === 100 ? 1.5 : 1}
                  strokeDasharray={level % 40 === 0 ? 'none' : '2,2'}
                />
              ))}

              {/* Grid Axis Radii */}
              {DIMENSIONS.map((_, i) => {
                const { x, y } = getCoordinates(i, 100, radius);
                return (
                  <line
                    key={i}
                    x1={center}
                    y1={center}
                    x2={x}
                    y2={y}
                    stroke="#cbd5e1"
                    strokeWidth={1}
                  />
                );
              })}

              {/* Grid level labels */}
              {[40, 80, 100].map((lvl) => {
                const { y } = getCoordinates(0, lvl, radius);
                return (
                  <text
                    key={lvl}
                    x={center + 6}
                    y={y + 10}
                    className="text-base fill-slate-400 font-mono tabular-nums select-none"
                  >
                    {lvl}
                  </text>
                );
              })}

              {/* Baseline Safe Household Polygon */}
              {showBaseline && (
                <polygon
                  points={baselinePoints}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={1.5}
                  strokeDasharray="4,4"
                  className="opacity-70 transition-opacity"
                />
              )}

              {/* Current Diagnostic Area */}
              <polygon
                points={scorePoints}
                fill="rgba(14, 116, 144, 0.22)"
                stroke="#0e7490"
                strokeWidth={2.5}
                strokeLinejoin="round"
                className="transition-all duration-500 ease-out"
              />

              {/* Vertex Dots & Interactive Target */}
              {DIMENSIONS.map((dim, i) => {
                const val = scores[dim.key] ?? 50;
                const { x, y } = getCoordinates(i, val, radius);
                const isHovered = hoveredIndex === i;

                return (
                  <g
                    key={dim.key}
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 7 : 5}
                      fill={val > 70 ? '#e11d48' : '#0e7490'}
                      stroke="#ffffff"
                      strokeWidth={2}
                      className="transition-all duration-200"
                    />
                  </g>
                );
              })}

              {/* Outer Axis Labels */}
              {DIMENSIONS.map((dim, i) => {
                const val = scores[dim.key] ?? 0;
                const { x, y } = getCoordinates(i, 118, radius);
                const isHovered = hoveredIndex === i;

                return (
                  <text
                    key={`label-${dim.key}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-xl font-semibold transition-colors cursor-pointer select-none ${
                      isHovered ? 'fill-cyan-800 font-bold' : 'fill-slate-700'
                    }`}
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    {dim.shortLabel} ({val})
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center gap-4 text-base text-slate-500 mt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-cyan-700/30 border border-cyan-700 inline-block"></span>
              <span>本次檢測值</span>
            </span>
            {showBaseline && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 inline-block"></span>
                <span>標準健康居所基準 (20分)</span>
              </span>
            )}
          </div>
        </div>

        {/* Dimension Metrics Card List */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 flex items-center justify-between mb-3">
            <div>
              <span className="text-base text-slate-500 block">全指標綜合風險均分</span>
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {overallScore}
                <span className="text-base text-slate-400 font-normal"> / 100</span>
              </span>
            </div>
            <div className="text-right">
              <span className="text-base text-slate-500 block">整體風險定級</span>
              <span className="text-base font-semibold px-2 py-0.5 rounded border text-rose-800 bg-rose-50 border-rose-200">
                {overallScore >= 75 ? '重度危害・需立即止漏' : overallScore >= 50 ? '中度異常・防護受損' : '輕度問題'}
              </span>
            </div>
          </div>

          {DIMENSIONS.map((dim, i) => {
            const val = scores[dim.key] ?? 0;
            const tier = getSeverityTier(val);
            const isHovered = hoveredIndex === i;

            return (
              <div
                key={dim.key}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`p-2.5 rounded-lg border transition-all ${
                  isHovered
                    ? 'border-cyan-500 bg-cyan-50/50 shadow-xs'
                    : 'border-slate-100 bg-white hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {dim.icon}
                    <span className="text-base font-semibold text-slate-800">{dim.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-base px-1.5 py-0.5 rounded border font-medium ${tier.color}`}>
                      {tier.label}
                    </span>
                    <span className="text-lg font-bold font-mono tabular-nums text-slate-900 w-8 text-right">
                      {val}
                    </span>
                  </div>
                </div>

                {/* Mini progress track */}
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      val >= 80 ? 'bg-rose-600' : val >= 60 ? 'bg-orange-500' : val >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                  />
                </div>

                <p className="text-base text-slate-500 mt-1 line-clamp-1">{dim.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
