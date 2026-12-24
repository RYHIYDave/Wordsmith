#!/usr/bin/env python3
"""THE DEMON'S TEST HEROES (godot/scripts/heroes/demon.gd): written into godot/assets/loot/trials.json from the Brawler's, whose wraps he
starts with: the same levels, gear and words, and what each has put into his attributes on top of the Demon's own to begin with.
Run it again after tools/godot_loot.ts or tools/godot_trials_mend.py has written that file anew."""
import copy, json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
PATH = os.path.join(ROOT, "assets", "loot", "trials.json")
OWN = {"str": 14, "dex": 6, "int": 8}  # heroes/demon.gd install
FROM = json.load(open(os.path.join(ROOT, "assets", "words", "words.json")))["classes"]["brawler"]["attrs"]
d = json.load(open(PATH))


def his(hero):
    h = copy.deepcopy(hero)
    h["attrs"] = {k: OWN[k] + hero["attrs"][k] - FROM[k] for k in OWN}
    return h


d["trials"]["demon"] = {f: his(h) for f, h in d["trials"]["brawler"].items()}
d["practice"]["demon"] = his(d["practice"]["brawler"])
open(PATH, "w").write(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
print("the Demon's test heroes:", {f: (h["level"], h["attrs"]) for f, h in d["trials"]["demon"].items() if f in ("2", "6", "15")})
