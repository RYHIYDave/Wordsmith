"""How large are the planes of a painted figure? One line for each cut-out picture (PNG with a clear ground, 1:1, never enlarged).
python3 -I patches.py <picture.png> ...
The heroes with the owner's yes, standing, front / back: dots of one colour together 4.7 to 6.7, share in patches of 12 dots and more 50 to 65 %,
neighbours of another colour 34 to 45 %. Aim: 5 and more; at most 45 %."""
import sys
from PIL import Image
for f in sys.argv[1:]:
    c = Image.open(f).convert('RGBA'); w, h = c.size; px = c.load(); seen = set(); sizes = []; n = edges = tot = 0
    for y in range(h):
        for x in range(w):
            if px[x, y][3] < 200: continue
            n += 1
            for dx, dy in ((1, 0), (0, 1)):
                X, Y = x + dx, y + dy
                if X < w and Y < h and px[X, Y][3] >= 200:
                    tot += 1; edges += px[X, Y] != px[x, y]
            if (x, y) in seen: continue
            q = [(x, y)]; seen.add((x, y)); k = 0
            while q:
                a, b = q.pop(); k += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = a + dx, b + dy
                    if 0 <= X < w and 0 <= Y < h and (X, Y) not in seen and px[X, Y] == px[a, b]: seen.add((X, Y)); q.append((X, Y))
            sizes.append(k)
    if not n: print(f, 'empty'); continue
    print(f"{f}: {n} dots, {n/len(sizes):.1f} of one colour together, {sum(s for s in sizes if s >= 12)/n:.0%} in patches of 12 and more, "
          f"{edges/max(tot,1):.0%} neighbours of another colour, {sum(1 for s in sizes if s == 1)} single dots")
