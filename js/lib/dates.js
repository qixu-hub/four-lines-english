// 日期一律按用户本地时区算「哪一天」
export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
export const lastDays = (n, now = Date.now()) => Array.from({ length: n }, (_, i) => dayKey(addDays(now, i - n + 1)));
export const weekdayZh = (key) => '日一二三四五六'[new Date(key + 'T12:00:00').getDay()];
/** 距离下一次复习还有多久，用人话说 */
export const untilZh = (due, now = Date.now()) => {
  const m = Math.round((due - now) / 60000);
  if (m <= 1) return '马上';
  if (m < 60) return `${m} 分钟后`;
  if (m < 60 * 20) return `${Math.round(m / 60)} 小时后`;
  const d = Math.max(1, Math.round(m / 1440));
  return d < 31 ? `${d} 天后` : d < 365 ? `${Math.round(d / 30)} 个月后` : `${(d / 365).toFixed(1)} 年后`;
};
