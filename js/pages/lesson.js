import { html, useAsync, Loading, Icon, En, Staff, PlayButton, Bar, Zh, zhOn, useState, useEffect, useRef, addWords, Toggle, notice } from '../ui.js';
import { useStore, update, markDone, get } from '../store.js';
import { lessonById, allLessons, stageNo } from '../course.js';
import { Grammar } from './course.js';
import { Exercise } from '../exercise.js';
import { Shadow } from './shadow.js';
import { nextLesson } from '../lib/plan.js';
import { pair, turn, talkVoices } from '../lib/clip.js';
import { say, sayAll, stop, usePlaying, sayWord } from '../audio.js';
import { loadIndex, wordByText } from '../dict.js';

const STEPS = ['目标', '对话', '关键句', '语法', '练习', '开口', '完成'];

export default function Lesson({ id }) {
  const a = useAsync(() => lessonById(id), [id]);
  if (a.v) return html`<${Player} l=${a.v} key=${id} />`;
  return a.loading || a.e ? html`<${Loading} a=${a} />` : html`<div class="empty"><p>没有找到这一课。</p><a class="btn" href="#/course">回到课程</a></div>`;
}

function Player({ l }) {
  const s = useStore(), n = stageNo(l.id);
  const saved = s.lessons[l.id];
  const [step, set] = useState(saved && !saved.done ? Math.min(saved.step ?? 0, 5) : 0);
  const [quiz, setQuiz] = useState(null);
  const go = (to) => {
    stop(); scrollTo(0, 0); set(to);
    if (to === 6) {
      update((x) => { x.lessons = { ...x.lessons, [l.id]: { step: 0, done: Date.now(), right: quiz?.right ?? 0, total: quiz?.total ?? 0 } }; });
      markDone('lesson'); markDone('speak');
      loadIndex().then(() => addWords(l.words.map((w) => wordByText(w)?.id).filter(Boolean)));
    } else if (!get().lessons[l.id]?.done) update((x) => { x.lessons = { ...x.lessons, [l.id]: { ...x.lessons[l.id], step: to } }; });
  };
  useEffect(() => stop, []);
  const body = [
    () => html`<${Intro} l=${l} />`, () => html`<${Talk} l=${l} n=${n} />`, () => html`<${Key} l=${l} n=${n} />`,
    () => html`<section class="sheet"><h2>${l.gram.t}</h2><${Grammar} g=${l.gram} n=${n} /></section>`,
    () => html`<${Exercise} items=${l.quiz} onDone=${(r) => { setQuiz(r); }} />`,
    () => html`<${Speak} l=${l} />`, () => html`<${Done} l=${l} quiz=${quiz} />`,
  ][step];
  const blocked = step === 4 && !quiz;
  return html`<div class="wrap">
    <div class="lesson-top"><a class="icon-btn" href="#/course" aria-label="退出这一课，进度会保存"><${Icon} n="close" /></a><${Bar} v=${step / 6} label="这一课的进度" /><span class="dim">${STEPS[step]}</span></div>
    ${body()}
    ${step < 6 && html`<div class="lesson-foot">${step > 0 ? html`<button class="btn" onClick=${() => go(step - 1)}>上一步</button>` : html`<span></span>`}
      ${blocked ? html`<button class="link" onClick=${() => go(5)}>先跳过练习</button>` : html`<button class="btn btn-main" onClick=${() => go(step + 1)}>${step === 0 ? '开始' : step === 5 ? '完成这一课' : '继续'}</button>`}</div>`}
  </div>`;
}

const Intro = ({ l }) => html`<section class="sheet hero"><${Staff} size="xl"><${En} t=${l.en} /></${Staff}><div style="padding:0 clamp(1rem,3.5vw,1.8rem) 1.6rem"><h1 style="font-family:var(--title);font-weight:500;font-size:1.8rem">${l.t}</h1>
  <p class="mt"><b>学完你能：</b>${l.goal}。</p>${l.intro && html`<p class="mt dim">${l.intro}</p>`}<p class="mt dim">大约 ${l.min} 分钟。中途离开没关系，会记住你学到哪儿。</p></div></section>`;

function Talk({ l, n }) {
  const [veil, setVeil] = useState(false);
  const [zh, setZh] = useState(zhOn(n));
  const lines = l.talk.lines.map(turn), v = talkVoices(l.id), now = usePlaying();
  const [all, setAll] = useState(false);
  const items = lines.map((x, i) => ({ text: x.en, voice: v[x.who], key: `talk${i}` }));
  const play = async (rate) => { if (all) { stop(); setAll(false); return; } setAll(true); await sayAll(items, { rate }); setAll(false); };
  return html`<section class="sheet"><p>${l.talk.scene}</p>
    <div class="row mt"><button class="btn btn-main" onClick=${() => play()}><${Icon} n=${all ? 'stop' : 'play'} />${all ? '停止' : '听整段对话'}</button><button class="btn" onClick=${() => play(0.75)} disabled=${all}><${Icon} n="slow" />慢速</button></div>
    <div class="row" style="gap:0 1.5rem;margin:0.6rem 0"><${Toggle} on=${veil} onChange=${setVeil}>先盖住文字听</${Toggle}><${Toggle} on=${zh} onChange=${setZh}>显示中文</${Toggle}></div>
    <div class="talk">${lines.map((x, i) => html`<div class=${`line ${now === `talk${i}` ? 'on' : ''} ${veil ? 'veil' : ''}`} key=${i}><span class=${`who ${x.who === 'B' ? 'b' : ''}`}>${x.who}</span><div><${En} t=${x.en} />${zh && !veil && html`<span class="zh">${x.zh}</span>`}</div><${PlayButton} text=${x.en} voice=${v[x.who]} k=${`talk${i}`} /></div>`)}</div>
    <p class="dim mt">不认识的词，点一下就有解释。</p></section>`;
}

const Key = ({ l, n }) => html`<div class="stack"><div><h2>记住这几句</h2><p class="dim">先听，再小声跟着念。今天只要这几句能脱口而出，就够了。</p></div>
  ${l.say.map((x) => { const [en, zh] = pair(x); return html`<section class="sheet hero" key=${en}><${Staff} size="l"><${En} t=${en} /></${Staff}><div class="hero-foot"><${Zh} show=${zhOn(n)}>${zh}</${Zh}><div class="row"><${PlayButton} text=${en} label="听" /><${PlayButton} text=${en} slow=${true} label="慢" /></div></div></section>`; })}</div>`;

function Speak({ l }) {
  const items = l.say.slice(0, 3).map(pair);
  const [i, set] = useState(0);
  return html`<div class="stack"><div><h2>跟着说</h2><p class="dim">说给自己听，不评分。第 ${i + 1} 句，共 ${items.length} 句。</p></div>
    <${Shadow} key=${i} en=${items[i][0]} zh=${items[i][1]} />
    <div class="row between"><button class="btn btn-small" disabled=${i === 0} onClick=${() => set(i - 1)}>上一句</button><button class="btn btn-small" disabled=${i === items.length - 1} onClick=${() => set(i + 1)}>下一句</button></div>
    <section class="sheet"><h3>今天的开口任务</h3><p>${l.speak}</p></section></div>`;
}

function Done({ l, quiz }) {
  const s = useStore();
  const a = useAsync(async () => { await loadIndex(); return { next: nextLesson(await allLessons(), { ...get().lessons, [l.id]: { done: 1 } }, get().startStage), words: l.words.map(wordByText).filter(Boolean) }; }, []);
  return html`<section class="sheet stack"><h1 style="font-family:var(--title);font-weight:500">这一课学完了</h1>
    <p>你现在能${l.goal}。${quiz ? `练习做对 ${quiz.right} 题，共 ${quiz.total} 题${quiz.right < quiz.total ? '，错的那几题也都重新做过了' : ''}。` : ''}</p>
    ${a.v && html`<div><h3>这些词放进了你的单词本</h3><p class="dim">今天的安排里会带你认一遍，快忘的时候再提醒你复习。</p><div class="tiles mt">${a.v.words.map((w) => html`<button class="tile" key=${w.id} onClick=${() => sayWord(w)}>${w.w}</button>`)}</div></div>`}
    <div class="row mt"><a class="btn btn-main btn-big" href="#/">回到今天</a>${a.v?.next && html`<a class="btn" href=${`#/lesson/${a.v.next.id}`}>下一课：${a.v.next.t}</a>`}</div></section>`;
}
