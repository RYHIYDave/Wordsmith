## THE GLADIATOR'S STAND-IN LOOK (six_look.gd): the shield that flies and leaps; the crest up whose hairs a thin cyan fire runs as the crowd warms.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (gladiator_anew-things.png): his shield in flight, twelve pictures of a turn; the tongues of flame on a plume that burns whole. What his blade and
## his shield's edge leave on the air is the sheet they really sweep (`sweep` in his bake, every 1/240 s).
var _pic: Texture2D = null


func mine() -> bool:
	return kit.own() and kit.h.art.more.has("things")


func _thing(c: CanvasItem, r: Array, o: Vector2, foot: Array) -> void:
	if _pic == null:
		_pic = load("res://assets/heroes/" + str(kit.h.art.more["things"]["sheet"]))
	c.draw_texture_rect_region(_pic, Rect2(o - Vector2(foot[0], foot[1]) * 2.0, Vector2(r[2], r[3]) * 2.0), Rect2(r[0], r[1], r[2], r[3]))


func _sweep(c: CanvasItem) -> void:
	var L: Dictionary = kit.h.art.lists.get(kit._shown[0], {})
	var S = L.get("sweep")
	if not S is Dictionary or L["hit"] == null:
		return
	var now: float = (int(kit._shown[1]) + 1) / float(L["fps"])
	var pts: Array = S["at"][kit.h._side]
	var foot := at(kit.h.world, kit.h._lift)
	var last_ := mini(pts.size() - 1, int((now - float(S["from"])) / float(S["step"])))
	var first := maxi(1, last_ - 26)
	for i in range(first, last_ + 1):
		var p: Array = pts[i - 1]
		var q: Array = pts[i]
		var al := pow((i - first + 1) / 27.0, 1.4)
		if now - float(S["from"]) - pts.size() * float(S["step"]) > 0.0:
			al *= clampf(1.0 - (now - float(S["from"]) - pts.size() * float(S["step"])) / 0.1, 0.0, 1.0)
		var a1 := foot + Vector2(p[2], p[3]) * 2.0
		var a2 := foot + Vector2(q[2], q[3]) * 2.0
		var b1 := foot + Vector2(p[0], p[1]).lerp(Vector2(p[2], p[3]), 0.35) * 2.0
		var b2 := foot + Vector2(q[0], q[1]).lerp(Vector2(q[2], q[3]), 0.35) * 2.0
		if a1.distance_to(a2) < 1.0:
			continue
		c.draw_primitive(PackedVector2Array([a1, a2, b1]), PackedColorArray([Color(CYAN[0], al), Color(CYAN[0], al), Color(CYAN[2], al * 0.3)]), PackedVector2Array())
		c.draw_primitive(PackedVector2Array([a2, b2, b1]), PackedColorArray([Color(CYAN[1], al), Color(CYAN[2], al * 0.3), Color(CYAN[2], al * 0.3)]), PackedVector2Array())


func told(e: Dictionary, fx) -> void:
	match str(e["t"]):
		"glStylish":
			fx.spray(e["x"], e["y"], 5, cols(), 1.6, 70.0, 40.0)
		"glFull", "glSalute", "glCaught":
			fx.ring(e["x"], e["y"], 0.9, 0.3, cols(), false)
		"glFinish":
			burst(fx, e, 18)
			fx.ring(e["x"], e["y"], float(e["r"]) * 0.6, 0.25, cols(), false, {"delay": 0.06})
		"glClang":
			fx.spray(e["x"], e["y"], 6, cols(), 2.2, 40.0, 16.0)


func air_things(c: CanvasItem) -> void:
	if mine():
		var T: Dictionary = kit.h.art.more["things"]
		_sweep(c)
		for q in kit.discs:
			_thing(c, T["disc"]["at"][int(_t * 30.0) % 12], at(Vector2(q["x"], q["y"]), 34.0), T["disc"]["middle"])
		if k >= 0.999:
			var p: Vector2 = kit.h.art.tip(kit._shown[0], kit.h._side, kit._shown[1], "crest")
			if p != Vector2.INF:
				_thing(c, T["flame"]["at"][int(_t * 12.0) % 6], at(kit.h.world, kit.h._lift) + p * 2.0, T["flame"]["foot"])
		return
	for q in kit.discs:
		var o := at(Vector2(q["x"], q["y"]), 34.0)
		c.draw_set_transform(o, 0.0, Vector2(1.0, 0.45))
		c.draw_circle(Vector2.ZERO, 19.0, IRON[0])
		c.draw_circle(Vector2.ZERO, 16.0, Color("#a8383c"))
		c.draw_arc(Vector2.ZERO, 17.0, _t * 18.0, _t * 18.0 + 2.0, 12, CYAN[0], 4.0)
		c.draw_circle(Vector2.ZERO, 5.0, Color("#d8a860"))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in 9:
		var lit := (i + 1) / 9.0 <= k + 0.001
		var up := 15.0 + (6.0 * absf(sin(_t * 12.0 + i)) if k >= 1.0 else 0.0)
		piece(c, f + Vector2(-16 + i * 4, -72 - 6.0 * sin(i / 8.0 * PI)), [[-3, 0], [3, 0], [1, -up], [-2, -up * 0.8]], CYAN[1] if lit else Color("#8c2430"))
