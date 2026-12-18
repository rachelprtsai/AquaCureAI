import React, { useState } from 'react';
import { INITIAL_USER_CASE } from './data/initialCase';
import { DiagnosisReport } from './types/diagnosis';
import { Header } from './components/Header';
import { InspectionViewer } from './components/InspectionViewer';
import { RadarChart } from './components/RadarChart';
import { RootCauseCard } from './components/RootCauseCard';
import { PrescriptionPlan } from './components/PrescriptionPlan';
import { AudioMasterBroadcast } from './components/AudioMasterBroadcast';
import { UserFeedback } from './components/UserFeedback';
import { NewInspectionModal } from './components/NewInspectionModal';
import { CertificateExportModal } from './components/CertificateExportModal';
import { PrescreenBars, PrescreenNotice } from './components/PrescreenPanel';
import { isLikelyWall } from './lib/prescreen';
import { OwnerSummary } from './components/OwnerSummary';
import { FeedbackHistory } from './components/FeedbackHistory';
import {
  ShieldAlert,
  Clock,
  Home,
  CheckCircle2,
  FileSpreadsheet,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export default function App() {
  const [report, setReport] = useState<DiagnosisReport>(INITIAL_USER_CASE);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  const isInitial = report.id === INITIAL_USER_CASE.id;

  return (
    <div className="min-h-screen bg-yellow-50 text-gray-900 flex flex-col font-sans" style={{ backgroundImage: 'radial-gradient(circle at 10% 10%, #ffe3ef 0 120px, transparent 121px), radial-gradient(circle at 90% 20%, #dbeafe 0 140px, transparent 141px), radial-gradient(circle at 20% 90%, #dcfce7 0 130px, transparent 131px)' }}>
      {/* Top Header */}
      <Header
        onNewDiagnosis={() => setIsNewModalOpen(true)}
        onPrint={() => setIsCertificateOpen(true)}
        onResetCase={() => setReport(INITIAL_USER_CASE)}
        isInitialCase={isInitial}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Case Context & KPI Strip */}
        <section className="bg-white rounded-2xl border-4 border-gray-900 p-5 sm:p-6" style={{ boxShadow: '6px 6px 0 #111827' }}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-slate-500 mb-1">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Home className="w-3.5 h-3.5 text-slate-400" />
                  {report.locationCategory}
                </span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">屋齡 {report.houseAge} 年</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono break-all">報告編號 #{report.id}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {report.caseTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto shrink-0">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-base font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>急迫度指數：{report.radar_scores.urgency_index}/100</span>
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-base font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200">
                <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                <span>AI 輔助判讀，僅供參考</span>
              </span>
            </div>
          </div>

          {/* Quick Context Summary */}
          {report.userContext && (
            <div className="mt-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-base text-slate-700 leading-relaxed flex items-start gap-2.5">
              <span className="font-bold text-slate-900 shrink-0">屋況陳述：</span>
              <span>{report.userContext}</span>
            </div>
          )}
        </section>

        {report.demo && (
          <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-lg text-amber-900" role="note" data-testid="demo-banner">
            <strong>示範報告：</strong>
            {report.demo.basedOn === 'prescreen'
              ? `目前網站未連接 AI 鑑定模型，以下內容是依「AI 影像初篩」最接近的類別（${report.prescreen?.items[0]?.label ?? '—'}）挑選的示範範本，不是針對這張照片的分析。`
              : '目前網站未連接 AI 鑑定模型，以下是固定的示範範本，不是針對這張照片的分析。先執行「AI 影像初篩」，示範內容會依照片類型調整。'}
          </div>
        )}

        {/* Owner-facing plain-language summary (frontend-design Skill) */}
        <OwnerSummary report={report} />

        {/* Section 1: Multimodal Photo Inspection Viewer */}
        <section id="section-symptoms" className="scroll-mt-20">
          <InspectionViewer
            imagePath={report.imagePath}
            symptoms={report.exterior_symptoms}
            caseTitle={report.caseTitle}
          />
        </section>

        {/* Section 1.5: Browser-side AI Prescreen (Transformers.js) */}
        {report.prescreen && (
          <section id="section-prescreen" className="scroll-mt-20" data-testid="prescreen-result">
            <div className="bg-white rounded-2xl border-4 border-gray-900 p-5 sm:p-6" style={{ boxShadow: '6px 6px 0 #111827' }}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h2 className="text-xl font-bold text-slate-900">AI 影像初篩結果</h2>
                <span className="text-base text-slate-500">瀏覽器本機執行 Transformers.js（CLIP 零樣本分類）</span>
              </div>
              <PrescreenNotice result={report.prescreen} />
              {isLikelyWall(report.prescreen) && (
                <p className="text-lg text-slate-700 mb-3">
                  最接近的類別：<strong>{report.prescreen.items[0]?.label}</strong>（{((report.prescreen.items[0]?.score || 0) * 100).toFixed(1)}%）。此結果為快速初篩，已提供給專家鑑定模型參考。
                </p>
              )}
              <PrescreenBars result={report.prescreen} />
            </div>
          </section>
        )}

        {/* Section 2: 5-Dimensional Radar Chart & Scores */}
        <section id="section-radar" className="scroll-mt-20">
          <RadarChart scores={report.radar_scores} />
        </section>

        {/* Section 3: Root Cause Analysis */}
        <section id="section-rootcause" className="scroll-mt-20">
          <RootCauseCard
            analysis={report.root_cause_analysis}
            houseAge={report.houseAge}
            userContext={report.userContext}
          />
        </section>

        {/* Section 4: 3-Phase Repair Prescription Plan */}
        <section id="section-prescription" className="scroll-mt-20">
          <PrescriptionPlan prescription={report.repair_prescription} />
        </section>

        {/* Section 4.5: User feedback & local history (data accumulation) */}
        <section id="section-feedback" className="scroll-mt-20">
          <FeedbackHistory report={report} />
        </section>

        {/* Section 5: Master Audio Speech Script & Player */}
        <section id="section-audio" className="scroll-mt-20">
          <AudioMasterBroadcast script={report.audio_speech_script} />
        </section>

        {/* Section 6: User experience feedback (replaces the old canned Q&A) */}
        <section id="section-user-feedback" className="scroll-mt-20">
          <UserFeedback report={report} />
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white border-t border-slate-200 py-8 text-base text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-700">
              AquaCure AI 結構健檢師 · 20年老屋鑑定與抓漏專家系統
            </p>
            <p className="mt-0.5 text-slate-400">
              本鑑定報告依據現場多模態影像特徵與建物物理學推理。若涉及承重結構鑿除，請以現場破壞性或非破壞性儀器實測為準。
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a href="/about.html" className="text-cyan-800 hover:text-cyan-950 font-medium transition-colors">
              專題說明
            </a>
            <span aria-hidden="true">·</span>
            <a href="/deck.html" className="text-cyan-800 hover:text-cyan-950 font-medium transition-colors">
              專題簡報
            </a>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setIsCertificateOpen(true)}
              className="text-cyan-800 hover:text-cyan-950 font-medium transition-colors"
            >
              檢視鑑定書
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="text-cyan-800 hover:text-cyan-950 font-medium transition-colors"
            >
              新案檢測
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <NewInspectionModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSuccess={(newReport) => {
          setReport(newReport);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <CertificateExportModal
        report={report}
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
      />
    </div>
  );
}
