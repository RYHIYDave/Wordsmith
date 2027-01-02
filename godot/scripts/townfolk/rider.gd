## THE CAMEL RAIDER ON FOOT: thrown from the hump he goes over once in the air, comes down on his shoulders and up onto his feet with the pole still
## in his hand; then he keeps a pole's length off, side-on, and reaps: wound up till his back is to you, and the hook all the way round before him.
extends "res://scripts/townfolk/town.gd"

const GAIT := {"pace": 3.6, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.4, "slack": 0.4, "trueBack": true}
const ACTS := [
	{"id": "town_rider:reap", "clip": "attack", "long": 44.0 / 30.0, "hit": 19.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.1, "near": 0.0, "far": 2.7, "forced": true},
]
const REACH := 2.9
const FLIES := 46.0 / 30.0
## (src/art/town_rider.ts: he comes to stand so far behind where he was thrown from)
const BACK := 132.0 * 1.1 / 39.19


## One thrown off `K`, the beast facing `way`, `room` tiles open behind it.
static func thrown(K, way: Vector2, room: float) -> void:
	var mgr = K.mgr
	if not mgr._figures.has("town_rider"):
		var F := load("res://scripts/dunefolk/folk.gd")
		mgr._figures["town_rider"] = load("res://scripts/baked_figure.gd").new(Deal.DIR, "town_rider", F.info())
	var W: Dictionary = Deal.OWN["town_rider"]
	if not mgr._defs.has("town_rider"):
		var D: Dictionary = (mgr._defs[K.kind] as Dictionary).duplicate(true)
		D["kind"] = "town_rider"
		for k in ["name", "radius", "speed", "size"]:
			D[k] = W[k]
		mgr._defs["town_rider"] = D
	var d := {}
	for id in ["town_camel"]:
		d = (mgr._any[id] as Dictionary).duplicate(true)
	d["kind"] = "town_rider"
	d["figure"] = "town_rider"
	d["r"] = W["radius"]
	d["speed"] = W["speed"]
	d["name"] = K.title if K.get("title") is String and K.title != "" else W["name"]
	d["maxLife"] = roundf(K.max_life * 0.26)
	d["life"] = d["maxLife"]
	d["dmgMin"] = K.dmg_min * 0.84
	d["dmgMax"] = K.dmg_max * 0.84
	d["words"] = K.words.duplicate()
	d["xp"] = 0
	d["a1"] = null
	var m = mgr.call_up_as(d, K.world, K.pack_id, way)
	if m == null:
		return
	m.h2.a1["fly"] = 0.0
	m.h2.a1["room"] = room
	var D2 = mgr.main.get("desert") if mgr.main != null else null
	if D2 != null and D2.get("_packs") is Dictionary and D2._packs.has(K.pack_id):
		D2._packs[K.pack_id]["all"].append(m)


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	a1 = {"fly": -1.0, "room": 9.0, "way": 1.0 if m.own_seed > 0.5 else -1.0, "round": randf_range(0.5, 1.2)}


func reachable(_m) -> bool:
	return float(a1["fly"]) < 0.0


func aloft(_m) -> bool:
	return float(a1["fly"]) >= 0.0


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty() or m.dead:
		return its
	if float(a1["fly"]) >= 0.0:
		return {"list": "fly", "i": int(float(a1["fly"]) * FPS)}
	return {}


func tick(m, dt: float, dist: float, hero) -> bool:
	if float(a1["fly"]) >= 0.0:
		var f0 := float(a1["fly"])
		var f1 := f0 + dt
		a1["fly"] = f1
		m.state = "chase"
		# (a wall behind him: he comes down short of it)
		if float(a1["room"]) < BACK and f1 < 0.7:
			m.world += m.face * (BACK - float(a1["room"]) + 0.3) * dt / 0.7
		if crossed(f0, f1, 19.0 / FPS):
			sound(m, "slam", 0.35)
			fx(m).put("puff", m.world - m.face * 2.4)
		if f1 >= FLIES:
			a1["fly"] = -1.0
			m.world -= m.face * BACK
			if not m.mgr.clear(m.world.x, m.world.y, 0.3):
				m.world = m.mgr.main._free_near(m.world)
			m._cd = 0.3
		return true
	if m.state == "act" or act != null or not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	var to: Vector2 = hero.world - m.world
	a1["round"] = float(a1["round"]) - dt
	if los and dist <= 2.6 and m._cd <= 0.0 and float(a1["round"]) <= 0.0 and Deal.book(m, float(ACTS[0]["hit"])):
		start_act(m, ACTS, 0, hero)
		return true
	var v := toward(m, hero)
	if los and dist < 3.4:
		var out := -to / maxf(0.01, dist)
		v = (Vector2(-out.y, out.x) * float(a1["way"]) + out * (2.2 - dist) * 1.4 + room(m, hero, 1.0, 1.6)).normalized()
	if not gone_by(m, v, m.speed * (0.55 if dist < 3.4 else 1.0) * m.slow() * m.rage(), dt, float(GAIT["pace"])):
		a1["way"] = -float(a1["way"])
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	sound(m, "watch_aggro", 0.35)
	var pts: Array = [m.world]
	for i in 9:
		pts.append(m.world + m.face.rotated((i - 4) / 4.0 * 1.35) * REACH)
	shape(m, pts, float(ACTS[0]["hit"]))


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "hook", 0.6)
		sound(m, "swing", 0.8)
		var r := rel(m, hero)
		if r.length() <= REACH and absf(r.angle()) <= 1.4:
			lands(m, hero, float(a["dmg"]), m.face, 0.9, 3.6)


func end(m, _a: Dictionary, _hero) -> void:
	a1["round"] = randf_range(0.6, 1.3)
	Deal.unbook(m)


func died(m) -> void:
	sound(m, "watch_death", 0.6)
