## WHAT ONE WALKS INTO IN THE TOWN'S HALL IS WHAT ONE SEES THERE, and no more of it. His words, 26 Dec 2026, playing: “There's something behind the day stone(needs a rename btw) that
## I can't see that it's blocking my walk path.  Remove it”. The hall was closed by whole tiles, some of them for things that are gone (the endless shaft's cage, a pot by the gate, the
## broken pillar behind the stone) or far smaller than their tile (a pair of boots). So here every tile of its floor is open, and each thing that stands has its own ground: `STAND`,
## measured from where it is painted (src/art/town_things.ts, town_made.ts). A thing painted new, moved or taken away there: its line here with it.
##   Its check: --only=townwalk (check_town_walk.gd). The painted hall alone (town_anew.gd); the other towns and the hall of before keep their tiles.
extends RefCounted

## x, y, how far to each side along x, along y; what it is.
const STAND := [
	[11.5, 6.5, 0.24, 0.24, "brazier"], [16.5, 6.5, 0.24, 0.24, "brazier"], [6.5, 19.5, 0.24, 0.24, "brazier"],
	[7.5, 10.5, 0.36, 0.36, "pillar"],
	[21.5, 10.5, 0.27, 0.27, "barrel"], [21.5, 11.5, 0.27, 0.27, "barrel"], [6.5, 17.5, 0.27, 0.27, "barrel"], [20.5, 10.5, 0.22, 0.22, "urn"],
	[12.5, 18.5, 0.46, 0.3, "stash"], [13.15, 19.25, 0.2, 0.2, "boots"],
	[19.5, 7.5, 0.3, 0.3, "armourer"], [19.5, 8.5, 0.3, 0.24, "anvil"], [20.5, 6.5, 0.5, 0.5, "forge"], [21.5, 6.5, 0.34, 0.44, "trough"], [17.5, 6.4, 0.5, 0.36, "rack"], [21.55, 8.5, 0.42, 0.28, "firewood"],
	# (the mystic's tent, its cloth and its posts, his table before it, what he keeps behind)
	[19.5, 11.76, 1.56, 0.82, "tent"], [19.5, 12.95, 1.34, 0.76, "table"], [17.35, 10.35, 0.26, 0.24, "stock"],
	[9.5, 14.5, 0.3, 0.3, "wordsmith"], [9.5, 15.5, 0.52, 0.34, "runeSlab"],
	[7.5, 13.5, 0.3, 0.28, "runeStone"], [8.5, 12.5, 0.3, 0.28, "runeStone"], [10.5, 12.5, 0.3, 0.28, "runeStone"], [7.5, 15.5, 0.3, 0.28, "runeStone"], [11.5, 13.5, 0.3, 0.28, "runeStone"], [8.5, 16.5, 0.3, 0.28, "runeStone"],
	[6.35, 7.5, 0.35, 0.3, "stranger"], [8.7, 6.42, 0.22, 0.22, "fern"], [6.42, 10.0, 0.24, 0.24, "bay tree"], [6.42, 13.0, 0.3, 0.3, "washtub"], [6.42, 16.0, 0.2, 0.2, "bucket"],
]
## The hall's floor, in tiles; the shaft in its corner, closed only while the cage stands over it (town.gd cage_up).
const HALL := Rect2i(6, 6, 16, 14)
const CAGE := [20.5, 18.5, 0.62, 0.62, "cage"]
## Where the portal stands the bush by the gate does not, and boards lie over the stairs (town_made.ts `boarded`): one walks over them. Without it the well is open, and its tiles as they were.
const WELL := Rect2i(14, 17, 3, 2)


## (town.gd, last of all) The hall's tiles open, its things' own ground closed.
static func lay(town) -> void:
	var map = town.main.map
	var well: bool = town.portal == null
	for y in range(HALL.position.y, HALL.end.y):
		for x in range(HALL.position.x, HALL.end.x):
			if not (well and WELL.has_point(Vector2i(x, y))):
				map.walk[y * int(map.w) + x] = 1
	var L: Array = STAND.duplicate()
	if town.cage_up:
		L.append(CAGE)
	if well:
		L.append([12.45, 6.45, 0.3, 0.3, "staves"])
	town.set_meta("stand", L)
	var was = map.fence
	map.fence = func(x: float, y: float, r: float) -> bool:
		for q in L:
			if absf(x - q[0]) < q[2] + r and absf(y - q[1]) < q[3] + r:
				return false
		return was == null or was.call(x, y, r)
