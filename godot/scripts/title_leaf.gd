## ONE LEAF OF THE START SCREEN, out of flat pieces: in the living picture (title_alive.gd) and before the light that comes out of its wheel
## (title_light.gd).
extends RefCounted

## The middle of the wheel's hole, in the painting's dots: from there the light comes.
const HUB := Vector2(505, 194)
## (how broad a large leaf is along its rib, of its greatest: its edge notched)
const LARGE := [[-1.0, 0.0], [-0.86, 0.34], [-0.66, 0.66], [-0.60, 0.58], [-0.40, 0.90], [-0.33, 0.80], [-0.10, 1.0], [-0.03, 0.88], [0.18, 0.96], [0.25, 0.82], [0.44, 0.76], [0.50, 0.62], [0.68, 0.48], [0.73, 0.36], [0.88, 0.17], [1.0, 0.0]]
const BEND := 0.34


## Flat pieces (leaves, sparks, grit), every one of four corners and one colour, drawn all in one go.
class Flat:
	static var ORDER := PackedInt32Array()
	var p := PackedVector2Array()
	var c := PackedColorArray()

	func four(a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
		p.append(a)
		p.append(b)
		p.append(d)
		p.append(e)
		c.append(col)
		c.append(col)
		c.append(col)
		c.append(col)

	func line(a: Vector2, b: Vector2, wide: float, col: Color) -> void:
		var d := (b - a).orthogonal().normalized() * (wide * 0.5)
		four(a - d, a + d, b + d, b - d, col)

	func clear() -> void:
		p.clear()
		c.clear()

	func draw(ci: Node2D) -> void:
		if p.is_empty():
			return
		var n := p.size() / 4
		for k in range(ORDER.size() / 6, n):
			ORDER.append_array(PackedInt32Array([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3]))
		RenderingServer.canvas_item_add_triangle_array(ci.get_canvas_item(), ORDER.slice(0, n * 6), p, c)


## One leaf: two halves folded along its rib, each a flat piece in the ink its tilt gives it (the light comes from behind, out of the wheel, and
## shines through), the edge that stands to the light paler, the rib and the stem dark; a large one has its veins. `l` half its length, `an` which
## way it points, `ro` how far it is rolled over, `ti` how far it is tipped, `P` its four inks from the darkest.
static func one(A: Flat, at_: Vector2, l: float, an: float, ro: float, ti: float, P: Array) -> void:
	var ca := cos(an)
	var sa := sin(an)
	var ct := cos(ti)
	var st := sin(ti)
	# (it lies in the air more than it stands on its edge: past its edge it goes quickly)
	ro -= 0.42 * sin(2.0 * ro)
	var cr := cos(ro)
	var sr := sin(ro)
	var u := Vector2(ca, sa) * (ct * l)
	var w := l * (0.41 if l < 9.0 else 0.45)
	var v := Vector2(-sa * cr - ca * st * sr, ca * cr - sa * st * sr) * w
	var n := Vector2(sa * sr - ca * st * cr, -ca * sr - sa * st * cr) * w
	var nz := ct * cr
	# (folded a little; each half turns its own way to the light)
	const CF := 0.88
	const SF := 0.47
	var to := (HUB - at_).normalized()
	var deep := clampf(HUB.distance_to(at_) / 260.0, 0.0, 1.0)
	# (its two ends and its middle, on the bent rib)
	var foot := at_ - u + n * (BEND * 0.65)
	var mid := at_ - n * (BEND * 0.35)
	var tip := at_ + u + n * (BEND * 0.65)
	# (the half that lies further off first)
	var h := -1.0 if ct * sr > 0.0 else 1.0
	for i in 2:
		var e := v * (CF * h) + n * SF
		# (its own upright: how far it stands across the light)
		var up2 := (n * CF - v * (SF * h)) / w
		var lit := absf(nz * CF - ct * sr * SF * h) * lerpf(0.95, 0.55, deep) + absf(up2.dot(to)) * lerpf(0.25, 0.75, deep)
		var tone := 3 if lit > 0.93 and deep < 0.8 else (2 if lit > 0.52 else (0 if lit < 0.24 else 1))
		if l > 9.0:
			_half(A, at_, l, u, n, e, P, tone)
		else:
			var e1 := at_ - u * 0.45 - n * (BEND * 0.15) + e * 0.80
			var e2 := mid + e
			var e3 := at_ + u * 0.50 - n * (BEND * 0.10) + e * 0.66
			A.four(foot, e1, e2, mid, P[tone])
			A.four(mid, e2, e3, tip, P[tone])
			# (the paler edge, on the side that looks up)
			if l > 3.6 and e.y < 0.0 and (tone == 1 or tone == 2):
				var k := mid + e * 0.52
				A.four(foot, e1, e2, k, P[tone + 1])
				A.four(k, e2, e3, tip, P[tone + 1])
		h = -h
	if l > 3.4:
		var rib: Color = P[0] if l > 9.0 else P[1]
		A.line(foot, mid, 0.9 if l < 14.0 else 1.6, rib)
		A.line(mid, at_ + u * 0.92 + n * (BEND * 0.50), 0.9 if l < 20.0 else 1.2, rib)
	A.line(at_ - u * 1.36 + n * 0.32, foot, 0.9 if l < 14.0 else 1.6, P[0])


## Half of a large one, notched, with its veins.
static func _half(A: Flat, at_: Vector2, l: float, u: Vector2, n: Vector2, e: Vector2, P: Array, tone: int) -> void:
	var paler := e.y < 0.0 and (tone == 1 or tone == 2)
	var r0 := Vector2.ZERO
	var e0 := Vector2.ZERO
	for k in LARGE.size():
		var s := float(LARGE[k][0])
		var r := at_ + u * s + n * (BEND * (s * s - 0.35))
		var o := r + e * float(LARGE[k][1])
		if k > 0:
			A.four(r0, e0, o, r, P[tone])
			if paler:
				A.four(r0.lerp(e0, 0.52), e0, o, r.lerp(o, 0.52), P[tone + 1])
		r0 = r
		e0 = o
	for k in [2, 4, 6, 8, 10, 12]:
		var s := float(LARGE[k][0])
		var r := at_ + u * (s - 0.16) + n * (BEND * (s * s - 0.35))
		A.line(r, r + u * 0.20 + e * (float(LARGE[k][1]) * 0.84), 1.0 if l < 22.0 else 1.3, P[maxi(0, tone - 1)])
