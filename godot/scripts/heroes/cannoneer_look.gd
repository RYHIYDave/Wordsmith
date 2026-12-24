## THE CANNONEER'S STAND-IN LOOK (six_look.gd): iron balls, his kegs with their fuse spitting, the great ball coming down; three kegs on his back.
extends "res://scripts/heroes/six_look.gd"


func told(e: Dictionary, fx) -> void:
	match str(e["t"]):
		"cnBoom", "cnBig":
			burst(fx, e, 6)
			fx.spray(e["x"], e["y"], 14, PackedColorArray([WOOD[2], WOOD[1], IRON[2]]), 3.0, 90.0, 6.0)
			if e["t"] == "cnBig":
				fx.ring(e["x"], e["y"], float(e["r"]) * 0.6, 0.4, cols(), false, {"delay": 0.06, "heavy": true})
		"cnShot":
			var o := Vector2(e["x"], e["y"]) + Vector2(e["dx"], e["dy"]) * 0.7
			fx.spray(o.x, o.y, 14 if e.get("big", false) else 6, PackedColorArray([IRON[3], IRON[2], CYAN[1]]), 2.4, 40.0, 16.0)


func aim_round(s: int) -> float:
	return kit.ring_r(maxi(1, s))


func _keg(c: CanvasItem, o: Vector2, big := 1.0) -> void:
	piece(c, o, [[-8, 0], [8, 0], [10, -11], [8, -22], [-8, -22], [-10, -11]], WOOD[1], 0.0, Vector2.ONE * big)
	piece(c, o, [[-8, 0], [-3, 0], [-4, -22], [-8, -22], [-10, -11]], WOOD[2], 0.0, Vector2.ONE * big)
	for y in [-5, -18]:
		piece(c, o, [[-9, y], [9, y], [9, y - 3], [-9, y - 3]], IRON[1], 0.0, Vector2.ONE * big)


func floor_things() -> void:
	for g in kit.kegs:
		var o := at(Vector2(g["x"], g["y"]))
		_keg(self, o)
		var left: float = g["t"]
		draw_line(o + Vector2(0, -22), o + Vector2(3, -30), IRON[2], 2.0)
		if floori(_t * (3.0 + 12.0 * clampf(1.0 - left / 3.0, 0.0, 1.0))) % 2 == 0:
			piece(self, o + Vector2(3, -32), [[-4, 0], [0, -6], [4, 0], [0, 5]], CYAN[0])
		if left <= 1.0:
			ring_on(self, Vector2(g["x"], g["y"]), kit.keg_r(), Color(CYAN[1], 1.0 - left * 0.6))
	for b in kit.balls:
		ring_on(self, b["to"], kit.ring_r(b["step"]), CYAN[1], 3.0)


func _ball(c: CanvasItem, o: Vector2, r: float) -> void:
	piece(c, o, [[-r, -r * 0.4], [-r * 0.4, -r], [r * 0.4, -r], [r, -r * 0.4], [r, r * 0.4], [r * 0.4, r], [-r * 0.4, r], [-r, r * 0.4]], IRON[0])
	piece(c, o, [[-r * 0.8, -r * 0.3], [-r * 0.3, -r * 0.8], [r * 0.1, -r * 0.6], [-r * 0.5, r * 0.1]], IRON[2])


func shot(c: CanvasItem, p: Dictionary) -> void:
	var o := at(Vector2(p["x"], p["y"]), 34.0)
	var u: Vector2 = (Iso.to_screen(p["vx"], p["vy"]) - Iso.to_screen(0, 0)).normalized()
	for i in 3:
		piece(c, o - u * (16.0 + i * 12.0), [[-6, -3], [2, -6], [6, 2], [-1, 6]], Color(IRON[3], 0.5 - 0.14 * i), i * 1.3)
	_ball(c, o, 9.0)


func air_things(c: CanvasItem) -> void:
	for b in kit.balls:
		var q: float = clampf(float(b["t"]) / float(b["dur"]), 0.0, 1.0)
		_ball(c, at((b["from"] as Vector2).lerp(b["to"], q), 40.0 + sin(q * PI) * 190.0), 16.0)


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in n:
		_keg(c, f + Vector2((i - 1) * 13.0, -38), 0.55)
