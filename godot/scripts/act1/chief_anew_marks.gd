## WHAT THE TROLL CHIEFTAIN PAINTED ANEW DOES TO THE GROUND (CHIEF_ANEW, chief_anew.gd; marks9.gd hands his marks here): the same marks, clocks and
## reaches as his rules strike (warchief.gd smash_ring, crack, rush_half, roar_ring), made of his own trade, EARTH:
##   BEFORE A BLOW the meadow feels it coming, and nothing is drawn round anything: where he will run or roll the grass lies down flat from his feet outward; where he will come
##   down the turf heaves and tears, slab from slab; before his swipe the grass bows; birds go up, leaves whirl. The enemy's pink, gold at the last, is only in what is torn.
##   HIS MANTLE sheds clods and leaves at every blow and behind every step.
##   THE SMASH a pit with a torn lip; THE SLAM a cleft that runs, slabs rearing at both its sides as it passes; THE WAR CRY the dust laid in ridges and
##   blown out, needles torn off the pines; THE RUSH a furrow that swells and falls in.
## All of it flat pieces with edges; gone again within a second.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const WC := preload("res://scripts/act1/warchief.gd")

const PINK := Color("#ff4f8a")
const HOT := Color("#ffb070")
const GOLD := Color("#ffe08a")
## (the ground's own colours: the old wood's; `of_place` puts in their stead those of the wood painted anew, pinewood_anew.ts MEADOW and TRODDEN: his camp's light green, dust paler than it)
static var DEEP := Color("#170f22")
static var SOIL := [Color("#2a1c2a"), Color("#46302e"), Color("#6a4a38"), Color("#927050")]
static var TURF := [Color("#26352e"), Color("#3c5036"), Color("#5c7040")]
static var DUST := [Color("#5a4640"), Color("#806650"), Color("#a88c6a"), Color("#cdb48c")]
static var STONE := [Color("#33344a"), Color("#62667a"), Color("#a2a6a6")]
static var PLANK := [Color("#70503e"), Color("#5c4036"), Color("#86644a"), Color("#4a3230")]
## (his own mantle's leaves: gold, orange, red, as on the page of his fight)
const LEAVES := [Color("#e3b254"), Color("#f9d67c"), Color("#e17b40"), Color("#cd5849"), Color("#c0864a"), Color("#a72c36")]


## (`jungle`: the trolls' city, troll_city.ts: red earth, a warmer green, bamboo)
static var _of := "old"
static func of_place(anew: bool, jungle := false) -> void:
	var now := "jungle" if jungle else "anew" if anew else "old"
	if now == _of:
		return
	_of = now
	_cloth = {}
	MEADOW = _all(["#74883c", "#94a64c", "#b4c062"] if jungle else ["#7c8e4e", "#94a45c", "#a4b468"])
	PRESSED = _all(["#d2d89a", "#bcc878", "#e6ecb8"] if jungle else ["#cbd894", "#b4c478", "#dde6b0"])
	if jungle:
		# (what is open in this ground is earth, never a black hole)
		DEEP = Color("#2c1820")
		SOIL = _all(["#331a22", "#5c3230", "#8c583e", "#bc9062"])
		TURF = _all(["#33482e", "#6a803a", "#a8b65a"])
		DUST = _all(["#94744e", "#b8946a", "#d8b88c", "#ecd8b0"])
		STONE = _all(["#3c404a", "#8a8e7c", "#cecab0"])
		PLANK = _all(["#968c48", "#5a5438", "#c0b468", "#403c34"])
		# (what rises of the city's ground is the ground: its turf and its earth, painted, on every piece of it as broad as a hand; each piece's own tone dims them)
		for q in [["turf", MEADOW + TURF.slice(1), Color("#aebc63")], ["earth", SOIL.slice(1), Color("#c09b6b")]]:
			var t: Texture2D = load("res://assets/trollcity/%s.png" % q[0])
			for col in q[1]:
				_cloth[col] = [t, Color(minf(1.0, col.r / q[2].r), minf(1.0, col.g / q[2].g), minf(1.0, col.b / q[2].b))]
		return
	DEEP = Color("#1a1030" if anew else "#170f22")
	SOIL = _all(["#33232f", "#54393a", "#80604a", "#ac8a60"] if anew else ["#2a1c2a", "#46302e", "#6a4a38", "#927050"])
	TURF = _all(["#3c5238", "#677a43", "#a4b468"] if anew else ["#26352e", "#3c5036", "#5c7040"])
	DUST = _all(["#8c7a5c", "#b29e76", "#d0be94", "#e8dcb8"] if anew else ["#5a4640", "#806650", "#a88c6a", "#cdb48c"])
	STONE = _all(["#465068", "#7e8894", "#b8bfbc"] if anew else ["#33344a", "#62667a", "#a2a6a6"])
	PLANK = _all(["#6e5142", "#5a4038", "#8a6a50", "#46302e"] if anew else ["#70503e", "#5c4036", "#86644a", "#4a3230"])


static func _all(q: Array) -> Array:
	return q.map(func(v): return Color(v))


static func h(a: float, b: float, s := 1.0) -> float:
	var v := sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453
	return v - floorf(v)


## (`way`: a mark that lies any way at all, not one of his four: the way it lies)
static func _pt(p: Dictionary, f: float, l: float, up := 0.0) -> Vector2:
	var w: Vector2
	if p.has("way"):
		var d: Vector2 = p["way"]
		w = Vector2(p["x"], p["y"]) + (d * f + Vector2(d.y, -d.x) * l) * WC.CK / WC.TILE3
	else:
		w = WC.spot(p, WC.CK, f, l)
	return (Iso.to_screen(w.x, w.y) - Vector2(0.0, up)).round()


## The city's own turf and earth, by the tone they stand for: [the picture, how it is dimmed]; none anywhere else.
static var _cloth := {}


## A flat piece; none too thin to be drawn. (`lay`: where on the ground each of its corners belongs, if that is not where it is)
static func _poly(c: CanvasItem, pts: PackedVector2Array, col: Color, lay := PackedVector2Array()) -> void:
	var a := 0.0
	for i in pts.size():
		var q := pts[(i + 1) % pts.size()]
		a += pts[i].x * q.y - q.x * pts[i].y
	if absf(a) < 3.0:
		return
	if absf(a) > 90.0 and _cloth.has(col):
		if pts.size() == 3 or not Geometry2D.triangulate_polygon(pts).is_empty():
			c.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
			var on := PackedVector2Array()
			for q in (lay if lay.size() == pts.size() else pts):
				on.append(q / Vector2(256.0, 128.0))
			c.draw_colored_polygon(pts, _cloth[col][1], on, _cloth[col][0])
		return
	if pts.size() == 3:
		c.draw_colored_polygon(pts, col)
		return
	if not Geometry2D.triangulate_polygon(pts).is_empty():
		c.draw_colored_polygon(pts, col)


## Three corners or four, as they are given round it: drawn straight away, nothing asked of them.
static func _flat(c: CanvasItem, v: Array, col: Color) -> void:
	var cs := PackedColorArray()
	cs.resize(v.size())
	cs.fill(col)
	c.draw_primitive(PackedVector2Array(v), cs, PackedVector2Array())


## A crack through his lengths' points `ps`: dark, as wide as `w` at its root and nothing at its end; `glow` of pink in it (0 to 1).
static func _crack(c: CanvasItem, p: Dictionary, ps: Array, w: float, glow: float, al := 1.0) -> void:
	if al <= 0.03:
		return
	var n := ps.size()
	# (the city's ground: a tear, crooked at every hand's breadth, thin where it ends, earth in it and one lit crumb along its lower lip)
	if _of == "jungle":
		var way := PackedVector2Array()
		for i in n - 1:
			var a := _pt(p, ps[i].x, ps[i].y)
			var b := _pt(p, ps[i + 1].x, ps[i + 1].y)
			var k := maxi(2, int(a.distance_to(b) / 7.0))
			for z in k:
				way.append((a.lerp(b, float(z) / k) + (b - a).orthogonal().normalized() * (h(i * 9.0 + z, w, 24.0) - 0.5) * (7.0 if z + i > 0 else 0.0)).round())
		way.append(_pt(p, ps[n - 1].x, ps[n - 1].y))
		for i in way.size() - 1:
			var w0 := maxf(1.0, w * (1.0 - float(i) / way.size()) * (0.6 + 0.6 * h(i, w, 25.0)))
			if w0 > 2.0:
				c.draw_line(way[i] + Vector2(0, 1), way[i + 1] + Vector2(0, 1), Color(SOIL[2], al * 0.8), w0 + 0.6)
			c.draw_line(way[i], way[i + 1], Color(SOIL[1].lerp(SOIL[0], clampf(w0 / 6.0, 0.0, 0.9)), al), w0)
			if glow > 0.05 and h(i, w, 3.0) > 0.5:
				c.draw_line(way[i], way[i + 1], Color(HOT, minf(1.0, glow * 1.1)), maxf(1.0, w0 * 0.5))
		return
	for i in n - 1:
		var a := _pt(p, ps[i].x, ps[i].y)
		var b := _pt(p, ps[i + 1].x, ps[i + 1].y)
		var w0 := maxf(1.0, w * (1.0 - float(i) / n))
		# (its lit lower lip only while it is a crack and no hair)
		if w0 > 2.4:
			c.draw_line(a + Vector2(0, 1), b + Vector2(0, 1), Color(SOIL[2], al), w0 + 2.0)
		c.draw_line(a, b, Color(SOIL[0], al), w0 + 1.0)
		if glow > 0.05 and h(i, w, 3.0) > 0.12:
			c.draw_line(a, b, Color(HOT, minf(1.0, glow * 1.1)), maxf(1.0, w0 * 0.6))


## A slab of turf at a place, `r` of his lengths, risen `up` px on the side toward `way` (an angle on the ground): its lit top, its torn side of earth.
static func _slab(c: CanvasItem, p: Dictionary, f: float, l: float, r: float, up: float, way: float, seed_: float, torn := Color(0, 0, 0, 0)) -> void:
	if up < 0.7:
		return
	if _of == "jungle":
		_clump(c, p, f, l, r, up, way, seed_, torn)
		return
	var top := PackedVector2Array()
	var foot := PackedVector2Array()
	var n := 5
	for i in n:
		var a := way + TAU * i / n + (h(i, seed_) - 0.5) * 0.7
		var q := r * (0.75 + 0.5 * h(i, seed_, 2.0))
		var k := 0.25 + 0.75 * (0.5 + 0.5 * cos(a - way))
		top.append(_pt(p, f + cos(a) * q, l + sin(a) * q, up * k))
		foot.append(_pt(p, f + cos(a) * q * 0.86, l + sin(a) * q * 0.86))
	for i in n:
		var j := (i + 1) % n
		# (only the sides turned to the eye)
		if top[i].x > top[j].x:
			_poly(c, PackedVector2Array([top[i], top[j], foot[j], foot[i]]), SOIL[1 if (top[i].y + top[j].y) * 0.5 > foot[i].y - up else 0])
	_poly(c, foot, DEEP)
	for i in n:
		var j := (i + 1) % n
		if top[i].x < top[j].x:
			_poly(c, PackedVector2Array([top[i], top[j], foot[j], foot[i]]), SOIL[2 if top[j].y > top[i].y else 1])
	_poly(c, top, TURF[1])
	var mid := (top[0] + top[2] + top[3]) / 3.0
	var hi := 0
	for i in n:
		if top[i].x + top[i].y < top[hi].x + top[hi].y:
			hi = i
	_poly(c, PackedVector2Array([top[hi], top[(hi + 1) % n], mid]), TURF[2])
	_poly(c, PackedVector2Array([top[(hi + 3) % n], top[(hi + 2) % n], mid]), TURF[0])
	# (`torn`: the enemy's colour in its torn edge, there where it is highest off the ground)
	# (a short splinter of it, broken: never a line along the whole of it)
	if torn.a > 0.02:
		var u := 0.25 + 0.4 * h(seed_, r, 21.0)
		_poly(c, PackedVector2Array([top[0], top[0].lerp(top[1], u), top[0].lerp(mid, 0.3)]), torn)
		c.draw_line(top[0], top[0].lerp(top[n - 1], 0.7 - u), torn, 2.0)


## The same in the city: a clump torn out of its turf, no two alike: ragged all round, its grass whole on top and hanging over its edge, its broken side of earth with a root or two in it.
static func _clump(c: CanvasItem, p: Dictionary, f: float, l: float, r: float, up: float, way: float, seed_: float, torn: Color) -> void:
	var top: Array = []
	var foot: Array = []
	var n := 9
	for i in n:
		var a := way + TAU * (i + 0.6 * (h(i, seed_) - 0.5)) / n
		var q := r * (0.62 + 0.62 * h(i, seed_, 2.0))
		var k := 0.35 + 0.65 * (0.5 + 0.5 * cos(a - way))
		top.append(_pt(p, f + cos(a) * q, l + sin(a) * q, up * k))
		foot.append(_pt(p, f + cos(a) * q * 0.84, l + sin(a) * q * 0.84))
	var mid := Vector2.ZERO
	for v in top:
		mid += v / n
	_poly(c, PackedVector2Array(foot.map(func(v): return v + Vector2(2, 2))), Color(DEEP, 0.55))
	for i in n:
		var j := (i + 1) % n
		if (foot[i].y + foot[j].y) * 0.5 > (top[i].y + top[j].y) * 0.5 + 1.0 and (top[i].y + top[j].y) * 0.5 > mid.y - 2.0:
			var lit: bool = top[i].x + top[j].x < mid.x * 2.0
			_flat(c, [top[i], top[j], foot[j], foot[i]], SOIL[2] if lit else SOIL[1])
			c.draw_line(top[i].lerp(foot[i], 0.55), top[j].lerp(foot[j], 0.5), SOIL[1] if lit else SOIL[0], 1.0)
			if h(i, seed_, 32.0) > 0.6:
				c.draw_line(top[i].lerp(foot[j], 0.4), foot[j] + Vector2(roundf(5.0 * (h(i, seed_, 33.0) - 0.5)), 3), SOIL[3], 1.0)
	var bright := 0.88 + 0.24 * h(seed_, r, 34.0)
	for i in n:
		var j := (i + 1) % n
		var col: Color = MEADOW[1] if (top[i].x + top[j].x) * 0.5 + (top[i].y + top[j].y) * 0.5 < mid.x + mid.y else MEADOW[0]
		_flat(c, [top[i], top[j], mid], Color(col.r * bright, col.g * bright, col.b * bright))
	# (its grass: blades all over it, and over its edge)
	for i in int(6.0 + r * 1.6):
		var a := h(i, seed_, 35.0) * n
		var e: Vector2 = top[int(a) % n].lerp(top[(int(a) + 1) % n], a - int(a))
		var at: Vector2 = e.lerp(mid, 0.0 if i % 2 == 0 else h(i, seed_, 36.0)).round()
		var under := e.y > mid.y and i % 2 == 0
		c.draw_line(at, at + Vector2(roundf((h(i, seed_, 37.0) - 0.5) * 6.0), 4.0 if under else -4.0 - roundf(3.0 * h(i, seed_, 38.0))), [TURF[2], MEADOW[2], TURF[1]][i % 3], 1.0)
	if torn.a > 0.02:
		c.draw_line(top[0], top[0].lerp(top[1], 0.3 + 0.5 * h(seed_, r, 21.0)), torn, 2.0)


## Stones and clods thrown from a place, `t` seconds after: a dozen, each a flat-sided lump with a lit side, down and gone.
static func _thrown(c: CanvasItem, p: Dictionary, f: float, l: float, t: float, n: int, far: float, high: float, seed_: float, from := 0.0, to := TAU) -> void:
	for i in n:
		var life := 0.45 + 0.35 * h(i, seed_)
		var k := t / life
		if k <= 0.0 or k >= 1.0:
			continue
		var a := lerpf(from, to, (i + h(i, seed_, 4.0)) / n)
		var d := far * (0.35 + 0.65 * h(i, seed_, 5.0)) * k
		var q := _pt(p, f + cos(a) * d, l + sin(a) * d, high * (0.4 + 0.6 * h(i, seed_, 6.0)) * 4.0 * k * (1.0 - k))
		var r := (3.0 + 5.5 * h(i, seed_, 7.0) ** 2.0) * (1.0 if k < 0.75 else (1.0 - k) * 4.0)
		var of: Array = STONE if i % 3 == 0 else [SOIL[0], SOIL[2], TURF[1]]
		var tn := t * (6.0 + 8.0 * h(i, seed_, 8.0)) + i
		var v := PackedVector2Array()
		for j in 5:
			var b := tn + TAU * j / 5.0
			v.append(q + Vector2(cos(b), sin(b)) * r * (0.75 + 0.45 * h(j, i, seed_)))
		_poly(c, v, of[1])
		v.sort()
		_poly(c, PackedVector2Array([v[0], v[1], q]), of[2])
		_poly(c, PackedVector2Array([v[4], v[3], q]), of[0])


## A rag of dust: torn, two tones, low; it thins and is gone. `k` 0 to 1 of its life.
static func _rag(c: CanvasItem, at: Vector2, r: float, k: float, seed_: float) -> void:
	if k <= 0.0 or k >= 1.0:
		return
	var a := (1.0 - k) * 0.8
	for z in 2:
		var v := PackedVector2Array()
		var n := 9
		for j in n:
			var b := TAU * j / n + seed_
			var q := r * (0.5 + 0.5 * k) * (1.0 if j % 2 == 0 else 0.5 + 0.35 * h(j, seed_, 2.0)) * (1.0 - z * 0.42)
			v.append((at + Vector2(cos(b) * q * 1.5, sin(b) * q * 0.62) + Vector2(-z * r * 0.12, -z * r * 0.2)).round())
		_poly(c, v, Color(DUST[z + (0 if k > 0.5 else 1)], a * (0.7 if z == 0 else 0.85)))


# --- the ground feeling it come --------------------------------------------------------------------------------------------------------------------------

## THE LIP: the turf along the edge of what he will strike, heaved up in one unbroken rim. `ps` its points, his lengths, `out` the way out of it at each;
## `k` how near the blow is (0 to 1). Never a gap in it: each piece shares its ends with the next; the far pieces first.
static func _lip(c: CanvasItem, p: Dictionary, ps: Array, outs: Array, closed: bool, k: float, seed_: float) -> void:
	var n := ps.size()
	var crest := PackedVector2Array()
	var inner := PackedVector2Array()
	var outer := PackedVector2Array()
	for i in n:
		var tall := (3.0 + 15.0 * k * k) * (0.3 + 1.15 * h(i, seed_, 8.0)) * (1.0 + 0.12 * k * sin(k * 60.0 + i * 2.1))
		var w := 2.6 + 2.4 * h(i, seed_, 9.0) + 1.6 * k
		var q: Vector2 = ps[i]
		var o: Vector2 = outs[i]
		crest.append(_pt(p, q.x, q.y, tall))
		inner.append(_pt(p, q.x - o.x * w, q.y - o.y * w))
		outer.append(_pt(p, q.x + o.x * w, q.y + o.y * w))
	var ord: Array = range(n if closed else n - 1)
	ord.sort_custom(func(x, y): return crest[x].y < crest[y].y)
	for i: int in ord:
		var j := (i + 1) % n
		# (torn soil to the inside, turf to the outside; the one turned to the light paler)
		var near := outer[i].y + outer[j].y > inner[i].y + inner[j].y
		var tone := h(i, seed_, 10.0)
		if near:
			_poly(c, PackedVector2Array([inner[i], inner[j], crest[j], crest[i]]), SOIL[1 if tone > 0.5 else 0])
			_poly(c, PackedVector2Array([crest[i], crest[j], outer[j], outer[i]]), TURF[1 if tone > 0.35 else 0])
		else:
			_poly(c, PackedVector2Array([outer[i], outer[j], crest[j], crest[i]]), TURF[0])
			_poly(c, PackedVector2Array([crest[i], crest[j], inner[j], inner[i]]), SOIL[2 if tone > 0.4 else 1])
		# (its crest: dry grass and pale soil where it tore, no two pieces alike; a slab stood on end here and there)
		c.draw_line(crest[i], crest[j], DEEP, 4.0 + 2.0 * k)
		# (his sign: pale torn earth at first; from half its time on the rim burns, the enemy's pink; gold at the very last)
		var rim: Color = ([DUST[2], DUST[1], DUST[3]][int(h(i, seed_, 18.0) * 2.99)] as Color).lerp(PINK, clampf((k - 0.3) / 0.2, 0.0, 1.0)).lerp(GOLD, clampf((k - 0.84) / 0.1, 0.0, 1.0))
		c.draw_line(crest[i] - Vector2(0, 1), crest[j] - Vector2(0, 1), rim, 1.0 + 1.4 * h(i, seed_, 19.0) + 1.6 * k)
		if h(i, seed_, 20.0) > 0.45:
			var q: Vector2 = (ps[i] + ps[j]) / 2.0
			var o: Vector2 = outs[i]
			_slab(c, p, q.x, q.y, 4.0 + 5.0 * h(i, seed_, 21.0), (5.0 + 20.0 * h(i, seed_, 22.0) ** 1.5) * (0.25 + 0.75 * k * k), atan2(-o.y, -o.x), i + seed_ + 90.0)


## A round piece of ground about to be struck: `k` how near the blow is, 0 to 1.
static func _ring(c: CanvasItem, p: Dictionary, cf: float, cl: float, r: float, k: float, seed_: float) -> void:
	var n := 44
	var edge: Array = []
	var outs: Array = []
	var fill := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		var q := r * (0.965 + 0.05 * h(i, seed_))
		outs.append(Vector2(cos(a), sin(a)))
		edge.append(Vector2(cf + cos(a) * q, cl + sin(a) * q))
		fill.append(_pt(p, edge[i].x, edge[i].y))
	c.draw_colored_polygon(fill, Color(SOIL[0], 0.2 + 0.32 * k))
	# (from the middle out)
	for i in 11:
		var a := TAU * (i + 0.6 * h(i, seed_, 2.0)) / 11.0
		var ps: Array = []
		var m := 8
		for j in m + 1:
			var u := float(j) / m
			if u > clampf(k * 1.9, 0.0, 1.0):
				break
			var b := a + (h(i, j, seed_) - 0.5) * 0.26 * (1.0 if j > 0 else 0.0)
			ps.append(Vector2(cf + cos(b) * r * u * 0.96, cl + sin(b) * r * u * 0.96))
		if ps.size() > 1:
			_crack(c, p, ps, 3.0 + 4.0 * k, 0.0)
	# (the ground inside it working: slabs tipping up out of it, a few, higher and higher)
	for i in 9:
		var a := TAU * h(i, seed_, 12.0)
		var q := r * (0.25 + 0.6 * h(i, seed_, 13.0))
		_slab(c, p, cf + cos(a) * q, cl + sin(a) * q, 4.0 + 5.0 * h(i, seed_, 14.0), (2.0 + 13.0 * h(i, seed_, 15.0)) * clampf(k * 1.5 - 0.5 * h(i, seed_, 16.0), 0.0, 1.0), a, i + seed_ + 60.0)
	_lip(c, p, edge, outs, true, k, seed_)


## HIS SHADOW as he comes down, he and the tree in their own shape: his bulk at `f0`, the bole out of it to its ragged roots at `f1`; darker and tighter as
## he nears the ground (`k` 0 to 1).
static func _shade(c: CanvasItem, p: Dictionary, f0: float, f1: float, l: float, body: float, root: float, k: float) -> void:
	if k <= 0.02:
		return
	var col := Color(DEEP, 0.32 + 0.33 * k)
	var wide := 1.35 - 0.35 * k
	var v := PackedVector2Array()
	# (one outline: round his bulk, along the bole, round the roots, back)
	for i in 12:
		var a := lerpf(0.32, TAU - 0.32, i / 11.0)
		var q := body * wide * (0.94 + 0.12 * h(i, 31.0))
		v.append(_pt(p, f0 + cos(a) * q, l + sin(a) * q))
	var far := lerpf(f0 + body, f1, 0.35 + 0.65 * k)
	v.append(_pt(p, far - root, l - 7.5))
	for i in 11:
		var a := lerpf(-PI * 0.8, PI * 0.8, i / 10.0)
		var q := root * wide * (1.15 if i % 2 == 0 else 0.62)
		v.append(_pt(p, far + cos(a) * q, l + sin(a) * q))
	v.append(_pt(p, far - root, l + 7.5))
	_poly(c, v, col)


## THE ENEMY'S COLOUR as it goes into what is torn: none at first, pink from half the time on, gold at the very last (`k` 0 to 1).
static func _hot(k: float) -> Color:
	return Color(PINK.lerp(GOLD, clampf((k - 0.8) / 0.14, 0.0, 1.0)), clampf((k - 0.42) * 5.0, 0.0, 1.0))


## THE GRASS LIES DOWN where he will come: from his feet outward, tuft after tuft, pressed flat the way he will go, its pale under side up, the dark ground seen between;
## then the turf tears, here and there, and stands up on end. No line anywhere: its edge is the last tufts that lay down. `f0` to `f1` along, `half` to each side, his lengths.
static var PRESSED := [Color("#cbd894"), Color("#b4c478"), Color("#dde6b0")]
static func _lies_down(c: CanvasItem, p: Dictionary, f0: float, f1: float, l: float, half: float, k: float, seed_: float) -> void:
	var d := 10.5
	var n := int(ceil((f1 - f0) / d))
	var m := maxi(3, int(round(half * 2.0 / d)))
	var hot := _hot(k)
	var front := lerpf(f0, f1 + 46.0, minf(1.0, k * 1.5))
	# (each tuft: where, how far it has gone down. Past the lane's side and its end there are fewer and fewer, and they only bow: no side of it is straight)
	var tufts: Array = []
	for i in range(-1, n + 4):
		for j in range(-3, m + 4):
			var id := i * 31.0 + j * 7.0 + seed_
			var f := f0 + (i + 0.8 * (h(id, 1.0) - 0.5)) * (f1 - f0) / n
			var side := -half + (j + 0.8 * (h(id, 2.0) - 0.5)) * half * 2.0 / m
			# (how far it is out of the lane, his lengths; its edge comes and goes by a tuft)
			var wave := 5.0 * sin(f * 0.11 + seed_) + 4.0 * sin(f * 0.23 + signf(side) * 2.0)
			var out := maxf(maxf(absf(side) - half - wave, f - f1 - 6.0 * sin(side * 0.2 + seed_)), f0 - f)
			var most := 1.0
			if out > 0.0:
				if h(id, 11.0) < out / 34.0 + 0.25:
					continue
				most = 0.55 - 0.35 * clampf(out / 30.0, 0.0, 1.0)
			elif absf(side) > half * 0.84 and h(id, 11.0) < 0.35:
				most = 0.62
			var a := minf(most, clampf((front - f) / 34.0, 0.0, 1.0))
			if a > 0.0:
				tufts.append([f, l + side, a, id, out])
	# (the ground under it, dark, in rags: only where it is down)
	for q in tufts:
		if float(q[4]) > 5.0:
			continue
		var id: float = q[3]
		var r: float = d * (0.86 + 0.4 * h(id, 3.0)) * minf(1.0, float(q[2]) * 1.4)
		var v := PackedVector2Array()
		for z in 6:
			var b := TAU * (z + 0.6 * h(id, z, 4.0)) / 6.0
			var w := r * (0.7 + 0.6 * h(z, id, 5.0))
			v.append(_pt(p, q[0] + cos(b) * w * 1.25, q[1] + sin(b) * w))
		_poly(c, v, Color(TURF[0] if h(id, 6.0) > 0.52 else SOIL[1] if h(id, 6.0) > 0.2 else SOIL[2], 0.82))
	for q in tufts:
		var id: float = q[3]
		var a: float = q[2]
		# (four blades out of one root, each a bow: they stand up high as the wave comes under them, go over with it, away from him and out to the lane's sides, and stay bent)
		var out_: float = (float(q[1]) - l) / half
		for z in 4:
			var turn: float = (h(id, z, 7.0) - 0.5) * 0.5 + (z - 1.5) * 0.16 + 0.8 * out_ + (0.4 * signf(out_) if float(q[4]) > 0.0 else 0.0)
			var long := d * (1.35 + 0.8 * h(id, z, 8.0)) * (1.0 + 0.3 * sin(a * PI))
			var way := Vector2(cos(turn), sin(turn))
			var o := Vector2(-way.y, way.x) * d * 0.105
			var root := Vector2(float(q[0]) - long * 0.4, float(q[1]) + (z - 1.5) * d * 0.27 + (h(id, z, 21.0) - 0.5) * d * 0.4)
			var high := lerpf(9.0, 5.0 + 3.0 * h(id, z, 18.0), a) + 5.0 * sin(a * PI)
			var knee := root + way * long * lerpf(0.10, 0.52, a)
			var tip := root + way * long * lerpf(0.30, 1.0, a) + Vector2(way.y, -way.x) * d * 0.3 * (h(id, z, 19.0) - 0.5)
			var tip_up := lerpf(15.0, 0.0, a * a) + 5.0 * sin(a * PI)
			var col: Color = PRESSED[int(h(id, z, 9.0) * 2.99)].lerp(TURF[1], 0.55 if z == 0 else 0.3 if z == 2 else 0.0)
			var r0 := _pt(p, root.x - o.x, root.y - o.y)
			var r1 := _pt(p, root.x + o.x, root.y + o.y)
			var k0 := _pt(p, knee.x - o.x, knee.y - o.y, high)
			var k1 := _pt(p, knee.x + o.x, knee.y + o.y, high)
			var top := _pt(p, tip.x, tip.y, tip_up)
			_flat(c, [r0, r1, k1, k0], col.lerp(TURF[1], 0.3))
			_flat(c, [k0, k1, top], col)
			# (the tips of a few of them burn)
			if hot.a > 0.02 and h(id, z, 10.0) > 0.6 and float(q[4]) <= 0.0:
				_flat(c, [k0.lerp(top, 0.35), k1.lerp(top, 0.35), top], hot)
	# (between them the earth is open: roots, drawn tight the way it goes)
	for i in int((f1 - f0) * half / 640.0):
		var f := lerpf(f0, f1, h(i, seed_, 40.0))
		if f > front - 20.0:
			continue
		var side := l + half * (h(i, seed_, 41.0) - 0.5) * 1.8
		var bend := (h(i, seed_, 42.0) - 0.5) * 14.0
		var from := _pt(p, f, side, 1.0)
		var over_ := _pt(p, f + 9.0, side + bend, 5.0 + 4.0 * h(i, seed_, 43.0))
		var to := _pt(p, f + 17.0 + 10.0 * h(i, seed_, 44.0), side + bend * 0.4, 0.0)
		for w in [[SOIL[0], Vector2(0, 1), 2.0], [SOIL[3], Vector2.ZERO, 1.5]]:
			c.draw_line(from + w[1], over_ + w[1], w[0], w[2])
			c.draw_line(over_ + w[1], to + w[1], w[0], w[2] - 0.5)
	# (and it tears: more of it the nearer he is to coming)
	for i in int((f1 - f0) * half / 260.0):
		var f := lerpf(f0, f1, h(i, seed_, 12.0))
		var rise := clampf(k * 1.7 - 0.5 - 0.5 * h(i, seed_, 16.0), 0.0, 1.0) * clampf((front - f) / 30.0, 0.0, 1.0)
		_slab(c, p, f, l + half * (h(i, seed_, 13.0) - 0.5) * 1.8, 5.0 + 5.0 * h(i, seed_, 14.0), (6.0 + 15.0 * h(i, seed_, 15.0)) * rise * (1.0 + 0.12 * sin(k * 60.0 + i * 2.1)), PI + (h(i, seed_, 17.0) - 0.5) * 2.0, i + seed_ + 60.0, hot)
	# (and a few stones hop, higher and higher, each with its bit of a shade)
	for i in 9:
		var f := lerpf(f0, f1, (i + 0.3 + 0.4 * h(i, seed_, 50.0)) / 9.0)
		if f > front - 10.0:
			continue
		var side := l + half * (h(i, seed_, 51.0) - 0.5) * 1.7
		var up := absf(sin(k * 24.0 + i * 1.7)) * (5.0 + 17.0 * k) * (0.6 + 0.6 * h(i, seed_, 52.0))
		var big := 3.0 + 3.0 * h(i, seed_, 53.0)
		var g := _pt(p, f, side)
		var at_ := _pt(p, f, side, up + 2.0)
		_flat(c, [g + Vector2(-big, 1), g + Vector2(0, -1), g + Vector2(big, 1), g + Vector2(0, 3)], Color(DEEP, 0.4))
		var turn := k * 13.0 * (1.0 if i % 2 == 0 else -1.0) + i
		var v: Array = []
		for z in 4:
			v.append(at_ + Vector2(cos(turn + z * TAU / 4.0), sin(turn + z * TAU / 4.0) * 0.8) * big * (0.8 + 0.4 * h(i, z, 54.0)))
		_flat(c, v, STONE[1])
		_flat(c, [v[0], v[1], at_], STONE[2])
		_flat(c, [v[2], v[3], at_], STONE[0])


## THE TURF TEARS where he will come down on it, into a few great plates, no two of a size: from under his fall outward, one after the other, as his shade grows, they part, tilt
## and gape; between them dark earth, and the roots that still hold them, drawn tight, till they snap; clods hop. Its edge is the last plates' own, torn. The pink and the gold are
## down in the gaps and in the torn sides that are highest. `at`: where he lands along it.
static func _heaves(c: CanvasItem, p: Dictionary, f0: float, f1: float, l: float, half: float, at: float, k: float, seed_: float) -> void:
	var hot := _hot(k)
	var all := _plates(f0, f1, half, seed_)
	var far := maxf(f1 - at, at - f0)
	var reach := (far + 60.0) * minf(1.0, k * 1.35)
	var up_: Array = []
	for q in all:
		var a := clampf((reach - Vector2(q["c"].x - at, q["c"].y).length()) / 46.0, 0.0, 1.0)
		if a > 0.0:
			up_.append([q, a])
	# (the gaps: the ground that is laid bare under each of them)
	for e in up_:
		var q: Dictionary = e[0]
		var a: float = e[1]
		var v := PackedVector2Array()
		for w in q["v"]:
			var o: Vector2 = q["c"].lerp(w, minf(1.0, 0.5 + a * 0.56))
			v.append(_pt(p, o.x, l + o.y))
		_poly(c, v, SOIL[0])
	for e in up_:
		var q: Dictionary = e[0]
		var a: float = e[1]
		var v := PackedVector2Array()
		for w in q["v"]:
			var o: Vector2 = q["c"].lerp(w, minf(0.97, 0.4 + a * 0.54))
			v.append(_pt(p, o.x, l + o.y, -2.0))
		_poly(c, v, DEEP)
		# (light down in some of them)
		if hot.a > 0.02:
			var n: int = q["v"].size()
			for i in n:
				if h(i, q["id"], 31.0) > 0.55:
					var w0: Vector2 = q["c"].lerp(q["v"][i], 0.95)
					var w1: Vector2 = q["c"].lerp(q["v"][(i + 1) % n], 0.95)
					c.draw_line(_pt(p, w0.x, l + w0.y), _pt(p, lerpf(w0.x, w1.x, 0.6), l + lerpf(w0.y, w1.y, 0.6)), hot, 2.0 + 1.5 * k)
	up_.sort_custom(func(x, y): return _pt(p, x[0]["c"].x, l + x[0]["c"].y).y < _pt(p, y[0]["c"].x, l + y[0]["c"].y).y)
	for e in up_:
		_plate(c, p, l, e[0], e[1], k, hot)
	# (the roots between one plate and the next)
	for i in 9:
		if up_.size() < 3:
			break
		var q: Dictionary = up_[int(h(i, seed_, 40.0) * (up_.size() - 0.01))][0]
		var z: Dictionary = {}
		var best := INF
		for e in up_:
			var dd: float = e[0]["c"].distance_to(q["c"]) + 20.0 * h(e[0]["id"], i, 41.0)
			if e[0]["id"] != q["id"] and dd < best:
				best = dd
				z = e[0]
		var snaps := 0.5 + 0.045 * i
		var a0 := _pt(p, lerpf(q["c"].x, z["c"].x, 0.24), l + lerpf(q["c"].y, z["c"].y, 0.24), 9.0)
		var a1 := _pt(p, lerpf(q["c"].x, z["c"].x, 0.76), l + lerpf(q["c"].y, z["c"].y, 0.76), 7.0)
		var tight := (a0 + a1) * 0.5 + Vector2(0.0, lerpf(7.0, -1.0, clampf(k / snaps, 0.0, 1.0)) + 1.5 * sin(k * 90.0 + i))
		if k > snaps:
			# (snapped: both ends spring back and hang)
			var u := clampf((k - snaps) / 0.12, 0.0, 1.0)
			for g in [[a0, a1], [a1, a0]]:
				var tip: Vector2 = g[0].lerp(g[1], lerpf(0.5, 0.2, u)) + Vector2(0.0, 12.0 * u - 9.0 * sin(u * PI))
				c.draw_line(g[0], tip, SOIL[0], 4.0)
				c.draw_line(g[0], tip, SOIL[3], 2.0)
			continue
		for g in [[SOIL[0], 5.0], [SOIL[3], 2.5]]:
			c.draw_line(a0, tight, g[0], g[1])
			c.draw_line(tight, a1, g[0], g[1])
	# (clods, hopping)
	for i in 12:
		var q := Vector2(lerpf(f0, f1, h(i, seed_, 44.0)), half * (h(i, seed_, 45.0) - 0.5) * 1.8)
		if Vector2(q.x - at, q.y).length() > reach:
			continue
		var hop := absf(sin(k * (13.0 + 8.0 * h(i, seed_, 46.0)) + i)) * (5.0 + 15.0 * h(i, seed_, 47.0)) * (0.4 + k)
		var r := 2.5 + 4.5 * h(i, seed_, 48.0) ** 2.0
		var o := _pt(p, q.x, l + q.y, 6.0 + hop)
		var v := PackedVector2Array()
		for z in 5:
			var b := TAU * z / 5.0 + i + k * 5.0
			v.append(o + Vector2(cos(b), sin(b) * 0.8) * r * (0.75 + 0.45 * h(z, i, seed_)))
		_poly(c, v, SOIL[1])
		_poly(c, PackedVector2Array([v[2], v[3], o]), SOIL[3])


## The plates a stretch of ground tears into: {v its outline, c its middle, id, way, up} each, in his lengths, `y` to his left of its middle line. Made once for each stretch.
static var _torn := {}
static func _plates(f0: float, f1: float, half: float, seed_: float) -> Array:
	var key := "%d %d %d %d" % [int(f0), int(f1), int(half), int(seed_)]
	if _torn.has(key):
		return _torn[key]
	# (all of it: a rag, never a side of it straight, more often over its edge than short of it)
	var rag := PackedVector2Array()
	var way := [Vector2(f0, -half), Vector2(f1, -half), Vector2(f1, half), Vector2(f0, half)]
	for s in 4:
		var a: Vector2 = way[s]
		var b: Vector2 = way[(s + 1) % 4]
		var o := (b - a).orthogonal().normalized()
		var n := maxi(3, int(a.distance_to(b) / 17.0))
		for i in n:
			rag.append(a.lerp(b, (i + 0.5 * (h(i, s, seed_) - 0.5)) / n) + o * lerpf(-5.0, 21.0, h(i, s + 4.0, seed_)) * (0.4 if i == 0 else 1.0))
	# (their middles: far apart here, near there, so that some are three times as large as others)
	var mids: Array = []
	for i in 400:
		var q := Vector2(lerpf(f0, f1, h(i, seed_, 81.0)), half * 2.0 * (h(i, seed_, 82.0) - 0.5))
		var apart := lerpf(24.0, 56.0, h(int(q.x / 40.0), int(q.y / 40.0), 83.0))
		if mids.all(func(w): return w.distance_to(q) > apart):
			mids.append(q)
	var out: Array = []
	for i in mids.size():
		# (all that is nearer to it than to any other)
		var cell := PackedVector2Array([Vector2(f0 - 60, -half - 60), Vector2(f1 + 60, -half - 60), Vector2(f1 + 60, half + 60), Vector2(f0 - 60, half + 60)])
		for j in mids.size():
			if j == i:
				continue
			var mid: Vector2 = (mids[i] + mids[j]) / 2.0
			var to: Vector2 = (mids[j] - mids[i]).normalized()
			var next := PackedVector2Array()
			for z in cell.size():
				var a := cell[z]
				var b := cell[(z + 1) % cell.size()]
				var da := (a - mid).dot(to)
				var db := (b - mid).dot(to)
				if da <= 0.0:
					next.append(a)
				if da * db < 0.0:
					next.append(a.lerp(b, da / (da - db)))
			cell = next
		for part in Geometry2D.intersect_polygons(cell, rag):
			if part.size() < 3:
				continue
			# (its sides torn: each broken once or twice on its way)
			var v := PackedVector2Array()
			var c := Vector2.ZERO
			for z in part.size():
				var a: Vector2 = part[z]
				var b: Vector2 = part[(z + 1) % part.size()]
				v.append(a)
				if a.distance_to(b) > 16.0:
					v.append(a.lerp(b, 0.3 + 0.35 * h(a.x + b.x, a.y + b.y, 84.0)) + (b - a).orthogonal().normalized() * (h(a.x + b.x, a.y + b.y, 85.0) - 0.5) * 8.0 * signf(a.x - b.x + 0.01))
			for w in v:
				c += w / v.size()
			out.append({"v": v, "c": c, "id": float(i), "way": TAU * h(i, seed_, 86.0), "up": 15.0 + 26.0 * h(i, seed_, 87.0)})
	_torn[key] = out
	return out


## One of them: the meadow's own turf on top, lit by how it lies, blades over its edge; its torn side of earth under it, on the sides turned to the eye. `a` how far it has come up.
static var MEADOW := [Color("#7c8e4e"), Color("#94a45c"), Color("#a4b468")]
static func _plate(c: CanvasItem, p: Dictionary, l: float, q: Dictionary, a: float, k: float, hot: Color) -> void:
	var up: float = float(q["up"]) * a * (0.45 + 0.65 * k) * (1.0 + 0.1 * sin(k * 40.0 + float(q["id"])))
	var way := Vector2(cos(q["way"]), sin(q["way"]))
	var n: int = q["v"].size()
	var big := 1.0
	for w in q["v"]:
		big = maxf(big, absf((w - q["c"]).dot(way)))
	var top := PackedVector2Array()
	var foot := PackedVector2Array()
	var lay := PackedVector2Array()
	for w in q["v"]:
		lay.append(_pt(p, w.x, l + w.y))
		var o: Vector2 = q["c"].lerp(w, 1.0 - 0.13 * a)
		var t: float = 0.5 + 0.5 * (w - q["c"]).dot(way) / big
		top.append(_pt(p, o.x, l + o.y, up * (0.15 + 0.85 * t)))
		foot.append(_pt(p, lerpf(o.x, q["c"].x, 0.05), l + lerpf(o.y, q["c"].y, 0.05), -4.0))
	# (all its torn sides; its top lies over those turned away)
	for i in n:
		var j := (i + 1) % n
		var mid := (top[i] + top[j]) * 0.5
		if (foot[i].y + foot[j].y) * 0.5 > mid.y + 1.0:
			_poly(c, PackedVector2Array([top[i], top[j], foot[j], foot[i]]), SOIL[2 if top[i].y > top[j].y else 1])
			c.draw_line(foot[i].lerp(top[i], 0.45), foot[j].lerp(top[j], 0.5), SOIL[1 if top[i].y > top[j].y else 0], 1.0)
	# (which way it lies to the light, from the upper left)
	var lies := Iso.to_screen(way.x, way.y).normalized().dot(Vector2(0.7, 0.7))
	_poly(c, top, MEADOW[2] if lies > 0.45 else MEADOW[1] if lies > -0.35 else MEADOW[0], lay)
	var mid_ := _pt(p, q["c"].x, l + q["c"].y)
	var m := _pt(p, q["c"].x, l + q["c"].y, up * 0.6)
	for i in n:
		var j := (i + 1) % n
		if h(i, q["id"], 88.0) > 0.62:
			_poly(c, PackedVector2Array([top[i], top[j], m]), MEADOW[1] if lies > 0.45 else MEADOW[0], PackedVector2Array([lay[i], lay[j], mid_]))
		# (blades over its edge, and where it is highest a splinter of the enemy's colour in the tear)
		for z in 3:
			var o := top[i].lerp(top[j], (z + h(i, z, 89.0)) / 3.0)
			_poly(c, PackedVector2Array([o + Vector2(-2.5, 0), o + Vector2(2.5, 0), o + Vector2((h(z, i, 90.0) - 0.5) * 7.0, 5.0 if o.y > m.y else -6.0)]), TURF[1] if z else MEADOW[2])
		if hot.a > 0.02 and h(i, q["id"], 91.0) > 0.5:
			c.draw_line(top[i], top[i].lerp(top[j], 0.3 + 0.3 * h(i, 92.0)), hot, 2.0 + k)


## WHAT LIVED THERE GOES: small brown birds up out of the grass as it lies down, and leaves lifted off it, whirling. Over what stands. `t` the seconds since it began.
static func _flushed(c: CanvasItem, p: Dictionary, f0: float, f1: float, l: float, half: float, t: float, seed_: float) -> void:
	for i in 5:
		var f := lerpf(f0, f1, 0.2 + 0.75 * (i + 0.5 * h(i, seed_, 50.0)) / 5.0)
		var u := t - 0.3 * (f - f0) / maxf(1.0, f1 - f0) - 0.06
		if u <= 0.0 or u > 1.1:
			continue
		var s := 1.0 if h(i, seed_, 51.0) > 0.5 else -1.0
		var q := _pt(p, f, l + half * (h(i, seed_, 52.0) - 0.5) * 1.4) + Vector2(s * (30.0 * u + 95.0 * u * u), -26.0 * u - 150.0 * u * u)
		var flap := sin(u * 42.0 + i * 2.0)
		var al := clampf((1.1 - u) * 4.0, 0.0, 1.0)
		_poly(c, PackedVector2Array([q + Vector2(-5.0 * s, 1), q + Vector2(0, -2), q + Vector2(6.0 * s, -1), q + Vector2(0, 3)]), Color(SOIL[0], al))
		_poly(c, PackedVector2Array([q + Vector2(-2, 0), q + Vector2(2, 0), q + Vector2(-3.0 * s, -8.0 * flap - 1.0)]), Color(SOIL[1], al))
		_poly(c, PackedVector2Array([q + Vector2(-1, 1), q + Vector2(3, 1), q + Vector2(-1.0 * s, -7.0 * flap + 1.0)]), Color(DUST[1], al))
	for i in 16:
		var f := lerpf(f0, f1, h(i, seed_, 53.0))
		var u := t - 0.45 * (f - f0) / maxf(1.0, f1 - f0)
		if u <= 0.0 or u > 0.9:
			continue
		var a := u * 7.0 + i
		var q := _pt(p, f + cos(a) * 7.0, l + half * (h(i, seed_, 54.0) - 0.5) * 2.0 + sin(a) * 7.0, 58.0 * u * (0.5 + 0.8 * h(i, seed_, 55.0)))
		var w := Vector2(cos(a * 1.4), sin(a * 1.1) * 0.7) * 5.0 * minf(1.0, (0.9 - u) * 4.0)
		var o := w.orthogonal() * 0.46
		_poly(c, PackedVector2Array([(q - w).round(), (q + o).round(), (q + w).round(), (q - o).round()]), LEAVES[int(h(i, seed_, 56.0) * 5.99)])


## THE WAY HE WILL COME, before he rolls and before he runs in his fury: the grass lies down from his feet to where he will come to rest, as broad as he is. `long`, `half`: tiles;
## `k` how near it is, 0 to 1.
static func path(c: CanvasItem, at: Vector2, way: Vector2, long: float, half: float, k: float) -> void:
	if long > 0.8:
		_lies_down(c, {"x": at.x, "y": at.y, "way": way}, 0.0, long * WC.TILE3 / WC.CK, 0.0, half * WC.TILE3 / WC.CK, k, 6.0)


## THE SHADOW OF HIS TREE before the swipe: from his fist out to its roots, `deg` round from where he faces (his left above 0), as long as he reaches; `k` 0 to 1.
static func club_shade(c: CanvasItem, at: Vector2, face: Vector2, deg: float, long: float, k: float) -> void:
	var u := face.rotated(-deg_to_rad(deg))
	var o := u.orthogonal()
	var v := PackedVector2Array()
	# (one outline: the bole, thicker outward; the roots, torn, no two alike)
	for q in [[0.2, 0.1], [0.7, 0.2], [0.8, 0.5], [0.88, 0.3], [1.0, 0.52], [0.97, 0.12], [1.05, -0.16], [0.94, -0.26], [0.98, -0.56], [0.82, -0.4], [0.7, -0.2], [0.2, -0.1]]:
		v.append((Iso.to_screen(at.x + (u.x * q[0] * long + o.x * q[1]), at.y + (u.y * q[0] * long + o.y * q[1]))).round())
	_poly(c, v, Color(DEEP, 0.4 + 0.35 * k))


## THE GRASS BOWS before the swipe, as far as his tree reaches: it leans the way it will be swept (`s`: 1 to his left, -1 to his right), from the side the tree comes from
## across to the other, tuft by tuft, deeper and deeper; the tips burn at the last.
static func bowed(c: CanvasItem, at: Vector2, face: Vector2, s: float, long: float, k: float) -> void:
	var hot := _hot(k)
	for i in 78:
		var r := long * sqrt(0.05 + 0.95 * h(i, 60.0))
		var x := h(i, 61.0)
		var a := clampf((k * 1.7 - x) / 0.35, 0.0, 1.0)
		if a <= 0.0:
			continue
		var u := face.rotated(-deg_to_rad(lerpf(-84.0, 84.0, x) * s))
		var w := at + u * r
		var over := u.rotated(-PI / 2.0 * s)
		var root := Iso.to_screen(w.x, w.y).round()
		var lean: Vector2 = Iso.to_screen(over.x, over.y).normalized() * (4.0 + 13.0 * a)
		for z in 3:
			var o := Vector2((z - 1) * 4.0, (z % 2) * 2.0)
			var tip := root + o + lean * (0.8 + 0.4 * h(i, z, 62.0)) - Vector2(0, 13.0 * (1.0 - 0.6 * a))
			_poly(c, PackedVector2Array([root + o + Vector2(-2, 0), root + o + Vector2(2, 0), tip]), TURF[0] if z == 0 else PRESSED[z - 1])
			if hot.a > 0.02 and z == 1:
				c.draw_line(tip, tip.lerp(root + o, 0.4), hot, 2.0)


# --- what he has done to it ----------------------------------------------------------------------------------------------------------------------------------

## A pit torn where the club came down, `t` seconds after.
static func _pit(c: CanvasItem, p: Dictionary, cf: float, cl: float, r: float, t: float, reach: float, seed_: float) -> void:
	var gone := clampf((t - 0.75) / 0.7, 0.0, 1.0)
	var k := minf(1.0, t / 0.06) * (1.0 - gone)
	if k <= 0.02:
		return
	for i in 10:
		var a := TAU * (i + 0.7 * h(i, seed_)) / 10.0
		var L := lerpf(r, reach, 0.3 + 0.7 * h(i, seed_, 2.0) ** 2.0) * minf(1.0, t / 0.1)
		var ps: Array = []
		for j in 6:
			var b := a + (h(i, j, seed_) - 0.5) * 0.3
			ps.append(Vector2(cf + cos(b) * lerpf(r * 0.7, L, j / 5.0), cl + sin(b) * lerpf(r * 0.7, L, j / 5.0)))
		# (they close from their ends in, and are earth again)
		_crack(c, p, ps, 7.0 * k, 0.0, clampf(1.25 - t * 1.7, 0.0, 1.0))
	var lip := PackedVector2Array()
	var deep := PackedVector2Array()
	for i in 14:
		var a := TAU * i / 14.0
		var q := r * k * (0.82 + 0.36 * h(i, seed_, 3.0))
		lip.append(_pt(p, cf + cos(a) * q, cl + sin(a) * q))
		deep.append(_pt(p, cf + cos(a) * q * 0.78, cl + sin(a) * q * 0.78, -3.0))
	_poly(c, lip, SOIL[2])
	_poly(c, deep, DEEP)
	# (what it threw up round its lip: few, no two alike, gaps between)
	for i in 8:
		if i == 2 or i == 5:
			continue
		var a := TAU * (i + 0.7 * h(i, seed_, 6.0)) / 8.0
		var o := r * (1.0 + 0.42 * h(i, seed_, 9.0))
		_slab(c, p, cf + cos(a) * o, cl + sin(a) * o, 4.0 + 9.0 * h(i, seed_, 7.0) ** 1.5, (5.0 + 19.0 * h(i, seed_, 8.0)) * k, a + PI, i * 3.0 + seed_)


static func floor_(P, p: Dictionary, mv: String) -> void:
	var t: float = p["t"]
	var hit: float = p["hit"]
	var since := t - hit
	match mv:
		"smash":
			var L: Array = WC.LANDS["smash"]
			if t > 0.4 and since < 0.0:
				_ring(P, p, L[0], L[1], WC.smash_ring(), (t - 0.4) / (hit - 0.4), 1.0)
				_shade(P, p, 16.0, float(L[0]) + 10.0, L[1], 24.0, 22.0, clampf((t - 0.8) / (hit - 0.8), 0.0, 1.0))
			elif since >= 0.0:
				_pit(P, p, L[0], L[1], 26.0, since, WC.smash_ring(), 2.0)
		"slam":
			var K: Dictionary = WC.crack()
			var cf: float = WC.LANDS["slam"][0]
			var cl: float = WC.LANDS["slam"][1]
			var f0: float = cf - float(K["back"])
			var f1: float = f0 + float(K["long"])
			var half := float(K["half"]) + 6.0
			if t > 0.35 and since < 0.0:
				_heaves(P, p, f0, f1, cl, half, cf, (t - 0.35) / (hit - 0.35), 3.0)
				_shade(P, p, 4.0, cf + 12.0, cl, 30.0, 22.0, clampf((t - 0.5) / (hit - 0.5), 0.0, 1.0))
			elif since >= 0.0:
				_cleft(P, p, f0, f1, cl, half, since, float(K["runs"]))
		"rush":
			var half := WC.rush_half(1.1) * WC.TILE3 / WC.CK
			if t > 0.3 and t < 1.15:
				_lies_down(P, p, 0.0, 173.0 + 1.1 * WC.TILE3 / WC.CK, 0.0, half, (t - 0.3) / 0.85, 4.0)
			elif t >= 1.15:
				_furrow(P, p, t)
		"warcry":
			if t > 0.3 and since < 0.0:
				_ring(P, p, 0.0, 0.0, WC.roar_ring(), (t - 0.3) / (hit - 0.3), 5.0)
			elif since >= 0.0 and since < 1.3:
				_ridges(P, p, WC.roar_ring(), since)


## THE CLEFT: opened as its front runs, slabs rearing at both its sides behind it, falling back.
static func _cleft(c: CanvasItem, p: Dictionary, f0: float, f1: float, l: float, half: float, t: float, runs: float) -> void:
	var front := lerpf(f0, f1, minf(1.0, t / runs))
	var gone := clampf((t - 0.8) / 0.7, 0.0, 1.0)
	var n := 17
	var a := PackedVector2Array()
	var b := PackedVector2Array()
	var ia := PackedVector2Array()
	var ib := PackedVector2Array()
	var wide := minf(half * 0.36, 17.0) * (1.0 - gone)
	for i in n + 1:
		var u := float(i) / n
		var f := lerpf(f0, front, u)
		var w := wide * (1.0 - u ** 3.0) * (0.55 + 0.6 * h(i, 1.0)) * minf(1.0, 0.25 + i * 0.4) + 0.6
		var m := l + (h(i, 2.0) - 0.5) * 13.0
		a.append(_pt(p, f, m - w))
		b.append(_pt(p, f, m + w))
		ia.append(_pt(p, f, m - w * 0.62, -3.0))
		ib.append(_pt(p, f, m + w * 0.62, -3.0))
	var hot := clampf(1.25 - t * 1.6, 0.0, 1.0)
	# (the city's: one rift from end to end, its two sides torn each in its own way, a lit lip along the upper one, its bottom dark earth; a glint here and there far down in it)
	if _of == "jungle":
		var sides: Array = [[], [], [], []]
		for z in n * 3 + 1:
			var i := mini(z / 3, n - 1)
			var u := z / 3.0 - i
			var room := a[i].distance_to(b[i]) * 0.22
			for q in 4:
				var line: PackedVector2Array = [a, ia, ib, b][q]
				var jag := (h(z, 1.0 if q < 2 else 2.0, 26.0) - 0.5) * minf(9.0, room) * (1.0 if q in [0, 3] else 0.8)
				sides[q].append((line[i].lerp(line[i + 1], u) + Vector2(jag, (h(z, q, 27.0) - 0.5) * minf(4.0, room))).round())
		# (it closes from its thin end, and leaves no line behind)
		var shut := func(z: int) -> bool: return wide * (1.0 - (z / (n * 3.0)) ** 3.0) < 2.2 + 3.0 * h(z, 39.0) and gone > 0.0
		for z in n * 3:
			if not shut.call(z):
				_flat(c, [sides[0][z], sides[0][z + 1], sides[3][z + 1], sides[3][z]], SOIL[2] if h(z, 28.0) > 0.4 else SOIL[1])
		for z in n * 3:
			if shut.call(z):
				continue
			_flat(c, [sides[1][z], sides[1][z + 1], sides[2][z + 1], sides[2][z]], SOIL[0].darkened(0.25))
			if h(z, 29.0) > 0.45:
				c.draw_line(sides[0][z], sides[0][z + 1], SOIL[3], 1.0)
			if hot > 0.05 and h(z, 30.0) > 0.72:
				var low: Vector2 = sides[1][z].lerp(sides[2][z], 0.35 + 0.4 * h(z, 31.0))
				c.draw_line(low, low + (sides[1][z + 1] - sides[1][z]) * 0.8, Color(HOT, hot), maxf(1.0, 3.0 * hot))
	for i in (n if _of != "jungle" else 0):
		_poly(c, PackedVector2Array([a[i], a[i + 1], b[i + 1], b[i]]), SOIL[2])
		_poly(c, PackedVector2Array([ia[i], ia[i + 1], ib[i + 1], ib[i]]), DEEP)
		if hot > 0.05:
			var x := (ia[i] + ib[i]) / 2.0
			var y := (ia[i + 1] + ib[i + 1]) / 2.0
			c.draw_line(x, y, Color(HOT, hot), maxf(1.0, 5.0 * hot * h(i, 6.0)))
	var m2 := int((f1 - f0) / 13.0)
	for i in m2 * 2:
		var s := -1.0 if i % 2 == 0 else 1.0
		var f := lerpf(f0, f1, (floorf(i / 2.0) + 0.2 + 0.6 * h(i, 3.0)) / m2)
		var age := t - runs * (f - f0) / (f1 - f0)
		if age <= 0.0:
			continue
		var up := minf(1.0, age / 0.07) * (1.0 - 0.45 * clampf((age - 0.1) / 0.25, 0.0, 1.0)) * (1.0 - gone)
		var out := lerpf(wide + 8.0, half * 0.92, h(i, 9.0) ** 1.6)
		_slab(c, p, f, l + s * out, 7.0 + 7.0 * h(i, 4.0), (14.0 + 26.0 * h(i, 5.0)) * up * (1.0 - 0.45 * out / half), -s * PI / 2.0, i + 20.0)
	# (cracks on to the edge of what it strikes)
	for i in m2:
		var s := -1.0 if i % 2 == 0 else 1.0
		var f := lerpf(f0, f1, (i + 0.5) / m2)
		if f < front and gone < 0.8:
			_crack(c, p, [Vector2(f, l + s * wide), Vector2(f + 5.0, l + s * half * 0.5), Vector2(f + 13.0 * h(i, 7.0), l + s * half * 0.76), Vector2(f + 16.0, l + s * half * 0.98)], 5.0 * (1.0 - gone), 0.0, clampf(1.3 - t * 1.7, 0.0, 1.0))


## THE FURROW his roots tear as he runs: swollen at both sides; it falls in from where it began.
static func _furrow(c: CanvasItem, p: Dictionary, t: float) -> void:
	var at := 178.0 * clampf((t - 1.15) / 0.32, 0.0, 1.0)
	if at < 4.0:
		return
	var n := 22
	var side := -52.0
	var was: Array = []
	for i in n + 1:
		var u := float(i) / n
		var f := at * u - 46.0
		var fall := clampf((t - 1.6 - u * 0.45) / 0.55, 0.0, 1.0)
		var w := (7.0 + 5.0 * h(i, 11.0)) * (1.0 - fall) * minf(1.0, i * 0.5)
		var l := side + (h(i, 12.0) - 0.5) * 6.0
		var now := [_pt(p, f, l - w * 1.7), _pt(p, f, l - w, 5.0 * (1.0 - fall)), _pt(p, f, l, -2.0), _pt(p, f, l + w, 5.0 * (1.0 - fall)), _pt(p, f, l + w * 1.7)]
		if i > 0 and w > 0.8:
			var tones := [SOIL[2], SOIL[0], DEEP, SOIL[3]]
			for j in 4:
				_poly(c, PackedVector2Array([was[j], now[j], now[j + 1], was[j + 1]]), tones[j])
		was = now
	for i in 12:
		var f := at * (i + 0.5) / 12.0 - 40.0
		var fall := clampf((t - 1.6 - (i / 12.0) * 0.45) / 0.55, 0.0, 1.0)
		_slab(c, p, f, side + (13.0 if i % 2 == 0 else -13.0), 6.0 + 4.0 * h(i, 13.0), (8.0 + 12.0 * h(i, 14.0)) * (1.0 - fall), PI, i + 40.0)


## HIS ROAR IN THE DUST: clean ridges with bare ground between, running out.
static func _ridges(c: CanvasItem, p: Dictionary, r: float, t: float) -> void:
	for z in 4:
		var k := (t - z * 0.11) / 0.62
		if k <= 0.0 or k >= 1.0:
			continue
		var q := r * (0.12 + 0.9 * (1.0 - (1.0 - k) ** 2.0))
		var n := 46
		for i in n:
			if h(i, z, 15.0) < 0.16 + 0.5 * k:
				continue
			var a0 := TAU * i / n
			var a1 := TAU * (i + 1) / n
			var w := (6.5 - 3.0 * k) * (0.6 + 0.7 * h(i, z, 16.0))
			var u := (5.0 + 7.0 * h(i, z, 17.0)) * (1.0 - k)
			var o0 := _pt(p, cos(a0) * (q + w), sin(a0) * (q + w))
			var o1 := _pt(p, cos(a1) * (q + w), sin(a1) * (q + w))
			var m0 := _pt(p, cos(a0) * q, sin(a0) * q, u)
			var m1 := _pt(p, cos(a1) * q, sin(a1) * q, u)
			var e0 := _pt(p, cos(a0) * (q - w), sin(a0) * (q - w))
			var e1 := _pt(p, cos(a1) * (q - w), sin(a1) * (q - w))
			var al := 1.0 - k * 0.55
			_poly(c, PackedVector2Array([e0, e1, m1, m0]), Color(DUST[2] if m0.x < e0.x or m0.y > e0.y else DUST[0], al))
			_poly(c, PackedVector2Array([m0, m1, o1, o0]), Color(DUST[2] if o0.x < m0.x else DUST[1], al))


# --- over what stands ---------------------------------------------------------------------------------------------------------------------------------------------

static func air(P, c: CanvasItem, p: Dictionary, mv: String) -> void:
	var t: float = p["t"]
	var since := t - float(p["hit"])
	# (before the blow: what lived there goes)
	if mv == "rush":
		_flushed(c, p, 10.0, 200.0, 0.0, WC.rush_half(1.1) * WC.TILE3 / WC.CK, t - 0.3, 4.0)
	elif mv == "slam":
		var K0: Dictionary = WC.crack()
		var a0: float = float(WC.LANDS["slam"][0]) - float(K0["back"])
		_flushed(c, p, a0, a0 + float(K0["long"]), WC.LANDS["slam"][1], float(K0["half"]), t - 0.35, 3.0)
	match mv:
		"smash":
			var L: Array = WC.LANDS["smash"]
			_shed(c, p, 0.0, 0.0, 130.0, t - 0.55, 14, 120.0, 100.0)
			_shed(c, p, 0.0, 0.0, 130.0, t - 0.8, 14, 120.0, 101.0)
			_dust(c, p, L[0], L[1], since, 9, 46.0, 24.0, 3.0)
			_dust(c, p, 8.0, 0.0, since, 7, 40.0, 20.0, 4.0)
			_thrown(c, p, L[0], L[1], since, 15, 100.0, 104.0, 21.0)
			_shed(c, p, 24.0, 0.0, 110.0, since, 34, 90.0, 102.0)
			_shed(c, p, 6.0, 0.0, 130.0, t - 2.06, 10, 50.0, 103.0)
		"slam":
			var K: Dictionary = WC.crack()
			var f0: float = float(WC.LANDS["slam"][0]) - float(K["back"])
			var cl: float = WC.LANDS["slam"][1]
			_dust(c, p, 0.0, 0.0, t - 0.46, 8, 44.0, 22.0, 6.0)
			_shed(c, p, 6.0, 0.0, 260.0, t - 0.66, 22, 110.0, 104.0)
			_shed(c, p, 6.0, 0.0, 260.0, t - 0.82, 18, 110.0, 105.0)
			_dust(c, p, WC.LANDS["slam"][0], cl, since, 8, 44.0, 24.0, 5.0)
			_thrown(c, p, WC.LANDS["slam"][0], cl, since, 10, 80.0, 110.0, 22.0)
			_shed(c, p, 16.0, 0.0, 120.0, since, 30, 80.0, 106.0)
			for i in range(1, 6):
				var u := i / 5.5
				_thrown(c, p, f0 + float(K["long"]) * u, cl, since - float(K["runs"]) * u, 4, 40.0, 84.0, 30.0 + i)
		"warcry":
			_needles(c, p, since)
			# (his stamps, left and right; both fists; both feet)
			for q in [[0.25, 12.0, 27.0], [0.51, 2.0, -28.0], [0.7, 46.0, -4.0], [2.33, 76.0, 26.0], [2.55, 106.0, 26.0]]:
				_dust(c, p, q[1], q[2], t - float(q[0]), 6, 32.0, 18.0, 50.0 + float(q[0]) * 10.0)
				_thrown(c, p, q[1], q[2], t - float(q[0]), 6, 46.0, 50.0, 51.0 + float(q[0]) * 10.0)
				_shed(c, p, 0.0 if float(q[0]) < 1.0 else float(q[1]) - 50.0, 0.0, 120.0, t - float(q[0]), 9, 54.0, 107.0 + float(q[0]))
			_dust(c, p, 0.0, 0.0, since, 12, 74.0, 24.0, 56.0)
			_shed(c, p, -8.0, 0.0, 130.0, since, 40, 150.0, 110.0)
		"rush":
			for s in [0.52, 0.76]:
				_dust(c, p, 46.0, 20.0, t - s, 6, 32.0, 18.0, 60.0 + s * 10.0)
				_thrown(c, p, 46.0, 20.0, t - s, 8, 56.0, 62.0, 61.0 + s * 10.0)
				_shed(c, p, 6.0, 0.0, 100.0, t - s, 10, 50.0, 111.0 + s)
			for i in 6:
				var u := i / 5.0
				_dust(c, p, 178.0 * u - 20.0, (h(i, 18.0) - 0.5) * 50.0, t - 1.17 - u * 0.28, 3, 24.0, 22.0, 70.0 + i)
				_thrown(c, p, 178.0 * u - 40.0, -52.0, t - 1.17 - u * 0.28, 3, 34.0, 46.0, 80.0 + i)
				_shed(c, p, 178.0 * u - 18.0, 0.0, 100.0, t - 1.17 - u * 0.28, 8, 36.0, 112.0 + i)
			_thrown(c, p, 200.0, 0.0, t - 1.5, 14, 100.0, 124.0, 90.0, -0.8, 0.8)
			_shed(c, p, 170.0, 0.0, 170.0, t - 1.56, 26, 110.0, 119.0)
			_dust(c, p, 184.0, 0.0, t - 1.88, 8, 44.0, 22.0, 91.0)


## WHAT FALLS BEHIND A STEP of his: a clod or two and a few leaves, and the dust of the foot.
static func step(c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	var n: float = p["b"]
	_dust(c, p, 0.0, 18.0 if int(n) % 2 == 0 else -18.0, t, 3, 18.0, 13.0, n)
	_shed(c, p, -14.0, 0.0, 100.0, t, 6, 22.0, 130.0 + n)


## OFF HIS MANTLE: clods, and leaves that turn as it comes down slower; from about (`f`, `l`), `up` px over the floor, as far as `far`.
static func _shed(c: CanvasItem, p: Dictionary, f: float, l: float, up: float, t: float, n: int, far: float, seed_: float) -> void:
	if t <= 0.0 or t >= 1.15:
		return
	for i in n:
		var clod := i % 3 == 0
		var life := (0.5 if clod else 0.75) + 0.35 * h(i, seed_)
		var k := t / life
		if k >= 1.0:
			continue
		var a := TAU * h(i, seed_, 2.0)
		var d := 16.0 + far * h(i, seed_, 3.0) * (1.0 - (1.0 - k) ** 2.0)
		var z0 := up * (0.45 + 0.6 * h(i, seed_, 4.0))
		var q := _pt(p, f + cos(a) * d, l + sin(a) * d, maxf(0.0, z0 + (40.0 + 60.0 * h(i, seed_, 5.0)) * k * (1.0 if clod else 0.6) - (z0 + 70.0) * k * k))
		var tn := t * (5.0 + 9.0 * h(i, seed_, 6.0)) + i
		if clod:
			var r := 3.0 + 4.5 * h(i, seed_, 7.0) ** 2.0
			var v := PackedVector2Array()
			for j in 5:
				var b := tn + TAU * j / 5.0
				v.append(q + Vector2(cos(b), sin(b)) * r * (0.75 + 0.45 * h(j, i, seed_)))
			_poly(c, v, SOIL[1])
			_poly(c, PackedVector2Array([v[0], v[1], q]), SOIL[3])
		else:
			q.x += sin(t * 9.0 + i) * 7.0 * k
			var w := Vector2(cos(tn), sin(tn) * 0.7) * (5.0 + 5.0 * h(i, seed_, 7.0))
			var o := w.orthogonal() * 0.46
			_poly(c, PackedVector2Array([(q - w).round(), (q + o).round(), (q + w).round(), (q - o).round()]), LEAVES[int(h(i, seed_, 9.0) * 5.99)])


static func _dust(c: CanvasItem, p: Dictionary, f: float, l: float, t: float, n: int, far: float, r: float, seed_: float) -> void:
	if t <= 0.0 or t >= 0.62:
		return
	for i in n:
		var life := 0.38 + 0.22 * h(i, seed_)
		var k := t / life
		var a := TAU * (i + h(i, seed_, 2.0)) / n
		var d := far * (0.4 + 0.6 * h(i, seed_, 3.0)) * (1.0 - (1.0 - minf(1.0, k)) ** 2.0)
		_rag(c, _pt(p, f + cos(a) * d, l + sin(a) * d, 6.0 + 12.0 * k * h(i, seed_, 5.0)), r * (0.6 + 0.6 * h(i, seed_, 4.0)), k, i + seed_)


## Needles and twigs his roar tears off the pines, driven out past him.
static func _needles(c: CanvasItem, p: Dictionary, t: float) -> void:
	if t <= 0.0 or t > 1.4:
		return
	for i in 42:
		var k := (t - 0.5 * h(i, 19.0)) / (0.55 + 0.3 * h(i, 20.0))
		if k <= 0.0 or k >= 1.0:
			continue
		var a := TAU * h(i, 21.0)
		var d := 34.0 + 150.0 * k * (0.5 + 0.5 * h(i, 22.0))
		var up := 40.0 + 90.0 * h(i, 23.0) + 18.0 * sin(k * 9.0 + i) - 40.0 * k * k
		var q := _pt(p, cos(a) * d, sin(a) * d, up)
		var w := Vector2(cos(k * 13.0 + i), sin(k * 11.0 + i * 2.0)) * (3.0 + 4.0 * h(i, 24.0))
		c.draw_line(q - w, q + w, TURF[i % 3] if i % 4 else SOIL[3], 2.0)


## THE RAGE while it is on him, in his own stuff and no light: leaves torn off his mantle and flying, his breath steaming before his mouth.
static func rage(P, c: CanvasItem, m, left: float) -> void:
	var s: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0.0, m._lift)
	var t: float = P._clock
	for i in 26:
		if h(i, 25.0) > left:
			continue
		var k := fposmod(t * (0.8 + 0.7 * h(i, 26.0)) + h(i, 27.0), 1.0)
		var a := TAU * h(i, 28.0) + k * 2.2
		var q := s + Vector2(cos(a) * (46.0 + 90.0 * k), -70.0 - 90.0 * h(i, 29.0) - 46.0 * k + 90.0 * k * k + sin(a) * 26.0)
		var w := Vector2(cos(t * 9.0 + i), sin(t * 7.0 + i * 2.0) * 0.7) * (4.0 + 5.0 * h(i, 30.0)) * minf(1.0, (1.0 - k) * 3.0)
		var o := w.orthogonal() * 0.42
		_poly(c, PackedVector2Array([(q - w).round(), (q + o).round(), (q + w).round(), (q - o).round()]), LEAVES[int(h(i, 31.0) * 5.99)])
	var f: Vector2 = Iso.to_screen(m.face.x, m.face.y).normalized()
	for i in 5:
		var k := fposmod(t * 1.4 + i * 0.2, 1.0)
		var q := s + Vector2(f.x * (52.0 + 44.0 * k), -84.0 + f.y * 26.0 - 20.0 * k)
		_rag(c, q, 5.0 + 11.0 * k, 0.25 + 0.75 * k, i * 1.7)


## The whole of the phone's picture lit for a blink as a heavy blow lands.
static func flash(c: CanvasItem, a: float) -> void:
	if a <= 0.003:
		return
	c.draw_set_transform_matrix(c.get_global_transform_with_canvas().affine_inverse())
	c.draw_rect(Rect2(Vector2.ZERO, c.get_viewport_rect().size), Color(1.0, 0.95, 0.86, minf(1.0, a)))
	c.draw_set_transform_matrix(Transform2D())
