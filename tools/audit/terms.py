#!/usr/bin/env python3
"""Launch audit (text-story): the game's keyword terms on cards (a Capitalised word or two used as a game state: Stagger,
Hex, Might...) and where each is defined. A term is DEFINED where some card says 'Term: ...' (the cards' own way of
explaining), and FOUND ONLY ON CARDS OF which words. python3 tools/audit/terms.py [class_melds.json]"""
import json, os, re, sys
from collections import defaultdict
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "godot/assets/words")
W = json.load(open(f"{A}/words.json")); M = json.load(open(f"{A}/melds52.json")); CW = json.load(open(f"{A}/class_words.json"))
CM = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {"words": {}}
T = json.load(open(os.path.join(ROOT, "godot/assets/talents.json")))
cards = {}
def add(src, id, t):
    if t: cards[(src, id)] = cards.get((src, id), "") + " " + t
for d, src in ((W["words"], "word"), (M["words"], "meld"), (M.get("extra", {}), "word"), (CW["words"], "classword"), (CM["words"], "classmeld")):
    for id, w in d.items():
        for f in ("frontText", "behindText", "monsterText"): add(src, id, w.get(f, ""))
for id, w in M.get("redo", {}).items():
    for f in ("frontText", "behindText", "monsterText"): add("meld", id, w.get(f, ""))
for c, tr in T["trees"].items():
    for t in tr["talents"]: add("talent:" + c, t["id"], t.get("text", ""))
ut = open(os.path.join(ROOT, "godot/scripts/unique_texts.gd"), encoding="utf-8").read()
for m in re.finditer(r'^\s*"(\w+)":\s*\[(.*)\],?\s*$', ut, re.M): add("unique", m.group(1), m.group(2))
TERMS = ["Might", "Frenzy", "Barrier", "Stagger", "Staggered", "Chill", "Chilled", "Freeze", "Frozen", "Burn", "Burned", "Burning",
         "Poison", "Poisoned", "Shock", "Shocked", "Hex", "Hexed", "Mark", "Marked", "Still", "Stilled", "Bind", "Bound", "Bleed", "Bleeding",
         "Smoke", "Smoked", "Blinded", "Blind", "Blindside", "Unstoppable", "Speed Burst", "Momentum", "Life Orb", "Ward Circle", "Time Bubble",
         "Snare", "Vortex", "Hex Circle", "Thorns", "Spirit", "Mirror", "Reflection", "Shockwave", "Surge", "Lance", "Shards", "Volatile Rune",
         "Poison Cloud", "Burning Ground", "Frozen Ground", "Shocked Ground", "Cracked Ground", "Smoke Cloud", "Reaper's Mark", "Stun", "Stunned",
         "Fury", "Rage", "Haste", "Wet", "Soaked", "Brittle", "Weakened", "Exposed", "Taunt", "Fear", "Sundered", "Culled", "cull", "culls",
         "AOE", "Single Target", "Elites", "Bosses", "action speed", "critical hit", "Overcharge", "Static", "Heat", "Embers", "Steam", "Glory",
         "Rampage", "Ward", "Shield", "Root", "Rooted", "Slow", "Slowed", "Knockback", "knocked back", "Echo", "Echoes", "Rune", "Runedust"]
DEF = {}
for (src, id), t in cards.items():
    for term in TERMS:
        if re.search(rf"(^|[.] ){re.escape(term)}: ", t): DEF.setdefault(term, []).append(f"{src}:{id}")
use = defaultdict(list)
for (src, id), t in cards.items():
    for term in TERMS:
        if re.search(rf"\b{re.escape(term)}\b", t): use[term].append(f"{src}:{id}")
out = os.path.join(ROOT, "docs/audit/2026-12-13/text-story/terms.tsv")
with open(out, "w") as fh:
    fh.write("term\tcards using it\tdefined on (Term: ...)\tsample of cards using it\n")
    for term in TERMS:
        if use[term]:
            fh.write(f"{term}\t{len(use[term])}\t{', '.join(DEF.get(term, [])[:6]) or 'NOWHERE'}\t{', '.join(use[term][:8])}\n")
print(len(cards), "cards read")
for term in TERMS:
    if use[term]: print(f"{term:16} used {len(use[term]):4}  defined: {', '.join(DEF.get(term, [])[:4]) or 'NOWHERE'}")
