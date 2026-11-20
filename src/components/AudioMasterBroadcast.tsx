import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Pause, RotateCcw, Copy, Check, Radio, Award } from 'lucide-react';

interface AudioMasterBroadcastProps {
  script: string;
}

export const AudioMasterBroadcast: React.FC<AudioMasterBroadcastProps> = ({ script }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rate, setRate] = useState<number>(1.0);
  const [charIndex, setCharIndex] = useState<number>(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(true);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;

      return () => {
        window.speechSynthesis.cancel();
      };
    } else {
      setSupported(false);
    }
  }, []);

  const handlePlay = () => {
    if (!supported) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = rate;
    utterance.pitch = 0.95; // slightly deeper seasoned master voice

    // Find best Chinese / Taiwanese voice
    const zhVoice =
      voices.find((v) => v.lang.includes('zh-TW')) ||
      voices.find((v) => v.lang.includes('zh-HK')) ||
      voices.find((v) => v.lang.includes('zh-CN')) ||
      voices.find((v) => v.lang.includes('zh')) ||
      null;

    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.onboundary = (e) => {
      if (e.name === 'word' || e.charIndex !== undefined) {
        setCharIndex(e.charIndex);
      }
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCharIndex(0);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleReset = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCharIndex(0);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-cyan-950 text-white rounded-xl p-6 shadow-md border border-cyan-800/40">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-cyan-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-700/60 border border-cyan-500/50 flex items-center justify-center text-cyan-200 shrink-0">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                20年老抓漏師傅・即時語音播報
              </h3>
              <span className="text-[10px] text-cyan-300 bg-cyan-900/80 px-2 py-0.5 rounded border border-cyan-700/60 flex items-center gap-1 font-mono">
                <Award className="w-3 h-3 text-amber-400" />
                甲級防水防潮健檢師
              </span>
            </div>
            <p className="text-xs text-cyan-200/70 mt-0.5">
              親切口語化總結本次屋況嚴重度與最緊急處置提醒（TTS 智慧語音）
            </p>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Rate Selector */}
          <div className="flex items-center gap-1 bg-cyan-950/70 p-1 rounded-lg border border-cyan-800/60 text-xs text-cyan-200">
            <button
              onClick={() => setRate(1.0)}
              className={`px-2 py-1 rounded transition-colors font-mono ${
                rate === 1.0 ? 'bg-cyan-700 text-white font-bold' : 'hover:text-white'
              }`}
            >
              1.0x
            </button>
            <button
              onClick={() => setRate(1.2)}
              className={`px-2 py-1 rounded transition-colors font-mono ${
                rate === 1.2 ? 'bg-cyan-700 text-white font-bold' : 'hover:text-white'
              }`}
            >
              1.2x
            </button>
          </div>

          {/* Play/Pause Button */}
          {isPlaying ? (
            <button
              onClick={handlePause}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              <Pause className="w-4 h-4 fill-slate-950" />
              <span>暫停播報</span>
            </button>
          ) : (
            <button
              onClick={handlePlay}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{isPaused ? '繼續播報' : '播放語音叮嚀'}</span>
            </button>
          )}

          <button
            onClick={handleReset}
            className="p-2 bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 rounded-lg border border-cyan-700/60 transition-colors"
            title="重新開始"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleCopy}
            className="p-2 bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 rounded-lg border border-cyan-700/60 transition-colors"
            title="複製播報講稿"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Script Text Box with Soundwave & Highlight */}
      <div className="mt-5 p-4 rounded-xl bg-slate-950/60 border border-cyan-800/40 relative">
        {/* Animated equalizer bars when playing */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-cyan-900/60">
          <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            師傅叮嚀廣播稿（約 {script.length} 字）
          </span>

          {isPlaying && (
            <div className="flex items-end gap-1 h-3.5">
              <span className="w-1 bg-cyan-400 rounded-full animate-[bounce_0.6s_infinite_100ms] h-full" />
              <span className="w-1 bg-cyan-400 rounded-full animate-[bounce_0.6s_infinite_300ms] h-2.5" />
              <span className="w-1 bg-cyan-400 rounded-full animate-[bounce_0.6s_infinite_200ms] h-3.5" />
              <span className="w-1 bg-cyan-400 rounded-full animate-[bounce_0.6s_infinite_400ms] h-2" />
            </div>
          )}
        </div>

        {/* Script Content */}
        <p className="text-sm sm:text-base leading-relaxed text-slate-100 font-sans">
          {script}
        </p>
      </div>

      <div className="mt-3 text-[11px] text-cyan-300/60 flex items-center justify-between">
        <span>口語重點：切勿直接上漆蓋住水氣、衛浴外牆暗漏需先封閉、矽酸質結晶抗負水壓。</span>
        <span className="font-mono text-cyan-400">AquaCure Expert TTS</span>
      </div>
    </div>
  );
};
