// 词库与点词翻译
let index, byId, byForm, dict;
const chunks = new Map();
const json = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.json(); };
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const TOPICS = { arts: '艺术', city: '城市', daily: '日常', economy: '经济', education: '教育', emotion: '情感', environment: '环境', government: '政府', health: '健康', history: '历史', media: '媒体', nature: '自然', science: '科学', society: '社会', sport: '运动', technology: '科技', thinking: '思维', travel: '旅行', work: '工作' };

let loading;
export const loadIndex = () => (loading ??= json('data/words-index.json').then((d) => {
  index = d.words.map((w, n) => ({ n, id: w[0], w: w[1], lv: w[2], topic: d.topics[w[3]], zh: w[4], uk: w[5], us: w[6], pos: w[7], hide: !!w[8] }));
  byId = new Map(index.map((w) => [w.id, w]));
  byForm = new Map();
  for (const w of index) if (!byForm.has(w.w.toLowerCase())) byForm.set(w.w.toLowerCase(), w);
  return index;
}).catch((e) => { loading = null; throw e; }));
export const wordById = (id) => byId?.get(id);
export const wordByText = (t) => byForm?.get(t.toLowerCase());

let dictLoading;
const loadDict = () => (dictLoading ??= json('data/dict.json').then((d) => (dict = d)).catch((e) => { dictLoading = null; throw e; }));

/** 完整词条：释义、例句、搭配、提示 */
export async function detail(w) {
  const c = Math.floor(w.n / 200);
  if (!chunks.has(c)) chunks.set(c, json(`data/words/${c}.json`).catch((e) => { chunks.delete(c); throw e; }));
  return (await chunks.get(c))[w.n % 200];
}

/** 查一个词形。返回 { word } 词库词条，或 { text, ipa, zh } 补充释义，或 null */
export async function lookup(raw) {
  await Promise.all([loadIndex(), loadDict()]);
  const t = raw.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!t) return null;
  const tries = [t, t.replace(/'s$|s'$/, ''), t.replace(/'(re|ve|ll|d|m)$/, ''), t.replace(/n't$/, '')];
  for (const f of tries) {
    if (byForm.has(f)) return { word: byForm.get(f), form: t };
    const base = dict.forms[f];
    if (base && byForm.has(base)) return { word: byForm.get(base), form: t };
    if (dict.extra[f]) return { text: f, ipa: dict.extra[f][0], zh: dict.extra[f][1], form: t };
    if (base && dict.extra[base]) return { text: base, ipa: dict.extra[base][0], zh: dict.extra[base][1], form: t };
  }
  for (const [re, to] of [[/ies$/, 'y'], [/(ss|x|ch|sh|o)es$/, '$1'], [/s$/, ''], [/ied$/, 'y'], [/ed$/, ''], [/ed$/, 'e'], [/ing$/, ''], [/ing$/, 'e'], [/(.)\1(ed|ing)$/, '$1']]) {
    const f = t.replace(re, to);
    if (f !== t && byForm.has(f)) return { word: byForm.get(f), form: t };
  }
  return null;
}
/** 搜索：英文前缀优先，也可以搜中文 */
export function search(q, limit = 60) {
  const s = q.trim().toLowerCase();
  if (!s || !index) return [];
  if (/[\u4e00-\u9fff]/.test(s)) { const near = (w) => Math.min(...w.zh.split(/[；，、;,（）()\s]/).filter((p) => p.includes(s)).map((p) => p.length), 99); return index.filter((w) => w.zh.includes(s)).map((w) => [near(w), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, limit); } // 意思越贴近的越靠前
  const a = index.filter((w) => w.w.toLowerCase().startsWith(s)).sort((x, y) => x.w.length - y.w.length);
  return a.concat(index.filter((w) => !w.w.toLowerCase().startsWith(s) && w.w.toLowerCase().includes(s))).slice(0, limit);
}
export const allWords = () => index ?? [];
