import { html, useState, useRef, Title, Seg, PhonPicker, Toggle, notice, Icon } from '../ui.js';
import { useStore, setSetting, exportJson, importJson, resetAll, update, storageBroken } from '../store.js';
import { lastDays, weekdayZh, dayKey } from '../lib/dates.js';
import { isSolid } from '../lib/srs.js';
import { Bars, DataTable } from '../charts.js';
import { STAGES } from '../course.js';

export default function Me({ parts }) {
  const s = useStore();
  if (parts[0] === 'about') return html`<${About} />`;
  const days = lastDays(14), mins = days.map((d) => Math.round((s.days[d]?.sec ?? 0) / 60)), total = Object.values(s.days).reduce((a, d) => a + d.sec, 0), cards = Object.values(s.cards).filter((c) => c.r > 0);
  const st = s.settings, lessons = Object.values(s.lessons).filter((l) => l.done).length;
  const label = days.map((d) => d.slice(8).replace(/^0/, '') + '日');
  return html`<div class="wrap"><${Title}>我的</${Title}>
    ${storageBroken() && html`<p class="feed no">浏览器的存储空间满了，新的学习记录没有保存下来。请先导出备份，再清理浏览器空间。</p>`}
    <section class="sheet nums"><div><b>${total >= 36000 ? Math.round(total / 3600) : (total / 3600).toFixed(1)}</b><span>累计小时</span></div><div><b>${Object.values(s.days).filter((d) => d.sec >= 60).length}</b><span>学习天数</span></div><div><b>${lessons}</b><span>学完的课</span></div><div><b>${cards.length}</b><span>学过的词，${cards.filter(isSolid).length} 个已记牢</span></div></section>
    <section class="sec"><h2>最近两周每天学了多少分钟</h2><div class="sheet">${mins.some(Boolean) ? html`<${Bars} labels=${label} series=${[{ name: '分钟', v: mins }]} unit="分钟" label="最近两周每天的学习分钟数" H=${220} /><details><summary class="dim">看数据表</summary><${DataTable} head=${['日期', '分钟']} rows=${days.map((d, i) => [`${d} 周${weekdayZh(d)}`, mins[i]])} /></details>` : html`<p class="dim">学满一分钟，这里就会有记录。<a href="#/">去学今天的内容</a></p>`}</div></section>
    <section class="sec"><h2>设置</h2><div class="sheet" style="padding-block:0.3rem">
      <div class="set"><div>发音和音标<div class="dim">以前课本上 go 写成哪样，就选哪个</div></div><${PhonPicker} /></div>
      <div class="set"><span>字号</span><${Seg} label="字号" value=${st.size} onChange=${(v) => setSetting('size', v)} options=${[['s', '小'], ['m', '标准'], ['l', '大'], ['xl', '特大']]} /></div>
      <div class="set"><span>外观</span><${Seg} label="外观" value=${st.theme} onChange=${(v) => setSetting('theme', v)} options=${[['auto', '跟随系统'], ['light', '浅色'], ['dark', '深色']]} /></div>
      <div class="set"><div>中文翻译<div class="dim">自动：前三个阶段直接显示，之后点一下才看</div></div><${Seg} label="中文翻译" value=${st.zh} onChange=${(v) => setSetting('zh', v)} options=${[['auto', '自动'], ['on', '一直显示'], ['off', '先藏起来']]} /></div>
      <div class="set"><${Toggle} on=${st.slow} onChange=${(v) => setSetting('slow', v)}>所有声音都放慢一点</${Toggle}></div>
      <div class="set"><span>我在哪个阶段</span><select class="pick" aria-label="我在哪个阶段" value=${s.startStage} onChange=${(e) => update((x) => { x.startStage = e.target.value; })}>${STAGES.map((g) => html`<option value=${g.id} selected=${g.id === s.startStage}>${g.t}（${g.lv}）</option>`)}</select></div>
      <div class="set"><span>想重新测一下水平</span><a class="btn btn-small" href="#/test">做小测试</a></div></div></section>
    <${Backup} /><p class="sec"><a href="#/me/about">关于本站、数据来源和许可</a></p></div>`;
}

function Backup() {
  const file = useRef(), [ask, setAsk] = useState(false);
  const save = () => { const u = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = `四线格英语-学习记录-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const load = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) notice(importJson(await f.text()) ? '学习记录已恢复' : '这个文件不是本站导出的学习记录，没有做任何改动'); };
  return html`<section class="sec"><h2>学习记录</h2><div class="sheet stack"><p>记录只存在这台设备的这个浏览器里。换设备、清理浏览器之前，先导出一份。</p><div class="row"><button class="btn" onClick=${save}>导出学习记录</button><button class="btn" onClick=${() => file.current.click()}>从文件恢复</button><input ref=${file} type="file" accept="application/json,.json" hidden onChange=${load} /></div>
    ${ask ? html`<div class="feed no"><b>确定要清空全部学习记录吗？</b>清空后无法找回，建议先导出。<div class="row mt"><button class="btn btn-small btn-rec" onClick=${() => { resetAll(); location.hash = '#/'; }}>清空全部记录</button><button class="btn btn-small" onClick=${() => setAsk(false)}>不清空</button></div></div>` : html`<div><button class="link" onClick=${() => setAsk(true)}>清空全部记录</button></div>`}</div></section>`;
}

const About = () => html`<div class="wrap"><${Title} back=${['#/me', '我的']}>关于本站</${Title}>
  <section class="sheet stack"><h2>怎么设计的</h2><ul class="points"><li>每课只学一件事：先听，再看，再做，最后开口。</li><li>单词用间隔复习（FSRS 算法）安排，在快忘的时候出现。</li><li>口语用影子跟读和「同一话题讲三遍，时间递减」。研究发现后一种能提高流利度，但不一定提高准确度，所以课里另外练语法。</li><li>漏学不会清零，也没有排行榜。</li></ul></section>
  <section class="sheet stack"><h2>内容从哪来</h2><ul class="points"><li>课文、对话、阅读、雅思模拟题和范文：为本站原创，由 AI 协助编写，可能有疏漏。模拟题不是真题，和雅思主办方没有关系。</li>
    <li>词库、插图和单词录音：<a href="https://github.com/designfuchen/word-atlas" target="_blank" rel="noopener">Word Atlas contributors</a>，<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>。本站重新排序、拆分，补充了最基础的词，并隐藏了冒犯性和罕见词条。原项目说明内容由 AI 生成，未逐条人工校对。</li>
    <li>点词翻译的补充释义：<a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener">ECDICT</a>，MIT。</li><li>句子和单音录音：用 <a href="https://huggingface.co/hexgrad/Kokoro-82M" target="_blank" rel="noopener">Kokoro-82M</a>（Apache 2.0）合成，不是真人。</li><li>词频排序参考 <a href="https://github.com/rspeer/wordfreq" target="_blank" rel="noopener">wordfreq</a>。</li>
    <li>字体：Andika（SIL，为初学识字者设计）和霞鹜文楷，均为 OFL 1.1。</li><li>代码库：Preact、htm、ts-fsrs，许可文件在 licenses 文件夹。</li></ul></section>
  <section class="sheet stack"><h2>隐私</h2><p>没有账号，没有统计代码。学习记录和录音都不上传。只有你主动打开「让浏览器检查我说对了几个词」时，声音才会由浏览器厂商的识别服务处理。</p></section></div>`;
