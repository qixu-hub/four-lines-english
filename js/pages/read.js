import { html, useState, useEffect, useRef, Title, Icon, En, Staff, PlayButton, Seg, Zh, Toggle, zhOn, notice, useAsync, Loading } from '../ui.js';
import { useStore, update, markDone, get } from '../store.js';
import readings from '../../content/readings.js';
import { readingVoice, pair } from '../lib/clip.js';
import { say, sayAll, stop, usePlaying } from '../audio.js';
import { Exercise } from '../exercise.js';
import { compare, countWords } from '../lib/text.js';
import { allLessons, stageNo } from '../course.js';

const LV = { A1: 1, A2: 2, B1: 3, B2: 4 };
export default function Read({ parts }) {
  const s = useStore();
  if (parts[0] === 'own') return html`<${Own} />`;
  if (parts[0] === 'dictation') return html`<${Dictation} />`;
  const i = readings.findIndex((r) => r.id === parts[0]);
  if (i >= 0) return html`<${Reader} r=${readings[i]} i=${i} key=${parts[0]} />`;
  const mine = Math.max(1, stageNo(s.startStage));
  return html`<div class="wrap"><${Title} sub="每个词都能点开看意思，每一段都能听。先听，再读，再听。">听和读</${Title}>
    <div class="row"><a class="btn" href="#/read/dictation"><${Icon} n="sound" />听写几句</a><a class="btn" href="#/read/own"><${Icon} n="plus" />粘贴自己的文章来读</a></div>
    ${Object.keys(LV).map((lv) => html`<section class="sec" key=${lv}><div class="row"><h2>${{ A1: '刚起步', A2: '能看懂小故事', B1: '有点内容', B2: '接近雅思难度' }[lv]}</h2><span class="chip ${LV[lv] === Math.min(4, mine) ? 'hl' : ''}">${lv}${LV[lv] === Math.min(4, mine) ? '，适合你现在读' : ''}</span></div>
      <div class="list sheet mt" style="padding-block:0.2rem">${readings.filter((r) => r.lv === lv).map((r) => html`<a class="item" href=${`#/read/${r.id}`}><span class=${`tick ${s.read[r.id] ? 'done' : ''}`}>${s.read[r.id] ? html`<${Icon} n="check" size="16" />` : ''}</span><div class="item-b"><div class="item-t" lang="en">${r.t}</div><div class="item-s">${r.zh}</div></div><span class="item-r">${countWords(r.p.map((x) => x[0]).join(' '))} 词</span></a>`)}</div></section>`)}</div>`;
}

function Reader({ r, i }) {
  const [zh, setZh] = useState(false), [all, setAll] = useState(false), [done, setDone] = useState(false);
  const now = usePlaying(), voice = readingVoice(i);
  useEffect(() => stop, []);
  const play = async (rate) => { if (all) { stop(); return setAll(false); } setAll(true); await sayAll(r.p.map(([en], n) => ({ text: en, voice, key: `p${n}` })), { rate, gap: 600 }); setAll(false); };
  const finish = (res) => { setDone(true); update((s) => { s.read = { ...s.read, [r.id]: { at: Date.now(), ...res } }; }); markDone('read'); };
  const next = readings[i + 1];
  return html`<div class="wrap"><${Title} back=${['#/read', '听和读']} sub=${r.zh}><span lang="en">${r.t}</span></${Title}>
    <div class="row"><button class="btn btn-main" onClick=${() => play()}><${Icon} n=${all ? 'stop' : 'play'} />${all ? '停止' : '听全文'}</button><button class="btn" disabled=${all} onClick=${() => play(0.8)}><${Icon} n="slow" />慢速</button><${Toggle} on=${zh} onChange=${setZh}>显示译文</${Toggle}></div>
    <article class="sheet prose mt">${r.p.map(([en, t], n) => html`<div class=${`para ${now === `p${n}` ? 'on' : ''}`} key=${n}><${En} t=${en} /> <${PlayButton} text=${en} voice=${voice} k=${`p${n}`} />${zh && html`<span class="zh">${t}</span>`}</div>`)}</article>
    <div class="sec"><h2>读懂了吗</h2><${Exercise} items=${r.q.map((q) => ['choose', ...q])} onDone=${finish} /></div>
    ${done && html`<div class="row mt"><a class="btn btn-main" href="#/read">完成</a>${next && html`<a class="btn" href=${`#/read/${next.id}`}>下一篇：<span lang="en">${next.t}</span></a>`}</div>`}</div>`;
}

function Dictation() {
  const a = useAsync(async () => {
    const ls = await allLessons(), st = get();
    const seen = ls.filter((l) => st.lessons[l.id]?.done);
    const pool = (seen.length ? seen.slice(-8) : ls.filter((l) => l.stage === (st.startStage === 's0' ? 's1' : st.startStage)).slice(0, 2)).flatMap((l) => l.say.map(pair));
    return pool.sort(() => Math.random() - 0.5).slice(0, 5);
  }, []);
  const [i, set] = useState(0), [v, setV] = useState(''), [res, setRes] = useState(null);
  const box = useRef();
  useEffect(() => { if (a.v?.[i]) { say(a.v[i][0]); box.current?.focus(); } }, [a.v, i]);
  if (!a.v) return html`<${Loading} a=${a} />`;
  const cur = a.v[i];
  if (!cur) return html`<div class="wrap"><section class="sheet empty"><h2>听写完成</h2><p class="dim">听写是最快发现「我以为我听懂了」的办法。</p><a class="btn btn-main" href="#/read">完成</a></section></div>`;
  const next = () => { setRes(null); setV(''); if (i + 1 >= a.v.length) markDone('read'); set(i + 1); };
  return html`<div class="wrap"><${Title} back=${['#/read', '听和读']} sub="听几遍都行，听到多少写多少。大小写和标点不算错。">听写几句</${Title}>
    <section class="sheet stack"><p class="dim">第 ${i + 1} 句，共 ${a.v.length} 句</p><div class="row"><${PlayButton} text=${cur[0]} label="听" big=${true} /><${PlayButton} text=${cur[0]} slow=${true} label="慢速" big=${true} /></div>
      ${res ? html`<div><${Staff} size="m"><span lang="en">${res.words.map((w) => html`<span class=${`w ${w.ok ? 'hit' : 'miss'}`} data-w=${w.w} role="button" tabindex="0">${w.w}</span> `)}</span></${Staff}><p class="zh mt">${cur[1]}</p><p>${res.score === 100 ? '全对。' : '标红的是漏掉或写错的词。再听一遍，专门听那里。'}${res.extra.length ? html` <span class="dim">你多写了：<span lang="en">${res.extra.join(', ')}</span></span>` : ''}</p><button class="btn btn-main mt" onClick=${next}>${i + 1 >= a.v.length ? '完成' : '下一句'}</button></div>`
        : html`<form onSubmit=${(e) => { e.preventDefault(); if (v.trim()) setRes(compare(cur[0], v)); }}><${Staff} size="m"><input ref=${box} value=${v} onInput=${(e) => setV(e.target.value)} aria-label="写下你听到的句子" autocomplete="off" autocapitalize="off" spellcheck="false" /></${Staff}><div class="row mt"><button class="btn btn-main" disabled=${!v.trim()}>写好了，对答案</button><button type="button" class="link" onClick=${() => setRes(compare(cur[0], ''))}>听不出来，看原文</button></div></form>`}</section></div>`;
}

function Own() {
  const [t, setT] = useState(() => sessionStorage.getItem('own') ?? ''), [on, setOn] = useState(false);
  const paras = t.split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return html`<div class="wrap"><${Title} back=${['#/read', '听和读']} sub="新闻、歌词、邮件都可以。粘贴进来，不认识的词点一下就有解释，还能加进单词本。">读自己的文章</${Title}>
    ${on ? html`<article class="sheet prose">${paras.map((p) => html`<div class="para"><${En} t=${p} /></div>`)}</article><p class="mt"><button class="btn" onClick=${() => setOn(false)}>换一篇</button></p>`
      : html`<textarea class="field" rows="10" lang="en" placeholder="把英文粘贴到这里" aria-label="英文文章" value=${t} onInput=${(e) => { setT(e.target.value); sessionStorage.setItem('own', e.target.value); }}></textarea><div class="row between mt"><span class="dim">${countWords(t)} 词</span><button class="btn btn-main" disabled=${!/[A-Za-z]/.test(t)} onClick=${() => { setOn(true); markDone('read'); scrollTo(0, 0); }}>开始读</button></div>`}</div>`;
}
