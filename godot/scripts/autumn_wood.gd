## THE HOLLOW WOOD IN AUTUMN: floor 9 in another dress (src/art/autumn_wood.ts made it; tools/godot_solid.ts autumn baked it). Behind `--autumnwood=1`
## (places_anew.gd AUTUMN_WOOD, off): off, nothing here is ever made. It is the pinewood's place (pinewood_anew.gd: the roof, its coins of sun, the river) with
##   A LOW SUN from the upper left: every figure's shade is long, as the trees' own are (autumn_wood.ts SUN);
##   COINS OF SUN that are few, round and soft at their rims;
##   LEAVES THAT FALL (`_draw_air`): a handful at a time, slowly, each turning as it comes, its shade on the ground coming to meet it; and some that ride down the river.
## Nothing looks out of its trunks, no herd, no moonbeam.
extends "res://scripts/pinewood_anew.gd"

const WOOD := "res://assets/autumn_wood/"
const SUN := Vector2(1.18, -0.62)
## The leaves' colours: old gold, deep red, wine; each lit, plain, and its dark side.
const LEAF := [[Color("#d8b45e"), Color("#b08844"), Color("#785a3c")], [Color("#c85e48"), Color("#a03c40"), Color("#642440")], [Color("#b08844"), Color("#8e683e"), Color("#564036")]]
const FALLING := 7
var _river := PackedVector2Array()
var _along := PackedFloat32Array()


func _dressed() -> void:
	dir = WOOD
	FALL = SUN
	night_cast = Vector3(0.15, 0.12, 0.22)
	thrown = Color(0.62, 0.44, 0.26)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	await super(place, back, floor_layer)
	_mist.visible = false
	_smoke.visible = false
	for p in head["more"]["river"]:
		var at := Vector2(p[0], p[1])
		_along.append(0.0 if _river.is_empty() else _along[-1] + _river[-1].distance_to(at))
		_river.append(at)


func _mat(code: String) -> ShaderMaterial:
	var m := super(code)
	if m.shader.code.contains("float through(vec2 w, vec4 q)"):
		# (a coin's rim goes over in three soft steps, not in one)
		var c: String = m.shader.code.replace("if (t > -0.16 && t <= -0.06) c = (c + texelFetch(tones, ivec2(n, 0), 0).rgb) * 0.5;",
				"if (t > -0.30 && t <= -0.06) c = mix(c, texelFetch(tones, ivec2(n, 0), 0).rgb, t > -0.14 ? 0.72 : t > -0.22 ? 0.46 : 0.2);")
		var sh := Shader.new()
		sh.code = c
		m.shader = sh
	return m


func _hour() -> void:
	in_shade = Color(0.84, 0.86, 0.94)
	in_light = Color(1.16, 1.10, 0.98)
	day_shade = in_shade
	day_light = in_light


func _fall_at(_w: Vector2) -> Vector2:
	return SUN


func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(-0.3, 0.43)


func _draw_air() -> void:
	super()
	var mid := _mid()
	for i in FALLING:
		# (each has its own hour: it lets go high up, swings down for nine seconds, lies a moment and is one of the others)
		var long := 9.0 + 4.0 * _rand(i, 11)
		var n := floori(_t / long + _rand(i, 12))
		var u := fposmod(_t / long + _rand(i, 12), 1.0)
		var s := i * 131 + n * 17
		var foot := ((mid + Vector2((_rand(s, 1) - 0.5) * 1240.0, (_rand(s, 2) - 0.42) * 620.0)) if not _kept.has(s) else _kept[s]) as Vector2
		_kept[s] = foot
		_kept.erase(s - 17)
		var high := 330.0 * (1.0 - minf(1.0, u / 0.9))
		var swing := sin(u * 21.0 + s) * 26.0 * minf(1.0, high / 60.0)
		var at := foot + Vector2(swing - high * 0.42, -high)
		var faint := 1.0 if u < 0.94 else (1.0 - u) / 0.06
		if high > 2.0:
			_leaf(foot + Vector2(swing * 0.6 - high * 0.1, 0), Vector2(5, 1.4), 0.0, [Color(0.12, 0.08, 0.16, 0.34 * (1.0 - high / 420.0))])
		_leaf(at, Vector2(6.5, 1.2 + 2.8 * absf(cos(u * 25.0 + s))) if high > 2.0 else Vector2(6.5, 3.4), 0.9 * sin(u * 21.0 + s + 0.8), LEAF[s % 3].map(func(c): return Color(c, faint)))
	if _river.size() < 2:
		return
	var whole: float = _along[-1]
	for i in 26:
		var a := fposmod(_rand(i, 21) * whole + _t * (0.75 + 0.2 * _rand(i, 22)), whole)
		var k := 1
		while k < _along.size() - 1 and _along[k] < a:
			k += 1
		var way := (_river[k - 1] - _river[k]).normalized()
		# (it runs from the river's last point to its first)
		var p := _river[_river.size() - 1]
		var b := whole - a
		for q in range(1, _along.size()):
			if _along[q] >= b:
				p = _river[q - 1].lerp(_river[q], (b - _along[q - 1]) / (_along[q] - _along[q - 1]))
				way = (_river[q - 1] - _river[q]).normalized()
				break
		p += Vector2(-way.y, way.x) * ((_rand(i, 23) - 0.5) * 0.62 + 0.08 * sin(_t * 0.7 + i))
		var at := Iso.to_screen(p.x, p.y)
		if at.distance_squared_to(mid) < 640000.0 and not _bridged(p):
			_leaf(at + Vector2(1, 2), Vector2(5.5, 2.6), i + _t * 0.3, [Color(0.05, 0.12, 0.18, 0.5)])
			_leaf(at, Vector2(5.5, 2.6), i + _t * 0.3, LEAF[i % 3])


var _kept := {}


## (what lies on the water is drawn over everything flat: not over a bridge)
func _bridged(p: Vector2) -> bool:
	return main != null and main.map != null and main.map.walkable(floori(p.x), floori(p.y))


## A leaf: pointed at both its ends, broad in its middle, in two-dot steps; its left half lit, its right half its dark side.
func _leaf(at: Vector2, r: Vector2, turn: float, c: Array) -> void:
	var a := at.round()
	var q := cos(turn)
	var s := sin(turn)
	for y in range(-7, 8, 1):
		var from := 99
		var to := -99
		for x in range(-8, 9):
			var u := x * q + y * s
			var v := -x * s + y * q
			var k := 1.0 - (u / r.x) * (u / r.x)
			if k > 0.0 and absf(v) <= r.y * k + 0.35:
				from = mini(from, x)
				to = maxi(to, x)
		if to < from:
			continue
		if c.size() == 1:
			_air.draw_rect(Rect2(a + Vector2(from, y), Vector2(to - from + 1, 1)), c[0])
			continue
		var half := (from + to) / 2
		_air.draw_rect(Rect2(a + Vector2(from, y), Vector2(half - from + 1, 1)), c[0] if y < 1 else c[1])
		if to > half:
			_air.draw_rect(Rect2(a + Vector2(half + 1, y), Vector2(to - half, 1)), c[1] if y < 1 else c[2])
