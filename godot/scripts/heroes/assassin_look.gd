## THE ASSASSIN'S STAND-IN LOOK (six_look.gd): a small cut of light on the enemy for each mark; his knives; the smile that grows with the marks.
extends "res://scripts/heroes/six_look.gd"


func told(e: Dictionary, fx) -> void:
	match str(e["t"]):
		"asStab":
			var u := Vector2(e["dx"], e["dy"])
			var s: Vector2 = Vector2(-u.y, u.x) * [0.2, -0.2, 0.0][int(e["hand"])]
			flick(Vector2(e["x"], e["y"]) + s + u * 0.4, Vector2(e["x"], e["y"]) - s * 0.5 + u * 1.7, 0.12, 40.0, 5.0)
		"asPaid":
			fx.ring(e["x"], e["y"], 0.6 + 0.1 * int(e["n"]), 0.3, cols(), false, {"heavy": true})
			fx.spray(e["x"], e["y"], 5 + 3 * int(e["n"]), cols(), 2.6, 60.0, 14.0)
			var o := Vector2(e["x"], e["y"])
			for i in clampi(int(e["n"]), 1, 8):
				var u := Vector2.from_angle(i * 2.4)
				flick(o - u * 0.7, o + u * 0.7, 0.3, 36.0, 5.0)


func aim_far(_s: int) -> float:
	return float(kit.N["far"])


## (the fan: its two edges)
func aim_more() -> void:
	if not kit.holding():
		return
	var i := maxi(0, int(kit.big["step"]) - 1)
	var half := deg_to_rad(float(kit.N["fan"][i])) / 2.0
	for s in [-1.0, 1.0]:
		draw_line(at(kit.h.world), at(kit.h.world + (kit.h.face as Vector2).rotated(half * s) * float(kit.N["far"])), Color(CYAN[1], 0.5), 2.0)


func _knife(c: CanvasItem, o: Vector2, turn: float) -> void:
	piece(c, o, [[-10, -2], [6, -4], [16, 0], [6, 4], [-10, 2]], CYAN[1], turn)
	piece(c, o, [[-10, -3], [-4, -3], [-4, 3], [-10, 3]], IRON[1], turn)


func air_things(c: CanvasItem) -> void:
	for q in kit.knives:
		var o := at(Vector2(q["x"], q["y"]), 34.0)
		var u: Vector2 = Iso.to_screen(q["dir"].x, q["dir"].y) - Iso.to_screen(0, 0)
		_knife(c, o, u.angle() if q["st"] != "home" else _t * 30.0)
	if kit.holding():
		var many: int = kit.many(maxi(0, int(kit.big["step"]) - 1))
		for i in many:
			var a := _t * 7.0 + i * TAU / many
			_knife(c, at(kit.h.world, 112.0) + Vector2(cos(a) * 34.0, sin(a) * 16.0), _t * 16.0 + i)
	var fx = kit.h.fx
	for id in kit.marks:
		var e: Dictionary = kit.marks[id]
		if not is_instance_valid(e["m"]) or e["m"].dead:
			continue
		var top: float = fx._monster_top(e["m"]) if fx != null and fx.has_method("_monster_top") else 40.0
		var o := at(e["m"].world, top + 10.0)
		var al: float = clampf(float(e["t"]), 0.35, 1.0)
		for i in int(e["n"]):
			piece(c, o + Vector2((i - (int(e["n"]) - 1) / 2.0) * 10.0, 0), [[-2, 6], [3, -8], [5, -7], [1, 7]], Color(CYAN[0] if int(e["n"]) >= int(kit.N["most"]) else CYAN[1], al))


func worn_on(c: CanvasItem, f: Vector2) -> void:
	var w := 4.0 + 9.0 * k
	var o := f + Vector2(0, -60)
	piece(c, o, [[-w, -3.0 * k], [0, 2], [w, -3.0 * k], [w * 0.7, 2.0 + 3.0 * k], [0, 4.0 + 5.0 * k], [-w * 0.7, 2.0 + 3.0 * k]], Color.WHITE)
