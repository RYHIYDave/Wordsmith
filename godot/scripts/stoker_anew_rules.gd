## THE STOKER'S FIGHT DONE OVER (STOKER_ANEW, stoker_anew.gd; off: he is stoker.gd's, to the dot): his rules beside today's. THREE MOVES, wild ones; his
## pictures and their own numbers, src/art/stoker_anew_fight.ts (told the game a picture at a time: stoker_anew_lists.json `moves`); what he sends out and lays on
## the floor, and the light of the hall, stoker_anew_fx.gd.
##   HE COMES ON at 2.8 tiles a second, stamping; no more than 0.4 s between one move and the next, and in it he comes on.
##   THE SHOVEL (shovel; within 3 tiles): into his own belly and out heaped; LEFT with a step at 0.74 s, RIGHT with another at 1.12, and from there ALL THE WAY
##     ROUND to 2.17: whoever the blade passes, from his body out to its lip, is struck, once a swing. The coals leave the edge along the way it goes, and burn
##     1.5 s where they fall. The shovel stuck in the floor, he hangs on it till 3.0: an opening.
##   THE RUNAWAY ENGINE (engine; 3.5 tiles off or more; every 6 s): his lane is light on the floor and the floor going hot along it, his aim settled 0.45 s in;
##     from 0.8 s he runs 9.6 tiles a second. Into a wall: a heap of coals before him burns 2.5 s, he sits down and shakes his head (up at 2.6 s: his great opening);
##     below half his life (or with no room to run at the hero, for a run-up) he first turns at the wall and comes back. No wall within 10 tiles: he brakes sideways into THE SHOVEL.
##   THE BLOWOUT (blowout; below half his life, then every 9 s): swelling 1.3 s; then a jet of fire five tiles long, turning once round to his right in 1.6 s; a cough,
##     and he looks into himself (1.0 s): an opening. From then on he stays aglow, a quarter faster in everything.
extends "res://scripts/stoker.gd"

const Fx := preload("res://scripts/stoker_anew_fx.gd")

const MOVES := [
	{"id": "shovel", "clip": "attack", "long": 3.4, "hit": 0.74, "cooldown": 0.0, "first": 0.3, "near": 0.0, "far": 3.0},
	{"id": "engine", "clip": "start", "long": 5.0, "hit": 0.8, "cooldown": 6.0, "first": 1.2, "near": 3.5, "far": 14.0},
	{"id": "blowout", "clip": "swell", "long": 4.6, "hit": 1.32, "cooldown": 9.0, "first": 0.0, "near": 0.0, "far": 7.0},
]
## (how long he is between two moves, seconds; how much faster in everything once he has blown out)
const BETWEEN := [0.22, 0.38]
const FIERCE := 1.25
const WALKS := 2.8
## (each blow, times his own; the burning's; no nearer than this is he to walk)
const HARD := {"left": 1.1, "right": 1.1, "round": 1.25, "engine": 1.4, "jet": 1.45, "coal": 0.55, "burn": 0.28, "every": 0.5}
## (his openings are longer than today's: so much more life, that he stands about 40 s)
const LIFE := 1.3
## (the swings, from the picture each begins to the one it is done, the act's seconds: SHOVEL_T; `ahead`, how long before the blade the floor goes hot)
const SWINGS := [["left", 0.74, 0.92], ["right", 1.12, 1.29], ["round", 1.29, 2.2]]
const AHEAD := 0.25
const STUCK_AT := 2.2
## (where THE SHOVEL is taken up out of his braking: stoker_anew_fight.ts COCKED)
const COCKED := 0.67
const RUN := {"pace": 9.6, "most": 10.0, "settle": 0.45, "go": 0.8, "wide": 0.62, "before": 1.75, "round": 8.0 / 30.0}
const HEAP := {"n": 6, "burns": 2.5}
const JET := {"long": 5.0, "round": 1.6, "circle": 0.5, "wide": 0.62, "from": 0.5}

static var _t := {}

## His move's own numbers (stoker_anew_lists.json): {long, root, spin, door, heat, blade}.
static func table(list: String) -> Dictionary:
	if _t.is_empty():
		_t = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/stoker_anew_lists.json"))["stoker_anew"]["moves"]
	return _t[list]


## A column of it at `t` seconds, between its pictures.
static func at_of(list: String, col: String, t: float, k := -1) -> float:
	var a: Array = table(list)[col]
	var q := clampf(t * 30.0, 0.0, a.size() - 1.0)
	var i := floori(q)
	var j := mini(i + 1, a.size() - 1)
	if k < 0:
		return lerpf(a[i], a[j], q - i)
	return lerpf(a[i][k], a[j][k], q - i)


static func root_of(list: String, t: float) -> Vector2:
	return Vector2(at_of(list, "root", t, 0), at_of(list, "root", t, 1))


## The way `deg` to his left of `f` on the floor; a spot (before him, to his left) from `o`.
static func way(f: Vector2, deg: float) -> Vector2:
	return f.rotated(-deg_to_rad(deg))


static func spot(o: Vector2, f: Vector2, q: Vector2) -> Vector2:
	return o + f * q.x + Vector2(f.y, -f.x) * q.y


static func eighth(d: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(d.angle() / (PI / 4.0)) * PI / 4.0)


## (aglow since he first blew out)
var fierce := false
var _row: Array = []
var _was := Vector2.ZERO
var _safe := Vector2.INF
## (how long something low has held him up that he can see the hero over)
var _held := 0.0


func acts() -> Array:
	return MOVES


func pace() -> float:
	return FIERCE if fierce else 1.0


func begun(m) -> void:
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life
	# (no ring of dots under him: his warnings are the floor's own heat: shadows.gd)
	m.set_meta("own_ring", true)


func step(m, dt: float, hero) -> void:
	if cds.is_empty():
		for a in MOVES:
			cds.append(float(a["first"]))
	for k in cds.size():
		cds[k] -= dt * m.frenzy() * pace()
	if act != null and m.state != "act":
		_break_off()
	# (never left standing in a wall, whatever carried him)
	if m.mgr.clear(m.world.x, m.world.y, minf(m.r, 0.42)):
		_safe = m.world
	elif _safe != Vector2.INF:
		m.world = _safe
	if act != null:
		_go_on(m, dt * pace(), hero)
		return
	m._cd -= dt * m.rage()
	m.state = "chase"
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	var los: bool = hero.alive and dist < 16.0 and m.sees_hero(hero)
	if m._cd <= 0.0 and hero.alive:
		var want := _pick(m, dist, los)
		if want >= 0:
			_start(m, want, hero)
			return
	# (he comes on: straight at the hero, or round what is between them)
	var v := Vector2.ZERO
	if hero.alive and dist > 1.15:
		v = to / dist if los and _held < 0.2 else m.mgr.flow_dir(m.world)
	if v == Vector2.ZERO:
		if dist > 0.01:
			m.face = to / dist
		if mode != "stand":
			_to("stand")
		gt += dt
	else:
		if mode != "walk":
			_to("walk")
		m.face = v
		# (m.speed: his own from the floor's file, twice over)
		var sp: float = m.speed * (WALKS / float(GAIT["pace"])) * m.slow() * m.rage() * pace()
		var from: Vector2 = m.world
		_carry(m, v * sp * dt)
		_held = minf(1.6, _held + dt) if from.distance_to(m.world) < sp * dt * 0.4 else maxf(0.0, _held - dt * 0.4)
		var before := gt
		gt += dt * sp / WALKS
		if floori(gt / 0.4) > floori(before / 0.4):
			_stamp(m, hero)
	m._set_list("walk" if mode == "walk" else "idle")
	m._anim_t = gt


## Each foot he stamps down: the floor feels it; once aglow, sparks out of his seams.
func _stamp(m, hero) -> void:
	if hero.world.distance_to(m.world) < FOOTFALL["near"]:
		hero.kick(1.2)
	m.mgr.sfx.play("step_stone", -3.0)
	if fierce:
		Fx.sparks(m, m.world, 9, 0.8)


func _pick(m, dist: float, los: bool) -> int:
	if not los:
		return -1
	if cds[2] <= 0.0 and m.life < m.max_life * 0.5 and dist <= MOVES[2]["far"]:
		return 2
	# (held up: he goes at them from where he stands)
	if _held > 0.7 and dist <= 6.0:
		return 1 if cds[1] <= 0.0 else 0
	var tired: bool = _row.size() >= 2 and _row[-1] == 0 and _row[-2] == 0
	if cds[1] <= 0.0 and dist >= (0.0 if tired else MOVES[1]["near"]) and dist <= MOVES[1]["far"]:
		return 1
	# (never the same three times running: the next is the engine, from wherever the hero is)
	if dist <= MOVES[0]["far"] and not tired:
		return 0
	if tired and dist < MOVES[1]["near"] and cds[1] < 3.0:
		return 1
	return 0 if tired and dist <= MOVES[0]["far"] and cds[1] >= 3.0 else -1


func _start(m, i: int, hero) -> void:
	var a: Dictionary = MOVES[i]
	var to: Vector2 = hero.world - m.world
	_row.append(i)
	if _row.size() > 4:
		_row.pop_front()
	m.state = "act"
	m.mgr.used[a["id"]] = m.mgr.used.get(a["id"], 0) + 1
	act = {"i": i, "t": 0.0, "list": "", "lt": 0.0, "base": eighth(to), "peril": null, "struck": {}, "dmg": m._roll()}
	m.face = act["base"]
	match a["id"]:
		"shovel":
			_list(m, "attack")
			_lay_sweep(m, m.world, act["base"], 0.0)
		"engine":
			act["runs"] = 1
			_run_up(m, to)
			_list(m, "start")
			_aim(m, hero)
			_sound(m, "furnace_out", 0.7)
		"blowout":
			_list(m, "swell")
			act["peril"] = Fx.lay(m, "jet", m.world, {"f": act["base"], "dur": 99.0})


## The next stretch of a move: its pictures `list` from their own `from` seconds, seen from where he now faces (`base`, one of eight ways).
func _list(m, list: String, from := 0.0) -> void:
	act["list"] = list
	act["lt"] = from
	m.face = act["base"]
	m._set_list(list, true)
	_was = root_of(list, from) if table(list).has("root") else Vector2.ZERO


## Which picture he shows (monster.gd _show).
func shown(m) -> Dictionary:
	if act == null or m.dead or str(act["list"]) == "":
		return {}
	var list: String = act["list"]
	if list == "jet":
		return {"list": "jet", "i": int(act.get("pic", 0))}
	var n: int = m.art.count(0, list)
	var i := int(float(act["lt"]) * 30.0 + 0.01)
	return {"list": list, "i": posmod(i, n) if list == "run" else mini(i, n - 1)}


## The top of his chimney now: [where over the floor, how high]; [] in no move.
func flue(m) -> Array:
	if act == null or str(act["list"]) == "":
		return []
	var F: Array = table(act["list"])["flue"]
	var q: Array = F[mini(int(shown(m)["i"]), F.size() - 1)]
	return [spot(m.world, act["base"], Vector2(q[0], q[1])), float(q[2])]


## The way he truly faces now, turned as his pictures turn him.
func facing(m) -> Vector2:
	if act == null or str(act["list"]) == "":
		return m.face
	if act["list"] == "jet":
		return way(act["base0"], -float(act["turned"]))
	return way(act["base"], at_of(act["list"], "spin", act["lt"]))


## How wide his doors stand (0 to 1), and how high his fire is.
func door(m) -> Vector2:
	var list: String = str(act["list"]) if act != null and str(act["list"]) != "" else str(m._list)
	if not _t.has(list):
		return Vector2(0.0, 0.6)
	if list == "jet":
		return Vector2(1.0, 1.5)
	var t: float = act["lt"] if act != null else 0.0
	return Vector2(at_of(list, "door", t), at_of(list, "heat", t))


## His body carried as his pictures go: from what they had gone to what they have, in the way he began them.
func _along(m, list: String, t: float) -> void:
	var r := root_of(list, t)
	_carry(m, spot(Vector2.ZERO, act["base"], r - _was))
	_was = r


func _go_on(m, dt: float, hero) -> void:
	var a: Dictionary = MOVES[act["i"]]
	act["t"] += dt
	var t0: float = act["lt"]
	var t1 := t0 + dt
	act["lt"] = t1
	match str(act["list"]):
		"attack":
			_along(m, "attack", t1)
			_shovel(m, t0, t1, hero)
			if t1 >= 3.4:
				_done(m, a, -585.0)
		"start":
			if t0 < 0.1 and t1 >= 0.1:
				_sound(m, "door", 0.9)
				hero.kick(1.5)
			for at in [0.24, 0.5]:
				if _at(t0, t1, at):
					_sound(m, "chain_snap", 0.35)
			if t1 < RUN["settle"]:
				_aim(m, hero)
			_along(m, "start", minf(t1, 0.8))
			if t1 >= RUN["go"]:
				_run(m)
		"run":
			_running(m, dt, hero)
		"wheel":
			if t1 < 0.24:
				_aim(m, hero)
			if t1 >= 0.5:
				_run(m)
		"crash":
			_along(m, "crash", t1)
			if _at(t0, t1, 0.66):
				hero.kick(2.0)
				_sound(m, "slam", 0.6)
				Fx.dust(m, m.world, 5, 0.5)
			if t1 >= 2.6:
				_done(m, a, 0.0)
		"brake":
			_along(m, "brake", t1)
			if t0 < 0.3 and t1 >= 0.3:
				_into_shovel(m, hero)
			if t1 >= 0.6:
				var next: Vector2 = act["next"]
				act["base"] = next
				_list(m, "attack", COCKED)
		"swell":
			_swell(m, t0, t1, hero)
			if t1 >= 1.32:
				_open_up(m, hero)
		"jet":
			_jet(m, t0, t1, hero)
		"cough":
			if _at(t0, t1, 0.12):
				_sound(m, "furnace_out", 1.0)
				Fx.lay(m, "ring", m.world, {"f": act["base"], "dur": 1.5})
			if t1 >= 1.62:
				_done(m, a, 0.0)
	if act != null:
		m._anim_t = act["lt"]
		Fx.smokes(m, dt)


func _done(m, a: Dictionary, turned: float) -> void:
	m.face = way(act["base"], turned)
	if a["cooldown"] > 0.0:
		cds[act["i"]] = a["cooldown"]
	m.state = "chase"
	act = null
	_to("stand")
	m._cd = randf_range(BETWEEN[0], BETWEEN[1])
	m._set_list("idle", true)


# --- THE SHOVEL ---

## What the blade will pass, laid as he begins (stoker_anew_fx.gd sweep: the floor goes hot before the edge, and only there); `from`, how far in he is.
func _lay_sweep(m, at: Vector2, f: Vector2, from: float) -> void:
	act["peril"] = Fx.lay(m, "sweep", at, {"f": f, "t": from, "dur": 2.8})


## Where the blade is `t` seconds in: [the way on the floor (degrees to his left of where he began, going on), its heel, its lip (tiles from him)].
static func blade(t: float) -> Array:
	return [at_of("attack", "blade", t, 0), at_of("attack", "blade", t, 1), at_of("attack", "blade", t, 2)]


func _shovel(m, t0: float, t1: float, hero) -> void:
	var f: Vector2 = act["base"]
	if _at(t0, t1, 0.13):
		_sound(m, "door", 0.7)
		_sound(m, "fire", 0.6)
	if _at(t0, t1, 0.38):
		_sound(m, "fire", 0.4)
	for s in SWINGS:
		if t1 <= float(s[1]) or t0 >= float(s[2]):
			continue
		if t0 <= float(s[1]):
			_sound(m, "swing", 0.9)
		if s[0] == "round" and (_at(t0, t1, 1.6) or _at(t0, t1, 1.9)):
			_sound(m, "swing", 0.9)
		if s[0] == "right" and t0 <= float(s[1]):
			_sound(m, "chain_snap", 0.5)
			hero.kick(1.5)
		var a := blade(maxf(t0, s[1]))
		var b := blade(minf(t1, s[2]))
		if s[0] != "round" or t1 < 2.02:
			_swept(m, str(s[0]), f, a, b, hero)
		_fling(m, str(s[0]), f, maxf(t0, s[1]), minf(t1, s[2]))
	if _at(t0, t1, STUCK_AT):
		hero.kick(3.0)
		_sound(m, "slam", 0.9)
		_sound(m, "anvil", 0.6)
		var tip: Vector2 = m.world + way(f, blade(STUCK_AT)[0]) * 2.2
		Fx.sparks(m, tip, 16, 0.1)
		Fx.dust(m, tip, 5, 0.4)
		if hero.world.distance_to(tip) < 0.8:
			_strike(m, hero, "round")


## The hero struck if the blade passed him, from `a` to `b` (blade()).
func _swept(m, name: String, f: Vector2, a: Array, b: Array, hero) -> void:
	if act["struck"].has(name):
		return
	var d: Vector2 = hero.world - m.world
	var r := d.length()
	if r > float(b[2]) + HERO_R * 0.5:
		return
	var deg := rad_to_deg(way(f, 0.0).angle_to(d)) * -1.0
	var wide := rad_to_deg(asin(clampf(HERO_R / maxf(r, 0.35), 0.0, 1.0)))
	var lo := minf(a[0], b[0]) - wide
	var hi := maxf(a[0], b[0]) + wide
	if lo + fposmod(deg - lo, 360.0) <= hi:
		_strike(m, hero, name)


func _strike(m, hero, name: String) -> void:
	if not hero.alive or not m.mgr.perils._st_free():
		return
	act["struck"][name] = true
	Fx.hurt(m, hero, float(act["dmg"]) * float(HARD[name]))


## The coals off the blade's edge as it goes from `t0` to `t1`: along the way it goes, and out.
func _fling(m, name: String, f: Vector2, t0: float, t1: float) -> void:
	var every := 0.026 if name != "round" else 0.085
	var last := {"left": 0.9, "right": 1.27, "round": 1.98}[name] as float
	var n0 := ceili(t0 / every)
	for n in range(n0, ceili(t1 / every)):
		var t := n * every
		if t > last or t < (0.77 if name == "left" else 1.14):
			continue
		var b := blade(t)
		var turn := signf(blade(t + 0.02)[0] - blade(t - 0.02)[0])
		var out := way(f, b[0])
		var go := way(f, b[0] + 90.0 * turn)
		var far := randf_range(0.7, 1.5) if name != "round" else lerpf(0.8, 2.3, (t - 1.29) / 0.7)
		var from: Vector2 = m.world + out * float(b[2])
		var to: Vector2 = from + (go * 0.8 + out * 0.6) * far
		to = _falls(m, from, to)
		if to == Vector2.INF:
			continue
		Fx.lay(m, "coal", to, {"from": from, "high": at_of("attack", "blade", t, 3) * 0.82, "flight": 0.3 + 0.09 * far, "burns": 1.5, "dmg": act["dmg"], "own": randi() % 1000, "dur": 3.4})


## Where a coal flung from `from` toward `to` comes down: short of the wall, if one is in its way; INF: nowhere on the floor.
func _falls(m, from: Vector2, to: Vector2) -> Vector2:
	for k in 8:
		var q := to.lerp(m.world, k / 8.0)
		if m.mgr.map.fits(q.x, q.y, 0.42):
			return q
	return from if m.mgr.map.fits(from.x, from.y, 0.42) else Vector2.INF


# --- THE RUNAWAY ENGINE ---

## His hall; no hall (or he out of it, after a hero who left): Rect2().
static func room(m) -> Rect2:
	var a = m.mgr.map.arena
	if a == null or not a.has("room"):
		return Rect2()
	var R: Dictionary = a["room"]
	var q := Rect2(float(R["x"]), float(R["y"]), float(R["w"]), float(R["h"]))
	return q if q.has_point(m.world) else Rect2()


## How far he can run that way: [tiles, whether a wall ends it]. Out through a door of his hall he does not run: he brakes in it.
func _open(m, f: Vector2) -> Array:
	var far := 0.0
	var hall := room(m)
	while far < float(RUN["most"]):
		var q: Vector2 = m.world + f * (far + 0.12)
		if not m.mgr.clear(q.x, q.y, minf(m.r, 0.42)):
			return [far, true]
		if hall.has_area() and not hall.has_point(q):
			return [maxf(0.0, far - 2.4), false]
		far += 0.12
	return [far, false]


## With no room to run at the hero (a wall close behind them), he takes a run-up: off the other way, round on his heel at that wall, and back at them.
func _run_up(m, to: Vector2) -> void:
	if to.length() < 0.1 or float(_open(m, to.normalized())[0]) >= float(MOVES[1]["near"]):
		return
	var best := float(MOVES[1]["near"])
	for k in 16:
		var f := Vector2.from_angle(TAU * k / 16.0)
		var lane := _open(m, f)
		if lane[1] and f.dot(to.normalized()) < 0.2 and float(lane[0]) > best:
			best = lane[0]
			act["up"] = f


## His lane: from where he stands to the hero and on, to the first wall in it or as far as he runs. Where he faces goes with it.
func _aim(m, hero) -> void:
	var d: Vector2 = hero.world - m.world
	if act.has("up") and int(act["runs"]) == 1:
		act["way"] = act["up"]
	elif d.length() > 0.3:
		act["way"] = d.normalized()
	elif not act.has("way"):
		act["way"] = act["base"]
	var f: Vector2 = act["way"]
	act["base"] = eighth(f)
	m.face = act["base"]
	var lane := _open(m, f)
	var far: float = lane[0]
	act["wall"] = lane[1]
	act["far"] = far
	if act["peril"] == null or act["peril"].get("run", 0) != act["runs"]:
		act["peril"] = Fx.lay(m, "lane", m.world, {"f": f, "far": far, "run": act["runs"], "dur": 9.0, "wind": 0.8 if act["list"] == "start" else 0.5})
	var p: Dictionary = act["peril"]
	p["f"] = f
	p["far"] = far + (0.9 if act["wall"] else 0.0)
	p["x"] = m.world.x
	p["y"] = m.world.y


func _run(m) -> void:
	act["gone"] = 0.0
	act["base"] = eighth(act["way"])
	# (his lane as it is from where his winding up has brought him)
	var lane := _open(m, act["way"])
	act["far"] = lane[0]
	act["wall"] = lane[1]
	act["peril"]["far"] = float(lane[0]) + (0.9 if lane[1] else 0.0)
	act["peril"]["x"] = m.world.x
	act["peril"]["y"] = m.world.y
	_list(m, "run")
	_sound(m, "fire", 0.9)


func _running(m, dt: float, hero) -> void:
	var f: Vector2 = act["way"]
	var on := minf(float(RUN["pace"]) * m.slow() * dt, float(act["far"]) - float(act["gone"]))
	m.world += f * on
	act["gone"] += on
	var t1: float = act["lt"]
	if floori(t1 / 0.133) > floori((t1 - dt) / 0.133):
		hero.kick(1.6)
		_sound(m, "step_stone", 1.0)
		Fx.wake(m, m.world, f)
	var d: Vector2 = hero.world - m.world
	var ahead := d.dot(f)
	if not act["struck"].has("engine%d" % act["runs"]) and absf(d.cross(f)) < float(RUN["wide"]) + HERO_R and ahead > -0.5 and ahead < float(RUN["before"]):
		if hero.alive and m.mgr.perils._st_free():
			act["struck"]["engine%d" % act["runs"]] = true
			Fx.hurt(m, hero, float(act["dmg"]) * float(HARD["engine"]))
			if hero.has_method("knock"):
				hero.knock((f + f.orthogonal() * signf(f.cross(d)) * 0.8).normalized(), 1.2)
	if float(act["gone"]) < float(act["far"]) - 0.01:
		return
	act["peril"]["gone"] = true
	if not act["wall"]:
		_list(m, "brake")
		_sound(m, "chain_snap", 0.9)
		_sound(m, "anvil", 0.4)
		return
	hero.kick(5.0)
	_sound(m, "slam", 1.0)
	_sound(m, "slab_quake", 0.8)
	Fx.wall(m, m.world + f * 0.9, f)
	if (m.life < m.max_life * 0.5 or act.has("up")) and int(act["runs"]) == 1:
		act["runs"] = 2
		act["peril"] = null
		_aim(m, hero)
		_list(m, "wheel")
		return
	_sound(m, "door", 1.0)
	_list(m, "crash")
	# (his doors burst: a heap of his own coals before him)
	for i in int(HEAP["n"]):
		var o: Vector2 = m.world + f * (-0.85 + 0.85 * randf()) + f.orthogonal() * ((i + 0.5) / HEAP["n"] - 0.5) * 2.4
		o = _falls(m, m.world, o)
		if o == Vector2.INF:
			continue
		Fx.lay(m, "coal", o, {"from": m.world + f * 0.3, "high": 1.0, "flight": 0.16 + 0.03 * i, "burns": HEAP["burns"], "dmg": act["dmg"], "own": randi() % 1000, "dur": 4.6})


## Out of his braking straight into the first swing: which way, chosen before he is round, and the floor before the blade going hot in time.
func _into_shovel(m, hero) -> void:
	var back := -(act["base"] as Vector2)
	var want := eighth(hero.world - m.world)
	act["next"] = want if want.dot(back) > 0.6 else (eighth(back.rotated(PI / 4.0)) if back.cross(want) > 0.0 else eighth(back.rotated(-PI / 4.0)))
	var left: Vector2 = spot(Vector2.ZERO, act["base"], root_of("brake", 0.6) - root_of("brake", 0.3))
	_lay_sweep(m, m.world + left, act["next"], COCKED - 0.3)
	act["dmg"] = m._roll()


# --- THE BLOWOUT ---

func _swell(m, t0: float, t1: float, hero) -> void:
	if _at(t0, t1, 0.18):
		_sound(m, "slam", 0.6)
		_sound(m, "anvil", 0.7)
		hero.kick(2.0)
	if _at(t0, t1, 1.24 - BURSTS_AT * pace()):
		# (he is heard: as he overheats: the whistle climbs, and bursts as his doors do)
		m.mgr.sfx.play_path("res://assets/sound/stoker2_roar_2.mp3", 0.0)
	for at in [0.62, 0.84, 1.02]:
		if _at(t0, t1, at):
			_sound(m, "chain_snap", 0.6)
			Fx.sparks(m, m.world, 8, 1.2)
	if _at(t0, t1, 0.5):
		# (every coal that lies in the hall flares up)
		for p in m.mgr.perils.list:
			if p["kind"] == "sa" and p["a"] == "coal":
				p["flare"] = 1.2
	hero.kick(0.6 * clampf(t1 - 0.4, 0.0, 1.0))


func _open_up(m, hero) -> void:
	fierce = true
	var f: Vector2 = act["base"]
	act["base0"] = f
	act["turned"] = 0.0
	act["home"] = m.world
	act["pic"] = 0
	var s: Array = table("swell")["shovel"]
	act["shovel"] = Fx.lay(m, "shovel", spot(m.world, f, Vector2(s[0], s[1])), {"f": f, "root": m.world, "dur": 9.0})
	_sound(m, "door", 1.0)
	_sound(m, "explode", 0.8)
	hero.kick(4.0)
	_list(m, "jet")


## How far he is turned `t` seconds into it, degrees to his right.
static func turned(t: float) -> float:
	var u := clampf(t / float(JET["round"]), 0.0, 1.0)
	return 360.0 * (0.35 * u * u + 0.65 * u if u < 1.0 else 1.0)


func _jet(m, t0: float, t1: float, hero) -> void:
	var a := turned(t0)
	var b := turned(t1)
	# (driven back round a ring by his own fire: back where he was as he is once round)
	var r: float = JET["circle"]
	var p := func(deg: float) -> Vector2: return spot(Vector2.ZERO, act["base0"], Vector2(-sin(deg_to_rad(deg)), 1.0 - cos(deg_to_rad(deg))) * r)
	_carry(m, p.call(b) - p.call(a))
	act["turned"] = b
	# (his pictures: a quarter of the turn, twelve of them, seen from the way that quarter begins)
	var q := floori(minf(b, 359.0) / 7.5)
	act["pic"] = q % 12
	act["base"] = eighth(way(act["base0"], -90.0 * (q / 12)))
	m.face = act["base"]
	if floori(t1 / 0.2) > floori(t0 / 0.2):
		hero.kick(1.4)
		_sound(m, "fire", 0.9)
	var f := facing(m)
	var peril: Dictionary = act["peril"]
	peril["on"] = true
	peril["now"] = b
	peril["o"] = m.world
	peril["reach"] = reach(m, m.world, f)
	if not act["struck"].has("jet"):
		var d: Vector2 = hero.world - m.world
		var ahead := d.dot(f)
		if ahead > 0.2 and ahead < float(peril["reach"]) + 0.2 and absf(d.cross(f)) < float(JET["wide"]) * (0.7 + 0.12 * ahead) + HERO_R * 0.5:
			_strike(m, hero, "jet")
	if t1 >= float(JET["round"]):
		peril["gone"] = true
		act["base"] = act["base0"]
		m.world = act["home"]
		# (from here his shovel is in his own pictures, where it stood)
		act["shovel"]["gone"] = true
		_list(m, "cough")


## How far his fire goes that way before a wall.
static func reach(m, o: Vector2, f: Vector2) -> float:
	var far := 0.4
	while far < float(JET["long"]):
		var q := o + f * (far + 0.15)
		if not m.mgr.map.open_at(floori(q.x), floori(q.y)):
			break
		far += 0.15
	return far


func _break_off() -> void:
	if act != null:
		for k in ["peril", "shovel"]:
			if act.get(k) != null:
				act[k]["gone"] = true
	act = null
	_to("stand")


func died(m) -> void:
	# (his death's pictures, and his gear by them, go by the way he truly faces)
	m.face = eighth(facing(m))
	_break_off()
	super.died(m)


# --- WHAT IS HEARD ---

## HIS OWN VOICE, of iron and steam, heard three times: as he comes (boss_cines/stoker.gd), as he overheats, as he dies; files of their own (stoker2_...), so that
## today's still sound with his switch off. In the second his doors burst this long after its beginning.
const BURSTS_AT := 0.88

## A blow on him rings on iron, one of three, a semitone up or down by chance, no oftener than every 0.6 s. (In place of today's moans: monster.gd _take.)
var _rang := -1.0
func rings(m, dmg: float, crit: bool) -> void:
	var hard: bool = crit or dmg >= m.max_life * 0.04
	Fx.jerk(m, 1.0 if hard else 0.5)
	var now := Time.get_ticks_msec() / 1000.0
	if now - _rang < 0.6:
		return
	_rang = now
	var sfx = m.mgr.sfx
	sfx.play("stoker2_clang", -5.0 if hard else -8.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pow(2.0, [-1.0, 0.0, 1.0].pick_random() / 12.0)


## (his death: the iron sinks, and at 3.3 s, as the last of him lies still, the door falls shut)
func dies_aloud(m) -> void:
	m.mgr.sfx.play_path("res://assets/sound/stoker2_death_1.mp3", 0.0)


## (stoker.gd died plays the game's own cry of one that has no voice: he has one)
func _sound(m, sound: String, vol: float) -> void:
	if sound != "monster_die":
		super._sound(m, sound, vol)
