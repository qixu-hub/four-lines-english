import { html, useState, useEffect, useRef, useMemo, Title, Icon, En, PlayButton, Seg, notice, mmss, useCountdown } from '../ui.js';
import { useStore, update, markDone, setSetting, get } from '../store.js';
import { listening, reading } from '../../content/mock.js';
import { task1, task2, starters, aiPrompt } from '../../content/writing.js';
import { band, overall, estimate } from '../lib/ielts.js';
import { sayAll, stop, usePlaying } from '../audio.js';
import { turn } from '../lib/clip.js';
import { accepts, countWords } from '../lib/text.js';
import { STAGES } from '../course.js';
import { Figure } from '../charts.js';

const isZh = (t) => /[\u4e00-\u9fff]/.test(t);
export default function IeltsPage({ parts }) {
  if (parts[0] === 'listening') return html`<${Listening} />`;
  if (parts[0] === 'reading') return html`<${Reading} n=${parts[1]} key=${parts[1]} />`;
  if (parts[0] === 'writing') return html`<${Writing} id=${parts[1]} key=${parts[1]} />`;
  return html`<${Hub} />`;
}

function Hub() {
  const s = useStore();
  const [sc, setSc] = useState([6, 6, 6, 6]);
  const names = ['听力', '阅读', '写作', '口语'], { target, minutes, examDate } = s.settings;
  const e = estimate({ target, stage: s.startStage, minutes });
  const span = ([a, b]) => (a >= 24 ? `${(a / 12).toFixed(1)} 到 ${(b / 12).toFixed(1)} 年` : a === b ? `${a} 个月` : `${a} 到 ${b} 个月`);
  const faster = minutes < 60 && e.months[0] > 12 ? estimate({ target, stage: s.startStage, minutes: 60 }) : null;
  const days = examDate ? Math.ceil((new Date(examDate + 'T09:00') - Date.now()) / 864e5) : null;
  return html`<div class="wrap"><${Title} sub="先看清楚考什么，再一种题型一种题型地练。">雅思</${Title}>
    <div class="list sheet" style="padding-block:0.2rem">
      <a class="item" href="#/ielts/listening"><div class="item-b"><div class="item-t">听力模拟</div><div class="item-s">四个部分 40 题，自动判分，做完可以逐句回听</div></div><span class="item-r">约 30 分钟</span></a>
      <a class="item" href="#/ielts/reading"><div class="item-b"><div class="item-t">阅读模拟（学术类）</div><div class="item-s">三篇 40 题，每题都有出处讲解，也可以只做一篇</div></div><span class="item-r">60 分钟</span></a>
      <a class="item" href="#/ielts/writing"><div class="item-b"><div class="item-t">写作练习</div><div class="item-s">从三句话的小作文，到 Task 1 和 Task 2，配参考范文</div></div><span class="item-r">10 到 40 分钟</span></a>
      <a class="item" href="#/speak/ielts"><div class="item-b"><div class="item-t">口语模拟</div><div class="item-s">考官提问，全程录音</div></div><span class="item-r">11 到 14 分钟</span></a>
      <a class="item" href="#/course?tab=path"><div class="item-b"><div class="item-t">题型课</div><div class="item-s">「雅思地基」和「雅思冲刺」共 20 课，讲每种题怎么做</div></div><span class="item-r">看课程</span></a></div>
    <section class="sec"><h2>我要多久才能考到</h2><div class="sheet stack">
      <div class="row between"><span>目标总分</span><${Seg} label="目标总分" value=${target} onChange=${(v) => setSetting('target', v)} options=${[[5.5, '5.5'], [6, '6'], [6.5, '6.5'], [7, '7']]} /></div>
      <div class="row between"><span>每天学习</span><${Seg} label="每天学习" value=${minutes} onChange=${(v) => setSetting('minutes', v)} options=${[[15, '15 分钟'], [30, '30'], [60, '60'], [120, '120']]} /></div>
      <div class="row between"><label for="ed">考试日期（可以先不填）</label><input id="ed" class="pick" type="date" value=${examDate} onChange=${(x) => setSetting('examDate', x.target.value)} /></div>
      <p>从「${STAGES[+s.startStage[1]].t}」开始，到 ${target} 分大约还要 <b>${e.hours[0]} 到 ${e.hours[1]} 小时</b>。每天 ${minutes} 分钟，差不多 <b>${span(e.months)}</b>。</p>
      ${faster && html`<p>想快一点：每天 60 分钟，大约 ${span(faster.months)}。也可以先定一个近的目标，比如先把「${STAGES[Math.min(5, +s.startStage[1] + 1)].t}」学完。</p>`}
      ${days !== null && (days > 0 ? html`<p>离考试还有 ${days} 天。${days * minutes / 60 < e.hours[0] ? `按现在的节奏时间不够，每天需要约 ${Math.ceil((e.hours[0] * 60) / days / 5) * 5} 分钟，或者考虑把考试往后推。` : '按现在的节奏来得及。'}</p>` : html`<p>这个日期已经过了，改一个新的吧。</p>`)}
      <p class="dim">按剑桥英语公布的各级别累计学习小时估算，只是一个参考。每个人差别很大，课外多听多说会更快。</p></div></section>
    <section class="sec"><h2>考试长什么样</h2><div class="scroll sheet"><table class="table"><thead><tr><th>科目</th><th>时间</th><th>内容</th></tr></thead><tbody>
      <tr><td>听力</td><td>约 30 分钟</td><td>4 部分 40 题，只放一遍</td></tr><tr><td>阅读</td><td>60 分钟</td><td>3 篇 40 题。学术类和培训类文章不同</td></tr><tr><td>写作</td><td>60 分钟</td><td>Task 1 至少 150 词，Task 2 至少 250 词，Task 2 占三分之二</td></tr><tr><td>口语</td><td>11 到 14 分钟</td><td>和考官面对面或视频，3 个部分</td></tr></tbody></table></div>
      <ul class="points"><li>2026 年起，各国陆续停止纸笔考试，改为机考。平时就在屏幕上练。</li><li>部分考点支持「单科重考」：只重考一科。能不能用、学校认不认，报名前要确认。</li><li>政策会变，以 <a href="https://ielts.org" target="_blank" rel="noopener">ielts.org</a> 和当地考点的通知为准。</li></ul></section>
    <section class="sec"><h2>总分怎么算</h2><div class="sheet"><div class="row" style="gap:1rem 1.6rem">${names.map((n, i) => html`<label>${n} <select class="pick" value=${sc[i]} onChange=${(x) => setSc(sc.map((v, k) => (k === i ? +x.target.value : v)))}>${Array.from({ length: 15 }, (_, k) => 2 + k * 0.5).map((v) => html`<option value=${v} selected=${v === sc[i]}>${v.toFixed(1)}</option>`)}</select></label>`)}</div><p class="mt" style="font-size:1.2rem">总分 <b>${overall(sc).toFixed(1)}</b></p><p class="dim">四科平均，满 0.25 进到 0.5，满 0.75 进到整分。</p></div></section>
    ${s.mocks.length > 0 && html`<section class="sec"><h2>模拟记录</h2><div class="sheet list" style="padding-block:0.2rem">${[...s.mocks].reverse().slice(0, 10).map((m) => html`<li><div class="item-b">${m.t}</div><span>${m.right} / ${m.total}${m.band ? `，约 ${m.band} 分` : ''}</span><span class="item-r">${new Date(m.at).toLocaleDateString('zh-CN')}</span></li>`)}</div></section>`}
    <p class="sec dim">本站题目全部原创，不是真题，也和雅思主办方没有关系。考前请至少做几套官方样题。</p></div>`;
}

// 题目渲染 ------------------------------------------------------------
const keyOf = (b, x) => (b.kind === 'mc' ? 'ABCD'[x.a] : Array.isArray(x.a) ? x.a[0] : x.a);
const right = (b, x, v) => v !== undefined && v !== '' && (b.kind === 'gap' ? accepts(v, x.a) : b.kind === 'mc' ? v === x.a : v === x.a);
export const mark = (blocks, ans) => blocks.flatMap((b) => b.items.map((x) => right(b, x, ans[x.n]))).filter(Boolean).length;

function Blocks({ blocks, ans, set, shown }) {
  return blocks.map((b, bi) => html`<section class="block" key=${bi}><div class="rule"><b lang="en">${b.rule}</b><div class="dim">${b.zh}</div></div>${b.title && html`<h3 lang="en">${b.title}</h3>`}${b.kind === 'map' && html`<${FarmMap} />`}
    ${b.options && html`<ul class="points" lang="en">${b.options.map((o) => html`<li>${o}</li>`)}</ul>`}
    ${b.items.map((x) => { const v = ans[x.n], ok = shown && right(b, x, v), put = (val) => set(x.n, val);
      const q = b.kind === 'gap' ? html`<span lang="en">${x.pre} <input class="gap" value=${v ?? ''} disabled=${shown} onInput=${(e) => put(e.target.value)} aria-label=${`第 ${x.n} 题`} autocomplete="off" autocapitalize="off" spellcheck="false" /> ${x.post}</span>`
        : b.kind === 'mc' ? html`<fieldset style="border:0;padding:0;margin:0;min-width:0" lang="en"><legend style="padding:0">${x.q}</legend>${x.o.map((o, i) => html`<label class="radio"><input type="radio" name=${`q${x.n}`} checked=${v === i} disabled=${shown} onChange=${() => put(i)} /><span>${'ABCD'[i]}. ${o}</span></label>`)}</fieldset>`
        : html`<label lang="en">${x.q} <select class="pick" value=${v ?? ''} disabled=${shown} onChange=${(e) => put(e.target.value)}><option value="">请选择</option>${(b.kind === 'tfng' ? b.labels ?? ['TRUE', 'FALSE', 'NOT GIVEN'] : b.letters).map((o) => html`<option value=${o} selected=${v === o}>${o}</option>`)}</select></label>`;
      return html`<div class="item-q" key=${x.n}><b>${x.n}</b><div>${q}${shown && html`<p class=${`ans ${ok ? 'ok' : 'no'}`}>${ok ? '对' : html`正确答案：<b lang="en">${keyOf(b, x)}</b>`}${x.why ? html`　<span class="dim">${x.why}</span>` : ''}</p>`}</div></div>`; })}</section>`);
}

const FarmMap = () => { const box = (x, y, l) => html`<g><rect x=${x} y=${y} width="54" height="38" rx="3" fill="var(--sheet)" stroke="var(--ink2)" stroke-width="1.5" /><text x=${x + 27} y=${y + 25} text-anchor="middle" style="fill:var(--ink);font-size:17px;font-weight:700">${l}</text></g>`;
  return html`<svg class="map" viewBox="0 0 460 400" role="img" aria-label="农场地图：入口在下方中间，小路向上通到中央的池塘，池塘左右各有一条路，继续向上到顶端"><rect x="4" y="4" width="452" height="392" rx="4" fill="var(--ok-soft)" stroke="var(--edge)" />
    <path d="M230 392V60M40 200H420" stroke="var(--edge)" stroke-width="18" fill="none" /><path d="M230 392V60M40 200H420" stroke="var(--sheet)" stroke-width="13" fill="none" /><ellipse cx="230" cy="200" rx="44" ry="30" fill="var(--pen-soft)" stroke="var(--pen)" /><text x="230" y="205" text-anchor="middle">pond</text>
    ${box(150, 290, 'A')}${box(256, 290, 'B')}${box(18, 181, 'C')}${box(112, 130, 'D')}${box(388, 181, 'E')}${box(300, 60, 'F')}${box(203, 22, 'G')}<text x="246" y="382">main entrance</text></svg>`; };

const Score = ({ n, total, skill }) => html`<div class="sheet stack"><h2>答对 ${n} 题，共 ${total} 题</h2>${total === 40 ? html`<p>大约相当于 <b>${band(n, skill)} 分</b>。<span class="dim">换算表每次考试略有浮动，仅供参考。</span></p>` : ''}<p>往下看每题的讲解。错题先分清是哪一种：没听清或没找到，生词，还是看错了题。</p></div>`;

// 听力 ----------------------------------------------------------------
function Listening() {
  const [p, setP] = useState(-1), [ans, setAns] = useState({}), [state, setState] = useState('idle'), [shown, setShown] = useState(false), [exam, setExam] = useState(true);
  const now = usePlaying();
  const parts = listening.parts, part = parts[p], all = parts.flatMap((x) => x.blocks);
  const set = (n, v) => setAns((a) => ({ ...a, [n]: v }));
  useEffect(() => stop, []);
  const items = (x) => [{ text: x.intro, voice: 'bf_alice', key: 'intro' }, ...x.script.map(turn).map((t, i) => ({ text: t.en, voice: x.voices[t.who], key: `s${i}` }))];
  const play = async () => { setState('play'); const ok = await sayAll(items(part), { gap: 450 }); setState(ok ? 'end' : 'idle'); };
  const open = (n) => { stop(); setP(n); setState('idle'); scrollTo(0, 0); };
  const submit = () => { stop(); setShown(true); setP(0); scrollTo(0, 0); const n = mark(all, ans); update((s) => { s.mocks = [...s.mocks, { t: listening.t, right: n, total: 40, band: band(n, 'listening'), at: Date.now() }]; }); markDone('ielts'); };
  if (p < 0) return html`<div class="wrap"><${Title} back=${['#/ielts', '雅思']} sub="戴上耳机，找个安静的地方。">听力模拟</${Title}><section class="sheet stack"><p>四个部分，越来越难。每部分开始前有时间先看题，这段时间很宝贵，用来猜答案是什么类型。</p>
    <div class="opts"><button class=${`opt ${exam ? 'sel' : ''}`} onClick=${() => setExam(true)}><div><b>考试模式</b><div class="dim">录音只放一遍，和真考一样</div></div></button><button class=${`opt ${exam ? '' : 'sel'}`} onClick=${() => setExam(false)}><div><b>练习模式</b><div class="dim">可以重听，适合第一次做</div></div></button></div><div><button class="btn btn-main btn-big" onClick=${() => open(0)}>开始</button></div></section></div>`;
  return html`<div class="wrap"><div class="exam-bar"><a class="icon-btn" href="#/ielts" aria-label="退出"><${Icon} n="close" /></a><${Seg} label="部分" value=${p} onChange=${(n) => (shown || !exam || n < p || state !== 'play') && open(n)} options=${parts.map((x, i) => [i, x.t])} /></div>
    ${shown && p === 0 && html`<${Score} n=${mark(all, ans)} total=${40} skill="listening" />`}
    <section class="sheet"><p lang="en">${part.intro}</p><p class="dim">${part.zh}</p>
      ${!shown && html`<div class="row mt">${state === 'play' ? html`<span><span class="rec-dot" style="display:inline-block;background:var(--pen)"></span> 正在播放</span>${!exam && html`<button class="btn btn-small" onClick=${stop}>停止</button>`}` : state === 'end' && exam ? html`<span class="dim">录音放完了。检查一下拼写和单复数。</span>` : html`<button class="btn btn-main" onClick=${play}><${Icon} n="play" />${state === 'end' ? '再听一遍' : '题目看好了，播放录音'}</button>`}</div>`}</section>
    <section class="sheet"><${Blocks} blocks=${part.blocks} ans=${ans} set=${set} shown=${shown} /></section>
    ${shown && html`<section class="sheet"><h2>录音原文</h2><p class="dim">错的那几题，找到对应的句子反复听。</p><div class="talk mt">${part.script.map(turn).map((t, i) => html`<div class=${`line ${now === `s${i}` ? 'on' : ''}`}><span class=${`who ${t.who === 'B' ? 'b' : ''}`}>${t.who}</span><${En} t=${t.en} /><${PlayButton} text=${t.en} voice=${part.voices[t.who]} k=${`s${i}`} /></div>`)}</div></section>`}
    <div class="row between mt">${p > 0 ? html`<button class="btn" disabled=${state === 'play'} onClick=${() => open(p - 1)}>上一部分</button>` : html`<span></span>`}${p < 3 ? html`<button class="btn btn-main" disabled=${state === 'play' && exam && !shown} onClick=${() => open(p + 1)}>下一部分</button>` : !shown && html`<button class="btn btn-main" disabled=${state === 'play'} onClick=${submit}>交卷，看结果</button>`}</div></div>`;
}

// 阅读 ----------------------------------------------------------------
function Reading({ n }) {
  const ps = reading.passages;
  if (n === undefined) return html`<div class="wrap"><${Title} back=${['#/ielts', '雅思']} sub="先试一篇，再挑战整套。">阅读模拟</${Title}><div class="list sheet" style="padding-block:0.2rem">${ps.map((p, i) => html`<a class="item" href=${`#/ielts/reading/${i + 1}`}><div class="item-b"><div class="item-t" lang="en">${p.t}</div><div class="item-s">第 ${i + 1} 篇，${p.zh}，${countWords(p.paras.join(' '))} 词</div></div><span class="item-r">20 分钟</span></a>`)}<a class="item" href="#/ielts/reading/all"><div class="item-b"><div class="item-t">整套模拟</div><div class="item-s">三篇连做，40 题</div></div><span class="item-r">60 分钟</span></a></div></div>`;
  const list = n === 'all' ? ps : [ps[+n - 1]].filter(Boolean);
  return list.length ? html`<${ReadingTest} list=${list} full=${n === 'all'} />` : html`<div class="empty"><p>没有这一篇。</p><a class="btn" href="#/ielts/reading">返回</a></div>`;
}
function ReadingTest({ list, full }) {
  const [i, set] = useState(0), [ans, setAns] = useState({}), [shown, setShown] = useState(false);
  const all = list.flatMap((p) => p.blocks), total = all.reduce((s, b) => s + b.items.length, 0), p = list[i], a = useRef({});
  a.current = ans;
  const submit = () => { if (shown) return; cd.halt(); setShown(true); set(0); scrollTo(0, 0); const r = mark(all, a.current); update((s) => { s.mocks = [...s.mocks, { t: full ? reading.t : `阅读：${p.t}`, right: r, total, band: full ? band(r, 'reading') : null, at: Date.now() }]; }); markDone('ielts'); };
  const cd = useCountdown(() => { notice('时间到，已经自动交卷'); submit(); });
  useEffect(() => cd.start((full ? 60 : 20) * 60), []);
  const filled = all.flatMap((b) => b.items).filter((x) => ans[x.n] !== undefined && ans[x.n] !== '').length;
  return html`<div class="wrap wide"><div class="exam-bar"><a class="icon-btn" href="#/ielts/reading" aria-label="退出"><${Icon} n="close" /></a>${list.length > 1 && html`<${Seg} label="文章" value=${i} onChange=${(k) => { set(k); scrollTo(0, 0); }} options=${list.map((_, k) => [k, `第 ${k + 1} 篇`])} />`}${!shown && html`<span class="timer" role="timer">${mmss(cd.left ?? 0)}</span><span class="dim">已答 ${filled} / ${total}</span><button class="btn btn-main btn-small" style="margin-left:auto" onClick=${submit}>交卷</button>`}${shown && html`<a class="btn btn-main btn-small" style="margin-left:auto" href="#/ielts">完成</a>`}</div>
    ${shown && html`<${Score} n=${mark(all, ans)} total=${total} skill="reading" /><div class="mt"></div>`}
    <div class="split"><article class="sheet pane" tabindex="0"><h2 lang="en">${p.t}</h2><div class="prose mt">${p.paras.map((t, k) => html`<p>${p.lettered && html`<b lang="en">${'ABCDEFGH'[k]}</b> `}${shown ? html`<${En} t=${t} />` : html`<span lang="en">${t}</span>`}</p>`)}</div>${!shown && html`<p class="dim mt">做题时查不了词，交卷后每个词都能点开。</p>`}</article>
      <section class="sheet pane" tabindex="0" key=${i}><${Blocks} blocks=${p.blocks} ans=${ans} set=${(k, v) => setAns((x) => ({ ...x, [k]: v }))} shown=${shown} /></section></div></div>`;
}

// 写作 ----------------------------------------------------------------
const Row = ({ href, t, s, r, done }) => html`<a class="item" href=${href}><span class=${`tick ${done ? 'done' : ''}`}>${done ? html`<${Icon} n="check" size="16" />` : ''}</span><div class="item-b"><div class="item-t">${t}</div>${s && html`<div class="item-s" lang="en" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s}</div>`}</div><span class="item-r">${r}</span></a>`;
function Writing({ id }) {
  const s = useStore();
  const it = useMemo(() => {
    if (!id) return null;
    const a = starters.findIndex((_, i) => `w${i}` === id);
    if (a >= 0) return { ...starters[a], task: 0, q: starters[a].t, tip: starters[a].hint };
    const b = task1.find((x) => x.id === id); if (b) return { ...b, task: 1, min: 150, limit: 20, fig: b };
    const c = task2.find((x) => x.id === id); return c ? { ...c, task: 2, min: 250, limit: 40, t: c.kind } : null;
  }, [id]);
  if (it) return html`<${Editor} it=${it} id=${id} />`;
  const d = (k) => countWords(s.essays[k]?.text ?? '') > 10;
  return html`<div class="wrap"><${Title} back=${['#/ielts', '雅思']} sub="从三句话写起。写完对照范文，再把作文一键复制给 AI 批改。">写作练习</${Title}>
    <section><h2>先写起来</h2><div class="list sheet mt" style="padding-block:0.2rem">${starters.map((x, i) => html`<${Row} href=${`#/ielts/writing/w${i}`} t=${x.t} r=${`${x.lv}，${x.min} 词`} done=${d(`w${i}`)} />`)}</div></section>
    <section class="sec"><h2>Task 1，看图写作</h2><div class="list sheet" style="padding-block:0.2rem">${task1.map((x) => html`<${Row} href=${`#/ielts/writing/${x.id}`} t=${x.t} r="20 分钟" done=${d(x.id)} />`)}</div></section>
    <section class="sec"><h2>Task 2，议论文</h2><div class="list sheet" style="padding-block:0.2rem">${task2.map((x) => html`<${Row} href=${`#/ielts/writing/${x.id}`} t=${x.kind} s=${x.q} r=${x.model ? '有范文' : '40 分钟'} done=${d(x.id)} />`)}</div></section></div>`;
}
const CHECK = [
  [], ['有没有 Overall 段，写出最明显的特征？', '数据单位、年份写对了吗？', '有没有做比较，而不是逐个报数字？', '有没有混进自己的看法或猜测？'],
  ['开头有没有明确表态？题目每一问都回答了吗？', '每个主体段是不是只讲一个观点，并且解释了为什么？', '例子具体吗？有没有编造的研究或数据？', '第三人称单数、复数、冠词，各查一遍。'],
];
function Editor({ it, id }) {
  const s = useStore();
  const [text, setText] = useState(s.essays[id]?.text ?? ''), [model, setModel] = useState(false), timer = useCountdown(() => notice('时间到了。可以继续写完，但记一下超了多久。')), deb = useRef(0), latest = useRef(text);
  const save = () => { clearTimeout(deb.current); deb.current = 0; update((x) => { x.essays = { ...x.essays, [id]: { text: latest.current, at: Date.now() } }; }); };
  const type = (v) => { setText(v); latest.current = v; clearTimeout(deb.current); deb.current = setTimeout(save, 600); };
  useEffect(() => () => { if (deb.current) save(); }, []);
  const n = countWords(text), enough = n >= it.min * 0.6;
  const copy = async () => { const t = it.task ? aiPrompt(it.task, it.q, text) : `请用中文批改下面这篇英语小作文，我是 ${it.lv} 水平的初学者。先说写得好的地方，再逐句列出错误（原句、改正、原因），最后给一个稍微好一点的版本，不要用太难的词。\n\n题目：${it.q}\n\n${text}`; try { await navigator.clipboard.writeText(t); notice('已复制。打开任意 AI 助手，粘贴发送就行'); } catch { notice('浏览器不允许自动复制，请手动选中作文复制'); } };
  return html`<div class="wrap"><${Title} back=${['#/ielts/writing', '写作练习']}>${it.task ? `Task ${it.task}，${it.t}` : it.t}</${Title}>
    <section class="sheet stack">${it.task ? html`<p lang="en" style="font-size:1.1rem">${it.q}</p>` : html`<p>${it.tip}</p>`}${it.fig && html`<${Figure} t=${it.fig} />`}
      ${it.plan && html`<details><summary style="cursor:pointer">不知道写什么？看看思路</summary><ul class="points">${it.plan.map((p) => html`<li>${p}</li>`)}</ul></details>`}</section>
    <section class="sheet mt"><div class="row between"><span>${n} 词<span class="dim">${n < it.min ? `，至少要 ${it.min} 词` : '，字数够了'}</span></span>${it.limit && (timer.left === null ? html`<button class="btn btn-small" onClick=${() => timer.start(it.limit * 60)}><${Icon} n="clock" size="18" />计时 ${it.limit} 分钟</button>` : html`<span class="timer" style="font-size:1.3rem" role="timer">${mmss(timer.left)}</span>`)}</div>
      <textarea class="field mt" lang="en" rows=${it.task ? 16 : 7} spellcheck="false" aria-label="在这里写作文" placeholder="在这里写。会自动保存。" value=${text} onInput=${(e) => type(e.target.value)}></textarea>
      <div class="row mt"><button class="btn btn-main" disabled=${!enough} onClick=${copy}>复制作文和批改要求</button>${it.model && html`<button class="btn" onClick=${() => setModel(!model)}>${model ? '收起范文' : enough ? '看参考范文' : '先看范文再写'}</button>`}</div><p class="dim mt">粘贴到你常用的 AI 助手里，就能得到逐句批改。AI 估的分数只能参考。</p></section>
    ${enough && CHECK[it.task].length > 0 && html`<section class="sheet mt"><h2>交稿前自己查一遍</h2><ul class="points">${CHECK[it.task].map((c) => html`<li>${c}</li>`)}</ul></section>`}
    ${model && html`<section class="sheet mt"><h2>参考范文</h2><div class="prose mt">${it.model.split('\n\n').map((p) => html`<p style="white-space:pre-line"><${En} t=${p} /></p>`)}</div><p class="dim mt">${countWords(it.model)} 词，本站原创，不代表官方评分。</p>${it.notes && html`<h3 class="mt">它好在哪里</h3><ul class="points">${it.notes.map((c) => html`<li>${c}</li>`)}</ul>`}</section>`}</div>`;
}
