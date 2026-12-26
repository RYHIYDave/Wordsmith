## THE FLESHMANCER'S END in his last act with one great arm (flesh_onearm.gd ONE_ARM, off): HE LIFTS THE STAFF FOR ONE MORE SPELL, AND IT BLOWS BACK ON HIM. One seam of his bursts after the other, and at
## each what he was made of is thrown out of him: all the dead he had sewn himself of lie about him, each as he fell. His robe goes down over nothing. The staff stands where he put it, alone; his great hand is
## the last of him: the skull flares up, the hand comes for the hero, and dies as the fire goes out (flesh_last_hand.gd). Then the staff falls.
## His pictures: src/art/fleshmancer_onearm_moves.ts ENDS (lists `ends`, `ends+`; the staff as it falls: `staffL`, `staffB`, `staffF`, `staffR`). Begun by flesh_onearm_staff.gd died.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const OneArm := preload("res://scripts/flesh_onearm.gd")
const LastHand := preload("res://scripts/flesh_last_hand.gd")
## (at each seam: how far before him, how far to his left, how high it bursts, tiles and dots; how many of his dead it lets go)
const SEAMS := [[0.2, 0.0, 44.0, 3], [-0.2, -0.3, 52.0, 3], [0.1, 0.9, 44.0, 4], [0.2, 0.1, 26.0, 3]]
## (the fire that has come back on him burns on him: where, before him, to his left, how high, dots)
const ON_HIM := [[0.05, -0.15, 46.0], [0.25, 0.35, 30.0], [-0.1, 0.6, 38.0], [0.3, -0.35, 14.0], [0.1, 0.15, 6.0]]
## (his robe, a picture and a picture)
const ROBE := [0.0, 0.06, 0.13, 0.21, 0.32]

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
## The great hand; where the staff stands; where the crown of its skull is on the screen.
var hand: LastHand
var foot := Vector2.ZERO
var crown := Vector2.INF
var _n := 0


func begin(rules, who) -> void:
	ai = rules
	fx = rules.fx
	m = who
	art = m.art
	at = m.world
	E = rules.K["ENDS"]
	M = OneArm.move("ends")
	var s0: Array = M["skull"]["0"].back()
	foot = _on(float(s0[0]), float(s0[1]))
	hand = LastHand.new(self)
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
	var i := _which(M, _burnt())
	var falls := t - hand.out_at - LastHand.STAFF
	arm.visible = t < float(E["seams"][2])
	if falls >= 0.0:
		_staff_falls(falls, hero)
	else:
		_show(him, "ends", i, at.x + at.y)
		if arm.visible:
			_show(arm, "ends+", i, at.x + at.y + 1.1)
		_shade("ends", i)
	# --- the fire: it draws breath, leaps up; and out of it all that he had it goes back into him
	var q: Array = M["skull"]["0"][i]
	var p := _on(float(q[0]), float(q[1]))
	var back: float = E["back"]
	crown = Iso.to_screen(p.x, p.y) - Vector2(0.0, float(q[2]) * 39.19 + 13.0)
	# (as long as it burns; and as it flares up for the last time)
	var fire := clampf((hand.out_at + 0.1 - t) / 0.1, 0.0, 1.0)
	var up := t - float(E["flares"])
	var white: float = 0.0 if up < 0.0 else ai.smooth(up / 0.07) * exp(-maxf(0.0, up - 0.12) * 5.5)
	if up >= 0.0 and up < 0.56:
		hand._lays("flare", hand._which("flare", up), float(q[2]) * 39.19 + 13.0, at.x + at.y - p.x - p.y + 0.03, "flare", p)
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
	fx.skull_light(Iso.to_screen(p.x, p.y), (0.95 + 0.5 * full + 0.9 * flash + 1.15 * white + 0.06 * sin(t * 9.0) + 0.05 * sin(t * 23.0)) * fire, 1.0 + 0.35 * full + 0.3 * flash + 0.45 * white)
	fx.dusk = move_toward(fx.dusk, 0.3 * ai.smooth((t - hand.out_at) / 0.5), dt)
	if there:
		_heard(hero)
	# --- seam after seam (and before the first of them it is known where the hand will come down, and which way it will go: none of his dead is to lie there)
	if t > 1.0 and t < float(E["seams"][0]):
		hand.thinks_ahead(hero)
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
	hand.go(t, dt, hero)
	ai._waves_go()
	# --- the picture goes with him, and with the hand
	if hero != null and falls < 0.75:
		var c := at.lerp(hand.p, 0.6 * ai.smooth((t - float(E["flares"])) / 0.5))
		var o := Iso.to_screen(c.x - hero.world.x, c.y - hero.world.y)
		hero.look_want = (o * 0.5).limit_length(220.0)
		hero.look_pace = 3.0
	fx.end(dt)


## (which picture of a list of his is there after so long)
func _which(L: Dictionary, s: float) -> int:
	var T: Array = L["times"]
	var i := 0
	while i + 1 < T.size() and s >= float(T[i + 1]):
		i += 1
	return i


## How long it has burnt, on the clock of his pictures: the staff burns on, round and round, till the hand stands over the hero; then it goes out.
func _burnt() -> float:
	var w: Array = E["waits"]
	if t >= hand.out_at:
		return float(E["out"]) + t - hand.out_at
	return t if t < float(w[1]) else float(w[0]) + fposmod(t - float(w[0]), float(w[1]) - float(w[0]))


func _shade(list: String, i: int) -> void:
	var L: Dictionary = OneArm.told()["shade"]["0:" + list]
	var n: int = int(L["sheet"])
	art._used[n] = Time.get_ticks_msec()
	fx.shade_of(art._sheet(n), L["at"][i], Iso.to_screen(at.x, at.y))


## THE STAFF, THE LAST OF ALL: it goes over by itself, and strikes the stones: one dry clack.
func _staff_falls(s: float, hero) -> void:
	if _once("goes_over", 0.0):
		hand.staff = hand._goes_over(hero)
	var i := _which(OneArm.move(hand.staff), s)
	# (among who stands there it goes with its middle; where it falls toward who looks on, with its skull: before whom it passes)
	var c: Vector2 = hand._tip(hand.staff, true) if hand.staff == "staffF" else foot.lerp(hand._tip(hand.staff), 0.5)
	_show(him, hand.staff, i, lerpf(at.x + at.y, c.x + c.y, ai.smooth(s / 0.25)))
	_shade(hand.staff, i)
	if s >= float(E["tips"]) and _once("clack", 0.0):
		if is_instance_valid(m):
			ai.snd("staff_falls")
		c = hand._tip(hand.staff)
		fx.press(c, 30.0, 0.4, 0.7)
		fx.bits(c, 4, 24.0, 10.0, 0.2)
		if hero != null:
			hero.kick(1.6)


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
	if _once("flares", E["flares"]):
		ai.snd("flame_up")
		if hero != null:
			hero.kick(4.0)
	if _once("out", hand.out_at):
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
		for n in 112:
			# (if there is no such place at all, one that is only not where the hand or the staff will lie)
			var g := n % 56
			var e := p + Vector2.from_angle(a + (g % 8) * PI / 4.0 * (1.0 if g % 16 < 8 else -1.0) + 0.2 * floorf(g / 8.0)) * (far + 0.42 * floorf(g / 8.0))
			if ai._stands_there(e) and _room(e, n >= 56):
				to = e
				found = true
				break
		if not found:
			_squeezed += 1
			for less in [1.0, 0.75, 0.5, 0.25]:
				to = p + Vector2.from_angle(a) * far * float(less)
				if ai._stands_there(to):
					break
		_lie.append(to)
		ai.fallen.append({"i": 40 + _n * 2, "way": posmod(_n * 5 + k, 6), "side": posmod(int(9.0 * float(ai.fx.h1(_n, 8.0))), 8), "from": p, "to": to, "t": -0.04 * j, "long": 0.42 + 0.08 * j, "high": 34.0 + 8.0 * j, "stays": 60.0, "across": false})
		_n += 1


## (where his dead lie already)
var _lie: Array = []
var _squeezed := 0
func _room(e: Vector2, less := false) -> bool:
	# (nor in the way of his great hand)
	if e.distance_to(at) < 1.45 or hand.in_way(e, less) or _lie.any(func(q: Vector2) -> bool: return q.distance_to(e) < (1.0 if less else 1.2)):
		return false
	var o := Iso.to_screen(e.x - foot.x, e.y - foot.y)
	if absf(o.x) < 62.0 and o.y < 16.0 and o.y > -135.0:
		return false
	return not is_instance_valid(ai.hero_) or e.distance_to(ai.hero_.world) > 0.9
