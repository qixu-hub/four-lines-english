import { html, useState, useEffect, useRef, useMemo, useAsync, Loading, Title, Icon, En, Staff, PlayButton, Seg, Bar, addWords, notice, ukOnly } from '../ui.js';
import { useStore, update, get, markDone, logDay, setSetting } from '../store.js';
import { loadIndex, allWords, wordById, search, lookup, detail, LEVELS, TOPICS } from '../dict.js';
import { sayWord, sayExample, say } from '../audio.js';
import { grade, Rating, dueIds, freshIds, isSolid, quizMode, newCard } from '../lib/srs.js';
import { shuffle, accepts } from '../lib/text.js';
import { untilZh } from '../lib/dates.js';
import { sysOf, showWord } from '../lib/phonetics.js';

const img = (w) => (w.id.startsWith('~') ? null : `media/atlas/img/${w.id}.webp`);
const stageLv = { s0: 0, s1: 0, s2: 1, s3: 2, s4: 3, s5: 4 };

export default function Words({ parts }) {
  const a = useAsync(loadIndex, []);
  if (!a.v) return html`<${Loading} a=${a} />`;
  if (parts[0] === 'review') return html`<${Session} kind="review" />`;
  if (parts[0] === 'new') return html`<${Session} kind="new" />`;
  if (parts[0] === 'w') return html`<${Detail} id=${decodeURIComponent(parts[1] ?? '')} key=${parts[1]} />`;
  if (parts[0] === 'all') return html`<${Browse} />`;
  return html`<${Dash} />`;
}

/** 从词库里挑出下一批没学过的词：按当前阶段的级别，常用的在前 */
const pick = (n, lv) => { const c = get().cards; const pool = allWords().filter((w) => !w.hide && !c[w.id]); return [...pool.filter((w) => w.lv === lv), ...pool.filter((w) => w.lv > lv)].slice(0, n); };

function Dash() {
  const s = useStore();
  const ids = Object.keys(s.cards), due = dueIds(s.cards), fresh = freshIds(s.cards);
  const learned = ids.filter((i) => s.cards[i].r > 0), solid = learned.filter((i) => isSolid(s.cards[i]));
  const nextDue = learned.map((i) => s.cards[i].d).filter((d) => d > Date.now()).sort((a, b) => a - b)[0];
  const lv = stageLv[s.startStage];
  const more = () => { addWords(pick(s.settings.newPerDay, lv).map((w) => w.id)); location.hash = '#/words/new'; };
  return html`<div class="wrap"><${Title} sub="学过的词，会在你快要忘记的时候再出现。你只管点开始。">单词</${Title}>
    <section class="sheet stack">
      ${due.length ? html`<div><h2>${due.length} 个词该复习了</h2><p class="dim">大约 ${Math.max(1, Math.round(Math.min(due.length, 40) / 5))} 分钟。</p></div><div><a class="btn btn-main btn-big" href="#/words/review">开始复习</a></div>`
        : html`<div><h2>${learned.length ? '现在没有要复习的词' : '从第一个词开始'}</h2><p class="dim">${nextDue ? `下一个词${untilZh(nextDue)}到期。` : '每个词都有图、有录音、有例句。'}</p></div>`}
      <div class="row">${fresh.length ? html`<a class=${`btn ${due.length ? '' : 'btn-main'}`} href="#/words/new">学 ${Math.min(fresh.length, s.settings.newPerDay)} 个新词</a><span class="dim">来自你学过的课文，还有 ${fresh.length} 个</span>` : html`<button class=${`btn ${due.length ? '' : 'btn-main'}`} onClick=${more}>学 ${s.settings.newPerDay} 个新词</button><span class="dim">按 ${LEVELS[lv]} 级别，常用的先学</span>`}</div>
    </section>
    ${learned.length > 0 && html`<section class="sec nums"><div><b>${learned.length}</b><span>学过的词</span></div><div><b>${solid.length}</b><span>已经记牢</span></div><div><b>${learned.length - solid.length}</b><span>正在巩固</span></div></section>`}
    <section class="sec"><div class="row between"><h2>每次学几个新词</h2><${Seg} label="每次学几个新词" value=${s.settings.newPerDay} onChange=${(v) => setSetting('newPerDay', v)} options=${[[5, '5'], [8, '8'], [15, '15'], [25, '25']]} /></div><p class="dim mt">新词越多，后面每天要复习的越多。8 个是比较舒服的量。</p></section>
    <section class="sec"><a class="btn" href="#/words/all"><${Icon} n="search" />查词、浏览全部 ${allWords().length} 个词</a></section></div>`;
}

function Session({ kind }) {
  const s = useStore();
  const [queue, setQ] = useState(() => { const c = get().cards; return kind === 'review' ? dueIds(c).slice(0, 40) : freshIds(c).slice(0, get().settings.newPerDay); });
  const total = useMemo(() => queue.length, []);
  const [done, setDone] = useState(0);
  const [stat, setStat] = useState({ right: 0, all: 0 });
  const id = queue[0], w = id && wordById(id);
  useEffect(() => { if (id && !w) setQ((q) => q.slice(1)); }, [id]); // 词库更新后可能找不到旧词，直接跳过
  const rate = (r) => {
    const now = Date.now(), c = grade(get().cards[id] ?? newCard(now), r, now);
    update((x) => { x.cards = { ...x.cards, [id]: c }; });
    logDay((d) => { d.words += 1; });
    setStat((t) => ({ right: t.right + (r !== Rating.Again), all: t.all + 1 }));
    // 还在学习阶段（十几分钟内又到期）的词，这一轮里再见一次
    const again = c.d - now < 20 * 60000;
    if (!again) setDone((n) => n + 1);
    setQ((q) => { const rest = q.slice(1); if (again) rest.splice(Math.min(4, rest.length), 0, id); return rest; });
  };
  useEffect(() => { if (total && !queue.length) markDone(kind === 'review' ? 'review' : 'new'); }, [queue.length]);
  if (!total) return html`<div class="wrap"><section class="sheet empty"><h2>${kind === 'review' ? '现在没有要复习的词' : '现在没有排队的新词'}</h2><p class="dim">${kind === 'review' ? '到期以后，今天的安排里会提醒你。' : '学完一课会自动加进来，也可以直接挑几个。'}</p><a class="btn" href="#/words">${kind === 'review' ? '回到单词' : '去挑新词'}</a></section></div>`;
  if (!w) return html`<div class="wrap"><section class="sheet empty"><h2>这一轮完成了</h2><p>${total} 个词，一共答了 ${stat.all} 次，想起来 ${stat.right} 次。</p><p class="dim">忘掉的那些会更早再出现，这是正常的记忆过程。</p><div class="row mt" style="justify-content:center"><a class="btn btn-main" href="#/">回到今天</a><a class="btn" href="#/words">再看看单词</a></div></section></div>`;
  return html`<div class="wrap"><div class="lesson-top"><a class="icon-btn" href="#/words" aria-label="结束，已学的会保存"><${Icon} n="close" /></a><${Bar} v=${done / total} label="这一轮的进度" /><span class="dim">还剩 ${new Set(queue).size} 个</span></div><${Card} key=${id + stat.all} w=${w} card=${s.cards[id]} onRate=${rate} /></div>`;
}

function Card({ w, card, onRate }) {
  const s = useStore();
  const [mode] = useState(() => quizMode(card));
  const a = useAsync(() => detail(w), [w.id]);
  const [open, setOpen] = useState(mode === 'intro');
  const [sel, setSel] = useState(null), [typed, setTyped] = useState(''), t0 = useRef(Date.now());
  const d = a.v, sys = sysOf(s.settings);
  useEffect(() => { if (mode !== 'spell' && mode !== 'recall') sayWord(w); else if (mode === 'recall') sayWord(w); }, []);
  const opts = useMemo(() => { const same = allWords().filter((x) => x.lv === w.lv && x.pos === w.pos && x.id !== w.id && !x.hide && x.zh !== w.zh); return shuffle([w, ...shuffle(same).slice(0, 3)]); }, []);
  const answer = (x) => { if (sel) return; setSel(x); setOpen(true); if (mode === 'listen') sayWord(w); };
  const ok = sel?.id === w.id;
  const auto = () => onRate(!ok ? Rating.Again : Date.now() - t0.current > 15000 ? Rating.Hard : Rating.Good);
  const back = html`${img(w) && html`<img src=${img(w)} alt="" width="176" height="176" />`}<${Staff} size="l"><span lang="en">${w.w}</span></${Staff}><div class="row" style="justify-content:center"><span class="ipa">${showWord(sys, w)}</span><button class="play" onClick=${() => sayWord(w)} aria-label="再听一遍"><${Icon} n="sound" size="20" /></button></div>
    <div class="senses">${(d?.s ?? [[w.pos, w.zh]]).slice(0, 3).map(([p, zh]) => html`<p><i class="pos">${p}</i>${zh}</p>`)}</div>
    ${d?.x[0] && html`<div class="ex" style="text-align:left"><button class="play" onClick=${() => sayExample(w, d.x[0][0])} aria-label="听例句"><${Icon} n="sound" size="20" /></button><div><div><${En} t=${d.x[0][0]} /></div><span class="zh">${d.x[0][1]}</span></div></div>`}
    ${d?.t && html`<p class="dim" style="text-align:left">${d.t}</p>`}`;
  const rateRow = html`<div class="rate mt"><button class="btn" onClick=${() => onRate(Rating.Again)}>忘了<small>马上再来</small></button><button class="btn" onClick=${() => onRate(Rating.Hard)}>有点模糊<small>早点再见</small></button><button class="btn btn-main" onClick=${() => onRate(Rating.Good)}>记得<small>过几天见</small></button></div>`;
  if (mode === 'intro') return html`<section class="sheet card-word">${back}<div class="rate mt" style="grid-template-columns:1fr 1fr"><button class="btn btn-main" onClick=${() => onRate(Rating.Good)}>记一下，稍后考我</button><button class="btn" onClick=${() => onRate(Rating.Easy)}>我早就会了</button></div></section>`;
  if (mode === 'choose' || mode === 'listen') return html`<section class="sheet card-word">${open ? back : html`<p class="dim">${mode === 'listen' ? '听一听，是哪个意思？' : '它是什么意思？'}</p>${mode === 'choose' ? html`<${Staff} size="l"><span lang="en">${w.w}</span></${Staff}>` : ''}<div class="row mt" style="justify-content:center"><button class="play play-big" onClick=${() => sayWord(w)}><${Icon} n="sound" />再听一遍</button></div>`}
    ${open ? html`<div class=${`feed ${ok ? 'ok' : 'no'}`} role="status"><b>${ok ? '对了' : `它的意思是「${w.zh}」`}</b><button class="btn btn-small mt" autofocus onClick=${auto}>下一个</button></div>` : html`<div class="opts mt">${opts.map((x) => html`<button class="opt" onClick=${() => answer(x)}>${x.zh}</button>`)}</div><button class="link mt" onClick=${() => answer({ id: null })}>想不起来</button>`}</section>`;
  if (mode === 'spell') return html`<section class="sheet card-word">${open ? back : html`<p class="dim">用英语写出来</p><p class="q" style="margin:0.6rem 0">${w.zh}</p><p class="dim">${w.w.length} 个字母，以 <span lang="en">${w.w[0]}</span> 开头</p><form onSubmit=${(e) => { e.preventDefault(); answer(accepts(typed, w.w) ? w : { id: null }); }}><${Staff} size="l"><input value=${typed} onInput=${(e) => setTyped(e.target.value)} autofocus aria-label="写出这个词" autocomplete="off" autocapitalize="off" spellcheck="false" style="text-align:center" /></${Staff}><div class="row mt" style="justify-content:center"><button class="btn btn-main" disabled=${!typed.trim()}>写好了</button><button type="button" class="link" onClick=${() => answer({ id: null })}>想不起来</button></div></form>`}
    ${open && html`<div class=${`feed ${ok ? 'ok' : 'no'}`} role="status"><b>${ok ? '拼对了' : typed ? `你写的是 ${typed}` : '没关系，再看一眼'}</b><button class="btn btn-small mt" autofocus onClick=${auto}>下一个</button></div>`}</section>`;
  return html`<section class="sheet card-word">${open ? html`${back}${rateRow}` : html`<p class="dim">还记得它的意思吗？先在心里说出来。</p><${Staff} size="l"><span lang="en">${w.w}</span></${Staff}><div class="row mt" style="justify-content:center"><button class="play play-big" onClick=${() => sayWord(w)}><${Icon} n="sound" />听</button><button class="btn btn-main" onClick=${() => setOpen(true)}>看答案</button></div>`}</section>`;
}

function Browse() {
  const s = useStore();
  const [q, setQ] = useState(''), [lv, setLv] = useState(stageLv[s.startStage]), [topic, setTopic] = useState(''), [n, setN] = useState(60);
  const list = useMemo(() => (q.trim() ? search(q, 120) : allWords().filter((w) => w.lv === lv && (!topic || w.topic === topic) && !w.hide)), [q, lv, topic]);
  const shown = list.slice(0, n), fresh = shown.filter((w) => !s.cards[w.id] && !w.hide);
  return html`<div class="wrap wide"><${Title} back=${['#/words', '单词']}>查词和浏览</${Title}>
    <label class="sr" for="wq">搜索单词或中文</label><input id="wq" type="search" class="field" placeholder="输入英文或中文，比如 borrow 或 借" value=${q} onInput=${(e) => { setQ(e.target.value); setN(60); }} />
    ${!q.trim() && html`<div class="row mt"><${Seg} label="级别" value=${lv} onChange=${(v) => { setLv(v); setN(60); }} options=${LEVELS.map((l, i) => [i, l])} /><select class="pick" aria-label="话题" value=${topic} onChange=${(e) => { setTopic(e.target.value); setN(60); }}><option value="">全部话题</option>${Object.entries(TOPICS).map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select>
      ${fresh.length > 0 && html`<button class="btn btn-small" onClick=${() => { addWords(fresh.slice(0, 20).map((w) => w.id)); notice(`加了 ${Math.min(20, fresh.length)} 个词，去「学新词」开始吧`); }}><${Icon} n="plus" size="18" />加入前 ${Math.min(20, fresh.length)} 个</button>`}</div>`}
    ${list.length || !q.trim() ? html`<p class="dim mt">${list.length}${q && list.length === 120 ? ' 个以上' : ' 个'}词</p>` : html`<${NoHit} q=${q.trim()} key=${q} />`}
    <div class="wgrid">${shown.map((w) => html`<a href=${`#/words/w/${encodeURIComponent(w.id)}`} key=${w.id}>${img(w) ? html`<img src=${img(w)} alt="" loading="lazy" width="48" height="48" />` : ''}<div><b lang="en">${w.w}</b> <span class="ipa">${showWord(sysOf(s.settings), w)}</span><span class="zh">${w.zh}</span></div></a>`)}</div>
    ${list.length > n && html`<p class="mt"><button class="btn" onClick=${() => setN(n + 120)}>再看一些</button></p>`}</div>`;
}

/** 词库里搜不到时，再查变形（went → go）和补充词典 */
function NoHit({ q }) {
  const a = useAsync(() => (/^[a-z'’-]+$/i.test(q) ? lookup(q) : Promise.resolve(null)), [q]);
  if (a.loading) return html`<p class="dim mt">正在查……</p>`;
  const r = a.v;
  if (r?.word) return html`<p class="mt"><b lang="en">${q}</b> 是 <a href=${`#/words/w/${encodeURIComponent(r.word.id)}`} lang="en">${r.word.w}</a> 的变形：${r.word.zh}</p>`;
  if (r) return html`<p class="mt"><b lang="en">${r.text}</b> ${r.ipa && html`<span class="ipa">${ukOnly(get(), r.ipa)}</span>`} ${r.zh}</p>`;
  return html`<p class="dim mt">没有找到。检查一下拼写，或者换个中文说法。</p>`;
}

function Detail({ id }) {
  const s = useStore(), w = wordById(id);
  const a = useAsync(() => (w ? detail(w) : Promise.resolve(null)), [id]);
  if (!w) return html`<div class="wrap empty"><p>词库里没有这个词。</p><a class="btn" href="#/words/all">去查词</a></div>`;
  const d = a.v, c = s.cards[id];
  const Links = ({ t, l }) => l?.length > 0 && html`<p><span class="dim">${t}：</span>${l.map((x, i) => html`${i ? '，' : ''}<span class="w" lang="en" role="button" tabindex="0" data-w=${x.replace(/\s*\(.*/, '')}>${x}</span>`)}</p>`;
  return html`<div class="wrap"><a class="back" href="#/words/all"><${Icon} n="back" size="18" />查词</a>
    <section class="sheet hero"><${Staff} size="xl"><span lang="en">${w.w}</span></${Staff}><div class="hero-foot"><div class="row"><button class="play" onClick=${() => sayWord(w, { accent: 'uk' })}><${Icon} n="sound" size="20" />英 ${showWord('uk', w)}</button><button class="play" onClick=${() => sayWord(w, { accent: 'us' })}><${Icon} n="sound" size="20" />美 ${showWord(sysOf({ ...s.settings, accent: 'us' }), w)}</button></div><span class="chip">${LEVELS[w.lv]}，${TOPICS[w.topic]}</span></div></section>
    ${d ? html`<section class="sheet stack"><div class="row" style="align-items:flex-start;flex-wrap:nowrap">${img(w) && html`<img src=${img(w)} alt=${`${w.w} 的插图`} width="130" height="130" style="border-radius:6px" />`}<div class="senses" style="margin:0">${d.s.map(([p, zh, en]) => html`<div><p><i class="pos">${p}</i>${zh}</p><p class="dim" lang="en">${en}</p></div>`)}</div></div>
      <div>${d.x.map(([en, zh], i) => html`<div class="ex"><button class="play" aria-label="听例句" onClick=${() => (i ? say(en) : sayExample(w, en))}><${Icon} n="sound" size="20" /></button><div><div><${En} t=${en} /></div><span class="zh">${zh}</span></div></div>`)}</div>
      ${d.c.length > 0 && html`<div><h3>常见搭配</h3>${d.c.map((x) => { const [en, zh] = x.split('｜'); return html`<p><${En} t=${en} /> <span class="zh">${zh ?? ''}</span></p>`; })}</div>`}
      <div><${Links} t="同一家族" l=${d.f} /><${Links} t="近义" l=${d.y} /><${Links} t="反义" l=${d.a} /></div>${d.t && html`<div class="warn"><b>小提示</b>${d.t}</div>`}
      <div class="row">${c ? html`<span class="dim"><${Icon} n="check" size="18" /> ${c.r ? `在单词本里，${c.d <= Date.now() ? '该复习了' : `${untilZh(c.d)}复习`}` : '在单词本里，还没开始学'}</span><button class="link" onClick=${() => update((x) => { const k = { ...x.cards }; delete k[id]; x.cards = k; })}>从单词本移除</button>` : html`<button class="btn btn-main" onClick=${() => addWords([id])}><${Icon} n="plus" />加入单词本</button>`}</div></section>` : html`<${Loading} a=${a} />`}</div>`;
}
