// 句子音频的命名规则。浏览器和 tools/ 里的脚本共用，两边必须一致。

/** 短而稳定的字符串哈希（cyrb53） */
export function hash(str) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}

export const NARRATOR = { uk: 'bf_emma', us: 'af_heart' };
const PAIRS = [['bf_emma', 'bm_george'], ['af_heart', 'am_michael']]; // 英音一组，美音一组，交替出现
const MALE_FIRST = new Set(['s0-02', 's0-03']);

/** 对话两位说话人的声音：按课程编号在英音和美音之间交替 */
export function talkVoices(id) {
  const n = [...id].reduce((s, c) => s + c.charCodeAt(0), 0);
  const [f, m] = PAIRS[n % 2];
  return MALE_FIRST.has(id) ? { A: m, B: f } : { A: f, B: m };
}

const READERS = ['bf_emma', 'bm_george', 'af_heart', 'am_michael'];
export const readingVoice = (i) => READERS[i % READERS.length];
export const EXAMINER = 'bm_george';

/** 「英文|中文」或「A|英文|中文」拆开 */
export const pair = (s) => { const i = s.indexOf('|'); return [s.slice(0, i), s.slice(i + 1)]; };
export const turn = (s) => { const [who, rest] = pair(s); const [en, zh] = rest.includes('|') ? pair(rest) : [rest, '']; return { who, en, zh }; };

/** 含有箭头、填空线或中文的示例不适合朗读 */
export const speakable = (en) => !/[_→=\u4e00-\u9fff]|Text:/.test(en);

export const clipName = (text, voice) => hash(`${voice}|${text.trim()}`);
/** 文件分到 36 个子文件夹，避免一个文件夹里堆几千个 */
export const clipPath = (text, voice) => { const n = clipName(text, voice); return `media/s/${n.slice(-1)}/${n}.mp3`; };
