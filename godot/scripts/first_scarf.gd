## THE WARRIOR'S SCARF, drawn large (heroes_first.gd): its two ends, as long as he is tall, that lag, whip round after a blow, stream as he runs and stir in a
## little wind when he stands. LINE FOR LINE src/art/first_scarf.ts, which paints the same ends for the stills; what a number means is said there.
## Its points hang in the ROOM, in his own lengths (39.19 to a tile; x the floor's x, y against the floor's y, z up), so that everything he does moves them; each
## picture says only where its knot is and where his back is (`knot`, tools/warrior_first_bake.ts: knot, hips, neck, and whether the knot is on the near side).
## Drawn in the game's own dots: flat pieces, five tones, the friend's light one dot round it. No line of ink.
extends RefCounted

const UNIT := 39.1918
const SUB := 1.0 / 120.0
## (its broad band: how long, of how many points, how broad at its root, at its broadest and at its foot, its beat, how heavy, how its foot is torn, how far aside of the wind it lies)
const ENDS := [
	{"long": 74.0, "n": 14, "w": [4.4, 7.4, 7.0], "beat": 1.45, "seed": 0.0, "heavy": 0.8, "tear": [3.0, 12.0, 2.0, 7.0], "off": 0.6, "shift": 0.0, "aside": 0.16},
	{"long": 60.0, "n": 12, "w": [4.0, 6.6, 6.0], "beat": 1.8, "seed": 2.4, "heavy": 1.5, "tear": [9.0, 1.5, 4.0], "off": -0.8, "shift": -0.5, "aside": -0.3},
]
const DRAG := 5.2
const WEIGHT := 165.0
const WAVE := 0.72
## (the breeze he stands in, lengths a second: against his face; less of it while he goes, whose own wind is stronger)
const BREEZE := Vector3(-84.0, 14.0, 16.0)
const TONES := [Color("#380c3a"), Color("#5a0f3a"), Color("#9c1c40"), Color("#d2344c"), Color("#f47468")]
const RIM := Color(0.1333, 0.8157, 0.8784, 0.4314)
## (the eye and the light as the painter has them: src/art/first_paint.ts camera, SUN)
const RIGHT := Vector3(0.70711, 0.70711, 0.0)
const UP := Vector3(-0.35355, 0.35355, 0.86603)
const EYE := Vector3(0.61237, -0.61237, 0.5)
const SUN := Vector3(-0.5507, 0.57037, 0.60971)
const TRUNK := 8.5

var _ends: Array[PackedVector3Array] = []
var _olds: Array[PackedVector3Array] = []
var _t := 0.0
var _left := 0.0
var _root := Vector3.ZERO
var _hips := Vector3.ZERO
var _neck := Vector3.ZERO
var _feet := Vector3.ZERO
var _there := false
## (whether the knot is on the near side of him: the ends then lie over his back)
var over := false
var _pts := PackedVector2Array()
var _cols := PackedColorArray()
var _idx := PackedInt32Array()
var _rpts := PackedVector2Array()
var _rcols := PackedColorArray()
var _ridx := PackedInt32Array()


## He is not shown so just now: hung anew when he is.
func gone() -> void:
	_there = false
	_pts.clear()
	_rpts.clear()


static func _v(k: Array, i: int) -> Vector3:
	return Vector3(k[i], k[i + 1], k[i + 2])


## Moved on by `dt`: `knot` the picture's, `at` where he stands (tiles), `face` the way he faces on the floor.
func step(dt: float, knot: Array, at: Vector2, face: Vector2) -> void:
	var feet := Vector3(at.x * UNIT, -at.y * UNIT, 0.0)
	var root := feet + _v(knot, 0)
	var hips := feet + _v(knot, 3)
	var neck := feet + _v(knot, 6)
	over = int(knot[9]) == 1
	var ahead := Vector3(face.x, -face.y, 0.0)
	if not _there:
		_hang(root, -ahead)
	elif feet.distance_to(_feet) > UNIT * 1.2:
		# (moved further at once than anything runs: it comes with him)
		var by := feet - _feet
		for e in _ends.size():
			for i in _ends[e].size():
				_ends[e][i] += by
				_olds[e][i] += by
		_root += by
		_hips += by
		_neck += by
	var pace := feet.distance_to(_feet) / dt if dt > 0.0001 and _there else 0.0
	_there = true
	_feet = feet
	# (the breeze is a man's who stands still: gone as he runs, whose own wind blows it)
	var calm := clampf(1.0 - pace / 160.0, 0.35, 1.0)
	var left_hand := Vector3(-ahead.y, ahead.x, 0.0)
	var gust := 1.0 + 0.3 * sin(_t * 1.1) + 0.16 * sin(_t * 2.7 + 1.0)
	# (it never blows quite the same way: round to one side of him and back, slowly)
	var turn := 0.3 * sin(_t * 0.62) + 0.12 * sin(_t * 1.9 + 0.7)
	var wind := ((ahead * BREEZE.x + left_hand * BREEZE.y).rotated(Vector3(0.0, 0.0, 1.0), turn) + Vector3(0.0, 0.0, BREEZE.z)) * calm * gust
	_left += minf(dt, 0.05)
	var steps := int(_left / SUB)
	for j in range(1, steps + 1):
		var k := float(j) / steps
		_step(_root.lerp(root, k), wind, _hips.lerp(hips, k), _neck.lerp(neck, k))
	_left -= steps * SUB
	if steps > 0:
		_root = root
		_hips = hips
		_neck = neck
	_lay(feet)


func _hang(root: Vector3, back: Vector3) -> void:
	_ends.clear()
	_olds.clear()
	for E: Dictionary in ENDS:
		var n: int = E["n"]
		var seg := float(E["long"]) / (n - 1)
		var p := PackedVector3Array()
		for i in n:
			p.append(root + back * (seg * i * 0.9) + Vector3(0.0, 0.0, -seg * i * 0.4))
		_ends.append(p)
		_olds.append(p.duplicate())
	_root = root
	_hips = root - Vector3(0.0, 0.0, 22.0)
	_neck = root
	_feet = root


func _step(root0: Vector3, wind: Vector3, hips: Vector3, neck: Vector3) -> void:
	_t += SUB
	var ab := neck - hips
	var ab2 := maxf(1.0, ab.length_squared())
	var up := ab / sqrt(ab2)
	for e in ENDS.size():
		var E: Dictionary = ENDS[e]
		var n: int = E["n"]
		var seg := float(E["long"]) / (n - 1)
		var beat: float = E["beat"]
		var seed_: float = E["seed"]
		var heavy: float = float(E["heavy"]) * WEIGHT
		var aside: float = E["aside"]
		var p := _ends[e]
		var q := _olds[e]
		var root := root0 + up * float(E["off"])
		var pull := DRAG * (0.75 + 0.35 * sin(_t * 1.7 + seed_))
		for i in range(1, n):
			var a := p[i]
			var k := float(i) / (n - 1)
			var v := (a - q[i]) / SUB
			var rel := wind - v
			var hard := rel.length()
			var way := rel / maxf(0.001, hard)
			var side := Vector3(-way.y, way.x, 0.0).normalized()
			rel += side * (aside * hard)
			var ph := _t * (beat + hard * 0.011) * TAU - k * 9.2 + seed_
			var amp := WAVE * (hard + 26.0) * DRAG * (0.25 + 0.75 * k)
			var f := rel * pull + side * (sin(ph * 0.73 + 1.3 + seed_) * amp * 0.7) + Vector3(0.0, 0.0, sin(ph) * amp * 0.8 - heavy)
			q[i] = a
			p[i] = a + v * (SUB * 0.998) + f * (SUB * SUB)
		q[0] = p[0]
		p[0] = root
		for pass_ in 5:
			for i in range(1, n):
				var d := p[i] - p[i - 1]
				var l := maxf(0.0001, d.length())
				var by := d * ((l - seg) / l)
				if i == 1:
					p[1] -= by
				else:
					p[i - 1] += by * 0.5
					p[i] -= by * 0.5
		for i in range(2, n):
			var a := p[i]
			var c := hips + ab * clampf((a - hips).dot(ab) / ab2, 0.0, 1.0)
			var o := a - c
			var l := o.length()
			if l < TRUNK and l > 0.001:
				p[i] = c + o * (TRUNK / l)
			if p[i].z < 1.2:
				p[i].z = 1.2
		_ends[e] = p
		_olds[e] = q


static func _seen(v: Vector3) -> Vector2:
	return Vector2(0.81650 * (v.x + v.y), 0.40825 * (v.x - v.y) - v.z)


## Its pieces now, as triangles in the picture, from his feet.
func _lay(feet: Vector3) -> void:
	_pts.clear()
	_cols.clear()
	_idx.clear()
	_rpts.clear()
	_rcols.clear()
	_ridx.clear()
	# (the heavier end first: the other lies over it)
	for e in [1, 0]:
		_band(e, feet)


func _band(e: int, feet: Vector3) -> void:
	var E: Dictionary = ENDS[e]
	var n: int = E["n"]
	var M := (n - 1) * 2
	var p := _ends[e]
	var W: Array = E["w"]
	var beat: float = E["beat"]
	var seed_: float = E["seed"]
	var at := PackedVector3Array()
	for m in M + 1:
		var i := m >> 1
		if m % 2 == 0:
			at.append(p[i] - feet)
		else:
			at.append((p[i] * 9.0 + p[mini(n - 1, i + 1)] * 9.0 - p[maxi(0, i - 1)] - p[mini(n - 1, i + 2)]) / 16.0 - feet)
	var L := PackedVector3Array()
	var C := PackedVector3Array()
	var R := PackedVector3Array()
	var across := Vector3.ZERO
	for m in M + 1:
		var k := float(m) / M
		var t := (at[mini(M, m + 1)] - at[maxi(0, m - 1)])
		t = t.normalized() if t.length_squared() > 0.0001 else Vector3(1.0, 0.0, 0.0)
		var a := t.cross(EYE)
		a = a.normalized() if a.length_squared() > 0.0001 else Vector3(0.0, 0.0, 1.0)
		if a.z < 0.0:
			a = -a
		if across != Vector3.ZERO and a.dot(across) < 0.0:
			a = -a
		across = a
		var b := a.cross(t)
		var turn := 0.95 * sin(_t * beat * 4.4 - k * 6.2 + seed_) * (0.35 + 0.65 * k) + 0.3
		var wd := a * cos(turn) + b * sin(turn)
		var wide: float = (lerpf(W[0], W[1], k / 0.55) if k < 0.55 else lerpf(W[1], W[2], (k - 0.55) / 0.45)) / 2.0
		var fold := 0.34 * wide * sin(_t * beat * 3.1 - k * 9.0 + seed_ * 2.0)
		L.append(at[m] + wd * wide)
		C.append(at[m] + t.cross(wd) * fold)
		R.append(at[m] - wd * wide)
	# --- its tones: each half by how it faces, evened out along it so that a fold is a clear long patch
	for half in 2:
		var A := L if half == 0 else C
		var B := C if half == 0 else R
		var lit := PackedFloat32Array()
		for m in M:
			var nrm := (A[m + 1] - A[m]).cross(B[m] - A[m])
			nrm = nrm.normalized() if nrm.length_squared() > 0.0001 else EYE
			if nrm.dot(EYE) < 0.0:
				nrm = -nrm
			var x := nrm.dot(RIGHT)
			var y := nrm.dot(UP)
			var z := nrm.dot(EYE)
			var nl := maxf(0.0, x * SUN.x + y * SUN.y + z * SUN.z)
			var dark := 1.02 + 0.6 * clampf(y, 0.0, 1.0) + 0.5 * clampf(-x, 0.0, 1.0) + 0.2 * z
			lit.append(lerpf(dark, 1.35 + 2.1 * nl, clampf(nl * 4.0, 0.0, 1.0)) + float(E["shift"]) + (0.3 if half == 0 else -0.45))
		for m in M:
			var v := (lit[maxi(0, m - 1)] + lit[m] * 2.0 + lit[mini(M - 1, m + 1)]) / 4.0
			_quad(_seen(A[m]), _seen(A[m + 1]), _seen(B[m + 1]), _seen(B[m]), TONES[clampi(roundi(v), 0, 4)])
	# --- its foot, torn into points
	var T := (at[M] - at[M - 1]).normalized()
	var tear: Array = E["tear"]
	var N := tear.size()
	for i in N:
		var a := _foot(L[M], C[M], R[M], float(i) / N)
		var b := _foot(L[M], C[M], R[M], float(i + 1) / N)
		var tip := a + (b - a) * (0.7 if i % 2 == 1 else 0.3) + T * float(tear[i])
		var c: Color = TONES[clampi((3 if i < N / 2 else 2) + (0 if e == 0 else -1), 0, 4)]
		_tri(_pts, _cols, _idx, _seen(a), _seen(tip), _seen(b), c)
		_tri(_rpts, _rcols, _ridx, _seen(a) + Vector2(0, -1), _seen(tip) + (_seen(tip) - _seen(a)).normalized(), _seen(b) + Vector2(0, 1), RIM)
	# --- the friend's light round it: one dot, a band a dot broader either side, laid under it
	var rl := PackedVector2Array()
	var rr := PackedVector2Array()
	for m in M + 1:
		var l := _seen(L[m])
		var r := _seen(R[m])
		var on := _seen(at[mini(M, m + 1)]) - _seen(at[maxi(0, m - 1)])
		var o := l - r
		var u := on.orthogonal().normalized() if on.length_squared() > 0.01 else Vector2.UP
		if o.dot(u) < 0.0:
			u = -u
		if o.length() > 0.8 and absf(o.normalized().dot(u)) > 0.4:
			u = o.normalized() / maxf(0.55, absf(o.normalized().dot(u)))
		# (its fold may stand out past either edge)
		var c := _seen(C[m])
		if (c - l).dot(u) > 0.0:
			l += u * (c - l).dot(u)
		if (r - c).dot(u) > 0.0:
			r -= u * (r - c).dot(u)
		rl.append(l + u * 1.15)
		rr.append(r - u * 1.15)
	for m in M:
		var i0 := _rpts.size()
		_rpts.append_array([rl[m], rl[m + 1], rr[m + 1], rr[m]])
		_rcols.append_array([RIM, RIM, RIM, RIM])
		_ridx.append_array([i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3])


static func _foot(l: Vector3, c: Vector3, r: Vector3, u: float) -> Vector3:
	return l.lerp(c, u * 2.0) if u <= 0.5 else c.lerp(r, u * 2.0 - 1.0)


func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	var i := _pts.size()
	_pts.append_array([a, b, c, d])
	_cols.append_array([col, col, col, col])
	_idx.append_array([i, i + 1, i + 2, i, i + 2, i + 3])


static func _tri(P: PackedVector2Array, C: PackedColorArray, I: PackedInt32Array, a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	var i := P.size()
	P.append_array([a, b, c])
	C.append_array([col, col, col])
	I.append_array([i, i + 1, i + 2])


## Drawn on one of its two nodes: behind him (its light round it always there), or over his back.
func draw_on(ci: CanvasItem, front: bool) -> void:
	if _pts.is_empty():
		return
	var id := ci.get_canvas_item()
	if not front and not _rpts.is_empty():
		RenderingServer.canvas_item_add_triangle_array(id, _ridx, _rpts, _rcols)
	if front == over:
		RenderingServer.canvas_item_add_triangle_array(id, _idx, _pts, _cols)
