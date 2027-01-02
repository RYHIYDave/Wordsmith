## THE RIFT, HOW IT PLAYS (its name in files only; players are shown none). BEHIND ITS SWITCH, OFF (rift.gd RIFT, `--rift=1`): with it off
## nothing here is made. Its look is rift.gd's; its figures rift_figs.gd's; its guardian rift_wolf.gd's.
##   WHERE: one visit in ONE_IN of a floor from FROM on (an endless level's too), one shimmer, off the straight way, clear of where he
##     comes in, of the boss's ground and of the floor's other encounters. A place whose whole circle is floor is taken where the floor
##     has one. SOME FLOORS HAVE NONE (the Ledge Road and Echo Canyon, floors 7 and 8, have not one of 4 tiles): there it opens where the
##     most of it is floor, and THE ICE IS REAL GROUND WHILE IT LIES THERE (`_ground`): he walks everywhere he sees ice. Never where the
##     ice would join two stretches of the floor that are far apart by foot; one left on it as it shuts is carried in with the rim.
##   IT OPENS as he comes within TOUCH of it, or as the first dies at it: to OPEN tiles, in OPENS seconds (`_ripping`), and nothing hurts him in them.
##   IT SHUTS: SHUT tiles a second, whether he is in it or not, times his hero's own number (PULL_AT). LIFE TAKEN HOLDS IT (GIVES): what
##     he takes off one of them runs the rim out at once by that share of what its whole life gives, its death the rest; never past MOST.
##   WHAT COMES OUT: waves of WAVE over the rim, no more than AT_ONCE on their feet, of the floor's own strength.
##     Fewer as it draws in; one off the ice melts, and gives nothing.
##   HELD OPEN for HOLD seconds: its guardian. The rim is thrown out to CHIEF_R as it steps through, and then draws in again (CHIEF_PULL),
##     and its place's own keep coming, one or two at a time (CHIEF_EVERY): it must be beaten before the tear shuts. Beaten, it mends
##     itself and leaves a chest.
##   SHUT TOO EARLY (under GONE tiles): it snaps shut and what came out of it melts. Nothing is lost.
##   NOTHING OF IT IS SAVED: a game brought back onto the floor has none (main.gd _visit_kept); the app only put away, it is shut as he
##     comes back.
## WHAT IT PAYS (the floor's fairness): no gold and no things from what comes out. Of the experience of a plain one of the floor's: a SHARE
##   for each of the first PAID kills and none after; the guardian CHIEF_XP. In all at most 12 plain ones' worth. The chest is the prize
##   (`prize`): a rare piece of the next floor's, a vault's chest's gold, and one time in WORD_IN a word.
extends Node2D

const Look := preload("res://scripts/rift.gd")
const Figs := preload("res://scripts/rift_figs.gd")
const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const DIR := "res://assets/rift/"

## (HOW OFTEN: one visit in so many of a floor; of an endless level)
const ONE_IN := 3
const ONE_IN_ENDLESS := 3
## (none on the floors before this one until he has come as far as it)
const FIRST := 3
## (its middle never nearer the floor's end than this: ten tiles from its rim at its widest)
const END_OFF := 17.5
const WORD_IN := 3
## (the floor its monsters are at their lightest on: LIGHT)
const FROM := 2
const TOUCH := 1.25
const OPEN := 6.2
## (its opening: all of it, and how long the floor swells before it breaks, seconds)
const OPENS := 1.6
const SWELL := 0.62
const SHUT := 0.3
## (and so much more by HARD seconds: the longer it is held the harder it pulls)
const SHUT_MORE := 0.38
const HARD := 25.0
## (a wide tear mends harder than a narrow one: so much more, a share, for each tile past 4, and less under it)
const WIDE := 0.16
## (between two waves, once no more than FEW of the last are left: it draws in meanwhile)
const LULL := 4.5
const FEW := 4
const MOST := 7.5
const GIVES := {"small": 0.2, "big": 0.4, "rare": 0.8, "chief": 3.0}
## HOW HARD IT PULLS AT EACH HERO (times SHUT): measured, so that a steady hand holds it about two times in three with every one of them
const PULL_AT := {"warrior": 1.3, "mage": 1.54, "brawler": 1.2, "tinkerer": 1.08, "warlock": 1.25, "ranger": 1.21, "demon": 1.12}
## (THE TINKERER with her turrets, heroes/tinkerer_turrets.gd: they shoot on while she walks)
const PULL_TURRETS := 1.38
## (and on the first floors softer, the same for all: SOFT of it on floor 2, all of it from floor 8)
const SOFT := 0.9
## WHO STANDS STILL IS DRAWN IN ON: not gone STILL_R tiles from where he was for STILL_FOR seconds (his own blows carry him about by less), it pulls so much harder till he moves; the same for all
const STILL_FOR := 2.0
const STILL_R := 1.2
const STILL := 1.4
## (how much harder than its kind's share a blow of theirs is: who stands still among them pays for it)
const BLOW := 1.2
## ITS GUARDIAN'S FIGHT: how wide it is torn as it comes; how hard it draws in then, tiles a second; seconds between its place's
## own, and how many of them at once
const CHIEF_R := 5.6
const CHIEF_PULL := 0.42
const CHIEF_EVERY := 2.4
const CHIEF_CROWD := 6
## (what a blow of its guardian's costs him: shares of his whole life, his armour reckoned with, for a blow at x1)
const CHIEF_BLOW := [0.25, 0.27]
const GONE := 0.9
const HOLD := 35.0
const AT_ONCE := 24
const WAVE := 36
const SHARE := 0.15
const LIGHT := 0.34
const PAID := 40
const CHIEF_XP := 6.0
const HEAR := 13.0
## (how wide its drift and its fallen stones lie once it is shut, tiles)
const LEFT_R := 2.0
## (how near its chest's middle he can stand, tiles)
const CHEST_R := 1.05
## (seconds of its guardian's fall seen before it is gone)
const FALLS := 1.5

## THE PLACES THAT CAN SHOW THROUGH, one entry each: `on` the floors it opens on (empty: any); `kinds` what comes out: the game's kind and
## the floor whose file has its numbers, the figure it is drawn as, how many of a wave, how strong beside a plain one of the floor's
## (life, blow), how far it stands off its neighbour, what its death gives; `rare` the same, one a wave; `chief` its guardian.
const PLACES := {
	"mere": {
		"on": [6, 7, 8, 10, 11, 12, 13, 14, 15],
		"line": "A rift tears open in the air. Cold pours out of the rift.",
		"held": "In the ice: %s.",
		"films": ["wolf", "deer", "brute", "skeleton"],
		"kinds": [
			{"kind": "wolf", "of": "floor9", "fig": "wolf", "n": 18, "life": 0.45, "dmg": 0.75, "wide": 0.95, "gives": "small"},
			{"kind": "skeleton", "of": "floor1v4", "fig": "skeleton", "n": 10, "life": 0.45, "dmg": 0.75, "wide": 0.8, "gives": "small"},
			{"kind": "deer", "of": "floor9", "fig": "deer", "n": 5, "life": 0.8, "dmg": 0.95, "wide": 1.15, "gives": "small"},
			{"kind": "brute", "of": "floor1v4", "fig": "brute", "n": 2, "life": 1.8, "dmg": 1.2, "wide": 1.5, "gives": "big"},
		],
		"rare": {"kind": "brute", "of": "floor1v4", "fig": "brute", "n": 1, "life": 4.0, "dmg": 1.5, "wide": 1.6, "gives": "rare", "name": "Winter Troll"},
		"chief": {"kind": "winterwolf", "fig": "mistwolf", "life": 24.0, "dmg": 1.9, "wide": 2.0, "gives": "chief", "name": "The Winter Wolf",
			"def": {"kind": "winterwolf", "name": "The Winter Wolf", "life": 320, "dmgMin": 14, "dmgMax": 20, "speed": 2.4, "radius": 0.9, "range": 2.4,
				"windup": 0.66, "cooldown": 1.6, "xp": 240, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "size": "boss"}},
	},
	# (the open dunes, torn into the dark and the green: its six, art/desert-monsters)
	"dunes": {
		"on": [1, 2, 3, 4, 5, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
		"line": "A rift tears open in the air. Heat pours out of the rift.",
		"held": "Under the sand: %s.",
		"films": ["devil"],
		"kinds": [
			{"kind": "dune_jackal", "rush": "res://scripts/rift_jackal.gd", "fig": "dune_jackal", "n": 17, "life": 0.45, "dmg": 0.7, "wide": 0.95, "gives": "small"},
			{"kind": "dune_raider", "rush": "res://scripts/rift_raider.gd", "fig": "dune_raider", "n": 8, "life": 0.6, "dmg": 0.9, "wide": 0.95, "gives": "small"},
			{"kind": "dune_grub", "fig": "dune_grub", "n": 4, "life": 0.5, "dmg": 0.85, "wide": 0.95, "gives": "small"},
			{"kind": "dune_archer", "fig": "dune_archer", "n": 4, "life": 0.5, "dmg": 0.75, "wide": 0.95, "gives": "small"},
			{"kind": "dune_devil", "fig": "dune_devil", "n": 2, "life": 1.4, "dmg": 0.95, "wide": 1.2, "gives": "big"},
		],
		"rare": {"kind": "dune_raider", "rush": "res://scripts/rift_raider.gd", "fig": "dune_raider", "n": 1, "life": 4.0, "dmg": 1.5, "wide": 1.3, "gives": "rare", "name": "Raider Captain", "look": 1.35},
		"chief": {"kind": "dune_giant", "rush": "res://scripts/rift_giant.gd", "fig": "dune_giant", "life": 24.0, "dmg": 1.9, "wide": 2.2, "gives": "chief", "blow": 1.15, "name": "The Sand Giant", "speed": 1.35},
	},
}
const Dunefolk := preload("res://scripts/dunefolk/folk.gd")
## (what a kind of no floor's file starts from: its own body and pace over it, dunefolk/folk.gd OWN)
const PLAIN_DEF := {"life": 20, "dmgMin": 5, "dmgMax": 8, "speed": 3.0, "radius": 0.3, "range": 1.2, "windup": 0.5, "cooldown": 1.2, "xp": 6, "ranged": false,
	"projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "size": "small"}

## (for its checks and films: it is on this visit for sure; and where)
static var sure := false
static var at_for := Vector2.INF
static var hold_for := HOLD
static var place_for := ""
## (THE WARP OF MANY TEARS, warps_lay.gd: where this one is; what more it keeps off)
var at_given := Vector2.INF
var keep_more: Array = []
static var pull_for := 0.0
static var chief_pull_for := CHIEF_PULL
static var word_for := -1
static var still_for := STILL

var main
var map: FloorMap
var hero
var monsters
var loot
var sfx
var place := "mere"
var P: Dictionary = {}
## Where it is (tiles), and what it is doing: "" (none laid), "shimmer", "ripping", "open", "chief", "sealing", "snapping", "chest", "done"
var at := Vector2.ZERO
var phase := ""
var t := 0.0
var held := 0.0
var look = null
## (once shut: what of it stays lying there for the rest of the visit)
var lies = null
var rip = null
var figs = null
var pics = null
var kills := 0
var whole := false
## (how much of the circle is the floor's own, 0 to 1)
var share_floor := 1.0
var out: Array = []      # what came out and lives: {m, wide, gives}
var chief = null
var ending := ""         # "sealed" or "shut", once it is over
var _queue: Array = []
var _come := 0.0
var _owed := 0.0
var _plain := {"life": 40.0, "dmg": 8.0, "xp": 10.0}
var _defs_put: Array = []
var _was := {}           # tile -> [tiles, walk, cut, step, gap] as the floor had it
var _ground_r := -1.0
var _ink: Ink
var _chief_t := 0.0
var _chest: Chest = null
var _hum: AudioStreamPlayer
var _wind: AudioStreamPlayer
var _rng := RandomNumberGenerator.new()
var _rustle := 0.0
var _thin := 0.0
var _lull := LULL
var _second := false
var _felt := 0.0
var _stood_at := Vector2.INF
var _stood_t := 0.0
var _more := 0.0
var _strip: Strip = null
var _him: Him = null
var _warmed := false


# --- laid ---

## Is there one here this visit: by the visit's own number.
static func wanted(game, where: String, seed: int) -> bool:
	# (THE DAILY FLOOR: the same for everyone, and nothing else on it)
	if not Look.RIFT or not where.begins_with("floor") or game.map == null or game.daily != null:
		return false
	if sure:
		return true
	# (THE PORTAL: by the level, not by the floor it is laid as)
	var as_n: int = game.PortalRun.other_level(game, int(game.map.depth))
	if str(game._visit_kept.get("place", "")) == where or not allowed(as_n if as_n > 0 else int(game.map.depth), game.in_endless, int(game.loot.cleared)):
		return false
	return absi(hash("rift %d %s" % [seed, where])) % (ONE_IN_ENDLESS if game.in_endless else ONE_IN) == 0


## Whether floor `depth` may have one: not floors 1 and 2 on his first way through (`cleared`: the deepest floor he has come into, less one).
static func allowed(depth: int, endless: bool, cleared: int) -> bool:
	return endless or depth >= FIRST or cleared >= FIRST - 1


## Laid as the floor is (main.gd _build). `mdata` its monsters. Whether it found a place.
func lay(mdata: Dictionary, seed: int) -> bool:
	_rng.seed = hash("rift lay %d" % seed)
	var can: Array = PLACES.keys().filter(func(k): return (PLACES[k]["on"] as Array).is_empty() or (PLACES[k]["on"] as Array).has(int(map.depth)))
	if can.is_empty():
		return false
	place = place_for if place_for != "" else can[_rng.randi_range(0, can.size() - 1)]
	P = PLACES[place]
	var got = at_given if at_given != Vector2.INF else at_for if at_for != Vector2.INF else await preload("res://scripts/portal_ahead.gd").aside(_spot.bind(mdata))
	if got == null:
		return false
	at = got
	share_floor = _share(at, OPEN)
	whole = share_floor >= 0.999
	# (the floor's own strength: the middle one of its plain monsters)
	var L: Array = (mdata.get("monsters", []) as Array).filter(func(o): return not bool(o.get("boss", false)) and not bool(o.get("elite", false)) and str(o.get("rarity", "")) != "leader")
	if not L.is_empty():
		for q in [["life", "maxLife"], ["dmg", "dmgMin"], ["xp", "xp"]]:
			var v: Array = L.map(func(o): return float(o.get(q[1], 0.0)))
			v.sort()
			_plain[q[0]] = v[v.size() / 2]
	phase = "shimmer"
	rip = Look.Rip.new()
	rip.place = place
	rip.position = Iso.to_screen(at.x, at.y)
	monsters.stands.add_child(rip)
	_ink = Ink.new()
	_ink.play = self
	_ink.z_index = 49
	_ink.position = Iso.to_screen(at.x, at.y)
	add_child(_ink)
	_hum = _loop("beamHum_1")
	_wind = _loop("eyrie_wind_1")
	return true


func _loop(name: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	var path := "res://assets/sound/%s.mp3" % name
	if ResourceLoader.exists(path):
		var s = load(path).duplicate()
		s.loop = true
		p.stream = s
	p.bus = &"Effects"
	p.volume_db = -60.0
	add_child(p)
	return p


func _real(x: int, y: int) -> bool:
	return map.walkable(x, y) and map.tile(x, y) == FloorMap.FLOOR


## How much of the circle of `r` tiles round `c` is floor he can walk on.
func _share(c: Vector2, r: float) -> float:
	var n := 0
	var ok := 0
	for y in range(floori(c.y - r), floori(c.y + r) + 1):
		for x in range(floori(c.x - r), floori(c.x + r) + 1):
			if Vector2(clampf(c.x, x, x + 1.0), clampf(c.y, y, y + 1.0)).distance_to(c) < r:
				n += 1
				if _real(x, y):
					ok += 1
	return float(ok) / maxf(1.0, n)


## WHERE: the tiles of the floor in the visit's own order; the first whose whole circle is floor and that is clear of everything; where
## the floor has none, of some hundreds looked at, the one with the most floor under it.
func _spot(mdata: Dictionary):
	var keep := _keep_off(mdata)
	var tiles: Array = []
	for r in map.rooms:
		if not str(r.get("kind", "")) in ["normal", "elite"]:
			continue
		for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
			for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
				if _real(x, y):
					tiles.append([Vector2(x + 0.5, y + 0.5), int(r.get("path", 0)) < 0])
	for i in range(tiles.size() - 1, 0, -1):
		var j := _rng.randi_range(0, i)
		var q = tiles[i]
		tiles[i] = tiles[j]
		tiles[j] = q
	# (off the way through first)
	tiles = tiles.filter(func(q): return q[1]) + tiles.filter(func(q): return not q[1])
	var best = null
	var most := 0.0
	var looked := 0
	for q in tiles:
		var c: Vector2 = q[0]
		if not _clear(c, keep):
			continue
		var full := true
		for k in 8:
			var e := c + Vector2.from_angle(k * TAU / 8.0) * (OPEN - 0.1)
			if not _real(floori(e.x), floori(e.y)):
				full = false
				break
		if full and _share(c, OPEN) >= 0.999 and _flat(c) and _one_ground(c):
			return c
		if looked < 260 and (looked * 7 + int(c.x)) % 2 == 0:
			var s := _share(c, OPEN) + (0.04 if q[1] else 0.0)
			if s > most and _share(c, 1.7) >= 0.999 and _flat(c) and _one_ground(c):
				most = s
				best = c
		looked += 1
	return best if most > 0.4 else null


## What it keeps off: [where, how far].
func _keep_off(mdata: Dictionary) -> Array:
	var K: Array = [[map.start, 17.0]] + keep_more
	for o in mdata.get("monsters", []):
		if bool(o.get("boss", false)) or bool(o.get("champion", false)):
			K.append([Vector2(float(o["x"]), float(o["y"])), 18.0])
	for m in monsters.list:
		if is_instance_valid(m) and int(m.get("chained")) != 0:
			K.append([m.world, 13.0])
	for p in map.props:
		if str(p["kind"]) == "chest":
			K.append([Vector2(p["x"], p["y"]), MOST + 1.0])
	var put := func(q, far: float) -> void:
		if q is Dictionary and q.has("x") and q.has("y"):
			K.append([Vector2(float(q["x"]), float(q["y"])), far])
	for q in [map.waypoint, map.body, map.jar, map.captain_jar, map.captain, map.stone, map.landing]:
		put.call(q, 10.0)
	# (the floor's end: its stairwell, or its way on)
	for q in ends():
		K.append([q, END_OFF])
	for l in [map.levers, map.doors, map.hazards]:
		for q in l:
			put.call(q, 9.0)
			if q is Dictionary and q.get("way") is Array:
				for i in q["way"]:
					K.append([Vector2(int(i) % map.w, int(i) / map.w), 9.0])
	for r in map.rooms:
		if not str(r.get("kind", "")) in ["normal", "elite"]:
			K.append([Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0), maxf(float(r["w"]), float(r["h"])) * 0.6 + MOST])
	var B: Dictionary = monsters.bells if monsters.bells is Dictionary else {}
	var plan: Dictionary = B.get("D", B).get("plan", {}) if not B.is_empty() else {}
	for q in [plan.get("muffled")] + plan.get("bells", []):
		put.call(q, 13.0)
	var path: String = main.dir_of("floor%d" % int(map.depth)) + "/holds.json"
	if FileAccess.file_exists(path):
		for h in JSON.parse_string(FileAccess.get_file_as_string(path)).get("holds", []):
			put.call(h.get("altar"), 14.0)
			for k in ["inside", "way"]:
				if h.has(k):
					K.append([Vector2(float(h[k]["x"]) + float(h[k]["w"]) / 2.0, float(h[k]["y"]) + float(h[k]["h"]) / 2.0), maxf(float(h[k]["w"]), float(h[k]["h"])) * 0.6 + MOST])
	return K


## The floor's way on, whichever it has (ways.gd): its stairwell's places, its door, its cave, its cage's shaft, its path on. [where, ...]
func ends() -> Array:
	var L: Array = map.stairs.duplicate()
	var W: Dictionary = map.ways if map.ways is Dictionary else {}
	for k in ["stairs", "shaft", "onward"]:
		if W.get(k) is Array:
			L.append_array(W[k])
		elif W.get(k) is Dictionary:
			L.append(W[k])
	var out_at: Array = []
	for q in L:
		if q is Dictionary and q.has("x"):
			out_at.append(Vector2(float(q["x"]) + 0.5, float(q["y"]) + 0.5))
	for k in ["exit", "cave"]:
		if W.get(k) is Dictionary:
			for i in W[k].get("tiles", []):
				out_at.append(Vector2(int(i) % map.w + 0.5, int(i) / map.w + 0.5))
	return out_at


func _clear(c: Vector2, keep: Array) -> bool:
	for k in keep:
		if c.distance_to(k[0]) < float(k[1]):
			return false
	return true


## Whether the ground is of one height, with no stairs, as far as it can reach.
func _flat(c: Vector2) -> bool:
	if map.height.is_empty() and map.stair.is_empty():
		return true
	var h0 := int(map.height[floori(c.y) * map.w + floori(c.x)]) if not map.height.is_empty() else 0
	for y in range(floori(c.y - MOST), ceili(c.y + MOST)):
		for x in range(floori(c.x - MOST), ceili(c.x + MOST)):
			if x < 0 or y < 0 or x >= map.w or y >= map.h:
				return false
			var i := y * map.w + x
			if i < map.stair.size() and map.stair[i] != 0:
				return false
			if i < map.height.size() and map.tiles[i] == FloorMap.FLOOR and map.height[i] != h0:
				return false
	return true


## Whether all the floor it can reach is one stretch by foot, not going far round: the ice is no short cut.
func _one_ground(c: Vector2) -> bool:
	var reach := MOST + 0.8
	var seen := {}
	var todo: Array = [Vector2i(floori(c.x), floori(c.y))]
	seen[todo[0]] = true
	while not todo.is_empty():
		var p: Vector2i = todo.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var q: Vector2i = p + d
			if not seen.has(q) and _real(q.x, q.y) and Vector2(q).distance_to(c) < reach + 4.0:
				seen[q] = true
				todo.append(q)
	for y in range(floori(c.y - reach), ceili(c.y + reach)):
		for x in range(floori(c.x - reach), ceili(c.x + reach)):
			if _real(x, y) and Vector2(x + 0.5, y + 0.5).distance_to(c) < reach and not seen.has(Vector2i(x, y)):
				return false
	return true


# --- each frame ---

func _process(dt: float) -> void:
	_off_chest(dt)
	if phase == "" or phase == "done" or hero == null or not is_instance_valid(hero):
		return
	t += dt
	if figs != null:
		figs.step()
	_sounds(dt)
	match phase:
		"shimmer":
			_shimmer()
		"ripping":
			_ripping()
		"open", "chief":
			_open(dt)
		"sealing":
			_sealing(dt)
		"snapping":
			_snapping(dt)
		"chest":
			_at_chest(dt)
	if look != null and is_instance_valid(look):
		_ground()
		_hold_in()
	_seen_through()


## The line said the first time he ever comes near one, in a place of its own: low in the middle.
func _say(text: String) -> void:
	if _strip != null and is_instance_valid(_strip):
		_strip.get_parent().queue_free()
	_strip = Strip.new()
	_strip.text = text
	_strip.page = main._inv
	var l := CanvasLayer.new()
	l.layer = 5
	l.add_child(_strip)
	add_child(l)


## Each frame while it is open: where he is, for the crowd's wash; his rim; how high each one's picture reaches, for its bar and name.
func _seen_through() -> void:
	if look != null and is_instance_valid(look) and phase in ["open", "chief"]:
		look.give_way(get_process_delta_time(), hero, out.map(func(o): return o["m"]))
	var inside: bool = look != null and is_instance_valid(look) and hero.alive and hero.world.distance_to(at) < R()
	if inside and _him == null:
		_him = Him.new()
		_him.hero = hero
		hero.add_child(_him)
	elif not inside and _him != null:
		if is_instance_valid(_him):
			_him.queue_free()
		_him = null
	if figs == null:
		return
	for o in out:
		var m = o["m"]
		if is_instance_valid(m) and m._lit_f.has("offset"):
			var top: float = -float(m._lit_f["offset"].y) * float(m._lit_f["scale"]) * m.look / 2.0
			var had: float = float(m.get_meta("ink_top", top))
			m.set_meta("ink_top", maxf(top, lerpf(had, top, 0.08)))


func R() -> float:
	return look.R if look != null and is_instance_valid(look) else 0.0


func _to(next: String) -> void:
	phase = next
	t = 0.0


func _shimmer() -> void:
	var d: float = hero.world.distance_to(at)
	# (its figures read as he comes near, let go of if he goes away again)
	if d < 14.0 and figs == null:
		figs = Figs.new()
		var names := {}
		for k in P["kinds"]:
			names[k["fig"]] = true
		names[P["rare"]["fig"]] = true
		names[P["chief"]["fig"]] = true
		figs.fetch(names.keys())
		pics = Look.Pics.new()
		pics.main = main
		pics.at = at
		add_child(pics)
	elif d > 26.0 and figs != null:
		figs.let_go()
		figs = null
		pics.queue_free()
		pics = null
	if d < 9.0 and not loot.rift_told:
		loot.rift_told = true
		main.Warps.met(main, "tears")
		_say(P["line"])
	rip.stir = clampf((6.0 - d) / 4.5, 0.0, 1.0)
	var set_off: bool = d < TOUCH
	# (or the first to die at it)
	if d < 9.0 and not set_off:
		for m in monsters.list:
			if is_instance_valid(m) and m.dead and m._dead_for < 0.3 and m.world.distance_to(at) < 2.6:
				set_off = true
	if hero.alive and set_off and figs != null and figs.whole() and pics.light_pic != null:
		_to("ripping")
		pics.again()
		_play("ledge_crumble", -2.0, 0.6)
		_play("mirror_crack", -6.0, 0.8)


## It rips: a breath held, down to the ground, and out.
## THE OPENING, 1.6 s, and nothing hurts him in it. The crack runs down into the ground and he is pushed back; the floor swells and comes
## apart (SWELL); it breaks: its slabs are flung out and up, and stop, hanging; the light falls through them all at once.
func _ripping() -> void:
	hero._invuln = maxf(hero._invuln, 0.25)
	if look == null:
		look = Look.new()
		look.place = place
		look.pics = pics
		look.tear(main, at, 0.0)
		look.shine(0.0)
		look.fling(0.0, 0.0)
		_make_defs()
		monsters.perils.warm(_kinds_here() + P["films"])
		_warmed = true
		_play("beamHum", -4.0, 0.5)
	if t < SWELL:
		var k := t / SWELL
		rip.stir = 1.0
		rip.off = lerpf(6.0, 0.0, minf(1.0, k * 4.0))
		rip.tall = lerpf(122.0, 172.0, k * k)
		rip.wide = lerpf(34.0, 20.0, k)
		look.swell(k)
		if not has_meta("pushed") and hero.world.distance_to(at) < 2.4:
			set_meta("pushed", true)
			var d: Vector2 = hero.world - at
			hero.knock(d.normalized() if d.length() > 0.1 else Vector2(0.7, 0.7), 1.5)
		if fmod(t, 0.13) < get_process_delta_time():
			hero.kick(1.0 + 2.0 * k)
			_ink.burst(Vector2.from_angle(_rng.randf() * TAU) * _rng.randf() * 1.6, 0.6)
		return
	if not has_meta("broke"):
		set_meta("broke", true)
		look.swell(0.0)
		_ink.wind_t = 0.0
		_ink.scraps(1.6)
		hero.kick(15.0)
		monsters.fx.hold(0.10)
		# (one deep blow)
		_play("slab_quake", 5.0, 0.5)
		_play("trapBoom", 1.0, 0.5)
		_play("gust", 1.0, 0.7)
		if hero.props != null and is_instance_valid(hero.props):
			hero.props.strike(at, OPEN)
	var u := t - SWELL
	if rip != null:
		var k := u / 0.16
		if k >= 1.0:
			rip.queue_free()
			rip = null
		else:
			rip.wide = lerpf(20.0, 260.0, k)
			rip.modulate.a = 1.0 - k
	var o := clampf(u / 0.40, 0.0, 1.0)
	look.R = OPEN * (1.0 + 2.2 * pow(o - 1.0, 3.0) + 1.2 * pow(o - 1.0, 2.0)) if o > 0.0 else 0.0
	look.fling(clampf(u / 0.52, 0.0, 1.0), clampf(1.0 - (u - 0.25) / 0.7, 0.0, 1.0))
	look.shine(minf(1.0, u / 0.10) + 0.5 * clampf(1.0 - u / 0.5, 0.0, 1.0))
	if u >= OPENS - SWELL:
		look.shine(1.0)
		look.fling(1.0, 0.0)
		_fill()
		_to("open")
		held = 0.0


func _open(dt: float) -> void:
	held += dt
	_fallen()
	_melting(dt)
	if phase == "chief":
		_chief(dt)
		return
	# (and as the ice goes, so do they: more than it has room for, the one furthest from him melts)
	_thin -= dt
	if _thin <= 0.0 and out.size() > _most() + 1:
		_thin = 0.14
		var far = null
		for o in out:
			if o["gives"] != "rare" and o["m"].state != "rise" and (far == null or o["m"].world.distance_to(hero.world) > far["m"].world.distance_to(hero.world)):
				far = o
		if far != null:
			out.erase(far)
			_melts(far["m"])
	if _drawn_in(dt, pull()):
		return
	if held >= hold_for:
		_call_chief()
		return
	if _queue.is_empty() and out.size() <= FEW:
		_lull -= dt
		if _lull <= 0.0:
			_lull = LULL
			_fill()
	# (in its last ten seconds a second of the great ones)
	if not _second and held > hold_for - 10.0:
		_second = true
		_queue.push_front(P["rare"])
	_come_out(dt)


## The rim, a frame: what has been given runs out quickly; all the while it draws in, `by` tiles a second. Whether it has shut.
func _drawn_in(dt: float, by: float) -> bool:
	_standing(dt)
	var give := minf(_owed, 3.2 * dt)
	_owed -= give
	look.R = minf(MOST, look.R + give - by * dt)
	look.strain(clampf((OPEN - look.R) / 5.0, 0.0, 1.0) * (0.35 if give > 0.0 else 1.0), clampf((2.6 - look.R) / 1.4, 0.0, 1.0))
	_rustle -= dt
	if look.R < 3.6 and _rustle <= 0.0:
		_rustle = lerpf(0.35, 1.3, clampf((look.R - 1.0) / 2.6, 0.0, 1.0))
		_play("ledge_crumble", -11.0, _rng.randf_range(1.0, 1.4))
	if look.R <= GONE:
		_snap()
		return true
	return false


## LIFE TAKEN HOLDS IT: what has come off `o` since the last frame runs the rim out by that share of what its whole life gives (one that
## heals gives nothing twice). The rim breaks out on its side as enough of it is gathered.
func _taken(o: Dictionary) -> void:
	var m = o["m"]
	var now := clampf(m.life / maxf(1.0, m.max_life), 0.0, 1.0)
	var was := float(o.get("left", 1.0))
	if now >= was:
		return
	o["left"] = now
	var by := (was - now) * float(GIVES[o["gives"]])
	_owed = minf(_owed + by, MOST)
	_felt += by
	if _felt > 0.09:
		look.surge((m.world - at).angle(), 0.35 + _felt)
		_felt = 0.0


# --- what comes out ---

func _make_defs() -> void:
	for q in (P["kinds"] as Array) + [P["rare"], P["chief"]]:
		var kind: String = q["kind"]
		if q.has("def"):
			monsters._defs[kind] = q["def"]
		elif Dunefolk.is_one(kind):
			var W: Dictionary = PLAIN_DEF.duplicate()
			W.merge(Dunefolk.OWN[kind], true)
			W["kind"] = kind
			monsters._defs[kind] = W
		elif not monsters._defs.has(kind):
			var D: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/%s/monsters.json" % q["of"]))
			monsters._defs[kind] = D["defs"][kind]
			_defs_put.append(kind)


func _kinds_here() -> Array:
	var k := {}
	for m in monsters.list:
		if is_instance_valid(m):
			k[m.kind] = true
	return k.keys()


## A wave, dealt: its small ones first among the rest, its rare in the middle of it.
func _fill() -> void:
	var w: Array = []
	for q in P["kinds"]:
		for i in int(q["n"]):
			w.append(q)
	for i in range(w.size() - 1, 0, -1):
		var j := _rng.randi_range(0, i)
		var x = w[i]
		w[i] = w[j]
		w[j] = x
	w.insert(w.size() / 2, P["rare"])
	_queue.append_array(w)


func _come_out(dt: float) -> void:
	_climbing(dt)
	_come -= dt
	while _come <= 0.0 and not _queue.is_empty() and out.size() < _most() and hero.world.distance_to(at) < R() + 5.0:
		_come += 0.05
		var q: Dictionary = _queue[0]
		if not _one(q):
			_come = 0.2
			return
		_queue.pop_front()
		if q["kind"] in LEAP:
			# (those that leap come as a pack: up to three more of the kind over the same stones)
			for k in 3:
				var i := _queue.find(q)
				if i < 0 or out.size() >= _most() or not _one(q, _last_a + (0.16 + 0.05 * k) * (1.0 if k % 2 == 0 else -1.0) * (1 + k / 2)):
					break
				_queue.remove_at(i)


## How hard it draws shut now, tiles a second.
func pull() -> float:
	return (SHUT + SHUT_MORE * clampf(held / HARD, 0.0, 1.0)) * maxf(0.4, 1.0 + (R() - 4.0) * WIDE) * his_pull()


## This hero's own number (PULL_AT), softer on the first floors (SOFT).
func his_pull() -> float:
	return (pull_for if pull_for > 0.0 else _pull_at()) * lerpf(SOFT, 1.0, clampf((_grade() - FROM) / 6.0, 0.0, 1.0)) * lerpf(1.0, still_for, clampf((_stood_t - STILL_FOR) / 0.5, 0.0, 1.0))


## What it is reckoned by: the floor's own number; with the portal, the level's (portal_run.gd).
func _grade() -> float:
	var n: int = main.PortalRun.other_level(main, int(map.depth)) if main != null else 0
	return float(n if n > 0 else int(map.depth))


func _pull_at() -> float:
	return PULL_TURRETS if hero.cls == "tinkerer" and hero.kit != null and hero.kit.TK.TINK_TURRETS else float(PULL_AT.get(hero.cls, 1.0))


## How long he has not taken a step.
func _standing(dt: float) -> void:
	if hero.world.distance_to(_stood_at) > STILL_R:
		_stood_at = hero.world
		_stood_t = 0.0
	else:
		_stood_t += dt


## How many may be on their feet: AT_ONCE on the whole circle, fewer as it draws in, so that the ice and its edge are seen to the last.
func _most() -> int:
	return AT_ONCE if phase == "chief" else clampi(roundi(AT_ONCE * pow(R() / OPEN, 1.25)), 4, AT_ONCE)


## One over the rim, up from under the page's edge: never within 2.6 tiles of him (1.5 where the circle is small), nor on another.
func _one(q: Dictionary, by := INF) -> bool:
	var least := minf(2.6, R() * 0.75)
	for k in (14 if by == INF else 1):
		var a := _rng.randf() * TAU if by == INF else by
		var p := at + Vector2.from_angle(a) * maxf(0.8, R() - (1.5 if q["kind"] in LEAP else 0.8))
		if p.distance_to(hero.world) < least or not monsters.clear(p.x, p.y, 0.42):
			continue
		if out.any(func(o): return is_instance_valid(o["m"]) and o["m"].world.distance_to(p) < (float(o["wide"]) + float(q["wide"])) * 0.42):
			continue
		_climb(_make(q, p), a, p, q["kind"] in LEAP)
		_last_a = a
		return true
	return false


func _make(q: Dictionary, p: Vector2):
	var kind: String = q["kind"]
	var D: Dictionary = monsters._defs[kind]
	var way: Vector2 = (hero.world - p).normalized()
	# (lighter on the first floors, where he has not the reach of his words yet: LIGHT of it on floor 2, all of it from floor 8)
	var life := maxf(1.0, roundf(float(_plain["life"]) * float(q["life"]) * lerpf(LIGHT, 1.0, clampf((_grade() - FROM) / 6.0, 0.0, 1.0))))
	var dmg := float(_plain["dmg"]) * float(q["dmg"]) * BLOW
	var rare: bool = q["gives"] in ["rare", "chief"]
	# (no `xp`: the game's own mark of one that was called up, which leaves nothing)
	var d := {"kind": kind, "x": p.x, "y": p.y, "fx": way.x, "fy": way.y, "r": float(D["radius"]), "life": life, "maxLife": life, "dmgMin": dmg, "dmgMax": dmg * 1.4,
		"speed": float(q.get("speed", D["speed"])), "packId": 991000, "boss": false, "champion": false, "elite": rare, "words": [], "half": [], "carries": [],
		"name": q.get("name", D.get("name", kind))}
	var m = load("res://scripts/monster.gd").new()
	m.mgr = monsters
	m.setup(d, D, figs.figs[q["fig"]])
	if q.has("rush"):
		# (one that comes straight in, in place of its own floor's waiting game)
		m.h2 = load(q["rush"]).new()
		m.h2.begun(m)
	m.state = "chase"
	m._cd = _rng.randf_range(0.5, 1.1)
	m.xp = 0.0
	m.seen = true
	monsters.stands.add_child(m)
	monsters.list.append(m)
	m.look = float(q.get("look", 1.0))
	if kind == "deer":
		# (its bramble lane is floor 9's own, brown and green: here it fights with its antlers alone)
		_no_lane(m)
	if q["gives"] == "chief":
		# (a blow of its guardian's: a quarter to a third of him, whatever he wears and however deep: his armour reckoned with)
		var whole_of: float = float(hero.max_life) * float(q.get("blow", 1.0)) / maxf(0.1, 1.0 - hero.armour_cut(0.0))
		m.dmg_min = whole_of * float(CHIEF_BLOW[0])
		m.dmg_max = whole_of * float(CHIEF_BLOW[1])
	else:
		m.state = "rise"
		m._t = 9.0
	out.append({"m": m, "wide": float(q["wide"]), "gives": str(q["gives"])})
	return m


## THEY CLIMB IN over the hanging stones: hands and head first over the top of one, then the body, and down inside; those that LEAP come
## over in one bound. Nothing reaches one, nor does it strike, till it is down.
const LEAP := ["wolf", "dune_jackal"]
const CLIMBS := 0.62
const LEAPS := 0.46
var _climbs: Array = []
var _last_a := 0.0


func _climb(m, a: float, to: Vector2, leaps: bool) -> void:
	m.set_meta("climbs", true)
	var from := at + Vector2.from_angle(a) * (R() + (1.1 if leaps else 0.45))
	_climbs.append({"m": m, "a": a, "from": from, "to": to, "t": -_rng.randf_range(0.0, 0.10), "leaps": leaps, "secs": LEAPS if leaps else CLIMBS})
	m.world = from
	m._arrive = {"age": 0.0, "rise": 1.0, "opened": true}
	m._set_list("attack" if leaps else ("crawl" if m.art.has("crawl") else "walk"), true)
	_step_climb(_climbs[-1], 0.0)


func _climbing(dt: float) -> void:
	for c in _climbs:
		if is_instance_valid(c["m"]) and not c["m"].dead:
			_step_climb(c, dt)
	_climbs = _climbs.filter(func(c): return is_instance_valid(c["m"]) and not c["m"].dead and c["t"] < c["secs"])


func _step_climb(c: Dictionary, dt: float) -> void:
	c["t"] += dt
	var m = c["m"]
	var k := clampf(float(c["t"]) / float(c["secs"]), 0.0, 1.0)
	var up := 0.0
	if c["leaps"]:
		m.world = (c["from"] as Vector2).lerp(c["to"], k)
		m.pop = 25.0 * sin(PI * pow(k, 0.85)) + 5.0 * (1.0 - k)
		up = clampf(k / 0.22, 0.0, 1.0)
	else:
		# (the top of the stone is where it shows first; it hauls itself up over it, and drops)
		var over := clampf(k / 0.62, 0.0, 1.0)
		var down := clampf((k - 0.62) / 0.38, 0.0, 1.0)
		var top := at + Vector2.from_angle(c["a"]) * (R() + 0.1)
		m.world = (c["from"] as Vector2).lerp(top, over).lerp(c["to"], down)
		m.pop = 13.0 * (1.0 - down * down)
		up = 0.16 + 0.84 * smoothstep(0.0, 1.0, over) if k > 0.0 else 0.0
	# (monster.gd risen_by, turned about: the age at which that much of it is up)
	m._arrive["age"] = 0.3 + 0.7 * (1.0 - sqrt(1.0 - up))
	m.face = (hero.world - m.world).normalized()
	if k >= 1.0:
		m.pop = 0.0
		m._arrive = {}
		m.remove_meta("climbs")
		m._sprite.self_modulate = Color.WHITE
		m._sprite.region_enabled = false
		m.state = "chase"
		m._t = 0.0
		if not c["leaps"]:
			_ink.burst(m.world - at, 0.35)


func _no_lane(m) -> void:
	if m.h2 == null:
		return
	# (its moves' waits, set before its rules set them: act1.gd step)
	m.h2.cds = (m.h2.acts() as Array).map(func(a): return 1.0e9 if a["id"] == "deer:charge" else 0.0)


## Those that have fallen: burst into ink, and the letter they were flies to the rim. Those that stand, kept off one another.
func _fallen() -> void:
	var keep: Array = []
	for o in out:
		var m = o["m"]
		if not is_instance_valid(m):
			continue
		if not m.dead:
			_taken(o)
			# (they are the ice's: one the rim has passed, or that has followed him off it, melts)
			o["off"] = float(o.get("off", 0.0)) + get_process_delta_time() if m != chief and m.world.distance_to(at) > R() + 0.7 else 0.0
			if float(o["off"]) > 0.6:
				_melts(m)
				continue
			keep.append(o)
			continue
		kills += 1
		if m != chief:
			if kills <= PAID:
				loot.gain_xp(float(_plain["xp"]) * SHARE * loot.kill_xp_scale())
			var big: float = {"small": 1.0, "big": 1.6, "rare": 2.2}[o["gives"]]
			_ink.burst(m.world - at, big)
			_ink.letter(m.world - at, float(GIVES[o["gives"]]) * float(o.get("left", 1.0)), big)
			monsters.after(2.2, _gone.bind(m))
	out = keep
	for i in out.size():
		var a = out[i]["m"]
		if a.state == "rise" or a == chief:
			continue
		for j in range(i + 1, out.size()):
			var b = out[j]["m"]
			if b.state == "rise" or b == chief:
				continue
			var d: Vector2 = b.world - a.world
			var need := (float(out[i]["wide"]) + float(out[j]["wide"])) * 0.5
			var l := d.length()
			if l >= need or l < 0.001:
				continue
			var by := d / l * minf((need - l) * 0.5, 0.05)
			if monsters.clear(a.world.x - by.x, a.world.y - by.y, 0.3):
				a.world -= by
			if monsters.clear(b.world.x + by.x, b.world.y + by.y, 0.3):
				b.world += by


func _gone(m) -> void:
	if is_instance_valid(m):
		monsters.take_off(m)


## A letter come to the rim at angle `a` (ink's): the page gives there.
func lands(a: float, by: float) -> void:
	if look == null or not is_instance_valid(look) or not phase in ["open", "chief", "sealing"]:
		return
	look.surge(a, 0.55 + by * 1.1)
	if phase in ["open", "chief"]:
		_owed = minf(_owed + by, MOST)


# --- its guardian ---

func _call_chief() -> void:
	_to("chief")
	_queue = []
	_more = 0.0
	look.strain(0.0, 0.0)
	# (on the far side, to his left or his right, where the screen shows all of it, coming broad across to him; on whole ground)
	var best := PI
	var score := -INF
	for k in 13:
		var a := -PI + (k - 1) * PI / 22.0
		var p := at + Vector2.from_angle(a) * (CHIEF_R - 2.0)
		var s := Iso.to_screen(p.x - hero.world.x, p.y - hero.world.y)
		var v := -absf(absf(s.x) - 210.0) - absf(s.y + 40.0) * 1.6 - (0.0 if monsters.clear(p.x, p.y, 0.8) else 900.0)
		if v > score:
			score = v
			best = a
	_comes = best
	_play("slab_quake", 2.0, 0.6)
	_play("gust", 0.0, 0.6)


func _chief(dt: float) -> void:
	if chief == null or (is_instance_valid(chief) and not chief.dead and chief.state == "rise"):
		# (its coming tears the page wide again)
		_owed = 0.0
		if t > 0.2 and look.R < CHIEF_R:
			look.R = minf(CHIEF_R, look.R + 4.5 * dt)
	elif is_instance_valid(chief) and not chief.dead:
		if _drawn_in(dt, chief_pull_for * maxf(0.4, 1.0 + (R() - 4.0) * WIDE) * his_pull()):
			return
		_more -= dt
		if _more <= 0.0 and out.size() + _queue.size() <= CHIEF_CROWD:
			_more = CHIEF_EVERY
			for i in _rng.randi_range(1, 2):
				_queue.append(P["kinds"][_rng.randi_range(0, (P["kinds"] as Array).size() - 2)])
		_chief_in(dt)
	_come_out(dt)
	_guardian_comes(dt)
	if chief != null and (not is_instance_valid(chief) or chief.dead):
		_owed = 0.0
		_melt_all()
		_to("sealing")
		ending = "sealed"
		monsters.fx.hold(0.16)
		hero.kick(12.0)
		_play("gust", -2.0, 1.2)


## ITS GUARDIAN COMES, 2.4 s: the whole far rim breaks open, the other place's light behind it, and it climbs through as one great body,
## each step felt, its name with it.
const COMES := 2.0
var _comes := 0.0


func _guardian_comes(dt: float) -> void:
	if chief != null and not is_instance_valid(chief):
		return
	if t < 0.4:
		look.break_at(_comes, smoothstep(0.0, 1.0, t / 0.4))
		return
	var out_of := Vector2.from_angle(_comes)
	if chief == null:
		look.break_at(_comes, 1.0)
		hero.kick(12.0)
		_play("trapBoom", 0.0, 0.55)
		_ink.scraps(1.2)
		var m = _make(P["chief"], at + out_of * (R() + 1.6))
		m.xp = float(_plain["xp"]) * CHIEF_XP
		if "rift" in m.h2:
			m.h2.rift = self
		m.state = "rise"
		m._t = 9.0
		m.set_meta("climbs", true)
		m._arrive = {"age": 0.0, "rise": 1.0, "opened": true}
		m._set_list("walk", true)
		chief = m
		_chief_t = 0.0
		main.boss_card(P["chief"]["name"], 3.0)
	if chief.dead or chief.state != "rise":
		# (the rim closes after it)
		var k := clampf(1.0 - (_chief_t - COMES) / 0.7, 0.0, 1.0)
		if _chief_t < COMES + 0.8:
			_chief_t += dt
			look.break_at(_comes, k * k)
		return
	var was := _chief_t
	_chief_t += dt
	var k2 := clampf(_chief_t / COMES, 0.0, 1.0)
	chief.world = at + out_of * lerpf(R() + 1.6, maxf(1.0, R() - 2.0), smoothstep(0.0, 1.0, k2))
	chief.face = -out_of
	var up := 0.22 + 0.78 * smoothstep(0.0, 1.0, clampf(k2 / 0.42, 0.0, 1.0))
	chief._arrive["age"] = 0.3 + 0.7 * (1.0 - sqrt(1.0 - up))
	chief.pop = 9.0 * (1.0 - smoothstep(0.5, 0.95, k2))
	for f in [0.55, 1.15, 1.7]:
		if was < f and _chief_t >= f:
			hero.kick(6.0)
			_play("slam", -2.0, 0.6)
			_ink.burst(chief.world - at, 1.4)
	if _chief_t >= COMES:
		chief.pop = 0.0
		chief._arrive = {}
		chief.remove_meta("climbs")
		chief._sprite.self_modulate = Color.WHITE
		chief._sprite.region_enabled = false
		chief._t = 0.0
		chief.state = "chase"
		chief._set_list("idle")
		sfx.play("boss_roar", -1.0)
		hero.kick(8.0)


## Its guardian is the other place's: never past its rim, carried in with it (not out of the middle of a leap).
func _chief_in(dt: float) -> void:
	if chief.h2 != null and chief.h2.has_method("aloft") and chief.h2.aloft(chief):
		return
	var d: Vector2 = chief.world - at
	var over: float = d.length() - maxf(0.4, R() - 0.5)
	if over > 0.0:
		var p: Vector2 = chief.world - d.normalized() * minf(over, 5.0 * dt)
		if monsters.clear(p.x, p.y, 0.3):
			chief.world = p


## (its howl) A last pack over the rim, all at once.
func last_pack() -> void:
	for i in 9:
		_queue.append(P["kinds"][0])
	_come = 0.0


## (its leap come down) Snow and ink thrown up where it lands, and the rim shaken outward all round.
func landed(p: Vector2) -> void:
	_ink.burst(p - at, 1.8, true)
	for k in 5:
		look.surge(k * TAU / 5.0, 0.35)


# --- its ends ---

func _snap() -> void:
	_to("snapping")
	chief = null
	ending = "shut"
	hero.kick(6.0)
	_play("slab_quake", 1.0, 1.0)
	_play("chain_snap", -8.0, 0.8)
	_ink.scraps(1.0)
	_melt_all()


## LOST: quick and hard. The light is gone out of it at a stroke, and every stone comes down together.
func _snapping(dt: float) -> void:
	look.shine(clampf(1.0 - t / 0.14, 0.0, 1.0))
	look.calm(clampf(1.0 - t / 0.14, 0.0, 1.0))
	look.R = maxf(1.0, look.R - dt * 11.0)
	look.drop(clampf((t - 0.14) / 0.26, 0.0, 1.0))
	look.rest(clampf((t - 0.14) / 0.3, 0.0, 1.0))
	if not has_meta("down") and t > 0.36:
		set_meta("down", true)
		hero.kick(11.0)
		_play("slam", 2.0, 0.6)
		_play("slab_quake", 0.0, 0.9)
		_ink.scraps(1.4)
	_melting(dt)
	if t > 1.1:
		_over()


## WON: slow. Its guardian falls and is let lie a moment; the tear draws in gently; the light goes out of the stones; then they fall, one
## after another, each heard; the wind has stopped. The chest is there as the last of them lies.
const DARKENS := 1.5
const DROPS := 1.7
const THUDS := 9
func _sealing(dt: float) -> void:
	_melting(dt)
	if t < FALLS:
		return
	if chief != null and is_instance_valid(chief):
		# (its body goes back to what it is of)
		if not has_meta("gone"):
			set_meta("gone", true)
			for i in 4:
				_ink.burst(chief.world - at + Vector2.from_angle(i * 1.6) * 0.5, 3.0)
			_play("gust", -4.0, 1.1)
		var g := clampf((t - FALLS) / 0.9, 0.0, 1.0)
		chief.modulate = Color.WHITE.lerp(Color((Look.LOOKS[place]["grain"] as Array)[1], 0.0), g * g)
		chief.scale = Vector2(1.0 + 0.12 * g, 1.0 - 0.7 * g * g)
	if not has_meta("sealed_at"):
		look.R = maxf(LEFT_R, look.R - dt * lerpf(0.6, 5.0, clampf((t - FALLS) / 1.2, 0.0, 1.0)))
		look.strain(0.0, 0.0)
		if look.R <= LEFT_R:
			set_meta("sealed_at", t)
		return
	var k: float = t - float(get_meta("sealed_at"))
	look.shine(pow(clampf(1.0 - k / DARKENS, 0.0, 1.0), 1.4))
	var f := clampf((k - DARKENS + 0.1) / DROPS, 0.0, 1.0)
	look.drop(f)
	look.rest(clampf((k - DARKENS * 0.5) / 1.4, 0.0, 0.99))
	var n := int(f * THUDS)
	if n > int(get_meta("thuds", 0)):
		set_meta("thuds", n)
		_play("slam" if n % 3 == 0 else "ledge_crumble", -9.0 + _rng.randf_range(-3.0, 2.0), _rng.randf_range(0.7, 1.5))
		hero.kick(1.2)
		_ink.burst(Vector2.from_angle(n * 2.4) * LEFT_R, 0.4)
	if f >= 0.75 and _chest == null:
		_chest = Chest.new()
		_chest.place = place
		_chest.position = Iso.to_screen(at.x, at.y)
		monsters.stands.add_child(_chest)
		hero.kick(4.0)
		_play("slam", -3.0, 0.8)
		_ink.burst(Vector2.ZERO, 2.0)
	if f >= 1.0 and k > DARKENS + DROPS + 0.3:
		_over()


## What came out and lives melts where it stands.
var _melt: Array = []


func _melt_all() -> void:
	_queue = []
	for o in out:
		var m = o["m"]
		if is_instance_valid(m) and not m.dead:
			_melts(m)
	out = []


## One off the floor's list, whatever it had marked on the floor gone with it (as a death's: monster.gd _die), and melting.
func _melts(m) -> void:
	monsters.list.erase(m)
	monsters.perils.drop(m)
	_melt.append([m, 0.0])


func _melting(dt: float) -> void:
	for q in _melt:
		q[1] += dt
		if is_instance_valid(q[0]):
			var k := clampf(q[1] / 0.8, 0.0, 1.0)
			q[0].scale = Vector2(1.0 + 0.5 * k, 1.0 - k * k)
			q[0].modulate = Color(1, 1, 1).lerp(Color((Look.LOOKS[place]["grain"] as Array)[1], 0.0), k * k)
			if k >= 1.0:
				q[0].queue_free()
	_melt = _melt.filter(func(q): return is_instance_valid(q[0]) and q[1] < 0.8)


## The page whole again: everything of it let go of but the chest.
func _over() -> void:
	# (the floor's own ground again; what lies on it, the stones and the drift, stays: rift.gd rest)
	_shut_ground()
	look.shine(0.0)
	look.drop(1.0)
	look.rest(1.0)
	_climbs = []
	lies = look
	look = null
	for q in [rip]:
		if q != null and is_instance_valid(q):
			q.queue_free()
	rip = null
	for q in _melt:
		if is_instance_valid(q[0]):
			q[0].queue_free()
	_melt = []
	chief = null
	_let_go()
	for p in [_hum, _wind]:
		p.stop()
	_to("chest" if _chest != null else "done")


func _let_go() -> void:
	# (those dead and not yet taken off hold its figures: taken off now)
	for m in monsters.list.duplicate():
		if is_instance_valid(m) and m.pack_id == 991000:
			monsters.take_off(m)
	if figs != null:
		figs.let_go()
		figs = null
	if _warmed:
		monsters.perils.warm(_kinds_here())
		_warmed = false


func _at_chest(dt: float) -> void:
	if _chest == null or not is_instance_valid(_chest):
		return
	if _chest.breaking < 0.0:
		if hero.alive and hero.world.distance_to(at) <= 1.6 and t >= 0.3:
			_chest.breaking = 0.0
			_play("frost" if place == "mere" else "ledge_crumble", -5.0, 1.3)
		return
	var was: float = _chest.breaking
	_chest.breaking += dt
	if place == "mere" and was < Chest.CRACK and _chest.breaking >= Chest.CRACK:
		_play("mirror_crack", -4.0, 1.1)
	if was < Chest.BURST and _chest.breaking >= Chest.BURST:
		# (he breaks the ice; the sand gives)
		_chest.burst()
		if place == "mere":
			hero.kick(5.0)
			_play("shatter", -3.0, 1.1)
			_play("shatter", -8.0, 0.7)
		else:
			hero.kick(2.0)
			_play("ledge_crumble", -4.0, 0.9)
	if was < Chest.OPENS and _chest.breaking >= Chest.OPENS:
		_chest.open = true
		sfx.play("chest", linear_to_db(0.9))
		prize()


## The chest is a thing that stands there: nobody stands in it.
func _off_chest(dt: float) -> void:
	if _chest == null or not is_instance_valid(_chest) or hero == null or not is_instance_valid(hero) or not hero.alive:
		return
	var d: Vector2 = hero.world - at
	if d.length() >= CHEST_R:
		return
	var way := d.normalized() if d.length() > 0.02 else Vector2(0.7, 0.7)
	for turn in [0.0, 0.8, -0.8, 1.6, -1.6]:
		var p: Vector2 = hero.world + way.rotated(turn) * minf(CHEST_R - d.length() + 0.01, 6.0 * dt)
		if map.fits(p.x, p.y, hero.RADIUS):
			hero.world = p
			return


## A place on the floor before the chest, clear of it and nearer the eye, `turn` round it (radians): so that nothing of what it held lies in it.
func _before(turn: float) -> Vector2:
	for far in [2.0, 1.7, 1.45]:
		for more in [0.0, 0.3, -0.3, 0.7, -0.7, 1.2, -1.2]:
			var p: Vector2 = at + Vector2.from_angle(PI / 4.0 + turn + more) * far
			if map.fits(p.x, p.y, 0.3):
				return p
	return at + Vector2(1.0, 1.0)


## THE PRIZE: a piece a step better than the floor gives (rare, and of the next floor's; or one of the game's uniques, as from any of its
## hoards), a vault's chest's gold, and one time in WORD_IN a word; what it held said in one line.
func prize() -> void:
	var before := _before(0.0)
	var it = loot._pool_unique(4, loot.magic_find())
	if it == null:
		it = loot._piece_of(mini(20, loot._tp() + 1), 2)
	it = loot.for_him(it)
	loot._drop("gear", _before(0.55), it["icon"], {"item": it})
	sfx.play("rare", linear_to_db(0.9))
	var gold := randi_range(10, 20) * 2
	loot._gold(before, gold)
	var held_in := "%s, %d gold" % [it["name"], gold]
	if loot.words_fall() and (_rng.randi() % WORD_IN == 0 if word_for < 0 else word_for == 1):
		var w: String = loot.drop_ok(loot._found())
		loot._word(_before(-0.55), w, true)
		held_in += " and a word: %s" % loot.Words.word(w)["name"]
	_say(P["held"] % held_in)
	_to("done")


# --- the ice is ground ---

## The floor under the circle: every tile it covers is ground while it covers it, and what it was again as it draws back.
func _shut_ground() -> void:
	_ground(0.0)
	_hold_in()


func _ground(at_r := -1.0) -> void:
	var r: float = R() if at_r < 0.0 else at_r
	if absf(r - _ground_r) < 0.08 and r > 0.0:
		return
	_ground_r = r
	for y in range(floori(at.y - MOST) - 1, ceili(at.y + MOST) + 1):
		for x in range(floori(at.x - MOST) - 1, ceili(at.x + MOST) + 1):
			if x < 1 or y < 1 or x >= map.w - 1 or y >= map.h - 1:
				continue
			var i := y * map.w + x
			var under: bool = r > 0.0 and Vector2(x + 0.5, y + 0.5).distance_to(at) < r - 0.15
			if under == _was.has(i):
				continue
			if under:
				if _real(x, y) and (i >= map.cut.size() or map.cut[i] == 0):
					continue
				_was[i] = [map.tiles[i], map.walk[i], map.cut[i] if i < map.cut.size() else 0, map.step[i] if i < map.step.size() else 0, map.gap[i] if i < map.gap.size() else 0]
				map.tiles[i] = FloorMap.FLOOR
				map.walk[i] = 1
				if i < map.cut.size():
					map.cut[i] = 0
				if i < map.step.size():
					map.step[i] = 15
				if i < map.gap.size():
					map.gap[i] = 0
			else:
				var q: Array = _was[i]
				_was.erase(i)
				map.tiles[i] = q[0]
				map.walk[i] = q[1]
				if i < map.cut.size():
					map.cut[i] = q[2]
				if i < map.step.size():
					map.step[i] = q[3]
				if i < map.gap.size():
					map.gap[i] = q[4]
	if not _was.is_empty() or r <= 0.0:
		for d in loot._drops:
			var p: Vector2 = d["at"]
			if p.distance_to(at) < MOST + 1.0 and not map.walkable(floori(p.x), floori(p.y)):
				var n := _in(p, 0.1)
				d["at"] = n
				if is_instance_valid(d["node"]):
					d["node"].position = Iso.to_screen(n.x, n.y)


## The nearest place toward the middle that is ground.
func _in(p: Vector2, r: float) -> Vector2:
	var d := p - at
	var l := d.length()
	while l > 0.0:
		l -= 0.12
		var q := at + d.normalized() * maxf(0.0, l)
		if map.fits(q.x, q.y, r):
			return q
	return at


## Whoever stands where the ice was and the floor is not, carried in with the rim.
func _hold_in() -> void:
	if hero.world.distance_to(at) < MOST + 1.0 and not map.walkable(floori(hero.world.x), floori(hero.world.y)):
		hero.world = _in(hero.world, hero.RADIUS)
	# (THE TINKERER's turrets and her Golem, standing where the ice was: with the rim too, not left over the edge)
	if hero.kit != null and hero.kit.get("contraptions") != null:
		for q in (hero.kit.contraptions as Array) + (hero.kit.golems as Array):
			var p := Vector2(q["x"], q["y"])
			if p.distance_to(at) < MOST + 1.0 and not map.walkable(floori(p.x), floori(p.y)):
				p = _in(p, 0.3)
				q["x"] = p.x
				q["y"] = p.y
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "rise" and m.world.distance_to(at) < MOST + 1.0 and not map.walkable(floori(m.world.x), floori(m.world.y)):
			m.world = _in(m.world, 0.3)


## THE APP PUT AWAY while it is open: it is shut when he comes back (and the floor laid again from a save has none: `wanted`).
func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_RESUMED and phase in ["ripping", "open", "chief"]:
		if look == null:
			# (not yet begun to open: as if never touched)
			_to("shimmer")
		else:
			look.swell(0.0)
			look.fling(1.0, 0.0)
			if rip != null:
				rip.queue_free()
				rip = null
			_snap()


func _exit_tree() -> void:
	if _him != null and is_instance_valid(_him):
		_him.queue_free()
	if figs != null:
		figs.let_go()
	for q in [rip, _chest]:
		if q != null and is_instance_valid(q) and not q.is_queued_for_deletion():
			q.queue_free()


# --- its sounds ---

func _play(name: String, db: float, pitch := 1.0) -> void:
	var takes: Array = sfx._takes_of(name)
	if takes.is_empty():
		return
	var p := AudioStreamPlayer.new()
	p.stream = takes[_rng.randi_range(0, takes.size() - 1)]
	p.volume_db = db
	p.pitch_scale = pitch
	p.bus = &"Effects"
	add_child(p)
	p.finished.connect(p.queue_free)
	p.play()


## Its wind, and the low hum under it that rises as it closes.
func _sounds(_dt: float) -> void:
	var d: float = hero.world.distance_to(at)
	var near := clampf(1.0 - (d - 2.0) / (HEAR - 2.0), 0.0, 1.0)
	var on: bool = phase in ["shimmer", "ripping", "open", "chief", "sealing"] and near > 0.0
	for p in [_hum, _wind]:
		if on and not p.playing and p.stream != null:
			p.play()
		elif not on and p.playing:
			p.stop()
	if not on:
		return
	var tight := clampf(1.0 - R() / OPEN, 0.0, 1.0) if phase == "open" and held > 0.5 else 0.15
	_hum.pitch_scale = lerpf(0.42, 1.15, tight * tight) + (0.25 * rip.stir if phase == "shimmer" and rip != null else 0.0)
	_hum.volume_db = linear_to_db(maxf(0.001, near * lerpf(0.10, 0.5, tight) * (1.0 + (3.0 * rip.stir if phase == "shimmer" and rip != null else 0.0)) * (minf(1.0, look.glow) if look != null and is_instance_valid(look) else 1.0)))
	_wind.pitch_scale = 1.0
	_wind.volume_db = linear_to_db(maxf(0.001, near * (0.35 if phase == "shimmer" else 0.7 * (minf(1.0, look.glow) if look != null and is_instance_valid(look) else 1.0))))


# --- grit, stone, the air thrown out of it ---

## WHAT FLIES: the other place's grains and this floor's stone, thrown up and fallen; a streak of its dust run out to the rim where life was
## taken; its air thrown out along the floor as it opens.
class Ink extends Node2D:
	var play
	var drops: Array = []    # {p, z, v, vz, t, life, s, c}
	var letters: Array = []  # {from, a, by, t, big}
	var wind_t := -1.0

	func _grain() -> Color:
		return (Look.LOOKS[play.place]["grain"] as Array)[randi() % 3]

	func _stone() -> Color:
		var c: Color = play.pics.rock if play.pics != null else Color(0.3, 0.26, 0.26)
		return c.lightened(randf() * 0.25)

	func burst(p: Vector2, big: float, _snow := false) -> void:
		for i in int(9 + 5 * big):
			var v := Vector2.from_angle(randf() * TAU) * randf_range(0.6, 2.8) * sqrt(big)
			drops.append({"p": p, "z": randf_range(6, 28) * sqrt(big), "v": v, "vz": randf_range(60, 180), "t": 0.0, "life": randf_range(0.4, 0.8), "s": randf_range(2, 4.6) * sqrt(big), "c": _grain()})
		if drops.size() > 260:
			drops = drops.slice(drops.size() - 260)

	func letter(p: Vector2, by: float, big: float, way := INF) -> void:
		letters.append({"from": p, "a": way if way != INF else (p.angle() if p.length() > 0.05 else randf() * TAU), "by": by, "t": 0.0, "big": big})

	func scraps(big: float) -> void:
		for i in int(30 * big):
			var a := randf() * TAU
			var stone := i % 2 == 0
			drops.append({"p": Vector2.from_angle(a) * randf_range(0.4, 2.0), "z": randf_range(0, 26), "v": Vector2.from_angle(a) * randf_range(0.6, 3.0), "vz": randf_range(60, 230),
				"t": 0.0, "life": randf_range(0.6, 1.2), "s": randf_range(4, 9) if stone else randf_range(2, 5), "c": _stone() if stone else _grain()})

	func _process(dt: float) -> void:
		if wind_t >= 0.0:
			wind_t += dt
			if wind_t > 0.7:
				wind_t = -1.0
		for d in drops:
			d["t"] += dt
			d["p"] += d["v"] * dt
			d["vz"] -= 620.0 * dt
			d["z"] = maxf(0.0, d["z"] + d["vz"] * dt)
		drops = drops.filter(func(d): return d["t"] < d["life"])
		var keep: Array = []
		for l in letters:
			l["t"] += dt
			if l["t"] >= 0.38:
				play.lands(l["a"], l["by"])
			else:
				keep.append(l)
		letters = keep
		visible = not (drops.is_empty() and letters.is_empty() and wind_t < 0.0)
		if visible:
			queue_redraw()

	func _draw() -> void:
		for d in drops:
			var q := Iso.to_screen(d["p"].x, d["p"].y) - Vector2(0, d["z"])
			var z: float = d["s"] * (1.0 - 0.6 * d["t"] / d["life"])
			draw_rect(Rect2((q - Vector2(z, z) / 2.0).round(), Vector2(z, z).ceil()), d["c"])
		var G: Array = Look.LOOKS[play.place]["grain"]
		for l in letters:
			var k: float = l["t"] / 0.38
			var rim: float = play.look.rim_at(l["a"]) if play.look != null and is_instance_valid(play.look) else 1.0
			var to := Vector2.from_angle(l["a"]) * rim
			for i in int(7 + 4 * l["big"]):
				var own := fposmod(i * 0.618, 1.0)
				var u := clampf(k * 1.25 - own * 0.25, 0.0, 1.0)
				var w: Vector2 = (l["from"] as Vector2).lerp(to, u * u) + Vector2.from_angle(i * 2.4) * 0.22 * own
				var z := 2.0 + 3.0 * own
				draw_rect(Rect2((Iso.to_screen(w.x, w.y) - Vector2(0, 8.0 + 10.0 * own)).round(), Vector2(z, z).ceil()), G[i % 3])
		if wind_t >= 0.0:
			# (its air thrown out over the floor: low rolls of its dust, torn)
			var k2 := wind_t / 0.7
			for i in 90:
				var u2 := fposmod(i * 0.618, 1.0)
				var a2 := i * TAU / 90.0 + 0.3 * sin(i * 7.0)
				var r1 := lerpf(0.5, 8.5 + 3.5 * u2, 1.0 - pow(1.0 - k2, 2.0))
				var e := Vector2.from_angle(a2) * r1
				var z := (3.0 + 7.0 * fposmod(i * 0.377, 1.0)) * (1.0 - 0.5 * k2)
				draw_rect(Rect2((Iso.to_screen(e.x, e.y) - Vector2(0, 6.0 + 22.0 * u2 * k2)).round(), Vector2(z * 1.6, z).ceil()), Color(G[i % 3], (1.0 - k2) * 0.85))


## THE CHEST IT LEAVES (assets/rift/<place>_chest.png, five pictures: shut, giving, giving more, burst, open), standing where the page was
## sealed, and of its place: THE MERE'S frozen into a block of ice, which cracks as he comes to it and is broken; THE DUNES' half sunk in a
## drift, sand running off its lid, and out over its edge as it opens.
class Chest extends Node2D:
	const CRACK := 0.3
	const BURST := 0.62
	const OPENS := 0.85
	const ICE := [Color("#f4f8ff"), Color("#cfe0f2"), Color("#8fb0d2"), Color("#5f82a8")]
	const SAND := [Color("#f8dc9c"), Color("#efc981"), Color("#d8a262"), Color("#b57e5c")]
	var place := "mere"
	var open := false
	## (seconds since he came to it; less than none: he has not)
	var breaking := -1.0
	var t := 0.0
	var _opened := 0.0
	var _tex: Texture2D
	var _box: Array
	## (what flies off it, picture pixels: {p, z, v, vz, s, c, t, life})
	var _bits: Array = []
	var _run := 0.0

	func _ready() -> void:
		_tex = load(DIR + place + "_chest.png")
		_box = JSON.parse_string(FileAccess.get_file_as_string(DIR + place + ".json"))["chest"]

	func burst() -> void:
		var ice := place == "mere"
		for i in (46 if ice else 26):
			var a := randf() * TAU
			_bits.append({"p": Vector2(cos(a) * randf_range(8, 30), sin(a) * randf_range(4, 14)), "z": randf_range(4, 40), "v": Vector2(cos(a), sin(a) * 0.5) * randf_range(40, 190 if ice else 90),
				"vz": randf_range(60, 230 if ice else 110), "s": randf_range(3, 10) if ice else randf_range(2, 4), "c": (ICE if ice else SAND)[randi() % 4], "t": 0.0, "life": randf_range(0.6, 1.5)})

	func _process(dt: float) -> void:
		t += dt
		if open:
			_opened += dt
		# (sand running: a thread off the lid; as it opens, over its edge in a stream that thins and stops)
		if place == "dunes":
			_run += dt * ((9.0 if breaking < 0.0 else 40.0) if not open else 120.0 * maxf(0.0, 1.0 - _opened / 2.6))
			while _run >= 1.0:
				_run -= 1.0
				var front := randf() < 0.6
				var x := randf_range(-26.0, 0.0) if front else randf_range(0.0, 26.0)
				_bits.append({"p": Vector2(x, 27.0 - absf(x) * 0.5), "z": 23.0 if open else 36.0, "v": Vector2(signf(x) * 8.0 + randf_range(-3, 3), 9.0), "vz": 0.0, "s": randf_range(2, 3.9), "c": SAND[randi() % 3], "t": 0.0, "life": 0.9})
		for b in _bits:
			b["t"] += dt
			if b["z"] > 0.0:
				b["p"] += b["v"] * dt
			b["vz"] -= 520.0 * dt
			b["z"] = maxf(0.0, b["z"] + b["vz"] * dt)
		_bits = _bits.filter(func(b): return b["t"] < b["life"])
		queue_redraw()

	func _cell() -> int:
		if open:
			return 4
		if breaking < 0.0:
			return 0
		return 1 if breaking < CRACK else (2 if breaking < BURST else 3)

	func _draw() -> void:
		var w := float(_box[0])
		var h := float(_box[1])
		# (it comes up out of the seal, and settles)
		var up := (1.0 - minf(1.0, t / 0.18)) * 40.0
		var tex: Texture2D = preload("res://scripts/figure_glow.gd").tex()
		var a := 0.16 + 0.05 * sin(t * 2.4)
		var warm := place == "dunes"
		draw_texture_rect(tex, Rect2(-84, -66, 168, 104), false, Color(1.0, 0.86, 0.6, a) if warm else Color(0.8, 0.88, 1.0, a))
		if open:
			# (what was in it, shining out as it opens)
			draw_texture_rect(tex, Rect2(-60, -84, 120, 100), false, Color(1.0, 0.95, 0.8, 0.75 * maxf(0.0, 1.0 - _opened / 1.4)))
		var shake := roundf(sin(t * 90.0) * 1.6) if breaking >= 0.0 and breaking < BURST else 0.0
		draw_texture_rect_region(_tex, Rect2(-float(_box[2]) + shake, -float(_box[3]) - up, w, h), Rect2(w * _cell(), 0, w, h))
		for b in _bits:
			var z: float = b["s"] * (1.0 if b["life"] - b["t"] > 0.3 else (b["life"] - b["t"]) / 0.3)
			var q: Vector2 = ((b["p"] as Vector2) - Vector2(0, b["z"])).round()
			if warm or z < 4.0:
				draw_rect(Rect2(q, Vector2(z, z).ceil()), b["c"])
			else:
				# (a splinter of the ice, turning)
				var u := Vector2.from_angle(float(b["life"]) * 9.0 + float(b["t"]) * 8.0) * z
				draw_colored_polygon(PackedVector2Array([q + u, q + u.orthogonal() * 0.45, q - u * 0.8, q - u.orthogonal() * 0.35]), b["c"])
		for i in 5:
			# (it glints)
			var k := fposmod(t * 0.55 + i * 0.37, 1.0)
			if k < 0.3 and breaking < 0.0:
				var p := Vector2(-22 + fposmod(i * 31.7, 44.0), -14 - fposmod(i * 17.3, 26.0))
				var s := roundf(sin(PI * k / 0.3) * 5.0)
				draw_rect(Rect2(p - Vector2(s, 0.5), Vector2(s * 2, 1)), Color(1, 1, 1, 0.9))
				draw_rect(Rect2(p - Vector2(0.5, s), Vector2(1, s * 2)), Color(1, 1, 1, 0.9))


## THE LINE, in a place of its own: low in the middle of the screen, on a plain dark band as what is spoken is; up in a moment, and gone.
class Strip extends Control:
	const PixelFont := preload("res://scripts/pixel_font.gd")
	const LONG := 4.5
	var text := ""
	var t := 0.0
	## (his own pages: open, they are not written over)
	var page = null

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		# (his pages stop the game: it must see them open all the same)
		process_mode = Node.PROCESS_MODE_ALWAYS

	func _process(dt: float) -> void:
		visible = page == null or not is_instance_valid(page) or not page.visible
		if get_tree().paused:
			return
		t += dt
		queue_redraw()
		if t > LONG:
			get_parent().queue_free()

	func _draw() -> void:
		var a := minf(1.0, t / 0.25) * clampf((LONG - t) / 0.6, 0.0, 1.0)
		var v := get_viewport_rect().size
		var w := PixelFont.width(text) * 2.0 + 44.0
		var x := roundf((v.x - w) / 2.0)
		var y := roundf(v.y * 0.70)
		draw_rect(Rect2(x, y - 2.0, w, 34.0), Color(0.03, 0.03, 0.06, 0.72 * a))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		PixelFont.draw(self, text, v.x / 4.0, y / 2.0 + 5.0, Color(0.97, 0.96, 0.92, a), {"align": "center"})
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## HIS RIM: a clean cyan line round him, over whoever stands before him, so that he is never lost in the crowd.
class Him extends Node2D:
	const CODE := """shader_type canvas_item;
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE;
	float me = 0.0;
	float by = 0.0;
	for (int i = 0; i < 9; i++) {
		float a = float(i) * 0.7853982;
		vec2 u = i == 8 ? UV : UV + vec2(cos(a), sin(a)) * px * 2.4;
		float is = all(greaterThanEqual(u, part.xy)) && all(lessThanEqual(u, part.zw)) ? step(0.5, texture(TEXTURE, u).a) : 0.0;
		if (i == 8) me = is;
		else by = max(by, is);
	}
	COLOR = vec4(0.35, 0.95, 1.0, (1.0 - me) * by);
}
"""
	static var _shader: Shader = null
	var hero

	func _ready() -> void:
		if _shader == null:
			_shader = Shader.new()
			_shader.code = CODE
		var m := ShaderMaterial.new()
		m.shader = _shader
		material = m
		z_index = 47

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var s: Sprite2D = hero._sprite
		if s == null or s.texture == null or not s.visible:
			return
		var tex: Texture2D = s.texture
		var part := Rect2(Vector2.ZERO, tex.get_size())
		if tex is AtlasTexture:
			part = tex.region
			tex = tex.atlas
		elif s.region_enabled:
			part = s.region_rect
		if tex == null:
			return
		var whole := tex.get_size()
		material.set_shader_parameter("part", Vector4(part.position.x / whole.x, part.position.y / whole.y, part.end.x / whole.x, part.end.y / whole.y))
		var at: Vector2 = s.offset - (part.size / 2.0 if s.centered else Vector2.ZERO)
		draw_set_transform(s.position, s.rotation, s.scale)
		var r := Rect2(at - Vector2(3, 3), part.size + Vector2(6, 6))
		if s.flip_h:
			r = Rect2(r.position + Vector2(r.size.x, 0), Vector2(-r.size.x, r.size.y))
		draw_texture_rect_region(tex, r, part.grow(3.0))
