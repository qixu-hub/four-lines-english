"""用 Kokoro-82M（Apache-2.0）离线合成句子音频。
用法：python synth.py 任务清单.json 模型目录 项目根目录
可以随时中断，重新运行 collect-audio.mjs 后会从剩下的部分继续。"""
import json, os, re, subprocess, sys, time
import numpy as np
import onnxruntime as ort
if hasattr(ort, "preload_dlls"):
    ort.preload_dlls()
from kokoro_onnx import Kokoro

jobs, model, root = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
sess = ort.InferenceSession(f"{model}/kokoro-v1.0.onnx", providers=[("CUDAExecutionProvider", {"arena_extend_strategy": "kSameAsRequested"}), "CPUExecutionProvider"])
k = Kokoro.from_session(sess, f"{model}/voices-v1.0.bin")
t0, secs, failed = time.time(), 0.0, []
def pieces(text, size=110):
    """长段落按句切开，显存小的显卡也放得下；切点本来就是句末停顿"""
    out = []
    for s in re.split(r"(?<=[.!?])\s+(?=[A-Z\"'])", text):
        if out and len(out[-1]) + len(s) < size: out[-1] += " " + s
        else: out.append(s)
    return out
def speak(j):
    parts = []
    for p in pieces(j["text"]):
        a, sr = k.create(p, voice=j["voice"], speed=j["speed"], lang=j["lang"])
        parts += [a.astype(np.float32).squeeze(), np.zeros(int(sr * .22), np.float32)]
    return np.concatenate(parts[:-1]), sr
for i, j in enumerate(jobs):
    out = os.path.join(root, j["f"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        if j.get("ph"):
            a, sr = k.create(j["ph"], voice=j["voice"], speed=j["speed"], lang=j["lang"], is_phonemes=True)
        else:
            a, sr = speak(j)
        a = np.concatenate([np.zeros(int(sr * .06), np.float32), a.astype(np.float32).squeeze(), np.zeros(int(sr * .15), np.float32)])
        peak = float(np.abs(a).max())
        if peak < 0.01:
            raise ValueError("静音")
        pcm = (a / peak * 0.85 * 32767).astype(np.int16).tobytes()
        tmp = out + ".tmp"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-", "-b:a", "48k", "-f", "mp3", tmp], input=pcm, check=True)
        os.replace(tmp, out)
        secs += len(a) / sr
    except Exception as e:  # 单句失败不影响其他句子，最后统一报告
        failed.append((j["text"][:60], str(e)[:120]))
    if i % 200 == 199:
        print(f"{i + 1}/{len(jobs)}  {secs / 60:.1f} 分钟音频  用时 {(time.time() - t0) / 60:.1f} 分钟", flush=True)
print(f"完成 {len(jobs) - len(failed)}，失败 {len(failed)}，共 {secs / 60:.1f} 分钟音频，用时 {(time.time() - t0) / 60:.1f} 分钟")
for f in failed[:20]:
    print("失败：", *f)
