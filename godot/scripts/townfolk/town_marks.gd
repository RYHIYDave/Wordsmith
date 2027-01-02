## THE OASIS TOWN'S MARKS (perils.gd's, kind "a1", through act1/marks.gd OWN): where a blow will fall, pink, filling till it does.
##   town:ring   a circle `a` tiles across from its middle.     town:shape   the shape with corners `pts` (tiles).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	if p.get("bound", true):
		var src = p.get("src")
		if src == null or not is_instance_valid(src) or src.dead:
			return false
	return float(p["t"]) < float(p["hit"])


static func stands(_P, _p: Dictionary) -> void:
	pass


static func _px(P, q: Vector2) -> Vector2:
	var s := Iso.to_screen(q.x, q.y)
	if P.hero != null and P.hero.map != null:
		s.y -= P.hero.map.lift_at(q.x, q.y)
	return s.round()


static func draw(P, p: Dictionary) -> void:
	var k := clampf(float(p["t"]) / maxf(0.01, float(p["hit"])), 0.0, 1.0)
	var pts := PackedVector2Array()
	var mid := Vector2.ZERO
	if str(p["a1"]) == "town:ring":
		mid = Vector2(p["x"], p["y"])
		for i in 28:
			pts.append(_px(P, mid + Vector2.from_angle(i / 28.0 * TAU) * float(p["a"])))
	else:
		for q in p["pts"]:
			pts.append(_px(P, q))
			mid += q / (p["pts"] as Array).size()
	P.draw_colored_polygon(pts, Color("#ff4f8a", 0.1 + 0.12 * k))
	# (and filled from its middle as it comes: when, as well as where)
	var c := _px(P, mid)
	var inner := PackedVector2Array()
	for q in pts:
		inner.append((c + (q - c) * k).round())
	if k > 0.05:
		P.draw_colored_polygon(inner, Color("#ff4f8a", 0.16 + 0.1 * k))
	var line := pts.duplicate()
	line.append(pts[0])
	P.draw_polyline(line, Color("#c0206a", 0.5 + 0.4 * k), 3.0)
	P.draw_polyline(line, Color("#ff9ab8", 0.6 + 0.4 * k), 1.0)


static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass
