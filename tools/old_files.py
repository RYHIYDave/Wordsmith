#!/usr/bin/env python3
"""THE OLD THINGS OUT OF THE APP, not out of the repository: tools/old_files.py [--check]. What has a new one in its place, that new one on for everybody (godot/scripts/everything_on.gd),
and that nothing asks for any more. This writes the names of their pictures into the three export filters, between two marks. RUN IT WHENEVER A NAME COMES OR GOES HERE (--check: only says
whether the filters agree; 1 if not). THE PICTURES ALONE, as PNG and as packed (assets/ink): every .json stays, the new ones are measured by some of them.
ONE THING BACK: its name out of its group, and run again. What must stay in is said where it was left out. With what is here gone, the switches of these things cannot be turned off in the app
any more; in the repository they can.   tools/old_files.py --list: every file of assets/ that is so left out (what tools/old_farm.py leaves out of its game)."""
import fnmatch, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
# THE BOSSES OF BEFORE, whose new fights are in anew.gd DONE: their bodies and their old entrances.
# (IN, their new fights being unfinished: the Fleshmancer, the Cantor, the Censor, the Scraper and the Quill, the Mist Wolf, who is the winter rift's wolf too.)
# (headsman-stoneLying, -light, -turn, -whet: IN, his new entrance shows the stone; so of him only the numbered sheets)
BOSSES = """warden headsman-? headsman-?? stoker chained chained1 chained2 amalgam unfinished2 queen stag crier ratking physician princess prince gqueen gking gking_1 gking_2 moth wsboss warchief8
  chained_entrance_front chained_entrance_frontL stag_entrance_l stag_entrance_r queen_entrance_front queen_entrance_frontL amalgam_entrance_front amalgam_entrance_frontL
  princess_entrance_near princess_entrance_far crier_entrance gqueen_entrance prince_entrance""".split()
# (the Drowned Eye of before is the Swamp Colossus, whose pictures have a folder of their own; the Warped Wordsmith's old entrance has its own; eye_entrance is IN: the new fen's gateway looks with that eye)
BOSSES = ["monsters/" + n for n in BOSSES] + ["colossus/colossus-*", "ws_entrance/*"]
GROUPS = {"bosses": BOSSES}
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


sys.exit(main())
