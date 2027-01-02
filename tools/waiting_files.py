#!/usr/bin/env python3
"""THE FIGHTS THAT ARE NOT FINISHED, OUT OF THE APP: tools/waiting_files.py [--check]. A boss whose new fight is not in godot/scripts/anew.gd DONE (nor in its BY_THE_LIST) is the
game's of today on every page, and nobody can meet his new body: its sheets need not be in the app. This writes them into the three export filters, between two marks, out of the list as
it stands. RUN IT WHENEVER A NAME COMES INTO DONE, OR A HERO'S SEAT IS OPENED OR SHUT (--check: only says whether the filters agree with the list; 1 if not). The sheets alone: every .json, list of colours and sound stays.
OF THINGS THAT ARE PICKED AND NEVER SHOWN (`NEVER`): the start screens the owner did not pick, and what his fights in their last form no longer ask for."""
import os, re, sys
from old_files import who_is_in
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
SHEETS = {
    "fleshmancer": ["monsters/flesh_fight-*", "monsters/flesh_onearm*-*", "monsters/fleshmancer_fight_entrance-*"],
    "cantor": ["monsters/cantor_fight-*", "monsters/cantor_fight_entrance-*", "monsters/cantor_singer?-*"],
    "wolf": ["monsters/mistwolf_anew-*", "monsters/mistwolf_hunt*-*"],
    "pair": ["monsters/lobster-*", "monsters/crane-*"],
    "censor": ["monsters/censor_anew-*", "monsters/censor_anew_entrance-*", "monsters/censor_anew_entrance_props-*"],
    "turnkey": ["monsters/turnkey_anew-*"],
}
# (a boss whose finished fight is fought in a later body: the one before it, out for good, once his name is in DONE too)
BEFORE = {"fleshmancer": ["monsters/flesh_fight-*"], "wolf": ["monsters/mistwolf_anew-*"],
    # (his first new entrance, before the page: he comes in among his sculptures now, boss_cines/censor_anew.gd)
    "censor": ["monsters/censor_anew_entrance-*", "monsters/censor_anew_entrance_props-*"]}
NEVER = ["title_anew/2_*", "title_anew/3_*", "title_anew/4_*"]
# (the Drowned Eye painted again on his OLD fight, `--eyeanew=1` alone: his body there. His new fight asks this folder for giant.json, belly.bin, room.bin, drowned.bin, eye.bin and teeth.bin)
NEVER += ["eye_giant/%s.bin" % g for g in "end retch gape last heave stand droop rise split haul burst dive snap down".split()]
# (the bone giant of floor 4 as he was: 32 MB of a table, 5.6 in the app, whose pictures are out already (old_files.py BOSSES); monsters.gd _figure_of gives the new one before it would be read)
NEVER += ["monsters/amalgam.json", "ink/monsters/amalgam.json.zst"]
# (the Necromancer as she was before she was designed new, six_art.gd NECRO_NEW: the row of the new heroes turns the new one on with them)
NEVER += ["heroes/necromancer_anew*.png"]
# A HERO WHOSE SEAT IS SHUT (heroes/six.gd SHUT): on no card and nowhere else, so all that is his alone stays out: pictures, lists, sounds. (nc_dead_burst stays: the quarry's golem bursts with it.)
# The tree of his talents stays too: it is read with the others.
HEROES = {"necromancer": ["necro_new/*", "heroes/necromancer_anew*", "sound/necromancer_*",
    *("sound/nc_%s*" % k for k in "big claw dead_climb dead_gone dead_rise dead_sent dead_strike dead_up falls giant rib roll scythe spear spine swap tap wheel".split())]}
# THE HEROES DRAWN NEW WHO ARE NOT IN (godot/scripts/first/first.gd IN): all their new pictures and lists, a hero's own folder and those of the weapons laid over him (ranger_poachers: the Ranger's).
FIRST = sorted(d for d in os.listdir(os.path.join(ROOT, "assets", "first")) if os.path.isdir(os.path.join(ROOT, "assets", "first", d)))
FROM, TO = "assets/waiting_from", "assets/waiting_to"


def main():
    t = open(os.path.join(ROOT, "scripts", "anew.gd"), encoding="utf-8").read()
    done = set(re.findall(r'"(\w+)"', re.search(r"^const DONE := \[(.*?)\]", t, re.S | re.M)[1])) | set(re.findall(r'"(\w+)": \[\[', re.search(r"^const BY_THE_LIST := \{(.*?)\}\n", t, re.S | re.M)[1]))
    fights = set(re.findall(r'^\t"(\w+)": \{"on"', t, re.M))
    lost = sorted(fights - done - set(SHEETS))
    if lost:
        print("WAITING: no sheets known here for", lost)
        return 1
    waits = [k for k in SHEETS if k not in done]
    six = open(os.path.join(ROOT, "scripts", "heroes", "six.gd"), encoding="utf-8").read()
    shut = re.findall(r'"(\w+)"', re.search(r"^static var SHUT(?:: Array)? := \[(.*?)\]", six, re.M)[1])
    if [h for h in shut if h not in HEROES]:
        print("WAITING: no files known here for the shut seat of", shut)
        return 1
    never = [q for q in NEVER if not any(q in HEROES[h] for h in shut)]
    want = [FROM] + ["assets/%s" % s for s in [q for k in waits for q in SHEETS[k]] + [q for k in BEFORE if k not in waits for q in BEFORE[k]] + [q for h in shut for q in HEROES[h]] + never + [q for h in FIRST if h.split("_")[0] not in who_is_in() for q in ("first/%s/*" % h, "ink/first/%s/*" % h)]] + [TO]
    p = os.path.join(ROOT, "export_presets.cfg")
    was = open(p, encoding="utf-8").read()

    def one(m):
        have = m[1].split(",")
        if FROM in have:
            have = have[:have.index(FROM)] + have[have.index(TO) + 1:]
        # (before the held monsters' names, which tools/held_files.py keeps at the end)
        i = have.index("assets/held_from") if "assets/held_from" in have else len(have)
        return 'exclude_filter="%s"' % ",".join(have[:i] + want + have[i:])
    now = re.sub(r'exclude_filter="([^"]*)"', one, was)
    if "--check" in sys.argv:
        print("WAITING: %s, the filters %s" % (", ".join(waits + shut) or "nobody", "agree" if now == was else "DO NOT AGREE: run tools/waiting_files.py"))
        return int(now != was)
    open(p, "w", encoding="utf-8").write(now)
    print("WAITING: %s; %d names out of the app" % (", ".join(waits + shut) or "nobody", len(want) - 2))
    return 0


sys.exit(main())
