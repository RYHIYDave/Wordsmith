## THE QUARRY'S FOREMAN'S MARKS (act1/foreman.gd; docs/gameplay/quarry_foreman.md part 5), stepped and drawn here by the first word of
## their names (act1/marks.gd OWN): what each of his moves marks on the floor before it lands, what it leaves there, and the floor's
## pieces he cuts (his own baked pictures, assets/foreman: the slab, the block, the wedges) standing among the figures.
##   EVERY MARK IN THE ENEMY'S COLOURS, pink running to gold as its blow comes (his rulebook: only pink and gold glow on the enemy;
##     nothing cyan): its ground filled faintly and its edges dashed and marching, the fill brighter as the blow nears, flashing in
##     its last moments. Each is laid where he stood as the move began, in the frame he was squared to; gone with his move if it is cut
##     off before its blow.
##   THE POINT: the wedge before him, filled from his end out to its point; after, the crack it drove; the gouge where it stopped.
##   PRISE THE SLAB: the slab's outline, and where it will fall hatched with chevrons pointing away from him; the slab rising and
##     whipped over (pictures), crashing down, lying (nothing walks over it), cracking apart; the bed it was cut from, dark.
##   PLUG AND FEATHERS: the eight wedges flying from his hand (pictures, tumbling) and stuck in the floor, pulsing; the square between
##     them, its sides brightest; the ring, its sides splitting gold; the block heaving up, standing (nothing walks over it), sinking.
##   ROUGHING OUT: each sweep's arc before him, chevrons running along it the way the mallet will go; a gold trail as it lands; its
##     groove.
##   THE LAST COUNT: the tally stones lying where they came down; the ring of it rolling out.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const F9 := preload("res://scripts/act1/f9_boss.gd")
const FM := preload("res://scripts/act1/foreman.gd")

## (the enemy's pink to its gold; the dark of cut stone)
const PINK := Color("#ff3a78")
const ROSE := Color("#e0287a")
const DEEP := Color("#7a1058")
const GOLD := Color("#ffb070")
const WHITE := Color("#fff0a0")
const BED := Color("#241c27")
const BED_EDGE := Color("#3a2f3a")
const STONE := [Color("#5f5868"), Color("#8a8290"), Color("#c4bcc4")]
## (the pieces' lists, 30 to a second)
const PIECE_FPS := 30.0


static func _name(p: Dictionary) -> String:
	return str(p["a1"]).substr(8)


# --- the step ---

static func step(P, p: Dictionary, _dt: float) -> bool:
	match _name(p):
		"fx:point", "fx:point2", "fx:prise", "fx:plug", "fx:rough", "fx:count", "fx:wake":
			F9.keep_time(p)
		"wedge2", "arc":
			_keep_own(p)
		"slab":
			_hold_ground(P, p, _slab_tiles(p), float(p["dur"]) - float(FM.SLAB["cracks"]))
		"block":
			_hold_ground(P, p, _block_tiles(p), float(p["dur"]) - float(FM.SQUARE_T["sinks"]))
	var on: bool = float(p["t"]) < float(p["dur"])
	if not on:
		_free_ground(P, p)
	return on


## A mark laid in the middle of his move (the point's second wedge, a sweep's arc): its clock the move's from when it was laid, while
## the move goes on; gone with it if it is cut off before its blow.
static func _keep_own(p: Dictionary) -> void:
	var m = p.get("src")
	var acting: bool = m != null and is_instance_valid(m) and not m.dead and m.state == "act" and m.h2.act != null and is_same(m.h2.act, p.get("act"))
	if acting:
		p["t"] = float(m.h2.act["t"]) - float(p.get("t0", 0.0))
	elif float(p["t"]) < float(p["hit"]):
		p["dur"] = p["t"]


## What a piece covers holds the ground from `from` to `until` (nothing walks over it): each of its tiles barred as soon as nobody
## stands on it (he who was thrown off it is not shut in it); all of them floor again as it cracks or sinks.
static func _hold_ground(P, p: Dictionary, tiles: Array, until: float) -> void:
	var t: float = p["t"]
	if t >= until:
		_free_ground(P, p)
		return
	if t < 0.15:
		return
	var map = P.map
	var held: Array = p.get("tiles", [])
	p["tiles"] = held
	for v in tiles:
		var i: int = int(v.y) * int(map.w) + int(v.x)
		if held.has(i) or not map.walkable(int(v.x), int(v.y)):
			continue
		if _crowded(P, p, int(v.x), int(v.y)):
			continue
		map.walk[i] = 0
		held.append(i)


static func _free_ground(P, p: Dictionary) -> void:
	var held: Array = p.get("tiles", [])
	for i in held:
		P.map.walk[int(i)] = 1
	p["tiles"] = []


## Whether anybody stands over tile (tx, ty): the hero, or one of the floor's monsters.
static func _crowded(P, p: Dictionary, tx: int, ty: int) -> bool:
	if P.hero != null and _near(P.hero.world, tx, ty, A1.HERO_R):
		return true
	var src = p.get("src")
	var mgr = src.mgr if src != null and is_instance_valid(src) else null
	if mgr == null:
		return false
	for o in mgr.list:
		if is_instance_valid(o) and not o.dead and _near(o.world, tx, ty, minf(o.r, 0.42)):
			return true
	return false


static func _near(w: Vector2, tx: int, ty: int, r: float) -> bool:
	return absf(w.x - (tx + 0.5)) < 0.5 + r and absf(w.y - (ty + 0.5)) < 0.5 + r


## The tiles the slab lies over (its middles under it): it lies from where it was laid (its far edge in its bed) on out 3.6 tiles.
static func _slab_tiles(p: Dictionary) -> Array:
	if p.has("cover"):
		return p["cover"]
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf: Vector2 = p["lf"]
	var long := float(FM.SLAB["land"]) - float(FM.SLAB["far"])
	var half := float(FM.SLAB["half"])
	var out: Array = []
	var a := o - Vector2(4, 4)
	var b := o + f * long + Vector2(4, 4)
	for ty in range(floori(minf(a.y, b.y)) - 2, floori(maxf(a.y, b.y)) + 3):
		for tx in range(floori(minf(a.x, b.x)) - 2, floori(maxf(a.x, b.x)) + 3):
			var c := Vector2(tx + 0.5, ty + 0.5) - o
			var along := c.dot(f)
			if along >= 0.1 and along <= long - 0.1 and absf(c.dot(lf)) <= half - 0.1:
				out.append(Vector2i(tx, ty))
	p["cover"] = out
	return out


## The square's nine tiles.
static func _block_tiles(p: Dictionary) -> Array:
	var out: Array = []
	for j in range(-1, 2):
		for i in range(-1, 2):
			out.append(Vector2i(floori(float(p["x"])) + i, floori(float(p["y"])) + j))
	return out


## (taken away before its time: its ground floor again)
static func gone(P, p: Dictionary) -> void:
	_free_ground(P, p)


# --- among the figures ---

static func stands(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var fig = p.get("fig")
	if fig == null:
		return
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	match _name(p):
		"fx:prise":
			# (the slab rising about its far edge, shuddering, and whipped over; once it is down, the slab's own mark has it)
			if t >= 0.25 and t < 0.8 and fig.has("slabRise"):
				var at := o + f * float(FM.SLAB["far"])
				if t < 0.75:
					var deg := 35.0 * A1.smooth((t - 0.25) / 0.5)
					_fig(P, p, "fx_stand", fig, "slabRise", clampi(roundi(deg / 35.0 * 9.0), 0, 9), at, 0.0, f)
				else:
					_fig(P, p, "fx_stand", fig, "slabFlip", clampi(floori((t - 0.75) / 0.05 * 2.0), 0, 1), at, 0.0, f)
			else:
				_hide(p, "fx_stand")
		"slab":
			var cr := float(p["dur"]) - float(FM.SLAB["cracks"])
			if t < 4.0 / PIECE_FPS:
				_fig(P, p, "fx_stand", fig, "slabLand", floori(t * PIECE_FPS), o, 0.0, f)
			elif t < cr:
				_fig(P, p, "fx_stand", fig, "slabLie", 0, o, 0.0, f)
			else:
				_fig(P, p, "fx_stand", fig, "slabCrack", clampi(floori((t - cr) / float(FM.SLAB["cracks"]) * 8.0), 0, 7), o, 0.0, f)
		"fx:plug":
			_wedges(P, p, fig, t)
		"block":
			var sk := float(p["dur"]) - float(FM.SQUARE_T["sinks"])
			if t < 12.0 / PIECE_FPS:
				_fig(P, p, "fx_stand", fig, "blockHeave", floori(t * PIECE_FPS), o, 0.0, f)
			elif t < sk:
				_fig(P, p, "fx_stand", fig, "blockSit", 0, o, 0.0, f)
			else:
				_fig(P, p, "fx_stand", fig, "blockSink", clampi(floori((t - sk) / float(FM.SQUARE_T["sinks"]) * 6.0), 0, 5), o, 0.0, f)


## Where the eight wedges of the square go: its corners and the middles of its sides.
static func _wedge_spots(c: Vector2) -> Array:
	var h := float(FM.SQUARE_T["side"]) * 0.5
	return [c + Vector2(-h, -h), c + Vector2(0, -h), c + Vector2(h, -h), c + Vector2(h, 0), c + Vector2(h, h), c + Vector2(0, h),
		c + Vector2(-h, h), c + Vector2(-h, 0)]


## THE WEDGES: thrown from his hand at 0.30, tumbling, each a moment after the one before; stuck in the floor from 0.45, their
## heads pulsing; driven in by the ring.
static func _wedges(P, p: Dictionary, fig, t: float) -> void:
	if not p.has("sx") or not fig.has("wedge"):
		return
	var c := Vector2(p["sx"], p["sy"])
	var hand := Vector2(p["hx"], p["hy"])
	var spots := _wedge_spots(c)
	var t0 := float(FM.SQUARE_T["throw"])
	var t1 := float(FM.SQUARE_T["land"])
	for j in spots.size():
		var key := "fx_w%d" % j
		var go := t0 + j * 0.012
		if t < go or t >= 1.1:
			_hide(p, key)
			continue
		var to: Vector2 = spots[j]
		var way: Vector2 = (to - hand).normalized() if to.distance_to(hand) > 0.01 else Vector2(1, 0)
		if t < t1:
			var k := clampf((t - go) / maxf(0.01, t1 - go), 0.0, 1.0)
			var at := hand.lerp(to, k)
			var high := 70.0 * sin(PI * k) + 46.0 * (1.0 - k)
			_fig(P, p, key, fig, "wedgeFly", (floori(t * 40.0) + j) % 4, at, high, way)
		else:
			_fig(P, p, key, fig, "wedge", (floori(t * 12.0) + j) % 6, to, 0.0, way)


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf: Vector2 = p.get("lf", Vector2(f.y, -f.x))
	match _name(p):
		"fx:point", "fx:point2":
			_wedge_mark(P, o, f, lf, t, 0.667)
		"wedge2":
			_wedge_mark(P, o, f, lf, t, float(p["hit"]))
		"gouge":
			_gouge(P, o, f, lf, t, float(p["dur"]))
		"fx:prise":
			if t >= 0.25:
				_bed(P, o, f, lf, A1.smooth((t - 0.25) / 0.3))
			if t >= 0.05 and t < 0.8:
				_slab_mark(P, o, f, lf, t, 0.8)
		"scar":
			_bed(P, o, f, lf, minf(1.0, (float(p["dur"]) - t) / 1.0))
		"fx:plug":
			_square_mark(P, p, t)
		"fx:rough":
			_arc_mark(P, o, f, lf, t, 0.62, 0, 1.0)
		"arc":
			_arc_mark(P, o, f, lf, t, float(p["hit"]), int(p["arc"]), float(p["side"]))
		"groove":
			_groove(P, o, f, lf, float(p["c"]), t, float(p["dur"]))
		"stones":
			_stones(P, p, o, f, lf, t)
		"fx:count":
			if t >= 1.0 and t < 1.6:
				_rings(P, o, (t - 1.0) / 0.6, 5.5)


## (a floor point `fwd` before and `left` to the left of `o`, facing `f`, on the canvas)
static func _pt(o: Vector2, f: Vector2, lf: Vector2, fwd: float, left: float) -> Vector2:
	var w := o + f * fwd + lf * left
	return Iso.to_screen(w.x, w.y)


## How near the blow is: 0 as the mark is laid, 1 as it lands.
static func _k(t: float, from: float, hit: float) -> float:
	return clampf((t - from) / maxf(0.01, hit - from), 0.0, 1.0)


## A mark's ground and edges: filled faintly, brighter as the blow nears, flashing in its last moments; its edges dashed, marching,
## pink running to gold. `heavy` the fill's weight (the slab's landing, the square's inside: the worst of it).
static func _tele(P, poly: PackedVector2Array, k: float, t: float, heavy := 1.0, edges := true) -> void:
	var flash := k > 0.8 and floori(t * 16.0) % 2 == 0
	var a := minf(0.6, (0.2 + 0.26 * k) * heavy + (0.14 if flash else 0.0))
	P.draw_colored_polygon(poly, Color(PINK.lerp(GOLD, k * 0.5), a))
	if edges:
		# (a dark rose line under the dashes, so that they read on the quarry's pale stone)
		var ring := poly.duplicate()
		ring.append(poly[0])
		P.draw_polyline(ring, Color(DEEP, 0.55), 4.0)
		_dashes(P, poly, PINK.lerp(GOLD, k), 3.0, t, true)


## Its edges dashed and marching (`closed`: round to its first point again).
static func _dashes(P, pts: PackedVector2Array, col: Color, w: float, t: float, closed: bool) -> void:
	var n := pts.size()
	var run := 0.0
	var dash := 10.0
	var shift := fmod(t * 40.0, dash * 2.0)
	for i in (n if closed else n - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % n]
		var L := a.distance_to(b)
		var s := 0.0
		while s < L:
			var e := minf(L, s + 2.0)
			if fmod(run + s + shift, dash * 2.0) < dash:
				P.draw_line(a.lerp(b, s / L), a.lerp(b, e / L), col, w)
			s = e
		run += L


## THE POINT'S WEDGE: filled out from his end to its point as it is marked (0.05 to 0.4); held, filling, till the point lands; then
## the crack the point drove down it, fading.
static func _wedge_mark(P, o: Vector2, f: Vector2, lf: Vector2, t: float, hit: float) -> void:
	var W: Dictionary = FM.WEDGE
	var n0 := float(W["near"])
	var n1 := float(W["far"])
	if t < hit:
		var grow := A1.smooth((t - 0.05) / 0.35) if hit > 0.5 else A1.smooth(t / 0.2)
		if grow <= 0.0:
			return
		var to := lerpf(n0, n1, grow)
		var w1 := lerpf(float(W["w0"]), float(W["w1"]), grow) * 0.5
		var poly := PackedVector2Array([_pt(o, f, lf, n0, float(W["w0"]) * 0.5), _pt(o, f, lf, to, w1), _pt(o, f, lf, to, -w1),
			_pt(o, f, lf, n0, -float(W["w0"]) * 0.5)])
		_tele(P, poly, _k(t, 0.0, hit), t)
		# (a chevron at its point, the way the point will go)
		var c := PINK.lerp(GOLD, _k(t, 0.0, hit))
		P.draw_line(_pt(o, f, lf, to - 0.35, w1 * 0.8), _pt(o, f, lf, to, 0.0), c, 2.0)
		P.draw_line(_pt(o, f, lf, to - 0.35, -w1 * 0.8), _pt(o, f, lf, to, 0.0), c, 2.0)
		return
	var since := t - hit
	if since > 0.6:
		return
	var fade := 1.0 - since / 0.6
	var prev := _pt(o, f, lf, n0, 0.0)
	var s := n0
	var j := 0
	while s < n1 - 0.25:
		s = minf(n1 - 0.25, s + 0.22)
		j += 1
		var jag := (0.08 if j % 2 == 0 else -0.08) * (1.0 + 0.5 * sin(j * 2.3))
		var q := _pt(o, f, lf, s, jag)
		P.draw_line(prev, q, Color(GOLD.lerp(PINK, since / 0.6), fade), 3.0)
		P.draw_line(prev + Vector2(0, 1), q + Vector2(0, 1), Color(BED, 0.8 * fade), 2.0)
		prev = q


## THE GOUGE where the point stopped: a scrape of cut stone, its cracks glowing and cooling (2 s).
static func _gouge(P, o: Vector2, f: Vector2, lf: Vector2, t: float, dur: float) -> void:
	var fade := minf(1.0, (dur - t) / 0.5)
	var heat := maxf(0.0, 1.0 - t / 0.8)
	var poly := PackedVector2Array()
	for i in 10:
		var a := TAU * i / 10.0
		poly.append(_pt(o, f, lf, cos(a) * 0.42, sin(a) * 0.22))
	P.draw_colored_polygon(poly, Color(BED, 0.75 * fade))
	for i in 6:
		var a := TAU * (i + 0.3) / 6.0
		var r1 := 0.4 + 0.25 * (0.5 + 0.5 * sin(i * 3.1))
		var mid := _pt(o, f, lf, cos(a + 0.2) * r1 * 0.6, sin(a + 0.2) * r1 * 0.6)
		var c := Color(GOLD.lerp(DEEP, 1.0 - heat), fade * (0.4 + 0.6 * heat))
		P.draw_line(_pt(o, f, lf, cos(a) * 0.25, sin(a) * 0.14), mid, c, 2.0)
		P.draw_line(mid, _pt(o, f, lf, cos(a) * r1, sin(a) * r1), c, 1.0)


## PRISE THE SLAB'S MARK: the slab outlined from 1.0 to 4.6 tiles; where it falls, 4.6 to 8.2, filled the heavier and hatched with
## chevrons pointing away from him.
static func _slab_mark(P, o: Vector2, f: Vector2, lf: Vector2, t: float, hit: float) -> void:
	var S: Dictionary = FM.SLAB
	var h := float(S["half"])
	var k := _k(t, 0.0, hit)
	var a := float(S["near"])
	var b := float(S["far"])
	var c := float(S["land"])
	_tele(P, PackedVector2Array([_pt(o, f, lf, a, h), _pt(o, f, lf, b, h), _pt(o, f, lf, b, -h), _pt(o, f, lf, a, -h)]), k, t, 0.7)
	var land := PackedVector2Array([_pt(o, f, lf, b, h), _pt(o, f, lf, c, h), _pt(o, f, lf, c, -h), _pt(o, f, lf, b, -h)])
	_tele(P, land, k, t, 1.5)
	var col := Color(PINK.lerp(GOLD, k), 0.55 + 0.4 * k)
	var x := b + 0.55 + fmod(t * 1.2, 0.7)
	while x < c - 0.05:
		P.draw_line(_pt(o, f, lf, x - 0.4, h * 0.8), _pt(o, f, lf, x, 0.0), col, 2.0)
		P.draw_line(_pt(o, f, lf, x - 0.4, -h * 0.8), _pt(o, f, lf, x, 0.0), col, 2.0)
		x += 0.7


## THE BED THE SLAB WAS CUT FROM: dark, its edges broken (`a` how much of it shows).
static func _bed(P, o: Vector2, f: Vector2, lf: Vector2, a: float) -> void:
	if a <= 0.0:
		return
	var S: Dictionary = FM.SLAB
	var h := float(S["half"]) - 0.05
	var n0 := float(S["near"]) + 0.05
	var n1 := float(S["far"]) - 0.05
	var poly := PackedVector2Array([_pt(o, f, lf, n0, h), _pt(o, f, lf, n1, h), _pt(o, f, lf, n1, -h), _pt(o, f, lf, n0, -h)])
	P.draw_colored_polygon(poly, Color(BED, 0.85 * a))
	# (its walls: the near edge lit, the far shadowed; chipped)
	P.draw_line(poly[0], poly[1], Color(BED_EDGE, a), 2.0)
	P.draw_line(poly[2], poly[3], Color(BED_EDGE, a), 2.0)
	P.draw_line(poly[3], poly[0], Color(STONE[1], 0.7 * a), 2.0)
	P.draw_line(poly[1], poly[2], Color(BED_EDGE, a), 2.0)
	for i in 7:
		var s := lerpf(n0 + 0.3, n1 - 0.3, i / 6.0)
		var side := h if i % 2 == 0 else -h
		P.draw_line(_pt(o, f, lf, s, side), _pt(o, f, lf, s + 0.12, side * 0.86), Color(STONE[0], 0.8 * a), 1.0)


## PLUG AND FEATHERS: the square between the wedges as they land, its sides brightest, the inside the heaviest; the ring splitting
## its sides gold and rolling out.
static func _square_mark(P, p: Dictionary, t: float) -> void:
	if not p.has("sx"):
		return
	var c := Vector2(p["sx"], p["sy"])
	var h := float(FM.SQUARE_T["side"]) * 0.5
	var e := float(FM.SQUARE_T["edge"])
	var ring := 1.1
	if t < ring:
		var k := _k(t, float(FM.SQUARE_T["throw"]), ring)
		var shown := A1.smooth((t - float(FM.SQUARE_T["throw"])) / 0.15)
		var inner := _box(c, h - e)
		var outer := _box(c, h + e)
		# (the inside, the heaviest; the band of the sides, brighter-edged)
		var flash := k > 0.8 and floori(t * 16.0) % 2 == 0
		P.draw_colored_polygon(inner, Color(PINK.lerp(GOLD, k * 0.4), shown * ((0.16 + 0.26 * k) + (0.12 if flash else 0.0))))
		for i in 4:
			var band := PackedVector2Array([outer[i], outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]])
			P.draw_colored_polygon(band, Color(PINK.lerp(GOLD, k * 0.6), shown * ((0.22 + 0.3 * k) + (0.15 if flash else 0.0))))
		var col := Color(PINK.lerp(GOLD, k), shown)
		_dashes(P, outer, col, 2.0, t, true)
		_dashes(P, inner, Color(col, shown * 0.6), 1.0, t, true)
		_dashes(P, _box(c, h), Color(GOLD.lerp(WHITE, k), shown * (0.5 + 0.5 * k)), 2.0, -t, true)
		return
	var since := t - ring
	if since > 0.7:
		return
	var fade := 1.0 - since / 0.7
	# (the splits along its sides, gold-white and cooling to pink)
	var box := _box(c, h)
	for i in 4:
		var a: Vector2 = box[i]
		var b: Vector2 = box[(i + 1) % 4]
		var prev := a
		for j in range(1, 9):
			var q := a.lerp(b, j / 8.0) + (Vector2(0, 2.0 if (i + j) % 2 == 0 else -2.0) if j < 8 else Vector2.ZERO)
			P.draw_line(prev, q, Color(WHITE.lerp(PINK, since / 0.7), fade), 3.0)
			prev = q
	_rings(P, c, since / 0.5, 4.0)


## A square `h` tiles from its middle each way, on the canvas.
static func _box(c: Vector2, h: float) -> PackedVector2Array:
	return PackedVector2Array([Iso.to_screen(c.x - h, c.y - h), Iso.to_screen(c.x + h, c.y - h), Iso.to_screen(c.x + h, c.y + h), Iso.to_screen(c.x - h, c.y + h)])


## THE RING rolling out from `c` (`k` 0 to 1), out to `far` tiles: two thin rings, gold to pink, fading.
static func _rings(P, c: Vector2, k: float, far: float) -> void:
	if k < 0.0 or k >= 1.0:
		return
	for n in 2:
		var kk := k - n * 0.18
		if kk <= 0.0:
			continue
		var r := far * (1.0 - pow(1.0 - kk, 2.0))
		var col := Color(GOLD.lerp(PINK, kk), (1.0 - kk) * 0.8)
		var prev := Iso.to_screen(c.x + r, c.y)
		for i in range(1, 41):
			var a := TAU * i / 40.0
			var q := Iso.to_screen(c.x + cos(a) * r, c.y + sin(a) * r)
			if i % 4 != 0:
				P.draw_line(prev, q, col, 2.0)
			prev = q


## ROUGHING OUT: a sweep's arc before him (`n` which; the third reaches further), chevrons running along it the way the mallet will
## go (`side`: right to left, toward his left); a gold trail as it lands.
static func _arc_mark(P, o: Vector2, f: Vector2, lf: Vector2, t: float, hit: float, n: int, side: float) -> void:
	var A: Dictionary = FM.ARC
	var r0 := float(A["r0"])
	var r1 := float(A["big"]) if n == 2 else float(A["r1"])
	var half := deg_to_rad(float(A["half"]))
	if t < hit:
		var k := _k(t, 0.0, hit)
		var shown := A1.smooth(t / 0.12)
		var poly := PackedVector2Array()
		var steps := 18
		for i in steps + 1:
			var a := lerpf(-half, half, i / float(steps))
			poly.append(_pt(o, f, lf, cos(a) * r1 * shown, sin(a) * r1 * shown))
		for i in range(steps, -1, -1):
			var a := lerpf(-half, half, i / float(steps))
			poly.append(_pt(o, f, lf, cos(a) * r0, sin(a) * r0))
		_tele(P, poly, k, t, 1.0 if n < 2 else 1.4)
		# (chevrons along its middle, running the way the sweep goes: from his right round to his left, or back)
		var col := Color(PINK.lerp(GOLD, k), 0.8 * shown)
		var rm := (r0 + r1) * 0.5
		var run := fmod(t * 1.6, 0.3)
		var u := -half + run
		while u < half - 0.05:
			var a := u * -side
			var b := a + 0.14 * -side
			P.draw_line(_pt(o, f, lf, cos(a) * (rm - 0.35), sin(a) * (rm - 0.35)), _pt(o, f, lf, cos(b) * rm, sin(b) * rm), col, 2.0)
			P.draw_line(_pt(o, f, lf, cos(a) * (rm + 0.35), sin(a) * (rm + 0.35)), _pt(o, f, lf, cos(b) * rm, sin(b) * rm), col, 2.0)
			u += 0.3
		return
	var since := t - hit
	if since > 0.3:
		return
	var fade := 1.0 - since / 0.3
	var rr := r1 * 0.7
	var prev := _pt(o, f, lf, cos(half) * rr, sin(half) * rr)
	for i in range(1, 19):
		var a := lerpf(half, -half, i / 18.0)
		var q := _pt(o, f, lf, cos(a) * rr, sin(a) * rr)
		P.draw_line(prev, q, Color(WHITE.lerp(GOLD, since / 0.3), fade), 4.0 * fade + 1.0)
		prev = q


## A GROOVE the mallet's head ploughed (4 s): a dark arc, glowing at first.
static func _groove(P, o: Vector2, f: Vector2, lf: Vector2, r: float, t: float, dur: float) -> void:
	var fade := minf(1.0, (dur - t) / 0.8)
	var heat := maxf(0.0, 1.0 - t / 1.0)
	var half := deg_to_rad(float(FM.ARC["half"]) * 0.8)
	var prev := _pt(o, f, lf, cos(-half) * r, sin(-half) * r)
	for i in range(1, 17):
		var a := lerpf(-half, half, i / 16.0)
		var wob := 0.05 * sin(i * 2.7)
		var q := _pt(o, f, lf, cos(a) * (r + wob), sin(a) * (r + wob))
		P.draw_line(prev, q, Color(BED, 0.8 * fade), 3.0)
		if heat > 0.0:
			P.draw_line(prev + Vector2(0, -1), q + Vector2(0, -1), Color(GOLD.lerp(DEEP, 1.0 - heat), heat * fade), 1.0)
		prev = q


## THE TALLY STONES lying where they came down (their own lengths from where he knelt: foreman_moves.json stones), a scratch of the
## tally on each, gone as the mark goes.
static func _stones(P, p: Dictionary, o: Vector2, f: Vector2, lf: Vector2, t: float) -> void:
	var S: Array = FM.moves_file().get("stones", [])
	var fade := minf(1.0, (float(p["dur"]) - t) / 1.0)
	for j in S.size():
		var s: Array = S[j]
		# (from when it comes to lie: the count's 0.2 s in, then its flight)
		if t < float(s[2]) - 0.2:
			continue
		var at := _pt(o, f, lf, F9.tiles(float(s[0]), FM.FK), F9.tiles(float(s[1]), FM.FK)).round()
		P.draw_rect(Rect2(at.x - 3, at.y - 2, 7, 4), Color(STONE[0], fade))
		P.draw_rect(Rect2(at.x - 3, at.y - 3, 6, 3), Color(STONE[1], fade))
		P.draw_rect(Rect2(at.x - 2, at.y - 3, 4, 1), Color(STONE[2], fade))
		for i in (j % 4) + 1:
			P.draw_rect(Rect2(at.x - 2 + i, at.y - 2, 1, 2), Color(DEEP, fade))


# --- over what stands ---

static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


# --- their lights in the dark ---

static func spots(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	match _name(p):
		"fx:plug":
			if p.has("sx") and t >= float(FM.SQUARE_T["land"]) and t < 1.5:
				var c := Vector2(p["sx"], p["sy"])
				var k := 1.0 if t < 1.1 else 1.0 - (t - 1.1) / 0.4
				P.look.spot(P._px(c), 70.0, 0.35 * k)
		"block":
			if t < 0.4:
				P.look.spot(P._px(o) + Vector2(0, -10), 80.0, 0.5 * (1.0 - t / 0.4))
		"gouge":
			if t < 0.8:
				P.look.spot(P._px(o), 18.0, 0.4 * (1.0 - t / 0.8))
		"fx:count":
			if t >= 1.0 and t < 1.6:
				P.look.spot(P._px(o) + Vector2(0, -30), 90.0, 0.5 * (1.0 - (t - 1.0) / 0.6))



## One of his own baked pictures (a piece he cut) standing among the figures for a mark, kept with it under `key` and gone with it
## (act1/marks.gd _fig): list `list`'s `i`th, seen as one facing `way` is, `high` game pixels over `at`.
static func _fig(P, p: Dictionary, key: String, fig, list: String, i: int, at: Vector2, high: float, way: Vector2) -> void:
	if P.stands == null:
		return
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		P.stands.add_child(s)
		p[key] = s
	var fr: Dictionary = fig.frame(way.x, way.y, list, i)
	s.visible = true
	s.texture = fr["tex"]
	s.flip_h = fr["flip"]
	s.scale = Vector2.ONE * float(fr["scale"])
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = fr["offset"] - Vector2(0.0, 2.0 * high / float(fr["scale"]))


static func _hide(p: Dictionary, key: String) -> void:
	var s = p.get(key)
	if s != null and is_instance_valid(s):
		s.visible = false
