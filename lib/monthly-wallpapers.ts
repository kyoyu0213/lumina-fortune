import { getJstDateKey } from "@/lib/visit-streak";

/**
 * ログインボーナス「今月の待ち受け」の月ごと画像（キーはアジア/東京の YYYY-MM）。
 * 新しい月の画像を追加したら、ここにその月のエントリを足す。
 * ページは当月分だけを表示する（過去月の一覧は出さない）。
 * 当月のエントリがまだ無いときは、それより前で一番新しい月の画像にフォールバックする。
 */
export const MONTHLY_WALLPAPERS: Record<string, string> = {
  "2026-03": "/matiuke/gentei/20260304.png",
  "2026-04": "/matiuke/gentei/20260401.png",
  "2026-05": "/matiuke/gentei/20260501.png",
  "2026-06": "/matiuke/gentei/20260601.png",
  "2026-07": "/matiuke/gentei/20260707.png",
  "2026-08": "/matiuke/gentei/20260804.png",
  "2026-12": "/matiuke/gentei/20261201c.png",
  "2027-01": "/matiuke/gentei/20270101.png",
};

export function getJstYearMonth(now = new Date()): string {
  return getJstDateKey(now).slice(0, 7);
}

export function getMonthlyWallpaperSrc(now = new Date()): string {
  const key = getJstYearMonth(now);
  if (MONTHLY_WALLPAPERS[key]) return MONTHLY_WALLPAPERS[key];
  const previous = Object.keys(MONTHLY_WALLPAPERS)
    .sort()
    .filter((month) => month <= key)
    .at(-1);
  if (previous) return MONTHLY_WALLPAPERS[previous];
  const latest = Object.keys(MONTHLY_WALLPAPERS).sort().at(-1);
  return latest ? MONTHLY_WALLPAPERS[latest] : "";
}
