// 純函式（不依賴瀏覽器 API），供前端與 Serverless 後端共用
export interface PrescreenLike {
  model: string;
  items: { label: string; score: number }[];
  wallScore?: number;
  nonWallTop?: { label: string; score: number };
}

/** 轉成給後端大型模型參考的提示文字 */
export function prescreenToPromptText(result?: PrescreenLike | null): string {
  if (!result?.items?.length) return '';
  const wallScore = typeof result.wallScore === 'number' ? result.wallScore : 1;
  if (wallScore < 0.5) {
    const like = result.nonWallTop?.label ? `，較像「${String(result.nonWallTop.label).slice(0, 20)}」` : '';
    return `瀏覽器端 CLIP 影像初篩（${result.model}）判斷這張照片可能不是牆面（牆面可能性 ${(wallScore * 100).toFixed(0)}%${like}）。請依影像實際判讀；若畫面中沒有牆面、天花板或窗框，請直接說明無法鑑定。`;
  }
  const top = result.items
    .slice(0, 3)
    .map((i) => `${i.label} ${(i.score * 100).toFixed(1)}%`)
    .join('、');
  return `瀏覽器端 CLIP 影像初篩（${result.model}，僅供參考，請以影像實際判讀為準）：${top}`;
}
