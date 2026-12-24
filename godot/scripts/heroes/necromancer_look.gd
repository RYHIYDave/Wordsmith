## THE NECROMANCER'S LOOK (six_look.gd). Painted: her dead (necromancer_anew_dead; two thirds as big where she has more of them, _small; the giant,
## _giant) rise, run with her, strike as she strikes, leap and burst; the wheel of bone (_wheel); the ring is in her own pictures.
## Without them a stand-in: her dead, pale and clean with a cyan spark in the skull; the wheel of bone; the halo of five long bones
## behind her head, one lit for each of her dead.
extends "res://scripts/heroes/six_look.gd"


func _dead_set():
	return Sets.get_set("necromancer_anew_small" if kit.h.has("ncmore") else "necromancer_anew_dead")


## As her blow is wound up, so are theirs: each goes for whom it will strike.
var _wound := false
func stands_now(dt: float) -> void:
	var D = _dead_set()
	var G = Sets.get_set("necromancer_anew_giant")
	var wind: bool = not kit.windup.is_empty() and int(kit.windup["skill"]) == 0
	if wind and not _wound:
		for d in kit.dead:
			if d["st"] != "follow":
				continue
			var p := Vector2(d["x"], d["y"])
			var m = kit.near_to(p, float(kit.N["reach"]))
			if m != null:
				d["hit"] = 0.0
				d["way"] = m.world - p
				d["from"] = p
				d["to"] = m.world - (m.world - p).normalized() * (float(m.r) + 0.4)
	_wound = wind
	for d in kit.dead:
		var p := Vector2(d["x"], d["y"])
		var was: Vector2 = d.get("was", p)
		var went := p - was
		d["was"] = p
		d["still"] = 0.0 if went.length() > 0.012 else float(d.get("still", 0.0)) + dt
		if went.length() > 0.012 and went.length() < 1.0 and not d.has("hit"):
			d["way"] = went
		var side := side_of(d.get("way", kit.h.face))
		var giant: bool = kit.h.has("ncgiant") and int(d["n"]) >= 2 and G != null
		var S = G if giant else D
		if S == null:
			continue
		var pre := "giant_" if giant else "dead_"
		var age: float = d["age"]
		var f := {}
		if d.has("hit"):
			d["hit"] = float(d["hit"]) + dt
			if float(d["hit"]) < 0.267:
				p = (d["from"] as Vector2).lerp(d["to"], clampf(float(d["hit"]) / 0.22, 0.0, 1.0))
			f = S.pic(pre + "strike", d["hit"], side)
			if f.is_empty():
				d.erase("hit")
		if f.is_empty() and d["st"] == "run" and not giant:
			var left: float = p.distance_to(Vector2(d["tx"], d["ty"])) / float(kit.N["run"])
			f = S.pic("dead_leap", 0.367 - left, side) if left < 0.367 else S.pic("dead_run", _t, side)
		if f.is_empty() and age < S.secs(pre + "rise"):
			f = S.pic(pre + "rise", age, side)
		if f.is_empty():
			f = S.pic(pre + ("run" if float(d["still"]) < 0.08 else "stand"), _t + float(d["id"]) * 0.21, side)
		stand("dead%d" % d["id"], f, p)
	var W = Sets.get_set("necromancer_anew_wheel")
	for i in kit.wheels.size():
		var w: Dictionary = kit.wheels[i]
		if W == null:
			break
		var s := clampi(int(w["step"]), 1, 3)
		var u: Vector2 = w["dir"] if not w["back"] else kit.h.world - Vector2(w["x"], w["y"])
		var n2 := "wheel_from_%d" % s if float(w["t"]) < 0.1 else "wheel_%d" % s
		stand("wheel%d" % i, W.pic(n2, w["t"], side_of(u)), Vector2(w["x"], w["y"]))
	trail(not kit.attack.is_empty() and int(kit.attack["skill"]) == 0 and absf(float(kit.attack["age"]) - float(kit.attack["wind"])) < 0.12)


func told(e: Dictionary, fx) -> void:
	if kit.own() and _dead_set() != null:
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		match str(e["t"]):
			"ncGone", "ncClimb":
				play(_dead_set(), "dead_crumble", p, 0, {"stands": true})
				if e["t"] == "ncClimb":
					play(Sets.get_set("necromancer_anew_wheel"), ["bone_long", "bone_rib", "bone_splinter"].pick_random(), kit.h.world, 0, {"up": 60.0})
			"ncBurst":
				play(_dead_set(), "dead_burst", p, side_of(kit.h.face), {"stands": true})
				fx.ring(p.x, p.y, e["r"], 0.25, cols(), false, {"heavy": true})
				fx.spray(p.x, p.y, 10, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 80.0, 8.0)
			"ncSwap":
				fx.spray(e["x"], e["y"], 8, cols(), 1.4, 50.0, 4.0)
		return
	match str(e["t"]):
		"ncRise", "ncSwap":
			fx.spray(e["x"], e["y"], 8, cols(), 1.4, 50.0, 4.0)
		"ncGone", "ncClimb":
			fx.spray(e["x"], e["y"], 7, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 1.2, 50.0, 6.0)
		"ncStrike":
			flick(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]))
		"ncBurst":
			burst(fx, e, 4)
			fx.spray(e["x"], e["y"], 12, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 80.0, 8.0)


func air_things(c: CanvasItem) -> void:
	if kit.own() and _dead_set() != null:
		draw_trail(c, CYAN)
		return
	for d in kit.dead:
		var al: float = clampf(float(d["t"]), 0.3, 1.0)
		var up: float = clampf(float(d["age"]) / 0.35, 0.05, 1.0)
		var big: float = 1.0 + 0.22 * (int(d["n"]) - 1)
		c.draw_set_transform(at(Vector2(d["x"], d["y"])), 0.0, Vector2.ONE * big)
		_bones(c, Vector2.ZERO, up, al, 4.0 if d["st"] == "run" else 0.0, sin(_t * 4.0 + float(d["id"])))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for w in kit.wheels:
		var o := at(Vector2(w["x"], w["y"]), 30.0)
		var r: float = float(w["wide"]) * 44.0
		for i in 6:
			piece(c, o, [[r * 0.15, -3], [r, -r * 0.16], [r * 0.86, r * 0.1], [r * 0.2, 5]], BONE[i % 2] if i % 3 else CYAN[1], _t * 22.0 + i * TAU / 6.0, Vector2(1.0, 0.8))
		c.draw_circle(o, r * 0.2, BONE[2])


func _bones(c: CanvasItem, o: Vector2, up: float, al: float, lean: float, sway: float) -> void:
	var z := Vector2(1.0, up)
	var A := Color(BONE[0], al)
	var B := Color(BONE[1], al)
	var S := Color(BONE[2], al)
	piece(c, o, [[-7, 0], [-4, 0], [-2, -22], [-6, -22]], S, 0.0, z)
	piece(c, o, [[4, 0], [7, 0], [6, -22], [2, -22]], B, 0.0, z)
	piece(c, o, [[-7, -20], [7, -20], [5, -26], [-5, -26]], B, 0.0, z)
	for i in 3:
		piece(c, o + Vector2(lean * 0.5, 0), [[-9 + i, -30 - i * 6], [9 - i, -31 - i * 6], [8 - i, -34 - i * 6], [-8 + i, -33 - i * 6]], A if i != 1 else S, 0.0, z)
	piece(c, o + Vector2(lean + sway, 0), [[-8, -48], [-5, -58], [4, -60], [9, -54], [7, -46], [2, -42], [-4, -43]], A, 0.0, z)
	c.draw_rect(Rect2(o + Vector2(lean + sway - 4, -54 * up), Vector2(4, 4)), Color(CYAN[1], al))
	c.draw_rect(Rect2(o + Vector2(lean + sway + 3, -54 * up), Vector2(4, 4)), Color(CYAN[1], al))
	for i in 3:
		piece(c, o + Vector2(lean + sway - 5 + i * 6, -59 * up), [[-2, 0], [0, -7], [2, 0]], Color(CYAN[2], al))


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in of:
		var lit := i < n
		piece(c, f + Vector2(0, -66), [[-2, -16], [2, -16], [3, -44], [0, -50], [-3, -44]], CYAN[1] if lit else Color(BONE[2], 0.8), (i - (of - 1) / 2.0) * 0.42)
