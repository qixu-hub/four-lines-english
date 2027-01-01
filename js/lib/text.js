// 文本比较：判断填空、听写和跟读
const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 15: 'fifteen', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty' };
const LONG = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'can not', cannot: 'can not', "won't": 'will not', "couldn't": 'could not', "shouldn't": 'should not', "haven't": 'have not', "hasn't": 'has not', "i've": 'i have', "we've": 'we have', "you've": 'you have', "i'll": 'i will', "we'll": 'we will', "you'll": 'you will', "it'll": 'it will', "let's": 'let us', "i'd": 'i would', "mustn't": 'must not', "wouldn't": 'would not', "weren't": 'were not' };

export const words = (s) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean);
const canon = (w) => (NUM[w] ? NUM[w] : LONG[w] ?? w).split(' ');

/** 大小写、标点、空格不算错 */
export const sameText = (a, b) => { const f = (s) => words(s).flatMap(canon).join(' '); return f(a) === f(b); };
export const accepts = (input, answer) => { const t = input.trim(); return !!t && (Array.isArray(answer) ? answer : [answer]).some((a) => sameText(t, a)); };

/**
 * 逐词对齐。返回目标句每个词是否说到 / 写对，以及多出来的词。
 * 用最长公共子序列，漏一个词不会让后面全部算错。
 */
export function compare(target, got) {
  const T = target.trim().split(/\s+/).map((raw) => ({ raw, key: words(raw).flatMap(canon) })).filter((t) => t.key.length);
  const a = T.flatMap((t, i) => t.key.map((k) => ({ k, i })));
  const b = words(got).flatMap(canon);
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i].k === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Set(), used = new Set();
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i].k === b[j]) { hit.add(i); used.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const out = T.map((t, i) => ({ w: t.raw, ok: a.every((x, n) => x.i !== i || hit.has(n)) }));
  return { words: out, extra: b.filter((_, j) => !used.has(j)), score: out.length ? Math.round((out.filter((x) => x.ok).length / out.length) * 100) : 0 };
}

/** 把句子打乱成词块；保证顺序和原句不同 */
export function shuffleTokens(sentence, rand = Math.random) {
  const t = sentence.split(/\s+/);
  const idx = t.map((_, i) => i);
  for (let k = 0; k < 8; k++) {
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    if (idx.some((v, i) => t[v] !== t[i])) break;
  }
  return idx.map((i) => ({ i, t: t[i] }));
}
export const shuffle = (arr, rand = Math.random) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const countWords = (s) => (s.match(/[A-Za-z0-9]+(?:['’.,-][A-Za-z0-9]+)*/g) ?? []).length;
