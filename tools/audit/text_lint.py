#!/usr/bin/env python3
"""Launch audit (text-story): read the distinct string table and list mechanical slips.
python3 tools/audit/text_lint.py  -> docs/audit/2026-12-13/text-story/lint_*.tsv and counts on stdout."""
import csv, os, re, sys
from collections import Counter, defaultdict
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(ROOT, "docs/audit/2026-12-13/text-story")
rows = [r for r in csv.DictReader(open(os.path.join(D, "strings_distinct.tsv"), encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE)
        if r["kind"] in ("code", "data", "title")]
def out(name, items, head):
    with open(os.path.join(D, f"lint_{name}.tsv"), "w", encoding="utf-8") as fh:
        fh.write(head + "\n")
        for it in items: fh.write("\t".join(str(x) for x in it) + "\n")
    print(f"{name}: {len(items)}")

# 1 doubled words
dbl = []
for r in rows:
    for m in re.finditer(r"\b([A-Za-z]+)\s+\1\b", r["text"], re.I):
        if m.group(1).lower() in ("ha", "no", "go", "very", "had", "that", "tick", "knock", "bye", "far", "on", "more", "out"): continue
        dbl.append((r["first_where"], m.group(0), r["text"][:160]))
out("doubled", dbl, "where\tdoubled\ttext")

# 2 British / American pairs: count each spelling across shown strings
PAIRS = [("armour", "armor"), ("colour", "color"), ("centre", "center"), ("defence", "defense"), ("grey", "gray"),
         ("honour", "honor"), ("favour", "favor"), ("metre", "meter"), ("smoulder", "smolder"), ("sabre", "saber"),
         ("theatre", "theater"), ("vigour", "vigor"), ("valour", "valor"), ("splendour", "splendor"), ("harbour", "harbor"),
         ("odour", "odor"), ("rumour", "rumor"), ("labour", "labor"), ("ardour", "ardor"), ("clamour", "clamor"),
         ("travelled", "traveled"), ("travelling", "traveling"), ("levelled", "leveled"), ("cancelled", "canceled"),
         ("fuelled", "fueled"), ("jewellery", "jewelry"), ("plough", "plow"), ("sceptre", "scepter"), ("spectre", "specter"),
         ("mould", "mold"), ("ise", "ize"), ("practise", "practice"), ("towards", "toward"), ("amongst", "among"),
         ("whilst", "while"), ("learnt", "learned"), ("burnt", "burned"), ("dreamt", "dreamed"), ("spelt", "spelled"),
         ("knelt", "kneeled"), ("leapt", "leaped"), ("spilt", "spilled"), ("axe", "ax"), ("catalogue", "catalog"),
         ("dialogue", "dialog"), ("glamour", "glamor"), ("tumour", "tumor"), ("sombre", "somber"), ("fibre", "fiber"),
         ("lustre", "luster"), ("manoeuvre", "maneuver"), ("ageing", "aging"), ("woollen", "woolen"), ("draught", "draft")]
uk = []
for a, b in PAIRS:
    if a == "ise":
        ra, rb = r"\b\w{3,}is(e|ed|es|ing|ation)\b", r"\b\w{3,}iz(e|ed|es|ing|ation)\b"
    else:
        ra, rb = rf"\b{a}\w*", rf"\b{b}(s|ed|ing|ly|er|ers|y)?\b"
    ca = [r for r in rows if re.search(ra, r["text"], re.I)]
    cb = [r for r in rows if re.search(rb, r["text"], re.I)]
    if ca or cb:
        uk.append((a, len(ca), b, len(cb), "; ".join(sorted({m.group(0) for r in ca for m in re.finditer(ra, r['text'], re.I)}))[:200],
                   "; ".join(sorted({m.group(0) for r in cb for m in re.finditer(rb, r['text'], re.I)}))[:200],
                   " | ".join(r["first_where"] for r in (cb if len(ca) >= len(cb) else ca)[:12])))
out("spelling_pairs", uk, "british\tn\tamerican\tn\tbritish_forms\tamerican_forms\twhere_the_fewer")

# 3 leftovers: keyboard / mouse / browser words, old names, stand-ins
LEFT = [r"\bclick(ed|ing|s)?\b", r"\bright[- ]click", r"\bleft[- ]click", r"\bmouse\b", r"\bkeyboard\b", r"\bpress(es|ed|ing)?\b",
        r"\b(Tab|Esc|Escape|Enter|Shift|Space|Ctrl|WASD|Spacebar)\b", r"\bkey\s*[A-Z]\b", r"\[[A-Z]\]", r"\bbrowser\b", r"\bweb\b",
        r"working title", r"Swamp Colossus", r"\bColossus\b", r"\bTODO\b", r"\bFIXME\b", r"\bXXX\b", r"lorem", r"placeholder",
        r"stand-?in", r"\btest(ing)?\b", r"\bdebug\b", r"\bdev\b", r"\bcheat", r"\bswitch(es)? (on|off)\b", r"\bv\d+\.\d+", r"\bTypeScript\b",
        r"\bGodot\b", r"\bClaude\b", r"\bPlay\.html\b", r"\btap\b", r"\bE\b(?= to)", r"\bI\b(?= for)", r"\bdummy\b", r"\bfake\b", r"\?\?\?"]
lo = []
for r in rows:
    for p in LEFT:
        m = re.search(p, r["text"], re.I if p[0] != "\\" or "Tab" not in p else 0)
        if m: lo.append((p, r["kind"], r["first_where"], m.group(0), r["text"][:200]))
out("leftovers", lo, "pattern\tkind\twhere\tmatch\ttext")

# 4 terms: one thing, several names; number styles
TERMS = {"Smoke/Smoked/Smoking": r"\bSmok(e|ed|ing)\b", "Flame/Fire": r"\b(Flame|Fire)\b", "rune/word": r"\b(runes?|words?)\b",
         "floor/level/depth": r"\b(floors?|levels?|depths?|dungeons?)\b", "Barrier/shield": r"\b(Barrier|barrier|shield|Shield)\b",
         "AOE/area/size": r"\b(AOE|AoE|area|Area|size)\b", "Stagger/stun": r"\b(Stagger(ed)?|stun(s|ned)?|Stun(ned)?)\b",
         "Chill/slow": r"\b(Chill(ed)?|chill(ed)?)\b", "Bound/Bind/held": r"\b(Bound|Bind|held|Held)\b",
         "Blind/Blinded": r"\b(Blind(ed|s)?|blind(ed|s)?)\b", "Lexicon": r"\bLexicon\b", "critical/crit": r"\b(crit|crits|critical|Critical)\b",
         "seconds/s": r"\d s\b|\d(\.\d)?s\b|\bseconds?\b", "percent": r"\d%|\bpercent\b|\b0\.\d+\b"}
tm = []
for name, p in TERMS.items():
    c = Counter()
    for r in rows:
        for m in re.finditer(p, r["text"]): c[m.group(0)] += 1
    tm.append((name, "; ".join(f"{k}={v}" for k, v in c.most_common(30))))
out("terms", tm, "term\tforms (count of strings' uses)")

# 5 rare words: every word in shown strings used in at most 2 distinct strings (to read for typos by eye)
wc = Counter(); first = {}
for r in rows:
    for w in set(re.findall(r"[A-Za-z][a-z']{2,}", r["text"])):
        wc[w.lower()] += 1; first.setdefault(w.lower(), (r["first_where"], r["text"][:140]))
rare = sorted((w, c, *first[w]) for w, c in wc.items() if c <= 2)
out("rare_words", rare, "word\tstrings\tfirst_where\ttext")
