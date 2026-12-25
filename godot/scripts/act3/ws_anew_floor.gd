## THE FLOOR UNDER THE WARPED WORDSMITH PAINTED ANEW (act3/wsboss_anew.gd, its switch; drawn by act3/ws_paint.gd): HIS WARNINGS ARE A SMITH'S. Where a blow will fall
## the stones are SCORED ROUND WITH A CHISEL, and the cut heats as iron does, from dull red to pink to gold, cracks running in from it as the blow nears. Where his
## shock goes through the floor THE FLAGSTONES THEMSELVES HEAVE, one after another. Every edge is where today's is (garden_warn.gd's shapes and numbers).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const HEAT := [Color("#5a1238"), Color("#b01c5c"), Color("#ff4f8a"), Color("#ff9a70"), Color("#ffd890"), Color("#fff6d0")]


## THE LAST HALL PAINTED ANEW moves its own flags (last_hall.gd): it is there, and what is asked of it this picture. Everything in tiles from the hall's middle.
static var hall = null
static var asked := -99
static var lists := {"waves": [], "bowls": [], "seams": [], "seams2": [], "tiles": [], "signs": [], "signs2": []}
## THE SIGNS (last_hall.gd SIGNS): where a blow of his will fall, all of that place and nothing more. The rot's map and the snow's field are asked apart: [the map, how it lies, how far it has come, how near the
## blow is], [the way it goes and its spared side, where the strip begins, how strongly, how far its tail has gone].
static var rot := []
static var snow := []
## (the colour a joint shines in)
const OF := {"pink": 0.0, "power": 0.0, "fire": 1.0, "frost": 2.0, "lightning": 3.0, "poison": 4.0, "ash": 10.0, "rime": 11.0}
const FLAGS := [[16, 15.5251], [21, 3.5462], [26, 11.3961], [31, 12.5413], [36, 13.8229], [41, 12.7913], [46, 15.1145]]
const MID := Vector2(12, 12)


static func own() -> bool:
	return hall != null and is_instance_valid(hall)


## Whether a place (canvas) is on the round floor, inside its curb.
static func inside(q: Vector2, r := 7.95) -> bool:
	return not own() or Vector2((q.x - 0.0) / 45.25, (q.y - 384.0) / 22.63).length() < r


static func _ask(list: String, v: Vector4) -> void:
	var f := Engine.get_process_frames()
	if f != asked:
		_anew(f)
	lists[list].append(v)


static func _anew(f: int) -> void:
	asked = f
	rot = []
	snow = []
	for k in lists:
		lists[k] = []


## HIS SIGN on the stones, `k` how near the blow is (0 to 1: faint, clear, and in the last quarter burning); `of` whose word.
static func _sign(a: Vector2, zw: Vector2, r: float, k: float, of: String, shape: float) -> void:
	if k <= 0.0 or r <= 0.05 or not own():
		return
	_ask("signs", Vector4(a.x - 12.0, a.y - 12.0, zw.x, zw.y))
	lists["signs2"].append(Vector4(r, minf(k, 1.0), OF[of], shape))


## A round `r` tiles wide about `at`.
static func round_(at: Vector2, r: float, k: float, of := "pink") -> void:
	_sign(at, at - MID, r, k, of, 0.0)


## All that is no further than `r` from the way `a` to `b`, its ends round.
static func way(a: Vector2, b: Vector2, r: float, k: float, of := "pink") -> void:
	_sign(a, b - MID, r, k, of, 0.0)


## A lane from `a` to `b`, `half` to either side, its ends straight.
static func lane(a: Vector2, b: Vector2, half: float, k: float, of := "pink") -> void:
	_sign(a, b - MID, half, k, of, 1.0)


## The piece of a round before him, `half` radians to either side of `f`, and all of it within 1.2 tiles.
static func piece(at: Vector2, f: Vector2, half: float, r: float, k: float, of := "pink") -> void:
	_sign(at, f.normalized() * half, r, k, of, 2.0)


## All between `inner` and `r` tiles from `at`.
static func about(at: Vector2, inner: float, r: float, k: float, of := "pink") -> void:
	_sign(at, Vector2(inner, 0.0), r, k, of, 3.0)


## The edge alone of a place that is SAFE, gold.
static func safe(at: Vector2, r: float, k: float) -> void:
	_sign(at, Vector2.ZERO, r, k, "fire", 4.0)


## Where the rot will heave: `map` (how far from its root each place is, 0 to 1; white none), laid from `at` the way `f`, `x0`, `y0`, `w` its own room in tiles; `u` how far it has come.
static func rotten(map: Texture2D, at: Vector2, f: Vector2, box: Vector4, u: float, k: float) -> void:
	var n := Engine.get_process_frames()
	if n != asked:
		_anew(n)
	rot = [map, Vector4(at.x - 12.0, at.y - 12.0, f.x, f.y), box, Vector2(u, k)]


## THE SNOW'S FIELD, as he picked it (13 Nov 2026): the whole floor in the ground warnings' own pink, all but the strip.
static func snowed(f: Vector2, side: Vector2, edge: float, k: float, tail: float) -> void:
	var n := Engine.get_process_frames()
	if n != asked:
		_anew(n)
	snow = [Vector4(f.x, f.y, side.x, side.y), Vector3(edge, k, tail)]


## The flags jump as a ring `r` tiles out from `at` goes under them; `s` how strongly.
static func wave(at: Vector2, r: float, s: float) -> void:
	if s > 0.03 and r > 0.1:
		_ask("waves", Vector4(at.x - 12.0, at.y - 12.0, r, minf(1.0, s)))


## The flags round a blow, tipped to a shallow bowl `r` wide, its middle broken; `t` seconds since: two seconds later the paving lies whole.
static func bowl(at: Vector2, r: float, t: float, long := 2.0) -> void:
	var k := smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.55, 1.0, t / long)) * (1.0 + 0.35 * exp(-t * 14.0))
	if k > 0.02:
		_ask("bowls", Vector4(at.x - 12.0, at.y - 12.0, r, k))


## The joints shine, `half` to either side of the way from `a` to `b`.
static func seam(a: Vector2, b: Vector2, half: float, k: float, of := "pink") -> void:
	if k > 0.05 and half > 0.05:
		_ask("seams", Vector4(a.x - 12.0, a.y - 12.0, b.x - 12.0, b.y - 12.0))
		lists["seams2"].append(Vector4(half, minf(1.2, k), OF[of], 0.0))


## One flag by itself (the one `at` lies on).
static func tile(at: Vector2, k: float, of: String) -> void:
	if k > 0.03:
		var m := flag(at) - MID
		_ask("tiles", Vector4(m.x, m.y, k, OF[of]))


## The middle of the flag `at` lies on.
static func flag(at: Vector2) -> Vector2:
	var f := at - MID
	var r := f.length()
	if r < 0.85:
		return MID
	var r0 := 0.85
	var w := 0.7
	var n := 8.0
	var off := 0.0
	if r >= 2.3:
		var k := mini(6, floori((r - 2.3) / 0.9))
		r0 = 2.3 + k * 0.9
		w = 0.42 if k == 6 else 0.9
		n = FLAGS[k][0]
		off = FLAGS[k][1]
	elif r >= 1.55:
		r0 = 1.55
		w = 0.75
		n = 12.0
	var c := floorf((f.angle() / TAU + 1.0) * n + off)
	return MID + Vector2.from_angle((c + 0.5 - off) / n * TAU) * (r0 + w * 0.5)


static var _walk: AStar2D = null
## A split from `a` to `b` THAT GOES ALONG THE JOINTS of the paving (canvas points, a dozen dots apart).
static func along(a: Vector2, b: Vector2) -> PackedVector2Array:
	if _walk == null:
		_walk = AStar2D.new()
		# (every ring's edge, with the joints that meet it from either side; and each joint from edge to edge)
		var rings: Array = [[1.55, 12, 0.0]]
		for k in 7:
			rings.append([2.3 + k * 0.9, FLAGS[k][0], FLAGS[k][1]])
		var on: Array = []
		for k in rings.size() + 1:
			on.append([])
		for k in rings.size():
			var n := int(rings[k][1])
			var r0: float = rings[k][0]
			var r1: float = 8.0 if k == rings.size() - 1 else float(rings[k + 1][0])
			for c in n:
				var g := fposmod((c - float(rings[k][2])) / n, 1.0)
				var was := -1
				for z in [[k, r0], [k + 1, r1]]:
					var id := _walk.get_available_point_id()
					_walk.add_point(id, Vector2.from_angle(g * TAU) * float(z[1]))
					on[z[0]].append([g, id])
					if was >= 0:
						_walk.connect_points(was, id)
					was = id
		for L in on:
			L.sort_custom(func(p, q): return p[0] < q[0])
			for i in L.size():
				_walk.connect_points(L[i][1], L[(i + 1) % L.size()][1])
	for id in _walk.get_point_ids():
		var q := _walk.get_point_position(id) + MID
		_walk.set_point_weight_scale(id, 1.0 + 2.5 * Geometry2D.get_closest_point_to_segment(q, a, b).distance_to(q))
	var way := _walk.get_point_path(_walk.get_closest_point(a - MID), _walk.get_closest_point(b - MID))
	var out := PackedVector2Array([_at(a)])
	for i in way.size():
		var q := way[i] + MID
		var p := out[-1]
		var to := _at(q)
		var n := maxi(1, roundi(p.distance_to(to) / 12.0))
		for j in n:
			out.append(p.lerp(to, (j + 1.0) / n))
	return out


## Whether a sign of this picture lies over `q` (its edge `pad` wider), nearer than `k` to its blow: the shader's own sums, for a check's hero who reads them.
static func marked(q: Vector2, pad := 0.3, k := 0.0) -> bool:
	var f := q - MID
	for i in lists["signs"].size():
		var s: Vector4 = lists["signs"][i]
		var z: Vector4 = lists["signs2"][i]
		if z.y < k:
			continue
		var e := f - Vector2(s.x, s.y)
		var b := Vector2(s.z, s.w) - Vector2(s.x, s.y)
		var d := 9.0
		match int(z.w):
			0: d = f.distance_to(Geometry2D.get_closest_point_to_segment(f, Vector2(s.x, s.y), Vector2(s.z, s.w))) - z.x if b.length() > 0.001 else e.length() - z.x
			1:
				var L := maxf(b.length(), 0.001)
				d = maxf(absf(e.cross(b / L)) - z.x, maxf(-e.dot(b / L), e.dot(b / L) - L))
			2: d = maxf(e.length() - z.x, minf(e.length() - 1.2, e.length() * sin(clampf(absf(Vector2(s.z, s.w).angle_to(e)) - Vector2(s.z, s.w).length(), -1.5, 1.5))))
			3: d = maxf(e.length() - z.x, s.z - e.length())
		if d < pad:
			return true
	return not snow.is_empty() and f.dot(Vector2((snow[0] as Vector4).z, (snow[0] as Vector4).w)) < (snow[1] as Vector3).x + pad


static func _at(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


static func _h(a: float, b: float) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


static func _quad(c: CanvasItem, q: PackedVector2Array, col: Color) -> void:
	c.draw_primitive(q, PackedColorArray([col, col, col, col]), PackedVector2Array())


## THE FLOOR SPLIT OPEN from `from` toward `way`, `long` tiles: a jagged cleft with depth, its far lip lit, molten at the bottom; `cool` 0 to 1 as it cools, `a` how
## much of it is still there.
static func cleft(c: CanvasItem, from: Vector2, way: Vector2, long: float, cool: float, a: float) -> void:
	if long < 0.15 or a <= 0.0:
		return
	var n := maxi(2, ceili(long / 0.34))
	var side := way.orthogonal()
	var seed := floorf(way.x * 17.0) + floorf(way.y * 29.0)
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		var w := (0.1 + 0.13 * _h(i, seed + 2.0)) * (1.0 - 0.75 * u) * (0.4 if i == 0 else 1.0)
		var m := from + way * long * u + side * (_h(i, seed) - 0.5) * 0.42 * (0.0 if i == 0 else 1.0)
		L.append(_at(m + side * w))
		R.append(_at(m - side * w))
	var hot := heat(0.95 - 0.8 * cool)
	for i in n:
		_quad(c, PackedVector2Array([L[i], L[i + 1], R[i + 1], R[i]]), Color(0.05, 0.02, 0.07, a))
		var l0 := L[i].lerp(R[i], 0.3) + Vector2(0, 3)
		var l1 := L[i + 1].lerp(R[i + 1], 0.3) + Vector2(0, 3)
		_quad(c, PackedVector2Array([l0, l1, R[i + 1].lerp(L[i + 1], 0.12) + Vector2(0, 1), R[i].lerp(L[i], 0.12) + Vector2(0, 1)]), Color(hot, a * (0.95 - 0.35 * cool)))
		# (a side crack now and then)
		if _h(i, seed + 9.0) < 0.4 and i > 0:
			var o := (L[i] - R[i]).normalized() * (10.0 + 16.0 * _h(i, seed + 4.0)) * (1.0 if _h(i, seed + 6.0) < 0.5 else -1.0)
			var p := L[i].lerp(R[i], 0.5)
			c.draw_line(p, p + o + Vector2(4, 2), Color(0.05, 0.02, 0.07, 0.9 * a), 4.0)
			c.draw_line(p, p + o * 0.8 + Vector2(3, 1), Color(hot, 0.7 * a * (1.0 - cool)), 2.0)
	c.draw_polyline(L if L[0].y < R[0].y else R, Color(0.62, 0.56, 0.72, 0.55 * a), 2.0)


static func heat(k: float) -> Color:
	var v := clampf(k, 0.0, 1.0) * (HEAT.size() - 1)
	var i := mini(int(v), HEAT.size() - 2)
	return HEAT[i].lerp(HEAT[i + 1], v - i)


## THE CUT round `pts` (floor points, in order; `shut`: back to its first): each stroke of the chisel its own, a chip beside it now and then.
static func score(c: CanvasItem, pts: Array, k: float, t: float, shut := true) -> void:
	var way := PackedVector2Array()
	var n := pts.size()
	var seed := floorf(pts[0].x * 3.0) + floorf(pts[0].y * 5.0)
	var j := 0
	for i in (n if shut else n - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % n]
		var m := maxi(1, roundi(a.distance_to(b) / 0.3))
		var side := (b - a).orthogonal().normalized()
		for q in m:
			way.append(_at(a.lerp(b, float(q) / m) + side * (_h(j, seed) - 0.5) * 0.075))
			j += 1
	if shut:
		way.append(way[0])
	else:
		way.append(_at(pts[n - 1]))
	if way.size() < 2:
		return
	var up := minf(1.0, k * 5.0)
	var hot := heat(0.22 + 0.62 * k)
	# (each stroke of the chisel by itself: struck in deep at one end and run out thin at the other, a little off the line of the one before, bare stone between some)
	for i in way.size() - 1:
		var p := way[i]
		var q := way[i + 1]
		var d := q - p
		if d.length_squared() < 1.0:
			continue
		if _h(i, seed + 11.0) < 0.5:
			var w := p
			p = q
			q = w
			d = -d
		var o := d.orthogonal().normalized()
		var slip := o * (_h(i, seed + 13.0) - 0.5) * 7.0
		var wide := 2.4 + 3.2 * _h(i, seed + 15.0)
		p += slip - d * 0.1
		q += slip * -0.4 + d * (0.16 - 0.4 * _h(i, seed + 17.0))
		_quad(c, PackedVector2Array([p + o * (wide + 2.0), q + o * 1.6, q - o * 1.6, p - o * (wide + 2.0)]), Color(0.05, 0.02, 0.09, 0.85 * up))
		_quad(c, PackedVector2Array([p + o * wide * 0.6, q + o * 0.6, q - o * 0.6, p - o * wide * 0.6]), Color(heat(0.1 + 0.62 * k + 0.24 * _h(i, seed + 19.0)), 0.95 * up))
	# (its hottest strokes, wandering along it; the chips it threw)
	var bright := PackedVector2Array()
	var chips := PackedVector2Array()
	for i in way.size() - 1:
		if _h(i, floorf(t * 9.0) + seed) < 0.14 + 0.5 * k * k:
			bright.append(way[i])
			bright.append(way[i + 1])
		if _h(i, seed + 7.0) < 0.3:
			var o := (way[i + 1] - way[i]).orthogonal().normalized() * (4.0 + 7.0 * _h(i, seed + 3.0)) * (1.0 if _h(i, seed + 5.0) < 0.5 else -1.0)
			var p := way[i].lerp(way[i + 1], 0.5) + o
			chips.append(p)
			chips.append(p + Vector2(3.0, 1.0))
	if bright.size() > 1:
		c.draw_multiline(bright, Color(heat(0.6 + 0.4 * k), up), 2.0)
	if chips.size() > 1:
		c.draw_multiline(chips, Color(hot, 0.7 * up), 2.0)


## The ground inside, its heat, and the cracks that run in from the cut toward `mid`.
static func within(c: CanvasItem, pts: Array, mid: Vector2, k: float, cracks: int) -> void:
	var poly := PackedVector2Array()
	for p in pts:
		poly.append(_at(p))
	c.draw_colored_polygon(poly, Color(0.16, 0.02, 0.1, 0.2 + 0.16 * k))
	c.draw_colored_polygon(poly, Color(heat(0.25 + 0.4 * k), 0.05 + 0.13 * k * k))
	var seed := floorf(mid.x * 3.0) + floorf(mid.y * 7.0)
	for i in cracks:
		var from: Vector2 = pts[int(_h(i, seed) * pts.size()) % pts.size()]
		var to := from.lerp(mid, minf(1.0, 0.15 + k) * (0.4 + 0.45 * _h(i, seed + 2.0)))
		var line := PackedVector2Array()
		var side := (to - from).orthogonal() * 0.13
		for q in 6:
			line.append(_at(from.lerp(to, q / 5.0) + side * (_h(i * 7 + q, seed + 4.0) - 0.5) * (0.0 if q == 0 else 1.8)))
		c.draw_polyline(line, Color(0.05, 0.02, 0.09, 0.7), 4.0)
		c.draw_polyline(line, Color(heat(0.15 + 0.6 * k), 0.85), 2.0)


static func strip(c: CanvasItem, at: Vector2, f: Vector2, hand: int, from: float, to: float, left0: float, left1: float, k: float, t: float) -> void:
	if k < 0.0 or k > 1.0:
		return
	var side := Vector2(f.y, -f.x) * float(hand)
	var P: Array = [at + f * from + side * left0, at + f * to + side * left0, at + f * to + side * left1, at + f * from + side * left1]
	within(c, P, at + f * lerpf(from, to, 0.5), k, 3)
	score(c, P, k, t)


static func fan(c: CanvasItem, at: Vector2, f: Vector2, hand: int, b0: float, b1: float, r: float, k: float, t: float) -> void:
	if k < 0.0 or k > 1.0:
		return
	var a := atan2(f.y, f.x)
	var P: Array = []
	var whole := b1 - b0 > TAU - 0.01
	var n := maxi(8, ceili((b1 - b0) * r / 0.3))
	for i in (n if whole else n + 1):
		var b := lerpf(b0, b1, float(i) / n)
		P.append(at + Vector2.from_angle(a - float(hand) * b) * r)
	if not whole:
		P.append(at)
	within(c, P, at if whole else at + f * r * 0.35, k, clampi(roundi(r * 2.2), 3, 10))
	score(c, P, k, t)


## THE FLOOR HEAVED UP in a ring `r` tiles out from `at`: its own flags, each thrown up and dropped, the heat of the blow in the gaps. `s` its strength, dying; `spared`
## (a floor point -> bool) where none is thrown.
static func heave(c: CanvasItem, at: Vector2, r: float, s: float, spared := Callable()) -> void:
	if s <= 0.02 or r < 0.15:
		return
	if own():
		wave(at, r, s)
		return
	var n := clampi(roundi(r * TAU / 0.66), 7, 84)
	var tick := floorf(r / 0.45)
	var hot := PackedVector2Array()
	for i in n:
		var odd := _h(i, tick + n)
		if odd < 0.1:
			continue
		var a0 := TAU * (i + 0.07) / n
		var a1 := TAU * (i + 0.93) / n
		var mid := at + Vector2.from_angle((a0 + a1) * 0.5) * r
		# (no stone heaves where there is no floor: the last hall's floor ends over a drop)
		if mid.distance_to(Vector2(12, 12)) > 8.0:
			continue
		if spared.is_valid() and spared.call(mid):
			continue
		var r0 := r - 0.3 - 0.1 * _h(i, 3.0)
		var r1 := r + 0.14 + 0.12 * _h(i, 5.0)
		var B := PackedVector2Array([_at(at + Vector2.from_angle(a0) * r0), _at(at + Vector2.from_angle(a0) * r1), _at(at + Vector2.from_angle(a1) * r1), _at(at + Vector2.from_angle(a1) * r0)])
		var up := (5.0 + 27.0 * odd * odd) * minf(1.0, s * 1.25)
		var tilt := (_h(i, 9.0) - 0.5) * 15.0 * s
		_quad(c, B, Color(0.04, 0.01, 0.07, minf(1.0, s * 1.6)))
		# (the heat of it, seen down a gap here and there)
		if odd > 0.5:
			hot.append(B[2].lerp(B[1], 0.04))
			hot.append(B[3])
			if odd > 0.8:
				hot.append(B[3])
				hot.append(B[3].lerp(B[0], 0.5))
		var T := PackedVector2Array([B[0] - Vector2(0, up + tilt), B[1] - Vector2(0, up * 0.55 + tilt), B[2] - Vector2(0, up * 0.55 - tilt), B[3] - Vector2(0, up - tilt)])
		# (the last hall's own grey stone)
		var g := 0.34 + 0.14 * _h(i, 12.0)
		var tone := Color(g, g * 1.06, g * 1.1, minf(1.0, s * 1.8))
		# (its thickness: on whichever of its edges look down the screen)
		for e in 4:
			var p := T[e]
			var q := T[(e + 1) % 4]
			if (p.y + q.y) * 0.5 > (T[0].y + T[1].y + T[2].y + T[3].y) * 0.25:
				_quad(c, PackedVector2Array([p, q, q + Vector2(0, 7), p + Vector2(0, 7)]), Color(tone.r * 0.4, tone.g * 0.4, tone.b * 0.42, tone.a))
		_quad(c, T, tone)
		c.draw_line(T[0], T[1] if T[1].x < T[3].x else T[3], Color(0.7, 0.75, 0.77, 0.6 * tone.a), 2.0)
	if hot.size() > 1:
		c.draw_multiline(hot, Color(Color("#9c2212").lerp(Color("#ff8a1e"), s), minf(1.0, s * 1.5)), 4.0)
