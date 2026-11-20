import React from 'react';
import { DiagnosisReport } from '../types/diagnosis';
import { X, Printer, ShieldCheck, Award, FileText } from 'lucide-react';

interface CertificateExportModalProps {
  report: DiagnosisReport;
  isOpen: boolean;
  onClose: () => void;
}

export const CertificateExportModal: React.FC<CertificateExportModalProps> = ({
  report,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-300 max-w-3xl w-full p-8 shadow-2xl my-8 relative">
        {/* Modal Controls (Hidden in print) */}
        <div className="no-print flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
          <div className="flex items-center gap-2 text-cyan-900 font-bold text-sm">
            <FileText className="w-4 h-4 text-cyan-700" />
            <span>正式鑑定鑑定書預覽</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>列印 / 存為 PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Body */}
        <div className="p-8 border-4 border-double border-slate-800 bg-white relative">
          {/* Subtle Corner Ornaments */}
          <div className="absolute top-2 left-2 text-xs font-mono text-slate-400">AquaCure-ID: {report.id}</div>
          <div className="absolute top-2 right-2 text-xs font-mono text-slate-400">鑑定日期: {report.createdAt}</div>

          {/* Certificate Title */}
          <div className="text-center pb-6 border-b-2 border-slate-800 mt-4">
            <div className="flex items-center justify-center gap-2 mb-1">
              <ShieldCheck className="w-6 h-6 text-cyan-800" />
              <span className="text-xs font-bold tracking-widest text-slate-600 uppercase">
                AQUACURE STRUCTURAL DIAGNOSIS REPORT
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              老屋結構安全與壁癌滲漏水・專家鑑定報告書
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              20 年實務老屋結構鑑定與防水抓漏專項 多模態 AI 研判證明
            </p>
          </div>

          {/* Case Info Grid */}
          <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-slate-200">
            <div>
              <span className="font-bold text-slate-600">檢測標的：</span>
              <span className="text-slate-900 ml-1">{report.caseTitle}</span>
            </div>
            <div>
              <span className="font-bold text-slate-600">建物估計屋齡：</span>
              <span className="text-slate-900 ml-1">{report.houseAge} 年</span>
            </div>
            <div>
              <span className="font-bold text-slate-600">診斷空間位置：</span>
              <span className="text-slate-900 ml-1">{report.locationCategory}</span>
            </div>
            <div>
              <span className="font-bold text-slate-600">修繕建議級距：</span>
              <span className="text-slate-900 ml-1 font-bold">{report.repair_prescription.budget_range}</span>
            </div>
          </div>

          {/* 5-Dimensional Radar Metric Table */}
          <div className="py-4 border-b border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 mb-2">一、五維結構健康與安全指數評定（0-100）：</h3>
            <div className="grid grid-cols-5 gap-2 text-center">
              <div className="p-2 bg-slate-50 border border-slate-200 rounded">
                <span className="text-[10px] text-slate-500 block">潮濕滲透度</span>
                <span className="text-base font-bold font-mono text-cyan-800">{report.radar_scores.moisture_saturation}</span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded">
                <span className="text-[10px] text-slate-500 block">表面粉化度</span>
                <span className="text-base font-bold font-mono text-amber-800">{report.radar_scores.efflorescence_severity}</span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded">
                <span className="text-[10px] text-slate-500 block">鋼筋受損風險</span>
                <span className="text-base font-bold font-mono text-blue-800">{report.radar_scores.rebar_rust_risk}</span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded">
                <span className="text-[10px] text-slate-500 block">黴菌致敏危害</span>
                <span className="text-base font-bold font-mono text-rose-800">{report.radar_scores.mold_hazard}</span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded">
                <span className="text-[10px] text-slate-500 block">修繕急迫度</span>
                <span className="text-base font-bold font-mono text-orange-800">{report.radar_scores.urgency_index}</span>
              </div>
            </div>
          </div>

          {/* Root Cause & Pathology */}
          <div className="py-4 border-b border-slate-200 text-xs">
            <h3 className="font-bold text-slate-900 mb-1">二、推測滲漏根源：</h3>
            <p className="text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
              {report.root_cause_analysis.primary_cause}
            </p>
          </div>

          {/* Repair Prescription Highlights */}
          <div className="py-4 border-b border-slate-200 text-xs space-y-2">
            <h3 className="font-bold text-slate-900 mb-1">三、師傅修繕處方工序：</h3>
            <div className="text-slate-700 leading-relaxed space-y-1">
              <div><strong>階段一（止水）：</strong> {report.repair_prescription.phase_1.slice(0, 120)}...</div>
              <div><strong>階段二（除鹼）：</strong> {report.repair_prescription.phase_2.slice(0, 120)}...</div>
              <div><strong>階段三（防水）：</strong> {report.repair_prescription.phase_3.slice(0, 120)}...</div>
            </div>
          </div>

          {/* Signatures & Expert Stamp */}
          <div className="pt-6 flex items-end justify-between text-xs">
            <div>
              <p className="text-slate-500">鑑定評估機構：AquaCure AI 結構健檢技術中心</p>
              <p className="text-slate-500">標準參照：營造結構防水工程施工規範</p>
            </div>

            {/* Simulated Vintage Red Stamp Seal */}
            <div className="w-24 h-24 border-2 border-red-700 rounded-full flex flex-col items-center justify-center text-red-700 p-1 text-center font-serif rotate-[-6deg] select-none shadow-2xs">
              <Award className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] font-bold tracking-tight">老屋結構鑑定</span>
              <span className="text-[9px]">專用審驗章</span>
              <span className="text-[8px] font-mono">AquaCure 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
