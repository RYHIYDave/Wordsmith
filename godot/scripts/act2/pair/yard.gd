## THE BLEACHING YARD PLAYS ALONG (floor 13's hall, the lobster and the crane: duet.gd): lines of washing along its far sides, baskets of linen by them. The washing sways; it streams out in the
## wind of her wings; it shivers before he shoots; he tears it off its lines as he goes through, and the poles snap; everything jumps as he falls out of the sky. What is broken stays broken.
##   The cloth is laid point by point from where it hangs, how far the wind lifts it and the waves that run down it, in the tones the place paints its own linen with
##   (src/art/millrace_anew.ts RAMPS `linen`), one light from the upper left. Nothing of it ever lies over the whole picture.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const T3 := 39.19
const LONG := 4.1
const HIGH := 92.0
const DROP := 74.0
const LINEN: Array[Color] = [Color8(104, 80, 124), Color8(138, 100, 134), Color8(178, 124, 134), Color8(214, 152, 128), Color8(240, 186, 132), Color8(252, 216, 156), Color8(255, 236, 194), Color8(255, 250, 230)]
## (what stands here throws a pale shade: the one dark one on this floor says that something comes down)
const SHADE := Color(0.14, 0.10, 0.28, 0.19)
const WOOD: Array[Color] = [Color("2a203e"), Color("3c2c48"), Color("6c4c4e"), Color("b28662")]

var mgr
var mid := Vector2.ZERO
var lines: Array = []       # {a, b, sheets, posts, whole}
var baskets: Array = []     # _Basket
var clock := 0.0
## (the wind: which way, how strong; what is left of it)
var blow := Vector2.ZERO
var gust := 0.0
var _jolt := 0.0
var _shiver := {}           # line -> how much
var _pools: Node2D = null


static func of(m_, mid_: Vector2):
	var y = load("res://scripts/act2/pair/yard.gd").new()
	y.mgr = m_
	y.mid = mid_
	y._set_up()
	return y


func _free_at(p: Vector2, r := 0.3) -> bool:
	return mgr.clear(p.x, p.y, r)


func _set_up() -> void:
	# (along the far sides, that no washing ever hangs between us and the fight)
	for want in [[Vector2(1.4, -5.5), Vector2(1, 0)], [Vector2(-5.5, 1.4), Vector2(0, 1)], [Vector2(-4.3, -4.3), Vector2(0.7071, -0.7071)]]:
		var u: Vector2 = want[1]
		for in_ in 14:
			var c: Vector2 = mid + (want[0] as Vector2) * (1.0 - in_ * 0.05)
			var a := c - u * LONG / 2.0
			var b := c + u * LONG / 2.0
			if _free_at(a) and _free_at(b) and _free_at(c):
				# (the left end first, as we see it)
				if a.x - a.y > b.x - b.y:
					var s := a
					a = b
					b = s
				_line(a, b)
				break
	# (four baskets, out at the rim)
	for want in [Vector2(4.9, -4.5), Vector2(-6.5, 6.0), Vector2(5.9, 1.7), Vector2(-2.3, -5.7)]:
		for in_ in 8:
			var p: Vector2 = mid + want * (1.0 - in_ * 0.05)
			if _free_at(p, 0.35) and lines.all(func(L): return Geometry2D.get_closest_point_to_segment(p, L["a"], L["b"]).distance_to(p) > 0.7):
				var k := _Basket.new()
				k.yard = self
				k.world = p
				k.seed_ = baskets.size()
				k.place()
				mgr.stands.add_child(k)
				baskets.append(k)
				break
	_pools = _Pools.new()
	_pools.yard = self
	if mgr.main != null and mgr.main.look != null and mgr.main.look.get("flat_layer") != null:
		_pools.finds(mgr.main.look, mid)
		mgr.main.look.flat_layer.add_child(_pools)


func _line(a: Vector2, b: Vector2) -> void:
	var L := {"a": a, "b": b, "sheets": [], "posts": [], "whole": true, "no": lines.size()}
	# (two or three pieces on each, no two lines alike)
	var cut: Array = [[0.03, 0.5, 0.53, 0.97], [0.03, 0.33, 0.37, 0.66, 0.70, 0.97], [0.12, 0.54, 0.58, 0.97]][lines.size() % 3]
	for i in cut.size() / 2:
		var s := _Sheet.new()
		s.yard = self
		s.no = lines.size()
		s.from = a.lerp(b, cut[i * 2])
		s.to = a.lerp(b, cut[i * 2 + 1])
		s.u0 = cut[i * 2]
		s.u1 = cut[i * 2 + 1]
		s.drop = DROP * [1.0, 0.86, 0.94][(i + lines.size()) % 3]
		s.seed_ = lines.size() * 3.7 + i * 1.9
		mgr.stands.add_child(s)
		L["sheets"].append(s)
	for p in [a, b]:
		var post := _Post.new()
		post.world = p
		post.position = Iso.to_screen(p.x, p.y)
		post.to = Iso.to_screen(b.x, b.y) - post.position if p == a else Vector2.ZERO
		mgr.stands.add_child(post)
		L["posts"].append(post)
	lines.append(L)


func gone() -> void:
	for L in lines:
		for x in L["sheets"] + L["posts"]:
			if is_instance_valid(x):
				x.queue_free()
	for k in baskets:
		if is_instance_valid(k):
			k.queue_free()
	lines = []
	baskets = []
	if _pools != null and is_instance_valid(_pools):
		_pools.queue_free()
	_pools = null


func step(dt: float) -> void:
	clock += dt
	gust = move_toward(gust, 0.0, dt * (1.1 if gust > 0.4 else 0.5))
	_jolt = move_toward(_jolt, 0.0, dt * 2.6)
	for k in _shiver.keys():
		_shiver[k] = move_toward(float(_shiver[k]), 0.0, dt * 3.0)
	for L in lines:
		for s in L["sheets"]:
			if is_instance_valid(s):
				s.step(dt)
		for p in L["posts"]:
			if is_instance_valid(p):
				p.step(dt, _jolt)
	for k in baskets:
		if is_instance_valid(k):
			k.step(dt)
	if _pools != null and is_instance_valid(_pools):
		_pools.step()


## The washing line across the far side of the yard, straight across the picture (their entrance hangs one sheet of it otherwise); null if this yard has none.
func far_line() -> Variant:
	for L in lines:
		var d: Vector2 = (L["b"] as Vector2) - (L["a"] as Vector2)
		if absf(d.x + d.y) < 0.5 and L["whole"]:
			return L
	return null


## Whether one who stands at `p` stands behind the washing, as we see it (`wide`: half as broad as it is, dots). Neither of them ever waits there.
func hides(p: Vector2, wide: float) -> bool:
	var f := Iso.to_screen(p.x, p.y)
	for L in lines:
		if not L["whole"]:
			continue
		var a := Iso.to_screen(L["a"].x, L["a"].y)
		var b := Iso.to_screen(L["b"].x, L["b"].y)
		if f.x > a.x - wide and f.x < b.x + wide and f.y < lerpf(a.y, b.y, clampf((f.x - a.x) / maxf(1.0, b.x - a.x), 0.0, 1.0)) + 2.0:
			return true
	return false


## How much of her (0 to 1), standing at `p`, is seen before a hanging sheet: white before cream. She stands there only where nowhere else is better.
func before_a_sheet(p: Vector2) -> float:
	var f := Iso.to_screen(p.x, p.y)
	var her := Rect2(f.x - 34.0, f.y - 152.0, 68.0, 118.0)
	var most := 0.0
	for L in lines:
		if not L["whole"]:
			continue
		for s in L["sheets"]:
			if not is_instance_valid(s):
				continue
			var a := Iso.to_screen(s.from.x, s.from.y)
			var b := Iso.to_screen(s.to.x, s.to.y)
			if f.y < minf(a.y, b.y):
				continue
			var cloth := Rect2(a, Vector2.ZERO).expand(b)
			cloth.position.y -= HIGH
			cloth.size.y += s.drop
			most = maxf(most, her.intersection(cloth).get_area() / her.get_area())
	return most


# --- what the two do to it ---

## Her wings: everything loose streams off along `way`.
func wind(way: Vector2, k: float) -> void:
	blow = way
	gust = maxf(gust, k)


## He is about to shoot along here: the washing over his lane and the baskets in it tremble.
func trembles(o: Vector2, u: Vector2, far: float, half: float, k: float) -> void:
	for L in lines:
		if L["whole"] and _crosses(L, o, u, far, half):
			_shiver[L["no"]] = maxf(float(_shiver.get(L["no"], 0.0)), k)
	for b in baskets:
		if is_instance_valid(b) and b.whole and _in_lane(b.world, o, u, far, half + 0.3):
			b.shaking = k


func shiver(no: int) -> float:
	return float(_shiver.get(no, 0.0))


func _in_lane(p: Vector2, o: Vector2, u: Vector2, far: float, half: float) -> bool:
	var d := p - o
	return d.dot(u) > -0.3 and d.dot(u) < far and absf(d.cross(u)) < half


func _crosses(L: Dictionary, o: Vector2, u: Vector2, far: float, half: float) -> bool:
	for off in [-half, 0.0, half]:
		var a := o + u.orthogonal() * float(off)
		if Geometry2D.segment_intersects_segment(a, a + u * far, L["a"], L["b"]) != null:
			return true
	return false


## How many lines hang whole across such a lane.
func hangs_across(o: Vector2, u: Vector2, far: float, half: float) -> int:
	return lines.filter(func(L): return L["whole"] and _crosses(L, o, u, far, half)).size()


## He goes through: from `p` to `q` this step, `u` his way. What broke, by the name of its sound ("": nothing): a line of washing, a basket.
func through(p: Vector2, q: Vector2, u: Vector2, half: float) -> String:
	var broke := ""
	for L in lines:
		if L["whole"] and _crosses(L, p, u, maxf(0.05, p.distance_to(q)), half):
			_tear(L, u)
			broke = "wash"
	for b in baskets:
		if is_instance_valid(b) and b.whole and _in_lane(b.world, p, u, p.distance_to(q) + 0.2, half + 0.35):
			b.bursts(u)
			broke = "basket" if broke == "" else broke
	return broke


func _tear(L: Dictionary, u: Vector2) -> void:
	L["whole"] = false
	for s in L["sheets"]:
		if is_instance_valid(s):
			s.off(u)
	for p in L["posts"]:
		if is_instance_valid(p):
			p.snaps(u)


## He has come down out of the sky at `p`: every pole jumps; what stands within `r` is broken.
func jumps(p: Vector2, r: float) -> void:
	_jolt = 1.0
	for L in lines:
		if L["whole"] and Geometry2D.get_closest_point_to_segment(p, L["a"], L["b"]).distance_to(p) < r:
			_tear(L, ((L["a"] as Vector2).lerp(L["b"], 0.5) - p).normalized())
	for b in baskets:
		if is_instance_valid(b) and b.whole:
			if b.world.distance_to(p) < r:
				b.bursts((b.world - p).normalized())
			else:
				b.hops()


## She has come down at `p`, beak first: what stands within `r` flies; nothing else is stirred.
func breaks(p: Vector2, r: float) -> void:
	for L in lines:
		if L["whole"] and Geometry2D.get_closest_point_to_segment(p, L["a"], L["b"]).distance_to(p) < r * 0.5:
			_tear(L, ((L["a"] as Vector2).lerp(L["b"], 0.5) - p).normalized())
	for b in baskets:
		if is_instance_valid(b) and b.whole and b.world.distance_to(p) < r:
			b.bursts((b.world - p).normalized())


## NO MORE THAN SO MANY LINES ARE LEFT HANGING: the nearest to `p` come down first, off along `u` (none said: outward, out of the yard). Whether any did.
func leaves(n: int, p: Vector2, u: Vector2) -> bool:
	var still: Array = lines.filter(func(L): return L["whole"])
	still.sort_custom(func(A, B): return Geometry2D.get_closest_point_to_segment(p, A["a"], A["b"]).distance_to(p) < Geometry2D.get_closest_point_to_segment(p, B["a"], B["b"]).distance_to(p))
	var went := false
	while still.size() > n:
		var L: Dictionary = still.pop_front()
		_tear(L, u if u != Vector2.ZERO else ((L["a"] as Vector2).lerp(L["b"], 0.5) - mid).normalized())
		went = true
	return went


## WHO STRIKES IS SEEN: what hangs before one who stands at `p` (`wide`: half as broad, dots), and right behind her who is white (`pale`: cream behind a quarter of her or more), comes down,
## outward. Whether any did.
func uncovers(p: Vector2, wide: float, pale: bool) -> bool:
	var f := Iso.to_screen(p.x, p.y)
	var her := Rect2(f.x - 34.0, f.y - 152.0, 68.0, 118.0)
	var went := false
	for L in lines:
		if not L["whole"]:
			continue
		var a := Iso.to_screen(L["a"].x, L["a"].y)
		var b := Iso.to_screen(L["b"].x, L["b"].y)
		var y := lerpf(a.y, b.y, clampf((f.x - a.x) / maxf(1.0, b.x - a.x), 0.0, 1.0))
		var hangs_before := f.x > a.x - wide and f.x < b.x + wide and f.y < y + 4.0 and f.y > y - HIGH - 6.0
		var cloth := Rect2(a, Vector2.ZERO).expand(b)
		cloth.position.y -= HIGH
		cloth.size.y += DROP
		if hangs_before or pale and her.intersection(cloth).get_area() > 0.25 * her.get_area():
			_tear(L, ((L["a"] as Vector2).lerp(L["b"], 0.5) - mid).normalized())
			went = true
	return went


func jolt() -> float:
	return _jolt


# --- A SHEET -------------------------------------------------------------------------------------------------------------------------------------------------
class _Sheet extends Node2D:
	const NU := 9
	const NV := 6
	var yard
	var no := 0             # (its line's)
	var from := Vector2.ZERO
	var to := Vector2.ZERO
	var u0 := 0.0
	var u1 := 1.0
	var drop := 74.0
	var seed_ := 0.0
	var lifted := 0.0       # how far the wind has it out (0 hanging, 1 flat)
	var flies := false
	var t := 0.0
	var _c := Vector3.ZERO  # (loose: its middle: tiles, dots up)
	var _v := Vector3.ZERO
	var _u := Vector2.ZERO
	var _due := 0.0
	var _pts := PackedVector3Array()

	func off(way: Vector2) -> void:
		if flies:
			return
		flies = true
		t = 0.0
		var m := from.lerp(to, 0.5)
		_c = Vector3(m.x, m.y, 92.0 - drop * 0.5)
		var side: float = 1.0 if fposmod(seed_ * 0.618, 1.0) > 0.5 else -1.0
		_u = way
		var w := way * (5.4 + 2.2 * fposmod(seed_ * 0.37, 1.0)) + way.orthogonal() * side * (1.2 + 1.6 * fposmod(seed_ * 0.71, 1.0))
		_v = Vector3(w.x, w.y, 90.0 + 50.0 * fposmod(seed_ * 0.29, 1.0))

	func step(dt: float) -> void:
		t += dt
		if flies:
			# (linen: it brakes in the air, sinks turning over, lies)
			var drag: float = exp(-dt * 2.4)
			_v = Vector3(_v.x * drag, _v.y * drag, _v.z * drag - 150.0 * dt)
			_c += _v * dt
			if _c.z < 3.0:
				_c.z = 3.0
				_v = Vector3.ZERO
			if t > 3.4:
				queue_free()
				return
		else:
			var a: Vector2 = (to - from).normalized()
			var across := absf(a.cross(yard.blow)) if yard.gust > 0.02 else 0.0
			lifted = lerpf(lifted, clampf(yard.gust * across * 1.15, 0.0, 0.95), clampf(dt * (9.0 if yard.gust > lifted else 2.6), 0.0, 1.0))
		var busy: bool = flies or lifted > 0.05 or yard.jolt() > 0.0 or yard.shiver(no) > 0.05
		_due -= dt
		if _due <= 0.0:
			_due = 1.0 / (30.0 if busy else 10.0)
			_lay()
			queue_redraw()

	func _lay() -> void:
		_pts.resize((NU + 1) * (NV + 1))
		var a := to - from
		var n := Vector2(-a.y, a.x).normalized()
		var clock: float = yard.clock
		if flies:
			var down := clampf(1.0 - (_c.z - 3.0) / 46.0, 0.0, 1.0)
			var turn := (1.0 - down) * 3.0 * sin(t * 2.1 + seed_) + seed_
			var ax := Vector2.from_angle(a.angle() + turn * 0.35)
			var half := a.length() * 0.5 * T3
			for j in NV + 1:
				for i in NU + 1:
					var u := (i / float(NU) - 0.5) * 2.0
					var v := j / float(NV) - 0.5
					# (from hanging to lying: its down turns over to the floor)
					var tip := lerpf(0.0, 1.0, smoothstep(0.0, 1.0, down * 0.7 + clampf(t * 1.4, 0.0, 0.5)))
					var o := ax * (u * half / T3) + _u * (v * drop / T3 * tip)
					var ripple := sin(u * 4.0 - t * 13.0 + seed_) * (11.0 * (1.0 - down) + 1.6) + sin(v * 7.0 + u * 2.0 - t * 9.0) * (8.0 * (1.0 - down) + 1.2)
					_pts[j * (NU + 1) + i] = Vector3(_c.x + o.x, _c.y + o.y, maxf(0.6, _c.z - v * drop * (1.0 - tip) + ripple * (1.0 if down < 1.0 else 0.6) + (2.4 if down >= 1.0 else 0.0)))
			position = Vector2(0.0, (_c.x + _c.y) * 16.0)
			return
		var shiver: float = yard.shiver(no)
		var jump: float = yard.jolt() * absf(sin(clock * 26.0 + seed_)) * 14.0
		var way: Vector2 = n if n.dot(yard.blow) >= 0.0 else -n
		for i in NU + 1:
			var u := i / float(NU)
			var top := from.lerp(to, u)
			var uu := lerpf(u0, u1, u)
			var z0 := HIGH - 7.0 * sin(PI * uu) + jump
			for j in NV + 1:
				var v := j / float(NV)
				# (the farther down, the farther out: it streams, waves running along it)
				var ang := lifted * (0.55 + 0.45 * v) * PI * 0.5
				var out_ := sin(ang) * drop * v
				var down := cos(ang) * drop * v
				var wave := sin(u * 6.0 + v * 5.0 - clock * (3.0 + 15.0 * lifted) + seed_) * (1.6 + 9.0 * lifted) * v + sin(u * 13.0 - clock * 1.5 + seed_ * 2.0) * 2.2 * v
				wave += shiver * sin(clock * 48.0 + u * 14.0 + v * 6.0) * 4.0 * v
				var p := top + way * ((out_ + wave * (1.0 - 0.5 * lifted)) / T3)
				_pts[j * (NU + 1) + i] = Vector3(p.x, p.y, z0 - down + wave * lifted * 0.8)
		var mid_ := from.lerp(to, 0.5)
		position = Vector2(0.0, (mid_.x + mid_.y) * 16.0)

	func _on(p: Vector3) -> Vector2:
		return Vector2((p.x - p.y) * 32.0, (p.x + p.y) * 16.0 - p.z) - position

	func _draw() -> void:
		if _pts.is_empty():
			return
		var fade := clampf((3.4 - t) / 0.4, 0.0, 1.0) if flies else 1.0
		var W := NU + 1
		var scr := PackedVector2Array()
		scr.resize(_pts.size())
		for k in _pts.size():
			scr[k] = _on(_pts[k]).round()
		# (its shade: what hangs so high falls so far to the right and down)
		var ring := PackedInt32Array()
		for i in W:
			ring.append(i)
		for j in range(1, NV + 1):
			ring.append(j * W + NU)
		for i in range(NU - 1, -1, -1):
			ring.append(NV * W + i)
		for j in range(NV - 1, 0, -1):
			ring.append(j * W)
		var edge := PackedVector2Array()
		for k in ring:
			var p := _pts[k]
			edge.append((Vector2((p.x - p.y) * 32.0 + p.z * 0.62, (p.x + p.y) * 16.0 + p.z * 0.3) - position).round())
		if not Geometry2D.triangulate_polygon(edge).is_empty():
			draw_colored_polygon(edge, Color(SHADE, SHADE.a * fade))
		var P := PackedVector2Array()
		var C := PackedColorArray()
		var I := PackedInt32Array()
		for j in NV:
			for i in NU:
				var a := _pts[j * W + i]
				var b := _pts[j * W + i + 1]
				var c := _pts[(j + 1) * W + i + 1]
				var d := _pts[(j + 1) * W + i]
				var e := Vector3(((c.x - a.x) - (c.y - a.y)) * 32.0, ((c.x - a.x) + (c.y - a.y)) * 32.0, c.z - a.z)
				var f := Vector3(((d.x - b.x) - (d.y - b.y)) * 32.0, ((d.x - b.x) + (d.y - b.y)) * 32.0, d.z - b.z)
				var n := e.cross(f)
				if n.length_squared() < 1e-6:
					continue
				n = n.normalized()
				if n.y < 0.0:
					n = -n
				# (thin, the low sun behind it: never dark; its folds rose and gold)
				var lit := 4.2 + (-0.62 * n.x + 0.72 * n.z + 0.30 * n.y) * 2.6 + 0.8 * sin(i * 2.3 + seed_) + (0.9 if j == NV - 1 else 0.0) - (0.6 if j == 0 else 0.0)
				var col := Color(LINEN[clampi(roundi(lit), 0, 7)], fade)
				var k0 := P.size()
				P.append_array([scr[j * W + i], scr[j * W + i + 1], scr[(j + 1) * W + i + 1], scr[(j + 1) * W + i]])
				C.append_array([col, col, col, col])
				I.append_array([k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3])
		if I.size() > 0:
			RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), I, P, C)
		# (a doubled hem, and its dark edge on the side away from the light)
		for i in NU:
			draw_line(scr[NV * W + i], scr[NV * W + i + 1], Color(LINEN[1], fade), 2.0)
		for j in NV:
			draw_line(scr[j * W + NU], scr[(j + 1) * W + NU], Color(LINEN[1], fade), 2.0)


# --- A POLE ----------------------------------------------------------------------------------------------------------------------------------------------------
class _Post extends Node2D:
	const TOP := 95.0
	const STUMP := 26.0
	## (what broke off it is cleared away, as the baskets' pieces are)
	const LIES := 4.0
	var world := Vector2.ZERO
	var to := Vector2.ZERO
	var broken := false
	var t := 0.0
	var up := 0.0
	var _lean := Vector2.ZERO
	var _way := Vector2.RIGHT

	func snaps(u: Vector2) -> void:
		if broken:
			return
		broken = true
		t = 0.0
		_way = Iso.to_screen(u.x, u.y).normalized()
		queue_redraw()

	func step(dt: float, jolt_: float) -> void:
		var was := up
		up = jolt_ * absf(sin(jolt_ * 22.0 + world.x)) * 9.0 if not broken else 0.0
		if broken and (t < 1.0 or t > LIES - 0.1 and t < LIES + 0.7) or absf(was - up) > 0.2:
			queue_redraw()
		if broken:
			t += dt

	func _pole(a: Vector2, b: Vector2, fade := 1.0) -> void:
		var d := (b - a).normalized()
		var n := Vector2(-d.y, d.x)
		if n.x > 0.0:
			n = -n
		draw_line(a, b, Color(WOOD[0], fade), 5.0)
		draw_line(a + n * 0.8, b + n * 0.8, Color(WOOD[1], fade), 3.0)
		draw_line(a + n * 1.6, b + n * 1.6, Color(WOOD[2], fade), 1.0)

	func _splinters(p: Vector2, d: Vector2, fade := 1.0) -> void:
		for q in [[-1.6, 7.0], [0.4, 11.0], [2.0, 5.0]]:
			var a: Vector2 = p + Vector2(-d.y, d.x) * float(q[0])
			draw_line(a, a + d * float(q[1]) + Vector2(float(q[0]) * 0.8, 0.0), Color(WOOD[3], fade), 2.0)

	func _draw() -> void:
		var o := Vector2(0, -up)
		if not broken:
			draw_line(Vector2.ZERO, Vector2(TOP * 0.62, TOP * 0.3), Color(SHADE, 0.17), 3.0)
			_pole(o, o + Vector2(0, -TOP))
			draw_rect(Rect2(-3, -TOP - 2 - up, 6, 3), WOOD[0])
			draw_rect(Rect2(-5, -3, 10, 4), WOOD[0])
			draw_rect(Rect2(-4, -4, 8, 2), WOOD[2])
			if to != Vector2.ZERO:
				var was := Vector2(0, -TOP + 2) + o
				for i in range(1, 13):
					var k := i / 12.0
					var p := (Vector2(0, -TOP + 2) + o).lerp(to + Vector2(0, -TOP + 2) + o, k) + Vector2(0, 7.0 * sin(PI * k))
					draw_line(was, p, Color("2a1e40"), 2.0)
					was = p
			return
		# (its foot stands, splintered; the rest goes over along his way, bounces, lies)
		draw_line(Vector2.ZERO, Vector2(STUMP * 0.62, STUMP * 0.3), Color(SHADE, 0.17), 3.0)
		_pole(Vector2.ZERO, Vector2(1, -STUMP))
		_splinters(Vector2(1, -STUMP), Vector2(0.12, -1).normalized())
		draw_rect(Rect2(-5, -3, 10, 4), WOOD[0])
		var fade := clampf(1.0 - (t - LIES) / 0.6, 0.0, 1.0)
		if fade <= 0.0:
			return
		var k := clampf(t / 0.45, 0.0, 1.0)
		var fall := k * k
		var hop := 9.0 * sin(PI * clampf((t - 0.45) / 0.22, 0.0, 1.0))
		var foot := Vector2(0, -STUMP).lerp(_way * 46.0, fall) - Vector2(0, 26.0 * sin(PI * k) + hop)
		var ang := lerpf(-PI / 2.0, _way.angle() + (0.24 if _way.x > 0.0 else -0.24), fall)
		var end := foot + Vector2.from_angle(ang) * (TOP - STUMP)
		if k >= 1.0:
			draw_line(foot + Vector2(3, 3), end + Vector2(3, 3), Color(SHADE, 0.17 * fade), 4.0)
		_pole(foot, end, fade)
		_splinters(foot, -(end - foot).normalized(), fade)


# --- A BASKET OF LINEN -----------------------------------------------------------------------------------------------------------------------------------------------
class _Basket extends Node2D:
	const PIC := "res://assets/monsters/pair_yard.png"
	const AT := "res://assets/monsters/pair_yard.json"
	static var _tex: Texture2D = null
	static var _where := {}
	var yard
	var world := Vector2.ZERO
	var seed_ := 0
	var whole := true
	var shaking := 0.0
	var t := 0.0
	var _hop := 0.0
	var _bits: Array = []
	var _slid := Vector2.ZERO

	static func pics() -> Dictionary:
		if _where.is_empty():
			_where = JSON.parse_string(preload("res://scripts/ink.gd").words(AT))
			_tex = load(PIC)
		return _where

	func place() -> void:
		position = Iso.to_screen(world.x, world.y)

	func hops() -> void:
		_hop = 1.0

	func bursts(u: Vector2) -> void:
		if not whole:
			return
		whole = false
		t = 0.0
		var W := pics()
		for i in 9:
			var a := u.rotated(randf_range(-0.8, 0.8)) * randf_range(2.0, 6.0)
			_bits.append({"pic": "bit%d" % (i % int(W["bits"])), "p": world, "v": a, "z": randf_range(6.0, 22.0), "vz": randf_range(110.0, 230.0), "turn": randf() * TAU, "spin": randf_range(-11.0, 11.0), "flip": randf() < 0.5})
		queue_redraw()

	func step(dt: float) -> void:
		t += dt
		var was := _hop
		_hop = move_toward(_hop, 0.0, dt * 2.4)
		if not whole:
			for b in _bits:
				b["vz"] = float(b["vz"]) - 420.0 * dt
				b["z"] = float(b["z"]) + float(b["vz"]) * dt
				if float(b["z"]) < 0.0:
					b["z"] = 0.0
					b["vz"] = -0.32 * float(b["vz"]) if float(b["vz"]) < -60.0 else 0.0
					b["v"] = (b["v"] as Vector2) * 0.4
					b["spin"] = float(b["spin"]) * 0.4
				b["p"] = (b["p"] as Vector2) + (b["v"] as Vector2) * dt
				b["turn"] = float(b["turn"]) + float(b["spin"]) * dt
			if t < 4.2:
				queue_redraw()
			else:
				queue_free()
		elif shaking > 0.02 or was > 0.0 or yard.gust > 0.1:
			queue_redraw()
		shaking = move_toward(shaking, 0.0, dt * 4.0)

	func _put(name: String, at_: Vector2, turn := 0.0, flip := false, a := 1.0) -> void:
		var q: Array = pics()[name]
		draw_set_transform(at_, turn, Vector2(-1.0 if flip else 1.0, 1.0))
		draw_texture_rect_region(_tex, Rect2(-float(q[4]), -float(q[5]), q[2], q[3]), Rect2(q[0], q[1], q[2], q[3]), Color(1, 1, 1, a))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _draw() -> void:
		if whole:
			var j := Vector2(sin(t * 70.0) * 2.0 * shaking, -absf(sin(t * 44.0)) * 5.0 * shaking - 13.0 * sin(PI * _hop))
			draw_colored_polygon(PackedVector2Array([Vector2(-15, -2), Vector2(2, 7), Vector2(33, 13), Vector2(30, 4), Vector2(12, -6)]), SHADE)
			_put("basket%d" % (seed_ % 2), j.round(), 0.0, seed_ > 1)
			return
		var fade := clampf((4.2 - t) / 0.5, 0.0, 1.0)
		for b in _bits:
			var g: Vector2 = Iso.to_screen(b["p"].x, b["p"].y) - position
			if float(b["z"]) < 40.0:
				draw_circle(g + Vector2(2, 1), 4.0, Color(SHADE, 0.2 * fade))
			_put(b["pic"], (g - Vector2(0, float(b["z"]))).round(), snappedf(float(b["turn"]), 0.2), b["flip"], fade)


# --- THE PUDDLES -------------------------------------------------------------------------------------------------------------------------------------------------------
## They shiver at every beat of her wings and at every blow: small light lines run over the water, along the wind, and are gone. (Where water lies the place's own floor says.)
class _Pools extends Node2D:
	const LIGHT := Color8(176, 206, 232)
	const DEEP := Color8(38, 62, 122)
	var yard
	var spots: Array = []

	func finds(look, mid: Vector2) -> void:
		if not look.has_method("at_floor"):
			return
		var o := Iso.to_screen(mid.x, mid.y).round()
		var wet := func(p: Vector2) -> bool:
			var w := Iso.to_world(p)
			return look.at_floor(w).b > 0.5
		for y in range(-112, 113, 4):
			for x in range(-226, 227, 9):
				var p := o + Vector2(x + 4 * ((y >> 2) & 1), y)
				if wet.call(p) and wet.call(p + Vector2(6, 0)) and wet.call(p - Vector2(6, 0)):
					spots.append([p, fposmod(spots.size() * 0.618034, 1.0)])

	func step() -> void:
		var k := maxf(yard.gust, 0.8 * yard.jolt())
		if visible or k > 0.03:
			visible = k > 0.03
			queue_redraw()

	func _draw() -> void:
		var k := clampf(maxf(yard.gust, 0.8 * yard.jolt()), 0.0, 1.0)
		var side := 1.0 if Iso.to_screen(yard.blow.x, yard.blow.y).x >= 0.0 else -1.0
		for q in spots:
			var s: float = q[1]
			if s > 0.35 + 0.65 * k:
				continue
			var f := fposmod(yard.clock * (1.5 + s) + s * 7.0, 1.0)
			var p: Vector2 = (q[0] as Vector2) + Vector2(roundf(5.0 * (f - 0.5) * side), roundf(sin(f * 9.0) * k))
			var l := roundf(1.0 + 4.0 * k * sin(PI * f))
			draw_line(p - Vector2(l, 0), p + Vector2(l, 0), Color(LIGHT, 0.85 * sin(PI * f) * minf(1.0, k * 2.0)), 1.0)
			draw_line(p + Vector2(-l * 0.6 - 1.0, 1), p + Vector2(l * 0.6 + 1.0, 1), Color(DEEP, 0.5 * sin(PI * f) * minf(1.0, k * 2.0)), 1.0)
