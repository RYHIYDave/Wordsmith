## THE RIME SHADE'S LINE, PAINTED AS THE GAME PAINTS IT (art/rime_shade_fx.ts markPainted, linePainted; render/act1_fx/rshade.ts): its
## mark, its crust of rime and its creeping front, and its crystals, each on the part of the art's canvas the line covers (lineBox),
## painted afresh fifteen times a second as its clock runs. The line can run any way at all (straight at where he stood), so it is
## painted here, not taken from pictures made before.
extends RefCounted

const GP := preload("res://scripts/act2/gp.gd")

const TILE3 := 39.191835884530846
const G := 0.816496580927726
## (FX_CANVAS: its anchor the Rime Shade's floor point)
const CW := 640
const CH := 400
const CAX := 320
const CAY := 200
## (RIME_LINE: where it begins, how long, how far either side, its pace; how long each stretch lies, melting over the last)
const FROM := 0.45
const LONG := 6.0
const HALF := 0.5
const PACE := 3.5
const LIES := 3.0
const MELT := 0.8
const MARK_IN := 0.15
## (RS_BREATH: the mark laid out from, its breath out at, the warning's end)
const MARK := 0.25
const HIT := 25.0 / 30.0
const WARN_END := 0.733
const GONE := LONG / PACE + LIES
## (FROZEN.hold: how long he is held)
const FROZEN_HOLD := 0.8
## (RS_FROST, RS_ICE, FX_PINK)
const FROST := ["#40444e", "#686e7c", "#9ca6b8", "#cdd4de", "#eef2f6"]
const ICE := ["#50555f", "#7f8796", "#b2bac8", "#dce2ea", "#f6f8fb"]
const PINK := ["#e0287a", "#ff7aa8", "#7a1058"]

static var _crystals: Array = []
static var _rgb := {}
## (how solid the pen lays: 255; less only under THE SHADE ANEW's crust, the paving seen through it)
static var _a := 255


static func _c01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


static func _smooth(k: float) -> float:
	var v := _c01(k)
	return v * v * (3.0 - 2.0 * v)


static func line_front(t: float) -> float:
	return -1.0 if t < 0.0 else FROM + minf(LONG, PACE * t)


static func reaches_at(d: float) -> float:
	if d < FROM - 1e-9 or d > FROM + LONG + 1e-9:
		return -1.0
	return (d - FROM) / PACE


static func rime_left(age: float) -> float:
	if age < 0.0:
		return 0.0
	return 1.0 - _smooth((age - (LIES - MELT)) / MELT)


## lineView: seen from in front where its left lies toward the screen's right, truly from behind where it lies toward the left; and
## how far it is turned to its left off the way its picture faces: [back, turn].
static func line_view(f: Vector2) -> Array:
	if f.x + f.y >= 0.0:
		return [false, atan2(-f.y, f.x)]
	return [true, atan2(-f.x, -f.y)]


## fxAt: a point of the floor (`fwd` tiles before it, `side` to its left, `up` picture pixels over the floor) on the canvas.
static var _turn := 0.0
static var _turn_c := 1.0
static var _turn_s := 0.0


static func fx_at(back: bool, fwd: float, side: float, up: float, turn: float) -> Vector2:
	# (one line's turn is asked for thousands of times over)
	if turn != _turn:
		_turn = turn
		_turn_c = cos(turn)
		_turn_s = sin(turn)
	var f := (fwd * _turn_c - side * _turn_s) * TILE3
	var l := (fwd * _turn_s + side * _turn_c) * TILE3
	if not back:
		return Vector2(CAX + G * (f + l), CAY + G * 0.5 * (f - l) - up)
	return Vector2(CAX + G * (f - l), CAY + G * 0.5 * (-f - l) - up)


## lineBox: the part of the canvas one line covers (with a margin, on whole game pixels): Rect2i.
static func line_box(back: bool, turn: float) -> Rect2i:
	var x0 := INF
	var y0 := INF
	var x1 := -INF
	var y1 := -INF
	for a in [FROM - 0.3, FROM + LONG + 0.4]:
		for s in [-HALF * 1.4, HALF * 1.4]:
			for up in [0.0, 36.0]:
				var p := fx_at(back, a, s, up, turn)
				x0 = minf(x0, p.x)
				y0 = minf(y0, p.y)
				x1 = maxf(x1, p.x)
				y1 = maxf(y1, p.y)
	var m := 12.0
	var x := maxi(0, floori((x0 - m) / 2.0) * 2)
	var y := maxi(0, floori((y0 - m) / 2.0) * 2)
	var hx := mini(CW, ceili((x1 + m) / 2.0) * 2)
	var hy := mini(CH, ceili((y1 + m) / 2.0) * 2)
	return Rect2i(x, y, hx - x, hy - y)


## A picture's pixels, its box's size: RGBA, all clear.
static func blank(b: Rect2i) -> PackedByteArray:
	var d := PackedByteArray()
	d.resize(b.size.x * b.size.y * 4)
	return d


static func _col(c: String) -> PackedByteArray:
	if not _rgb.has(c):
		var k := Color(c)
		_rgb[c] = PackedByteArray([k.r8, k.g8, k.b8])
	return _rgb[c]


## The art's pen: a whole pixel of the canvas (only where nothing is yet, if `under`), in the box's picture.
## (a colour as its four bytes in one: red, green, blue, whole)
static var _ink := {}


static func _ink_of(c: String) -> int:
	var k := _col(c)
	_ink[c] = k[0] | (k[1] << 8) | (k[2] << 16) | (255 << 24)
	return _ink[c]


static func _pen(d: PackedByteArray, b: Rect2i, x: float, y: float, c: String, under := false) -> void:
	# (fifty thousand of these a frame where many lines lie: nothing asked twice, docs/audit/2026-12-23/frame/NUMBERS.md)
	var X := floori(x + 0.5)
	var Y := floori(y + 0.5)
	if X < 1 or Y < 1 or X >= CW - 1 or Y >= CH - 1:
		return
	var bx := X - b.position.x
	var by := Y - b.position.y
	if bx < 0 or by < 0 or bx >= b.size.x or by >= b.size.y:
		return
	var i := (by * b.size.x + bx) * 4
	if under and d[i + 3] != 0:
		return
	d.encode_u32(i, _ink[c] if _ink.has(c) else _ink_of(c))
	if _a != 255:
		d[i + 3] = _a


## markPainted: THE MARK, `t` seconds into its breath: laid out toward him, its edges dashed in the enemy's pink, a chevron down it
## every tile; brighter as it is about to come; gone under the rime where it has crept over it.
static func paint_mark(d: PackedByteArray, b: Rect2i, t: float, back: bool, turn: float) -> void:
	var since := t - MARK
	if since < 0.0:
		return
	var after := t - HIT
	if after > LONG / PACE + 0.1:
		return
	var up_to := FROM + LONG * _smooth(since / MARK_IN)
	var front := line_front(after)
	var hot := t > WARN_END - 0.2 and t < HIT and floori(t * 15.0) % 2 == 0
	if preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade"):
		_paint_cracks(d, b, up_to, front, hot, back, turn)
		return
	var a := FROM
	while a <= up_to:
		if a >= front + 0.15:
			var i := GP.rnd(a / 0.05)
			if i % 5 < 3:
				for sd in [1.0, -1.0]:
					var p := fx_at(back, a, sd * HALF, 0.0, turn)
					_pen(d, b, p.x, p.y, PINK[1] if hot else PINK[0], true)
					_pen(d, b, p.x + 1, p.y, PINK[0], true)
					_pen(d, b, p.x, p.y + 1, PINK[2], true)
					_pen(d, b, p.x + 1, p.y + 1, PINK[2], true)
		a += 0.05
	# its end, across it
	if up_to >= FROM + LONG - 0.01:
		var s := -HALF
		while s <= HALF:
			var p := fx_at(back, FROM + LONG, s, 0.0, turn)
			_pen(d, b, p.x, p.y, PINK[0], true)
			_pen(d, b, p.x + 1, p.y, PINK[2], true)
			s += 0.06
	# its chevrons, pointing down it, every tile
	a = FROM + 0.7
	while a <= up_to - 0.2:
		if a >= front + 0.3:
			var s := -1.0
			while s <= 1.0:
				var p := fx_at(back, a - absf(s) * 0.3, s * HALF * 0.62, 0.0, turn)
				_pen(d, b, p.x, p.y, PINK[1] if hot else PINK[0], true)
				_pen(d, b, p.x + 1, p.y, PINK[0], true)
				_pen(d, b, p.x, p.y + 1, PINK[2], true)
				s += 0.07
		a += 1.0


## (THE SHADE ANEW) THE MARK: the floor cracks with cold down both sides of the line and across its end, one run, broken in straight pieces; between
## them slivers of the ice to come, lying the way it will go.
static func _paint_cracks(d: PackedByteArray, b: Rect2i, up_to: float, front: float, hot: bool, back: bool, turn: float) -> void:
	var jag := func(a: float, sd: float) -> float:
		var u := a / 0.34
		var i := floori(u)
		return sd * (HALF + lerpf(GP.hash(i, 1 if sd > 0.0 else 2, 9301), GP.hash(i + 1, 1 if sd > 0.0 else 2, 9301), u - i) * 0.13 - 0.1)
	var a := maxf(FROM, front + 0.12)
	while a <= up_to:
		for sd in [1.0, -1.0]:
			var p := fx_at(back, a, jag.call(a, sd), 0.0, turn)
			for q in [Vector2(0, 0), Vector2(1, 0)]:
				_pen(d, b, p.x + q.x, p.y, PINK[1] if hot else PINK[0], true)
			_pen(d, b, p.x, p.y + 1, PINK[2], true)
			_pen(d, b, p.x + 1, p.y + 1, FROST[0], true)
			# (a side crack running in, now and then)
			if GP.hash(floori(a / 0.34), 5 if sd > 0.0 else 6, 9301) > 0.6:
				var u := fposmod(a, 0.34)
				var r := fx_at(back, a + u * 0.4, float(jag.call(a, sd)) * (1.0 - u * 1.1), 0.0, turn)
				_pen(d, b, r.x, r.y, PINK[2], true)
		a += 0.018
	if up_to >= FROM + LONG - 0.01:
		var s := -HALF
		while s <= HALF:
			var p := fx_at(back, FROM + LONG + 0.09 * absf(fposmod(s * 3.1, 1.0) - 0.5), s, 0.0, turn)
			_pen(d, b, p.x, p.y, PINK[1] if hot else PINK[0], true)
			_pen(d, b, p.x, p.y + 1, PINK[2], true)
			s += 0.02
	var at := FROM + 0.5
	var n := 0
	while at + 0.5 <= up_to:
		if at >= front + 0.2:
			var off := (GP.hash(n, 3, 9301) - 0.5) * 0.42
			var u := 0.0
			while u <= 1.0:
				var w := 0.085 * minf(u / 0.3, (1.0 - u) / 0.7)
				var s := -w
				while s <= w:
					var p := fx_at(back, at + u * 0.5, off + s, 0.0, turn)
					_pen(d, b, p.x, p.y, (PINK[1] if hot else PINK[0]) if s < 0.0 else PINK[2], true)
					s += 0.02
				u += 0.05
		at += 0.78
		n += 1


## linePainted 'floor': THE CRUST of rime, feathered, its edges flecked with the enemy's pink; a bright edge at its creeping front,
## frost-smoke rising off it.
static func paint_floor(d: PackedByteArray, b: Rect2i, t: float, back: bool, turn: float) -> void:
	var front := line_front(t)
	if front < 0.0 or t > GONE + 0.05:
		return
	var fr := floori(t * 30.0 + 1e-6)
	var a := FROM
	while a <= front:
		var age := t - maxf(0.0, reaches_at(a))
		var left := rime_left(age)
		if left > 0.02:
			var k := GP.rnd(a / 0.035)
			var edge := HALF * (0.78 + 0.22 * GP.hash(k, 1, 9111)) * (0.35 + 0.65 * left)
			var s := -edge
			while s <= edge:
				var j := GP.rnd(s / 0.05)
				var hh := GP.hash(k, j, 9113)
				if hh <= 0.5 + 0.5 * left:
					var p := fx_at(back, a, s, 0.0, turn)
					var mid := 1.0 - absf(s) / maxf(0.05, edge)
					if preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade"):
						# (THE SHADE ANEW: plates of frost, each of one tone, their joints lit on one side)
						var row := floori(k / 7.0)
						var c0 := floori((j + (row % 3) * 2) / 6.0)
						var hc := GP.hash(row, c0, 9211)
						var lit := k % 7 == 6 or posmod(j + (row % 3) * 2, 6) == 0
						var tone: String = RIMED[3] if lit and hc < 0.7 else (RIMED[1] if hc < 0.5 else (RIMED[0] if hc < 0.8 else RIMED[2]))
						# (thinnest at its tail, where it is oldest: it goes from there while the next line runs)
						_a = GP.rnd((150.0 - 80.0 * _smooth((age - 0.7) / 1.5)) * (1.25 if lit else 1.0))
						for q in [Vector2(0, 0), Vector2(1, 0), Vector2(0, 1), Vector2(1, 1)]:
							_pen(d, b, p.x + q.x, p.y + q.y, tone, true)
						_a = 255
						s += 0.05
						continue
					_pen(d, b, p.x, p.y, FROST[4] if hh < 0.22 else (FROST[3] if mid > 0.35 else (FROST[2] if hh < 0.55 else FROST[1])), true)
					_pen(d, b, p.x + 1, p.y, FROST[3] if mid > 0.3 else FROST[2], true)
					_pen(d, b, p.x, p.y + 1, FROST[2] if mid > 0.5 else FROST[1], true)
				s += 0.05
			# (its edge flecked with the enemy's pink while it lies whole)
			if left > 0.6 and k % 3 == 0 and not (preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade") and age > 0.9):
				for sd in [1.0, -1.0]:
					var p := fx_at(back, a, sd * edge * 1.02, 0.0, turn)
					_pen(d, b, p.x, p.y, PINK[0] if k % 6 == 0 else PINK[2])
			# (feathers: branching lines of frost out across it, every so often)
			if k % 9 == 0 and left > 0.3 and not preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade"):
				for sd in [1.0, -1.0]:
					for q in 10:
						var u := q / 10.0
						var p := fx_at(back, a + u * 0.18, sd * u * edge * 0.95, 0.0, turn)
						_pen(d, b, p.x, p.y, FROST[4])
		a += 0.035
	# the creeping front: a bright edge of new frost across it, spreading, while it creeps
	if front < FROM + LONG - 1e-6 or t < LONG / PACE + 0.1:
		var s := -HALF * 1.05
		while s <= HALF * 1.05:
			var wob := 0.06 * sin(s * 19.0 + fr * 1.7)
			var dd := 0.0
			while dd < 0.12:
				var p := fx_at(back, front + wob - dd, s, 0.0, turn)
				_pen(d, b, p.x, p.y, ("#ffffff" if dd < 0.03 else FROST[4]) if not preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade") else (FROST[4] if dd < 0.03 else RIMED[3]))
				dd += 0.03
			s += 0.03
		# (frost-smoke rising off the front)
		for i in 14:
			var life := fposmod(t * 2.4 + i / 14.0, 1.0)
			var s2 := (GP.hash(i, 7, 9115) - 0.5) * 2.0 * HALF
			var p := fx_at(back, front - 0.2 * life, s2, 4.0 + 18.0 * life, turn)
			if life < 0.7:
				_pen(d, b, p.x, p.y, FROST[4] if life < 0.3 else FROST[3])


## The crystals of the line: where each stands (tiles along, to the side), how tall at its tallest, how wide, how it leans.
static func crystals() -> Array:
	if preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade"):
		return _shards()
	if not _crystals.is_empty():
		return _crystals
	var seed := 0
	var a := FROM + 0.05
	while a <= FROM + LONG:
		var n := 2 + (1 if GP.hash(GP.rnd(a * 50.0), 1, 9101) > 0.5 else 0)
		for j in n:
			var h := GP.hash(seed, 2, 9101)
			var s := (j - (n - 1) / 2.0) * 0.32 + (GP.hash(seed, 3, 9101) - 0.5) * 0.16
			_crystals.append({"a": a + (GP.hash(seed, 4, 9101) - 0.5) * 0.12, "s": s, "tall": 15.0 + 13.0 * h - 7.0 * absf(s),
				"w": 2 + GP.rnd(2.0 * GP.hash(seed, 5, 9101)), "lean": s * 7.0 + (GP.hash(seed, 6, 9101) - 0.5) * 3.0, "seed": seed})
			seed += 1
		a += 0.2
	return _crystals


## (THE RIME SHADE PAINTED ANEW, behind its switch, off: dancers_anew.gd) Its splinters: few and broad, broken out of the floor in clusters, one tall
## between two that lean away from it, as the ice on its own back.
const DancersAnew := preload("res://scripts/dancers_anew.gd")
static var _anew: Array = []


static func _shards() -> Array:
	if not _anew.is_empty():
		return _anew
	var seed := 0
	var a := FROM + 0.12
	while a <= FROM + LONG:
		var mid := (GP.hash(seed, 3, 9201) - 0.5) * 0.36
		for j in 3:
			var h := GP.hash(seed, 2, 9201)
			var off := float([0, -1, 1][j])
			_anew.append({"a": a + (GP.hash(seed, 4, 9201) - 0.5) * 0.22 + (0.1 if j > 0 else 0.0), "s": clampf(mid + off * (0.2 + 0.1 * h), -0.46, 0.46),
				"tall": (24.0 + 10.0 * h) if j == 0 else (13.0 + 7.0 * h), "w": 5 if j == 0 else 3, "lean": off * (7.0 + 4.0 * h) + (GP.hash(seed, 6, 9201) - 0.5) * 4.0, "seed": seed})
			seed += 1
		a += 0.42 + 0.2 * GP.hash(seed, 7, 9201)
	return _anew


## (its crust: the paving's grey gone blue with cold)
const RIMED := ["#262c3a", "#333b4c", "#434d60", "#66728a"]


## One of them, `ww` broad at `h` up: its lit face, its ridge, its shaded face; `top` its upper edge at the head of the line, the only white in it.
static func _shard_row(d: PackedByteArray, b: Rect2i, x0: float, y: float, ww: int, low: bool, top: bool, head: bool) -> void:
	for x in range(-ww, ww + 1):
		var c: String = RIMED[1] if x == -ww and ww > 1 else (ICE[2] if x < 0 else (ICE[3] if x == 0 else (RIMED[2] if x < ww or low else RIMED[0])))
		if head and x <= 0 and (top or x == -ww):
			c = "#ffffff" if top else FROST[3]
		elif not head and x <= 0:
			c = RIMED[3] if x < 0 else ICE[1]
		_pen(d, b, x0 + x, y, c)


static func crystal_up(age: float) -> float:
	if age < 0.0:
		return 0.0
	var spike := 1.0 - pow(1.0 - age / 0.06, 2.0) if age < 0.06 else 1.0
	var settle := 1.0 - 0.72 * _smooth((age - 0.12) / 0.45)
	return spike * settle * rime_left(age)


## linePainted 'air': THE CRYSTALS standing up out of it, spiking up at its front, settled behind, melting; `near` 'behind' only those
## farther from the eye than a point `at` tiles along it, 'before' only those nearer, 'all' every one.
static func paint_air(d: PackedByteArray, b: Rect2i, t: float, back: bool, turn: float, near: String, at: float) -> void:
	var front := line_front(t)
	if front < 0.0 or t > GONE + 0.05:
		return
	var fr := floori(t * 30.0 + 1e-6)
	var seen := fx_at(back, at, 0.0, 0.0, turn).y
	for c in crystals():
		if float(c["a"]) > front:
			continue
		var age := t - maxf(0.0, reaches_at(maxf(FROM, float(c["a"]))))
		var up := crystal_up(age)
		if up <= 0.03:
			continue
		var p := fx_at(back, c["a"], c["s"], 0.0, turn)
		if near == "behind" and p.y > seen:
			continue
		if near == "before" and p.y <= seen:
			continue
		var tall := maxi(2, GP.rnd(float(c["tall"]) * up))
		var lean: float = float(c["lean"]) * (-1.0 if back else 1.0)
		var big := up > 0.55
		if preload("res://scripts/hold_list.gd").anew(DancersAnew.DANCERS_ANEW, "rshade"):
			# (broadest a third of the way up, its foot under the crust, its end broken off)
			for h in tall:
				var u := float(h) / tall
				_shard_row(d, b, p.x + lean * u, p.y - h, GP.rnd(float(c["w"]) * minf(1.0, 0.6 + 1.3 * u) * minf(1.0, (1.06 - u) * 1.5) * lerpf(0.6, 1.0, up)), h < 3, u > 0.62, age < 0.45)
			if big and int(c["seed"]) % 3 == 0:
				_pen(d, b, p.x - 2, p.y + 1, PINK[0])
				_pen(d, b, p.x + 1, p.y + 1, PINK[2])
			continue
		for h in tall:
			var ww := maxi(0, GP.rnd(float(c["w"]) * (1.0 - float(h) / tall)))
			var cx := p.x + lean * h / maxf(1.0, tall)
			for x in range(-ww, ww + 1):
				_pen(d, b, cx + x, p.y - h, FROST[3] if x < 0 else (FROST[4] if x == 0 else ICE[1]))
			_pen(d, b, cx - ww - 1, p.y - h, FROST[1])
			_pen(d, b, cx + ww + 1, p.y - h, PINK[0] if h < 2 and big and int(c["seed"]) % 2 == 0 else FROST[0])
		# (a crack across it, and a glint at its point)
		if tall > 6:
			_pen(d, b, p.x + lean * 0.45, p.y - GP.rnd(tall * 0.45), FROST[1])
		if (fr + int(c["seed"])) % 7 < 2 or age < 0.1:
			_pen(d, b, p.x + lean, p.y - tall, "#ffffff")
