#!/usr/bin/env python3
"""NO WAITING (godot/scripts/portal_ahead.gd): what the game takes in on its way into each level of the portal's and into each of his towns, as it says itself
(godot --verbose), written as assets/portal/ahead.json. To be run again when a floor or a town has got new pictures; a file on the list that is not there is
passed over, one that is not on it is taken in as it is needed.
  python3 tools/portal_ahead_list.py <flags of the game, as it is played> [--at=4] [--only=garden,keep]
{"floor16": [...], "town": [...], "warrior level": [...], "warrior town": [...]}; "{laying}" for the name of the laying dealt.
  NEVER MORE THAN 1.3 TIMES WHAT A LEVEL HOLDS BY ITSELF while his town and what is fetched are both held: how many megabytes of pictures that leaves for each floor
is taken from the logs of `--only=portalwait` played with a screen (picture memory is told only there):
  python3 tools/portal_ahead_list.py --room=<log>,<log>
Pictures are kept in the order the game takes them in, as long as there is room; what is left out the game takes in itself, as ever. All that was seen, and the
rooms, are kept in tools/portal_ahead_seen.json."""
import json, os, re, subprocess, sys, tempfile
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.environ.get("GAME", os.path.join(HERE, "..", "godot"))
OUT = os.path.join(HERE, "..", "godot", "assets", "portal", "ahead.json")
CARDS = {"prison": 2, "yard": 2, "furnace": 3, "ossuary": 4, "quarry": 6, "ledge": 7, "canyon": 8, "pinewood": 9, "gate": 11, "sewers": 12, "millrace": 13, "ward": 14,
         "garden": 16, "masque": 17, "gallery": 18, "keep": 19, "lair": 5, "fen": 10, "archive": 15, "tower": 20, "tusk": 9, "mooring": 3, "last": 25}
# (a level on another's number, its list by the name of its files: the trolls' jungle, met with --chiefjungle=1; the Last Mooring, --chainedshore=1 --lastmooring=1)
OWN = ["trollcity", "mooring"]
CLASSES = ["warrior", "ranger", "mage", "warlock", "brawler", "tinkerer", "demon", "assassin", "cannoneer", "cleric", "gladiator", "necromancer", "spellslinger"]
RUNS = 2
SEEN = os.path.join(HERE, "portal_ahead_seen.json")
# (megabytes of pictures his town holds, with the hero's own: 201 to 205 till the old town's sheet and the old crowd's went out of it, 182 since)
TOWN = 186


def run(what):
    card, level, cls, n, flags = what
    with tempfile.TemporaryDirectory() as d:
        p = subprocess.run(["godot", "--verbose", "--headless", "--path", GAME, "--", "--shots=" + d, "--phone=1266x585", "--touch=1", *flags, "--only=portalwait", "--portalrun=1",
                            "--portalahead=0", "--listing=1", "--stay=1", "--cls=" + cls, "--levels=%d:%s" % (level, card)],
                           capture_output=True, text=True, errors="replace", env={**os.environ, "XDG_DATA_HOME": d + "/data"}, timeout=400)
    out, on = [], None
    for line in p.stdout.splitlines() + [""]:
        if line.startswith("LISTING "):
            on = []
        elif line.startswith("LISTED ") and on is not None:
            _, place, laying = line.split()
            out.append((place, laying, on))
            on = None
        elif on is not None:
            m = re.match(r"Loading resource: (res://\S+)", line)
            if m and "/.godot/" not in m[1]:
                on.append(m[1])
    if len(out) != 2:
        print("NOT LISTED", what, p.stdout[-600:], file=sys.stderr)
    return cls, out


def level(place):
    """A level's place, no town of his: the last hall (level 25) is one too."""
    return place.startswith("floor") or place == "final" or place in OWN


def megabytes(p):
    q = os.path.join(GAME, p.replace("res://", ""))
    if not q.endswith(".png") or not os.path.exists(q):
        return 0.0
    with Image.open(q) as i:
        return i.width * i.height * {"L": 1, "RGB": 3}.get(i.mode, 4) / 1048576.0


def write(seen):
    """What the game reads: all that was seen, but of a floor's pictures only as many as there is room for."""
    out = {}
    for k, L in seen["lists"].items():
        have, out[k] = 0.0, []
        for p in L:
            m = megabytes(p) if level(k) else 0.0
            if have + m <= seen["room"].get(k, 0) or m == 0.0:
                have += m
                out[k].append(p)
        print("%-20s %3d of %3d, %3.0f MB of pictures, room for %s" % (k, len(out[k]), len(L), have, seen["room"].get(k, "-") if level(k) else "all"))
    json.dump(out, open(OUT, "w"), indent=0, sort_keys=True)
    json.dump(seen, open(SEEN, "w"), indent=0, sort_keys=True)


def rooms(logs):
    own = {}
    for f in logs:
        for line in open(f, errors="replace"):
            m = re.match(r"PORTALWAIT (IN|HOME) (\{.*\})", line)
            if not m:
                continue
            d = json.loads(m[2])
            if m[1] == "IN":
                place = {"tusk": "trollcity"}.get(d.get("card"), d["place"])
            # (just there, and as he goes home: the entrance of its boss may be in hand at the one, his town at the other)
            own.setdefault(place, []).append(d["mem_level" if m[1] == "IN" else "mem_level_and_town"]["pictures"])
    # (measured more than once: the least)
    # (a quarter of it left free: the picture card rounds up)
    return {k: max(0, int(0.75 * (1.3 * min(L) - TOWN))) for k, L in own.items()}


def main():
    seen = json.load(open(SEEN)) if os.path.exists(SEEN) else {"lists": {}, "room": {}}
    logs = next((a[7:].split(",") for a in sys.argv if a.startswith("--room=")), None)
    if logs:
        seen["room"].update(rooms(logs))
        return write(seen)
    flags = [a for a in sys.argv[1:] if not a.startswith(("--at=", "--only="))]
    at = int(next((a[5:] for a in sys.argv if a.startswith("--at=")), 4))
    only = next((a[7:].split(",") for a in sys.argv if a.startswith("--only=")), None)
    todo = [(c, CARDS[c], "warrior", n, flags) for c in CARDS for n in range(RUNS) if not only or c in only]
    todo += [("keep", 7, c, 0, flags) for c in CLASSES if not only]
    with ThreadPoolExecutor(at) as pool:
        got = list(pool.map(run, todo))
    lists = {}
    # (what a town takes in for one hero alone, by whatever name, is his: once it stood on the town's list, and the Brawler's sheet was fetched for all thirteen)
    whose = {}
    for cls, trips in got:
        for place, laying, L in trips:
            for p in L if not level(place) else []:
                whose.setdefault((place, p), set()).add(cls)
    for cls, trips in got:
        for place, laying, L in trips:
            place = laying if laying in OWN else place
            for p in L:
                own = next((c for c in CLASSES if re.search(r"(^|[/_\-])%s" % c, p.split("res://")[1])), None)
                if own is None and cls != "warrior" and level(place):
                    continue
                if own is None and not level(place) and len({q[0] for q in got}) > 1 and whose[(place, p)] == {cls} and cls != "warrior":
                    own = cls
                key = place if own is None else own + (" level" if level(place) else " town")
                p = p.replace(laying, "{laying}") if level(place) else p
                # (a floor's song is lent by the way: main.gd asks for it itself)
                if level(place) and "/music/" in p:
                    continue
                lists.setdefault(key, {}).setdefault(p, []).append(1)
    if not only:
        seen["lists"] = {}
    for k, L in sorted(lists.items()):
        # (a few levels only: the towns and the heroes' own keep what all the runs together have said)
        if only and not level(k):
            continue
        # (a floor's: what both runs took in; who comes there by the visit's dice alone is not on it)
        seen["lists"][k] = [p for p, n in L.items() if not level(k) or len(n) >= RUNS]
    write(seen)


main()
