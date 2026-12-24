## THE WALL THE WARDEN SITS IN, AND COMES THROUGH (boss_cines/warden_anew.gd). All of it is made of the wall's own painted dots, read out of his solid
## hall (solid_place.gd) as the floor is laid: an arch as his cells have, taken from the plainest of them and hung higher; the stones over the hole he sits
## in, course by course, that bulge, burst and fall; and the hole they leave: its broken edge as deep as the wall is, and the dark behind. The hole and a
## few stones at its foot stay.
extends RefCounted

## (the piece of the screen it knows, round the wall's foot under his window; the wall's foot runs up to the right, one up in two)
const BOX := Rect2i(-120, -215, 240, 290)
const COURSE := 13
## (a cell's opening as the walls have it: half its width, foot, where its arch springs, the arch's height: warden2_hall.gd Door; `CUT`: so much less tall)
const HALF := 16
const SILL := 12
const SPRING := 42.0
const ARCH := 14.0
const CUT := 1
## (the hole: its middle along the wall, half its width low down; how thick the wall is, steps of (2, 1) dots into it)
const MID := -20.0
const WIDE := 47.0
const THICK := 9
const FALLS := 640.0

var foot: Vector2
var high := 84.0
var top := 130.0
var skin: Image
var _skin_tex: ImageTexture
var _back: Sprite2D
var _front: Node2D
var _frame: Sprite2D
var _open_tex: ImageTexture
var _hole_tex: ImageTexture
var _dark_tex: ImageTexture
var _mask_tex: ImageTexture
var _him: ShaderMaterial
var _stones: Array = []
var _great: Array = []
## (the fight begun: so many seconds ago; the great pieces lie on through its first seconds)
var _since := -1.0
var _b := -9.0
var _r := -9.0
var _burst := false
## (a cell of the wall's own is walled over by it)
var over_cell := false
var _patch: Sprite2D


static func _h(a: float, b: float) -> float:
	var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
	return v - floorf(v)


## The place's own picture of `r` (the screen's dots), nothing that stands before the wall in it.
static func _seen(place, r: Rect2i, line: float) -> Image:
	var tones: Image = place._tones.get_image()
	var ink: Array = []
	for i in 256:
		ink.append(tones.get_pixel(i, 0))
	var n := PackedByteArray()
	n.resize(r.size.x * r.size.y)
	var lay := func(im: PackedByteArray, wide: int, from: Rect2i, at: Vector2i) -> void:
		var o := Rect2i(at, from.size).intersection(r)
		for y in range(o.position.y, o.end.y):
			var s := (y - at.y + from.position.y) * wide + from.position.x - at.x
			var d := (y - r.position.y) * r.size.x - r.position.x
			for x in range(o.position.x, o.end.x):
				var c := im[s + x]
				if c != 0:
					n[d + x] = c
	for k in place._blocks:
		var at := Vector2i(k) * 512
		if Rect2i(at, Vector2i(512, 512)).intersects(r):
			var i: Image = place._numbers(place._path, place._base, place._blocks[k]["at"])
			lay.call(i.get_data(), i.get_width(), Rect2i(0, 0, 512, 512), at)
	var sheet: Image = null
	var own: Array = place._own.filter(func(s): return is_instance_valid(s) and s.position.y <= line and Rect2i(Vector2i(s.position + s.offset), Vector2i(s.region_rect.size)).intersects(r))
	own.sort_custom(func(a, b): return a.position.y < b.position.y)
	for s in own:
		if sheet == null:
			sheet = place._sheet.get_image()
		var q := Rect2i(s.region_rect)
		var part := sheet.get_region(q)
		lay.call(part.get_data(), q.size.x, Rect2i(Vector2i.ZERO, q.size), Vector2i(s.position + s.offset))
	var out := Image.create(r.size.x, r.size.y, false, Image.FORMAT_RGBA8)
	for y in r.size.y:
		for x in r.size.x:
			out.set_pixel(x, y, ink[n[y * r.size.x + x]])
	return out


static func _opening(m: float, h: float, less := 0.0) -> bool:
	if absf(m) >= HALF - less or h <= SILL + less:
		return false
	return h < SPRING - less + (ARCH) * sqrt(maxf(0.0, 1.0 - pow(m / (HALF - less), 2.0)))


## (how high a point of an arch that hangs at `high` would be in a cell of the wall's own)
func _as_cell(h: float) -> float:
	var q := h - (high - 18.0) + SILL
	return q if q < SILL + 8 else maxf(SILL + 8.0, q + CUT)


## Whether a point of the wall (along it, up it) is in the hole.
func _in_hole(m: float, h: float) -> bool:
	if h < 9.0 or h >= top:
		return false
	var j := floorf(h / COURSE)
	var w := WIDE if h < 88.0 else lerpf(WIDE, 22.0, clampf((h - 88.0) / 46.0, 0.0, 1.0))
	return m > MID - w - 9.0 * _h(j, 3.0) + 2.0 and m < MID + w + 9.0 * _h(j, 5.0) - 2.0


func lay(place, stands: Node2D, at: Vector2, hung: float, cells: Array) -> void:
	foot = at.round()
	high = hung
	top = minf(top, hung + 47.0) if hung > 70.0 else hung + 22.0
	var F := Vector2i(foot)
	skin = _seen(place, Rect2i(F + BOX.position, BOX.size), foot.y + 18.0)
	var patch := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_RGBA8)
	# (the cell that stood here walled over: the wall's own dots from beside it, along its slope)
	var offs: Array = cells.map(func(c): return roundi(c.x - foot.x))
	for off: int in offs:
		if absi(off) < 40:
			var from: Image = skin.duplicate()
			var px := func(m: int, h: int) -> Color:
				return from.get_pixel(m - BOX.position.x, int(-h - floorf(m / 2.0)) - BOX.position.y)
			# (from where the wall beside it is most like the wall round it, the moon's shadows and all)
			var by := 58
			var least := 1e9
			for sh in range(-112, 113, 2):
				if off + sh - 27 <= BOX.position.x or off + sh + 27 >= BOX.end.x or offs.any(func(q): return absi(off + sh - q) < 50):
					continue
				var d := 0.0
				for h in range(9, 72, 3):
					for e in [off - 26, off + 26]:
						var p: Color = px.call(e, h)
						var q: Color = px.call(e + sh, h)
						d += absf(p.r - q.r) + absf(p.g - q.g) + absf(p.b - q.b)
				for m in range(off - 24, off + 25, 4):
					var p: Color = px.call(m, 71)
					var q: Color = px.call(m + sh, 71)
					d += absf(p.r - q.r) + absf(p.g - q.g) + absf(p.b - q.b)
				if d < least:
					least = d
					by = sh
			for m in range(off - 25, off + 26):
				for h in range(9, 70):
					if (absi(m - off) > 21 or h > 64) and h > 16 and _h(m, h) < 0.4:
						continue
					var y := int(-h - floorf(m / 2.0)) - BOX.position.y
					var p: Color = px.call(m + by, h)
					skin.set_pixel(m - BOX.position.x, y, p)
					patch.set_pixel(m - BOX.position.x, y, p)
			over_cell = true
	# (the arch: the coolest of his cells' own, hung higher; its opening cut out of the wall)
	var best: Image = null
	var cool := 1e9
	var frame := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_RGBA8)
	for c: Vector2 in cells:
		if absf(c.x - foot.x) > 420.0:
			continue
		var pic := _seen(place, Rect2i(Vector2i(c) + Vector2i(-24, -80), Vector2i(48, 100)), c.y + 18.0)
		var warm := 0.0
		for q in [[-19, 20], [-19, 36], [19, 20], [19, 36], [0, 60]]:
			var p: Color = pic.get_pixel(q[0] + 24, int(80 - q[1] - q[0] / 2.0))
			warm += p.r - 0.6 * p.b
		if warm < cool:
			cool = warm
			best = pic
	var open := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_R8)
	var hole := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_R8)
	var inside := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_RGBA8)
	var dark := Image.create(BOX.size.x, BOX.size.y, false, Image.FORMAT_RGBA8)
	for y in BOX.size.y:
		for x in BOX.size.x:
			var m := float(x + BOX.position.x)
			var h := -float(y + BOX.position.y) - floorf(m / 2.0)
			if absf(m) < 23.0:
				var s := _as_cell(h)
				if _opening(m, s):
					skin.set_pixel(x, y, Color(0, 0, 0, 0))
					open.set_pixel(x, y, Color.WHITE)
					inside.set_pixel(x, y, Color(0.93, 0.5, 0.16) if _opening(m, s, 2.0) else Color(0.5, 0.2, 0.08))
				elif best != null and s > SILL - 5.0 and s < SPRING + (ARCH + 5.0) * sqrt(maxf(0.0, 1.0 - pow(m / 22.0, 2.0))):
					var p := best.get_pixel(int(m) + 24, clampi(int(80 - s - floorf(m / 2.0)), 0, 99))
					skin.set_pixel(x, y, p)
					frame.set_pixel(x, y, p)
			if _in_hole(m, h):
				hole.set_pixel(x, y, Color.WHITE)
				# (into the wall: what one sees through the hole at this dot, so deep in, is the wall's own broken thickness, or the dark behind)
				var c := Color(0.02, 0.017, 0.05)
				for d in range(1, THICK + 1):
					var m2 := m + 2.0 * d
					var h2 := h - 2.0 * d
					if h2 < 9.0:
						# (the floor of the hole)
						c = Color(0.085, 0.085, 0.17) if (int(m2 + 200.0) % 23 > 1) else Color(0.03, 0.03, 0.08)
						break
					if not _in_hole(m2, h2) and not _in_hole(m2, h2 + 3.0):
						var u := x + 2 * d
						var v := y + d
						var q: Color = skin.get_pixel(u, v) if u < BOX.size.x and v < BOX.size.y else Color(0.2, 0.18, 0.3)
						# (fresh stone: lighter at its edge, a joint between two courses)
						var lit := 1.75 - 1.05 * d / THICK
						c = Color(q.r * lit + 0.05, q.g * lit + 0.04, q.b * lit + 0.05) if fposmod(h2, COURSE) > 1.5 else Color(0.05, 0.04, 0.1)
						c.a = 1.0
						break
				dark.set_pixel(x, y, c)
	_skin_tex = ImageTexture.create_from_image(skin)
	_open_tex = ImageTexture.create_from_image(inside)
	_dark_tex = ImageTexture.create_from_image(dark)
	_mask_tex = ImageTexture.create_from_image(open)
	_hole_tex = ImageTexture.create_from_image(hole)
	_lay_stones()
	_back = _pic(stands, _open_tex, 19.0)
	_frame = _pic(stands, ImageTexture.create_from_image(frame), 20.5)
	if over_cell:
		_patch = _pic(stands, ImageTexture.create_from_image(patch), 18.5)
	_front = Node2D.new()
	_front.position = Vector2(foot.x, foot.y + 21.0)
	_front.draw.connect(_draw)
	stands.add_child(_front)


func _pic(stands: Node2D, tex: Texture2D, deep: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = tex
	s.position = Vector2(foot.x, foot.y + deep)
	s.offset = Vector2(BOX.position) - Vector2(0, deep)
	stands.add_child(s)
	return s


## (his picture, its dots his own list of colours, cut to what of him the wall lets through while he is in it)
func clip(ink: Texture2D) -> ShaderMaterial:
	_him = ShaderMaterial.new()
	_him.shader = Shader.new()
	_him.shader.code = """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest;
uniform sampler2D mask : filter_nearest;
uniform vec4 box;
uniform bool walled = true;
uniform vec3 only = vec3(0.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(ink, ivec2(n, 0), 0).rgb, 1.0);
	// (his hammer's stone by itself, out before the wall)
	if (only.z > 0.0 && length((w - only.xy) * vec2(1.0, 0.92)) > only.z) COLOR.a = 0.0;
	if (walled) {
		vec2 u = (w - box.xy) / box.zw;
		if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 || texture(mask, u).r < 0.5) COLOR.a = 0.0;
	}
}"""
	_him.set_shader_parameter("ink", ink)
	_him.set_shader_parameter("mask", _mask_tex)
	_him.set_shader_parameter("box", Vector4(foot.x + BOX.position.x, foot.y + BOX.position.y, BOX.size.x, BOX.size.y))
	return _him


## THE GREAT PIECES: where in the wall each is broken out (along it, up it), and where it goes: out into the hall, along the wall (dots from where it was),
## and how it comes to lie (quarter turns over its foot). All to the far side of him from his hammer, clear of his feet.
## (the last number: when it goes, seconds after the first: the one before his hammer first of all, then the rest, and he)
const GREAT := [[Vector2(16, 30), 34.0, 62.0, 1.0, 0.13], [Vector2(12, 92), 74.0, 104.0, 1.0, 0.16], [Vector2(-34, 104), 20.0, -34.0, 0.9, 0.12], [Vector2(-52, 40), 14.0, -40.0, 1.0, 0.0]]

func _lay_stones() -> void:
	for g in GREAT:
		_great.append({"m": 0.0, "h0": 1e9, "n": 0, "at": g[0], "out": g[1], "along": g[2], "turns": g[3], "wait": g[4]})
	var j := 0
	while 9 + j * COURSE < top:
		var h0 := 9.0 + j * COURSE
		var x := MID - WIDE - 26.0 + 14.0 * _h(j, 1.0)
		var i := 0
		while x < MID + WIDE + 20.0:
			var w := 17.0 + 17.0 * _h(j * 7.0 + i, 2.0)
			var a := x
			var b := x + w
			while a < b and not _in_hole(a, h0 + 6.0):
				a += 1.0
			while b > a and not _in_hole(b, h0 + 6.0):
				b -= 1.0
			if b - a > 4.0:
				var k := j * 13.0 + i
				var m := (a + b) / 2.0
				var far := Vector2((m - MID) / WIDE, (h0 - 60.0) / 70.0).length()
				var s := {"m0": a, "m1": b, "h0": h0, "h1": minf(top, h0 + COURSE), "far": far, "seed": k, "great": -1, "wait": (0.0 if m < -34.0 and h0 < 90.0 else 0.12) + 0.05 * _h(k, 3.0),
					"out": 60.0 + 230.0 * pow(_h(k, 4.0), 1.2) * (1.2 - 0.4 * far), "along": (m - MID) * (1.4 + 2.4 * _h(k, 5.0)), "up": 20.0 + 170.0 * _h(k, 6.0) - 60.0 * far,
					"turns": floorf(1.0 + 3.0 * _h(k, 7.0)), "yaw": (_h(k, 8.0) - 0.5) * 4.0}
				# (part of a great piece, if it lies near the middle of one and not where the stone of his hammer comes through)
				var near := 44.0
				for g in GREAT.size():
					var d: float = (Vector2(m, h0 + 6.0) - (GREAT[g][0] as Vector2)).length()
					if d < near - 14.0 * _h(k, 9.0):
						near = d
						s["great"] = g
				if s["great"] >= 0:
					var G: Dictionary = _great[s["great"]]
					G["m"] += m
					G["n"] += 1
					G["h0"] = minf(G["h0"], h0)
				_stones.append(s)
			x += w
			i += 1
		j += 1
	for g in _great:
		g["m"] /= maxf(1.0, g["n"])


## `b`: seconds since the wall came down; `r`: since he began to rise.
func step(b: float, r: float) -> void:
	_b = b
	_r = r
	if b > -0.5 and not _burst:
		_burst = true
		_back.texture = _dark_tex
		_frame.visible = false
		if _patch != null:
			_patch.visible = false
	if b >= 0.0 and _him != null and _mask_tex != _hole_tex:
		_mask_tex = _hole_tex
		_him.set_shader_parameter("mask", _hole_tex)
	_front.queue_redraw()


func over() -> void:
	if not _burst:
		# (cut short before it: the wall as it was, whole)
		for n in [_back, _frame, _front, _patch]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		return
	# (the great pieces lie on, through the fight's first seconds: this keeps its own time then)
	_b = 99.0
	var tw := _front.create_tween()
	tw.tween_method(func(v: float) -> void:
		_since = v
		_front.queue_redraw(), 0.0, 4.2, 4.2)



func _draw() -> void:
	var o := Vector2(0, -21.0)
	# (mortar run down out of the joints as he moves in there, and after)
	if _r > 0.0 and _b < 1.4:
		for i in 60:
			var born := 0.05 + 1.9 * _h(i, 11.0)
			var s := _r - born
			if s < 0.0 or s > 0.55:
				continue
			var m := MID + (_h(i, 12.0) - 0.5) * 2.0 * WIDE
			var h := 40.0 + (top - 44.0) * _h(i, 13.0) - 210.0 * s * s
			if h > 9.0:
				var c := Color("#8f88b0") if i % 3 else Color("#c9b9a4")
				_front.draw_rect(Rect2((o + Vector2(m, -m / 2.0 - h) + Vector2(3, 2)).snapped(Vector2(2, 2)), Vector2(2, 2 + (i % 2) * 2)), c)
	# (THE DUST of it: out of the hole and down the wall, torn, thinner as it goes; gone in a second)
	if _b > 0.0 and _b < 1.1:
		for i in 80:
			var born := 0.22 * _h(i, 21.0)
			var u := (_b - born) / (0.4 + 0.45 * _h(i, 22.0))
			if u <= 0.0 or u >= 1.0:
				continue
			var m := MID + (_h(i, 23.0) - 0.5) * 2.0 * WIDE
			var h := 10.0 + (top - 10.0) * _h(i, 24.0)
			var go := 1.0 - (1.0 - u) * (1.0 - u)
			var p := o + Vector2(m, -m / 2.0 - h) + Vector2(0.894, 0.447) * (20.0 + 95.0 * _h(i, 25.0)) * go + Vector2((m - MID) * 0.9 * go, h * 0.55 * u * u)
			var big := 8.0 + 34.0 * go * _h(i, 26.0)
			var c := Color("#8d86a6").lerp(Color("#c8b8b0"), _h(i, 27.0))
			for q in [[1.0, 0.36], [0.76, 0.64], [0.46, 0.84]]:
				var z := Vector2(big * float(q[0]), big * float(q[1])).snapped(Vector2(2, 2))
				_front.draw_rect(Rect2((p - z / 2.0).snapped(Vector2(2, 2)), z), Color(c, 0.3 * (1.0 - u)))
	if not _burst:
		return
	if _b < 0.0:
		for s in _stones:
			_bulged(s, o)
		return
	# (the far ones first)
	var all: Array = []
	for g in _great.size():
		if _great[g]["n"] > 0:
			all.append([_great[g], _stones.filter(func(s): return s["great"] == g)])
	if _b < 1.8:
		for s in _stones:
			if s["great"] < 0:
				all.append([s, [s]])
	for e in all:
		_piece(e[0], e[1], o)


## (a side seen on its edge is none)
func _quad(q: Array, c: Color) -> void:
	if absf((q[2] - q[0]).cross(q[3] - q[1])) > 6.0:
		_front.draw_primitive(PackedVector2Array(q), PackedColorArray([c, c, c, c]), PackedVector2Array())


## THE WALL BULGES: pushed out from within, the middle most.
func _bulged(s: Dictionary, o: Vector2) -> void:
	var k := clampf((_b + 0.5) / 0.42, 0.0, 1.0)
	k = k * k * (1.3 - float(s["far"]) * 0.7)
	var at := Vector2(8.0, 4.0) * k * (0.7 + 0.6 * _h(s["seed"], 10.0)) + Vector2(0, -1.0) * roundf(sin(_b * 70.0 + s["seed"]) * k)
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	for q in [[s["m0"], s["h1"]], [s["m1"], s["h1"]], [s["m1"], s["h0"]], [s["m0"], s["h0"]]]:
		var p := Vector2(q[0], -float(q[0]) / 2.0 - float(q[1]))
		uv.append((p - Vector2(BOX.position)) / Vector2(BOX.size))
		pts.append((o + at + p).round())
	_front.draw_primitive(pts, PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]), uv, _skin_tex)


## (a place in the hall, dots of his lengths: out from the wall, along it to its upper right, up; and how it is seen)
static func _flat(p: Vector3) -> Vector2:
	return Vector2((p.x + p.y) * 0.8165, (p.x - p.y) * 0.408 - p.z)

const EYE := Vector3(0.612, -0.612, 0.5)
const DEEP := 13.0

## ONE PIECE OF THE WALL, great or small, in the air or lying: a true block (or many, laid as they were in the wall), turned over its foot and round, its
## broken sides lit from above, its two faces the wall's own.
func _piece(g: Dictionary, bricks: Array, o: Vector2) -> void:
	var great := g.has("at")
	if _b < float(g["wait"]):
		for s in bricks:
			_bulged(s, o)
		return
	var t: float = _b - float(g["wait"])
	var m: float = g["m"] if great else (g["m0"] + g["m1"]) / 2.0
	var h0: float = g["h0"]
	var at := Vector3(0.0, 0.0, h0)
	var turn := 0.0
	var yaw := 0.0
	var a := 1.0
	if great:
		# (it goes first, all of a piece: its foot slides out, it falls over forward, strikes, and lies)
		var falls := 0.34 + 0.0022 * h0
		var u := minf(1.0, t / falls)
		at = Vector3(float(g["out"]) * (1.0 - pow(1.0 - u, 1.6)), float(g["along"]) * u, h0 * (1.0 - u * u))
		turn = u * u * float(g["turns"]) * PI / 2.0
		if u >= 1.0:
			at.z = 3.0 * maxf(0.0, sin(PI * clampf((t - falls) / 0.12, 0.0, 1.0)))
		yaw = 0.16 * signf(g["along"]) * u
		if _since > 3.5:
			# (and crumbles into the floor)
			a = 1.0 - clampf((_since - 3.5) / 0.5, 0.0, 1.0)
	else:
		var up: float = g["up"]
		var land := (up + sqrt(up * up + 2.0 * FALLS * h0)) / FALLS
		var u := minf(t, land)
		at = Vector3(float(g["out"]) * u, float(g["along"]) * u, maxf(0.0, h0 + up * u - FALLS * u * u / 2.0))
		if t > land:
			var k := clampf((t - land) / 0.16, 0.0, 1.0)
			at += Vector3(float(g["out"]) * 0.05 * k, 0.0, 6.0 * sin(PI * k))
		turn = float(g["turns"]) * PI / 2.0 * u / land
		yaw = float(g["yaw"]) * u / land
		a = 1.0 - clampf((_b - 1.2 - 0.4 * _h(g["seed"], 14.0)) / 0.25, 0.0, 1.0)
	if a <= 0.02:
		return
	# (its own three ways: along, up, and into the wall)
	var A := Vector3(0, 1, 0).rotated(Vector3(0, 0, 1), yaw)
	var H := Vector3(sin(turn), 0, cos(turn)).rotated(Vector3(0, 0, 1), yaw)
	var D := Vector3(-cos(turn), 0, sin(turn)).rotated(Vector3(0, 0, 1), yaw)
	# (what of it would be under the floor lifts it)
	var tall: float = float(bricks.map(func(s): return s["h1"]).max()) - h0
	var low := minf(0.0, minf(H.z * tall, 0.0) + minf(D.z * DEEP, 0.0))
	at.z = maxf(at.z, -low)
	var foot_at := Vector3(8.0, m / 0.8165, 0.0) + at
	var hot := 0.32 * (1.0 - clampf(_b / 0.5, 0.0, 1.0))
	var pt := func(mm: float, hh: float, dd: float) -> Vector2:
		return (o + _flat(foot_at + A * ((mm - m) / 0.8165) + H * (hh - h0) + D * dd)).round()
	var shade := func(n: Vector3) -> Color:
		var l := clampf(0.3 + 0.6 * n.z - 0.2 * n.y, 0.0, 1.0)
		return Color(Color(0.15, 0.135, 0.25).lerp(Color(0.5, 0.49, 0.63), l).lerp(Color(1.0, 0.66, 0.34), hot), a)
	# (its shadow)
	if at.z > 6.0:
		var f := o + _flat(Vector3(foot_at.x, foot_at.y, 0.0))
		_front.draw_rect(Rect2((f - Vector2(9, 3)).snapped(Vector2(2, 2)), Vector2(18, 6)), Color(0.03, 0.03, 0.1, 0.35))
	var ends := A if A.dot(EYE) > 0.0 else -A
	var lids := H if H.dot(EYE) > 0.0 else -H
	for s in bricks:
		var me: float = s["m1"] if ends == A else s["m0"]
		var he: float = s["h1"] if lids == H else s["h0"]
		_quad([pt.call(me, s["h0"], 0.0), pt.call(me, s["h1"], 0.0), pt.call(me, s["h1"], DEEP), pt.call(me, s["h0"], DEEP)], shade.call(ends))
		_quad([pt.call(s["m0"], he, 0.0), pt.call(s["m1"], he, 0.0), pt.call(s["m1"], he, DEEP), pt.call(s["m0"], he, DEEP)], shade.call(lids))
	var back := D.dot(EYE) > 0.0
	var face := D if back else -D
	var bright := 0.9 + 0.55 * clampf(face.z, 0.0, 1.0)
	for s in bricks:
		var pts := PackedVector2Array()
		var uv := PackedVector2Array()
		for q in [[s["m0"], s["h1"]], [s["m1"], s["h1"]], [s["m1"], s["h0"]], [s["m0"], s["h0"]]]:
			uv.append((Vector2(q[0], -float(q[0]) / 2.0 - float(q[1])) - Vector2(BOX.position)) / Vector2(BOX.size))
			pts.append(pt.call(q[0], q[1], DEEP if back else 0.0))
		if absf((pts[2] - pts[0]).cross(pts[3] - pts[1])) > 6.0:
			var c := Color(bright, bright, bright, a)
			_front.draw_primitive(pts, PackedColorArray([c, c, c, c]), uv, _skin_tex)
