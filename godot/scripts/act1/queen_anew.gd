## THE CARRION QUEEN PAINTED ANEW (floor 7's boss): the switch, her pictures, her list of colours, her shadow, and what she throws off. OFF till the owner's yes;
## `--queenanew=1` turns it on for a run (anew.gd ROWS). Her painter and her moves: src/art/carrion_anew.ts, _moves.ts (baked by tools/carrion_anew_bake.ts).
## Her rules, their times, reaches and numbers are act1/queen.gd's, switch on or off; so is where every warning lies (queen_marks.gd draws today's).
##   HER WARNINGS ARE HERS: her shadow falls over the rock she will strike, its edge torn as her wings are, and in it the rock is already scored by her claws
##   (the rake, the dive); for her gust her own fallen feathers lie along its rays, all pointing away from her, and shiver.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const GP := preload("res://scripts/act2/gp.gd")

const DRAWN := "queen_anew"
const SCENES := ["queen_anew_entrance_front", "queen_anew_entrance_frontL"]
const DIR := "res://assets/monsters/"

static var QUEEN_ANEW := false

## The top of her as she stands, her crown's fire too, game pixels from the floor: over it go her bar and the runes of what she carries (monster.gd _head).
const TOP := 92.0
const HIGH := {"attack": 34.0, "gust": 16.0, "call": 20.0, "eclipse": 22.0}
## How long her sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 350
## Her fall: over the edge, her wing torn loose of it, gone; her feathers up and away (carrion_anew_moves.ts DIE).
const OVER := 0.85
const TORN := 1.62
const GONE := 3.0
const FALL := 4.6
## (what she drops waits so long, seconds: monster.gd)
const DROPS_WAIT := 3.0

static var _lists = null
static var _inks := {}
static var _shade: ShaderMaterial = null


static func figure_of(figure: String) -> String:
	return DRAWN if QUEEN_ANEW and figure == "queen" else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "queen_anew_lists.json"))[DRAWN]
	return _lists


static func inks_of(figure: String) -> Texture2D:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return _inks[figure]


static func ink(figure: String) -> ShaderMaterial:
	return All.ink(inks_of(figure))


## (in her entrance as today's stands: the scene is framed by it)
static func top(sprite: CanvasItem, name := "") -> float:
	if name in SCENES:
		return 78.0
	return float(sprite.get_meta("top", TOP))


## Each picture of her (monster.gd _show, by anew.gd): the look-up put on what shows her, taken off when it shows today's; her shadow on the rock.
static func shows(m, list: String, _i: int) -> void:
	var s: Sprite2D = m._sprite
	var name: String = m.art.name if m.art != null else ""
	var mine: bool = name == DRAWN or name in SCENES
	var has: bool = s.material != null and s.material.has_meta("clips")
	var sh = s.get_node_or_null("shade")
	if not mine:
		if has:
			s.material = null
		if sh != null:
			sh.visible = false
		return
	s.set_meta("top", lerpf(top(s), TOP + float(HIGH.get(list, 0.0)), 0.18))
	if not has or str(s.get_meta("ink_of", "")) != name:
		s.material = ink(name)
		s.set_meta("ink_of", name)
	if sh == null:
		sh = Sprite2D.new()
		sh.name = "shade"
		sh.centered = false
		sh.show_behind_parent = true
		sh.material = shade()
		s.add_child(sh)
	sh.visible = name == DRAWN and list != "dive"
	sh.texture = s.texture
	sh.offset = s.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.5, 0.24), Vector2.ZERO)


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.035, 0.02, 0.1, 0.44 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
	return _shade


## What she may show next, held while he is near: her stand from the side she is seen from and the two beside it; her hop and her moves from the side she is
## seen from, each only as it comes near; her fall once she is low. In a move she turns no more.
static func hold(m) -> void:
	if m.art.name != DRAWN:
		return
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act != null:
		m.art.want(str(m.h2.acts()[int(m.h2.act["i"])]["clip"]), here)
		if float(m.h2.act["t"]) < 1.0:
			return
	m.art.want("walk", here)
	# (her moves only once she has been on this side a moment: her rake, and the one of the others that comes next)
	if int(m.get_meta("cq_side", -1)) != here:
		m.set_meta("cq_side", here)
		m.set_meta("cq_since", Time.get_ticks_msec())
	if Time.get_ticks_msec() - int(m.get_meta("cq_since")) > 120:
		m.art.want("attack", here)
		var next := -1
		if m.h2 != null:
			for i in range(1, m.h2.cds.size()):
				if not m.h2.acts()[i].get("forced", false) and (next < 0 or float(m.h2.cds[i]) < float(m.h2.cds[next])):
					next = i
		if next > 0 and float(m.h2.cds[next]) < 0.5:
			m.art.want(str(m.h2.acts()[next]["clip"]), here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		var side: int = m.art.side_of(f.x, f.y)[0]
		m.art.want("idle", side)
	if m.life < m.max_life * 0.05:
		m.art.want("fall", here)


# --- pieces ------------------------------------------------------------------------------------------------------------------------------------------------

const ROCK: Array[Color] = [Color("#3a3346"), Color("#5e5664"), Color("#7d7284"), Color("#a196a6")]
const HOT: Array[Color] = [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0")]
const PALE: Array[Color] = [Color("#8f8398"), Color("#a99eae"), Color("#c3b9c4")]
const DEEP := Color("#0d0a1c")


static func _floor(at: Vector2, d: Vector2) -> Vector2:
	return Iso.to_screen(at.x + d.x, at.y + d.y)


static func _from(aim: float, fwd: float, left: float) -> Vector2:
	return Vector2(cos(aim) * fwd + sin(aim) * left, sin(aim) * fwd - cos(aim) * left)


## ONE OF HER FEATHERS at `p` (the picture's dots), its quill's way `a`, `long` by `wide`: a blue-green face, a violet one, the pale line of its shaft; `roll`: how
## far it is turned over (its silver side past a quarter).
static func quill(c: CanvasItem, p: Vector2, a: float, long: float, wide: float, roll := 0.0, alpha := 1.0, flat := 1.0) -> void:
	var u := Vector2.from_angle(a) * Vector2(1.0, flat)
	var v := Vector2(-sin(a), cos(a) * flat) * wide * maxf(0.5, absf(cos(roll)))
	var under := cos(roll) < 0.0
	var t0 := p - u * long * 0.5
	var t1 := p + u * long * 0.5
	var bend := v * 0.35 * sin(roll)
	var m0 := t0.lerp(t1, 0.3) + bend
	var m1 := t0.lerp(t1, 0.78) + bend
	var A := Color("#8f9cb4") if under else Color("#1a4652")
	var B := Color("#5c6480") if under else Color("#3b2868")
	_quad(c, t0, m0 + v * 0.8, m0, m0, Color(A, alpha))
	_quad(c, m0, m0 + v * 0.8, m1 + v, m1, Color(A, alpha))
	_quad(c, m1, m1 + v, t1, t1, Color(A, alpha))
	_quad(c, t0, m0, m0 - v, m0 - v, Color(B, alpha))
	_quad(c, m0, m1, m1 - v * 0.75, m0 - v, Color(B, alpha))
	_quad(c, m1, t1, m1 - v * 0.75, m1 - v * 0.75, Color(B, alpha))
	c.draw_polyline(PackedVector2Array([t0 - u * long * 0.12, m0, m1, t1]), Color(Color("#8d99ba"), alpha), 1.5)


## Dust: flat torn pieces of it in the rock's own colours, out from `p` as `k` goes 0 to 1, `far` dots; `way`: driven that way (none: all round).
static func dust(c: CanvasItem, p: Vector2, k: float, far: float, n: int, seed: int, way := Vector2.ZERO, high := 1.0) -> void:
	if k <= 0.0 or k >= 1.0:
		return
	var out := 1.0 - pow(1.0 - k, 4.5)
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		if h2 < k * 1.15 - 0.25:
			continue
		var a := i * 2.4 + h
		var d := Vector2(cos(a), sin(a) * 0.5) * far * (0.45 + 0.55 * h) * out
		if way != Vector2.ZERO:
			d = way * far * (0.3 + 0.7 * h) * out + Vector2(-way.y, way.x * 0.6) * (h2 - 0.5) * far * 0.7 * (0.3 + out)
		var m := p + d - Vector2(0, (8.0 + 24.0 * h2 * out + 14.0 * k) * high)
		var w := (13.0 + 21.0 * h) * (0.5 + 0.7 * out) * (1.0 - 0.45 * k)
		var pts := PackedVector2Array()
		for j in 7:
			var b := j * TAU / 7.0 + h * 3.0
			var q := 0.6 + 0.55 * GP.hash(i, j, seed + 5)
			pts.append(m + Vector2(cos(b) * w * q * 1.15, sin(b) * w * q * 0.85))
		# (dark under, the light on top of it)
		var low := PackedVector2Array()
		for q in pts:
			low.append(q + Vector2(2.0, 4.0 + w * 0.12))
		var a1 := 0.92 * pow(1.0 - k, 0.8)
		# (thin enough that the rock is seen through it, or it is a heap of slabs)
		c.draw_colored_polygon(low, Color(ROCK[1], a1 * 0.3))
		c.draw_colored_polygon(pts, Color(PALE[i % 3], a1 * (0.34 + 0.2 * h2)))


## Stones: a dozen, thrown up and back down, gone within half a second.
static func stones(c: CanvasItem, p: Vector2, t: float, far: float, n: int, seed: int) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		var k := t / (0.32 + 0.24 * h2)
		if k <= 0.0 or k >= 1.0:
			continue
		var a := i * TAU / n + h
		var q := p + Vector2(cos(a), sin(a) * 0.5) * far * (0.35 + 0.65 * h) * k - Vector2(0, (40.0 + 70.0 * h2) * 4.0 * k * (1.0 - k))
		var w := 3.0 + 6.0 * h2
		var r := h * 6.0 + k * 9.0
		var u := Vector2.from_angle(r) * w
		var v := Vector2(-u.y, u.x) * 0.7
		c.draw_colored_polygon(PackedVector2Array([q + u, q + v, q - u * 0.8, q - v]), ROCK[1])
		c.draw_colored_polygon(PackedVector2Array([q + u, q + v, q - u * 0.2]), ROCK[3])


## Her feathers torn off her at `p` and flung (`way`: which way most; none: all round), `t` seconds ago.
static func torn(c: CanvasItem, p: Vector2, t: float, n: int, far: float, seed: int, way := Vector2.ZERO, life := 0.9) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		var k := t / (life * (0.6 + 0.4 * h))
		if k <= 0.0 or k >= 1.0:
			continue
		var a := i * 2.4 + h
		var out := 1.0 - pow(1.0 - k, 2.2)
		var d := Vector2(cos(a), sin(a) * 0.55) * far * (0.4 + 0.6 * h) * out * (0.5 if way != Vector2.ZERO else 1.0) + way * far * (0.4 + 0.6 * h2) * out
		var q := p + d + Vector2(sin(t * 7.0 + i) * 9.0 * k, 46.0 * k * k - 14.0 * h2 * out)
		quill(c, q, a + t * (3.0 - 6.0 * h) + h2, 24.0 + 26.0 * h * h, 7.0 + 5.0 * h2, t * 9.0 + h * 6.0, clampf((1.0 - k) * 4.0, 0.0, 1.0))


## Her fire's sparks, off `p`, rising.
static func sparks(c: CanvasItem, p: Vector2, t: float, n: int, wide: float, high: float, seed: int, a := 1.0) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var k := fposmod(t * (1.3 + h) + GP.hash(i, 2, seed), 1.0)
		var q := p + Vector2((GP.hash(i, 3, seed) - 0.5) * wide + sin(k * 7.0 + i) * 8.0, -high * k)
		var w := 3.0 * (1.0 - k) + 1.0
		c.draw_colored_polygon(PackedVector2Array([q + Vector2(0, -w * 2.2), q + Vector2(w, 0), q + Vector2(0, w), q + Vector2(-w, 0)]), Color(HOT[4] if k < 0.25 else HOT[3] if k < 0.5 else HOT[2] if k < 0.8 else HOT[1], a))


# --- her warnings ----------------------------------------------------------------------------------------------------------------------------------------------

## HER SHADOW OVER WHAT SHE WILL STRIKE: `rim` its edge (the picture's dots, exactly where the blow reaches), `k` how far through the warning. Its edge is torn
## inward as her wings are; along it a broken line of the enemy's light, hotter as the blow comes.
static func _shadowed(P: CanvasItem, rim: PackedVector2Array, mid: Vector2, k: float, seed: int) -> void:
	var n := rim.size()
	var show := clampf(k / 0.18, 0.0, 1.0)
	var inn := PackedVector2Array()
	for i in n:
		inn.append(rim[i].lerp(mid, 0.03 + 0.1 * GP.hash(i, 1, seed)))
	P.draw_colored_polygon(rim, Color(DEEP, 0.24 * show))
	P.draw_colored_polygon(inn, Color(DEEP, (0.16 + 0.16 * k) * show))
	var hot := HOT[2].lerp(HOT[4], clampf(k * 1.5 - 0.6, 0.0, 1.0))
	# (scratched along it by a claw: long strokes and short, thick and thin, none of them alike)
	for i in n:
		var a0 := rim[i]
		var b0 := rim[(i + 1) % n]
		var into := (mid - a0).normalized()
		var from := 0.0
		for j in 3:
			var h := GP.hash(i, j, seed + 3)
			var to := minf(1.0, from + 0.22 + 0.4 * h)
			if h < 0.2 + 0.7 * show:
				var w := 1.5 + 3.5 * GP.hash(i, j, seed + 4) * (0.6 + 0.6 * k)
				_quad(P, a0.lerp(b0, from), a0.lerp(b0, to), a0.lerp(b0, to) + into * w * 0.3, a0.lerp(b0, from + 0.04) + into * w, Color(hot, show))
			from = to + 0.03
			if from >= 1.0:
				break


## A score of a claw in the rock from `a` to `b`, `w` dots across at its widest, `k` how much of it is there; `heat` 0 cold to 1 white.
static func _score(P: CanvasItem, a: Vector2, b: Vector2, w: float, k: float, heat: float, alpha: float, seed: int) -> void:
	if k <= 0.02 or a.distance_to(b) < 2.0:
		return
	var way := (b - a).normalized()
	var side := Vector2(-way.y, way.x)
	var up := PackedVector2Array()
	var lo := PackedVector2Array()
	var core := PackedVector2Array()
	var n := 9
	for i in n + 1:
		var u := float(i) / n
		var q := a.lerp(b, u * k) + side * (GP.hash(i, 1, seed) - 0.5) * w * 0.35
		var h := w * 0.5 * sin(PI * clampf(u * 0.9 + 0.08, 0.0, 1.0)) * (0.75 + 0.5 * GP.hash(i, 2, seed)) + 0.6
		up.append(q - side * h)
		lo.append(q + side * h)
		core.append(q + side * h * 0.25)
	for i in n:
		_quad(P, up[i], up[i + 1], lo[i + 1], lo[i], Color(DEEP.lerp(ROCK[0], 0.45 * (1.0 - clampf(heat * 3.0, 0.0, 1.0))), 0.92 * alpha))
	# (its near lip, turned up and lit)
	P.draw_polyline(lo, Color(ROCK[3], 0.9 * alpha), 2.0)
	if heat > 0.0:
		var c: Color = HOT[1].lerp(HOT[2], clampf(heat * 3.0, 0.0, 1.0)).lerp(HOT[4], clampf(heat * 1.6 - 0.6, 0.0, 1.0))
		P.draw_polyline(core, Color(c, alpha * clampf(heat * 3.0, 0.0, 1.0)), maxf(1.5, w * (0.08 + 0.26 * heat)))


static func _quad(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
	c.draw_primitive(PackedVector2Array([a, b, d, e]), PackedColorArray([col, col, col, col]), PackedVector2Array())


static func _rim(at: Vector2, pts: Array) -> PackedVector2Array:
	var o := PackedVector2Array()
	for p in pts:
		o.append(_floor(at, p))
	return o


static func marks(P, QR, id: String, at: Vector2, aim: float, t: float) -> void:
	if id == "queen:rake":
		_rake(P, QR, at, aim, t)
	elif id == "queen:gust":
		_gust(P, QR, at, aim, t)
	elif id == "queen:dive" or (id == "queen:home" and t >= (float(QR.DIVE["up"][0]) + float(QR.DIVE["up"][1])) / 2.0):
		_dive(P, QR, at, aim, t)


static func _rake(P, QR, at: Vector2, aim: float, t: float) -> void:
	var R: Dictionary = QR.RAKE
	var w0 := float(R["up"]) - 4.0 / 30.0
	var hit: float = R["hit"]
	var a: float = R["from"]
	var b: float = R["to"]
	var lane := func(j: int, fw: float) -> float: return (j - 1) * (QR.rake_half(fw) - 0.35)
	if t >= w0 and t < hit:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		var e: Array = []
		for i in 13:
			var f := lerpf(a, b, i / 12.0)
			e.append(_from(aim, f, -QR.rake_half(f)))
		for i in range(1, 7):
			e.append(_from(aim, b, lerpf(-QR.rake_half(b), QR.rake_half(b), i / 7.0)))
		for i in 13:
			var f := lerpf(b, a, i / 12.0)
			e.append(_from(aim, f, QR.rake_half(f)))
		_shadowed(P, _rim(at, e), _floor(at, _from(aim, (a + b) * 0.5, 0.0)), k, 71)
		for j in 3:
			_score(P, _floor(at, _from(aim, a + 0.5, lane.call(j, a + 0.5))), _floor(at, _from(aim, b - 0.1, lane.call(j, b))), 7.0 + 5.0 * k, clampf(k * 1.5, 0.0, 1.0), 0.15 + 0.5 * k, 0.9, 80 + j)
		return
	var s := t - hit
	if s < 0.0 or s > 1.6:
		return
	for j in 3:
		_score(P, _floor(at, _from(aim, a + 0.4, lane.call(j, a + 0.4))), _floor(at, _from(aim, b, lane.call(j, b))), 17.0, clampf((s + 0.034) / 0.067, 0.0, 1.0), clampf(1.0 - s / 0.75, 0.0, 1.0), clampf((1.6 - s) / 0.5, 0.0, 1.0), 80 + j)


static func _gust(P, QR, at: Vector2, aim: float, t: float) -> void:
	var G: Dictionary = QR.GUST
	var w0 := float(G["hold"]) - 6.0 / 30.0
	var hit: float = G["hit"]
	var far: float = G["far"]
	var side := func(f: float) -> float: return float(G["wide"]) + float(G["spread"]) * maxf(0.0, f)
	# (her wing comes round from her right to her left: each ray's air goes as the wing passes it, `u` 0 at her right, 1 at her left)
	var passes := func(u: float) -> float: return hit - 0.05 + 0.2 * u
	if t >= w0 and t < hit:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		var e: Array = []
		for i in 15:
			var f := lerpf(-0.3, far, i / 14.0)
			e.append(_from(aim, f, -side.call(f)))
		for i in range(1, 14):
			e.append(_from(aim, far, lerpf(-side.call(far), side.call(far), i / 14.0)))
		for i in 15:
			var f := lerpf(far, -0.3, i / 14.0)
			e.append(_from(aim, f, side.call(f)))
		_shadowed(P, _rim(at, e), _floor(at, _from(aim, far * 0.45, 0.0)), k * 0.75, 91)
	if t >= w0 and t < hit + 0.15:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		# (her feathers on the rock along its rays, their points away from her; they shiver, and creep out as the air begins to go)
		for i in 7:
			if t >= passes.call(i / 6.0):
				continue
			for j in 4:
				var h := GP.hash(i, j, 93)
				var f: float = 1.3 + j * 1.5 + 0.7 * h + 0.5 * k * k
				if f > far - 0.3 or k < 0.08 * j:
					continue
				var l: float = (float(i) / 6.0 - 0.5) * 1.7 * side.call(f) * 0.95
				var p := _floor(at, _from(aim, f, l))
				var way := _floor(at, _from(aim, f + 0.5, l * (f + 0.5) / f)) - p
				var q := sin(t * 46.0 + i * 3.0 + j) * 0.16 * k
				quill(P, p - Vector2(0, 3.0 * k), way.angle() + (h - 0.5) * 0.3 + q, 42.0 + 18.0 * h, 9.0 + 3.0 * h, 0.3 + q, 1.0)
	if t < hit - 0.05 or t > hit + 0.75:
		return
	# (THE AIR OUT OF HER WINGS: what lay there, driven straight out)
	for i in 9:
		var l := (i / 8.0 - 0.5) * 1.8
		var s: float = t - passes.call(i / 8.0)
		if s < 0.0 or s > 0.6:
			continue
		for j in 3:
			var f := minf(far, 0.8 + 19.0 * s - j * 0.9)
			if f < 0.6 or (f >= far and s > 0.42):
				continue
			var p := _floor(at, _from(aim, f, l * side.call(f)))
			var way := (_floor(at, _from(aim, f + 1.0, l * side.call(f + 1.0))) - p).normalized()
			dust(P, p, 0.12 + s * 1.1 + j * 0.08, 56.0, 6, 95 + i * 3 + j, way, 0.8)


static func _dive(P, QR, at: Vector2, aim: float, t: float) -> void:
	var D: Dictionary = QR.DIVE
	var hit: float = D["hit"]
	var w0: float = D["launch"]
	if t < w0 or t >= hit:
		return
	var A: float = D["at"]
	var R: float = D["r"]
	var H: float = D["half"]
	var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
	# (all she strikes: her line out to the ring, and the ring)
	var open := asin(H / R)
	# (her line stands out before the ring only where the ring does not cover it)
	var line: bool = A - R * cos(open) > float(D["line"]) + 0.1
	var e: Array = [_from(aim, float(D["line"]), -H)] if line else []
	var c := _from(aim, A, 0.0)
	for i in 49:
		var a := PI - open - (TAU - 2.0 * open) * i / 48.0
		e.append(c + _from(aim, cos(a) * R, -sin(a) * R))
	if line:
		e.append(_from(aim, float(D["line"]), H))
	_shadowed(P, _rim(at, e), _floor(at, c), k, 101)
	# (and she in it, as the sun throws her: small when she is high, all of it as she comes)
	var plan: Texture2D = load(DIR + "queen_entrance_shadow.png")
	var cell := Vector2(plan.get_width() / 4.0, plan.get_height() / 3.0)
	var n := int(fposmod(t * 9.0, 12.0)) if t < float(D["hold"]) else 6
	var big := lerpf(0.35, 1.05, k * k)
	var x := _from(aim, 0.0, -1.0)
	var y := _from(aim, -1.0, 0.0)
	var o := _floor(Vector2.ZERO, Vector2.ZERO)
	var ex := (_floor(Vector2.ZERO, x) - o) * R * 2.0 * big / cell.x * 1.15
	var ey := (_floor(Vector2.ZERO, y) - o) * R * 2.0 * big / cell.x * 1.15
	P.draw_set_transform_matrix(Transform2D(ex, ey, _floor(at, c)))
	for shape in _plan(plan, n, Vector2i(cell)):
		P.draw_colored_polygon(shape, Color(DEEP, 0.92 * clampf(k * 4.0, 0.0, 1.0)))
	P.draw_set_transform_matrix(Transform2D.IDENTITY)
	for j in 3:
		var l := (j - 1) * 0.55
		_score(P, _floor(at, c + _from(aim, -1.1, l)), _floor(at, c + _from(aim, 1.1, l * 1.7)), 8.0 + 6.0 * k, clampf(k * 1.4, 0.0, 1.0), 0.1 + 0.6 * k, 0.9, 110 + j)


static var _plans := {}


## Her shadow's shape, beat `n` of its twelve, as pieces round its middle.
static func _plan(plan: Texture2D, n: int, cell: Vector2i) -> Array:
	if not _plans.has(n):
		var im := plan.get_image().get_region(Rect2i(Vector2i(n % 4, n / 4) * cell, cell))
		var bits := BitMap.new()
		bits.create_from_image_alpha(im, 0.45)
		var out: Array = []
		for q in bits.opaque_to_polygons(Rect2i(Vector2i.ZERO, cell), 1.2):
			if q.size() > 8:
				var moved := PackedVector2Array()
				for v in q:
					moved.append(v - Vector2(cell) / 2.0)
				out.append(moved)
		_plans[n] = out
	return _plans[n]


## WHERE HER DIVE STRUCK: the rock stove in, cracks run out of it to the edge of what she struck, her three furrows; `t` since. Drawn on the floor.
static func burst(P, at: Vector2, aim: float, r: float, t: float, stays: float) -> void:
	var here := Iso.to_screen(at.x, at.y)
	var out := clampf(t / 0.08, 0.0, 1.0)
	var a := clampf((stays - t) / 0.5, 0.0, 1.0)
	for i in 11:
		var h := GP.hash(i, 1, 151)
		var w := aim + i * TAU / 11.0 + (h - 0.5) * 0.4
		var far := r * (0.55 + 0.42 * h) * out
		var m := Vector2.from_angle(w + (h - 0.5) * 0.5) * far * 0.5
		_score(P, _floor(at, Vector2.from_angle(w) * 0.3), _floor(at, m), 4.5, 1.0, 0.0, a * 0.75, 160 + i)
		_score(P, _floor(at, m), _floor(at, Vector2.from_angle(w) * far), 2.5, 1.0, 0.0, a * 0.6, 180 + i)
		# (slabs tipped up round it, their tops lit)
		var q := _floor(at, Vector2.from_angle(w + 0.25) * (0.75 + 0.3 * h))
		var s := 10.0 + 8.0 * h
		var up := (5.0 + 8.0 * h) * out
		var u := Vector2.from_angle(h * 6.0) * Vector2(s, s * 0.5)
		var v := Vector2(-u.y * 1.4, u.x * 0.4)
		_quad(P, q - u, q + v, q + v - Vector2(0, up), q - u - Vector2(0, up), Color(ROCK[0], a))
		_quad(P, q - u - Vector2(0, up), q + v - Vector2(0, up), q + u, q - v, Color(ROCK[3] if i % 2 else ROCK[2], a))
	var hole := PackedVector2Array()
	for i in 14:
		var b := i * TAU / 14.0
		hole.append(here + Vector2(cos(b), sin(b) * 0.5) * 28.0 * out * (0.8 + 0.4 * GP.hash(i, 2, 151)))
	if out > 0.3:
		P.draw_colored_polygon(hole, Color(ROCK[0].darkened(0.45), 0.85 * a))
	for j in 3:
		var l := (j - 1) * 0.5
		_score(P, _floor(at, _from(aim, -0.9, l)), _floor(at, _from(aim, 1.5, l * 1.8)), 15.0, out, clampf(1.0 - t / 0.8, 0.0, 1.0), a, 110 + j)
	# (the owner, 2 Nov 2026: “really sell it with dirt and dust on the impact”: thrown up out of the hole, and rolled out to the edge of all she struck)
	dust(P, here, t / 1.0, r * 48.0, 58, 191, Vector2.ZERO, 1.2)
	dust(P, here + Vector2(0, -8), t / 0.72, r * 26.0, 34, 192, Vector2.ZERO, 5.0)


## Where one of her flock will strike out of the dark, and after it: the same shadow, the same claws, smaller.
static func flock(P, QR, at: Vector2, from: Vector2, k: float, struck: float) -> void:
	var E: Dictionary = QR.ECLIPSE
	var u := (at - from).normalized()
	var aim := u.angle()
	var r: float = E["hitR"]
	var H: float = E["half"]
	if struck < 0.0:
		var open := asin(H / r)
		var e: Array = [_from(aim, -float(E["tail"]), -H)]
		for i in 25:
			var a := PI - open - (TAU - 2.0 * open) * i / 24.0
			e.append(_from(aim, cos(a) * r, -sin(a) * r))
		e.append(_from(aim, -float(E["tail"]), H))
		_shadowed(P, _rim(at, e), _floor(at, Vector2.ZERO), k, 121)
	var s := 0.0 if struck < 0.0 else struck
	for j in 3:
		var l := (j - 1) * 0.24
		_score(P, _floor(at, _from(aim, -0.9, l)), _floor(at, _from(aim, 0.75, l * 1.7)), 5.0 if struck < 0.0 else 9.0, clampf(k * 1.3, 0.0, 1.0), (0.1 + 0.5 * k) if struck < 0.0 else clampf(1.0 - s * 2.2, 0.0, 1.0), clampf((0.8 - s) * 3.0, 0.0, 1.0), 130 + j)


## A gap in her flock: the light that comes down through it lies on the rock in torn pieces, wide at its middle, none of it a ring.
static func pool(P, q: Dictionary, t: float) -> void:
	var r: float = float(q["r"]) * float(q["k"])
	if r < 0.4:
		return
	var at := Vector2(q["x"], q["y"])
	for g in 2:
		var pts := PackedVector2Array()
		for i in 26:
			var a := i * TAU / 26.0
			var b := r * (1.0 - g * 0.24) * (0.9 + 0.1 * sin(i * 2.6 + t * 1.7 + g) + 0.08 * (GP.hash(i, g, 141) - 0.5))
			pts.append(_floor(at, Vector2(cos(a), sin(a)) * b))
		P.draw_colored_polygon(pts, Color(Color("#dfe6f2"), 0.08))


# --- what her moves throw off ---------------------------------------------------------------------------------------------------------------------------------------

## THE DUST of them, on the floor (a mark of its own, `queen:loose`: `T` her move's own clock, `w` where she was as it began).
static func loose_floor(P, QR, p: Dictionary) -> void:
	var t: float = p["T"]
	var at := Vector2(p["x"], p["y"])
	var aim := atan2(float(p["fy"]), float(p["fx"]))
	var here := Iso.to_screen(at.x, at.y)
	match str(p["id"]):
		"queen:rake":
			dust(P, here, (t - 0.3) / 0.5, 90.0, 16, 201)
			var hit := _floor(at, _from(aim, 1.6, 0.0))
			dust(P, hit, (t - float(QR.RAKE["hit"])) / 0.5, 120.0, 20, 203)
			stones(P, hit, t - float(QR.RAKE["hit"]), 110.0, 12, 204)
			dust(P, here, (t - 52.0 / 30.0) / 0.35, 50.0, 8, 205)
		"queen:gust":
			dust(P, here, (t - float(QR.GUST["hit"])) / 0.5, 110.0, 18, 206)
		"queen:dive", "queen:home":
			dust(P, here, (t - float(QR.DIVE["launch"])) / 0.55, 130.0, 22, 207)
			dust(P, here, (t - 78.0 / 30.0) / 0.4, 60.0, 9, 208)
		"queen:call":
			for i in 3:
				dust(P, here, (t - 0.45 - 0.35 * i) / 0.6, 190.0, 18, 210 + i)
				cry(P, (t - 0.45 - 0.35 * i) / 0.5, 240.0, 310 + i, here)
		"queen:eclipse":
			dust(P, here, (t - float(QR.ECLIPSE["hit"])) / 0.6, 200.0, 26, 214)


## A CRY OF HERS over the rock, `k` 0 to 1, out to `far` dots round `at`: the air pressed flat runs outward, and what lies there with it: low dust torn along its way, small
## feathers, their points outward, skipping. No ring: gaps, some of it ahead, some behind.
static func cry(c: CanvasItem, k: float, far: float, seed: int, at := Vector2.ZERO) -> void:
	if k <= 0.0 or k >= 1.0:
		return
	var a1 := pow(1.0 - k, 0.7)
	for i in 46:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		if h2 < k * 0.7:
			continue
		var b := i * 2.4 + h * 0.5
		var r := far * sqrt(k) * (0.55 + 0.5 * h2)
		var u := Vector2(cos(b) * 1.15, sin(b) * 0.58)
		var way := u.normalized()
		var side := Vector2(-way.y, way.x)
		var p := at + u * r - Vector2(0, 3.0 + 5.0 * h * sin(k * 9.0 + i))
		if i % 4 == 0:
			quill(c, p - Vector2(0, 5.0 + 9.0 * absf(sin(k * 11.0 + i))), way.angle() + (h - 0.5) * 0.7, 15.0 + 12.0 * h, 5.0, k * 9.0 + i, minf(1.0, a1 * 1.6))
			continue
		# (a low torn streak of dust: its head blunt, its tail drawn out behind it)
		var long := (16.0 + 34.0 * h) * (0.6 + 0.7 * sin(PI * k))
		var w := (4.0 + 6.0 * h2) * (1.0 - 0.4 * k)
		var tail := p - way * long
		_quad(c, tail + Vector2(0, 3), p + side * w + Vector2(0, 3), p + way * w + Vector2(0, 3), p - side * w * 0.7 + Vector2(0, 3), Color(ROCK[1], 0.8 * a1))
		_quad(c, tail, p + side * w * 0.8, p + way * w * 0.7, p - side * w * 0.6, Color(PALE[i % 3], 0.85 * a1))


## HER FEATHERS AND HER FIRE, over the figures.
static func loose_air(c: CanvasItem, QR, p: Dictionary) -> void:
	var t: float = p["T"]
	var at := Vector2(p["x"], p["y"])
	var aim := atan2(float(p["fy"]), float(p["fx"]))
	var here := Iso.to_screen(at.x, at.y)
	var way := (_floor(at, _from(aim, 1.0, 0.0)) - here) / 45.0
	match str(p["id"]):
		"queen:rake":
			torn(c, here + Vector2(0, -110), t - 0.36, 7, 90.0, 221)
			torn(c, _floor(at, _from(aim, 1.6, 0.0)) + Vector2(0, -60), t - float(QR.RAKE["hit"]), 9, 120.0, 222)
		"queen:gust":
			torn(c, here + way * 60.0 + Vector2(0, -80), t - float(QR.GUST["hit"]), 16, 260.0, 223, way, 0.75)
		"queen:dive", "queen:home":
			torn(c, here + Vector2(0, -90), t - 0.36, 9, 100.0, 224)
			torn(c, _floor(at, _from(aim, float(QR.DIVE["at"]), 0.0)) + Vector2(0, -50), t - float(QR.DIVE["hit"]), 14, 170.0, 225)
		"queen:call":
			if t > 0.36 and t < 1.3:
				sparks(c, here + Vector2(0, -190), t, 12, 80.0, 120.0, 226)
			torn(c, here + Vector2(0, -150), t - 0.4, 10, 170.0, 227, Vector2(0, -0.5), 1.2)
		"queen:eclipse":
			if t > 0.7 and t < 1.8:
				sparks(c, here + Vector2(0, -200), t, 16, 90.0, 150.0, 228)
			torn(c, here + Vector2(0, -120), t - float(QR.ECLIPSE["hit"]), 18, 260.0, 229, Vector2.ZERO, 1.1)


## THE CAMERA GOES UP TO HER while she hangs over him or rears (her face stays in the picture while she strikes), and back.
static func _lean(m, act: bool, t: float, hit: float, id: String, dt: float) -> void:
	var h = m.mgr.hero if m != null and is_instance_valid(m) else null
	if h == null or not is_instance_valid(h) or m.cine != null:
		return
	var want := Vector2.ZERO
	if act and t < hit + 0.12 and id in ["queen:rake", "queen:gust", "queen:call", "queen:eclipse"]:
		var d: Vector2 = m.position - h.position
		want = Vector2(clampf(d.x * 0.25, -70.0, 70.0), clampf(minf(0.0, d.y) * 0.55 - 88.0, -165.0, 0.0))
	# (and on her bound home out of her dive)
	if act and id in ["queen:dive", "queen:home"] and t > hit + 0.35 and t < hit + 0.95:
		want = Vector2(0.0, -95.0)
	# (between her moves, when she is far off to a side of him: a little her way)
	if not act:
		var d: Vector2 = m.position - h.position
		if absf(d.x) > 190.0:
			want = Vector2(clampf(d.x * 0.3, -110.0, 110.0), clampf(minf(0.0, d.y + 60.0) * 0.5, -60.0, 0.0))
	h.lean = h.lean.lerp(want, 1.0 - exp(-(7.0 if act else 3.0) * dt)) if want != Vector2.ZERO or h.lean.length() > 0.5 else Vector2.ZERO
	h.set_meta("boss_lean", h.lean)


## Taken away before its time: the camera is his again.
static func loose_gone(P) -> void:
	for q in P.list:
		if q.get("a1") == "queen:fall":
			return
	if P.hero != null and is_instance_valid(P.hero):
		P.hero.lean = Vector2.ZERO
		P.hero.set_meta("boss_lean", Vector2.ZERO)


## Its clock: her move's own while she is at it, then its own.
static func loose_step(p: Dictionary, dt: float) -> bool:
	var m = p.get("src")
	if m != null and is_instance_valid(m):
		var on: bool = not m.dead and m.h2.act != null and is_same(m.h2.act, p.get("act"))
		# (one of these at a time moves the camera: the one of the move she is at, or the last)
		if not m.dead and (on or m.h2.act == null):
			_lean(m, on, float(p["T"]), float(m.h2.acts()[int(m.h2.act["i"])]["hit"]) if on else 0.0, str(p["id"]), dt)
	if m != null and is_instance_valid(m) and not m.dead and m.h2.act != null and is_same(m.h2.act, p.get("act")):
		p["T"] = float(m.h2.act["t"])
		if str(p["id"]) == "queen:home" and int(m.h2.a1.get("homing", 0)) == 1:
			p["x"] = m.world.x
			p["y"] = m.world.y
			p["fx"] = m.face.x
			p["fy"] = m.face.y
	else:
		p["T"] = float(p["T"]) + dt
	return float(p["T"]) < 3.6


## WHERE SHE STANDS IN HER FALL, `t` into it: the edge her pictures have 1.7 tiles behind her is further off in some layings; she staggers back to the true one,
## so that it is the rock's own edge her wing catches. Where the drop lies behind the ledge she would go down behind its face, cut off by it: there she reels
## along the edge as well, to the nearer side where nothing stands below her, and only her wing lies on the rock. All of her is seen, before the light.
static func fall_at(P, p: Dictionary, t: float) -> Vector2:
	var f := Vector2(p["fx"], p["fy"])
	var from := Vector2(p["x"], p["y"])
	if not p.has("back_to"):
		var d := 0.0
		while d < 5.0:
			var q := from - f * d
			if not P.map.walkable(floori(q.x), floori(q.y)):
				break
			d += 0.1
		p["back_to"] = clampf(d - 60.0 * 1.12 / 39.19, 0.0, 3.0) if d < 5.0 else 0.0
		p["aside"] = _aside(P, from - f * float(p["back_to"])) if f.x + f.y > 0.0 else 0.0
	var k := clampf((t - 0.05) / 0.8, 0.0, 1.0)
	var side := Vector2(0.5, -0.5) * float(p["aside"])
	k = k * k * (3.0 - 2.0 * k)
	if side == Vector2.ZERO:
		return from - f * (float(p["back_to"]) * k + drift(t))
	return from - f * float(p["back_to"]) * k + side * k + side.normalized() * 1.25 * drift(t)


## Whether she falls clear of the rock (then nothing of her is left out).
static func clear(p: Dictionary) -> bool:
	return float(p.get("aside", 0.0)) != 0.0


## How far along the edge (tiles of 64 dots across the screen, to its right; 0: nowhere) she must reel from `at` for her body to have nothing but the drop below it.
static func _aside(P, at: Vector2) -> float:
	var D = load("res://scripts/act1/boss_ground.gd").of(P.map.depth).get("drop")
	if D == null:
		return 0.0
	var o := Iso.to_screen(at.x, at.y)
	for i in range(1, 41):
		for s in [-1.0, 1.0]:
			var far: float = i * 0.25 * s
			var ok := true
			for x in [-72.0, -36.0, 0.0, 36.0, 72.0]:
				for y in range(-40, 440, 16):
					var w := Iso.to_world(o + Vector2(far * 64.0 * 0.5 + x, y)).floor() - Vector2(D["dx0"], D["dy0"])
					if w.x >= 0.0 and w.y >= 0.0 and w.x < D["dw"] and w.y < D["dh"] and int(D["cells"][int(w.y) * int(D["dw"]) + int(w.x)]) != 1:
						ok = false
						break
				if not ok:
					break
			if ok:
				return far
	return 0.0


## THE CAMERA GOES WITH HER over the edge, and comes back to him.
static func fall_lean(P, p: Dictionary, t: float) -> void:
	var h = P.hero
	if h == null or not is_instance_valid(h):
		return
	var want := Vector2.ZERO
	if t > 0.5 and t < GONE - 0.35:
		var at := fall_at(P, p, t)
		var d: Vector2 = Iso.to_screen(at.x, at.y) - h.position
		want = Vector2(clampf(d.x * 0.6, -190.0, 190.0), clampf(d.y * 0.3 + (110.0 if t > 1.0 else 0.0), -60.0, 150.0))
	h.lean = h.lean.lerp(want, 1.0 - exp(-4.0 * P.get_process_delta_time())) if t < FALL - 0.15 else Vector2.ZERO
	h.set_meta("boss_lean", h.lean)


## (torn loose she falls away from the rock, out into the light: tiles)
static func drift(t: float) -> float:
	return 3.4 * clampf((t - TORN) / (GONE - TORN), 0.0, 1.0) ** 0.8 if t < GONE else 0.0


## HER FEATHERS COME UP AFTER HER, out of the drop past its edge, turning over, slower and slower, gone (`t` seconds into her fall; `at` where she went over,
## `f` the way she faced).
static func feathers_up(c: CanvasItem, at: Vector2, f: Vector2, t: float) -> void:
	var edge := Iso.to_screen(at.x - f.x * 1.2, at.y - f.y * 1.2)
	torn(c, edge + Vector2(0, -30), t - TORN, 9, 90.0, 241, Vector2(0, -0.6), 1.0)
	for i in 22:
		var h := GP.hash(i, 1, 243)
		var h2 := GP.hash(i, 2, 243)
		var s := t - TORN - 0.45 - 1.1 * h2
		var k := s / (1.7 + 0.5 * h)
		if k <= 0.0 or k >= 1.0:
			continue
		var out := 1.0 - pow(1.0 - k, 1.8)
		var q := edge + Vector2((h - 0.5) * 230.0 * (0.4 + 0.9 * out) + sin(s * 3.2 + i) * 22.0, 90.0 - (210.0 + 130.0 * h2) * out)
		quill(c, q, sin(s * 2.4 + i) * 1.1 + h * 6.0, 26.0 + 26.0 * h * h2 + 8.0, 7.0 + 5.0 * h, s * 5.0 + i, clampf(minf(k * 6.0, (1.0 - k) * 3.0), 0.0, 1.0))
