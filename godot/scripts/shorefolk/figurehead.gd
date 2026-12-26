## THE FIGUREHEAD: a carved lion off a ship's bow, and no hind legs. HEAVE, SLIDE, HEAVE: it throws both claws out, digs them in, and hauls itself and the beam it was bolted to after them; between two
## heaves it lies still. IT LUNGES WITH ITS WHOLE WEIGHT (it draws back on its claws, its mane on end: the warning), claws and jaws on one; AND THE BEAM COMES ROUND AFTER IT, behind it from one side to
## the other, and knocks down whoever thought he was safe there. One who stands behind it as it lies gets the beam alone. IT IS WOOD: splinters and gold leaf, and never blood. At its end its head comes off.
extends "res://scripts/shorefolk/folk.gd"

const GAIT := {"pace": 1.0, "cycle": 40.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.3, "slack": 0.3, "trueBack": true}
const ACTS := [
	{"id": "shore:lunge", "clip": "attack", "long": 66.0 / 30.0, "hit": 27.0 / 30.0, "dmg": 1.0, "cooldown": 1.0, "first": 0.3, "after": 0.7, "near": 0.0, "far": 3.7, "forced": true},
	{"id": "shore:beam", "clip": "swing", "long": 52.0 / 30.0, "hit": 21.0 / 30.0, "dmg": 0.8, "cooldown": 0.6, "first": 0.0, "after": 0.5, "near": 0.0, "far": 3.1, "forced": true},
]
## (a heave: from this frame of its walk to that it is carried, so far in all; so many times as fast as painted)
const HEAVES := [16.0, 31.0]
const GOES := 0.95
const QUICK := 1.75
## (the lunge: in the air from, till; how far at the most; its jaws so far before it, so wide; the beam: how long, and between which frames it passes behind it)
const LEAPS := [20.0, 27.0]
const FAR := 2.3
const JAWS := 1.25
const WIDE := 0.85
const BEAM := 3.0
const ROUND := [[31.0, 0.9], [34.0, 1.5], [38.0, -1.5]]
const SWING := [[18.0, -1.25], [21.0, 0.1], [24.0, 1.5], [28.0, 1.75]]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`row`: one of the wreckers' row, shore/shore_way.gd: wood among wood till he is near or strikes it; its head goes after him while he looks away)
func spawned(m) -> void:
	a1 = {"beam": false, "leap": Vector2.ZERO, "row": m.a1_in is Dictionary and m.a1_in.has("row"), "look": 0.0}


func shown(m) -> Dictionary:
	super.shown(m)
	if bool(a1.get("row", false)) and not m.dead:
		return {"list": "look", "i": clampi(roundi((float(a1["look"]) + 1.0) * 2.0), 0, 4)}
	return {}


## (struck, a thing as pale as it flashes less)
func flash_k(_m) -> float:
	return 0.35


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	if bool(a1.get("row", false)):
		var W := preload("res://scripts/shore/shore_way.gd")
		if W.looks_away(hero, m.world):
			a1["look"] = move_toward(float(a1["look"]), W.head_at(m.world, hero.world), dt * 1.6)
		m.face = Vector2(1, 0)
		m.state = "chase"
		if a1.has("stir"):
			a1["stir"] = float(a1["stir"]) - dt
		if dist > 3.0 and _struck > 0.5 and float(a1.get("stir", 1.0)) > 0.0:
			return true
		# (it was never wood alone; and the others of the row that are not follow it, one after another)
		var n := 0
		for o in m.mgr.list:
			if is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and o.h2 != null and bool(o.h2.a1.get("row", false)) and not o.h2.a1.has("stir") and o.world.distance_to(m.world) < 12.0:
				n += 1
				o.h2.a1["stir"] = 0.55 * n
		a1["row"] = false
		voice(m, "moor_head_wakes", 1.0)
		chips(m, m.world, 8, 20.0, 0.5)
		puff(m, m.world, 26.0)
	if cds.size() != ACTS.size():
		cds = [0.4 * m.own_seed, 0.0]
	for k in cds.size():
		cds[k] -= dt * m.rage()
	m.state = "chase"
	var to: Vector2 = hero.world - m.world
	var los: bool = hero.alive and dist < 16.0 and m.sees_hero(hero)
	var behind: bool = absf(m.face.angle_to(to)) > 1.75
	if los and m._cd <= 0.0:
		if behind and dist <= float(ACTS[1]["far"]) and cds[1] <= 0.0:
			var f: Vector2 = m.face
			start_act(m, ACTS, 1, hero)
			m.face = one_of_four(f)
			return true
		if not behind and dist <= float(ACTS[0]["far"]) and cds[0] <= 0.0 and absf(m.face.angle_to(to)) < 0.8 and my_turn(m, 2, 0.5, 1.0):
			start_act(m, ACTS, 0, hero)
			return true
	var go: bool = hero.alive and (dist > float(GAIT["stopAt"]) or not los or behind)
	if mode != "walk":
		gt += dt
		if go:
			_to("walk")
		elif dist > 0.01:
			m.face = turned(m.face, to, dt * 1.2)
		_show(m)
		return true
	# HEAVE, SLIDE, HEAVE
	var way: Vector2 = to.normalized() if los and dist < 7.0 else m.mgr.flow_dir(m.world)
	if m.cw_lost and not los:
		way = m.lost_way()
	var k: float = m.slow() * m.rage() * m.speed / float(KINDS[m.kind]["speed"])
	var f0 := fmod(gt * FPS, 40.0)
	gt += dt * QUICK * k
	var f1 := f0 + dt * FPS * QUICK * k
	var c0 := smooth((f0 - HEAVES[0]) / (HEAVES[1] - HEAVES[0]))
	var c1 := smooth((f1 - HEAVES[0]) / (HEAVES[1] - HEAVES[0]))
	if f1 > 6.0 and f1 < 16.0:
		m.face = turned(m.face, way, dt * 5.0)
	else:
		m.face = turned(m.face, way, dt * 1.2)
	went(m, m.face * (c1 - c0) * GOES)
	if crossed(f0, f1, 15.0):
		for s: float in [1.0, -1.0]:
			puff(m, m.world + m.face * 1.5 + left_of(m.face) * 0.62 * s, 9.0)
		voice(m, "moor_fig_drag", 0.8, 0.3)
	if crossed(f0, f1, 18.0):
		peril(m, "shore:drag", m.world - m.face * 2.2, {"dur": 3.0, "b": randf() * 100.0, "fx": m.face.x, "fy": m.face.y})
	if f1 >= 40.0 and not go:
		_to("stand")
	_show(m)
	return true


## (it reels only from a blow it feels: not at every one)
func _show(m) -> void:
	if m.state != "act" and _struck < 0.4 and float(a1.get("reeled", -9.0)) < float(m.mgr.perils._clock) - 2.0:
		a1["reeled"] = m.mgr.perils._clock
	if m.state != "act" and _struck < 0.4 and float(m.mgr.perils._clock) - float(a1.get("reeled", -9.0)) < 0.4:
		super._show(m)
		return
	if m.state == "act":
		return
	m._set_list("walk" if mode == "walk" else "idle")
	m._anim_t = gt


func start(m, a: Dictionary, hero) -> void:
	a1["beam"] = false
	voice(m, "moor_fig_back", 1.0, 0.4)
	if a["clip"] == "attack":
		a1["leap"] = m.face * 0.5


static func _at(K: Array, f: float) -> float:
	for i in range(1, K.size()):
		if f <= float(K[i][0]):
			return lerpf(K[i - 1][1], K[i][1], smooth((f - float(K[i - 1][0])) / (float(K[i][0]) - float(K[i - 1][0]))))
	return K[-1][1]


## The beam goes round behind it, from `f0` to `f1`: whoever it meets is swept off his feet, the way it goes.
func _sweeps(m, hero, K: Array, f0: float, f1: float, mult: float) -> void:
	if f1 < float(K[0][0]) or f0 > float(K[-1][0]) or bool(a1["beam"]):
		return
	var from := _at(K, maxf(f0, float(K[0][0])))
	var till := _at(K, f1)
	var to: Vector2 = hero.world - m.world
	if to.length() > BEAM or to.length() < 0.35:
		return
	# (told as its pictures tell it: from straight behind it, to its left)
	var at := -wrapf(to.angle() - (-m.face).angle(), -PI, PI)
	var lo := minf(from, till) - 0.16
	var hi := maxf(from, till) + 0.16
	if at < lo or at > hi:
		return
	a1["beam"] = true
	var push := to.normalized().rotated(-signf(till - from) * PI * 0.35)
	hit_hero(m, hero, mult, push, 1.1, 4.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	if a["clip"] == "swing":
		if crossed(f0, f1, 11.0):
			voice(m, "moor_fig_sweep", 1.0)
		_sweeps(m, hero, SWING, f0, f1, float(a["dmg"]))
		if crossed(f0, f1, 24.0):
			puff(m, m.world - m.face.rotated(-1.5) * 2.4, 18.0)
		return
	if f1 < LEAPS[0] and hero.alive:
		# (it lies aimed at him till it leaps)
		m.face = turned(m.face, hero.world - m.world, _dt * 2.4)
	if crossed(f0, f1, LEAPS[0]):
		# (its jaws come down where they are seen to: it has four pictures of itself)
		var on: Vector2 = hero.world + going(hero) * 0.12
		m.face = one_of_four(m.face)
		a1["leap"] = (on - m.face * JAWS - m.world).limit_length(FAR)
		if (a1["leap"] as Vector2).dot(m.face) < 0.3:
			a1["leap"] = m.face * 0.3
		for s: float in [1.0, -1.0]:
			puff(m, m.world + m.face * 0.6 + left_of(m.face) * 0.8 * s, 14.0)
	var c0 := clampf((f0 - LEAPS[0]) / (LEAPS[1] - LEAPS[0]), 0.0, 1.0)
	var c1 := clampf((f1 - LEAPS[0]) / (LEAPS[1] - LEAPS[0]), 0.0, 1.0)
	if c1 > c0:
		went(m, (a1["leap"] as Vector2) * (c1 - c0))
	# (the jaws shut 0.13 s into it)
	if crossed(t0, t1, float(a["hit"]) - 0.13):
		voice(m, "moor_fig_jaws", 1.0)
	if crossed(t0, t1, float(a["hit"])):
		var at: Vector2 = m.world + m.face * JAWS
		puff(m, at, 30.0)
		chips(m, at, 5, 14.0)
		if hero.world.distance_to(at) <= WIDE or hero.world.distance_to(m.world + m.face * 0.5) <= WIDE * 0.8:
			hit_hero(m, hero, float(a["dmg"]), m.face, 0.7, 5.0)
		elif hero.world.distance_to(m.world) < 7.0:
			hero.kick(2.0)
	if crossed(f0, f1, 29.0):
		voice(m, "moor_fig_sweep", 0.7)
	_sweeps(m, hero, ROUND, f0, f1, 0.8)
	if crossed(f0, f1, 38.0):
		puff(m, m.world - m.face.rotated(1.5) * 2.4, 18.0)


func died(m) -> void:
	chips(m, m.world + m.face * 0.4, 16, 34.0, 1.0)
	voice(m, "moor_fig_die", 1.0)
	var tree = m.get_tree()
	if tree != null:
		tree.create_timer(17.0 / FPS).timeout.connect(func() -> void:
			if is_instance_valid(m):
				puff(m, m.world + m.face * 1.2, 22.0)
				chips(m, m.world + m.face * 1.1, 6, 8.0, 1.0))


## (a blow on it rings on oak, and takes a splinter off it)
func rings(m, _dmg: float, crit: bool) -> void:
	chips(m, m.world + m.face * 0.4, 5 if crit else 2, 26.0, 0.4)
	voice(m, "moor_mast_chip", 0.35, 0.3)
