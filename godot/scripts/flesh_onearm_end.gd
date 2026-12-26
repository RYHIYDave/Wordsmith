## THE FLESHMANCER'S END in his last act with one great arm (flesh_onearm.gd ONE_ARM, off): HE LIFTS THE STAFF FOR ONE MORE SPELL, AND IT BLOWS BACK ON HIM. One seam of his bursts after the other, and at
## each what he was made of is thrown out of him: all the dead he had sewn himself of lie about him, each as he fell. His robe goes down over nothing. The great hand is the last: it drags itself one length,
## and lies open. The staff stands where he put it, alone, and its fire goes out.
## His pictures: src/art/fleshmancer_onearm_moves.ts ENDS (lists `ends`, `ends+`). Begun by flesh_onearm_staff.gd died.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const OneArm := preload("res://scripts/flesh_onearm.gd")
## (at each seam: how far before him, how far to his left, how high it bursts, tiles and dots; how many of his dead it lets go)
const SEAMS := [[0.2, 0.0, 44.0, 3], [-0.2, -0.3, 52.0, 3], [0.1, 0.9, 44.0, 4], [0.2, 0.1, 26.0, 3]]
## (the fire that has come back on him burns on him: where, before him, to his left, how high, dots)
const ON_HIM := [[0.05, -0.15, 46.0], [0.25, 0.35, 30.0], [-0.1, 0.6, 38.0], [0.3, -0.35, 14.0], [0.1, 0.15, 6.0]]
## (his robe, a picture and a picture; the hand: when it begins to drag itself, how often it hitches, when it turns over and opens)
const ROBE := [0.0, 0.06, 0.13, 0.21, 0.32]
const DRAGS := 3.0
const HITCH := 0.42
const OPENS := [4.35, 4.45, 4.55, 4.66, 4.8, 5.0]
const LENGTH := 1.35

var ai
var fx
var m
var art
var at := Vector2.ZERO
var t := 0.0
var f := Vector2(1, 1).normalized()
var him: Sprite2D
var arm: Sprite2D
var _done := {}
var E: Dictionary
var M: Dictionary
var S: Dictionary
var hand := Vector2.ZERO
var _n := 0


func begin(rules, who) -> void:
	ai = rules
	fx = rules.fx
	m = who
	art = m.art
	at = m.world
	E = rules.K["ENDS"]
	M = OneArm.move("ends")
	S = OneArm.told()["shade"]["0:ends"]
	for s in [rules.arm] + rules._was:
		if s != null and is_instance_valid(s):
			s.queue_free()
	rules.arm = null
	rules._was = []
	him = _sprite(Anew.ink(OneArm.DIR + "flesh_onearm_ink.png"))
	arm = _sprite(OneArm.arm_ink())
	m.modulate.a = 0.0


func _sprite(ink: Material) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = ink
	fx.stands.add_child(s)
	return s


func _once(what: String, when: float) -> bool:
	if t < when or _done.has(what):
		return false
	_done[what] = true
	return true


## A place on his floor.
func _on(x: float, y: float) -> Vector2:
	return at + f * x + ai.left(f) * y


func _show(s: Sprite2D, list: String, i: int, deep: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var q: Dictionary = art.frame(f.x, f.y, list, i)
	s.texture = q["tex"]
	s.position = Vector2(c.x, deep * 16.0)
	s.offset = (q["offset"] as Vector2) + Vector2(0.0, c.y - deep * 16.0)


func _process(dt: float) -> void:
	t += dt
	if not is_instance_valid(fx):
		queue_free()
		return
	var there := is_instance_valid(m)
	if there:
		m.modulate.a = 0.0
		ai.soften(m.mgr.sfx, ai.STEAD_END)
	var hero = ai.hero_ if is_instance_valid(ai.hero_) else null
	ai._clock += dt
	fx.begin(dt)
	fx.lights.clear()
	art.keep_ms = 9000
	# --- he, and his staff after him
	var T: Array = M["times"]
	var i := 0
	while i + 1 < T.size() and t >= float(T[i + 1]):
		i += 1
	_show(him, "ends", i, at.x + at.y)
	arm.visible = t < float(E["seams"][2])
	if arm.visible:
		_show(arm, "ends+", i, at.x + at.y + 1.1)
	var n: int = int(S["sheet"])
	art._used[n] = Time.get_ticks_msec()
	fx.shade_of(art._sheet(n), S["at"][i], Iso.to_screen(at.x, at.y))
	# --- the fire: it draws breath, leaps up; and out of it all that he had it goes back into him
	var q: Array = M["skull"]["0"][i]
	var p := _on(float(q[0]), float(q[1]))
	var back: float = E["back"]
	var fire := clampf((float(E["out"]) - t) / 0.35, 0.0, 1.0)
	var full: float = ai.smooth((t - 0.5) / 0.6) * (1.0 - ai.smooth((t - back - 0.12) / 0.3))
	if t < back + 0.3:
		ai.fire_at(p, float(q[2]), at, dt, t > 0.8)
	var burns := t - back - 0.04
	if burns >= 0.0 and t < float(E["gone"]) + 0.5:
		var root: Array = M["root"][i]
		for k in ON_HIM.size():
			var o: Array = ON_HIM[k]
			var sinks: float = 1.0 - 0.8 * ai.smooth((t - float(E["seams"][1])) / (float(E["gone"]) - float(E["seams"][1])))
			if burns > 0.035 * k and t < float(E["gone"]) + 0.5 - 0.09 * k:
				fx.put("on_him%d" % k, "flamebig" if burns < 0.16 + 0.05 * k else "flame%d" % (k % 3), int(fposmod(t * 12.0 + k * 3.0, 8.0)), _on(float(root[0]) + float(o[0]), float(root[1]) + float(o[1])), float(o[2]) * sinks, 0.6 + 0.1 * k)
	var flash := exp(-maxf(0.0, t - back) * 5.0) if t >= back else 0.0
	fx.skull_light(Iso.to_screen(p.x, p.y), (0.95 + 0.5 * full + 0.9 * flash + 0.06 * sin(t * 9.0) + 0.05 * sin(t * 23.0)) * fire, 1.0 + 0.35 * full + 0.3 * flash)
	fx.dusk = move_toward(fx.dusk, 0.3 * ai.smooth((t - 5.4) / 0.6), dt)
	if there:
		_heard(hero)
	# --- seam after seam
	for k in 4:
		if _once("seam%d" % k, E["seams"][k]):
			_bursts(k, hero)
	ai._they_lie(dt)
	# --- his robe
	var r := t - float(E["gone"])
	if r >= 0.0:
		var j := 0
		while j + 1 < ROBE.size() and r >= float(ROBE[j + 1]):
			j += 1
		fx.put("robe", "robeheap", j, at, 0.0, -0.4)
		# (they lie on the floor: a soft shade under the whole of them)
		fx.under.append([at + Vector2(0.1, 0.1), 1.2 + 0.25 * ai.smooth(r / 0.3), 0.8 * ai.smooth(r / 0.2)])
	_hand_goes(hero)
	# --- the picture goes with him
	if hero != null and t < 6.2:
		var o := Iso.to_screen(at.x - hero.world.x, at.y - hero.world.y)
		hero.look_want = (o * 0.5).limit_length(220.0)
		hero.look_pace = 3.0
	fx.end(dt)


func _heard(hero) -> void:
	if _once("struck", 0.0):
		ai.snd("falls")
		if hero != null:
			hero.kick(5.0)
	if _once("draws", 0.55):
		ai.snd("draws")
	if _once("cry", 1.0):
		preload("res://scripts/boss_voices.gd").cry(m, "death")
	if _once("back", E["back"]):
		ai.snd("blows_back")
		if hero != null:
			hero.kick(7.0)
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(0.12)
		fx.burst(at, 150.0, 66.0, 1.3, -0.4)
	if _once("robe", E["gone"]):
		ai.snd("robe")
	if _once("out", float(E["out"]) - 0.1):
		ai.snd("fire_out")


## A SEAM BURSTS: thread and scraps; and the dead that were sewn in there are thrown out of it, each his own way (flesh_onearm_rules.gd _they_lie).
func _bursts(k: int, hero) -> void:
	var q: Array = SEAMS[k]
	var p := _on(q[0], q[1])
	ai.snd("seam")
	if hero != null:
		hero.kick([4.0, 3.0, 5.0, 3.0][k])
	ai._threads(p, q[2], 14)
	fx.burst(p, 96.0, 42.0, 0.8, -0.3)
	for j in int(q[3]):
		var a: float = ai.fx.h1(_n * 3.1 + floorf(at.x * 7.0), 3.0) * 0.7 + _n * 2.4 + 0.5
		var far := 1.7 + 1.5 * float(ai.fx.h1(_n * 5.7 + floorf(at.y * 5.0), 5.0))
		var to := p + Vector2.from_angle(a) * far
		# (where there is room for him: not on another, nor on the robe or the hand, nor behind the staff, whose skull would sit on his ribs)
		var found := false
		for g in 48:
			var e := p + Vector2.from_angle(a + (g % 8) * PI / 4.0 * (1.0 if g % 16 < 8 else -1.0) + 0.2 * floorf(g / 8.0)) * (far + 0.42 * floorf(g / 8.0))
			if ai._stands_there(e) and _room(e):
				to = e
				found = true
				break
		if not found:
			for less in [1.0, 0.75, 0.5, 0.25]:
				to = p + Vector2.from_angle(a) * far * float(less)
				if ai._stands_there(to):
					break
		_lie.append(to)
		ai.fallen.append({"i": 40 + _n * 2, "way": posmod(_n * 5 + k, 6), "side": posmod(int(9.0 * float(ai.fx.h1(_n, 8.0))), 8), "from": p, "to": to, "t": -0.04 * j, "long": 0.42 + 0.08 * j, "high": 34.0 + 8.0 * j, "stays": 60.0, "across": false})
		_n += 1


## (where his dead lie already)
var _lie: Array = []
func _room(e: Vector2) -> bool:
	var h: Array = M["hand"][M["times"].size() / 3]
	var lies := _on(float(h[0]) - 0.35, float(h[1])) + Vector2(LENGTH, 0.0)
	if e.distance_to(at) < 1.45 or Geometry2D.get_closest_point_to_segment(e, lies - Vector2(1.5, 0.5), lies + Vector2(0.9, 0.3)).distance_to(e) < 0.9 or _lie.any(func(q: Vector2) -> bool: return q.distance_to(e) < 1.2):
		return false
	var s: Array = M["skull"]["0"].back()
	var foot := _on(float(s[0]), float(s[1]))
	var o := Iso.to_screen(e.x - foot.x, e.y - foot.y)
	if absf(o.x) < 62.0 and o.y < 16.0 and o.y > -135.0:
		return false
	return not is_instance_valid(ai.hero_) or e.distance_to(ai.hero_.world) > 0.9


## THE GREAT HAND, THE LAST OF HIM: it lies where the arm let it go; drags itself one length, hitch by hitch; and turns over, and is open.
func _hand_goes(hero) -> void:
	var from: float = E["seams"][2]
	if t < from:
		return
	var h: Array = M["hand"][M["times"].size() / 3]
	var a := _on(float(h[0]) - 0.35, float(h[1]))
	var way := Vector2(1, 0)
	var u := maxf(0.0, t - DRAGS) / HITCH
	var n := minf(floorf(u), 3.0)
	var k := minf(3.0, n + (ai.smooth(fposmod(u, 1.0) * 2.2) if u < 3.0 else 0.0)) / 3.0
	var on := a + way * LENGTH * k
	var down: float = ai.smooth((t - from) / 0.25)
	fx.under.append([on + Vector2(0.25, 0.15), 0.85, 0.75 * down])
	fx.under.append([on + Vector2(-0.7, -0.2), 0.55, 0.75 * down])
	if t >= OPENS[0]:
		var j := 0
		while j + 1 < OPENS.size() and t >= float(OPENS[j + 1]):
			j += 1
		fx.put("hand", "handends", j, on)
		if _once("opens", OPENS[2]):
			fx.burst(on, 44.0, 18.0, 0.5, -0.4)
			if is_instance_valid(m):
				ai.snd("body_drops")
		return
	fx.put("hand", "run0", int(fposmod(k * 12.0, 8.0)), on)
	for j in 3:
		if _once("hitch%d" % j, DRAGS + j * HITCH + 0.05) and is_instance_valid(m):
			ai.snd("drag")
			fx.bits(on, 5, 30.0, 12.0, 0.2)
	if _once("falls_off", from) and is_instance_valid(m):
		fx.press(a, 50.0, 0.8, 1.2)
		fx.burst(a, 90.0, 38.0, 0.8, -0.5)
