// Pure progress helpers shared by the app and its tests.

// Next streak value after logging on `today` (all dates "YYYY-MM-DD", local time).
// Same day keeps the streak, the next day extends it, any gap (or a date in the past) restarts at 1.
export function computeNextStreak(lastDate, currentStreak, today) {
  if (!lastDate) return 1;
  if (lastDate === today) return Math.max(1, currentStreak || 1);
  // Noon avoids daylight-saving edges turning a 1-day gap into 0.96 or 1.04 days.
  const prev = new Date(`${lastDate}T12:00:00`);
  const curr = new Date(`${today}T12:00:00`);
  const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
  return diff === 1 ? (currentStreak || 0) + 1 : 1;
}
