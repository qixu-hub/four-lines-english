import test from 'node:test';
import assert from 'node:assert/strict';
// 用最小的假浏览器环境加载存储模块
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { if (mem.__full) throw new Error('full'); mem[k] = v; } };
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, hidden: false };
const realInterval = globalThis.setInterval; globalThis.setInterval = (...a) => { const t = realInterval(...a); t.unref(); return t; };
const s = await import('../js/store.js');

test('导出再导入，数据不变', () => {
  s.update((x) => { x.onboarded = true; x.lessons = { 's0-01': { done: 1 } }; });
  const out = s.exportJson();
  s.resetAll();
  assert.equal(s.get().onboarded, false);
  assert.ok(s.importJson(out));
  assert.deepEqual(s.get().lessons, { 's0-01': { done: 1 } });
});
test('坏文件、别家的文件、更新版本的文件都拒绝，并且不动现有数据', () => {
  const before = s.exportJson();
  for (const bad of ['', '{', 'null', '[]', '123', '{"a":1}', '{"version":99}', '{"version":"1"}']) assert.equal(s.importJson(bad), false, bad);
  assert.equal(s.exportJson(), before);
});
test('缺字段或字段类型不对时用默认值补齐', () => {
  const m = s.migrate({ version: 1, cards: [], settings: { accent: 'us' }, mocks: {}, onboarded: 'yes' });
  assert.deepEqual(m.cards, {}); assert.deepEqual(m.mocks, []); assert.equal(m.onboarded, false);
  assert.equal(m.settings.accent, 'us'); assert.equal(m.settings.minutes, 15);
});
test('每天的完成标记只记一次，不影响别的字段', () => {
  s.resetAll(); s.markDone('read'); s.markDone('read');
  s.logDay((d) => { d.sec += 15; });
  assert.deepEqual(s.today(), { sec: 15, words: 0, done: { read: true } });
});
test('存储空间满了会有标记，不会崩溃', () => {
  mem.__full = true; s.resetAll(); assert.equal(s.storageBroken(), true);
  delete mem.__full; s.resetAll(); assert.equal(s.storageBroken(), false);
});
