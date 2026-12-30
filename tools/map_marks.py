#!/usr/bin/env python3
"""THE MAP'S MARKS (godot/scripts/plain_map.gd), one sheet: python3 tools/map_marks.py -> godot/assets/hud/map_marks.png
   Cells of 28 by 28 dots, each mark's middle in its cell's middle. Row 0: he himself, an arrow, 32 ways round (the first up the screen, on as the clock goes),
   for the corner. Row 1: the same for the large map. Row 2: the boss's skull, a chest, the way home, a gate's lever, the Muffled Bell, the Meldstone, for the corner; then the same six for the large map."""
import os
import numpy as np
from PIL import Image

CELL, WAYS = 28, 32
INK, CYAN, PINK, GOLD, LEVERS = (10, 10, 30), (90, 250, 240), (255, 62, 138), (255, 206, 92), (190, 255, 250)
SKULL = ["..#####..", ".#######.", "#########", "#oo###oo#", "#oo###oo#", "####o####", ".#######.", "..#o#o#..", "..#o#o#.."]
SKULL2 = ["...#######...", "..#########..", ".###########.", "#############", "##ooo###ooo##", "##ooo###ooo##", "##ooo###ooo##", "######o######", ".####ooo####.", "..#########..", "...#o#o#o#...", "...#o#o#o#..."]
CHEST = [".#######.", "#########", "#########", "ooooooooo", "####o####", "#########"]
CHEST2 = [".###########.", "#############", "#############", "#############", "ooooo###ooooo", "#####o#o#####", "######o######", "#############", "#############"]
RING = ["..#####..", ".#######.", "###...###", "##.....##", "##.....##", "##.....##", "###...###", ".#######.", "..#####.."]
RING2 = ["....#####....", "..#########..", ".###########.", ".####...####.", "###.......###", "###.......###", "###.......###", "###.......###", "###.......###", ".####...####.", ".###########.", "..#########..", "....#####...."]
# (a gate's lever: its handle thrown to the right, a round knob at its end, on a broad foot)
LEVER = ["........###", "........###", "........###", ".......#...", "......##...", ".....##....", "..o###oo...", ".ooooooooo.", "###########", "###########"]
LEVER2 = ["...........###.", "..........#####", "..........#####", "..........#####", "..........###..", ".........##....", "........##.....", ".......##......", "...oo.###oo....", "..o##o##o##o...", "..oooooooooo...", ".#############.", "###############", "###############"]
BELL = ["....#....", "...###...", "..#####..", "..#####..", "..#####..", ".#######.", ".#######.", "#########", "ooooooooo", "...###..."]
BELL2 = ["......#......", ".....###.....", "....#####....", "...#######...", "...#######...", "...#######...", "..#########..", "..#########..", "..#########..", ".###########.", "#############", "ooooooooooooo", ".....###.....", ".....###....."]
# (the Meldstone: two halves, the crack between them)
STONE = ["...###...", "..##o##..", ".###o###.", "###oo####", "####oo###", "#####o###", ".###oo##.", ".###o###.", "..##o##..", "...###..."]
STONE2 = ["....#####....", "...###o###...", "..####o####..", ".####oo#####.", "#####o#######", "#####ooo#####", "#######oo####", "########o####", ".######oo###.", ".#####oo####.", "..####o####..", "...###o###...", "....#####...."]
ARROW = [(0, -8.6), (5, 5.8), (0, 1.0), (-5, 5.8)]


def grown(m):
    p = np.pad(m, 1)
    o = np.zeros_like(p)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            o |= np.roll(np.roll(p, dy, 0), dx, 1)
    return o[1:-1, 1:-1]


def put(cell, m, col, holes=None):
    whole = m if holes is None else m | holes
    cell[grown(whole) & ~whole] = (*INK, 255)
    cell[m] = (*col, 255)
    if holes is not None:
        cell[holes] = (*INK, 255)


def stamp(rows, col):
    c = np.zeros((CELL, CELL, 4), np.uint8)
    h, w = len(rows), len(rows[0])
    y, x = int(round(CELL / 2 - h / 2)), int(round(CELL / 2 - w / 2))
    m, o = np.zeros((CELL, CELL), bool), np.zeros((CELL, CELL), bool)
    m[y:y + h, x:x + w] = [[q == '#' for q in r] for r in rows]
    o[y:y + h, x:x + w] = [[q == 'o' for q in r] for r in rows]
    put(c, m, col, o)
    return c


def arrow(turn, s):
    c = np.zeros((CELL, CELL, 4), np.uint8)
    a, b = np.cos(turn), np.sin(turn)
    P = [(CELL / 2 + s * (x * a - y * b), CELL / 2 + s * (x * b + y * a)) for x, y in ARROW]
    Y, X = np.mgrid[0:CELL, 0:CELL] + .5
    m = np.zeros((CELL, CELL), bool)
    for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]):
        if abs(y1 - y2) > 1e-9:
            m ^= ((y1 > Y) != (y2 > Y)) & (X < (x2 - x1) * (Y - y1) / (y2 - y1) + x1)
    put(c, m, CYAN)
    return c


S = np.zeros((3 * CELL, WAYS * CELL, 4), np.uint8)
for i in range(WAYS):
    for r, s in enumerate((1.0, 1.35)):
        S[r * CELL:(r + 1) * CELL, i * CELL:(i + 1) * CELL] = arrow(i / WAYS * 2 * np.pi, s)
for i, (rows, col) in enumerate(((SKULL, PINK), (CHEST, GOLD), (RING, CYAN), (LEVER, LEVERS), (BELL, CYAN), (STONE, CYAN), (SKULL2, PINK), (CHEST2, GOLD), (RING2, CYAN), (LEVER2, LEVERS), (BELL2, CYAN), (STONE2, CYAN))):
    S[2 * CELL:, i * CELL:(i + 1) * CELL] = stamp(rows, col)
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'godot/assets/hud/map_marks.png')
Image.fromarray(S).save(out, optimize=True)
print(out, S.shape, os.path.getsize(out), 'bytes')
