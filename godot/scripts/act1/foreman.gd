## THE QUARRY'S FOREMAN (the carvers' floor's champion; docs/gameplay/quarry_foreman.md, his own fight), as the game fights him. His
## words, 2 Dec 2026: “Did you create new attacks and animations following at the art rules to create a fun, engaging, and cool looking
## fight, or did you just take some premade stuff, add some red circles and call it a day?”, and his pick, “Yes, make his own fight
## (Recommended)”; 7 Dec 2026, asked whether Art should draw him: “Yes draw him, art rules and animation rules applied”. His pictures
## art/foreman_art.ts (baked by tools/godot_bake_foreman.ts into assets/foreman), his marks on the floor act1/foreman_marks.gd. On floor 9's
## side bosses' pattern (f9_boss.gd): squared up to one of his four ways for every move, each move's mark laid in its frame, each blow
## landing when its picture's does, the game held still a moment and the screen kicked as a heavy blow lands, the ground a move covers
## covered here a little at a time.
##   HIS WALK: 1.8 tiles a second (2.25 in his second phase), setting off and stopping in 0.2 s; as near as 1.6 tiles, off again
##     beyond 1.9; the floor shaking a little at each footfall near him.
##   THE POINT (his basic blow; within 3.4 tiles; 1.35 s): the WEDGE marked at 0.05, 0.4 to 3.4 tiles before him, 0.3 wide at his end
##     to 1.1 at its far end; held from 0.40; at 0.667 he is driven 1.2 tiles along it and a hero in it is struck x2.55, knocked 0.8 of
##     a heavy step along it; held still 0.06 s, kicked 3; a gouge where the point stops (2 s). Then 0.5 s before his next.
##   THE POINT TWICE (his second phase): the first as above; at 0.72 turned square to the hero again, a second wedge; struck at 1.334.
##   PRISE THE SLAB (1.5 to 8 tiles; every 6 s, first 2 s; 1.9 s): the slab marked at 0.05, 2.2 wide from 1.0 to 4.6 tiles before him,
##     where it falls hatched from 4.6 to 8.2; it rises 0.25 to 0.75 and whips over; at 0.80 a hero under where it lands is crushed
##     x4.0, one still on it flung x2.0, each knocked a heavy step out to the nearer side; held still 0.12 s, kicked 7. It lies 8 s
##     (nothing walks over it; shots fly over), then cracks apart (0.6 s); two at most, the oldest cracks first; a scar where it was.
##   PLUG AND FEATHERS (his biggest; within 9 tiles; every 10 s, first 4 s; 2.2 s): eight wedges thrown at 0.30 into a SQUARE 3 tiles
##     a side on the floor's grid round the hero (slid so that he himself is always a tile clear of it, and off the walls), landing at
##     0.45; held from 0.80; THE RING at 1.10: a hero on a side (within 0.45 of it) struck x3.4 and thrown out across it, one inside
##     x5.0 and thrown out over the nearest side; held still 0.15 s, kicked 9. The block cut stands half a tile proud 12 s (nothing
##     walks over it), then sinks (0.2 s); two at most. The ring is heard through the pit: RING_HOOK (a held half-cut golem torn free,
##     quarry_bigger.md part 7.3, where the floor has them).
##   ROUGHING OUT (his second phase; within 3.0 tiles; every 7 s, 5.6 in it, first 1 s into it; 3.0 s): three sweeps of the mallet,
##     each an ARC before him (170 degrees, 0.6 to 2.8 tiles; the third to 3.4) marked at 0.05, 0.72, 1.42; struck at 0.62 (x2.0,
##     knocked toward his left), 1.32 (x2.0, toward his right), 2.10 (x3.0, a heavy step); 0.8 tiles on after each of the first two.
##   THE LAST COUNT (forced, once, at half his life, as soon as the move he is in has ended; 1.6 s; nothing of it strikes): the tally
##     stones torn off and scattered (they lie 6 s), crushed, the ring (kicked 6): then HIS SECOND PHASE: his walk 2.25, his waits
##     halved, his cooldowns a fifth shorter, the point twice, roughing out; his eyes gold, the skull on his chest burning brighter.
##   ASLEEP he works at the bed (`work`); woken (the game's own waking: in his sight within 9 tiles, or struck) he stops mid-stroke,
##     rises and points his chisel at the hero (`wake`, 1.2 s), and the fight begins.
## BEHIND ITS SWITCH, FOREMAN, OFF (pictures first: nothing of him is in the game until the owner has seen him and said yes): off, no
## floor has him, and `spawn` lays none. The floor that is to have him (the carvers' floor, quarry_bigger.md, on its own branch) calls
## `spawn` with where he kneels at his bed and the way he faces it.
extends "res://scripts/act1/f9_boss.gd"

const BakedFigure := preload("res://scripts/baked_figure.gd")

## THE SWITCH. Off: he is in no floor.
static var FOREMAN := false
## (his pictures, his lists, how far each move carries him)
const DIR := "res://assets/foreman"
const FIGURE := "foreman"
## (his own lengths to a length: his sculpt's, art/foreman_sculpt.ts FK)
const FK := 1.0
## HIS KIND (defs.ts MONSTERS.foreman, quarry_foreman.md part 3), and as laid on floor 6 a champion: life 92 x 2.75 x 5, his roll
## 12 to 18 x 2.1 x 1.25, radius 0.67 x 1.25, experience 32 x 2.25 x 6.
const DEF := {"kind": "foreman", "name": "The Foreman", "life": 92, "dmgMin": 12, "dmgMax": 18, "speed": 1.8, "radius": 0.67,
	"range": 3.4, "windup": 0.6, "cooldown": 1.0, "xp": 32, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": null, "aoe": 0,
	"minDepth": 6, "weight": 0, "size": "large"}
const CHAMPION := {"life": 1265.0, "dmgMin": 31.5, "dmgMax": 47.25, "r": 0.84, "xp": 432.0}

const GAIT := {"pace": 1.8, "cycle": 1.0, "setOff": 0.2, "halt": 0.2, "stopAt": 1.6, "slack": 0.3, "trueBack": true}
const PACE2 := 2.25
## HIS MOVES, the least first (the game makes the biggest that is ready and in reach: plug and feathers; in his second phase roughing
## out, then the point twice; prise the slab; the point). `dmg` each blow's weight, as the paper's table has it.
const ACTS := [
	{"id": "foreman:point", "clip": "point", "long": 1.35, "hit": 0.667, "dmg": 2.55, "cooldown": 0.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": 3.4},
	{"id": "foreman:prise", "clip": "prise", "long": 1.9, "hit": 0.8, "dmg": 4.0, "cooldown": 6.0, "first": 2.0, "after": 0.3, "near": 1.5, "far": 8.0},
	{"id": "foreman:point2", "clip": "point2", "long": 2.0, "hit": 1.334, "dmg": 2.55, "cooldown": 0.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": 3.4},
	{"id": "foreman:rough", "clip": "rough", "long": 3.0, "hit": 2.1, "dmg": 3.0, "cooldown": 7.0, "first": 1.0, "after": 0.3, "near": 0.0, "far": 3.0},
	{"id": "foreman:plug", "clip": "plug", "long": 2.2, "hit": 1.1, "dmg": 5.0, "cooldown": 10.0, "first": 4.0, "after": 0.3, "near": 0.0, "far": 9.0},
	{"id": "foreman:count", "clip": "count", "long": 1.6, "hit": 1.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "foreman:wake", "clip": "wake", "long": 1.2, "hit": 1.2, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 99.0, "forced": true},
]
const COUNT := 5
const WAKE := 6
## THE MARKS' SHAPES (tiles): the point's wedge; the slab and where it falls; the square; the arcs.
const WEDGE := {"near": 0.4, "far": 3.4, "w0": 0.3, "w1": 1.1}
const SLAB := {"near": 1.0, "far": 4.6, "land": 8.2, "half": 1.1, "lies": 8.0, "cracks": 0.6, "most": 2}
const SQUARE_T := {"side": 3.0, "edge": 0.45, "land": 0.45, "throw": 0.3, "stands": 12.0, "sinks": 0.2, "most": 2}
const ARC := {"r0": 0.6, "r1": 2.8, "big": 3.4, "half": 85.0}
## (each blow: when, how heavy, how far knocked (of a heavy step), held still, kicked)
const BLOWS := {
	"point": {"mult": 2.55, "knock": 0.8, "hold": 0.06, "kick": 3.0},
	"crushed": {"mult": 4.0, "knock": 1.0, "hold": 0.12, "kick": 7.0},
	"flung": {"mult": 2.0, "knock": 1.0, "hold": 0.12, "kick": 7.0},
	"side": {"mult": 3.4, "knock": 1.2, "hold": 0.15, "kick": 9.0},
	"inside": {"mult": 5.0, "knock": 2.6, "hold": 0.15, "kick": 9.0},
	"sweep": {"mult": 2.0, "knock": 0.8, "hold": 0.05, "kick": 2.0},
	"sweep3": {"mult": 3.0, "knock": 1.0, "hold": 0.1, "kick": 5.0},
}
## (roughing out: its marks, its blows; the third reaches further)
const SWEEPS := [[0.05, 0.62, 1.0], [0.72, 1.32, -1.0], [1.42, 2.1, 1.0]]
## (the squaring up: as near and as far as each move would have him)
const SQ := {"near": 1.0, "point": 2.4, "prise": 6.0}
## A STRUCK HARD: a blow of this share of his life or more rocks him back a step (`reelHard`).
const HARD := 0.035
## (felt within so many tiles: his footfalls, his blows)
const NEAR := 14.0

## THE PIT RINGS (plug and feathers, the last count): what the floor does as it rings, if it has a part for it (the carvers' floor:
## a held half-cut golem torn free). Called with him and "plug" or "count".
static var RING_HOOK := Callable()

## (his moves' carry tables, 120 to a second, and where the stones lie: assets/foreman/foreman_moves.json)
static var _moves := {}


static func moves_file() -> Dictionary:
	if _moves.is_empty() and FileAccess.file_exists(DIR + "/foreman_moves.json"):
		_moves = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/foreman_moves.json"))
	return _moves


## HIM LAID ON A FLOOR (the carvers' floor calls this as it is made): at `at`, facing `face`, kneeling at his work (`asleep`) or awake.
## Nothing, the switch off. His kind, his lists and his figure given to the floor's monsters as they first need him.
static func spawn(mgr, at: Vector2, face := Vector2(1, 0), asleep := true, pack := 900) -> Variant:
	if not FOREMAN or mgr == null:
		return null
	if not mgr._defs.has("foreman"):
		mgr._defs["foreman"] = DEF.duplicate(true)
	var info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	if not (info is Dictionary) or not info.has(FIGURE):
		return null
	mgr._info[FIGURE] = info[FIGURE]
	if not mgr._figures.has(FIGURE):
		mgr._figures[FIGURE] = BakedFigure.new(DIR, FIGURE, info)
	var d := {"kind": "foreman", "name": "The Foreman", "r": CHAMPION["r"], "life": CHAMPION["life"], "maxLife": CHAMPION["life"],
		"dmgMin": CHAMPION["dmgMin"], "dmgMax": CHAMPION["dmgMax"], "speed": 1.8, "elite": false, "champion": true, "boss": false,
		"state": "sleep", "t": 0, "cd": 0, "anim": "idle", "animT": 0.0, "flash": 0, "burnT": 0, "burnDps": 0, "chillT": 0, "chill": 0,
		"frozenT": 0, "freezeImmune": 0, "poisonT": 0, "poisonDps": 0, "poisonN": 0, "stunT": 0, "staggerT": 0, "staggerCd": 0,
		"markT": 0, "shockT": 0, "shield": 0, "lastSkill": -1, "seen": false, "barT": 0, "phase": 0, "atk": 0, "dead": false,
		"xp": CHAMPION["xp"], "seed": randf(), "figure": FIGURE, "words": [], "half": [], "carries": []}
	var m = mgr.call_up_as(d, at, pack, face)
	if m == null:
		return null
	if asleep:
		m.state = "sleep"
		m.sleep_list = "work"
		m._set_list("work", true)
	return m


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (keep: `base` his pace; `two` his second phase; `woke` the wake played; `counted` the last count made; `life` his life a moment
## ago, `hard` the last blow on him a hard one; `step` how far through his walk's half round)
func spawned(m) -> void:
	a1 = {"base": m.speed, "two": false, "woke": false, "counted": false, "life": m.life, "hard": false, "step": 0.0}
	moves_file()


## Is he in his second phase?
func second() -> bool:
	return bool(a1.get("two", false))


func forced(m) -> int:
	if not bool(a1.get("woke", false)):
		return WAKE
	if not bool(a1.get("counted", false)) and m.life <= m.max_life * 0.5:
		return COUNT
	return -1


func can(_m, a: Dictionary, _dist: float, _los: bool) -> bool:
	match str(a["id"]):
		"foreman:point":
			return not second()
		"foreman:point2", "foreman:rough":
			return second()
	return true


## (his second phase: his waits halved, his cooldowns a fifth shorter)
func fear_a(m, a: Dictionary, key: String):
	var v = super.fear_a(m, a, key)
	if second() and (key == "after" or key == "cooldown"):
		return float(v) * (0.5 if key == "after" else 0.8)
	return v


func start(m, a: Dictionary, hero) -> void:
	begin(m, a, hero, "foreman:fx:")
	var clip := str(a["clip"])
	# (his second phase's look on the moves of both: the stones gone, his fire up)
	if second() and (clip == "prise" or clip == "plug"):
		clip += "2"
		m._set_list(clip, true)
	if m.art != null and m.art.lazy:
		m.art.want(clip, m.art.eight_side(m.face.x, m.face.y))
	var p := act_peril()
	if not p.is_empty():
		p["lf"] = _left(m.face)
	match move_of(a["id"]):
		"wake":
			a1["woke"] = true
		"count":
			a1["counted"] = true
		"rough":
			p["arc"] = 0
			p["side"] = 1.0
			p["t0"] = 0.0


## His true left, facing `f` (his pictures truly turned, never mirrored).
static func _left(f: Vector2) -> Vector2:
	return Vector2(f.y, -f.x)


## Where `h` is from `o` in his frame facing `f`: (tiles before him, tiles to his left).
static func rel_of(o: Vector2, f: Vector2, h: Vector2) -> Vector2:
	var d := h - o
	return Vector2(d.dot(f), d.dot(_left(f)))


func tick(m, dt: float, dist: float, hero) -> bool:
	# (a hard blow: a big share of his life at once)
	var was := float(a1.get("life", m.life))
	if m.life < was:
		a1["hard"] = (was - m.life) >= m.max_life * HARD
	a1["life"] = m.life
	m.speed = PACE2 if second() else float(a1.get("base", 1.8))
	if not bool(a1.get("woke", false)):
		return false
	# SQUARING UP as a move comes: to where the move he would make reaches the hero
	var far := float(SQ["point"])
	var near := float(SQ["near"])
	var i_prise := 1
	if dist > 3.4 and cds.size() > i_prise and float(cds[i_prise]) <= float(SQUARE["ready"]):
		near = float(ACTS[i_prise]["near"])
		far = float(SQ["prise"])
	var squaring := square_up(m, dt, hero, near, far, float(GAIT["pace"]))
	# (the floor shaking a little at each footfall, two a round of his walk)
	if m.state == "act" or mode != "walk":
		a1["step"] = 0.0
		return squaring
	a1["step"] = float(a1["step"]) + dt * m.speed / float(GAIT["pace"])
	if float(a1["step"]) >= 0.5:
		a1["step"] = float(a1["step"]) - 0.5
		if dist < 8.0:
			hero.kick(0.6)
	return squaring


## How far a move has carried him, tiles, `t` seconds in (his pictures' own curve).
static func carry_at(move: String, t: float) -> float:
	var c = moves_file().get("carry", {}).get(move)
	if c == null:
		return 0.0
	return tiles(carry_of(c, t), FK)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var move := move_of(a["id"])
	carried(m, carry_at(move, t1) - carry_at(move, t0))
	var p := act_peril()
	if p.is_empty():
		return
	var free := open_to(hero)
	match move:
		"point", "point2":
			if crossed(t0, t1, 0.4):
				sound(m, "swing", 0.5)
			if crossed(t0, t1, 0.667):
				_point_lands(m, hero, p, free)
			if move == "point2":
				if crossed(t0, t1, 0.72):
					# (turned square to where the hero is now: the second wedge)
					var k := Stoker.nearest_frame(hero.world - m.world)
					m.face = Stoker.FRAMES[k]["f"]
					var q := peril(m, "foreman:wedge2", m.world, {"fx": m.face.x, "fy": m.face.y, "lf": _left(m.face), "t": 0.0, "t0": 0.72,
						"dur": float(a["long"]) - 0.72 + AFTER, "hit": 1.334 - 0.72, "dmg": p["dmg"], "a": k, "d": 0, "act": act})
					a1["p2"] = q
					if m.art != null and m.art.lazy:
						m.art.want("point2", m.art.eight_side(m.face.x, m.face.y))
				if crossed(t0, t1, 1.07):
					sound(m, "swing", 0.5)
				if crossed(t0, t1, 1.334):
					var q2 = a1.get("p2")
					if q2 is Dictionary:
						_point_lands(m, hero, q2, open_to(hero))
		"prise":
			if crossed(t0, t1, 0.15):
				sound(m, "hit", 0.35)
			if crossed(t0, t1, 0.3):
				sound(m, "quake", 0.5)
			if crossed(t0, t1, 0.8):
				_slab_lands(m, hero, p, free)
		"plug":
			if crossed(t0, t1, float(SQUARE_T["throw"])):
				_square_laid(m, hero, p)
				sound(m, "swing", 0.6)
			if crossed(t0, t1, float(SQUARE_T["land"])):
				sound(m, "hit", 0.4)
			if crossed(t0, t1, 1.1):
				_ring(m, hero, p, free)
		"rough":
			for n in SWEEPS.size():
				var S: Array = SWEEPS[n]
				if n > 0 and crossed(t0, t1, float(S[0])):
					var q := peril(m, "foreman:arc", m.world, {"fx": m.face.x, "fy": m.face.y, "lf": _left(m.face), "t": 0.0, "t0": float(S[0]),
						"dur": float(S[1]) - float(S[0]) + AFTER, "hit": float(S[1]) - float(S[0]), "dmg": p["dmg"], "a": Stoker.nearest_frame(m.face),
						"d": 0, "act": act, "arc": n, "side": float(S[2])})
					a1["arc"] = q
				if crossed(t0, t1, float(S[1]) - 0.1):
					sound(m, "swing", 0.6)
				if crossed(t0, t1, float(S[1])):
					var q = p if n == 0 else a1.get("arc")
					if q is Dictionary:
						_sweep_lands(m, hero, q, n, open_to(hero))
		"count":
			if crossed(t0, t1, 0.2):
				peril(m, "foreman:stones", m.world, {"fx": m.face.x, "fy": m.face.y, "lf": _left(m.face), "t": 0.0, "dur": 6.0 + 1.0})
				sound(m, "hit", 0.3)
			if crossed(t0, t1, 1.0):
				hero.kick(6.0)
				sound(m, "slam", 0.8)
				if RING_HOOK.is_valid():
					RING_HOOK.call(m, "count")
			if crossed(t0, t1, 1.3) and not second():
				_second(m)
		"wake":
			if crossed(t0, t1, 0.7):
				sound(m, "hit", 0.3)


func end(m, a: Dictionary, _hero) -> void:
	# (the last count over: his second phase, if it was cut short of it)
	if move_of(a["id"]) == "count" and not second():
		_second(m)


func broken(m, a: Dictionary, _hero) -> void:
	if move_of(a["id"]) == "count" and not second():
		_second(m)
	if move_of(a["id"]) == "wake":
		a1["woke"] = true


## HIS SECOND PHASE: his walk quicker, roughing out ready a second in.
func _second(m) -> void:
	a1["two"] = true
	m.speed = PACE2
	if cds.size() > 3:
		cds[3] = float(ACTS[3]["first"])


## A blow of his lands on the hero (`name` its line of BLOWS): struck from `from`, knocked from `away` that far.
func _blow(m, hero, p: Dictionary, name: String, from: Vector2, away: Vector2, share := -1.0) -> void:
	var B: Dictionary = BLOWS[name]
	p["d"] = int(p.get("d", 0)) | 1
	strike_hero(m, hero, p, float(B["mult"]), from)
	var k := share if share > 0.0 else float(B["knock"])
	if k > 0.0:
		knock(hero, away, k)


## A heavy blow landing: held still, the screen kicked, if he is near enough to feel it.
static func shake(m, hero, name: String) -> void:
	var B: Dictionary = BLOWS[name]
	if hero.world.distance_to(m.world) > NEAR:
		return
	hero.kick(float(B["kick"]))
	if m.mgr.fx != null:
		m.mgr.fx.hold(float(B["hold"]))


## THE POINT LANDS: a hero in the wedge struck and knocked along it; a gouge where the point stops.
func _point_lands(m, hero, p: Dictionary, free: bool) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var r := rel_of(o, f, hero.world)
	var k := clampf((r.x - float(WEDGE["near"])) / (float(WEDGE["far"]) - float(WEDGE["near"])), 0.0, 1.0)
	var half := lerpf(float(WEDGE["w0"]), float(WEDGE["w1"]), k) * 0.5
	sound(m, "hit", 0.9)
	shake(m, hero, "point")
	if free and r.x >= float(WEDGE["near"]) - HERO_R and r.x <= float(WEDGE["far"]) + HERO_R and absf(r.y) <= half + HERO_R:
		_blow(m, hero, p, "point", hero.world - f, hero.world - f)
	var stop := o + f * (float(WEDGE["far"]) - 0.25)
	peril(m, "foreman:gouge", stop, {"fx": f.x, "fy": f.y, "lf": _left(f), "t": 0.0, "dur": 2.0})


## THE SLAB LANDS: crushed under it, flung off it; it lies where it fell, a piece of the floor nobody walks over.
func _slab_lands(m, hero, p: Dictionary, free: bool) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf := _left(f)
	var r := rel_of(o, f, hero.world)
	sound(m, "slam", 1.0)
	shake(m, hero, "crushed")
	if free and absf(r.y) <= float(SLAB["half"]) + HERO_R * 0.5:
		# (out to the nearer side)
		var mid := o + f * r.x
		var side := lf * (1.0 if r.y >= 0.0 else -1.0)
		# (thrown clear of it, however near its middle he stood: so far as takes him off its side)
		var off := maxf(1.0, (float(SLAB["half"]) + HERO_R + 0.15 - absf(r.y)) / HEAVY_KNOCK)
		if r.x >= float(SLAB["far"]) and r.x <= float(SLAB["land"]) + HERO_R:
			_blow(m, hero, p, "crushed", mid, hero.world - side, off)
		elif r.x >= float(SLAB["near"]) - HERO_R * 0.5 and r.x < float(SLAB["far"]):
			_blow(m, hero, p, "flung", mid, hero.world - side, off)
	# (as many as may lie: the oldest cracks first)
	var lying: Array = []
	for q in m.mgr.perils.list:
		if q["kind"] == "a1" and q["a1"] == "foreman:slab" and float(q["dur"]) - float(q["t"]) > float(SLAB["cracks"]):
			lying.append(q)
	if lying.size() >= int(SLAB["most"]):
		var old: Dictionary = lying[0]
		for q in lying:
			if float(q["t"]) > float(old["t"]):
				old = q
		old["dur"] = float(old["t"]) + float(SLAB["cracks"])
	peril(m, "foreman:slab", o + f * float(SLAB["far"]), {"fx": f.x, "fy": f.y, "lf": lf, "t": 0.0, "dur": float(SLAB["lies"]) + float(SLAB["cracks"]),
		"a": Stoker.nearest_frame(f), "fig": m.art, "tiles": []})
	peril(m, "foreman:scar", o, {"fx": f.x, "fy": f.y, "lf": lf, "t": 0.0, "dur": float(SLAB["lies"])})


## THE SQUARE LAID round the hero (on the floor's grid, a tile clear of him, off the walls): its middle, the wedges' flight.
func _square_laid(m, hero, p: Dictionary) -> void:
	var map = m.mgr.map
	var s := float(SQUARE_T["side"])
	var c := Vector2(floorf(hero.world.x) + 0.5, floorf(hero.world.y) + 0.5)
	# (slid away from him until he stands a tile clear of its near side)
	for _i in 4:
		var d: Vector2 = m.world - c
		var gap := maxf(absf(d.x), absf(d.y)) - s * 0.5
		if gap >= 1.0:
			break
		if absf(d.x) >= absf(d.y):
			c.x -= signf(d.x) if d.x != 0.0 else 1.0
		else:
			c.y -= signf(d.y) if d.y != 0.0 else 1.0
	# (and off the walls, where it can be: a step any way that keeps it clear of him)
	if not _fits(map, c):
		for off in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1), Vector2(1, 1), Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1)]:
			var c2: Vector2 = c + off
			var d2: Vector2 = m.world - c2
			if _fits(map, c2) and maxf(absf(d2.x), absf(d2.y)) - s * 0.5 >= 1.0:
				c = c2
				break
	p["sx"] = c.x
	p["sy"] = c.y
	p["hx"] = m.world.x + m.face.x * 0.4
	p["hy"] = m.world.y + m.face.y * 0.4


## Whether the square's nine tiles round `c` are all floor.
static func _fits(map, c: Vector2) -> bool:
	for j in range(-1, 2):
		for i in range(-1, 2):
			if not map.walkable(floori(c.x) + i, floori(c.y) + j):
				return false
	return true


## THE RING: on a side, inside; the block cut, standing.
func _ring(m, hero, p: Dictionary, free: bool) -> void:
	sound(m, "slam", 1.0)
	shake(m, hero, "inside")
	if RING_HOOK.is_valid():
		RING_HOOK.call(m, "plug")
	if not p.has("sx"):
		return
	var c := Vector2(p["sx"], p["sy"])
	var h: Vector2 = hero.world
	var d := h - c
	var half := float(SQUARE_T["side"]) * 0.5
	var out := maxf(absf(d.x), absf(d.y))
	if free:
		if absf(out - half) <= float(SQUARE_T["edge"]):
			_blow(m, hero, p, "side", h, c)
		elif out < half:
			# (thrown out over the nearest side, clear of it)
			var way := _side_way(d)
			var need := (half + HERO_R + 0.15 - absf(d.dot(way))) / HEAVY_KNOCK
			_blow(m, hero, p, "inside", c, h - way, maxf(float(BLOWS["inside"]["knock"]), need))
	# (as many as may stand: the oldest sinks first)
	var standing: Array = []
	for q in m.mgr.perils.list:
		if q["kind"] == "a1" and q["a1"] == "foreman:block" and float(q["dur"]) - float(q["t"]) > float(SQUARE_T["sinks"]):
			standing.append(q)
	if standing.size() >= int(SQUARE_T["most"]):
		var old: Dictionary = standing[0]
		for q in standing:
			if float(q["t"]) > float(old["t"]):
				old = q
		old["dur"] = float(old["t"]) + float(SQUARE_T["sinks"])
	peril(m, "foreman:block", c, {"fx": m.face.x, "fy": m.face.y, "t": 0.0, "dur": float(SQUARE_T["stands"]) + float(SQUARE_T["sinks"]), "fig": m.art, "tiles": []})


## The way out of the square over its nearest side, from its middle (`d` where he is from it).
static func _side_way(d: Vector2) -> Vector2:
	if absf(d.x) >= absf(d.y):
		return Vector2(signf(d.x) if d.x != 0.0 else 1.0, 0.0)
	return Vector2(0.0, signf(d.y) if d.y != 0.0 else 1.0)


## A SWEEP LANDS: a hero in its arc struck and knocked aside along it (`n` which of the three).
func _sweep_lands(m, hero, q: Dictionary, n: int, free: bool) -> void:
	var name := "sweep3" if n == 2 else "sweep"
	shake(m, hero, name)
	sound(m, "hit", 0.8 if n < 2 else 1.0)
	var o := Vector2(q["x"], q["y"])
	var f := Vector2(q["fx"], q["fy"])
	var r := rel_of(o, f, hero.world)
	var far := float(ARC["big"]) if n == 2 else float(ARC["r1"])
	var d := r.length()
	var ang := rad_to_deg(atan2(r.y, r.x))
	if free and d >= float(ARC["r0"]) - HERO_R and d <= far + HERO_R and absf(ang) <= float(ARC["half"]) + 5.0:
		# (knocked along the sweep: right to left is toward his left)
		var way := _left(f) * float(q.get("side", 1.0))
		_blow(m, hero, q, name, m.world, hero.world - way)
	peril(m, "foreman:groove", o, {"fx": f.x, "fy": f.y, "lf": _left(f), "t": 0.0, "dur": 4.0, "c": far * 0.62})


## Struck: rocked back a step by a hard blow; his second phase's pictures in his second phase.
func _show(m) -> void:
	if m.state == "act":
		return
	var two := "2" if second() else ""
	if m.art.has("reel") and _struck < m.art.length("reel"):
		var hard: bool = bool(a1.get("hard", false)) and _struck < m.art.length("reelHard")
		m._set_list(("reelHard" if hard else "reel") + two)
		m._anim_t = _struck
		return
	var list := "idle"
	if mode == "walk":
		list = "walk"
	elif mode == "setOff" or mode == "halt":
		list = mode
	m._set_list(list + two)
	m._anim_t = gt
