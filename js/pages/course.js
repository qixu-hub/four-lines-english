import { html, useAsync, Loading, Title, Icon, Seg, useState, En, PlayButton, Zh, zhOn } from '../ui.js';
import { useStore, update } from '../store.js';
import { allLessons, STAGES, stageNo } from '../course.js';
import { nextLesson } from '../lib/plan.js';
import { pair } from '../lib/clip.js';
import { inText, sysOf } from '../lib/phonetics.js';

export default function Course({ query }) {
  const s = useStore();
  const a = useAsync(allLessons, []);
  const [tab, setTab] = useState(query.get('tab') ?? 'path');
  if (!a.v) return html`<${Loading} a=${a} />`;
  const next = nextLesson(a.v, s.lessons, s.startStage);
  const done = a.v.filter((l) => s.lessons[l.id]?.done).length;
  return html`<div class="wrap"><${Title} sub=${done ? `已经学完 ${done} 课，一共 ${a.v.length} 课。` : `一共 ${a.v.length} 课，每课 6 到 16 分钟。可以跳着学，没有锁。`}>从零到雅思的路线</${Title}>
    <div class="row between"><${Seg} label="查看方式" value=${tab} onChange=${setTab} options=${[['path', '按路线'], ['grammar', '语法速查']]} /><a class="btn btn-small" href="#/sounds"><${Icon} n="sound" size="18" />字母和音标</a></div>
    ${tab === 'path' ? STAGES.map((st, n) => {
      const ls = a.v.filter((l) => l.stage === st.id), d = ls.filter((l) => s.lessons[l.id]?.done).length;
      return html`<section class="stage" key=${st.id} id=${st.id}><div class="stage-head"><div class="row"><h2>${st.t}</h2><span class="chip">${st.lv}</span>${d > 0 && html`<span class="dim">${d} / ${ls.length}</span>`}</div><p class="dim">学完后：${st.can}。</p></div>
        <div class="list sheet" style="padding-block:0.2rem">${ls.map((l, i) => { const p = s.lessons[l.id], now = next?.id === l.id; return html`<a class="item" href=${`#/lesson/${l.id}`} key=${l.id}>
          <span class=${`tick ${p?.done ? 'done' : now ? 'now' : ''}`}>${p?.done ? html`<${Icon} n="check" size="16" />` : i + 1}</span>
          <div class="item-b"><div class="item-t">${l.t}</div><div class="item-s">${l.goal}</div></div><span class="item-r">${p?.done ? '再学一遍' : p?.step ? '学到一半' : now ? html`<span class="chip hl">该学这课</span>` : `${l.min} 分钟`}</span></a>`; })}</div>
        ${s.startStage !== st.id && !d && html`<button class="link" onClick=${() => update((x) => { x.startStage = st.id; })}>把起点改到这个阶段</button>`}</section>`; })
      : html`<p class="sec dim">忘了哪个语法点，点开看一眼。</p>${STAGES.map((st) => html`<section class="stage" key=${st.id}><h2>${st.t}</h2>${a.v.filter((l) => l.stage === st.id).map((l) => html`<details class="sheet" key=${l.id} style="margin-top:0.6rem;padding-block:0.7rem"><summary style="cursor:pointer;font-weight:600">${l.gram.t}</summary><${Grammar} g=${l.gram} n=${stageNo(l.id)} /><p class="mt"><a href=${`#/lesson/${l.id}`}>去学这一课</a></p></details>`)}</section>`)}`}
  </div>`;
}

export const Grammar = ({ g, n }) => { const sys = sysOf(useStore().settings); return html`<div><ul class="points">${g.p.map((p) => html`<li>${inText(sys, p)}</li>`)}</ul>
  ${g.table && html`<div class="scroll"><table class="table"><tbody>${g.table.map((r) => html`<tr>${r.map((c) => html`<td lang=${/[\u4e00-\u9fff]/.test(c) ? 'zh' : 'en'}>${c}</td>`)}</tr>`)}</tbody></table></div>`}
  <div class="mt">${g.ex.map((x) => { const [en, zh] = pair(x); return html`<div class="ex"><${PlayButton} text=${en} /><div><div><${En} t=${en} /></div><${Zh} show=${zhOn(n)}>${zh}</${Zh}></div></div>`; })}</div>
  ${g.warn && html`<div class="warn"><b>容易错</b>${inText(sys, g.warn)}</div>`}
  ${g.more && html`<p class="mt"><a href=${g.more[0]}>${g.more[1]}</a></p>`}</div>`; };
