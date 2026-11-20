import React, { useState } from 'react';
import { DiagnosisReport, ChatMessage } from '../types/diagnosis';
import { MessageSquareText, Send, Sparkles, User, Loader2 } from 'lucide-react';

interface MasterQnAProps {
  report: DiagnosisReport;
}

export const MasterQnA: React.FC<MasterQnAProps> = ({ report }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: `業主你好！我是有 20 年老屋鑑定與抓漏經驗的老陳師傅。看到你這面 28 年的衛浴隔間外牆，水痕會在洗澡後擴大，這情況我見得非常多。你對修繕步驟、材料選用、或工班報價有任何疑問，儘管問我！`,
      timestamp: '剛剛',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const quickQuestions = [
    '如果我先用刮刀刮平塗油性漆能撐嗎？',
    '衛浴一定要整間打掉重做防水嗎？',
    '這情況會傷到結構柱鋼筋變危樓嗎？',
    '矽酸質結晶塗料跟彈性水泥差在哪？',
    '水管打壓測試一般是怎麼施作？',
  ];

  const handleSend = async (questionText: string) => {
    const text = questionText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: '剛剛',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ask-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: text,
          report,
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: data.reply,
            timestamp: '剛剛',
          },
        ]);
      } else {
        throw new Error(data.error || '無法取得師傅回覆');
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            '拍謝！網路連線稍微延遲，但大原則記住：這處切忌用油性漆封死，務必先從衛浴淋浴區填縫與窗框矽利康阻絕進水，陰乾一週後塗無機矽酸質結晶塗料才是長久之計！',
          timestamp: '剛剛',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-700 flex items-center justify-center text-white">
            <MessageSquareText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              線上師傅諮詢室（抓漏老工班實務解惑）
            </h3>
            <p className="text-xs text-slate-500">
              有任何工法細節、材料施工避坑或工班報價疑慮，立即向 20 年鑑定老將請教
            </p>
          </div>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="mt-4">
        <span className="text-[11px] font-semibold text-slate-500 block mb-2">
          常客常見問題（點擊快速發問）：
        </span>
        <div className="flex flex-wrap gap-1.5">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="text-xs bg-slate-50 hover:bg-cyan-50 hover:text-cyan-900 hover:border-cyan-200 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="mt-5 space-y-3.5 max-h-[380px] overflow-y-auto p-3 bg-slate-50/70 rounded-xl border border-slate-200/80">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 font-bold ${
                m.role === 'user'
                  ? 'bg-slate-800 text-white'
                  : 'bg-cyan-800 text-white ring-2 ring-cyan-200'
              }`}
            >
              {m.role === 'user' ? <User className="w-4 h-4" /> : '師'}
            </div>

            <div
              className={`max-w-[85%] rounded-xl p-3 text-xs sm:text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-slate-900 text-white rounded-tr-xs'
                  : 'bg-white text-slate-800 border border-slate-200 shadow-2xs rounded-tl-xs'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
            <Loader2 className="w-4 h-4 text-cyan-700 animate-spin" />
            <span>陳師傅正在審視案例並編寫專業建議...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="請描述你想問的疑慮（例如：浴室門檻要重做嗎？矽酸質要塗幾道？報價合理嗎？）..."
          disabled={loading}
          className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600 focus:bg-white text-slate-900 placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-50 text-white rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>提問</span>
        </button>
      </form>
    </div>
  );
};
