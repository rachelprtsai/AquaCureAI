import React, { useEffect, useState } from 'react';
import { Droplet, Menu, PlusCircle, Printer, RefreshCw, X } from 'lucide-react';

interface HeaderProps {
  onNewDiagnosis: () => void;
  onPrint: () => void;
  onResetCase: () => void;
  isInitialCase: boolean;
}

const SECTION_LINKS = [
  { href: '#section-symptoms', label: '🔍 病徵' },
  { href: '#section-radar', label: '📊 雷達' },
  { href: '#section-rootcause', label: '💧 根因' },
  { href: '#section-prescription', label: '🛠️ 處方' },
  { href: '#section-audio', label: '📣 語音' },
];

const PROJECT_LINKS = [
  { href: '/deck.html', label: '🎞️ 專題簡報', note: '十頁簡報，可左右翻頁' },
  { href: '/about.html', label: '📘 專題說明', note: '理念、理論、資料來源' },
  { href: '/summary.html', label: '📄 一頁摘要', note: '繳交用的單頁總覽' },
];

const itemClass =
  'flex items-center gap-2 w-full px-3 py-2 rounded-lg border-2 border-gray-900 bg-white hover:bg-yellow-100 text-left font-bold text-gray-900 transition-colors';

export const Header: React.FC<HeaderProps> = ({
  onNewDiagnosis,
  onPrint,
  onResetCase,
  isInitialCase,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b-4 border-gray-900" style={{ background: 'linear-gradient(90deg,#ffd400 0%,#ff8bd1 50%,#67e8f9 100%)' }}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-3 lg:gap-6 h-16">
            {/* Zone 1: Single text wordmark per top-bar contract */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex w-10 h-10 rounded-xl bg-white border-2 border-gray-900 items-center justify-center text-gray-900" style={{ boxShadow: '3px 3px 0 #111827' }}>
                <Droplet className="w-5 h-5 text-blue-600" />
              </div>
              <a href="/" className="text-base sm:text-xl font-extrabold tracking-tight text-gray-900 whitespace-nowrap bg-white/80 px-2 py-1 rounded-lg border-2 border-gray-900">
                🏠 AquaCure AI<span className="hidden sm:inline"> 結構健檢師</span>
              </a>
            </div>

            {/* Zone 2: Action Buttons + menu toggle */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {!isInitialCase && (
                <button
                  onClick={onResetCase}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold text-gray-900 bg-white hover:bg-yellow-100 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
                  style={{ boxShadow: '3px 3px 0 #111827' }}
                  title="回到使用者原始衛浴窗檯案例"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>返回案例</span>
                </button>
              )}

              <button
                onClick={onPrint}
                aria-label="匯出鑑定書"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-base font-bold text-gray-900 bg-white hover:bg-cyan-100 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
                style={{ boxShadow: '3px 3px 0 #111827' }}
              >
                <Printer className="w-4 h-4" />
                <span>匯出鑑定書</span>
              </button>

              <button
                onClick={onNewDiagnosis}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-base font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
                style={{ boxShadow: '3px 3px 0 #111827' }}
              >
                <PlusCircle className="hidden sm:block w-4 h-4 text-white" />
                <span><span className="hidden sm:inline">✨ </span>新照片健檢</span>
              </button>

              <button
                onClick={() => setMenuOpen(true)}
                aria-label="開啟選單"
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-base font-bold text-gray-900 bg-yellow-200 hover:bg-yellow-300 rounded-lg border-2 border-gray-900 transition-colors whitespace-nowrap"
                style={{ boxShadow: '3px 3px 0 #111827' }}
              >
                <Menu className="w-5 h-5" />
                <span className="hidden sm:inline">選單</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Collapsible right-side menu */}
      <div
        className={`fixed inset-0 z-50 bg-gray-900/40 transition-opacity duration-200 ${menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={close}
        aria-hidden="true"
      />
      <aside
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="網站選單"
        aria-hidden={!menuOpen}
        inert={!menuOpen ? true : undefined}
        className={`fixed top-0 right-0 z-50 h-full w-72 max-w-[85vw] overflow-y-auto bg-amber-50 border-l-4 border-gray-900 shadow-2xl transition-transform duration-200 ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b-4 border-gray-900" style={{ background: 'linear-gradient(90deg,#ff8bd1 0%,#67e8f9 100%)' }}>
          <span className="text-lg font-extrabold text-gray-900">選單</span>
          <button
            onClick={close}
            aria-label="關閉選單"
            className="inline-flex items-center justify-center w-9 h-9 bg-white rounded-lg border-2 border-gray-900 hover:bg-yellow-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-5">
          <section>
            <h2 className="mb-2 text-sm font-bold text-gray-500">專題資料</h2>
            <ul className="space-y-2">
              {PROJECT_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={close} className={`${itemClass} flex-col items-start gap-0`}>
                    <span>{l.label}</span>
                    <span className="text-xs font-medium text-gray-500">{l.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-bold text-gray-500">報告段落</h2>
            <ul className="grid grid-cols-2 gap-2">
              {SECTION_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={close} className={itemClass}>{l.label}</a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-bold text-gray-500">操作</h2>
            <ul className="space-y-2">
              <li>
                <button onClick={() => { close(); onNewDiagnosis(); }} className={itemClass}>
                  <PlusCircle className="w-4 h-4" /> 新照片健檢
                </button>
              </li>
              <li>
                <button onClick={() => { close(); onPrint(); }} className={itemClass}>
                  <Printer className="w-4 h-4" /> 匯出鑑定書
                </button>
              </li>
              {!isInitialCase && (
                <li>
                  <button onClick={() => { close(); onResetCase(); }} className={itemClass}>
                    <RefreshCw className="w-4 h-4" /> 返回原始案例
                  </button>
                </li>
              )}
            </ul>
          </section>
        </nav>
      </aside>
    </>
  );
};
