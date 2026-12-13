#!/usr/bin/env python3
"""Launch audit, 13 Dec 2026 (text-story): gather every string the Godot game can show.

Run from the repository root:  python3 tools/audit/text_strings.py [outdir]
Writes <outdir>/strings.tsv (kind, source, where, text) and prints counts.
Code strings: every "..." literal in godot/scripts/**/*.gd outside comments, except in the check/film/fake/ci
scripts (the game's own tests and tools); print()/push_* lines are kept as kind 'dev' (never on screen).
Data strings: every string value in the JSON under godot/assets that reads as words (a space, or a capital and 3+
letters), skipping the big geometry files (layout, monsters, looks, heroes, colossus, packs).
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = os.path.join(ROOT, "godot")
out = [a for a in sys.argv[1:] if not a.startswith("--")][0] if [a for a in sys.argv[1:] if not a.startswith("--")] else os.path.join(ROOT, "docs/audit/2026-12-13/text-story")
os.makedirs(out, exist_ok=True)

SKIP_SCRIPT = re.compile(r"^(check_|film_|fake_|ci_)")
STR = re.compile(r'"((?:[^"\\\n]|\\.)*)"')
WORDY = re.compile(r"[A-Za-z]{2,}")

def wordy(s):
    if not WORDY.search(s): return False
    if re.fullmatch(r"#?[0-9a-fA-F]{3,8}", s): return False
    if re.fullmatch(r"(res|user)://.*", s) or re.fullmatch(r"[\w./-]+\.(png|json|mp3|ogg|wav|gd|tscn|tres|ttf|svg|txt)", s): return False
    if " " in s.strip(): return True
    # one token: keep only if it reads like a shown word (Capitalised or ALL CAPS, 3+ letters)
    return bool(re.fullmatch(r"[A-Z][A-Za-z'’\-]{2,}[!.?:]?|[A-Z][A-Z '’\-]{2,}", s))

def kind_of_script(rel, line):
    l = line.strip()
    if re.match(r"(print|prints|printerr|push_warning|push_error|assert)\b", l) or "print(" in l: return "dev"
    if re.search(r"\b(load|preload|has_method|call|connect|get_node|emit_signal|is_action|play_sfx|sfx|Sfx\.)\(", l): return "code-id"
    if re.search(r"(TITLE|title\.gd)", rel): return "title"
    return "code"

def strip_comment(line):
    # drop a trailing # comment that is outside any string
    q = False; esc = False
    for i, c in enumerate(line):
        if esc: esc = False; continue
        if c == "\\": esc = True; continue
        if c == '"': q = not q
        if c == "#" and not q: return line[:i]
    return line

rows = []
for dp, dn, fn in os.walk(os.path.join(G, "scripts")):
    for f in sorted(fn):
        if not f.endswith(".gd") or SKIP_SCRIPT.match(f): continue
        p = os.path.join(dp, f); rel = os.path.relpath(p, ROOT)
        with open(p, encoding="utf-8") as fh:
            for n, line in enumerate(fh, 1):
                code = strip_comment(line)
                for m in STR.finditer(code):
                    s = m.group(1)
                    if wordy(s.replace("\\n", " ")):
                        rows.append((kind_of_script(rel, code), "code", f"{rel}:{n}", s))

BIG = re.compile(r"(layout|monsters|looks|place|holds|walkways|colossus|wsboss|moth|ground|land|altar_room|gate|pics|splash)\.json$")
def walk(o, path, rel):
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, f"{path}.{k}" if path else k, rel)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, f"{path}[{i}]", rel)
    elif isinstance(o, str) and wordy(o.replace("\n", " ")):
        k = "data-note" if re.search(r"(^|\.)(_|_note|_notes|note|notes|why|src|source)($|\.|\[)", path) else "data"
        rows.append((k, "data", f"{rel}#{path}", o))

for dp, dn, fn in os.walk(os.path.join(G, "assets")):
    for f in sorted(fn):
        if not f.endswith(".json") or BIG.search(f) or "/looks" in dp or f.endswith("_tops.json"): continue
        p = os.path.join(dp, f); rel = os.path.relpath(p, ROOT)
        if os.path.getsize(p) > (8_000_000 if "/loot/" in p else 3_000_000): continue
        try: o = json.load(open(p, encoding="utf-8"))
        except Exception as e: rows.append(("error", "data", rel, f"unreadable: {e}")); continue
        walk(o, "", rel)

FULL = "--full" in sys.argv
with open(os.path.join(out, "strings.tsv") if FULL else os.devnull, "w", encoding="utf-8") as fh:
    fh.write("kind\tsource\twhere\ttext\n")
    for r in rows:
        fh.write("\t".join(x.replace("\t", " ").replace("\n", "\\n") for x in r) + "\n")
from collections import Counter, OrderedDict
# distinct texts: loot rolls and repeats collapsed; numbers shown as # so "+12 Max Mana" and "+9 Max Mana" are one line
dist = OrderedDict()
for k, src, where, t in rows:
    key = (k, re.sub(r"\d+(\.\d+)?", "#", t) if "/loot/" in where else t)
    if key not in dist: dist[key] = [where, 0]
    dist[key][1] += 1
with open(os.path.join(out, "strings_distinct.tsv"), "w", encoding="utf-8") as fh:
    fh.write("kind\tcount\tfirst_where\ttext\n")
    for (k, t), (w, c) in dist.items():
        fh.write(f"{k}\t{c}\t{w}\t{t.replace(chr(9),' ').replace(chr(10),'\\n')}\n")
print(len(dist), "distinct;", end=" ")
print(len(rows), "strings;", dict(Counter(r[0] for r in rows)))
