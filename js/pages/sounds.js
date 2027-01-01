import { html, useState, useRef, Title, PlayButton, PhonPicker, Seg, En, Icon, useMemo, useAsync } from '../ui.js';
import { letterName, chunkTip, letterTrap, letterSounds, letterMixups, phonemes, usPhonemes, usSkip, kkNote, compareWords, phonics, pairs, flow } from '../../content/sounds.js';
import { say, sayAll, sayWord, wordClip, stop, usePlaying } from '../audio.js';
import { loadIndex, wordByText } from '../dict.js';
import { useStore } from '../store.js';
import { shuffle } from '../lib/text.js';
import { sysOf, show, showWord, soundPath, toUS, toKK, wrap } from '../lib/phonetics.js';

/** 单个词：词库里有录音就用录音 */
const sayAny = async (t) => { await loadIndex().catch(() => {}); const w = wordByText(t); return w && w.w === t ? sayWord(w) : say(t); };
/** 可以点着听的词，下面带音标。on 是要标出来的字母 [前, 中, 后] */
const WordBtn = ({ t, sys, on }) => { const w = wordByText(t); return html`<button class="tile sound-word" onClick=${() => sayAny(t)} aria-label=${`播放 ${t}`}><span>${on ? html`${on[0]}<b>${on[1]}</b>${on[2]}` : t}</span>${w && html`<small class="ipa">${showWord(sys, w)}</small>`}</button>`; };

/** 单独一个音。k 是当前音标表里的符号 */
const clip = (sys, k) => ({ text: k, key: `ph|${k}`, file: soundPath(sys, k), only: true });
const label = (sys, k) => wrap(sys, sys === 'kk' ? toKK(k) : k);
function SoundBtn({ sys, k, word, big }) {
  const on = usePlaying() === `ph|${k}`, c = clip(sys, k);
  return html`<button type="button" class=${`play sound-key ${big ? 'play-big' : ''} ${on ? 'is-on' : ''}`} onClick=${() => (on ? stop() : say(c.text, c))} aria-label=${`播放单音 ${label(sys, k)}`}><${Icon} n=${on ? 'stop' : 'sound'} size=${big ? 24 : 18} /><span lang="en">${word ?? label(sys, k)}</span></button>`;
}
/** 先放单音，再放例词 */
const sayBoth = async (sys, k, t) => { await loadIndex().catch(() => {}); const w = wordByText(t); return sayAll([clip(sys, k), { text: t, ...(w && w.w === t ? wordClip(w) : {}) }], { gap: 250 }); };

const TABS = [['letters', '26 个字母'], ['ipa', '音标'], ['phonics', '看词能读'], ['pairs', '听音辨别'], ['flow', '连读和语调']];
export default function Sounds({ parts }) {
  const sys = sysOf(useStore().settings);
  useAsync(loadIndex, []); // 词库到了会重新渲染，例词下面就有音标了
  const tab = TABS.some(([k]) => k === parts[0]) ? parts[0] : 'letters', sub = parts[1] && decodeURIComponent(parts[1]);
  const View = { letters: Letters, ipa: Ipa, phonics: Phonics, pairs: Pairs, flow: Flow }[tab];
  return html`<div class="wrap"><${Title} back=${['#/course', '课程']} sub="先会听，再会说。每个音都能单独听，也配了真实单词。">字母和音标</${Title}>
    <div class="phon"><div><b>go 的音标，你见过哪种？</b><p class="dim">选见过的那种，全站都会跟着换。没学过就选英式。</p></div><${PhonPicker} /></div>
    <${Seg} label="选择内容" value=${tab} onChange=${(v) => { location.hash = `#/sounds/${v}`; }} options=${TABS} />
    <div class="sec"><${View} sys=${sys} sub=${sub} key=${tab} /></div></div>`;
}

// 26 个字母 -----------------------------------------------------------
const LETTERS = Object.keys(letterName);
const of = (v, sys) => (Array.isArray(v) ? v[sys === 'uk' ? 0 : 1] : v);
const chunks = (l, sys) => of(letterName[l], sys).split(' ');
/** 字母名字的音标，带括号 */
const nameOf = (l, sys) => show(sys, chunks(l, sys).join(''));
/** 例词里发这个音的字母：默认第一个，或用 * 标出的 */
const split = (raw, l) => { const m = raw.split('*'); if (m.length === 3) return m; const i = raw.toLowerCase().indexOf(l.toLowerCase()); return [raw.slice(0, i), raw.slice(i, i + 1), raw.slice(i + 1)]; };
const row = (k, sys) => table(sys).find((p) => p[0] === k || p[0] === toUS(k));

const FAMILY = ['eɪ', 'iː', 'e', 'aɪ', 'uː', 'əʊ', 'ɑː'];
const family = (l, sys) => FAMILY.find((v) => chunks(l, sys).some((c) => c === v || (l === 'W' && v === 'uː' && c === 'juː')));

function Letters({ sys, sub }) {
  const first = LETTERS.includes(sub) ? sub : 'A';
  const [l, set] = useState(first), [by, setBy] = useState('abc'), [now, setNow] = useState(null);
  const top = useRef(), i = LETTERS.indexOf(l);
  const pick = (x) => { setNow(null); set(x); say(x); if (top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' }); };
  const run = async () => { if (now !== null) { stop(); setNow(null); return; } await sayAll(LETTERS.map((t) => ({ text: t })), { gap: 450, onStep: (n) => setNow(LETTERS[n]) }); setNow(null); };
  const Cell = ({ x }) => html`<button class=${x === (now ?? l) ? 'on' : ''} aria-pressed=${x === l} onClick=${() => pick(x)}><b>${x}${x.toLowerCase()}</b><small>${nameOf(x, sys)}</small></button>`;
  const parts = chunks(l, sys);
  return html`<div class="stack">
    <section class="sheet hero" ref=${top}><div class="staff staff-xl" lang="en">${l}${l.toLowerCase()} <span class="ipa name-ipa">${nameOf(l, sys)}</span></div>
      <div class="letter-body">
        <div class="row between"><div class="row"><${PlayButton} text=${l} label="听" big=${true} /><${PlayButton} text=${l} slow=${true} label="慢速" big=${true} /></div>
          <div class="row"><button class="btn btn-small" disabled=${i === 0} onClick=${() => pick(LETTERS[i - 1])} aria-label="上一个字母"><${Icon} n="back" size="18" />${LETTERS[i - 1] ?? ''}</button><button class="btn btn-small" disabled=${i === 25} onClick=${() => pick(LETTERS[i + 1])} aria-label="下一个字母">${LETTERS[i + 1] ?? ''}<${Icon} n="next" size="18" /></button></div></div>
        <h3>字母名字怎么念</h3>
        <ol class="say-steps">${parts.map((c, n) => { const p = row(c, sys); return html`<li key=${l + n}>${p && l !== 'W' ? html`<${SoundBtn} sys=${sys} k=${p[0]} />` : html`<b lang="en">${show(sys, c)}</b>`}<span>${l === 'W' ? chunkTip[c] : p[2]}</span></li>`; })}</ol>
        ${parts.length > 1 && html`<div class="row"><p>连起来就是 <b class="ipa-big" lang="en">${nameOf(l, sys)}</b>，中间不停顿。</p>${l !== 'W' && html`<button class="btn btn-small" onClick=${() => sayAll([...parts.map((c) => clip(sys, row(c, sys)[0])), { text: l }], { gap: 250 })}><${Icon} n="play" size="18" />先拆开，再连起来</button>`}</div>`}
        <div class="warn" style="margin-top:0"><b>容易读错</b>${of(letterTrap[l], sys)}</div>
        <h3>在单词里发什么音</h3>
        <div class="letter-sounds">${letterSounds[l].map(([k, ws, note], n) => { const s = of(k, sys); return html`<div key=${l + n}><div>${!s ? html`<b class="mute">不发音</b>` : row(s, sys) ? html`<${SoundBtn} sys=${sys} k=${row(s, sys)[0]} />` : html`<b class="ipa-big" lang="en">${show(sys, s)}</b>`}<span class="dim">${of(note, sys) ?? (n === 0 && letterSounds[l].length > 1 ? '最常见' : '')}</span></div>
          <div class="tiles">${ws.split(' ').map((w) => html`<${WordBtn} key=${w} t=${w.replaceAll('*', '')} on=${split(w, l)} sys=${sys} />`)}</div></div>`; })}</div>
      </div></section>
    <section class="sec"><div class="row between"><h2>全部字母</h2><div class="row"><${Seg} label="排列方式" value=${by} onChange=${setBy} options=${[['abc', '按顺序'], ['sound', '按读音']]} /><button class="btn" onClick=${run}><${Icon} n=${now ? 'stop' : 'play'} size="18" />${now ? '停止' : '从 A 读到 Z'}</button></div></div>
      ${by === 'abc' ? html`<div class="sgrid mt">${LETTERS.map((x) => html`<${Cell} key=${x} x=${x} />`)}</div>`
        : html`<p class="dim mt">名字里元音相同的字母放在一起，记住一个音就能带出一串。</p>${FAMILY.map((v) => { const g = LETTERS.filter((x) => family(x, sys) === v); return html`<div class="mt" key=${v}><h3>都有 <span lang="en">${show(sys, v, v === 'ɑː' ? 'ɑːr' : undefined)}</span></h3><div class="sgrid mt">${g.map((x) => html`<${Cell} key=${x} x=${x} />`)}</div></div>`; })}`}</section>
    <${LetterQuiz} sys=${sys} /></div>`;
}

/** 听声音或看音标，认出是哪个字母。选项特意挑容易混的 */
function LetterQuiz({ sys }) {
  const deal = (not) => { const l = shuffle(LETTERS.filter((x) => x !== not))[0], near = shuffle([...new Set(letterMixups.filter((g) => g.includes(l)).join(''))].filter((x) => x !== l)), rest = shuffle(LETTERS.filter((x) => x !== l && !near.includes(x))); return { l, opts: shuffle([l, ...near, ...rest].slice(0, 4)) }; };
  const [mode, setMode] = useState('ear'), [q, setQ] = useState(() => deal()), [res, setRes] = useState(null), [score, setScore] = useState([0, 0]);
  const next = () => { const n = deal(q.l); setQ(n); setRes(null); if (mode === 'ear') say(n.l); };
  const pick = (x) => { if (res) return; setRes(x); setScore(([a, b]) => [a + (x === q.l), b + 1]); if (mode === 'eye') say(q.l); };
  const swap = (m) => { stop(); setMode(m); setQ(deal(q.l)); setRes(null); };
  return html`<section class="sec"><div class="row between"><h2>练一练</h2><${Seg} label="练习方式" value=${mode} onChange=${swap} options=${[['ear', '听声音'], ['eye', '看音标']]} /></div>
    <div class="sheet mt">${mode === 'ear' ? html`<div class="row"><${PlayButton} text=${q.l} k="quiz" label="听，是哪个字母？" big=${true} /></div>` : html`<p>这是哪个字母的名字？<b class="ipa-big" lang="en">${nameOf(q.l, sys)}</b></p>`}
      <div class="letter-opts mt">${q.opts.map((x) => html`<button key=${x} class=${`opt ${res && x === q.l ? 'right' : res === x ? 'wrong' : ''}`} disabled=${!!res} onClick=${() => pick(x)} lang="en">${x}</button>`)}</div>
      ${res && html`<div class=${`feed ${res === q.l ? 'ok' : 'no'}`} role="status"><b>${res === q.l ? '对了' : `是 ${q.l}，不是 ${res}`}</b>${[q.l, ...(res === q.l ? [] : [res])].map((x) => html`<div class="row"><${PlayButton} text=${x} k=${`fb-${x}`} /><span lang="en">${x} ${nameOf(x, sys)}</span></div>`)}<p>${of(letterTrap[q.l], sys)}</p><button class="btn btn-small mt" onClick=${next}>下一个</button></div>`}
      ${score[1] > 0 && html`<p class="dim mt">对了 ${score[0]} 个，共 ${score[1]} 个。</p>`}</div></section>`;
}

// 音标 ----------------------------------------------------------------
const US_ORDER = ['iː', 'ɪ', 'e', 'æ', 'ɑː', 'ɔː', 'ʊ', 'uː', 'ʌ', 'ɝː', 'ɚ', 'ə', 'eɪ', 'aɪ', 'ɔɪ', 'oʊ', 'aʊ'];
const rank = (p) => { const i = US_ORDER.indexOf(p[0]); return i < 0 ? 99 : i; };
const american = [...phonemes.filter((p) => !usSkip.includes(p[0])), ...usPhonemes].sort((a, b) => rank(a) - rank(b));
const table = (sys) => (sys === 'uk' ? phonemes : american);
const INTRO = {
  uk: '英式国际音标，一共 44 个音。大陆的课本和雅思词典多半用它。',
  us: '美式国际音标，一共 41 个音。比英式少几个，因为元音后面的 r 都卷舌，单独列在一起。',
  kk: 'KK 音标，一共 41 个音，只记美式发音。台湾的课本多半用它，写在方括号里，没有长音符号。',
};

function Ipa({ sys, sub }) {
  const list = table(sys), at = sub ? list.findIndex((p) => p[0] === sub || p[0] === toUS(sub)) : 0;
  const [k, set] = useState(list[Math.max(0, at)][0]);
  const p = list.find((x) => x[0] === k) ?? list.find((x) => x[0] === toUS(k)) ?? list[0];
  const s = (x) => (sys === 'kk' ? toKK(x) : x);
  const Group = ({ t, test }) => { const g = list.filter((x) => test(x[1])); return g.length > 0 && html`<div class="mt"><h3>${t}</h3><div class="sgrid mt">${g.map((x) => html`<button key=${x[0]} class=${x === p ? 'on' : ''} aria-pressed=${x === p} onClick=${() => { set(x[0]); sayBoth(sys, x[0], x[3][0]); }}><b>${s(x[0])}</b><small>${x[3][0]}</small></button>`)}</div></div>`; };
  return html`<div><p>${INTRO[sys]}</p><section class="sheet ipa-card mt"><div class="row"><b lang="en" style="font-size:2.2rem;font-weight:400;line-height:1.3">${wrap(sys, s(p[0]))}</b><${SoundBtn} sys=${sys} k=${p[0]} word="听单音" /><span class="chip">${p[1]}</span></div><p>${p[2]}。</p>${p[4] && html`<p class="dim">${p[4].replace(/。$/, '')}。</p>`}${sys === 'kk' && kkNote[p[0]] && html`<p><span class="chip hl">KK</span> ${kkNote[p[0]]}</p>`}<div class="tiles mt">${p[3].map((t) => html`<${WordBtn} key=${t} t=${t} sys=${sys} />`)}</div></section>
    <${Group} t="元音：嘴型不动" test=${(c) => c === '短元音' || c === '长元音'} /><${Group} t="双元音：从一个音滑到另一个" test=${(c) => c === '双元音'} /><${Group} t="元音后面带 r：最后卷起舌头" test=${(c) => c === '元音加 r'} /><${Group} t="辅音" test=${(c) => !c.includes('元音') || c === '半元音'} />
    <${Compare} sys=${sys} /></div>`;
}

/** 同一个词的三种写法 */
function Compare({ sys }) {
  const heads = [['uk', '英式'], ['us', '美式'], ['kk', '美式 KK']];
  return html`<section class="sec"><h2>三种写法对照</h2><p>「美式」和「美式 KK」是同一种声音，只是符号不同。英式有些词的读音本来就不一样，比如 go 和 hot。</p>
    <div class="warn"><b>最容易认错的是 e</b>KK 的 <span lang="en">[e]</span> 是 day 里的音。国际音标的 <span lang="en">/e/</span> 是 bed 里的音，KK 写成 <span lang="en">[ɛ]</span>。</div>
    <div class="sheet mt phon-table"><table class="table"><thead><tr><th>单词</th>${heads.map(([k, t]) => html`<th class=${k === sys ? 'mine' : ''}>${t}</th>`)}</tr></thead><tbody>${compareWords.map((t) => { const w = wordByText(t); return w && html`<tr key=${t}><td lang="en">${t}</td>${heads.map(([k]) => html`<td class=${k === sys ? 'mine' : ''}><button class="ipa-play" lang="en" onClick=${() => sayWord(w, { accent: k === 'uk' ? 'uk' : 'us' })} aria-label=${`播放 ${t}，${k === 'uk' ? '英式' : '美式'}发音`}>${showWord(k, w)}</button></td>`)}</tr>`; })}</tbody></table></div>
    <p class="dim mt">点音标就能听。KK 词典里还会见到 <span lang="en">[l\u0329] [n\u0329]</span>，下面那一点表示前面的 ə 几乎听不见，比如 apple 的结尾。</p></section>`;
}

// 看词能读、听音辨别、连读 ----------------------------------------------
/** 「θ / ð」这样的一组音，每个都能单独听 */
const Many = ({ sys, s, us }) => s.split(' / ').map((x) => { const p = row(us && sys !== 'uk' ? us : x, sys); return p ? html`<${SoundBtn} key=${x} sys=${sys} k=${p[0]} />` : html`<span class="ipa" lang="en">${show(sys, x, us)}</span>`; });
const Phonics = ({ sys }) => html`<div><p>英语单词大多按规律读。记住这些组合，看到生词就能先猜出读音。</p><div class="list sheet mt" style="padding-block:0.2rem">${phonics.map(([c, s, ws, us]) => html`<li key=${c + s} style="flex-wrap:wrap"><b lang="en" style="font-size:1.35rem;min-width:6.5rem">${c}</b><div class="row" style="min-width:5.5rem;gap:0.3rem"><${Many} sys=${sys} s=${s} us=${us} /></div><div class="tiles" style="min-height:0">${ws.map((w) => html`<${WordBtn} key=${w} t=${w} sys=${sys} />`)}</div></li>`)}</div></div>`;

function Pairs({ sys }) {
  const qs = useMemo(() => pairs.flatMap((g) => g[2].map((p) => ({ g, p }))), []);
  const [i, set] = useState(() => Math.floor(Math.random() * qs.length));
  const [target, setT] = useState(() => Math.round(Math.random()));
  const [res, setRes] = useState(null);
  const [score, setScore] = useState([0, 0]);
  const { g, p } = qs[i];
  const next = () => { const n = (i + 1 + Math.floor(Math.random() * (qs.length - 1))) % qs.length, t = Math.round(Math.random()); set(n); setT(t); setRes(null); sayAny(qs[n].p[t]); };
  const pick = (n) => { if (res !== null) return; setRes(n); setScore(([a, b]) => [a + (n === target), b + 1]); };
  return html`<section class="sheet stack"><div class="row between"><h2 class="row"><${Many} sys=${sys} s=${g[0]} /></h2><span class="dim">${g[1]}</span></div>
    <div><button class="btn btn-main" onClick=${() => sayAny(p[target])}><${Icon} n="sound" />听这个词</button></div>
    <div class="opts">${p.map((w, n) => html`<button class=${`opt ${res !== null && n === target ? 'right' : res === n ? 'wrong' : ''}`} disabled=${res !== null} onClick=${() => pick(n)}><span lang="en" style="font-size:1.3rem">${w}</span></button>`)}</div>
    ${res !== null && html`<div class=${`feed ${res === target ? 'ok' : 'no'}`}><b>${res === target ? '听对了' : `是 ${p[target]}`}</b>两个连着听，感觉一下区别。<div class="row mt"><${WordBtn} t=${p[0]} sys=${sys} /><${WordBtn} t=${p[1]} sys=${sys} /><button class="btn btn-small" onClick=${next}>下一组</button></div></div>`}
    ${score[1] > 0 && html`<p class="dim">听对 ${score[0]} 个，共 ${score[1]} 个。一开始听不出来很正常，耳朵需要练。</p>`}</section>`;
}

const Flow = () => html`<div class="stack"><p>单词都认识，连起来却听不懂？因为说话时声音会粘连、变弱、消失。</p>${flow.map((f) => html`<section class="sheet" key=${f.t}><h3>${f.t}</h3><p>${f.p}</p>${f.ex.map((x) => { const [en, zh, hint] = x.split('|'); return html`<div class="ex" key=${en}><${PlayButton} text=${en} /><${PlayButton} text=${en} slow=${true} /><div><div><${En} t=${en} /></div><span class="zh">${zh}</span>　<span class="chip">${hint}</span></div></div>`; })}</section>`)}</div>`;
