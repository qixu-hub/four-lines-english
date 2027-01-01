import { html, useAsync, Loading, Icon, En, Staff, PlayButton, Seg, useState } from '../ui.js';
import { useStore, setSetting, today } from '../store.js';
import { allLessons, stageNo, STAGES } from '../course.js';
import { todayPlan, nextLesson } from '../lib/plan.js';
import { dueIds, freshIds } from '../lib/srs.js';
import { lastDays, weekdayZh, dayKey } from '../lib/dates.js';
import { pair } from '../lib/clip.js';

const hello = () => { const h = new Date().getHours(); return h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好'; };

export default function Home() {
  const s = useStore();
  const a = useAsync(allLessons, []);
  const [first] = useState(() => { const k = 'hero-' + dayKey(); const f = !sessionStorage.getItem(k); sessionStorage.setItem(k, '1'); return f; });
  if (!a.v) return html`<${Loading} a=${a} />`;
  const l = nextLesson(a.v, s.lessons, s.startStage);
  const ref = l ?? a.v[a.v.length - 1];
  const t = today(), now = Date.now();
  const justDone = a.v.filter((x) => s.lessons[x.id]?.done && dayKey(s.lessons[x.id].done) === dayKey()).sort((x, y) => s.lessons[y.id].done - s.lessons[x.id].done)[0];
  const card = t.done.lesson ? justDone ?? l : l;
  const due = dueIds(s.cards, now).length;
  const plan = todayPlan({ minutes: s.settings.minutes, due, fresh: freshIds(s.cards).length, next: card && { id: card.id, t: card.t, min: card.min, step: s.lessons[card.id]?.step ?? 0 }, stage: stageNo(ref.id), done: t.done, perDay: s.settings.newPerDay });
  const todo = plan.find((p) => !p.done);
  // 每天换一句，取自当前这一课
  const [en, zh] = pair(ref.say[new Date().getDate() % ref.say.length]);
  const days = lastDays(7), active = days.filter((d) => (s.days[d]?.sec ?? 0) >= 60 || Object.keys(s.days[d]?.done ?? {}).length).length;
  const mins = Math.round(t.sec / 60);
  return html`<div class="wrap">
    <header class="page-head"><h1>${hello()}，今天学\u00a0${s.settings.minutes}\u00a0分钟就够了</h1></header>
    <section class="sheet hero" aria-label="今天的一句话">
      <${Staff} size="xl" className=${first ? 'writing' : ''}><${En} t=${en} /></${Staff}>
      <div class="hero-foot"><span class="zh">${zh}</span><div class="row"><${PlayButton} text=${en} label="听一听" big=${true} /><${PlayButton} text=${en} slow=${true} label="慢一点" big=${true} /></div></div>
    </section>
    <section class="sec">
      <div class="row between"><h2>今天的安排</h2><${Seg} label="今天有多少时间" value=${s.settings.minutes} onChange=${(v) => setSetting('minutes', v)} options=${[[5, '5 分钟'], [15, '15'], [30, '30'], [60, '60']]} /></div>
      <ol class="list mt">${plan.map((p, i) => html`<li key=${p.key}>
        <span class=${`tick ${p.done ? 'done' : p === todo ? 'now' : ''}`}>${p.done ? html`<${Icon} n="check" size="16" />` : i + 1}</span>
        <a class="item item-b" style="text-decoration:none;color:inherit" href=${p.href}><div class="item-t">${p.title}</div><div class="item-s">${p.done ? '完成了' : p.why}</div></a>
        <span class="item-r">约 ${p.min} 分钟</span></li>`)}</ol>
      <div class="row mt">${todo ? html`<a class="btn btn-main btn-big" href=${todo.href}>${plan.some((p) => p.done) || mins > 0 ? '接着学' : '开始今天的学习'}</a>`
        : html`<p><b>今天的都学完了。</b>可以休息了。还有劲的话，${l && html`<a href=${`#/lesson/${l.id}`}>学下一课「${l.t}」</a>，或者`}<a href="#/speak">说几句</a>。</p>`}
        ${todo && html`<a class="link" href="#/speak/shadow?n=1">今天很累，只说一句</a>`}</div>
    </section>
    <section class="sec"><h2>最近七天</h2>
      <div class="row between"><div class="week">${days.map((d) => html`<span class=${`${(s.days[d]?.sec ?? 0) >= 60 || Object.keys(s.days[d]?.done ?? {}).length ? 'on' : ''} ${d === dayKey() ? 'now' : ''}`} title=${d}>${weekdayZh(d)}</span>`)}</div>
      <p class="dim">${active ? `学了 ${active} 天${mins ? `，今天 ${mins} 分钟` : ''}。漏一天没关系，接着来就行。` : '从今天开始，哪怕只学五分钟。'}</p></div>
    </section>
    <p class="sec dim">你在「${STAGES[stageNo(ref.id)].t}」阶段。<a href="#/course">看完整路线</a></p>
  </div>`;
}
