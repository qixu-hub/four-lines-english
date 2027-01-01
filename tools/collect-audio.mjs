// 汇总全站需要合成的句子，输出任务清单给 synth.py。
// 用法：node tools/collect-audio.mjs 输出.json
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { clipPath, NARRATOR, talkVoices, readingVoice, EXAMINER, pair, turn, speakable } from '../js/lib/clip.js';
import { letters, phonemes, phonics, pairs, flow } from '../content/sounds.js';
import { chunks, scenes, part1, part2 } from '../content/speaking.js';
import readings from '../content/readings.js';
import { listening } from '../content/mock.js';
import { placement } from '../content/placement.js';
import starterWords from '../content/starter-words.js';

const root = new URL('..', import.meta.url).pathname;
const jobs = new Map();
const LETTER_IPA = Object.fromEntries(letters.map(([l, ipa]) => [l, ipa.replace(/[/()]/g, '')]));

// 合成引擎会读错的写法，换成读得对的文字；屏幕上仍显示原文
const SAY = { 'L-I, N-A.': 'L, I. N, A.', "The postcode is S-O-1-7, 2-F-T.": 'The postcode is S, O, one, seven, two, F, T.' };
const two = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const n2 = (n) => (n < 20 ? two[n] : tens[Math.floor(n / 10)] + (n % 10 ? ' ' + two[n % 10] : ''));
const year = (y) => { const h = Math.floor(y / 100), r = y % 100; return `${n2(h)} ${r === 0 ? 'hundred' : r < 10 ? 'oh ' + two[r] : n2(r)}`; };
export function spoken(t) {
  return (SAY[t] ?? t)
    .replace('1830s', 'eighteen thirties').replace('1920s', 'nineteen twenties')
    .replace(/\broom 1204\b/, 'room twelve oh four')
    .replace(/\b(1[5-9]\d\d|20[1-9]\d)\b/g, (y) => year(+y))
    .replace(/ \/ /g, ', ').replace(/\bID\b/g, 'I D').replace(/…/g, '...').replace(/’/g, "'");
}

function add(text, voice, speed = 1) {
  const f = clipPath(text, voice);
  if (jobs.has(f)) return;
  const job = { f, voice, lang: voice[0] === 'b' ? 'en-gb' : 'en-us', speed, text: spoken(text.trim()) };
  if (LETTER_IPA[text]) job.ph = voice[0] === 'a' && text === 'Z' ? 'ziː' : voice[0] === 'a' && text === 'R' ? 'ɑːɹ' : LETTER_IPA[text].replace('əʊ', voice[0] === 'a' ? 'oʊ' : 'əʊ');
  jobs.set(f, job);
}
const both = (text, speed) => { if (speakable(text)) for (const v of Object.values(NARRATOR)) add(text, v, speed); };

const SPEED = [0.85, 0.88, 0.92, 0.96, 1, 1];
for (let s = 0; s < 6; s++) {
  const { default: lessons } = await import(`../content/stage${s}.js`);
  for (const l of lessons) {
    l.say.forEach((x) => both(pair(x)[0], SPEED[s]));
    l.gram.ex.forEach((x) => both(pair(x)[0], SPEED[s]));
    l.quiz.filter((q) => q[0] === 'listen').forEach((q) => both(q[1], SPEED[s]));
    l.quiz.filter((q) => q[0] === 'order').forEach((q) => both(q[1], SPEED[s]));
    const v = talkVoices(l.id);
    l.talk.lines.map(turn).forEach((x) => add(x.en, v[x.who], SPEED[s]));
  }
}
const atlas = new Set(JSON.parse(readFileSync(root + 'data/words-index.json', 'utf8')).words.filter((w) => !w[0].startsWith('~')).map((w) => w[1]));
letters.forEach(([l]) => both(l, 0.9));
const loose = [...letters.map((l) => l[3]), ...phonemes.flatMap((p) => p[3]), ...phonics.flatMap((p) => p[2]), ...pairs.flatMap((p) => p[2].flat())];
loose.filter((w) => !atlas.has(w)).forEach((w) => both(w, 0.85));
flow.forEach((f) => f.ex.forEach((x) => both(x.split('|')[0], 0.95)));
starterWords.forEach(([w, , , , ex]) => { both(w, 0.85); both(ex, 0.88); });
chunks.forEach((c) => c.items.forEach((x) => both(pair(x)[0], 0.95)));
scenes.forEach((c) => { const v = talkVoices(c.id); c.lines.map(turn).forEach((x) => add(x.en, v[x.who], 0.95)); });
part1.forEach((p) => p.q.forEach((q) => add(q, EXAMINER)));
part2.forEach((p) => { add(p.t, EXAMINER); p.p3.forEach((q) => add(q, EXAMINER)); (p.model ?? '').split('\n\n').filter(Boolean).forEach((x) => both(x, 0.98)); });
readings.forEach((r, i) => r.p.forEach(([en]) => add(en, readingVoice(i), { A1: 0.86, A2: 0.9, B1: 0.95, B2: 1 }[r.lv])));
placement.filter((p) => p[4]).forEach((p) => both(p[1], 0.95));
for (const part of listening.parts) { add(part.intro, 'bf_alice'); part.script.map(turn).forEach((x) => add(x.en, part.voices[x.who])); }

const all = [...jobs.values()];
const todo = process.argv.includes('--all') ? all : all.filter((j) => !existsSync(root + j.f)); // --all 列出全部，用于抽查
writeFileSync(process.argv[2], JSON.stringify(todo));
console.log(`全部 ${all.length} 条，待合成 ${todo.length} 条，约 ${Math.round(todo.reduce((s, j) => s + j.text.length, 0) / 14 / 60)} 分钟音频`);
