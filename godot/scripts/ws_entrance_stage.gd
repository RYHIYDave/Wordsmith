## THE WARPED WORDSMITH'S ENTRANCE, HE BENDS YOUR WORD: ITS FIVE STILLS (step one: pictures only; the game does not use this file). Laid in his
## own arena (final_arena.gd) by check_ws_poses.gd, `--only=wsposes`. Pictures: src/art/wordsmith_scene.ts, wordsmith_entrance.ts, baked by
## tools/bake_wordsmith_entrance.ts; the word itself: ws_rune.gd.
##   work    his back to us, at work over something small
##   reach   the hero's word on its way over the floor to his tongs
##   third   the third blow
##   brand   the word burnt into the boar's brow
##   stamp   both its forefeet down: the floor of the shaft jumps
## THE LIGHT: the place is dark; the word is what there is to see by. It falls on them (their own `_glow` picture, laid on added in the word's
## colour) and on the stones of the floor (the floor's own picture, laid on added, as near as each stone is to it).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Rune := preload("res://scripts/ws_rune.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/ws_entrance/"
const CYAN := Color("#48dcf0")
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffc860")
const FIRE := ["#fff0b8", "#ffc860", "#ff7a5c", "#ff4f8a", "#a01a5c"]
const COLD := ["#f2ffff", "#a4f4ff", "#3fd0ea", "#3fd0ea", "#137a96"]

const LIT := """shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec2 at;
uniform vec4 tint : source_color;
uniform float reach;
uniform float gain;
uniform vec2 shade_at;
uniform vec2 shade_r;
varying vec2 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 cell = floor(w / 2.0) * 2.0;
	vec2 d = (cell - at) * vec2(1.0, 1.9) / reach;
	float v = 1.0 / (1.0 + dot(d, d) * 2.2) - 0.1;
	// (in steps, their edges broken stone by stone, never a round line)
	float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	v += (h(cell) - 0.5) * 0.09 + (lum - 0.3) * 0.16;
	v = floor(clamp(v, 0.0, 1.0) * 7.0) / 7.0;
	vec2 s = (cell - shade_at) / shade_r;
	v *= mix(0.18, 1.0, smoothstep(0.75, 1.15, length(s) + (h(cell) - 0.5) * 0.2));
	COLOR = vec4(tint.rgb * (0.2 + 2.0 * lum) * v * gain, c.a);
}"""

var m
var hero
var main
var look
var rows: Array
var D: Dictionary
var at: Vector2
var cam_at := Vector2.ZERO
var cam_zoom := 1.0
var _up: Array = []
var _name := ""


static func e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


static func h(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


## The word's rune, by its name, as the game draws it.
static func rows_of(w: String) -> Array:
	var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/fx/fx.json"))["tables"]["ph"]["glyph"]
	if g.has(w):
		return g[w]
	return load("res://scripts/class_words.gd").T()["glyph"].get(w, g["power"])


## The first word set on the hero's Tap or Hold ("" for none).
static func word_of(who) -> String:
	for i in 2:
		for side in [who.loadout.fronts(i), who.loadout.behinds(i)]:
			if not side.is_empty():
				return str(side[0])
	return ""


func _ready() -> void:
	D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "stills.json"))
	at = m.position
	look = main.look


func _put(n: Node2D, z: int, add := false) -> Node2D:
	n.z_index = z
	n.z_as_relative = false
	if add:
		n.material = Glow.added()
	add_child(n)
	_up.append(n)
	return n


func _pic(file: String, where: Vector2, z: int, mod := Color.WHITE, add := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = load(DIR + file + ".png")
	s.position = where
	s.modulate = mod
	return _put(s, z, add)


func _draw_on(z: int, fn: Callable, add := false) -> Node2D:
	var n := Node2D.new()
	n.draw.connect(fn.bind(n))
	return _put(n, z, add)


## The floor lit by a light over the point `p` of it.
func _floor(p: Vector2, c: Color, reach: float, gain: float, shade := Vector2(1, 1)) -> void:
	var s := Sprite2D.new()
	s.centered = false
	var g: Dictionary = look._pics["0"]
	s.texture = g["sheet"]
	s.region_enabled = true
	s.region_rect = g["rect"]
	s.position = Vector2(-360, -90) * 2.0
	_put(s, 51)
	var q := ShaderMaterial.new()
	q.shader = Shader.new()
	q.shader.code = LIT
	q.set_shader_parameter("at", p)
	q.set_shader_parameter("tint", c)
	q.set_shader_parameter("reach", reach)
	q.set_shader_parameter("gain", gain)
	q.set_shader_parameter("shade_at", at)
	q.set_shader_parameter("shade_r", shade)
	s.material = q


## Them, in the still's own pose: as dark as the place, and lit by the word.
func _them(c: Color, light: float, dim := Color(0.5, 0.46, 0.62), glows := 1.0) -> Dictionary:
	var S: Dictionary = D["stills"][_name]
	var o := at + Vector2(S["at"][0], S["at"][1])
	_pic(_name, o, 53, dim)
	_pic(_name + "_glow", o, 54, Color(c.r * light, c.g * light, c.b * light), true)
	# (seen from behind him the jaws are beyond him, and hidden)
	if _name != "work":
		_pic(_name + "_near", o, 57, Color(0.75, 0.72, 0.82))
	for l in S["lights"]:
		_glow(at + Vector2(l[0], l[1]), float(l[2]) * 1.6, Color(str(l[3])), float(l[4]) * glows, 55)
	return S


func _glow(p: Vector2, r: float, c: Color, a: float, z := 55, squash := 1.0) -> void:
	if a <= 0.0:
		return
	var s := Sprite2D.new()
	s.texture = Glow.tex()
	s.position = p
	s.scale = Vector2(r, r * squash) / 32.0
	s.modulate = Color(c, a)
	_put(s, z, true)


## The word, its middle at `p`.
func _word(p: Vector2, wide: float, bend: float, pink: float, ax := Vector2(1, 0), ay := Vector2(0, -1), z := 56, hot := 1.0, mod := Color.WHITE) -> void:
	var r := Rune.paint(rows, bend, pink, wide, ax, ay, hot)
	var s := Sprite2D.new()
	s.centered = false
	s.texture = r["tex"]
	# (it stands on its foot: `p` its middle as it was unbent)
	s.position = (p - ay * wide * 0.5 + Vector2(r["at"])).round()
	s.modulate = mod
	_put(s, z)


## Hot iron thrown off the blow: sparks, small and fast, each with a tail of itself along its own way, thinning and cooling to its end, bent by
## its weight. `keep`: a place none of them crosses (his face).
func _flakes(n: int, from: Vector2, far: float, t: float, cols: Array, seed: int, z := 60, up := 0.55, big := 1.0, keep := Rect2()) -> void:
	_draw_on(z, func(o: Node2D) -> void:
		for i in n:
			var a := -PI * up + (h(i, seed) - 0.5) * PI * 1.7
			var v := far * (0.3 + 1.0 * h(i, seed + 1) * h(i, seed + 2) + 0.35 * h(i, seed + 3))
			var size := 4.0 if h(i, seed + 4) > 0.72 else 2.0
			if h(i, seed + 5) > 0.95:
				size = 6.0
			size *= big
			var tail := int(3 + 9 * h(i, seed + 7))
			var at_u := func(u: float) -> Vector2:
				return from + Vector2(cos(a), sin(a) * 0.85) * v * (1.0 - exp(-4.0 * u)) * 1.6 + Vector2(0, 260.0 * u * u)
			var crossed := false
			for j in tail:
				if keep.has_point(at_u.call(maxf(0.0, t - 0.006 * j))):
					crossed = true
			if crossed:
				continue
			for j in tail:
				var u := t - 0.006 * j
				if u <= 0.0:
					continue
				var p: Vector2 = at_u.call(u)
				var q := maxf(2.0, floorf(size * (1.0 - 0.75 * j / tail) / 2.0) * 2.0)
				o.draw_rect(Rect2((p / 2.0).floor() * 2.0 - Vector2(q, q) / 2.0, Vector2(q, q)), Color(cols[clampi(int(h(i, seed + 6) * 1.6 + 3.2 * j / tail), 0, cols.size() - 1)], 1.0 - 0.7 * j / tail)))


## The blow's burst: tongues of torn fire out of where the iron is struck, each its own length, broken at its end.
func _burst(from: Vector2, n: int, near: float, far: float, cols: Array, seed: int, z: int, squash := 0.8) -> void:
	_draw_on(z, func(o: Node2D) -> void:
		for i in n:
			var a := TAU * (i + 0.8 * h(i, seed)) / n
			var L := lerpf(near, far, pow(h(i, seed + 1), 1.7))
			var w := lerpf(5.0, 15.0, h(i, seed + 2)) * far / 160.0
			var steps := int(L / 5.0)
			for j in steps:
				var u := float(j) / steps
				if u > 0.5 and h(i * 31 + j, seed + 3) < (u - 0.45) * 1.3:
					continue
				var bow := sin(u * 2.4 + i) * 0.12
				var p := from + Vector2(cos(a + bow), sin(a + bow) * squash) * (near * 0.25 + L * u)
				var q := maxf(2.0, floorf(w * (1.0 - u) * (0.75 + 0.5 * h(i * 17 + j, seed + 4)) / 2.0) * 2.0)
				var k := clampi(int(u * 4.2 + h(i, seed + 5) * 0.9), 0, cols.size() - 1)
				o.draw_rect(Rect2(((p - Vector2(q, q) / 2.0) / 2.0).floor() * 2.0, Vector2(q, q)), Color(cols[k])))


## Dust let go of the dark overhead: thin falls of grit, broken, each at its own pace, seen where the light is.
func _grit(where: Rect2, n: int, seed: int, c: Color, z := 58) -> void:
	_draw_on(z, func(o: Node2D) -> void:
		for i in n:
			var x := where.position.x + where.size.x * h(i, seed)
			var L := where.size.y * (0.35 + 0.65 * h(i, seed + 1))
			var y0 := where.position.y - where.size.y * 0.2 * h(i, seed + 2)
			var many := int(L / 7.0)
			for j in many:
				var u := float(j) / many
				if h(i * 13 + j, seed + 3) < 0.25 + 0.35 * absf(u - 0.75):
					continue
				var p := Vector2(x + (h(i * 5 + j, seed + 4) - 0.5) * (4.0 + 16.0 * u), y0 + L * u + 7.0 * h(j, i))
				var q := 4.0 if h(i + j * 3, seed + 5) > 0.72 else 2.0
				o.draw_rect(Rect2((p / 2.0).floor() * 2.0, Vector2(q, q * (2.0 if h(j, i + seed) > 0.8 else 1.0))), Color(c, c.a * (0.35 + 0.65 * u) * (0.6 + 0.4 * h(j * 3, i)))))


## (soft lumps, for smoke and dust: what one place of them is, 0 ... 1)
static func lumps(x: float, y: float, seed: int) -> float:
	var ix := floori(x)
	var iy := floori(y)
	var fx := e(0.0, 1.0, x - ix)
	var fy := e(0.0, 1.0, y - iy)
	return lerpf(lerpf(h(ix, iy + seed * 57), h(ix + 1, iy + seed * 57), fx), lerpf(h(ix, iy + 1 + seed * 57), h(ix + 1, iy + 1 + seed * 57), fx), fy)


## Smoke off burning hide: torn rags going up, bending and coming apart as they rise, lit from below where they leave the iron.
func _smoke(from: Vector2, high: float, wide: float, seed: int, z := 59) -> void:
	_draw_on(z, func(o: Node2D) -> void:
		var R := [Color("#251d30"), Color("#3d3248"), Color("#5c4c62"), Color("#8a5c70"), Color("#d0607e")]
		for y in range(0, int(high), 2):
			var u := y / high
			var mid := from.x + sin(u * 6.0 + seed) * wide * 0.4 * u + 16.0 * u
			var half := wide * (0.1 + 0.42 * pow(u, 0.6))
			for x in range(int(-half), int(half), 2):
				var edge := 1.0 - absf(x) / half
				var g := 0.65 * lumps((x + sin(y * 0.05) * 12.0) / 17.0, y / 24.0, seed) + 0.35 * lumps(x / 6.0, y / 9.0, seed + 3)
				if g * (0.55 + 0.6 * edge) < 0.3 + 0.32 * u:
					continue
				# (its lumps lit on their upper left, and by the iron near it)
				var g2 := 0.65 * lumps((x - 5 + sin(y * 0.05) * 12.0) / 17.0, (y + 6) / 24.0, seed) + 0.35 * lumps((x - 3) / 6.0, (y + 3) / 9.0, seed + 3)
				var k := 1 + (1 if g > g2 else 0) + (1 if g > g2 + 0.14 else 0) + (1 if u < 0.16 else 0) - (1 if u > 0.6 else 0)
				var c: Color = R[clampi(k, 0, 4)]
				c.a = 0.92 - 0.45 * u
				o.draw_rect(Rect2(Vector2(floorf((mid + x) / 2.0) * 2.0, floorf((from.y - y) / 2.0) * 2.0), Vector2(2, 2)), c))


# --- the floor jumps ---

const MID := Vector2(12, 12)
const SEAL := 2.3
const RING := 0.9


## Whole stones of the floor thrown up off their beds round `from` (tiles), the nearer the higher: each its own picture of the floor, its sides
## under it in the dark, its bed lit pink where it has come away.
func _jump(from: Vector2, high: float, reach: float) -> void:
	var tex: Texture2D = look._pics["0"]["sheet"]
	var rect: Rect2 = look._pics["0"]["rect"]
	var o0 := Vector2(-720, -180)
	var size := tex.get_size()
	var stones: Array = []
	for ring in 7:
		var n := int(D["flags"][ring][0])
		var off := float(D["flags"][ring][1])
		for c in n:
			var a0 := (c - off) / n * TAU
			var r0 := SEAL + ring * RING + 0.05
			var r1 := minf(SEAL + (ring + 1) * RING - 0.02, 8.0)
			var q := PackedVector2Array()
			for k in 4:
				q.append(MID + Vector2.from_angle(a0 + TAU / n * (0.04 + 0.95 * k / 3.0)) * r1)
			for k in 4:
				q.append(MID + Vector2.from_angle(a0 + TAU / n * (0.99 - 0.95 * k / 3.0)) * r0)
			var mid := MID + Vector2.from_angle(a0 + TAU / n * 0.5) * (r0 + r1) / 2.0
			var d := mid.distance_to(from)
			if d > reach:
				continue
			var up := high * pow(1.0 - d / reach, 1.1) * (0.45 + 0.9 * h(c + 3, ring + 70)) * e(0.3, 1.5, d)
			if up < 5.0:
				continue
			stones.append({"q": q, "mid": mid, "up": up, "d": d, "tip": (h(c, ring + 20) - 0.5) * 2.0, "s": h(c, ring + 90)})
	stones.sort_custom(func(a, b): return a["mid"].x + a["mid"].y < b["mid"].x + b["mid"].y)
	_draw_on(52, func(o: Node2D) -> void:
		for s in stones:
			var bed := PackedVector2Array()
			var top := PackedVector2Array()
			var uv := PackedVector2Array()
			var c0 := Iso.to_screen(s["mid"].x, s["mid"].y)
			for p in s["q"]:
				var g := Iso.to_screen(p.x, p.y)
				bed.append(g)
				uv.append((g - o0 + rect.position) / size)
				# (thrown up, and tipped as it goes)
				top.append((g - Vector2(0, float(s["up"]) + (g.x - c0.x) * 0.45 * float(s["tip"]))).round())
			var near: float = 1.0 - s["d"] / reach
			o.draw_colored_polygon(bed, Color("#0a0610"))
			for k in bed.size():
				if h(k, int(s["s"] * 900.0)) < 0.35 + 0.8 * near:
					o.draw_line(bed[k], bed[(k + 1) % bed.size()], Color(FIRE[3 if near < 0.6 else 2], 0.9), 2.0)
			var thick := Vector2(0, 11)
			for k in top.size():
				var a: Vector2 = top[k]
				var b: Vector2 = top[(k + 1) % top.size()]
				if b.x < a.x:
					o.draw_colored_polygon(PackedVector2Array([a, b, b + thick, a + thick]), Color("#1c1624") if (b - a).y > 0 else Color("#120e1a"))
			var v := lerpf(0.75, 1.35, near)
			o.draw_colored_polygon(top, Color(v * 1.1, v * 0.86, v), uv, tex)
			for k in top.size():
				var a2: Vector2 = top[k]
				var b2: Vector2 = top[(k + 1) % top.size()]
				if b2.x > a2.x and near > 0.2:
					o.draw_line(a2, b2, Color(1.0, 0.62, 0.72, 0.55 * near), 2.0))


func _stones(from: Vector2, n: int, far: float, high: float, seed: int, z: int) -> void:
	for i in n:
		# (none across him: they fly out to his either side)
		var a := TAU * (i + 0.7 * h(i, seed)) / n
		if absf(cos(a)) < 0.42 or (z < 55 and cos(a) > 0.0 and h(i, seed + 1) < 0.45):
			continue
		var d := far * (0.35 + 0.75 * h(i, seed + 1))
		var up := high * (0.15 + 0.95 * h(i, seed + 2))
		var s := Sprite2D.new()
		s.texture = load(DIR + "stone%d.png" % clampi(int(h(i, seed + 3) * 4.5 + 2.0), 2, 5))
		s.position = (from + Vector2(cos(a) * d, sin(a) * d * 0.5 - up)).round()
		s.rotation = floorf(h(i, seed + 4) * 4.0) * PI / 2.0
		s.modulate = Color(1.25, 0.95, 1.1) if h(i, 9) > 0.4 else Color(0.8, 0.65, 0.85)
		_put(s, z)


## Dust burst out low over the floor: billows rolling out from under the blow, round and thick at their heads, torn behind, in the ground's own
## colours, lit pink from where it came.
func _dust(from: Vector2, far: float, seed: int, z: int, front: bool) -> void:
	_draw_on(z, func(o: Node2D) -> void:
		var R := [Color("#2c2434"), Color("#46394e"), Color("#66546a"), Color("#8d7282"), Color("#c0889a")]
		var puffs: Array = []
		for i in 24:
			var a := (PI if not front else 0.0) + PI * (i + h(i, seed)) / 24.0
			var L := far * (0.6 + 0.6 * h(i, seed + 1))
			for j in 6:
				var u := 0.35 + 0.65 * j / 5.0
				if h(i * 9 + j, seed + 8) < 0.25:
					continue
				puffs.append({"c": from + Vector2(cos(a), sin(a) * 0.5) * L * u - Vector2(0, 26.0 * u * u * (0.5 + h(i, seed + 2))), "r": (7.0 + 21.0 * u * u) * (0.6 + 0.6 * h(i * 9 + j, seed + 3)), "u": u, "n": i * 9 + j})
		puffs.sort_custom(func(p, q): return p["c"].y + p["r"] < q["c"].y + q["r"])
		for p in puffs:
			var r: float = p["r"]
			for y in range(int(-r), int(r), 2):
				for x in range(int(-r * 1.4), int(r * 1.4), 2):
					var n := Vector2(x / 1.4, y) / r
					var q := n.length()
					if q + 0.42 * (lumps((x + r) / 6.0, (y + r) / 5.0, int(p["n"])) - 0.4) > 0.92:
						continue
					var lit := 2.1 - 2.0 * (n.x * 0.5 + n.y) + 0.9 * (lumps((x + r) / 5.0, (y + r) / 4.0, int(p["n"]) + 9) - 0.5) + (1.0 - float(p["u"])) * 0.9
					o.draw_rect(Rect2(((p["c"] + Vector2(x, y)) / 2.0).floor() * 2.0, Vector2(2, 2)), Color(R[clampi(int(lit), 0, 4)])))


# --- the five ---

func clear() -> void:
	for n in _up:
		if is_instance_valid(n):
			n.queue_free()
	_up = []


func show_still(name: String) -> void:
	clear()
	_name = name
	m.visible = false
	m.modulate = Color(1, 1, 1, 0)
	m.process_mode = Node.PROCESS_MODE_DISABLED
	call("_" + name)


func _at_word(S: Dictionary) -> Vector2:
	return at + Vector2(S["word"][0], S["word"][1])


## (something small and pink-hot on his iron, its light round the edge of him)
func _work() -> void:
	var S := _them(PINK.lerp(GOLD, 0.35), 1.35, Color(0.68, 0.6, 0.84), 0.4)
	var w := _at_word(S)
	_floor(at + Vector2(50, -26), PINK.lerp(GOLD, 0.2), 200.0, 0.95, Vector2(74, 26))
	_glow(w, 60.0, PINK, 0.6, 56)
	_draw_on(56, func(o: Node2D) -> void:
		for q in [[-6, -4, 12, 6, 1], [-2, -8, 6, 6, 0], [4, -2, 4, 4, 2]]:
			o.draw_rect(Rect2(w.round() + Vector2(q[0], q[1]), Vector2(q[2], q[3])), Color(FIRE[q[4]])))
	_flakes(16, w, 40.0, 0.2, FIRE, 11, 58)
	cam_at = (at + hero.position) / 2.0 + Vector2(0, -84)
	cam_zoom = 1.22


func _reach() -> void:
	var S := _them(CYAN, 1.7, Color(0.62, 0.6, 0.8), 0.4)
	var jaws := _at_word(S)
	var from: Vector2 = hero.position + Vector2(-24, -58)
	var way := func(u: float) -> Vector2:
		return from.lerp(jaws, u) + Vector2(-110.0 * sin(PI * u) * (1.0 - 0.35 * u), 10.0 * sin(PI * u))
	var u := 0.6
	var p: Vector2 = way.call(u)
	_floor(p + Vector2(10, 56), CYAN, 190.0, 1.35, Vector2(74, 26))
	# (its own light left along the way it came: torn off it, thinning, over the stones)
	_draw_on(55, func(o: Node2D) -> void:
		for i in 300:
			var k := pow(h(i, 41), 0.8)
			var v := u * (1.0 - k)
			var c: Vector2 = way.call(v)
			var wide := 24.0 * (1.0 - k) + 1.0
			var dir: Vector2 = (way.call(v + 0.02) - c).normalized()
			var q := c + dir.orthogonal() * (h(i, 42) - 0.5) * wide * 2.0 * (0.4 + 0.6 * h(i, 47))
			var s := 6.0 if h(i, 44) * (1.0 - k) > 0.5 else 4.0 if h(i, 44) * (1.0 - k) > 0.2 else 2.0
			for j in 5:
				o.draw_rect(Rect2(((q - dir * j * s) / 2.0).floor() * 2.0, Vector2(s, s)), Color(COLD[clampi(int(k * 2.2 + j * 0.6 + h(i, 45)), 0, 4)], (1.0 - 0.6 * k) * (1.0 - 0.15 * j))))
	_glow(p, 96.0, CYAN, 0.5, 55)
	_word(p, 60.0, 0.0, 0.0, Vector2(1, -0.05), Vector2(-0.05, -1))
	# (the blade it came off still has its own light)
	_glow(from + Vector2(30, 32), 30.0, CYAN, 0.45, 55)
	cam_at = (at + hero.position) / 2.0 + Vector2(-14, -84)
	cam_zoom = 1.22


func _third() -> void:
	var S := _them(PINK.lerp(GOLD, 0.45), 2.0, Color(0.86, 0.72, 0.92), 0.5)
	var w := _at_word(S)
	var K := float(S["K"])
	var top := w + Vector2(0, -3.0 * K)
	var face := Rect2(w + Vector2(14, -34) * K, Vector2(36, 40) * K)
	_floor(at + Vector2(-60, 10), PINK.lerp(GOLD, 0.3), 340.0, 1.5, Vector2(150, 46))
	_glow(w, 330.0, PINK, 0.4, 52)
	_burst(top, 30, 70.0, 250.0, FIRE, 21, 52)
	_word(w + Vector2(0, 2.2 * K), 19.0 * K, 3.0, 0.8, Vector2(1, 0), Vector2(0, -1), 56)
	_burst(top + Vector2(0, -1.5 * K), 13, 10.0, 40.0, FIRE, 57, 58, 0.35)
	_glow(top, 70.0, GOLD, 0.3, 58)
	_flakes(190, top, 330.0, 0.2, FIRE, 5, 60, 0.55, 1.0, face)
	_flakes(40, top, 280.0, 0.16, COLD, 95, 60, 0.55, 1.0, face)
	_grit(Rect2(at + Vector2(-360, -460), Vector2(720, 420)), 26, 8, Color("#d08a9c", 0.5), 51)
	cam_at = at + Vector2(-6, -100)
	cam_zoom = 2.0
	hero.visible = false


func _brand() -> void:
	var S := _them(PINK.lerp(GOLD, 0.3), 1.05, Color(0.66, 0.58, 0.82), 0.45)
	var w := _at_word(S)
	var K := float(S["K"])
	var ax := Vector2(S["across"][0], S["across"][1]) / K
	var ay := Vector2(S["up"][0], S["up"][1]) / K
	_floor(at + Vector2(-90, 40), PINK, 270.0, 1.2, Vector2(170, 50))
	_smoke(w + Vector2(-14, -8), 260.0, 96.0, 4, 52)
	_glow(w, 210.0, PINK, 0.3, 52)
	_word(w, 15.0 * K, 3.0, 1.0, ax, ay, 56, 2.0)
	_flakes(60, w, 210.0, 0.2, FIRE, 71, 60, 0.5, 1.0, Rect2(w + Vector2(10, -190), Vector2(110, 110)))
	_smoke(w + Vector2(-20, -16), 120.0, 34.0, 9, 58)
	# (its near eye come alight)
	var eye := at + Vector2(S["eye"][0], S["eye"][1])
	_glow(eye, 30.0, PINK, 0.8, 58)
	_glow(eye, 9.0, GOLD, 0.9, 58)
	cam_at = at + Vector2(-36, -104)
	cam_zoom = 2.0
	hero.visible = false


func _stamp() -> void:
	var S := _them(PINK, 1.0, Color(0.98, 0.86, 1.04), 1.0)
	var w := _at_word(S)
	var K := float(S["K"])
	var feet := at + Vector2(S["feet"][0], S["feet"][1])
	var ft := Iso.to_world(feet)
	_floor(feet, PINK.lerp(GOLD, 0.25), 340.0, 1.4, Vector2(1, 1))
	_jump(ft, 82.0, 7.0)
	_dust(feet, 170.0, 15, 52, false)
	_glow(feet, 230.0, PINK, 0.55, 52, 0.5)
	_stones(feet, 13, 300.0, 175.0, 7, 52)
	_burst(feet, 30, 40.0, 215.0, FIRE, 63, 52, 0.42)
	_stones(feet + Vector2(0, 46), 8, 330.0, 70.0, 47, 59)
	_word(w, 11.0 * K, 3.0, 1.0, Vector2(S["across"][0], S["across"][1]) / K, Vector2(S["up"][0], S["up"][1]) / K, 56, 2.0)
	_glow(w, 60.0, PINK, 0.28, 52)
	_grit(Rect2(at + Vector2(-460, -430), Vector2(920, 430)), 44, 18, Color("#b08a9c", 0.7), 51)
	cam_at = at + Vector2(-10, -72)
	cam_zoom = 1.5
	hero.visible = false
