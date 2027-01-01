## THE SIX WORDS OF THE HEROES' OWN, THEIR LOOKS (hero_words.gd), painted in code, crisp, two picture pixels to a game pixel. All that glows is the friend's cyan: a mark on an
## enemy too. Told by hero_words.gd (hw...), the rest read from its state:
##   LURKING      six pips at his feet, one lit for each second's worth waited; the blow: two crossed cuts, the longer the more it waited. Behind: waited out, two cyan crescents
##                turn round his feet till he strikes.
##   DEFIANT      short spikes thrown out round him as he strikes, one for each enemy near. Behind: a ring of ten plates at his feet, as many lit as there are enemies near.
##   DUELING      a cross of light on the one that stands alone. Behind, HIGH NOON: over the one called out the sun at its height, large, its lowest ray pointing at it, a ring turning
##                at its feet; struck, a shaft of light from the sky and the word said.
##   RUTHLESS     a blade of light falls on what is hindered. While it may be had, a point hangs over each that is.
##   VENGEFUL     what he took bursts out of whom he strikes. Behind: three lashes of light from him to whoever hit him.
##   UNHOLY       one broad cut, dark blood in a cyan edge; what it costs him a dark ring closing on his feet. Behind: the pool, dark blood in a cyan rim; a drop hangs over each in it.
extends RefCounted

const HW := preload("res://scripts/hero_words.gd")
const W3 := preload("res://scripts/fx_words3.gd")
const CYAN := [Color("#f2ffff"), Color("#9ff6ff"), Color("#28dcf0"), Color("#1696b4"), Color("#0a4a64")]
const BLOOD := [Color("#1a0410"), Color("#32081a"), Color("#540e26"), Color("#7e1a34")]
const INK := Color("#04141c")
const POINT := ["XXXXXXX", ".XXXXX.", "..XXX..", "...X..."]
const DROP := ["...X...", "..XXX..", ".XXXXX.", ".XXXXX.", "..XXX.."]

var fx
var bits: Array = []


func clear() -> void:
	bits = []


func _rules():
	var h = fx.monsters.hero if fx.monsters != null and is_instance_valid(fx.monsters) else null
	return h.get("_hw") if h != null and is_instance_valid(h) else null


func alive() -> bool:
	var r = _rules()
	return not bits.is_empty() or (r != null and r.busy())


const DUR := {"hwLurk": 0.3, "hwLurker": 0.36, "hwDefy": 0.32, "hwDuel": 0.22, "hwCalled": 0.5, "hwNoon": 0.6, "hwRuth": 0.4, "hwRuthHit": 0.22, "hwVenge": 0.42, "hwVengeance": 0.26, "hwUnholy": 0.34, "hwCost": 0.45, "hwOwed": 0.4, "hwArmed": 0.4}


func on_event(e: Dictionary) -> void:
	var what := str(e["t"])
	if not DUR.has(what):
		return
	# (many struck at once: a few are enough, the great ones always)
	if bits.size() > 40 and not what in ["hwNoon", "hwCalled", "hwVenge"]:
		return
	var b := e.duplicate()
	b["age"] = 0.0
	b["dur"] = DUR[what]
	b["seed"] = randi() % 100000
	bits.append(b)


func tick(dt: float) -> void:
	for k in range(bits.size() - 1, -1, -1):
		bits[k]["age"] = float(bits[k]["age"]) + dt
		if float(bits[k]["age"]) >= float(bits[k]["dur"]):
			bits.remove_at(k)


## The sun of High Noon, twenty-five cells across: its disc ('o'), eight rays ('X'), the lowest the longest.
static var _sun: Array = []
static func sun() -> Array:
	if _sun.is_empty():
		for y in 27:
			var row := ""
			for x in 25:
				var v := Vector2(x - 12, y - 12)
				var l := v.length()
				var a := absf(wrapf(v.angle(), -PI / 8.0, PI / 8.0))
				var far := 14.5 if y > 12 and absf(x - 12) <= 2 else 11.5
				row += "o" if l <= 5.3 else ("X" if l > 7.2 and l <= far and l * sin(a) <= 2.1 * (1.0 - (l - 7.2) / (far - 6.4)) + 0.3 else ".")
			_sun.append(row)
	return _sun


static func _h(seed: int, i: int, j: int) -> float:
	var n := (seed * 374761393 + i * 668265263 + j * 2147483647) & 0x7fffffff
	n = (n ^ (n >> 13)) * 1274126177 & 0x7fffffff
	return float(n % 10007) / 10007.0


func _at(x: float, y: float) -> Vector2:
	return Vector2(fx.gx(x, y), fx.gy(x, y))


func _dot(c: CanvasItem, p: Vector2, col: Color, s := 1) -> void:
	fx.rect(c, floorf(p.x + 0.5), floorf(p.y + 0.5), s, s, col)


func _line(c: CanvasItem, a: Vector2, b: Vector2, col: Color) -> void:
	fx.pline(c, a.x, a.y, b.x, b.y, col)


## A ring lying on the floor, of `n` dots, those `skip` says left out.
func _ring(c: CanvasItem, p: Vector2, r: float, n: int, col: Color, turn := 0.0, lit := Callable()) -> void:
	for i in n:
		if lit.is_valid() and not lit.call(i):
			continue
		var a := float(i) / n * TAU + turn
		_dot(c, p + Vector2(cos(a) * r, sin(a) * r * 0.5), col)


## A sign of cells, its middle at `p`, dark round it that it stands off whatever is behind.
func _sign(c: CanvasItem, rows: Array, p: Vector2, col: Color, col2: Color, k := 1.0) -> void:
	var x0 := floorf(p.x - str(rows[0]).length() / 2.0 + 0.5)
	var y0 := floorf(p.y - rows.size() / 2.0 + 0.5)
	for pass_ in 2:
		for y in rows.size():
			var row := str(rows[y])
			for x in row.length():
				if row[x] == ".":
					continue
				if pass_ == 0:
					fx.rect(c, x0 + x - 1, y0 + y - 1, 3, 3, Color(INK, 0.85 * k))
				else:
					fx.rect(c, x0 + x, y0 + y, 1, 1, Color(col2 if row[x] == "o" else col, k))


# --- on the floor ---

func draw_floor(c: CanvasItem) -> void:
	var r = _rules()
	if r == null:
		return
	var t: float = fx.clock
	for p in r.pools:
		_pool(c, p, t)
	var h = r.hero
	if not h.alive:
		return
	var at := _at(h.world.x, h.world.y)
	# LURKING: the pips, as many as he has waited
	if r.has.has("lurk"):
		var most := 0.0
		for i in 3:
			var q: Dictionary = h.loadout.r(i)
			if float(q.get("lurk", 0.0)) > 0.0:
				most = maxf(most, float(r.wait[i]))
		var steps := int(HW.N()["lurking"]["steps"])
		if most >= 0.5:
			for i in steps:
				var a := PI * (0.14 + 0.72 * (i + 0.5) / steps)
				var p := at + Vector2(-cos(a) * 19.0, sin(a) * 9.0 + 2.0)
				var on: bool = most >= float(i + 1)
				fx.rect(c, floorf(p.x) - 1, floorf(p.y) - 1, 6, 5, INK)
				fx.rect(c, floorf(p.x), floorf(p.y), 4, 3, (CYAN[2] if most < steps or sin(t * 9.0) > -0.3 else CYAN[1]) if on else CYAN[4])
				if on:
					fx.rect(c, floorf(p.x), floorf(p.y), 3, 1, CYAN[0])
	# THE LURKER: the two crescents, his wait over
	if r.lurking():
		for s in 2:
			for i in 30:
				var a := t * 2.2 + PI * s + i * 0.075
				_dot(c, at + Vector2(cos(a), sin(a) * 0.5) * 17.0, CYAN[0 if i > 23 else (1 if i > 14 else 2)], 3 if i > 20 else (2 if i > 9 else 1))
	# DEFIANCE: ten plates, as many lit as there are enemies near
	if r.has.has("defiance"):
		var n: int = mini(r.near(), 10)
		if n > 0:
			for i in 10:
				var on := i < n
				for j in 5:
					var a := -PI / 2.0 + (i + (j + 0.5) / 7.0) / 10.0 * TAU
					var p := at + Vector2(cos(a), sin(a) * 0.5) * 17.0
					fx.rect(c, floorf(p.x), floorf(p.y) - (2 if on else 0), 1, 3 if on else 1, Color(CYAN[1] if j == 0 else CYAN[2], 1.0) if on else Color(CYAN[4], 0.8))
	# HIGH NOON: the ring at the feet of the one called out
	if r.called != null and is_instance_valid(r.called):
		var m = r.called
		var p := _at(m.world.x, m.world.y)
		var R: float = 11.0 + float(m.r) * 12.0
		_ring(c, p, R, 48, CYAN[2], t * 0.8, func(i): return i % 6 < 4)
		_ring(c, p, R + 3.0, 8, CYAN[1], t * 0.8)


## The pool: dark blood lying still, its edge uneven, the friend's cyan round it.
func _pool(c: CanvasItem, p: Dictionary, t: float) -> void:
	var R: float = float(p["r"]) * 16.0
	var k := minf(1.0, float(p["t"]) / 0.18) * (0.6 + 0.4 * minf(1.0, float(p["t"]) / 0.5))
	var left := minf(1.0, (float(p["dur"]) - float(p["t"])) / 0.7)
	var mid := _at(p["x"], p["y"])
	var sd := int(absf(float(p["x"]) * 131.0 + float(p["y"]) * 977.0)) % 1000
	R *= k * (0.55 + 0.45 * left)
	# (its rows worked out when its size changes, not at every picture)
	var half := ceili(R * 0.56)
	if int(p.get("of", -1)) != roundi(R):
		p["of"] = roundi(R)
		p["rows"] = _rows(R, sd, half)
	for q in p["rows"]:
		var X: float = floorf(mid.x) + q[1]
		var Y: float = floorf(mid.y) + q[0]
		var W: float = q[2] - q[1] + 1.0
		fx.rect(c, X - 1, Y, W + 2, 1, CYAN[2])
		fx.rect(c, X + 1, Y, maxf(1.0, W - 2), 1, BLOOD[1])
		if W > 10:
			fx.rect(c, X + 4, Y, W - 8, 1, BLOOD[2] if float(q[0]) > -half * 0.5 else BLOOD[1])
		if q[3]:
			fx.rect(c, X, Y, W, 1, CYAN[2])
	# (the light lying on it, and slow rings where a drop has fallen)
	for i in 5:
		var a := _h(sd, i, 1) * TAU
		var d := sqrt(_h(sd, i, 2)) * R * 0.7
		var q := mid + Vector2(cos(a) * d, sin(a) * d * 0.5)
		var u := fmod(t * 0.7 + _h(sd, i, 3), 1.0)
		_ring(c, q, 1.5 + u * 5.0, 10, Color(BLOOD[3], 1.0 - u))
		fx.rect(c, floorf(q.x) - 2, floorf(q.y) - 1, 3, 1, BLOOD[3])


## The rows of a pool `R` dots wide to each side: [row, its first dot, its last, whether it is the edge].
static func _rows(R: float, sd: int, half: int) -> Array:
	var out: Array = []
	var w := ceili(R * 1.15)
	for y in range(-half - 2, half + 3):
		var a := INF
		var b := -INF
		for x in range(-w, w + 1):
			var v := Vector2(x + 0.5, (y + 0.5) * 2.0)
			var t := v.angle()
			if v.length() <= R * (1.0 + 0.07 * sin(t * 3.0 + sd) + 0.05 * sin(t * 5.0 - sd * 1.7)):
				a = minf(a, x)
				b = maxf(b, x)
		if b >= a:
			out.append([y, a, b, false])
	if not out.is_empty():
		out[0][3] = true
		out[-1][3] = true
	return out


# --- over what stands ---

func draw_air(c: CanvasItem) -> void:
	var r = _rules()
	var t: float = fx.clock
	if r != null and r.hero.alive and fx.monsters != null and is_instance_valid(fx.monsters):
		var eye: bool = r.ruth_t > 0.0 or r.has.has("ruthless")
		if eye or not r.pools.is_empty():
			for m in fx.monsters.list:
				if not is_instance_valid(m) or m.dead or not m.visible or m.state == "rise" or m == r.called:
					continue
				var hind: bool = eye and HW.hindered(m)
				var wet: bool = not r.pools.is_empty() and r.in_pool(m) > 0.0
				if not hind and not wet:
					continue
				var p := _at(m.world.x, m.world.y) - Vector2(0.0, W3.top_of(m) + 9.0 + roundf(absf(sin(t * 4.0 + m.id)) * 2.0))
				if hind:
					_sign(c, POINT, p - Vector2(5.0 if wet else 0.0, 0.0), CYAN[1], CYAN[0])
				if wet:
					_sign(c, DROP, p + Vector2(5.0 if hind else 0.0, 0.0), CYAN[2], CYAN[0])
		# HIGH NOON: the sign over the one called out, large, its sun burning
		if r.called != null and is_instance_valid(r.called) and r.called.visible:
			var m = r.called
			var p := _at(m.world.x, m.world.y) - Vector2(0.0, W3.top_of(m) + 18.0 + roundf(sin(t * 2.6) * 1.5))
			var on := minf(1.0, float(r.called_t) / 0.15)
			_sign(c, sun(), p, CYAN[2], CYAN[0] if sin(t * 7.0) > -0.4 else CYAN[1], on)
	for b in bits:
		_bit(c, b)


func _bit(c: CanvasItem, b: Dictionary) -> void:
	var k: float = float(b["age"]) / float(b["dur"])
	var m = b.get("m")
	var sd: int = b["seed"]
	var p := Vector2.ZERO
	if m != null and is_instance_valid(m):
		p = _at(m.world.x, m.world.y)
	elif b.has("x"):
		p = _at(b["x"], b["y"])
	var body := p - Vector2(0.0, 15.0)
	var fade := 1.0 - k * k
	match str(b["t"]):
		"hwLurk", "hwLurker":
			# (two cuts crossed out of nothing, the second a breath after the first)
			var far: float = 10.0 + 14.0 * clampf(float(b.get("k", 0.8)), 0.0, 1.0)
			for s in 2:
				var u := clampf((k - 0.16 * s) / 0.3, 0.0, 1.0)
				if u <= 0.0:
					continue
				var d := Vector2(1.0, 0.62 if s == 0 else -0.62).normalized()
				var a := body - d * far
				var e := body + d * far * (2.0 * u - 1.0)
				var n := Vector2(-d.y, d.x)
				for w in [-1.0, 0.0, 1.0]:
					_line(c, a.lerp(e, 0.0 if w == 0.0 else 0.2) + n * w, a.lerp(e, 1.0 if w == 0.0 else 0.85) + n * w, Color(CYAN[0] if w == 0.0 else CYAN[2], fade))
		"hwDefy":
			var n: int = clampi(int(b["n"]), 1, 10)
			for i in n:
				var a := (i + 0.5) / n * TAU
				var d := Vector2(cos(a), sin(a) * 0.5)
				var r0 := 9.0 + 16.0 * k
				_line(c, p + d * r0, p + d * (r0 + 9.0 * (1.0 - k)), Color(CYAN[1], fade))
				_line(c, p + d * r0 - Vector2(0, 1), p + d * (r0 + 6.0 * (1.0 - k)) - Vector2(0, 1), Color(CYAN[2], fade))
		"hwDuel":
			var s := 5.0 + 13.0 * k
			_line(c, body - Vector2(s, 0), body + Vector2(s, 0), Color(CYAN[0], fade))
			_line(c, body - Vector2(0, s), body + Vector2(0, s), Color(CYAN[0], fade))
			_line(c, body - Vector2(s, s) * 0.45, body + Vector2(s, s) * 0.45, Color(CYAN[2], fade))
			_line(c, body - Vector2(s, -s) * 0.45, body + Vector2(s, -s) * 0.45, Color(CYAN[2], fade))
		"hwCalled":
			var s := 44.0 * (1.0 - k) + 8.0
			_ring(c, p, s, 40, Color(CYAN[0], 1.0))
			_ring(c, p, s + 2.0, 40, Color(CYAN[2], 1.0))
		"hwNoon":
			# (a shaft of light out of the sky, and all of it thrown out along the floor)
			var wide := roundf(9.0 * (1.0 - k) * (1.0 - k)) + 1.0
			fx.rect(c, floorf(p.x - wide) - 1, p.y - 190.0, wide * 2.0 + 2, 188.0, Color(CYAN[2], 0.8 * fade))
			fx.rect(c, floorf(p.x - wide * 0.5), p.y - 190.0, wide + 1.0, 190.0, Color(CYAN[0], fade))
			for q in 3:
				_ring(c, p, (12.0 + 40.0 * sqrt(k)) * (1.0 - 0.16 * q), 56, Color(CYAN[q], fade), q * 0.1)
			for i in 14:
				var a := (i + _h(sd, i, 1)) / 14.0 * TAU
				var d := Vector2(cos(a), sin(a) * 0.7)
				var r0 := 8.0 + 34.0 * sqrt(k)
				_line(c, body + d * r0, body + d * (r0 + 12.0 * (1.0 - k)), Color(CYAN[0 if i % 2 == 0 else 1], fade))
		"hwRuth":
			_ring(c, p, 8.0 + 22.0 * k, 40, Color(CYAN[1], fade))
			_ring(c, p, 5.0 + 20.0 * k, 40, Color(CYAN[2], fade))
		"hwRuthHit":
			# (the blade falls: a slanted edge, its light above it)
			var y := lerpf(-34.0, 2.0, minf(1.0, k / 0.45))
			for i in 15:
				var x := floorf(p.x) - 7 + i
				var low := p.y - 6.0 + y * 0.9 + i * 0.5
				fx.rect(c, x, floorf(low) - 12, 1, 12, Color(CYAN[2], 0.55 * fade))
				fx.rect(c, x, floorf(low), 1, 2, Color(CYAN[0], fade))
		"hwVenge":
			var far := 12.0 + 30.0 * sqrt(k)
			for i in 11:
				var a := (i + _h(sd, i, 1) * 0.6) / 11.0 * TAU
				var d := Vector2(cos(a), sin(a) * 0.75)
				var l := 13.0 * (1.0 - k) * (0.7 + 0.6 * _h(sd, i, 2))
				_line(c, body + d * far, body + d * (far - l), Color(CYAN[0], fade))
				_line(c, body + d * far + Vector2(0, 1), body + d * (far - l * 1.5) + Vector2(0, 1), Color(CYAN[2], fade))
			_ring(c, p, far * 0.9, 44, Color(CYAN[1], fade))
		"hwVengeance":
			var a := _at(b["x0"], b["y0"]) - Vector2(0, 14)
			var e := _at(b["x1"], b["y1"]) - Vector2(0, 14)
			var d := e - a
			var nn := Vector2(-d.y, d.x).normalized() if d.length() > 0.1 else Vector2.UP
			for s in 3:
				var bow := (s - 1.0) * 9.0
				var was := a
				var to := clampf(k / 0.4, 0.0, 1.0)
				for i in 9:
					var u := (i + 1) / 9.0
					if u > to + 0.01:
						break
					var q := a + d * u + nn * sin(u * PI) * bow
					_line(c, was, q, Color(CYAN[1 if s == 1 else 2], fade))
					_line(c, was + Vector2(0, 1), q + Vector2(0, 1), Color(CYAN[0] if s == 1 else CYAN[3], fade))
					was = q
			for i in 8:
				var q := i / 8.0 * TAU
				var dd := Vector2(cos(q), sin(q)) * (3.0 + 12.0 * k)
				_line(c, e + dd, e + dd * 0.6, Color(CYAN[0], fade))
		"hwUnholy":
			# (one broad cut across it, dark blood in a cyan edge, run out from end to end and then thinning)
			var n := 34
			var to := int(n * clampf(k / 0.35, 0.0, 1.0))
			for pass_ in 2:
				for q in to:
					var u := float(q) / (n - 1)
					var a := lerpf(-2.7, 0.35, u)
					var w := 7.0 * sin(u * PI) * clampf((1.0 - k) / 0.6, 0.0, 1.0) + 1.0
					var on := body + Vector2(cos(a) * 21.0, sin(a) * 15.0 + 6.0)
					if pass_ == 0:
						fx.rect(c, floorf(on.x) - 1, floorf(on.y - w * 0.5) - 1, 4, roundf(w) + 2, Color(CYAN[2] if u < 0.75 else CYAN[1], fade))
					elif w > 1.6:
						fx.rect(c, floorf(on.x), floorf(on.y - w * 0.5), 2, roundf(w), BLOOD[2] if q % 5 else BLOOD[3])
		"hwCost":
			# (drawn out of him: a dark ring, its edge cyan, closing on his feet)
			var R := 22.0 * (1.0 - k) + 5.0
			_ring(c, p, R + 1.5, 52, Color(CYAN[2], fade))
			for q in 2:
				_ring(c, p, R - q, 64, Color(BLOOD[3], fade))
		"hwOwed":
			var R := 26.0 * (1.0 - k) + 6.0
			for i in 12:
				var a := i / 12.0 * TAU + k
				var d := Vector2(cos(a), sin(a) * 0.8)
				_line(c, body + d * R, body + d * (R + 5.0), Color(CYAN[1], 0.3 + 0.7 * k))
		"hwArmed":
			_ring(c, p, 24.0 * (1.0 - k) + 11.0, 36, CYAN[1])
