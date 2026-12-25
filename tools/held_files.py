#!/usr/bin/env python3
"""THE HELD MONSTERS' NEW PAINT OUT OF THE APP: tools/held_files.py [--check]. The kinds of godot/scripts/hold_list.gd are never shown in their new paint, so their new sheets
need not be in the app: this writes them into the three export filters, between two marks, out of the list as it stands. RUN IT WHENEVER A LINE OF THE LIST GOES OUT OR COMES IN
(--check: only says whether the filters agree with the list; 1 if not). The sheets alone: every .json stays."""
import os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
SHEETS = {
    "hushed": ["city_small/city_porter", "city_small/city_goodwife", "city_small/city_baker"], "fieldhand": ["city_small/city_reaper", "city_small/city_gleaner"],
    "patient": ["city_small/city_patient", "city_small/city_patientw"], "watch": ["city_two/city2_watchman", "city_two/city2_sergeant"], "groom": ["palace_small/palace_groom"],
    "gardener": ["palace_small/palace_gardener"], "lady": ["palace_small/palace_lady"], "keyflame": ["cult/cult_keyflame4"], "chanter": ["small_trolls/troll_chanter"],
    "champion": ["dead/dead_champion_0"], "golem": ["dead/dead_golem_0", "dead/dead_golem_1"], "minifm": ["monsters/minifm_anew"], "firepot": ["small_trolls/troll_firepot"],
    "rubbling": ["small/small_rubbling"], "crawler": ["mountain2/two_crawler"], "wolf": ["small/small_wolf"], "spawn": ["mountain2/two_spawn"],
    "drowned": ["mountain2/two_drowned", "mountain2/two_m_drowned"], "hound": ["city_two/city2_hound"], "orderly": ["city_two/city2_orderly"], "bookwarden": ["city_two/city2_keeper"],
    "xbow": ["palace_guards/guard_bowman"], "rshade": ["dancers_small/dance_rime"], "hshape": ["dancers_small/dance_shape"], "bat": ["dead/dead_bat_0"], "brute": ["small_trolls/troll_brute", "small_trolls/troll_guard"], "devil": ["small/small_devil"], "leech": ["small/small_leech"], "inkling": ["city_small/city_inkling"], "qgolem": ["mountain2/two_golem", "mountain2/two_m_golem"],
}
FROM, TO = "assets/held_from", "assets/held_to"


def main():
    t = open(os.path.join(ROOT, "scripts", "hold_list.gd"), encoding="utf-8").read()
    held = re.findall(r'"(\w+)"', re.sub(r"#[^\n]*", "", t[t.index("const HELD"):t.index("static var ON")]))
    lost = [k for k in held if k not in SHEETS]
    if lost:
        print("HELD: no sheets known here for", lost)
        return 1
    want = [FROM] + ["assets/%s-*" % s for k in held for s in SHEETS[k]] + [TO]
    p = os.path.join(ROOT, "export_presets.cfg")
    was = open(p, encoding="utf-8").read()

    def one(m):
        have = m[1].split(",")
        if FROM in have:
            have = have[:have.index(FROM)] + have[have.index(TO) + 1:]
        return 'exclude_filter="%s"' % ",".join(have + want)
    now = re.sub(r'exclude_filter="([^"]*)"', one, was)
    if "--check" in sys.argv:
        print("HELD: %d kinds, the filters %s" % (len(held), "agree" if now == was else "DO NOT AGREE: run tools/held_files.py"))
        return int(now != was)
    open(p, "w", encoding="utf-8").write(now)
    print("HELD: %d kinds, %d sheets' names out of the app" % (len(held), len(want) - 2))
    return 0


sys.exit(main())
