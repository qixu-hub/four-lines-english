// 检查内容有没有硬伤：答案越界、题号不连续、答案在原文里找不到、范文字数不够、缺录音。
// 用法：npm run check
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { words, countWords, sameText } from '../js/lib/text.js';
import { pair, turn } from '../js/lib/clip.js';
import readings from '../content/readings.js';
import { listening, reading } from '../content/mock.js';
import { starters, task1, task2 } from '../content/writing.js';
import { placement } from '../content/placement.js';
import { chunks, scenes, fluency, part1, part2 } from '../content/speaking.js';
import { letters, letterName, letterTrap, letterSounds, pairs, phonics, phonemes, usPhonemes, usSkip, compareWords } from '../content/sounds.js';
import { hasSound, soundPath, toKK, toUS } from '../js/lib/phonetics.js';

const root = new URL('..', import.meta.url).pathname, bad = [];
const ck = (ok, where, msg) => { if (!ok) bad.push(`${where}：${msg}`); };
const spell = (t) => /^[A-Z](-[A-Z])+/.test(t); // 逐个字母拼写
const zh = (t) => /[\u4e00-\u9fff]/.test(t);
const index = JSON.parse(readFileSync(root + 'data/words-index.json', 'utf8')).words, known = new Set(index.map((w) => w[1].toLowerCase()));
const opts = (o, i, w) => { ck(Array.isArray(o) && Number.isInteger(i) && i >= 0 && i < o.length, w, `答案序号 ${i} 越界`); ck(new Set(o).size === o.length, w, `选项重复 ${o}`); };

let n = 0, q = 0; const ids = new Set(), pos = [0, 0, 0, 0], longest = [0, 0];
for (let s = 0; s < 6; s++) for (const l of (await import(`../content/stage${s}.js`)).default) {
  n++; ck(!ids.has(l.id) && l.id.startsWith(`s${s}-`), l.id, '编号重复或不符'); ids.add(l.id);
  for (const k of ['t', 'en', 'goal', 'min', 'say', 'talk', 'gram', 'words', 'quiz', 'speak']) ck(l[k] !== undefined, l.id, `缺少 ${k}`);
  for (const x of [...l.say, ...l.gram.ex]) { const [en, z] = pair(x); ck(en && !zh(en) || /[_→=]/.test(en), l.id, `英文里有中文：${x}`); ck(zh(z) || spell(en), l.id, `缺中文：${x}`); }
  for (const x of l.talk.lines) { const t = turn(x); ck(/^[AB]$/.test(t.who) && t.en && (zh(t.zh) || spell(t.en)), l.id, `对话格式：${x}`); }
  for (const w of l.words) ck(known.has(w.toLowerCase()), l.id, `词库里没有 ${w}`);
  for (const [k, ...x] of l.quiz) { q++; const w = `${l.id} 练习「${x[0]}」`;
    if (k === 'choose' || k === 'listen') { opts(x[1], x[2], w); ck(x[3], w, '缺讲解'); pos[x[2]]++; longest[1]++; if (x[1].every((o, i) => i === x[2] || o.length < x[1][x[2]].length)) longest[0]++; }
    else if (k === 'fill') { ck(x[0].includes('_'), w, '没有空格'); ck([x[1]].flat().every(Boolean), w, '没有答案'); }
    else if (k === 'order') ck(!zh(x[0]) && zh(x[1]) && x[0].split(' ').length > 2, w, '排序题格式'); else ck(false, w, `未知题型 ${k}`); }
}
for (const r of readings) { ck(r.p.every(([e, z]) => !zh(e) && zh(z)), r.id, '段落中英'); r.q.forEach((x) => { opts(x[1], x[2], r.id); ck(x[3], r.id, '缺讲解'); }); }
placement.forEach((p) => opts(p[2], p[3], `定级 ${p[1]}`));

// 模拟题
const exam = (name, sections) => {
  const nums = [];
  for (const { blocks, text } of sections) for (const b of blocks) for (const x of b.items) {
    nums.push(x.n); const w = `${name} 第 ${x.n} 题`;
    if (b.kind === 'mc') opts(x.o, x.a, w);
    else if (b.kind === 'tfng') ck((b.labels ?? ['TRUE', 'FALSE', 'NOT GIVEN']).includes(x.a), w, `答案 ${x.a}`);
    else if (b.kind === 'gap') {
      ck(Array.isArray(x.a) && x.a.length, w, '没有答案');
      const limit = /ONE WORD ONLY/.test(b.rule) ? 1 : /NO MORE THAN TWO/.test(b.rule) ? 2 : /NO MORE THAN THREE/.test(b.rule) ? 3 : /ONE WORD/.test(b.rule) ? 1 : 9;
      const body = ' ' + words(text).join(' ') + ' ';
      ck(x.a.some((a) => body.includes(' ' + words(a).join(' ') + ' ')) || x.spelt /* 录音里用英文单词读的数字 */, w, `原文里找不到 ${x.a}`);
      ck(x.a[0].split(/\s+/).filter((t) => !/\d/.test(t)).length <= limit, w, `答案 ${x.a[0]} 超过字数限制：${b.rule}`);
    } else ck((b.letters ?? []).includes(x.a), w, `答案 ${x.a} 不在 ${b.letters}`);
    if (name === '阅读') ck(x.why, w, '缺讲解');
  }
  ck(nums.length === 40 && nums.every((v, i) => v === i + 1), name, `题号不是 1–40：${nums}`);
};
exam('听力', listening.parts.map((p) => ({ blocks: p.blocks, text: p.script.map((x) => turn(x).en).join(' ') })));
exam('阅读', reading.passages.map((p) => ({ blocks: p.blocks, text: p.paras.join(' ') })));
for (const p of listening.parts) for (const x of p.script) ck(p.voices[turn(x).who], p.t, `没有声音：${x.slice(0, 20)}`);

// 发音：例词一定要有录音和音标，而且真的含有那个音（英式、美式、KK 各查一遍）
const entry = new Map(); for (const w of index) if (!entry.has(w[1].toLowerCase())) entry.set(w[1].toLowerCase(), w);
const sounds = (where, word, uk, us = toUS(uk)) => {
  const w = entry.get(word.toLowerCase());
  ck(w && w[1] === word, where, `词库里没有例词 ${word}`); if (!w) return;
  if (uk) ck(hasSound(w[5], uk), where, `${word} 的英式 /${w[5]}/ 里没有 ${uk}`);
  if (us) ck(hasSound(toKK(w[6]), toKK(us)), where, `${word} 的美式 /${w[6]}/ 里没有 ${us}`);
};
ck(Object.keys(letterName).join('') === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '字母', '不是 26 个');
for (const [l, ipa] of letters) {
  ck(letterTrap[l] && letterSounds[l]?.length, l, '缺提示或例词');
  ck([letterName[l]].flat()[0].replaceAll(' ', '') === ipa.replace(/[/()]/g, ''), l, `名字音标对不上 ${ipa}`);
  for (const [k, ws] of letterSounds[l]) for (const raw of ws.split(' ')) {
    const word = raw.replaceAll('*', ''), [uk, us] = Array.isArray(k) ? k : [k];
    ck(raw.toLowerCase().includes(l.toLowerCase()) && [1, 3].includes(raw.split('*').length), l, `例词标记 ${raw}`);
    sounds(`字母 ${l}`, word, uk, us);
  }
}
for (const p of phonemes) for (const w of p[3]) sounds(`音标 ${p[0]}`, w, p[0], usSkip.includes(p[0]) ? '' : undefined);
for (const p of usPhonemes) for (const w of p[3]) sounds(`美式音标 ${p[0]}`, w, '', p[0]);
const american = [...phonemes.filter((p) => !usSkip.includes(p[0])), ...usPhonemes], count = (t) => american.filter((p) => t(p[1])).length;
ck(phonemes.length === 44 && count((c) => /^(短|长|双)元音$/.test(c)) === 17 && count((c) => !/^(短|长|双)元音$|加 r/.test(c)) === 24, '音标', '英式应为 44 个，美式和 KK 应为 17 个元音加 24 个辅音');
for (const [dir, rows] of [['uk', phonemes], ['us', american]]) for (const p of rows) ck(existsSync(root + soundPath(dir, p[0])), `单音 ${dir}`, `缺录音 ${p[0]}`);
for (const [c, s, ws, us] of phonics) for (const w of ws) { const any = s.split(' / '); if (any.length > 1) ck(any.some((x) => hasSound(entry.get(w)?.[5] ?? '', x)), c, `${w} 里没有 ${s}`); else sounds(`拼读 ${c}`, w, s.replace(/[()]/g, ''), us); }
for (const [s, , ps] of pairs) for (const p of ps) s.split(' / ').forEach((x, i) => { if (entry.get(p[i])?.[1] === p[i]) sounds(`辨音 ${s}`, p[i], x); });
for (const w of compareWords) sounds('写法对照', w, '', '');
const british = index.filter((w) => /əʊ|ɒ|ɜː(?!r)/.test(w[6])); ck(!british.length, '词库', `美式音标里混进了英式：${british.slice(0, 5).map((w) => w[1])}`);

// 写作
starters.forEach((s) => s.model && ck(countWords(s.model) >= s.min, s.t, `范文 ${countWords(s.model)} 词，不到 ${s.min}`));
task1.forEach((t) => { ck(t.model && countWords(t.model) >= 150, t.id, `范文 ${countWords(t.model ?? '')} 词`); t.series?.forEach((s) => ck(s.v.length === t.labels.length, t.id, '数据个数不对')); });
task2.forEach((t) => { ck(t.q && t.plan?.length, t.id, '缺题目或思路'); if (t.model) ck(countWords(t.model) >= 250, t.id, `范文 ${countWords(t.model)} 词`); });
chunks.forEach((c) => c.items.forEach((x) => ck(zh(pair(x)[1]), c.t, x)));
part2.forEach((p) => ck(p.p3?.length, p.t, '缺 Part 3'));
ck(part1.every((p) => p.q.length >= 4), 'Part 1', '题目不足'); ck(fluency.length >= 10 && scenes.every((c) => c.lines.some((x) => x[0] === 'B')), '口语', '场景缺 B');

// 录音和图片
const tmp = join(tmpdir(), `four-lines-${process.pid}.json`);
const out = execFileSync(process.execPath, [root + 'tools/collect-audio.mjs', tmp], { encoding: 'utf8' });
const missing = JSON.parse(readFileSync(tmp, 'utf8')); (await import('node:fs')).rmSync(tmp);
if (missing.length) bad.push(`缺 ${missing.length} 条句子录音，例如「${missing[0].text}」。${out.trim()}`);
const atlas = index.filter((w) => !w[0].startsWith('~')); let lost = 0;
for (const w of atlas) for (const f of [`uk/${w[0]}.mp3`, `us/${w[0]}.mp3`, `ex/${w[0]}.mp3`, `img/${w[0]}.webp`]) if (!existsSync(`${root}media/atlas/${f}`)) { lost++; if (lost < 4) bad.push(`缺文件 media/atlas/${f}`); }

console.log(`${n} 节课，${q} 道练习，${readings.length} 篇阅读，${index.length} 个词。选择题答案位置分布 ${pos.join(' / ')}，正确项是最长选项的占 ${Math.round(longest[0] / longest[1] * 100)}%`);
if (bad.length) { console.log(`\n发现 ${bad.length} 个问题：\n- ${bad.slice(0, 80).join('\n- ')}`); process.exit(1); }
console.log('没有发现问题');
