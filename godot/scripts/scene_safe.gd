## WHILE A BOSS'S ENTRANCE HOLDS THE HERO, NOBODY TOUCHES HIM (every entrance on the stage, boss_cine.gd, and the Unfinished's own
## opening, act1/unfinished_cine.gd; nothing to say in a boss's own file). From the moment a scene begins to hold him till it lets
## him go (its end, or cut short), and AFTER seconds more:
##   NOTHING HURTS HIM: hero.gd `untouched()`, asked where every blow comes in (hurt_by) and where what burns and poisons him bites
##   (dots). What is on him stands still in time and goes on afterwards. It shows nothing: no blink, no "MISS". What a scene does
##   to him itself (the stage's `throw`, `shot` ...) moves him as before.
##   THE OTHERS GIVE WAY (`stand_by`, monster.gd step): every other waking monster breaks off what it was at. Those within NEAR tiles
##   of him, of the boss, or of the line between them look at the boss a moment, the nearest to him first, then walk off out of the
##   picture at a walk, and turn to look on; the rest stand and look. None strikes, shoots, casts or speaks; the sleepers sleep on.
##   Let go, they come on as before. Shots at the hero are out of the air at once (monsters.gd _fly).
##   What is on them stands still as well. HIS OWN FRIENDS hold their fire and stand, and the ground his moves have left (wakes.gd)
##   does nothing, their time standing still (`hero.scene_on`: heroes/tinkerer.gd, warlock.gd,
##   ranger.gd, mage.gd, companions.gd, last_words.gd).
## THE OTHER OF A PAIR (boss_cine.gd `pair`) is in the scene, not one of the others: its `cine` is the scene.
## Tied to the switch of the entrances (boss_cine.gd BOSS_INTROS): off, nothing of this is ever begun.
extends RefCounted

const AFTER := 0.6
const NEAR := 6.0
## (far enough from the three of them to stop; how far they look for such a place, steps of the floor)
const CLEAR_OF := 5.5
const LOOK_FOR := 15
## (the fastest that is still a walk, tiles a second)
const WALK := 2.2

## (the scene now, its boss and the hero it holds; null, none)
static var scene: Node = null
static var boss = null
static var hero = null
## (each monster set aside: {t: till it goes, path, i, stuck}; the places already taken; the frame a way was last looked for)
static var _ways := {}
static var _taken: Array = []
static var _planned := -1


## `sc` begins to hold the hero.
static func hold(sc: Node, m, h) -> void:
	if not load("res://scripts/boss_cine.gd").BOSS_INTROS or m == null or h == null or not is_instance_valid(h) or not h.alive:
		return
	scene = sc
	boss = m
	hero = h
	_ways = {}
	_taken = []
	h.scene_on = true


## `sc` lets him go (asked as often as it likes; another scene's hold is not touched).
static func let_go(sc: Node) -> void:
	if scene != sc or sc == null:
		return
	if hero != null and is_instance_valid(hero):
		hero.scene_on = false
		hero.scene_after = AFTER
	scene = null
	boss = null
	hero = null
	_ways = {}
	_taken = []


static func on() -> bool:
	return scene != null and is_instance_valid(scene) and hero != null and is_instance_valid(hero) and boss != null and is_instance_valid(boss)


## Whether `m` is one of the others now: what burns or poisons it stands still too (monsters.gd _dots), so that none dies of the wait.
static func sets_aside(m) -> bool:
	return on() and m != boss and m.cine != scene


## (monsters.gd _fly) Every shot at the hero but the boss's own is spent where it is (a Boneward's spear comes down there).
static func spend(shots: Array) -> void:
	if not on():
		return
	for a in shots:
		var by = a.get("src")
		if by == null or not is_instance_valid(by) or (by != boss and by.get("cine") != scene):
			a["left"] = 0.0


## (monster.gd step) True while the scene has set `m` aside: its own step is not taken.
static func stand_by(m, dt: float) -> bool:
	if not on() or m == boss or m.cine == scene or m.state == "rise":
		return false
	if m.state == "sleep":
		return true
	# (in the air, or under the floor, in the middle of something: it comes down first, and harms nobody)
	var away: bool = m.Act1.away(m)
	if (away and m.h2.get("act") != null) or (m.h2 != null and m.h2.has_method("midway") and m.h2.midway(m)):
		return false
	if not _ways.has(m):
		_set_aside(m)
	var w: Dictionary = _ways[m]
	w["t"] = float(w["t"]) - dt
	var v := Vector2.ZERO
	if float(w["t"]) <= 0.0 and not away:
		if w["path"] == null and _planned != Engine.get_process_frames():
			_planned = Engine.get_process_frames()
			w["path"] = _way_off(m)
		if w["path"] != null:
			v = _walk(m, w, dt)
	if v == Vector2.ZERO:
		var d: Vector2 = boss.world - m.world
		if d.length() > 0.01 and not away and m.carvers != "held":
			m.face = d.normalized()
	var sp := v.length() / dt if dt > 0.0 else 0.0
	if m.h2 != null and m.h2.has_method("aside"):
		m.h2.aside(m, dt, sp, hero)
	elif sp > 0.0:
		m._set_list("walkBare" if m.bare and m.art.has("walkBare") else "walk")
		# (its legs as quick as its feet)
		m._anim_t += dt * (minf(1.0, sp / maxf(0.1, m.speed)) - 1.0)
	else:
		m._set_list("standBare" if m.bare and m.art.has("standBare") else "idle")
	return true


## What it was at is broken off, as a stagger breaks it off, with the marks that warned of it; its line is over.
static func _set_aside(m) -> void:
	m.break_off()
	if m.h2 == null and m.state == "recover":
		m.state = "chase"
	m._decoy_swing = false
	m.mgr.perils.drop(m)
	m._said_t = 0.0
	_ways[m] = {"t": 0.15 + minf(1.0, 0.07 * m.world.distance_to(boss.world)), "path": null, "i": 0, "stuck": 0.0}


## How far a place is from the hero, the boss and the line between them.
static func _off(p: Vector2) -> float:
	return p.distance_to(Geometry2D.get_closest_point_to_segment(p, hero.world, boss.world))


## Whether a place is out of the picture, the camera on the boss.
static func _unseen(p: Vector2) -> bool:
	var z := maxf(1.0, float(scene.spec.get("zoom", 1.0))) if scene.get("spec") is Dictionary else 1.0
	var half: Vector2 = scene.get_viewport().get_visible_rect().size / 2.0 / z
	var d: Vector2 = m_screen(p) - m_screen(boss.world)
	return absf(d.x) > half.x or absf(d.y) > half.y


static func m_screen(p: Vector2) -> Vector2:
	return preload("res://scripts/iso.gd").to_screen(p.x, p.y)


## Its way off, a list of places to walk by: to the nearest place on the floor far enough from them and out of the picture that no
## other is making for; where there is none, the best there is; [] to stand where it is. Never nearer to them on the way than it is,
## but for a little.
static func _way_off(m) -> Array:
	var here := _off(m.world)
	if here > NEAR or m.carvers == "held" or m.speed <= 0.05 or m.bind_t > 0.0:
		return []
	var mgr = m.mgr
	var W: int = mgr.map.w
	var H: int = mgr.map.h
	var rr := minf(m.r, 0.42)
	var fly: bool = m.kind == "bat"
	var s := Vector2i(floori(m.world.x), floori(m.world.y))
	var from := {s: s}
	var steps := {s: 0}
	var open: Array[Vector2i] = [s]
	var k := 0
	var best := s
	var best_is := here + 0.7
	while k < open.size():
		var t := open[k]
		k += 1
		var p := Vector2(t) + Vector2(0.5, 0.5)
		if t != s and not _taken.any(func(q): return p.distance_to(q) < 1.0 + m.r):
			var far := _off(p)
			var out := _unseen(p)
			if far >= CLEAR_OF and out:
				best = t
				break
			var good := minf(far, CLEAR_OF + 1.0) + (1.0 if out else 0.0) - 0.08 * int(steps[t])
			if good > best_is:
				best_is = good
				best = t
		if int(steps[t]) >= LOOK_FOR:
			continue
		var side := {}
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(1, -1), Vector2i(-1, 1), Vector2i(-1, -1)]:
			var q: Vector2i = t + d
			# (a corner only where both ways round it are open)
			if d.x != 0 and d.y != 0 and not (side.get(Vector2i(d.x, 0), false) and side.get(Vector2i(0, d.y), false)):
				continue
			if q.x < 0 or q.y < 0 or q.x >= W or q.y >= H or not (fly or (mgr._pass(q.y * W + q.x) and mgr.may_step(t.x, t.y, d.x, d.y))):
				continue
			var c := Vector2(q) + Vector2(0.5, 0.5)
			if not mgr.clear(c.x, c.y, rr, fly):
				continue
			side[d] = true
			if from.has(q) or _off(c) < minf(here, 2.0) - 0.6:
				continue
			from[q] = t
			steps[q] = int(steps[t]) + 1
			open.append(q)
	if best == s:
		return []
	_taken.append(Vector2(best) + Vector2(0.5, 0.5))
	var tiles: Array = []
	while best != s:
		tiles.push_front(Vector2(best) + Vector2(0.5, 0.5))
		best = from[best]
	# (straight where the floor lets it, not by the tiles' own corners)
	var path: Array = []
	var at: Vector2 = m.world
	var i := 0
	while i < tiles.size():
		var j := tiles.size() - 1
		while j > i and not _straight(mgr, at, tiles[j], rr, fly, here):
			j -= 1
		at = tiles[j]
		path.append(at)
		i = j + 1
	return path


static func _straight(mgr, a: Vector2, b: Vector2, rr: float, fly: bool, here: float) -> bool:
	var n := ceili(a.distance_to(b) * 4.0)
	var was := Vector2i(a.floor())
	for i in range(1, n + 1):
		var p := a.lerp(b, float(i) / n)
		var t := Vector2i(p.floor())
		if not mgr.clear(p.x, p.y, rr, fly) or _off(p) < minf(here, 2.0) - 0.6:
			return false
		if t != was and not fly and not mgr.may_step(was.x, was.y, t.x - was.x, t.y - was.y):
			return false
		was = t
	return true


## One step along its way, at its own pace and never faster than a walk; how far it went (nothing: it is there, or can go no further).
static func _walk(m, w: Dictionary, dt: float) -> Vector2:
	var path: Array = w["path"]
	if int(w["i"]) >= path.size() or dt <= 0.0:
		return Vector2.ZERO
	var step: float = minf(m.speed * m.slow(), WALK) * dt
	var to: Vector2 = path[int(w["i"])]
	if m.world.distance_to(to) <= maxf(step, 0.1):
		w["i"] = int(w["i"]) + 1
		if int(w["i"]) >= path.size():
			return Vector2.ZERO
		to = path[int(w["i"])]
	var was: Vector2 = m.world
	var way: Vector2 = (to - was).normalized()
	var rr := minf(m.r, 0.42)
	var fly: bool = m.kind == "bat"
	if m.mgr.clear(was.x + way.x * step, was.y, rr, fly):
		m.world.x += way.x * step
	if m.mgr.clear(m.world.x, was.y + way.y * step, rr, fly):
		m.world.y += way.y * step
	var went: Vector2 = m.world - was
	w["stuck"] = float(w["stuck"]) + dt if went.length() < step * 0.3 else 0.0
	if float(w["stuck"]) > 0.4:
		w["path"] = []
	if went.length() < step * 0.05:
		return Vector2.ZERO
	m.face = way
	return went
