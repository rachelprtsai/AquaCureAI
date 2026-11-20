import React from 'react';
import { Droplet, PlusCircle, Printer, RefreshCw } from 'lucide-react';

interface HeaderProps {
  onNewDiagnosis: () => void;
  onPrint: () => void;
  onResetCase: () => void;
  isInitialCase: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onNewDiagnosis,
  onPrint,
  onResetCase,
  isInitialCase,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text wordmark per top-bar contract */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-cyan-700 flex items-center justify-center text-white shadow-sm">
              <Droplet className="w-5 h-5 text-cyan-200" />
            </div>
            <a href="/" className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              AquaCure AI 結構健檢師
            </a>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#section-symptoms" className="hover:text-cyan-700 transition-colors whitespace-nowrap">
              病徵辨識
            </a>
            <a href="#section-radar" className="hover:text-cyan-700 transition-colors whitespace-nowrap">
              五維結構雷達
            </a>
            <a href="#section-rootcause" className="hover:text-cyan-700 transition-colors whitespace-nowrap">
              滲漏根源推估
            </a>
            <a href="#section-prescription" className="hover:text-cyan-700 transition-colors whitespace-nowrap">
              修繕處方箋
            </a>
            <a href="#section-audio" className="hover:text-cyan-700 transition-colors whitespace-nowrap">
              師傅語音播報
            </a>
          </nav>

          {/* Zone 3: Action Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            {!isInitialCase && (
              <button
                onClick={onResetCase}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                title="回到使用者原始衛浴窗檯案例"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>返回案例</span>
              </button>
            )}
            
            <button
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>匯出鑑定書</span>
            </button>

            <button
              onClick={onNewDiagnosis}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors whitespace-nowrap shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-cyan-200" />
              <span>新照片健檢</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
