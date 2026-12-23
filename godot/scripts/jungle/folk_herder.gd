## THE HERDERS, who drive the beasts: by the ropes, at the fire, two on watch, one asleep. THE GOAD: swung up behind his head, brought down at the
## full stretch, and hauled: it takes him off his feet and toward the edge. THE CALL: hook in the hide, shell to the mouth; the back under all of
## them shakes itself, and whoever is not hooked in slides. They are. Struck before the shell sounds, he does not call.
extends "res://scripts/jungle/folk.gd"

const SPEED := 2.5
const NEAR := 1.1
const REACH := 2.75
## (the goad, seconds: his arm goes back; it lands; the haul; he stands again)
const LANDS := 22.0 / 30.0
## (the strike itself: two pictures of the game's thirty)
const GOES := 2.0 / 30.0
const HAULS := 0.98
const STANDS := 1.5
const SOUNDS := 0.95
const CALL_AGAIN := 11.0

var caught := false
var up_ := 0.0
var _may := true
var _ask := 0.0
## THE ONE WHO SLEPT forgets that he is tied: at the rope's end it brings him up short and lays him on his back (`rib`: where it is tied, on his back).
const ROPE := 2.5
var roped := false
var rib := Vector2.ZERO
var rope: Node2D = null


func _init() -> void:
	kind = "herder"
	clip = "idle"


func begin(m) -> void:
	wears = ["", "b", "c"][n % 3]
	look(m.face, 0.0)
	play({"sit": "sit", "sleep": "sleep"}.get(post, "idle"))
	ct = (n % 5) * 0.3


func head() -> float:
	return 47.0


func notice() -> float:
	return {"watch": 9.0, "sleep": 3.4, "sit": 6.0}.get(post, 7.0)


func shown(m) -> Dictionary:
	if rope == null and tied != Vector2.INF:
		rope = Node2D.new()
		rope.draw.connect(_draw_rope)
		m.add_child(rope)
	if rope != null:
		var on_it: bool = (m.state == "sleep" or _pulls()) and not m.dead
		if _pulls():
			rope.queue_redraw()
			tied = S.now_at(m.get_meta("b", 0), rib.x, rib.y) - m.world
		if rope.visible != on_it:
			rope.visible = on_it
	return super(m)


## His rope runs with him, and is still on him while it lays him down.
func _pulls() -> bool:
	return roped or (act == "down" and at < 0.3)


## The rope from his hip to the rib: slack, its middle on the ground.
func _draw_rope() -> void:
	var a := Vector2(0, -8 if post == "sit" or post == "sleep" else (-22 if act == "down" else -30))
	var b := Iso.to_screen(tied.x, tied.y) + Vector2(-1, -10)
	var c := int(a.distance_to(b) / 2.0)
	for i in c:
		var k := float(i) / c
		var p := a.lerp(b, k) + Vector2(0, minf(30.0, a.distance_to(b) * 0.3) * (0.03 if _pulls() and tied.length() > ROPE - 0.6 else 1.0) * 4.0 * k * (1.0 - k))
		p.y = minf(p.y, lerpf(0.0, b.y + 10.0, k) + 1.0)
		rope.draw_rect(Rect2(p.round() - Vector2(0, 1), Vector2(2, 5)), Color("#1c1430"))
		rope.draw_rect(Rect2(p.round(), Vector2(2, 3)), Color("#e8d08c") if i % 3 else Color("#94704e"))


func broken(m) -> void:
	super(m)
	roped = false
	if S.caller == self:
		S.caller = null
	play("reel", true)
	up_ = 0.35


func acts(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	if post != "":
		# (up from where he sat or stood)
		up_ = {"sleep": 0.62, "sit": 0.5}.get(post, 0.15)
		play("rise" if post in ["sit", "sleep"] else "idle", true)
		look(to, 0.0)
		if post == "sleep" and tied != Vector2.INF:
			roped = true
			rib = S.on_back(m.get_meta("b", 0), m.world + tied)
		post = ""
		S.sfx.play("watch_aggro" if n % 2 == 0 else "whistle", -9.0)
	up_ -= dt
	match act:
		"down":
			# (flat on his back; then up again, the rope torn)
			if at < 0.22:
				go(m, -way, 3.0, dt)
			if at >= 0.27 and at - dt < 0.27:
				S.sfx.play("heavyKick", -7.0)
				dust(m.world, 9)
			if at >= 1.5 and at - dt < 1.5:
				play("rise", true)
			if at >= 2.05:
				end_act(m, 0.5)
				play("idle")
			return
		"goad":
			# (its fourteen pictures by their moments: back, a breath held there, out, hauled)
			var f := at / 0.42 * 4.0 if at < 0.42 else (4.0 if at < LANDS - GOES else (4.0 + (at - LANDS + GOES) / GOES * 2.0 if at < LANDS else (6.0 + (at - LANDS) * 9.0 if at < LANDS + 0.12 else 7.0 + (at - LANDS - 0.12) / (HAULS - LANDS - 0.12) * 3.0 if at < HAULS else 10.0 + (at - HAULS) / (STANDS - HAULS) * 3.0)))
			ct = (f + 0.01) / 15.0
			if at < 0.5:
				look(to)
			if at >= LANDS - GOES and at < LANDS:
				if at - dt < LANDS - GOES:
					S.sfx.play("atkSpear", -3.0)
				go(m, way, 6.4, dt)
			if at >= LANDS and at - dt < LANDS:
				var h: Vector2 = hero.world - m.world
				caught = hero.alive and h.length() < REACH and absf(way.angle_to(h)) < (0.3 if h.length() > 1.4 else 0.6)
				if caught:
					m.harm_hero(hero, m._roll())
					S.sfx.play("hook", -2.0)
					hero.kick(3.0)
				else:
					S.sfx.play("arrowLand", -8.0)
					dust(m.world + way * 2.3, 5)
			if caught and at >= LANDS + 0.1 and at - dt < LANDS + 0.1 and hero.alive:
				# (off his feet: past the man who hauls, to the nearer edge)
				var pull: Vector2 = (-way * 1.0 + S.edge_way(hero.world) * 0.7).normalized()
				hero.knock(pull, 1.9)
				S.sfx.play("chain_snap", -8.0)
				dust(hero.world, 9)
			if at >= STANDS:
				end_act(m, randf_range(1.5, 2.3))
			return
		"call":
			ct = (minf(at / SOUNDS * 8.0, 8.0) if at < SOUNDS else minf(8.0 + (at - SOUNDS) * 9.0, 11.0) + 0.01) / 12.0
			if at >= SOUNDS and at - dt < SOUNDS:
				S.call_shake(self)
			if at > SOUNDS + 2.3:
				end_act(m, 0.8)
			return
	if up_ > 0.0:
		return
	if roped and tied.length() > ROPE:
		roped = false
		look(-tied, 0.0)
		begin_act(m, "down", "yank")
		S.sfx.play("chain_snap", -3.0)
		S.sfx.play("watch_hurt", -4.0)
		S.leaves(m.world + tied, 8)
		return
	if roped:
		# (straight at him, thinking of nothing)
		go(m, to_him(m, hero), SPEED * 1.25, dt)
		look(to)
		play("walk")
		return
	if not hero.alive:
		play("idle")
		return
	if S.caller == null and S.call_cd <= 0.0 and d > 2.4 and d < 8.0 and m.get_meta("b", -1) == S.on and S.can_call(m):
		S.caller = self
		S.call_cd = CALL_AGAIN
		look(to, 0.0)
		begin_act(m, "call", "call")
		S.sfx.play("break_bone", -10.0)
		return
	# (three about him at a time; the others wait past a goad's length, well apart)
	_ask -= dt
	if _ask <= 0.0:
		_ask = 0.35
		_may = S.may_close(m)
	if not _may:
		var round_ := to.normalized().rotated(PI * 0.5 * (1.0 if n % 2 == 0 else -1.0))
		if d > 4.6:
			go(m, to_him(m, hero), SPEED, dt)
		elif d < 3.7:
			go(m, -to.normalized() * 0.9 + round_ * 0.4, SPEED, dt)
		else:
			go(m, round_, SPEED * 0.4, dt)
		look(to)
		play("walk" if d > 4.6 or d < 3.7 else "idle")
		return
	if cd <= 0.0 and d < REACH - 0.3 and d > NEAR and m.mgr.sees(m.world, hero.world) and S.turn(m, LANDS):
		look(to, 0.0)
		caught = false
		begin_act(m, "goad", "goad")
		S.sfx.play("swing", -13.0)
		return
	# (at the goad's length from him: nearer he gives ground)
	var v := to_him(m, hero)
	if d < 1.7:
		v = -to.normalized().rotated(0.7 * (1.0 if n % 2 == 0 else -1.0))
	elif d < 2.3:
		v = to.normalized().rotated(PI * 0.5 * (1.0 if (n + int(t / 2.5)) % 2 == 0 else -1.0)) * 0.6
	go(m, v, SPEED, dt)
	look(to if d < 3.4 else v)
	play("walk")


## (on his back he feels it more)
func takes(_m) -> float:
	return 1.5 if act == "down" and at < 1.5 else 1.0


func died(m) -> void:
	roped = false
	if S.caller == self:
		S.caller = null
	S.sfx.play("watch_death" if n % 2 == 0 else "hushed_death", -7.0)
	S.sfx.play("break_wood", -10.0)
	look(S.hero.world - m.world, 0.0)
	play("die", true)
