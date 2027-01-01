// 录音与（可选的）浏览器语音识别
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
export const canRecognize = () => !!(globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition);

export const micError = (e) => ({
  NotAllowedError: '麦克风没有授权。点地址栏左边的图标，允许使用麦克风，然后再试。',
  NotFoundError: '没有找到麦克风。插上耳机或麦克风后再试。',
  NotReadableError: '麦克风被别的程序占用了。关掉它再试。',
})[e?.name] ?? (canRecord() ? '录音没能开始，请再试一次。' : '这个浏览器不能录音。换用最新版 Chrome、Edge 或 Safari，并用 localhost 或 https 地址打开。');

/** 开始录音。返回 { stop(): Promise<{url, seconds}>, cancel() }。录音只留在内存里，关掉页面就没了 */
export async function record() {
  if (!canRecord()) throw new Error('unsupported');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const rec = new MediaRecorder(stream);
  const parts = [], t0 = performance.now();
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const end = () => stream.getTracks().forEach((t) => t.stop());
  rec.start();
  return {
    stop: () => new Promise((ok) => {
      const seconds = (performance.now() - t0) / 1000;
      rec.onstop = () => { end(); ok({ url: URL.createObjectURL(new Blob(parts, { type: rec.mimeType })), seconds }); };
      rec.state === 'inactive' ? rec.onstop() : rec.stop();
    }),
    cancel: () => { try { rec.stop(); } catch { /* 已经停了 */ } end(); },
  };
}

/** 识别一句英语。由浏览器厂商的服务处理，所以默认关闭，用户主动打开才会用 */
export function recognize(lang = 'en-GB') {
  const R = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
  const r = new R();
  r.lang = lang; r.interimResults = false; r.maxAlternatives = 1; r.continuous = true;
  let text = '';
  const done = new Promise((ok, fail) => {
    r.onresult = (e) => { text = [...e.results].map((x) => x[0].transcript).join(' '); };
    r.onerror = (e) => fail(new Error(e.error));
    r.onend = () => ok(text);
  });
  done.catch(() => {});
  r.start();
  return { done, stop: () => r.stop() };
}
