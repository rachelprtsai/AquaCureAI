/**
 * 把使用者上傳的照片縮到長邊 maxSide 像素、轉成 JPEG data URL。
 * 手機原圖常有 3～8MB，轉成 base64 後會超過 Vercel 函式 4.5MB 的請求上限，
 * 伺服器會回傳純文字的 413 錯誤，前端解析 JSON 時就會失敗。
 */
export async function compressImage(file: File, maxSide = 1280, quality = 0.82): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('image decode failed'));
      el.src = dataUrl;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } catch {
    // 瀏覽器無法解碼（例如部分 HEIC），就退回原圖
    return dataUrl;
  }
}
