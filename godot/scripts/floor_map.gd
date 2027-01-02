## A floor's layout as the game's own map-maker laid it (game/level.ts makeDungeon, saved by tools/godot_export.ts):
## its tiles, the art variant of each, and the walk grid (floor a body may stand on: floor less solid props and cut tiles).
## And its DOORS AND GATES (game/doors.ts), each as the game keeps it ({kind, room, alongX, a, plane, out, tiles, way, piers,
## middle, open, want}: doors.gd moves them): the SHUT grid, 1 on the tile of a door that is shut and on the three of a gate
## that is down, which holds monsters and stops sight and shots (a door never holds the hero: it is open before he is there;
## a gate that is down is out of the walk grid too); and the PIER grid, the stone either side of a door.
extends RefCounted

const VOID := 0
const FLOOR := 1
const WALL := 2
const PIT := 3
## THE OPEN DUNES' own height field while he is on them (desert.gd), or null: every other floor's heights are its tiles'
var dunes = null
## (the dunes' great banks, a tile each: 1, too steep for any way to lead over; empty on every other floor)
var steep := PackedByteArray()
## (where its boss waits: desert.gd begun)
var end := Vector2.ZERO

## THE PRACTICE ROOM'S arena (game/level.ts ARENA): its bounds and its middle, where its packs may come (null elsewhere)
var practice = null
var depth := 1
var map_seed := 0
var w := 0
var h := 0
var tiles := PackedByteArray()
var variant := PackedByteArray()
## (the tiles cut corner to corner, game/cut.ts: 0 none, 1 far, 2 near, 3 left, 4 right, and 5 to 8 the same cut low)
var cut := PackedByteArray()
var walk := PackedByteArray()
## LEDGES AND STAIRS (game/height.ts): how many levels up each floor tile stands (less than 0: sunken); which floor tiles are
## a flight of stairs and which way each goes up (1: toward -y, 2: toward -x); and the side steps a body may take from each
## tile by the rules of height, as the game made them (bits: 1 to +x, 2 to -x, 4 to +y, 8 to -y; empty: a floor all of one
## height, every step as it always was).
var height := PackedInt32Array()
var stair := PackedByteArray()
var step := PackedByteArray()
var start := Vector2.ZERO
## (the way he faces as he comes in, where the export says: tools/godot_export.ts)
var start_face := Vector2.ZERO
var rooms: Array = []
var doors: Array = []
## The chests, barrels and urns ({i, kind, x, y, tx, ty, state, solid}: props.gd opens and breaks them).
var props: Array = []
var shut := PackedByteArray()
var pier := PackedByteArray()
## (any floor: its names ({name, level}: defs.ts floorTitle), its ways on as the game keeps them (game/ways.ts: ways.gd, for
## the floors whose look is recorded from the game), where the fallen wordsmith lies)
var title := {}
var ways = null
var body = null
## THE STAIRWELL DOWN (game/ways.ts stairSpots): the places in the boss's hall where it may open, {x, y, way}, the nearest
## his hall's middle first (stairs.gd opens it as he falls); and the floor's waypoint {x, y}, where it has one.
var stairs: Array = []
var waypoint = null
## THE TRAPS (game/traps.ts): spike floors {kind, x, y, w, h, phase} and dart walls {kind, x, y, w, h, slot} (traps.gd).
var hazards: Array = []
## THE MIX (game/dungeon.ts): each lever's tile and the room whose way in its gate bars, {x, y, room} (a prop of kind
## "lever" stands on it); the rooms carry `gated`, `nook` and `locks` where the map-maker marked them.
var levers: Array = []
## (the room each pack is of, by the pack's id: a room that locks counts the living of its own packs inside it)
var packs: Array = []
## (FLOOR 7 LONGER: the Ledge Road's lookouts [{x, y, rx, ry, rot, wob, seed, room}], no monster within 12 tiles of one; [] elsewhere:
## shuffle_visit.gd keeps it so as it lays the packs anew)
var lookouts: Array = []
## QUESTS15, floor 3 while its furnace burns: {crank (its place among the props), keeper (the Stoker's id), gate (the door its
## fire bars), room, spot}, and the Stoker's arena {room, hall, furnace, crank, keeper}; null elsewhere.
var furnace = null
var arena = null
## FLOOR 5: the temple's door and its keys {door, keys, need, chain, at} (game/temple_door.ts), and the bone heaps of the
## Fleshmancer's hall [{x, y}]; null elsewhere.
var temple = null
var heaps = null
## FLOOR 5 LONGER (main.gd LONGER): where the two keybearers stand before the temple door, as the map-maker found the ground before
## it {knife, flame, face, room, mid} (game/temple_door.ts keyGateSpots; key_gate.gd); null on today's floor (key_gate.gd's own spots)
var key_gate = null
## THE DESCENT'S OPEN GROUND (floors 6 and down: game/act1_layout.ts Land; land.json beside the layout, tools/godot_export.ts):
## {kind, areas: [{role, room, blob: {x, y, rx, ry, rot, wob, seed}}]}; null on a floor that has none. And A FENCE that is no
## wall of its tiles (Level.fence: the Hollow Stag's wood closing in, act1/stag.gd): a Callable (x, y, r) -> bool, whether a body
## of radius r may stand at (x, y); null, none. `fits` asks it first, as game.ts free does.
var land = null
var fence = null
## (THE SHAFT'S RIM: a step one of its round things refused, taken round it: rim.gd round_step; hero.gd _slide)
var rounder := Callable()
## Set by it while it leads him out of a crook: every step of his is asked of it till he is out (act2/censor_busts.gd rounds).
var rounder_held := false
## THE CANYON WALLS ROUND (his words, 18 Dec 2026, from play: “The collision on canyon walls is bad”): on the floors whose rock is
## painted round and ragged over the tiles (art/terrain.ts: floors 6 to 10, ROUND_ROCK_FLOORS), what holds a body off is
## the rock's own shape as the painter rounds it, not the square of tiles the body spans: a body is a disc; a tile of rock (or of the
## drop) holds it off where the disc meets the tile, and each corner of the rock that stands out into the floor (a whole tile's, and
## each tooth of a run of half tiles cut corner to corner) is rounded ROUND_ROCK_R across. Measured (tools/canyon_walls.ts: the floor
## as painted against `fits`, a tenth of a tile apart, every laying of the two floors), and run along the walls by the phone's stick
## (check_canyon_walls.gd). Blocking only: nothing painted changes. `--canyonwalls=0` for a run without it.
static var ROUND_ROCK := true
const ROUND_ROCK_R := 0.5
## (the floors of the descent's open ground, all painted by that painter: 6 the Quarry, 7 the Ledge Road, 8 Echo Canyon, 9 the
## Pinewood, 10 the Sunken Fen)
const ROUND_ROCK_FLOORS := [6, 7, 8, 9, 10]
var round_rock := false
## THE LONE HALF TILES (his “bad collision”: an invisible bump in open ground): a tile cut corner to corner standing alone in open
## floor, with no rock round it, is painted as the painter's field makes it (tools/canyon_walls.ts, each looked at in the game):
## as NOTHING (`clear`: it is floor, and blocks nothing), or as a small round HOLE (`holes`: [the tiles, the hole's middle and
## radius]: it blocks as that disc). Those the painter joins to a wall are left to the wall's own rounding. By laying.
const LONE := {
	"floor7v3": {"clear": [[179, 115], [158, 127]], "holes": [[[231, 85], [232, 85], 232.0, 85.65, 0.34], [[185, 110], [185, 111], 185.43, 111.05, 0.28]]},
	"floor7v3_n1": {"clear": [[60, 274]], "holes": []},
	"floor7v3_n2": {"clear": [[269, 45], [84, 187]], "holes": []},
	"floor7v3_n3": {"clear": [[263, 73], [263, 74]], "holes": [[[172, 126], [172, 127], 172.81, 127.23, 0.55]]},
	"floor9": {"clear": [[38, 82]], "holes": []},
	"floor9_n3": {"clear": [[36, 91], [36, 92]], "holes": []},
}
## (by tile: 1 a lone half tile painted as nothing; 2 + k one of hole k's; 0 any other)
var lone := PackedByteArray()
var _holes: Array = []
## (floor 10, THE FEN'S WALKWAYS REMADE, act1/f10_walkways.gd, its switch on: the walkways' ground, what his step along them goes
## by (hero.gd _slide); and the tiles the monsters' flow goes over (monsters.gd _pass), all walkable ground where it is empty)
var walkways = null
## (a place whose ground is not everywhere the same says what a step sounds like where it lands, "" where it is as its floor's: jungle/troll_way.gd)
var steps_by := Callable()
## (floor 10, ITS WAY IN TO ITS BOSS, act1/f10_gate.gd, its switch on: the causeway's site, and what keeps the monsters off it, a
## callable (x, y, r) -> true where a monster may not be: monsters.gd clear)
var f10gate = null
var keep_off = null
var nav := PackedByteArray()
## (floor 10, THE SWAMP COLOSSUS'S STONE: its middle {cx, cy}, the world point; and the landing on the boss's ground the hero is
## carried across to it from {x, y}: game/act1_layout.ts. Null elsewhere.)
var stone = null
var landing = null
## (floor 12, QUESTS1115: THE CRIER'S JAR in the Rat King's nest, {i, x, y, tx, ty, solid}: act2/quest1115.gd)
var jar = null
## (QUESTS1620: floor 12's second jar, the knight-captain's voice, {i, x, y, tx, ty}; floor 19's knight-captain at his post, {x, y}:
## act3/quest1620.gd)
var captain_jar = null
var captain = null


func _init(path: String) -> void:
	var land_path := path.get_base_dir() + "/land.json"
	if preload("res://scripts/packed.gd").has(land_path):
		land = JSON.parse_string(preload("res://scripts/packed.gd").text(land_path))
	var data: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text(path))
	depth = int(data["depth"])
	map_seed = int(data["seed"])
	w = int(data["w"])
	h = int(data["h"])
	tiles = _bytes(data["tiles"])
	variant = _bytes(data["variant"])
	# (the town's layout keeps its stairs down under `stair`, a place, not a grid: only a grid is taken here)
	if data.get("cut") is Array:
		cut = _bytes(data["cut"])
	# (THE CANYON WALLS ROUND: the Ledge Road and Echo Canyon, their rock painted round over the tiles)
	round_rock = ROUND_ROCK and ROUND_ROCK_FLOORS.has(int(data["depth"])) and not cut.is_empty() and not _stepped(data.get("height"))
	var lay := path.get_base_dir().get_file()
	if round_rock and LONE.has(lay):
		lone.resize(int(data["w"]) * int(data["h"]))
		lone.fill(0)
		for t in LONE[lay]["clear"]:
			lone[int(t[1]) * int(data["w"]) + int(t[0])] = 1
		for k in (LONE[lay]["holes"] as Array).size():
			var hl: Array = LONE[lay]["holes"][k]
			_holes.append([Vector2(float(hl[2]), float(hl[3])), float(hl[4])])
			for t in [hl[0], hl[1]]:
				lone[int(t[1]) * int(data["w"]) + int(t[0])] = 2 + k
	if data.get("height") is Array:
		height.resize(data["height"].size())
		for i in data["height"].size():
			height[i] = int(data["height"][i])
	if data.get("stair") is Array:
		stair = _bytes(data["stair"])
	if data.get("step") is Array:
		step = _bytes(data["step"])
	walk = _bytes(data["walk"]) if data["walk"] != null else _floor_grid()
	# (SHOTS OVER THE GAPS: the game's own open grid, for the water it opens to sight: water_open)
	if data.get("open") is Array:
		water_open = _bytes(data["open"])
	_read_low(path.get_base_dir() + "/flat.json")
	start = Vector2(data["start"]["x"], data["start"]["y"])
	end = Vector2(data["boss"]["x"], data["boss"]["y"]) if data.get("boss") is Dictionary else start
	if data["start"].has("fx"):
		start_face = Vector2(data["start"]["fx"], data["start"]["fy"])
	rooms = data["rooms"]
	doors = data.get("doors", [])
	props = data.get("props", [])
	title = data.get("title", {})
	ways = data.get("ways")
	body = data.get("body")
	stairs = data.get("stairs", [])
	waypoint = data.get("waypoint", null)
	hazards = data.get("hazards", [])
	levers = data.get("levers", [])
	packs = data.get("packs", [])
	lookouts = data.get("lookouts", []) if data.get("lookouts") is Array else []
	furnace = data.get("furnace")
	arena = data.get("arena")
	temple = data.get("temple")
	heaps = data.get("heaps")
	key_gate = data.get("keyGate")
	stone = data.get("stone")
	landing = data.get("landing")
	jar = data.get("jar")
	captain_jar = data.get("captainJar")
	captain = data.get("captain")
	practice = data.get("practice")
	shut.resize(w * h)
	pier.resize(w * h)
	for d in doors:
		if d["kind"] == "door" and int(d["want"]) == 0:
			for i in d["way"]:
				shut[int(i)] = 1
		for i in d["piers"]:
			pier[int(i)] = 1


## (THE CULT'S GATES AT THE MAP'S EDGE: the first of the rows grown past the floor's south edge for their halls, or -1: grow_south)
var grown_from := -1


## THE CULT'S GATES AT THE MAP'S EDGE (act1/altar_rooms.gd): `rows` more rows of nothing past the floor's south edge, where the
## halls beyond its gates are laid. Every tile keeps its number (y * w + x: w does not change), so all that counts tiles by
## their numbers (the doors' ways, the look's fog, the props) goes on as it did. Done as the floor is laid, before anything else
## sizes itself by it.
func grow_south(rows: int) -> void:
	if rows <= 0:
		return
	if grown_from < 0:
		grown_from = h
	var n := rows * w
	tiles.resize(tiles.size() + n)
	variant.resize(variant.size() + n)
	walk.resize(walk.size() + n)
	shut.resize(shut.size() + n)
	pier.resize(pier.size() + n)
	if not cut.is_empty():
		cut.resize(cut.size() + n)
	if not height.is_empty():
		height.resize(height.size() + n)
	if not stair.is_empty():
		stair.resize(stair.size() + n)
	if not step.is_empty():
		step.resize(step.size() + n)
	if _gaps_made:
		gap.resize(gap.size() + n)
	if not low.is_empty():
		low.resize(low.size() + n)
	h += rows


func tile(tx: int, ty: int) -> int:
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return VOID
	return tiles[ty * w + tx]


func walkable(tx: int, ty: int) -> bool:
	return tx >= 0 and ty >= 0 and tx < w and ty < h and walk[ty * w + tx] != 0


## Ground a monster may walk on: the walk grid, less a shut door (game.ts free and slide, with the shut grid).
func passable(tx: int, ty: int) -> bool:
	return walkable(tx, ty) and shut[ty * w + tx] == 0


## Shut tiles that are seen through (a gate of bars: act1/warden_gate.gd): only the hero's sight asks (sight.gd).
var bars := {}


## Whether sight and shots pass a tile: floor (or a pit), not a shut door nor a gate that is down (game/level.ts open).
func open_at(tx: int, ty: int) -> bool:
	var t := tile(tx, ty)
	return (t == FLOOR or t == PIT) and shut[ty * w + tx] == 0


## SHOTS OVER THE GAPS (SHOOT_OVER). His words, 11 Dec 2026, 07:04: “Allow projectiles or targeted abilities to be shot over flat
## “invisible” walls like from one island to another in level 10, or over a canyons cliff in level 7.  Allow players to swipe over
## them as well.  And see enemies on the other side.”
## A GAP holds back a body but is no wall: a pit (the fen's water by its islands, the Ledge Road's drop by the trail, the Undercity's
## cistern), the open water or drop past it (a WALL tile in the grid, but painted as water or as the drop: no floor within GAP_FLOOR
## tiles of it, a pit within GAP_PIT: game/act1_layout.ts makes a pit of the water and the drop within 3 tiles of floor, and leaves
## the rest WALL), a river's and a race's water (a WALL tile the game's own open grid opens to sight: the Pinewood's river, the
## Millrace's river and race: game/water.ts LEAP_WATER, on in the game), and the half tiles cut corner to corner at a gap's edge.
## With it on:
##   - sight goes over a gap (sight.gd, monsters.gd sees: the hero sees an enemy on the far side and may aim at it, and the monsters
##     see him, fair both ways);
##   - what the hero sends flying goes over a gap (heroes/kit.gd, warrior_arms.gd: hero.gd shot_clear), and so do the monsters'
##     arrows, bolts and great arrows (monsters.gd _fly);
##   - a swipe that leaps (the Lunge, the blinks and leaps of _reach_point) lands across a gap where he sees ground he may stand on
##     within its reach, and otherwise short of it, on the near side; the Ranger's roll goes over a gap the same way, or stops at its
##     edge (heroes/ranger.gd). No move ever ends with him standing in a gap.
## AND ALL THAT LIES LOW (`low`). His words, 27 Dec 2026, he and an enemy on two sides of an open grave: “I should be able to shoot over floors and hit
## enemies.  If it's flat and nothing is blocking my eye line I should be able to shoot over it.  Enemies should be able to as well.” Whatever holds a
## body back but is painted no higher than a knee over its floor (an open grave, a pit, a channel, water, lava, the drop, a low rim, rubble) stops no
## shot, no aim, no eye and no swipe across, whatever the grid calls it: WALL, nothing at all, or floor with something solid on it. Which tiles they are
## is asked of the painted place itself, once, for every laying: tools/flat_ground.ts, <laying>/flat.json. What can be broken and what is a door is never of them.
## A real wall (whatever stands higher, a shut door, a solid prop) holds everything as before. OFF until he has seen its
## pictures; `--shootover=1` turns it on for a run (check_shoot_over.gd, `--only=shootover`). With it off nothing here is made and
## nothing goes otherwise.
## ON at his yes to the films, 11 Dec 2026: “Yes, switch it on (Recommended)”; `--shootover=0` turns it off for a run.
static var SHOOT_OVER := true
const GAP_FLOOR := 3
const GAP_PIT := 5
## (1: a gap WALL tile, the open water or drop past the pits; 2: a half tile cut corner to corner at a gap's edge. Made the first
## time it is asked for, with SHOOT_OVER on: _make_gaps)
var gap := PackedByteArray()
var _gaps_made := false
## (1: nobody walks there and nothing painted there stands higher than a knee)
var low := PackedByteArray()
## (whether the floor has raised or sunken ground: flies keeps the rules of height only there)
var _ledges := false


func _read_low(path: String) -> void:
	if not preload("res://scripts/packed.gd").has(path):
		return
	var d: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text(path))
	if int(d["w"]) != w or int(d["h"]) != h:
		push_error("flat.json is of another map: %s" % path)
		return
	low.resize(w * h)
	var runs: Array = d["runs"]
	for k in range(0, runs.size(), 2):
		for i in int(runs[k + 1]):
			low[int(runs[k]) + i] = 1


## Whether a tile holds a body back and is no higher than a knee (a tile somebody may walk on is none; nor is a door's).
func low_at(tx: int, ty: int) -> bool:
	if low.is_empty() or tx < 0 or ty < 0 or tx >= w or ty >= h:
		return false
	var i := ty * w + tx
	return low[i] == 1 and walk[i] == 0 and shut[i] == 0


## Something the game stands at `at` itself (a bell), which the painted place knows nothing of: its tile lies no longer low.
func stands(at: Vector2) -> void:
	for y in range(floori(at.y - 0.5), floori(at.y + 0.5) + 1):
		for x in range(floori(at.x - 0.5), floori(at.x + 0.5) + 1):
			var i := y * w + x
			if i >= 0 and i < low.size():
				low[i] = 0


## A room the game makes in play where there was none (`x`, `y`, `bw`, `bh`: its tiles): the walls round it stand, whatever lay there before, and hold a shot.
func carved(x: int, y: int, bw := 1, bh := 1) -> void:
	if low.is_empty():
		return
	for ty in range(maxi(0, y - 2), mini(h, y + bh + 2)):
		for tx in range(maxi(0, x - 2), mini(w, x + bw + 2)):
			low[ty * w + tx] = 0


## Whether sight and shots pass a tile: open ground (open_at), and with SHOOT_OVER on a gap of open water or drop, or what lies low, too.
func sight_at(tx: int, ty: int) -> bool:
	if open_at(tx, ty):
		return true
	if not SHOOT_OVER or tx < 0 or ty < 0 or tx >= w or ty >= h:
		return false
	if not _gaps_made:
		_make_gaps()
	return gap[ty * w + tx] == 1 or low_at(tx, ty)


## Whether a tile is one a shot flies over though no body stands on it (SHOOT_OVER): a pit, a gap, a cut tile at a gap's edge, what lies low.
func over_at(tx: int, ty: int) -> bool:
	return drop_at(tx, ty) or low_at(tx, ty)


## Whether a tile is open water or the drop, that a body goes down into (rabble.gd, horde.gd): not a grave or a low rim.
func drop_at(tx: int, ty: int) -> bool:
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return false
	if not _gaps_made:
		_make_gaps()
	var i := ty * w + tx
	return shut[i] == 0 and (tiles[i] == PIT or gap[i] != 0)


## Whether something flying of radius `r` may be at (x, y) (SHOOT_OVER): as a body may (fits), and over the gaps too.
func flies(x: float, y: float, r: float) -> bool:
	if fits(x, y, r):
		return true
	if not SHOOT_OVER:
		return false
	if not _gaps_made:
		_make_gaps()
	if fence != null and not fence.call(x, y, r):
		return false
	var hx := floori(x)
	var hy := floori(y)
	# (the rules of height are a body's, and only a ledge's are kept: a pit's corner is flown past, and from over a gap any floor
	# beside it is flown onto)
	var stepped := _ledges and not over_at(hx, hy)
	for ty in range(floori(y - r), floori(y + r) + 1):
		for tx in range(floori(x - r), floori(x + r) + 1):
			if tx < 0 or ty < 0 or tx >= w or ty >= h:
				return false
			if over_at(tx, ty):
				continue
			var i := ty * w + tx
			if shut[i] == 1:
				return false
			var c := int(cut[i]) if i < cut.size() else 0
			if c != 0:
				if body_in_wall(c, tx, ty, x, y, r) or (tiles[i] != FLOOR and tx == hx and ty == hy):
					return false
				continue
			if walk[i] == 0:
				return false
			if stepped and not may_overlap(hx, hy, tx, ty):
				return false
	return true


## THE GAPS (SHOOT_OVER): the distance of every tile from the nearest floor and from the nearest pit, counted in tiles each way and
## corner to corner (as game/act1_layout.ts nearFloor counts it); a WALL tile far enough from floor and near enough a pit is open water
## or drop. Then a river's and a race's water (water_open); then the cut tiles beside any of them.
func _make_gaps() -> void:
	_gaps_made = true
	gap.resize(w * h)
	gap.fill(0)
	var n := w * h
	_ledges = false
	for v in height:
		if v != 0:
			_ledges = true
			break
	var any_pit := false
	for i in n:
		if tiles[i] == PIT:
			any_pit = true
			break
	if any_pit:
		var to_floor := _chebyshev(FLOOR)
		var to_pit := _chebyshev(PIT)
		for i in n:
			if tiles[i] == WALL and to_floor[i] > GAP_FLOOR and to_pit[i] <= GAP_PIT:
				gap[i] = 1
	for i in mini(n, water_open.size()):
		if tiles[i] == WALL and water_open[i] == 1:
			gap[i] = 1
	if cut.is_empty():
		return
	for i in n:
		if cut[i] == 0 or gap[i] != 0:
			continue
		var tx := i % w
		var ty := i / w
		for dy in [-1, 0, 1]:
			for dx in [-1, 0, 1]:
				var x: int = tx + dx
				var y: int = ty + dy
				if x < 0 or y < 0 or x >= w or y >= h:
					continue
				var j := y * w + x
				if tiles[j] == PIT or gap[j] == 1:
					gap[i] = 2
	return


## (THE GAPS: the game's own open grid as the layout has it (tools/godot_export.ts `open`): what sight, shots and what flies pass
## over. Only its WALL tiles are read, the water of a river and a race (game/water.ts markWater); empty where the layout has none)
var water_open := PackedByteArray()


## How far every tile is from the nearest tile of kind `kind`, each way and corner to corner, to GAP_PIT + 2 at most.
func _chebyshev(kind: int) -> PackedInt32Array:
	var n := w * h
	var far := GAP_PIT + 2
	var d := PackedInt32Array()
	d.resize(n)
	for i in n:
		d[i] = 0 if tiles[i] == kind else far
	for y in h:
		for x in w:
			var i := y * w + x
			var v := d[i]
			if v == 0:
				continue
			if x > 0:
				v = mini(v, d[i - 1] + 1)
			if y > 0:
				v = mini(v, d[i - w] + 1)
				if x > 0:
					v = mini(v, d[i - w - 1] + 1)
				if x + 1 < w:
					v = mini(v, d[i - w + 1] + 1)
			d[i] = v
	for y in range(h - 1, -1, -1):
		for x in range(w - 1, -1, -1):
			var i := y * w + x
			var v := d[i]
			if v == 0:
				continue
			if x + 1 < w:
				v = mini(v, d[i + 1] + 1)
			if y + 1 < h:
				v = mini(v, d[i + w] + 1)
				if x + 1 < w:
					v = mini(v, d[i + w + 1] + 1)
				if x > 0:
					v = mini(v, d[i + w - 1] + 1)
			d[i] = v
	return d


## Whether a tile is the stone either side of a door.
func pier_at(tx: int, ty: int) -> bool:
	return tx >= 0 and ty >= 0 and tx < w and ty < h and pier[ty * w + tx] == 1


## The room of that id, or an empty one.
func room(id: int) -> Dictionary:
	for r in rooms:
		if int(r.get("id", -1)) == id:
			return r
	return {}


## Raised whenever a door's `want` is set (doors.gd, temple.gd): what has been worked out from which doors are shut holds till then
## (monsters.gd _shut_fast).
static var doors_set := 0


## Whether a place is inside a room.
static func in_room(r: Dictionary, at: Vector2) -> bool:
	return not r.is_empty() and at.x >= r["x"] and at.y >= r["y"] and at.x < r["x"] + r["w"] and at.y < r["y"] + r["h"]


## The faces of the wall block at tile `i` that have floor before them (render/walls.ts wallFaces): 1 the one turned to
## screen-left (floor at y + 1), 2 the one turned to screen-right (floor at x + 1); a tile cut away on that side is no floor.
func wall_faces(i: int) -> int:
	var tx := i % w
	var ty := i / w
	var out := 0
	if ty + 1 < h and _open_cut(i + w, 4):
		out += 1
	if tx + 1 < w and _open_cut(i + 1, 3):
		out += 2
	return out


func _open_cut(j: int, shut_cut: int) -> bool:
	var c := int(cut[j]) if j < cut.size() else 0
	return tiles[j] == PIT or (tiles[j] == FLOOR and c != 1 and c != shut_cut)


# --- THE GROUND A BODY STANDS ON: heights, steps and the tiles cut corner to corner (game/height.ts, game/cut.ts, game.ts free
# and slide) ---

## How high one level of raised floor stands, in picture pixels (engine/iso.ts LEDGE_H, 12 game pixels).
const LEDGE_H := 24.0
## The stone on either side of a door holds a body off by no more than this, however big the body (game/doors.ts PIER_HOLD).
const PIER_HOLD := 0.4
const R2 := 0.7071067811865476


## How many levels up the GROUND is at a place (height.ts levelAt): a whole number on plain floor; on a flight of stairs it
## rises evenly from the foot to the head; 0 off the map, in a wall and over a pit.
func level_at(x: float, y: float) -> float:
	var tx := floori(x)
	var ty := floori(y)
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return 0.0
	var i := ty * w + tx
	if tiles[i] != FLOOR:
		return 0.0
	var base := float(height[i]) if i < height.size() else 0.0
	var st := int(stair[i]) if i < stair.size() else 0
	if st == 1:
		return base + clampf(1.0 - (y - ty), 0.0, 1.0)
	if st == 2:
		return base + clampf(1.0 - (x - tx), 0.0, 1.0)
	return base


## How far up the screen what stands at a place is drawn, in picture pixels (the renderer's camera lift).
func lift_at(x: float, y: float) -> float:
	if dunes != null:
		return dunes.at(x, y)
	return level_at(x, y) * LEDGE_H


## Which half of a cut tile is wall (cut.ts cutHalf): 1 far, 2 near, 3 left, 4 right; 0 for a whole tile.
static func cut_half(c: int) -> int:
	return c if c <= 4 else c - 4


## How far a place in a tile's own measure lies INTO the wall half of a tile cut `c`, in tiles (less than 0: out on the floor).
static func into_wall(c: int, u: float, v: float) -> float:
	match cut_half(c):
		1:
			return (1.0 - u - v) * R2
		2:
			return (u + v - 1.0) * R2
		3:
			return (v - u) * R2
		4:
			return (u - v) * R2
	return -1.0


static func _from_stretch(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
	var dx := bx - ax
	var dy := by - ay
	var len := dx * dx + dy * dy
	var t := clampf(((px - ax) * dx + (py - ay) * dy) / len, 0.0, 1.0) if len > 0.0 else 0.0
	var qx := ax + dx * t - px
	var qy := ay + dy * t - py
	return qx * qx + qy * qy


## Does a round body `r` across its half, its middle at (x, y), reach into the wall half of the cut tile (tx, ty)
## (cut.ts bodyInWall)?
static func body_in_wall(c: int, tx: int, ty: int, x: float, y: float, r: float) -> bool:
	var u := x - tx
	var v := y - ty
	if u >= 0.0 and u <= 1.0 and v >= 0.0 and v <= 1.0 and into_wall(c, u, v) > 0.0:
		return true
	var k: Array
	match cut_half(c):
		1:
			k = [1, 0, 0, 1, 0, 0]
		2:
			k = [1, 0, 0, 1, 1, 1]
		3:
			k = [0, 0, 1, 1, 0, 1]
		_:
			k = [0, 0, 1, 1, 1, 0]
	var near := r * r - 1e-9
	return _from_stretch(u, v, k[0], k[1], k[2], k[3]) < near or _from_stretch(u, v, k[2], k[3], k[4], k[5]) < near or _from_stretch(u, v, k[4], k[5], k[0], k[1]) < near


## Is a place in the wall half of a tile cut corner to corner (cut.ts inWall)?
func in_wall(x: float, y: float) -> bool:
	var tx := floori(x)
	var ty := floori(y)
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return false
	var c := int(cut[ty * w + tx]) if ty * w + tx < cut.size() else 0
	return c != 0 and into_wall(c, x - tx, y - ty) > 0.0


## May a body whose middle is on tile (hx, hy) also lie over the tile (tx, ty) next to it (height.ts mayOverlap)? Over a
## diagonal one only if it could get there both ways round: the corner of a ledge and of a flight of stairs are solid.
func may_overlap(hx: int, hy: int, tx: int, ty: int) -> bool:
	var dx := tx - hx
	var dy := ty - hy
	if dx == 0 and dy == 0:
		return true
	var i := hy * w + hx
	var bx := 1 if dx > 0 else 2
	var by := 4 if dy > 0 else 8
	if dy == 0:
		return step[i] & bx != 0
	if dx == 0:
		return step[i] & by != 0
	return step[i] & bx != 0 and step[i + dx] & by != 0 and step[i] & by != 0 and step[i + dy * w] & bx != 0


## (a floor with heights: its ledges block by its rules of height, not by this)
static func _stepped(hgt) -> bool:
	if not (hgt is Array):
		return false
	for v in hgt:
		if int(v) != 0:
			return true
	return false


## THE CANYON WALLS ROUND: is world (x, y) rock, by the tiles (a tile no one stands on that is not floor, the wall half of a cut tile)?
func _rock_at(x: float, y: float) -> bool:
	var tx := floori(x)
	var ty := floori(y)
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return true
	var i := ty * w + tx
	var c := int(cut[i]) if i < cut.size() else 0
	if c != 0:
		return into_wall(c, x - tx, y - ty) > 0.0
	return tiles[i] != FLOOR


const _RING := 0.22


## Does the rock's corner at (px, py) stand out into the floor: less than half of a little ring round it rock?
func _stands_out(px: float, py: float) -> bool:
	var n := 0
	for k in 16:
		var a := (k + 0.5) / 16.0 * TAU
		if _rock_at(px + cos(a) * _RING, py + sin(a) * _RING):
			n += 1
	return n < 8


## How far (x, y) is from a convex shape of rock (its corners in order round it), each corner of it that stands out into the floor
## rounded ROUND_ROCK_R across; 0 inside it.
func _to_shape(poly: PackedVector2Array, x: float, y: float) -> float:
	var n := poly.size()
	var c := Vector2(x, y)
	var inside := true
	var sgn := 0.0
	for k in n:
		var a := poly[k]
		var b := poly[(k + 1) % n]
		var cr := (b - a).cross(c - a)
		if cr != 0.0:
			if sgn == 0.0:
				sgn = signf(cr)
			elif signf(cr) != sgn:
				inside = false
	var trim := PackedFloat32Array()
	trim.resize(n)
	var mids := PackedVector2Array()
	mids.resize(n)
	var radii := PackedFloat32Array()
	radii.resize(n)
	for k in n:
		var p := poly[k]
		var u := poly[(k + n - 1) % n] - p
		var v := poly[(k + 1) % n] - p
		if not _stands_out(p.x, p.y):
			trim[k] = 0.0
			radii[k] = -1.0
			continue
		var th := u.angle_to(v)
		th = absf(th)
		var t := minf(ROUND_ROCK_R / tan(th / 2.0), minf(u.length(), v.length()) * 0.5)
		var rr := t * tan(th / 2.0)
		var bis := (u.normalized() + v.normalized()).normalized()
		trim[k] = t
		radii[k] = rr
		mids[k] = p + bis * (rr / sin(th / 2.0))
	var best := INF
	for k in n:
		var a := poly[k]
		var b := poly[(k + 1) % n]
		var L := a.distance_to(b)
		var d := (b - a) / L
		var s := clampf((c - a).dot(d), trim[k], L - trim[(k + 1) % n])
		best = minf(best, c.distance_to(a + d * s))
	var in_arc := false
	for k in n:
		if radii[k] < 0.0:
			continue
		var p := poly[k]
		var t1 := p + (poly[(k + n - 1) % n] - p).normalized() * trim[k]
		var t2 := p + (poly[(k + 1) % n] - p).normalized() * trim[k]
		var m := mids[k]
		var wv := c - m
		var c1 := (t1 - m).cross(wv)
		var c2 := wv.cross(t2 - m)
		var c3 := (t1 - m).cross(t2 - m)
		if signf(c1) == signf(c3) and signf(c2) == signf(c3):
			var dd := wv.length() - radii[k]
			best = minf(best, absf(dd))
			if inside and dd > 0.0:
				in_arc = true
	if inside and not in_arc:
		return 0.0
	return best


const _TRI := {1: [Vector2(0, 0), Vector2(1, 0), Vector2(0, 1)], 2: [Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)], 3: [Vector2(0, 0), Vector2(1, 1), Vector2(0, 1)], 4: [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1)]}


## Does a disc r round at (x, y) meet the rock tile (tx, ty), its corners that stand out rounded?
func _touches_rock(tx: int, ty: int, x: float, y: float, r: float) -> bool:
	var o := Vector2(tx, ty)
	return _to_shape(PackedVector2Array([o, o + Vector2(1, 0), o + Vector2(1, 1), o + Vector2(0, 1)]), x, y) < r


## Does a disc r round at (x, y) meet the wall half of the tile (tx, ty) cut `c`, its corners that stand out rounded?
func _touches_cut(c: int, tx: int, ty: int, x: float, y: float, r: float) -> bool:
	var o := Vector2(tx, ty)
	var poly := PackedVector2Array()
	for q in _TRI[cut_half(c)]:
		poly.append(o + q)
	return _to_shape(poly, x, y) < r


## Does a body of radius r fit at (x, y) (game.ts free, on the walk grid)? Every tile under it must be one a body may stand
## on; on a floor with heights it lies over ground of one height only (a ledge is as solid as a wall, a flight of stairs is
## entered at its ends); the floor half of a tile cut corner to corner may be stood on, its wall half holds a body off.
## `flat`: the walls and the things alone, as if the floor were all of one height. `held`: a monster's step, which a shut
## door holds.
func fits(x: float, y: float, r: float, flat := false, held := false) -> bool:
	# (a fence that is no wall of its tiles: game.ts free)
	if fence != null and not fence.call(x, y, r):
		return false
	var hx := floori(x)
	var hy := floori(y)
	var stepped := not flat and not step.is_empty()
	var big := r > PIER_HOLD
	for ty in range(floori(y - r), floori(y + r) + 1):
		for tx in range(floori(x - r), floori(x + r) + 1):
			if tx < 0 or ty < 0 or tx >= w or ty >= h:
				return false
			var i := ty * w + tx
			if held and shut[i] == 1:
				return false
			if big and pier[i] == 1 and (tx < floori(x - PIER_HOLD) or tx > floori(x + PIER_HOLD) or ty < floori(y - PIER_HOLD) or ty > floori(y + PIER_HOLD)):
				continue
			var c := int(cut[i]) if i < cut.size() else 0
			if c != 0 and not lone.is_empty() and lone[i] != 0:
				# (THE LONE HALF TILES: painted as nothing, floor; painted as a small hole, that disc)
				if lone[i] >= 2:
					var hole: Array = _holes[lone[i] - 2]
					if Vector2(x, y).distance_to(hole[0]) < r + float(hole[1]):
						return false
				continue
			if c != 0:
				if (_touches_cut(c, tx, ty, x, y, r) if round_rock else body_in_wall(c, tx, ty, x, y, r)):
					return false
				if tiles[i] != FLOOR:
					# (a cut WALL tile is nothing in its other half: nobody's middle is ever in one; its shape alone holds a body off)
					if tx == hx and ty == hy:
						return false
					continue
			elif walk[i] == 0:
				# (THE CANYON WALLS ROUND: a tile of rock or of the drop holds the disc off by its own rounded shape)
				if round_rock and tiles[i] != FLOOR and not (tx == hx and ty == hy) and not _touches_rock(tx, ty, x, y, r):
					continue
				return false
			if stepped and not may_overlap(hx, hy, tx, ty):
				if not (big and tx != hx and ty != hy and (pier[hy * w + tx] == 1 or pier[ty * w + hx] == 1)):
					return false
	return true


## Move a body, sliding along walls (game.ts slide): each half of the step taken where the body fits; a wall that slants (a tile
## cut corner to corner) slid along; a body astride a ledge walks as if the floor were of one height until it is on ground
## of one height again. Where it ends.
func slide(at: Vector2, r: float, d: Vector2, held := false) -> Vector2:
	if held:
		# (a monster that already lies over a shut door's tile, set down there by the dice, is not held: it walks out of it)
		for ty in range(floori(at.y - r), floori(at.y + r) + 1):
			for tx in range(floori(at.x - r), floori(at.x + r) + 1):
				if tx >= 0 and ty >= 0 and tx < w and ty < h and shut[ty * w + tx] == 1:
					held = false
	var b := at
	var ok_x := d.x != 0.0 and fits(b.x + d.x, b.y, r, false, held)
	if ok_x:
		b.x += d.x
	var ok_y := d.y != 0.0 and fits(b.x, b.y + d.y, r, false, held)
	if ok_y:
		b.y += d.y
	if (ok_x or d.x == 0.0) and (ok_y or d.y == 0.0):
		return b
	if not cut.is_empty():
		if d.x != 0.0 and not ok_x:
			b = _slide_along_cut(b, r, Vector2(d.x, 0.0), held)
		if d.y != 0.0 and not ok_y:
			b = _slide_along_cut(b, r, Vector2(0.0, d.y), held)
	if step.is_empty() or fits(b.x, b.y, r) or not fits(b.x, b.y, r, true):
		return b
	if d.x != 0.0 and not ok_x and fits(b.x + d.x, b.y, r, true, held):
		b.x += d.x
	if d.y != 0.0 and not ok_y and fits(b.x, b.y + d.y, r, true, held):
		b.y += d.y
	return b


## The step a slanting wall refused, taken along the cut instead, at the pace the step had along it (game.ts slideAlongCut).
func _slide_along_cut(b: Vector2, r: float, d: Vector2, held: bool) -> Vector2:
	var n := b + d
	var c := 0
	for ty in range(floori(n.y - r), floori(n.y + r) + 1):
		if c != 0:
			break
		for tx in range(floori(n.x - r), floori(n.x + r) + 1):
			if tx < 0 or ty < 0 or tx >= w or ty >= h:
				continue
			var i := ty * w + tx
			var ci := int(cut[i]) if i < cut.size() else 0
			if ci != 0 and body_in_wall(ci, tx, ty, n.x, n.y, r):
				c = ci
				break
	if c == 0:
		return b
	var half := cut_half(c)
	var a := Vector2(R2, -R2) if half == 1 or half == 2 else Vector2(R2, R2)
	var along := d.dot(a)
	if absf(along) < 1e-9:
		return b
	var s := a * along
	if fits(b.x + s.x, b.y + s.y, r, false, held):
		return b + s
	return b


## A way opened through a wall on a floor with heights (floor 3's door out the back, floor 4's cave: game.ts joinSteps): the
## rules of height were laid when its tiles were wall and know no step onto them; each is joined to the others and to every
## tile walked on beside it that is not a stair.
func join_steps(opened: Array) -> void:
	if step.is_empty():
		return
	for i in opened:
		var x: int = int(i) % w
		var y: int = int(i) / w
		for q in [[1, 0, 1, 2], [-1, 0, 2, 1], [0, 1, 4, 8], [0, -1, 8, 4]]:
			var nx: int = x + q[0]
			var ny: int = y + q[1]
			if nx < 0 or ny < 0 or nx >= w or ny >= h:
				continue
			var n := ny * w + nx
			if not opened.has(n) and (walk[n] != 1 or tiles[n] != FLOOR or (n < stair.size() and stair[n] != 0)):
				continue
			step[int(i)] = step[int(i)] | q[2]
			step[n] = step[n] | q[3]


func variant_at(tx: int, ty: int) -> int:
	return variant[ty * w + tx]


func _bytes(list: Array) -> PackedByteArray:
	var out := PackedByteArray()
	out.resize(list.size())
	for i in list.size():
		out[i] = int(list[i])
	return out


func _floor_grid() -> PackedByteArray:
	var out := PackedByteArray()
	out.resize(tiles.size())
	for i in tiles.size():
		out[i] = 1 if tiles[i] == FLOOR else 0
	return out


# --- THE DESCENT'S OPEN GROUND (game/act1_layout.ts) ---

## The area of the open ground with that role ('boss', 'start', 'lair', ...), {role, room, blob}; null if the floor has none.
func area(role: String):
	if land == null:
		return null
	for a in land.get("areas", []):
		if a.get("role", "") == role:
			return a
	return null


## blobDist: how far into a blob `b` ({x, y, rx, ry, rot, wob, seed}) the point `p` is: below 1 inside.
static func blob_dist(b: Dictionary, p: Vector2) -> float:
	var c := cos(float(b["rot"]))
	var s := sin(float(b["rot"]))
	var u := ((p.x - float(b["x"])) * c + (p.y - float(b["y"])) * s) / float(b["rx"])
	var v := (-(p.x - float(b["x"])) * s + (p.y - float(b["y"])) * c) / float(b["ry"])
	var d := Vector2(u, v).length()
	var a := atan2(v, u)
	var wob := float(b.get("wob", 0.0))
	var k := 1.0 + wob * (_noise(cos(a) * 1.6 + float(b["seed"]), sin(a) * 1.6, 77) - 0.5) * 2.0 if wob != 0.0 else 1.0
	return d / k


## (act1_layout.ts noise: steady noise in 0..1, a cell a unit, for the edges' wander)
static func _noise(x: float, y: float, k: int) -> float:
	var xi := floori(x)
	var yi := floori(y)
	var fx := x - xi
	var fy := y - yi
	var u := fx * fx * (3.0 - 2.0 * fx)
	var v := fy * fy * (3.0 - 2.0 * fy)
	var a := _hash(xi, yi, k)
	var b := _hash(xi + 1, yi, k)
	var c := _hash(xi, yi + 1, k)
	var d := _hash(xi + 1, yi + 1, k)
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v


static func _hash(x: int, y: int, k: int) -> float:
	var h := (x * 374761393 + y * 668265263 + k * 2147483647) & 0xFFFFFFFF
	h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
	return (h ^ (h >> 16)) / 4294967296.0
