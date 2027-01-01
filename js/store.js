// 全部学习数据都存在这台设备的浏览器里，不上传
import { useState, useEffect } from './vendor/preact-htm.js';
import { dayKey } from './lib/dates.js';

const KEY = 'four-lines-v1';
export const VERSION = 1;
export const blank = () => ({
  version: VERSION, onboarded: false, startStage: 's0',
  settings: { accent: 'uk', phon: 'ipa', theme: 'auto', size: 'm', zh: 'auto', slow: false, minutes: 15, newPerDay: 8, asr: false, target: 6.5, examDate: '' },
  lessons: {}, // id -> { step, done, right, total }
  cards: {},   // 词 id -> 复习卡片
  days: {},    // 日期 -> { sec, words, done:{} }
  mocks: [], essays: {}, read: {}, resume: {},
});

/** 把任意来源的数据补齐成完整结构；不是本站数据就返回 null */
export function migrate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.version !== 'number' || raw.version > VERSION) return null;
  const b = blank(), isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const out = { ...b };
  for (const k of Object.keys(b)) {
    if (k === 'settings') out.settings = { ...b.settings, ...(isObj(raw.settings) ? raw.settings : {}) };
    else if (Array.isArray(b[k])) out[k] = Array.isArray(raw[k]) ? raw[k] : b[k];
    else if (isObj(b[k])) out[k] = isObj(raw[k]) ? raw[k] : b[k];
    else if (typeof raw[k] === typeof b[k]) out[k] = raw[k];
  }
  return out;
}

const read = () => { try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } };
let state = read() ?? blank();
let timer = 0, saveFailed = false;
const subs = new Set();
const flush = () => {
  clearTimeout(timer); timer = 0;
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; } catch { if (!saveFailed) { saveFailed = true; subs.forEach((f) => f()); } }
};
export const get = () => state;
export const storageBroken = () => saveFailed;
/** 修改状态：update(s => { s.xxx = … })，自动保存并刷新界面 */
export function update(fn) {
  const draft = { ...state };
  fn(draft);
  state = draft;
  if (!timer) timer = setTimeout(flush, 250);
  subs.forEach((f) => f());
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => document.hidden && flush());
// 同时开两个标签页时，以最后保存的为准，避免互相覆盖
addEventListener('storage', (e) => { if (e.key === KEY) { state = read() ?? blank(); subs.forEach((f) => f()); } });

export function useStore() {
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  return state;
}

export const setSettings = (o) => update((s) => { s.settings = { ...s.settings, ...o }; });
export const setSetting = (k, v) => setSettings({ [k]: v });
export const today = () => state.days[dayKey()] ?? { sec: 0, words: 0, done: {} };
export function logDay(fn) {
  update((s) => {
    const k = dayKey(), d = s.days[k] ?? { sec: 0, words: 0, done: {} };
    const next = { ...d, done: { ...d.done } };
    fn(next);
    s.days = { ...s.days, [k]: next };
  });
}
export const markDone = (key) => { if (!today().done[key]) logDay((d) => { d.done[key] = true; }); };

export const exportJson = () => JSON.stringify(state);
export function importJson(text) {
  let raw; try { raw = JSON.parse(text); } catch { return false; }
  const m = migrate(raw);
  if (!m) return false;
  state = m; flush(); subs.forEach((f) => f());
  return true;
}
export function resetAll() { state = blank(); flush(); subs.forEach((f) => f()); }

// 学习时长：页面可见，并且最近 90 秒内有操作或正在播放声音，才计时
let lastAct = Date.now();
export const poke = () => { lastAct = Date.now(); };
for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(ev, poke, { passive: true });
setInterval(() => { if (state.onboarded && !document.hidden && Date.now() - lastAct < 90000) logDay((d) => { d.sec += 15; }); }, 15000);
