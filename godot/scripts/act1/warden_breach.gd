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
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(ink, ivec2(n, 0), 0).rgb, 1.0);
	if (walled) {
		vec2 u = (w - box.xy) / box.zw;
		if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 || texture(mask, u).r < 0.5) COLOR.a = 0.0;
	}
}"""
	_him.set_shader_parameter("ink", ink)
	_him.set_shader_parameter("mask", _mask_tex)
	_him.set_shader_parameter("box", Vector4(foot.x + BOX.position.x, foot.y + BOX.position.y, BOX.size.x, BOX.size.y))
	return _him


func _lay_stones() -> void:
	var j := 0
	while 9 + j * COURSE < top:
		var h0 := 9.0 + j * COURSE
		var x := MID - WIDE - 26.0 + 14.0 * _h(j, 1.0)
		var i := 0
		while x < MID + WIDE + 20.0:
			var w := 19.0 + 20.0 * _h(j * 7.0 + i, 2.0)
			var a := x
			var b := x + w
			while a < b and not _in_hole(a, h0 + 6.0):
				a += 1.0
			while b > a and not _in_hole(b, h0 + 6.0):
				b -= 1.0
			if b - a > 4.0:
				var s := j * 13.0 + i
				var m := (a + b) / 2.0
				var far := Vector2((m - MID) / WIDE, (h0 - 60.0) / 70.0).length()
				_stones.append({"m0": a, "m1": b, "h0": h0, "h1": minf(top, h0 + COURSE), "far": far, "wait": 0.05 * far + 0.04 * _h(s, 3.0),
					# (out into the hall, along the wall, up: dots a second)
					"out": 70.0 + 250.0 * pow(_h(s, 4.0), 1.2) * (1.2 - 0.4 * far), "along": (m - MID) * (1.6 + 2.6 * _h(s, 5.0)), "up": 20.0 + 170.0 * _h(s, 6.0) - 60.0 * far,
					"spin": (_h(s, 7.0) - 0.5) * 9.0, "seed": s})
			x += w
			i += 1
		j += 1
	# (the few that stay: at the hole's two sides, by the wall)
	var kept := 0
	for s in _stones:
		if s["far"] > 0.55 and s["h0"] < 90.0 and s["m1"] - s["m0"] > 10.0 and kept < 9 and _h(s["seed"], 8.0) < 0.55:
			kept += 1
			s["stays"] = true
			s["out"] = 26.0 + 24.0 * _h(s["seed"], 9.0)
			s["along"] = signf(s["m0"] - MID) * (26.0 + 30.0 * _h(s["seed"], 4.5))
			s["up"] = 24.0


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
	_b = 99.0
	_front.queue_redraw()


const D3 := Vector2(-10.0, -5.0)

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
	var L := _stones.duplicate()
	if _b > 0.0:
		L = L.filter(func(s): return _b < 1.7 or s.has("stays"))
	for s in L:
		_stone(s, o)


func _stone(s: Dictionary, o: Vector2) -> void:
	var t: float = _b - float(s["wait"])
	var m := (float(s["m0"]) + float(s["m1"])) / 2.0
	var h := (float(s["h0"]) + float(s["h1"])) / 2.0
	var rot := 0.0
	var at := Vector2(m, -m / 2.0 - h)
	var a := 1.0
	if t < 0.0:
		# (THE WALL BULGES: pushed out from within, the middle most)
		var k := clampf((_b + 0.5) / 0.42, 0.0, 1.0)
		k = k * k * (1.3 - float(s["far"]) * 0.7)
		at += Vector2(8.0, 4.0) * k * (0.7 + 0.6 * _h(s["seed"], 10.0)) + Vector2(0, -1.0) * roundf(sin(_b * 70.0 + s["seed"]) * k)
	else:
		# (thrown out, down onto the floor, one short bounce, still)
		var up: float = s["up"]
		var land := (up + sqrt(up * up + 2.0 * FALLS * (h - 4.0))) / FALLS
		var hop := 0.17
		var u := minf(t, land + hop)
		var z := h + up * t - FALLS * t * t / 2.0 if t < land else 4.0 + 7.0 * sin(PI * clampf((t - land) / hop, 0.0, 1.0))
		var out: float = float(s["out"]) * (minf(u, land) + 0.35 * maxf(0.0, u - land))
		var al: float = m + float(s["along"]) * (minf(u, land) + 0.3 * maxf(0.0, u - land))
		at = Vector2(al, -al / 2.0) + Vector2(0.894, 0.447) * (8.0 + out) - Vector2(0, z)
		# (so many half turns, and it lies flat)
		rot = snappedf(PI * roundf(float(s["spin"]) * 0.45) * minf(1.0, u / land), PI / 8.0)
		if not s.has("stays"):
			a = 1.0 - clampf((_b - 1.15 - 0.4 * _h(s["seed"], 14.0)) / 0.3, 0.0, 1.0)
		if t < land and a > 0.0:
			# (its shadow on the floor)
			var f := o + Vector2(al, -al / 2.0) + Vector2(0.894, 0.447) * (8.0 + out)
			_front.draw_rect(Rect2((f - Vector2(8, 3)).snapped(Vector2(2, 2)), Vector2(16, 6)), Color(0.03, 0.03, 0.1, 0.35))
	if a <= 0.02:
		return
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	for q in [[s["m0"], s["h1"]], [s["m1"], s["h1"]], [s["m1"], s["h0"]], [s["m0"], s["h0"]]]:
		var p := Vector2(q[0], -float(q[0]) / 2.0 - float(q[1]))
		uv.append((p - Vector2(BOX.position)) / Vector2(BOX.size))
		pts.append((o + at + (p - Vector2(m, -m / 2.0 - h)).rotated(rot)).round())
	var d := D3
	# (his lamp behind them, as they fly)
	var hot := 0.32 * (1.0 - clampf(_b / 0.5, 0.0, 1.0)) if _b > 0.0 else 0.0
	if _b > 0.0:
		# (its thickness, on whichever of its edges are turned that way: fresh broken stone, light above, dark beside and below)
		for i in 4:
			var p: Vector2 = pts[i]
			var q: Vector2 = pts[(i + 1) % 4]
			var n := Vector2(q.y - p.y, p.x - q.x).normalized()
			if n.dot(d) <= 0.0:
				continue
			var c := Color(0.17, 0.15, 0.27).lerp(Color(0.52, 0.5, 0.64), clampf(0.35 - n.y, 0.0, 1.0)).lerp(Color(1.0, 0.66, 0.34), hot)
			_front.draw_colored_polygon(PackedVector2Array([p, q, q + d, p + d]), Color(c, a))
	_front.draw_polygon(pts, PackedColorArray([Color(1.25, 1.2, 1.2, a)]) if _b > 0.0 else PackedColorArray([Color.WHITE]), uv, _skin_tex)
