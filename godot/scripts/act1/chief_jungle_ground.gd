extends RefCounted
## WHAT THE CHIEFTAIN DOES TO THE GROUND OF THE TROLLS' CITY, laid down from its painted pieces (assets/trollcity/scars.png, .json: src/art/troll_city_scars.ts): the lane his rolling
## tears, the pit a tree leaves, what is left of a tree that broke. `lay` paints all of it at once: first every lane's bed, then every lane's earth, that no piece shows its end on the
## one before it, then what lies on top.

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const HERE := "res://assets/trollcity/"
static var _at := {}
static var _sheet: Texture2D = null


static func _ready_() -> void:
	if _at.is_empty():
		_at = JSON.parse_string(preload("res://scripts/ink.gd").words(HERE + "scars.json"))
		_sheet = load(HERE + "scars.png")


static func _put(c: CanvasItem, name: String, at: Vector2) -> void:
	var q: Array = _at[name]
	c.draw_texture_rect_region(_sheet, Rect2(at - Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]))


static func _p(w: Vector2) -> Vector2:
	return Iso.to_screen(w.x, w.y).round()


## `leaf`: how the fight draws one of his leaves, lying.
static func lay(c: CanvasItem, scars: Array, leaf: Callable) -> void:
	_ready_()
	for layer in ["rim", "earth"]:
		for i in scars.size():
			var q: Dictionary = scars[i]
			if q["kind"] != "track":
				continue
			var d: Vector2 = q["b"] - q["a"]
			if d.length() < 0.05:
				continue
			var way := posmod(roundi(d.angle() / (PI / 8.0)), 8)
			_put(c, "%s%d_%d" % [layer, way, int(Marks.h(i, 3.0) * 2.99)], _p((q["a"] + q["b"]) * 0.5 + d.normalized().orthogonal() * (Marks.h(i, 5.0) - 0.5) * 0.36))
	for i in scars.size():
		var q: Dictionary = scars[i]
		match q["kind"]:
			"track":
				var d: Vector2 = q["b"] - q["a"]
				if d.length() < 0.05:
					continue
				var o := d.normalized().orthogonal()
				# (turf rolled up along it, more here and none there; clods thrown aside)
				for s in [1.0, -1.0]:
					if Marks.h(i, 10.0 + s) > 0.42:
						_put(c, "sod%d" % int(Marks.h(i, 11.0 + s) * 7.99), _p(q["a"].lerp(q["b"], Marks.h(i, 12.0 + s)) + o * s * (0.72 + 0.16 * Marks.h(i, 13.0 + s))))
					if Marks.h(i, 14.0 + s) > 0.35:
						_put(c, "clod%d" % int(Marks.h(i, 15.0 + s) ** 2.0 * 5.99), _p(q["a"].lerp(q["b"], Marks.h(i, 16.0 + s)) + o * s * (0.9 + 0.7 * Marks.h(i, 17.0 + s) ** 2.0)))
				for k in 3:
					leaf.call(q["a"] + d * Marks.h(k, i, 90.0) + o * (Marks.h(k, i, 91.0) - 0.5) * 2.6, k + i * 3.0)
			"fell":
				for k in 22:
					var a := TAU * Marks.h(k, i, 92.0)
					leaf.call(q["a"] + Vector2(cos(a), sin(a)) * (0.5 + 2.1 * sqrt(Marks.h(k, i, 93.0))), k + i * 5.0)
			"hole":
				_put(c, "pit%d" % (i % 3), _p(q["a"]))
			"planks", "sticks":
				_put(c, "wreck%d" % (i % 3), _p(q["a"]))
