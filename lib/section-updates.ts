import { getJstDateKey } from "@/lib/visit-streak";

/** トップの「NEW!」を出す日数（更新日を含む、アジア/東京の暦日）。 */
export const NEW_BADGE_DAYS = 7;

/**
 * トップページの各コーナーの最終更新日（アジア/東京の YYYY-MM-DD）。
 * コラムや漫画を追加・更新したら、該当パスの日付をその日に書き換える。
 * ここに無いパス、または日付が古いコーナーには NEW! は出ない。
 */
export const SECTION_LAST_UPDATED: Record<string, string> = {
  "/columns": "2026-12-05",
  "/manga": "2026-12-05",
  "/manga/birds": "2026-12-05",
};

function jstDayIndex(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map((v) => Number(v));
  return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / 86400000);
}

/** 指定パスのコーナーが、いま（アジア/東京）更新から NEW_BADGE_DAYS 日以内なら true。 */
export function isSectionRecentlyUpdated(href: string, now = new Date()): boolean {
  const updatedOn = SECTION_LAST_UPDATED[href];
  if (!updatedOn) return false;
  const elapsed = jstDayIndex(getJstDateKey(now)) - jstDayIndex(updatedOn);
  return elapsed >= 0 && elapsed < NEW_BADGE_DAYS;
}
