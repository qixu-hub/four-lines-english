import { html, useState, useEffect, useRef, useMemo, useCallback } from './vendor/preact-htm.js';
import { say, stop, usePlaying, sayWord } from './audio.js';
import { lookup, detail } from './dict.js';
import { get, update, useStore, setSettings } from './store.js';
import { sysOf, settingsFor, showWord } from './lib/phonetics.js';
import { newCard } from './lib/srs.js';
import { speakable } from './lib/clip.js';
export { html, useState, useEffect, useRef, useMemo, useCallback };

const P = {
  today: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h3M8 16h6', course: 'M5 4h9l5 5v11H5zM14 4v5h5M8 13h8M8 16h5', word: 'M4 7h12v13H4zM8 7V4h12v13h-4M7 12h6M7 15h4',
  speak: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6', read: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  ielts: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h3M14 16l1.500 1.500L18 15', me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6', more: 'M5 12h.01M12 12h.01M19 12h.01',
  play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', sound: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', slow: 'M4 15c0-4 3-7 7-7s6 3 6 6v1zM17 13c1-2 4-2 4 0s-2 2-4 2M7 15v3M14 15v3',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', stop: 'M7 7h10v10H7z', check: 'M5 12.500l4.500 4.500L19 7.500', close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500', plus: 'M12 5v14M5 12h14', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
};
export const Icon = ({ n, size = 22 }) => html`<svg class="icon" width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[n]} /></svg>`;

export const notice = (text) => dispatchEvent(new CustomEvent('notice', { detail: text }));
export function Notices() {
  const [t, set] = useState(null);
  useEffect(() => {
    let id; const f = (e) => { set(e.detail); clearTimeout(id); id = setTimeout(() => set(null), 4500); };
    addEventListener('notice', f); return () => removeEventListener('notice', f);
  }, []);
  return html`<div class="notice" role="status" aria-live="polite" data-on=${t ? '1' : '0'}>${t}</div>`;
}

export function PlayButton({ text, voice, file, slow, label, big, k }) {
  const key = (k ?? text) + (slow ? '|slow' : '');
  const on = usePlaying() === key;
  if (!file && !speakable(text)) return null;
  const go = (e) => { e.stopPropagation(); on ? stop() : say(text, { voice, file, key, rate: slow ? 0.7 : undefined }); };
  return html`<button type="button" class=${`play ${big ? 'play-big' : ''} ${on ? 'is-on' : ''}`} onClick=${go} aria-label=${`${slow ? '慢速播放' : '播放'}：${text}`}>
    <${Icon} n=${on ? 'stop' : slow ? 'slow' : 'sound'} size=${big ? 24 : 20} />${label && html`<span>${label}</span>`}</button>`;
}

// 点词翻译 ------------------------------------------------------------
const TOKEN = /([A-Za-z]+(?:['’][A-Za-z]+)*)/;
/** 英文句子：每个词都能点开查 */
export const En = ({ t, mark }) => html`<span lang="en" class="en">${t.split(TOKEN).map((p, i) => (i % 2
  ? html`<span class=${`w ${mark?.(p, i) ?? ''}`} role="button" tabindex="0" data-w=${p}>${p}</span>` : p))}</span>`;

/** 四线格：本站的主角。英语句子写在上面 */
export const Staff = ({ children, size = 'l', className = '' }) => html`<div class=${`staff staff-${size} ${className}`}>${children}</div>`;

export function WordPopover() {
  const [at, set] = useState(null);
  const [res, setRes] = useState(null);
  const box = useRef();
  const s = useStore();
  useEffect(() => {
    const open = async (node) => {
      const raw = node.dataset.w, r = node.getBoundingClientRect();
      const ctx = node.closest('.en')?.textContent ?? '';
      set({ raw, ctx, x: r.left + r.width / 2, y: r.bottom, top: r.top, node }); setRes(undefined);
      try {
        const f = await lookup(raw);
        setRes(f);
        if (f?.word) { sayWord(f.word); const d = await detail(f.word); setRes({ ...f, d }); } else say(raw, { quiet: true });
      } catch { setRes('error'); }
    };
    const click = (e) => {
      const n = e.target.closest?.('[data-w]');
      if (n) { e.stopPropagation(); open(n); } else if (!e.target.closest?.('.pop')) set(null);
    };
    const key = (e) => {
      if (e.key === 'Escape') set((a) => { a?.node?.focus?.(); return null; });
      else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.w) { e.preventDefault(); open(e.target); }
    };
    const away = () => set(null);
    document.addEventListener('click', click); document.addEventListener('keydown', key); addEventListener('hashchange', away);
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key); removeEventListener('hashchange', away); };
  }, []);
  if (!at) return null;
  const w = res?.word, saved = w && s.cards[w.id];
  const width = Math.min(340, innerWidth - 24);
  const left = Math.max(12, Math.min(at.x - width / 2, innerWidth - width - 12));
  const below = at.y + 260 < innerHeight || at.top < 280;
  const pos = below ? `top:${at.y + 8}px` : `bottom:${innerHeight - at.top + 8}px`;
  return html`<div class="pop" ref=${box} role="dialog" aria-label=${`${at.raw} 的解释`} style=${`left:${left}px;width:${width}px;${pos}`}>
    <div class="pop-head"><b lang="en">${w?.w ?? res?.text ?? at.raw}</b>
      ${(w || res?.ipa) && html`<span class="ipa">${w ? showWord(sysOf(s.settings), w) : ukOnly(s, res.ipa)}</span>`}
      <button class="icon-btn" onClick=${() => (w ? sayWord(w) : say(res?.text ?? at.raw))} aria-label="再听一遍"><${Icon} n="sound" size="20" /></button>
      <button class="icon-btn" onClick=${() => set(null)} aria-label="关闭"><${Icon} n="close" size="18" /></button></div>
    ${res === undefined && html`<p class="dim">正在查……</p>`}
    ${res === 'error' && html`<p>词典没有加载出来。检查网络后再点一次这个词。</p>`}
    ${res === null && html`<p class="dim">词典里没有这个词，它可能是人名或地名。</p>`}
    ${res?.zh && html`<p>${res.zh}</p>`}
    ${w && (res.d ? res.d.s.slice(0, 3).map(([pos, zh]) => html`<p><i class="pos">${pos}</i> ${zh}</p>`) : html`<p>${w.zh}</p>`)}
    ${w && !w.hide && html`<div class="pop-foot">${saved ? html`<span class="dim"><${Icon} n="check" size="16" /> 已在你的单词本里</span>`
      : html`<button class="btn btn-small" onClick=${() => { addWords([w.id]); notice(`已把 ${w.w} 加入单词本`); }}><${Icon} n="plus" size="18" />加入单词本</button>`}
      <a class="link" href=${`#/words/w/${encodeURIComponent(w.id)}`}>看例句</a></div>`}
  </div>`;
}
export const addWords = (ids) => update((s) => {
  const c = { ...s.cards };
  ids.forEach((id) => { c[id] ??= newCard(); });
  s.cards = c;
});

// 通用小组件 ----------------------------------------------------------
export const Title = ({ children, sub, back }) => html`<header class="page-head">${back && html`<a class="back" href=${back[0]}><${Icon} n="back" size="18" />${back[1]}</a>`}<h1>${children}</h1>${sub && html`<p class="sub">${sub}</p>`}</header>`;
export const Bar = ({ v, label }) => html`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(v * 100)} aria-label=${label}><i style=${`width:${Math.max(0, Math.min(1, v)) * 100}%`}></i></div>`;
export const Seg = ({ label, value, options, onChange }) => html`<div class="seg" role="radiogroup" aria-label=${label}>${options.map(([v, t]) => html`<button type="button" role="radio" aria-checked=${v === value} class=${v === value ? 'on' : ''} onClick=${() => onChange(v)}>${t}</button>`)}</div>`;
/** 选发音和音标写法：直接拿 go 的三种写法给人认 */
export function PhonPicker() {
  const s = useStore();
  return html`<${Seg} label="发音和音标写法" value=${sysOf(s.settings)} onChange=${(v) => setSettings(settingsFor(v))} options=${[['uk', '英式', '/ɡəʊ/'], ['us', '美式', '/ɡoʊ/'], ['kk', '美式 KK', '[ɡo]']].map(([v, t, x]) => [v, html`${t} <span class="ipa" lang="en">${x}</span>`])} />`;
}
/** 补充词典只有英式音标，用美式时要说明 */
export const ukOnly = (s, ipa) => `${sysOf(s.settings) === 'uk' ? '' : '英式 '}/${ipa}/`;
export const Toggle = ({ on, onChange, children }) => html`<label class="toggle"><input type="checkbox" role="switch" checked=${on} onChange=${(e) => onChange(e.target.checked)} /><i></i><span>${children}</span></label>`;
export const Zh = ({ children, show }) => { const [open, set] = useState(false); return show || open ? html`<span class="zh">${children}</span>` : html`<button type="button" class="zh-hide" onClick=${() => set(true)}>看中文</button>`; };

/** 是否默认显示中文：自动模式下，前三个阶段显示，之后点开才看 */
export const zhOn = (stageNo) => { const z = get().settings.zh; return z === 'auto' ? stageNo < 3 : z === 'on'; };

export function useAsync(fn, deps) {
  const [st, set] = useState({ loading: true });
  const [n, retry] = useState(0);
  useEffect(() => { let live = true; set({ loading: true }); fn().then((v) => live && set({ v }), (e) => { console.error(e); live && set({ e }); }); return () => { live = false; }; }, [...deps, n]);
  return { ...st, retry: () => retry((x) => x + 1) };
}
export const Loading = ({ a }) => a.e
  ? html`<div class="empty"><p>内容没有加载出来，可能是网络断了。</p><button class="btn" onClick=${a.retry}>重新加载</button></div>`
  : html`<p class="empty dim" aria-busy="true">正在打开……</p>`;
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** 倒计时。返回剩余秒数和控制函数；按真实时间算，切到后台也不会走慢 */
export function useCountdown(onEnd) {
  const [left, setLeft] = useState(null);
  const end = useRef(0), id = useRef(0), cb = useRef(onEnd);
  cb.current = onEnd;
  const halt = useCallback(() => { clearInterval(id.current); id.current = 0; }, []);
  const start = useCallback((sec) => {
    halt(); end.current = Date.now() + sec * 1000; setLeft(sec);
    id.current = setInterval(() => { const l = Math.max(0, (end.current - Date.now()) / 1000); setLeft(l); if (l <= 0) { halt(); cb.current?.(); } }, 250);
  }, []);
  useEffect(() => halt, []);
  return { left, start, halt, clear: () => { halt(); setLeft(null); } };
}
