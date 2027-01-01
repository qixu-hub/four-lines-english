"""把 Word Atlas 词库和 ECDICT 词典整理成网站用的数据。
用法：python build_data.py word-atlas.json ecdict.csv 项目根目录"""
import csv, json, os, re, subprocess, sys
from wordfreq import zipf_frequency
atlas = json.load(open(sys.argv[1], encoding="utf8"))
root = sys.argv[3]
LV = ["A1", "A2", "B1", "B2", "C1", "C2"]
topics = sorted({x["topic"] for x in atlas})
starter = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import s from '{root}/content/starter-words.js'; console.log(JSON.stringify(s))"], capture_output=True, text=True, check=True).stdout)
have = {x["w"].lower() for x in atlas}
# 冒犯、罕见或拼写存疑的词条仍可查到，但不会主动推给学习者
HIDE = re.compile("冒犯|侮辱|贬|性侵|粗俗|罕见|罕用|拼写有误")
atlas.sort(key=lambda x: (LV.index(x["cefr"]), -zipf_frequency(x["w"], "en")))
words, detail = [], []
for w, ipa, pos, zh, ex, exzh, *us in starter:
    if w.lower() in have: continue
    words.append(["~" + w.replace(" ", "-"), w, 0, topics.index("daily"), zh, ipa.strip("/"), (us[0] if us else ipa).strip("/"), pos, 0])
    detail.append({"s": [[pos, zh, ""]], "x": [[ex, exzh]], "c": [], "f": [], "y": [], "a": [], "t": ""})
for x in atlas:
    s = x["senses"][0]
    words.append([x["id"], x["w"], LV.index(x["cefr"]), topics.index(x["topic"]), s["zh"], x["uk"].strip("/"), x["us"].strip("/"), s["pos"], 1 if HIDE.search(x["note"]) else 0])
    detail.append({"s": [[q["pos"], q["zh"], q["en"]] for q in x["senses"]], "x": [[e["en"], e["zh"]] for e in x["ex"]], "c": x["col"], "f": x["fam"], "y": x["syn"], "a": x["ant"], "t": x["tip"]})
os.makedirs(f"{root}/data/words", exist_ok=True)
dump = lambda o, p: open(f"{root}/data/{p}", "w", encoding="utf8").write(json.dumps(o, ensure_ascii=False, separators=(",", ":")))
dump({"topics": topics, "words": words}, "words-index.json")
N = 200
for i in range(0, len(detail), N): dump(detail[i:i + N], f"words/{i // N}.json")
known = {w[1].lower() for w in words}
# 点词翻译用的补充词典：常用词 + 课文里出现过的词，外加词形变化
text = " ".join(open(os.path.join(root, "content", f), encoding="utf8").read() for f in sorted(os.listdir(f"{root}/content")) if f.endswith(".js"))
used = {t.lower() for t in re.findall(r"[A-Za-z]+(?:'[a-z]+)?", text)}
extra, forms, rows = {}, {}, {}
for r in csv.DictReader(open(sys.argv[2], encoding="utf8", newline="")):
    w = r["word"]
    if not re.fullmatch(r"[A-Za-z][a-z'-]*", w) or not r["translation"]: continue
    lw = w.lower()
    frq = int(r["frq"] or 0) or int(r["bnc"] or 0)
    if lw in known or lw in used or 0 < frq <= 15000:
        if lw in rows and not w.islower(): continue
        rows[lw] = r
for lw, r in rows.items():
    ex = dict(p.split(":", 1) for p in r["exchange"].split("/") if ":" in p)
    lemma = ex.get("0", "").lower()
    if lemma and lemma != lw and (lemma in known or lemma in rows) and lw not in known:
        forms[lw] = lemma; continue
    for key, f in ex.items():
        if key in "pdi3rts" and f.lower() != lw and f.lower() not in known: forms.setdefault(f.lower(), lw)
    if lw not in known:
        lines = [l.strip() for l in r["translation"].replace("\\n", "\n").split("\n") if l.strip() and not l.startswith("[")]
        if lines: extra[lw] = [r["phonetic"], "；".join(lines[:2])[:60]]
dump({"extra": extra, "forms": {k: v for k, v in forms.items() if k not in extra}}, "dict.json")
miss = sorted(t for t in used if t not in known and t not in extra and t not in forms and len(t) > 2)
print("词条", len(words), "补充", len(extra), "变形", len(forms), "课文中查不到", len(miss), miss[:60])
