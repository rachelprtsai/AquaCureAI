import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { HfInference } from '@huggingface/inference';
import { INITIAL_USER_CASE } from './src/data/initialCase.ts';
import { prescreenToPromptText } from './src/lib/prescreenPrompt.ts';
import { parseImageDataUrl, safeAssetPath, sanitizeDiagnoseInput, validateReport } from './src/lib/requestGuard.ts';

dotenv.config();

const app = express();
app.use(express.json({ limit: '6mb' }));

const port = Number(process.env.PORT) || 7860;
const isProduction = process.env.NODE_ENV === 'production';

// Hugging Face Inference client (Gemma)
const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACEHUB_API_TOKEN || '';
const hfModel = process.env.HF_MODEL || 'google/gemma-3-12b-it';
const hf = hfToken ? new HfInference(hfToken) : null;

// Helper to convert a site image (/assets/...) to base64.
// Only paths that pass safeAssetPath are read, and only from public/ or dist/ (no path traversal).
function getLocalFileBase64(filePath: string): { mimeType: string; data: string } | null {
  const safe = safeAssetPath(filePath);
  if (!safe) return null;
  for (const root of ['public', 'dist']) {
    const base = path.resolve(process.cwd(), root);
    const full = path.resolve(base, '.' + safe);
    if (!full.startsWith(base + path.sep)) continue;
    try {
      if (fs.existsSync(full)) {
        const ext = path.extname(full).toLowerCase();
        const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
        return { mimeType, data: fs.readFileSync(full).toString('base64') };
      }
    } catch (err) {
      console.error('Error reading local file:', err);
    }
  }
  return null;
}

function extractJson(text: string): any {
  let cleaned = (text || '').trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.slice(start, end + 1);
  }
  return JSON.parse(cleaned);
}

// 1. Initial Case Endpoint
app.get('/api/initial-case', (_req, res) => {
  res.json({
    success: true,
    data: INITIAL_USER_CASE,
  });
});

// 2. Multimodal Diagnostic Endpoint
app.post('/api/diagnose', async (req, res) => {
  try {
    const { imageBase64, imagePath, userContext, houseAge, locationCategory, prescreen } = sanitizeDiagnoseInput(req.body);

    let imageData: { mimeType: string; data: string } | null = null;
    try {
      imageData = parseImageDataUrl(imageBase64);
    } catch (e: any) {
      const tooLarge = e?.message === 'IMAGE_TOO_LARGE';
      return res.status(tooLarge ? 413 : 400).json({
        success: false,
        error: tooLarge ? '照片檔案太大，請換一張較小的照片再試' : '照片格式不支援，請改用 JPG、PNG 或 WebP',
      });
    }
    if (!imageData && imagePath) {
      imageData = getLocalFileBase64(imagePath);
    }

    if (!hf) {
      console.warn('HF_TOKEN not configured, returning enhanced benchmark data');
      return res.json({
        success: true,
        data: {
          ...INITIAL_USER_CASE,
          id: `case-${Date.now()}`,
          createdAt: new Date().toISOString().split('T')[0],
          houseAge: houseAge || 28,
          locationCategory: locationCategory || '主臥衛浴隔間外牆',
          userContext: userContext || INITIAL_USER_CASE.userContext,
          imagePath: imagePath || INITIAL_USER_CASE.imagePath,
        },
      });
    }

    const systemInstruction = `你是一位擁有 20 年實務經驗的老屋結構鑑定與防水抓漏專家（AquaCure AI 健檢師）。
使用者會上傳一張「居家牆面、天花板、窗框或角落的壁癌／滲漏水照片」，並可能搭配一段文字或語音描述情境（例如：下雨天滲水、頂樓、水管走向等）。

請對上傳的影像與情境進行專業的多模態推理分析，並嚴格以繁體中文輸出結構化的純 JSON 格式，必須精確包含以下 5 大維度：

1. exterior_symptoms（外觀病徵辨識）：
   - summary: 總結描述畫面中觀察到的視覺特徵（如：漆面起泡/剝落、白華結晶毛狀析出、泛黃水漬圈、黑色黴斑、水泥龜裂等）。
   - features: 陣列，每個項目包含:
     - name: 病徵名稱（例如：漆面起泡剝落、白華鹽結晶、黑黴斑聚集帶、泛黃水痕）
     - location: 觀察到的精確位置
     - description: 具體型態特徵與嚴重性說明
     - severity: "mild" | "moderate" | "severe" | "critical"

2. radar_scores（五維結構健康與安全評分，數值皆為 0 至 100 的整數）：
   - moisture_saturation: 潮濕滲透度（水氣侵入程度，0~100）
   - efflorescence_severity: 表面粉化度（白華與漆面脫落程度，0~100）
   - rebar_rust_risk: 鋼筋結構受損風險（評估是否可能傷及內部鋼筋結構，0~100）
   - mold_hazard: 居家黴菌致敏危害（黑色黴菌對呼吸道之危害評估，0~100）
   - urgency_index: 修繕急迫度（綜合判定是否需立即處置，0~100）

3. root_cause_analysis（推測滲漏根源）：
   - primary_cause: 推估最主要的滲水源頭
   - confidence_rating: 研判把握度（例如："92% 高度確定"）
   - contributing_factors: 促進惡化的次要因子（繁體中文陣列）
   - moisture_pathway: 水氣滲透與蒸發運行的微觀路徑說明
   - structural_context: 對房屋結構壽命與居住環境的長期影響

4. repair_prescription（師傅修繕處方箋）：
   - phase_1: 第一階段（止水或引水處置）之具體工法、步驟
   - phase_2: 第二階段（除鹼去霉、基底清潔）之刮除深度、洗劑與乾燥要求
   - phase_3: 第三階段（防水塗佈與面漆復原）之推薦防水塗料層數與面漆工序
   - difficulty_level: 施工難度評級，必須為 "簡單 DIY" 或 "建議專業泥作師傅" 或 "需專業防水工程團隊"
   - budget_range: 預估修繕費用級距（台幣粗估參考，例如："NT$ 18,000 ~ 32,000"）
   - key_materials: 建議使用的核心專業材料清單（繁體中文陣列）
   - recommended_timeline: 建議施工天數或工期（含乾燥養護期）
   - pro_tips: 老師傅的實務防雷忠告（例如不要直塗油性漆悶水、先止漏再做室內等）

5. audio_speech_script（語音播報摘要）：
   - 約 60~80 字。以資深抓漏師傅口吻，親切且口語化地總結本次屋況嚴重度與最緊急的處置提醒（適合做文字轉語音 TTS 播放）。

【輸出規範】：
請務必直接輸出純 JSON 格式，不要加入額外無關的客套問候語或 Markdown 代碼塊標記外文字。`;

    const promptText = `請分析這處老屋病斑位置與狀況：
【建物位置】：${locationCategory || '主臥室靠近衛浴外牆及窗檯'}
【推估屋齡】：${houseAge || 28} 年
【屋況補充情境】：${userContext || '最近一兩個月開始油漆一直掉粉，摸起來微濕，特別是有人洗完澡後，牆角泛黃的水痕感覺會擴大。'}
${prescreenToPromptText(prescreen) ? `【影像初篩參考】：${prescreenToPromptText(prescreen)}\n` : ''}
請依據多模態影像病徵特徵與情境，嚴格輸出符合上述 5 大維度的純 JSON 結構。`;

    const userContent: any[] = [];
    if (imageData) {
      userContent.push({
        type: 'image_url',
        image_url: { url: `data:${imageData.mimeType};base64,${imageData.data}` },
      });
    }
    userContent.push({ type: 'text', text: promptText });

    const response = await hf.chatCompletion({
      model: hfModel,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userContent },
      ],
      max_tokens: 4096,
      temperature: 0.2,
    });

    const resultText = response.choices?.[0]?.message?.content || '{}';
    const parsedData = validateReport(extractJson(resultText));
    if (!parsedData) {
      return res.status(502).json({ success: false, error: 'AI 回傳的報告格式不完整，請再試一次' });
    }

    res.json({
      success: true,
      data: {
        ...parsedData,
        id: `case-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
        caseTitle: `${houseAge || 28}年老屋${locationCategory || '牆體'}壁癌與滲漏水鑑定報告`,
        houseAge: houseAge || 28,
        locationCategory: locationCategory || '牆面與窗檯下緣',
        userContext: userContext || '',
        imagePath: imagePath || '/assets/aistudio/_____f96f79e1.jpg',
      },
    });
  } catch (error: any) {
    console.error('Diagnosis error:', error);
    res.status(500).json({
      success: false,
      error: 'AI 鑑定暫時無法完成，請稍後再試',
    });
  }
});

// Setup Vite in Dev or Serve Static in Prod
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AquaCure AI Inspection Server running at http://0.0.0.0:${port} (model: ${hfModel})`);
  });
}

startServer();
