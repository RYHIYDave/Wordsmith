## THREE BOSSES GIVEN A FIGHT WITH A SHAPE (queue card "Give three bosses a fight with a shape"; card 9 of
## docs/gameplay/floors_1_to_10.md; the paper: docs/design/boss_shapes.md). His pick of 2 Dec 2026: "After floors are bigger"; the
## floors are bigger now and the three are tuned. His rule for a boss, 10 Dec 2026: “Make positioning matter, of you get hit it's
## your fault but it's very hard to not get hit”.
##   THE HEADSMAN: THE BELL (floor 2). At two thirds of his life the yard's great bell tolls, and tolls on until he falls: each toll
##     marks a set of the gallows' trapdoors in the yard's floor (2 by 2 tiles, on a lattice), which drop open a moment later, stay
##     open, and slam shut. From two thirds, one colour of a checkerboard each toll (half the yard, the other half the next); from
##     one third, two colours of three (two thirds of the yard), the tolls quicker. Never one under him. Stood on as it drops: fallen
##     through, struck (his blow, "trapdoor") and hauled up onto the nearest shut ground. Open, a hole no one walks onto.
##   THE OSSUARY AMALGAMATION: THE FLOOR GIVES (floor 4). At each fifth of its life (80%, 60%, 40%, 20%, as its beasts burst) a part
##     of the hall's floor is marked, cracks glowing up from the bone pit below, and caves in for good: the corners, two sides, the
##     other two, the band between the bridges; what is left is the middle, four bridges three tiles wide (to each way in or out),
##     and their ends. Stood on as it falls: thrown up onto the nearest solid ground, struck (its blow, "cave"); its beasts and
##     mites on it gone into the pit; it drags itself out. As it dies its bones fill the pit and the hall can be walked again.
##   THE CANTOR: THE CHOIR (floor 8). At half his life four chanters take the rim of his ground and sing; while they sing, two of
##     his copies are torn out of their song beside the hero every 12 s / the voices singing, and repeat his last move, as his own
##     copies do (their blows "choir", as his copies' are). A singer struck down is one voice less; all silent, no more. As he
##     dies, they fall with him.
## EACH ITS OWN SWITCH, OFF (PICTURES FIRST: nothing that changes how the game looks goes live before he has seen it): HEADSMAN,
## OSSUARY, CANTOR; `--shape_headsman=1`, `--shape_ossuary=1`, `--shape_cantor=1` (or `=0`) for a run. Off, nothing here is made
## and each boss is as today. Its checks: check_boss_shapes.gd, `--only=shape_headsman`, `shape_ossuary`, `shape_cantor`.
## Drawn on the floor under everyone (a child of perils.gd), the glows over the dark (z 52, as perils.gd's); the enemy's pink
## burning to gold, nothing cyan; crisp, two picture pixels to a game pixel, lit from the upper left.
extends Node2D

const Iso := preload("res://scripts/iso.gd")

static var HEADSMAN := false
static var OSSUARY := false
static var CANTOR := false
## (the films' own: each fight begun with the boss's life at this share, so the film comes to the shape soon; 0: as the game has it.
## Read only by check_boss_profile.gd's fight, for the films)
static var start_life := 0.0

## THE BELL: its tolls from these shares of his life on (`at`), every `every` s in each phase (the first at once), the doors marked
## `warn` s before they drop, open `open` s, swinging shut over `shut`; a fall `hit` of his blow; a door within his body and `clear`
## of him is not opened; the doors `size` tiles a side; the bell's ring rolls out over `ring` s.
const HS := {"at": [2.0 / 3.0, 1.0 / 3.0], "every": [6.0, 4.5], "warn": [1.0, 0.85], "open": 2.4, "shut": 0.25, "swing": 0.18,
	"hit": 1.0, "clear": 0.5, "size": 2, "ring": 1.1, "reach": 15.0}
## THE FLOOR GIVES: at these shares of its life (`at`), each part marked `warn` s before it falls, falling over `drop`; a fall `hit`
## of its blow; the middle `middle` tiles round the hall's middle never falls, nor the bridges (`bridge` either side of the line
## from the middle to each way in or out) and `pad` round each bridge's end; `corner`, `band`: where the parts are cut (shares of
## the hall's half-width and half-depth).
const OSS := {"at": [0.8, 0.6, 0.4, 0.2], "warn": 1.6, "drop": 0.6, "hit": 1.0, "middle": 5.0, "bridge": 1.5, "pad": 2.0,
	"corner": 0.55, "band": 0.62, "fill": 1.2}
## THE CHOIR: from this share of his life (`at`), `voices` chanters, each `life` of his life; two copies every `every` s / the
## voices singing (the first `first` s after they rise), each `side` tiles from the hero, `spread` degrees either side of the way to
## him; torn out of the song over `tail` s; a chanter's spot `rim` tiles in from the edge of his ground; a copy's blows his copies'
## (`roll` of his roll, `hit` on top: as boss_fear.gd "cantor" copies.hit).
const CN := {"at": 0.5, "voices": 4, "life": 0.05, "every": 12.0, "first": 2.0, "side": 3.0, "spread": 70.0, "tail": 0.4, "rim": 1.2,
	"roll": 0.6, "hit": 0.5, "rise": 0.8, "thread": 0.5}
const CHANTER_DEF := {"kind": "chanter", "name": "Chanter", "life": 15, "dmgMin": 5, "dmgMax": 8, "speed": 1.0, "radius": 0.3, "range": 7,
	"windup": 0.6333, "cooldown": 2.6, "xp": 9, "ranged": true, "projSpeed": 7, "keepMax": 5, "element": "phys", "aoe": 0}

## (the enemy's: perils.gd FLAME0, FLAME2, FLAME3; the yard's wood and iron, the ossuary's stone, its deep dark)
const PINK_D := Color("#7a1058")
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffb070")
const GOLD_HI := Color("#ffe0a0")
const WOOD_HI := Color("#6a5640")
const WOOD := Color("#4a3a2c")
const WOOD_LO := Color("#2c2119")
const IRON := Color("#22202a")
const STONE_HI := Color("#6d6a7c")
const STONE := Color("#4a4658")
const STONE_LO := Color("#2c2938")
const VOID := Color("#06040b")
const BONE := Color("#d8cdb4")
const BONE_LO := Color("#8a7f6e")

var map
var boss = null
## Which of the three it is: "headsman", "amalgam", "cantor".
var kind := ""
## (seconds, the fight's own clock, run by the boss's steps; and when he last stepped, for a fight left off)
var clock := 0.0
var _stepped := 0.0
var _frame_stepped := false
var _glow: Node2D
## (what is drawn for a moment: dust, rings, falling flags, threads: {kind, t, dur, ...})
var fx: Array = []

## THE BELL's: the yard (the boss room's rect), the bell, its doors [{x, y, c2, c3, walk}], which phase (0 none yet), the next toll's
## wait, the tolls so far, the sets of doors marked and open [{doors, t, warn, opened, fell}].
var hs := {}
## THE FLOOR's: the hall, its middle, each of its tiles' part {i: stage 1 to 4}, kept tiles, the parts done, the part falling
## {stage, t, tiles}, the pits {i: true}, the ground still joined to the middle {i: true}, filled (its bones in the pit).
var os := {}
## THE CHOIR's: risen, the singers, their spots, the next copies' wait, how many sang last.
var cn := {}


# --- WHERE IT IS KEPT ---

## The shape of `m`'s fight (one a floor, under perils.gd), made the first time it is asked for.
static func of(m):
	var P = m.mgr.perils
	var n = P.get_node_or_null("BossShapes")
	if n == null:
		n = load("res://scripts/boss_shapes.gd").new()
		n.name = "BossShapes"
		n.map = m.mgr.map
		P.add_child(n)
	return n


## The shape of `m`'s fight if one has been made; else null.
static func made(m):
	if m == null or not is_instance_valid(m) or m.mgr == null or m.mgr.perils == null:
		return null
	return m.mgr.perils.get_node_or_null("BossShapes")


## Whether `kind`'s shape is on.
static func on(boss_kind: String) -> bool:
	match boss_kind:
		"headsman":
			return HEADSMAN
		"amalgam":
			return OSSUARY
		"cantor":
			return CANTOR
	return false


## A run's switches (main.gd _ready): `--shape_headsman=0/1`, `--shape_ossuary=0/1`, `--shape_cantor=0/1`.
static func read_args(arg: Callable) -> void:
	if str(arg.call("shape_headsman")) != "":
		HEADSMAN = arg.call("shape_headsman") == "1"
	if str(arg.call("shape_ossuary")) != "":
		OSSUARY = arg.call("shape_ossuary") == "1"
	if str(arg.call("shape_cantor")) != "":
		CANTOR = arg.call("shape_cantor") == "1"


func _ready() -> void:
	_glow = _Glow.new()
	_glow.shapes = self
	_glow.z_index = 52
	add_child(_glow)


class _Glow:
	extends Node2D
	var shapes

	func _draw() -> void:
		shapes._draw_glow(self)


# --- A STEP OF HIS (each boss's script hands him here every step he is awake, while his switch is on) ---

## A step of the boss `m`, `dt` seconds.
func step(m, dt: float, hero) -> void:
	boss = m
	kind = str(m.kind)
	clock += dt
	_stepped = clock
	_frame_stepped = true
	match kind:
		"headsman":
			_hs_step(m, dt, hero)
		"amalgam":
			_os_step(m, dt, hero)
		"cantor":
			_cn_step(m, dt, hero)


func _process(dt: float) -> void:
	for e in fx:
		e["t"] = float(e["t"]) + dt
	fx = fx.filter(func(e): return float(e["t"]) < float(e["dur"]))
	# (he has fallen, or his fight is left off, the hero fallen: what the yard has open shuts, the choir falls silent, the bones
	# fill the pit)
	var gone: bool = boss == null or not is_instance_valid(boss) or boss.dead
	if gone or (boss.mgr != null and boss.mgr.hero != null and not boss.mgr.hero.alive):
		if not hs.is_empty():
			_hs_shut_all()
		if not cn.is_empty() and gone:
			_cn_silence()
		if not os.is_empty() and gone and not os.get("filled", false):
			_os_fill()
	# (left off, a set shut by it swings shut and is gone on the screen's own clock)
	if not hs.is_empty() and not _frame_stepped:
		for s in hs["sets"]:
			if s["shut"]:
				s["t"] = float(s["t"]) + dt
		hs["sets"] = hs["sets"].filter(func(s): return float(s["t"]) < float(s["warn"]) + float(HS["open"]) + float(HS["shut"]))
	_frame_stepped = false
	queue_redraw()
	_glow.queue_redraw()


# --- WHAT THEY SHARE ---

## The boss room `m` is in (map.rooms, kind "boss"; the nearest one): {x, y, w, h}.
static func room_of(m) -> Dictionary:
	var best := {}
	var bd := INF
	for r in m.mgr.map.rooms:
		if str(r.get("kind", "")) != "boss":
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
		var inside: bool = m.world.x >= float(r["x"]) and m.world.x < float(r["x"]) + float(r["w"]) and m.world.y >= float(r["y"]) and m.world.y < float(r["y"]) + float(r["h"])
		var d := -1.0 if inside else c.distance_to(m.world)
		if d < bd:
			bd = d
			best = r
	return best


## A fall of the hero through what gave under him: struck `mult` of `m`'s blow, named `fm`, and set on the nearest ground he may
## stand on (`ok`, if given: only tiles it says yes to), the screen kicked.
func fall(m, hero, fm: String, mult: float, ok := Callable()) -> void:
	var was: Vector2 = hero.world
	m.fear_move = fm
	m.harm_hero(hero, m._roll() * mult)
	m.fear_move = ""
	var to := nearest_ground(hero.world, 0.3, ok)
	if to != Vector2.INF:
		hero.world = to
	hero.kick(8.0)
	m.mgr.sfx.play("ledge_crumble", linear_to_db(0.7))
	m.mgr.sfx.play("hit", -3.0)
	fx.append({"kind": "dust", "x": was.x, "y": was.y, "t": 0.0, "dur": 0.7, "r": 1.2})
	fx.append({"kind": "dust", "x": hero.world.x, "y": hero.world.y, "t": 0.0, "dur": 0.5, "r": 0.8})
	m.mgr.used["shape_fall"] = m.mgr.used.get("shape_fall", 0) + 1


## The middle of the nearest tile to `p` a body `r` round may stand on (and `ok` says yes to); INF if none within 9 tiles.
func nearest_ground(p: Vector2, r: float, ok := Callable()) -> Vector2:
	var best := Vector2.INF
	var bd := INF
	var tx := floori(p.x)
	var ty := floori(p.y)
	for ring in range(0, 10):
		for dy in range(-ring, ring + 1):
			for dx in range(-ring, ring + 1):
				if maxi(absi(dx), absi(dy)) != ring:
					continue
				var x := tx + dx
				var y := ty + dy
				if not map.walkable(x, y):
					continue
				if ok.is_valid() and not ok.call(y * map.w + x):
					continue
				var c := Vector2(x + 0.5, y + 0.5)
				if not map.fits(c.x, c.y, r):
					continue
				var d := c.distance_to(p)
				if d < bd:
					bd = d
					best = c
		if best != Vector2.INF and ring >= 1:
			return best
	return best


## Where the hero's blows reach him now: in the air (his Lunge) he is over whatever gives.
static func aloft(hero) -> bool:
	return str(hero.get("_act")) == "lunge"


# --- THE HEADSMAN: THE BELL ---

## The yard laid: its doors on a lattice of `size` over the boss room, each wholly on ground walked (the scaffold, the gallows, the
## bell's corner and the gate are not), with its colours: c2 a checkerboard, c3 three colours, no two side by side alike.
func _hs_lay(m) -> void:
	var r := room_of(m)
	var doors: Array = []
	var n: int = HS["size"]
	if not r.is_empty():
		var x0 := int(r["x"])
		var y0 := int(r["y"])
		var cols := int(r["w"]) / n
		var rows := int(r["h"]) / n
		var ox := x0 + (int(r["w"]) - cols * n) / 2
		var oy := y0 + (int(r["h"]) - rows * n) / 2
		for j in rows:
			for i in cols:
				var x := ox + i * n
				var y := oy + j * n
				var all := true
				for dy in n:
					for dx in n:
						if not map.walkable(x + dx, y + dy):
							all = false
				if not all:
					continue
				doors.append({"x": x, "y": y, "i": i, "j": j, "c2": (i + j) % 2, "c3": (i + 2 * j) % 3, "walk": []})
	# (the bell: the look's great bell, in the yard's north-west corner; else the room's corner)
	var bell := Vector2(113.6, 92.8)
	if r.is_empty() or not Rect2(float(r["x"]) - 2.0, float(r["y"]) - 2.0, float(r["w"]) + 4.0, float(r["h"]) + 4.0).has_point(bell):
		bell = Vector2(float(r.get("x", m.world.x)) + 1.5, float(r.get("y", m.world.y)) + 1.5)
	hs = {"room": r, "doors": doors, "phase": 0, "next": 0.0, "toll": 0, "sets": [], "bell": bell}


func _hs_step(m, dt: float, hero) -> void:
	if hs.is_empty():
		_hs_lay(m)
	var share: float = m.life / maxf(1.0, m.max_life)
	var ph := 0
	for k in HS["at"].size():
		if share < float(HS["at"][k]):
			ph = k + 1
	if ph > int(hs["phase"]):
		# (a new phase: tolled at once)
		hs["phase"] = ph
		hs["next"] = 0.0
		if ph == 1:
			m.call_line("The bell tolls for you.", 1.8)
	for s in hs["sets"]:
		s["t"] = float(s["t"]) + dt
		_hs_set_step(m, s, hero)
	hs["sets"] = hs["sets"].filter(func(s): return float(s["t"]) < float(s["warn"]) + float(HS["open"]) + float(HS["shut"]))
	if int(hs["phase"]) == 0 or not hero.alive:
		return
	hs["next"] = float(hs["next"]) - dt
	if float(hs["next"]) <= 0.0:
		hs["next"] = float(HS["every"][int(hs["phase"]) - 1])
		_hs_toll(m)


## A TOLL: the bell rings out over the yard, and the doors of this toll's colours are marked.
func _hs_toll(m) -> void:
	var ph: int = hs["phase"]
	var k: int = hs["toll"]
	hs["toll"] = k + 1
	var pick: Array = []
	for d in hs["doors"].size():
		var door: Dictionary = hs["doors"][d]
		var go: bool = int(door["c2"]) == k % 2 if ph == 1 else int(door["c3"]) != k % 3
		if go and not _hs_under(m, door) and not _hs_busy(d):
			pick.append(d)
	hs["sets"].append({"doors": pick, "t": 0.0, "warn": float(HS["warn"][ph - 1]), "opened": false, "fell": {}, "shut": false, "toll": k})
	var b: Vector2 = hs["bell"]
	fx.append({"kind": "toll", "x": b.x, "y": b.y, "t": 0.0, "dur": float(HS["ring"]) + 0.3})
	m.mgr.sfx.play("crier_toll", linear_to_db(0.9))
	m.mgr.sfx.play("slam", linear_to_db(0.25))
	if m.mgr.hero != null:
		m.mgr.hero.kick(3.0)
	m.mgr.used["shape_toll"] = m.mgr.used.get("shape_toll", 0) + 1


## Whether door `door` lies under him (within his body and `clear`).
func _hs_under(m, door: Dictionary) -> bool:
	var n: float = HS["size"]
	var q := Vector2(clampf(m.world.x, float(door["x"]), float(door["x"]) + n), clampf(m.world.y, float(door["y"]), float(door["y"]) + n))
	return q.distance_to(m.world) < float(m.r) + float(HS["clear"])


## Whether door `d` is in a set not yet shut again.
func _hs_busy(d: int) -> bool:
	for s in hs["sets"]:
		if not s["shut"] and s["doors"].has(d):
			return true
	return false


## A door's square holds the point `p`.
func _hs_on(door: Dictionary, p: Vector2) -> bool:
	var n: float = HS["size"]
	return p.x >= float(door["x"]) and p.x < float(door["x"]) + n and p.y >= float(door["y"]) and p.y < float(door["y"]) + n


func _hs_set_step(m, s: Dictionary, hero) -> void:
	var t: float = s["t"]
	var w: float = s["warn"]
	if not s["opened"] and t >= w:
		# THEY DROP: off the walk grid, whoever is on one falls through (one under him now is left shut)
		s["opened"] = true
		s["doors"] = s["doors"].filter(func(d): return not _hs_under(m, hs["doors"][d]))
		for d in s["doors"]:
			var door: Dictionary = hs["doors"][d]
			door["walk"] = []
			for dy in int(HS["size"]):
				for dx in int(HS["size"]):
					var i: int = (int(door["y"]) + dy) * map.w + int(door["x"]) + dx
					door["walk"].append(map.walk[i])
					map.walk[i] = 0
		m.mgr.sfx.play("slam", linear_to_db(0.6))
		m.mgr.sfx.play("ledge_crumble", linear_to_db(0.35))
		hero.kick(3.0)
	if s["opened"] and not s["shut"] and hero.alive and not aloft(hero):
		for d in s["doors"]:
			if s["fell"].has(d):
				continue
			if _hs_on(hs["doors"][d], hero.world):
				s["fell"][d] = true
				fall(m, hero, "trapdoor", float(HS["hit"]))
				m.call_line("Down you go.", 1.4)
	if s["opened"] and not s["shut"] and t >= w + float(HS["open"]):
		_hs_shut(s)
		m.mgr.sfx.play("slam", linear_to_db(0.45))


## A set's doors swung shut again: back on the walk grid.
func _hs_shut(s: Dictionary) -> void:
	if s["shut"]:
		return
	s["shut"] = true
	if not s["opened"]:
		return
	for d in s["doors"]:
		var door: Dictionary = hs["doors"][d]
		var k := 0
		for dy in int(HS["size"]):
			for dx in int(HS["size"]):
				var i: int = (int(door["y"]) + dy) * map.w + int(door["x"]) + dx
				if k < door["walk"].size() and not _stairwell(i):
					map.walk[i] = door["walk"][k]
				k += 1


func _hs_shut_all() -> void:
	for s in hs["sets"]:
		if not s["shut"]:
			_hs_shut(s)
			# (seen swinging shut from here)
			s["t"] = maxf(float(s["t"]), float(s["warn"]) + float(HS["open"]))
	if not hs["sets"].is_empty():
		hs["sets"] = hs["sets"].filter(func(s): return float(s["t"]) < float(s["warn"]) + float(HS["open"]) + float(HS["shut"]))


## The doors marked or open now: [{door, state ("marked", "open"), k (how far on, 0 to 1)}]
func hs_now() -> Array:
	var out := []
	if hs.is_empty():
		return out
	for s in hs["sets"]:
		var t: float = s["t"]
		var w: float = s["warn"]
		for d in s["doors"]:
			if t < w:
				out.append({"door": hs["doors"][d], "state": "marked", "k": t / w})
			elif t < w + float(HS["open"]):
				out.append({"door": hs["doors"][d], "state": "open", "k": (t - w) / float(HS["open"])})
	return out


# --- THE OSSUARY AMALGAMATION: THE FLOOR GIVES ---

## The hall laid: its tiles, its middle, its ways in and out, the bridges to them, and each tile's part.
func _os_lay(m) -> void:
	var r := room_of(m)
	var stage := {}
	var keep := {}
	var c: Vector2 = m.world
	var openings: Array = []
	var deco := {}
	var walls := _look_walls(m)
	if not r.is_empty():
		var x0 := int(r["x"])
		var y0 := int(r["y"])
		var x1 := x0 + int(r["w"])
		var y1 := y0 + int(r["h"])
		c = Vector2((x0 + x1) * 0.5, (y0 + y1) * 0.5)
		var hw := float(r["w"]) * 0.5
		var hh := float(r["h"]) * 0.5
		# (its ways in and out: ground outside the hall beside its ground, in runs, each run's middle)
		var outside := {}
		for y in range(y0 - 1, y1 + 1):
			for x in range(x0 - 1, x1 + 1):
				var inside := x >= x0 and x < x1 and y >= y0 and y < y1
				if inside or not map.walkable(x, y):
					continue
				for s in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var q: Vector2i = Vector2i(x, y) + s
					if q.x >= x0 and q.x < x1 and q.y >= y0 and q.y < y1 and map.walkable(q.x, q.y):
						outside[Vector2i(x, y)] = true
		var seen := {}
		for p in outside:
			if seen.has(p):
				continue
			var run: Array = []
			var stack: Array = [p]
			seen[p] = true
			while not stack.is_empty():
				var q: Vector2i = stack.pop_back()
				run.append(q)
				for s in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-1, 1)]:
					var nq: Vector2i = q + s
					if outside.has(nq) and not seen.has(nq):
						seen[nq] = true
						stack.append(nq)
			var mid := Vector2.ZERO
			for q in run:
				mid += Vector2(q) + Vector2(0.5, 0.5)
			mid /= run.size()
			# (a long run (a side knocked out): a bridge every 8 tiles along it)
			if run.size() > 9:
				run.sort_custom(func(a, b): return a.x + a.y < b.x + b.y)
				var every := maxi(1, run.size() / maxi(1, roundi(run.size() / 8.0)))
				for k in range(every / 2, run.size(), every):
					openings.append(Vector2(run[k]) + Vector2(0.5, 0.5))
			else:
				openings.append(mid)
		# (the bridges: the shortest way over the hall's own ground from its middle to each way in or out, so a pillar or a
		# corner of wall in the straight line never cuts one)
		var path := _os_paths(c, openings, Rect2i(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2))
		for y in range(y0, y1):
			for x in range(x0, x1):
				var i: int = y * map.w + x
				# (floor that something of the hall's stands on, an altar of candles, a stand: it caves in with the rest, and what
				# stood there goes down with it)
				if not map.walkable(x, y):
					# (floor_map.gd FLOOR, with floor all round it: not a wall of the look's on it, nor a piece of the hall built
					# against its walls (the apse and its pillar), which stay)
					if int(map.tiles[i]) != 1 or walls.has(i):
						continue
					var inner := true
					for q in [i - 1, i + 1, i - map.w, i + map.w]:
						if q < 0 or q >= map.tiles.size() or int(map.tiles[q]) != 1:
							inner = false
					if not inner:
						continue
					deco[i] = true
				var p := Vector2(x + 0.5, y + 0.5)
				if p.distance_to(c) <= float(OSS["middle"]):
					keep[i] = true
					continue
				var kept := false
				for o in openings:
					if p.distance_to(o) <= float(OSS["pad"]):
						kept = true
						break
				if not kept:
					for dy in range(-1, 2):
						for dx in range(-1, 2):
							if path.has(Vector2i(x + dx, y + dy)):
								kept = true
				if kept:
					keep[i] = true
					continue
				var u: float = (p.x - c.x) / hw
				var v: float = (p.y - c.y) / hh
				if absf(u) > float(OSS["corner"]) and absf(v) > float(OSS["corner"]):
					stage[i] = 1
				elif maxf(absf(u), absf(v)) > float(OSS["band"]):
					stage[i] = 2 if absf(u) >= absf(v) else 3
				else:
					stage[i] = 4
	os = {"room": r, "c": c, "stage": stage, "keep": keep, "done": 0, "cur": {}, "pits": {}, "joined": {}, "filled": false,
		"openings": openings, "fill_t": 0.0, "deco": deco}
	_os_join()


## The tiles the floor's look has a wall on (its own tile, as look.gd hide_tiles reads it): never caved in under, so no wall of it
## is hidden with a pit.
func _look_walls(m) -> Dictionary:
	var out := {}
	var look = m.mgr.main.get("look") if m.mgr.main != null else null
	if look == null or not is_instance_valid(look):
		return out
	if int(look.get("_format")) == 2:
		for it in look.data.get("items", []):
			if it.has("wall") and (it["wall"] as Array).size() > 3 and int(it["wall"][3]) >= 0:
				out[int(it["wall"][3])] = true
	else:
		for e in look.get("_stand1"):
			var it: Dictionary = e[1]
			if str(it.get("kind", "")) in ["wall", "wallpiece", "strip"]:
				out[int(look._tile_at1(float(it["x"]), float(it["y"])))] = true
	return out


## The tiles of the shortest ways (four ways, over walkable ground within `box`) from the middle `c` to each of `openings`.
func _os_paths(c: Vector2, openings: Array, box: Rect2i) -> Dictionary:
	var out := {}
	var start := Vector2i(floori(c.x), floori(c.y))
	if not map.walkable(start.x, start.y):
		var g := nearest_ground(c, 0.3)
		if g == Vector2.INF:
			return out
		start = Vector2i(floori(g.x), floori(g.y))
	var from := {start: start}
	var q: Array = [start]
	var head := 0
	while head < q.size():
		var p: Vector2i = q[head]
		head += 1
		for s in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = p + s
			if from.has(n) or not box.has_point(n) or not map.walkable(n.x, n.y):
				continue
			from[n] = p
			q.append(n)
	for o in openings:
		var at := Vector2i(floori(o.x), floori(o.y))
		if not from.has(at):
			continue
		while at != start:
			out[at] = true
			at = from[at]
		out[start] = true
	return out


## Which ground is still joined to the hall's middle (four ways, over the walk grid, within the hall and 8 tiles round it).
func _os_join() -> void:
	var r: Dictionary = os["room"]
	var j := {}
	var c: Vector2 = os["c"]
	var start := Vector2i(floori(c.x), floori(c.y))
	if not map.walkable(start.x, start.y):
		var g := nearest_ground(c, 0.3)
		if g == Vector2.INF:
			os["joined"] = j
			return
		start = Vector2i(floori(g.x), floori(g.y))
	var lo := Vector2i(int(r.get("x", start.x)) - 8, int(r.get("y", start.y)) - 8)
	var hi := Vector2i(int(r.get("x", start.x)) + int(r.get("w", 0)) + 8, int(r.get("y", start.y)) + int(r.get("h", 0)) + 8)
	var q: Array = [start]
	j[start.y * map.w + start.x] = true
	while not q.is_empty():
		var p: Vector2i = q.pop_back()
		for s in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = p + s
			if n.x < lo.x or n.y < lo.y or n.x > hi.x or n.y > hi.y:
				continue
			var i: int = n.y * map.w + n.x
			if j.has(i) or not map.walkable(n.x, n.y):
				continue
			j[i] = true
			q.append(n)
	os["joined"] = j


func _os_step(m, dt: float, hero) -> void:
	if os.is_empty():
		_os_lay(m)
	var share: float = m.life / maxf(1.0, m.max_life)
	var cur: Dictionary = os["cur"]
	if cur.is_empty() and int(os["done"]) < OSS["at"].size() and share < float(OSS["at"][int(os["done"])]):
		# A PART MARKED: cracks glowing up from below, the floor groaning
		var st: int = int(os["done"]) + 1
		var tiles: Array = []
		for i in os["stage"]:
			if int(os["stage"][i]) == st and not os["pits"].has(i):
				tiles.append(i)
		os["cur"] = {"stage": st, "t": 0.0, "tiles": tiles, "set": _set_of(tiles)}
		cur = os["cur"]
		m.mgr.sfx.play("ledge_crumble", linear_to_db(0.45))
		hero.kick(2.0)
		m.mgr.used["shape_cave_marked"] = m.mgr.used.get("shape_cave_marked", 0) + 1
	if cur.is_empty():
		return
	cur["t"] = float(cur["t"]) + dt
	# (the floor trembles as it goes)
	if floori(float(cur["t"]) * 6.0) != floori((float(cur["t"]) - dt) * 6.0):
		hero.kick(1.0)
	if float(cur["t"]) >= float(OSS["warn"]):
		_os_fall(m, hero, cur)
		os["done"] = int(os["done"]) + 1
		os["cur"] = {}


static func _set_of(tiles: Array) -> Dictionary:
	var s := {}
	for i in tiles:
		s[i] = true
	return s


## THE PART CAVES IN: its tiles off the walk grid for good; whoever is on it falls in (the hero thrown up onto the ground still
## joined to the middle and struck, the beasts and mites gone, the Amalgamation dragging itself out).
func _os_fall(m, hero, cur: Dictionary) -> void:
	var set: Dictionary = cur["set"]
	for i in cur["tiles"]:
		os["pits"][i] = true
		map.walk[i] = 0
		var x: int = i % map.w
		var y: int = i / map.w
		if randf() < 0.55:
			fx.append({"kind": "flag", "x": x + 0.5, "y": y + 0.5, "t": 0.0, "dur": float(OSS["drop"]) + randf() * 0.25, "seed": i})
	# (what stood on it, the hall's candle stands and the rest of its look, goes down with it, for good: look.gd hide_tiles, as
	# floor 4's breach hides what its tiles held)
	var look = m.mgr.main.get("look") if m.mgr.main != null else null
	if look != null and is_instance_valid(look) and look.has_method("hide_tiles"):
		os["hid"] = int(os.get("hid", 0)) + int(look.hide_tiles(set))
	_os_join()
	var joined: Dictionary = os["joined"]
	var ok := func(i: int) -> bool: return joined.has(i)
	var ht: int = floori(hero.world.y) * map.w + floori(hero.world.x)
	if hero.alive and set.has(ht) and not aloft(hero):
		fall(m, hero, "cave", float(OSS["hit"]), ok)
	# (the hero left on ground cut off from the middle (a part fell round him): set back onto the joined ground, unharmed)
	elif hero.alive and not aloft(hero) and not joined.has(ht):
		var g := nearest_ground(hero.world, 0.3, ok)
		if g != Vector2.INF:
			hero.world = g
	for o in m.mgr.list:
		if not is_instance_valid(o) or o.dead or o == m:
			continue
		var oi: int = floori(o.world.y) * map.w + floori(o.world.x)
		if set.has(oi):
			o.hurt(1e9)
	# (the giant on it: drags itself up onto the nearest ground it fits, joined to the middle)
	var mt: int = floori(m.world.y) * map.w + floori(m.world.x)
	if set.has(mt) or not joined.has(mt):
		var g2 := nearest_ground(m.world, 0.9, ok)
		if g2 == Vector2.INF:
			g2 = nearest_ground(m.world, 0.42, ok)
		if g2 != Vector2.INF:
			m.world = g2
		m.call_line("We break. We mend.", 1.6)
	var c: Vector2 = os["c"]
	fx.append({"kind": "dust", "x": c.x, "y": c.y, "t": 0.0, "dur": 0.9, "r": 3.0, "tiles": cur["tiles"]})
	m.mgr.sfx.play("ledge_crumble", 0.0)
	m.mgr.sfx.play("slam", linear_to_db(0.8))
	m.mgr.sfx.play("explode", linear_to_db(0.35))
	hero.kick(9.0)
	m.mgr.used["shape_cave"] = m.mgr.used.get("shape_cave", 0) + 1


## As it dies, its bones pour into the pit: the hall walked again everywhere.
func _os_fill() -> void:
	os["filled"] = true
	os["cur"] = {}
	for i in os["pits"]:
		if not _stairwell(i):
			map.walk[i] = 1


## Whether the tile `i` is of the stairwell opened in the boss's hall as he fell (stairs.gd _open): shut to the feet, whatever
## the shape gives back.
func _stairwell(i: int) -> bool:
	var main = boss.mgr.main if boss != null and is_instance_valid(boss) and boss.mgr != null else null
	if main == null or main.get("_stairs") == null or int(main._stairs.opened) < 0:
		return false
	return main._stairs._tiles(map.stairs[int(main._stairs.opened)]).has(i)


## The part marked now: {tiles (a set), k (0 to 1)}; {} none.
func os_now() -> Dictionary:
	if os.is_empty() or os["cur"].is_empty():
		return {}
	return {"tiles": os["cur"]["set"], "k": float(os["cur"]["t"]) / float(OSS["warn"])}


# --- THE CANTOR: THE CHOIR ---

func _cn_step(m, dt: float, hero) -> void:
	if cn.is_empty():
		cn = {"risen": false, "choir": [], "spots": [], "next": 0.0, "sang": 0, "rise_t": -1.0}
	var share: float = m.life / maxf(1.0, m.max_life)
	if not cn["risen"] and share < float(CN["at"]):
		_cn_rise(m, hero)
	if not cn["risen"]:
		return
	var voices := 0
	for o in cn["choir"]:
		if is_instance_valid(o) and not o.dead:
			voices += 1
	if voices < int(cn["sang"]) and m.mgr.loot != null:
		m.mgr.loot.say("A voice of the choir falls silent: %d left" % voices, Color("#ff8a3a"))
		m.mgr.sfx.play("echo", linear_to_db(0.5))
	cn["sang"] = voices
	if voices <= 0 or not hero.alive:
		return
	cn["next"] = float(cn["next"]) - dt
	if float(cn["next"]) <= 0.0:
		cn["next"] = float(CN["every"]) / voices
		_cn_copies(m, hero)


## THE CHOIR RISES: four chanters at the rim of his ground, a quarter round from each other, singing.
func _cn_rise(m, hero) -> void:
	cn["risen"] = true
	cn["next"] = float(CN["first"])
	m.call_line("Sing for me!", 2.0)
	var Am = load("res://scripts/amalgam.gd")
	var spots := _cn_spots(m)
	cn["spots"] = spots
	var life: float = roundf(m.max_life * float(CN["life"]))
	for p in spots:
		var to: Vector2 = hero.world - p
		var o = Am.new_monster(m.mgr, m.get_script(), CHANTER_DEF, p, to.normalized() if to.length() > 0.01 else Vector2(1, 0), m.pack_id, life, 0)
		o.set_meta("choir", m)
		Am.put(m.mgr, o)
		o.wake_up()
		cn["choir"].append(o)
		fx.append({"kind": "rise", "x": p.x, "y": p.y, "t": 0.0, "dur": float(CN["rise"])})
	cn["sang"] = cn["choir"].size()
	m.mgr.sfx.play("boss_roar", linear_to_db(0.6))
	m.mgr.sfx.play("echo", linear_to_db(0.8))
	if m.mgr.loot != null:
		m.mgr.loot.say("%s calls up his choir" % m.title, Color("#ff8a3a"))
	m.mgr.used["shape_choir"] = m.mgr.used.get("shape_choir", 0) + 1


## The choir's spots: from the middle of his ground (floor 8's boss area, else his room) out a quarter round from each other
## (on the diagonals of the screen: north, east, south and west as it is seen), to the last ground there, `rim` back from it.
func _cn_spots(m) -> Array:
	var c: Vector2 = m.world
	var area = map.area("boss") if map.has_method("area") else null
	if area is Dictionary and area.has("blob"):
		c = Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
	else:
		var r := room_of(m)
		if not r.is_empty():
			c = Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
	var out: Array = []
	for k in int(CN["voices"]):
		var w := Vector2(1, 0).rotated(TAU * k / float(CN["voices"]) + PI / 4.0)
		var last := c
		var s := 0.5
		while s < 14.0:
			var p := c + w * s
			if not map.walkable(floori(p.x), floori(p.y)) or not map.fits(p.x, p.y, 0.35):
				break
			last = p
			s += 0.25
		var at := last - w * float(CN["rim"])
		if at.distance_to(c) < 2.0:
			at = c + w * 2.0
		var g := nearest_ground(at, 0.35)
		out.append(g if g != Vector2.INF else at)
	return out


## TWO COPIES TORN OUT OF THE CHOIR'S SONG, beside the hero, one to either side of the way to him, repeating his last move.
func _cn_copies(m, hero) -> void:
	var CNS = load("res://scripts/act1/cantor.gd")
	var which := int(m.h2.a1.get("last", 0))
	var d: Vector2 = m.world - hero.world
	d = d.normalized() if d.length() > 0.05 else Vector2(1, 0)
	var cr := float(m.h2.fear_k(m, "copyRate", 1.0))
	var tail: float = CN["tail"]
	var from: float = float(CNS.COPIES["long"]) - tail
	var long: float = float(CNS.ECHO_MOVES[which]["long"])
	var made := 0
	for j in 2:
		var sgn := 1.0 if j == 0 else -1.0
		for a in [float(CN["spread"]), 50.0, 90.0, 110.0, 30.0, 135.0, 160.0]:
			var p: Vector2 = hero.world + d.rotated(deg_to_rad(a) * sgn) * float(CN["side"])
			if not map.walkable(floori(p.x), floori(p.y)) or not map.fits(p.x, p.y, 0.3):
				continue
			var f: Vector2 = (hero.world - p).normalized()
			var dmg: float = m._roll() * float(CN["roll"]) * float(CN["hit"])
			m.h2.peril(m, "cantor:copy", p, {"a": which, "b": from, "c": j, "d": tail, "dmg": dmg, "fx": f.x, "fy": f.y,
				"dur": tail + long / cr + float(CNS.COPIES["fade"]), "hit": 1e9, "hand": CNS.hand_of(true, f), "fear_move": "choir", "cr": cr,
				"choir": true})
			var from_pts: Array = []
			for o in cn["choir"]:
				if is_instance_valid(o) and not o.dead:
					from_pts.append(o.world)
			fx.append({"kind": "thread", "x": p.x, "y": p.y, "from": from_pts, "t": 0.0, "dur": float(CN["thread"]) + tail})
			made += 1
			break
	if made > 0:
		m.mgr.sfx.play("echo", linear_to_db(0.7))
		m.mgr.used["shape_choir_copies"] = m.mgr.used.get("shape_choir_copies", 0) + made


func _cn_silence() -> void:
	for o in cn.get("choir", []):
		if is_instance_valid(o) and not o.dead:
			o.hurt(1e9)
	cn["choir"] = []
	cn["sang"] = 0


## The choir's singers still singing.
func cn_singers() -> Array:
	var out := []
	for o in cn.get("choir", []):
		if is_instance_valid(o) and not o.dead:
			out.append(o)
	return out


# --- WHAT THE FIGHT RUN READS (check_boss_profile.gd: the good player walks out of it as he walks out of the boss's own) ---

## What the shape marks now that strikes where it is marked: [{id, label, fn (a point -> in it), left (s till it strikes),
## until (s till it is gone)}]. None while his switch is off or nothing is marked.
static func dangers_of(b) -> Array:
	var out := []
	var n = made(b)
	if n == null or not on(str(b.kind)):
		return out
	if not n.hs.is_empty():
		for s in n.hs["sets"]:
			if s["opened"]:
				continue
			var ds: Array = s["doors"].map(func(d): return n.hs["doors"][d])
			var hit := func(p: Vector2) -> bool:
				for door in ds:
					var q := Vector2(clampf(p.x, float(door["x"]), float(door["x"]) + 2.0), clampf(p.y, float(door["y"]), float(door["y"]) + 2.0))
					if q.distance_to(p) <= 0.35:
						return true
				return false
			out.append({"id": "toll%d" % int(s["toll"]), "label": "the trapdoors", "fn": hit, "left": float(s["warn"]) - float(s["t"]),
				"until": float(s["warn"]) - float(s["t"]) + 0.2})
	if not n.os.is_empty() and not n.os["cur"].is_empty():
		var cur: Dictionary = n.os["cur"]
		var set: Dictionary = cur["set"]
		var w: int = n.map.w
		var hit2 := func(p: Vector2) -> bool:
			for o in [Vector2.ZERO, Vector2(0.35, 0), Vector2(-0.35, 0), Vector2(0, 0.35), Vector2(0, -0.35)]:
				var q: Vector2 = p + o
				if set.has(floori(q.y) * w + floori(q.x)):
					return true
			return false
		out.append({"id": "cave%d" % int(cur["stage"]), "label": "the floor caving in", "fn": hit2, "left": float(OSS["warn"]) - float(cur["t"]),
			"until": float(OSS["warn"]) - float(cur["t"]) + 0.2})
	return out


## (the films' good player: while the choir sings, he goes for its nearest singer first; {} none)
static func film_target(b, hero) -> Dictionary:
	var n = made(b)
	if n == null or not CANTOR or str(b.kind) != "cantor":
		return {}
	var best = null
	for o in n.cn_singers():
		if best == null or hero.world.distance_to(o.world) < hero.world.distance_to(best.world):
			best = o
	if best == null:
		return {}
	return {"at": best.world, "r": float(best.r), "real": true}


# --- DRAWN ---

## A point of the floor on the screen (picture pixels), on the art's grain (two picture pixels to a game pixel).
static func px(x: float, y: float) -> Vector2:
	var p := Iso.to_screen(x, y)
	return Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0)


static func quad(x0: float, y0: float, x1: float, y1: float) -> PackedVector2Array:
	return PackedVector2Array([px(x0, y0), px(x1, y0), px(x1, y1), px(x0, y1)])


## A hash from 0 to 1, the same every time.
static func h01(a: int, b: int, k: int) -> float:
	var v := ((a & 0xFFFF) * 374761393 + (b & 0xFFFF) * 668265263 + k * 2147483647) & 0xFFFFFFFF
	v = ((v ^ (v >> 13)) * 1274126177) & 0xFFFFFFFF
	return float(v ^ (v >> 16)) / 4294967296.0


## A line on the art's grain: its points on even picture pixels, `w` picture pixels wide.
func _line(c: CanvasItem, a: Vector2, b: Vector2, col: Color, w := 2.0) -> void:
	c.draw_line(Vector2(roundf(a.x * 0.5) * 2.0, roundf(a.y * 0.5) * 2.0), Vector2(roundf(b.x * 0.5) * 2.0, roundf(b.y * 0.5) * 2.0), col, w)


## A dashed line, its dashes running along it as `run` goes on.
func _dashes(c: CanvasItem, a: Vector2, b: Vector2, col: Color, run: float, dash := 10.0) -> void:
	var L := a.distance_to(b)
	if L < 1.0:
		return
	var u := (b - a) / L
	var s := fposmod(run, dash * 2.0) - dash * 2.0
	while s < L:
		var s0 := maxf(0.0, s)
		var s1 := minf(L, s + dash)
		if s1 > s0:
			_line(c, a + u * s0, a + u * s1, col, 2.0)
		s += dash * 2.0


func _draw() -> void:
	if not hs.is_empty():
		_draw_doors()
	if not os.is_empty():
		_draw_floor()
	for e in fx:
		match str(e["kind"]):
			"flag":
				_draw_flag(e)
			"dust":
				_draw_dust(e)


func _draw_glow(c: CanvasItem) -> void:
	if not hs.is_empty():
		_glow_doors(c)
	if not os.is_empty():
		_glow_floor(c)
	if not cn.is_empty():
		_glow_choir(c)
	for e in fx:
		match str(e["kind"]):
			"toll":
				_draw_toll(c, e)
			"rise":
				_draw_rise(c, e)
			"thread":
				_draw_thread(c, e)


# --- the yard's doors ---

## A door's planks: four boards across it, its two iron straps, `drop` how far it has swung down (0 shut, 1 hanging open).
func _draw_planks(c: CanvasItem, door: Dictionary, drop: float, shake: float, tint: float) -> void:
	var x0 := float(door["x"]) + 0.08
	var y0 := float(door["y"]) + 0.08
	var x1 := float(door["x"]) + 1.92
	var y1 := float(door["y"]) + 1.92
	var mid := (y0 + y1) * 0.5
	# (two leaves, hinged at the door's north-west and south-east edges, meeting in the middle: each swings down into the dark)
	for leaf in 2:
		var a0 := y0 if leaf == 0 else mid
		var a1 := mid if leaf == 0 else y1
		var squash := 1.0 - drop
		var hinge := y0 if leaf == 0 else y1
		var b0 := hinge + (a0 - hinge) * squash
		var b1 := hinge + (a1 - hinge) * squash
		var sx := shake * (1.0 if leaf == 0 else -1.0)
		var dark := drop * 0.6
		for k in 4:
			var bx0 := x0 + (x1 - x0) * k / 4.0
			var bx1 := x0 + (x1 - x0) * (k + 1) / 4.0 - 0.04
			var tone: Color = [WOOD_HI, WOOD, WOOD, WOOD_LO][(k + int(door["i"]) + leaf) % 4]
			tone = tone.lerp(PINK_D, tint).darkened(dark)
			var poly := PackedVector2Array([px(bx0, b0), px(bx1, b0), px(bx1, b1), px(bx0, b1)])
			for q in poly.size():
				poly[q] += Vector2(sx, 0.0)
			c.draw_colored_polygon(poly, tone)
			# (the board's lit top-left edge)
			_line(c, px(bx0, b0) + Vector2(sx, 0), px(bx0, b1) + Vector2(sx, 0), tone.lightened(0.18), 2.0)
		# (the iron straps across the boards)
		for f in [0.3, 0.7]:
			var sy: float = b0 + (b1 - b0) * f
			_line(c, px(x0, sy) + Vector2(sx, 0), px(x1, sy) + Vector2(sx, 0), IRON.lerp(PINK_D, tint * 0.5), 2.0)


func _draw_hole(c: CanvasItem, door: Dictionary, k: float) -> void:
	var x0 := float(door["x"])
	var y0 := float(door["y"])
	var x1 := x0 + 2.0
	var y1 := y0 + 2.0
	c.draw_colored_polygon(quad(x0, y0, x1, y1), VOID)
	# (the shaft's far walls, seen down into it: the north-east one lit, the north-west one in shadow)
	var depth := Vector2(0, 14)
	c.draw_colored_polygon(PackedVector2Array([px(x0, y0), px(x1, y0), px(x1, y0) + depth, px(x0, y0) + depth]), WOOD_LO.darkened(0.2))
	c.draw_colored_polygon(PackedVector2Array([px(x0, y0), px(x0, y1), px(x0, y1) + depth, px(x0, y0) + depth]), WOOD_LO.darkened(0.5))
	# (the frame's broken boards round its rim)
	_line(c, px(x0, y0), px(x1, y0), WOOD_HI, 2.0)
	_line(c, px(x0, y0), px(x0, y1), WOOD, 2.0)
	_line(c, px(x1, y0), px(x1, y1), WOOD_LO, 2.0)
	_line(c, px(x0, y1), px(x1, y1), WOOD_LO, 2.0)
	# (the leaves hanging down into the dark from their hinges)
	var hang := 22.0 * clampf(k * 6.0, 0.0, 1.0)
	for leaf in 2:
		var hy := y0 + 0.08 if leaf == 0 else y1 - 0.08
		var a := px(x0 + 0.15, hy)
		var b := px(x1 - 0.15, hy)
		var down := Vector2(0, hang) + (Vector2(6, 0) if leaf == 0 else Vector2(-6, 0))
		c.draw_colored_polygon(PackedVector2Array([a, b, b + down, a + down]), WOOD_LO.darkened(0.35 if leaf == 0 else 0.15))


func _draw_doors() -> void:
	# (the yard's doors at rest, shut and plain, so the lattice is known before the bell marks any of it)
	var in_set := {}
	for s in hs["sets"]:
		for d in s["doors"]:
			in_set[d] = true
	for d in hs["doors"].size():
		if not in_set.has(d):
			_draw_planks(self, hs["doors"][d], 0.0, 0.0, 0.0)
	for s in hs["sets"]:
		var t: float = s["t"]
		var w: float = s["warn"]
		var shut_from: float = w + float(HS["open"])
		for d in s["doors"]:
			var door: Dictionary = hs["doors"][d]
			if t < w:
				var k := t / w
				# (rattling, harder as the drop comes)
				var shake := 2.0 * (1.0 if floori(clock * 18.0 + d) % 2 == 0 else -1.0) * (0.5 + k)
				_draw_planks(self, door, 0.0, shake if k > 0.35 else 0.0, 0.25 + 0.35 * k)
			elif t < w + float(HS["swing"]):
				_draw_hole(self, door, 0.0)
				_draw_planks(self, door, (t - w) / float(HS["swing"]), 0.0, 0.2)
			elif t < shut_from:
				_draw_hole(self, door, (t - w) / float(HS["open"]))
			else:
				var u := clampf((t - shut_from) / float(HS["shut"]), 0.0, 1.0)
				_draw_hole(self, door, 1.0)
				_draw_planks(self, door, 1.0 - u, 0.0, 0.0)


func _glow_doors(c: CanvasItem) -> void:
	for s in hs["sets"]:
		var t: float = s["t"]
		var w: float = s["warn"]
		for d in s["doors"]:
			var door: Dictionary = hs["doors"][d]
			var x0 := float(door["x"])
			var y0 := float(door["y"])
			if t < w:
				var k := t / w
				# THE MARK: the door's edge in the enemy's pink, a gold edge closing in on it as the drop comes, its bolt and hinges hot
				var pts := quad(x0 + 0.04, y0 + 0.04, x0 + 1.96, y0 + 1.96)
				for q in 4:
					_line(c, pts[q], pts[(q + 1) % 4], Color(PINK, 0.55 + 0.45 * k), 2.0)
				var o := 0.55 * (1.0 - k)
				var outer := quad(x0 - o, y0 - o, x0 + 2.0 + o, y0 + 2.0 + o)
				for q in 4:
					_dashes(c, outer[q], outer[(q + 1) % 4], Color(GOLD, 0.35 + 0.65 * k), clock * 40.0, 8.0)
				var bolt := px(x0 + 1.0, y0 + 1.0)
				var hot: Color = GOLD.lerp(GOLD_HI, k)
				c.draw_rect(Rect2(bolt - Vector2(4, 2), Vector2(8, 4)), hot)
				for hx in [0.35, 1.65]:
					c.draw_rect(Rect2(px(x0 + hx, y0 + 0.1) - Vector2(2, 2), Vector2(4, 4)), Color(GOLD, 0.5 + 0.5 * k))
					c.draw_rect(Rect2(px(x0 + hx, y0 + 1.9) - Vector2(2, 2), Vector2(4, 4)), Color(GOLD, 0.5 + 0.5 * k))
			elif t < w + float(HS["open"]):
				# THE HOLE'S RIM, pink, pulsing low
				var pts2 := quad(x0, y0, x0 + 2.0, y0 + 2.0)
				var a := 0.45 + 0.2 * sin(clock * 9.0)
				for q in 4:
					_line(c, pts2[q], pts2[(q + 1) % 4], Color(PINK, a), 2.0)


func _draw_toll(c: CanvasItem, e: Dictionary) -> void:
	var t: float = e["t"]
	for k in 3:
		var u: float = (t - k * 0.14) / float(HS["ring"])
		if u <= 0.0 or u >= 1.0:
			continue
		var r: float = float(HS["reach"]) * (1.0 - (1.0 - u) * (1.0 - u))
		var a := (1.0 - u) * (0.9 if k == 0 else 0.55)
		var pts := PackedVector2Array()
		for q in 49:
			var ang := TAU * q / 48.0
			pts.append(px(float(e["x"]) + cos(ang) * r, float(e["y"]) + sin(ang) * r))
		for q in 48:
			_line(c, pts[q], pts[q + 1], Color(GOLD if k == 0 else PINK, a), 4.0 if k == 0 else 2.0)
	# (the bell itself flaring as it is struck)
	if t < 0.35:
		var b := px(float(e["x"]), float(e["y"])) + Vector2(0, -64)
		var f := 1.0 - t / 0.35
		c.draw_circle(b, 10.0 + 14.0 * (1.0 - f), Color(GOLD, 0.35 * f))
		c.draw_circle(b, 6.0, Color(GOLD_HI, 0.7 * f))


# --- the hall's floor ---

## The cracks of tile `i`: three runs, each of three steps from near its middle, the same every time.
func _cracks(i: int) -> Array:
	var x: int = i % map.w
	var y: int = i / map.w
	var out: Array = []
	for r in 3:
		var p := Vector2(x + 0.2 + 0.6 * h01(x, y, 11 + r), y + 0.2 + 0.6 * h01(x, y, 23 + r))
		var a := TAU * h01(x, y, 37 + r)
		var run := [p]
		for s in 3:
			a += (h01(x + s, y, 51 + r) - 0.5) * 1.6
			p = p + Vector2(cos(a), sin(a)) * (0.32 + 0.2 * h01(x, y + s, 61 + r))
			run.append(p)
		out.append(run)
	return out


func _draw_floor() -> void:
	var filled: bool = os["filled"]
	# THE PITS: down to the bone pit, its far lip and walls lit, bones far below
	for i in os["pits"]:
		var x: int = i % map.w
		var y: int = i / map.w
		if filled:
			# (its bones heaped up in it, the hall walked again)
			draw_colored_polygon(quad(x, y, x + 1, y + 1), BONE_LO.darkened(0.55))
			for b in 3:
				var p := px(x + 0.2 + 0.6 * h01(x, y, 70 + b), y + 0.2 + 0.6 * h01(x, y, 80 + b))
				var q := p + Vector2(8.0 * (h01(x, y, 90 + b) - 0.5) * 2.0, 4.0 * (h01(x, y, 95 + b) - 0.5) * 2.0)
				_line(self, p, q, BONE.darkened(0.3), 2.0)
			continue
		draw_colored_polygon(quad(x, y, x + 1, y + 1), VOID)
		var depth := Vector2(0, 16)
		if not os["pits"].has((y - 1) * map.w + x):
			draw_colored_polygon(PackedVector2Array([px(x, y), px(x + 1, y), px(x + 1, y) + depth, px(x, y) + depth]), STONE_LO)
			_line(self, px(x, y), px(x + 1, y), STONE_HI, 2.0)
		if not os["pits"].has(y * map.w + x - 1):
			draw_colored_polygon(PackedVector2Array([px(x, y), px(x, y + 1), px(x, y + 1) + depth, px(x, y) + depth]), STONE_LO.darkened(0.45))
			_line(self, px(x, y), px(x, y + 1), STONE, 2.0)
		if not os["pits"].has(y * map.w + x + 1):
			_line(self, px(x + 1, y), px(x + 1, y + 1), STONE_LO.lightened(0.1), 2.0)
		if not os["pits"].has((y + 1) * map.w + x):
			_line(self, px(x, y + 1), px(x + 1, y + 1), STONE_LO.lightened(0.1), 2.0)
	# THE PART MARKED: darkening, its cracks dark, its rim trembling
	var now := os_now()
	if not now.is_empty():
		var k: float = now["k"]
		for i in now["tiles"]:
			var x: int = i % map.w
			var y: int = i / map.w
			draw_colored_polygon(quad(x, y, x + 1, y + 1), Color(PINK_D, 0.12 + 0.28 * k))
			for run in _cracks(i):
				var n := 1 + floori(k * 3.0)
				for s in mini(n, run.size() - 1):
					_line(self, px(run[s].x, run[s].y), px(run[s + 1].x, run[s + 1].y), Color(VOID, 0.9), 4.0)


func _glow_floor(c: CanvasItem) -> void:
	# (the grave-light far down the pit, glinting off the bones)
	if not os["filled"]:
		for i in os["pits"]:
			var x: int = i % map.w
			var y: int = i / map.w
			# (the deep of it lit dull from below, and its broken lip catching the light, so the pit reads in the hall's dark)
			c.draw_colored_polygon(quad(x, y, x + 1, y + 1), Color(PINK_D, 0.22))
			var lips := [[Vector2i(0, -1), Vector2(x, y), Vector2(x + 1, y), 0.7], [Vector2i(-1, 0), Vector2(x, y), Vector2(x, y + 1), 0.55],
				[Vector2i(1, 0), Vector2(x + 1, y), Vector2(x + 1, y + 1), 0.35], [Vector2i(0, 1), Vector2(x, y + 1), Vector2(x + 1, y + 1), 0.35]]
			for e in lips:
				var o: Vector2i = e[0]
				if not os["pits"].has((y + o.y) * map.w + x + o.x):
					_line(c, px(e[1].x, e[1].y), px(e[2].x, e[2].y), Color(BONE_LO, float(e[3])), 2.0)
			if h01(x, y, 5) < 0.45:
				var p := px(x + 0.25 + 0.5 * h01(x, y, 6), y + 0.4 + 0.4 * h01(x, y, 7)) + Vector2(0, 10)
				var a := 0.25 + 0.2 * sin(clock * 2.0 + h01(x, y, 8) * TAU)
				c.draw_rect(Rect2(p, Vector2(4, 2)), Color(PINK, a))
				c.draw_rect(Rect2(p + Vector2(4, 0), Vector2(2, 2)), Color(GOLD, a))
	var now := os_now()
	if now.is_empty():
		return
	var k: float = now["k"]
	var set: Dictionary = now["tiles"]
	var w: int = map.w
	# THE CRACKS GLOWING UP FROM BELOW, spreading as it comes, pink burning to gold
	for i in set:
		for run in _cracks(i):
			var n := 1 + floori(k * 3.0)
			for s in mini(n, run.size() - 1):
				var col: Color = PINK.lerp(GOLD, clampf(k * 1.3 - 0.2, 0.0, 1.0))
				_line(c, px(run[s].x, run[s].y), px(run[s + 1].x, run[s + 1].y), Color(col, 0.5 + 0.5 * k), 2.0)
	# ITS EDGE, dashed gold, running
	for i in set:
		var x: int = i % w
		var y: int = i / w
		var edges := [[Vector2i(0, -1), Vector2(x, y), Vector2(x + 1, y)], [Vector2i(-1, 0), Vector2(x, y), Vector2(x, y + 1)],
			[Vector2i(1, 0), Vector2(x + 1, y), Vector2(x + 1, y + 1)], [Vector2i(0, 1), Vector2(x, y + 1), Vector2(x + 1, y + 1)]]
		for e in edges:
			var o: Vector2i = e[0]
			if set.has((y + o.y) * w + x + o.x):
				continue
			_dashes(c, px(e[1].x, e[1].y), px(e[2].x, e[2].y), Color(GOLD, 0.5 + 0.5 * k), clock * 30.0, 6.0)
	# (dust trickling down into the cracks)
	for i in set:
		var x: int = i % w
		var y: int = i / w
		if h01(x, y, 3) < 0.25:
			var u := fposmod(clock * 1.5 + h01(x, y, 4), 1.0)
			var p := px(x + 0.5, y + 0.5) + Vector2(0, -24.0 + 24.0 * u)
			c.draw_rect(Rect2(p, Vector2(2, 2)), Color(STONE_HI, 0.6 * (1.0 - u)))


func _draw_flag(e: Dictionary) -> void:
	# (a flag of the floor dropping away into the pit, turning, going dark)
	var t: float = e["t"]
	var u := clampf(t / float(e["dur"]), 0.0, 1.0)
	var x := float(e["x"])
	var y := float(e["y"])
	var fall := 120.0 * u * u
	var s := 1.0 - 0.6 * u
	var c := px(x, y) + Vector2(0, fall)
	var hw := 28.0 * s
	var hh := 14.0 * s * (1.0 - 0.5 * u)
	var poly := PackedVector2Array([c + Vector2(0, -hh), c + Vector2(hw, 0), c + Vector2(0, hh), c + Vector2(-hw, 0)])
	draw_colored_polygon(poly, STONE.darkened(0.2 + 0.7 * u))
	_line(self, poly[3], poly[0], STONE_HI.darkened(0.6 * u), 2.0)


func _draw_dust(e: Dictionary) -> void:
	var t: float = e["t"]
	var u := clampf(t / float(e["dur"]), 0.0, 1.0)
	var pts: Array = []
	if e.has("tiles"):
		var tiles: Array = e["tiles"]
		for k in mini(tiles.size(), 60):
			var i: int = tiles[(k * 7919) % tiles.size()]
			pts.append(Vector2(i % map.w + 0.5, i / map.w + 0.5))
	else:
		pts.append(Vector2(e["x"], e["y"]))
	for q in pts.size():
		var c := px(pts[q].x, pts[q].y)
		for k in 6:
			var a := TAU * (k / 6.0 + h01(q, k, 9) * 0.3)
			var r := (0.3 + float(e["r"]) * 0.5 * u) * 30.0
			var p := c + Vector2(cos(a) * r, sin(a) * r * 0.5 - 30.0 * u)
			var sz := 6.0 * (1.0 - u) + 2.0
			draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0), Vector2(sz, sz)), Color(STONE_HI, 0.55 * (1.0 - u)))


# --- the choir ---

func _glow_choir(c: CanvasItem) -> void:
	for o in cn_singers():
		var base := px(o.world.x, o.world.y)
		# (its song rising over it: notes and rings, pink burning to gold as they go up)
		for k in 5:
			var u := fposmod(clock * 0.7 + k / 5.0, 1.0)
			var drift := sin((clock + k) * 2.3) * 8.0
			var p := base + Vector2(drift + (k % 2) * 10.0 - 5.0, -70.0 - 70.0 * u)
			var col: Color = PINK.lerp(GOLD, u)
			var a := (1.0 - u) * 0.9
			# (a note: its head and its stem)
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0), Vector2(6, 4)), Color(col, a))
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0 + 4.0, roundf(p.y * 0.5) * 2.0 - 10.0), Vector2(2, 10)), Color(col, a))
		var u2 := fposmod(clock * 1.2, 1.0)
		var pts := PackedVector2Array()
		for q in 25:
			var ang := TAU * q / 24.0
			pts.append(px(o.world.x + cos(ang) * (0.4 + 1.1 * u2), o.world.y + sin(ang) * (0.4 + 1.1 * u2)))
		for q in 24:
			if q % 2 == 0:
				_line(c, pts[q], pts[q + 1], Color(PINK, 0.6 * (1.0 - u2)), 2.0)


func _draw_rise(c: CanvasItem, e: Dictionary) -> void:
	var u := clampf(float(e["t"]) / float(e["dur"]), 0.0, 1.0)
	var b := px(float(e["x"]), float(e["y"]))
	var hgt := 140.0 * (1.0 - (1.0 - u) * (1.0 - u))
	var wid := 18.0 * (1.0 - u) + 4.0
	c.draw_rect(Rect2(b + Vector2(-wid * 0.5, -hgt), Vector2(wid, hgt)), Color(PINK, 0.55 * (1.0 - u)))
	c.draw_rect(Rect2(b + Vector2(-2, -hgt), Vector2(4, hgt)), Color(GOLD_HI, 0.8 * (1.0 - u)))
	var pts := PackedVector2Array()
	for q in 25:
		var ang := TAU * q / 24.0
		pts.append(px(float(e["x"]) + cos(ang) * 1.6 * u, float(e["y"]) + sin(ang) * 1.6 * u))
	for q in 24:
		_line(c, pts[q], pts[q + 1], Color(GOLD, 0.8 * (1.0 - u)), 2.0)


func _draw_thread(c: CanvasItem, e: Dictionary) -> void:
	# (the song running from each singer to where the copy is torn out of it: dots along a wavering line, travelling)
	var t: float = e["t"]
	var u := clampf(t / float(CN["thread"]), 0.0, 1.0)
	var to := px(float(e["x"]), float(e["y"])) + Vector2(0, -40)
	var fade := 1.0 - clampf((t - float(CN["thread"])) / float(CN["tail"]), 0.0, 1.0)
	for f in e["from"]:
		var a := px(f.x, f.y) + Vector2(0, -80)
		var n := 24
		for q in n:
			var s := float(q) / n
			if s > u:
				break
			var p := a.lerp(to, s) + Vector2(0, -sin(s * PI) * 50.0 + sin(s * 18.0 + t * 20.0) * 4.0)
			var col: Color = PINK.lerp(GOLD, s)
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0), Vector2(4, 4)), Color(col, 0.85 * fade))
	if u >= 1.0:
		var r := 10.0 + 30.0 * (1.0 - fade)
		c.draw_arc(to, r, 0.0, TAU, 24, Color(GOLD, 0.8 * fade), 2.0)
