## WHAT THE DANCERS AND THE SHADES ANEW LAY ON THE FLOOR AND THROW (dancers_anew.gd DANCERS_ANEW, off; with it off nothing here is reached): where a
## blow of theirs will land, marked in their own trade, at the same place, of the same size and at the same times as before (garden_warn.gd):
##   a dancer      HER RIBBON unrolls round where she will spin, down both sides of the lane she will be flung along; the floor inside is scored
##                 with the turns of the waltz
##   a Reflection  THE FLOOR CRACKS LIKE A MIRROR: straight-edged plates, spreading from it, their outer edge lit
##   the Shape     its slates come round and close, blade after blade
## and a Reflection's shots: blades and lumps of broken glass, each drawing one torn sheet behind it.
## `strip` and `fan` are asked for as garden_warn.gd's are.
extends RefCounted

const GP := preload("res://scripts/act2/gp.gd")
const GW := preload("res://scripts/act3/garden_warn.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const DEEP := Color("#7a1450")
const PINK := Color("#d8306e")
const LIT := Color("#ff5a92")
const HOT := Color("#ffb4cc")
const DARK := Color("#120c1c")
const GLASS: Array[Color] = [Color("#20274e"), Color("#3c4a74"), Color("#667a9c"), Color("#98abc2"), Color("#cbd8e2"), Color("#ffffff")]
const FOG: Array[Color] = [Color("#171623"), Color("#262534"), Color("#3a394a"), Color("#545363"), Color("#bab8bd")]
static var _whose := ""


## Whose marks lie where `<kind>:warn` is asked for: these, or garden_warn.gd's own.
static func of(name: String):
	_whose = name.get_slice(":", 0)
	return load("res://scripts/dancers_marks.gd") if _whose in ["dancer", "reflection", "hshape"] else GW


static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


## (a floor point in the picture's own dots)
static func _px(w: Vector2) -> Vector2:
	return GP.at(w.x, w.y) * 2.0


## A flat piece, `pts` floor points or points of the picture.
static func _piece(c: CanvasItem, pts: PackedVector2Array, col: Color, a: float) -> void:
	if a > 0.01 and pts.size() >= 3 and absf(_area(pts)) > 1.5:
		c.draw_colored_polygon(pts, Color(col, a))


static func _area(p: PackedVector2Array) -> float:
	var s := 0.0
	for i in p.size():
		s += p[i].cross(p[(i + 1) % p.size()])
	return s / 2.0


## A crack or an edge from `a` to `b` in whole dots of the game.
static func _run(c: CanvasItem, a: Vector2, b: Vector2, col: Color, alpha: float, w := 1.0) -> void:
	var p := a / 2.0
	var q := b / 2.0
	var n := maxi(1, ceili(maxf(absf(q.x - p.x), absf(q.y - p.y))))
	for i in n + 1:
		var u := p.lerp(q, float(i) / n)
		GP.dot(c, u.x, u.y, col, w, 1.0, alpha)


# ---------------------------------------------------------------------------------------------------------------- HER RIBBON
## A ribbon along `at` (0 to 1 -> a floor point), as far as `far`, turning over and over on itself.
static func _ribbon(c: CanvasItem, at: Callable, long: float, far: float, k: float, t: float, a: float) -> void:
	var n := maxi(6, ceili(long / 0.055))
	var top := LIT.lerp(HOT, _sm((k - 0.72) / 0.2))
	for i in n + 1:
		var q := float(i) / n
		if q > far:
			return
		var w: Vector2 = at.call(q)
		var p := GP.at(w.x, w.y)
		# (how it lies: its face, its edge, its back)
		var turn := sin(q * long * 3.1 + 1.3 * sin(q * long * 1.7) + t * 1.6)
		var wide := 1.0 + roundf(5.4 * absf(turn) * (0.75 + 0.25 * sin(q * long * 2.3)))
		var end := clampf(minf((far - q) * long / 0.3, 1.0), 0.25, 1.0)
		wide = maxf(1.0, roundf(wide * end))
		GP.dot(c, p.x, p.y + 1.0 + wide, DARK, 2.0, 1.0, 0.45 * a)
		GP.dot(c, p.x, p.y - wide / 2.0, top if turn > 0.0 else PINK, 2.0, wide, a)
		GP.dot(c, p.x, p.y - wide / 2.0 + wide - 1.0, PINK if turn > 0.0 else DEEP, 2.0, 1.0, a)
		# (its sheen, where it lies broadest)
		if wide >= 5.0 and turn > 0.0:
			GP.dot(c, p.x, p.y - wide / 2.0 + 1.0, HOT, 2.0, 1.0, a)


## (the turns of a waltz scored in the floor: arcs of dark polish, one lit on its near side)
static func _turns(c: CanvasItem, mid: Callable, n: int, r: float, k: float, t: float, a: float) -> void:
	for i in n:
		var m: Vector2 = mid.call((i + 0.5) / n)
		var b0 := GP.hash(i, 1, 811) * TAU + t * 0.8
		var rr := r * (0.45 + 0.4 * GP.hash(i, 2, 811))
		var s := 0.0
		while s < 2.6 * _sm(k / 0.4 - 0.1 * (i % 3)):
			var w := m + Vector2.from_angle(b0 + s) * rr
			var p := GP.at(w.x, w.y)
			GP.dot(c, p.x, p.y, DARK, 3.0, 2.0, a * 0.5 * (1.0 - s / 3.4))
			if s < 1.3:
				GP.dot(c, p.x, p.y + 2.0, PINK, 2.0, 1.0, a * 0.6 * (1.0 - s / 1.4))
			s += 0.075 / rr


# ---------------------------------------------------------------------------------------------------------------- THE CRACKED FLOOR
## Plates between the runs `rows` (each a list of floor points from the near end out), `far` as much of them as is cracked yet.
static func _plates(c: CanvasItem, rows: Array, far: float, k: float, a: float, closed: bool) -> void:
	var m := rows.size() if closed else rows.size() - 1
	var hot := _sm((k - 0.72) / 0.2)
	for i in m:
		var A: Array = rows[i]
		var B: Array = rows[(i + 1) % rows.size()]
		var n := A.size() - 1
		for j in n:
			var q := float(j) / n
			if q >= far:
				break
			var f := clampf((far - q) * n, 0.0, 1.0)
			var a0 := _px(A[j])
			var b0 := _px(B[j])
			var a1 := _px((A[j] as Vector2).lerp(A[j + 1], f))
			var b1 := _px((B[j] as Vector2).lerp(B[j + 1], f))
			var h := GP.hash(i * 7 + j, 3, 827)
			# (each plate tips its own way: one shows light, the next dark; a slanting light across some)
			_piece(c, PackedVector2Array([a0, a1, b1, b0]), GLASS[1 + int(h * 3.99)] if h > 0.45 else GLASS[0], a * (0.3 + 0.24 * h + 0.16 * hot))
			if h > 0.62:
				_piece(c, PackedVector2Array([a0.lerp(a1, 0.3), a0.lerp(a1, 0.62), b0.lerp(b1, 0.5), b0.lerp(b1, 0.24)]), GLASS[4], a * 0.34)
			_run(c, a0, a1, GLASS[3], a * 0.62)
			_run(c, a0 + Vector2(0, 2), a1 + Vector2(0, 2), DARK, a * 0.5)
			if j > 0:
				_run(c, a0, b0, GLASS[3], a * 0.5)
			# (the outer edge: what will be struck ends here)
			if f >= 1.0 and j == n - 1:
				_run(c, a1 + Vector2(0, 2), b1 + Vector2(0, 2), DEEP, a, 2.0)
				_run(c, a1, b1, LIT.lerp(HOT, hot), a, 2.0)


## garden_warn.gd strip, in their own trade.
static func strip(c: CanvasItem, at: Vector2, f: Vector2, hand: int, from: float, to: float, left0: float, left1: float, k: float, t: float) -> void:
	if k < 0.0 or k > 1.0:
		return
	var p := func(fwd: float, left: float) -> Vector2: return A1.beside(at, f, hand, fwd, left)
	var a := 0.55 + 0.45 * _sm(k / 0.3)
	var far := _sm(k / 0.32)
	var long := to - from
	if _whose == "reflection":
		var n := maxi(3, roundi(long / 0.62))
		var rows := []
		for r in 3:
			var row := []
			for j in n + 1:
				var in0 := 0.0 if r != 1 else (GP.hash(j, 5, 831) - 0.5) * 0.5
				var u := 0.0 if j == 0 or j == n else (GP.hash(j * 3 + r, 6, 831) - 0.5) * 0.7
				row.append(p.call(from + long * (j + u) / n, lerpf(left0, left1, 0.5 * r + in0 * 0.6)))
			rows.append(row)
		_plates(c, rows, far, k, a, false)
		for r in [0, 2]:
			for j in n:
				if float(j + 1) / n <= far + 0.01:
					_run(c, _px(rows[r][j]), _px(rows[r][j + 1]), LIT.lerp(HOT, _sm((k - 0.72) / 0.2)), a, 2.0)
		return
	_turns(c, func(q: float): return p.call(from + long * q, (left0 + left1) / 2.0), maxi(2, roundi(long * far / 1.15)), (left1 - left0) / 2.0, k, t, a)
	for s in [0, 1]:
		var left: float = left1 if s else left0
		# (it does not lie quite straight; at the far end it runs in and round, a tail left over)
		_ribbon(c, func(q: float):
			var x := q * (long + 0.9)
			var sway := 0.055 * sin(x * 2.3 + s * 2.0 + t * 1.1)
			if x <= long:
				return p.call(from + x, left + sway)
			var u := (x - long) / 0.9
			return p.call(to + 0.1 * sin(u * 5.0), lerpf(left, (left0 + left1) / 2.0, u * 0.92) + sway), long + 0.9, far, k, t, a)


## garden_warn.gd fan, in their own trade.
static func fan(c: CanvasItem, at: Vector2, f: Vector2, hand: int, b0: float, b1: float, r: float, k: float, t: float) -> void:
	if k < 0.0 or k > 1.0:
		return
	var p := func(b: float, d: float) -> Vector2: return A1.beside(at, f, hand, cos(b) * d, sin(b) * d)
	var a := 0.55 + 0.45 * _sm(k / 0.3)
	var far := _sm(k / 0.32)
	var whole := b1 - b0 > TAU - 0.05
	match _whose:
		"reflection":
			var n := maxi(4, ceili((b1 - b0) * maxf(1.0, r) / 0.95))
			var deep := maxi(2, ceili(r / 0.62))
			var rows := []
			for i in n + (0 if whole else 1):
				var row := []
				var edge := not whole and (i == 0 or i == n)
				var b := lerpf(b0, b1, (i + (0.0 if edge else (GP.hash(i, 1, 829) - 0.5) * 0.4)) / n)
				for j in deep + 1:
					var u := 0.0 if j == 0 or j == deep else (GP.hash(i * 5 + j, 2, 829) - 0.5) * 0.55
					var bend := 0.0 if edge or j == 0 or j == deep else (GP.hash(i * 5 + j, 3, 829) - 0.5) * 0.3 / n * (b1 - b0)
					row.append(p.call(b + bend, r * (j + u) / deep * (1.0 / cos((b1 - b0) / n / 2.0) if j == deep else 1.0) if j > 0 else 0.06))
				rows.append(row)
			_plates(c, rows, far, k, a, whole)
			if not whole:
				for i in [0, n]:
					_run(c, _px(rows[i][0]), _px((rows[i][0] as Vector2).lerp(rows[i][deep], far)), LIT.lerp(HOT, _sm((k - 0.72) / 0.2)), a, 2.0)
		"hshape":
			# (blades of its fog, coming round and in: shut on the round itself as the blow lands)
			var n := 9
			var hot := _sm((k - 0.72) / 0.2)
			# (the field of pink under it, as wide as it will take; the fog on the floor drawing in over that)
			var field := PackedVector2Array()
			for i in 28:
				field.append(_px(at + Vector2.from_angle(i * TAU / 28.0) * r))
			_piece(c, field, PINK, _sm(k / 0.25) * (0.2 + 0.2 * hot))
			for i in 16:
				var u := fposmod(k * 1.7 + GP.hash(i, 5, 833), 1.0)
				var b := i * TAU / 16.0 + 1.2 * u
				var far0 := r * lerpf(1.75, 0.25, u)
				var rag := PackedVector2Array()
				for q in [[0.0, 0.0], [0.16, 0.07], [0.36, 0.04], [0.52, 0.0], [0.3, -0.05], [0.12, -0.04]]:
					rag.append(_px(at + Vector2.from_angle(b - float(q[0])) * (far0 + r * float(q[1]) * 1.6)))
				_piece(c, rag, FOG[2 + i % 2], a * 0.75 * sin(PI * u))
			for i in n:
				var on := _sm(k / 0.2 - 0.06 * i)
				if on <= 0.0:
					continue
				var s := float(i) / n * TAU + 1.9 * (1.0 - k) * (1.0 - k)
				var rr := r * (1.0 + 0.42 * (1.0 - _sm(k / 0.85)))
				var wide := TAU / n * 1.32
				var outer := PackedVector2Array()
				var inner := PackedVector2Array()
				for j in 7:
					var q := j / 6.0
					var b := s + wide * q * on
					outer.append(_px(at + Vector2.from_angle(b) * rr * (0.95 + 0.2 * q * q)))
					inner.append(_px(at + Vector2.from_angle(b) * (rr * (0.95 + 0.2 * q * q) - r * 0.36 * sin(PI * minf(1.0, 0.12 + q * 0.88)) * (0.7 + 0.5 * GP.hash(i, 1, 833)))))
				inner.reverse()
				var body := outer.duplicate()
				body.append_array(inner)
				_piece(c, body, FOG[i % 2], a * 0.9)
				for j in 6:
					_run(c, inner[j], inner[j + 1], FOG[4] if j > 2 else FOG[3], a * 0.8)
					_run(c, outer[j] + Vector2(0, 2), outer[j + 1] + Vector2(0, 2), DEEP, a)
					_run(c, outer[j], outer[j + 1], LIT.lerp(HOT, hot), a, 2.0)
		_:
			_turns(c, func(q: float): return at + Vector2.from_angle(q * TAU) * r * 0.42, 5, r * 0.55, k, t, a)
			# (thrown down in one turn and a third: it ruffles as it goes, and its loose end runs out past where it began)
			var u := (b1 - b0) * 1.0 + (1.5 if whole else 0.0)
			_ribbon(c, func(q: float):
				var b := q * u
				var over := maxf(0.0, b - (b1 - b0))
				return p.call(b0 + b + 0.3, r * (1.0 + 0.05 * sin(b * 5.0 + 0.7) + 0.02 * sin(b * 11.0 + t * 1.4) + 0.2 * over * over)), u * r, far, k, t, a)


# ---------------------------------------------------------------------------------------------------------------- THROWN GLASS
## One torn sheet behind what flies: broad at it, in rags behind; `d` its way on the picture, `long`, `wide` dots.
static func _sheet(c: CanvasItem, at: Vector2, d: Vector2, long: float, wide: float, t: float, a: float) -> void:
	var s := Vector2(-d.y, d.x)
	var tick := floori(t * 24.0)
	for lay in 2:
		var w := wide * (1.0 if lay == 0 else 0.55)
		var l := long * (1.0 if lay == 0 else 0.72)
		var pts := PackedVector2Array([at + s * w * 0.9, at + d * w * 0.5, at - s * w * 0.9])
		# (its torn end: four tongues of unlike length)
		for i in 7:
			var q := i / 6.0
			var side := lerpf(-1.0, 1.0, q)
			var back := l * (0.92 - 0.35 * absf(side)) * (0.75 + 0.5 * GP.hash(i, tick, 839 + lay)) if i % 2 == 0 else l * (0.3 + 0.2 * GP.hash(i, tick, 843))
			pts.append(at - d * back + s * side * w * (0.5 if i % 2 == 0 else 0.8))
		c.draw_colored_polygon(pts, Color(DEEP if lay == 0 else LIT, a * (0.72 if lay == 0 else 0.8)))


## A blade of broken glass, its point to `d`: a lit face, a shaded one, a glint; `turn` how far it has turned about its length.
static func _blade(c: CanvasItem, at: Vector2, d: Vector2, long: float, wide: float, turn: float) -> void:
	var s := Vector2(-d.y, d.x) * wide
	var lie := cos(turn)
	var tip := at + d * long * 0.6
	var tail := at - d * long * 0.4
	var ridge := at + s * 0.35 * lie
	c.draw_colored_polygon(PackedVector2Array([tip + d * 3.0, at + s * 1.4 + d * 2.0, tail - d * 3.0, at - s * 1.4]), PINK)
	c.draw_colored_polygon(PackedVector2Array([tip, at + s + d * 2.0, tail + s * 0.4, ridge]), GLASS[4] if lie > 0.0 else GLASS[2])
	c.draw_colored_polygon(PackedVector2Array([tip, ridge, tail - s * 0.2, at - s]), GLASS[1] if lie > 0.0 else GLASS[3])
	c.draw_rect(Rect2((tip - d * 4.0).snapped(Vector2(2, 2)), Vector2(2, 2)), GLASS[5])


static func _shadow(c: CanvasItem, w: Vector2) -> void:
	var p := GP.at(w.x, w.y)
	GP.dot(c, p.x - 3.0, p.y, DARK, 7.0, 1.0, 0.4)
	GP.dot(c, p.x - 2.0, p.y + 1.0, DARK, 5.0, 1.0, 0.4)


## A splinter of the mirror cut to an outline (`pts`: along its way, across it; its first half its lit side, `ridge` where the light breaks), pink at its edge;
## `turn` how far it has turned about its length: its breadth goes and comes, light and dark change sides.
static func _cut(c: CanvasItem, at: Vector2, d: Vector2, pts: Array, turn: float) -> void:
	var s := Vector2(-d.y, d.x)
	var lie := cos(turn)
	var flat := (0.45 + 0.55 * absf(lie))
	var one := PackedVector2Array()
	var two := PackedVector2Array()
	var all := PackedVector2Array()
	for q in pts:
		all.append(at + d * float(q[0]) + s * float(q[1]) * flat)
	for q in pts:
		one.append(at + d * float(q[0]) + s * maxf(0.0, float(q[1])) * flat)
		two.append(at + d * float(q[0]) + s * minf(0.0, float(q[1])) * flat)
	for o in [Vector2(-2, 0), Vector2(2, 0), Vector2(0, -2), Vector2(0, 2)]:
		_poly(c, all, PINK, o)
	_poly(c, all, GLASS[2], Vector2.ZERO)
	_poly(c, one, GLASS[4] if lie > 0.0 else GLASS[1], Vector2.ZERO)
	_poly(c, two, GLASS[1] if lie > 0.0 else GLASS[4], Vector2.ZERO)
	# (a slant of light through it)
	if absf(lie) > 0.75:
		c.draw_rect(Rect2((at + d * 6.0).snapped(Vector2(2, 2)), Vector2(2, 2)), GLASS[5])


static func _poly(c: CanvasItem, pts: PackedVector2Array, col: Color, by: Vector2) -> void:
	var tri := Geometry2D.triangulate_polygon(pts)
	for i in range(0, tri.size(), 3):
		var t := PackedVector2Array([pts[tri[i]] + by, pts[tri[i + 1]] + by, pts[tri[i + 2]] + by])
		if absf(_area(t)) > 0.3:
			c.draw_colored_polygon(t, col)


## (a flask: its neck, its broken lip, its belly)
const VIAL := [[15, 3], [13, -3.5], [6, -3], [1, -8.5], [-9, -8], [-13, 0], [-10, 7.5], [0, 8.5], [6, 3]]
const ARROW := [[30, 0], [15, 7], [17, 2.4], [-17, 1.8], [-27, 7], [-22, 0.4], [-27, -6], [-17, -1.8], [17, -2.4], [15, -7]]
const BOLT := [[24, 0], [12, 9], [4, 5], [-10, 6.5], [-20, 2.5], [-15, 0.4], [-22, -3.5], [-9, -5.5], [5, -5], [12, -9]]
## (the haft and the head: the head's edge a broken crescent)
const AXE := [[24, 2], [23, 7], [29, 17], [17, 21], [3, 18], [9, 8], [8, 2], [-26, 2.4], [-24, -2.4], [8, -2.4], [12, -9], [22, -4]]


## An arrow, a bolt, an axe, each a splinter cut to its shape, out along its way (marks18.gd), at `w` on the floor going `f`.
static func shot(c: CanvasItem, look: String, w: Vector2, f: Vector2, back: bool, t: float) -> void:
	var at := _px(w) - Vector2(0, 28)
	var d := (_px(w + f * 0.5) - _px(w)).normalized() * (-1.0 if back else 1.0)
	_shadow(c, w)
	if look == "axe":
		# (end over end)
		_sheet(c, at, d, 62.0, 13.0, t, 0.9)
		_cut(c, at, Vector2.from_angle(t * 15.0), AXE, 0.4)
		return
	_sheet(c, at - d * 8.0, d, 58.0 if look == "arrow" else 66.0, 6.5 if look == "arrow" else 10.0, t, 0.92)
	_cut(c, at, d, ARROW if look == "arrow" else BOLT, t * 13.0)


## The wave: a wall of splinters standing up out of the floor as it goes, broken off behind.
static func wave(c: CanvasItem, from: Vector2, f: Vector2, along: float, half: float, fade: float, t: float) -> void:
	var side := Vector2(-f.y, f.x)
	var order := []
	for i in 11:
		var q := i / 5.0 - 1.0
		var bow := 0.3 * (1.0 - q * q)
		order.append([from + f * (along + bow) + side * q * half, i, q])
	order.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)
	var d := (_px(from + f * 0.5) - _px(from)).normalized()
	# (what it tears up behind it: one low sheet)
	var pts := PackedVector2Array()
	for i in 7:
		var q := i / 3.0 - 1.0
		pts.append(_px(from + f * (along + 0.2 * (1.0 - q * q)) + side * q * half))
	for i in range(6, -1, -1):
		var q := i / 3.0 - 1.0
		pts.append(_px(from + f * (along - (0.9 if i % 2 else 0.35) * (0.7 + 0.5 * GP.hash(i, floori(t * 20.0), 851))) + side * q * half * 0.92))
	c.draw_colored_polygon(pts, Color(DEEP, 0.55 * (0.4 + 0.6 * fade)))
	for o in order:
		var i: int = o[1]
		var high := (18.0 + 22.0 * GP.hash(i, 1, 853)) * (1.0 - 0.45 * absf(o[2])) * (0.55 + 0.45 * fade) * (0.85 + 0.3 * GP.hash(i, floori(t * 15.0), 854))
		var p := _px(o[0])
		var lean := d * (5.0 + 6.0 * GP.hash(i, 2, 853)) + Vector2(o[2] * 5.0, 0.0)
		var w := 5.0 + 4.0 * GP.hash(i, 3, 853)
		var top := p + Vector2(lean.x, -high + lean.y * 0.4)
		c.draw_colored_polygon(PackedVector2Array([p + Vector2(-w - 2.0, 2.0), top + Vector2(0, -4.0), p + Vector2(w + 2.0, 2.0)]), PINK)
		c.draw_colored_polygon(PackedVector2Array([p + Vector2(-w, 0.0), top, p + Vector2(-w * 0.1, 3.0)]), GLASS[4])
		c.draw_colored_polygon(PackedVector2Array([p + Vector2(-w * 0.1, 3.0), top, p + Vector2(w, 0.0)]), GLASS[1])


## A lump of it lobbed (an orb, a vial): five-sided, turning over, the enemy's light shut in it.
static func lump(c: CanvasItem, w: Vector2, up: float, d: Vector2, t: float, big: bool) -> void:
	var at := _px(w) - Vector2(0, up * 2.0 + 12.0)
	var r := 11.0 if big else 8.0
	_shadow(c, w)
	_sheet(c, at, d, r * 3.4, r * 0.8, t, 0.85)
	if not big:
		_cut(c, at, Vector2.from_angle(t * 9.0), VIAL, t * 5.0)
		return
	var P := PackedVector2Array()
	var O := PackedVector2Array()
	for i in 5:
		var e := Vector2.from_angle(t * 8.0 + i * TAU / 5.0) * (0.82 + 0.3 * GP.hash(i, 1, 857))
		P.append(at + e * r)
		O.append(at + e * (r + 2.5))
	c.draw_colored_polygon(O, PINK)
	for i in 5:
		var q := P[(i + 1) % 5]
		var lit := ((P[i] + q) / 2.0 - at).normalized().dot(Vector2(-0.7, -0.7))
		c.draw_colored_polygon(PackedVector2Array([at, P[i], q]), GLASS[clampi(roundi(2.4 + lit * 2.6), 0, 5)])
	c.draw_colored_polygon(PackedVector2Array([at + Vector2(-r, 0.0) * 0.36, at + Vector2(0.0, -r) * 0.42, at + Vector2(r, 0.0) * 0.36, at + Vector2(0.0, r) * 0.42]), LIT)
	c.draw_rect(Rect2(at.snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(2, 2)), GLASS[5])


# ---------------------------------------------------------------------------------------------------------------- THE FLOOR BROKEN
## Where a lump of it bursts or a Reflection's great blow comes down: the plates the floor had cracked into heave up and fall outward, splinters thrown
## off them. Two halves among the figures, what is behind the middle and what is before it; gone by itself.
class Broken extends Node2D:
	const LONG := 0.62
	var at := Vector2.ZERO
	var r := 1.0
	var near := false
	var t := 0.0
	var own := 0
	## (a shot's own breaking: no hole, no plates, its splinters thrown from as high as it flew)
	var small := false

	func _on(w: Vector2) -> Vector2:
		return GP.at(w.x, w.y) * 2.0

	func _process(dt: float) -> void:
		t += dt
		if t >= LONG:
			queue_free()
		queue_redraw()

	## (three corners or four, laid as they are: a shard nearly flat is no shape that could be cut into triangles)
	func _shard(pts: Array, c: Color) -> void:
		var cs := PackedColorArray()
		cs.resize(pts.size())
		cs.fill(c)
		draw_primitive(PackedVector2Array(pts), cs, PackedVector2Array())

	func _draw() -> void:
		draw_set_transform(-position)
		var k := t / LONG
		var up := sin(PI * minf(1.0, pow(k, 0.55))) if k < 1.0 else 0.0
		var fade := clampf((1.0 - k) / 0.35, 0.0, 1.0)
		if small:
			_splinters(k, fade, 14, 28.0)
			return
		if not near:
			# (the hole it leaves: dark, ragged, the enemy's light deep in it)
			for lay in 2:
				var pts := PackedVector2Array()
				for i in 14:
					var rr := r * (0.92 if lay == 0 else 0.5) * minf(1.0, 0.45 + k * 5.0) * (0.72 + 0.4 * GP.hash(i, own, 861 + lay))
					pts.append(_on(at + Vector2.from_angle(i * TAU / 14.0) * rr))
				draw_colored_polygon(pts, Color(DARK if lay == 0 else PINK, (0.7 if lay == 0 else 0.9 * (1.0 - k)) * fade))
		var row := []
		for i in 15:
			var b := (i + 0.6 * GP.hash(i, own, 863)) * TAU / 15.0
			var w: Vector2 = at + Vector2.from_angle(b) * r * ((0.3 + 0.5 * GP.hash(i, own, 864)) + 0.3 * k)
			if (w.x + w.y > at.x + at.y) == near:
				row.append([w, i, b])
		row.sort_custom(func(p, q): return p[0].x + p[0].y < q[0].x + q[0].y)
		for o in row:
			var i: int = o[1]
			var p: Vector2 = _on(o[0])
			var out: Vector2 = (_on(at + Vector2.from_angle(o[2])) - _on(at)).normalized()
			var high := (20.0 + 26.0 * GP.hash(i, own, 865)) * up * (0.7 + 0.3 * r) * (0.58 if near else 1.0)
			if high < 2.0:
				continue
			var wide := 5.0 + 6.0 * GP.hash(i, own, 866)
			var top: Vector2 = p + Vector2(out.x * (4.0 + 26.0 * k), -high + out.y * 10.0 * k)
			var side := Vector2(wide, wide * 0.3 * (1.0 if i % 2 else -1.0))
			var lit := i % 3 != 0
			_shard([p - side * 1.35, top + Vector2(-wide * 0.3, -3.0), top + Vector2(wide * 0.6, 1.0), p + side * 1.35], Color(PINK, fade))
			_shard([p - side, top, p + side * 0.1], Color(GLASS[4 if lit else 3], fade))
			_shard([p + side * 0.1, top, top + Vector2(wide * 0.5, 3.0), p + side], Color(GLASS[1 if lit else 0], fade))
		_splinters(k, fade, 10, 0.0)

	func _splinters(k: float, fade: float, n: int, from: float) -> void:
		for i in n:
			if (i % 2 == 0) == near:
				var b := GP.hash(i, own, 871) * TAU
				var g := r * (0.3 + (0.7 + 0.6 * GP.hash(i, own, 872)) * sqrt(k))
				var p: Vector2 = _on(at + Vector2.from_angle(b) * g) - Vector2(0.0, (34.0 + 40.0 * GP.hash(i, own, 873)) * 4.0 * k * (1.0 - k) * 0.7 + from * (1.0 - k * k))
				var e := Vector2.from_angle(b + t * 14.0) * (2.5 + 3.5 * GP.hash(i, own, 874))
				# (no two alike: slivers, corners, one or two broad ones)
				var thin := 0.25 + 0.6 * GP.hash(i, own, 875)
				var long := 1.1 + 1.5 * GP.hash(i, own, 876) * (1.0 - thin * 0.5)
				var o := e.orthogonal() * thin
				if from > 0.0:
					draw_colored_polygon(PackedVector2Array([p + e * long * 1.25, p + o * 1.7 + e * 0.3, p - e * 0.9, p - o * 1.2]), Color(PINK, fade))
				draw_colored_polygon(PackedVector2Array([p + e * long, p + o + e * 0.3, p - e * 0.6, p - o * 0.6]), Color(GLASS[[1, 4, 3, 5, 2, 0][i % 6]], fade))


static func burst(P, at: Vector2, r: float, small := false) -> void:
	if P == null or P.stands == null:
		return
	for near in [false, true]:
		var n := Broken.new()
		n.at = at
		n.r = r
		n.near = near
		n.small = small
		n.own = floori(P._clock * 30.0) % 997
		n.position = Vector2(_px(at).x, (at.x + at.y + (0.04 if near else -0.04)) * 16.0)
		P.stands.add_child(n)


## A shot stopped (it has struck, or a wall has, or it has flown its way): it breaks there, once.
static func broke(P, p: Dictionary, at: Vector2) -> void:
	if not p.get("dm_broke", false):
		p["dm_broke"] = true
		burst(P, at, 0.55, true)
