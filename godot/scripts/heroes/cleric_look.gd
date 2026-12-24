## THE CLERIC'S STAND-IN LOOK (six_look.gd): the censer on its chain and the smoke it leaves, her pane of light, the circle over her head, the wave of
## her element; the coals, brighter the longer she fights.
extends "res://scripts/heroes/six_look.gd"

const EL := {"fire": [Color("#fff0c0"), Color("#ff9a3c"), Color("#c83c1c")], "frost": [Color("#ffffff"), Color("#a8dcff"), Color("#4888d8")],
	"lightning": [Color("#ffffff"), Color("#fff060"), Color("#c8a028")], "poison": [Color("#f0ffc0"), Color("#b4cc24"), Color("#5c7a18")]}
var swings: Array = []
var _hit := 0.0
var _crack := 0.0


func hue() -> Array:
	return EL.get(str(kit.h.loadout.r(0)["element"]), [CYAN[0], CYAN[1], CYAN[2]])


func told(e: Dictionary, fx) -> void:
	match str(e["t"]):
		"clSwing":
			swings.append({"o": Vector2(e["x"], e["y"]), "u": Vector2(e["dx"], e["dy"]), "n": e["n"], "r": e["r"], "t": 0.0})
		"clWard":
			match str(e["what"]):
				"up":
					_crack = 0.0
				"hit":
					_hit = 1.0
					_crack = e["k"]
				"go", "broken":
					var o := Vector2(e["x"], e["y"])
					for i in 9:
						var u := Vector2(e["dx"], e["dy"]).rotated((i - 4) * 0.24)
						flick(o + u * 0.8, o + u * 3.0, 0.24, 44.0, 8.0)
		"clDown":
			burst(fx, e, 20)


func _process(dt: float) -> void:
	super(dt)
	_hit = maxf(0.0, _hit - dt * 5.0)
	for s in swings:
		s["t"] = float(s["t"]) + dt
	swings = swings.filter(func(s): return float(s["t"]) < 0.3)


func aim_far(s: int) -> float:
	return float(kit.N["far"][maxi(0, s - 1)])


func aim_more() -> void:
	if kit.holding():
		var s := maxi(0, int(kit.big["step"]) - 1)
		ring_on(self, kit.h.world + (kit.h.face as Vector2) * float(kit.N["far"][s]), float(kit.N["r"]), CYAN[1])


func floor_things() -> void:
	for g in kit.ashes:
		for i in 14:
			var q := Vector2.from_angle(i * 2.4) * 1.8 * sqrt((i + 0.5) / 14.0)
			var tall := (10.0 + 10.0 * absf(sin(_t * 9.0 + i * 1.7))) * clampf(float(g["t"]), 0.0, 1.0)
			piece(self, at((g["at"] as Vector2) + q), [[-6, 0], [6, 0], [2, -tall * 0.6], [0, -tall], [-4, -tall * 0.5]], EL["fire"][1] if i % 2 else EL["fire"][2])


func _censer(c: CanvasItem, from: Vector2, o: Vector2) -> void:
	var H := hue()
	for i in 7:
		var p := from.lerp(o, (i + 0.5) / 7.0)
		c.draw_rect(Rect2(p - Vector2(3, 2) if i % 2 else p - Vector2(2, 3), Vector2(6, 4) if i % 2 else Vector2(4, 6)), IRON[1] if i % 2 else IRON[2])
	piece(c, o, [[-10, 8], [10, 8], [12, -4], [6, -14], [-6, -14], [-12, -4]], IRON[1])
	piece(c, o, [[-6, 5], [6, 5], [7, -3], [-7, -3]], (H[2] as Color).lerp(H[0], k))


func air_things(c: CanvasItem) -> void:
	var h = kit.h
	var H := hue()
	for s in swings:
		var q: float = clampf(float(s["t"]) / 0.16, 0.0, 1.0)
		var al: float = clampf(1.0 - (float(s["t"]) - 0.12) / 0.18, 0.0, 1.0)
		var z := 20.0 if int(s["n"]) == 1 else 44.0
		var o: Vector2 = s["o"]
		var u: Vector2 = s["u"]
		if int(s["n"]) == 2:
			c.draw_line(at(o, z), at(o + u * float(s["r"]) * q, z), Color(H[1], al), 9.0)
			_censer(c, at(o, z), at(o + u * float(s["r"]) * q, z))
			continue
		var way := 1.0 if int(s["n"]) == 0 else -1.0
		var band := PackedVector2Array()
		for i in 13:
			band.append(at(o + u.rotated(way * lerpf(-1.8, 1.8, q * i / 12.0)) * float(s["r"]), z))
		for i in 13:
			band.append(at(o + u.rotated(way * lerpf(-1.8, 1.8, q * (12 - i) / 12.0)) * (float(s["r"]) - 0.15 - 0.5 * (12 - i) / 12.0), z))
		if q > 0.1:
			c.draw_colored_polygon(band, Color(H[1], al * 0.8))
		_censer(c, at(o, z), at(o + u.rotated(way * lerpf(-1.8, 1.8, q)) * float(s["r"]), z))
	if kit.warding():
		var side := Vector2(-h.face.y, h.face.x)
		var a: Vector2 = at(h.world + h.face * 0.9 - side * 1.1)
		var b: Vector2 = at(h.world + h.face * 0.9 + side * 1.1)
		c.draw_colored_polygon(PackedVector2Array([a, b, b - Vector2(0, 104), a - Vector2(0, 104)]), Color(CYAN[1], 0.26 + 0.4 * _hit))
		c.draw_polyline(PackedVector2Array([a, b, b - Vector2(0, 104), a - Vector2(0, 104), a]), CYAN[0], 3.0)
		for i in roundi(_crack * 7.0):
			var p := a.lerp(b, fmod(0.13 + i * 0.37, 1.0)) - Vector2(0, 14 + (i * 41) % 80)
			c.draw_polyline(PackedVector2Array([p, p + Vector2(9, -8), p + Vector2(5, -17), p + Vector2(14, -25)]), CYAN[0], 2.0)
	if kit.holding():
		var r: float = kit.round_r()
		var a := _t * (7.0 + 3.0 * int(kit.big["step"]))
		var up := at(h.world, 84.0)
		for i in 14:
			var q := a - i * 0.13
			c.draw_circle(at(h.world + Vector2.from_angle(q) * r, 84.0), 8.0 - i * 0.45, Color(H[1], 0.7 - i * 0.05))
		_censer(c, up, at(h.world + Vector2.from_angle(a) * r, 84.0))
	for w in kit.waves:
		var side := Vector2(-w["dir"].y, w["dir"].x)
		for i in 7:
			var p: Vector2 = Vector2(w["x"], w["y"]) + side * (i - 3) * 0.34
			var tall := 26.0 + 14.0 * absf(sin(_t * 17.0 + i * 1.9))
			piece(c, at(p), [[-9, 0], [9, 0], [4, -tall * 0.6], [1, -tall], [-5, -tall * 0.5]], H[1] if i % 2 else H[2])


func worn_on(c: CanvasItem, f: Vector2) -> void:
	var H := hue()
	var o := f + Vector2(-22, -40)
	piece(c, o, [[-8, 8], [8, 8], [9, -3], [4, -11], [-4, -11], [-9, -3]], IRON[1])
	piece(c, o, [[-5, 5], [5, 5], [6, -2], [-6, -2]], IRON[0] if k <= 0.02 else (H[2] as Color).lerp(H[0], k))
