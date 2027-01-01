// 图表：进度页柱状图和雅思 Task 1 练习图。配色已用对比度和色弱模拟脚本验证
import { html, useState } from './ui.js';
const wide = () => (innerWidth < 600 ? 380 : 640); // 窄屏用小画布，字才不会被缩得太小
const C = ['var(--c1)', 'var(--c2)', 'var(--c3)'];
/** 刻度取整：最多五档，每档是 1、2、5、10 的倍数 */
const scale = (m) => { const raw = Math.max(m, 1) / 5, p = 10 ** Math.floor(Math.log10(raw)); const step = Math.max(m <= 5 ? 1 : 0, [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw)); return Array.from({ length: Math.ceil(m / step) + 1 }, (_, i) => +(i * step).toFixed(2)); };
const Tip = ({ t, W, H, side }) => t && html`<div class=${`tip ${side ? 'side' : ''} ${side && t.x > W / 2 ? 'flip' : ''}`} style=${`left:${(t.x / W) * 100}%;top:${(t.y / H) * 100}%`}>${t.lines.map((l) => html`<div>${l}</div>`)}</div>`;
const Legend = ({ names }) => html`<div class="legend">${names.map((n, i) => html`<span><i style=${`background:${C[i]}`}></i>${n}</span>`)}</div>`;
const Axis = ({ ticks, y, x0, x1, unit }) => ticks.map((v, i) => html`<g><line class="grid" x1=${x0} x2=${x1} y1=${y(v)} y2=${y(v)} /><text x=${x0 - 8} y=${y(v) + 4} text-anchor="end">${v}${unit === '%' && i === ticks.length - 1 ? '%' : ''}</text></g>`);
const top = (x, y, w, h, r = 4) => { const k = Math.min(r, h, w / 2); return `M${x} ${y + h}V${y + k}Q${x} ${y} ${x + k} ${y}H${x + w - k}Q${x + w} ${y} ${x + w} ${y + k}V${y + h}Z`; };

export function Bars({ labels, series, unit, label, H = 280 }) {
  const [tip, set] = useState(null);
  const W = wide(), L = 46, B = 30, T = 14, ticks = scale(Math.max(1, ...series.flatMap((s) => s.v))), max = ticks.at(-1), y = (v) => T + (H - T - B) * (1 - v / max);
  const slot = (W - L - 8) / labels.length, bw = Math.min(30, (slot * 0.62) / series.length), every = series.length === 1 ? Math.ceil(36 / slot) : 1;
  return html`<div>${series.length > 1 && html`<${Legend} names=${series.map((s) => s.name)} />`}<div class="figbox"><svg class="fig" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${label} onPointerLeave=${() => set(null)}><${Axis} ticks=${ticks} y=${y} x0=${L} x1=${W - 8} unit=${unit} />
    ${labels.map((l, i) => { const cx = L + slot * (i + 0.5), x = cx - (bw * series.length + 2 * (series.length - 1)) / 2; return html`<g onPointerEnter=${() => set({ x: cx, y: y(Math.max(...series.map((s) => s.v[i]))), lines: series.map((s) => `${series.length > 1 ? s.name + '：' : l + '：'}${s.v[i]}${unit === '%' ? '%' : ' ' + unit}`) })}><rect x=${L + slot * i} y=${T} width=${slot} height=${H - T - B} fill="transparent" />${series.map((s, k) => s.v[i] > 0 && html`<path d=${top(x + k * (bw + 2), y(s.v[i]), bw, y(0) - y(s.v[i]))} fill=${C[k]} />`)}${(labels.length - 1 - i) % every === 0 && html`<text x=${cx} y=${H - 10} text-anchor="middle">${l}</text>`}</g>`; })}</svg><${Tip} t=${tip} W=${W} H=${H} /></div></div>`;
}
export function Lines({ labels, series, unit, label }) {
  const [tip, set] = useState(null);
  const W = wide(), H = 300, L = 46, R = 86, B = 30, T = 14, ticks = scale(Math.max(...series.flatMap((s) => s.v))), max = ticks.at(-1), y = (v) => T + (H - T - B) * (1 - v / max), x = (i) => L + 14 + ((W - L - R - 14) * i) / (labels.length - 1);
  // 末端标签离得太近时错开
  const ends = series.map((s, k) => ({ k, y: y(s.v.at(-1)) })).sort((a, b) => a.y - b.y); ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 16) e.y = ends[i - 1].y + 16; });
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W; const i = Math.max(0, Math.min(labels.length - 1, Math.round(((px - L - 14) / (W - L - R - 14)) * (labels.length - 1)))); set({ i, x: x(i), y: T, lines: [labels[i], ...series.map((s) => `${s.name}：${s.v[i]}`)] }); };
  return html`<div><${Legend} names=${series.map((s) => s.name)} /><div class="figbox"><svg class="fig" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${label} onPointerMove=${move} onPointerLeave=${() => set(null)}><${Axis} ticks=${ticks} y=${y} x0=${L} x1=${W - R} unit=${unit} />${tip && html`<line class="grid" x1=${tip.x} x2=${tip.x} y1=${T} y2=${H - B} style="stroke:var(--ink2)" />`}
    ${labels.map((l, i) => html`<text x=${x(i)} y=${H - 10} text-anchor="middle">${l}</text>`)}${series.map((s, k) => html`<path d=${s.v.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')} fill="none" stroke=${C[k]} stroke-width="2" stroke-linejoin="round" />${tip && html`<circle cx=${tip.x} cy=${y(s.v[tip.i])} r="5" fill=${C[k]} stroke="var(--sheet)" stroke-width="2" />`}`)}${ends.map((e) => html`<text x=${W - R + 8} y=${e.y + 4}>${series[e.k].name}</text>`)}</svg><${Tip} side=${true} t=${tip} W=${W} H=${H} /></div><p class="dim">单位：${unit}</p></div>`;
}
export const DataTable = ({ head, rows }) => html`<div class="scroll"><table class="table" lang="en"><thead><tr>${head.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${rows.map((r) => html`<tr>${r.map((c, i) => (i ? html`<td>${c}</td>` : html`<th scope="row">${c}</th>`))}</tr>`)}</tbody></table></div>`;
export const Steps = ({ steps }) => html`<ol class="tiles" lang="en" style="align-items:center">${steps.map((s, i) => html`<li class="row" style="gap:0.5rem;flex-wrap:nowrap"><span class="tile" style="border-bottom-width:1.5px"><b style="color:var(--ink2);font-weight:400">${i + 1}</b> ${s}</span>${i < steps.length - 1 && html`<${Arrow} />`}</li>`)}</ol>`;
const Arrow = () => html`<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="var(--ink2)" stroke-width="1.8" /></svg>`;
export const Figure = ({ t }) => t.kind === 'bar' ? html`<${Bars} labels=${t.labels} series=${t.series} unit=${t.unit} label=${t.t} /><details><summary class="dim">看数据表</summary><${DataTable} head=${['', ...t.series.map((s) => s.name)]} rows=${t.labels.map((l, i) => [l, ...t.series.map((s) => s.v[i] + t.unit)])} /></details>`
  : t.kind === 'line' ? html`<${Lines} labels=${t.labels} series=${t.series} unit=${t.unit} label=${t.t} /><details><summary class="dim">看数据表</summary><${DataTable} head=${['', ...t.series.map((s) => s.name)]} rows=${t.labels.map((l, i) => [l, ...t.series.map((s) => s.v[i])])} /></details>`
  : t.kind === 'table' ? html`<${DataTable} head=${t.head} rows=${t.rows} />` : html`<${Steps} steps=${t.steps} />`;
