import type { PrescreenResult } from '../lib/prescreen';

export interface ExteriorSymptomItem {
  name: string;
  location: string;
  description: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  x?: number; // percentage coordinates for hotspot pin on image
  y?: number;
}

export interface ExteriorSymptoms {
  summary: string;
  features: ExteriorSymptomItem[];
}

export interface RadarScores {
  moisture_saturation: number;      // 潮濕滲透度 (0-100)
  efflorescence_severity: number;   // 表面粉化度 (0-100)
  rebar_rust_risk: number;          // 鋼筋結構受損風險 (0-100)
  mold_hazard: number;              // 居家黴菌致敏危害 (0-100)
  urgency_index: number;            // 修繕急迫度 (0-100)
}

export interface RootCauseAnalysis {
  primary_cause: string;
  confidence_rating?: string;
  contributing_factors: string[];
  moisture_pathway: string;
  structural_context: string;
}

export interface RepairPrescription {
  phase_1: string;                  // 第一階段（止水或引水處置）
  phase_2: string;                  // 第二階段（除鹼去霉、基底清潔）
  phase_3: string;                  // 第三階段（防水塗佈與面漆復原）
  difficulty_level: '簡單 DIY' | '建議專業泥作師傅' | '需專業防水工程團隊';
  budget_range: string;             // 預估修繕費用級距（台幣粗估參考）
  key_materials?: string[];
  recommended_timeline?: string;
  pro_tips?: string[];
}

export interface DiagnosisReport {
  id: string;
  createdAt: string;
  caseTitle: string;
  houseAge: number | string;
  locationCategory: string;
  userContext: string;
  imagePath: string;
  exterior_symptoms: ExteriorSymptoms;
  radar_scores: RadarScores;
  root_cause_analysis: RootCauseAnalysis;
  repair_prescription: RepairPrescription;
  audio_speech_script: string;
  prescreen?: PrescreenResult; // 瀏覽器端 Transformers.js 影像初篩結果
  demo?: { basedOn: 'prescreen' | 'default' }; // 示範模式（伺服器未設定 HF_TOKEN）產生的報告
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
