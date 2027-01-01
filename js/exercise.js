// 课后练习：选择、填空、排序、听辨。答错的题会在最后再出现一次
import { html, useState, useEffect, useRef, useMemo, Staff, PlayButton, Icon } from './ui.js';
import { say } from './audio.js';
import { get } from './store.js';
import { inText, sysOf } from './lib/phonetics.js';
import { accepts, sameText, shuffleTokens, shuffle } from './lib/text.js';

const isZh = (t) => /[\u4e00-\u9fff]/.test(t);
const ph = (t) => inText(sysOf(get().settings), t);
const T = ({ t }) => html`<span lang=${isZh(t) ? 'zh' : 'en'}>${ph(t)}</span>`;

export function Exercise({ items, onDone }) {
  const [queue, setQueue] = useState(() => items.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [first, setFirst] = useState({}); // 只有第一次作答计入成绩
  const [res, setRes] = useState(null);
  const q = items[queue[pos]], retry = pos >= items.length;
  const btn = useRef();
  const answer = (ok) => { setRes({ ok }); if (!retry) setFirst((f) => ({ ...f, [queue[pos]]: ok })); if (!ok) setQueue((x) => [...x, queue[pos]]); };
  useEffect(() => { if (res) btn.current?.focus(); }, [res]);
  const next = () => {
    setRes(null);
    if (pos + 1 < queue.length) setPos(pos + 1);
    else { setPos(pos + 1); onDone({ right: Object.values(first).filter(Boolean).length, total: items.length }); }
  };
  if (!q) return html`<section class="sheet empty"><h2>练习做完了</h2><p class="dim">第一次就做对 ${Object.values(first).filter(Boolean).length} 题，共 ${items.length} 题。点下面的「继续」。</p></section>`;
  const View = { choose: Choose, listen: Choose, fill: Fill, order: Order }[q[0]];
  const why = q[0] === 'order' ? '' : q[4] ?? q[3];
  const right = q[0] === 'order' ? q[1] : q[0] === 'fill' ? [q[2]].flat().join(' 或 ') : q[2][q[3]];
  return html`<section class="sheet"><p class="dim">${retry ? '刚才错的，再来一次' : `第 ${pos + 1} 题，共 ${items.length} 题`}</p>
    <${View} key=${pos} q=${q} done=${!!res} onAnswer=${answer} />
    ${res && html`<div class=${`feed ${res.ok ? 'ok' : 'no'}`} role="status"><b>${res.ok ? '对了' : html`差一点，正确的是：<${T} t=${right} />`}</b>${ph(why)}<div class="mt"><button ref=${btn} class="btn btn-small" onClick=${next}>下一题</button></div></div>`}</section>`;
}

function Choose({ q, done, onAnswer }) {
  const [kind, text, opts, ans] = q, listen = kind === 'listen';
  const [sel, set] = useState(null);
  const show = useMemo(() => shuffle(opts.map((_, i) => i)), []); // 每次打乱，不能靠位置猜
  useEffect(() => { if (listen) say(text); }, []);
  const pick = (i) => { if (done || i === undefined) return; set(i); onAnswer(i === ans); };
  useEffect(() => {
    const f = (e) => { if (/^[1-4]$/.test(e.key) && !e.target.closest?.('input,textarea')) pick(show[+e.key - 1]); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  return html`<div>${listen ? html`<div class="q"><p>听一听，选出你听到的。</p><div class="row mt"><${PlayButton} text=${text} label="再听一遍" big=${true} /><${PlayButton} text=${text} slow=${true} label="慢一点" big=${true} /></div></div>` : html`<p class="q"><${T} t=${text} /></p>`}
    <div class="opts">${show.map((i, n) => html`<button key=${i} class=${`opt ${done && i === ans ? 'right' : done && i === sel ? 'wrong' : ''}`} disabled=${done} onClick=${() => pick(i)}><kbd aria-hidden="true">${n + 1}</kbd><${T} t=${opts[i]} /></button>`)}</div></div>`;
}

function Fill({ q, done, onAnswer }) {
  const [v, set] = useState('');
  const box = useRef();
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  const go = (e) => { e.preventDefault(); if (v.trim() && !done) onAnswer(accepts(v, q[2])); };
  return html`<form onSubmit=${go}><p class="q"><${T} t=${q[1]} /></p><${Staff} size="l"><input ref=${box} value=${v} onInput=${(e) => set(e.target.value)} disabled=${done} aria-label="填写答案" autocomplete="off" autocapitalize="off" spellcheck="false" /></${Staff}>
    ${!done && html`<div class="row mt"><button class="btn btn-main" disabled=${!v.trim()}>看看对不对</button><button type="button" class="link" onClick=${() => onAnswer(false)}>不会，看答案</button></div>`}</form>`;
}

function Order({ q, done, onAnswer }) {
  const tiles = useMemo(() => shuffleTokens(q[1]), []);
  const [picked, set] = useState([]);
  useEffect(() => { if (done) say(q[1]); }, [done]);
  return html`<div><p class="q">把词排成一句话：${q[2]}</p>
    <div class="order-line"><${Staff} size="m">${picked.length ? picked.map((i) => html`<button class="tile" disabled=${done} style="opacity:1" onClick=${() => set(picked.filter((x) => x !== i))} aria-label=${`拿掉 ${tiles[i].t}`}>${tiles[i].t}</button>`) : html`<span class="dim">\u00a0</span>`}</${Staff}></div>
    <div class="tiles">${tiles.map((t, i) => html`<button class="tile" disabled=${done || picked.includes(i)} onClick=${() => set([...picked, i])}>${t.t}</button>`)}</div>
    ${!done && html`<div class="row mt"><button class="btn btn-main" disabled=${picked.length !== tiles.length} onClick=${() => onAnswer(sameText(picked.map((i) => tiles[i].t).join(' '), q[1]))}>看看对不对</button><button class="link" onClick=${() => onAnswer(false)}>不会，看答案</button></div>`}</div>`;
}
