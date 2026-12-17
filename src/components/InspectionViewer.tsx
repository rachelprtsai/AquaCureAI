import React, { useState, useRef } from 'react';
import { ExteriorSymptoms, ExteriorSymptomItem } from '../types/diagnosis';
import { Eye, Search, Layers, AlertCircle, Info, Maximize2 } from 'lucide-react';

interface InspectionViewerProps {
  imagePath: string;
  symptoms: ExteriorSymptoms;
  caseTitle: string;
}

export const InspectionViewer: React.FC<InspectionViewerProps> = ({
  imagePath,
  symptoms,
  caseTitle,
}) => {
  const [viewMode, setViewMode] = useState<'annotated' | 'original' | 'loupe'>('annotated');
  const [activePin, setActivePin] = useState<ExteriorSymptomItem | null>(
    symptoms.features[0] || null
  );
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50 });
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y });
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'critical':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'severe':
        return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'moderate':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const getSeverityZh = (sev: string) => {
    switch (sev) {
      case 'critical':
        return '極重度病斑';
      case 'severe':
        return '重度受損';
      case 'moderate':
        return '中度病變';
      default:
        return '輕微徵狀';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      {/* Top Header & View Modes */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
              多模態病徵識別
            </span>
            <span className="text-base text-slate-500">已偵測 {symptoms.features.length} 處核心結構病變</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mt-1">{caseTitle}</h3>
        </div>

        {/* View Mode Segmented Controls */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            onClick={() => setViewMode('annotated')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-base font-medium rounded-md transition-all ${
              viewMode === 'annotated'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-700" />
            <span>病徵熱點</span>
          </button>
          <button
            onClick={() => setViewMode('loupe')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-base font-medium rounded-md transition-all ${
              viewMode === 'loupe'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="w-3.5 h-3.5 text-cyan-700" />
            <span>放大巡檢鏡</span>
          </button>
          <button
            onClick={() => setViewMode('original')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-base font-medium rounded-md transition-all ${
              viewMode === 'original'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span>原始照</span>
          </button>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border-b border-slate-100">
        {/* Photo Viewport */}
        <div className="lg:col-span-8 bg-slate-900 relative min-h-[380px] flex items-center justify-center select-none overflow-hidden group">
          <div
            ref={imageContainerRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHoveringImage(true)}
            onMouseLeave={() => setIsHoveringImage(false)}
            className="relative w-full h-full max-h-[560px] flex items-center justify-center cursor-crosshair overflow-hidden"
          >
            <img
              src={imagePath}
              alt="老屋壁癌與滲漏水現場照片"
              className="w-full h-full object-contain max-h-[560px]"
              referrerPolicy="no-referrer"
            />

            {/* Hotspot Markers when in 'annotated' mode */}
            {viewMode === 'annotated' &&
              symptoms.features.map((item, idx) => {
                const isSelected = activePin?.name === item.name;
                const posX = item.x ?? (20 + idx * 18);
                const posY = item.y ?? (70 + (idx % 2) * 15);

                return (
                  <div
                    key={item.name}
                    style={{ left: `${posX}%`, top: `${posY}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin(item);
                    }}
                  >
                    <div className="relative group/pin">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-base font-bold font-mono transition-transform duration-200 shadow-md ${
                          isSelected
                            ? 'bg-rose-600 text-white scale-110 ring-4 ring-rose-400/40'
                            : 'bg-cyan-700 text-white hover:scale-110 ring-2 ring-white'
                        }`}
                      >
                        {idx + 1}
                      </div>

                      {/* Tooltip on pin hover */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/pin:block z-30 pointer-events-none whitespace-nowrap">
                        <div className="bg-slate-900/90 text-white text-base px-2 py-1 rounded shadow-lg backdrop-blur-xs">
                          {item.name}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

            {/* Interactive Loupe Magnifier */}
            {viewMode === 'loupe' && isHoveringImage && (
              <div
                style={{
                  left: `${loupePos.x}%`,
                  top: `${loupePos.y}%`,
                  backgroundImage: `url(${imagePath})`,
                  backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                  backgroundSize: '350%',
                }}
                className="pointer-events-none absolute w-44 h-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white shadow-2xl z-30 ring-2 ring-cyan-500 overflow-hidden"
              >
                <div className="absolute inset-0 border border-slate-900/20 rounded-full" />
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/80 text-base text-white px-2 py-0.5 rounded-full font-mono">
                  3.5x 微觀放大
                </div>
              </div>
            )}

            {/* Fullscreen Button */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="absolute bottom-3 right-3 p-2 bg-slate-900/70 hover:bg-slate-900 text-white rounded-lg backdrop-blur-xs transition-colors"
              title="全螢幕檢視照片"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Feature Inspection Sidebar / Detail */}
        <div className="lg:col-span-4 p-5 flex flex-col justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-base font-bold text-slate-700">病徵切片鑑定</span>
              <span className="text-base text-slate-400">點擊點位查看</span>
            </div>

            {/* Feature quick selector list */}
            <div className="flex flex-wrap gap-1.5 my-3">
              {symptoms.features.map((item, idx) => (
                <button
                  key={item.name}
                  onClick={() => setActivePin(item)}
                  className={`text-base px-2.5 py-1 rounded-md transition-all text-left font-medium ${
                    activePin?.name === item.name
                      ? 'bg-cyan-800 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-mono mr-1">#{idx + 1}</span>
                  {item.name}
                </button>
              ))}
            </div>

            {/* Selected feature card */}
            {activePin && (
              <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-xs space-y-3 mt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900">{activePin.name}</h4>
                  <span
                    className={`text-base px-2 py-0.5 rounded border font-semibold ${getSeverityBadge(
                      activePin.severity
                    )}`}
                  >
                    {getSeverityZh(activePin.severity)}
                  </span>
                </div>

                <div className="text-base text-slate-600">
                  <span className="font-semibold text-slate-500 block mb-0.5">病徵位置：</span>
                  <p className="bg-slate-50 p-2 rounded border border-slate-100 text-slate-800">
                    {activePin.location}
                  </p>
                </div>

                <div className="text-base text-slate-600">
                  <span className="font-semibold text-slate-500 block mb-0.5">病理與特徵描述：</span>
                  <p className="leading-relaxed text-slate-700">{activePin.description}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80">
            <div className="flex items-start gap-2 text-base text-slate-500 bg-amber-50/70 p-2.5 rounded-lg border border-amber-200/60">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>師傅觀察提示：</strong>
                窗檯下緣出現黑黴與大面積白華，代表水氣已自背後磚牆或衛浴管線持續滲透超過數週。
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Exterior Symptoms Overall Summary */}
      <div className="p-4 sm:p-5 bg-white flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center shrink-0 mt-0.5">
          <Info className="w-4 h-4 text-cyan-800" />
        </div>
        <div>
          <span className="text-base font-bold text-slate-900 block">外觀病徵綜合診斷結論</span>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed mt-0.5">
            {symptoms.summary}
          </p>
        </div>
      </div>

      {/* Fullscreen modal view */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="max-w-5xl max-h-[90vh] relative">
            <img
              src={imagePath}
              alt="全螢幕照片"
              className="max-h-[85vh] w-auto object-contain rounded"
            />
            <p className="text-center text-white/70 text-base mt-3">點擊任意處退出全螢幕檢視</p>
          </div>
        </div>
      )}
    </div>
  );
};
