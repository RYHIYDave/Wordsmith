## THE WORM'S CULTISTS. Two of a pack stand off at THE POST and beat the floor with it, together, BOOM, BOOM, heard from far off: every CALLS
## blows two of the young come up out of the water (no more than MOST alive of theirs). FELL THEM WHILE THEY HAMMER AND NONE COME; come within
## THREAT of one and he lets go of it and fights. The others come on:
##   THE GAFF, near: the pole back over his shoulder, and over and down (0.87 s): whoever is under the hook is struck and dragged toward him.
##   THE WORM IN HIM, farther off: he doubles up, is thrown back, it stands up out of him and sways; its line is laid on the floor half a second
##   before it SNAPS (1.6 s), two tiles and three quarters.
##   HIS END: the salt climbs over him, and he stands there, of salt, till the hero's next blow by him breaks it, or STOOD seconds are gone.
extends "res://scripts/saltfolk/kin.gd"

const GAIT := {"pace": 34.0 / TILE3 / (32.0 / 30.0), "cycle": 16.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.9, "slack": 0.35, "trueBack": true}
const ACTS := [
	{"id": "salt_cultist:gaff", "clip": "attack", "long": 50.0 / 30.0, "hit": 26.0 / 30.0, "dmg": 1.05, "cooldown": 0.0, "first": 0.2, "after": 1.3, "near": 0.0, "far": 2.25},
	{"id": "salt_cultist:worm", "clip": "maw", "long": 78.0 / 30.0, "hit": 48.0 / 30.0, "dmg": 1.25, "cooldown": 6.0, "first": 1.0, "after": 1.4, "near": 1.6, "far": 3.0},
]
## (the hook's middle and how far round it bites; how far it drags him; the worm's length and half its width, and the frame its line is laid)
const HOOK := [1.75, 0.72, 0.9]
const NECK := [2.85, 0.5, 32.0]
const ROUND := 40.0 / 30.0
const CALLS := 3
const MOST := 6
const THREAT := 2.4
const HEARD := 17.0
const STOOD := 14.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`post`: he is at it; `beat` its blows so far; `t` its clock)
func spawned(m) -> void:
	a1 = {"post": false, "beat": 0, "t": 0.0, "broke": -1.0, "mine": []}


func at_post(m) -> bool:
	return bool(a1["post"]) and not m.dead and m.state != "act"


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if m.dead:
		return _stood(m)
	if at_post(m) and not (m.art.has("reel") and _struck < 0.25):
		return {"list": "boom", "i": posmod(floori(float(a1["t"]) * FPS), m.art.count(0, "boom"))}
	return its


## Of salt: whole till he is struck again.
func _stood(m) -> Dictionary:
	var long: float = m.art.length("die")
	var t: float = m._dead_for
	if t < long:
		return {}
	if float(a1["broke"]) < 0.0:
		var h = m.mgr.hero
		var struck: bool = h != null and is_instance_valid(h) and h._act != "" and h.world.distance_to(m.world) < 2.1 and (m.world - h.world).normalized().dot(h.face) > 0.1
		if struck or t > long + STOOD:
			a1["broke"] = t
			for w in [m.face, -m.face]:
				wet(m, "shards", m.world, 62.0, w)
			sound(m, "shatter", 0.7 if seen(m, m.world) else 0.0001)
			sound(m, "crystal", 0.4 if seen(m, m.world) else 0.0001)
			if struck:
				h.kick(2.6)
		return {}
	var k: float = t - float(a1["broke"])
	if k > 5.0:
		cleared(m)
		return {"hide": true}
	return at_frame("broken", k)


func tick(m, dt: float, dist: float, hero) -> bool:
	if not bool(a1["post"]):
		return false
	if m.state == "act" or act != null:
		return false
	# (he comes too near, or his fellow is alone at it and struck: he lets go)
	if dist < THREAT or not hero.alive or m.life < m.max_life * 0.6:
		a1["post"] = false
		m._cd = 0.3
		return false
	m.state = "chase"
	mode = "stand"
	var was := fmod(float(a1["t"]) * FPS, 40.0)
	a1["t"] = float(a1["t"]) + dt * m.slow()
	var now := fmod(float(a1["t"]) * FPS, 40.0)
	if was < 20.0 and now >= 20.0:
		a1["beat"] = int(a1["beat"]) + 1
		var at: Vector2 = m.world + square(m.face) * (19.0 / TILE3)
		wet(m, "jump", at, 46.0)
		ripple(m, at, 72.0)
		var loud := clampf(1.0 - (dist - 4.0) / HEARD, 0.0, 1.0)
		if loud > 0.03:
			sound(m, "slam", 0.6 * loud)
			sound(m, "trapBoom", 0.3 * loud)
		if dist < 7.0:
			hero.kick(1.0)
		if int(a1["beat"]) % CALLS == 0 and dist < 15.0:
			_call(m, hero)
	_show(m)
	return true


static func square(v: Vector2) -> Vector2:
	return Vector2(signf(v.x), 0) if absf(v.x) > absf(v.y) else Vector2(0, signf(v.y))


## Two of the young, up out of the water beyond him.
func _call(m, hero) -> void:
	a1["mine"] = a1["mine"].filter(func(o): return is_instance_valid(o) and not o.dead)
	if a1["mine"].size() >= MOST / 2:
		return
	var out: Vector2 = (m.world - hero.world).normalized()
	for i in 2:
		var at: Vector2 = m.world + out.rotated(randf_range(-1.2, 1.2)) * randf_range(1.6, 2.8)
		if dry(m, at) or not m.mgr.map.open_at(floori(at.x), floori(at.y)):
			continue
		var o = m.mgr.call_up("salt_worm", at, m.pack_id, hero.world - at)
		if o == null:
			return
		o._cd = 1.4
		a1["mine"].append(o)
		wet(m, "splash", at, 24.0)
		ripple(m, at, 56.0)
		m.mgr.used["salt_called"] = m.mgr.used.get("salt_called", 0) + 1


## (one pack, one blow at a time: before he winds up)
func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	if not may(m, float(a["hit"])):
		return false
	give_up(m)
	return true


func start(m, a: Dictionary, _hero) -> void:
	may(m, float(a["hit"]))
	sound(m, "bell_muffled" if str(a["clip"]) == "attack" else "leech_aggro", 0.4)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	if str(a["clip"]) == "attack":
		if t0 * FPS < 10.0 and to.length() > 0.05:
			m.face = to.normalized()
		if crossed(t0, t1, 10.0 / FPS):
			m.mgr.perils.lane(m, m.world + m.face * 0.6, m.world + m.face * 2.4, 0.5, 16.0 / FPS)
		if crossed(t0, t1, 24.0 / FPS):
			sound(m, "swing", 0.7)
		if crossed(t0, t1, float(a["hit"])):
			m.mgr.perils.drop(m, ["lane"])
			var at: Vector2 = m.world + m.face * float(HOOK[0])
			wet(m, "jump", at, 24.0)
			sound(m, "slam", 0.4)
			if hero.world.distance_to(at) <= float(HOOK[1]):
				# (dragged toward him)
				hit_hero(m, hero, a, -m.face, float(HOOK[2]), 3.6)
		return
	if t0 * FPS < float(NECK[2]) and to.length() > 0.05:
		m.face = m.face.lerp(to.normalized(), 0.2).normalized()
	if crossed(t0, t1, 19.0 / FPS):
		wet(m, "splash", m.world + m.face * 0.4, 24.0)
		sound(m, "colossus_bile_splash", 0.6)
	if crossed(t0, t1, float(NECK[2]) / FPS):
		m.mgr.perils.lane(m, m.world + m.face * 0.4, m.world + m.face * float(NECK[0]), float(NECK[1]) * 0.8, float(a["hit"]) - float(NECK[2]) / FPS)
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.perils.drop(m, ["lane"])
		sound(m, "atkBite", 0.8)
		wet(m, "jump", m.world + m.face * 2.6, 28.0)
		var r := rel(m, hero)
		if r.x > 0.1 and r.x <= float(NECK[0]) and absf(r.y) <= float(NECK[1]):
			hit_hero(m, hero, a, m.face, 0.9, 4.5)


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
	give_up(m)


func died(m) -> void:
	a1["post"] = false
	m.mgr.perils.drop(m, ["lane"])
	sound(m, "leech_death", 0.5)
	sound(m, "singing_stones", 0.3)
