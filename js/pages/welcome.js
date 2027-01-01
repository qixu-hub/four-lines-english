import { html, useState, Staff, En, PlayButton, Icon, useEffect, useMemo } from '../ui.js';
import { update } from '../store.js';
import { say } from '../audio.js';
import { placement, startStage } from '../../content/placement.js';
import { STAGES } from '../course.js';
import { shuffle } from '../lib/text.js';

const finish = (stage, minutes) => { update((s) => { s.onboarded = true; s.startStage = stage; s.settings = { ...s.settings, minutes }; }); location.hash = stage === 's0' ? '#/lesson/s0-01' : '#/'; };

export default function Welcome() {
  const [step, go] = useState('hi');
  const [stage, setStage] = useState('s0');
  if (step === 'test') return html`<${Test} onDone=${(st) => { setStage(st); go('result'); }} onQuit=${() => go('level')} />`;
  return html`<main class="welcome">
    ${step === 'hi' && html`<div class="stack">
      <h1 style="font-size:2.3rem">从第一个字母，到雅思，到开口说</h1>
      <div class="sheet hero"><${Staff} size="xl" className="writing"><${En} t="Hello! Coffee, please." /></${Staff}><div class="hero-foot"><span class="zh">你好！请给我咖啡。这句你现在就会了。</span><${PlayButton} text="Coffee, please." label="听一听" big=${true} /></div></div>
      <p>每天几分钟，一课只学一件事。不用注册，学习记录只存在你自己的设备里。</p>
      <div><button class="btn btn-main btn-big" onClick=${() => go('level')}>开始</button></div></div>`}
    ${step === 'level' && html`<div class="stack"><h1>你现在的英语怎么样？</h1>
      <div class="opts">
        <button class="opt" onClick=${() => { setStage('s0'); go('time'); }}><div><b>完全不会，或者只认识几个字母</b><div class="dim">从字母和发音开始，一步一步来</div></div></button>
        <button class="opt" onClick=${() => { setStage('s1'); go('time'); }}><div><b>以前学过，差不多忘光了</b><div class="dim">从最简单的对话开始捡回来</div></div></button>
        <button class="opt" onClick=${() => go('test')}><div><b>会一些，但不知道自己在哪一级</b><div class="dim">做个小测试，约 3 分钟，不会的可以跳过</div></div></button>
        <button class="opt" onClick=${() => { setStage('s4'); go('time'); }}><div><b>能正常交流，想直接准备雅思</b><div class="dim">从雅思的底层能力开始</div></div></button>
      </div></div>`}
    ${step === 'result' && html`<div class="stack"><h1>建议你从「${STAGES[+stage[1]].t}」开始</h1>
      <p>学完这一阶段，你${STAGES[+stage[1]].can}。</p><p class="dim">这只是建议。所有课程都是开放的，觉得太难或太简单，随时可以换。</p>
      <div class="row"><button class="btn btn-main btn-big" onClick=${() => go('time')}>就从这里开始</button><button class="btn" onClick=${() => go('level')}>我自己选</button></div></div>`}
    ${step === 'time' && html`<div class="stack"><h1>平时一天能学多久？</h1><p class="dim">选一个累的时候也能做到的。随时能改。</p>
      <div class="opts">${[[5, '5 分钟', '等车、排队的时间'], [15, '15 分钟', '一节新课，或者一次复习加跟读'], [30, '30 分钟', '听说读都练一点'], [60, '60 分钟', '认真备考的节奏']].map(([m, t, d]) => html`<button class="opt" onClick=${() => finish(stage, m)}><div><b>${t}</b><div class="dim">${d}</div></div></button>`)}</div></div>`}
  </main>`;
}

/** 从易到难。一个级别答对不到四分之三就停，不让人一直受挫 */
export function Test({ onDone, onQuit }) {
  const [i, setI] = useState(0);
  const [ok, setOk] = useState({});
  const [lv, text, opts, ans, audio] = placement[i];
  const show = useMemo(() => shuffle(opts.map((_, n) => n)), [i]);
  useEffect(() => { if (audio) say(text); }, [i]);
  const answer = (n) => {
    const r = { ...ok, [lv]: [...(ok[lv] ?? []), n === ans] };
    setOk(r);
    const last = placement[i + 1]?.[0] !== lv;
    const rate = r[lv].filter(Boolean).length / r[lv].length;
    if (i + 1 >= placement.length || (last && rate < 0.75)) {
      const levels = [...new Set(placement.map((p) => p[0]))];
      const passed = levels.filter((l) => r[l] && r[l].length === placement.filter((p) => p[0] === l).length && r[l].filter(Boolean).length / r[l].length >= 0.75);
      return onDone(startStage[passed[passed.length - 1] ?? 'none'] === 's0' && (r.A1 ?? []).filter(Boolean).length >= 2 ? 's1' : startStage[passed[passed.length - 1] ?? 'none']);
    }
    setI(i + 1);
  };
  return html`<div class="welcome stack"><div class="row between"><button class="back link" onClick=${onQuit}><${Icon} n="back" size="18" />返回</button><span class="dim">第 ${i + 1} 题</span></div>
    ${audio ? html`<div class="stack"><p>听一句话，选出意思。</p><div><${PlayButton} text=${text} label="再听一遍" big=${true} /></div></div>` : html`<${Staff} size="m"><span lang=${/[\u4e00-\u9fff]/.test(text) ? 'zh' : 'en'}>${text}</span></${Staff}>`}
    <div class="opts">${show.map((n) => html`<button class="opt" key=${i + opts[n]} onClick=${() => answer(n)}><span lang=${/[\u4e00-\u9fff]/.test(opts[n]) ? 'zh' : 'en'}>${opts[n]}</span></button>`)}</div>
    <div><button class="link" onClick=${() => answer(-1)}>不会，跳过</button></div></div>`;
}
