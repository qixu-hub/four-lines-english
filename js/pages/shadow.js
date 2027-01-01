import { html, useState, useEffect, useRef, En, Staff, PlayButton, Icon, Toggle, notice, Zh, mmss, useAsync, Loading, Title } from '../ui.js';
import { useStore, setSetting, markDone, get, poke } from '../store.js';
import { say, stop } from '../audio.js';
import { record, recognize, canRecord, canRecognize, micError } from '../speech.js';
import { compare } from '../lib/text.js';
import { allLessons } from '../course.js';
import { pair } from '../lib/clip.js';

/** 跟读一句：听 → 录 → 对比。识别是可选的 */
export function Shadow({ en, zh, voice, showZh = true, onRecorded }) {
  const s = useStore();
  const [st, set] = useState('idle'); // idle | rec | busy | done
  const [mine, setMine] = useState(null);
  const [cmp, setCmp] = useState(null);
  const rec = useRef(null), asr = useRef(null), t0 = useRef(0), player = useRef();
  const live = useRef(true);
  useEffect(() => () => { live.current = false; rec.current?.cancel(); try { asr.current?.stop(); } catch { /* 没有在识别 */ } if (mineRef.current) URL.revokeObjectURL(mineRef.current); }, []);
  const mineRef = useRef(null);
  const start = async () => {
    stop(); player.current?.pause(); setCmp(null);
    try {
      set('busy'); const r = await record(); if (!live.current) return r.cancel(); rec.current = r; t0.current = Date.now(); set('rec');
      if (get().settings.asr && canRecognize()) { try { asr.current = recognize(get().settings.accent === 'us' ? 'en-US' : 'en-GB'); } catch { asr.current = null; } }
    } catch (e) { set('idle'); notice(micError(e)); }
  };
  const finish = async () => {
    set('busy'); poke();
    const r = await rec.current.stop(); rec.current = null;
    if (mineRef.current) URL.revokeObjectURL(mineRef.current);
    mineRef.current = r.url; setMine(r); set('done'); onRecorded?.(r);
    if (asr.current) {
      const a = asr.current; asr.current = null; a.stop();
      try { const text = await Promise.race([a.done, new Promise((_, f) => setTimeout(() => f(new Error('timeout')), 6000))]); setCmp(text ? compare(en, text) : 'none'); } catch { setCmp('fail'); }
    }
  };
  const both = async () => { if (await say(en, { voice })) { player.current.currentTime = 0; player.current.play(); } };
  const marks = cmp?.words;
  return html`<section class="sheet hero"><${Staff} size="l">${marks ? html`<span lang="en" class="en">${marks.map((m, i) => html`${i ? ' ' : ''}<span class=${`w ${m.ok ? 'hit' : 'miss'}`} role="button" tabindex="0" data-w=${m.w}>${m.w}</span>`)}</span>` : html`<${En} t=${en} />`}</${Staff}>
    <div style="padding:0.8rem clamp(1rem,3.5vw,1.8rem) 1.2rem" class="stack-s">${zh && html`<${Zh} show=${showZh}>${zh}</${Zh}>`}
      <div class="row"><${PlayButton} text=${en} voice=${voice} label="听原句" big=${true} /><${PlayButton} text=${en} voice=${voice} slow=${true} label="慢速" big=${true} />
        ${st === 'rec' ? html`<button class="btn btn-rec" onClick=${finish}><span class="rec-dot" style="background:currentColor"></span>说完了</button>` : html`<button class="btn btn-main" disabled=${st === 'busy' || !canRecord()} onClick=${start}><${Icon} n="mic" />${mine ? '再录一次' : '跟着说'}</button>`}</div>
      ${!canRecord() && html`<p class="dim">${micError()} 也可以不录音，直接跟着念。</p>`}
      ${mine && st === 'done' && html`<div class="stack-s mt"><audio ref=${player} src=${mine.url} controls aria-label="我的录音"></audio><div class="row"><button class="btn btn-small" onClick=${both}>原句和我的连着听</button><span class="dim">你说了 ${mine.seconds.toFixed(1)} 秒</span></div></div>`}
      ${marks && html`<p role="status">${cmp.score === 100 ? '每个词都听清了。' : `听清了 ${marks.filter((m) => m.ok).length} 个词，共 ${marks.length} 个。标红的词再听一遍原句，慢慢说。`}</p>`}
      ${cmp === 'none' && html`<p>没有听到声音。离麦克风近一点，再录一次。</p>`}
      ${cmp === 'fail' && html`<p class="dim">浏览器的识别服务现在连不上，录音不受影响，可以自己对比着听。</p>`}
      ${canRecognize() && html`<${Toggle} on=${s.settings.asr} onChange=${(v) => setSetting('asr', v)}>让浏览器检查我说对了几个词<span class="dim">（声音会发送给浏览器厂商识别）</span></${Toggle}>`}
    </div></section>`;
}

export default function ShadowPage({ query }) {
  const s = useStore();
  const count = query.has('n') ? 1 : null;
  const a = useAsync(async () => {
    const ls = await allLessons(), st = get();
    const seen = ls.filter((l) => st.lessons[l.id]?.done || st.lessons[l.id]?.step > 1);
    const pool = seen.length ? seen.slice(-6) : ls.filter((l) => l.stage === st.startStage).slice(0, 1);
    const all = pool.flatMap((l) => l.say.map(pair));
    const off = Math.floor(Date.now() / 864e5) * 5;
    const n = Math.min(count ?? (seen.length < 4 ? 3 : 5), all.length);
    return Array.from({ length: n }, (_, i) => all[(off + i) % all.length]);
  }, []);
  const [i, set] = useState(0);
  if (!a.v) return html`<${Loading} a=${a} />`;
  const over = i >= a.v.length;
  return html`<div class="wrap"><${Title} back=${['#/speak', '口语']} sub="先听两遍，再模仿它的轻重和停顿。像不像比对不对重要。">影子跟读</${Title}>
    ${over ? html`<section class="sheet empty"><h2>今天开口了</h2><p class="dim">说过的句子，才是自己的句子。</p><a class="btn btn-main" href="#/">回到今天</a></section>`
      : html`<div class="stack"><p class="dim">第 ${i + 1} 句，共 ${a.v.length} 句</p><${Shadow} key=${i} en=${a.v[i][0]} zh=${a.v[i][1]} /><div class="row between"><button class="btn" disabled=${i === 0} onClick=${() => set(i - 1)}>上一句</button><button class="btn btn-main" onClick=${() => { if (i + 1 >= a.v.length) markDone('speak'); set(i + 1); }}>${i + 1 >= a.v.length ? '完成' : '下一句'}</button></div></div>`}</div>`;
}
