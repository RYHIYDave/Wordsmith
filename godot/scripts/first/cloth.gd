## THE LOOSE CLOTH OF THE HEROES DRAWN NEW (first.gd): what hangs from one place of him and is as long as he is, a scarf's ends, a headband, a sash. It is not in his pictures: the game
## hangs it and moves it itself, so that it follows everything he does, out of one move into the next. As src/art/first_scarf.ts moves it, which paints the stills.
##   A chain of points in the ROOM (dots along the floor's x and y, and up): the air drags at it as he goes through it, a breeze blows it back from the way he faces, it has a little weight, a
##   wave runs down it, quicker the harder it is blown; it goes round his trunk and not through it, and it lies on the floor. Painted as a band of two halves folded along its middle, each piece
##   of one tone by how it faces. The screen is the picture's own dots, so what is drawn here is as crisp as he is.
## WHAT ONE IS (`cloth` of his lists, tools/first/bake.ts):  {at: the place of his room it hangs from ("knot"), off: [ahead, to his left, up] from there, long, n: points, w: [how broad at its
## root, at its broadest, at its foot], beat: how quick its wave, seed, heavy: how much its weight counts, aside: how far aside of the wind it lies, away from the eye or (less than 0) toward it, so
## that two ends lie apart on the picture, tear: how far each point of its torn foot runs out, tones: five, darkest first,
## shade: tones added, trunk: how far it keeps from the line from his hips to his neck, head: and from the middle of his head (`head` in his room)}
extends RefCounted

const RIGHT := Vector3(0.70710678, -0.70710678, 0.0)
const UP := Vector3(-0.35355339, -0.35355339, 0.8660254)
const EYE := Vector3(0.61237244, 0.61237244, 0.5)
## (the light by the picture, src/art/first_paint.ts SUN: to its left, up it, toward the eye)
const SUN := Vector3(-0.56, 0.58, 0.62)
## (along the floor toward the eye)
const TOW := Vector3(0.70710678, 0.70710678, 0.0)
const DRAG := 5.2
const WEIGHT := 165.0
const WAVE := 0.72
## Over two of its pieces it never folds sharper than so: cloth, no rope. And how much of the air that goes up or down the picture counts.
const STIFF := 0.93
const DEEP := 0.55
const PASSES := 5
## A piece of it is never drawn out longer than so many times itself, and no point of it goes faster than so (dots a second).
const LONGEST := 1.06
const FASTEST := 1100.0
const STEP := 1.0 / 120.0
## (before him only what is so much nearer the eye than the middle of him, dots)
const NEARER := 7.0
## The one dot of a friend's light round it, as thin as his own (src/art/hero3_knight.ts FRIEND_RIM, and how much of it his pictures are painted with).
const RIM := Color("#22d0e06e")
## The thin dark line of all heroes (the art rulebook, 16; src/art/first_paint.ts LINE): one dot outside the cloth where it ends away from the light, to its right and below, inside that light.
const LINE := Color("#120f2c")

class End extends RefCounted:
	var of := {}
	var n := 0
	var seg := 0.0
	var p := PackedVector3Array()
	var q := PackedVector3Array()
	var t := 0.0
	var tones: Array[Color] = []
	## (how much of its own way it loses, a share a second, once it has been thrown about)
	var tired := 0.0

	func _init(d: Dictionary) -> void:
		of = d
		n = int(d["n"])
		seg = float(d["long"]) / (n - 1)
		t = float(d.get("seed", 0.0)) * 3.0
		for c in d["tones"]:
			tones.append(Color(str(c)))

	func lay(root: Vector3, back: Vector3) -> void:
		p.resize(n)
		q.resize(n)
		for i in n:
			p[i] = root + back * seg * i * 0.9 + Vector3(0, 0, -seg * i * 0.4)
			q[i] = p[i]

	## (he spins, `spin` radians a second to his left: the air he drags round with him, and along with him as he goes, `go`)
	var spin := 0.0
	var go := Vector3.ZERO

	func step(root: Vector3, wind: Vector3, a0: Vector3, a1: Vector3, r: float, head: Vector3, hr: float, dt: float) -> void:
		t += dt
		var beat := float(of["beat"])
		var seed_ := float(of["seed"])
		var down := WEIGHT * float(of["heavy"])
		var aside := float(of.get("aside", 0.0))
		for i in range(1, n):
			var k := float(i) / (n - 1)
			var at := p[i]
			var v := (at - q[i]) / dt
			var rel := wind - v
			if spin != 0.0:
				var out := at - a1
				rel += go * 0.85 + Vector3(-out.y, out.x, 0.0) * (spin * 0.62)
			rel -= TOW * ((1.0 - DEEP) * rel.dot(TOW))
			var hard := rel.length()
			# (the wave: across the wind and up and down in turn, running from the root to the foot)
			var side := Vector3(-rel.y, rel.x, 0.0)
			side = side.normalized() if side.length() > 0.001 else Vector3(0, 1, 0)
			# (its ends lie apart on the picture: one a little nearer the eye than the wind, one further)
			rel += side * (aside * hard * (-1.0 if side.dot(TOW) > 0.0 else 1.0))
			var ph := t * (beat + hard * 0.011) * TAU - k * 9.2 + seed_
			var amp := WAVE * (hard + 26.0) * DRAG * (0.25 + 0.75 * k)
			var f := rel * DRAG * (0.75 + 0.35 * sin(t * 1.7 + seed_)) + side * sin(ph * 0.73 + 1.3 + seed_) * amp * 0.7
			f.z += sin(ph) * amp * 0.8 - down
			q[i] = at
			p[i] = at + v * dt * (0.998 - tired * dt) + f * dt * dt
		q[0] = p[0]
		p[0] = root
		var ab := a1 - a0
		var long := maxf(1.0, ab.length_squared())
		var open := STIFF * 2.0 * seg
		# (which way the air takes it across the picture, and how surely)
		var lead := clampf(wind.dot(RIGHT) / 60.0, -1.0, 1.0)
		var on := RIGHT * signf(lead)
		var least := 0.14 * seg
		for pass_ in PASSES:
			# (each piece of it goes a little further that way than the one before: it waves, whips and folds, but it never lies in a ring and never stands up from his head)
			if absf(lead) > 0.25:
				for i in range(1, n):
					var short := (p[i] - p[i - 1]).dot(on) - least
					if short < 0.0:
						p[i] -= on * (short * 0.42 * absf(lead))
			for i in range(1, n):
				var d := p[i] - p[i - 1]
				var l := maxf(d.length(), 0.0001)
				var by := d * ((l - seg) / l)
				if i == 1:
					p[i] -= by
				else:
					p[i - 1] += by * 0.5
					p[i] -= by * 0.5
			for i in range(2, n):
				var d := p[i] - p[i - 2]
				var l := maxf(d.length(), 0.0001)
				if l < open:
					var by := d * ((open - l) / l)
					if i == 2:
						p[i] += by
					else:
						p[i] += by * 0.5
						p[i - 2] -= by * 0.5
			for i in range(2, n):
				var at := p[i]
				if r > 0.0:
					var c := a0 + ab * clampf((at - a0).dot(ab) / long, 0.0, 1.0)
					var o := at - c
					var l := o.length()
					if l < r and l > 0.001:
						at = c + o * (r / l)
				if hr > 0.0:
					# (never before his face: off his head, and rather over it or behind it than round it)
					var o := at - head
					var l := o.length()
					if l < hr and l > 0.001:
						at = head + o * (hr / l)
				if at.z < 1.2:
					at.z = 1.2
				p[i] = at
		# (whatever pulled at it, it is never longer than it is: the air turning over him at once drew it out to twice its length; and where it is brought up short it stops, it does not spring back)
		for i in range(1, n):
			var d := p[i] - p[i - 1]
			var l := d.length()
			var short := l > seg * LONGEST
			if short:
				p[i] = p[i - 1] + d * (seg * LONGEST / l)
			var gone := p[i] - q[i]
			if short:
				gone -= d * (gone.dot(d) / (l * l))
			var fast := gone.length()
			if short or fast > FASTEST * dt:
				q[i] = p[i] - gone * minf(1.0, FASTEST * dt / maxf(fast, 0.0001))


var first
var ends: Array[End] = []
var _left := 0.0
var _laid := false
var _root: Array[Vector3] = []
var _wind := Vector3.ZERO
var _gust := false
var _foot := Vector3.ZERO
## (how fast he goes, dots a second)
var _pace := 0.0
var _hips := Vector3.ZERO
var _neck := Vector3.ZERO
var _head := Vector3.ZERO
## (what is behind him and what is before him, laid anew each time: corners, colours)
var pts := [PackedVector2Array(), PackedVector2Array()]
var cols := [PackedColorArray(), PackedColorArray()]


func _init(of, what: Array) -> void:
	first = of
	for d in what:
		ends.append(End.new(d))
		_root.append(Vector3.ZERO)


## Where he stands in the room.
func _stands() -> Vector3:
	var w: Vector2 = first.h.world
	return Vector3(w.x, w.y, 0.0) * first.TILE


## Moved on by `dt` as he is shown now, from `side`; and laid.
func step(dt: float, side: int) -> void:
	var trunk = first.room("trunk")
	if trunk == null:
		pts = [PackedVector2Array(), PackedVector2Array()]
		return
	var here := _stands()
	# (further at once than anything runs or rolls, a new place: it comes with him)
	if _laid and here.distance_to(_foot) > 24.0 + 900.0 * minf(dt, 0.1):
		_shift(here - _foot)
	elif _laid and dt > 0.0001:
		_pace = lerpf(_pace, minf(here.distance_to(_foot) / dt, 260.0), minf(1.0, dt * 9.0))
	var went: Vector3 = (here - _foot) / dt if _laid and dt > 0.0001 else Vector3.ZERO
	_foot = here
	var a0: Vector3 = here + first.turned(trunk[0], side)
	var a1: Vector3 = here + first.turned(trunk[1], side)
	var goal := _air(first.turned(Vector3(1, 0, 0), side), first.turned(Vector3(0, 1, 0), side))
	# (he has stopped dead and it has not: it overtakes him and slaps forward, and is blown back again: first.gd slap)
	var past: float = first.slap()
	if past != 0.0 and dt > 0.0001:
		goal = first.turned(Vector3(1, 0, 0), side) * past if past > 0.0 else Vector3(goal.x, goal.y, 0.0).normalized() * -past
		_wind = _wind.lerp(goal, clampf(dt * 24.0, 0.0, 1.0))
		_gust = true
	elif first.winds() and dt > 0.0001:
		# (HE SPINS: no wind but his own turning, so that it is dragged after its knot and winds itself round him: first.gd winds)
		goal = Vector3(0.0, 0.0, 46.0)
		_wind = _wind.lerp(goal, clampf(dt * 20.0, 0.0, 1.0))
		_gust = true
	elif _gust and dt > 0.0001:
		_wind = goal
		_gust = false
	for e in ends:
		e.tired = 16.0 if past < 0.0 else 0.0
		e.spin = 0.0
		if first.winds():
			var on_: Vector3 = first.turned(Vector3(1, 0, 0), side)
			var left_: Vector3 = first.turned(Vector3(0, 1, 0), side)
			e.spin = 15.7 * signf(on_.x * left_.y - on_.y * left_.x)
			e.go = went
	var skull = first.room("head")
	var head: Vector3 = here + first.turned(skull, side) if skull != null else Vector3.ZERO
	var roots: Array[Vector3] = []
	for e in ends:
		var o: Array = e.of.get("off", [0, 0, 0])
		roots.append(here + first.turned(first.room(str(e.of["at"])) + Vector3(o[0], o[1], o[2]), side))
	if not _laid:
		_laid = true
		_wind = goal
		for i in ends.size():
			ends[i].lay(roots[i], first.turned(Vector3(-1, 0.2, 0), side))
			_root[i] = roots[i]
	# (he lies dead: no wind holds it up any more, it sinks to the floor: first.gd air)
	goal *= first.air()
	_left += clampf(dt, 0.0, 0.1)
	var steps := int(_left / STEP)
	for j in steps:
		_left -= STEP
		_wind = _wind.lerp(goal, 0.05)
		var k := float(j + 1) / steps
		for i in ends.size():
			# (its root carried smoothly from where it was to where it is)
			ends[i].step(_root[i].lerp(roots[i], k), _wind, a0, a1, float(ends[i].of.get("trunk", 8.5)), head, float(ends[i].of.get("head", 0.0)) if skull != null else 0.0, STEP)
	if steps > 0:
		for i in ends.size():
			_root[i] = roots[i]
	_hips = a0
	_neck = a1
	_head = head if skull != null else a1
	_lay(here)


## THE AIR ROUND HIM (src/art/first_scarf.ts airOf), by the way he faces and his left: from before him, but never straight up or down the picture: there a scarf stands on his head like a feather, so
## then it blows to the side its knot lies on, his left. Running up or down the picture it is blown further aside; running, it is lifted off what he carries.
func _air(ahead: Vector3, left: Vector3) -> Vector3:
	var across := RIGHT.dot(ahead)
	var near := TOW.dot(ahead)
	var to := -signf(across) if absf(across) > 0.3 else (signf(RIGHT.dot(left)) if absf(RIGHT.dot(left)) > 0.001 else 1.0)
	return RIGHT * (to * (72.0 + 0.4 * _pace * absf(near))) + TOW * clampf(-near * 124.0, -88.0, 88.0) + Vector3(0.0, 0.0, 34.0 + 0.15 * _pace * (1.0 - pow(maxf(0.0, near), 2.0)))


## (he is not shown new) Begun afresh when he is again.
func forget() -> void:
	_laid = false
	pts = [PackedVector2Array(), PackedVector2Array()]
	rims = []


func _shift(by: Vector3) -> void:
	for i in ends.size():
		_root[i] += by
		for k in ends[i].n:
			ends[i].p[k] += by
			ends[i].q[k] += by


## Its pieces now, on the screen from the floor point under him: (four corners as two triangles) those behind him, those before him.
func _lay(here: Vector3) -> void:
	pts = [PackedVector2Array(), PackedVector2Array()]
	cols = [PackedColorArray(), PackedColorArray()]
	rims = []
	for ei in range(ends.size() - 1, -1, -1):
		var e := ends[ei]
		var n := e.n
		var M := (n - 1) * 2
		var beat := float(e.of["beat"])
		var seed_ := float(e.of["seed"])
		var w: Array = e.of["w"]
		var add := float(e.of.get("shade", 0.0))
		# (a round line through its points)
		var at := PackedVector3Array()
		at.resize(M + 1)
		for m in M + 1:
			var i := m / 2
			if m % 2 == 0:
				at[m] = e.p[i]
			else:
				at[m] = (9.0 * (e.p[i] + e.p[i + 1]) - e.p[maxi(0, i - 1)] - e.p[mini(n - 1, i + 2)]) / 16.0
		# (`wave`, dots: however hard it is pulled, a wave runs down it: cloth is never a pole)
		var sway := float(e.of.get("wave", 0.0))
		if sway > 0.0 and first.air() > 0.0:
			for m in range(1, M + 1):
				var k := float(m) / M
				var along := (e.p[n - 1] - e.p[0]).normalized()
				at[m] += along.cross(EYE).normalized() * sway * sin(e.t * beat * TAU * 1.15 - k * 7.4 + seed_) * minf(1.0, k * 2.2)
		var L := PackedVector3Array()
		var C := PackedVector3Array()
		var R := PackedVector3Array()
		var across := Vector3.ZERO
		for m in M + 1:
			var k := float(m) / M
			var way := (at[mini(M, m + 1)] - at[maxi(0, m - 1)]).normalized()
			# (broadside to the eye as cloth in the wind lies, turned by the wave that runs down it)
			var a := way.cross(EYE).normalized()
			if across == Vector3.ZERO:
				if a.z < 0.0:
					a = -a
			elif a.dot(across) < 0.0:
				a = -a
			across = a
			var turn := 0.95 * sin(e.t * beat * 4.4 - k * 6.2 + seed_) * (0.35 + 0.65 * k) + 0.3
			var wd := a * cos(turn) + a.cross(way) * sin(turn)
			var wide := (lerpf(w[0], w[1], k / 0.55) if k < 0.55 else lerpf(w[1], w[2], (k - 0.55) / 0.45)) / 2.0
			var fold := way.cross(wd) * 0.34 * wide * sin(e.t * beat * 3.1 - k * 9.0 + seed_ * 2.0)
			L.append(at[m] + wd * wide)
			C.append(at[m] + fold)
			R.append(at[m] - wd * wide)
		# (its foot, torn into points)
		var tear: Array = e.of.get("tear", [])
		var T := (at[M] - at[M - 1]).normalized()
		_rim_of(here, L, R, C, tear, T)
		for i in tear.size():
			var a := _across(L[M], C[M], R[M], float(i) / tear.size())
			var b := _across(L[M], C[M], R[M], float(i + 1) / tear.size())
			_piece(e, here, [a, a.lerp(b, 0.7 if i % 2 else 0.3) + T * float(tear[i]), b], add)
		for m in range(M - 1, -1, -1):
			var one := [L[m], L[m + 1], C[m + 1], C[m]]
			var two := [C[m], C[m + 1], R[m + 1], R[m]]
			var up := (L[m] - R[m]).dot(EYE) > 0.0
			_piece(e, here, two if up else one, add)
			_piece(e, here, one if up else two, add)


## The line round one end: down its one edge, along the points of its foot, up the other. Where it is seen on its edge there is nothing for the light to stand round.
var rims: Array[PackedVector2Array] = []


func _on(v: Vector3, here: Vector3) -> Vector2:
	var d := v - here
	return Vector2((d.x - d.y) * 0.8164966, (d.x + d.y) * 0.4082483 - d.z)


func _rim_of(here: Vector3, L: PackedVector3Array, R: PackedVector3Array, C: PackedVector3Array, tear: Array, T: Vector3) -> void:
	var M := L.size() - 1
	var l := PackedVector2Array()
	var r := PackedVector2Array()
	var foot := PackedVector2Array()
	for m in M + 1:
		var a := _on(L[m], here)
		var b := _on(R[m], here)
		var n := (a - b).normalized()
		l.append(a + _past(n))
		r.append(b + _past(-n))
	var t := _on(here + T, here).normalized()
	for i in tear.size():
		var a := _across(L[M], C[M], R[M], float(i) / tear.size())
		var b := _across(L[M], C[M], R[M], float(i + 1) / tear.size())
		foot.append_array([_on(a.lerp(b, 0.7 if i % 2 else 0.3) + T * float(tear[i]), here) + _past(t), _on(b, here) + _past(t)])
	var one := PackedVector2Array()
	for m in M + 1:
		if l[m].distance_to(r[m]) > 1.6:
			one.append(l[m])
		else:
			if one.size() > 1:
				rims.append(one)
			one = PackedVector2Array()
	var wide: bool = l[M].distance_to(r[M]) > 1.6
	if wide:
		one.append_array(foot)
	for m in range(M, -1, -1):
		if l[m].distance_to(r[m]) > 1.6:
			one.append(r[m])
		else:
			if one.size() > 1:
				rims.append(one)
			one = PackedVector2Array()
	if one.size() > 1:
		rims.append(one)


## How far the dark line stands out of an edge that looks the way `n` on the screen.
static func _past(n: Vector2) -> Vector2:
	return Vector2(clampf(n.x * 2.0, 0.0, 1.0), clampf(n.y * 2.0, 0.0, 1.0))


static func _across(l: Vector3, c: Vector3, r: Vector3, u: float) -> Vector3:
	return l.lerp(c, u * 2.0) if u <= 0.5 else c.lerp(r, u * 2.0 - 1.0)


func _piece(e: End, here: Vector3, q: Array, add: float) -> void:
	var n: Vector3 = (q[1] - q[0]).cross(q[-1] - q[0]).normalized()
	if n.dot(EYE) < 0.0:
		n = -n
	var nx := n.dot(RIGHT)
	var ny := n.dot(UP)
	var nl := maxf(0.0, (nx * SUN.x + ny * SUN.y + n.dot(EYE) * SUN.z) / 1.0174)
	var c := e.tones[clampi(roundi(1.35 + 2.1 * nl + add), 0, e.tones.size() - 1)]
	# (before what of him is at its own height: his trunk; from the neck up his head)
	var p0: Vector3 = q[0]
	var by: Vector3 = _head if p0.z > _neck.z else _hips.lerp(_neck, clampf((p0.z - _hips.z) / maxf(1.0, _neck.z - _hips.z), 0.0, 1.0))
	var over := 1 if p0.dot(EYE) - p0.z * 0.5 > by.dot(EYE) - by.z * 0.5 + NEARER else 0
	var at: Array[Vector2] = []
	for v: Vector3 in q:
		var d := v - here
		at.append(Vector2((d.x - d.y) * 0.8164966, (d.x + d.y) * 0.4082483 - d.z))
	var P: PackedVector2Array = pts[over]
	P.append_array([at[0], at[1], at[2]])
	cols[over].append_array([c, c, c])
	if at.size() == 4:
		P.append_array([at[0], at[2], at[3]])
		cols[over].append_array([c, c, c])
	pts[over] = P


## Drawn on `ci`, his feet at `at`: what is behind him (`over` 0) or before him (1); `rim`: only the one dot of light round it, all of it.
func draw_on(ci: CanvasItem, at: Vector2, over: int, rim := false) -> void:
	var id := ci.get_canvas_item()
	if rim:
		# (two dots broad on its very edge: the inner one lies under the cloth itself, which is drawn over it)
		ci.draw_set_transform(at, 0.0, Vector2.ONE)
		for line in rims:
			ci.draw_polyline(line, RIM, 2.2)
		ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		return
	if pts[over].is_empty():
		return
	var many := _count(pts[over].size())
	for by: Vector2 in [Vector2(1, 0), Vector2(0, 1)]:
		ci.draw_set_transform(at + by, 0.0, Vector2.ONE)
		RenderingServer.canvas_item_add_triangle_array(id, many, pts[over], PackedColorArray([LINE]))
	ci.draw_set_transform(at, 0.0, Vector2.ONE)
	RenderingServer.canvas_item_add_triangle_array(id, many, pts[over], cols[over])
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


static var _counts := PackedInt32Array()
static func _count(n: int) -> PackedInt32Array:
	while _counts.size() < n:
		_counts.append(_counts.size())
	return _counts.slice(0, n)
