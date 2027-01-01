import test from 'node:test';
import assert from 'node:assert/strict';
import { sameText, accepts, compare, countWords, shuffleTokens, words } from '../js/lib/text.js';
import { grade, newCard, dueIds, freshIds, isSolid, quizMode, Rating } from '../js/lib/srs.js';
import { dayKey, lastDays, addDays, untilZh, weekdayZh } from '../js/lib/dates.js';
import { band, overall, estimate } from '../js/lib/ielts.js';
import { todayPlan, nextLesson } from '../js/lib/plan.js';
import { clipPath, pair, turn, speakable, hash } from '../js/lib/clip.js';
const DAY = 864e5;

test('填空：大小写、标点、缩写、数字写法都算对，错词算错', () => {
  assert.ok(sameText("I'm fine.", 'i am fine'));
  assert.ok(sameText('I’m fine', "I'm fine"));
  assert.ok(accepts('7', ['seven']));
  assert.ok(accepts(' Am ', 'am'));
  assert.ok(!accepts('', 'am'));
  assert.ok(!accepts('is', 'am'));
  assert.ok(!accepts('seventeen', '7'));
});
test('逐词比较：漏一个词不会让后面全错', () => {
  const r = compare('I would like a cup of tea.', 'I would like cup of tea');
  assert.deepEqual(r.words.filter((w) => !w.ok).map((w) => w.w), ['a']);
  assert.equal(r.extra.length, 0);
  assert.equal(compare('Nice to meet you.', 'nice to meet you').score, 100);
  assert.equal(compare('Nice to meet you.', '').score, 0);
  assert.deepEqual(compare('I go home.', 'I go to home').extra, ['to']);
  assert.equal(compare("I don't know.", 'I do not know').score, 100);
});
test('打乱的词块：词不丢，顺序和原句不同', () => {
  for (let i = 0; i < 200; i++) {
    const t = shuffleTokens('I am a student.');
    assert.deepEqual(t.map((x) => x.i).sort(), [0, 1, 2, 3]);
    assert.notEqual(t.map((x) => x.t).join(' '), 'I am a student.');
  }
  assert.equal(shuffleTokens('no no').length, 2); // 全是同一个词时也不能卡死
});
test('字数统计按雅思习惯', () => {
  assert.equal(countWords("It's a well-known fact, in 2020."), 6);
  assert.equal(countWords('1,000 people'), 2);
  assert.equal(countWords(''), 0);
  assert.equal(countWords('你好'), 0);
  assert.deepEqual(words("Don't stop!"), ["don't", 'stop']);
});
test('间隔复习：记得越牢间隔越长，忘了会很快再见', () => {
  let now = Date.UTC(2026, 0, 1), c = newCard(now), last = 0;
  assert.equal(quizMode(c), 'intro');
  for (let i = 0; i < 7; i++) { c = grade(c, Rating.Good, now); const gap = c.d - now; if (i > 2) assert.ok(gap >= last, `第 ${i} 次间隔变短了`); last = gap; now = c.d; }
  assert.ok(last > 20 * DAY && last <= 400 * DAY);
  assert.ok(isSolid(c));
  const bad = grade(c, Rating.Again, now);
  assert.ok(bad.d - now < DAY && bad.l === 1 && !isSolid(bad));
});
test('到期队列：没学过的词不算复习，最急的排前面', () => {
  const now = 1e12, cards = { a: { ...newCard(now) }, b: { r: 2, d: now - 5 }, c: { r: 1, d: now - 50 }, d: { r: 1, d: now + 50 } };
  assert.deepEqual(dueIds(cards, now), ['c', 'b']);
  assert.deepEqual(freshIds(cards), ['a']);
});
test('日期：跨月连续，按本地时区', () => {
  const t = new Date(2026, 2, 2, 0, 30).getTime();
  assert.equal(dayKey(t), '2026-03-02');
  assert.deepEqual(lastDays(3, t), ['2026-02-28', '2026-03-01', '2026-03-02']);
  assert.equal(dayKey(addDays(t, -2)), '2026-02-28');
  assert.equal(weekdayZh('2026-03-02'), '一');
  assert.equal(untilZh(t + 3 * DAY, t), '3 天后');
  assert.equal(untilZh(t + 600000, t), '10 分钟后');
  assert.equal(untilZh(t - 1, t), '马上');
});
test('雅思：总分取整规则', () => {
  assert.equal(overall([6.5, 6.5, 5, 7]), 6.5);   // 6.25 -> 6.5
  assert.equal(overall([6.5, 6.5, 5.5, 6]), 6);   // 6.125 -> 6
  assert.equal(overall([7, 7, 6.5, 6.5]), 7);     // 6.75 -> 7
  assert.equal(overall([4, 3.5, 4, 4]), 4);       // 3.875 -> 4
});
test('雅思：对错数换算单调，不会倒挂', () => {
  for (const s of ['listening', 'reading']) { let p = -1; for (let i = 0; i <= 40; i++) { const b = band(i, s); assert.ok(b >= p && b <= 9); p = b; } assert.equal(band(40, s), 9); assert.equal(band(0, s), 0); assert.equal(band(30, s), 7); assert.equal(band(23, s), 6); }
});
test('备考估算：目标越高越久，时间越多越快，起点越高越短', () => {
  const a = estimate({ target: 6.5, stage: 's0', minutes: 30 });
  assert.deepEqual(a.hours, [600, 700]);
  assert.ok(estimate({ target: 7, stage: 's0', minutes: 30 }).hours[0] > a.hours[0]);
  assert.ok(estimate({ target: 6.5, stage: 's0', minutes: 60 }).months[0] < a.months[0]);
  assert.ok(estimate({ target: 6.5, stage: 's3', minutes: 30 }).hours[0] < a.hours[0]);
  assert.ok(estimate({ target: 5.5, stage: 's5', minutes: 30 }).hours[0] >= 0);
});
test('今日计划：总时长不会远超用户选的时间，而且总有事可做', () => {
  const next = { id: 's1-01', t: '课', min: 14, step: 0 };
  for (const minutes of [5, 15, 30, 60]) for (const due of [0, 3, 200]) for (const stage of [0, 2, 5]) for (const n of [next, null]) {
    const p = todayPlan({ minutes, due, fresh: 5, next: n, stage });
    const sum = p.reduce((s, t) => s + t.min, 0);
    assert.ok(p.length >= 1, '计划是空的');
    assert.ok(sum <= minutes + 4, `${minutes} 分钟的计划排了 ${sum} 分钟`);
    assert.ok(p.every((t) => t.min > 0 && t.href.startsWith('#/')));
    assert.equal(new Set(p.map((t) => t.key)).size, p.length);
  }
});
test('今日计划：天天有复习时，新词也排得上', () => {
  const next = { id: 's1-01', t: '课', min: 14, step: 0 };
  for (const minutes of [15, 30, 60]) assert.ok(todayPlan({ minutes, due: 200, fresh: 12, next, stage: 1 }).some((t) => t.key === 'new'), `${minutes} 分钟`);
  assert.ok(todayPlan({ minutes: 15, due: 0, fresh: 0, next, stage: 1, done: { new: true } }).find((t) => t.key === 'new').done);
  assert.ok(!todayPlan({ minutes: 15, due: 0, fresh: 0, next, stage: 1 }).some((t) => t.key === 'new'));
});
test('今日计划：学完的课显示为完成，不把下一课标成完成', () => {
  const p = todayPlan({ minutes: 15, due: 0, fresh: 5, next: { id: 's0-01', t: '第一课', min: 6, step: 0 }, stage: 0, done: { lesson: true } });
  const l = p.find((x) => x.key === 'lesson');
  assert.equal(l.title, '第一课'); assert.equal(l.done, true);
  assert.ok(p.filter((x) => !x.done).every((x) => x.key !== 'lesson'));
});
test('下一课：从起点往后找，后面都学完了再补前面的', () => {
  const l = [{ id: 's0-01', stage: 's0' }, { id: 's1-01', stage: 's1' }, { id: 's1-02', stage: 's1' }];
  assert.equal(nextLesson(l, {}, 's1').id, 's1-01');
  assert.equal(nextLesson(l, { 's1-01': { done: 1 } }, 's1').id, 's1-02');
  assert.equal(nextLesson(l, { 's1-01': { done: 1 }, 's1-02': { done: 1 } }, 's1').id, 's0-01');
  assert.equal(nextLesson(l, Object.fromEntries(l.map((x) => [x.id, { done: 1 }])), 's0'), null);
});
test('音频命名：稳定，换声音就换文件', () => {
  assert.equal(clipPath('Hello.', 'bf_emma'), clipPath(' Hello. ', 'bf_emma'));
  assert.notEqual(clipPath('Hello.', 'bf_emma'), clipPath('Hello.', 'af_heart'));
  assert.match(clipPath('Hello.', 'bf_emma'), /^media\/s\/[0-9a-z]\/[0-9a-z]{11}\.mp3$/);
  assert.equal(new Set(Array.from({ length: 20000 }, (_, i) => hash('x' + i))).size, 20000);
  assert.deepEqual(pair('Hi.|你好。'), ['Hi.', '你好。']);
  assert.deepEqual(turn('A|Hi.|你好。'), { who: 'A', en: 'Hi.', zh: '你好。' });
  assert.deepEqual(turn('B|Hi.'), { who: 'B', en: 'Hi.', zh: '' });
  assert.ok(!speakable('go → went'));
});
