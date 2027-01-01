import { html, useState, useEffect, useRef, Title, Icon, En, Staff, PlayButton, Seg, Zh, notice, mmss, useCountdown, zhOn } from '../ui.js';
import { markDone, get, useStore, update } from '../store.js';
import { chunks, scenes, fluency, part1, part2 } from '../../content/speaking.js';
import { pair, turn, talkVoices, EXAMINER } from '../lib/clip.js';
import { say, stop } from '../audio.js';
import { record, canRecord, micError } from '../speech.js';
import ShadowPage, { Shadow } from './shadow.js';

export default function Speak({ parts, query }) {
  const [k, id] = parts;
  if (k === 'shadow') return html`<${ShadowPage} query=${query} key=${query.toString()} />`;
  if (k === 'chunks') return html`<${Chunks} id=${id} />`;
  if (k === 'scene') { const s = scenes.find((x) => x.id === id); return s ? html`<${Scene} s=${s} key=${id} />` : html`<${Scenes} />`; }
  if (k === 'fluency') return html`<${Fluency} n=${id === undefined ? null : +id} key=${id} />`;
  if (k === 'ielts') return html`<${Ielts} part=${id} key=${id} />`;
  const rows = [
    ['shadow', '影子跟读', '从零开始就能练。听一句，学一句，录下来和原句对比', '3 分钟'], ['chunks', '现成的句子块', `${chunks.length * 8} 句母语者天天用的话，按场合分好了`, '5 分钟'],
    ['scene', '情景对话', `${scenes.length} 个真实场景，对方的话由网站来说，你来接`, '5 分钟'], ['fluency', '同一个话题讲三遍', '时间越来越短，专门治「想得慢、说得卡」', '5 到 10 分钟'], ['ielts', '雅思口语模拟', '考官提问、计时、录音，三个部分都有', '5 到 14 分钟']];
  return html`<div class="wrap"><${Title} sub="流利不是说得快，而是不卡住。这五种练习从易到难，每天选一种就好。">口语</${Title}>
    <div class="list sheet" style="padding-block:0.2rem">${rows.map(([h, t, d, m]) => html`<a class="item" href=${`#/speak/${h}`}><div class="item-b"><div class="item-t">${t}</div><div class="item-s">${d}</div></div><span class="item-r">${m}</span></a>`)}</div>
    <section class="sec"><h2>不敢开口怎么办</h2><ul class="points"><li>先小声说，甚至只动嘴型。录音只留在这个页面里，关掉就没了，不会有人听到。</li><li>允许自己说错。母语者也会说错、重来、卡壳，他们只是不停下来。</li><li>卡住时用「争取思考时间」里的句子顶一下，比沉默好得多。</li></ul></section></div>`;
}

function Chunks({ id }) {
  const c = chunks.find((x) => x.id === id);
  if (!c) return html`<div class="wrap"><${Title} back=${['#/speak', '口语']} sub="整句整句地记，用的时候直接拿出来，不用临时造句。">现成的句子块</${Title}><div class="list sheet" style="padding-block:0.2rem">${chunks.map((x) => html`<a class="item" href=${`#/speak/chunks/${x.id}`}><div class="item-b"><div class="item-t">${x.t}</div><div class="item-s" lang="en">${pair(x.items[0])[0]}</div></div><span class="chip">${x.lv}</span></a>`)}</div></div>`;
  return html`<${ChunkList} c=${c} key=${id} />`;
}
function ChunkList({ c }) {
  const [hide, setHide] = useState(false), [open, setOpen] = useState(null);
  return html`<div class="wrap"><${Title} back=${['#/speak/chunks', '句子块']} sub="先听一遍，再盖住英文，看着中文说出来。">${c.t}</${Title}>
    <${Seg} label="练习方式" value=${hide} onChange=${(v) => { setHide(v); setOpen(null); }} options=${[[false, '看英文'], [true, '只看中文，自己说']]} />
    <div class="list sheet mt" style="padding-block:0.2rem">${c.items.map((x, i) => { const [en, zh] = pair(x); return html`<li key=${en}><div class="item-b"><span class="zh">${zh}</span><div style="font-size:1.15rem">${hide && open !== i ? html`<button class="link" onClick=${() => { setOpen(i); say(en); }}>说完了，看答案</button>` : html`<${En} t=${en} />`}</div></div>${(!hide || open === i) && html`<${PlayButton} text=${en} /><${PlayButton} text=${en} slow=${true} />`}</li>`; })}</div>
    <p class="mt"><button class="btn btn-main" onClick=${() => { markDone('speak'); location.hash = '#/speak/chunks'; }}>练完了</button></p></div>`;
}

const Scenes = () => html`<div class="wrap"><${Title} back=${['#/speak', '口语']} sub="对方说完会停下来等你。想不起来就看提示，不急。">情景对话</${Title}><div class="list sheet" style="padding-block:0.2rem">${scenes.map((x) => html`<a class="item" href=${`#/speak/scene/${x.id}`}><div class="item-b"><div class="item-t">${x.t}</div><div class="item-s">对方是${x.who}</div></div><span class="chip">${x.lv}</span></a>`)}</div></div>`;

function Scene({ s }) {
  const lines = s.lines.map(turn), v = talkVoices(s.id);
  const [i, set] = useState(-1), [help, setHelp] = useState(0); // help: 0 只有中文 1 首字母 2 全文
  const end = useRef();
  const go = async (n) => {
    setHelp(0); set(n);
    if (n < lines.length && lines[n].who === 'A') { if (await say(lines[n].en, { voice: v.A })) go(n + 1); }
    if (n >= lines.length) markDone('speak');
  };
  useEffect(() => stop, []);
  useEffect(() => end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), [i, help]);
  const cur = lines[i];
  const hint = cur?.en.replace(/[A-Za-z']+/g, (w) => w[0] + '_'.repeat(Math.max(0, w.length - 1)));
  return html`<div class="wrap"><${Title} back=${['#/speak/scene', '情景对话']} sub=${`你在和${s.who}说话。轮到你时，会有中文提示。`}>${s.t}</${Title}>
    ${i < 0 ? html`<section class="sheet stack"><p>对方先开口。看到中文提示，就用英语说出来。卡住了可以点「给点提示」。</p><div><button class="btn btn-main btn-big" onClick=${() => go(0)}>开始对话</button></div></section>`
      : html`<section class="sheet talk">${lines.slice(0, i + 1).map((x, n) => html`<div class=${`line ${n === i ? 'on' : ''}`} key=${n}><span class=${`who ${x.who === 'B' ? 'b' : ''}`}>${x.who === 'B' ? '我' : x.who}</span>
          <div>${n < i || x.who === 'A' ? html`<${En} t=${x.en} /><span class="zh">${x.zh}</span>` : html`<b>${x.zh}</b>${help > 0 && html`<div class="en" style="word-spacing:0.3em">${help === 1 ? hint : html`<${En} t=${x.en} />`}</div>`}`}</div>
          ${n < i || x.who === 'A' || help === 2 ? html`<${PlayButton} text=${x.en} voice=${v[x.who]} k=${n} />` : html`<span></span>`}</div>`)}
        ${cur?.who === 'B' && html`<div class="row mt" ref=${end}><button class="btn btn-main" onClick=${() => go(i + 1)}>我说完了</button>${help < 2 && html`<button class="btn" onClick=${() => { setHelp(help + 1); if (help === 1) say(cur.en, { voice: v.B, key: i }); }}>${help === 0 ? '给点提示' : '看完整的句子'}</button>`}</div>`}
        ${cur?.who === 'A' && html`<div class="mt" ref=${end}><button class="link" onClick=${() => { stop(); go(i + 1); }}>听完了，继续</button></div>`}
        ${i >= lines.length && html`<div class="feed ok" ref=${end}><b>对话完成了</b>再来一次，试着少看提示。<div class="row mt"><button class="btn btn-small" onClick=${() => go(0)}>再来一次</button><a class="btn btn-small" href="#/speak/scene">换个场景</a></div></div>`}</section>`}</div>`;
}

/** 录一段带倒计时的话 */
export function useTake(onDone) {
  const [st, set] = useState('idle');
  const rec = useRef(null);
  const finish = async () => { if (!rec.current) return; const r = rec.current; rec.current = null; cd.halt(); set('idle'); onDone(await r.stop()); };
  const cd = useCountdown(finish);
  const live = useRef(true);
  useEffect(() => () => { live.current = false; rec.current?.cancel(); }, []);
  const start = async (sec) => { if (!live.current) return; stop(); try { set('busy'); const r = await record(); if (!live.current) return r.cancel(); rec.current = r; set('rec'); cd.start(sec); } // 授权弹窗出现时人可能已经离开，不能继续录
    catch (e) { set('idle'); notice(micError(e)); } };
  return { st, left: cd.left, start, finish };
}

const ROUNDS = { A1: [60, 45, 30], A2: [90, 60, 45], B1: [120, 90, 60], B2: [240, 180, 120] };
function Fluency({ n }) {
  const t = fluency[n];
  const [r, setR] = useState(0), [takes, setTakes] = useState([]);
  const take = useTake((x) => { setTakes((l) => [...l, x]); setR((k) => k + 1); });
  useEffect(() => { if (r === 3) { markDone('fluency'); markDone('speak'); } }, [r]);
  if (!t) return html`<div class="wrap"><${Title} back=${['#/speak', '口语']} sub="同样的内容说三遍，每遍时间更短。研究发现，这样练能明显提高流利度。第一遍卡壳很正常。">同一个话题讲三遍</${Title}><div class="list sheet" style="padding-block:0.2rem">${fluency.map((x, i) => html`<a class="item" href=${`#/speak/fluency/${i}`}><div class="item-b"><div class="item-t">${x.zh}</div><div class="item-s" lang="en">${x.t}</div></div><span class="chip">${x.lv}，${ROUNDS[x.lv].map((s) => (s % 60 ? `${s} 秒` : `${s / 60} 分`)).join('，')}</span></a>`)}</div></div>`;
  const secs = ROUNDS[t.lv];
  return html`<div class="wrap"><${Title} back=${['#/speak/fluency', '换个话题']} sub=${t.zh}>${t.t}</${Title}>
    <section class="sheet stack"><div class="row" style="align-items:flex-start;gap:1.5rem 3rem"><div><h3>可以说</h3><ul class="points">${t.hint.map((h) => html`<li>${h}</li>`)}</ul></div><div><h3>可以用</h3><ul class="points">${t.help.map((h) => html`<li><${En} t=${h} /></li>`)}</ul></div></div>
      ${r < 3 ? html`<div><p><b>第 ${r + 1} 遍，${mmss(secs[r])}</b> ${['想到什么说什么，不用管语法', '内容一样，少一点停顿', '只留最重要的，说得顺一点'][r]}</p><div class="timer" role="timer">${mmss(take.st === 'rec' ? take.left : secs[r])}</div>
        <div class="row">${take.st === 'rec' ? html`<button class="btn btn-rec" onClick=${take.finish}><span class="rec-dot" style="background:currentColor"></span>说完了</button>` : html`<button class="btn btn-main btn-big" disabled=${take.st === 'busy'} onClick=${() => take.start(secs[r])}><${Icon} n="mic" />${r ? '开始下一遍' : '开始说'}</button>`}</div></div>`
        : html`<div class="feed ok"><b>三遍都说完了</b>听听第一遍和第三遍，停顿是不是少了？</div>`}
      ${takes.map((x, i) => html`<div><span class="dim">第 ${i + 1} 遍，说了 ${Math.round(x.seconds)} 秒</span><audio controls src=${x.url}></audio></div>`)}
      ${r === 3 && html`<div class="row"><button class="btn" onClick=${() => { setR(0); setTakes([]); }}>再来一轮</button><a class="btn btn-main" href="#/">回到今天</a></div>`}</section></div>`;
}

// 雅思口语 ------------------------------------------------------------
const pickSome = (a, n) => [...a].sort(() => Math.random() - 0.5).slice(0, n);
function Ielts({ part }) {
  if (!part) return html`<div class="wrap"><${Title} back=${['#/speak', '口语']} sub="题目是原创的，问法和难度贴近真实考试。全程录音，最后自己回听。">雅思口语模拟</${Title}>
    <div class="list sheet" style="padding-block:0.2rem"><a class="item" href="#/speak/ielts/1"><div class="item-b"><div class="item-t">Part 1，聊聊你自己</div><div class="item-s">两个话题，8 个问题，每题说 3 到 4 句</div></div><span class="item-r">4 到 5 分钟</span></a><a class="item" href="#/speak/ielts/2"><div class="item-b"><div class="item-t">Part 2 和 Part 3，长谈和讨论</div><div class="item-s">准备 1 分钟，说 2 分钟，再回答 4 个讨论题</div></div><span class="item-r">8 到 9 分钟</span></a><a class="item" href="#/speak/ielts/full"><div class="item-b"><div class="item-t">完整模拟</div><div class="item-s">三个部分连着来，像考场一样</div></div><span class="item-r">11 到 14 分钟</span></a></div>
    <section class="sec"><h2>考官看这四项，各占四分之一</h2><ul class="points"><li><b>流利和连贯：</b>说得下去，停顿是在想内容，而不是在找单词。</li><li><b>词汇：</b>够用、准确，忘词时会换个说法。</li><li><b>语法：</b>有长句也有短句，错误不妨碍理解。</li><li><b>发音：</b>听得清楚。有口音不扣分。</li></ul></section>
    <section class="sec"><h2>Part 2 参考回答</h2><p class="sub">看它怎么讲细节，不要背。考官很容易听出背诵。</p>${part2.filter((p) => p.model).map((p) => html`<details class="sheet"><summary style="cursor:pointer"><b lang="en">${p.t}</b></summary><div class="prose mt">${p.model.split('\n\n').map((x) => html`<div class="para"><${PlayButton} text=${x} /> <${En} t=${x} /></div>`)}</div></details>`)}</section></div>`;
  return html`<${Mock} part=${part} />`;
}

function Mock({ part }) {
  const [qs] = useState(() => {
    const p2 = pickSome(part2, 1)[0];
    const one = pickSome(part1, 2).flatMap((t) => t.q.map((q) => ({ k: 1, q, sec: 45, topic: t.zh })));
    const two = [{ k: 2, q: p2.t, say: p2.say, sec: 120 }, ...p2.p3.map((q) => ({ k: 3, q, sec: 75 }))];
    return part === '1' ? one : part === '2' ? two : [...one, ...two];
  });
  const [i, set] = useState(-1), [ph, setPh] = useState('ask'), [takes, setTakes] = useState([]), [note, setNote] = useState(''), [show, setShow] = useState(false);
  const q = qs[i];
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  const prep = useCountdown(() => take.start(120));
  const take = useTake((r) => { setTakes((l) => [...l, { ...r, q: q.q, k: q.k }]); go(i + 1); });
  const go = async (n) => {
    set(n); setShow(false);
    if (n >= qs.length) { markDone('speak'); return; }
    setPh('ask');
    await say(qs[n].q, { voice: EXAMINER });
    if (!live.current) return; // 已经离开这一页，不能再启动计时和录音
    setPh('ready'); if (qs[n].k === 2) prep.start(60);
  };
  useEffect(() => stop, []);
  if (i < 0) return html`<div class="wrap"><${Title} back=${['#/speak/ielts', '雅思口语']}>准备好了吗</${Title}><section class="sheet stack"><ul class="points"><li>考官会读出问题。默认不显示文字，听不懂可以点「看题目」，和真考时请考官重复一样，不丢人。</li><li>点「开始回答」后录音，说完点「说完了」。</li><li>Part 2 有一分钟准备时间，时间到会自动开始录音。</li></ul>${!canRecord() && html`<p class="feed no">${micError()}</p>`}<div><button class="btn btn-main btn-big" disabled=${!canRecord()} onClick=${() => go(0)}>开始模拟</button></div></section></div>`;
  if (!q) return html`<div class="wrap"><${Title}>模拟结束，听听自己</${Title}><section class="sheet stack">${takes.map((t) => html`<div><p><span class="chip">Part ${t.k}</span> <${En} t=${t.q} /></p><audio controls src=${t.url}></audio><span class="dim">${Math.round(t.seconds)} 秒</span></div>`)}</section>
    <section class="sheet mt"><h2>回听时只找三件事</h2><ul class="points"><li>哪里停顿超过两秒？当时缺的是单词还是想法？</li><li>有没有同一个词（very, good, like）反复出现？换一个。</li><li>动词的时态和三单 s，挑错最多的一种，明天专门练。</li></ul><p class="dim">录音不会保存。离开前想留下的，点播放条右边的菜单下载。</p><div class="row mt"><a class="btn btn-main" href="#/speak/ielts">完成</a></div></section></div>`;
  return html`<div class="wrap"><div class="lesson-top"><a class="icon-btn" href="#/speak/ielts" aria-label="退出模拟"><${Icon} n="close" /></a><span><b>Part ${q.k}</b> ${q.topic ?? ''}</span><span class="dim" style="margin-left:auto">${i + 1} / ${qs.length}</span></div>
    <section class="sheet stack">${q.k === 2 || show ? html`<div class="cue"><p style="font-size:1.25rem"><${En} t=${q.q} /></p>${q.say && html`<p lang="en" class="mt">You should say:</p><ul class="points" lang="en">${q.say.map((x) => html`<li>${x}</li>`)}</ul>`}</div>` : html`<p class="dim">${ph === 'ask' ? '考官正在提问……' : '问题读完了。'}</p>`}
      ${q.k === 2 && take.st !== 'rec' && ph === 'ready' && html`<div><p>准备时间</p><div class="timer" role="timer">${mmss(prep.left ?? 60)}</div><textarea class="field" rows="4" placeholder="只记关键词：背景、瞬间、对话、感受" value=${note} onInput=${(e) => setNote(e.target.value)}></textarea></div>`}
      ${q.k === 2 && take.st === 'rec' && note && html`<p class="dim" style="white-space:pre-wrap">${note}</p>`}
      ${take.st === 'rec' && html`<div class="timer" role="timer"><span class="rec-dot" style="display:inline-block;vertical-align:0.5rem;margin-right:0.6rem"></span>${mmss(take.left ?? 0)}</div>`}
      <div class="row">${take.st === 'rec' ? html`<button class="btn btn-rec" onClick=${take.finish}>说完了</button>` : html`<button class="btn btn-main" disabled=${ph !== 'ready' || take.st === 'busy'} onClick=${() => { prep.clear(); take.start(q.sec); }}><${Icon} n="mic" />开始回答</button><${PlayButton} text=${q.q} voice=${EXAMINER} label="再听一遍" big=${true} />${q.k !== 2 && !show && html`<button class="link" onClick=${() => setShow(true)}>看题目</button>`}`}</div></section></div>`;
}
