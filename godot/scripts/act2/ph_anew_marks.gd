## WHAT THE PHYSICIAN PAINTED ANEW LAYS ON THE FLOOR, SENDS OVER IT AND TAKES (physician_anew.gd PHYSICIAN_ANEW, off): ph_marks.gd hands each of his
## marks here when it is his new figure's. Where each thing is, when, and whom it strikes are ph_marks.gd's and physician.gd's, and read from them.
##   HIS WARNINGS ARE SEWN: a thread round the place that will be struck, and stitch after stitch over it, drawn tight and hot as the blow comes.
##   A blow opens the boards: forked cracks with a lit lip, planks thrown up, dust in ridges with bare floor between, all gone in half a second.
##   HE OPERATES: one hard light on you, and up it, over the whole floor, HIS SHADOW with the fan of steel in its hand.
## Everything is a flat piece with an edge, laid as the floor lies; nothing soft, no ring of dots.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const PH := preload("res://scripts/act2/physician.gd")
const Anew := preload("res://scripts/physician_anew.gd")
const Perils := preload("res://scripts/perils.gd")
const TOOLS := "res://assets/fx/physician_anew_tools.png"

const PINK: Array[Color] = [Color("#4c0c46"), Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0"), Color("#fffbea")]
const HUSH: Array[Color] = [Color("#1a1630"), Color("#322b4c"), Color("#544a70"), Color("#8078a0"), Color("#b8b2cc")]
const WOOD: Array[Color] = [Color("#0a0614"), Color("#241628"), Color("#4c3238"), Color("#7e5a4c"), Color("#b48c6c"), Color("#dcc0a0")]
const PALE := Color("#f4ecd2")
const WARM := Color("#ffe4a6")
const WHITE := Color("#fff8e6")
## (a tool's cell in TOOLS, and how many ways each is turned)
const CELL := 72
const WAYS := 24

static var _tools_tex: Texture2D = null


static func mine(p: Dictionary) -> bool:
	return Anew.PHYSICIAN_ANEW and p.get("fig") != null and (p["fig"].name == Anew.DRAWN or p["fig"].name == Anew.NEXT)


static func _acting(src, id: String) -> bool:
	return src != null and is_instance_valid(src) and not src.dead and src.state == "act" and src.h2 != null and src.h2.act != null \
		and str(src.h2.acts()[src.h2.act["i"]]["id"]) == id


# --- where on the screen ---

static var _O := Vector2.ZERO
static var _F := Vector2(1, 0)
static var _H := 1
static var _face := false


static func _facing(src, hand: int) -> void:
	_O = src.world
	_F = src.face
	_H = hand
	_face = true


## A floor point (`fwd` tiles before him, `left` to his left; or the floor's own x, y after `_face = false`), `z` dots over it.
static func _at(q: Vector2, z := 0.0) -> Vector2:
	var s: Vector2
	if _face:
		s = Iso.to_screen(_O.x + _F.x * q.x + _F.y * _H * q.y, _O.y + _F.y * q.x - _F.x * _H * q.y)
	else:
		s = Iso.to_screen(q.x, q.y)
	return Vector2(roundf(s.x), roundf(s.y - z))


static func _h(i: int, j: int, k: int) -> float:
	return GP.hash(i, j, k)


static func _poly(c: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if pts.size() == 3:
		c.draw_primitive(pts, PackedColorArray([col, col, col]), PackedVector2Array())
	elif Geometry2D.triangulate_polygon(pts).size() > 0:
		c.draw_colored_polygon(pts, col)


## (two triangles: right whichever way round it lies, and with no width too)
static func _quad(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
	var k := PackedColorArray([col, col, col])
	c.draw_primitive(PackedVector2Array([a, b, d]), k, PackedVector2Array())
	c.draw_primitive(PackedVector2Array([a, d, e]), k, PackedVector2Array())


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / maxf(1e-6, b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


# --- the seam ---

static func _circle(m: Vector2, r: float, n: int) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n + 1:
		out.append(m + Vector2.from_angle(i * TAU / n) * r)
	return out


## A SEAM along `line` (floor points): its thread, and a stitch over it every `gap` tiles as far as it is sewn (`k`, 0 to 1); `hot`, 0 to 1: drawn tight
## and burning as the blow comes.
static func _seam(c: CanvasItem, line: PackedVector2Array, k: float, hot: float, seed := 1, gap := 0.3, size := 1.0) -> void:
	if k <= 0.0 or line.size() < 2:
		return
	var L := 0.0
	for i in range(1, line.size()):
		L += line[i].distance_to(line[i - 1])
	var n := int(L / gap)
	var done := 0.0
	var i := 1
	var thread: Color = PINK[2].lerp(PINK[4], hot)
	var body: Color = PINK[3].lerp(PINK[5], hot)
	var prev := Vector2.INF
	for j in n + 1:
		var want := float(j) * L / n
		while i < line.size() - 1 and done + line[i].distance_to(line[i - 1]) < want:
			done += line[i].distance_to(line[i - 1])
			i += 1
		var seg := line[i] - line[i - 1]
		var q := line[i - 1] + seg * clampf((want - done) / maxf(1e-6, seg.length()), 0.0, 1.0)
		var u := float(j) / n
		var s := _at(q)
		if u <= k and prev != Vector2.INF:
			c.draw_line(prev + Vector2(0, 2), s + Vector2(0, 2), PINK[0], 2.0)
			c.draw_line(prev, s, thread, 2.0)
		prev = s
		# (sewn: each stitch thrown over the thread, no two quite alike; tight, they stand square and broad)
		var born := clampf((k - u) * 12.0, 0.0, 1.0)
		if born <= 0.0:
			continue
		var way := seg.normalized()
		var off := way.orthogonal().rotated(0.8 + (_h(j, seed, 11) - 0.5) * lerpf(0.9, 0.3, hot))
		var half := (0.13 + 0.06 * _h(j, seed, 12) + 0.03 * hot) * born * size
		var w := way * (0.028 + 0.016 * hot) * size
		var a := q - off * half
		var b := q + off * half
		_quad(c, _at(a - w) + Vector2(0, 2), _at(b - w * 0.5) + Vector2(0, 2), _at(b + w * 0.5) + Vector2(0, 2), _at(a + w) + Vector2(0, 2), PINK[0])
		_quad(c, _at(a - w), _at(b - w * 0.5), _at(b + w * 0.5), _at(a + w), body)


static func _wash(c: CanvasItem, pts: PackedVector2Array, a: float) -> void:
	var out := PackedVector2Array()
	for q in pts:
		out.append(_at(q))
	if out.size() > 2 and out[0].distance_to(out[out.size() - 1]) < 1.0:
		out.remove_at(out.size() - 1)
	_poly(c, out, Color(PINK[1], a))


# --- the boards opened ---

## A forked crack from `m` along `a`, `long` tiles: its lip lit, its inside dark, its bottom burning while `heat`.
static func _crack(c: CanvasItem, m: Vector2, a: float, long: float, wide: float, seed: int, heat: float, fade: float, fork := true) -> void:
	var n := 6
	var mid := PackedVector2Array()
	var q := m
	var way := a
	for i in n + 1:
		mid.append(q)
		way = a + (_h(i, seed, 21) - 0.5) * 1.1
		q += Vector2.from_angle(way) * long / n
	for pass_ in 3:
		if pass_ == 2 and heat <= 0.02:
			break
		var col: Color = Color(WOOD[3], fade) if pass_ == 0 else (Color(WOOD[0], minf(1.0, fade * 1.4)) if pass_ == 1 else Color(PINK[5 if heat > 0.7 else (4 if heat > 0.4 else 3)], 1.0))
		var k := 1.0 if pass_ < 2 else 0.45 * heat
		for i in n:
			var w0 := wide * (1.0 - float(i) / n) * (0.7 + 0.6 * _h(i, seed, 22)) * k
			var w1 := wide * (1.0 - float(i + 1) / n) * (0.7 + 0.6 * _h(i + 1, seed, 22)) * k
			var o := (mid[i + 1] - mid[i]).normalized().orthogonal()
			var d := Vector2(0, 2) if pass_ == 0 else Vector2.ZERO
			_quad(c, _at(mid[i] - o * w0) + d, _at(mid[i + 1] - o * w1) + d, _at(mid[i + 1] + o * w1) + d, _at(mid[i] + o * w0) + d, col)
	if fork:
		_crack(c, mid[2], a + (0.7 if _h(seed, 3, 23) > 0.5 else -0.7), long * 0.45, wide * 0.55, seed + 50, heat, fade, false)


## Planks and splinters thrown up from `m` and come down again: `s` seconds on.
static func _planks(c: CanvasItem, m: Vector2, s: float, n: int, far: float, high: float, seed: int, over := 0.5) -> void:
	if s < 0.0 or s >= over:
		return
	var u := s / over
	for i in n:
		var a := i * 2.39996 + seed
		var r := far * (0.3 + 0.7 * _h(i, seed, 31)) * (1.0 - pow(1.0 - u, 1.8))
		var z := high * (0.45 + 0.55 * _h(i, seed, 32)) * 4.0 * u * (1.0 - u)
		var P := _at(m + Vector2.from_angle(a) * (r + 0.1), z)
		var big := _h(i, seed, 33)
		var L := 4.0 + 9.0 * big * big
		var W := 2.0 + 2.5 * big
		var spin := a + u * (6.0 + 8.0 * _h(i, seed, 34))
		var turn := cos(u * 11.0 + i)
		var x := Vector2(cos(spin), sin(spin) * 0.7) * L * 0.5
		var y := Vector2(-sin(spin), cos(spin) * 0.7) * W * maxf(0.35, absf(turn)) * 0.5
		var x2 := x * 0.55
		_quad(c, P - x - y + Vector2(0, 2), P + x - y + Vector2(0, 2), P + x2 + y + Vector2(0, 2), P - x + y + Vector2(0, 2), WOOD[1])
		_quad(c, P - x - y, P + x - y, P + x2 + y, P - x + y, WOOD[4 if turn > 0.0 else 2] if i % 4 != 0 else WOOD[5])


## A ridge of dust (or of the Hush) standing on a circle round `m`: a low torn wall in long pieces, its crest uneven and lit, bare floor between them.
static func _ridge(c: CanvasItem, m: Vector2, r: float, high: float, thick: float, seed: int, there: float, tones: Array[Color], gap := 1.0) -> void:
	var n := maxi(7, int(r * TAU / gap))
	const K := 7
	for i in n:
		if _h(i, seed, 41) > there:
			continue
		var a0 := (i + 0.2 * _h(i, seed, 42)) * TAU / n
		var a1 := (i + 0.78 + 0.3 * _h(i, seed, 43)) * TAU / n
		var foot := PackedVector2Array()
		var top := PackedVector2Array()
		var back := PackedVector2Array()
		var tall := high * (0.6 + 0.5 * _h(i, seed, 45)) * (0.5 + 0.5 * there)
		for k in K:
			var u := float(k) / (K - 1)
			var a := lerpf(a0, a1, u)
			var w := sin(u * PI)
			var rr := r + (_h(i * 9 + k, seed, 46) - 0.5) * thick * 0.35 - (1.0 - w) * thick * 0.3
			foot.append(_at(m + Vector2.from_angle(a) * rr))
			back.append(_at(m + Vector2.from_angle(a) * (rr - thick * (0.3 + 0.7 * w))))
			# (it leans over the way it runs)
			top.append(_at(m + Vector2.from_angle(a) * (rr + thick * 0.22 * w), tall * (0.12 + 0.88 * pow(w, 0.6)) * (0.55 + 0.45 * _h(i * 9 + k, seed, 44))))
		for k in K - 1:
			_quad(c, back[k], back[k + 1], foot[k + 1], foot[k], tones[0])
		for k in K - 1:
			_quad(c, foot[k], foot[k + 1], top[k + 1], top[k], tones[1])
			_quad(c, top[k].lerp(foot[k], 0.5), top[k + 1].lerp(foot[k + 1], 0.35), top[k + 1], top[k], tones[2])
			if _h(i * 9 + k, seed, 47) > 0.4:
				_quad(c, top[k] + Vector2(0, 2), top[k + 1] + Vector2(0, 2), top[k + 1], top[k], tones[3])


## A splinter of light on the floor from `a` to `b` (floor points), broad in its first third, its end torn.
static func _blade(c: CanvasItem, a: Vector2, b: Vector2, w: float, col: Color, z0 := 0.0, z1 := 0.0) -> void:
	var o := (b - a).normalized().orthogonal() * w
	var m := a.lerp(b, 0.3)
	var n := a.lerp(b, 0.72)
	_quad(c, _at(a, z0), _at(m + o, lerpf(z0, z1, 0.3)), _at(n + o * 0.45, lerpf(z0, z1, 0.72)), _at(m - o * 0.8, lerpf(z0, z1, 0.3)), col)
	_quad(c, _at(m - o * 0.8, lerpf(z0, z1, 0.3)), _at(n + o * 0.45, lerpf(z0, z1, 0.72)), _at(b, z1), _at(n - o * 0.6, lerpf(z0, z1, 0.72)), col)


# --- on the floor, under the figures ---

static func draw(P, p: Dictionary) -> void:
	var src = p.get("src")
	match str(p["a1"]):
		"physician:rapmark":
			if _acting(src, "physician:rap"):
				_facing(src, src.h2.act["hand"])
				_rap(P, float(src.h2.act["t"]), src.h2.size_of(src, "rap", "r", float(PH.RAP["r"])))
		"physician:drawmark":
			if _acting(src, "physician:draw"):
				_facing(src, src.h2.act["hand"])
				_lane(P, float(src.h2.act["t"]), src.h2.size_of(src, "draw", "to", float(PH.LUNGE["to"])), src.h2.size_of(src, "draw", "half", float(PH.LUNGE["half"])))
		"physician:roundsmark":
			if _acting(src, "physician:rounds"):
				_facing(src, src.h2.act["hand"])
				_rounds(P, float(src.h2.act["t"]))
		"physician:look":
			if _acting(src, "physician:diagnose") and int(src.h2.a1.get("dOn", 0)) == 1:
				_face = false
				_mark(P, P.hero.world, float(src.h2.a1.get("dFill", 0.0)), int(src.h2.a1.get("dLit", 0)) == 1)
		"physician:op":
			_face = false
			_field(P, p)


static func _rap(c: CanvasItem, m: float, star: float) -> void:
	var S := Vector2(PH.RAP["ahead"], PH.RAP["left"])
	var hold0: float = PH.RAP9_HOLD[0]
	var hit := PH.RAP9_HIT
	if m >= hold0 - 0.18 and m < hit:
		var k := _e(hold0 - 0.18, hold0 + 0.12, m)
		var hot := _e(hit - 0.24, hit - 0.04, m)
		var ring := _circle(S, star, 40)
		_wash(c, ring, 0.14 * k + 0.12 * hot)
		_seam(c, PackedVector2Array([Vector2(0.35, S.y), S]), k, hot, 3, 0.26)
		_seam(c, ring, k, hot, 5, 0.34)
	var s := m - hit
	var lie: float = PH.RAP["lie"]
	if s < 0.0 or s > lie:
		return
	var fade := clampf((lie - s) / 0.35, 0.0, 1.0)
	var run := _e(-0.04, 0.06, s)
	for i in 8:
		_crack(c, S, i * TAU / 8.0 + 0.5 * _h(i, 1, 51), star * (0.7 + 0.35 * _h(i, 2, 51)) * run, 0.075 + 0.05 * _h(i, 3, 51), 60 + i, 1.0 - s / 0.22, fade)
	_crack(c, S, PI, 1.5 * run, 0.05, 75, 1.0 - s / 0.2, fade, false)
	if s < 0.42:
		_ridge(c, S, star * (0.35 + 0.7 * _e(0.0, 0.3, s)), 15.0 * (1.0 - s / 0.42) + 2.0, 0.24, 7 + int(s * 30.0), 0.85 - s * 1.9, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]])
	_planks(c, S, s, 13, star * 0.95, 58.0, 4)


static func _lane(c: CanvasItem, m: float, to: float, half: float) -> void:
	var hold0: float = PH.DRAW9_HOLD[0]
	var hit := PH.DRAW9_HIT
	if m >= hold0 - 0.2 and m < hit:
		var k := _e(hold0 - 0.2, hold0 + 0.15, m)
		var hot := _e(hit - 0.24, hit - 0.04, m)
		var tip := 0.42
		var L := lerpf(0.6, to, k)
		_wash(c, PackedVector2Array([Vector2(0.35, half), Vector2(L - tip, half), Vector2(L, 0), Vector2(L - tip, -half), Vector2(0.35, -half)]), 0.14 * k + 0.14 * hot)
		_seam(c, PackedVector2Array([Vector2(0.35, half), Vector2(L - tip, half), Vector2(L, 0.0)]), 1.0, hot, 9)
		_seam(c, PackedVector2Array([Vector2(0.35, -half), Vector2(L - tip, -half), Vector2(L, 0.0)]), 1.0, hot, 13)
	var s := m - hit
	var end := float(PH.LUNGE["to"])
	# THE NEEDLE: the quill's point goes on without the quill, one long splinter and two thin ones, to the lane's end; torn from its root out
	if s >= -1.0 / 30.0 and s < 0.17:
		var out := clampf((s + 2.0 / 30.0) / (2.0 / 30.0), 0.0, 1.0)
		var gone := clampf(s / 0.17, 0.0, 1.0)
		var a := Vector2(lerpf(1.5, end * 0.9, gone * gone), 0.0)
		var b := Vector2(lerpf(2.4, end, out), 0.0)
		var thin := 1.0 - 0.75 * gone
		_blade(c, a + Vector2(0.1, 0.16), b - Vector2(0.55, 0.1), 0.05 * thin, PINK[2], 30.0, 14.0)
		_blade(c, a + Vector2(0.2, -0.17), b - Vector2(0.35, -0.12), 0.05 * thin, PINK[2], 30.0, 14.0)
		_blade(c, a, b, 0.13 * thin, PINK[3], 34.0, 16.0)
		_blade(c, a + Vector2(0.05, 0.0), b - Vector2(0.1, 0.0), 0.07 * thin, PINK[5], 34.0, 16.0)
		if gone < 0.5:
			_blade(c, a + Vector2(0.2, 0.0), b, 0.03, PINK[6], 34.0, 16.0)
		# (the boards under it split along the way)
	if s >= 0.0 and s < 0.7:
		_crack(c, Vector2(1.9, 0), 0.0, (end - 1.9) * _e(-0.04, 0.05, s), 0.06, 91, 1.0 - s / 0.25, clampf((0.7 - s) / 0.3, 0.0, 1.0))
		_ridge(c, Vector2(end - 0.1, 0), 0.25 + 0.5 * _e(0.0, 0.25, s), 12.0 * (1.0 - s / 0.4), 0.18, 23 + int(s * 30.0), 0.8 - s * 2.4, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]], 0.55)
	# THE WORD DRAWN UP to him: torn letters of light hauled along the lane, faster as they near the quill
	var f0: float = PH.DRAW9["fill"][0]
	var f1: float = PH.DRAW9["fill"][1]
	if m > f0 - 0.08 and m < f1:
		var u := (m - f0 + 0.08) / (f1 - f0 + 0.08)
		for i in 9:
			var v := u * 1.9 - i * 0.1
			if v <= 0.0 or v >= 1.0:
				continue
			var q := Vector2(lerpf(end, 2.5, v * v), (_h(i, 4, 61) - 0.5) * 0.5 * (1.0 - v))
			var P := _at(q, lerpf(10.0, 38.0, v))
			var sp := v * 9.0 + i * 1.7
			var x := Vector2(cos(sp), sin(sp)) * (6.0 - 3.0 * v)
			var y := Vector2(-x.y, x.x) * 0.45
			var col: Color = PINK[3 if v < 0.4 else (4 if v < 0.75 else 6)]
			_quad(c, P - x - y, P + x - y, P + x * 0.6 + y, P - x * 0.8 + y, col)
			if i % 2 == 0:
				_quad(c, P - x * 0.2 - y * 2.6, P + x * 0.25 - y * 2.6, P + x * 0.25, P - x * 0.2, col)


static func _rounds(c: CanvasItem, m: float) -> void:
	var S := Vector2(PH.RINGS["ahead"], PH.RINGS["left"])
	var hits: Array = PH.ROUNDS9_HITS
	var reach: float = PH.RINGS["reach"]
	if m >= float(PH.ROUNDS9_HOLD[0]) - 0.2 and m < float(hits[2]):
		var next := 0
		while next < 2 and m >= float(hits[next]):
			next += 1
		_seam(c, _circle(S, reach, 72), _e(float(PH.ROUNDS9_HOLD[0]) - 0.2, float(PH.ROUNDS9_HOLD[0]) + 0.25, m), _e(float(hits[next]) - 0.24, float(hits[next]) - 0.04, m), 17, 0.62, 1.7)
	for i in 3:
		var s := m - float(hits[i])
		if s >= 0.0 and s < 0.5:
			for j in 6:
				_crack(c, S, j * TAU / 6.0 + _h(j, i, 71), (0.75 + 0.2 * i) * _e(-0.04, 0.05, s), 0.05, 80 + j + i * 7, 1.0 - s / 0.18, clampf((0.5 - s) / 0.25, 0.0, 1.0), false)
			_planks(c, S, s, 5 + 2 * i, 0.8, 34.0, 8 + i, 0.4)
		var r := PH.ring_at(i, m)
		if r < 0.0:
			continue
		# THE HUSH ROLLS OUT: silence stands up in the dust as a sound would, one tall ridge where it strikes, two low ones after it, bare floor between
		var q := s / float(PH.RINGS["out"])
		var fr := int(s * 15.0)
		var tones: Array[Color] = [HUSH[0], HUSH[1], HUSH[3], HUSH[4]]
		_ridge(c, S, r, 24.0 - 8.0 * q, 0.34, 100 + i * 10 + fr % 3, 0.96 - 0.5 * q * q, tones, 1.15)
		if r > 1.3:
			_ridge(c, S, r - 0.7, 11.0 - 4.0 * q, 0.22, 140 + i * 10 + fr % 3, 0.75 - 0.5 * q, [HUSH[0], HUSH[1], HUSH[2], HUSH[2]], 0.9)
		if r > 2.2:
			_ridge(c, S, r - 1.35, 6.0, 0.16, 170 + i * 10 + fr % 3, 0.55 - 0.5 * q, [HUSH[0], HUSH[0], HUSH[1], HUSH[2]], 0.8)


## THE MARK, sewn round the hero as his look finds him: a stitch for every bit of it that is full; the thread of the rest lying loose.
static func _mark(c: CanvasItem, at: Vector2, fill: float, lit: bool) -> void:
	var R: float = PH.BEAM["ring"]
	var ring := _circle(at, R, 32)
	var loose: Color = PALE if lit else HUSH[3]
	var prev := _at(ring[0])
	for i in range(1, ring.size()):
		var s := _at(ring[i])
		c.draw_line(prev + Vector2(0, 2), s + Vector2(0, 2), HUSH[0], 2.0)
		c.draw_line(prev, s, loose, 2.0)
		prev = s
	_wash(c, ring, 0.1 + 0.2 * fill)
	# (from behind him round)
	var turned := PackedVector2Array()
	for i in 33:
		turned.append(at + Vector2.from_angle(-PI * 0.75 + i * TAU / 32.0) * R)
	_seam(c, turned, fill, _e(0.65, 1.0, fill), 19, 0.24, 1.35)


## THE FIELD: its seam round the place and the two long cuts he means to make, sewn before they are cut; at the strike they open.
static func _field(P, p: Dictionary) -> void:
	var t: float = float(p["t"]) * float(p.get("r", 1.0))
	var FR: float = float(p.get("fr", PH.FIELD["r"]))
	var m := Vector2(p["x"], p["y"])
	var seed := int(p["c"])
	var a0 := 0.35 + 0.2 * GP.hash(seed, 1, 7941)
	_shadow(P, p, t, FR)
	_lit(P, p, t)
	if t < PH.OP_HIT - 1e-6:
		var k := _e(0.0, 0.35, t)
		var hot := _e(PH.OP_HIT - 0.34, PH.OP_HIT - 0.05, t)
		var ring := _circle(m, FR, 56)
		_wash(P, ring, 0.1 * k + 0.16 * hot)
		_seam(P, ring, k, hot, 21, 0.38, 1.25)
		for j in 2:
			var w := Vector2.from_angle(a0 + j * PI / 2.0) * FR * 0.92
			_seam(P, PackedVector2Array([m - w, m + w]), _e(0.15, 0.6, t), hot, 25 + j, 0.34)
		return
	var s := t - PH.OP_HIT
	var lie: float = PH.FIELD["lie"]
	if s > lie:
		return
	var fade := clampf((lie - s) / 0.5, 0.0, 1.0)
	# (the floor white under the light for two frames, torn at its edge)
	if s < 0.075:
		var pts := PackedVector2Array()
		for i in 34:
			pts.append(_at(m + Vector2.from_angle(i * TAU / 34.0) * FR * (0.78 + 0.24 * _h(i, seed, 81))))
		_poly(P, pts, WHITE if s < 0.04 else WARM)
	for j in 4:
		_crack(P, m, a0 + j * PI / 2.0, FR * 1.02, 0.15, 30 + j, 1.0 - s / 0.75, fade)
	for j in 5:
		_crack(P, m, a0 + 0.5 + j * TAU / 5.0, FR * (0.4 + 0.2 * _h(j, 3, 82)), 0.07, 40 + j, 1.0 - s / 0.35, fade, false)
	_planks(P, m, s, 18, FR * 0.9, 84.0, 12, 0.62)
	if s < 0.45:
		_ridge(P, m, FR * (0.4 + 0.75 * _e(0.0, 0.35, s)), 22.0 * (1.0 - s / 0.45) + 2.0, 0.3, 200 + int(s * 30.0), 0.9 - s * 1.9, [WOOD[1], WOOD[2], WOOD[3], WOOD[4]])


# --- his shadow ---

const SHADOW := """shader_type canvas_item;
render_mode unshaded;
uniform float a = 0.0;
void fragment() { COLOR = vec4(0.035, 0.012, 0.075, step(0.002, texture(TEXTURE, UV).r) * a); }"""


## HIS SHADOW, the fan of steel in its hand, thrown from his feet up the light and over you and past you before he strikes: his own picture of that
## moment laid down on the floor, as long as the way to you asks.
static func _shadow(P, p: Dictionary, t: float, FR: float) -> void:
	var s = p.get("shade")
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		var sh := Shader.new()
		sh.code = SHADOW
		var mat := ShaderMaterial.new()
		mat.shader = sh
		mat.set_meta("looks_up", true)
		s.material = mat
		P.add_child(s)
		p["shade"] = s
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	var src = p.get("src")
	var end := PH.OP_HIT + 0.5
	s.visible = src != null and is_instance_valid(src) and not src.dead and src._list == "operate" and t < end and t > 0.05
	if not s.visible:
		return
	# (as the light sees him: from before, his hat, his wings, the lens and the fan)
	var f: Dictionary = src.art.frame(1.0, 1.0, "operate", clampi(floori(t * 30.0 + 1e-6), 0, 47))
	s.texture = f["tex"]
	s.offset = f["offset"]
	var at := Iso.to_screen(src.world.x, src.world.y)
	var mid := Iso.to_screen(float(p["x"]), float(p["y"]))
	var v := (mid - at) * Vector2(1, 2)
	var far := v.length()
	var u := v / far if far > 8.0 else Vector2(1, 1).normalized()
	# (its hand over you: the fan is half as high again as he is; and past you as he strikes)
	var reach := maxf(far + 40.0, 150.0) + FR * 30.0 * _e(PH.OP_STRIKE[0], PH.OP_HIT, t)
	var k := reach / 128.0 * _e(0.05, 0.42, t)
	var side := Vector2(-u.y, u.x)
	if side.x < 0.0:
		side = -side
	side = (side + Vector2(0.3, 0.0)).normalized() * clampf(1.0 + k * 0.55, 1.3, 2.3)
	s.transform = Transform2D(Vector2(side.x, side.y * 0.5), -Vector2(u.x, u.y * 0.5) * k, at)
	s.material.set_shader_parameter("a", 0.86 * _e(0.05, 0.25, t) * (1.0 - _e(PH.OP_HIT + 0.2, end, t)))


## HE HIMSELF IN THE DARK he has made, lit by what falls back on him from his lens: his picture again over the dark, a third down.
static func _lit(P, p: Dictionary, t: float) -> void:
	var s = p.get("again")
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.z_index = 51
		s.material = Anew.ink("res://assets/monsters/%s_ink.png" % Anew.DRAWN)
		P.add_child(s)
		p["again"] = s
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	var src = p.get("src")
	var dark := PH.op_dark(t)
	s.visible = dark > 0.0 and src != null and is_instance_valid(src) and not src.dead
	if not s.visible:
		return
	s.texture = src._sprite.texture
	s.offset = src._sprite.offset
	s.global_position = src._sprite.global_position
	s.scale = src._sprite.scale
	s.modulate = Color(0.74, 0.7, 0.8, dark)


# --- over what stands ---

static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var src = p.get("src")
	match str(p["a1"]):
		"physician:held":
			if src == null or not is_instance_valid(src) or src.dead:
				return
			var s: Vector2 = P._px(src.world)
			_held(c, s.x, s.y - up_of(src), str(p["w"]), float(p["t"]))
		"physician:words":
			_words(P, c, p)


## How high over his floor point the word he holds hangs (game pixels): over his hat, and over the rune stones of what he carries.
static func up_of(src) -> float:
	return Anew.WORD_UP + (16.0 if not src.carries.is_empty() else 0.0)


## (the sign the word's rune has, in finer cells: runes_carved.gd)
static func _glyph(w: String) -> Array:
	var g: Array = preload("res://scripts/runes_carved.gd").cells(w)
	return g if not g.is_empty() else ["..oo..", ".XXXX.", "XX..XX", ".XXXX.", "..oo.."]


## A rune of a word, cut out of light: each piece with its lit edge and its dark one. (x, y) its middle, game pixels; `q` a piece's size, game pixels.
static func _rune(c: CanvasItem, x: float, y: float, rows: Array, q: float, body: Color, heart: Color, a := 1.0, tall := 1.0, part := 0.0, seed := 0) -> void:
	var H := rows.size()
	var W: int = str(rows[0]).length()
	# (fine cells: together as large as seven of the coarse ones, and the edges only where the sign has its own)
	var fine := H > 8
	if fine:
		q *= 7.0 / H
	for r in H:
		var row: String = rows[r]
		for k in W:
			if row[k] == ".":
				continue
			var off := Vector2.ZERO
			var here := a
			if part > 0.0:
				var h := _h(r * 9 + k, seed, 91)
				off = Vector2((_h(r, k, 92) - 0.5) * 16.0, -10.0 - 16.0 * h) * part * part
				here *= clampf(1.6 - part * 1.8 - h * 0.4, 0.0, 1.0)
			var o := Vector2(x + (k - W / 2.0) * q + off.x, y + (r - H / 2.0) * q * tall + off.y) * 2.0
			var z := Vector2(q, q * tall) * 2.0
			if fine:
				# (no seam between them, however large they are drawn)
				z = (o + z).round() - o.round()
			if not fine or r == H - 1 or str(rows[r + 1])[k] == "." or k == W - 1 or row[k + 1] == ".":
				c.draw_rect(Rect2(o.round() + Vector2(1, 2), z.round()), Color(PINK[0], here * 0.9))
			c.draw_rect(Rect2(o.round(), z.round()), Color(heart if row[k] == "o" else body, here))
			if not fine or r == 0 or str(rows[r - 1])[k] == ".":
				c.draw_rect(Rect2(o.round(), Vector2(z.round().x, 1)), Color(PINK[6], here * 0.8))


static func _held(c: CanvasItem, sx: float, sy: float, w: String, t: float) -> void:
	var grow := _e(0.0, 0.25, t)
	var beat := 0.5 + 0.5 * sin(t * 6.0)
	var bob := roundf(sin(t * 2.2) * 1.5)
	# (torn strands of it dragged up toward the hat it was drawn into)
	for i in 5:
		var u := fposmod(t * 0.9 + i * 0.2, 1.0)
		var x := sx * 2.0 + (_h(i, floori(t * 0.9 + i * 0.2), 93) - 0.5) * 22.0
		var y := (sy + bob) * 2.0 + 14.0 + u * 26.0
		var l := 7.0 * (1.0 - u)
		_poly(c, PackedVector2Array([Vector2(x - 1.5, y - l), Vector2(x + 1.5, y - l * 0.6), Vector2(x + 0.5, y + l)]), Color(PINK[2 if u > 0.5 else 3], grow))
	_rune(c, sx, sy + bob, _glyph(w), 2.5 * grow, PINK[3], PINK[5] if beat > 0.5 else PINK[4], grow)


## HIS DEATH: the words he took stand up out of him, one after another, and go: the enemy's pink going out of them.
static func _words(P, c: CanvasItem, p: Dictionary) -> void:
	var all: Array = Perils._fx.get("tables", {}).get("ph", {}).get("glyph", {}).keys()
	if all.is_empty():
		return
	var s: Vector2 = P._px(Vector2(p["x"], p["y"]))
	for i in 7:
		var u := float(p["t"]) - 0.45 - i * 0.27
		if u <= 0.0 or u > 1.8:
			continue
		var x := s.x + (float((i * 3) % 7) - 3.0) * 11.0 + sin(u * 2.4 + i) * 3.0
		var y := s.y - 14.0 - 6.0 * _h(i, 6, 95) - 46.0 * pow(u / 1.7, 0.8)
		var pale := clampf((u - 0.25) / 1.1, 0.0, 1.0)
		_rune(c, x, y, _glyph(str(all[(i * 5 + int(p["c"])) % all.size()])), 2.0 + 0.6 * _h(i, 7, 95), PINK[3].lerp(PALE, pale), PINK[5].lerp(WHITE, pale), 1.0, _e(0.0, 0.22, u), clampf((u - 1.2) / 0.6, 0.0, 1.0), i)


# --- over the dark ---

static func glow(P, c: CanvasItem, p: Dictionary) -> void:
	var src = p.get("src")
	match str(p["a1"]):
		"physician:look":
			if _acting(src, "physician:diagnose") and int(src.h2.a1.get("dOn", 0)) == 1:
				_beam(P, c, src)
		"physician:op":
			_operation(P, c, p)


static func _lens(src, hand: int, move: String, t: float) -> Vector2:
	var L := Anew.lens_at(move, t)
	var f := A1.beside(src.world, src.face, hand, L.x, L.y)
	var s := Iso.to_screen(f.x, f.y)
	return Vector2(s.x, s.y - L.z)


## THE BEAM: the light of his lens over the floor in blades, dark bars between them, each as long as nothing stands in its way.
static func _beam(P, c: CanvasItem, src) -> void:
	var s: Dictionary = src.h2.a1
	var act: Dictionary = src.h2.act
	var on := minf(1.0, (float(act["t"]) - float(PH.DIAG["up"]) + 0.1) / 0.25 + float(s.get("dLook", 0.0)) * 4.0)
	var hand: int = act["hand"]
	var L := PH.lens_spot(src.world, src.face, hand)
	var aim := float(s.get("dAim", 0.0))
	var half: float = PH.BEAM["half"]
	var lens := _lens(src, hand, "diagnose", minf(float(act["t"]), float(PH.DIAG["loop"][1])))
	var L0 := Iso.to_screen(L.x, L.y)
	var lit := int(s.get("dLit", 0)) == 1
	var n := 26
	var look := float(s.get("dLook", 0.0))
	for i in n:
		var a := aim - half + 2.0 * half * i / n
		var b := aim - half + 2.0 * half * (i + 1) / n
		var d := PH.beam_run(src.mgr.map, L, (a + b) / 2.0)
		var A := Iso.to_screen(L.x + cos(a) * d, L.y + sin(a) * d)
		var B := Iso.to_screen(L.x + cos(b) * d, L.y + sin(b) * d)
		var w := _h(i, int(look * 5.0) / 3, 97)
		var k := 0.27 if w > 0.72 else (0.19 if w > 0.34 else 0.07)
		if i == 0 or i == n - 1:
			k = 0.36
		_poly(c, PackedVector2Array([L0, A, B]), Color(WARM, k * on))
	# (through the air to you: two thin blades from the glass)
	var h := Iso.to_screen(P.hero.world.x, P.hero.world.y) - Vector2(0, 16)
	var o := (h - lens).normalized().orthogonal()
	_poly(c, PackedVector2Array([lens - o * 2.0, h + o * 15.0, h - o * 15.0]), Color(PALE, 0.16 * on * (1.0 if lit else 0.35)))
	_poly(c, PackedVector2Array([lens, h + o * 5.0, h - o * 4.0]), Color(WHITE, 0.26 * on * (1.0 if lit else 0.3)))
	_eye(P, c, float(s.get("dFill", 0.0)), lit)


## HIS EYE OPENS over you as he makes up his mind: shut at nothing, wide and burning when the mark is full.
static func _eye(P, c: CanvasItem, fill: float, lit: bool) -> void:
	var m := (Iso.to_screen(P.hero.world.x, P.hero.world.y) - Vector2(0, 94)).round()
	var W := 15.0
	var up := 1.5 + 9.5 * fill
	var dn := 1.5 + 6.5 * fill
	var lid: Color = PINK[4] if lit else HUSH[3]
	var shape := func(k: float) -> PackedVector2Array:
		return PackedVector2Array([m + Vector2(-W, 1) * k, m + Vector2(-W * 0.5, -up * 0.8) * k, m + Vector2(0, -up) * k, m + Vector2(W * 0.55, -up * 0.7) * k, m + Vector2(W, 1) * k, m + Vector2(W * 0.45, dn * 0.8) * k, m + Vector2(0, dn) * k, m + Vector2(-W * 0.5, dn * 0.75) * k])
	var rim: PackedVector2Array = shape.call(1.22)
	_poly(c, rim, PINK[0])
	_poly(c, shape.call(1.0), lid)
	_poly(c, shape.call(0.78), PINK[0] if fill < 0.12 else (PALE if lit else HUSH[4]))
	if fill > 0.12:
		var r := minf(6.0, dn * 0.86)
		c.draw_rect(Rect2(m + Vector2(-r, -r * 0.8), Vector2(r * 2.0, r * 1.7)), PINK[3 if fill < 0.7 else 2])
		c.draw_rect(Rect2(m + Vector2(-r * 0.7, -r), Vector2(r * 1.4, r * 2.0)), PINK[4 if fill < 0.7 else 3])
		c.draw_rect(Rect2(m + Vector2(-2, -r * 0.7), Vector2(4, r * 1.4)), PINK[0])
		c.draw_rect(Rect2(m + Vector2(-4, -r * 0.7), Vector2(2, 2)), WHITE)


## HE OPERATES, over the dark: the light down from his lens in blades; his instruments; the strike.
static func _operation(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = float(p["t"]) * float(p.get("r", 1.0))
	var dark := PH.op_dark(t)
	var src = p.get("src")
	var him: bool = src != null and is_instance_valid(src) and not src.dead
	var hand: int = (src.h2.act["hand"] if (him and src.h2.act != null) else int(p.get("hand", 1)))
	var lens := _lens(src, hand, "operate", minf(t, PH.OP_LONG)) if him else Vector2.INF
	var mid := Iso.to_screen(float(p["x"]), float(p["y"]))
	var FR: float = float(p.get("fr", PH.FIELD["r"]))
	var A := FR * 16.0 * sqrt(2.0) * 2.0
	var B := A / 2.0
	if dark >= 0.5 and lens != Vector2.INF:
		var dv := mid - lens
		var Ln := maxf(1e-6, dv.length())
		var nx := -dv.y / Ln
		var ny := dv.x / Ln
		var k := maxf(1e-6, sqrt(A * A * nx * nx + B * B * ny * ny))
		var e := Vector2((A * A * nx) / k, (B * B * ny) / k)
		var n := 9
		for i in n:
			var w := _h(i, int(t * 6.0), 98)
			_poly(c, PackedVector2Array([lens, mid + e * lerpf(-1.0, 1.0, float(i) / n), mid + e * lerpf(-1.0, 1.0, float(i + 1) / n)]), Color(WHITE, (0.05 + (0.12 if w > 0.6 else 0.03)) * dark))
	var M = load("res://scripts/act2/ph_marks.gd")
	var coat := (Iso.to_screen(src.world.x, src.world.y) if him else mid) - Vector2(0, 74)
	var coat_floor: Vector2 = src.world if him else Vector2(p["x"], p["y"])
	for tl in M._tools(float(p["x"]), float(p["y"]), t, coat, coat_floor, FR, FR * 0.5, FR * 0.56):
		if tl["smear"] != null:
			# (torn sheets of light behind each as it closes)
			var a: Vector2 = tl["smear"][0]
			var b: Vector2 = tl["smear"][1]
			var o := (b - a).normalized().orthogonal()
			var late: bool = t > PH.OP_HIT + 1e-6
			var a2 := a.lerp(b, 0.55 if late else 0.0)
			_poly(c, PackedVector2Array([a2, b + o * 6.0, b - o * 5.0]), PINK[2])
			_poly(c, PackedVector2Array([a2.lerp(b, 0.15), b + o * 3.0, b - o * 3.0]), PINK[4])
			if not late:
				_poly(c, PackedVector2Array([a2.lerp(b, 0.4), b + o * 1.5, b - o * 1.5]), WHITE)
		_tool(c, int(tl["kind"]), tl["P"], tl["dir"])
	var s := t - PH.OP_HIT
	_face = false
	var m := Vector2(p["x"], p["y"])
	if s >= -1e-6 and s < 0.1:
		var k := s / 0.1
		for i in 11:
			var a := i * TAU / 11.0 + _h(i, 1, 99) * 0.4
			var w := Vector2.from_angle(a)
			var long := FR * (0.55 + 0.6 * _h(i, 2, 99))
			_blade(c, m + w * long * 0.5 * k, m + w * long, 0.13 * (1.0 - 0.6 * k), PINK[3 if i % 3 == 0 else 5], 6.0, 26.0 * _h(i, 3, 99))
	if lens != Vector2.INF and s >= -1.0 / 30.0 - 1e-6 and s <= 0.14:
		var o := (mid - lens).normalized().orthogonal() * lerpf(20.0, 4.0, clampf(s / 0.14, 0.0, 1.0))
		_poly(c, PackedVector2Array([lens, mid + o, mid - o]), PINK[4])
		_poly(c, PackedVector2Array([lens, mid + o * 0.55, mid - o * 0.5]), WHITE)
	if t < float(PH.OP_STRIKE[0]):
		_eye(P, c, 1.0, true)


static func _tool(c: CanvasItem, kind: int, at: Vector2, dir: Vector2) -> void:
	if _tools_tex == null:
		_tools_tex = load(TOOLS)
	var k := posmod(roundi(atan2(dir.y, dir.x) / TAU * WAYS), WAYS)
	c.draw_texture_rect_region(_tools_tex, Rect2(at.round() - Vector2(CELL, CELL) / 2.0, Vector2(CELL, CELL)), Rect2(k * CELL, kind * CELL, CELL, CELL))
