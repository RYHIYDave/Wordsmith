#!/usr/bin/env python3
"""Launch audit (text-story): every number on every melded / ranked word's card against the numbers the game keeps for it.
python3 tools/audit/meld_numbers.py [class_melds.json]  -> docs/audit/2026-12-13/text-story/meld_numbers.tsv
A number on a card is 'found' if it is (as written, x100 as a share, (x-1)x100 as a multiplier, or (1-x)x100) one of: the meld's
own tune numbers (melds52.json tune / class_melds.json tune / words.json melds tune), the numbers on its two parts' own cards, or a
number on a line of a rules script that names the meld. Not found = to be read by hand (it may still be right: a sum or a constant
kept elsewhere)."""
import json, os, re, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "godot/assets/words")
W = json.load(open(os.path.join(A, "words.json")))
M = json.load(open(os.path.join(A, "melds52.json")))
CW = json.load(open(os.path.join(A, "class_words.json")))
CM = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {"words": {}, "tune": {}, "of": {}}
words = dict(W["words"]); words.update(CW["words"])
for k, v in M["words"].items(): words[k] = dict(v)
for k, v in M.get("redo", {}).items():
    if k in words: words[k].update(v)
for k, v in M.get("onrushQuick", {}).items(): words[k].update(v)
for k, v in CM["words"].items(): words[k] = v
of = {}; of.update(W["melds"].get("of", {})); of.update(M["of"]); of.update(CM.get("of", {}))
rank_of = {}; rank_of.update({k: [v["word"]] for k, v in M.get("rankOf", {}).items()})
tune = {}; tune.update(W.get("foe", {}).get("tune", {}))
for k, v in W.get("foe", {}).get("tune", {}).items(): tune[k] = {"foe": v}
tune.update(W["melds"].get("tune", {}) if isinstance(W["melds"].get("tune"), dict) else {}); tune.update(M["tune"]); tune.update(CM.get("tune", {}))
src = ""
for p in glob.glob(os.path.join(ROOT, "godot/scripts/**/*.gd"), recursive=True):
    b = os.path.basename(p)
    if b.startswith(("check_", "film_", "fx_")): continue
    src += open(p, encoding="utf-8").read() + "\n"
lines = src.split("\n")
NUM = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)")
def nums(o, acc):
    if isinstance(o, dict):
        for v in o.values(): nums(v, acc)
    elif isinstance(o, list):
        for v in o: nums(v, acc)
    elif isinstance(o, (int, float)) and not isinstance(o, bool):
        x = float(o)
        for y in (x, x * 100, (x - 1) * 100, (1 - x) * 100, 1 / x if x else 0, x * 10):
            acc.add(round(y, 2))
    elif isinstance(o, str):
        for m in NUM.finditer(o): nums(float(m.group(1)), acc)
    return acc
def textnums(t): return [float(m.group(1)) for m in NUM.finditer(t or "")]
out = []; tot = 0; bad = 0
for id, w in sorted(words.items()):
    if w.get("kind") not in ("meld", "rank"): continue
    pool = nums(tune.get(id, {}), set())
    for k2 in (id,):
        if k2 in W.get("foe", {}).get("tune", {}): nums(W["foe"]["tune"][k2], pool)
    base = id[:-1] if id.endswith("2") and id[:-1] in words else None
    for p in of.get(id, []) + rank_of.get(id, []) + ([base] if base else []):
        if p in words:
            for f in ("frontText", "behindText", "monsterText"):
                nums(words[p].get(f, ""), pool)
                for n in textnums(words[p].get(f, "")): nums(n * 1.5, pool); nums(n * 1.5 / 100, pool)
    for l in lines:
        if re.search(rf'\b{id}\b', l):
            for m in NUM.finditer(l.split("#")[0]): nums(float(m.group(1)), pool)
    for f in ("frontText", "behindText", "monsterText"):
        for n in textnums(w.get(f)):
            tot += 1
            if round(n, 2) not in pool and n not in (1, 2, 0):
                bad += 1; out.append((id, f, n, w.get(f)))
with open(os.path.join(ROOT, "docs/audit/2026-12-13/text-story/meld_numbers.tsv"), "w") as fh:
    fh.write("meld\tside\tnumber not found\ttext\n")
    for r in out: fh.write("\t".join(str(x) for x in r) + "\n")
n_melds = sum(1 for w in words.values() if w.get("kind") in ("meld", "rank"))
print(f"{n_melds} melded/ranked words; {tot} numbers on their cards; {bad} not found among their own numbers; {len({r[0] for r in out})} words")
