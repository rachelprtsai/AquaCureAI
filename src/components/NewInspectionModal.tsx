import React, { useState, useRef } from 'react';
import { DiagnosisReport } from '../types/diagnosis';
import { PRESET_CASES } from '../data/initialCase';
import { Upload, X, Image as ImageIcon, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { PrescreenPanel } from './PrescreenPanel';
import { PrescreenResult } from '../lib/prescreen';
import { compressImage } from '../lib/compressImage';

interface NewInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (report: DiagnosisReport) => void;
}

export const NewInspectionModal: React.FC<NewInspectionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [houseAge, setHouseAge] = useState<number>(28);
  const [locationCategory, setLocationCategory] = useState<string>('主臥衛浴隔間外牆／窗檯下緣');
  const [userContext, setUserContext] = useState<string>(
    '這面牆是主臥室靠近衛浴的外牆，屋齡大約 28 年。最近一兩個月開始油漆一直掉粉，摸起來微濕，特別是有人洗完澡後，牆角泛黃的水痕感覺會擴大。'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prescreen, setPrescreen] = useState<PrescreenResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const loadFile = (file: File | undefined) => {
    if (file && !file.type.startsWith('image/')) {
      setError('請選擇照片檔（JPG、PNG 或 WebP）');
      return;
    }
    if (file) {
      setError(null);
      setImageFile(file);
      setSelectedPresetId('');
      setPrescreen(null);
      compressImage(file)
        .then((url) => setImagePreview(url))
        .catch(() => setError('照片讀取失敗，請換一張試試'));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => loadFile(e.target.files?.[0]);

  const handleSelectPreset = (preset: DiagnosisReport) => {
    setSelectedPresetId(preset.id);
    setImagePreview(preset.imagePath);
    setImageFile(null);
    setPrescreen(null);
    setHouseAge(typeof preset.houseAge === 'number' ? preset.houseAge : 28);
    setLocationCategory(preset.locationCategory);
    setUserContext(preset.userContext);
  };

  const handleDiagnose = async () => {
    if (!selectedPresetId && !imagePreview) {
      setError('請先上傳一張牆面照片，或選擇上方的範例案例');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      // If user chose a preset directly and didn't upload custom file
      if (selectedPresetId) {
        const found = PRESET_CASES.find((p) => p.id === selectedPresetId);
        if (found) {
          onSuccess({ ...found, prescreen: prescreen || undefined });
          onClose();
          return;
        }
      }

      // Call API for real multimodal diagnosis
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imagePreview.startsWith('data:') ? imagePreview : undefined,
          imagePath: !imagePreview.startsWith('data:') && imagePreview ? imagePreview : undefined,
          houseAge,
          locationCategory,
          userContext,
          prescreen,
        }),
      });

      const raw = await res.text();
      let data: any;
      try {
        data = JSON.parse(raw);
      } catch {
        if (res.status === 413) throw new Error('照片檔案太大，請換一張較小的照片再試');
        if (res.status === 504) throw new Error('AI 分析逾時，請稍後再試一次');
        throw new Error(`伺服器暫時無法回應（${res.status}），請稍後再試`);
      }
      if (data.success && data.data) {
        // 報告顯示使用者自己上傳的照片，而不是伺服器回傳的範例圖
        onSuccess({ ...data.data, imagePath: imagePreview || data.data.imagePath, prescreen: prescreen || undefined });
        onClose();
      } else {
        throw new Error(data.error || '診斷未能成功完成');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || '連線時發生錯誤');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl my-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-bold text-slate-900">啟動 AquaCure 多模態健檢</h3>
            <p className="text-base text-slate-500 mt-0.5">
              上傳壁癌、滲水、窗框或天花板照片，搭配情境進行 5 大維度老屋結構推演
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Fast Picker */}
        <div className="mt-4">
          <span className="text-base font-semibold text-slate-600 block mb-2">
            快速選擇實例（或自行上傳新照片）：
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PRESET_CASES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`p-2.5 rounded-lg border text-left text-base transition-all ${
                  selectedPresetId === preset.id
                    ? 'border-cyan-700 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="font-mono text-base text-slate-400 block mb-0.5">
                  屋齡 {preset.houseAge} 年
                </span>
                <span className="line-clamp-1">{preset.caseTitle}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Upload Zone */}
        <div className="mt-4">
          <span className="text-base font-semibold text-slate-700 block mb-1.5">照片來源</span>
          <div
            role="button"
            tabIndex={0}
            aria-label={imagePreview ? '更換照片' : '上傳牆面照片'}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              loadFile(e.dataTransfer.files?.[0]);
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 border-2 border-dashed border-slate-300 hover:border-cyan-600 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-cyan-50/30 transition-colors relative min-h-[140px]"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {imagePreview ? (
              <div className="relative w-full max-h-44 flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="預覽照片"
                  className="max-h-40 object-contain rounded-lg shadow-xs"
                />
                <span className="absolute bottom-1 right-2 text-base bg-slate-900/80 text-white px-2 py-0.5 rounded backdrop-blur-xs">
                  點擊更換照片
                </span>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-10 h-10 rounded-full bg-cyan-100 text-cyan-800 flex items-center justify-center mx-auto mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold text-slate-800">
                  點擊或拖曳上傳病斑現場照片
                </p>
                <p className="text-base text-slate-400 mt-0.5">支援 JPG、PNG、WebP</p>
              </div>
            )}
          </div>
        </div>

        <PrescreenPanel imageSrc={imagePreview} result={prescreen} onResult={setPrescreen} />

        {/* Form Inputs: House Age, Location, Situation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label htmlFor="house-age" className="text-base font-semibold text-slate-700 block mb-1">
              建築估計屋齡（年）
            </label>
            <input
              id="house-age"
              type="number"
              min={1}
              max={80}
              value={houseAge}
              onChange={(e) => setHouseAge(Number(e.target.value))}
              className="w-full px-3 py-2 text-base bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="location-category" className="text-base font-semibold text-slate-700 block mb-1">
              病徵所處空間位置
            </label>
            <input
              id="location-category"
              maxLength={60}
              type="text"
              value={locationCategory}
              onChange={(e) => setLocationCategory(e.target.value)}
              placeholder="例如：主臥室鄰衛浴外牆、頂樓天花板"
              className="w-full px-3 py-2 text-base bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="user-context" className="text-base font-semibold text-slate-700 block mb-1">
            屋況補充情境（下雨、洗澡、水管走向等觀察）
          </label>
          <textarea
            id="user-context"
            maxLength={600}
            rows={3}
            value={userContext}
            onChange={(e) => setUserContext(e.target.value)}
            placeholder="請詳細描述摸起來是否微濕？是否有白華結晶毛狀析出？是否洗完澡後水痕會擴大？"
            className="w-full px-3 py-2 text-base bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600 text-slate-800"
          />
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-base text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-base font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleDiagnose}
            disabled={loading}
            className="px-5 py-2 text-base font-bold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-cyan-200" />
                <span>AI 多模態結構推理中...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>開始專家鑑定分析</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
