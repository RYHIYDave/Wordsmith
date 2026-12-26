## WHAT THE KING PAINTED ANEW LAYS ON THE FLOOR AND SENDS OVER IT (gking_anew.gd GKING_ANEW, off): gk_marks.gd hands each of his marks here when the
## switch is on. Where each thing is, when, how near it strikes and whom are gk_marks.gd's and gking.gd's, and read from them.
##   THE FLOOR IS STONE AND HIS SWORD IS IRON. His warnings are CUT: stroke after stroke of a sword's point round the place that will be struck, no two
##   alike; the joints between the flagstones in it begin to glow as iron does in a forge, and the stones to knock, as the blow comes.
##   His crown's warning is its own shadow, crown-shaped, as wide as it will slam. The Hush's are scratched, four fingers wide.
##   A blow breaks stone: slabs thrown up and tilted, forked cracks with a lit lip, dust off the floor and down from the ceiling, gone in half a second.
## Everything is a flat piece with an edge, laid as the floor lies; nothing soft, no ring of dots.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const KG := preload("res://scripts/act3/gking.gd")
const Anew := preload("res://scripts/gking_anew.gd")
const Fx := preload("res://scripts/act3/gk_anew_fx.gd")

const HOT: Array[Color] = [Color("#4c0c46"), Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0"), Color("#fffbea")]
const STONE: Array[Color] = [Color("#060812"), Color("#111728"), Color("#20283e"), Color("#333e58"), Color("#54627e"), Color("#93a2b8")]
const ASH: Array[Color] = [Color("#1a1526"), Color("#2e2638"), Color("#4a4054"), Color("#746a7a"), Color("#a89ea6"), Color("#d6cccc")]
## (where the blade goes into the stones in the Decree, tiles before him: art/gking_anew_moves.ts DC.hit)
const DRIVEN := 1.9
## (how far behind him the point of his sword is as he runs: the furrow goes up to it)
const POINT := 0.78

static var _tex: Texture2D = null


static func on() -> bool:
	return Anew.GKING_ANEW


static func _acting(src, id: String) -> bool:
	return src != null and is_instance_valid(src) and not src.dead and src.state == "act" and src.h2 != null and src.h2.act != null \
		and str(src.h2.acts()[src.h2.act["i"]]["id"]) == id


static func _at(q: Vector2, z := 0.0) -> Vector2:
	var s: Vector2 = Iso.to_screen(q.x, q.y)
	return Vector2(roundf(s.x), roundf(s.y - z))


static func _h(i: int, j: int, k: int) -> float:
	return GP.hash(i, j, k)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / maxf(1e-6, b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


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


# --- cut in the stones ---

## A STROKE of a sword's point from `a` to `b`: a groove thin at both ends, its far lip lit, its bottom dark and then burning (`hot`, 0 to 1).
static func _stroke(c: CanvasItem, a: Vector2, b: Vector2, wide: float, hot: float, seed: int, shown := 1.0) -> void:
	var w := (b - a).normalized().orthogonal() * wide
	var m := a.lerp(b, 0.3 + 0.35 * _h(seed, 1, 11))
	_quad(c, _at(a) + Vector2(0, 2), _at(m - w) + Vector2(0, 2), _at(b) + Vector2(0, 2), _at(m + w) + Vector2(0, 2), Color(STONE[4], 0.75 * shown))
	_quad(c, _at(a), _at(m - w), _at(b), _at(m + w), Color(STONE[0], shown))
	var g := w * lerpf(0.42, 0.85, hot)
	var col: Color = HOT[2].lerp(HOT[3], minf(1.0, hot * 2.0)) if hot < 0.5 else HOT[3].lerp(HOT[5], hot * 2.0 - 1.0)
	_quad(c, _at(a.lerp(b, 0.06)), _at(m - g), _at(a.lerp(b, 0.95)), _at(m + g), Color(col, shown))
	# (a burr of stone thrown up at its end)
	if _h(seed, 2, 11) > 0.45:
		var q := _at(b + (b - a).normalized() * 0.07)
		c.draw_rect(Rect2(q, Vector2(3, 2)), Color(STONE[4], shown))


## A line of floor points cut round, stroke after stroke, as far as `k` (0 to 1); each stroke runs a little past the next.
static func _score(c: CanvasItem, line: PackedVector2Array, k: float, hot: float, seed: int, long := 0.8, wide := 0.05) -> void:
	if k <= 0.0 or line.size() < 2:
		return
	# (where each stroke goes, worked out once: `_mem`)
	var key := hash([line[0], line[line.size() >> 1], line.size(), seed, 1])
	if not _mem.has(key):
		var L := 0.0
		for i in range(1, line.size()):
			L += line[i].distance_to(line[i - 1])
		var m := maxi(1, roundi(L / long))
		var all: Array = []
		for j in m:
			var u := (j + 0.16 * (_h(j, seed, 12) - 0.5)) / m
			all.append([u, _along(line, L, maxf(0.0, u - 0.10 / m)), _along(line, L, minf(1.0, (j + 1.1) / m))])
		_keep(key, all)
	var strokes: Array = _mem[key]
	var n := strokes.size()
	for j in n:
		var u0: float = strokes[j][0]
		if u0 > k:
			break
		var a: Vector2 = strokes[j][1]
		var b: Vector2 = strokes[j][2]
		var born := clampf((k - u0) * n * 1.4, 0.0, 1.0)
		var o := (b - a).normalized().orthogonal() * (_h(j, seed, 13) - 0.5) * 0.15
		b = a.lerp(b, born) + o
		_stroke(c, a - o, b, wide * (0.75 + 0.6 * _h(j, seed, 14)) * (1.0 + 0.35 * hot), hot, j * 7 + seed)
		if born < 1.0:
			# (the point that cuts it: a spit of sparks)
			for i in 3:
				var s := _at(b, 2.0 + 9.0 * _h(j, i, 15))
				_quad(c, s, s + Vector2(-5 + 4 * i, -4), s + Vector2(-4 + 5 * i, -6), s + Vector2(1, -1), HOT[5])


## What was worked out for a mark that lies still, by its place: the last two dozen.
static var _mem := {}


static func _keep(key: int, what: Array) -> void:
	if _mem.size() > 24:
		_mem.clear()
	_mem[key] = what


static func _along(line: PackedVector2Array, L: float, u: float) -> Vector2:
	var want := u * L
	for i in range(1, line.size()):
		var d := line[i].distance_to(line[i - 1])
		if want <= d or i == line.size() - 1:
			return line[i - 1].lerp(line[i], clampf(want / maxf(1e-6, d), 0.0, 1.0))
		want -= d
	return line[line.size() - 1]


static func _circle(m: Vector2, r: float, n: int, turn := 0.0) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n + 1:
		out.append(m + Vector2.from_angle(turn + i * TAU / n) * r)
	return out


## THE JOINTS of the flagstones inside `region` (floor points), glowing as iron does: dull, red, gold; and a stone here and there knocking in its bed.
static func _joints(c: CanvasItem, region: PackedVector2Array, k: float, hot: float, clock: float) -> void:
	if k <= 0.0:
		return
	var key := hash([region[0], region[region.size() >> 1], region.size(), 2])
	if not _mem.has(key):
		_keep(key, _bed(region))
	var bed: Array = _mem[key]
	_poly(c, bed[0], Color(STONE[0], 0.2 * k + 0.1 * hot))
	var col: Color = Color(HOT[1].lerp(HOT[3], hot), (0.5 + 0.4 * hot) * k)
	var core: Color = Color(HOT[3].lerp(HOT[5], hot), k * _e(0.35, 0.9, hot))
	var most := 0.12 + 0.5 * k
	var dull := PackedVector2Array()
	var bright := PackedVector2Array()
	for q in bed[1]:
		# (not every joint: broken, uneven; the more as it comes)
		if q[0] > most:
			continue
		dull.append(q[1])
		dull.append(q[2])
		if core.a > 0.02 and q[0] < hot:
			bright.append(q[3])
			bright.append(q[4])
	if dull.size() > 1:
		c.draw_multiline(dull, col, 2.0)
	if bright.size() > 1:
		c.draw_multiline(bright, core, 2.0)
	if hot > 0.05:
		for q in bed[2]:
			var h: float = q[1]
			var up := absf(sin(clock * (26.0 + 30.0 * h) + h * 90.0)) * (1.0 + 6.0 * hot) * hot
			_slab(c, q[0], 0.23, up, 0.0, 0.0, 0.8 * hot, false)


## What of the hall's floor is inside `region`: its outline on the screen; the joints in it, each with its own chance and its hot middle; its loose stones.
static func _bed(region: PackedVector2Array) -> Array:
	var lo := region[0]
	var hi := region[0]
	for q in region:
		lo = lo.min(q)
		hi = hi.max(q)
	var dark := PackedVector2Array()
	for q in region:
		dark.append(_at(q))
	if dark[0].distance_to(dark[dark.size() - 1]) < 1.0:
		dark.remove_at(dark.size() - 1)
	var lines: Array = []
	for axis in 2:
		# (the hall's flagstones are half a tile)
		var from := ceilf(lo[axis] * 2.0) / 2.0
		while from <= hi[axis]:
			var a := Vector2(from, lo.y - 1.0) if axis == 0 else Vector2(lo.x - 1.0, from)
			var b := Vector2(from, hi.y + 1.0) if axis == 0 else Vector2(hi.x + 1.0, from)
			for piece in Geometry2D.intersect_polyline_with_polygon(PackedVector2Array([a, b]), region):
				if piece.size() < 2:
					continue
				var n := maxi(1, ceili(piece[0].distance_to(piece[1])))
				for i in n:
					var h := _h(i + roundi(from * 6.0), axis + 5, 16)
					if h > 0.62:
						continue
					var p := piece[0].lerp(piece[1], (i + 0.12 * h) / n)
					var q := piece[0].lerp(piece[1], (i + 0.7 + 0.3 * h) / n)
					lines.append([h, _at(p), _at(q), _at(p.lerp(q, 0.2)), _at(p.lerp(q, 0.75))])
			from += 0.5
	var loose: Array = []
	for x in range(floori(lo.x * 2.0), ceili(hi.x * 2.0)):
		for y in range(floori(lo.y * 2.0), ceili(hi.y * 2.0)):
			var h := _h(x, y, 17)
			var m := Vector2(x + 0.5, y + 0.5) / 2.0
			if h <= 0.17 and Geometry2D.is_point_in_polygon(m, region):
				loose.append([m, h])
	return [dark, lines, loose]


## A FLAGSTONE lifted `z` and tipped (`tx`, `ty`), its worn top, its lit edge, its broken side; `glow`: what burns under it.
static func _slab(c: CanvasItem, m: Vector2, half: float, z: float, tx: float, ty: float, glow: float, whole := true, turn := 0.0) -> void:
	var P: Array[Vector2] = []
	for q in [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]:
		P.append(_at(m + (q as Vector2).rotated(turn) * half, z + q.x * tx + q.y * ty))
	var d := Vector2(0, 5)
	if glow > 0.0:
		_quad(c, _at(m + Vector2(-half, -half)), _at(m + Vector2(half, -half)), _at(m + Vector2(half, half)), _at(m + Vector2(-half, half)), Color(HOT[3], glow * 0.55))
	_quad(c, P[1], P[2], P[2] + d, P[1] + d, STONE[1])
	_quad(c, P[2], P[3], P[3] + d, P[2] + d, STONE[2])
	if whole or z > 1.5:
		_quad(c, P[0], P[1], P[2], P[3], STONE[3])
		_quad(c, P[0].lerp(P[3], 0.5), P[1].lerp(P[2], 0.62), P[2], P[3], STONE[2])
	c.draw_line(P[0], P[3], STONE[5], 2.0)
	c.draw_line(P[0], P[1], STONE[4], 2.0)


## Slabs thrown up round `m` by a blow, `s` seconds on, down again and lying crooked for a moment.
static func _slabs(c: CanvasItem, m: Vector2, s: float, n: int, far: float, high: float, seed: int, over := 0.55) -> void:
	if s < 0.0 or s >= over:
		return
	for i in n:
		var a := i * 2.39996 + seed
		var r := far * (0.35 + 0.65 * _h(i, seed, 31))
		var late := r * 0.035
		var u := clampf((s - late) / (over * (0.55 + 0.35 * _h(i, seed, 32))), 0.0, 1.0)
		if s < late or u >= 1.0:
			continue
		var z := high * (0.4 + 0.6 * _h(i, seed, 33)) * (1.0 - 0.6 * r / maxf(0.1, far)) * 4.0 * u * (1.0 - u)
		var tip := (1.0 - u) * 9.0
		var way := Vector2.from_angle(a)
		_slab(c, m + way * (r + 0.25 * u), 0.16 + 0.3 * _h(i, seed, 34) * _h(i, seed, 36), z, way.x * -tip, way.y * -tip, (1.0 - u) * 0.9 if s < 0.2 else 0.0, true, _h(i, seed, 35) * 1.2)


## A forked crack from `m` along `a`, `long` tiles: its lip lit, its inside dark, its bottom burning while `heat`.
static func _crack(c: CanvasItem, m: Vector2, a: float, long: float, wide: float, seed: int, heat: float, fade: float, fork := true) -> void:
	var n := 6
	var mid := PackedVector2Array()
	var q := m
	for i in n + 1:
		mid.append(q)
		q += Vector2.from_angle(a + (_h(i, seed, 21) - 0.5) * 1.1) * long / n
	for pass_ in 3:
		if pass_ == 2 and heat <= 0.02:
			break
		var col: Color = Color(STONE[4], fade * 0.8) if pass_ == 0 else (Color(STONE[0], minf(1.0, fade * 1.4)) if pass_ == 1 else Color(HOT[5 if heat > 0.7 else (4 if heat > 0.4 else 3)], 1.0))
		var k := 1.0 if pass_ < 2 else 0.5 * heat
		for i in n:
			var w0 := wide * (1.0 - float(i) / n) * (0.7 + 0.6 * _h(i, seed, 22)) * k
			var w1 := wide * (1.0 - float(i + 1) / n) * (0.7 + 0.6 * _h(i + 1, seed, 22)) * k
			var o := (mid[i + 1] - mid[i]).normalized().orthogonal()
			var d := Vector2(0, 2) if pass_ == 0 else Vector2.ZERO
			_quad(c, _at(mid[i] - o * w0) + d, _at(mid[i + 1] - o * w1) + d, _at(mid[i + 1] + o * w1) + d, _at(mid[i] + o * w0) + d, col)
	if fork:
		_crack(c, mid[2], a + (0.7 if _h(seed, 3, 23) > 0.5 else -0.7), long * 0.45, wide * 0.55, seed + 50, heat, fade, false)


## A ridge of dust (or of ash) on a circle round `m`: a low torn wall in long pieces, its crest uneven and lit, bare floor between them.
static func _ridge(c: CanvasItem, m: Vector2, r: float, high: float, thick: float, seed: int, there: float, tones: Array[Color], gap := 1.0, a := 1.0) -> void:
	var n := maxi(7, int(r * TAU / gap))
	const K := 6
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
			var w := sin(u * PI)
			var way := Vector2.from_angle(lerpf(a0, a1, u))
			var rr := r + (_h(i * 9 + k, seed, 46) - 0.5) * thick * 0.35 - (1.0 - w) * thick * 0.3
			foot.append(_at(m + way * rr))
			back.append(_at(m + way * (rr - thick * (0.3 + 0.7 * w))))
			top.append(_at(m + way * (rr + thick * 0.22 * w), tall * (0.12 + 0.88 * pow(w, 0.6)) * (0.55 + 0.45 * _h(i * 9 + k, seed, 44))))
		for k in K - 1:
			_quad(c, back[k], back[k + 1], foot[k + 1], foot[k], Color(tones[0], a))
		for k in K - 1:
			_quad(c, foot[k], foot[k + 1], top[k + 1], top[k], Color(tones[1], a))
			_quad(c, top[k].lerp(foot[k], 0.5), top[k + 1].lerp(foot[k + 1], 0.35), top[k + 1], top[k], Color(tones[2], a))
			if _h(i * 9 + k, seed, 47) > 0.4:
				_quad(c, top[k] + Vector2(0, 2), top[k + 1] + Vector2(0, 2), top[k + 1], top[k], Color(tones[3], a))


## A splinter of light from `a` to `b` on the screen, broad in its first third, its end torn.
static func _shard(c: CanvasItem, a: Vector2, b: Vector2, w: float, col: Color) -> void:
	var o := (b - a).normalized().orthogonal() * w
	_quad(c, a, a.lerp(b, 0.35) + o, b, a.lerp(b, 0.3) - o * 0.8, col)


const DUST: Array[Color] = [Color("#141a2c"), Color("#2e374e"), Color("#5c6882"), Color("#98a4b6")]


# --- on the floor, under the figures ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"gking:warn":
			# (his hall says it itself: gking.gd _make_way)
			if not (KG.Signs.ON and str(p["act_id"]) == "gking:charge"):
				_warn(P, p)
		"gking:sparks":
			_sparks(P, p)
		"gking:decree":
			_driven(P, p)
		"gking:weight":
			_weight(P, p)
		"gking:fog":
			_fog(P, p)
		"gking:faces":
			# (each face's shadow running along the floor under it)
			for f in KG.faces_now(p):
				var w: Vector2 = f["w"]
				var s := _at(w)
				_quad(P, s + Vector2(-13, 0), s + Vector2(-2, -5), s + Vector2(13, 1), s + Vector2(1, 5), Color(STONE[0], 0.5 * (1.0 - _e(0.85, 1.0, f["k"]))))
		"gking:hush":
			if float(p["c"]) == 0.0 and int(p["b"]) == KG.GRABS and int(p["done"]) == 0:
				_scratched(P, p)
	if t < 0.0:
		return


## HIS CHARGE'S LANE, cut in the stones down both its sides and across its end, as wide and as long as he strikes.
static func _warn(P, p: Dictionary) -> void:
	var src = p.get("src")
	if not _acting(src, str(p["act_id"])):
		return
	var t: float = src.h2.act["t"]
	var hit := float(p["hit"])
	if t < float(p["w0"]) or t > hit:
		return
	var k := _e(float(p["w0"]), float(p["w0"]) + 0.34, t)
	var hot := _e(hit - 0.42, hit - 0.05, t)
	for s in p["strips"]:
		var q := func(f: float, l: float) -> Vector2: return A1.beside(src.world, src.face, 1, f, l)
		var a := float(s[0])
		var b := float(s[1])
		var l0 := float(s[2])
		var l1 := float(s[3])
		_lane(P, q, a, b, l0, l1, k, _e(hit - 0.5, hit - 0.06, t))
		_score(P, PackedVector2Array([q.call(a, l0), q.call(b, l0), q.call(b, 0.0)]), k, hot, 3, 1.15, 0.07)
		_score(P, PackedVector2Array([q.call(a, l1), q.call(b, l1), q.call(b, 0.0)]), k, hot, 5, 1.15, 0.07)

## THE LANE'S GREAT SLABS, two across and as long as they are wide, none quite the next: their joints open black in the stones; as the moment nears they
## burn, from his side forward (`fire` 0 to 1), and each slab knocks in its bed as the fire goes under it.
static func _lane(P, q: Callable, a: float, b: float, l0: float, l1: float, k: float, fire: float) -> void:
	if k <= 0.0:
		return
	var n := maxi(2, roundi((b - a) / 1.55))
	var from := a
	var mid := lerpf(l0, l1, 0.5)
	_poly(P, PackedVector2Array([_at(q.call(a, l0)), _at(q.call(b, l0)), _at(q.call(b, l1)), _at(q.call(a, l1))]), Color(STONE[0], 0.3 * k))
	for i in n:
		var to := b if i == n - 1 else a + (b - a) * (i + 1.0) / n + (_h(i, 1, 61) - 0.5) * 0.5
		var born := clampf(k * (n + 2.0) - i, 0.0, 1.0)
		if born <= 0.0:
			break
		# (where the fire is: past this slab, 1; not come to it, 0)
		var f := clampf(fire * (n + 1.5) - i, 0.0, 1.0)
		var m := mid + (_h(i, 2, 61) - 0.5) * 0.34 * absf(l1 - l0)
		var up := 2.0 * born + (5.0 * sin(f * PI) + (1.5 if f >= 1.0 else 0.0)) * (0.6 + 0.8 * _h(i, 3, 61))
		for s in 2:
			var e0 := l0 if s == 0 else m
			var e1 := m if s == 0 else l1
			var g := 0.09
			var sg := signf(e1 - e0)
			var z := up * (1.0 if (i + s) % 2 else 0.45)
			var A := _at(q.call(from + g, e0 + g * sg), z)
			var B := _at(q.call(to - g, e0 + g * sg), z)
			var C := _at(q.call(to - g, e1 - g * sg), z)
			var E := _at(q.call(from + g, e1 - g * sg), z)
			_poly(P, PackedVector2Array([A, B, C, E]), Color(STONE[2].lerp(STONE[3], _h(i, 4 + s, 61)), 0.5 * born))
		# (its joints: the one across at its far end, the one down the middle)
		for w in [[q.call(to, l0), q.call(to, l1)], [q.call(from, m), q.call(to, m)]]:
			if w[0] == q.call(to, l0) and i == n - 1:
				continue
			_joint(P, w[0], w[0].lerp(w[1], born), f, i)
		from = to


## One great joint, black and open; hot, it burns wide, its middle white.
static func _joint(c: CanvasItem, a: Vector2, b: Vector2, f: float, seed: int) -> void:
	var o := (b - a).normalized().orthogonal()
	var n := 4
	for i in n:
		var p := a.lerp(b, float(i) / n)
		var r := a.lerp(b, float(i + 1) / n)
		var j0 := (_h(i, seed, 62) - 0.5) * 0.09 if i > 0 else 0.0
		var j1 := (_h(i + 1, seed, 62) - 0.5) * 0.09 if i < n - 1 else 0.0
		p += o * j0
		r += o * j1
		var w := 0.055
		_quad(c, _at(p - o * w), _at(r - o * w), _at(r + o * w), _at(p + o * w), Color(STONE[0], 0.9))
		if f > 0.02:
			w = 0.05 * minf(1.0, f * 2.0)
			_quad(c, _at(p - o * w), _at(r - o * w), _at(r + o * w), _at(p + o * w), HOT[2].lerp(HOT[4], f))
			if f > 0.5:
				w = 0.022
				_quad(c, _at(p - o * w), _at(r - o * w), _at(r + o * w), _at(p + o * w), HOT[5].lerp(HOT[6], f))


## THE LINE OF SPARKS: the furrow his sword ploughs in the stones as he runs, its bottom running hot; held, it swells; then its sparks tear out of it and burst.
static func _sparks(P, p: Dictionary) -> void:
	var M = load("res://scripts/act3/gk_marks.gd")
	var t: float = p["t"]
	var L := KG.sparks_line(p)
	var way := Vector2(p["fx"], p["fy"])
	var len: float = maxf(0.05, (L[1] - L[0]).dot(way) + float(KG.CHARGE["tail"]) - POINT)
	var o := way.orthogonal()
	var stopped := float(p["d"]) > 0.0
	var tb: float = float(p["d"]) + float(KG.CHARGE["burst"]) if stopped else 1e9
	var since := t - tb
	if since >= float(M.CFX["long"]):
		return
	var held := _e(-0.42, -0.04, since) if since < 0.0 and stopped else 0.0
	var fade := 1.0 if since < 0.0 else 1.0 - _e(0.25, 0.95, since)
	if p.has("lr") and stopped and since < float(KG.CHARGE["pop"][0]) and not KG.Signs.ON:
		# (how near it they will strike: cut round it)
		var lr := float(p["lr"])
		var a: Vector2 = L[0] - way * lr
		var b: Vector2 = L[1] + way * lr
		var k := _e(float(p["d"]), float(p["d"]) + 0.3, t)
		var hot := _e(-0.35, 0.1, since)
		_lane(P, func(f: float, l: float) -> Vector2: return a + way * f + o * l, 0.0, (b - a).dot(way), -lr, lr, k, hot)
		_score(P, PackedVector2Array([a - o * lr, b - o * lr, b + o * lr]), k, hot, 7, 1.15, 0.06)
		_score(P, PackedVector2Array([b + o * lr, a + o * lr, a - o * lr]), k, hot, 9, 1.15, 0.06)
	# the furrow: its two lips thrown up in broken stone, its bottom
	var n := maxi(2, ceili(len / 0.24))
	for i in n:
		var u0 := float(i) / n
		var u1 := float(i + 1) / n
		var q0: Vector2 = L[0] + way * len * u0 + o * (_h(i, 1, 61) - 0.5) * 0.09
		var q1: Vector2 = L[0] + way * len * u1 + o * (_h(i + 1, 1, 61) - 0.5) * 0.09
		var age := (1.0 - u0) * len / float(KG.CHARGE["pace"]) + (maxf(0.0, t - float(p["d"])) if stopped else 0.0)
		var w := 0.1 + 0.05 * _h(i, 2, 61)
		_quad(P, _at(q0 - o * w), _at(q1 - o * w), _at(q1 + o * w), _at(q0 + o * w), Color(STONE[0], fade))
		var heat := maxf(1.0 - age / 0.5, held * (0.75 + 0.25 * sin(t * 40.0 + i * 1.3)))
		var g := w * (0.4 + 0.45 * heat)
		if since < 0.14:
			_quad(P, _at(q0 - o * g), _at(q1 - o * g), _at(q1 + o * g), _at(q0 + o * g), HOT[clampi(2 + int(heat * 4.4), 2, 6)])
		for side in [-1.0, 1.0]:
			var h := _h(i, int(side) + 5, 62)
			if h > 0.4:
				continue
			h *= 2.5
			var m: Vector2 = q0.lerp(q1, h) + o * side * (w + 0.06)
			var z := 3.0 + 6.0 * h
			var g0 := 0.07 + 0.12 * _h(i, int(side) + 5, 64)
			_quad(P, _at(m - way * g0), _at(m + way * g0 * 1.2), _at(m + way * g0 * 0.5 + o * side * 0.05, z), _at(m - way * g0 * 0.7 + o * side * 0.03, z * 0.5), Color(STONE[4 if side < 0.0 else 3], fade))
	var lane := roundf(minf(float(KG.CHARGE["most"]), Vector2(float(p["a"]) - float(p["x"]), float(p["b"]) - float(p["y"])).length()) * 4.0) / 4.0
	var sp: Array = M._charge_sparks(lane)
	var T: float = M.TILE3
	var base := Vector2(p["x"], p["y"])
	var to := func(q: Vector3) -> Vector2: return _at(base + way * q.x / T + way.orthogonal() * q.y / T, q.z)
	if since < 0.0:
		if held > 0.0:
			# (beads of white iron, swelling out of the furrow, shaking)
			for i in sp.size():
				var s: Vector2 = to.call(Vector3(sp[i][0], sp[i][1], 2.0 + 7.0 * held + (_h(i, floori(t * 30.0), 63) - 0.5) * 3.0 * held))
				var r := 2.0 + 4.0 * held * (0.7 + 0.5 * _h(i, 3, 63))
				_quad(P, s + Vector2(-r, 0), s + Vector2(0, -r * 1.2), s + Vector2(r, 0), s + Vector2(0, r), HOT[3])
				_quad(P, s + Vector2(-r * 0.6, -1), s + Vector2(0, -r), s + Vector2(r * 0.6, 0), s + Vector2(0, r * 0.5), HOT[6 if held > 0.6 else 5])
		return
	if since < 0.07:
		for i in 9:
			var q: Vector2 = L[0] + way * len * (i + 0.5) / 9.0
			_shard(P, _at(q), _at(q + o * (0.7 * (1.0 if i % 2 else -1.0)), 34.0 + 40.0 * _h(i, 4, 63)), 5.0, HOT[6 if i % 3 else 4])
	for i in sp.size():
		var k: Array = sp[i]
		var kat: float = k[3]
		if since < kat:
			# (torn out of it: long splinters, white at the head)
			var s: Vector2 = to.call(M._spark_at(k, since))
			var st: Vector2 = to.call(M._spark_at(k, maxf(0.0, since - 0.09)))
			_shard(P, s, st, 3.5, HOT[4])
			_shard(P, s, s.lerp(st, 0.55), 2.2, HOT[6])
			continue
		var u := (since - kat) / float(M.CFX["shards"])
		if u < 1.0:
			# (each bursts: shrapnel every way, cooling)
			var pop: Vector2 = to.call(k[2])
			if u < 0.22:
				var r := 11.0 * (1.0 - u)
				_quad(P, pop + Vector2(-r, 2), pop + Vector2(-2, -r * 0.8), pop + Vector2(r * 0.8, -3), pop + Vector2(1, r * 0.7), HOT[6])
			for j in M.SHARD_N:
				var sa: Vector2 = to.call(M._shard_at(k, i, j, u))
				var sb: Vector2 = to.call(M._shard_at(k, i, j, maxf(0.0, u - 0.3)))
				_shard(P, sa, sb, 2.4 * (1.0 - 0.6 * u), HOT[clampi(6 - floori(u * 5.0) - j % 2, 1, 6)])


## THE DECREE: his sword in the stones: they break open round it, slabs stand up, dust goes out along the floor.
static func _driven(P, p: Dictionary) -> void:
	var s: float = p["t"]
	if s > 2.2:
		return
	var m: Vector2 = Vector2(p["x"], p["y"]) + Vector2(p["fx"], p["fy"]) * DRIVEN
	var fade := 1.0 - _e(1.5, 2.2, s)
	var run := _e(-0.05, 0.08, s)
	# (the floor's own flags jump and settle round the blade: gking.gd _signs; no star of cracks)
	var own: bool = KG.Signs.ON
	for i in 0 if own else 8:
		_crack(P, m, i * TAU / 8.0 + 0.5 * _h(i, 1, 51), (1.7 + 1.5 * _h(i, 2, 51)) * run, 0.1 + 0.05 * _h(i, 3, 51), 60 + i, 1.0 - s / 0.5, fade)
	if not own:
		_slabs(P, m, s, 13, 2.3, 74.0, 4, 0.6)
	if s < 0.5:
		_ridge(P, m, 0.7 + 2.6 * _e(0.0, 0.42, s), 26.0 * (1.0 - s / 0.5) + 2.0, 0.42, 7 + int(s * 30.0), 0.9 - s * 1.6, DUST)


## HIS CROWN'S WEIGHT, on the floor: the crown's own shadow, eight points round it, as wide as it will slam; it follows; it stops, and burns in; and the slam.
static func _weight(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var m := Vector2(p["x"], p["y"])
	var W: Dictionary = KG.WEIGHT_FX
	var r := float(p.get("wr", KG.WEIGHT["r"]))
	var land: float = W["drop"][1]
	if t < land and KG.Signs.ON:
		# (its own shade lies there, and the flags sink: gking.gd _crown_shade)
		return
	if t < land:
		var k := _e(0.05, float(W["fly"]) + 0.1, t)
		var hot := _e(float(W["hold"]) - 0.1, land - 0.06, t)
		var spin := t * 0.55 * (1.0 - hot * 0.5)
		if k <= 0.0:
			return
		# (it burns into the floor only where it has stopped)
		if hot > 0.01:
			_joints(P, _circle(m, r, 32), k * (0.35 + 0.65 * hot), hot, P._clock)
		var n := 8
		for i in n:
			var a0 := spin + i * TAU / n
			var tall := r * (0.42 if i % 2 else 0.3)
			# (its band, and a point of it inward: a shadow with a burning edge)
			for q in 3:
				var b0 := a0 + q * TAU / n / 3.0
				var b1 := a0 + (q + 1) * TAU / n / 3.0
				_quad(P, _at(m + Vector2.from_angle(b0) * r * k), _at(m + Vector2.from_angle(b1) * r * k), _at(m + Vector2.from_angle(b1) * r * 0.88 * k), _at(m + Vector2.from_angle(b0) * r * 0.88 * k), Color(STONE[0], 0.8 * k))
			var mid := a0 + TAU / n * 0.5
			var A := m + Vector2.from_angle(a0 + 0.12) * r * 0.89 * k
			var B := m + Vector2.from_angle(a0 + TAU / n - 0.12) * r * 0.89 * k
			var C := m + Vector2.from_angle(mid) * (r * 0.88 - tall) * k
			_poly(P, PackedVector2Array([_at(A), _at(B), _at(C)]), Color(STONE[0], 0.8 * k))
			var g: Color = HOT[2].lerp(HOT[3], minf(1.0, hot * 2.0)) if hot < 0.5 else HOT[3].lerp(HOT[5], hot * 2.0 - 1.0)
			P.draw_line(_at(A), _at(C), Color(g, k), 2.0)
			P.draw_line(_at(B), _at(C), Color(g, k * 0.8), 2.0)
		_score(P, _circle(m, r * k, 32, spin), 1.0, hot, 21, 1.3, 0.065)
		return
	var s := t - land
	if s > 1.1:
		return
	var fade := 1.0 - _e(0.7, 1.1, s)
	for i in (0 if KG.Signs.ON else 11):
		_crack(P, m, i * TAU / 11.0 + 0.4 * _h(i, 1, 52), r * (0.75 + 0.35 * _h(i, 2, 52)) * _e(-0.04, 0.07, s), 0.12 + 0.05 * _h(i, 3, 52), 80 + i, 1.0 - s / 0.4, fade)
	_slabs(P, m, s, 17, r * 0.98, 88.0, 9, 0.62)
	if s < 0.5:
		_ridge(P, m, r * (0.5 + 0.65 * _e(0.0, 0.35, s)), 30.0 * (1.0 - s / 0.5) + 2.0, 0.44, 13 + int(s * 30.0), 0.95 - s * 1.7, DUST)


## THE HUSH'S FOG: where it will fall, scratched round; then ash lying low, torn banks of it going round one another, bare floor between.
static func _fog(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	var r: float = KG.FOG["r"]
	if t < 0.0:
		var w: float = KG.FOG["warn"]
		var k := _e(-w, -w + 0.35, t)
		var hot := _e(-0.35, -0.03, t)
		_joints(P, _circle(at, r, 28), k * 0.6, hot, P._clock)
		_score(P, _circle(at, r, 28, at.x), k, hot, 31, 0.75, 0.045)
		_score(P, _circle(at, r * 0.93, 28, at.x + 1.0), k, hot, 33, 0.9, 0.03)
		return
	var a := _e(0.0, 0.25, t) * (1.0 - _e(float(p["dur"]) - 1.0, float(p["dur"]), t))
	var g := _e(0.0, 0.35, t)
	# (what lies there: a stain of ash, its edge torn)
	var dark := PackedVector2Array()
	for i in 26:
		dark.append(_at(at + Vector2.from_angle(i * TAU / 26.0) * r * g * (0.8 + 0.2 * _h(i, 2, 72))))
	_poly(P, dark, Color(ASH[0], 0.62 * a))
	# (long low banks of it, one behind another, creeping past each other; the floor between them)
	for i in 9:
		var u := fposmod(_h(i, 3, 72) + P._clock * (0.045 + 0.04 * _h(i, 4, 72)) * (1.0 if i % 2 else -1.0), 1.0)
		var y := (float(i) / 8.0 - 0.5) * 1.66 + 0.1 * (_h(i, 7, 72) - 0.5)
		var half := sqrt(maxf(0.0, 1.0 - y * y))
		var m := _at(at) + Vector2((u - 0.5) * 1.5 * half * r * 45.0, y * r * 22.6) * g
		var L := r * 45.0 * half * (0.34 + 0.3 * _h(i, 5, 72)) * g
		var show := a * smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.82, u)
		if L < 4.0 or show <= 0.02:
			continue
		var tall := 8.0 + 13.0 * _h(i, 6, 72)
		var n := 7
		for k in n:
			var x0 := lerpf(-L, L, float(k) / n)
			var x1 := lerpf(-L, L, float(k + 1) / n)
			var t0 := tall * pow(sin(PI * (0.04 + 0.92 * k / n)), 0.7) * (0.6 + 0.4 * _h(i, k, 73))
			var t1 := tall * pow(sin(PI * (0.04 + 0.92 * (k + 1) / n)), 0.7) * (0.6 + 0.4 * _h(i, k + 1, 73))
			_quad(P, m + Vector2(x0, 2), m + Vector2(x1, 2), m + Vector2(x1 + 3, -t1), m + Vector2(x0 + 3, -t0), Color(ASH[2 if i % 3 else 1], 0.62 * show))
			_quad(P, m + Vector2(x0 + 2, -t0 * 0.55), m + Vector2(x1 + 2, -t1 * 0.7), m + Vector2(x1 + 3, -t1), m + Vector2(x0 + 3, -t0), Color(ASH[3], 0.5 * show))
			if _h(i, k, 74) > 0.72:
				P.draw_line(m + Vector2(x0 + 3, -t0), m + Vector2(x1 + 3, -t1), Color(ASH[4], 0.6 * show), 2.0)


## THE HUSH'S REACH: four long scratches of its fingers down the floor, as wide as its arms catch, running out from it.
static func _scratched(P, p: Dictionary) -> void:
	var d: float = p["d"]
	var warn: float = KG.GRAB["warn"]
	if d > warn:
		return
	var k := _e(0.0, warn * 0.6, d)
	var hot := _e(warn * 0.45, warn, d)
	var w := float(p.get("gr", 0.45))
	var way := Vector2.from_angle(float(p["a"]))
	var o := way.orthogonal()
	var from := Vector2(p["x"], p["y"])
	var far: float = KG.GRAB["reach"]
	_joints(P, PackedVector2Array([from + way * 0.4 - o * w, from + way * far - o * w, from + way * far + o * w, from + way * 0.4 + o * w]), k * 0.5, hot, P._clock)
	for i in 4:
		var l := lerpf(-w, w, i / 3.0)
		var short: float = far - [0.7, 0.15, 0.0, 0.5][i]
		_score(P, PackedVector2Array([from + way * (0.5 + 0.2 * (i % 2)) + o * l, from + way * short + o * l * (1.0 if i in [0, 3] else 0.8)]), k, hot, 51 + i, 1.7, 0.05)


# --- among what stands ---

static func _pics() -> Texture2D:
	if _tex == null:
		_tex = load(Fx.SHEET)
	return _tex


## One of his pictures (gk_anew_fx.gd) among what stands: kept with the mark under `key`, gone with it.
static func _stand(P, p: Dictionary, key: String, pic: Array, at: Vector2, depth: float, high := 0.0, a := 1.0, sunk := 0.0) -> Sprite2D:
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.texture = _pics()
		s.region_enabled = true
		P.stands.add_child(s)
		p[key] = s
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	var scr := Iso.to_screen(at.x, at.y)
	var h := float(pic[3]) - sunk
	s.visible = a > 0.02 and h > 1.0
	s.region_rect = Rect2(pic[0], pic[1], pic[2], h)
	s.position = Vector2(roundf(scr.x), depth * 16.0)
	s.offset = Vector2(-float(pic[4]), roundf(-float(pic[5]) + sunk - high + scr.y - depth * 16.0))
	s.modulate = Color(1, 1, 1, a)
	return s


static func _rest_hidden(p: Dictionary, prefix: String, used: int) -> void:
	for i in range(used, int(p.get(prefix + "n", 0))):
		var s = p.get("%s%d" % [prefix, i])
		if s != null and is_instance_valid(s):
			s.visible = false
	p[prefix + "n"] = maxi(used, int(p.get(prefix + "n", 0)))


static func _side(f: Vector2) -> int:
	# (the four square ways: down right, up right, down left, up left)
	if f.x > 0.5:
		return 0
	if f.y < -0.5:
		return 1
	return 2 if f.y > 0.5 else 3


## Whether it was drawn here (the songbird is as it was).
static func stands(P, p: Dictionary) -> bool:
	if P.stands == null:
		return true
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"gking:weight":
			_crown(P, p, t, at)
		"gking:decree" when p.has("fell"):
			_fallen(P, p, t - float(p["fell"]), at)
		"gking:decree":
			var n := 0
			var f := Vector2(p["fx"], p["fy"])
			var L: Array = Fx.KNIGHT[_side(f)]
			for k in KG.decree_knights(t, p["a"], p["b"]):
				var w := A1.beside(at, f, int(p["hand"]), k["x"], k["y"])
				if not P._kb_open(w):
					continue
				# (each comes up out of the floor where it stands, and goes down into it)
				var up := minf(float(k["up"]), float(k["whole"]))
				var pic: Array = L[posmod(floori(float(k["step"]) * 0.75) + roundi(float(k["y"]) * 2.0), L.size())]
				_stand(P, p, "gk_kn%d" % n, pic, w, w.x + w.y, 0.0, minf(1.0, up * 2.2), (1.0 - up) * float(pic[5]))
				n += 1
			_rest_hidden(p, "gk_kn", n)
		"gking:faces":
			var n := 0
			for f in KG.faces_now(p):
				var w: Vector2 = f["w"]
				var pics: Array = Fx.FACE[int(f["kind"]) % Fx.FACE.size()]
				var left := (w - at).dot(Vector2(1, -1)) < 0.0
				var pic: Array = pics[(1 if left else 0) * 3 + posmod(floori(t * 14.0) + n, 3)]
				# (a face, and two half in the dark behind it, higher and lower: a crowd of them, not a string)
				var back := n % 3
				var s := _stand(P, p, "gk_face%d" % n, pic, w, w.x + w.y + (0.1 if back == 0 else -0.25), float(f["z"]) + [0.0, 17.0, -13.0][back], 1.0 - _e(0.85, 1.0, f["k"]))
				if back != 0:
					s.modulate = Color(0.42, 0.4, 0.58, s.modulate.a)
				n += 1
			_rest_hidden(p, "gk_face", n)
		"gking:hush":
			_hush(P, p)
		"gking:bird":
			return false
	return true


## HE HAS FALLEN, `s` seconds ago: his knights have stopped in their step; from him outward, a row after another, the light goes out of a helm and
## what stood there falls in upon itself, empty armour; it lies, and is gone.
static func _fallen(P, p: Dictionary, s: float, at: Vector2) -> void:
	var F: Dictionary = KG.KNIGHTS_FALL
	var f := Vector2(p["fx"], p["fy"])
	var side := _side(f)
	var src = p.get("src")
	var him: Vector2 = src.world if src != null and is_instance_valid(src) else at
	var n := 0
	var fell := -1
	for k in KG.decree_knights(float(p["fell"]), p["a"], p["b"]):
		var w := A1.beside(at, f, int(p["hand"]), k["x"], k["y"])
		if not P._kb_open(w):
			continue
		var up := minf(float(k["up"]), float(k["whole"]))
		var i: int = posmod(floori(float(k["step"]) * 0.75) + roundi(float(k["y"]) * 2.0), Fx.KNIGHT[side].size())
		var row := floori(w.distance_to(him) / float(F["row"]))
		var out := minf(0.12 + 0.125 * row, float(F["by"]) - float(F["each"]))
		var u := s - out
		var a := minf(1.0, up * 2.2)
		var pic: Array = Fx.KNIGHT[side][i]
		if u < 0.14:
			_stand(P, p, "gk_kn%d" % n, pic, w, w.x + w.y, 0.0, a, (1.0 - up) * float(pic[5]))
			# (the slit gone dark: over the very same picture)
			_stand(P, p, "gk_kd%d" % n, Fx.KNIGHT_OUT[side][i], w, w.x + w.y + 0.02, 0.0, a if u >= 0.0 and up > 0.9 else 0.0)
		else:
			fell = maxi(fell, row)
			var L: Array = Fx.KNIGHT_FALLS[side]
			var gone := clampf((s - float(F["by"]) - float(F["lie"])) / float(F["go"]), 0.0, 1.0)
			# (no two heaps in one line: each goes down a little to its own side)
			var off := Vector2(_h(n, 5, 31) - 0.5, _h(n, 6, 31) - 0.5) * 0.9 * clampf((u - 0.14) / (float(F["each"]) - 0.14), 0.0, 1.0)
			w += off
			_stand(P, p, "gk_kn%d" % n, L[clampi(floori((u - 0.14) / (float(F["each"]) - 0.14) * L.size()), 0, L.size() - 1)], w, w.x + w.y, 0.0, a * (1.0 - gone))
			# (the fallen a tone darker and colder as they lie)
			var lain := clampf((u - float(F["each"])) / 0.5, 0.0, 1.0)
			p["gk_kn%d" % n].modulate = Color(lerpf(1.0, 0.62, lain), lerpf(1.0, 0.66, lain), lerpf(1.0, 0.82, lain), a * (1.0 - gone))
			_stand(P, p, "gk_kd%d" % n, Fx.KNIGHT_OUT[side][i], w, w.x + w.y, 0.0, 0.0)
		n += 1
	_rest_hidden(p, "gk_kn", n)
	# (a row's armour on the stones)
	if fell > int(p.get("fell_row", -1)):
		p["fell_row"] = fell
		P.sfx.play("break_bone" if fell % 2 else "slam", linear_to_db(0.45))


## THE CROWN in the air: off his head, growing as it goes; turning over the hero; shaking; down; on its rim, ringing; home.
static func _crown(P, p: Dictionary, t: float, at: Vector2) -> void:
	var W: Dictionary = KG.WEIGHT_FX
	var head := 150.0
	var up := 118.0
	var z := up
	var big := Fx.CROWN_GROW.size()
	var open := -1
	if t < float(W["fly"]):
		var e := _e(0.0, W["fly"], t)
		z = lerpf(head, up, e) + 34.0 * sin(PI * e)
		big = floori(t / float(W["fly"]) * Fx.CROWN_GROW.size())
	elif t < float(W["hold"]):
		z = up + 4.0 * sin(t * 2.6)
	elif t < float(W["drop"][0]):
		z = up + 16.0 * _e(W["hold"], float(W["hold"]) + 0.25, t) + (_h(floori(t * 30.0), 1, 91) - 0.5) * 5.0
	elif t < float(W["drop"][1]):
		z = lerpf(up + 16.0, 0.0, clampf((t - float(W["drop"][0])) / (float(W["drop"][1]) - float(W["drop"][0])), 0.0, 1.0))
	elif t < float(W["home"][0]):
		# (whole for two pictures: the blow; then it cracks, and its halves spring open and away from the hero, and lie)
		var s := t - float(W["drop"][1])
		z = 0.0
		open = -1 if s < 0.06 else mini(floori((s - 0.06) * 30.0), Fx.CROWN_OPEN.size() - 1)
	else:
		var e := _e(W["home"][0], W["home"][1], t)
		z = lerpf(0.0, head, e) + 60.0 * sin(PI * e)
		# (its halves leap together as it goes home)
		open = Fx.CROWN_OPEN.size() - 1 - floori((t - float(W["home"][0])) * 30.0)
		big = clampi(floori((1.0 - _e(0.45, 1.0, e)) * (Fx.CROWN_GROW.size() + 0.99)), 0, Fx.CROWN_GROW.size())
	var pic: Array
	if open >= 0:
		pic = Fx.CROWN_OPEN[open]
	elif big < Fx.CROWN_GROW.size():
		pic = Fx.CROWN_GROW[big]
	else:
		pic = Fx.CROWN[posmod(floori(t * 6.0), Fx.CROWN.size())]
	# (it sinks as it hangs, before it falls)
	if KG.Signs.ON and t >= float(W["fly"]) and t < float(W["drop"][0]):
		z -= 30.0 * _e(float(W["fly"]), float(W["drop"][0]), t)
	var s := _stand(P, p, "gk_crown", pic, at, at.x + at.y + (2.0 if z > 30.0 else 0.4 if open < 1 else -0.3), z, 1.0 if t < float(W["home"][1]) else 0.0)
	if KG.Signs.ON:
		if not p.has("gk_glint"):
			var g := Node2D.new()
			s.add_child(g)
			p["gk_glint"] = g
			g.draw.connect(func() -> void:
				if g.has_meta("t"):
					_glint(g, g.get_meta("pic"), g.get_meta("t"), s.offset))
		var on: bool = open < 0 and big >= Fx.CROWN_GROW.size() and t < float(W["drop"][1])
		p["gk_glint"].visible = on
		if on:
			p["gk_glint"].set_meta("t", t)
			p["gk_glint"].set_meta("pic", posmod(floori(t * 6.0), Fx.CROWN.size()))
			p["gk_glint"].queue_redraw()


## THE GLINT THAT RUNS ROUND THE CROWN'S RIM, from point to point, the enemy's pink; in the last quarter gold, and every point it has passed stays lit.
static var _tips := {}

static func _tips_of(i: int) -> Array:
	if not _tips.has(i):
		var r: Array = Fx.CROWN[i]
		var im := _pics().get_image()
		if im.is_compressed():
			im.decompress()
		var out: Array = []
		for k in 8:
			# (where a point of a round crown would be, and then the dot of it that stands highest thereabouts)
			var a := deg_to_rad(15.0 * (i + 1) + 45.0 * k)
			var q := Vector2(float(r[4]) + (cos(a) - sin(a)) * 34.0, float(r[5]) - 7.0 + (cos(a) + sin(a)) * 17.0 - (59.0 if k % 2 == 0 else 43.0))
			var best := q
			var high := INF
			for y in range(-13, 14):
				for x in range(-11, 12):
					var d := Vector2i(roundi(q.x) + x, roundi(q.y) + y)
					if d.x < 0 or d.y < 0 or d.x >= int(r[2]) or d.y >= int(r[3]):
						continue
					if im.get_pixel(int(r[0]) + d.x, int(r[1]) + d.y).a > 0.5 and d.y + absf(x) * 0.4 < high:
						high = d.y + absf(x) * 0.4
						best = Vector2(d)
			out.append(best)
		_tips[i] = out
	return _tips[i]


static func _glint(c: CanvasItem, i: int, t: float, off: Vector2) -> void:
	var T: Array = _tips_of(i)
	var land: float = KG.WEIGHT_FX["drop"][1]
	var late := t / land > 0.75
	var on := t * (9.0 if not late else 15.0)
	var head := floori(on)
	var u := on - head
	var col: Color = HOT[5] if late else HOT[3]
	for n in (8 if late else 3):
		# (which point: they go round with the crown, the glint goes on round it)
		var q: Vector2 = (off + T[posmod(head - n, 8)]).round()
		var far := 1.0 - n / (8.0 if late else 3.0)
		c.draw_rect(Rect2(q + Vector2(-2, 0), Vector2(4, 8 if n < 2 else 5)), Color(col, 0.35 + 0.65 * far))
		if n == 0:
			c.draw_rect(Rect2(q + Vector2(-7, 1), Vector2(15, 2)), Color(col, 0.95))
			c.draw_rect(Rect2(q + Vector2(0, -7), Vector2(2, 17)), Color(col, 0.95))
			c.draw_rect(Rect2(q + Vector2(-2, 0), Vector2(5, 5)), HOT[6])
	# (and between them it slides down the one and up the next)
	var a: Vector2 = off + T[posmod(head, 8)]
	var b: Vector2 = off + T[posmod(head + 1, 8)]
	for n in 3:
		var w := clampf(u - n * 0.14, 0.0, 1.0)
		var q := (a.lerp(b, w) + Vector2(0, 30.0 * sin(PI * w))).round()
		c.draw_rect(Rect2(q, Vector2(3, 3) if n == 0 else Vector2(2, 2)), Color(HOT[6] if n == 0 else col, 1.0 - n * 0.3))


## THE HUSH at his side: hanging in the air; hauling its arms back and flinging them; breathing in, and out; wrapped round him; going.
static func _hush(P, p: Dictionary) -> void:
	var art = p.get("hfig")
	if art == null:
		return
	art.keep_ms = Anew.KEEP_MS
	var list := "idle"
	var i := floori(P._clock * 10.0) % 36
	var gone := float(p["c"]) != 0.0
	var b := int(p["b"])
	var d := float(p["d"])
	# (what it was at runs on to its end after the rules are done with it: its breath, its arms coming home)
	var now: float = P._clock
	if not gone and b != KG.STAND:
		p["gk_b"] = b
		p["gk_at"] = now
	var after := now - float(p.get("gk_at", -9.0))
	var was := int(p.get("gk_b", KG.STAND))
	if gone:
		list = "die"
		i = floori(float(p["t"]) * 20.0)
		if i >= art.count(0, "die"):
			var h = p.get("fx_hush")
			if h != null and is_instance_valid(h):
				h.visible = false
			return
	elif b == KG.GRABS:
		list = "attack"
		i = mini(floori(d * 30.0), 33) if int(p["done"]) == 0 else 40
	elif b == KG.FOGS:
		list = "fog"
		i = mini(floori(d * 30.0), 24)
	elif b == KG.SHIELDS and d >= float(KG.SHIELD["wrap"]) * 0.7:
		list = "wrap"
		i = floori(now * 10.0) % 18
	elif b == KG.STAND and was == KG.FOGS and after < 0.76:
		list = "fog"
		i = 25 + floori(after * 30.0)
	elif b == KG.STAND and was == KG.GRABS and after < 0.4:
		list = "attack"
		i = 40 + floori(after * 30.0)
	i = clampi(i, 0, art.count(0, list) - 1)
	var f := Vector2(p["fx"], p["fy"])
	if b == KG.GRABS and not gone:
		f = Vector2.from_angle(float(p["a"]))
	for l in ["idle", "attack", "fog", "wrap"]:
		if not gone:
			art.want(l, art.side_of(f.x, f.y)[0])
	var fr: Dictionary = art.frame(f.x, f.y, list, i)
	var s = p.get("fx_hush")
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.material = Anew.ink()
		P.stands.add_child(s)
		p["fx_hush"] = s
	var over := list == "wrap"
	var at := Vector2(p["x"], p["y"])
	var depth := at.x + at.y + (0.3 if over else 0.0)
	var scr := Iso.to_screen(at.x, at.y)
	var k: float = fr["scale"]
	s.visible = true
	s.texture = fr["tex"]
	s.flip_h = fr["flip"]
	s.scale = Vector2.ONE * k
	s.position = Vector2(scr.x, depth * 16.0)
	s.offset = fr["offset"] + Vector2(0.0, (scr.y - depth * 16.0) / k)
	s.modulate.a = 1.0
	Anew.keep_light(s, p.get("src"), false)


# --- over what stands ---

static func air(P, c: CanvasItem, p: Dictionary) -> void:
	match str(p["a1"]):
		"gking:hush":
			_arms(P, c, p)
		"gking:decree":
			var s: float = p["t"]
			_ceiling(c, Vector2(p["x"], p["y"]) + Vector2(p["fx"], p["fy"]) * DRIVEN, s, 4.2, 15)
		"gking:weight":
			_ceiling(c, Vector2(p["x"], p["y"]), float(p["t"]) - float(KG.WEIGHT_FX["drop"][1]), 4.6, 17)


## Dust shaken out of the ceiling: thin falls of it round the blow, none before a figure's middle; and grit.
static func _ceiling(c: CanvasItem, m: Vector2, s: float, far: float, seed: int) -> void:
	if s < 0.05 or s > 1.5:
		return
	for i in 9:
		var late := 0.06 + 0.35 * _h(i, seed, 101)
		var u := (s - late) / 0.95
		if u <= 0.0 or u >= 1.0:
			continue
		var q := _at(m + Vector2.from_angle(i * 2.4 + seed) * far * (0.45 + 0.55 * _h(i, seed, 102)))
		var top := q.y - 300.0 + 330.0 * u * u
		var low := minf(q.y, q.y - 300.0 + 640.0 * u)
		if top < low:
			var w := 2.0 + 2.5 * _h(i, seed, 103)
			var sway := 5.0 * (_h(i, seed, 104) - 0.5)
			_quad(c, Vector2(q.x + sway - 1.0, top), Vector2(q.x + sway + 1.0, top), Vector2(q.x + w, low), Vector2(q.x - w, low), Color(DUST[3], 0.34 * (1.0 - u)))
			_quad(c, Vector2(q.x + sway * 0.6, lerpf(top, low, 0.35)), Vector2(q.x + sway * 0.6 + 1.0, lerpf(top, low, 0.35)), Vector2(q.x + w * 0.3, low), Vector2(q.x - w * 0.4, low), Color(DUST[3], 0.5 * (1.0 - u)))
		if low >= q.y - 1.0:
			c.draw_rect(Rect2(q + Vector2(-5.0 + 9.0 * _h(i, seed, 105), -4.0 * (1.0 - u)), Vector2(3, 2)), Color(DUST[3], 1.0 - u))


## ITS ARMS shot out down the hall: two long dry branches from its shoulders, a crooked joint in each, long fingers open, and closed on whom they have.
static func _arms(P, c: CanvasItem, p: Dictionary) -> void:
	if float(p["c"]) != 0.0 or int(p["b"]) != KG.GRABS:
		return
	var done := int(p["done"]) != 0
	var out := KG.arms_out(p["d"])
	if not done and out <= 1.25:
		return
	var way := Vector2.from_angle(float(p["a"]))
	var from := Vector2(p["x"], p["y"])
	var tip: Vector2 = P.hero.world if done else from + way * out
	var s0 := _at(from + way * 0.85, 94.0)
	var s1 := _at(tip, 26.0)
	var d := s1 - s0
	var o := d.normalized().orthogonal()
	if o.y > 0.0:
		o = -o
	for side in [1.0, -1.0]:
		var a: Vector2 = s0 + o * 5.0 * side
		var b: Vector2 = s1 + o * 8.0 * side
		var bow: Vector2 = (o * (17.0 + 6.0 * sin(P._clock * 17.0 + side)) + Vector2(0, -8)) * (1.0 if side > 0.0 else 0.35)
		var pts: Array[Vector2] = [a, a.lerp(b, 0.3) + bow * 0.9, a.lerp(b, 0.52) + bow * 0.5, a.lerp(b, 0.8) + bow * 0.55, b]
		var w: Array[float] = [6.0, 4.0, 6.4, 3.6, 4.2]
		for i in 4:
			var n := (pts[i + 1] - pts[i]).normalized().orthogonal()
			if n.y > 0.0:
				n = -n
			_quad(c, pts[i] - n * (w[i] + 1.5), pts[i + 1] - n * (w[i + 1] + 1.5), pts[i + 1] + n * (w[i + 1] + 1.5), pts[i] + n * (w[i] + 1.5), HOT[0])
		for i in 4:
			var n := (pts[i + 1] - pts[i]).normalized().orthogonal()
			if n.y > 0.0:
				n = -n
			var dim := 0 if side > 0.0 else 1
			_quad(c, pts[i] - n * w[i], pts[i + 1] - n * w[i + 1], pts[i + 1] + n * w[i + 1], pts[i] + n * w[i], ASH[2 - dim])
			_quad(c, pts[i] + n * w[i] * 0.1, pts[i + 1] + n * w[i + 1] * 0.2, pts[i + 1] + n * w[i + 1], pts[i] + n * w[i], ASH[4 - dim])
		# (the hand)
		var f: Vector2 = (b - pts[3]).normalized()
		var fo: Vector2 = f.orthogonal()
		for j in 4:
			var sp := (j - 1.5) * 0.36
			var g: Vector2 = f.rotated(sp * (0.35 if done else 1.0))
			var k0: Vector2 = b + fo * (j - 1.5) * 3.4
			var k1: Vector2 = k0 + g * 13.0
			var k2: Vector2 = k1 + g.rotated((-0.9 if j < 2 else 0.9) * (1.0 if done else 0.25)) * 12.0
			_shard(c, k0, k1 + g * 2.0, 3.4, ASH[3])
			_shard(c, k1, k2, 2.8, ASH[4])
