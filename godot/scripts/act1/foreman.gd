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
##   THE POINT (his basic blow; within 3.4 tiles; 1.35 s): SPLIT THE FLOOR. His words, 9 Dec 2026: “I want his chisel attacks when he
##     slams the ground to do something other than just a tiny little cone hitbox”, and “All of those things. have one of these things
##     happen for each of his moves.” THE LINE marked at 0.05 from where the chisel's point will strike (1.51 tiles before him once he
##     is driven, 0.34 to his left) toward where the hero stood, 8 tiles or to a wall, 1.2 wide; held from 0.40; at 0.667 he is driven
##     1.2 tiles on and the chisel struck: a crack races down the line, 16 tiles a second; 0.35 s after it reaches its end THE FLOOR
##     HEAVES all along it: a hero within 0.6 of its middle struck x2.5 and knocked 1.2 of a heavy step sideways off it; held still
##     0.1 s, kicked 7. The heaved stone lies broken 1.6 s. Then 0.5 s before his next.
##   THE POINT TWICE (his second phase): SHARDS FLY. Each of its two blows (0.667; and at 0.72 turned square to the hero again, struck
##     at 1.334) bursts the floor at the chisel's point into SEVEN SHARDS fanned 110 degrees about the way he faces, out to 6 tiles at
##     9 tiles a second (walls stop them), each its lane marked from the move's start (the second's from 0.72): a hero struck by one
##     of a volley at most, x1.2, knocked 0.4 of a step along it (one standing on the point itself takes one); between the lanes, out
##     where they spread, he slips through.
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
##   ROUGHING OUT (his second phase; within 3.0 tiles; every 7 s, 5.6 in it, first 1 s into it; 3.0 s): a forehand and a backhand
##     sweep of the mallet, then a two-handed smash, marked at 0.05, 0.72, 1.42 and struck at 0.62, 1.32, 2.10. Bigger at his word
##     (9 Dec 2026: “Good but bigger aoe on the swipes from the mallet hits”): each sweep a WIDE ARC round his front, 190 degrees,
##     from his feet out to 3.2 tiles (x2.0, knocked toward his left, then his right); the smash a CIRCLE 2.4 tiles round where the
##     mallet's head comes down, 1.3 tiles before him (x3.0, a heavy step). Each laid where he stands as it strikes (he steps 0.8
##     tiles on after each of the first two), and shown as it strikes: the swept ground flashing gold, stone and dust thrown along
##     it; the smash's shock ringing out to its edge.
##   THE LAST COUNT (forced, once, at half his life, as soon as the move he is in has ended; 1.6 s): the tally stones torn off and
##     scattered (they lie 6 s), crushed; THE RING marked at 0.4, 3.5 tiles round him; the chisel struck at 1.0 (kicked 6): CRACKS
##     SPREAD out through the ring from 1.0 to 1.4; at 1.5 it ERUPTS: a hero inside struck x2.0 and thrown out of it (kicked 8);
##     then HIS SECOND PHASE (from 1.3): his walk 2.25, his waits halved, his cooldowns a fifth shorter, the point twice, roughing
##     out; his eyes gold, the skull on his chest burning brighter.
##   CARVING A GOLEM (his words, 9 Dec 2026: “Like have him chisel golems out of the ground.”; anywhere within 9 tiles; every 14 s,
##     first 2.5 s, ready again 2 s into his second phase: about once a phase; 1.5 s): the carver's blow struck into the floor at
##     0.8; A MAN'S SHAPE marked on the floor from 0.05, 2.2 tiles from him beside the hero's way; at the blow it cracks open and a
##     rough HALF-CUT GOLEM heaves itself up out of it (0.15 s, then 0.9 s rising; nothing reaches it till it is out): a quarry
##     golem's figure at half its life and its blow (life 63, 12.6 to 18.9), no boulder, at 0.8 of its pace; no experience, no loot.
##     Two at most of his stand at once; in his second phase one blow splits out two. As he falls they crumble.
##   ASLEEP he works at the bed (`work`); woken (the game's own waking: in his sight within 9 tiles, or struck) he stops mid-stroke,
##     rises and points his chisel at the hero (`wake`, 1.2 s), and the fight begins.
## BEHIND ITS SWITCH, FOREMAN, OFF (pictures first: nothing of him is in the game until the owner has seen him and said yes): off, no
## floor has him, and `spawn` lays none. The floor that is to have him (the carvers' floor, quarry_bigger.md, on its own branch) calls
## `spawn` with where he kneels at his bed and the way he faces it.
extends "res://scripts/act1/f9_boss.gd"

const BakedFigure := preload("res://scripts/baked_figure.gd")

## THE SWITCH. Off: he is in no floor.
static var FOREMAN := true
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
	{"id": "foreman:carve", "clip": "carve", "long": 1.5, "hit": 0.8, "dmg": 0.0, "cooldown": 14.0, "first": 2.5, "after": 0.3, "near": 0.0, "far": 9.0},
]
const COUNT := 5
const WAKE := 6
const CARVE_I := 7
## THE MARKS' SHAPES (tiles): the slab and where it falls; the square; the arcs.
const SLAB := {"near": 1.0, "far": 4.6, "land": 8.2, "half": 1.1, "lies": 8.0, "cracks": 0.6, "most": 2}
const SQUARE_T := {"side": 3.0, "edge": 0.45, "land": 0.45, "throw": 0.3, "stands": 12.0, "sinks": 0.2, "most": 2}
## (roughing out's areas: each sweep an arc `half` degrees either side of his front, `r0` to `r1` tiles; the smash a circle `smash`
## tiles round the mallet's head, `at` tiles before him and `aside` to his left)
const ARC := {"r0": 0.0, "r1": 3.2, "half": 95.0, "smash": 2.4, "at": 1.3, "aside": 0.25}
## WHERE HIS CHISEL'S POINT STRIKES the floor, tiles before him and to his left (his pictures': art/foreman_moves.ts, the carver's blow).
const POINT_AT := Vector2(1.51, 0.34)
## (the point's drive, tiles)
const DRIVE := 1.2
## THE FLOOR SPLIT (the point): its line `long` tiles at most (walls stop it), the crack running down it at `pace` tiles a second from
## the blow; `heave` s after it reaches its end the floor heaves: a hero within `half` of its middle struck. The broken stone `lies`.
const SPLIT := {"long": 8.0, "pace": 16.0, "heave": 0.35, "half": 0.6, "lies": 1.6, "hit": 0.667}
## SHARDS (the point twice): `n` a volley, fanned `fan` degrees, out to `far` tiles at `pace`, each `r` round; one standing within
## `near` of the point itself takes one as it bursts.
const SHARDS := {"n": 7, "fan": 110.0, "far": 6.0, "pace": 9.0, "r": 0.12, "near": 0.7}
## THE LAST COUNT'S RING: marked at `mark`, its cracks spreading from `web` to `wide`, erupting at `at`, `r` tiles round him.
const ERUPT := {"mark": 0.4, "web": 1.0, "wide": 1.4, "at": 1.5, "r": 3.5}
## CARVING A GOLEM: struck at `hit`; each shape `at` tiles from him, `side` to the side of the hero's way; risen `rise` s after a short
## `open`; `most` of his standing at once; a half-cut golem's life and blow (a floor-6 quarry golem's, 46 x 2.75 and 12 to 18 x 2.1,
## halved: quarry_bigger.md part 4), its pace `pace` of a golem's, its round.
const CARVE := {"hit": 0.8, "at": 2.2, "side": 1.1, "open": 0.15, "rise": 0.9, "most": 2, "life": 63.25, "dmgMin": 12.6, "dmgMax": 18.9,
	"pace": 0.8, "r": 0.6}
## (each blow: when, how heavy, how far knocked (of a heavy step), held still, kicked)
const BLOWS := {
	"point": {"mult": 2.55, "knock": 0.8, "hold": 0.06, "kick": 3.0},
	"crushed": {"mult": 4.0, "knock": 1.0, "hold": 0.12, "kick": 7.0},
	"flung": {"mult": 2.0, "knock": 1.0, "hold": 0.12, "kick": 7.0},
	"side": {"mult": 3.4, "knock": 1.2, "hold": 0.15, "kick": 9.0},
	"inside": {"mult": 5.0, "knock": 2.6, "hold": 0.15, "kick": 9.0},
	"sweep": {"mult": 2.0, "knock": 0.8, "hold": 0.05, "kick": 2.0},
	"sweep3": {"mult": 3.0, "knock": 1.0, "hold": 0.1, "kick": 5.0},
	"heave": {"mult": 2.5, "knock": 1.2, "hold": 0.1, "kick": 7.0},
	"shard": {"mult": 1.2, "knock": 0.4, "hold": 0.03, "kick": 2.0},
	"erupt": {"mult": 2.0, "knock": 2.0, "hold": 0.12, "kick": 8.0},
	"carve": {"mult": 0.0, "knock": 0.0, "hold": 0.06, "kick": 5.0},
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
## a held half-cut golem torn free). Called with him and "plug", "count" or "fall" (as he falls).
static var RING_HOOK := Callable()

## (his moves' carry tables, 120 to a second, and where the stones lie: assets/foreman/foreman_moves.json)
static var _moves := {}


static func moves_file() -> Dictionary:
	if _moves.is_empty() and FileAccess.file_exists(DIR + "/foreman_moves.json"):
		_moves = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/foreman_moves.json"))
	return _moves


## HIM LAID ON A FLOOR (the carvers' floor calls this as it is made): at `at`, facing `face`, kneeling at his work (`asleep`) or awake.
## Nothing, the switch off. His kind, his lists and his figure given to the floor's monsters as they first need him. `more`: what the
## floor's file gives him over his own (the carvers' floor: his place among the carvers, his runes).
static func spawn(mgr, at: Vector2, face := Vector2(1, 0), asleep := true, pack := 900, more := {}, ws := []) -> Variant:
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
	d.merge(more, true)
	# (his words, which his name says and his rune is one of: foe_runes.gd)
	if not ws.is_empty():
		load("res://scripts/foe_runes.gd").give(d, ws)
	var m = mgr.call_up_as(d, at, pack, face)
	if m == null:
		return null
	if asleep:
		m.state = "sleep"
		m.sleep_list = "work"
		m._set_list("work", true)
	return m


## AT HIS WORK HE HEEDS NOTHING BUT THE HERO: his pack waking (the carvers' half-cuts, the bed's rubblings) does not wake him; the
## hero in his sight within 9 tiles, or a blow on him, does (the game's own rule, monster.gd). monsters.gd wake reads this.
func wakes_alone() -> bool:
	return true


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (keep: `base` his pace; `two` his second phase; `woke` the wake played; `counted` the last count made; `life` his life a moment
## ago, `hard` the last blow on him a hard one; `step` how far through his walk's half round)
func spawned(m) -> void:
	a1 = {"base": m.speed, "two": false, "woke": false, "counted": false, "life": m.life, "hard": false, "step": 0.0, "carved": []}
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
		"foreman:carve":
			return carved().size() < int(CARVE["most"])
	return true


## His carved golems still standing (or rising).
func carved() -> Array:
	var out: Array = []
	for g in a1.get("carved", []):
		if g != null and is_instance_valid(g) and not g.dead:
			out.append(g)
	a1["carved"] = out
	return out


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
	if second() and (clip == "prise" or clip == "plug" or clip == "carve"):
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
		"point":
			# (the line laid as the point is marked: from where his chisel will strike, toward where the hero stands)
			# (his drive stopped short by a hero standing close in before him)
			var room: float = (hero.world - m.world).dot(m.face) - float(m.r) - HERO_R
			_line_laid(m, p, Vector2(act["x"], act["y"]), m.world + m.face * clampf(room, 0.0, DRIVE))
		"point2":
			_fan_laid(m, p, m.world + m.face * DRIVE, float(SPLIT["hit"]))
		"carve":
			var n := mini(2 if second() else 1, int(CARVE["most"]) - carved().size())
			_shapes_laid(m, hero, maxi(1, n))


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
	match move:
		"point", "point2":
			if crossed(t0, t1, 0.4):
				sound(m, "swing", 0.5)
			if crossed(t0, t1, 0.667):
				if move == "point":
					_split_struck(m, hero, p)
				else:
					_shards_struck(m, hero, p)
			if move == "point2":
				if crossed(t0, t1, 0.72):
					# (turned square to where the hero is now: the second fan)
					var k := Stoker.nearest_frame(hero.world - m.world)
					m.face = Stoker.FRAMES[k]["f"]
					var q := peril(m, "foreman:fan2", m.world, {"fx": m.face.x, "fy": m.face.y, "lf": _left(m.face), "t": 0.0, "t0": 0.72,
						"dur": float(a["long"]) - 0.72 + AFTER, "hit": 1.334 - 0.72, "dmg": p["dmg"], "a": k, "d": 0, "act": act})
					_fan_laid(m, q, m.world + m.face * DRIVE, 1.334 - 0.72)
					a1["p2"] = q
					if m.art != null and m.art.lazy:
						m.art.want("point2", m.art.eight_side(m.face.x, m.face.y))
				if crossed(t0, t1, 1.07):
					sound(m, "swing", 0.5)
				if crossed(t0, t1, 1.334):
					var q2 = a1.get("p2")
					if q2 is Dictionary:
						_shards_struck(m, hero, q2)
		"prise":
			if crossed(t0, t1, 0.15):
				sound(m, "hit", 0.35)
			if crossed(t0, t1, 0.3):
				# (the ground shaking under the slab till it lands, 0.3 to 0.8 s: its low rumble, sfx.gd SLAB_QUAKE_SOUND; off, as before)
				if preload("res://scripts/sfx.gd").slab_sound_on():
					sound(m, "slab_quake", 1.0)
				else:
					sound(m, "quake", 0.5)
			if crossed(t0, t1, 0.8):
				_slab_lands(m, hero, p)
		"plug":
			if crossed(t0, t1, float(SQUARE_T["throw"])):
				_square_laid(m, hero, p)
				sound(m, "swing", 0.6)
			if crossed(t0, t1, float(SQUARE_T["land"])):
				sound(m, "hit", 0.4)
			if crossed(t0, t1, 1.1):
				_ring(m, hero, p)
		"rough":
			# (each sweep's mark goes with him till it strikes: laid where he stands as it lands)
			var live = p if t1 < float(SWEEPS[0][1]) else a1.get("arc")
			if live is Dictionary and t1 < float(SWEEPS[int(live.get("arc", 0))][1]):
				live["x"] = m.world.x
				live["y"] = m.world.y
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
						_sweep_lands(m, hero, q, n)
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
			if crossed(t0, t1, float(ERUPT["at"])):
				_erupt(m, hero, p)
		"carve":
			if crossed(t0, t1, 0.5):
				sound(m, "swing", 0.5)
			if crossed(t0, t1, float(CARVE["hit"])):
				_carve(m, hero, p)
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
	# (a golem carved again early in it: about once a phase)
	if cds.size() > CARVE_I:
		cds[CARVE_I] = minf(float(cds[CARVE_I]), 2.0)


## As he falls, his carved golems crumble (no experience, no loot); and the pit rings a last time (RING_HOOK: on the carvers' floor,
## every held half-cut still in the wall torn free, as the stand-in's fall did).
func died(m) -> void:
	for g in carved():
		g.xp = 0.0
		g._die()
	a1["carved"] = []
	if RING_HOOK.is_valid():
		RING_HOOK.call(m, "fall")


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


## Where his chisel's point strikes the floor, his body at `at` facing `f`.
static func point_at(at: Vector2, f: Vector2) -> Vector2:
	return at + f * POINT_AT.x + _left(f) * POINT_AT.y


## How far from `a` along `way` the open floor runs (to `most` tiles; a wall stops it).
static func open_run(m, a: Vector2, way: Vector2, most: float) -> float:
	var s := 0.0
	while s < most:
		if not is_open(m, a + way * (s + 0.1)):
			break
		s += 0.1
	return s


## THE SPLIT'S LINE laid as the point is marked (`body` where he will be as it strikes): from where his chisel will strike toward
## `aim` (where the hero stood), on to 8 tiles or a wall; when its crack will reach its end, and when the floor will heave.
func _line_laid(m, p: Dictionary, aim: Vector2, body: Vector2) -> void:
	var a := point_at(body, m.face)
	var way: Vector2 = aim - a
	way = way.normalized() if way.length() > 0.3 else m.face
	# (never back past him: a hero beside the point is struck along the way he faces)
	if way.dot(m.face) < 0.3:
		way = m.face
	var L := maxf(0.6, open_run(m, a, way, float(SPLIT["long"])))
	var b := a + way * L
	# (and back from the chisel's point toward him, to just before his feet: a hero standing close in is on it too)
	p["back"] = clampf((a - body).dot(way) - 0.7, 0.0, 1.2)
	p["l0x"] = a.x
	p["l0y"] = a.y
	p["l1x"] = b.x
	p["l1y"] = b.y
	p["reach"] = float(SPLIT["hit"]) + L / float(SPLIT["pace"])
	p["heave"] = float(p["reach"]) + float(SPLIT["heave"])
	p["dur"] = maxf(float(p["dur"]), float(p["heave"]) + float(SPLIT["lies"]))


## The point strikes: the chisel driven in, the crack set running (the floor heaves on the mark's own clock: foreman_marks.gd).
func _split_struck(m, hero, p: Dictionary) -> void:
	sound(m, "hit", 0.9)
	shake(m, hero, "point")


## THE FLOOR HEAVES all along the split (its mark `p`, its maker `m`): a hero within its half width struck and knocked off it sideways.
static func heave(m, hero, p: Dictionary) -> void:
	if m == null or not is_instance_valid(m) or hero == null or not is_instance_valid(hero):
		return
	var b := Vector2(p["l1x"], p["l1y"])
	var a := Vector2(p["l0x"], p["l0y"])
	# (split back toward him as well, to just before his feet)
	a += (a - b).normalized() * float(p.get("back", 0.0))
	sound(m, "slam", 1.0)
	shake(m, hero, "heave")
	if near_line(hero.world, a, b) > float(SPLIT["half"]) + HERO_R * 0.5 or not finds(hero):
		return
	var d := b - a
	var n := Vector2(-d.y, d.x).normalized()
	var side := 1.0 if (hero.world - a).dot(n) >= 0.0 else -1.0
	var B: Dictionary = BLOWS["heave"]
	p["d"] = int(p.get("d", 0)) | 1
	strike_hero(m, hero, p, float(B["mult"]), hero.world - n * side)
	knock(hero, hero.world - n * side, float(B["knock"]))


## A FAN OF SHARDS laid (its mark `p`; `body` where he will be as it strikes, `hit` when on the mark's clock): its lanes from where the
## chisel will strike, each to 6 tiles or a wall.
func _fan_laid(m, p: Dictionary, body: Vector2, hit: float) -> void:
	var o := point_at(body, m.face)
	var n := int(SHARDS["n"])
	var ways: Array = []
	var ends: Array = []
	for i in n:
		var ang := deg_to_rad(float(SHARDS["fan"]) * (float(i) / (n - 1) - 0.5))
		var w: Vector2 = m.face.rotated(ang)
		ways.append(w)
		ends.append(open_run(m, o, w, float(SHARDS["far"])))
	p["ox"] = o.x
	p["oy"] = o.y
	p["ways"] = ways
	p["ends"] = ends
	p["hit"] = hit


## The point (twice) strikes: the floor bursts at the chisel's point, the shards loosed (they fly on their own mark: foreman_marks.gd).
func _shards_struck(m, hero, q: Dictionary) -> void:
	sound(m, "hit", 0.9)
	shake(m, hero, "point")
	if not q.has("ways"):
		return
	var o := Vector2(q["ox"], q["oy"])
	var s := peril(m, "foreman:shards", o, {"t": 0.0, "dur": float(SHARDS["far"]) / float(SHARDS["pace"]) + 0.5, "dmg": q["dmg"], "ways": q["ways"],
		"ends": q["ends"], "gone": [], "struck": false, "act": null})
	# (one standing on the point itself takes one as it bursts)
	if hero.world.distance_to(o) <= float(SHARDS["near"]) and finds(hero):
		shard_strikes(m, hero, s, (hero.world - o).normalized() if hero.world.distance_to(o) > 0.05 else m.face)


## A SHARD STRIKES the hero (the volley's one): x1.2, knocked a little along its way.
static func shard_strikes(m, hero, s: Dictionary, way: Vector2) -> void:
	if s.get("struck", false) or m == null or not is_instance_valid(m):
		return
	s["struck"] = true
	s["d"] = int(s.get("d", 0)) | 1
	var B: Dictionary = BLOWS["shard"]
	strike_hero(m, hero, s, float(B["mult"]), hero.world - way)
	knock(hero, hero.world - way, float(B["knock"]))
	shake(m, hero, "shard")


## THE RING ERUPTS (the last count): a hero inside struck and thrown out of it.
func _erupt(m, hero, p: Dictionary) -> void:
	sound(m, "slam", 1.0)
	shake(m, hero, "erupt")
	var c := Vector2(p["x"], p["y"])
	var d: Vector2 = hero.world - c
	var R := float(ERUPT["r"])
	if d.length() <= R + HERO_R * 0.5 and finds(hero):
		var need := (R + HERO_R + 0.15 - d.length()) / HEAVY_KNOCK
		_blow(m, hero, p, "erupt", c, c if d.length() > 0.05 else hero.world - m.face, clampf(need, float(BLOWS["erupt"]["knock"]), 4.0))


## THE SHAPES LAID where his golems will rise (`n` of them): 2.2 tiles from him, to the side of the hero's way (the second the other
## side), on open floor; each its own mark, gone with his move if it is cut off before the blow.
func _shapes_laid(m, hero, n: int) -> void:
	var f: Vector2 = m.face
	var lf := _left(f)
	var spots: Array = []
	for side in ([1.0, -1.0] if n > 1 else [1.0 if randf() < 0.5 else -1.0]):
		var best = null
		for off in [Vector2(float(CARVE["at"]), float(CARVE["side"]) * side), Vector2(float(CARVE["at"]) * 0.8, float(CARVE["side"]) * 1.8 * side),
				Vector2(float(CARVE["at"]), -float(CARVE["side"]) * side), Vector2(1.6, 0.0), Vector2(-1.6, float(CARVE["side"]) * side)]:
			var w: Vector2 = m.world + f * off.x + lf * off.y
			if is_open(m, w) and m.mgr.clear(w.x, w.y, float(CARVE["r"])) and w.distance_to(hero.world) > 0.9 and spots.all(func(s): return s.distance_to(w) > 1.3):
				best = w
				break
		if best != null:
			spots.append(best)
	var p := act_peril()
	p["spots"] = spots
	for w in spots:
		var to: Vector2 = hero.world - w
		var face := to.normalized() if to.length() > 0.05 else -f
		peril(m, "foreman:shape", w, {"fx": face.x, "fy": face.y, "lf": _left(face), "t": 0.0, "t0": 0.0, "hit": float(CARVE["hit"]),
			"dur": float(CARVE["hit"]) + float(CARVE["open"]) + float(CARVE["rise"]) + 1.2, "act": act})


## THE GOLEMS CARVED: at each shape, a half-cut golem heaves itself up out of the floor.
func _carve(m, hero, p: Dictionary) -> void:
	sound(m, "slam", 0.9)
	shake(m, hero, "carve")
	for w in p.get("spots", []):
		if carved().size() >= int(CARVE["most"]):
			break
		var g = carve_one(m, w, hero)
		if g != null:
			a1["carved"].append(g)


## A HALF-CUT GOLEM made at `at`, rising (a floor-6 quarry golem's figure; null if the floor has none).
static func carve_one(m, at: Vector2, hero) -> Variant:
	var mgr = m.mgr
	if not mgr._defs.has("qgolem"):
		return null
	var to: Vector2 = hero.world - at
	var L := float(CARVE["life"])
	var sp := float(mgr._defs["qgolem"].get("speed", 1.0)) * float(CARVE["pace"])
	# (no "xp": a thing called up, no loot of its own)
	var d := {"kind": "qgolem", "name": "Half-Cut Golem", "r": float(CARVE["r"]), "life": L, "maxLife": L, "dmgMin": float(CARVE["dmgMin"]),
		"dmgMax": float(CARVE["dmgMax"]), "speed": sp, "elite": false, "champion": false, "boss": false, "state": "chase", "t": 0, "cd": 0,
		"anim": "idle", "animT": 0.0, "flash": 0, "burnT": 0, "burnDps": 0, "chillT": 0, "chill": 0, "frozenT": 0, "freezeImmune": 0, "poisonT": 0,
		"poisonDps": 0, "poisonN": 0, "stunT": 0, "staggerT": 0, "staggerCd": 0, "markT": 0, "shockT": 0, "shield": 0, "lastSkill": -1,
		"seen": true, "barT": 0, "phase": 0, "atk": 0, "dead": false, "seed": randf(), "figure": "qgolem", "words": [], "half": [], "carries": []}
	var g = mgr.call_up_as(d, at, m.pack_id, to.normalized() if to.length() > 0.05 else m.face)
	if g == null:
		return null
	g.xp = 0.0
	g.speed = sp
	# (a half-cut, loose: no boulder; on the carvers' floor its own way, quarry_carvers.gd half_cut; elsewhere its boulder never ready)
	if "carvers" in g:
		g.carvers = "loose"
	if g.h2 != null and "cds" in g.h2:
		var A: Array = g.h2.acts()
		g.h2.cds = A.map(func(a): return 1e9 if str(a["id"]).ends_with("boulder") else 0.6)
	g.arrive(float(CARVE["open"]), float(CARVE["rise"]))
	return g


## THE SLAB LANDS: crushed under it, flung off it; it lies where it fell, a piece of the floor nobody walks over.
func _slab_lands(m, hero, p: Dictionary) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf := _left(f)
	var r := rel_of(o, f, hero.world)
	sound(m, "slam", 1.0)
	shake(m, hero, "crushed")
	if absf(r.y) <= float(SLAB["half"]) + HERO_R * 0.5 and r.x >= float(SLAB["near"]) - HERO_R * 0.5 and r.x <= float(SLAB["land"]) + HERO_R and finds(hero):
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
func _ring(m, hero, p: Dictionary) -> void:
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
	if (absf(out - half) <= float(SQUARE_T["edge"]) or out < half) and finds(hero):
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
func _sweep_lands(m, hero, q: Dictionary, n: int) -> void:
	var name := "sweep3" if n == 2 else "sweep"
	shake(m, hero, name)
	sound(m, "hit", 0.8 if n < 2 else 1.0)
	q["x"] = m.world.x
	q["y"] = m.world.y
	var o: Vector2 = m.world
	var f := Vector2(q["fx"], q["fy"])
	if n == 2:
		# (the smash: all round where the mallet's head comes down, thrown out from it)
		var c := smash_at(o, f)
		if hero.world.distance_to(c) <= float(ARC["smash"]) + HERO_R and finds(hero):
			_blow(m, hero, q, name, c, c if hero.world.distance_to(c) > 0.05 else hero.world - f)
		peril(m, "foreman:sweep", c, {"fx": f.x, "fy": f.y, "lf": _left(f), "t": 0.0, "dur": 2.5, "arc": n, "side": 1.0})
		return
	if in_sweep(o, f, hero.world, HERO_R) and finds(hero):
		# (knocked along the sweep: right to left is toward his left)
		var way := _left(f) * float(q.get("side", 1.0))
		_blow(m, hero, q, name, m.world, hero.world - way)
	peril(m, "foreman:sweep", o, {"fx": f.x, "fy": f.y, "lf": _left(f), "t": 0.0, "dur": 0.9, "arc": n, "side": float(q.get("side", 1.0))})
	peril(m, "foreman:groove", o, {"fx": f.x, "fy": f.y, "lf": _left(f), "t": 0.0, "dur": 4.0, "c": float(ARC["r1"]) * 0.55})


## Where the smash comes down, him at `o` facing `f`.
static func smash_at(o: Vector2, f: Vector2) -> Vector2:
	return o + f * float(ARC["at"]) + _left(f) * float(ARC["aside"])


## Whether `w` (a body `r` round) is in a sweep's arc, him at `o` facing `f`.
static func in_sweep(o: Vector2, f: Vector2, w: Vector2, r: float) -> bool:
	var rel := rel_of(o, f, w)
	var d := rel.length()
	if d <= r + 0.3:
		return true
	# (its edge reached by the body, not only its middle: the angle widened by what the body's width takes at that distance)
	var widen := rad_to_deg(asin(clampf(r / maxf(d, 0.01), 0.0, 1.0)))
	return d >= float(ARC["r0"]) - r and d <= float(ARC["r1"]) + r and absf(rad_to_deg(atan2(rel.y, rel.x))) <= float(ARC["half"]) + widen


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
