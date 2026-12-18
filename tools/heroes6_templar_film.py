"""THE TEMPLAR'S FILMS (heroes6, 11 Dec 2026; called the Chain Matron in the files): her stance, her walk and her run at 30 frames a second, from in front and
from behind, big; at the game's own size on floor 1's tiles (beside the Brawler's own stance and run); and a strip of 8 frames
of her stance. Made as tools/heroes6_idle_film.py makes the Gladiator's (its pieces are used here), with her walk added.

  python3 tools/heroes6_templar_film.py <frames dir> <out dir>

<frames dir> holds what tools/heroes6_templar_film.ts painted: idle_front/, idle_back/, walk_front/, walk_back/, run_front/,
run_back/, brawler_idle/ and brawler_run/. Writes templar_idle.gif, templar_idle_game.gif, templar_idle_frames.png,
templar_walk.gif, templar_walk_game.gif, templar_run.gif and templar_run_game.gif; and 8 frames of her walk and of her run,
templar_walk_frames.png and templar_run_frames.png (18 Dec 2026). Her titles say "The Templar" (his name for her).

A WALK OR A RUN IS SHOWN AS THE GAME SHOWS IT: the view goes with her and the floor goes back under her at her pace (her walk a
tile each stride pair, 1.15 tiles a second; her run the heroes' 4.6), so that a foot that is down is seen to stay put.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heroes6_idle_film as F  # noqa: E402

TILE = 32 / (2 / 3) ** 0.5
WALK = 1 / 32  # tiles a frame: a tile each 32 frames
RUN = 4.6 / 30


def alone_game(mine, tiles, period, n, head="", sub=""):
    """Her alone at the game's own size on the floor going back under her, and the same twice as big (as F.game_views lays it)."""
    from PIL import Image, ImageDraw, ImageFont
    W, H, FY = 240, 130, 104
    rnd = round(n * F.PACE)
    k = rnd / (n * F.PACE)
    cw = 14 + W * 2 + 14
    top = F.title(Image.new("RGBA", (cw, 400)), head, sub, cw)
    sm = ImageFont.truetype(F.FONT, 13)
    out = []
    for i in range(n):
        p = F.panel([mine[i % len(mine)]], tiles, period, W, H, FY, 0, go="front", along=F.PACE * k * i, round_=rnd)
        c = Image.new("RGBA", (cw, top + 18 + H + 10 + 18 + H * 2 + 14), F.PANEL + (255,))
        F.title(c, head, sub, cw)
        d = ImageDraw.Draw(c)
        d.text((14, top), "the game's own size:", font=sm, fill=(150, 146, 172))
        c.alpha_composite(p, (14, top + 18))
        d.text((14, top + 18 + H + 10), "the same, twice as big:", font=sm, fill=(150, 146, 172))
        c.alpha_composite(p.resize((W * 2, H * 2), Image.NEAREST), (14, top + 18 + H + 28))
        out.append(c)
    return out


def main():
    src, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    tiles, period = F.floor_tiles()
    f = {k: F.frames(os.path.join(src, k)) for k in ("idle_front", "idle_back", "walk_front", "walk_back", "run_front", "run_back", "brawler_idle", "brawler_run")}
    nI, nW, nR = len(f["idle_front"]), len(f["walk_front"]), len(f["run_front"])
    idle_line = ("Planted, her weight settled, breathing deep; the ward of light pulsing and turning in her open palm, the censer swaying on its chain and smoking. "
                 "Her habit: she lifts the ward high, chin up, in prayer, and it flares; then heaves the censer round in a heavy arc and lets it settle.")
    F.PACE = 0
    F.save_gif(F.big_views(f["idle_front"], f["idle_back"], tiles, period, None, nI, head="The Templar standing, 30 frames a second", sub=idle_line), os.path.join(out, "templar_idle.gif"))
    F.save_gif(F.game_views(f["idle_front"], f["brawler_idle"], tiles, period, None, F.lcm(nI, len(f["brawler_idle"])), head="Standing, at the game's own size", sub="Beside the Brawler's own stance, on floor 1."), os.path.join(out, "templar_idle_game.gif"))
    picks = [int(x) for x in os.environ.get("PICKS", "0,20,32,44,50,56,64,78").split(",")]
    F.strip(f["idle_front"], f["idle_back"], picks, os.path.join(out, "templar_idle_frames.png"), "The Templar standing: 8 frames of her %d (from in front above, from behind below)" % nI)
    # her walk: a tile a stride pair, four of them (the floor comes round with it)
    F.PACE = WALK
    walk_line = "A planted, sure march: each foot set down flat and heavy and kept where it is set, her hips rolling and swaying over it, the ward held out before her, the censer swinging a beat behind."
    F.save_gif(F.big_views(f["walk_front"], f["walk_back"], tiles, period, "go", nW * 4, head="The Templar walking, 30 frames a second", sub=walk_line), os.path.join(out, "templar_walk.gif"))
    F.strip(f["walk_front"], f["walk_back"], [int(x) for x in os.environ.get("WALK_PICKS", "0,4,8,12,16,20,24,28").split(",")], os.path.join(out, "templar_walk_frames.png"), "The Templar walking: 8 frames of her %d (from in front above, from behind below)" % nW)
    F.save_gif(alone_game(f["walk_front"], tiles, period, nW * 4, head="Walking, at the game's own size", sub="On floor 1, the floor going back under her at her march (1.15 tiles a second), as the game carries her. (The Brawler stands beside her in the stance and run films: he has no walk to set beside hers.)"), os.path.join(out, "templar_walk_game.gif"))
    # her run: the heroes' pace
    F.PACE = RUN
    run_line = "A heavy, driving charge at the heroes' pace (4.6 tiles a second): leaning into it, the ward thrust before her, landing heavy with her knees deep, the censer swinging after her."
    F.save_gif(F.big_views(f["run_front"], f["run_back"], tiles, period, "go", nR * 4, head="The Templar running, 30 frames a second", sub=run_line), os.path.join(out, "templar_run.gif"))
    F.strip(f["run_front"], f["run_back"], [int(x) for x in os.environ.get("RUN_PICKS", "0,2,5,7,9,11,14,16").split(",")], os.path.join(out, "templar_run_frames.png"), "The Templar running: 8 frames of her %d (from in front above, from behind below)" % nR)
    F.save_gif(F.game_views(f["run_front"], f["brawler_run"], tiles, period, "front", F.lcm(nR, len(f["brawler_run"])), head="Running, at the game's own size", sub="Beside the Brawler's own run, on floor 1: the floor goes back under them at the heroes' pace, as the game carries them."), os.path.join(out, "templar_run_game.gif"))


if __name__ == "__main__":
    main()
