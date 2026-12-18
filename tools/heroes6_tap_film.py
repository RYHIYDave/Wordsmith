"""A hero's tap as films: big, from in front and from behind, and at the game's own size beside the Brawler.

  python3 tools/heroes6_tap_film.py <frames dir> <out dir> <name> "<title>" "<line under it>"

<frames dir> holds tap_front/, tap_back/ and brawler_idle/ (tools/heroes6_gladiator_film.ts). The tap is shown once a round,
then his guard held until the round is the Brawler's stance long (60 frames, 2 seconds), so the two go round together.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes6_idle_film import floor_tiles, frames, big_views, game_views, save_gif  # noqa: E402
from PIL import Image  # noqa: E402

# the streak's and the straw burst's own paint: kept at full strength over the faint straw man
FULL = {(0x22, 0xD0, 0xE0), (0xB8, 0xFF, 0xF8), (0xB4, 0x9C, 0x60), (0xD6, 0xC4, 0x8A), (0xFF, 0xFF, 0xFF), (0x14, 0x9C, 0xB0), (0x0C, 0x6A, 0x80)}


def faint(bare, full, k=0.55):
    """The front panel's film device: the straw man laid over him at a little over half its strength (0.55), so he, his shield and his blade
    show through it; the streak and the straw burst at full strength. (The game draws the straw man whole: this is the film's.)"""
    b = bare.convert("RGBA")
    f = full.convert("RGBA")
    out = b.copy()
    pb, pf, po = b.load(), f.load(), out.load()
    for y in range(b.height):
        for x in range(b.width):
            cb, cf = pb[x, y], pf[x, y]
            if cb == cf:
                continue
            if cb[3] and cb[:3] in FULL:
                continue
            if cb[3] == 0:
                po[x, y] = (cf[0], cf[1], cf[2], round(cf[3] * k))
            else:
                po[x, y] = tuple(round(cb[i] * (1 - k) + cf[i] * k) for i in range(3)) + (255,)
    return out


FRONT_LABEL = "from in front (the straw man drawn faint\nso you can see the blow)"
FRONT_LABELS = {"hold": "from in front (the straw men drawn faint\nso you can see the cut)"}
GAME_HEAD = "The Gladiator: TAP"
GAME_HEADS = {"tap": "The Gladiator: TAP", "hold": "The Gladiator: HOLD"}
GAME_SUB = "the game's size on floor 1, and twice as big; the Brawler on the left"


def main():
    src, out, name, head, sub = sys.argv[1:6]
    move = sys.argv[6] if len(sys.argv) > 6 else "tap"
    game_head = sys.argv[7] if len(sys.argv) > 7 else None
    os.makedirs(out, exist_ok=True)
    tiles, period = floor_tiles()
    f = {k: frames(os.path.join(src, k)) for k in (move + "_front", move + "_front_bare", move + "_back", "brawler_idle")}
    f["tap_front"], f["tap_front_bare"], f["tap_back"] = f[move + "_front"], f[move + "_front_bare"], f[move + "_back"]
    n = max(len(f["brawler_idle"]), len(f["tap_front"]))
    pad = lambda seq: seq + [seq[0]] * (n - len(seq))
    seen = [faint(b, w) for b, w in zip(f["tap_front_bare"], f["tap_front"])]
    front, back = pad(seen), pad(f["tap_back"])
    save_gif(big_views(front, back, tiles, period, None, n, head=head, sub=sub, front_label=FRONT_LABELS.get(move, FRONT_LABEL)), os.path.join(out, "%s_%s.gif" % (name, move)))
    save_gif(game_views(front, f["brawler_idle"], tiles, period, None, n, head=game_head or GAME_HEADS.get(move, GAME_HEAD), sub=GAME_SUB, **({"gap": 150, "W": 330} if move == "hold" else {})), os.path.join(out, "%s_%s_game.gif" % (name, move)))


if __name__ == "__main__":
    main()
