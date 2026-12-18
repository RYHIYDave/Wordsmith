"""A hero's tap as films: big, from in front and from behind, and at the game's own size beside the Brawler.

  python3 tools/heroes6_tap_film.py <frames dir> <out dir> <name> "<title>" "<line under it>"

<frames dir> holds tap_front/, tap_back/ and brawler_idle/ (tools/heroes6_gladiator_film.ts). The tap is shown once a round,
then his guard held until the round is the Brawler's stance long (60 frames, 2 seconds), so the two go round together.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes6_idle_film import floor_tiles, frames, big_views, game_views, save_gif  # noqa: E402


def main():
    src, out, name, head, sub = sys.argv[1:6]
    os.makedirs(out, exist_ok=True)
    tiles, period = floor_tiles()
    f = {k: frames(os.path.join(src, k)) for k in ("tap_front", "tap_back", "brawler_idle")}
    n = len(f["brawler_idle"])
    pad = lambda seq: seq + [seq[0]] * (n - len(seq))
    front, back = pad(f["tap_front"]), pad(f["tap_back"])
    save_gif(big_views(front, back, tiles, period, None, n, head=head, sub=sub), os.path.join(out, "%s_tap.gif" % name))
    save_gif(game_views(front, f["brawler_idle"], tiles, period, None, n, head="TAP, at the game's own size",
                        sub="Beside the Brawler's own stance (he has no straw man), on floor 1."), os.path.join(out, "%s_tap_game.gif" % name))


if __name__ == "__main__":
    main()
