## THE SIX WORDS OF THE HEROES' OWN, THEIR LOOKS (hero_words.gd), painted in code, crisp, two picture pixels to a game pixel. All that glows is the friend's cyan: a mark on an
## enemy too. Told by hero_words.gd (hw...), the rest read from its state:
##   LURKING      six pips at his feet, one lit for each second's worth waited; the blow: two cuts side by side, the longer the more it waited. Behind: waited out, two cyan crescents
##                turn round his feet till he strikes.
##   DEFIANT      short spikes thrown out round him as he strikes, one for each enemy near. Behind: a ring of ten plates at his feet, as many lit as there are enemies near.
##   DUELING      two short bolts of light, from the left and from the right, clash on the one that stands alone. Behind, HIGH NOON: over the one called out a small burning sun, its thin rays turning slowly, a ring turning
##                at its feet; struck, a shaft of light from the sky and the word said.
##   RUTHLESS     over each that is hindered hangs the word's own rune, a small guillotine blade, still; his blow lands and it drops through the enemy and is gone.
##   VENGEFUL     what he took bursts out of whom he strikes. Behind: a crooked lash of light from him to whoever hit him, breaking there.
##   UNHOLY       one broad cut, dark blood in a cyan edge; what it costs him a dark ring closing on his feet. Behind: the pool, dark blood in slow folds, bubbling, light along its uneven edge; a drop hangs over each in it.
extends RefCounted

const HW := preload("res://scripts/hero_words.gd")
const W3 := preload("res://scripts/fx_words3.gd")
const CYAN := [Color("#f2ffff"), Color("#9ff6ff"), Color("#28dcf0"), Color("#1696b4"), Color("#0a4a64")]
const BLOOD := [Color("#1a0410"), Color("#32081a"), Color("#540e26"), Color("#7e1a34")]
const INK := Color("#04141c")

var fx
var bits: Array = []
## (RUTHLESS: whose blade has fallen, and when; how long till it hangs there again; how far over the head)
var fell := {}
const BACK := 0.7
const HANGS := 4.0


func clear() -> void:
	bits = []
	fell = {}


func _rules():
	var h = fx.monsters.hero if fx.monsters != null and is_instance_valid(fx.monsters) else null
	return h.get("_hw") if h != null and is_instance_valid(h) else null


func alive() -> bool:
	var r = _rules()
	return not bits.is_empty() or (r != null and r.busy())


const DUR := {"hwLurk": 0.3, "hwLurker": 0.36, "hwDefy": 0.32, "hwDuel": 0.22, "hwCalled": 0.5, "hwNoon": 0.6, "hwRuth": 0.4, "hwRuthHit": 0.22, "hwVenge": 0.42, "hwVengeance": 0.25, "hwUnholy": 0.34, "hwCost": 0.45, "hwOwed": 0.4, "hwArmed": 0.4}


func on_event(e: Dictionary) -> void:
	var what := str(e["t"])
	if not DUR.has(what):
		return
	# (many struck at once: a few are enough, the great ones always)
	if bits.size() > 40 and not what in ["hwNoon", "hwCalled", "hwVenge"]:
		return
	# (RUTHLESS: one blade a head, however fast the blows come)
	if what == "hwRuthHit":
		var id: int = e["m"].get_instance_id()
		if fx.clock < float(fell.get(id, -9.0)) + DUR[what]:
			return
		if fell.size() > 60:
			fell = {}
		fell[id] = fx.clock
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


## A drop of light, hanging: its point, its round, lit from the upper left; no line round it.
func _drop(c: CanvasItem, p: Vector2) -> void:
	var x := floorf(p.x)
	var y := floorf(p.y)
	fx.rect(c, x, y - 4, 1, 2, CYAN[1])
	fx.rect(c, x - 1, y - 2, 3, 1, CYAN[2])
	fx.rect(c, x - 2, y - 1, 5, 3, CYAN[2])
	fx.rect(c, x - 1, y + 2, 3, 1, CYAN[3])
	fx.rect(c, x + 1, y, 2, 2, CYAN[3])
	fx.rect(c, x - 1, y - 1, 2, 2, CYAN[0])


## THE BLADE OF RUTHLESS, as on its rune: a flat back, one side short and one long, its edge slanted; 9 by 9 dots, hanging a little tilted. `p`: the middle of its foot.
const BLADE := [[1, 3], [1, 4], [1, 4], [1, 5], [1, 5], [0, 7], [0, 7], [0, 8], [0, 9]]
func _blade(c: CanvasItem, p: Vector2, fade := 1.0) -> void:
	var x := floorf(p.x) - 4.0
	var y := floorf(p.y) - 9.0
	# (a dark line round it, or it is lost on pale ground)
	for i in 9:
		fx.rect(c, x + i - 1, y + BLADE[i][0], 3, BLADE[i][1], Color(INK, fade))
		fx.rect(c, x + i, y + BLADE[i][0] - 1, 1, BLADE[i][1] + 2, Color(INK, fade))
	for i in 9:
		var top: float = y + BLADE[i][0]
		var high: int = BLADE[i][1]
		fx.rect(c, x + i, top, 1, high, Color(CYAN[2], fade))
		fx.rect(c, x + i, top + high - 2, 1, 2, Color(CYAN[0], fade))
		fx.rect(c, x + i, top, 1, 1 if high < 5 else 2, Color(CYAN[3], fade))


## ONE OF DUELING'S TWO BOLTS: its point at `tip`, `far` dots long, come from the side `s` (-1 the left), `up` dots higher for each dot back: a wedge, its point foremost, heaviest towards its butt.
func _dart(c: CanvasItem, tip: Vector2, s: float, up: float, far: int, fade: float) -> void:
	for pass_ in 2:
		for i in far:
			var u := float(i) / far
			var w := roundi(lerpf(1.0, 5.0, u / 0.7) if u < 0.7 else lerpf(5.0, 2.0, (u - 0.7) / 0.3)) - 2 * pass_
			if w > 0:
				fx.rect(c, floorf(tip.x + s * i), floorf(tip.y - i * up - w * 0.5 + 0.5), 1, w, Color(CYAN[2] if pass_ == 0 else CYAN[0], fade))


## THE SUN OF HIGH NOON: a small burning core, and long thin rays of different lengths that turn slowly and flicker, each running out to nothing.
func _burning(c: CanvasItem, p: Vector2, t: float, on: float) -> void:
	for i in 13:
		var a := i / 13.0 * TAU + t * 0.35 + 0.1 * sin(i * 2.3)
		var far := (12.5 + 9.0 * _h(11, i, 1)) * (0.82 + 0.18 * sin(t * (5.0 + 4.0 * _h(11, i, 2)) + i)) * on
		var d := Vector2(cos(a), sin(a))
		var q := 7.0
		while q < far:
			var u := (q - 7.0) / (far - 7.0)
			var at := p + d * q
			fx.rect(c, floorf(at.x), floorf(at.y), 1, 1, CYAN[0] if u < 0.35 else (CYAN[1] if u < 0.5 else (CYAN[2] if u < 0.8 else CYAN[3])))
			q += 0.9
	# (its core: round, whitest off its middle, its edge never quite still)
	for y in range(-5, 6):
		for x in range(-5, 6):
			var l := Vector2(x, y).length()
			var edge := 4.7 + 0.3 * sin(Vector2(x, y).angle() * 3.0 + t * 5.0)
			if l <= edge * on:
				fx.rect(c, floorf(p.x) + x, floorf(p.y) + y, 1, 1, Color.WHITE if Vector2(x + 0.7, y + 0.7).length() < 2.6 else (CYAN[0] if l < 3.5 else CYAN[1]))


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
				_dot(c, at + Vector2(cos(a), sin(a) * 0.5) * 24.0, CYAN[0 if i > 23 else (1 if i > 14 else 2)], 3 if i > 20 else (2 if i > 9 else 1))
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
	# (its picture worked out anew only as it has grown or shrunk by three dots, not at every one)
	var step := maxi(3, roundi(R / 3.0) * 3)
	if int(p.get("of", -1)) != step:
		p["of"] = step
		p["rows"] = _rows(float(step), sd)
	var X := floorf(mid.x)
	var Y := floorf(mid.y)
	for q in p["rows"]:
		fx.rect(c, X + q[1], Y + q[0], q[2], 1, POOL[q[3]])
	# (the light along its edge: it goes round slowly, bright here and nearly out there)
	for i in 90:
		var a := i / 90.0 * TAU
		var on := sin(a * 2.0 + t * 0.9 + sd) + 0.6 * sin(a * 5.0 - t * 1.3)
		var e := mid + Vector2(cos(a), sin(a) * 0.5) * _edge(a, float(step), sd)
		_dot(c, e, CYAN[1] if on > 1.0 else (CYAN[2] if on > 0.1 else (CYAN[3] if on > -0.8 else CYAN[4])))
	# (slow bubbles: one swells, its crown catches the light, it is gone and a ring runs out)
	for i in 6:
		var u := fmod(t * 0.42 + _h(sd, i, 3), 1.0)
		var n := int(t * 0.42 + _h(sd, i, 3))
		var a := _h(sd + n, i, 1) * TAU
		var q := (mid + Vector2(cos(a), sin(a) * 0.5) * sqrt(_h(sd + n, i, 2)) * step * 0.62).floor()
		if u < 0.72:
			var r0 := 1 + int(u / 0.72 * 4.0)
			fx.rect(c, q.x - r0, q.y - r0 + 1, r0 * 2 + 1, r0, POOL[3])
			fx.rect(c, q.x - r0 + 1, q.y - r0, r0 * 2 - 1, 1, POOL[4])
			fx.rect(c, q.x - r0, q.y + 1, r0 * 2 + 1, 1, POOL[0])
			fx.rect(c, q.x - r0 + 1, q.y - r0 + 1, 1, 1, CYAN[1])
		else:
			_ring(c, q, 3.0 + (u - 0.72) * 16.0, 14, Color(POOL[4], 1.0 - (u - 0.72) / 0.28))


## The pool's tones, its deep to what stands nearest the light: dark all of them.
const POOL := [Color("#12020b"), Color("#220513"), Color("#3d0a20"), Color("#571330"), Color("#a04a68")]


## How far out a pool's edge lies, the way `a`: lobes and bays, no two alike.
static func _edge(a: float, R: float, sd: int) -> float:
	return R * (0.9 + 0.1 * sin(a * 2.0 + sd) + 0.09 * sin(a * 3.0 - sd * 1.7) + 0.06 * sin(a * 7.0 + sd * 0.6) + 0.035 * sin(a * 13.0 - sd))


## The picture of a pool `R` dots wide to each side, in runs: [row, its first dot, how many, which tone].
static func _rows(R: float, sd: int) -> Array:
	var out: Array = []
	var w := ceili(R * 1.25)
	for y in range(-w / 2, w / 2 + 1):
		var from := 0
		var tone := -1
		for x in range(-w, w + 2):
			var v := Vector2(x + 0.5, (y + 0.5) * 2.0)
			var deep := _edge(v.angle(), R, sd) - v.length()
			var now := -1
			if deep >= 0.0 and x <= w:
				# (long slow folds lying across it; darkest under its near edge, a paler lip along the far one)
				var f := sin(v.x * 0.13 + 1.7 * sin(v.y * 0.1 + sd)) + 0.7 * sin(v.y * 0.21 - v.x * 0.05 + sd * 2.0)
				now = 0 if deep < 2.5 and y > 0 else (3 if deep < 3.5 else (1 if f < -0.55 else (2 if f < 0.9 else 3)))
			if now != tone:
				if tone >= 0:
					out.append([y, from, x - from, tone])
				from = x
				tone = now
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
				var p := _at(m.world.x, m.world.y) - Vector2(0.0, W3.top_of(m))
				# (it hangs still; fallen with a blow, it is back a moment after the last one)
				if hind and t >= float(fell.get(m.get_instance_id(), -9.0)) + BACK:
					_blade(c, p - Vector2(6.0 if wet else 0.0, HANGS))
				if wet:
					_drop(c, p - Vector2(-6.0 if hind else 0.0, 9.0 + roundf(absf(sin(t * 4.0 + m.id)) * 2.0)))
		# HIGH NOON: the sign over the one called out, large, its sun burning
		if r.called != null and is_instance_valid(r.called) and r.called.visible:
			var m = r.called
			var p := _at(m.world.x, m.world.y) - Vector2(0.0, W3.top_of(m) + 18.0 + roundf(sin(t * 2.6) * 1.5))
			var on := minf(1.0, float(r.called_t) / 0.15)
			_burning(c, p, t, on)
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
			# (two cuts out of nothing, side by side, the second a breath after the first and a little further on: never crossed)
			var far: float = 10.0 + 14.0 * clampf(float(b.get("k", 0.8)), 0.0, 1.0)
			for s in 2:
				var u := clampf((k - 0.16 * s) / 0.3, 0.0, 1.0)
				if u <= 0.0:
					continue
				var d := Vector2(1.0, 0.62).normalized()
				var n := Vector2(-d.y, d.x)
				var mid := body + n * (4.5 if s == 0 else -4.5) + d * (-3.0 if s == 0 else 3.0)
				var a := mid - d * far
				var e := mid + d * far * (2.0 * u - 1.0)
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
			# (they fly in, the left one steeply from above, the right one almost level, so that they are neither one line nor a pair of wings; point to point they break, and chips spring off)
			var on := clampf(k / 0.45, 0.0, 1.0)
			var gap := 2.0 + 16.0 * (1.0 - on)
			var g := clampf((k - 0.45) / 0.55, 0.0, 1.0)
			for s in [-1.0, 1.0]:
				var up := 0.62 if s < 0.0 else 0.1
				if k < 0.62:
					_dart(c, body + Vector2(s * gap, 1.0 - (gap - 2.0) * up), s, up, 13, 1.0)
				if on >= 1.0:
					for q in 3:
						var d := Vector2(s, [-0.9, -0.25, 0.5][q]) * (4.0 + (9.0 + 3.0 * q) * sqrt(g))
						var big := 2 if g < 0.6 else 1
						fx.rect(c, floorf(body.x + d.x), floorf(body.y + 1.0 + d.y), big, big, Color(CYAN[0 if q != 1 else 1], fade))
		"hwCalled":
			var s := 44.0 * (1.0 - k) + 8.0
			_ring(c, p, s, 40, Color(CYAN[0], 1.0))
			_ring(c, p, s + 2.0, 40, Color(CYAN[2], 1.0))
		"hwNoon":
			# (a bolt of noon out of the sky: a bright core in a body whose edges are torn and never still, wide where it strikes the ground; gone in three tenths of a second)
			var age: float = float(b["age"]) / 0.3
			if age < 1.0:
				var beat := int(float(b["age"]) * 30.0)
				var thin := 1.0 - age * age
				var y := 0.0
				while y < 200.0:
					var foot := exp(-y / 11.0) * 15.0 + exp(-y / 46.0) * 4.0
					var row := int(y / 2.0)
					var sway := 1.6 * sin(y * 0.07 + sd + beat * 0.9)
					var half := (4.0 + foot + 1.6 * sin(y * 0.19 - beat * 1.3)) * thin
					var l := half + 5.0 * _h(sd + beat, row / 2, 1) * _h(sd + beat, row, 2)
					var q := half + 5.0 * _h(sd + beat, row / 2, 3) * _h(sd + beat, row, 4)
					var Y := floorf(p.y - y) - 1
					var X := p.x + sway
					fx.rect(c, floorf(X - l - 2.0), Y, ceilf(l + q + 4.0), 2, Color(CYAN[3], 0.55 * thin))
					fx.rect(c, floorf(X - l), Y, ceilf(l + q), 2, CYAN[2])
					fx.rect(c, floorf(X - l * 0.68), Y, ceilf((l + q) * 0.68), 2, CYAN[1])
					fx.rect(c, floorf(X - l * 0.36), Y, maxf(1.0, ceilf((l + q) * 0.36)), 2, Color.WHITE)
					y += 2.0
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
			# (the blade that hung over it drops, faster and faster, through it to the ground; over one it has killed it is in the body already)
			var u := clampf(k / 0.75, 0.0, 1.0)
			var top := W3.top_of(m) if m != null and is_instance_valid(m) else 30.0
			var from := top + HANGS
			if m == null or not is_instance_valid(m) or m.dead:
				from = top - 8.0
			var high := from * (1.0 - u * u)
			if u < 1.0:
				for i in 9:
					fx.rect(c, floorf(p.x) - 4 + i, floorf(p.y - high) - 9 - roundf((from - high) * 0.5), 1, roundf((from - high) * 0.5), Color(CYAN[2], 0.35))
				_blade(c, p - Vector2(0.0, high))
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
			# (a crooked tongue of light: it jumps from him, its tail after it, and breaks on whoever hit him)
			var head := clampf(k / 0.35, 0.0, 1.0)
			var tail := clampf((k - 0.3) / 0.6, 0.0, 1.0)
			# (out to one side, a single sharp kink two thirds of the way, then straight at the enemy; thick at the hand, thin as a wire where it strikes)
			var side := 1.0 if _h(sd, 2, 1) > 0.5 else -1.0
			var out_ := (10.0 + 7.0 * _h(sd, 1, 1)) * side
			for pass_ in 2:
				var was := Vector2.INF
				for i in 81:
					var u := i / 80.0
					if u > head or u < tail or tail > 0.95:
						continue
					var off := out_ * sin(u / 0.64 * PI * 0.5) if u < 0.64 else lerpf(-out_ * 0.45, 0.0, (u - 0.72) / 0.28) if u > 0.72 else lerpf(out_, -out_ * 0.45, (u - 0.64) / 0.08)
					var z := a + d * u + nn * off
					var w := 6.0 * pow(1.0 - u, 1.4)
					if pass_ == 0 and w > 1.2:
						fx.rect(c, floorf(z.x - w * 0.5) - 1, floorf(z.y - w * 0.5) - 1, roundf(w) + 2, roundf(w) + 2, CYAN[2])
					elif pass_ == 1:
						if w > 1.2:
							fx.rect(c, floorf(z.x - w * 0.5), floorf(z.y - w * 0.5), roundf(w), roundf(w), CYAN[0])
						elif was != Vector2.INF:
							_line(c, was, z, CYAN[0])
						was = z
			if head >= 1.0:
				# (broken: crooked pieces thrown on past him)
				var g := (k - 0.35) / 0.65
				var on := d.normalized()
				for i in 6:
					var way := on.rotated((i - 2.5) * 0.5 + (_h(sd, i, 5) - 0.5) * 0.4)
					var p0 := e + way * (3.0 + 15.0 * sqrt(g))
					var p1 := p0 + way.rotated(0.7 if i % 2 == 0 else -0.7) * 6.0 * (1.0 - g)
					_line(c, e + way * (1.0 + 11.0 * g), p0, Color(CYAN[1], 1.0 - g))
					_line(c, p0, p1, Color(CYAN[0], 1.0 - g))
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
