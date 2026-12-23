## THE HORDE (behind its switch HORDES, off; `--hordes=1`): the way to the boss is a crowd. Beside a floor's packs, its RABBLE: small, weak,
## very many, each down at one ordinary blow (rabble.gd). This lays the floor's crowds along the way from its start to its boss, brings each
## in as he comes to it, keeps them all apart and off each other, sends them flying as they fall, and pays for each crowd at its end.
##   HOW MANY: FLOORS. Floor 1 one small crowd near its end; then more and bigger floor by floor; past the last, as on the last.
##   WHERE FROM: never out of nothing. ROUND A CORNER: from a place on the floor's own ways he does not see (`mouth`). OUT OF THE GROUND:
##     those of bone, their own crawling out (`crawl`), more than 3 tiles from him. OUT OF THE WOOD: from under the trees at a clearing's edge.
##   A CROWD'S SHAPE (SHAPES), never the same twice running: "stream", through one way in, thin, then thick, then thin; "ring", all round
##     him at once, closing slowly and then all together; "waves", from one side, and as he turns to them from the other.
##   ITS END PAYS: a burst of gold, at every second one a flask, now and then a piece of gear.
##   THE FLOOR'S SUM STAYS: SHARE of its packs' experience, gold and finds is taken from them (loot.gd `thin`, each one's xp) and given to
##     the rabble (a crumb each) and to the crowds' ends.
##   WHAT IT COSTS: one of them thinks every fourth frame; the way to him is one map for all; one grid keeps them apart. NUMBERS.md
##     (docs/audit/2026-12-23/hordes/) has it measured.
extends RefCounted

static var HORDES := false

const Rabble := preload("res://scripts/rabble.gd")
const Words := preload("res://scripts/words.gd")

## (floors from .. to: how many crowds; how many of one stand at once, least and most. In all WHOLE times that come, in five surges)
const FLOORS := [
	{"to": 1, "n": [1, 1], "size": [8, 8]},
	{"to": 5, "n": [5, 6], "size": [15, 30]},
	{"to": 10, "n": [5, 6], "size": [30, 50]},
	{"to": 15, "n": [5, 6], "size": [50, 70]},
	{"to": 99, "n": [5, 6], "size": [70, 100]},
]
## (each floor's lightest folk; a floor not named here has no crowds yet)
const FOLK := {1: "skeleton", 2: "skeleton", 9: "wolf"}
## (how far apart they keep, tiles: a wolf is a long one)
const ROOM := {"skeleton": 0.74, "wolf": 1.1}
## (how many press right up to him; the rest stand a ring further out till there is room)
const FRONT := 9
const SHAPES := ["stream", "ring", "waves"]
const SHARE := 0.3
## (of a plain one's of its kind on the floor: its life, its blow; its pace over theirs)
const LIFE := 0.14
const BLOW := 0.6
const PACE := 1.25
## (how many may be striking at once, and the least time between two blows begun)
const STRIKERS := 6
const GAP := 0.22
const TELLS := 3
## (seconds from one surge of a crowd to the next, if he does not mow it down sooner)
const SURGE := 5.0
## (between one crowd and the next at the least)
const QUIET := 3.5
const WHOLE := 3.0
## (most of a surge down, the next is heard, so long before it comes: a crowd is one fight that swells and falls; the quiet is between crowds)
const BREATH := 0.5
const BODIES := 70
const GOLD := Color("#ffd27a")

var main
var mgr
var map
var crowds: Array = []
## (how many of them stand)
var n := 0
var beat := 0
var clock := 0.0
var _frame := 0
var _strikers := 0
## (how many stand within two tiles of him)
var close := 0
var _next := 0.0
var _told := 0
var _heads := PackedInt32Array()
var _links := PackedInt32Array()
var _who: Array = []
var _ways := {}
var _ways_t := 0.0
var _fell: Array = []
var _resting: Array = []
var _bodies: Array = []
var _cry_t := 0.0
var _cries := 0
var _far := PackedInt32Array()
var _crumb := 1.0
var _quiet := 0.0
var _over := false
## (the shortest way from the floor's start to its boss, tile by tile)
var road := PackedInt32Array()
var _purse := {}
## (for the checks: how many born, felled, the most at once, blows struck)
var seen := {"born": 0, "felled": 0, "most": 0, "blows": 0, "best": 0, "gold": 0, "held": 0}


## (for the checks) How each crowd went.
func told() -> Dictionary:
	var out := seen.duplicate()
	out["crowds"] = crowds.map(func(c): return "%s %d/%d %s %.0fs" % [c["shape"], c["fell"], c["size"], c["state"], float(c.get("took", -1.0))])
	return out


# --- laid with the floor ---

static func lay(main_, monsters, map_, seed: int) -> void:
	var h = new()
	h.main = main_
	h.mgr = monsters
	h.map = map_
	monsters.horde = h
	h._heads.resize(map_.w * map_.h)
	var depth: int = int(map_.depth)
	var kind: String = str(FOLK.get(depth, ""))
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("horde %d %d" % [seed, depth])
	if kind != "" and monsters._defs.has(kind):
		h._plan(depth, kind, rng)
	h._purses(depth)


## Every tile's walk from `from`, in steps; doors, shut or not, gone through.
func _flood(from: Vector2) -> PackedInt32Array:
	var w: int = map.w
	var f := PackedInt32Array()
	f.resize(w * int(map.h))
	f.fill(-1)
	var i0 := int(from.y) * w + int(from.x)
	f[i0] = 0
	var q := PackedInt32Array([i0])
	var k := 0
	while k < q.size():
		var i := q[k]
		k += 1
		for o in [i - 1, i + 1, i - w, i + w]:
			if o >= 0 and o < f.size() and f[o] < 0 and map.walk[o] != 0:
				f[o] = f[i] + 1
				q.append(o)
	return f


func _plan(depth: int, kind: String, rng: RandomNumberGenerator) -> void:
	var boss = null
	for m in mgr.list:
		if m.boss:
			boss = m
			break
	if boss == null:
		return
	_far = _flood(map.start)
	var at := int(boss.world.y) * int(map.w) + int(boss.world.x)
	if _far[at] < 0:
		return
	# (the shortest way, from the boss back)
	var way := PackedInt32Array([at])
	while _far[at] > 0:
		for o in [at - 1, at + 1, at - int(map.w), at + int(map.w)]:
			if _far[o] == _far[at] - 1:
				at = o
				break
		way.append(at)
	way.reverse()
	road = way
	var row: Dictionary = FLOORS.back()
	for r in FLOORS:
		if depth <= int(r["to"]):
			row = r
			break
	var many := rng.randi_range(int(row["n"][0]), int(row["n"][1]))
	var a := 16
	var b := way.size() - 28
	if b - a < many * 8:
		many = maxi(1, (b - a) / 8)
	var last := ""
	for j in many:
		var mid: float = lerpf(a, b, 0.85 if many == 1 else (j + 0.5) / many)
		var span: float = float(b - a) / many * 0.3
		var best := -INF
		var spot := Vector2(way[int(mid)] % int(map.w) + 0.5, way[int(mid)] / int(map.w) + 0.5)
		for k in range(maxi(a, int(mid - span)), mini(b, int(mid + span)) + 1, 2):
			# (not on the way itself, which cuts corners: the most open place a few steps from it, with the fewest of the packs about)
			var on := Vector2(way[k] % int(map.w) + 0.5, way[k] / int(map.w) + 0.5)
			for q in 10:
				var p := on + Vector2(rng.randi_range(-8, 8), rng.randi_range(-8, 8)) * (0.0 if q == 0 else 1.0)
				if not map.walkable(int(p.x), int(p.y)) or absi(_far[int(p.y) * int(map.w) + int(p.x)] - _far[way[k]]) > 14 or q > 0 and not mgr.sees(on, p):
					continue
				var open := _open(p) + rng.randf() * 6.0 - 6.0 * _packs(p)
				for c in crowds:
					if p.distance_to(c["at"]) < 13.0:
						open -= 200.0
				if open > best:
					best = open
					spot = p
		var shapes: Array = SHAPES.filter(func(s): return s != last)
		var shape: String = shapes[rng.randi() % shapes.size()]
		last = shape
		# (they grow along the way: the last two are the biggest)
		var g := clampf((j + 0.6 * rng.randf()) / maxf(1.0, many - 1.0), 0.0, 1.0) if many > 1 else 0.0
		crowds.append({"i": j, "at": spot, "most": roundi(lerpf(float(row["size"][0]), float(row["size"][1]), g)), "size": 0, "shape": shape, "kind": kind,
			"state": "wait", "births": [], "t": 0.0, "alive": 0, "fell": 0, "last": spot, "from": Vector2.ZERO, "ran": false})
		var c: Dictionary = crowds.back()
		c["size"] = roundi(int(c["most"]) * (WHOLE if depth > 1 else 1.0))


## How much open floor lies about a place (of 13 by 13).
func _open(p: Vector2) -> float:
	var c := 0.0
	for y in range(-6, 7):
		for x in range(-6, 7):
			if map.walkable(int(p.x) + x, int(p.y) + y):
				c += 1.0
	# (in the wood, the trees below a place on the screen stand before it: it wants open ground there)
	if map.land != null:
		for k in range(1, 8):
			for x in [-1, 0, 1]:
				if not map.walkable(int(p.x) + k + x, int(p.y) + k - x):
					c -= 9.0
	return c


## How many of the floor's packs lie about a place.
func _packs(p: Vector2) -> int:
	var c := 0
	for m in mgr.list:
		if absf(m.world.x - p.x) < 7.0 and absf(m.world.y - p.y) < 7.0:
			c += 1
	return c


## The packs' share taken, what each of the rabble and each crowd's end is worth.
func _purses(depth: int) -> void:
	var born := 0
	for c in crowds:
		born += int(c["size"])
	if born == 0:
		return
	var sum := 0.0
	var plain := 0
	for m in mgr.list:
		if m.boss:
			continue
		sum += m.xp
		m.xp *= 1.0 - SHARE
		if not m.elite and not m.champion:
			plain += 1
	_crumb = sum * SHARE / born
	main.loot.thin = 1.0 - SHARE
	var k: float = SHARE * plain / crowds.size()
	_purse = {"gold": k * 0.25 * 5.5 * maxi(1, depth), "item": k * 0.04, "orb": k * 0.06}


# --- kept (floor_keep.gd) ---

func done() -> Array:
	return crowds.filter(func(c): return c["state"] == "done").map(func(c): return c["i"])


func put_down(ids: Array) -> void:
	for i in ids:
		if int(i) < crowds.size():
			crowds[int(i)]["state"] = "done"


# --- every frame, before any of them steps (monsters.gd _process) ---

func tick(dt: float) -> void:
	var hero = mgr.hero
	if hero == null or not is_instance_valid(hero):
		return
	clock += dt
	_frame += 1
	beat = _frame % Rabble.EVERY
	_told = 0
	_cry_t -= dt
	if _cry_t <= 0.0:
		_cry_t = 0.22
		_cries = 0
	if not _fell.is_empty():
		_send_flying(hero)
	if not _resting.is_empty():
		for q in _resting:
			var m = q[0]
			mgr.list.erase(m)
			if q[1]:
				m.queue_free()
			else:
				_bodies.append([m, 0.0])
		_resting.clear()
	if beat == 0:
		_sort_out()
		_age(dt * Rabble.EVERY)
	_ways_t -= dt
	if _ways_t <= 0.0:
		_ways_t = 0.25
		_ways.clear()
	# (his fight with the boss is the boss's: no more come, and those that stand run)
	if _frame % 32 == 0 and not _over and _boss_up():
		_over = true
		for m in mgr.list:
			if is_instance_valid(m) and m.rabble and not m.dead:
				m.runs = maxf(m.runs, 3.0)
				if not m.seen:
					gone(m)
		for c in crowds:
			c["births"] = []
	for c in crowds:
		if c["state"] == "wait" and not _over:
			if beat == 1 and hero.alive and clock > _quiet - QUIET + 2.5 and not _busy():
				var d: float = hero.world.distance_to(c["at"])
				if d < 18.0:
					_figure(c["kind"])
				# (come to it; or gone by it, by another side or while the one before was on: it finds him where he is, after a breath)
				if d < 5.5 and (d < 1.5 or mgr.sees(hero.world, c["at"])) or clock > _quiet and _on(hero.world) >= _on(c["at"]) + 2 and _on(hero.world) < road.size() - 12:
					_begin(c, hero)
		elif c["state"] == "on":
			_run(c, dt, hero)


func _boss_up() -> bool:
	for m in mgr.list:
		if is_instance_valid(m) and m.boss and not m.dead and m.state != "sleep" and not m.waits:
			return true
	return false


## One crowd at a time.
func _busy() -> bool:
	for c in crowds:
		if c["state"] == "on":
			return true
	return false


## How far along the floor a place is, steps from its start.
func _on(p: Vector2) -> int:
	return _far[int(p.y) * int(map.w) + int(p.x)]


## Those that stand, by the tiles they stand on; how many are striking.
func _sort_out() -> void:
	_who.clear()
	_heads.fill(-1)
	_strikers = 0
	close = 0
	var w: int = map.w
	var him: Vector2 = mgr.hero.world
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and not m.dead:
			if m.state == "windup":
				_strikers += 1
			if m.state != "rise":
				_who.append(m)
				if m.world.distance_squared_to(him) < 4.0:
					close += 1
	n = _who.size()
	_links.resize(n)
	for k in n:
		var p: Vector2 = _who[k].world
		var i := int(p.y) * w + int(p.x)
		if i >= 0 and i < _heads.size():
			_links[k] = _heads[i]
			_heads[i] = k
	seen["most"] = maxi(int(seen["most"]), n)


func _age(dt: float) -> void:
	if _bodies.is_empty():
		return
	var over: int = _bodies.size() - BODIES
	var keep: Array = []
	for k in _bodies.size():
		var b: Array = _bodies[k]
		if not is_instance_valid(b[0]):
			continue
		b[1] += dt * (4.0 if k < over else 1.0)
		if b[1] > Rabble.LIES:
			b[0].modulate.a = clampf(1.0 - (b[1] - Rabble.LIES) / 1.2, 0.0, 1.0)
		if b[1] > Rabble.LIES + 1.2:
			b[0].queue_free()
		else:
			keep.append(b)
	_bodies = keep


# --- what one of them asks ---

## Whether a sleeper out of sight is let be this frame.
func lets_lie(m) -> bool:
	return not m.seen and (m.id + _frame) % 6 != 0 and m.world.distance_squared_to(mgr.hero.world) > 121.0



## The way to him from where one stands: each tile's worked out once for all of them, a quarter of a second at a time.
func way(at: Vector2) -> Vector2:
	var i := int(at.y) * int(map.w) + int(at.x)
	var to = _ways.get(i)
	if to == null:
		var mid := Vector2(floorf(at.x) + 0.5, floorf(at.y) + 0.5)
		var d: Vector2 = mgr.flow_dir(mid)
		to = mid + Vector2(signf(roundf(d.x * 1.3)), signf(roundf(d.y * 1.3))) if d != Vector2.ZERO else Vector2.INF
		_ways[i] = to
	if to == Vector2.INF:
		return Vector2.ZERO
	return (to - at).normalized()


## How the ones beside it press on it.
func push(m) -> Vector2:
	var out := Vector2.ZERO
	var p: Vector2 = m.world
	var w: int = map.w
	var x := int(p.x)
	var y := int(p.y)
	var need: float = m.room
	for j in range(maxi(0, y - 1) * w, (y + 2) * w, w):
		for i in range(j + x - 1, j + x + 2):
			if i < 0 or i >= _heads.size():
				continue
			var k := _heads[i]
			while k >= 0:
				var o = _who[k]
				k = _links[k]
				if o == m or not is_instance_valid(o):
					continue
				var d: Vector2 = p - o.world
				var l := d.length_squared()
				if l < need * need:
					l = sqrt(l)
					out += (d / l if l > 0.001 else Vector2.from_angle(randf() * TAU)) * (1.0 - l / need)
	return out


func may_strike() -> bool:
	if _strikers >= STRIKERS or clock < _next:
		return false
	_strikers += 1
	_next = clock + GAP
	seen["blows"] = int(seen["blows"]) + 1
	return true


func may_tell() -> bool:
	_told += 1
	return _told <= TELLS


## Whether the ones that hung back come on now: half of them down, or long enough waited.
func pressing(c: Dictionary) -> bool:
	return c.is_empty() or c["births"].is_empty() and (int(c["fell"]) * 2 >= int(c["size"]) or float(c["t"]) > 14.0)


func pace(c: Dictionary) -> float:
	return 0.45 if not c.is_empty() and c["shape"] == "ring" and float(c["t"]) < 2.6 else 1.0


# --- one of them ---

func _figure(kind: String) -> void:
	var d := _plain(kind)
	if d.is_empty():
		return
	if not mgr._figures.has(d["figure"]):
		return
	mgr._figures[d["figure"]].fetch()


func _plain(kind: String) -> Dictionary:
	if not mgr._plain.has(kind):
		var fresh: Dictionary = mgr.fresh_plain(kind)
		if fresh.is_empty():
			return {}
		mgr._plain[kind] = fresh
	return mgr._plain[kind]


## One of `kind` at `at`; `how`: "" on its feet, "ground" up out of it, "wood" out from under the trees to `out`.
func one(kind: String, at: Vector2, c: Dictionary, how := "", out := Vector2.INF) -> Object:
	var d := _plain(kind)
	if d.is_empty():
		return null
	d = d.duplicate()
	mgr._called += 1
	var f: Vector2 = (mgr.hero.world - at).normalized() if mgr.hero.world.distance_to(at) > 0.01 else Vector2(1, 0)
	d.merge({"id": 100000 + mgr._called, "x": at.x, "y": at.y, "fx": f.x, "fy": f.y, "packId": -1, "a1": null, "xp": _crumb}, true)
	if not mgr._figures.has(d["figure"]):
		var drawn: String = mgr.redrawn(d["figure"])
		if drawn != d["figure"] and not mgr._info.has(drawn):
			mgr._info[drawn] = mgr.redrawn_lists(drawn)
		mgr._figures[d["figure"]] = mgr.BakedFigure.new(mgr._figures_dir, drawn, mgr._info)
	var m = Rabble.new()
	m.mgr = mgr
	m.rabble = true
	m.setup(d, mgr._defs[kind], mgr._figures[d["figure"]])
	m.h2 = null
	m._moves = []
	m.max_life = maxf(1.0, roundf(m.max_life * LIFE))
	m.life = m.max_life
	m.dmg_min *= BLOW
	m.dmg_max *= BLOW
	m.speed *= PACE * randf_range(0.88, 1.12)
	m._anim_t = randf()
	m.horde = self
	m.crowd = c
	m.beat = mgr._called % Rabble.EVERY
	m.room = float(ROOM.get(kind, 0.75))
	m.shy = not c.is_empty() and randf() < 0.22
	m.state = "chase"
	m._cd = randf_range(0.2, 0.9)
	m._list = "walk"
	if how == "ground" and m.art.has("crawl"):
		m.rise(m.art.length("crawl"))
		if mgr.fx != null and _told < TELLS:
			_told += 1
			mgr.fx.smoke(at.x, at.y, 0.3, 3)
	elif how == "wood":
		m.state = "rise"
		m.out_of = out
	if main.sight != null and not main.sight.all:
		m.visible = false
		m.seen = false
	mgr.stands.add_child(m)
	mgr.list.append(m)
	seen["born"] = int(seen["born"]) + 1
	if not c.is_empty():
		c["alive"] = int(c["alive"]) + 1
	return m


# --- a crowd ---

func _begin(c: Dictionary, hero) -> void:
	c["state"] = "on"
	c["t"] = 0.0
	c["began"] = clock
	# FIVE SURGES, the fourth the height of it; each a while after the one before, or as soon as he has mown most of that down (`_run`)
	var size: int = c["size"]
	var births: Array = []
	var parts := [0.1, 0.16, 0.2, 0.34, 0.2] if size > 10 else [1.0]
	var t := 0.7
	var k := 0
	for u in parts.size():
		var many: int = size - k if u == parts.size() - 1 else roundi(size * float(parts[u]))
		var gap: float = {"stream": 0.1, "ring": 0.045, "waves": 0.06}[str(c["shape"])] * (0.55 if u == 3 else 1.0)
		for q in many:
			births.append({"t": t + q * gap + randf() * 0.12, "u": u, "side": u % 2 if str(c["shape"]) == "waves" else 0, "a": k * 2.39996})
			k += 1
		t += many * gap + SURGE
	births.sort_custom(func(a, b): return a["t"] < b["t"])
	c["births"] = births
	c["mouths"] = {}
	_heard(c, true)


func _heard(c: Dictionary, first: bool) -> void:
	var bones: bool = str(c["kind"]) == "skeleton"
	if first:
		mgr.sfx.play("f4_bones" if bones else "wolf_aggro", 0.0)
		mgr.after(0.35, func() -> void: mgr.sfx.play("bones_aggro" if bones else "wolf_aggro", -1.0))
	else:
		mgr.sfx.play("bones_aggro" if bones else "wolf_aggro", -2.0)


func _run(c: Dictionary, dt: float, hero) -> void:
	c["t"] = float(c["t"]) + dt
	var births: Array = c["births"]
	var made := 0
	# (most of the last surge down: the next comes sooner, after a breath)
	if beat == 3 and not births.is_empty() and float(births[0]["t"]) > float(c["t"]) + BREATH and int(c["alive"]) <= maxi(2, int(c["most"]) * 3 / 10):
		var on: float = float(births[0]["t"]) - float(c["t"]) - BREATH
		for b in births:
			b["t"] = float(b["t"]) - on
	while not births.is_empty() and float(births[0]["t"]) <= float(c["t"]) and made < 3 and int(c["alive"]) < int(c["most"]) and hero.alive:
		var b: Dictionary = births.pop_front()
		made += 1
		if int(b["u"]) > int(c.get("surge", 0)):
			c["surge"] = int(b["u"])
			_heard(c, false)
		if not _bear(c, b, hero):
			# (nowhere to come from just now: a moment later)
			b["t"] = float(c["t"]) + 0.5
			b["tries"] = int(b.get("tries", 0)) + 1
			if int(b["tries"]) < 12:
				births.append(b)
	if beat == 2 and births.is_empty():
		_last_of(c, hero)


## One born where its crowd's shape has it.
func _bear(c: Dictionary, b: Dictionary, hero) -> bool:
	var wood: bool = map.land != null
	var bone: bool = str(c["kind"]) == "skeleton"
	if str(c["shape"]) == "ring":
		for k in 7:
			var a: float = float(b.get("a", 0.0)) + k * 0.7
			if wood:
				# (from below, on the screen, the trees would hide them till they are at him: few come from there)
				if k < 5 and sin(a) + cos(a) > 0.6:
					a += PI
				var e := _edge(hero.world, a, 3.8, 11.0)
				if not e.is_empty():
					return one(c["kind"], e[0], c, "wood", e[1]) != null
			elif bone:
				var p: Vector2 = hero.world + Vector2.from_angle(a) * randf_range(3.8, 6.4)
				if mgr.clear(p.x, p.y, 0.3) and mgr.sees(hero.world, p):
					return one(c["kind"], p, c, "ground") != null
	var side: int = b["side"]
	if wood:
		# (a stream or a wave out of the wood: all from one side of the clearing)
		if not c["mouths"].has(side):
			c["mouths"][side] = _side(c, side, hero)
		for k in 6:
			var e := _edge(hero.world, float(c["mouths"][side]) + randf_range(-1.0, 1.0) * (0.2 + 0.12 * k) * (1.0 if str(c["shape"]) == "stream" else 2.6), 4.2, 13.0)
			if not e.is_empty():
				return one(c["kind"], e[0], c, "wood", e[1]) != null
		# (none there: out from under any trees about, however far, the nearest first)
		for hi in [13.0, 19.0]:
			for k in 16:
				var e := _edge(hero.world, float(c["mouths"][side]) + (k + randf()) * TAU / 16.0, 3.6, hi)
				if not e.is_empty():
					return one(c["kind"], e[0], c, "wood", e[1]) != null
	var m = c["mouths"].get(side) if not wood else null
	if m == null or mgr.sees(hero.world, m) or hero.world.distance_to(m) < 4.0:
		m = mouth(c, side, hero)
		if m == null:
			return false
		if not wood:
			c["mouths"][side] = m
	var p: Vector2 = m + Vector2(randf_range(-0.6, 0.6), randf_range(-0.6, 0.6))
	if not mgr.clear(p.x, p.y, 0.25):
		p = m
	return one(c["kind"], p, c) != null


## A place on the floor's own ways he does not see, 7 to 17 steps from him: for the first side the way on to the boss, for the second the
## one furthest round from that.
func mouth(c: Dictionary, side: int, hero):
	var f: PackedInt32Array = mgr._flow
	var w: int = map.w
	var best = null
	var bv := -INF
	var first = c["mouths"].get(1 - side)
	var hx := int(hero.world.x)
	var hy := int(hero.world.y)
	for k in 260:
		var x := hx + randi_range(-13, 13)
		var y := hy + randi_range(-13, 13)
		if x < 1 or y < 1 or x >= w - 1 or y >= int(map.h) - 1:
			continue
		var i := y * w + x
		var d := f[i] if i < f.size() else -1
		if d < 70 or d > 170:
			continue
		var p := Vector2(x + 0.5, y + 0.5)
		if hero.world.distance_to(p) < 4.5 or not mgr.clear(p.x, p.y, 0.3) or mgr.sees(hero.world, p):
			continue
		var v: float = -absf(d - 105) * 0.03
		if side == 0 and _far.size() == f.size():
			v += clampf((_far[i] - _far[hy * w + hx]) * 0.15, -2.0, 2.0)
		elif first is Vector2:
			v -= 2.0 * (p - hero.world).normalized().dot((first - hero.world).normalized())
		if v > bv:
			bv = v
			best = p
	return best


## Which way round a side of the clearing is, for one and then for the other.
func _side(c: Dictionary, side: int, hero) -> float:
	if side == 1 and c["mouths"].get(0) is float:
		# (across from the first, but not from below)
		var a := float(c["mouths"][0]) + PI
		return a if sin(a) + cos(a) < 0.5 else float(c["mouths"][0]) + PI / 2.0 * (1.0 if sin(a + 1.0) + cos(a + 1.0) > sin(a - 1.0) + cos(a - 1.0) else -1.0)
	var best := 0.0
	var bv := -INF
	for k in 16:
		var a := k * TAU / 16.0 + randf() * 0.3
		var e := _edge(hero.world, a, 4.2, 13.0)
		if e.is_empty():
			continue
		var v: float = randf() - absf(hero.world.distance_to(e[1]) - 6.5) * 0.25 - 1.5 * maxf(0.0, sin(a) + cos(a))
		if v > bv:
			bv = v
			best = a
	return best


## The clearing's edge from `at` along `a`: [under the trees, just out from under them], or nothing within `lo` to `hi` tiles.
func _edge(at: Vector2, a: float, lo: float, hi: float) -> Array:
	var d := Vector2.from_angle(a)
	var s := 0.5
	while s < hi:
		var p := at + d * s
		if not map.walkable(floori(p.x), floori(p.y)):
			var out := at + d * (s - 0.7)
			if s - 0.7 < lo or not mgr.clear(out.x, out.y, 0.25):
				return []
			return [at + d * (s + 0.9), out]
		s += 0.25
	return []


## The end of a crowd: the last few of a big one may run; the last down, it pays.
func _last_of(c: Dictionary, hero) -> void:
	var left := 0
	var stand: Array = []
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and not m.dead and is_same(m.crowd, c):
			if m.runs == 0.0:
				left += 1
				stand.append(m)
			# (he has gone and left them)
			if m.world.distance_to(hero.world) > 27.0 and not m.seen:
				gone(m)
	if left == 0:
		_end(c, hero)
	elif not c["ran"] and int(c["size"]) >= 12 and left <= maxi(2, int(c["size"]) / 9):
		c["ran"] = true
		for m in stand:
			if randf() < 0.65 and m.state != "windup":
				m.runs = 4.0


func _end(c: Dictionary, _hero) -> void:
	c["state"] = "done"
	c["took"] = clock - float(c["began"])
	_quiet = clock + QUIET
	var L = main.loot
	if int(c["fell"]) * 2 < int(c["size"]) or _purse.is_empty():
		return
	var at: Vector2 = c["last"]
	if not map.walkable(floori(at.x), floori(at.y)):
		at = _hero.world
	var k: float = float(c["size"]) * crowds.size() / maxf(1.0, _whole())
	var gold := maxi(4, roundi(float(_purse["gold"]) * k))
	seen["gold"] = int(seen["gold"]) + gold
	var piles := clampi(4 + int(c["size"]) / 6, 5, 11)
	for i in piles:
		L._gold(at, maxi(1, gold / piles))
	mgr.sfx.play("coin", 0.0)
	mgr.sfx.play("chest", -4.0)
	if int(c["i"]) % 2 == 0 and L.potions < L.POTIONS:
		L.potions += 1
		L.say("A flask fills", Color(0.86, 0.3, 0.36))
	if randf() < float(_purse["item"]) * k:
		L._item(at, 0)
	if randf() < float(_purse["orb"]) * k:
		L._orb(at)


func _whole() -> float:
	var s := 0.0
	for c in crowds:
		s += float(c["size"])
	return s


## (loot.gd on_kill) What one of them is worth as it falls: a crumb of experience, his life on a kill.
func pay(m) -> void:
	main.loot.gain_xp(m.xp * main.loot.kill_xp_scale())
	mgr.hero.heal_flat(mgr.hero.stats["life_on_kill"])


# --- how they fall ---

## One is down (rabble.gd _die), the frame's others with it: which way each flies is settled once all of them are known.
func fell(m, was: Vector2) -> void:
	_fell.append([m, was])
	seen["felled"] = int(seen["felled"]) + 1
	if not m.crowd.is_empty():
		m.crowd["alive"] = int(m.crowd["alive"]) - 1
		m.crowd["fell"] = int(m.crowd["fell"]) + 1
		m.crowd["last"] = was


func gone(m) -> void:
	if m.dead:
		return
	m.dead = true
	m.hide()
	if not m.crowd.is_empty():
		m.crowd["alive"] = int(m.crowd["alive"]) - 1
	_resting.append([m, true])


func rest(m, away: bool) -> void:
	_resting.append([m, away])


## THE WAY OF THE BLOW: a sweep round him throws them out from him and on the way he struck; one that landed far off (a blast, a rain) throws
## them out from its middle, and on away from him. Their falls begin one after another across the sweep, within four frames; many at once
## fly further. What burned or bled one to death lets it drop where it stands.
func _send_flying(hero) -> void:
	var from: Vector2 = hero.world
	var mid := Vector2.ZERO
	var hard: Array = []
	for q in _fell:
		var m = q[0]
		if not is_instance_valid(m):
			continue
		if m.struck_t > 0.12:
			m.fling(Vector2.ZERO, 0.05, 0.0, randf() * 0.1)
			continue
		hard.append(q)
		mid += q[1]
	_fell.clear()
	var c := hard.size()
	if c == 0:
		return
	mid /= c
	seen["best"] = maxi(int(seen["best"]), c)
	var off := mid - from
	var blast: bool = off.length() > 2.6
	var on: Vector2 = off.normalized() if blast else hero.face
	var root: Vector2 = mid - on * 0.8 if blast else from
	var order: Array = []
	for q in hard:
		order.append([on.angle_to((q[1] as Vector2) - root), q])
	order.sort_custom(func(a, b): return a[0] < b[0])
	for k in c:
		var q: Array = order[k][1]
		var out: Vector2 = q[1] - root
		var l := out.length()
		var way: Vector2 = ((out / l if l > 0.05 else on) * 0.75 + on * 0.5).rotated(randf_range(-0.22, 0.22)).normalized()
		var far := clampf(1.9 + 0.2 * c + randf_range(-0.5, 1.0) - l * 0.12, 1.4, 5.4)
		var dur := 0.3 + far * 0.05
		q[0].fling(way * far / dur, dur, 7.0 + far * 4.2 + randf() * 7.0, float(k) / c * 0.09 + randf() * 0.035)
	var fx = mgr.fx
	if fx != null:
		if c >= 4:
			fx.kick(minf(1.2 + c * 0.32, 6.5))
		if c >= 6:
			fx.hold(minf(0.02 + c * 0.005, 0.1))
	_cry(str(hard[0][0].kind), c)


## One cry for many: three in a quarter of a second at the most, and under a great blow the crash of it.
func _cry(kind: String, c: int) -> void:
	var bones := kind == "skeleton"
	for k in mini(3 if c > 3 else 1, 3 - _cries):
		_cries += 1
		var name := "bones_death" if bones else "wolf_death"
		if k == 0:
			mgr.sfx.play(name, -5.0)
		else:
			mgr.after(0.05 * k, func() -> void: mgr.sfx.play(name, -7.0))
	if c >= 4:
		mgr.sfx.play("break_bone" if bones else "monster_die", -2.0)
	if c >= 8:
		mgr.sfx.play("explode", -5.0)


## A body flying the way `v` into those that stand: they are bowled back.
func bowl(m, v: Vector2) -> int:
	var hit := 0
	var w: int = map.w
	var i := int(m.world.y) * w + int(m.world.x)
	if i < 0 or i >= _heads.size():
		return 0
	var k := _heads[i]
	while k >= 0 and hit < 2:
		var o = _who[k]
		k = _links[k]
		if not is_instance_valid(o) or o.dead or not o.thrown.is_empty():
			continue
		hit += 1
		o.break_off()
		o.thrown = {"vx": v.x * 0.6, "vy": v.y * 0.6, "t": 0.16}
		o.stagger_t = maxf(o.stagger_t, 0.35)
	return hit


func thud(at: Vector2) -> void:
	if mgr.fx != null and _told < TELLS:
		_told += 1
		mgr.fx.smoke(at.x, at.y, 0.25, 2)
