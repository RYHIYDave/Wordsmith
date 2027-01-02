## THE STONE GUARDIAN: HE WAS A STATUE. He sits in a row of his brothers till you have gone by (in_pyramid.gd seats him, wakes him, and sits him down again
## if you get away). THE FLAT HAND: up it goes, the place under it marked for a second; it breaks the floor, and it falls on his own side too.
## THE DRUM: with a pillar near he goes to it, tears its top drum off, swings it back and bowls it straight along the floor. Half his life gone he
## is down on his knees for some seconds, and only his head follows you. He ends as he began: a statue.
##   THE HAND (list `attack`, 128 frames): marked at 28, lands at 56.   THE DRUM (list `drum`, 124 frames): torn loose at 34, its way marked from 48, let go at 72.
extends "res://scripts/tombfolk/tomb.gd"

const GAIT := {"pace": 0.6545, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.3, "trueBack": true}
const ACTS := [
	{"id": "tomb_guardian:hand", "clip": "attack", "long": 128.0 / 30.0, "hit": 56.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 3.7, "forced": true},
	{"id": "tomb_guardian:drum", "clip": "drum", "long": 124.0 / 30.0, "hit": 72.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 14.0, "forced": true},
]
## (where his hand comes down: before him, and to his right; how wide it breaks the floor)
const HAND := [110.0 * 1.1 / 39.19, 14.0 * 1.1 / 39.19]
const R := 1.65
## (how far before him the pillar is that he takes the drum from; where the drum leaves him; half its breadth)
const HUG := 52.0 * 1.1 / 39.19
const LEAVES := [100.0 * 1.1 / 39.19, 16.0 * 1.1 / 39.19]
const DRUM_HALF := 0.75
const DOWN := 44.0
const KNEELS := 3.4


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`sit`: he is a statue; `wake`: frames of his waking; `down`: frames since he fell to his knees; `pillar`: the one he may take, in_pyramid.gd's)
func spawned(_m) -> void:
	a1 = {"sit": false, "wake": -1.0, "down": -1.0, "fell": false, "pillar": null, "half": false, "spot": null, "foot": 0, "sulk": 0.0}


## HOW MUCH OF A BLOW HE FEELS: he is stone. Walking, waiting, winding up, a little; on his knees next to nothing; WHOLE only while what he struck with is still
## down: from each great blow till he has drawn himself up again. Then the fire stands bright in his joints, and he is not grey (shown).
const FEELS := {"stone": 0.2, "knees": 0.06, "open": 1.0}
func takes(_m, dmg: float, _skill := -1, _dot := false) -> float:
	if float(a1["down"]) >= 0.0:
		return dmg * float(FEELS["knees"])
	return dmg * float(FEELS["open"] if open_now() else FEELS["stone"])


func open_now() -> bool:
	return act != null and float(act["t"]) >= float(ACTS[int(act["i"])]["hit"]) and float(act["t"]) < float(ACTS[int(act["i"])]["long"]) - 0.35


## (he does not fall before he has been on his knees and up again)
func life_floor(m) -> float:
	return m.max_life * 0.4 if not a1["fell"] or float(a1["down"]) >= 0.0 else 0.0


var _half: Sprite2D = null
## HALF HIS FACE IS GONE the second time: what of each of his pictures that changes, laid over it.
func _face_of(m, its: Dictionary) -> void:
	if not a1["half"]:
		if _half != null and is_instance_valid(_half):
			_half.visible = false
		return
	if _half == null or not is_instance_valid(_half):
		_half = Sprite2D.new()
		_half.centered = false
		_half.region_enabled = true
		_half.set_meta("low", false)
		m._sprite.add_child(_half)
	var list: String = its.get("list", m._list)
	var move: String = {"idle": "stand", "reel": "hurt"}.get(list, list)
	var K: Dictionary = preload("res://scripts/tombfolk/sheets.gd").of("halfface")
	_half.visible = K["moves"].has(move)
	if not _half.visible:
		return
	var n: int = K["moves"][move]["frames"]
	var i: int = int(its["i"]) if its.has("i") else (int(m._anim_t * FPS) % n if list in ["idle", "walk"] else mini(int(m._anim_t * FPS), n - 1))
	var side: int = m.art.way_side(m.face.x, m.face.y)
	var q: Array = K["pics"][int(K["moves"][move]["sides"][str(side)][clampi(i, 0, n - 1)])]
	_half.texture = K["sheets"][int(q[0])]
	_half.region_rect = Rect2(q[1], q[2], q[3], q[4])
	_half.offset = Vector2(q[5], q[6])
	_half.material = hot("halfface") if burns(m) else Ink.ink(TDIR, "halfface")


func flash_k(_m) -> float:
	return 0.4


func reachable(m) -> bool:
	return m.dead or not (a1["sit"] or float(a1["wake"]) >= 0.0)


func shown(m) -> Dictionary:
	var its := _shown(m)
	_face_of(m, its)
	# (grey while he is stone; the light comes up in him with each opening)
	if not m.dead:
		var stone: bool = not a1["sit"] and float(a1["wake"]) < 0.0 and not open_now()
		m._sprite.modulate = m._sprite.modulate.lerp(Color(0.62, 0.62, 0.72) if stone else (Color.WHITE if a1["sit"] or float(a1["wake"]) >= 0.0 else Color(1.16, 1.1, 1.06)), 0.16)
	return its


func _shown(m) -> Dictionary:
	var its := super.shown(m)
	if m.dead or not its.is_empty():
		return its
	if a1["sit"]:
		return {"list": "seat", "i": 0}
	if float(a1["wake"]) >= 0.0:
		return {"list": "wake", "i": floori(float(a1["wake"]))}
	var d: float = a1["down"]
	if d >= 0.0:
		if d < DOWN:
			return {"list": "felled", "i": floori(d)}
		if d < DOWN + KNEELS * FPS:
			# (his head goes where the hero goes: nine pictures of it, from his right to his left)
			var h: Vector2 = m.mgr.hero.world - m.world if m.mgr.hero != null else m.face
			var a := rad_to_deg(way4(m.face).angle_to(h))
			return {"list": "looks", "i": clampi(roundi(-a / 17.0) + 4, 0, 8)}
		return {"list": "felled", "i": clampi(roundi(DOWN - 1.0 - (d - DOWN - KNEELS * FPS)), 0, 43)}
	return its


func _quake(m, k: float) -> void:
	var h = m.mgr.hero
	if h != null and h.world.distance_to(m.world) < 9.0:
		h.kick(5.0 * k * clampf(1.3 - h.world.distance_to(m.world) / 9.0, 0.2, 1.0))


func tick(m, dt: float, dist: float, hero) -> bool:
	if act != null:
		if a1["fell"] or m.life >= m.max_life * 0.5:
			return false
		# (whatever he was at, it is over)
		act = null
		m.mgr.perils.drop(m, ["lane"])
	a1["sit"] = false
	a1["wake"] = -1.0
	m.state = "chase"
	if float(a1["down"]) >= 0.0:
		var f0: float = a1["down"]
		var f1 := f0 + dt * FPS
		a1["down"] = f1
		for q in [[14.0, 0.6], [26.0, 1.0]]:
			if f0 < q[0] and f1 >= q[0]:
				_quake(m, q[1])
				sound(m, "slam", 0.8 * q[1])
				dust(m, m.world + m.face * 0.4, 46.0)
		if f0 < DOWN + KNEELS * FPS and f1 >= DOWN + KNEELS * FPS:
			# HE GETS UP A SECOND TIME: half his face stays on the floor
			a1["half"] = true
			_quake(m, 1.2)
			sound(m, "ledge_crumble", 1.0)
			sound(m, "stone_aggro", 1.0)
			var D = floor_of(m)
			if D != null and D.has_method("burst"):
				D.burst(m.world, 16, 130.0, "#c9a878", 150.0)
				D.burst(m.world, 10, 90.0, "#ff5fa8", 150.0)
		if f1 >= DOWN * 2.0 + KNEELS * FPS:
			a1["down"] = -1.0
			m._cd = 0.3
		return true
	if not a1["fell"] and m.life < m.max_life * 0.5:
		a1["fell"] = true
		a1["down"] = 0.0
		mode = "stand"
		m.face = way4(m.face)
		sound(m, "stone_hurt", 0.9)
		return true
	if not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	var k: float = m.speed * m.slow() * m.rage()
	# THE PILLAR: gone to, if it still has its drum and the hero is not at his feet; the second time he goes for it whatever is at his feet
	var P = a1["pillar"]
	if P != null and not P["taken"] and los and (dist > 3.0 or a1["half"]) and dist < 13.0 and m.world.distance_to(P["at"]) < 8.0:
		if a1["spot"] == null:
			a1["spot"] = _spot(m, P["at"], hero)
			a1["sulk"] = 9.0
		a1["sulk"] = float(a1["sulk"]) - dt
		if a1["spot"] is Vector2 and float(a1["sulk"]) > 0.0:
			var s: Vector2 = a1["spot"]
			var to: Vector2 = s - m.world
			if to.length() < 0.12 and book(m, 72.0 / FPS + 0.3):
				m.world = s
				start_act(m, ACTS, 1, hero)
				m.face = way4(P["at"] - s)
				return true
			if to.length() >= 0.12:
				goes(m, to, minf(k, to.length() / dt), dt, float(GAIT["pace"]))
				_steps(m)
				_show(m)
				return true
	else:
		a1["spot"] = null
	# (at his very feet his hand does not reach: he gives ground till it does, if there is any)
	if los and dist < 1.75:
		var back: Vector2 = (m.world - hero.world) / maxf(0.01, dist)
		if goes(m, back, k, dt, float(GAIT["pace"]), false):
			turn(m, -back)
			_steps(m)
			_show(m)
			return true
	if los and m._cd <= 0.0 and dist < float(ACTS[0]["far"]) and book(m, float(ACTS[0]["hit"])):
		start_act(m, ACTS, 0, hero)
		return true
	var way: Vector2 = (hero.world - m.world) / maxf(0.01, dist) if los and dist < 4.0 else Lanes.way(m, hero)
	if (los and dist < float(GAIT["stopAt"])) or way == Vector2.ZERO:
		turn(m, hero.world - m.world)
		stands_still(m)
		gt += dt
		_show(m)
		return true
	goes(m, way, k, dt, float(GAIT["pace"]))
	_steps(m)
	_show(m)
	return true


## Where he stands to take the drum: of the four sides of the pillar the nearest that is free, never the one from which the hero is straight behind it.
func _spot(m, at: Vector2, hero):
	var best = null
	for w: Vector2 in WAYS:
		var s := at - w * HUG
		if not m.mgr.clear(s.x, s.y, 0.42) or w == way4(hero.world - at):
			continue
		if best == null or s.distance_to(m.world) < (best as Vector2).distance_to(m.world):
			best = s
	return best if best != null else false


## (each foot that comes down)
func _steps(m) -> void:
	var n := floori(gt * FPS / 30.0)
	if n != int(a1["foot"]):
		a1["foot"] = n
		_quake(m, 0.3)
		sound(m, "slam", 0.3)
		dust(m, m.world, 20.0)


func start(m, a: Dictionary, hero) -> void:
	turn(m, hero.world - m.world)
	# (the second time he is quicker)
	if a1["half"]:
		act["rate"] = 1.18
	sound(m, "atkStone", 0.9)


func hand_at(m) -> Vector2:
	return m.world + way4(m.face) * float(HAND[0]) - left_of(way4(m.face)) * float(HAND[1])


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if a["clip"] == "attack":
		if t1 * FPS < 28.0:
			turn(m, hero.world - m.world)
		if crossed(t0, t1, 28.0 / FPS):
			m.face = way4(m.face)
			peril(m, "tomb:hand", hand_at(m), {"hit": 28.0 / FPS, "dur": 28.0 / FPS + 7.0, "a": R, "roll": m._roll() * float(a["dmg"])})
		if crossed(t0, t1, 50.0 / FPS):
			sound(m, "swing", 1.0)
		if crossed(t0, t1, float(a["hit"])):
			_quake(m, 1.5)
			sound(m, "slam", 1.0)
			sound(m, "slab_quake", 0.8)
		return
	var P = a1["pillar"]
	if crossed(t0, t1, 10.0 / FPS) and P != null:
		P["taken"] = true
		P["show"].call(1)
	if crossed(t0, t1, 34.0 / FPS):
		_quake(m, 0.8)
		sound(m, "ledge_crumble", 0.9)
		dust(m, P["at"] if P != null else m.world, 40.0)
	if crossed(t0, t1, 48.0 / FPS):
		# (he turns with it: to him, by the nearest of the ways that is not the pillar's)
		var d: Vector2 = hero.world - m.world
		var w := way4(d)
		if P != null and w == way4(P["at"] - m.world):
			w = Vector2(0, signf(d.y) if d.y != 0.0 else 1.0) if w.x != 0.0 else Vector2(signf(d.x) if d.x != 0.0 else 1.0, 0)
		m.face = w
		var from := _leaves(m)
		a1["lane"] = _runs(m, from, w)
		m.mgr.perils.lane(m, from, from + w * float(a1["lane"]), DRUM_HALF, 24.0 / FPS)
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.perils.drop(m, ["lane"])
		sound(m, "golem_boulder", 1.0)
		_quake(m, 0.9)
		var o := _leaves(m)
		peril(m, "tomb:drum", o, {"fx": way4(m.face).x, "fy": way4(m.face).y, "dur": 5.0, "a": 7.4, "b": float(a1.get("lane", 6.0)), "roll": m._roll() * float(a["dmg"]), "hits": {}})


func _leaves(m) -> Vector2:
	var w := way4(m.face)
	return m.world + w * float(LEAVES[0]) - left_of(w) * float(LEAVES[1])


## How far the drum will run: to the first wall, or till it is spent.
static func _runs(m, from: Vector2, w: Vector2) -> float:
	var l := 0.0
	while l < 13.0 and m.mgr.clear(from.x + w.x * (l + 0.6), from.y + w.y * (l + 0.6), 0.42):
		l += 0.25
	return maxf(1.0, l)


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])


func died(m) -> void:
	m.face = way4(m.face)
	sound(m, "ledge_crumble", 1.0)
	m.mgr.after(28.0 / FPS, func():
		if is_instance_valid(m):
			_quake(m, 1.4)
			sound(m, "slam", 1.0)
			dust(m, m.world, 60.0))
