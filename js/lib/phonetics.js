// 三种音标写法：英式国际音标 uk、美式国际音标 us、KK 音标 kk（只记美音）。
// 词库里存的是前两种；KK 由美式国际音标换算出来。

/** 从设置得出正在用哪一套。KK 只能记美音，所以选了英式发音就不会用 KK */
export const sysOf = ({ accent, phon }) => (accent === 'uk' ? 'uk' : phon === 'kk' ? 'kk' : 'us');
export const settingsFor = (sys) => ({ accent: sys === 'uk' ? 'uk' : 'us', phon: sys === 'kk' ? 'kk' : 'ipa' });

const VOWEL = '[aeiouæɑɒɔəɛɜɝɪʊʌ]';
/** 美式国际音标 → KK */
export const toKK = (us) => us
  .replace(/[.\u032C]/g, '')
  .replace(/ɜː?r|ɝː?/g, 'ɝ')
  .replace(new RegExp(`ər(?!${VOWEL})`, 'g'), 'ɚ') // camera 里 ə 和 r 分属两个音节，不合并
  .replace(/ɒ/g, 'ɑ').replace(/ː/g, '')
  .replace(/e(?!ɪ)/g, 'ɛ').replace(/eɪ/g, 'e').replace(/oʊ/g, 'o');

const US = { ɒ: 'ɑː', əʊ: 'oʊ', ɜː: 'ɝː', ɪə: 'ɪr', eə: 'er', ʊə: 'ʊr' };
/** 单个英式音标在美音里对应的音。只适合单个音，不适合整个词 */
export const toUS = (uk) => uk.replace(/əʊ|ɜː|ɪə|eə|ʊə|ɒ/g, (m) => US[m]);

/** 一个音的符号，不带括号。us 可以另外指定，比如 car 里的 a：英式 ɑː，美式 ɑːr */
export const sym = (sys, uk, us = toUS(uk)) => (sys === 'uk' ? uk : sys === 'us' ? us : toKK(us));
/** 加上括号：国际音标用斜线，KK 用方括号。有两种读音的词存成「juːz/, /juːs」，逐段处理 */
export const wrap = (sys, s) => s.split('/').map((x, i) => (i % 2 ? x : sys === 'kk' ? `[${x}]` : `/${x}/`)).join('');
export const show = (sys, uk, us) => wrap(sys, sym(sys, uk, us));
/** 单独一个音的录音。k 是英式表或美式表里的符号；KK 和美式共用。文件名用字符编码，任何系统都认得 */
export const soundPath = (sys, k) => `media/p/${sys === 'uk' ? 'uk' : 'us'}/${[...k].map((c) => c.codePointAt(0).toString(16)).join('-')}.mp3`;
/** 词库里的词 */
export const showWord = (sys, w) => show(sys, w.uk, w.us);

/** 课文说明里的音标。写成 /英/ 或 /英~美/；前面注明了英式、美式的，按注明的来 */
export const inText = (sys, t) => t.replace(/(英式|美式)?(读? ?)\/([^/\s]+)\//g, (all, which, mid, body, at) => {
  if (/[A-Za-z]/.test((!mid && t[at - 1]) || '') || /[A-Za-z]/.test(t[at + all.length] ?? '')) return all; // T/F/NG 这类写法不是音标
  const [uk, us] = body.split('~');
  if (which === '英式') return `${which}${mid}/${uk}/`;
  if (which === '美式') return `${which}${mid}${wrap(sys === 'kk' ? 'kk' : 'us', sys === 'kk' ? toKK(uk) : uk)}`;
  return `${mid}${show(sys, uk, us)}`;
});

/** 拆成一个个音，用来核对「这个词里真的有这个音」 */
export const tokens = (ipa) => ipa.match(/tʃ|dʒ|eɪ|aɪ|ɔɪ|aʊ|oʊ|əʊ|ɪə|eə|ʊə|[iuɑɔɜɝ]ː|[^ˈˌ.\s()\u032C]/gu) ?? [];
export const hasSound = (word, sound) => { const w = tokens(word), s = tokens(sound); return w.some((_, i) => s.every((x, j) => w[i + j] === x)); };
