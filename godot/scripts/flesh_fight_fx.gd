## WHAT LIES ON THE FLOOR AND STANDS IN THE HALL IN THE FLESHMANCER'S NEW FIGHT (flesh_fight.gd, off). It decides nothing: flesh_fight_rules.gd says what is
## where, this draws it. Two kinds of picture: those baked (assets/fx/fleshfight.*, one byte a dot: tools/flesh_fight_props.ts), and those painted here as the
## game runs, because no two of them go the same way: his cords of flesh, the cords in the floor with the beat in them, the great ribs, the broken floor.
## Those are laid as triangles in the pictures' own dots, in four tones across, lit from the upper left like everything he is made of. NO DISC, NO DASH: a
## warning is a limb's own shade, a crack, a lump that runs.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const DIR := "res://assets/fx/"
## (dots a tile in his painter's own measure: src/art/new_mobs3.ts TILE3)
const T3 := 39.19
## (dry sinew, pale only where the light is)
const WAX := ["100d22", "221b36", "3c2f44", "604c4e", "866e5e", "a8906f", "c4b08e"]
const DIM := ["120c24", "1e1534", "302344", "46344e", "5e4854", "786060"]
const HOT := ["38102a", "661c34", "983240", "c4584a", "dc8860", "ecc08c"]
const BONE := ["1a1430", "30264a", "54465c", "7c6c6c", "a3927f", "c6b498", "e0d2b2"]
const FIRE := ["7a1058", "c0206a", "ff4f8a", "ffb070", "fff0a0"]
const DARK := Color("120f2c")
const STONE := ["18142a", "2c2640", "46405c", "625a76"]
static var _data = null
static var _tex: Texture2D = null
## (what only his first two acts have: let go of as the third begins: `spare`)
static var _tex2: Texture2D = null
static var _tones := {}

var perils
var stands: Node2D
var _ink: ShaderMaterial
var _all := {}
var _seen := {}
## (floor: {k, x, y, r, a, t, dur ...}) shades, holes in the floor
var marks: Array = []
var net: Node2D = null
var pulse: Node2D = null
var veil: Node2D = null
var paths: Array = []
var centre := Vector2.ZERO
var dark := 0.0
var dark_to := 0.0
var t := 0.0
## (the beat: how far out it is, 0 to 1; -1 none.  the cord he swims in: which path, how far along; -1 none)
var beat := -1.0
var lump := Vector2(-1, 0)
var lights: Array = []
## (the tones his cords of flesh are of, and what is dark between their strands)
var flesh_tones: Array = WAX
var flesh_under: Array = ["0d0a1c", "0d0a1c", "18122c", "18122c", "221b36", "221b36"]


func _init(p) -> void:
	perils = p
	stands = p.stands
	if _data == null:
		_data = JSON.parse_string(FileAccess.get_file_as_string(DIR + "fleshfight.json"))
		_tex = load(DIR + "fleshfight.png")
	if _tex2 == null:
		_tex2 = load(DIR + "fleshfight2.png")
	_ink = Anew.ink(DIR + "fleshfight_ink.png")
	p.add_child(self)


static func drop() -> void:
	_data = null
	_tex = null
	_tex2 = null


func over() -> void:
	for s in _all.values():
		if is_instance_valid(s):
			s.queue_free()
	_all.clear()
	for n in [net, pulse, veil, glow]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	queue_free()


static func tones(list: Array) -> PackedColorArray:
	var key := str(list)
	if not _tones.has(key):
		var out := PackedColorArray()
		for c in list:
			out.append(Color(str(c)))
		_tones[key] = out
	return _tones[key]


static func h1(a: float, b: float) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


# --- pictures among what stands --------------------------------------------------------------------------------------------------------------------

func begin(dt: float) -> void:
	t += dt
	_seen.clear()


## Picture `i` of film `film`, its floor point at `at`, `high` dots up; `deeper`: how much nearer the eye it is laid than it stands (tiles).
func put(key, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, tint := Color.WHITE) -> Sprite2D:
	var f: Array = _data["films"][film]
	var q: Array = _data["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	var s = _all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = _tex2 if film in _data["second"] else _tex
		s.material = _ink
		stands.add_child(s)
		_all[key] = s
	_seen[key] = true
	s.visible = true
	var scr := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(scr.x, y)
	s.offset = Vector2(float(q[4]), float(q[5]) + scr.y - y - high)
	s.modulate = tint
	return s


static func spare() -> void:
	_tex2 = null


static func film_long(film: String) -> int:
	return int(_data["films"][film][1])


## A thing painted here, standing at `at`: a node of its own among the figures, whose triangles `paint` lays (points from `at` on the screen).
func solid(key, at: Vector2, deeper: float, paint: Callable) -> void:
	var n = _all.get(key)
	if n == null or not is_instance_valid(n):
		n = Node2D.new()
		stands.add_child(n)
		_all[key] = n
	_seen[key] = true
	n.visible = true
	var y := (at.x + at.y + deeper) * 16.0
	n.position = Vector2(Iso.to_screen(at.x, at.y).x, y)
	n.modulate = Color.WHITE
	RenderingServer.canvas_item_clear(n.get_canvas_item())
	paint.call(n.get_canvas_item(), Vector2(0.0, 0.0) - n.position)


func end(dt: float) -> void:
	for k in _all.keys():
		if not _seen.has(k):
			if is_instance_valid(_all[k]):
				_all[k].queue_free()
			_all.erase(k)
	for q in marks:
		q["t"] += dt
	marks = marks.filter(func(q): return q["t"] < q["dur"])
	queue_redraw()
	_light_up()
	if pulse != null:
		pulse.queue_redraw()
	dark = move_toward(dark, dark_to, dt * 0.7)
	if veil != null:
		veil.queue_redraw()


# --- a tube of flat planes -------------------------------------------------------------------------------------------------------------------------

## Along `P` (the screen), `R` dots thick at each: four planes of it across, each in the tone the light gives it, and a dark line outside. `off`: added to all.
static func tube(ci: RID, P: PackedVector2Array, R: PackedFloat32Array, col: PackedColorArray, off := Vector2.ZERO, seed_ := 0.0, lift := 0.0, line := true) -> void:
	var n := P.size()
	if n < 2:
		return
	const O := [-1.0, -0.5, 0.05, 0.55, 1.0]
	var pts := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var N := PackedVector2Array()
	for i in n:
		var d := (P[mini(n - 1, i + 1)] - P[maxi(0, i - 1)])
		N.append(Vector2(-d.y, d.x).normalized())
	if line:
		for i in n:
			for s in [-1.0, 1.0]:
				pts.append((P[i] + N[i] * (R[i] + 1.0) * s + off + Vector2(0.4, 0.6)).round())
				cols.append(DARK)
			if i > 0:
				var b := i * 2
				idx.append_array([b - 2, b - 1, b, b - 1, b + 1, b])
	for i in range(1, n):
		var nn := (N[i - 1] + N[i]).normalized()
		for k in 4:
			var o: float = (O[k] + O[k + 1]) / 2.0
			var l := nn.dot(Vector2(-0.62, -0.78)) * o
			var v := 2.7 + lift + 2.3 * l + 0.9 * (1.0 - absf(o)) + 0.9 * (h1(i + seed_, k) - 0.5)
			var c := col[clampi(int(v), 1, 5)]
			var b := pts.size()
			pts.append_array([(P[i - 1] + N[i - 1] * R[i - 1] * O[k] + off).round(), (P[i - 1] + N[i - 1] * R[i - 1] * O[k + 1] + off).round(), (P[i] + N[i] * R[i] * O[k] + off).round(), (P[i] + N[i] * R[i] * O[k + 1] + off).round()])
			cols.append_array([c, c, c, c])
			idx.append_array([b, b + 1, b + 2, b + 1, b + 3, b + 2])
	RenderingServer.canvas_item_add_triangle_array(ci, idx, pts, cols)


static func curve(Q: Array, n: int) -> Array:
	var out: Array = []
	var m := Q.size() - 1
	for k in n + 1:
		var u := float(k) / n * m
		var a := mini(m - 1, floori(u))
		var v := u - a
		var A = Q[maxi(0, a - 1)]
		var B = Q[a]
		var C = Q[a + 1]
		var E = Q[mini(m, a + 2)]
		out.append((B * 2.0 + (C - A) * v + (A * 2.0 - B * 5.0 + C * 4.0 - E) * v * v + (B * 3.0 - A - C * 3.0 + E) * v * v * v) * 0.5)
	return out


static func scr(p: Vector3) -> Vector2:
	var s := Iso.to_screen(p.x, p.y)
	return Vector2(s.x, s.y - p.z)


## A CORD OF FLESH from `a` to `b` (the floor, and dots up), a lump of it running along at `run` (0 to 1; -1 none), torn at `cut`.
func cord(key, a: Vector3, b: Vector3, run := -1.0, thick := 4.2, cut := -1.0, sag := 9.0) -> void:
	var mid := Vector2(a.x + b.x, a.y + b.y) / 2.0
	var A := scr(a)
	var B := scr(b)
	var L := A.distance_to(B)
	var n := clampi(int(L / 9.0), 4, 40)
	var sd := float(hash(str(key)) % 97)
	solid(key, mid, 0.0, func(ci: RID, off: Vector2) -> void:
		var side := (B - A).orthogonal().normalized()
		# (strands twisted round one another, no two as thick, each thick and thin by turns; those behind first)
		var wide := PackedFloat32Array()
		var mids := PackedVector2Array()
		var grow := PackedFloat32Array()
		n = clampi(int(L / 6.0), 5, 60)
		for i in n + 1:
			var u := float(i) / n
			var w := 0.0 if cut < 0.0 else maxf(0.0, 1.0 - absf(u - cut) * 4.0)
			mids.append(A.lerp(B, u) + Vector2(0, sag * 4.0 * u * (1.0 - u) + w * w * 22.0) + side * 2.5 * sin(u * 7.0 + sd + t * 2.0) * sin(PI * u))
			grow.append((1.0 + (1.3 * exp(-pow((u - run) / 0.07, 2.0)) if run >= 0.0 else 0.0) + 1.1 * maxf(0.0, 0.12 - u) / 0.12) * (0.8 + 0.4 * h1(floorf(u * L / 17.0), sd)) * (1.0 if cut < 0.0 else clampf(absf(u - cut) * 7.0 - 0.3, 0.0, 1.0)))
			wide.append(maxf(1.0, thick * 1.12 * grow[i]))
		tube(ci, mids, wide, tones(flesh_under), off, sd, 0.0, true)
		for back in [true, false]:
			for strand in 4:
				var P := PackedVector2Array()
				var R := PackedFloat32Array()
				for i in n + 2:
					var u := float(i) / n
					var turn := u * L / 11.0 + strand * TAU / 4.0 + sd
					var there: bool = i <= n and (cos(turn) < 0.0) == back
					if there:
						P.append(mids[i] + side * sin(turn) * thick * 0.72 * grow[i])
						R.append(maxf(0.8, thick * [0.5, 0.34, 0.44, 0.28][strand] * grow[i]))
					if (not there or i > n) and P.size() > 0:
						if P.size() > 1:
							tube(ci, P, R, tones(flesh_tones), off, sd + strand * 7.0 + i, (-1.1 if back else 0.35) + 0.3 * (strand % 2), false)
						P = PackedVector2Array()
						R = PackedFloat32Array()
	)


# --- the hall's ribs -------------------------------------------------------------------------------------------------------------------------------

const RIM := 5.8
const ROOTS := [-20.0, 20.0, -52.0, 52.0, -86.0, 86.0]
## (up the screen, and to its right, on the floor)
const UP := Vector2(-0.70711, -0.70711)
const RIGHT := Vector2(0.70711, -0.70711)


func root(i: int) -> Vector2:
	var a := deg_to_rad(ROOTS[i])
	return centre + (UP * cos(a) + RIGHT * sin(a)) * RIM


## Rib `i`, risen by `k`; `to`: the floor it bites at, by `down` (0 as it stands, 1 driven in).
func rib(i: int, k: float, to := Vector2.INF, down := 0.0) -> Vector3:
	var r := root(i)
	var u := (centre - r).normalized()
	var P := func(o: float, z: float) -> Vector3: var q: Vector2 = r + u * (o / T3); return Vector3(q.x, q.y, z * k)
	var Q: Array = [P.call(4.0, -8.0), P.call(-16.0, 46.0), P.call(4.0, 104.0), P.call(62.0 * k, 146.0), P.call(118.0 * k, 153.0)]
	if to != Vector2.INF and down > 0.0:
		var d := to - r
		var M := func(q: float, z: float) -> Vector3: var w: Vector2 = r + d * q; return Vector3(w.x, w.y, z)
		var Z: Array = [M.call(0.0, -8.0), M.call(-0.1, 50.0), M.call(0.2, 110.0), M.call(0.72, 112.0 - 34.0 * down), M.call(1.0, 118.0 * (1.0 - down) - 5.0)]
		for j in 5:
			Q[j] = (Q[j] as Vector3).lerp(Z[j], clampf(down * 1.6, 0.0, 1.0))
	var C := curve(Q, 16)
	solid("rib%d" % i, r, -0.2 if ROOTS[i] * ROOTS[i] < 6400.0 else 0.0, func(ci: RID, off: Vector2) -> void:
		var S := PackedVector2Array()
		var R := PackedFloat32Array()
		for j in C.size():
			var q := float(j) / 16.0
			S.append(scr(C[j]))
			R.append(10.0 * (1.25 - q * 2.0 if q < 0.12 else 1.0) * lerpf(1.0, 0.16, pow(clampf((q - 0.35) / 0.65, 0.0, 1.0), 1.5)) * minf(1.0, 0.4 + k))
		_bone(ci, S, R, off, i * 5.0)
		_burst_slabs(ci, scr(Vector3(r.x, r.y, 0.0)) + off, i * 11.0, minf(1.0, k * 1.6)))
	return C[16]


## A GREAT BONE along `S`: flat planes; a ridge along it and the hollow under that; cracks; pits; a rough knuckle of two lobes at its root; worn and split at
## its tip, where the sinew is bound on.
func _bone(ci: RID, S: PackedVector2Array, R: PackedFloat32Array, off: Vector2, sd: float) -> void:
	tube(ci, S, R, tones(BONE), off, sd, 0.9)
	var n := S.size()
	var N := PackedVector2Array()
	for i in n:
		var d := S[mini(n - 1, i + 1)] - S[maxi(0, i - 1)]
		var q := Vector2(-d.y, d.x).normalized()
		N.append(q if q.dot(Vector2(-0.62, -0.78)) > 0.0 else -q)
	var line := func(P: PackedVector2Array, c: String, w: float) -> void:
		for j in range(1, P.size()):
			RenderingServer.canvas_item_add_line(ci, (P[j - 1] + off).round(), (P[j] + off).round(), Color(c), w)
	# (the ridge, broken here and there; the hollow under it)
	for j in range(1, n - 1):
		if h1(j, sd) < 0.16:
			continue
		line.call(PackedVector2Array([S[j] + N[j] * R[j] * 0.34, S[j + 1] + N[j + 1] * R[j + 1] * 0.34]), BONE[6] if h1(j, sd + 4.0) > 0.4 else BONE[5], 2.0)
		line.call(PackedVector2Array([S[j] + N[j] * R[j] * 0.1, S[j + 1] + N[j + 1] * R[j + 1] * 0.1]), BONE[2], 2.0)
	# (cracks: some across, some along; each forks)
	for q in 7:
		var j := 1 + int(h1(q, sd + 9.0) * (n - 4))
		var a := S[j].lerp(S[j + 1], h1(q, sd)) + N[j] * R[j] * (0.95 - 0.5 * h1(q, 2.0))
		var t_ := (S[j + 1] - S[j]).normalized()
		var P := PackedVector2Array([a])
		for z in 4:
			a += -N[j] * R[j] * (0.34 if q % 2 == 0 else 0.14) + t_ * R[j] * ((h1(z, q + sd) - 0.5) * 0.7 if q % 2 == 0 else 0.55)
			P.append(a)
		line.call(P, BONE[0], 1.6)
		line.call(PackedVector2Array([P[2], P[2] + t_ * R[j] * 0.6 - N[j] * R[j] * 0.1]), BONE[1], 1.2)
	# (pits where it is worn)
	for q in 9:
		var j := 1 + int(h1(q, sd + 21.0) * (n - 3))
		var c := (S[j] + N[j] * R[j] * (1.3 * h1(q, sd + 3.0) - 0.7) + off).round()
		RenderingServer.canvas_item_add_rect(ci, Rect2(c, Vector2(3, 2)), Color(BONE[1 if q % 2 == 0 else 2]))
	# (the knuckle at its root: two lobes, flat, rough)
	for lobe in [-1.0, 1.0]:
		var c: Vector2 = S[1] + N[1] * R[1] * 0.62 * lobe
		var r := R[1] * (0.92 if lobe > 0.0 else 0.78)
		var W := PackedVector2Array()
		for q in 8:
			W.append((c + Vector2.from_angle(q * TAU / 8.0 + 0.3) * r * (0.86 + 0.28 * h1(q, sd + lobe)) + off).round())
		for q in 8:
			var m: Vector2 = (W[q] + W[(q + 1) % 8]) / 2.0 - c - off
			var v: float = 3.0 + 2.2 * m.normalized().dot(Vector2(-0.62, -0.78)) + 0.8 * (h1(q, sd + 6.0) - 0.5)
			RenderingServer.canvas_item_add_polygon(ci, PackedVector2Array([(c + off).round(), W[q], W[(q + 1) % 8]]), PackedColorArray([Color(BONE[clampi(int(v), 1, 6)])]))
		W.append(W[0])
		RenderingServer.canvas_item_add_polyline(ci, W, PackedColorArray([DARK]), 1.4)
	# (sinew bound round it near its tip)
	for q in 4:
		var u := n - 2.4 + q * 0.42
		var j := mini(n - 2, int(u))
		var c := S[j].lerp(S[j + 1], u - j)
		var w: float = lerpf(R[j], R[j + 1], u - j) + 1.6
		line.call(PackedVector2Array([c - N[j] * w, c + N[j] * w]), WAX[2 + q % 3], 2.4)


## The floor it broke out of: slabs of it on edge, leaning out from the hole, the nearer ones before it, its bone never seen to end.
func _burst_slabs(ci: RID, c: Vector2, sd: float, k: float) -> void:
	if k < 0.05:
		return
	for q in 11:
		var an := PI * (q + 0.5 * h1(q, sd)) / 10.0 if q > 3 else PI + PI * (q + 0.5) / 4.0
		var o := Vector2(cos(an), sin(an) * 0.5)
		var far := (17.0 + 9.0 * h1(q, sd + 1.0)) * k
		var p := c + o * far
		var w := (6.0 + 6.0 * h1(q, sd + 2.0)) * k
		var h := (8.0 + 10.0 * h1(q, sd + 3.0)) * k * (0.6 if q <= 3 else 1.0)
		var x := Vector2(-o.y * 2.0, o.x * 0.5).normalized() * w
		var top := Vector2(o.x * 6.0, -h + o.y * 4.0)
		if q <= 3 and absf(o.x) < 0.6:
			continue
		var A := (p - x + Vector2(0, 3)).round()
		var B := (p + x + Vector2(0, 3)).round()
		var C := (p + x * 0.7 + top).round()
		var D := (p - x * 0.8 + top * (0.7 + 0.5 * h1(q, sd + 5.0))).round()
		var e := Vector2(3.0 + 2.0 * h1(q, sd), 2.0)
		# (two triangles each: a slab on its edge cannot be cut into triangles by the engine, and was not drawn)
		RenderingServer.canvas_item_add_triangle_array(ci, PackedInt32Array([0, 1, 2, 0, 2, 3]), PackedVector2Array([B, C, C + e, B + e]), PackedColorArray([Color(STONE[0])]))
		RenderingServer.canvas_item_add_triangle_array(ci, PackedInt32Array([0, 1, 2, 0, 2, 3]), PackedVector2Array([A, B, C, D]), PackedColorArray([Color(STONE[1 + int(h1(q, sd + 7.0) * 2.4)])]))
		RenderingServer.canvas_item_add_line(ci, D, C, Color(STONE[3]), 1.6)
		RenderingServer.canvas_item_add_line(ci, A, D, DARK, 1.4)
		RenderingServer.canvas_item_add_line(ci, A, B, DARK, 1.4)


# --- the cords in the floor -------------------------------------------------------------------------------------------------------------------------

## Laid once round `at`: from under the heart to every rib and two more, each with its branches; none where nobody can stand.
func lay_net(at: Vector2, map) -> void:
	centre = at
	paths = []
	var degs := ROOTS + [120.0, 166.0, -128.0]
	for i in degs.size():
		var a := deg_to_rad(degs[i])
		var e := (UP * cos(a) + RIGHT * sin(a)) * RIM * (1.35 if i >= 6 else 1.12)
		var s := e.orthogonal()
		var Q: Array = [at]
		for j in range(1, 6):
			Q.append(at + e * [0.16, 0.34, 0.54, 0.74, 1.0][j - 1] + s * (h1(i * 3.7, j) - 0.5) * [0.12, 0.42, 0.4, 0.4, 0.1][j - 1])
		var P: Array = []
		for p in curve(Q, 30):
			if not map.walkable(floori(p.x), floori(p.y)):
				break
			P.append(p)
		if P.size() > 6:
			paths.append({"p": P, "r0": 6.2, "r1": 2.4, "k0": 0.0, "k1": float(P.size() - 1) / 30.0, "main": true})
			for w in [[12, 0.17, 1.0], [20, 0.2, -1.0]]:
				if w[0] + 3 >= P.size():
					continue
				var c: Vector2 = P[w[0]]
				var f: Vector2 = (P[w[0] + 3] - c).normalized()
				var g := f.orthogonal() * float(w[2]) * (1.0 if i % 2 == 0 else -1.0)
				var L: float = w[1] * RIM * 1.6
				var B: Array = []
				for p in curve([c, c + (f * 0.5 + g * 0.3) * L * 0.6, c + (f * 0.8 + g * 0.8) * L], 8):
					if not map.walkable(floori(p.x), floori(p.y)):
						break
					B.append(p)
				if B.size() > 3:
					paths.append({"p": B, "r0": 3.0, "r1": 1.2, "k0": w[0] / 30.0, "k1": w[0] / 30.0 + 0.2, "main": false})
	if net == null:
		net = Node2D.new()
		add_child(net)
		net.draw.connect(_draw_net)
		pulse = Node2D.new()
		add_child(pulse)
		pulse.draw.connect(_draw_pulse)
	net.queue_redraw()


## (how far they have grown out: 0 to 1)
var grown := 0.0:
	set(v):
		if v != grown and net != null:
			net.queue_redraw()
		grown = v


func _strip(q: Dictionary, near: Callable, hot: bool, ci: RID) -> void:
	var P: Array = q["p"]
	var n := P.size() - 1
	var S := PackedVector2Array()
	var R := PackedFloat32Array()
	var H := PackedFloat32Array()
	for j in n + 1:
		var u := float(j) / n
		var k: float = lerpf(q["k0"], q["k1"], u)
		if k > grown:
			break
		var h: float = near.call(k) if hot else 0.0
		var c := Iso.to_screen(P[j].x, P[j].y)
		var r: float = lerpf(q["r0"], q["r1"], u) * (1.0 + 0.18 * sin(j * 2.3 + float(q["r0"]))) * (1.0 + 1.5 * h * h)
		S.append(Vector2(c.x, c.y - r * 0.5))
		R.append(r)
		H.append(h)
	if not hot:
		tube(ci, S, R, tones(DIM), Vector2.ZERO, n * 3.0, -0.2)
		# (its strands, twisted: a dark line and a pale one winding along it)
		for w in 2:
			var W2 := PackedVector2Array()
			for j in S.size():
				var d := S[mini(S.size() - 1, j + 1)] - S[maxi(0, j - 1)]
				W2.append((S[j] + Vector2(-d.y, d.x).normalized() * R[j] * 0.75 * sin(j * 1.5 + w * 1.3 + float(q["r0"]))).round())
			for j in range(1, W2.size()):
				if (j + w) % 4 != 0:
					RenderingServer.canvas_item_add_line(ci, W2[j - 1], W2[j], Color(DIM[0] if w == 0 else DIM[4]), 1.8 if w == 0 else 1.2)
		return
	# (THE BARK STAYS BARK: the root swells as it passes, dark; only its cracks gape and glow, along it and across, brightest in the middle of the swelling)
	var W := PackedVector2Array()
	var V := PackedFloat32Array()
	for j in S.size():
		if H[j] > 0.03:
			W.append(S[j])
			V.append(R[j])
	if W.size() > 1:
		tube(ci, W, V, tones(DIM), Vector2.ZERO, n * 3.0, -0.1, true)
	for w in 2:
		var off := func(j: int) -> Vector2:
			var d := S[mini(S.size() - 1, j + 1)] - S[maxi(0, j - 1)]
			return (S[j] + Vector2(-d.y, d.x).normalized() * R[j] * ([-0.36, 0.34][w] + 0.34 * (h1(j + w * 7.0, float(q["r0"]) + n) - 0.5)))
		for j in range(1, S.size()):
			var h := minf(H[j], H[j - 1])
			# (a crack runs a piece, stops, begins again)
			if h < 0.12 or h1(j * 1.7 + w * 5.0, n) < 0.36:
				continue
			var A: Vector2 = off.call(j - 1)
			var B: Vector2 = off.call(j)
			var mid := ((A + B) / 2.0 + (B - A).orthogonal() * 0.13 * (1.0 if (j + w) % 2 == 0 else -1.0)).round()
			RenderingServer.canvas_item_add_polyline(ci, PackedVector2Array([A.round(), mid, B.round()]), PackedColorArray([Color(DARK)]), 3.4)
			var c := Color(HOT[clampi(int(1.6 + 3.6 * h), 1, 5)])
			RenderingServer.canvas_item_add_polyline(ci, PackedVector2Array([A.round(), mid, B.round()]), PackedColorArray([c]), 1.0 + 1.0 * h)
			if h > 0.4 and h1(j, w + 3.0) < 0.25:
				RenderingServer.canvas_item_add_line(ci, mid, (mid + (B - A).orthogonal() * (0.5 if w != 1 else -0.5)).round(), c, 1.0)


func _draw_net() -> void:
	for q in paths:
		_strip(q, func(_k): return 0.0, false, net.get_canvas_item())


## (only the beat, and the cord he swims in, are lit)
func _draw_pulse() -> void:
	if beat >= 0.0:
		for q in paths:
			_strip(q, func(k): return clampf(1.0 - absf(k - beat) / 0.17, 0.0, 1.0), true, pulse.get_canvas_item())
	if lump.x >= 0.0 and int(lump.x) < paths.size():
		_strip(paths[int(lump.x)], func(k): return clampf(1.0 - absf(k - lump.y) / 0.11, 0.0, 1.0), true, pulse.get_canvas_item())


## The nearest place on a cord to `p`: {path, k, at, d}; `from`: no nearer the heart than this share of its way; `off`: no nearer to `off_of` than so many tiles.
func on_cord(p: Vector2, off_of := Vector2.INF, off := 0.0) -> Dictionary:
	var best := {"d": INF}
	for i in paths.size():
		var q: Dictionary = paths[i]
		var P: Array = q["p"]
		for j in range(1 if not q["main"] else 4, P.size()):
			if off > 0.0 and P[j].distance_to(off_of) < off:
				continue
			var d: float = P[j].distance_to(p)
			if d < float(best["d"]):
				best = {"path": i, "k": lerpf(q["k0"], q["k1"], float(j) / (P.size() - 1)), "at": P[j], "d": d}
	return best


# --- the floor ---------------------------------------------------------------------------------------------------------------------------------------

## A shade lying where a limb will come down: from `a` to `b`, `wide` tiles to either side; it is whole at `whole` seconds and gone at `dur`.
func shade(a: Vector2, b: Vector2, wide: float, whole: float, dur: float) -> Dictionary:
	marks.append({"k": "shade", "a": a, "b": b, "r": wide, "whole": whole, "dur": dur, "t": 0.0})
	return marks.back()


func hole(at: Vector2, r: float, dur := 7.0) -> void:
	marks.append({"k": "hole", "a": at, "r": r, "dur": dur, "t": 0.0, "s": randf() * 90.0})
	if marks.size() > 26:
		marks.pop_front()


## The floor splitting along a way, from `a`, `far` tiles, run out over `secs`.
func split(a: Vector2, way: Vector2, far: float, secs: float, dur: float) -> void:
	marks.append({"k": "split", "a": a, "f": way, "r": far, "whole": secs, "dur": dur, "t": 0.0, "s": randf() * 90.0})


func flame(at: Vector2, face: Vector2, from: float, to: float, r: float) -> void:
	marks.append({"k": "burnt", "a": at, "f": face, "from": from, "to": to, "r": r, "dur": 1.6, "t": 0.0})


func _draw() -> void:
	for q in marks:
		match q["k"]:
			"shade":
				var k := clampf(q["t"] / q["whole"], 0.0, 1.0)
				var out := clampf((q["dur"] - q["t"]) / 0.12, 0.0, 1.0)
				var a: Vector2 = q["a"]
				var b: Vector2 = q["b"]
				var f := (b - a).normalized() if a.distance_to(b) > 0.01 else Vector2(1, 0)
				var s := f.orthogonal()
				for ring in [[1.0, 0.24], [0.8, 0.24], [0.55, 0.22]]:
					var w: float = q["r"] * ring[0] * (0.45 + 0.55 * k)
					var P := PackedVector2Array()
					for j in 9:
						var an := -PI / 2.0 + PI * j / 8.0
						var p: Vector2 = b + (f * cos(an) + s * sin(an)) * w * (0.94 + 0.12 * h1(j, 3.0))
						P.append(Iso.to_screen(p.x, p.y).round())
					for j in 9:
						var an := PI / 2.0 + PI * j / 8.0
						var p: Vector2 = a + (f * cos(an) + s * sin(an)) * w * (0.94 + 0.12 * h1(j, 5.0)) * (0.6 if a != b else 1.0)
						P.append(Iso.to_screen(p.x, p.y).round())
					draw_colored_polygon(P, Color(0.035, 0.02, 0.10, ring[1] * (0.35 + 0.65 * k) * out * 1.25))
			"hole":
				_draw_hole(q)
			"stain":
				_draw_stain(q)
			"split":
				_draw_split(q)
			"burnt":
				_draw_burnt(q)
			"dust":
				_draw_dust(q)


## THE FLOOR SPLIT along a way: not a line but its stones: short torn gaps, his pink deep in them while it runs, slabs of the paving on edge beside them, no
## two alike. Half a second after it has run they lie again.
func _draw_split(q: Dictionary) -> void:
	var k := clampf(q["t"] / q["whole"], 0.0, 1.0)
	var al := clampf((q["whole"] + 0.62 - q["t"]) / 0.3, 0.0, 1.0)
	if al <= 0.0:
		return
	var way: Vector2 = q["f"]
	var side := way.orthogonal()
	var n := int(q["r"] * 1.45)
	for j in n + 1:
		if float(j) / n > k:
			break
		var age: float = q["t"] - float(j) / n * float(q["whole"])
		var up := clampf(age / 0.05, 0.0, 1.0) * (1.0 + 0.8 * maxf(0.0, 1.0 - age / 0.16))
		var c: Vector2 = q["a"] + way * (0.8 + float(j) / n * q["r"]) + side * (h1(j, q["s"]) - 0.5) * 0.55
		var a := way.rotated((h1(j, q["s"] + 3.0) - 0.5) * 1.0) * (0.24 + 0.24 * h1(j, q["s"] + 1.0))
		var w := side * (0.05 + 0.09 * h1(j, q["s"] + 2.0))
		var P := PackedVector2Array()
		for v in [c - a, c - a * 0.3 + w, c + a * 0.5 + w * 0.7, c + a, c + a * 0.2 - w * 0.8, c - a * 0.6 - w]:
			P.append(Iso.to_screen(v.x, v.y).round())
		draw_colored_polygon(P, Color(0.06, 0.03, 0.13, al))
		var hot := clampf(1.0 - age / 0.4, 0.0, 1.0)
		if hot > 0.0:
			var I := PackedVector2Array()
			var mid := Iso.to_screen(c.x, c.y)
			for v in P:
				I.append((mid + (v - mid) * 0.42 + Vector2(0, 1)).round())
			draw_colored_polygon(I, Color(Color("ff4f8a") if hot > 0.5 else Color("a82a5e"), al * minf(1.0, hot * 1.6)))
		for s in [1.0, -1.0]:
			if h1(j + s * 7.0, q["s"]) < 0.3:
				continue
			var o := Iso.to_screen(c.x + side.x * s * 0.27, c.y + side.y * s * 0.27).round()
			var L := 6.0 + 9.0 * h1(j, q["s"] + s)
			var x := (Iso.to_screen(way.x, way.y).normalized().rotated((h1(j + s, 4.0) - 0.5) * 0.9) * L).round()
			var h := Vector2(s * side.x * 5.0 - s * side.y * 5.0, -(3.0 + 5.0 * h1(j, q["s"] + s * 2.0)) * up)
			draw_colored_polygon(PackedVector2Array([o - x, o + x, o + x + Vector2(0, 3), o - x + Vector2(0, 3)]), Color(Color(STONE[0]), al))
			draw_colored_polygon(PackedVector2Array([o - x, o - x * 0.7 + h, o + x * 0.8 + h * 0.75, o + x]), Color(Color(STONE[1 + int(h1(j, s + 9.0) * 2.0)]), al))
			draw_line(o - x * 0.7 + h, o + x * 0.8 + h * 0.75, Color(Color(STONE[3]), al), 1.0)


## WHERE HIS FIRE WENT ROUND: patches of grey ash, bare floor between them, a few embers in them; gone within half a second.
const ASH := ["2c283a", "443e50", "6a6272", "8f8690"]
func _draw_burnt(q: Dictionary) -> void:
	var al := clampf((0.5 - q["t"]) / 0.28, 0.0, 1.0)
	if al <= 0.0:
		return
	var n := int(absf(q["to"] - q["from"]) * q["r"] * 1.7)
	for j in n:
		if h1(j, 21.0) < 0.22:
			continue
		var an: float = lerpf(q["from"], q["to"], (j + 0.8 * h1(j, 22.0)) / n)
		var p: Vector2 = q["a"] + Vector2.from_angle(an) * q["r"] * (0.74 + 0.36 * h1(j, 23.0))
		var c := Iso.to_screen(p.x, p.y)
		var w := 7.0 + 13.0 * h1(j, 24.0)
		for ring in [[1.0, 0], [0.72, 1], [0.4, 2]]:
			var P := PackedVector2Array()
			for e in 7:
				var b := TAU * e / 7.0
				P.append((c + Vector2(cos(b), sin(b) * 0.5) * w * ring[0] * (0.6 + 0.6 * h1(e + j * 7, 25.0 + ring[1]))).round())
			draw_colored_polygon(P, Color(Color(ASH[ring[1]]), al * (0.75 if ring[1] == 0 else 0.9)))
		for e in 3:
			if h1(e, j + 26.0) < 0.55:
				var o := (c + Vector2(h1(e, j + 27.0) - 0.5, (h1(e, j + 28.0) - 0.5) * 0.5) * w * 1.3).round()
				draw_rect(Rect2(o, Vector2(2, 1)), Color(Color("ff8a5a") if h1(e, floorf(t * 14.0) + j) < 0.5 else Color("c83a58"), al))
			elif e == 0:
				draw_rect(Rect2((c + Vector2(-2, -1)).round(), Vector2(3, 1)), Color(Color(ASH[3]), al))


## Dust thrown up where something heavy fell, and chips with it: low, torn, in the floor's own tones; half a second.
func puff(at: Vector2, r: float, n: int) -> void:
	marks.append({"k": "dust", "a": at, "r": r, "n": n, "dur": 0.6, "t": 0.0, "s": randf() * 90.0})


func _draw_dust(q: Dictionary) -> void:
	var u: float = q["t"] / q["dur"]
	var c := Iso.to_screen(q["a"].x, q["a"].y)
	for j in int(q["n"]):
		var an: float = TAU * (j + 0.7 * h1(j, q["s"])) / q["n"]
		var far: float = q["r"] * 45.0 * (0.35 + 0.75 * h1(j, q["s"] + 1.0)) * (1.0 - pow(1.0 - u, 2.5))
		var p: Vector2 = c + Vector2(cos(an), sin(an) * 0.5) * far + Vector2(0, -7.0 * u)
		var w: float = (9.0 + 11.0 * h1(j, q["s"] + 2.0)) * (0.5 + 0.7 * u) * minf(1.0, q["r"] + 0.35)
		if u < 0.96:
			for l in [[1.0, "3b3452"], [0.62, "5b5270"], [0.3, "7f7690"]]:
				var P := PackedVector2Array()
				for e in 8:
					var b := TAU * e / 8.0
					P.append((p + Vector2(cos(b), sin(b) * 0.52) * w * l[0] * (0.55 + 0.75 * h1(e + j * 3, q["s"] + 4.0 + l[0])) + Vector2(-w * 0.14, -w * 0.16) * (1.0 - l[0])).round())
				draw_colored_polygon(P, Color(Color(l[1]), 0.62 * (1.0 - u) * (1.0 - u) + 0.0))
		if j % 2 == 0:
			var z: float = 52.0 * u * (1.0 - u * 1.2) * (0.6 + h1(j, q["s"] + 6.0))
			var o: Vector2 = (c + Vector2(cos(an), sin(an) * 0.5) * far * 1.5 + Vector2(0, -maxf(0.0, z))).round()
			draw_rect(Rect2(o, Vector2(3, 2)), Color(Color(STONE[2]), 1.0 - u * u))
			draw_rect(Rect2(o, Vector2(2, 1)), Color(Color(STONE[3]), 1.0 - u * u))


## Where one of his dead lay: what was left of it has run away in the floor's joints: thin dark lines along them, no puddle.
const JOINT := 0.5
func _draw_stain(q: Dictionary) -> void:
	var al := 0.62 * clampf(q["t"] / 0.8, 0.0, 1.0) * clampf((q["dur"] - q["t"]) / 2.0, 0.0, 1.0)
	var c: Vector2 = ((q["a"] as Vector2) / JOINT).round()
	for way in 5:
		var p: Vector2 = c + Vector2([0, 1, 0, -1, 0][way], [0, 0, 1, 0, -1][way])
		var d := way % 4
		var P := PackedVector2Array([Iso.to_screen(p.x * JOINT, p.y * JOINT)])
		var L := 2 + int(3.0 * h1(way + c.x, c.y))
		for j in L:
			p += [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)][d]
			P.append(Iso.to_screen(p.x * JOINT, p.y * JOINT))
			if h1(j + c.x, way + c.y) < 0.5:
				d = posmod(d + (1 if h1(way, j + c.x) < 0.5 else -1), 4)
		for j in range(1, P.size()):
			var u := float(j) / P.size()
			draw_line(P[j - 1], P[j], Color(DARK, al * (1.0 - 0.6 * u)), 3.0 - 1.6 * u)


## The floor broken in: a torn hollow, cracks out of it, slabs on end, all sizes.
func _draw_hole(q: Dictionary) -> void:
	var al := clampf((q["dur"] - q["t"]) / 0.8, 0.0, 1.0)
	var c := Iso.to_screen(q["a"].x, q["a"].y)
	var R: float = q["r"] * 45.0
	var s: float = q["s"]
	var P := PackedVector2Array()
	var I := PackedVector2Array()
	for j in 13:
		var an: float = TAU * j / 13.0
		var k := 0.72 + 0.4 * h1(j, s)
		P.append((c + Vector2(cos(an), sin(an) * 0.5) * R * k).round())
		I.append((c + Vector2(cos(an), sin(an) * 0.5) * R * k * 0.8 + Vector2(0, 2)).round())
	for j in range(0, 13, 2):
		var an: float = TAU * j / 13.0
		var e := P[j] + Vector2(cos(an + 0.5), sin(an + 0.5) * 0.5) * R * (0.2 + 0.4 * h1(j, s + 1.0))
		draw_polyline(PackedVector2Array([P[j], e, e + Vector2(cos(an - 0.4), sin(an - 0.4) * 0.5) * R * 0.3]), Color(DARK, al), 2.0)
	draw_colored_polygon(P, Color(0.07, 0.05, 0.13, al))
	draw_colored_polygon(I, Color(0.125, 0.095, 0.19, al))
	var hop := 1.0 + 1.6 * maxf(0.0, 1.0 - q["t"] / 0.16)
	for j in 11:
		var an: float = TAU * h1(j, s + 2.0)
		var rr := R * (0.55 + 0.6 * h1(j, s + 3.0))
		var o: Vector2 = (c + Vector2(cos(an), sin(an) * 0.5) * rr).round()
		var w := (4.0 + 8.0 * h1(j, s + 4.0)) * (0.6 + R / 110.0)
		var u := (2.0 + 9.0 * h1(j, s + 5.0)) * hop
		var tl := h1(j, s + 6.0) - 0.5
		var A := o + Vector2(-w, -u * (0.4 + tl))
		var B := o + Vector2(-w * 0.2, -w * 0.42 - u)
		var C := o + Vector2(w * 0.85, -u * (0.6 - tl))
		var D := o + Vector2(w * 0.1, w * 0.42 - u * 0.2)
		draw_colored_polygon(PackedVector2Array([A + Vector2(0, 3), A, D, C, C + Vector2(0, 3), D + Vector2(0, 4)]), Color(Color(STONE[0]), al))
		draw_colored_polygon(PackedVector2Array([A, B, C, D]), Color(Color(STONE[1 + int(h1(j, s + 7.0) * 2.99)]), al))


## HIS LIGHTS ON THE FLOOR, added: {at, r (dots), col, k}. No rim and no rings: dots that thin out.
const GLOW := """
shader_type canvas_item;
render_mode blend_add;
varying vec2 px;
uniform vec4 at[16];
uniform vec4 col[16];
uniform int n = 0;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 g = floor(px / 2.0) * 2.0;
	vec3 c = vec3(0.0);
	float z = h(g) * 0.6 + h(floor(g / vec2(14.0, 6.0))) * 0.4;
	for (int i = 0; i < n; i++) {
		float d = length((g - at[i].xy) / vec2(at[i].z, at[i].z * 0.5));
		float e = clamp(1.0 - d, 0.0, 1.0);
		c += col[i].rgb * floor(e * e * at[i].w * 9.0 + z) / 9.0;
	}
	COLOR = vec4(c * 0.42, 1.0);
}
"""
var glow: Node2D = null
func _light_up() -> void:
	if glow == null:
		glow = Node2D.new()
		var M := ShaderMaterial.new()
		M.shader = Shader.new()
		M.shader.code = GLOW
		glow.material = M
		glow.draw.connect(func() -> void:
			var c := Iso.to_screen(centre.x, centre.y)
			glow.draw_rect(Rect2(c - Vector2(900, 620), Vector2(1800, 1240)), Color.WHITE))
		add_child(glow)
	var A: Array = []
	var C: Array = []
	for l in lights.slice(0, 16):
		var p := Iso.to_screen(l["at"].x, l["at"].y)
		A.append(Vector4(p.x, p.y, l["r"], l["k"]))
		C.append(Vector4(l["col"].r, l["col"].g, l["col"].b, 1.0))
	var n := A.size()
	while A.size() < 16:
		A.append(Vector4(0, 0, 1, 0))
		C.append(Vector4.ZERO)
	glow.material.set_shader_parameter("at", A)
	glow.material.set_shader_parameter("col", C)
	glow.material.set_shader_parameter("n", n)


# --- his fire going round ------------------------------------------------------------------------------------------------------------------------------

## The sheet the skull has swept round `at`, from way `a0` to way `a1` on the floor (radians; as it goes), `r` tiles out, highest where the skull is.
func curtain(key: String, at: Vector2, a0: float, a1: float, r: float, high: float) -> void:
	var n := clampi(int(absf(a1 - a0) * r * 20.0), 2, 300)
	for back in [true, false]:
		solid(key + ("b" if back else "f"), at, -1.6 if back else 1.6, func(ci: RID, off: Vector2) -> void:
			for i in n:
				var u := float(i) / n
				if u < 0.0:
					continue
				var an := lerpf(a0, a1, u)
				var w := r + 0.08 * sin(i * 0.17)
				var p := at + Vector2.from_angle(an) * w
				if (p.x + p.y < at.x + at.y) != back:
					continue
				var f := 0.5 + 0.28 * sin(i * 0.33 + t * 9.0) + 0.22 * sin(i * 0.71 + 1.0 - t * 13.0) + 0.16 * h1(i, floorf(t * 15.0))
				var H := high * (0.1 + 0.9 * pow(u, 0.8)) * f
				var q := (Iso.to_screen(p.x, p.y) + off).round()
				for l in [[1.0, 0], [0.8, 1], [0.52, 2], [0.26, 3 if u < 0.5 else 4]]:
					RenderingServer.canvas_item_add_line(ci, q + Vector2(0, 1), q + Vector2(-4.0 * f * l[0], -H * l[0]), Color(FIRE[l[1]]), 3.0))


# --- the dark of the last act ----------------------------------------------------------------------------------------------------------------------------

const VEIL := """
shader_type canvas_item;
varying vec2 px;
uniform float dark = 0.0;
uniform vec4 spots[8];
uniform int spot_n = 0;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 g = floor(px / 2.0) * 2.0;
	float a = 1.0;
	for (int i = 0; i < spot_n; i++) {
		vec2 q = (g - spots[i].xy) / vec2(spots[i].z, spots[i].z * 0.66);
		a *= 1.0 - spots[i].w * (1.0 - smoothstep(0.3, 1.0, length(q)));
	}
	a = floor(a * 7.0 + 0.7 * h(g)) / 7.0;
	COLOR = vec4(0.05, 0.02, 0.11, clamp(a, 0.0, 1.0) * dark);
}
"""
## (spots: [where on the floor, how far up, how wide (dots), how strong])
func shut_out(spots: Array) -> void:
	if veil == null:
		veil = Node2D.new()
		veil.z_index = 49
		var M := ShaderMaterial.new()
		M.shader = Shader.new()
		M.shader.code = VEIL
		veil.material = M
		veil.draw.connect(func() -> void:
			var c := Iso.to_screen(centre.x, centre.y)
			veil.draw_rect(Rect2(c - Vector2(1400, 1000), Vector2(2800, 2000)), Color.WHITE))
		add_child(veil)
	var L: Array = []
	for s in spots.slice(0, 8):
		var p := Iso.to_screen(s[0].x, s[0].y)
		L.append(Vector4(p.x, p.y - s[1], s[2], s[3]))
	while L.size() < 8:
		L.append(Vector4.ZERO)
	veil.material.set_shader_parameter("spots", L)
	veil.material.set_shader_parameter("spot_n", mini(8, spots.size()))
	veil.material.set_shader_parameter("dark", dark)
