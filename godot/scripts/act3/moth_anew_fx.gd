## THE MOTH PAINTED ANEW: WHAT SHE SENDS OUT (moth_anew.gd MOTH_ANEW on; asked by act3/moth_marks.gd in place of moth_paint.gd, which has the rest and
## every number, shape and time: where a blow lies, when and how far is today's).
##   GHOST WING: her own scales, hanging in the air in her wings' shape, thrown out before her; then they let go of each other and fall.
##   ECLIPSE: her shadow as it was; the eyes in it are holes the moonlight comes through, ringed with scales.
##   PHANTOMS: herself in loose scales, each thinner than the last (a small sheet of her taken from her own body: check_moth_anew.gd `--what=bake`).
##   THE HUSH: scales that settle and lie in drifts, and what lies under them is dulled. No letters.
##   THE UNWRITING: she beats the flame apart, and its light wheels out round the whole top as hundreds of small burning moths, two pictures of wings each.
##   A DOWNBEAT: the fog under her pressed flat and out.
extends "res://scripts/act3/moth_paint.gd"

const ASH := ["#1a1629", "#48404f", "#6a606a", "#918689", "#bcb2ad", "#dad1c7", "#f8f3e8"]
const EMBER := ["#5a1c1c", "#93391f", "#c9662a", "#ef9a3e", "#ffca6c", "#fff0b8"]
const SHEET := "res://assets/act3/moth_anew/phantoms.png"
const CELL := Vector2(320, 290)
const FOOT := Vector2(160, 215)
static var _scales := {}
static var _ph: Texture2D = null


static func ready_up() -> void:
	if _ph == null:
		_ph = load(SHEET)
	for hind in [false, true]:
		if not _plates.has(hind):
			_plates[hind] = load("res://assets/act3/moth_anew/plate_%s.png" % ("hind" if hind else "fore"))
		scales_of(hind)


static func let_go() -> void:
	_ph = null
	_plates.clear()


## A scale: a little slate, lying along (dx, dy) on the screen, its worn end light.
static func scale(g: Pen, x: float, y: float, dx: float, dy: float, long: int, tone: int, wide := 2) -> void:
	for k in long:
		g.style = ASH[clampi(tone + (1 if k == long - 1 else 0), 0, 6)]
		var w := wide if k > 0 and k < long - 1 else maxi(1, wide - 1)
		g.rect(roundf(x + dx * k), roundf(y + dy * k), w, 1)


## Where the scales of a wing lie (shares of its length), each with its tone: kept once made. Rows over rows, fewer toward the rim.
static func scales_of(hind: bool) -> Array:
	if not _scales.has(hind):
		var out := []
		var r := 0.1
		while r < 1.02:
			var n := int(r * (30.0 if hind else 26.0)) + 3
			for i in n:
				var a := deg_to_rad(-9.0 + (104.0 if hind else 74.0) * (i + 0.5 * GP.hash(i, int(r * 100.0), 8101)) / n)
				var x := cos(a) * r
				var y := sin(a) * r + 0.03
				if in_wing(hind, x, y) < 0.0 or GP.hash(i, int(r * 100.0), 8102) < (r - 0.7) * 0.9:
					continue
				var band := sin(r * 21.0 + sin(a * 7.0) * 0.7)
				out.append([x, y, 5 if band > 0.55 else (2 if band < -0.4 else 4), GP.hash(i, int(r * 100.0), 8103), r])
			r += 0.05
		_scales[hind] = out
	return _scales[hind]


static func draw_ghost_wing(g: Pen, at: Callable, x: float, y: float, fx: float, fy: float, t: float, spot = null) -> void:
	var G: Dictionary = data()["ghostWing"]
	if t < 0.0 or t > float(G["long"]):
		return
	var gw := ghost_wing_at(t)
	var R: float = gw[0]
	var reach: float = G["reach"]
	var after := maxf(0.0, t - reach * 0.8)
	var left: float = float(G["long"]) - reach * 0.8
	var lay := lay_of(at, x, y, fx, fy, 0.0)
	var o: Array = lay.call(0.0, 0.0)
	var was := g.alpha
	# (the ground's own dust torn along under it, low)
	for i in 90:
		var a := (-70.0 + 140.0 * GP.hash(i, 1, 8111)) * PI / 180.0
		var s := R * (0.55 + 0.45 * GP.hash(i, 2, 8111))
		var p: Array = lay.call(cos(a) * s, sin(a) * s)
		g.set_alpha(was * 0.55 * float(gw[1]))
		g.style = ASH[2 + i % 3]
		g.rect(p[0], float(p[1]) - 3.0 * GP.hash(i, 3, 8111), 2 + i % 4, 1)
	# (single scales off it, whirled along behind and coming down)
	for w in ghost_wings(R):
		for q in scales_of(w["hind"]):
			var own: float = q[3]
			if own > 0.22:
				continue
			var back := own * 9.0
			var go := clampf((t - 0.12 - own) / 0.95, 0.0, 1.0)
			if go <= 0.0 or go >= 1.0:
				continue
			var p2 := on_flat(w, q[0], q[1])
			var p: Array = lay.call(p2[0] * (1.0 - back / maxf(5.0, R * 2.4)), p2[1])
			var rock := sin(t * 13.0 + own * 90.0)
			g.set_alpha(was * (1.0 - go * go) * 0.95)
			scale(g, float(p[0]) + rock * 5.0, float(p[1]) - 62.0 * (1.0 - go * go) * (0.3 + 3.2 * own), 1.0, 0.6 * rock, 3 + int(own * 14.0), 4 + (1 if rock > 0.3 else 0), 3 if absf(rock) < 0.7 else 2)
	g.set_alpha(was)
	if spot != null:
		var s: Array = lay.call(R * 0.7, 0.0)
		spot.call(s[0], s[1], 60.0 + R * 10.0, 0.16 * float(gw[1]))


## THE WING ITSELF: her own skin (the plates of tools/moth_anew_wings.py), in some hundreds of pieces of a few scales each, standing in the air as it flies
## out; then piece by piece it lets go, turns over and comes down. Over the dark.
const GX := 22
const GY := 12
static var _plates := {}


static func ghost_on(c: CanvasItem, x: float, y: float, fx: float, fy: float, t: float) -> void:
	var G: Dictionary = data()["ghostWing"]
	if t < 0.0 or t > float(G["long"]):
		return
	const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
	var R: float = ghost_wing_at(t)[0]
	var hold: float = float(G["reach"]) * 0.72
	for w in ghost_wings(R):
		var hind: bool = w["hind"]
		if not _plates.has(hind):
			ready_up()
		var box: Array = Rig.BOX_H if hind else Rig.BOX_F
		var most: float = 0.85 if hind else 0.5
		var pts := PackedVector2Array()
		var uvs := PackedVector2Array()
		var cols := PackedColorArray()
		var idx := PackedInt32Array()
		for i in GX:
			for j in GY:
				var own := GP.hash(i * GY + j, 3 if hind else 5, 8112)
				# (its rim goes first, its root last)
				var u0 := float(i) / GX
				var go := clampf((t - hold * (0.55 + 0.75 * own + 0.35 * (1.0 - u0))) / 0.42, 0.0, 1.0)
				if go >= 1.0:
					continue
				var mid := Vector2.ZERO
				var four := []
				for q in [[0, 0], [1, 0], [1, 1], [0, 1]]:
					var uv := Vector2(float(i + q[0]) / GX, float(j + q[1]) / GY)
					var sx := lerpf(box[0], box[2], uv.x)
					var sy := lerpf(box[1], box[3], uv.y)
					var f := on_flat(w, sx, sy)
					var e := eclipse_to_world(x, y, fx, fy, f[0], f[1])
					var at: Vector2 = preload("res://scripts/iso.gd").to_screen(e[0], e[1])
					# (it stands like a wave: its fore edge high and bent on ahead, its hind edge at the stones)
					var up := clampf(1.0 - sy / most, 0.0, 1.0)
					var z := (12.0 + 205.0 * pow(up, 0.8) * (0.40 + 0.60 * sin(PI * clampf(sx * 0.8 + 0.16, 0.0, 1.0)))) * (0.35 + 0.65 * minf(1.0, R / 3.6))
					at.y -= z * (1.0 - go * go)
					four.append([at, uv])
					mid += at * 0.25
				# (let go, it turns over as it falls: narrow, broad, narrow)
				var rock := cos(go * 9.0 + own * 5.0) if go > 0.0 else 1.0
				var shade := (1.05 + 0.75 * own) * (1.0 if rock > 0.0 else 0.6)
				var n := pts.size()
				for q in four:
					var d: Vector2 = q[0] - mid
					pts.append(mid + Vector2(d.x * lerpf(1.0, absf(rock), go), d.y) * (1.0 - 0.45 * go) + Vector2((own - 0.5) * 70.0 * go, 0))
					uvs.append(q[1])
					cols.append(Color(shade * 1.62, shade * 1.52, shade * 1.42, (1.0 - go * go) * 0.94))
				idx.append_array([n, n + 1, n + 2, n, n + 2, n + 3])
		if idx.size() > 0:
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), idx, pts, cols, uvs, PackedInt32Array(), PackedFloat32Array(), _plates[hind].get_rid())


## HER WARNINGS ARE HER SCALES, and nothing else: they come snowing down over the whole of what she will strike and lie there, dark, thicker toward
## its rim; where the field ends the snow ends, ragged, each scale at its own place: NO LINE. Near the rim some of them are lit the enemy's pink. Just
## before the blow they stir and lift. Where today's marks are and when (act3/marks16.gd, garden_warn.gd: `pts` a closed run of floor points, `k` how
## far through the warning), kept to the top (`top`: its middle's x, y and its breadth, tiles).
class Drift extends Node2D:
	const TILE := Vector2i(192, 128)
	const CODE := """
shader_type canvas_item;
render_mode unshaded;
varying vec4 how;
void vertex() { how = COLOR; }
float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
void fragment() {
	// (r how far through, g how thick, b how far in from the rim, 1 half a tile and more; from 0.80 on they stir)
	float k = how.r;
	float up = smoothstep(0.80, 1.0, k);
	vec2 uv = UV;
	if (up > 0.0) {
		vec2 c = floor(UV * vec2(9.0, 8.0));
		uv += vec2(sin(TIME * 31.0 + 6.3 * h(c)), 1.6 + 1.6 * sin(TIME * 23.0 + 6.3 * h(c + 7.0))) * up * vec2(0.012, 0.030);
	}
	vec4 g = texture(TEXTURE, uv);
	float own = h(vec2(floor(g.r * 255.0 + 0.5), 3.0));
	float dense = mix(1.0, 0.80, smoothstep(0.35, 1.0, how.b));
	if (g.a < 0.5 || g.r > smoothstep(0.0, 0.42, k) * how.g * dense || how.b < own * 0.55) discard;
	float t = g.g + (g.r > 0.55 ? 0.16 * up : 0.0);
	vec3 col = t < 0.2 ? vec3(0.071, 0.063, 0.122) : t < 0.4 ? vec3(0.118, 0.102, 0.169) : t < 0.6 ? vec3(0.188, 0.165, 0.247) : t < 0.8 ? vec3(0.282, 0.251, 0.329) : vec3(0.463, 0.416, 0.478);
	if (h(vec2(floor(g.r * 255.0 + 0.5), 11.0)) > 0.80 + 0.5 * how.b && k > 0.25) col = t < 0.45 ? vec3(0.62, 0.10, 0.36) : vec3(0.94, 0.25, 0.55);
	COLOR = vec4(col, 0.93);
}
"""
	static var pic: ImageTexture = null
	var shapes := []
	var frame := -1

	static func made() -> ImageTexture:
		if pic == null:
			var im := Image.create_empty(TILE.x, TILE.y, false, Image.FORMAT_RGBA8)
			var n := 0
			for y in range(0, TILE.y, 2):
				for x in range(0, TILE.x, 8):
					n += 1
					var id := 0.04 + 0.94 * GP.hash(n, 1, 8301)
					var x0 := x + int(8.0 * GP.hash(n, 2, 8301)) + (4 if (y / 2) % 2 else 0)
					var y0 := y + int(4.0 * GP.hash(n, 3, 8301))
					var way := 0.5 if GP.hash(n, 4, 8301) < 0.5 else -0.5
					var tone := 0.1 + 0.2 * int(3.0 * GP.hash(n, 5, 8301))
					var long := 9 + int(5.0 * GP.hash(n, 6, 8301))
					for i in long:
						for j in 5:
							if (j == 0 or j == 4) and (i < 2 or i > long - 3):
								continue
							var lit := 0.2 if j == 0 or i == long - 1 else (-0.1 if j == 4 else 0.0)
							im.set_pixel(posmod(x0 + i, TILE.x), posmod(y0 + j + int(i * way), TILE.y), Color(id, clampf(tone + lit, 0.05, 0.95), 0.0, 1.0))
			pic = ImageTexture.create_from_image(im)
		return pic

	func _init() -> void:
		name = "MothDrift"
		texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
		var sh := Shader.new()
		sh.code = CODE.strip_edges()
		var mat := ShaderMaterial.new()
		mat.shader = sh
		material = mat

	## (`rim` the field's edge, `inn` the same points half a tile in, the screen's dots)
	func lay(rim: PackedVector2Array, inn: PackedVector2Array, k: float, thick: float) -> void:
		var now := Engine.get_process_frames()
		if frame != now:
			shapes.clear()
			frame = now
		shapes.append([rim, inn, k, thick])
		queue_redraw()

	func _process(_dt: float) -> void:
		if not shapes.is_empty() and Engine.get_process_frames() - frame > 1:
			shapes.clear()
			queue_redraw()

	func _draw() -> void:
		for q in shapes:
			var rim: PackedVector2Array = q[0]
			var inn: PackedVector2Array = q[1]
			var edge := Color(q[2], q[3], 0.0, 1.0)
			var deep := Color(q[2], q[3], 1.0, 1.0)
			var S := Vector2(TILE)
			# (from its middle out: every one of her fields can be seen whole from there, and a corner's points that cross do no harm)
			var mid := Vector2.ZERO
			for p in inn:
				mid += p / inn.size()
			for i in inn.size():
				var t := PackedVector2Array([mid, inn[i], inn[(i + 1) % inn.size()]])
				if absf((t[1] - t[0]).cross(t[2] - t[0])) > 0.5:
					draw_primitive(t, PackedColorArray([deep, deep, deep]), PackedVector2Array([t[0] / S, t[1] / S, t[2] / S]), made())
			for i in rim.size():
				var j := (i + 1) % rim.size()
				for tri in [[rim[i], rim[j], inn[j], edge, edge, deep], [rim[i], inn[j], inn[i], edge, deep, deep]]:
					if absf((tri[1] - tri[0]).cross(tri[2] - tri[0])) > 0.5:
						draw_primitive(PackedVector2Array([tri[0], tri[1], tri[2]]), PackedColorArray([tri[3], tri[4], tri[5]]), PackedVector2Array([tri[0] / S, tri[1] / S, tri[2] / S]), made())


static func warned(P, g: Pen, at: Callable, pts: Array, k: float, top: Array, thick := 1.0) -> void:
	if k < 0.0 or k > 1.0:
		return
	# (kept to the stones)
	var shapes := [PackedVector2Array(pts)]
	if not top.is_empty():
		var rim := PackedVector2Array()
		for i in 64:
			rim.append(Vector2(top[0], top[1]) + Vector2.from_angle(TAU * i / 64.0) * (float(top[2]) - 0.15))
		shapes = Geometry2D.intersect_polygons(PackedVector2Array(pts), rim)
	var drift = P.get_node_or_null("MothDrift")
	if drift == null:
		drift = Drift.new()
		P.add_child(drift)
	var was := g.alpha
	var n := 0
	var lift := _sm((k - 0.80) / 0.20)
	for raw in shapes:
		# (no two of its points on one spot: their corner has no way)
		var shape := PackedVector2Array()
		for q in raw:
			if shape.is_empty() or (shape[-1].distance_to(q) > 0.06 and shape[0].distance_to(q) > 0.06):
				shape.append(q)
		if shape.size() < 3:
			continue
		# (its points half a tile in, along the middle of their corner)
		var way := 1.0 if Geometry2D.is_polygon_clockwise(shape) else -1.0
		var rim := PackedVector2Array()
		var inn := PackedVector2Array()
		var box := Rect2(shape[0], Vector2.ZERO)
		for i in shape.size():
			var p0: Vector2 = shape[(i - 1 + shape.size()) % shape.size()]
			var p1: Vector2 = shape[i]
			var p2: Vector2 = shape[(i + 1) % shape.size()]
			var n0 := (p1 - p0).normalized().orthogonal() * way
			var n1 := (p2 - p1).normalized().orthogonal() * way
			var m := (n0 + n1).normalized()
			if m == Vector2.ZERO:
				m = n0
			var q := p1 + m * minf(1.0, 0.5 / maxf(0.35, m.dot(n0)))
			box = box.expand(p1)
			var a: Array = at.call(p1.x, p1.y)
			var b: Array = at.call(q.x, q.y)
			rim.append(Vector2(float(a[0]), float(a[1])) * 2.0)
			inn.append(Vector2(float(b[0]), float(b[1])) * 2.0)
		drift.lay(rim, inn, k, thick)
		# (those still in the air: coming down, each in its own time, and torn up again just before the blow)
		for i in clampi(int(box.get_area() * 7.0), 50, 420):
			n += 1
			var q := box.position + box.size * Vector2(GP.hash(n, 1, 8201), GP.hash(n, 2, 8201))
			var due := 0.55 * GP.hash(n, 3, 8201)
			var fall := (k - due) / 0.16
			var falling := fall > 0.0 and fall < 1.0
			if not falling and (lift <= 0.0 or n % 3 != 0) or not Geometry2D.is_point_in_polygon(q, shape):
				continue
			var h := GP.hash(n, 4, 8201)
			var p: Array = at.call(q.x, q.y)
			var up := 46.0 * (1.0 - fall) if falling else lift * (4.0 + 18.0 * h)
			var rock := sin(k * 40.0 + n)
			g.set_alpha(was * (minf(1.0, fall * 4.0) if falling else 1.0))
			scale(g, float(p[0]) + rock * 3.0, float(p[1]) - up, 1.0, 0.6 * rock, 4 + int(3.0 * h), int(2.6 * GP.hash(n, 5, 8201)), 3)
	g.set_alpha(was)


## The edge of a fan (bearings `b0` to `b1` of the way `f`, `r` tiles out) and of a strip.
static func fan_of(at: Vector2, f: Vector2, b0: float, b1: float, r: float) -> Array:
	var pts := []
	var whole := b1 - b0 > 6.2
	if not whole:
		pts.append(at)
	var arc := maxi(12, int((b1 - b0) * r / 0.4))
	for i in arc + (0 if whole else 1):
		pts.append(at + f.rotated(b0 + (b1 - b0) * i / arc) * r)
	return pts


static func strip_of(at: Vector2, f: Vector2, from: float, to: float, left0: float, left1: float) -> Array:
	var l := Vector2(f.y, -f.x)
	return [at + f * from + l * left0, at + f * to + l * left0, at + f * to + l * left1, at + f * from + l * left1]


## (the edge of her shadow, along dots of the screen already spaced: no line of its own; loose scales lie over it, in and out of the dark, a few of
## them lit; they lift before the blow)
static func warn_dots(g: Pen, pts: Array, k: float, _t: float) -> void:
	if pts.is_empty():
		return
	var was := g.alpha
	var lift := _sm((k - 0.80) / 0.20)
	var mid := Vector2.ZERO
	for p in pts:
		mid += Vector2(p[0], p[1]) / pts.size()
	for j in pts.size():
		for row in 2:
			var h := GP.hash(j, row, 8206)
			if k < 0.4 * h or GP.hash(j, row, 8208) > 0.7:
				continue
			var e := Vector2(pts[j][0], pts[j][1])
			var q := e + (mid - e).normalized() * 9.0 * GP.hash(j, row, 8209)
			g.set_alpha(was)
			if GP.hash(j, row, 8210) > 0.82:
				g.style = _c("flame", 1)
				g.rect(roundf(q.x), roundf(q.y - lift * 12.0 * h), 3, 1)
			else:
				scale(g, q.x, q.y - lift * 12.0 * h, 1.0, 0.5 if h > 0.5 else -0.5, 3 + int(3.0 * h), int(2.6 * h), 3)
	g.set_alpha(was)


## An eye in her shadow: a hole the moonlight comes through, opening scale by scale; the dark in its middle follows him.
static func flat_eye_drawn(g: Pen, lay: Callable, u: float, v: float, r: float, open: float, lx: float, ly: float, alpha: float, spot = null) -> void:
	if alpha <= 0.01 or open <= 0.02:
		return
	var c: Array = lay.call(u, v)
	var cx: float = c[0]
	var cy: float = c[1]
	var rx := maxf(4.0, absf(float(lay.call(u + r, v)[0]) - cx) + absf(float(lay.call(u, v + r * 1.2)[0]) - cx)) * 0.9
	var ry := rx * 0.52
	var o := minf(1.0, open)
	var burning := open > 1.0
	var d := maxf(1.0, _hypot(lx - cx, ly - cy))
	var ox := (lx - cx) / d * rx * 0.24
	var oy := (ly - cy) / d * ry * 0.24
	var was := g.alpha
	# (rings of scales from the rim in, each turned a little on the last; what is not open yet lies shut and dark)
	for ring in 8:
		var k := 1.0 - 0.085 * ring
		var n := int(12.0 + rx * k * 1.15)
		for i in n:
			var own := GP.hash(i, ring, 8121 + int(u * 7.0))
			var a := TAU * (i + 0.5 * (ring % 2) + 0.3 * own) / n + ring * 0.3
			var px := cos(a) * rx * k
			var py := sin(a) * ry * k
			# (an almond: its lids come to a point either side)
			var lid := ry * (1.0 - pow(absf(px) / rx, 1.7)) * 1.05
			if absf(py) > lid * o + 1.0:
				continue
			g.set_alpha(was * alpha * (0.75 + 0.25 * own))
			var tone := 6 if burning else 5 - (1 if own < 0.4 else 0)
			if burning and own < 0.22:
				g.style = _c("flame", 2)
				g.rect(cx + px, cy + py, 3, 2)
				continue
			scale(g, cx + px, cy + py, -sin(a) * 0.9 + cos(a) * 0.5, cos(a) * 0.5, 3 + int(3.0 * own), tone - ring / 3 - (1 if (i + ring) % 3 == 0 else 0), 3)
	# (and the middle: a dark deeper than the shadow, torn round the edge)
	for yy in range(-int(ry * 0.62 * o), int(ry * 0.62 * o) + 1):
		var hw := rx * 0.46 * sqrt(maxf(0.0, 1.0 - pow(yy / maxf(1.0, ry * 0.62 * o), 2.0))) + 1.5 * GP.hash(yy, int(cx) % 7, 8122)
		g.set_alpha(was * alpha)
		g.style = "#000002"
		g.rect(roundf(cx + ox - hw), roundf(cy + oy + yy), roundf(hw * 2.0), 1)
	g.set_alpha(was)
	if spot != null:
		spot.call(cx, cy, rx * (3.0 if burning else 1.8), alpha * (0.30 if burning else 0.12))


## (moth_paint.gd's own, line for line, so that its eyes are these)
static func draw_eclipse(g: Pen, at: Callable, x: float, y: float, ax: float, ay: float, t: float, hx: float, hy: float, clock: float, spot = null, part := "all", ksize := 1.0, wmark := -1.0, whole := false) -> void:
	var E: Dictionary = data()["eclipse"]
	var after := t - float(E["hit"])
	if t < float(E["grow"][0]) or after > float(E["after"]):
		return
	var s := eclipse_size(t) * ksize
	var warn_at: float = wmark if wmark >= 0.0 else float(E["warn"])
	var lay := lay_of(at, x, y, ax, ay, 0.0)
	var shapes := shadow_shapes(lay, s)
	# (darkening as it grows; black as it strikes; gone up out of it after)
	var gone := _sm((after - 0.45) / (float(E["after"]) - 0.45))
	var dark := 0.25 + 0.5 * _sm((t - float(E["grow"][0])) / 0.9) if after < 0.0 else 0.92 * (1.0 - gone)
	var on_floor := part != "rising"
	# (its edge soft: a penumbra a little wider, the Hush's violet in it)
	if on_floor:
		fill_union(g, shadow_shapes(lay_of(at, x, y, ax, ay, 0.0), s * 1.07), _c("dark", 2), dark * 0.4)
	if on_floor:
		fill_union(g, shapes, _c("dark", 0), dark)
	# (its edge, the outline of the whole of it: the moonlight round it, and the warning on it till the blow)
	var S := eclipse_shape(s)
	if on_floor and after < 0.0:
		var edge := shadow_edge(S, lay)
		rim(g, edge, _c("ghost", 4), 0.25, 1.0, 0.5, 9)
		if t >= warn_at:
			# (BY HER PROFILE, `whole`: on the edge of all it will strike, at its whole size, from its warning on)
			warn_dots(g, shadow_edge(eclipse_shape(ksize), lay) if whole else edge, _c01((t - warn_at) / (float(E["hit"]) - warn_at)), clock)
	# (darkness rising out of it as it waits: thin wisps; as it strikes, a whole wall of them, then motes going up)
	var rims: Array = []
	for w in S["wings"]:
		rims.append(flat_rim(w, 30))
	var was := g.alpha
	var n := 0 if part == "floor" else (int(_rnd(30.0 + 40.0 * _sm((t - 0.5) / 0.6))) if after < 0.0 else 170)
	for i in n:
		var w: Dictionary = S["wings"][i % 4]
		var q: Array = rims[i % 4][floori(GP.hash(i, 1, 7331) * 30.0)]
		var into := GP.hash(i, 2, 7331) * 0.8
		var u: float = float(w["root"][0]) + (float(q[0]) - float(w["root"][0])) * into
		var v: float = float(w["root"][1]) + (float(q[1]) - float(w["root"][1])) * into
		var sp: Array = lay.call(u, v)
		var sx: float = sp[0]
		var sy: float = sp[1]
		if after < 0.0:
			var life := fmod(clock * 0.7 + GP.hash(i, 3, 7331), 1.0)
			g.set_alpha(was * 0.5 * (1.0 - life) * dark)
			for k in 4:
				dot(g, sx, sy - life * 34.0 - k, _c("dark", 2))
		else:
			# (a wall of darkness thrown up out of it: plumes, dark at their feet, the Hush's grey-violet at their tops, curling)
			var life := _c01(after / (0.45 + 0.55 * GP.hash(i, 4, 7331)))
			var tall := (16.0 + 46.0 * GP.hash(i, 5, 7331)) * (0.35 + 0.65 * _ease_out(life / 0.4)) * (1.0 - 0.4 * life)
			var lift := _ease_out(life) * 26.0
			var curl := sin(after * 5.0 + i) * 4.0 * life
			var gone2 := 1.0 - _sm((life - 0.45) / 0.55)
			var k := 0
			while k < tall:
				var f := k / tall
				# (thinning as it rises: fewer of its grains, and curling)
				if GP.hash(i, k, 7332) < f * 0.75:
					k += 1
					continue
				g.set_alpha(was * gone2 * (0.95 - 0.55 * f))
				dot(g, sx + curl * f + sin(f * 7.0 + i + after * 3.0) * 2.5 * f, sy - lift - k, _c("dark", 0) if f < 0.4 else (_c("dark", 2) if f < 0.75 else _c("ghost", 2)), 2 if f < 0.3 else 1, 1)
				k += 1
			if i % 3 == 0 and life > 0.25:
				g.set_alpha(was * (1.0 - life))
				dot(g, sx + sin(after * 4.0 + i) * 7.0, sy - lift - tall - 6.0 - life * 30.0, _c("ghost", 5) if i % 2 else _c("moon", 4))
	g.set_alpha(was)
	# (the eyes of her wings in it: opening as it waits, following him; burning as it strikes, then shutting)
	var open := _sm((t - 0.45) / 0.55) if after < 0.0 else (1.3 if after < 0.35 else 1.3 * (1.0 - _sm((after - 0.35) / 0.35)))
	if on_floor:
		for w in S["wings"]:
			var e := flat_eye(w)
			flat_eye_drawn(g, lay, e["u"], e["v"], float(e["r"]) * 1.45, open, hx, hy, 0.95 if after < 0.0 else 1.0 - gone, spot)
	if spot != null and on_floor and after >= 0.0 and after < 0.3:
		var c: Array = lay.call(E["thorax"], 0.0)
		spot.call(c[0], c[1], 160.0, 0.4 * (1.0 - after / 0.3))


# --- PHANTOMS: pictures, drawn over the dark by `phantoms_on` (act3/moth_marks.gd glow); the pen has only the scales they lose ---

static func draw_phantom(_g: Pen, _at: Callable, _x: float, _y: float, _ax: float, _ay: float, _h: float, _beat: float, _alpha: float, _seed: int, _solid: bool, _spot = null) -> void:
	pass


static func draw_phantoms_gather(_g: Pen, _at: Callable, _x: float, _y: float, _ax: float, _ay: float, _k: float, _high: float, _clock: float) -> void:
	pass


static func _one(c: CanvasItem, w: Vector2, way: Vector2, h: float, beat: int, alpha: float) -> void:
	if _ph == null:
		_ph = load(SHEET)
	var side := posmod(roundi(atan2(way.y, way.x) / (PI / 4.0)), 8)
	var s := preload("res://scripts/iso.gd").to_screen(w.x, w.y)
	c.draw_texture_rect_region(_ph, Rect2((s - Vector2(0, h * 2.0) - FOOT).round(), CELL), Rect2(Vector2(side, posmod(beat, 4)) * CELL, CELL), Color(0.95, 0.96, 1.06, alpha))


## The three of them, `t` after they went out of her (less than nothing: drawn out of her while she is shut, `k` how far).
static func phantoms_on(c: CanvasItem, x: float, y: float, ax: float, ay: float, t: float, k := 1.0, high := 0.0, clock := 0.0) -> void:
	var P: Dictionary = data()["phantoms"]
	for i in int(P["n"]):
		var w := phantom_way(ax, ay, i)
		var way := Vector2(w[0], w[1])
		if t < 0.0:
			if k > 0.05 and GP.hash(i, floori(clock * 16.0), 8131) > 0.25:
				_one(c, Vector2(x, y) + way * (0.3 + 1.1 * k), way, high * 0.45 + 6.0 * sin(clock * 3.0 + i), int(clock * 8.0) + i, 0.6 * k * (1.0 - 0.2 * i))
			continue
		var s := phantom_along(i, t)
		var end := (s - float(P["long"])) / (0.3 * float(P["speed"]))
		if s < 0.0 or end > 1.0:
			continue
		var alpha: float = (1.0 - _c01(end)) * _sm((s - float(P["start"]) + 0.3) / 1.2 + 0.4) * [1.0, 0.84, 0.66][i]
		for j in [2, 1, 0]:
			var sj: float = s - j * 0.95
			if sj >= float(P["start"]):
				_one(c, Vector2(x, y) + way * sj, way, float(P["high"]) * 0.4, int((t - j * 0.085) * 9.0) + i, alpha * [1.0, 0.30, 0.13][j])


static func draw_phantoms(g: Pen, at: Callable, x: float, y: float, ax: float, ay: float, t: float, spot = null) -> void:
	var P: Dictionary = data()["phantoms"]
	var was := g.alpha
	for i in int(P["n"]):
		var s := phantom_along(i, t)
		var w := phantom_way(ax, ay, i)
		var end := (s - float(P["long"])) / (0.3 * float(P["speed"]))
		if s < 0.0 or end > 1.0:
			continue
		for k in 46:
			var back := GP.hash(k, i, 8132) * 4.2
			var sk := s - back
			if sk < float(P["start"]):
				continue
			var fall := back / 4.2
			var side := (GP.hash(k, i + 9, 8132) - 0.5) * 4.2
			var p: Array = at.call(x + float(w[0]) * sk - float(w[1]) * side, y + float(w[1]) * sk + float(w[0]) * side)
			g.set_alpha(was * (1.0 - fall) * (1.0 - _c01(end)))
			scale(g, float(p[0]) + 3.0 * sin(t * 6.0 + k), float(p[1]) - (float(P["high"]) + 14.0 * GP.hash(k, 3, 8133)) * (1.0 - fall * fall), 1.0, 0.4 * sin(t * 9.0 + k), 2 + k % 3, 3 + k % 4)
		if spot != null:
			var q: Array = at.call(x + float(w[0]) * s, y + float(w[1]) * s)
			spot.call(q[0], float(q[1]) - float(P["high"]), 50.0, 0.2)
	g.set_alpha(was)


# --- THE HUSH ---

static func draw_hush_ground(g: Pen, at: Callable, x: float, y: float, R: float, t: float, clock: float, spot = null) -> void:
	var H: Dictionary = data()["hushFx"]
	var end: float = float(H["fall"]) + float(H["hold"]) + float(H["fade"])
	if t < 0.0 or t > end:
		return
	var thin := _sm((t - float(H["fall"]) - float(H["hold"])) / float(H["fade"]))
	var lies := _sm((t - 0.45) / (float(H["fall"]) - 0.2)) * (1.0 - thin)
	if lies <= 0.01:
		return
	var was := g.alpha
	# (what lies under it is dulled: its bounds torn, no ring round it)
	for two in 2:
		var rag: Array = []
		for i in 44:
			var a := TAU * i / 44.0
			var rr: float = R * ([1.0, 0.74][two] + 0.10 * GP.hash(i, two, 8141) - 0.05 + 0.04 * sin(a * 5.0 + two))
			rag.append(at.call(x + cos(a) * rr, y + sin(a) * rr))
		fill(g, [rag], ["#4a4560", "#2d2739"][two], [0.42, 0.36][two] * lies)
	# (her scales, fallen one over another in drifts; the wind of her wings turns one over now and then: it glints)
	for i in 250:
		var a := GP.hash(i, 1, 8142) * TAU
		var d := sqrt(GP.hash(i, 2, 8142)) * R
		# (drifts: long banks, bare stones between)
		if sin(cos(a) * d * 2.6 + sin(a) * d * 1.1 + 1.0) < -0.25 and d < R * 0.88:
			continue
		if GP.hash(i, 3, 8142) > lies * 1.05:
			continue
		var p: Array = at.call(x + cos(a) * d, y + sin(a) * d)
		var turn := fmod(clock * 0.45 + GP.hash(i, 4, 8142), 1.0)
		var tone := 3 + int(GP.hash(i, 5, 8142) * 3.0) + (2 if turn < 0.06 else 0)
		g.set_alpha(was * minf(1.0, lies * 1.3) * 0.92)
		var way := 1.0 if GP.hash(i, 6, 8142) < 0.6 else -1.0
		scale(g, p[0], p[1], 1.0, way * 0.5, 3 + int(3.0 * GP.hash(i, 7, 8142)), tone, 3 if i % 3 else 2)
	g.set_alpha(was)
	if spot != null:
		var c: Array = at.call(x, y)
		spot.call(c[0], c[1], R * 22.0, 0.13 * lies)


static func draw_hush_snow(g: Pen, at: Callable, x: float, y: float, R: float, t: float, spot = null) -> void:
	var H: Dictionary = data()["hushFx"]
	if t < -0.2 or t > float(H["fall"]) + 0.8:
		return
	var was := g.alpha
	for i in 260:
		var a := GP.hash(i, 1, 8151) * TAU
		var d := sqrt(GP.hash(i, 2, 8151)) * R * 0.98
		var k := (t - 0.5 * GP.hash(i, 3, 8151)) / (0.9 + 0.6 * GP.hash(i, 4, 8151))
		if k < 0.0 or k > 1.0:
			continue
		var z := (120.0 + 130.0 * GP.hash(i, 5, 8151)) * pow(1.0 - k, 1.5)
		var p: Array = at.call(x + cos(a) * d, y + sin(a) * d)
		# (each rocks from side to side as it comes down, broad, then on its edge)
		var rock := sin(t * (5.0 + 3.0 * GP.hash(i, 6, 8151)) + i)
		g.set_alpha(was * 0.95)
		scale(g, float(p[0]) + 9.0 * rock * (1.0 - k), float(p[1]) - z, 1.0, 0.7 * rock, 3 + i % 3, 4 + (2 if rock > 0.6 else 0) - (1 if rock < -0.5 else 0), 3 if absf(rock) < 0.7 else 2)
	g.set_alpha(was)
	if spot != null:
		var c: Array = at.call(x, y)
		spot.call(c[0], float(c[1]) - 60.0, R * 20.0, 0.12)


# --- THE FLAME, AND THE UNWRITING ---

## A small burning moth at (x, y): `up` its wings together over it, else spread; `size` 0 to 2; `heat` how much of it burns.
const OPEN := ["....a...a....", ".bba.a.a.abb.", "bccbba.abbccb", "bcddcbebcddcb", ".bccdeeedccb.", "..bbcdedcbb..", "...bccecc b..", "....bb.bb...."]
const SHUT := ["...bb..", "..bcb..", ".bcdb..", ".bcdcb.", "..bdde.", "...bee.", "....b.."]
const MID := ["..b.b..", ".bcbcb.", "bcdedcb", ".bcecb.", "..b.b.."]
const TINY := ["b.b", "ded", ".b."]


static func small_moth(g: Pen, x: float, y: float, up: bool, size: int, heat: float, flip: bool, alpha: float) -> void:
	var rows: Array = TINY if size == 0 else ((SHUT if size > 1 else ["bb.", "bd.", ".e."]) if up else (OPEN if size > 1 else MID))
	var tones := {"a": ASH[3], "b": EMBER[1] if heat > 0.6 else ASH[4], "c": EMBER[2] if heat > 0.6 else ASH[5], "d": EMBER[3] if heat > 0.25 else ASH[6], "e": EMBER[5]}
	var was := g.alpha
	g.set_alpha(was * alpha)
	var w: int = str(rows[0]).length()
	for j in rows.size():
		var row: String = rows[j]
		var i := 0
		while i < row.length():
			var ch := row[i]
			var n := 1
			while i + n < row.length() and row[i + n] == ch:
				n += 1
			if tones.has(ch):
				g.style = tones[ch]
				var left := i if not flip else w - i - n
				g.rect(roundf(x) - w / 2 + left, roundf(y) - rows.size() / 2 + j, n, 1)
			i += n
	g.set_alpha(was)


## As she rears: the flame is drawn up toward her, and lets go of the first of them.
static func draw_pages_loosing(g: Pen, at: Callable, bx: float, by: float, k: float, clock: float, spot = null) -> void:
	if k <= 0.01:
		return
	var s: Array = at.call(bx, by)
	for i in 26:
		var own := _c01(k * 1.5 - GP.hash(i, 1, 8161) * 0.5)
		if own <= 0.0:
			continue
		var a := GP.hash(i, 2, 8161) * TAU + clock * (2.2 + 1.5 * GP.hash(i, 3, 8161))
		var r := (4.0 + 34.0 * own) * (0.5 + 0.5 * GP.hash(i, 4, 8161))
		small_moth(g, float(s[0]) + cos(a) * r * 1.5, float(s[1]) - 12.0 - 58.0 * own * GP.hash(i, 5, 8161) + sin(a) * r * 0.6, fmod(clock * 9.0 + i * 0.37, 1.0) < 0.5, 1 if i % 3 else 2, 1.0 - 0.6 * own, i % 2 == 0, own)
	if spot != null:
		spot.call(s[0], float(s[1]) - 20.0, 70.0 + 40.0 * k, 0.3 * k)


## (the ground under the ring: the stones lit from it, in the flame's own colours, torn; nothing drawn round it)
static func draw_unwriting_ground(g: Pen, at: Callable, x: float, y: float, R: float, wide: float, fade: float) -> void:
	if fade <= 0.01:
		return
	var was := g.alpha
	for i in 260:
		var a := TAU * (i + GP.hash(i, 1, 8171)) / 260.0
		var r := R + wide * (0.4 - 1.5 * pow(GP.hash(i, 2, 8171), 1.4))
		if r < 0.3:
			continue
		var p: Array = at.call(x + cos(a) * r, y + sin(a) * r)
		var near := 1.0 - _c01((R + wide * 0.4 - r) / (wide * 1.6))
		g.set_alpha(was * fade * (0.18 + 0.42 * near))
		g.style = EMBER[1 + int(near * 2.9)]
		g.rect(float(p[0]) - 3.0, p[1], 3 + int(7.0 * GP.hash(i, 3, 8171)), 1 + int(near > 0.6))
	g.set_alpha(was)


static func draw_unwriting_pages(g: Pen, at: Callable, x: float, y: float, R: float, t: float, fade: float, spot = null) -> void:
	if fade <= 0.01:
		return
	var was := g.alpha
	# (three hundred of them: the nearest to its front the brightest; behind it they have burnt out and are ash)
	for i in 300:
		var a := TAU * (i + 0.8 * GP.hash(i, 1, 8181)) / 300.0 + t * 0.9 + 0.05 * sin(t * 6.0 + i)
		var back := pow(GP.hash(i, 2, 8181), 1.8) * 1.5
		var r := R + 0.45 - back + 0.12 * sin(t * 9.0 + i * 1.3)
		if r < 0.2:
			continue
		var h := 6.0 + 34.0 * GP.hash(i, 3, 8181) + 5.0 * sin(t * 11.0 + i)
		var p: Array = at.call(x + cos(a) * r, y + sin(a) * r)
		var front := back < 0.55
		small_moth(g, p[0], float(p[1]) - h, fmod(t * 8.0 + GP.hash(i, 4, 8181), 1.0) < 0.5, (2 if i % 3 == 0 else 1) if front else (1 if i % 2 else 0), 1.0 if back < 0.22 else 0.4 if front else 0.0, sin(a) > 0.0, fade * (1.0 if front else 0.75 - 0.3 * back))
		if spot != null and i % 14 == 0:
			spot.call(p[0], float(p[1]) - h, 30.0, 0.22 * fade)
	# (sparks they leave)
	for i in 120:
		var a := GP.hash(i, 6, 8181) * TAU
		var back := GP.hash(i, 7, 8181) * 2.0
		var p: Array = at.call(x + cos(a) * maxf(0.0, R - back), y + sin(a) * maxf(0.0, R - back))
		g.set_alpha(was * fade * (1.0 - back / 2.0))
		g.style = EMBER[4 - int(back * 1.6)]
		g.rect(p[0], float(p[1]) - 8.0 - back * 20.0, 1, 1 + i % 2)
	g.set_alpha(was)


## Today's top keeps the last word in a book: anew, a small bare flame stands there, and lies down in the wind of a downbeat (`lie`: 0 to 1).
static func draw_flame(g: Pen, sx: float, sy: float, lie: float, t: float, k := 1.0) -> void:
	for i in 4:
		var wide: float = [4.0, 3.0, 2.0, 1.0][i] * (1.0 + 0.8 * lie)
		var high: float = [15.0, 11.0, 7.0, 3.5][i] * k * (1.0 + 0.12 * sin(t * 11.0 + i) + 0.08 * sin(t * 27.0)) * (1.0 - 0.72 * lie)
		g.style = [EMBER[2], EMBER[3], EMBER[4], EMBER[5]][i]
		var yy := 0
		while yy < high:
			var f := yy / high
			var w := maxf(1.0, wide * 2.0 * pow(1.0 - f, 0.7) * (0.7 + 0.6 * minf(1.0, f * 4.0)))
			var sway := (sin(t * 7.0 + f * 3.0) * 2.2 + lie * 16.0) * f * f
			g.rect(roundf(sx - w / 2.0 + sway), sy - yy, roundf(w), 1)
			yy += 1


## THE FOG UNDER A DOWNBEAT, pressed flat and driven out from under her along the stones, `t` seconds on (0.95 in all).
static func draw_press(g: Pen, at: Callable, x: float, y: float, t: float, strong: float) -> void:
	var was := g.alpha
	var u := _c01(t / 0.95)
	for i in 84:
		var a := TAU * (i + GP.hash(i, 1, 8191)) / 84.0
		var r := 0.7 + (2.6 + 1.6 * GP.hash(i, 2, 8191)) * _ease_out(u) * strong
		var p: Array = at.call(x + cos(a) * r, y + sin(a) * r)
		g.set_alpha(was * 0.5 * (1.0 - u) * (0.4 + 0.6 * GP.hash(i, 3, 8191)))
		g.style = ASH[3 + i % 4]
		var long := 4 + int(12.0 * GP.hash(i, 4, 8191) * (1.0 - 0.5 * u))
		g.rect(roundf(float(p[0]) - long / 2.0), roundf(float(p[1]) - 5.0 * u * GP.hash(i, 5, 8191)), long, 1)
		if i % 3 == 0:
			g.rect(roundf(float(p[0]) - long / 4.0), roundf(float(p[1]) - 1.0 - 5.0 * u), long / 2, 1)
	g.set_alpha(was)
