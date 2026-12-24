## THE NECROMANCER'S STAND-IN LOOK (six_look.gd): her dead, pale and clean with a cyan spark in the skull; the wheel of bone; the halo of five long bones
## behind her head, one lit for each of her dead.
extends "res://scripts/heroes/six_look.gd"


func told(e: Dictionary, fx) -> void:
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


func aim_far(s: int) -> float:
	return float(kit.N["far"][maxi(0, s - 1)])


func air_things(c: CanvasItem) -> void:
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
