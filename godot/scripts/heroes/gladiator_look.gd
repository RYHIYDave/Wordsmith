## THE GLADIATOR'S STAND-IN LOOK (six_look.gd): the shield that flies and leaps; the crest up whose hairs a thin cyan fire runs as the crowd warms.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (gladiator_anew-things.png): his shield in flight, twelve pictures of a turn; the tongues of flame on a plume that burns whole. What his blade and
## his shield's edge leave on the air is the sheet they really sweep (`sweep` in his bake, every 1/240 s).


var _dust: Array = []


func _process(dt: float) -> void:
	super(dt)
	for q in _dust:
		q["t"] = float(q["t"]) + dt
	_dust = _dust.filter(func(q): return float(q["t"]) < 0.45)


## The floor cracked in rays out from where he struck, and slabs of it thrown up: torn pieces, each its own.
func floor_things() -> void:
	for q in _dust:
		var u: float = float(q["t"]) / 0.45
		var many := 9 + int(6.0 * float(q["k"]))
		for i in many:
			var a := i * 2.39996 + float(q["r"]) * 3.0
			var far: float = float(q["r"]) * (0.45 + 0.55 * fposmod(i * 0.618, 1.0))
			var d := Vector2.from_angle(a)
			var from := at((q["at"] as Vector2) + d * 0.35)
			var to := at((q["at"] as Vector2) + d * far * minf(1.0, u * 4.0))
			var side := (to - from).normalized().orthogonal() * (4.0 + 3.0 * fposmod(i * 0.37, 1.0)) * (1.0 - u)
			if from.distance_to(to) > 6.0:
				draw_colored_polygon(PackedVector2Array([from + side, to, from - side]), Color(0.07, 0.05, 0.12, 0.85 * (1.0 - u * u)))
			var s_ := 5.0 + 5.0 * fposmod(i * 0.77, 1.0)
			piece(self, to - Vector2(0, sin(minf(1.0, u * 1.6) * PI) * (22.0 + 26.0 * fposmod(i * 0.51, 1.0))), [[-s_, 1], [-s_ * 0.3, -s_ * 0.8], [s_, -2], [s_ * 0.4, s_ * 0.6]], [Color("#c8bca4"), Color("#8e8274"), Color("#544a54")][i % 3], u * 4.0 + i)


func mine() -> bool:
	return kit.own() and kit.h.art.more.has("things")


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
	if mine():
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		match str(e["t"]):
			"glStylish", "glFull", "glCaught":
				fx.spray(p.x, p.y, 5, cols(), 1.6, 70.0, 40.0)
			"glFinish":
				# (the ground gives under his heel, and the dust of it goes up under them: no hoop)
				_dust.append({"at": p, "r": float(e["r"]), "t": 0.0, "k": float(e["k"])})
				# (the attack kit's: slabs of the floor flung up over the heads of the crowd)
				if fx.Kit.ON:
					fx.kit.pile("stone").slabs(p, 6 + int(8.0 * float(e["k"])), Vector2.ZERO, 200.0 + 90.0 * float(e["k"]), 10.0)
				fx.spray(p.x, p.y, 10 + int(12.0 * float(e["k"])), PackedColorArray([Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]), 3.2, 90.0, 4.0)
			"glClang":
				fx.spray(p.x, p.y, 6, cols(), 2.2, 40.0, 16.0)
		return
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


## THE FINISH SEEN OVER A CROWD: the crowd's cyan light shoots up through the cracks, each shaft to a point, gone in a quarter of a second.
func _shafts(c: CanvasItem) -> void:
	for q in _dust:
		var u: float = float(q["t"]) / 0.26
		if u >= 1.0:
			continue
		var many := 6 + int(6.0 * float(q["k"]))
		for i in many:
			var a := i * 2.39996 + float(q["r"]) * 3.0
			var foot := at((q["at"] as Vector2) + Vector2.from_angle(a) * float(q["r"]) * (0.3 + 0.6 * fposmod(i * 0.618, 1.0)))
			var tall := (70.0 + 90.0 * fposmod(i * 0.37, 1.0)) * (0.6 + 0.6 * float(q["k"])) * sin(minf(1.0, u * 1.6 + 0.2) * PI * 0.62)
			var lean := (foot.x - at(q["at"]).x) * 0.22
			for step in 2:
				var w := (6.5 - 3.5 * step) * (1.0 - u)
				if w > 0.6:
					c.draw_colored_polygon(PackedVector2Array([foot + Vector2(-w, 0), foot + Vector2(lean, -tall * (1.0 - 0.2 * step)), foot + Vector2(w, 0), foot + Vector2(0, w * 0.6)]), CYAN[1 - step] if step == 1 else Color(CYAN[1], 0.8))


func air_things(c: CanvasItem) -> void:
	if mine():
		_shafts(c)
		var T: Dictionary = kit.h.art.more["things"]
		_sweep(c)
		for q in kit.discs:
			thing(c, T["disc"]["at"][int(_t * 30.0) % 12], at(Vector2(q["x"], q["y"]), 34.0), T["disc"]["middle"])
		if k >= 0.999:
			var p: Vector2 = kit.h.art.tip(kit._shown[0], kit.h._side, kit._shown[1], "crest")
			if p != Vector2.INF:
				thing(c, T["flame"]["at"][int(_t * 12.0) % 6], at(kit.h.world, kit.h._lift) + p * 2.0, T["flame"]["foot"])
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
