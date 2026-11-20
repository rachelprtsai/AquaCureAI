import { HfInference } from '@huggingface/inference';

const hfModel = process.env.HF_MODEL || 'google/gemma-3-12b-it';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { question, report } = body;

    if (!question) {
      res.status(400).json({ error: '請提供提問內容' });
      return;
    }

    const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACEHUB_API_TOKEN || '';
    const hf = hfToken ? new HfInference(hfToken) : null;

    if (!hf) {
      res.status(200).json({
        success: true,
        reply: `業主你好！關於你問的「${question}」：從我 20 年在台北抓漏的經驗來看，這處最忌諱的就是「頭痛醫頭、表面上漆」。現在裡面的水氣就像悶燒鍋，如果你只是用刮刀刮平塗一般的油性水泥漆，過不到兩個月水氣又會把漆膜頂破！源頭止水（衛浴磁磚填縫、窗框矽利康密封）務必先做好，至少通風乾燥一週，再上無機矽酸質結晶塗料，結晶才能扎進毛孔深處。有任何疑問隨時問我！`,
      });
      return;
    }

    const masterPrompt = `你是一位擁有 20 年實務經驗的台灣老屋結構鑑定與防水抓漏資深老師傅（AquaCure AI 健檢師，人稱陳師傅）。
說話口吻親切、接地氣、專業誠懇，使用台灣在地水電泥作術語（如：打壓測試、矽酸質結晶、彈性水泥、止水墩、變性矽酮矽利康、陰角、毛細孔、壁癌草酸）。

目前案件鑑定報告摘錄如下：
- 屋齡：${report?.houseAge || 28} 年
- 位置：${report?.locationCategory || '主臥靠近衛浴外牆及窗檯'}
- 病徵：${report?.exterior_symptoms?.summary || '嚴重漆面粉化脫落、白華毛狀結晶、窗框黑黴斑'}
- 主要病因：${report?.root_cause_analysis?.primary_cause || '衛浴防水老化與窗框滲漏'}
- 修繕處方：${report?.repair_prescription?.phase_1 || ''}

業主現在向你提問：
「${question}」

請以資深抓漏師傅的口吻給予實用、直指痛點的具體建議（約 150~250 字）。說明為什麼該這樣做、有什麼常見的地雷務必避開。請使用繁體中文。`;

    const response = await hf.chatCompletion({
      model: hfModel,
      messages: [{ role: 'user', content: masterPrompt }],
      max_tokens: 1024,
      temperature: 0.4,
    });

    const reply = response.choices?.[0]?.message?.content || '師傅正在忙，請稍後再試。';

    res.status(200).json({
      success: true,
      reply,
    });
  } catch (error: any) {
    console.error('Ask master error:', error);
    res.status(500).json({
      success: false,
      error: error?.message || '師傅回覆時發生異常',
    });
  }
}
