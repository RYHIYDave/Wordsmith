# The Mist Wolf's frozen lake: the stills

Staged in the game, bare, 1266 by 585: `--only=wolfanew --what=page --pose=hall,howl,squall,ring --newfights=wolf --placesanew=9 --wolfice=1 --place=wolf_lake`. The sheets: `python3 tools/wolf_lake_beside.py <pictures> <out> 325,232,644,330 263,175,632,215`.

- `1_hall.png`: the hall, he walking, clear. `2_howl.png`: the howl before the frozen fall, a light running up it. `3_squall.png`: the wall of driven snow, his eyes in it, his prints on their way to the hero. `4_ring.png`: the ring of eyes.
- `hall_beside_the_page.jpg`, `howl_beside_the_page.jpg`: his drawn page (`docs/audit/2026-12-23/wolf-fight/`) and the game, both wolves at one size.

| lightness of the whole picture, 0 to 255 | middle | brightest tenth over | darker than 40 |
|---|---|---|---|
| the hall | 100 | 176 | 22 % |
| the howl | 85 | 163 | 32 % |
| the squall | 125 | 201 | 11 % |
| the ring | 59 | 91 | 28 % |

| the hall in numbers | |
|---|---|
| to walk on | 713 tiles, 40 across the picture and 24 up it at the widest |
| free in the middle | about 12 tiles across; round that five boulders, 7 from the middle, behind which the great wave runs past |
| the fall | 292 dots high (the hero 66), 470 wide |
| its pictures | ground 2816 by 1472, the ice under the snow 1840 by 640, what stands 1024 by 537, one byte a dot: 5.9 MB in memory, 0.3 MB on disk |

| what a frame costs here, without a graphics card, ms | |
|---|---|
| no snow driven | 24 to 26 |
| the snow | 29 |
| cut open | 33 |
| the ring | 33 |
