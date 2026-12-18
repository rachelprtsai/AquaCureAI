import React from 'react';
import { Droplet, PlusCircle, Presentation, Printer, RefreshCw } from 'lucide-react';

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
    <header className="sticky top-0 z-40 border-b-4 border-gray-900" style={{ background: 'linear-gradient(90deg,#ffd400 0%,#ff8bd1 50%,#67e8f9 100%)' }}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-3 lg:gap-6 h-16">
          {/* Zone 1: Single text wordmark per top-bar contract */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-white border-2 border-gray-900 items-center justify-center text-gray-900" style={{ boxShadow: '3px 3px 0 #111827' }}>
              <Droplet className="w-5 h-5 text-blue-600" />
            </div>
            <a href="/" className="text-base sm:text-xl font-extrabold tracking-tight text-gray-900 whitespace-nowrap bg-white/80 px-2 py-1 rounded-lg border-2 border-gray-900">
              🏠 AquaCure AI<span className="hidden sm:inline xl:hidden"> 結構健檢師</span>
            </a>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden xl:flex items-center gap-2 text-base font-bold text-gray-900">
            <a href="#section-symptoms" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">🔍 病徵</a>
            <a href="#section-radar" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">📊 雷達</a>
            <a href="#section-rootcause" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">💧 根因</a>
            <a href="#section-prescription" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">🛠️ 處方</a>
            <a href="#section-audio" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">📣 語音</a>
            <a href="/about.html" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">📘 專題說明</a>
            <a href="/deck.html" className="bg-white/80 px-2.5 py-1 rounded-full border-2 border-gray-900 hover:bg-white transition-colors whitespace-nowrap">🎞️ 專題簡報</a>
          </nav>

          {/* Zone 3: Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!isInitialCase && (
              <button
                onClick={onResetCase}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold text-gray-900 bg-white hover:bg-yellow-100 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
                style={{ boxShadow: '3px 3px 0 #111827' }}
                title="回到使用者原始衛浴窗檯案例"
              >
                <RefreshCw className="w-4 h-4" />
                <span>返回案例</span>
              </button>
            )}

            <a
              href="/deck.html"
              aria-label="專題簡報"
              title="開啟十頁專題簡報"
              className="inline-flex xl:hidden items-center gap-1 px-2 sm:px-3 py-1.5 text-base font-bold text-gray-900 bg-yellow-200 hover:bg-yellow-300 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
              style={{ boxShadow: '3px 3px 0 #111827' }}
            >
              <Presentation className="w-4 h-4" />
              <span><span className="hidden sm:inline">專題</span>簡報</span>
            </a>

            <button
              onClick={onPrint}
              aria-label="匯出鑑定書"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold text-gray-900 bg-white hover:bg-cyan-100 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
              style={{ boxShadow: '3px 3px 0 #111827' }}
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">匯出鑑定書</span>
            </button>

            <button
              onClick={onNewDiagnosis}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-base font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
              style={{ boxShadow: '3px 3px 0 #111827' }}
            >
              <PlusCircle className="hidden sm:block w-4 h-4 text-white" />
              <span><span className="hidden sm:inline">✨ </span>新照片健檢</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
