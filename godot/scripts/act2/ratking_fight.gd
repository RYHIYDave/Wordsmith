## THE RAT KING'S NEW FIGHT (floor 12; `RATKING_FIGHT`, off: `--ratkingfight=1`). In place of act2/ratking.gd's moves while it is on; its sluices' clock and lanes stay.
## Drawn first: docs/audit/2026-12-24/ratking/rat_king_pile.jpg, the owner's yes of 24 Dec 2026. A HEAVING HEAP OF RATS, every tail tied into one
## knot, the little king on top. EVERYTHING HE DOES COSTS HIM RATS, AND THEY RUN HOME (act2/ratking_heap.gd: they are fifty single rats, in the game too):
##   HE WALKS by rolling over himself.
##   THE STRING (`string`), his everyday blow, about half of all he does: six of them, tied tail to tail, run out behind him and swing once round, low, teeth first. The
##     side they came from, next to the hero, is THIN after it: struck from there he takes more.
##   FLUNG RATS (`shake`), for whoever keeps his distance: he shakes himself, they fly, land, run home; till then he is bare.
##   THE ROLL (`roll`): one wheel of rats, off a wall, at the hero again, into a second wall: there he lies open. A track of rats behind him.
##   At half his size: THE RIVER (`river`): round the hero, closer and closer, one gap that travels; the little king runs in it: strike HIM and they all tumble.
##     THE TOWER (`tower`): they climb one another, lean, and fall along their own shadow.
##   THREE WAYS AT ONCE (`star`): after a tower that missed, or when the water struck him: they tear apart, the knot hangs bare: there every blow counts double. Then they
##     snap back, and that is a blow for whoever stands near.
##   THE SLUICES are the hall's: a flood that runs over him washes a third of him down the drain, till they are back out of the pipes (`_washed`).
##   HIS END (`died`): they let go of one another and run for the pipes; the jars stay, shining; the little king looks about him, and goes, dragging his crown.
extends "res://scripts/act2/ratking.gd"

static var RATKING_FIGHT: bool = preload("res://scripts/late_flags.gd").of("act2/ratking_fight", "RATKING_FIGHT", false)
## (the flood's front, tiles a second: slower than the old one, so that it is seen to come: act2/ratking.gd front)
const Water := preload("res://scripts/act2/ratking_water.gd")
const Sounds := preload("res://scripts/act2/ratking_sounds.gd")
const FRONT := 15.0
const RUNS := 4.0

const Heap := preload("res://scripts/act2/ratking_heap.gd")

const GAIT2 := {"pace": 1.9, "cycle": 0.4, "setOff": 0.15, "halt": 0.1, "stopAt": 3.3, "slack": 0.7, "trueBack": true}
const PACE := [2.7, 3.2, 4.6]
## (how big round he is, at each size; as he rolls over whoever is there, nobody holds him off)
const BODY := [2.9, 2.4, 2.1]
## (a great move never comes again within so long, seconds)
const AGAIN2 := 14.0
## What each blow is of his roll of harm.
const HITS := {"string": 0.62, "fly": 0.3, "roll": 0.85, "snap": 0.75, "tower": 0.9, "bite": 0.2, "close": 0.6}
## What his weak moments make of the hero's.
const WEAK := {"thin": 1.5, "bare": 1.35, "open": 1.6, "knot": 2.0, "king": 1.6, "tumbled": 1.6}

const STRING := {"out": 0.66, "round": 0.95, "after": 0.3, "near": 1.6, "reach": [6.4, 5.6, 4.8], "n": [6, 5, 4], "thin": 2.2}
const SHAKE := {"shakes": 0.6, "n": [8, 6, 5], "each": 0.075, "pace": 11.5, "r": 0.62, "from": 3.6, "far": 11.0, "bare": 2.3}
const ROLL := {"curl": 1.0, "lock": 0.78, "pace": 11.5, "half": [1.75, 1.5, 1.3], "body": 1.35, "most": 15.0, "turn": 0.42, "open": 2.1}
const TOWER := {"climb": 1.15, "lock": 0.95, "leans": 0.5, "falls": 0.3, "lies": 0.6, "half": [1.15, 1.05, 0.95]}
const STAR := {"tears": 0.45, "holds": 2.5, "snap": 0.24, "r": 3.0, "blow": 4.2, "reach": 3.6}
const RIVER := {"pours": 1.0, "from": 4.9, "to": 1.75, "closes": 3.8, "half": 0.62, "w": 1.25, "follows": 1.3, "every": 0.38, "tumble": 2.4}
const WASH := {"gone": 8.0, "again": 6.0}

var move := ""
var t := 0.0
var t0 := 0.0
var K := {}
var clock := 0.0
var rest := 0.8
var since := {}
var strings := 0
var heap = null
var size := 0
var water = null
var snd = null
## (his blows as they are seen from far off, before they fall: act2/ratking_signs.gd; where the flung ones come down)
var signs = null
var lands: Array = []
var _pours := false
var _pair := -1
## (for the checks: these two gates and no others)
var only: Array = []
var _washed := 0.0
var _wash_at := -99.0
var _weak := ""
var _falls := 0.5
var _weak_t := 0.0
var _hero_was := Vector2.ZERO
var _vel := Vector2.ZERO
var _mw := Vector2.ZERO
## (for the checks: per move [how often begun, how often it hit the hero])
var told := {}
var diary: Array = []
var _hit_now := {}


static func on() -> bool:
	return RATKING_FIGHT


func gait() -> Dictionary:
	return GAIT2


func acts() -> Array:
	return []


func begun(m) -> void:
	super(m)
	preload("res://scripts/act2/rk_paint.gd").told_by_water = true
	front = FRONT
	runs = RUNS
	# (over his end nothing goes up out of the hall's jars: act2/ratking_dusk.gd)
	voices_at = 10.6
	voices_painted = true
	m.r = BODY[0]
	m.speed = GAIT2["pace"]
	m.set_meta("own_ring", true)


func own_ring() -> bool:
	return true


func flash_k(_m) -> float:
	return 0.0


func most_k() -> float:
	return 0.29


func reachable(_m) -> bool:
	return true


func fast_now() -> bool:
	return false


func head_now() -> float:
	return float([104.0, 82.0, 66.0][size]) if move != "river" else 52.0


## (he is no picture of his own)
func shown(m) -> Dictionary:
	if heap == null and m.mgr != null and m.mgr.get("stands") != null and m.is_inside_tree():
		_first(m)
	return {"hide": true}


## His entrance (boss_cines/ratking.gd): the heap made, and all of it still in the wall.
func comes_out(m) -> void:
	if heap == null:
		_first(m)
	heap.at = m.world
	heap.yaw = PI / 4.0
	heap.waits_in_the_wall()


## His heap, made as his hall is; empty (`seen` off) while his entrance is still to come.
func _first(m) -> void:
	Heap.load_all()
	heap = Heap.new()
	heap.name = "heap"
	heap.m = m
	heap.hero = m.mgr.hero
	heap.look = m.mgr.main.get("look") if m.mgr.main != null else null
	m.mgr.perils.add_child(heap)
	heap.make(m.mgr.stands, heap, m.world, m.face.angle())
	heap.settle()
	for r in heap.rats:
		r.pos = heap._to_world(heap.seat(r.slot, heap.rats.size())["p"])
	heap.king.pos = heap.knot_seat() + Vector3(0, 0, 0.8)
	m.set_meta("heap", heap)
	water = Water.new()
	water.m = m
	water.hero = m.mgr.hero
	water.heap = heap
	heap.add_child(water)
	water.make(m.mgr.stands)
	heap.water = water
	snd = Sounds.new()
	snd.sfx = m.mgr.sfx
	heap.add_child(snd)
	signs = preload("res://scripts/boss_signs.gd").begin("res://scripts/act2/ratking_signs.gd", m, self)
	var H = heap
	m.tree_exiting.connect(func() -> void:
		if is_instance_valid(H) and not H.has_meta("outlives"):
			H.queue_free())


func tick(_m, _dt: float, _dist: float, _hero) -> bool:
	return false


# --- his clock ---

func step(m, dt: float, hero) -> void:
	if heap == null:
		_first(m)
	clock += dt
	if since.is_empty():
		snd.lay()
		since = {"roll": clock - AGAIN2 + 6.0, "shake": clock - AGAIN2 + 2.0, "river": clock - AGAIN2, "tower": clock - 16.0}
	_vel = _vel.lerp((hero.world - _hero_was) / maxf(dt, 0.001) if _hero_was != Vector2.ZERO and hero.world.distance_to(_hero_was) < 0.6 else Vector2.ZERO, 0.25)
	_hero_was = hero.world
	# (the sluices, on the hall's own clock)
	super.tick(m, dt, 0.0, hero)
	_water(m, dt)
	_sizes(m)
	if _weak_t > 0.0:
		_weak_t -= dt
		if _weak_t <= 0.0:
			_strong()
	if move == "":
		var before: Vector2 = m.world
		# (his own pace, whatever boss_fear.gd made of it for the one he was)
		m.speed = float(PACE[size]) / float(Fear.val("ratking", "pace", 1.0))
		super(m, dt, hero)
		var went: Vector2 = m.world - before
		heap.gone_by += went.length()
		if mode in ["walk", "setOff"] and went.length() > 0.001:
			heap.become("walk")
			snd.scurry()
			# (now and then one falls off behind him, rolls over, and runs to catch up)
			_falls -= dt
			if _falls <= 0.0:
				_falls = randf_range(0.7, 1.3)
				var b := went.normalized()
				var last: Array = heap.nearest(Vector3(m.world.x - b.x * 1.6, m.world.y - b.y * 1.6, 1.5), 4)
				if not last.is_empty():
					var r = last.pick_random()
					heap.send(r, _flung_home(m, r, -b * randf_range(0.5, 1.1) + b.orthogonal() * randf_range(-1.1, 1.1), 0.25, 0.3))
		elif mode == "stand" and gt > 0.12:
			heap.become("pile")
		_faces(_open_way(m.face.angle()) if heap.form == "pile" else m.face.angle(), dt, 3.2 if heap.form == "pile" else 5.0)
		rest -= dt
		if rest <= 0.0 and hero.alive and m.sees_hero(hero) and mode != "setOff":
			_next(m, hero)
	else:
		m.state = "act"
		t0 = t
		t += dt
		call("_" + move, m, dt, hero)
	m.r = float(BODY[size]) if not (move == "roll" and K.has("on")) and not move in ["river", "away"] else (0.6 if move == "river" else 0.2)
	if move == "star" and t > float(STAR["tears"]) * 0.5:
		# (torn apart there is room at the knot)
		m.r = 1.3
	if water != null and is_instance_valid(water):
		water.tell(dt)
	heap.at = m.world if move != "river" else K.get("home", m.world)
	heap.size = size


## The side where he is parted, towards the hero, but never away from who looks on: the knot is to be seen.
static func _open_way(a: float) -> float:
	return PI / 4.0 + clampf(angle_difference(PI / 4.0, a) * 0.55, -0.85, 0.85)


func _faces(a: float, dt: float, rate: float) -> void:
	heap.yaw += clampf(angle_difference(heap.yaw, a), -rate * dt, rate * dt)


func at(when: float) -> bool:
	return t0 < when and t >= when


func go(m, next: String, more := {}) -> void:
	move = next
	t = 0.0
	t0 = 0.0
	K = more
	if next != "":
		_hit_now = {"id": next, "hit": false}
		var T: Array = told.get(next, [0, 0])
		T[0] += 1
		told[next] = T
		diary.append([snappedf(clock, 0.01), next])
		m.mgr.used["rk_" + next] = m.mgr.used.get("rk_" + next, 0) + 1
	else:
		m.state = "chase"
		act = null
		_to("stand")


func settle(m, wait: float) -> void:
	go(m, "")
	heap.become("pile")
	if _cramped(m):
		wait = 0.05
	rest = wait * randf_range(0.8, 1.25) * [1.0, 0.85, 0.65][size]


func _weaken(what: String, secs: float) -> void:
	_weak = what
	_weak_t = secs


func _strong() -> void:
	_weak = ""
	_weak_t = 0.0
	heap.bare = 0.0
	if move != "string":
		heap.thin = 0.0


## HE WILL NOT BE PUSHED INTO A CORNER: with a wall at his back he pours past the hero, over himself, to the middle of his hall. It strikes nobody.
const STOOD := 4.5
const AWAY := {"pace": 7.5, "most": 1.5, "every": 2.5}


func _middle(m) -> Vector2:
	var c := cistern_of(m)
	return Vector2(c["x"], c["y"])


func _cramped(m) -> bool:
	return m.world.distance_to(_middle(m)) > 3.0 and not _room(m, m.world, 3.4, 12)


func _away(m, dt: float, hero) -> void:
	if not K.has("to"):
		var c := _middle(m)
		var side: Vector2 = (c - m.world).normalized().orthogonal()
		K["to"] = c + side * randf_range(-1.5, 1.5)
		# (round whom he passes, not through them)
		K["by"] = 1.0 if side.dot(hero.world - m.world) < 0.0 else -1.0
		heap.become("walk")
		snd.hear("rush", 0.9)
	var to: Vector2 = K["to"] - m.world
	var way := to.normalized()
	var h: Vector2 = hero.world - m.world
	if h.length() < 3.6 and h.dot(way) > 0.0:
		way = (way + way.orthogonal() * float(K["by"]) * 0.9).normalized()
	var by: float = float(AWAY["pace"]) * dt * smooth(minf(1.0, t / 0.15))
	for turn in [0.0, 0.5, -0.5, 1.0, -1.0]:
		var next: Vector2 = m.world + way.rotated(turn) * by
		if m.mgr.clear(next.x, next.y, 0.6):
			heap.gone_by += m.world.distance_to(next)
			m.world = next
			break
	m.face = way
	_faces(way.angle(), dt, 12.0)
	if to.length() < 0.8 or t > float(AWAY["most"]):
		m.face = (hero.world - m.world).normalized()
		settle(m, 0.25)


## SMALL, HE IS CORNERED, AND QUICK: he will not stand for it; round the hero in a rush, to another side, a string or two on the way of it.
const DART := {"pace": 8.0, "for": 0.75, "r": 3.6}


func _dart(m, dt: float, hero) -> void:
	if not K.has("w"):
		K["w"] = 1.0 if randf() < 0.5 else -1.0
		heap.become("walk")
		snd.hear("rush", 0.9)
	var o: Vector2 = m.world - hero.world
	var d := o.length()
	var way: Vector2 = o.normalized().rotated(float(K["w"]) * PI / 2.0) + o.normalized() * clampf(float(DART["r"]) - d, -0.8, 0.8)
	way = way.normalized()
	var next: Vector2 = m.world + way * float(DART["pace"]) * dt * smooth(minf(1.0, t / 0.12)) * smooth(minf(1.0, (float(DART["for"]) - t) / 0.15))
	if m.mgr.clear(next.x, next.y, 1.0):
		heap.gone_by += m.world.distance_to(next)
		m.world = next
	elif not K.has("back"):
		K["back"] = true
		K["w"] = -float(K["w"])
	m.face = way
	_faces(way.angle(), dt, 12.0)
	if t >= float(DART["for"]):
		m.face = (hero.world - m.world).normalized()
		settle(m, 0.12)


## What he does next: the string about as often as all the rest; no great one twice within AGAIN2.
func _next(m, hero) -> void:
	var d: float = hero.world.distance_to(m.world)
	# (WHO STANDS before him, not a step for STOOD seconds, is not run from and not ringed about: his string, again and again, till he moves)
	if hero.stood_for() > STOOD and d <= float(STRING["reach"][size]) - 0.2:
		strings += 1
		go(m, "string")
		return
	if clock - float(since.get("away", -9.0)) > float(AWAY["every"]) and _cramped(m):
		since["away"] = clock
		go(m, "away")
		return
	if size == 2 and clock - float(since.get("dart", -9.0)) > 2.6 and d < 6.5:
		since["dart"] = clock
		go(m, "dart")
		return
	var ready: Array = []
	for g in (["roll", "shake"] if size == 0 else ["roll", "shake", "river", "tower"]):
		# (who keeps out of his string's reach is thrown at the sooner)
		if clock - float(since[g]) < AGAIN2 * [1.0, 0.85, 0.7][size] * (0.55 if g == "shake" and d > float(STRING["reach"][size]) else 1.0):
			continue
		# (the tower, and what comes of it, more seldom: once in twenty seconds)
		if g == "tower" and clock - float(since[g]) < 20.0:
			continue
		if g == "shake" and d < float(SHAKE["from"]):
			continue
		if g == "roll" and clear_for(m, m.world, (hero.world - m.world) / maxf(d, 0.01), 1.3, 4.0) < 3.6:
			continue
		if g == "tower" and d > float(Heap.HIGH[size]) - 0.4:
			continue
		if g == "river" and not _room(m, hero.world, 3.0):
			continue
		ready.append(g)
	if d > 6.2 and ready.has("shake"):
		ready = ["shake"]
	if not ready.is_empty() and (strings >= 1 or d > float(STRING["reach"][size])):
		# (whichever has been longest away)
		ready.sort_custom(func(a, b): return float(since[a]) < float(since[b]))
		var g: String = ready[0]
		since[g] = clock
		strings = 0
		go(m, g)
		return
	if d <= float(STRING["reach"][size]) - 0.2:
		strings += 1
		go(m, "string")


func _room(m, p: Vector2, r: float, want := 9) -> bool:
	var free := 0
	for i in 12:
		if m.mgr.clear(p.x + cos(i * TAU / 12.0) * r, p.y + sin(i * TAU / 12.0) * r, 0.3):
			free += 1
	return free >= want


## One of his blows lands. `what`: HITS.
func strike(m, hero, what: String, from: Vector2, push := 0.0) -> bool:
	if not finds(hero):
		return false
	m.fear_move = what
	var before: float = hero.life + hero.barrier
	hero.hurt_by(m._roll() * float(HITS[what]), m.element(), m.words, m.half_of(), m, from)
	m.fear_move = ""
	if push > 0.0:
		knock(hero, from, push)
	if hero.life + hero.barrier < before - 0.5:
		var id: String = {"fly": "shake", "snap": "star", "bite": "river", "close": "river"}.get(what, what)
		if id == _hit_now.get("id", ""):
			if _hit_now["hit"]:
				return true
			_hit_now["hit"] = true
		var T: Array = told.get(id, [0, 0])
		T[1] += 1
		told[id] = T
	return true


func _heavy(m, hero, kick: float, his := "") -> void:
	m.mgr.fx.hold_for(0.07)
	hero.kick(kick)
	if his != "":
		snd.hear(his)


# --- WHAT THE HERO DOES TO HIM ---

## (monster.gd _take) What a blow of the hero's comes to on him.
func weighs(m, dmg: float, skill: int, over_time: bool) -> float:
	var hero = m.mgr.hero
	if over_time or hero == null or heap == null:
		return dmg
	heap.struck((hero.world - m.world).normalized())
	if skill < 0:
		return dmg
	match _weak:
		"thin":
			var a: float = (hero.world - m.world).angle()
			return dmg * float(WEAK["thin"]) if absf(angle_difference(a, heap.thin_a)) < 0.95 else dmg
		"knot":
			if hero.world.distance_to(m.world) <= float(STAR["reach"]) or skill >= 0:
				heap.knot_kick = 1.0
				return dmg * float(WEAK["knot"])
		"bare", "open", "tumbled":
			return dmg * float(WEAK[_weak])
	if move == "river" and not K.has("down") and t > float(RIVER["pours"]):
		_tumble(m, hero)
		return dmg * float(WEAK["king"])
	return dmg


func hurt_voice(_m, _dmg: float, _crit: bool) -> void:
	if snd != null:
		snd.struck()


# --- HIS SIZE, AND THE WATER ---

## The four ways it can take, gate by gate: the two upper ones bend into the pool, the third goes out by the hall's own way, the last down the drain in the floor.
const WAYS := {
	0: {"c": [-9.67, -8.9, -8.6, -8.4], "h": [1.15, 2.15, 2.25, 1.9], "end": 15.6},
	1: {"c": [-4.83, -3.3, -6.6, -8.4], "h": [1.15, 2.35, 2.35, 2.0], "end": 15.6},
	3: {"c": [4.83, 2.9, 1.0, 0.2], "h": [1.15, 2.35, 2.45, 2.2], "end": 23.6},
	4: {"c": [9.67, 8.2, 7.45, 7.4], "h": [1.15, 2.25, 2.0, 0.6], "end": 17.8},
}
const PAIRS := [[0, 3], [1, 4], [1, 3], [0, 4]]


## Two of them, one above and one below, never the same two as last time; the second a little after the first.
func rivers_now(_m) -> Array:
	var next := randi() % PAIRS.size()
	if next == _pair:
		next = (next + 1 + randi() % 3) % PAIRS.size()
	_pair = next
	var two: Array = PAIRS[next].duplicate()
	if randf() < 0.5:
		two.reverse()
	if not only.is_empty():
		two = only
	var out: Array = []
	for i in 2:
		var r: Dictionary = (WAYS[two[i]] as Dictionary).duplicate()
		r["gate"] = two[i]
		r["late"] = 0.8 * i
		r["seed"] = float(randi() % 60) + 1.0
		out.append(r)
	return out

func _sizes(m) -> void:
	var share: float = m.life / m.max_life
	var by_life := 0 if share > 2.0 / 3.0 else (1 if share > 1.0 / 3.0 else 2)
	var want := mini(2, by_life + (1 if _washed > 0.0 else 0))
	if want == size or move in ["roll", "tower", "river", "star", "string"]:
		return
	var n: int = Heap.MANY[want]
	size = want
	heap.size = want
	var now: Array = heap.rats.filter(func(r): return not r.gone and not r.has_meta("washed"))
	if now.size() > n:
		# (so many are gone for good: they let go and run for the pipes)
		snd.hear("end_run", 0.45, 1.8)
		var off: Array = now.filter(func(r): return r.role == null)
		off.shuffle()
		for r in off.slice(0, now.size() - n):
			heap.send(r, _flees(m, r))
	heap.settle()


## Out along the floor, and away through the nearest crack.
func _flees(m, r, wait := -1.0) -> Callable:
	var from: Vector2 = Vector2(r.pos.x, r.pos.y)
	var a: float = (from - m.world).angle() + randf_range(-0.5, 0.5)
	var w := randf() * 0.5 if wait < 0.0 else wait
	var pace := randf_range(5.0, 7.5)
	var z0: float = r.pos.z
	var far := randf_range(7.0, 11.0)
	return func(rat, rt: float, _dt: float) -> Dictionary:
		var u := maxf(0.0, rt - w)
		if u * pace > far:
			rat.gone = true
			return {}
		var p: Vector2 = from + Vector2(cos(a + 0.25 * sin(u * 3.0)), sin(a + 0.25 * sin(u * 3.0))) * u * pace
		if u > 0.0 and not m.mgr.map.open_at(floori(p.x), floori(p.y)):
			rat.gone = true
			return {}
		var f := Vector3(cos(a), sin(a), 0)
		return {"p": Vector3(p.x, p.y, maxf(0.24, z0 - 9.0 * u * u)), "f": f, "u": Vector3(0, 0, 1), "pose": "r", "k": 20.0, "tied": false}


## A flood that runs over him takes a third of him along, down its lane and away; they come back out of the pipes, by and by.
func _water(m, dt: float) -> void:
	# (heard 0.3 s before it breaks out)
	var pours := false
	for p in m.mgr.perils.list:
		pours = pours or p.get("a1", "") == "ratking:sluice" and float(p["t"]) >= float(SLUICES["burst"]) - 0.3
	if pours and not _pours:
		snd.hear("sluice", 0.8)
	_pours = pours
	if _washed > 0.0:
		_washed -= dt
		if _washed <= 0.0:
			for r in heap.rats:
				if r.has_meta("washed"):
					r.remove_meta("washed")
					r.gone = false
	if clock - _wash_at < float(WASH["again"]) or m.dead or move in ["star", "river"]:
		return
	for p in m.mgr.perils.list:
		if p.get("a1", "") != "ratking:sluice" or float(p["t"]) < float(SLUICES["burst"]):
			continue
		var C := cistern_of_peril(p)
		var lanes := lanes_for(C["across"])
		var c := in_cistern(C, m.world.x, m.world.y)
		var hit := false
		for off in [-0.9, 0.0, 0.9]:
			hit = hit or flooded(c.x, c.y + off, float(p["t"]), C["half"], lanes)
		if hit:
			_wash(m, C, c)
			return


func _wash(m, C: Dictionary, c: Vector2) -> void:
	_wash_at = clock
	_washed = float(WASH["gone"])
	diary.append([snappedf(clock, 0.01), "washed"])
	var off: Array = heap.rats.filter(func(r): return r.role == null and not r.gone)
	off.shuffle()
	# (never fewer than fourteen are left)
	off = off.slice(0, clampi(roundi(off.size() / 3.0), 0, maxi(0, off.size() - 14)))
	# (torn off his near side and swept round him, down the river it is, and under where it ends)
	var u0: float = c.x + float(C["half"])
	var r: Dictionary = rivers[maxi(0, river_over(u0, c.y, 1e-3 + float(SLUICES["burst"]) + 1.7))] if not rivers.is_empty() else {}
	for k in rivers.size():
		if absf(c.y - river_mid(rivers[k], u0)) < river_half(rivers[k], u0) + 1.0:
			r = rivers[k]
	if r.is_empty():
		return
	for rat0 in off:
		rat0.set_meta("washed", true)
		var w := randf() * 0.6
		var p0: Vector3 = rat0.pos
		var side: float = clampf(((p0.y - float(C["y"])) - river_mid(r, u0)) / river_half(r, u0) + randf_range(-0.35, 0.35), -0.85, 0.85)
		var pace := randf_range(6.5, 9.0)
		var from := p0.x - (float(C["x"]) - float(C["half"]))
		heap.send(rat0, func(rat, rt: float, _dt: float) -> Dictionary:
			var g := maxf(0.0, rt - w)
			var u: float = from + g * pace
			if u > float(r["end"]) - 0.4:
				rat.gone = true
				rat.sunk = 0.0
				rat.pos = Vector3(m.world.x, m.world.y, 0.3)
				return {}
			var q: Vector2 = water.where(r, u, side)
			var in_ := smooth(g / 0.5)
			var p := Vector2(p0.x, p0.y).lerp(q, in_)
			var n: Vector2 = water.where(r, u + 0.4, side) - q
			rat.sunk = 1.0 if in_ > 0.5 else 0.0
			return {"p": Vector3(p.x, p.y, maxf(-0.05 + 0.05 * sin(g * 9.0 + rat.u * 9.0) - 0.9 * smooth((u - float(r["end"]) + 1.4) / 1.0), p0.z - 6.0 * g * g)), "f": Vector3(n.x, n.y, 0.0).normalized(), "u": Vector3(0, 0, 1), "pose": "r" if int(rat.i) % 3 else "b", "k": 22.0, "most": 20.0, "tied": false})
	snd.struck()
	if move in ["", "shake"] and clock - float(since.get("star", -99.0)) > 9.0:
		go(m, "star")


# --- 1 THE STRING ---

func _string(m, dt: float, hero) -> void:
	var out: float = STRING["out"]
	var turn: float = STRING["round"]
	var reach: float = STRING["reach"][size]
	if at(0.001) or not K.has("s"):
		heap.become("pile")
		var ha: float = (hero.world - m.world).angle()
		K["s"] = 1.0 if randf() < 0.5 else -1.0
		K["thin"] = ha - K["s"] * 0.75
		K["a0"] = ha + PI - K["s"] * 0.35
		var from := Vector3(m.world.x + cos(K["thin"]) * 2.0, m.world.y + sin(K["thin"]) * 2.0, 0.4)
		K["six"] = heap.nearest(from, STRING["n"][size])
		for i in K["six"].size():
			heap.send(K["six"][i], _on_string.bind(m, i, K["six"].size(), reach, K))
	_faces(_open_way((hero.world - m.world).angle()), dt, 2.0)
	heap.thin_a = K["thin"]
	heap.thin = smooth(t / 0.4)
	K["t"] = t
	K["at"] = m.world
	# (once round: it leaves slowly, and whips)
	var u := clampf((t - out) / turn, 0.0, 1.0)
	var a0: float = K.get("a", K["a0"])
	K["a"] = float(K["a0"]) + float(K["s"]) * TAU * (u * u * (1.6 - 0.6 * u))
	if at(0.30):
		snd.hear("string_out")
	if at(0.98):
		snd.hear("string")
	if u > 0.0 and u < 1.0:
		var d: Vector2 = hero.world - m.world
		if not K.has("hit") and d.length() <= reach + HERO_R and d.length() >= float(STRING["near"]):
			# (it bends back: far out it comes later)
			var ha: float = d.angle() + float(K["s"]) * _lag(d.length())
			var span: float = absf(float(K["a"]) - a0)
			var past: float = angle_difference(ha, K["a"]) * float(K["s"])
			if past >= -0.05 and past <= span + 0.12:
				if strike(m, hero, "string", m.world + d.rotated(-float(K["s"]) * 0.9) , 1.1):
					K["hit"] = true
					_heavy(m, hero, 5.0)
	if at(out + turn):
		# (two let go, are flung on, and run home; the others are hauled in)
		_weaken("thin", STRING["thin"])
		var six: Array = K["six"]
		for i in six.size():
			var last: bool = i >= six.size() - 2
			heap.send(six[i], _flung_home(m, six[i], Vector2(cos(K["a"]), sin(K["a"])) * (3.0 if last else 0.6) + Vector2(-sin(K["a"]), cos(K["a"])) * float(K["s"]) * (3.2 if last else 1.2), 0.5 if last else 0.15))
	if t >= out + turn + float(STRING["after"]):
		var thin_a: float = K["thin"]
		settle(m, 0.55)
		heap.thin = 1.0
		heap.thin_a = thin_a


func _lag(r: float) -> float:
	return 0.16 * maxf(0.0, r - 1.6)


## Where the string runs, `v` 0 at the heap to 1 at its end: out behind him first, then swung.
func _string_at(k: Dictionary, reach: float, v: float) -> Vector3:
	var out: float = STRING["out"]
	var grown := smooth(clampf(float(k["t"]) / (out * 0.85), 0.0, 1.0))
	var r := lerpf(1.7, reach, v * grown)
	var u := clampf((float(k["t"]) - out) / float(STRING["round"]), 0.0, 1.0)
	var bend := _lag(r) * (0.4 + 0.6 * smooth(u * 5.0))
	var a: float = float(k["a"]) - float(k["s"]) * bend
	var c: Vector2 = k["at"]
	return Vector3(c.x + cos(a) * r, c.y + sin(a) * r, 0.42 + 0.12 * sin(u * PI) - 0.14 * (1.0 - smooth(u * 6.0)))


func _on_string(r, rt: float, _dt: float, m, i: int, n: int, reach: float, k: Dictionary) -> Dictionary:
	if not k.has("t") or m.dead:
		return {}
	var v := (i + 0.9) / n
	var p := _string_at(k, reach, v)
	var b := _string_at(k, reach, maxf(0.0, v - 0.14))
	var f := (p - b).normalized()
	var swung: bool = float(k["t"]) > float(STRING["out"]) * 0.8
	# (teeth first: turned a little into the swing)
	if swung:
		f = (f + Vector3(-sin(k["a"]), cos(k["a"]), 0) * float(k["s"]) * 0.55).normalized()
	r.set_meta("rope", [p - f * 0.4 * Heap.L, b])
	return {"p": p, "f": f, "u": Vector3(0, 0, 1), "pose": "f" if swung else "r", "k": 26.0 + 70.0 * smooth((float(k["t"]) - float(STRING["out"]) * 0.8) * 5.0) if swung else 11.0, "most": 90.0 if swung else 9.0, "tied": false, "roped": true}


## Thrown from where it is, along `v` tiles, it lies a moment on its back and runs home.
func _flung_home(m, r, v: Vector2, high: float, lies := 0.45) -> Callable:
	var p0: Vector3 = r.pos
	var fly := 0.42
	var way := v.normalized() if v.length() > 0.1 else Vector2(1, 0)
	var s := {"p": Vector2(p0.x + v.x, p0.y + v.y)}
	return func(rat, rt: float, dt: float) -> Dictionary:
		if rt < fly:
			var q := rt / fly
			return {"p": Vector3(p0.x + v.x * q, p0.y + v.y * q, maxf(0.24, p0.z * (1.0 - q) + 4.0 * high * q * (1.0 - q) + 0.24 * q)), "f": Vector3(way.x, way.y, 0.6 - 1.2 * q).normalized(), "u": Vector3(0, 0, 1), "pose": "f", "k": 40.0, "most": 60.0, "tied": false}
		if rt < fly + lies:
			return {"p": Vector3(s["p"].x, s["p"].y, 0.05), "f": Vector3(way.x, way.y, 0), "u": Vector3(0, 0, 1), "pose": "b", "k": 20.0, "tied": false}
		return _home(m, rat, s, dt, 7.0)


## (running home: {} as it is there)
func _home(m, rat, s: Dictionary, dt: float, pace: float) -> Dictionary:
	if not is_instance_valid(m) or m.dead:
		return {}
	var to: Vector2 = heap.at - s["p"]
	if to.length() < 1.6 or heap.form in ["wheel", "star", "ring", "tower"] and to.length() < 3.0:
		return {}
	var w := to.normalized().rotated(0.3 * sin(rat.rt * 5.0 + rat.u * 9.0))
	s["p"] += w * pace * dt
	return {"p": Vector3(s["p"].x, s["p"].y, 0.24), "f": Vector3(w.x, w.y, 0), "u": Vector3(0, 0, 1), "pose": "r", "k": 24.0, "tied": false}


# --- 2 FLUNG RATS ---

func _shake(m, dt: float, hero) -> void:
	var s: float = SHAKE["shakes"]
	var n: int = SHAKE["n"][size]
	_faces(_open_way((hero.world - m.world).angle()), dt, 4.0)
	heap.become("pile")
	heap.shake = 1.0 if t < s + n * float(SHAKE["each"]) else 0.0
	for i in n:
		if at(s + i * float(SHAKE["each"])):
			_fling(m, hero, i, n)
	if at(s):
		heap.bare = 1.0
		_weaken("bare", SHAKE["bare"])
	if t >= s + n * float(SHAKE["each"]) + 0.25:
		heap.shake = 0.0
		var left := _weak_t
		settle(m, 0.7)
		heap.bare = 1.0
		_weaken("bare", left)


func _fling(m, hero, i: int, n: int) -> void:
	var to0: Vector2 = hero.world - m.world
	var pick: Array = heap.nearest(Vector3(m.world.x + to0.normalized().x * 1.4, m.world.y + to0.normalized().y * 1.4, 1.6), 3)
	if pick.is_empty():
		return
	var r = pick.pick_random()
	var p0: Vector3 = r.pos
	var fly := clampf(to0.length() / float(SHAKE["pace"]), 0.4, 0.95)
	# (ahead of the way he runs: the first at him, the others about him)
	var to: Vector2 = hero.world + _vel * fly * (0.9 if i % 2 == 0 else 0.35) + (Vector2.ZERO if i % 3 == 0 else Vector2.from_angle(i * 2.4) * randf_range(0.9, 2.2))
	var reach: Vector2 = (to - m.world).limit_length(SHAKE["far"])
	to = m.world + reach
	var way := reach.normalized()
	var s := {"p": to, "hit": false}
	snd.hear("fling")
	lands = lands.filter(func(q): return clock - float(q["t"]) < 1.2)
	lands.append({"to": to, "way": way, "t": clock, "fly": fly, "i": i})
	var me = self
	heap.send(r, func(rat, rt: float, d: float) -> Dictionary:
		if rt < fly:
			var q := rt / fly
			var p := Vector3(p0.x, p0.y, 0).lerp(Vector3(to.x, to.y, 0), q)
			p.z = maxf(0.24, lerpf(p0.z, 0.3, q) + 4.0 * 1.15 * q * (1.0 - q))
			if not s["hit"] and q > 0.75 and hero.world.distance_to(Vector2(p.x, p.y)) <= float(SHAKE["r"]) and not m.dead:
				s["hit"] = me.strike(m, hero, "fly", m.world, 0.35)
			return {"p": p, "f": Vector3(way.x, way.y, 0.75 - 1.5 * q).normalized(), "u": Vector3(0, 0, 1), "pose": "f", "k": 40.0, "most": 60.0, "tied": false}
		if not s.has("down"):
			s["down"] = true
			me.snd.hear("lands")
		if rt < fly + 0.4:
			var q := (rt - fly) / 0.4
			return {"p": Vector3(to.x + way.x * 0.8 * q, to.y + way.y * 0.8 * q, 0.05 + 0.5 * q * (1.0 - q)), "f": Vector3(way.x, way.y, 0), "u": Vector3(0, 0, 1), "pose": "b", "k": 30.0, "tied": false}
		if not s.has("up"):
			s["up"] = true
			s["p"] = to + way * 0.8
		return me._home(m, rat, s, d, 7.5))


# --- 3 THE ROLL ---

func _roll(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	if not K.has("leg"):
		K["leg"] = 0
		K["go"] = float(ROLL["curl"])
		heap.become("wheel", {"rolled": 0.0})
	if at(0.02):
		snd.hear("roll_up")
	var leg: int = K["leg"]
	if leg == 2:
		if t >= float(K["go"]) + float(ROLL["open"]):
			settle(m, 0.5)
		return
	if t < float(K["go"]):
		# (they run round and round, faster; he turns after the hero, and holds)
		var left := float(K["go"]) - t
		if left > float(ROLL["curl"]) - float(ROLL["lock"]) or (leg == 1 and left > 0.14):
			m.face = to.normalized() if to.length() > 0.05 else m.face
			_faces(m.face.angle(), dt, 9.0)
		heap.P["rolled"] = float(heap.P["rolled"]) + dt * 9.0 * smooth(1.0 - left / float(ROLL["curl"]))
		K["dir"] = Vector2(cos(heap.yaw), sin(heap.yaw))
		return
	if not K.has("on"):
		K["on"] = true
		K["gone"] = 0.0
		K.erase("hit")
		hero.kick(3.0)
		snd.hush("roll_up", 0.15)
		snd.hear("roll")
	var dir: Vector2 = K["dir"]
	var pace: float = float(ROLL["pace"]) * smooth(clampf(float(K["gone"]) / 1.2 + 0.35, 0.0, 1.0))
	var by := pace * dt
	var next: Vector2 = m.world + dir * by
	var wall: bool = not m.mgr.clear(next.x + dir.x * 0.5, next.y + dir.y * 0.5, float(ROLL["body"])) or float(K["gone"]) > float(ROLL["most"])
	if not wall:
		var c0: Vector2 = m.world
		m.world = next
		K["gone"] = float(K["gone"]) + by
		heap.P["rolled"] = float(heap.P["rolled"]) + by
		if not K.has("hit"):
			var along: float = (hero.world - c0).dot(dir)
			var aside: float = (hero.world - c0).dot(Vector2(-dir.y, dir.x))
			if along > -0.8 and along < by + 1.1 and absf(aside) <= float(ROLL["half"][size]) and finds(hero):
				K["hit"] = true
				if strike(m, hero, "roll", hero.world - dir * 0.5 - Vector2(-dir.y, dir.x) * signf(aside) * 0.6, 1.5):
					_heavy(m, hero, 7.0)
		# (a track of rats behind him)
		K["drop"] = float(K.get("drop", 0.0)) - dt
		if float(K["drop"]) <= 0.0:
			K["drop"] = 0.085
			var low: Array = heap.nearest(Vector3(m.world.x - dir.x, m.world.y - dir.y, 0.2), 1)
			if not low.is_empty():
				heap.send(low[0], _flung_home(m, low[0], -dir * randf_range(0.2, 0.9) + Vector2(-dir.y, dir.x) * randf_range(-0.8, 0.8), 0.12, 0.35))
		if floori(t * 5.0) != floori(t0 * 5.0):
			hero.kick(1.2)
		return
	# INTO THE WALL
	snd.hush("roll", 0.06)
	_heavy(m, hero, 6.0, "roll_wall")
	heap.dust(m.world + dir * 1.3, 12)
	K["leg"] = leg + 1
	K.erase("on")
	if leg == 0:
		K["go"] = t + float(ROLL["turn"])
		m.face = -dir
		return
	# (the second one is one too many: he lies open)
	K["go"] = t
	heap.become("pile")
	heap.bare = 1.0
	_weaken("open", ROLL["open"])
	snd.soon(0.35, "end_run", 0.75, 2.4)
	for r in heap.nearest(Vector3(m.world.x, m.world.y, 1.4), 9):
		heap.send(r, _flung_home(m, r, Vector2.from_angle(randf() * TAU) * randf_range(1.6, 3.4), 0.5, randf_range(0.7, 1.4)))


# --- 4 THE TOWER ---

func _tower(m, dt: float, hero) -> void:
	var up: float = TOWER["climb"]
	var fall0: float = up + float(TOWER["leans"])
	var fall1: float = fall0 + float(TOWER["falls"])
	var H: float = float(Heap.HIGH[size])
	if not K.has("begun"):
		K["begun"] = true
		heap.become("tower", {"grow": 0.25, "lean": 0.0})
	if at(0.05):
		snd.hear("tower_up")
	heap.P["grow"] = lerpf(0.25, 1.0, smooth(t / up))
	if t < float(TOWER["lock"]):
		var to: Vector2 = hero.world + _vel * 0.35 - m.world
		m.face = to.normalized() if to.length() > 0.05 else m.face
		_faces(m.face.angle(), dt, 6.0)
	heap.shade = clampf((t - 0.45) / 0.8, 0.0, 1.0) if t < fall1 else 0.0
	if t < fall0:
		heap.P["lean"] = 0.16 * smooth((t - up) / float(TOWER["leans"]))
	else:
		var q := clampf((t - fall0) / float(TOWER["falls"]), 0.0, 1.0)
		heap.P["lean"] = lerpf(0.16, 1.0, q * q)
	if at(fall1):
		var d := Vector2(cos(heap.yaw), sin(heap.yaw))
		var r: Vector2 = hero.world - m.world
		_heavy(m, hero, 8.0, "tower_falls")
		for i in 5:
			heap.dust(m.world + d * (1.0 + i * H / 5.0), 5)
		if r.dot(d) > -0.5 and r.dot(d) < H + 0.6 and absf(r.dot(Vector2(-d.y, d.x))) <= float(TOWER["half"][size]):
			K["hit"] = strike(m, hero, "tower", hero.world - d * 0.4, 1.6)
	if t >= fall1 + float(TOWER["lies"]):
		m.world = _free(m, m.world + Vector2(cos(heap.yaw), sin(heap.yaw)) * H * 0.42)
		if K.get("hit", false):
			settle(m, 0.7)
		else:
			go(m, "star")


func _free(m, p: Vector2) -> Vector2:
	var from: Vector2 = m.world
	for i in 10:
		var q := p.lerp(from, i / 10.0)
		if m.mgr.clear(q.x, q.y, 1.2):
			return q
	return from


# --- 5 THREE WAYS AT ONCE ---

func _star(m, _dt: float, hero) -> void:
	var tears: float = STAR["tears"]
	var holds: float = STAR["holds"]
	var snap: float = STAR["snap"]
	if not K.has("begun"):
		K["begun"] = true
		since["star"] = clock
		# (one third of him to the front, one to either side: so the knot hangs free before one's eye, wherever the hero is)
		var ha: float = (hero.world - m.world).angle()
		var off := 0.0
		for arm in [PI / 4.0, PI / 4.0 + PI - 1.15, PI / 4.0 + PI + 1.15]:
			# (not over the hero: aside of whom stands there)
			var by := angle_difference(arm, ha)
			if absf(by) < 0.95:
				off = (absf(by) - 0.95) * (1.0 if by >= 0.0 else -1.0)
		heap.yaw = -PI * 0.75 + off
		heap.become("star", {"r": 1.1})
		_weaken("knot", tears + holds)
		# (never on the tower's own fall)
		snd.soon(maxf(0.05, Sounds.ALONE + 0.02 - (snd.clock - snd._alone)), "pull")
	var g: float = [1.0, 0.88, 0.78][size]
	if t < tears + holds:
		# (torn out; and pulling, jerk by jerk; at the last they are losing it: it trembles)
		var last := clampf((t - tears - holds + 0.55) / 0.55, 0.0, 1.0)
		heap.P["r"] = lerpf(1.1, float(STAR["r"]) * g, smooth(t / tears)) + 0.1 * maxf(0.0, sin(t * 9.0)) - 0.55 * last + 0.09 * last * sin(t * 70.0)
		return
	if not K.has("snapped"):
		K["snapped"] = true
		_strong()
		snd.hush("pull", 0.05)
		heap.become("pile")
		heap.rush = 1.0
	if at(tears + holds + snap * 0.7):
		_heavy(m, hero, 6.0, "snapback")
		heap.dust(m.world, 14)
		for r in heap.nearest(Vector3(m.world.x, m.world.y, 2.0), 5):
			heap.send(r, _flung_home(m, r, Vector2.from_angle(randf() * TAU) * randf_range(1.8, 3.2), 0.6, 0.3))
		if hero.world.distance_to(m.world) <= float(STAR["blow"]) * g:
			strike(m, hero, "snap", m.world, 1.7)
	if t >= tears + holds + snap + 0.5:
		heap.rush = 0.0
		settle(m, 0.5)


# --- 6 THE RIVER ---

func _river(m, dt: float, hero) -> void:
	var pours: float = RIVER["pours"]
	if not K.has("c"):
		K["c"] = hero.world
		K["home"] = m.world
		K["w"] = 1.0 if randf() < 0.5 else -1.0
		heap.become("ring", {"c": hero.world, "R": RIVER["from"], "gap": (m.world - hero.world).angle() + PI, "half": RIVER["half"], "w": K["w"]})
		snd.hear("river")
	if at(4.0) and not K.has("down"):
		snd.hear("river")
	if K.has("down"):
		if t >= float(K["down"]) + float(RIVER["tumble"]):
			_gather(m)
		return
	var c: Vector2 = heap.P["c"]
	c += (hero.world - c).limit_length(float(RIVER["follows"]) * dt)
	heap.P["c"] = c
	heap.P["gap"] = float(heap.P["gap"]) + float(K["w"]) * float(RIVER["w"]) * dt * (1.0 if t > pours else 0.4)
	var q := clampf((t - pours) / float(RIVER["closes"]), 0.0, 1.0)
	var R := lerpf(RIVER["from"], RIVER["to"], q)
	heap.P["R"] = R
	# (he is where his little king is: it is he who must be struck)
	var kp: Vector3 = heap.king.pos
	if t > pours * 0.6:
		m.world = Vector2(kp.x, kp.y)
		heap.king.role = null
	if t < pours or not hero.alive:
		return
	var d: Vector2 = hero.world - c
	var in_gap: bool = absf(angle_difference(d.angle(), heap.P["gap"])) < float(RIVER["half"]) * 0.95
	K["bit"] = float(K.get("bit", 0.0)) - dt
	if d.length() > R - 0.55 and d.length() < R + 1.7 and not in_gap and float(K["bit"]) <= 0.0:
		K["bit"] = RIVER["every"]
		strike(m, hero, "bite", hero.world + d.normalized(), 0.25)
	if q >= 1.0:
		if d.length() < R + 0.6:
			strike(m, hero, "close", c - d, 1.4)
			_heavy(m, hero, 5.0, "snapback")
		_gather(m)


## He is struck: every one of them tumbles.
func _tumble(m, hero) -> void:
	K["down"] = t
	_weaken("tumbled", RIVER["tumble"])
	_heavy(m, hero, 5.0)
	snd.hush("river", 0.12)
	snd._last["struck"] = -99.0
	snd.struck()
	for i in 4:
		snd.soon(0.42 + 0.11 * i, "lands")
	var up: float = RIVER["tumble"]
	for r in heap.rats:
		if r.gone or r.role != null:
			continue
		var v: Vector3 = r.f
		var w := Vector2(v.x, v.y).normalized() * randf_range(0.6, 1.5) + Vector2.from_angle(randf() * TAU) * 0.4
		var p0: Vector3 = r.pos
		var wait := randf() * 0.35
		var a := atan2(w.y, w.x)
		heap.send(r, func(rat, rt: float, _d: float) -> Dictionary:
			if rt > up - 0.1 + rat.u * 0.2:
				return {}
			var k := clampf((rt - wait) / 0.4, 0.0, 1.0)
			return {"p": Vector3(p0.x + w.x * k, p0.y + w.y * k, 0.05 + 1.6 * k * (1.0 - k)), "f": Vector3(cos(a), sin(a), 0), "u": Vector3(0, 0, 1), "pose": "r" if k <= 0.0 else ("f" if k < 0.6 else "b"), "k": 24.0, "tied": false})
	var kp: Vector3 = heap.king.pos
	heap.king.rt = 0.0
	heap.king.role = func(_r, rt: float, _d: float) -> Dictionary:
		return {} if rt > up else {"p": Vector3(kp.x, kp.y, 0.7 * sin(clampf(rt / 0.35, 0.0, 1.0) * PI)), "f": Vector3(0.8, 0.6, 0), "do": "back", "hard": true}


## And together again, about where he is.
func _gather(m) -> void:
	snd.hush("river", 0.35)
	var at_: Vector2 = m.world
	m.world = _free(m, at_) if m.mgr.clear(at_.x, at_.y, 1.2) else _near(m, at_)
	_strong()
	settle(m, 1.0)


func _near(m, p: Vector2) -> Vector2:
	for r in range(1, 12):
		for k in 12:
			var q := p + Vector2.from_angle(k * TAU / 12.0) * r * 0.4
			if m.mgr.clear(q.x, q.y, 1.2):
				return q
	return K.get("home", p)


# --- HIS END ---

## (what he leaves falls once they have run)
func death_secs() -> float:
	return 5.0

func died(m) -> void:
	for p in m.mgr.perils.list:
		if p.get("a1", "") == "ratking:sluice" and float(p["t"]) < float(SLUICES["burst"]):
			p["dur"] = minf(float(p["dur"]), float(p["t"]))
	if heap == null:
		return
	if OS.has_environment("WS_RK_TRACE"):
		print("RATKING FALLS at frame %d" % Engine.get_frames_drawn())
	heap.at = m.world
	snd.ends(Heap.TEARS)
	heap.ends(m)


# --- for the hands that play him (check_ratking_fight.gd) ---

## Would somebody at `p` be struck, soon, as he goes on now?
func danger(m, p: Vector2, more := 0.6) -> bool:
	var d: Vector2 = p - m.world
	var r := d.length()
	match move:
		"string":
			var u := t - float(STRING["out"])
			return u > -0.35 and u < float(STRING["round"]) * 0.8 and not K.has("hit") and r >= float(STRING["near"]) and r <= float(STRING["reach"][size]) + 0.3 + more * 0.5
		"roll":
			if int(K.get("leg", 2)) >= 2:
				return false
			var dir: Vector2 = K.get("dir", m.face)
			return d.dot(dir) > -1.0 and absf(d.dot(Vector2(-dir.y, dir.x))) < float(ROLL["half"][size]) + more
		"tower":
			var dir := Vector2(cos(heap.yaw), sin(heap.yaw))
			return t > float(TOWER["lock"]) - 0.1 and t < float(TOWER["climb"]) + float(TOWER["leans"]) + float(TOWER["falls"]) and d.dot(dir) > -0.6 and d.dot(dir) < float(Heap.HIGH[size]) + 1.0 and absf(d.dot(Vector2(-dir.y, dir.x))) < float(TOWER["half"][size]) + more
		"star":
			return t > float(STAR["tears"]) + float(STAR["holds"]) - 0.55 and not K.has("done") and t < float(STAR["tears"]) + float(STAR["holds"]) + float(STAR["snap"]) and r < float(STAR["blow"]) + more
		"river":
			if K.has("down") or not heap.P.has("c"):
				return false
			var q: Vector2 = p - heap.P["c"]
			return q.length() > float(heap.P["R"]) - 0.6 - more * 0.4 and absf(angle_difference(q.angle(), heap.P["gap"])) > float(RIVER["half"]) * 0.8
	for r2 in heap.rats:
		if r2.role != null and r2.pose == "f" and r2.pos.z < 1.4 and Vector2(r2.pos.x, r2.pos.y).distance_to(p) < 0.9 + more and move == "shake":
			return true
	return false


## (seconds till the string comes by there; INF if it does not)
func string_in(m, p: Vector2) -> float:
	if move != "string" or not K.has("a"):
		return INF
	var d: Vector2 = p - m.world
	if d.length() > float(STRING["reach"][size]) + 0.4 or t > float(STRING["out"]) + float(STRING["round"]):
		return INF
	var ha: float = d.angle() + float(K["s"]) * _lag(d.length())
	var need: float = fposmod((ha - float(K["a0"])) * float(K["s"]), TAU) / TAU
	for i in 40:
		var u := i / 40.0
		if u * u * (1.6 - 0.6 * u) >= need:
			return float(STRING["out"]) + u * float(STRING["round"]) - t
	return INF
