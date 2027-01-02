#!/usr/bin/env python3
"""THE OLD THINGS OUT OF THE APP, not out of the repository: tools/old_files.py [--check]. What has a new one in its place, that new one on for everybody (godot/scripts/everything_on.gd),
and that nothing asks for any more. This writes the names of their pictures into the three export filters, between two marks. RUN IT WHENEVER A NAME COMES OR GOES HERE (--check: only says
whether the filters agree; 1 if not). THE PICTURES ALONE, as PNG and as packed (assets/ink): every .json stays, the new ones are measured by some of them.
ONE THING BACK: its name out of its group, and run again. What must stay in is said where it was left out. With what is here gone, the switches of these things cannot be turned off in the app
any more; in the repository they can.   tools/old_files.py --list: every file of assets/ that is so left out (what tools/old_farm.py leaves out of its game)."""
import fnmatch, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
# THE BOSSES OF BEFORE, whose new fights are in anew.gd DONE: their bodies and their old entrances.
# (IN: the Mist Wolf's old body, who is the winter rift's wolf.)
# (headsman-stoneLying, -light, -turn, -whet: IN, his new entrance shows the stone; so of him only the numbered sheets)
BOSSES = """warden censor censor_entrance censor_entrance_props headsman-? headsman-?? stoker chained chained1 chained2 amalgam unfinished2 queen stag crier ratking physician princess prince gqueen gking gking_1 gking_2 moth wsboss warchief8
  chained_entrance_front chained_entrance_frontL stag_entrance_l stag_entrance_r queen_entrance_front queen_entrance_frontL amalgam_entrance_front amalgam_entrance_frontL
  princess_entrance_near princess_entrance_far crier_entrance gqueen_entrance prince_entrance fleshmancer cantor cantor_entrance scraper quill pair_entrance pair_entrance_*""".split()
# (the Drowned Eye of before is the Swamp Colossus, whose pictures have a folder of their own; the Warped Wordsmith's old entrance has its own; eye_entrance is IN: the new fen's gateway looks with that eye)
BOSSES = ["monsters/" + n for n in BOSSES] + ["colossus/colossus-*", "ws_entrance/*"]
# TODAY'S HEROES UNDER THEIR NEW PAINT: each group of pictures that is read by another name now (baked_hero.gd, warrior_anew.gd, hero.gd RANGER_ANEW, heroes/tinkerer_anew.gd), the
# numbered sheets alone, with the files their weapons share (`~`, tools/pack_pictures.py `sets`); and their copies in the mirrors of floor 18 (warrior_anew.gd `figure`).
# (IN: the Tinkerer's Golem, still today's; the Warlock, for whoever has one saved, and his demon; the class cards.)
ARMS = {"warrior": " -millstone -windcutter -undertow -barndoor -whettededge -axe -rotaxe -gyre -redtithe -widowfall -hammer -tenderizer -starbreaker -deadweight -deathknell",
        "ranger": " -longshot -poachers -threefold -fledgling -rainwalker -runnersbow", "mage": " -rod -crook -ebb -resonance -icicle -walkingstick",
        "tinkerer": " -foremanswrench -borrowedspanner -stickywrench -secondwhistle -rustywrench -goldplatedwrench"}
HEROES = ["%s%s-?" % (h, a) for h, l in ARMS.items() for a in l.split(" ")] + ["brawler-*"] + ["warrior~millstone-?", "warrior~rotaxe-?", "warrior~tenderizer-?", "ranger~longshot-?",
        "mage~rod-?", "tinkerer~foremanswrench-?", "brawler~lastround-*", "tinkerer_fx-?"]
HEROES = ["heroes/" + n for n in HEROES] + ["monsters/reflection%s-?" % n for n in ["", "_1", "_2", "_4", "_5", "_6", "_7"]]
# THE OLD FLOORS AND THE CAMP: their grounds and walls, piece by piece, and the sheets of what stood on them, every laying of them: each is painted anew (places_anew.gd, all of them;
# camp_anew.gd). (IN: their stairs, their gate, their holds, the sky of floor 7, looks/town.png: asked for here and there still, or by the way of before; and every .json: the new ones lie by them.)
FLOORS = ["looks/floor*_g_*", "looks/campclear_g_*"]
# THE HEROES DRAWN NEW (godot/scripts/first/first.gd IN, the one list; `who_is_in`): with a name in it the pictures that hero had till then leave the app, every weapon of his. Whoever asks one of his old
# files for a picture is given the new one (first.gd in_place_of); their .json stay, the rules go by how long each list was. Filters as they stand, for their names have a list's or a move's in the middle.
# (IN for the Mage: heroes/mage_nova_anew_fx, attacks/page_mage: a word's own stuff; for the Spellslinger spellslinger_anew_fx: his bolts and his dust; for the Assassin assassin_anew-things: his knives and his marks; for the Cannoneer cannoneer_anew-things, -burst*, -big_flash: his kegs on the floor and his blasts.)
FIRST = {
    "mage": ["heroes_anew/mage-*.png", "ink/heroes_anew/mage-*.ink", "ink/heroes_anew/mage~*.ink", "heroes/mage*_moves-*.png", "ink/heroes/mage*_moves-*.ink", "heroes/aimed-mage-*.png", "ink/heroes/aimed-mage-*.ink"],
    "spellslinger": ["heroes/spellslinger_anew-*.png"],
    # (the Demon: his old stand, run, rakes, Damnation, roar, fall, his painted moves, his card. demon_fire, demon-shapes and attacks/demon_gate stay: his ring, his tree and the sigil are still of them)
    "demon": ["heroes/demon-anew-*.png", "ink/heroes/demon-anew-*.ink", "ink/heroes/demon-anew~*.ink", "heroes/demon_moves-*.png", "ink/heroes/demon_moves-*.ink", "ink/heroes/demon_moves~*.ink", "heroes/demon_moves_big-*.png", "ink/heroes/demon_moves_big-*.ink", "ink/heroes/demon_moves_big~*.ink", "heroes/demon_moves_walk-*.png", "ink/heroes/demon_moves_walk-*.ink", "ink/heroes/demon_moves_walk~*.ink", "heroes/demon_moves_things-*.png", "ink/heroes/demon_moves_things-*.ink", "ink/heroes/demon_moves_things~*.ink", "heroes/demon-card-*.png", "ink/heroes/demon-card-*.ink", "ink/heroes/demon-card~*.ink"],
    "brawler": ["brawler_anew/brawler-*.png", "ink/brawler_anew/brawler-*.ink", "ink/brawler_anew/brawler~*.ink", "heroes/brawler_moves-*.png", "ink/heroes/brawler_moves-*.ink"],
    # (hers with all four heads of her flail, and her walk under the flying iron; her wave, her crater and its fires, cleric_anew_fx*, stay)
    "cleric": ["heroes/cleric_anew-*.png", "heroes/cleric_anew_swold*.png"],
    "assassin": ["heroes/assassin_anew-?.png"] + ["heroes/assassin_anew-%s-*.png" % k for k in ("fall", "stand2", "stand3", "town_stand", "town_walk")],
    "cannoneer": ["heroes/cannoneer_anew-%s.png" % k for k in ("belly_*", "fall_*", "habits_*", "fight-*", "big_away", "big_back*", "big_front*", "big_side*", "big_toward", "card", "town", "walk")],
    "ranger": ["%s/%s-*.%s" % (d, k, e) for d, e in (("heroes", "png"), ("ink/heroes", "ink")) for k in ("ranger_anew", "ranger_moves", "aimed-ranger")] + ["ink/heroes/ranger_anew~*.ink", "ink/heroes/ranger_moves~*.ink"],
    "gladiator": ["heroes/gladiator_anew-*.png", "heroes/gladiator_two_anew-*.png"],
    "tinkerer": ["%s/tinkerer%s-*.%s" % (d, k, e) for d, e in (("heroes", "png"), ("ink/heroes", "ink")) for k in ("_moves", "_salvo")] + [
        "heroes_anew/tinkerer-*.png", "heroes_anew/cards-tinkerer-*.png", "ink/heroes_anew/tinkerer-*.ink", "ink/heroes_anew/tinkerer~*.ink", "ink/heroes_anew/cards-tinkerer-*.ink"],
    # (the Necromancer: her dead, the giant and the bones of her old wheel stay, they are the game's own)
    "necromancer": ["necro_new/necromancer_anew-*.png"] + ["necro_new/necromancer_anew_wheel-%s-*.png" % k for k in ("moon", "spine", "thorn")],
    "warrior": ["%s/warrior*%s-*.%s" % (d, k, e) for d, e in (("heroes", "png"), ("ink/heroes", "ink")) for k in ("-anew", "-moves", "_moves")] + ["heroes/aimed-warrior-*.png", "ink/heroes/aimed-warrior-*.ink"],
}
GROUPS = {"bosses": BOSSES, "heroes": HEROES, "floors": FLOORS}


def who_is_in():
    """The heroes whose new figure is in: first.gd IN."""
    with open(os.path.join(ROOT, "scripts", "first", "first.gd"), encoding="utf-8") as f:
        return re.findall(r'"(\w+)"', re.search(r"^const IN: Array\[String\] = \[(.*?)\]", f.read(), re.S | re.M)[1])


FROM, TO = "assets/old_from", "assets/old_to"


def names():
    """[a filter ...]"""
    out = []
    for g in GROUPS.values():
        for n in g:
            if "~" in n:
                out += ["assets/ink/%s.*" % n if n.endswith("?") else "assets/ink/" + n]
            elif n.endswith("*"):
                out += ["assets/%s.png" % n, "assets/ink/" + n] + (["assets/%s.webp" % n] if n.startswith("looks/floor") else [])
            else:
                out += ["assets/%s.png" % n, "assets/ink/%s.*" % n] if n.endswith("?") else ["assets/%s-*.png" % n, "assets/ink/%s-*" % n]
    for h in who_is_in():
        out += ["assets/" + n for n in FIRST[h]]
    return out


def files():
    """{a file of assets/ (a PNG's own path, from godot/): the filter it goes by}"""
    pats = [(p, re.compile(fnmatch.translate(p.lower()))) for p in names()]
    out = {}
    for at, _, fs in os.walk(os.path.join(ROOT, "assets")):
        d = os.path.relpath(at, ROOT)
        for f in fs:
            if not f.endswith(".import"):
                for p, r in pats:
                    if r.match(("%s/%s" % (d, f)).lower()):
                        out["%s/%s" % (d, f)] = p
                        break
    return out


def main():
    if [h for h in who_is_in() if h not in FIRST]:
        print("OLD: no old pictures known here of", [h for h in who_is_in() if h not in FIRST])
        return 1
    gone = files()
    if "--list" in sys.argv:
        print("\n".join(sorted(gone)))
        return 0
    lost = [p for p in names() if "/ink/" not in p and p not in gone.values()]
    if lost:
        print("OLD: no file goes by", lost)
        return 1
    p = os.path.join(ROOT, "export_presets.cfg")
    was = open(p, encoding="utf-8").read()

    def one(m):
        have = m[1].split(",")
        if FROM in have:
            have = have[:have.index(FROM)] + have[have.index(TO) + 1:]
        # (before what tools/waiting_files.py and tools/held_files.py keep at the end)
        i = min([have.index(q) for q in ("assets/waiting_from", "assets/held_from") if q in have] or [len(have)])
        return 'exclude_filter="%s"' % ",".join(have[:i] + [FROM] + names() + [TO] + have[i:])
    now = re.sub(r'exclude_filter="([^"]*)"', one, was)
    if "--check" in sys.argv:
        print("OLD: the filters %s" % ("agree" if now == was else "DO NOT AGREE: run tools/old_files.py"))
        return int(now != was)
    open(p, "w", encoding="utf-8").write(now)
    print("OLD: %d files out of the app, %.0f MB as PNG" % (len(gone), sum(os.path.getsize(os.path.join(ROOT, f)) for f in gone) / 1e6))
    return 0


if __name__ == "__main__":
    sys.exit(main())
