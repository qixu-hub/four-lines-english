"""单音：把 44 个英式音、46 个美式音（KK 共用）一个个做出来，放进 media/p。

用法：python tools/phonemes.py <Kokoro 模型文件夹> <临时文件夹> <输出文件夹> [us|uk] [音标…]
例子：python tools/phonemes.py ~/kokoro /tmp/work media/p uk ʒ ð     只重做英式的两个音

模型单独念一个音时，前后会多出杂音，辅音还会带上元音，所以都是合成短音节再剪：
- 元音：剪掉前面多出来的一小段。英音切在音量低谷之后，美音切在 600 毫秒附近。
- 清辅音、鼻音、l、r：取稳定的一段接长。爆破音只取爆破那一下。
- z ʒ ð 和英式 v：模型很少同时发出振动和气流，所以分别取出再叠加（voicedfric）。
- KEEP 里的 12 个美式音有人听过并认可，默认不重做；要重做就在命令里写明。
剪切点（CUT、LOOP、VF，单位毫秒）是照着 v1.0 模型量的，换模型要重新量。
"""
import os, subprocess, sys
import numpy as np, onnxruntime as ort
MODEL, WORK, OUT = sys.argv[1:4]; SR = 24000
V = {c: i for c, i in zip(' ;:,.!?—…"()', [16,1,2,3,4,5,6,9,10,11,12,13])}
V.update(a=43,b=44,c=45,d=46,e=47,f=48,h=50,i=51,j=52,k=53,l=54,m=55,n=56,o=57,p=58,q=59,r=60,s=61,t=62,u=63,v=64,w=65,x=66,y=67,z=68)
V.update({'ɑ':69,'ɐ':70,'ɒ':71,'æ':72,'ɔ':76,'ð':81,'ʤ':82,'ə':83,'ɚ':85,'ɛ':86,'ɜ':87,'ɡ':92,'ɪ':102,'ŋ':112,'θ':119,'ɹ':123,'ɾ':125,'ʃ':131,'ʧ':133,'ʊ':135,'ʌ':138,'ʒ':147,'ʔ':148,'ˈ':156,'ˌ':157,'ː':158,'ʰ':162})
class Eng:
    def __init__(s, model):
        o = ort.SessionOptions(); o.intra_op_num_threads = 4
        s.s = ort.InferenceSession(f'{model}/kokoro-v1.0.onnx', o, providers=['CPUExecutionProvider'])
        s.v = np.load(f'{model}/voices-v1.0.bin', allow_pickle=False)
        s.inp = {i.name: i.type for i in s.s.get_inputs()}; s.out = [x.name for x in s.s.get_outputs()]
    def __call__(s, ph, voice, speed=1.0, off=-1):
        t = [V[c] for c in ph]                      # 未知符号直接报错，不悄悄跳过
        n = 'input_ids' if 'input_ids' in s.inp else 'tokens'
        sp = np.array([speed], np.int32 if 'int32' in s.inp['speed'] else np.float32)
        return np.asarray(s.s.run(None, {n: np.array([[0, *t, 0]], np.int64), 'style': s.v[voice][len(t) + off].astype(np.float32).reshape(1, -1), 'speed': sp})[0]).ravel()
ENG = None
def raw(ph, sp, v):          # 合成一次就存下来
    global ENG
    f = f"{WORK}/{v}_{sp}_" + '-'.join(f'{ord(c):x}' for c in ph) + '.npy'
    if not os.path.exists(f): ENG = ENG or Eng(MODEL); np.save(f, ENG(ph, v, sp))
    return np.load(f)
def voiced(f):  # 归一化自相关峰值：接近 1 是嗓子在振动，接近 0 是纯气流
    f = f - f.mean(); e = np.dot(f, f)
    if e < 1e-7: return 0.
    c = np.correlate(f, f, 'full')[len(f)-1:]; lo, hi = SR//400, SR//90; return float(c[lo:hi].max()/c[0])
def centroid(f): m = np.abs(np.fft.rfft(f*np.hanning(len(f))))**2; q = np.fft.rfftfreq(len(f), 1/SR); return float((m*q).sum()/(m.sum()+1e-12))
def fade(x, i=.008, o=.03):
    x = x.copy(); n, m = int(SR*i), int(SR*o); m = min(m, len(x)//2); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)**1.5; return x
VO = {'us': 'af_heart', 'uk': 'bf_emma'}
def G(a):    # 5 毫秒一格：响度、嗓音、重心、高频占比
    F = np.array([a[i:i+480] for i in range(0, len(a)-720, 120)]); r = 20*np.log10(np.sqrt((F**2).mean(1))+1e-7); r -= r.max()
    vo = np.array([voiced(a[max(0, i-120):i+600]) if r[i//120] > -45 else 0 for i in range(0, len(a)-720, 120)]); ce = np.array([centroid(f) for f in F]); return r, vo, ce
def runs(ok, n):
    o, st = [], None
    for i, x in enumerate([*ok, False]):
        if x and st is None: st = i
        if not x and st is not None:
            if i-st >= n: o.append((st, i))
            st = None
    return o
def R(ph, acc, sp=.5): return raw(ph, sp, VO[acc])
def loop(a, want, tonal):
    if tonal:
        m = len(a)//2; c = a[max(0, m-480):m+480]; ac = np.correlate(c, c, 'full')[len(c)-1:]; per = 80+int(ac[80:270].argmax()); k = max(1, int(len(a)*.45)//per)*per
        st = max(range(0, max(1, len(a)-k-per), 6), key=lambda i: np.corrcoef(a[i:i+per], a[i+k:i+k+per])[0, 1]); n = per; w = np.linspace(0, 1, n); x = a[:st+k+n]; seg = a[st:st+k+n]
        while len(x) < want*SR: x = np.concatenate([x[:-n], x[-n:]*(1-w)+seg[:n]*w, seg[n:]])
    else:
        n = int(.03*SR); w = np.linspace(0, 1, n); x, f = a, True
        while len(x) < want*SR: y = a[::-1] if f else a; f = not f; x = np.concatenate([x[:-n], x[-n:]*np.sqrt(1-w)+y[:n]*np.sqrt(w), y[n:]])
    return fade(x[:int(want*SR)], .03 if not tonal else .025, .08 if not tonal else .07)
def final(c, acc):           # ʌ 后面的清辅音：元音结束之后的部分
    a = R('ˈʌ'+c, acc); r, vo, ce = G(a); v = [q for q in runs((r > -22) & (ce < 1800), 14)][-1]; end = runs((r > -40), 4)[-1][1]; i = v[1]
    if c in 'ptkʧ':
        lo = min(range(i, min(i+40, end-2)), key=lambda z: r[z]); pk = max(range(lo, end), key=lambda z: r[z]); s = next(z for z in range(lo, pk+1) if r[z] > r[pk]-14); e = max(z for z in range(pk, end) if r[z] > r[pk]-26)
        return fade(a[max(0, s*120-120):e*120+360], .003, .04), (s*5, e*5)
    pk = max(range(i, end), key=lambda z: r[z] if ce[z] > 2500 else -99); q = [z for z in runs((r > r[pk]-9) & (ce > 2500), 6) if z[0] <= pk < z[1]][0]; return loop(a[q[0]*120+240:q[1]*120-120], .34, False), (q[0]*5, q[1]*5)
def onset(a):                # 「辅音 + ʌ」里 ʌ 开始的地方
    r, vo, ce = G(a); q = [z for z in runs((r > -13) & (ce < 1500), 16)][-1]; lo = max(0, q[0]-30); return r, vo, ce, max(range(lo, q[0]+30), key=lambda z: r[min(len(r)-1, z+3)]-r[max(0, z-3)])
def head(c, acc):
    a = R(c+'ˈʌ', acc); r, vo, ce, o = onset(a)
    if c in 'bdɡ': return fade(a[int((o*5-85)*24):int((o*5+85)*24)], .01, .075), (o*5-85, o*5+85)
    if c == 'ʤ': z = [q for q in runs((ce > 2200) & (r > -36), 4) if q[1] <= o+12][-1]; return fade(a[int((z[0]*5-45)*24):int((z[1]*5+45)*24)], .012, .05), (z[0]*5-45, z[1]*5+45)
    if c == 'h': q = (o*5-95, o*5-12); return loop(a[int(q[0]*24):int(q[1]*24)], .28, False), q
    if c in 'wj':
        s = o
        while s > 0 and r[s] > -24 and vo[s] > .4: s -= 1
        return fade(a[s*120:(s+46)*120], .02, .09), (s*5, s*5+230)
    q = (o*5-145, o*5-12); return loop(a[int(q[0]*24):int(q[1]*24)], .34, True), q
def nasal(c, acc):
    a = R('ˈʌ'+c, acc); r, vo, ce = G(a); q = runs(r > -24, 14)[-1]; z = (q[1]*5-190, q[1]*5-35); return loop(a[int(z[0]*24):int(z[1]*24)], .34, True), z
H, W = 120, 480
def grid(a):
    F = np.array([a[i:i+W] for i in range(0, len(a)-W, H)]); R = np.sqrt((F**2).mean(1)); M = np.abs(np.fft.rfft(F*np.hanning(W), axis=1))**2
    q = np.fft.rfftfreq(W, 1/SR); hi = M[:, q > 2000].sum(1)/(M.sum(1)+1e-12); vo = np.array([voiced(a[max(0, i-240):i+720]) for i in range(0, len(a)-W, H)])
    b = np.array([np.log(1e-9+M[:, (q >= lo) & (q < lo*1.25+50)].sum(1)) for lo in np.geomspace(120, 9000, 22)]).T; b = b - b.mean(1, keepdims=True); return R, hi, vo, b
def mid(c, acc):             # 两个元音夹着的 l、r：离元音最远的一段
    a = R('ˈʌ'+c+'ə', acc); r, vo, ce = G(a); q = runs(r > -24, 30)[-1]; Rr, hi, v2, B = grid(a); n = len(B); t = B[q[0]+6:q[0]+16].mean(0); d = ((B-t)**2).sum(1); d = np.convolve(d, np.ones(15)/15, 'same'); L = q[1]-q[0]; c0 = max(range(q[0]+int(L*.25), q[0]+int(L*.62)), key=lambda i: d[i] if i < n else -1); z = (c0*5-58, c0*5+58)
    return loop(a[int(z[0]*24):int(z[1]*24)], .34, True), z
RMS = {**{c: .06 for c in 'sʃʧ'}, 'θ': .045, 'f': .045, 'h': .04, **{c: .05 for c in 'ptk'}, **{c: .11 for c in 'bdɡwj'}, **{c: .1 for c in 'mnŋlɹ'}, **{c: .07 for c in 'vðzʒ'}, 'ʤ': .08}
def cons(c, acc): return (final if c in 'ptkfθsʃʧ' else nasal if c in 'mnŋ' else mid if c in 'lɹ' else head)(c, acc)
def level(x, t): x = x/np.sqrt((x**2).mean())*t; return x*min(1, .9/np.abs(x).max())
VOW = {'us': 'iː ɪ e æ ɑː ɔː ʊ uː ʌ ɝː ɚ ə eɪ aɪ ɔɪ oʊ aʊ ɑːr ɔːr er ɪr ʊr'.split(), 'uk': 'iː ɪ e æ ɑː ɒ ɔː ʊ uː ʌ ɜː ə eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə'.split()}
K = 'p b t d k ɡ f v θ ð s z ʃ ʒ tʃ dʒ h m n ŋ l r w j'.split()
KEEP = 'iː æ ɝː oʊ b p s θ v m l r'.split()
CAP = {**{k: .28 for k in 'ɪ e æ ʊ ʌ ɒ'.split()}, 'ə': .19, 'ɚ': .24}
def ko(k): return {'tʃ': 'ʧ', 'dʒ': 'ʤ', 'r': 'ɹ'}.get(k) or k.replace('ɝː', 'ɜːɹ').replace('r', 'ɹ').replace('e', 'ɛ' if k not in ('eɪ', 'eə') else 'e')
def seg(ph, acc, t0, t1): return R(ph, acc)[int(t0*24):int(t1*24)]
def filt(a, lo=None, hi=None):
    m = np.fft.rfft(a, 2*len(a)); f = np.fft.rfftfreq(2*len(a), 1/SR); g = np.ones(len(f))
    if hi: g /= np.sqrt(1+(f/hi)**12)
    if lo: g /= np.sqrt(1+(lo/np.maximum(f, 1))**12)
    return np.fft.irfft(m*g)[:len(a)]
nrm = lambda x: x/np.sqrt((x**2).mean())
def voicedfric(acc, src, db, want=.34):     # 振动 + 气流，都取自同一个声音
    n, z = nasal('n', acc); q = R('ˈʌn', acc)[int(z[0]*24):int(z[1]*24)]; low = nrm(filt(loop(q, want+.1, True), None, 420))[1200:1200+int(want*SR)]
    hi = nrm(filt(loop(seg(*src), want+.1, False), 1300, None))[1200:1200+int(want*SR)]; e = np.maximum(low, 0); w = np.hanning(61); e = np.convolve(e, w/w.sum(), 'same'); hi = nrm(hi*(.65+.7*e/e.max()))
    return fade(low+hi*10**(db/20), .03, .08)
CUT = {('us','ʧ'): ('ˈʌʧ',1285,1460,.004,.05), ('us','ʤ'): ('ʤˈʌ',752,850,.004,.045), ('us','j'): ('ˈʌjə',1150,1340,.025,.1), ('us','w'): ('wˈʌ',795,985,.025,.09),
       ('uk','ʤ'): ('ʤˈʌ',552,655,.004,.045), ('uk','j'): ('ˈʌjə',845,1030,.025,.1), ('uk','w'): ('wˈʌ',535,715,.025,.09)}
LOOP = {('uk','l'): ('ˈʌlə',797,893,True,.34), ('uk','ɹ'): ('ˈʌɹə',835,905,True,.34), ('uk','h'): ('hˈʌ',572,640,False,.28)}
VF = {('us','z'): (('zˈʌ','us',868,955),-1), ('uk','z'): (('ˈʌzə','uk',835,895),-1), ('us','ʒ'): (('ˈʌʒə','us',1125,1215),-1), ('uk','ʒ'): (('ˈʌʒə','uk',845,960),-1),
      ('us','ð'): (('ˈʌθ','us',1200,1400),-11), ('uk','ð'): (('ˈʌθ','uk',838,912),-11), ('uk','v'): (('ˈʌf','uk',845,945),-9)}
def vow(acc, k):           # 前面多出来的一小段之后有个音量低谷，真正的元音从低谷后开始
    a = R('ˈ'+ko(k)+'.', acc, .7); r, vo, ce = G(a); r = np.convolve(r, np.ones(3)/3, 'same'); on = next(i for i in range(len(r)) if r[i] > -12 and ce[i] < 2400)
    lo, hi = on+12, on+46; dip = min(range(lo, hi), key=lambda i: r[i]); pk = r[dip:dip+30].max(); s = next(i for i in range(dip, dip+30) if r[i] > pk-3)
    e = s
    while e < len(r)-1 and (r[e] > -13 and ce[e] < 2600 or e < s+20): e += 1
    full = e; e = min(e, s+int(CAP.get(k, .62)/.005)); return fade(a[s*120:e*120+240], .012, .07), (on*5, dip*5, int(r[dip]), s*5, full*5)
def vus(k):                # 美音：多出来的哼声都在 600 毫秒之前
    a = R('ˈ'+ko(k)+'.', 'us', .7); r, vo, ce = G(a); s = next(i for i in range(119, 140) if r[i] > -5); e = s
    while e < len(r)-1 and (r[e] > -15 and ce[e] < 2600 or e < s+20): e += 1
    full = e; e = min(e, s+int(CAP.get(k, .62)/.005)); return fade(a[s*120:e*120+360], .012, .07), (s*5, full*5)
def make(acc, k):
    c = ko(k)
    if k in VOW[acc]:
        x, z = vow(acc, k) if acc == 'uk' else vus(k); return level(x, .13)
    if (acc, c) in CUT: ph, a, b, i, o = CUT[acc, c]; x = fade(seg(ph, acc, a, b), i, o)
    elif (acc, c) in LOOP: ph, a, b, t, w = LOOP[acc, c]; x = loop(seg(ph, acc, a, b), w, t)
    elif (acc, c) in VF: x = voicedfric(acc, *VF[acc, c])
    else: x, z = cons(c, acc)
    return level(x, RMS[c])
name = lambda k: '-'.join(f'{ord(ch):x}' for ch in k)+'.mp3'
def write(x, p): subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',p], input=(np.concatenate([np.zeros(1200), x, np.zeros(2400)])*32767).astype(np.int16).tobytes(), check=True)
if __name__ == '__main__':
    os.makedirs(WORK, exist_ok=True); accs = [a for a in sys.argv[4:] if a in VO] or list(VO); want = [a for a in sys.argv[4:] if a not in VO]
    for acc in accs:
        os.makedirs(f'{OUT}/{acc}', exist_ok=True)
        for k in want or VOW[acc] + K:
            if acc == 'us' and k in KEEP and not want: continue
            write(make(acc, k), f'{OUT}/{acc}/{name(k)}')
        print(acc, '完成')
