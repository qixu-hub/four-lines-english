// 播放声音：优先用站内录音，没有录音时才用浏览器自带的朗读
import { clipPath, NARRATOR } from './lib/clip.js';
import { get, poke } from './store.js';
import { useState, useEffect } from './vendor/preact-htm.js';

const el = new Audio();
el.preload = 'auto';
let token = 0, current = null;
const subs = new Set();
const setCurrent = (k) => { current = k; subs.forEach((f) => f(k)); };

/** 正在播放哪一条，用于按钮高亮 */
export function usePlaying() {
  const [k, set] = useState(current);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return k;
}
export function stop() {
  token++;
  el.pause();
  globalThis.speechSynthesis?.cancel();
  setCurrent(null);
}

const playFile = (src, rate, my) => new Promise((ok, fail) => {
  el.onended = ok;
  el.onerror = () => fail(new Error('audio'));
  el.onpause = () => { if (my !== token) ok(); };
  el.src = src;
  el.playbackRate = el.defaultPlaybackRate = rate;
  el.preservesPitch = true;
  el.play().catch((e) => (my !== token ? ok() : fail(e)));
});
const speak = (text, rate) => new Promise((ok, fail) => {
  const synth = globalThis.speechSynthesis;
  if (!synth) return fail(new Error('no-tts'));
  const u = new SpeechSynthesisUtterance(text);
  const lang = get().settings.accent === 'us' ? 'en-US' : 'en-GB';
  const all = synth.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('en'));
  u.voice = all.find((v) => v.lang.replace('_', '-') === lang) ?? all[0] ?? null;
  u.lang = lang; u.rate = rate;
  let started = false;
  u.onstart = () => { started = true; };
  u.onend = ok; u.onerror = () => fail(new Error('tts'));
  synth.speak(u);
  setTimeout(() => { if (!started) { synth.cancel(); fail(new Error('tts-timeout')); } }, 2500); // 有些系统没有装语音，会一直没反应
});

/**
 * 播放一句。key 用来标记是哪个按钮在播；only 表示只能用录音，不让浏览器朗读代替（单个音标它读不对）。
 * @returns {Promise<boolean>} 是否完整播完
 */
export async function say(text, { voice, rate, key = text, file, quiet, only } = {}) {
  stop();
  const my = token;
  const r = rate ?? (get().settings.slow ? 0.8 : 1);
  setCurrent(key); poke();
  try {
    await playFile(file ?? clipPath(text, voice ?? NARRATOR[get().settings.accent]), r, my);
  } catch (e) {
    if (my !== token) return false;
    if (e?.name === 'NotAllowedError') { setCurrent(null); return false; } // 浏览器要求先点一下才能出声
    try { if (only) throw e; await speak(text, r * 0.9); } catch { if (my === token) { setCurrent(null); if (!quiet) dispatchEvent(new CustomEvent('notice', { detail: '这段声音没能播放。请检查网络或系统音量，再点一次。' })); } return false; }
  }
  if (my !== token) return false;
  setCurrent(null);
  return true;
}
/** 连续播放多句；opts.onStep(i) 每句开始时调用 */
export async function sayAll(items, { gap = 350, onStep, rate } = {}) {
  for (let i = 0; i < items.length; i++) {
    onStep?.(i);
    const ok = await say(items[i].text, { ...items[i], rate });
    if (!ok) return false;
    const my = token;
    await new Promise((r) => setTimeout(r, gap));
    if (my !== token) return false;
  }
  return true;
}
/** 词库里的词有现成录音，直接用文件 */
export const wordClip = (w, accent = get().settings.accent) => (w.id.startsWith('~') ? { voice: NARRATOR[accent] } : { file: `media/atlas/${accent}/${w.id}.mp3` });
export const sayWord = (w, { accent, ...opts } = {}) => say(w.w, { ...wordClip(w, accent), ...opts });
export const sayExample = (w, text) => w.id.startsWith('~') ? say(text) : say(text, { file: `media/atlas/ex/${w.id}.mp3` });
