// 示範模式：伺服器沒有設定 HF_TOKEN 時，無法呼叫 Gemma 產生報告。
// 這時改用瀏覽器端 CLIP 初篩的最高類別，挑一份對應的示範報告，
// 讓報告內容至少會隨照片類型改變，並在畫面上清楚標示為「示範報告」。
// 純資料與純函式，不依賴瀏覽器 API，供 api/diagnose.ts 與 server.ts 共用。
import type { DiagnosisReport } from '../types/diagnosis';
import { INITIAL_USER_CASE } from './initialCase.js';

type DemoPart = Pick<
  DiagnosisReport,
  'caseTitle' | 'exterior_symptoms' | 'radar_scores' | 'root_cause_analysis' | 'repair_prescription' | 'audio_speech_script'
>;

const DEMO_BY_LABEL: Record<string, DemoPart> = {
  // 壁癌白華粉化：沿用原本的完整範例
  efflorescence: {
    caseTitle: INITIAL_USER_CASE.caseTitle,
    exterior_symptoms: INITIAL_USER_CASE.exterior_symptoms,
    radar_scores: INITIAL_USER_CASE.radar_scores,
    root_cause_analysis: INITIAL_USER_CASE.root_cause_analysis,
    repair_prescription: INITIAL_USER_CASE.repair_prescription,
    audio_speech_script: INITIAL_USER_CASE.audio_speech_script,
  },

  water_stain: {
    caseTitle: '天花板／牆面泛黃水漬擴散（示範）',
    exterior_symptoms: {
      summary: '漆面出現黃褐色、邊緣較深的水漬圈，呈現乾濕交替留下的同心圓痕跡，周圍漆面略為膨起。',
      features: [
        { name: '黃褐色水漬圈', location: '水漬中心與擴散邊緣', description: '水分帶著灰塵、鐵質與木料單寧酸滲出後蒸發，在邊緣留下較深的環狀痕跡。', severity: 'moderate' },
        { name: '漆面輕微膨起', location: '水漬中心附近', description: '漆膜背後含水，附著力下降，輕壓可能有鬆軟感。', severity: 'mild' },
      ],
    },
    radar_scores: { moisture_saturation: 72, efflorescence_severity: 30, rebar_rust_risk: 35, mold_hazard: 45, urgency_index: 65 },
    root_cause_analysis: {
      primary_cause: '上方或鄰側有持續或間歇的水源滲入，常見為樓上衛浴防水層老化、給排水管接頭滲漏，或外牆裂縫遇雨滲水。',
      confidence_rating: '示範內容，未經模型分析',
      contributing_factors: [
        '水漬若在下雨後擴大，多半與外牆或屋頂有關；若在用水後擴大，多半與管線或衛浴有關。',
        '同心圓痕跡代表反覆乾濕，漏水已持續一段時間。',
      ],
      moisture_pathway: '上方水源 → 樓板或牆內縫隙 → 沿重力與毛細作用移動 → 在漆面最薄弱處滲出並蒸發留下水漬。',
      structural_context: '短期以裝修損壞為主；長期滲水可能讓樓板保護層劣化、鋼筋生鏽。',
    },
    repair_prescription: {
      phase_1: '【第一階段：找出水源】記錄水漬在下雨或用水後是否擴大；請樓上住戶配合做衛浴放水測試，必要時請抓漏師傅做管線打壓測試。',
      phase_2: '【第二階段：止漏】依水源處理：更換老化管件、重做衛浴防水，或外牆裂縫灌注止漏。',
      phase_3: '【第三階段：復原】牆面完全乾燥後，刮除鬆脫漆膜，上抗污封底漆遮蓋水漬，再上面漆。',
      difficulty_level: '建議專業泥作師傅',
      budget_range: 'NT$ 8,000 ~ 30,000（依水源而定）',
      key_materials: ['抗污封底漆', '防水塗料', '管線止漏材料'],
      recommended_timeline: '找到水源後約 2~5 天',
      pro_tips: ['只塗油漆蓋住水漬，水源沒處理很快又會出現。'],
    },
    audio_speech_script: '這是示範報告。您這張照片看起來像泛黃水漬，重點是先找出水從哪裡來，下雨才變大還是用水後才變大，先止漏再補漆。',
  },

  mold: {
    caseTitle: '牆角黑色黴斑聚集（示範）',
    exterior_symptoms: {
      summary: '牆角或窗邊出現黑色點狀、片狀黴斑，通常集中在通風差、溫差大的位置。',
      features: [
        { name: '黑色黴斑群落', location: '牆角、窗框周邊或家具後方', description: '長期相對濕度偏高，黴菌在漆面或矽利康上繁殖。', severity: 'moderate' },
        { name: '結露痕跡', location: '外牆內側、窗邊', description: '冬季室內外溫差大，水氣在冷牆面凝結成水珠。', severity: 'mild' },
      ],
    },
    radar_scores: { moisture_saturation: 55, efflorescence_severity: 20, rebar_rust_risk: 15, mold_hazard: 85, urgency_index: 60 },
    root_cause_analysis: {
      primary_cause: '室內濕度高加上通風不足，冷牆面結露，讓黴菌長期有水分可用；少數情況是牆內滲水造成。',
      confidence_rating: '示範內容，未經模型分析',
      contributing_factors: ['浴室或廚房水氣沒有排出', '家具緊貼外牆，空氣不流通', '冬季外牆溫度低，容易結露'],
      moisture_pathway: '室內水氣 → 遇到較冷的牆面凝結 → 牆面長期潮濕 → 黴菌繁殖。',
      structural_context: '對結構影響小，但黴菌孢子可能引起過敏或氣喘，臥室尤其需要處理。',
    },
    repair_prescription: {
      phase_1: '【第一階段：控制濕度】使用除濕機讓室內濕度維持在 60% 以下，浴室洗澡後開抽風，家具離牆 5~10 公分。',
      phase_2: '【第二階段：除黴】戴口罩與手套，以稀釋漂白水或除黴劑清除黴斑，嚴重處刮除漆面。',
      phase_3: '【第三階段：防黴塗裝】乾燥後上防黴封底漆與防黴面漆，窗框矽利康發黑則整條更換。',
      difficulty_level: '簡單 DIY',
      budget_range: 'NT$ 2,000 ~ 10,000',
      key_materials: ['除濕機', '除黴劑', '防黴乳膠漆', '防黴矽利康'],
      recommended_timeline: '約 1~3 天',
      pro_tips: ['除黴後若很快又長回來，可能是牆內滲水，需請師傅檢查。'],
    },
    audio_speech_script: '這是示範報告。您這張照片看起來像黑色黴斑，多半和濕度、通風有關，先把濕度降下來，再除黴、上防黴漆。',
  },

  peeling_paint: {
    caseTitle: '漆面起泡剝落（示範）',
    exterior_symptoms: {
      summary: '漆膜鼓起成泡或成片剝落，底下可能露出潮濕或粉化的水泥層。',
      features: [
        { name: '漆膜起泡', location: '牆面下半部或靠近水源處', description: '水氣從牆內往外推，漆膜失去附著力而鼓起。', severity: 'moderate' },
        { name: '片狀剝落', location: '起泡破裂處', description: '泡破後漆膜捲起剝落，露出底層。', severity: 'moderate' },
      ],
    },
    radar_scores: { moisture_saturation: 65, efflorescence_severity: 55, rebar_rust_risk: 25, mold_hazard: 40, urgency_index: 58 },
    root_cause_analysis: {
      primary_cause: '牆體含水，水氣向室內蒸發時被漆膜擋住，壓力把漆膜推離牆面；也可能是當初在潮濕底材上直接上漆。',
      confidence_rating: '示範內容，未經模型分析',
      contributing_factors: ['使用透氣性差的油性漆或多層舊漆', '牆內有滲水或地面濕氣上升', '施工時底材未乾'],
      moisture_pathway: '牆內水分 → 往室內較乾的一側移動 → 被漆膜阻擋 → 形成起泡剝落。',
      structural_context: '本身多為表面問題，但代表牆內有水分，需要找出來源。',
    },
    repair_prescription: {
      phase_1: '【第一階段：確認濕氣來源】檢查是否靠近浴室、外牆或地面，必要時用含水率計量測。',
      phase_2: '【第二階段：刮除與乾燥】刮除所有鬆動漆膜，範圍延伸到附著良好處，讓牆面充分乾燥。',
      phase_3: '【第三階段：重新塗裝】上抗鹼封底漆，再用透氣性好的水性面漆。',
      difficulty_level: '簡單 DIY',
      budget_range: 'NT$ 3,000 ~ 12,000',
      key_materials: ['刮刀', '抗鹼封底漆', '透氣水性乳膠漆'],
      recommended_timeline: '約 2~4 天（含乾燥）',
      pro_tips: ['不要在潮濕牆面直接補漆，很快又會再起泡。'],
    },
    audio_speech_script: '這是示範報告。您這張照片看起來像漆面起泡剝落，代表牆裡有水氣，先找出濕氣來源，刮乾淨、等乾了再重新上漆。',
  },

  crack: {
    caseTitle: '牆面裂縫（示範）',
    exterior_symptoms: {
      summary: '牆面出現線狀裂縫，需要觀察寬度、方向與是否持續變長。',
      features: [
        { name: '線狀裂縫', location: '牆面或門窗角落', description: '細小的髮絲裂多為粉刷層收縮；斜向或較寬的裂縫可能與結構受力有關。', severity: 'moderate' },
      ],
    },
    radar_scores: { moisture_saturation: 35, efflorescence_severity: 25, rebar_rust_risk: 50, mold_hazard: 20, urgency_index: 55 },
    root_cause_analysis: {
      primary_cause: '常見原因為水泥砂漿乾縮、熱脹冷縮或地震造成的粉刷層裂縫；門窗角的斜向裂縫則與應力集中有關。',
      confidence_rating: '示範內容，未經模型分析',
      contributing_factors: ['門窗開口角落應力集中', '地震或建物沉陷', '外牆裂縫可能成為雨水滲入的通道'],
      moisture_pathway: '外牆裂縫 → 雨水沿裂縫滲入 → 牆內含水 → 可能衍生壁癌或鋼筋鏽蝕。',
      structural_context: '寬度小於 0.3mm 的髮絲裂多屬表面問題；超過 0.3mm、斜向 45 度、或持續變寬的裂縫，建議請結構技師評估。',
    },
    repair_prescription: {
      phase_1: '【第一階段：觀察記錄】用裂縫尺量寬度並拍照標記長度，觀察 1~2 個月是否擴大。',
      phase_2: '【第二階段：修補】表面髮絲裂可用彈性填縫劑處理；較寬或會滲水的裂縫用低壓灌注環氧樹脂或止水材料。',
      phase_3: '【第三階段：表面復原】補土整平後上彈性塗料，外牆裂縫另做防水塗佈。',
      difficulty_level: '建議專業泥作師傅',
      budget_range: 'NT$ 3,000 ~ 20,000（結構性裂縫另計）',
      key_materials: ['裂縫尺', '彈性填縫劑', '環氧樹脂灌注材料', '彈性防水塗料'],
      recommended_timeline: '約 1~3 天',
      pro_tips: ['斜向、超過 0.3mm 或持續變寬的裂縫，請找結構技師，不要只補表面。'],
    },
    audio_speech_script: '這是示範報告。您這張照片看起來像牆面裂縫，先量寬度、觀察有沒有變大，太寬或斜向的裂縫要請結構技師看。',
  },

  normal: {
    caseTitle: '牆面狀況良好（示範）',
    exterior_symptoms: {
      summary: '照片中沒有看到明顯的壁癌、水漬、黴斑、起泡或裂縫。',
      features: [
        { name: '未見明顯病徵', location: '照片可見範圍', description: '漆面完整，顏色均勻，看不出滲水跡象。', severity: 'mild' },
      ],
    },
    radar_scores: { moisture_saturation: 15, efflorescence_severity: 10, rebar_rust_risk: 10, mold_hazard: 10, urgency_index: 10 },
    root_cause_analysis: {
      primary_cause: '照片中沒有看到需要處理的問題。',
      confidence_rating: '示範內容，未經模型分析',
      contributing_factors: ['照片只能看到表面，牆內是否潮濕仍需實際量測。'],
      moisture_pathway: '目前未觀察到滲水路徑。',
      structural_context: '維持良好通風與定期檢查即可。',
    },
    repair_prescription: {
      phase_1: '【第一階段：定期觀察】每季檢查牆角、窗邊與靠近浴室的牆面。',
      phase_2: '【第二階段：預防】保持通風，濕度維持在 60% 以下，窗框矽利康老化時更換。',
      phase_3: '【第三階段：保養】約 5~8 年重新粉刷一次。',
      difficulty_level: '簡單 DIY',
      budget_range: '目前不需要修繕費用',
      recommended_timeline: '不需施工',
    },
    audio_speech_script: '這是示範報告。您這張照片看起來牆面狀況良好，維持通風、定期檢查就可以了。',
  },
};

export interface DemoInput {
  houseAge?: number | string;
  locationCategory?: string;
  userContext?: string;
  imagePath?: string;
  prescreen?: any;
}

/** 從使用者送來的初篩結果中取出最高的牆面類別（不信任前端資料，只接受已知類別） */
export function demoLabelFromPrescreen(prescreen: any): string | null {
  const top = Array.isArray(prescreen?.items) ? prescreen.items[0] : null;
  return top && typeof top.key === 'string' && top.key in DEMO_BY_LABEL ? top.key : null;
}

/** 初篩判斷照片不像牆面 */
export function prescreenSaysNotWall(prescreen: any): boolean {
  return typeof prescreen?.wallScore === 'number' && prescreen.wallScore < 0.5;
}

export function buildDemoReport(input: DemoInput): DiagnosisReport {
  const label = demoLabelFromPrescreen(input.prescreen);
  const part = DEMO_BY_LABEL[label || 'efflorescence'];
  return {
    ...INITIAL_USER_CASE,
    ...part,
    id: `case-${Date.now()}`,
    createdAt: new Date().toISOString().split('T')[0],
    houseAge: input.houseAge || 28,
    locationCategory: input.locationCategory || INITIAL_USER_CASE.locationCategory,
    userContext: input.userContext || INITIAL_USER_CASE.userContext,
    imagePath: input.imagePath || INITIAL_USER_CASE.imagePath,
    demo: { basedOn: label ? 'prescreen' : 'default' },
  };
}
