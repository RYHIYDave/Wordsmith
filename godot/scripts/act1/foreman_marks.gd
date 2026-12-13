## THE QUARRY'S FOREMAN'S MARKS (act1/foreman.gd; docs/gameplay/quarry_foreman.md part 5), stepped and drawn here by the first word of
## their names (act1/marks.gd OWN): what each of his moves marks on the floor before it lands, what it leaves there, and the floor's
## pieces he cuts (his own baked pictures, assets/foreman: the slab, the block, the wedges) standing among the figures.
##   EVERY MARK IN THE ENEMY'S COLOURS, pink running to gold as its blow comes (his rulebook: only pink and gold glow on the enemy;
##     nothing cyan): its ground filled faintly and its edges dashed and marching, the fill brighter as the blow nears, flashing in
##     its last moments. Each is laid where he stood as the move began, in the frame he was squared to; gone with his move if it is cut
##     off before its blow.
##   THE POINT: SPLIT THE FLOOR: the line from where his chisel strikes toward where the hero stood, filled out along it, chevrons
##     running down it; the crack racing down it from the blow, sparks at its front; the floor heaved up in blocks all along it, grit
##     and stone thrown up, dust rolling; the broken stone lying, cooling.
##   THE POINT TWICE: SHARDS: the fan of seven lanes from the chisel's point, each dashed, chevrons running out; the burst at the
##     point (a crater, grit), the shards in flight (slivers of stone tumbling, a pale streak behind), grit where each broke.
##   PRISE THE SLAB: the slab's outline, and where it will fall hatched with chevrons pointing away from him; the slab rising and
##     whipped over (pictures), crashing down, lying (nothing walks over it), cracking apart; the bed it was cut from, dark.
##   PLUG AND FEATHERS: the eight wedges flying from his hand (pictures, tumbling) and stuck in the floor, pulsing; the square between
##     them, its sides brightest; the ring, its sides splitting gold; the block heaving up, standing (nothing walks over it), sinking.
##   ROUGHING OUT: each sweep's wide arc round his front, chevrons running along it the way the mallet will go, the smash's circle
##     round where the head comes down; as each strikes, the swept ground flashing gold, stone and dust thrown along it, the
##     smash's shock ringing out to its edge (bigger at his word, 9 Dec 2026); a gold trail as it lands; its
##     groove.
##   THE LAST COUNT: the tally stones lying where they came down; THE RING marked round him; cracks spreading out through it; the
##     floor inside it erupting in blocks, grit and dust.
##   CARVING A GOLEM: the man's shape marked on the floor; its outline splitting, the floor inside dropping away dark as the golem
##     drags itself up out of it (the golem itself the game's own rising, monster.gd arrive), stone and dust thrown up.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Indexed := preload("res://scripts/indexed.gd")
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

static func step(P, p: Dictionary, dt: float) -> bool:
	match _name(p):
		"fx:point":
			F9.keep_time(p)
			_split_step(P, p)
		"fx:point2", "fx:prise", "fx:plug", "fx:rough", "fx:count", "fx:wake", "fx:carve":
			F9.keep_time(p)
		"fan2", "arc", "shape":
			_keep_own(p)
		"sweep":
			pass
		"shards":
			_shards_step(P, p, dt)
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
		"fx:point":
			_split_draw(P, p, t)
		"fx:point2", "fan2":
			_fan_draw(P, p, t)
		"shards":
			_shards_draw(P, p, t)
		"shape":
			_shape_draw(P, p, t)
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
		"sweep":
			_sweep_draw(P, p, o, f, lf, t)
		"stones":
			_stones(P, p, o, f, lf, t)
		"fx:count":
			_ring_draw(P, p, t)
			if t >= 1.0 and t < 1.6:
				_rings(P, o, (t - 1.0) / 0.6, 5.5)


## (a floor point `fwd` before and `left` to the left of `o`, facing `f`, on the canvas)
static func _pt(o: Vector2, f: Vector2, lf: Vector2, fwd: float, left: float) -> Vector2:
	var w := o + f * fwd + lf * left
	return Iso.to_screen(w.x, w.y)


## Whether a shape has (all but) no ground to it, squeezed flat or to a point: the floor would not take it, so it is not drawn.
static func _flat(poly: PackedVector2Array) -> bool:
	if poly.size() < 3:
		return true
	var a := 0.0
	for i in poly.size():
		a += poly[i].cross(poly[(i + 1) % poly.size()])
	return absf(a) < 2.0 or Geometry2D.triangulate_polygon(poly).is_empty()


## How near the blow is: 0 as the mark is laid, 1 as it lands.
static func _k(t: float, from: float, hit: float) -> float:
	return clampf((t - from) / maxf(0.01, hit - from), 0.0, 1.0)


## A mark's ground and edges: filled faintly, brighter as the blow nears, flashing in its last moments; its edges dashed, marching,
## pink running to gold. `heavy` the fill's weight (the slab's landing, the square's inside: the worst of it).
static func _tele(P, poly: PackedVector2Array, k: float, t: float, heavy := 1.0, edges := true) -> void:
	var flash := k > 0.8 and floori(t * 16.0) % 2 == 0
	var a := minf(0.6, (0.2 + 0.26 * k) * heavy + (0.14 if flash else 0.0))
	if _flat(poly):
		return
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
	var r1 := float(A["r1"])
	var half := deg_to_rad(float(A["half"]))
	if n == 2:
		if t < hit:
			_smash_mark(P, FM.smash_at(o, f), t, hit)
		return
	if t < hit:
		var k := _k(t, 0.0, hit)
		var shown := A1.smooth(t / 0.12)
		var poly := PackedVector2Array()
		var steps := 18
		for i in steps + 1:
			var a := lerpf(-half, half, i / float(steps))
			poly.append(_pt(o, f, lf, cos(a) * r1 * shown, sin(a) * r1 * shown))
		if r0 > 0.05:
			for i in range(steps, -1, -1):
				var a := lerpf(-half, half, i / float(steps))
				poly.append(_pt(o, f, lf, cos(a) * r0, sin(a) * r0))
		else:
			poly.append(_pt(o, f, lf, 0.0, 0.0))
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


## THE SMASH'S MARK: a circle round where the mallet's head will come down, filled, its edge dashed, a ring closing in on its middle
## as it comes, pink to gold.
static func _smash_mark(P, c: Vector2, t: float, hit: float) -> void:
	var R := float(FM.ARC["smash"]) * A1.smooth(t / 0.12)
	var k := _k(t, 0.0, hit)
	var poly := PackedVector2Array()
	for i in 28:
		var a := TAU * i / 28.0
		poly.append(Iso.to_screen(c.x + cos(a) * R, c.y + sin(a) * R))
	_tele(P, poly, k, t, 1.4)
	var rr := R * (1.0 - fmod(t * 1.4, 1.0))
	var ring := PackedVector2Array()
	for i in 29:
		var a := TAU * i / 28.0
		ring.append(Iso.to_screen(c.x + cos(a) * rr, c.y + sin(a) * rr))
	P.draw_polyline(ring, Color(PINK.lerp(GOLD, k), 0.6), 2.0)


## THE SWEEP AS IT STRIKES (`arc` 0 and 1, the sweeps): the whole arc it swept flashing gold and gone again (0.35 s), a band of
## stone dust rolling round it the way the mallet went; (`arc` 2, the smash) the shock ringing out from where the head came down to
## the circle's edge, the floor broken under it, its cracks out to the edge, cooling.
static func _sweep_draw(P, p: Dictionary, o: Vector2, f: Vector2, lf: Vector2, t: float) -> void:
	var A: Dictionary = FM.ARC
	if int(p["arc"]) == 2:
		var R := float(A["smash"])
		var fade := clampf((float(p["dur"]) - t) / 0.6, 0.0, 1.0)
		var heat := maxf(0.0, 1.0 - t / 0.8)
		var pit := PackedVector2Array()
		for i in 14:
			var a := TAU * i / 14.0
			var rr := 0.45 + 0.12 * _h(i, 141)
			pit.append(Iso.to_screen(o.x + cos(a) * rr, o.y + sin(a) * rr))
		P.draw_colored_polygon(pit, Color(BED, 0.85 * fade))
		for i in 9:
			var a := TAU * (i + 0.3 * _h(i, 143)) / 9.0
			var to := R * (0.75 + 0.2 * _h(i, 145))
			_crack(P, o + Vector2(cos(a), sin(a)) * 0.4, o + Vector2(cos(a + 0.15), sin(a + 0.15)) * to, 150 + i, GOLD.lerp(DEEP, 1.0 - heat), fade, 1.5)
		if t < 0.4:
			# (the shock: a gold-white ring out to the edge, and the ground inside it flashing)
			var k := A1.smooth(t / 0.3)
			var ring := PackedVector2Array()
			var fill := PackedVector2Array()
			for i in 33:
				var a := TAU * i / 32.0
				ring.append(Iso.to_screen(o.x + cos(a) * R * k, o.y + sin(a) * R * k))
				if i < 32:
					fill.append(Iso.to_screen(o.x + cos(a) * R, o.y + sin(a) * R))
			P.draw_colored_polygon(fill, Color(GOLD, 0.3 * (1.0 - t / 0.4)))
			P.draw_polyline(ring, Color(WHITE.lerp(GOLD, t / 0.4), 1.0 - t / 0.4), 5.0)
		return
	if t >= 0.35:
		return
	var fd := 1.0 - t / 0.35
	var half := deg_to_rad(float(A["half"]))
	var r1 := float(A["r1"])
	var poly := PackedVector2Array([_pt(o, f, lf, 0.0, 0.0)])
	for i in 21:
		var a := lerpf(-half, half, i / 20.0)
		poly.append(_pt(o, f, lf, cos(a) * r1, sin(a) * r1))
	P.draw_colored_polygon(poly, Color(GOLD, 0.32 * fd))
	var edge := poly.slice(1)
	P.draw_polyline(edge, Color(WHITE.lerp(GOLD, t / 0.35), fd), 4.0)


## (over what stands) The sweep's stone and dust, thrown along the arc it swept the way the mallet went; the smash's, out of where
## it came down all round.
static func _sweep_air(c: CanvasItem, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf := Vector2(p["lf"].x, p["lf"].y) if p["lf"] is Vector2 else Vector2(f.y, -f.x)
	var A: Dictionary = FM.ARC
	if int(p["arc"]) == 2:
		var R := float(A["smash"])
		_chips(c, o, t, 14, 900, 300.0, 2.2)
		for i in 10:
			var a := TAU * i / 10.0
			var at := o + Vector2(cos(a), sin(a)) * R * 0.85
			_chips(c, at, t - 0.12, 3, 910 + i * 3, 160.0, 0.8, Vector2(cos(a), sin(a)), 0.6)
			_dust(c, at, t - 0.1, 2, 940 + i * 5, 0.6, 0.9, 1.3)
		return
	var half := deg_to_rad(float(A["half"]))
	var r1 := float(A["r1"])
	var side := float(p["side"])
	for i in 9:
		# (from his right round to his left, or back: the way the mallet went)
		var u := i / 8.0
		var a := lerpf(-half, half, u) * -side
		var delay := u * 0.12
		for rr in [r1 * 0.45, r1 * 0.85]:
			var at: Vector2 = o + f * cos(a) * rr + lf * sin(a) * rr
			var way := (f * -sin(a) + lf * cos(a)) * side
			_chips(c, at, t - delay, 3, 960 + i * 7 + int(rr * 10.0), 170.0, 1.1, way, 0.7)
			_dust(c, at, t - delay, 1, 990 + i * 3, 0.5, 0.8, 1.1)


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

static func air(_P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	match _name(p):
		"fx:point":
			_split_air(c, p, t)
		"shards":
			_shards_air(c, p, t)
		"fx:count":
			_ring_air(c, p, t)
		"shape":
			_shape_air(c, p, t)
		"sweep":
			_sweep_air(c, p, t)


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
		"fx:point":
			# (the crack's glow as it races, and the heave's)
			if p.has("heave") and t >= float(FM.SPLIT["hit"]) and t < float(p["heave"]) + 0.5:
				var a := Vector2(p["l0x"], p["l0y"])
				var b := Vector2(p["l1x"], p["l1y"])
				var k := 1.0 if t < float(p["heave"]) else 1.0 - (t - float(p["heave"])) / 0.5
				P.look.spot(P._px(a.lerp(b, 0.5)), 30.0 + 22.0 * a.distance_to(b), 0.3 * k)
		"shards":
			if t < 0.3:
				P.look.spot(P._px(o), 40.0, 0.45 * (1.0 - t / 0.3))
		"shape":
			var since := t - float(p["hit"])
			if since >= 0.0 and since < 1.2:
				P.look.spot(P._px(o), 46.0, 0.4 * (1.0 - since / 1.2))
		"fx:count":
			if t >= 1.0 and t < 1.6:
				P.look.spot(P._px(o) + Vector2(0, -30), 90.0, 0.5 * (1.0 - (t - 1.0) / 0.6))
			var since := t - float(FM.ERUPT["at"])
			if since >= 0.0 and since < 0.6:
				P.look.spot(P._px(o), 150.0, 0.45 * (1.0 - since / 0.6))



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
	Indexed.dress(s, fig.get("palette"))


static func _hide(p: Dictionary, key: String) -> void:
	var s = p.get(key)
	if s != null and is_instance_valid(s):
		s.visible = false


# --- THE SLAMS (his words, 9 Dec 2026: “I want his chisel attacks when he slams the ground to do something other than just a tiny little
# cone hitbox”; “All of those things. have one of these things happen for each of his moves.”) ---

## (a number from 0 to 1 for `i` and `s`, the same every frame)
static func _h(i: int, s: int) -> float:
	return fposmod(sin(float(i) * 12.9898 + float(s) * 78.233) * 43758.5453, 1.0)


## (a point `fwd` along `u` and `left` along `n` from `a`, on the canvas)
static func _on(a: Vector2, u: Vector2, n: Vector2, fwd: float, left: float) -> Vector2:
	var w := a + u * fwd + n * left
	return Iso.to_screen(w.x, w.y)


## A CRACK in the floor from `a` to `b` (tiles), jagged, `w` wide: dark under, lit along it (`lit` its colour, `a1` how strong).
static func _crack(c: CanvasItem, a: Vector2, b: Vector2, seed: int, lit: Color, al: float, w := 2.0) -> void:
	var d := b - a
	var L := d.length()
	if L < 0.05 or al <= 0.0:
		return
	var u := d / L
	var n := Vector2(-u.y, u.x)
	var prev := Iso.to_screen(a.x, a.y)
	var s := 0.0
	var j := 0
	while s < L:
		s = minf(L, s + 0.2)
		j += 1
		var jag := (_h(j, seed) - 0.5) * 0.16 if s < L else 0.0
		var q := _on(a, u, n, s, jag)
		c.draw_line(prev + Vector2(0, 1), q + Vector2(0, 1), Color(BED, 0.85 * al), w + 1.0)
		c.draw_line(prev, q, Color(lit, al), w)
		prev = q


## CHIPS of stone flung up from `at` (tiles), `since` s ago: `n` of them, up at `up` game pixels a second, out at `out` tiles a second
## about `way` (spread `spread` radians either side; none given, all round), falling back.
static func _chips(c: CanvasItem, at: Vector2, since: float, n: int, seed: int, up: float, out: float, way := Vector2.ZERO, spread := PI) -> void:
	if since < 0.0 or since > 1.0:
		return
	var base := way.angle() if way != Vector2.ZERO else 0.0
	for k in n:
		var a := base + (_h(k, seed) - 0.5) * 2.0 * spread
		var v := out * (0.3 + 0.7 * _h(k, seed + 1))
		var vz := up * (0.45 + 0.55 * _h(k, seed + 2))
		var z := vz * since - 560.0 * since * since
		if z < 0.0:
			continue
		var w := at + Vector2(cos(a), sin(a)) * v * since
		var s := (Iso.to_screen(w.x, w.y) - Vector2(0.0, z)).round()
		var sz := 2.0 + floorf(_h(k, seed + 3) * 3.0)
		c.draw_rect(Rect2(s - Vector2(sz, sz) * 0.5 + Vector2(0, 1), Vector2(sz, sz)), Color(BED, 0.8))
		c.draw_rect(Rect2(s - Vector2(sz, sz) * 0.5, Vector2(sz, sz)), STONE[k % 3])


## DUST rolling up off the floor at `at` (tiles), `since` s ago: `n` puffs growing and thinning.
static func _dust(c: CanvasItem, at: Vector2, since: float, n: int, seed: int, spread: float, life := 0.9, big := 1.0) -> void:
	if since < 0.0 or since > life:
		return
	var k := since / life
	for i in n:
		var a := TAU * _h(i, seed)
		var r := spread * (0.3 + 0.7 * _h(i, seed + 1)) * (0.4 + 0.6 * k)
		var w := at + Vector2(cos(a), sin(a)) * r
		var s := Iso.to_screen(w.x, w.y) - Vector2(0.0, 6.0 + 26.0 * k * (0.5 + _h(i, seed + 2)))
		var rad := (5.0 + 12.0 * k) * big * (0.7 + 0.6 * _h(i, seed + 3))
		c.draw_circle(s, rad, Color(Color("#b8ada2"), 0.42 * (1.0 - k) * (1.0 - k)))
		c.draw_circle(s + Vector2(-rad * 0.25, -rad * 0.25), rad * 0.6, Color(Color("#d8cfc4"), 0.3 * (1.0 - k) * (1.0 - k)))


## A BLOCK of the floor heaved up (`at` tiles, along `u`): its top lifted `z` game pixels and tipped, its sides dark, its edge lit.
static func _block(c: CanvasItem, at: Vector2, u: Vector2, n: Vector2, l: float, w: float, z: float, tip: float, al: float) -> void:
	var base := PackedVector2Array([_on(at, u, n, -l, -w), _on(at, u, n, l, -w), _on(at, u, n, l, w), _on(at, u, n, -l, w)])
	var top := PackedVector2Array()
	for i in 4:
		var lift := z + (tip if i < 2 else -tip)
		top.append(base[i] - Vector2(0.0, maxf(0.0, lift)))
	# (its sides: the near two, dark stone; the top, pale, its near edge lit)
	for i in 4:
		var j := (i + 1) % 4
		# (a side with no height has nothing to draw: the floor would not take it)
		if base[i].distance_to(top[i]) + base[j].distance_to(top[j]) < 0.6:
			continue
		var side := PackedVector2Array([base[i], base[j], top[j], top[i]])
		if _flat(side):
			continue
		c.draw_colored_polygon(side, Color(STONE[0].darkened(0.35), al))
	if _flat(top):
		return
	c.draw_colored_polygon(top, Color(STONE[1], al))
	c.draw_polyline(PackedVector2Array([top[0], top[1], top[2], top[3], top[0]]), Color(STONE[2], al), 1.0)


# THE SPLIT (the point)

## Its line, its way, its square-to-it (from its mark); {} if it has none.
static func _line_of(p: Dictionary) -> Dictionary:
	if not p.has("l0x"):
		return {}
	var a := Vector2(p["l0x"], p["l0y"])
	var b := Vector2(p["l1x"], p["l1y"])
	var L := maxf(0.01, a.distance_to(b))
	var u := (b - a) / L
	# (`bk`: how far back toward him from the chisel's point it splits too, to just before his feet)
	return {"a": a, "b": b, "L": L, "u": u, "n": Vector2(-u.y, u.x), "bk": float(p.get("back", 0.0))}


## (the step) The floor heaves as its time comes, on the mark's own clock (whether or not his move is still going).
static func _split_step(P, p: Dictionary) -> void:
	if p.has("heave") and not p.get("heaved", false) and float(p["t"]) >= float(p["heave"]):
		p["heaved"] = true
		FM.heave(p.get("src"), P.hero, p)


## THE SPLIT'S MARK: the line's band filled out from the chisel's point (0.05 to 0.35), held, flashing as the heave comes; chevrons
## running down it; from the blow, the crack racing down it, gold-white; at the heave, the floor heaved up in blocks all along it,
## then lying broken, dark, cooling.
static func _split_draw(P, p: Dictionary, t: float) -> void:
	var G := _line_of(p)
	if G.is_empty():
		return
	var a: Vector2 = G["a"]
	var u: Vector2 = G["u"]
	var n: Vector2 = G["n"]
	var L: float = G["L"]
	var hit := float(FM.SPLIT["hit"])
	var hv := float(p["heave"])
	var half := float(FM.SPLIT["half"])
	var bk: float = G["bk"]
	if t < hv:
		var grow := A1.smooth((t - 0.05) / 0.3)
		if grow > 0.0:
			var to := L * grow
			var k := _k(t, 0.0, hv)
			var poly := PackedVector2Array([_on(a, u, n, -bk - 0.15, half * 0.7), _on(a, u, n, to, half), _on(a, u, n, to + 0.25, 0.0), _on(a, u, n, to, -half),
				_on(a, u, n, -bk - 0.15, -half * 0.7)])
			_tele(P, poly, k, t, 1.1)
			# (chevrons running down it, away from him)
			var col := Color(PINK.lerp(GOLD, k), 0.85 * grow)
			var x := 0.35 + fmod(t * 2.4, 0.6)
			while x < to - 0.1:
				P.draw_line(_on(a, u, n, x - 0.3, half * 0.6), _on(a, u, n, x, 0.0), col, 2.0)
				P.draw_line(_on(a, u, n, x - 0.3, -half * 0.6), _on(a, u, n, x, 0.0), col, 2.0)
				x += 0.6
		if t >= hit:
			# (the crack racing down it from the chisel's point; little cracks off it)
			var front := minf(L, (t - hit) * float(FM.SPLIT["pace"]))
			_crack(P, a, a + u * front, 11, WHITE.lerp(GOLD, 0.3), 1.0, 3.0)
			if bk > 0.1:
				_crack(P, a, a - u * minf(bk, front), 12, WHITE.lerp(GOLD, 0.3), 1.0, 2.5)
			var s := 0.7
			var j := 0
			while s < front - 0.3:
				j += 1
				var side := 1.0 if j % 2 == 0 else -1.0
				var off := 0.25 + 0.3 * _h(j, 17)
				_crack(P, a + u * s, a + u * (s + 0.25) + n * side * off, 30 + j, GOLD, 0.8, 1.0)
				s += 0.55 + 0.3 * _h(j, 19)
		return
	# THE HEAVE: blocks thrown up along it, settling broken; the stone lies broken, its cracks cooling
	var since := t - hv
	var lies := float(FM.SPLIT["lies"])
	var fade := clampf((lies - since) / 0.5, 0.0, 1.0)
	var scar := PackedVector2Array([_on(a, u, n, -bk - 0.1, half * 0.5), _on(a, u, n, L, half * 0.6), _on(a, u, n, L + 0.15, 0.0), _on(a, u, n, L, -half * 0.6),
		_on(a, u, n, -bk - 0.1, -half * 0.5)])
	P.draw_colored_polygon(scar, Color(BED, 0.8 * fade))
	var heat := maxf(0.0, 1.0 - since / 0.7)
	_crack(P, a - u * bk, G["b"], 11, GOLD.lerp(DEEP, 1.0 - heat), fade, 2.0)
	var nb := maxi(2, floori((L + bk) / 0.42))
	for i in nb:
		var s := -bk + (i + 0.5) * (L + bk) / nb
		var delay := absf(s) / 30.0
		var k := since - delay
		if k < 0.0:
			continue
		# (up fast, a moment held, down again but not flat: broken)
		var z := 20.0 * sin(minf(1.0, k / 0.1) * PI * 0.5) if k < 0.18 else lerpf(20.0, 4.0 + 3.0 * _h(i, 41), minf(1.0, (k - 0.18) / 0.25))
		var tip := (5.0 if i % 2 == 0 else -5.0) * minf(1.0, k / 0.1)
		var side := (_h(i, 43) - 0.5) * 0.24
		_block(P, a + u * s + n * side, u, n, (L + bk) / nb * 0.42, half * (0.45 + 0.2 * _h(i, 47)), z * fade, tip * fade, fade)


## (over what stands) The crack's front spitting sparks as it races; at the heave, stone and grit thrown up all along it, dust rolling.
static func _split_air(c: CanvasItem, p: Dictionary, t: float) -> void:
	var G := _line_of(p)
	if G.is_empty():
		return
	var a: Vector2 = G["a"]
	var u: Vector2 = G["u"]
	var L: float = G["L"]
	var hit := float(FM.SPLIT["hit"])
	var hv := float(p["heave"])
	if t >= hit and t < float(p["reach"]) + 0.05:
		var front := minf(L, (t - hit) * float(FM.SPLIT["pace"]))
		var at := Iso.to_screen((a + u * front).x, (a + u * front).y)
		for i in 6:
			var ang := -PI * (0.15 + 0.7 * _h(i + floori(t * 30.0) * 7, 51))
			var r := 5.0 + 8.0 * _h(i, 53)
			c.draw_line(at, at + Vector2(cos(ang), sin(ang)) * r, Color(WHITE if i % 2 == 0 else GOLD, 0.9), 1.0)
	var since := t - hv
	if since >= 0.0 and since < 1.0:
		var bk: float = G["bk"]
		var nb := maxi(2, floori((L + bk) / 0.42))
		for i in nb:
			var s := -bk + (i + 0.5) * (L + bk) / nb
			var k := since - absf(s) / 30.0
			_chips(c, a + u * s, k, 5, 600 + i * 13, 240.0, 1.4)
			if i % 2 == 0:
				_dust(c, a + u * s, k, 3, 700 + i * 7, 0.7, 0.95, 1.2)


# THE SHARDS (the point twice)

## THE FAN'S MARK: from where the chisel will strike, a fan 110 degrees wide out to its lanes' ends, faint; each lane dashed, its
## chevrons running out along it, pink to gold, flashing; after the burst, gone.
static func _fan_draw(P, p: Dictionary, t: float) -> void:
	if not p.has("ways"):
		return
	var hit := float(p["hit"])
	if t >= hit + 0.1:
		return
	var o := Vector2(p["ox"], p["oy"])
	var ways: Array = p["ways"]
	var ends: Array = p["ends"]
	var k := _k(t, 0.0, hit)
	var grow := A1.smooth(t / 0.25)
	var poly := PackedVector2Array([Iso.to_screen(o.x, o.y)])
	for i in ways.size():
		var w: Vector2 = o + ways[i] * float(ends[i]) * grow
		poly.append(Iso.to_screen(w.x, w.y))
	var flash := k > 0.8 and floori(t * 16.0) % 2 == 0
	P.draw_colored_polygon(poly, Color(PINK.lerp(GOLD, k * 0.5), minf(0.45, 0.1 + 0.16 * k + (0.1 if flash else 0.0))))
	var col := PINK.lerp(GOLD, k)
	for i in ways.size():
		var w: Vector2 = ways[i]
		var e := float(ends[i]) * grow
		var lane := PackedVector2Array([Iso.to_screen(o.x, o.y), Iso.to_screen((o + w * e).x, (o + w * e).y)])
		P.draw_polyline(lane, Color(DEEP, 0.5), 4.0)
		_dashes(P, lane, col, 2.0, t, false)
		var nn := Vector2(-w.y, w.x)
		var x := 0.5 + fmod(t * 3.0, 0.8)
		while x < e - 0.1:
			P.draw_line(Iso.to_screen((o + w * (x - 0.22) + nn * 0.14).x, (o + w * (x - 0.22) + nn * 0.14).y), Iso.to_screen((o + w * x).x, (o + w * x).y), Color(col, 0.9), 2.0)
			P.draw_line(Iso.to_screen((o + w * (x - 0.22) - nn * 0.14).x, (o + w * (x - 0.22) - nn * 0.14).y), Iso.to_screen((o + w * x).x, (o + w * x).y), Color(col, 0.9), 2.0)
			x += 0.8


## (the step) Each shard flies down its lane; the first to reach the hero strikes him (one a volley); each stops at its lane's end.
static func _shards_step(P, p: Dictionary, dt: float) -> void:
	var t := float(p["t"])
	var o := Vector2(p["x"], p["y"])
	var pace := float(FM.SHARDS["pace"])
	var r := float(FM.SHARDS["r"])
	var hero = P.hero
	var gone: Array = p["gone"]
	var stops: Dictionary = p.get("stops", {})
	p["stops"] = stops
	var ways: Array = p["ways"]
	for i in ways.size():
		if gone.has(i):
			continue
		var w: Vector2 = ways[i]
		var e := float(p["ends"][i])
		var d1 := minf(e, t * pace)
		var d0 := minf(e, maxf(0.0, (t - dt) * pace))
		if not p.get("struck", false) and hero != null and is_instance_valid(hero) and A1.open_to(hero) and F9.near_line(hero.world, o + w * d0, o + w * d1) <= r + A1.HERO_R:
			FM.shard_strikes(p.get("src"), hero, p, w)
			gone.append(i)
			stops[i] = [hero.world.distance_to(o), t]
		elif t * pace >= e:
			gone.append(i)
			stops[i] = [e, t]


## THE BURST at the chisel's point: a crater, dark, its cracks glowing and cooling; a chip burst where each shard broke.
static func _shards_draw(P, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var fade := clampf((float(p["dur"]) - t) / 0.4, 0.0, 1.0)
	var heat := maxf(0.0, 1.0 - t / 0.6)
	var poly := PackedVector2Array()
	for i in 12:
		var a := TAU * i / 12.0
		var rr := 0.32 + 0.1 * _h(i, 61)
		poly.append(Iso.to_screen(o.x + cos(a) * rr, o.y + sin(a) * rr))
	P.draw_colored_polygon(poly, Color(BED, 0.85 * fade))
	for i in 7:
		var a := TAU * (i + 0.4) / 7.0
		_crack(P, o + Vector2(cos(a), sin(a)) * 0.25, o + Vector2(cos(a + 0.2), sin(a + 0.2)) * (0.6 + 0.3 * _h(i, 63)), 70 + i, GOLD.lerp(DEEP, 1.0 - heat), fade, 1.0)


## (over what stands) The shards in flight: slivers of stone, tumbling, a pale streak behind each; grit off each where it broke; the
## burst at the point.
static func _shards_air(c: CanvasItem, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var pace := float(FM.SHARDS["pace"])
	var far := float(FM.SHARDS["far"])
	var ways: Array = p["ways"]
	var stops: Dictionary = p.get("stops", {})
	_chips(c, o, t, 10, 800, 260.0, 1.6)
	_dust(c, o, t, 4, 810, 0.5, 0.7, 1.0)
	for i in ways.size():
		var w: Vector2 = ways[i]
		if stops.has(i):
			var st: Array = stops[i]
			_chips(c, o + w * float(st[0]), t - float(st[1]), 5, 820 + i * 5, 150.0, 0.9)
			continue
		var d := t * pace
		var at := o + w * d
		var z := 16.0 + 10.0 * sin(PI * minf(1.0, d / far))
		var s := Iso.to_screen(at.x, at.y) - Vector2(0.0, z)
		var sw := Iso.to_screen(w.x, w.y).normalized()
		# (its streak: pale to gold, behind it)
		var back := s - sw * 38.0
		c.draw_line(back, s, Color(GOLD, 0.4), 6.0)
		c.draw_line(s - sw * 22.0, s, Color(WHITE, 0.6), 3.0)
		# (the sliver, tumbling: a long diamond of stone, its edge lit)
		var spin := t * 26.0 + i
		var ax := sw.rotated(0.35 * sin(spin))
		var nx := Vector2(-ax.y, ax.x) * (4.0 + 3.0 * absf(cos(spin)))
		var dia := PackedVector2Array([s + ax * 12.0, s + nx, s - ax * 9.0, s - nx])
		c.draw_colored_polygon(dia, STONE[1])
		c.draw_polyline(PackedVector2Array([dia[0], dia[1], dia[2], dia[3], dia[0]]), Color(BED, 0.9), 1.0)
		c.draw_line(dia[0], dia[1], STONE[2], 1.0)


# THE LAST COUNT'S RING

## THE RING'S MARK (from 0.4): 3.5 tiles round him, filled, its edge dashed and marching, pink to gold, flashing as it comes; CRACKS
## SPREADING out through it from 1.0 to 1.4; at 1.5 it ERUPTS: the floor inside thrown up in blocks, falling back broken.
static func _ring_draw(P, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var E: Dictionary = FM.ERUPT
	var R := float(E["r"])
	var at := float(E["at"])
	if t >= float(E["mark"]) and t < at:
		var k := _k(t, float(E["mark"]), at)
		var grow := A1.smooth((t - float(E["mark"])) / 0.2)
		var poly := PackedVector2Array()
		for i in 48:
			var a := TAU * i / 48.0
			poly.append(Iso.to_screen(o.x + cos(a) * R * grow, o.y + sin(a) * R * grow))
		_tele(P, poly, k, t, 0.9)
		var inner := PackedVector2Array()
		for i in 48:
			var a := TAU * i / 48.0
			inner.append(Iso.to_screen(o.x + cos(a) * R * 0.55 * grow, o.y + sin(a) * R * 0.55 * grow))
		_dashes(P, inner, Color(PINK.lerp(GOLD, k), 0.5), 1.0, -t, true)
	if t >= float(E["web"]) and t < at + 0.7:
		var g := A1.smooth((t - float(E["web"])) / (float(E["wide"]) - float(E["web"])))
		var fade := 1.0 if t < at else 1.0 - (t - at) / 0.7
		var col := WHITE.lerp(GOLD, 0.4) if t < at else GOLD.lerp(DEEP, (t - at) / 0.7)
		for i in 11:
			var a := TAU * (i + 0.3 * _h(i, 91)) / 11.0
			var ln := R * (0.75 + 0.25 * _h(i, 93)) * g
			var mid := o + Vector2(cos(a + 0.15), sin(a + 0.15)) * ln * 0.5
			var end := o + Vector2(cos(a - 0.08), sin(a - 0.08)) * ln
			_crack(P, o + Vector2(cos(a), sin(a)) * 0.5, mid, 100 + i, col, fade, 2.0)
			_crack(P, mid, end, 120 + i, col, fade, 2.0)
			if g > 0.5:
				var br := mid + Vector2(cos(a + 0.7), sin(a + 0.7)) * ln * 0.3 * (g - 0.5) * 2.0
				_crack(P, mid, br, 140 + i, col, fade * 0.8, 1.0)
		# (a ring of cracks joining them, out at its edge)
		if g > 0.8:
			var prev := Iso.to_screen(o.x + R * g, o.y)
			for i in range(1, 49):
				var a := TAU * i / 48.0
				var rr := R * g * (0.96 + 0.08 * _h(i, 97))
				var q := Iso.to_screen(o.x + cos(a) * rr, o.y + sin(a) * rr)
				P.draw_line(prev, q, Color(col, fade * (g - 0.8) * 5.0), 2.0)
				prev = q
	if t >= at:
		var since := t - at
		var fade := clampf((0.7 - since) / 0.3, 0.0, 1.0)
		for i in 26:
			var a := TAU * _h(i, 131)
			var rr := R * sqrt(0.08 + 0.92 * _h(i, 133))
			var w := o + Vector2(cos(a), sin(a)) * rr
			var k := since - rr / 40.0
			if k < 0.0:
				continue
			var z := 22.0 * sin(minf(1.0, k / 0.08) * PI * 0.5) if k < 0.14 else lerpf(22.0, 3.0, minf(1.0, (k - 0.14) / 0.2))
			var u := Vector2(cos(a), sin(a))
			_block(P, w, u, Vector2(-u.y, u.x), 0.16 + 0.08 * _h(i, 135), 0.14 + 0.06 * _h(i, 137), z * fade, (4.0 if i % 2 == 0 else -4.0) * fade, fade)


## (over what stands) The eruption: grit and stone thrown up through the whole ring, dust rolling out.
static func _ring_air(c: CanvasItem, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var R := float(FM.ERUPT["r"])
	var since := t - float(FM.ERUPT["at"])
	if since < 0.0 or since > 1.0:
		return
	for i in 14:
		var a := TAU * i / 14.0
		var rr := R * (0.3 + 0.6 * _h(i, 151))
		var w := o + Vector2(cos(a), sin(a)) * rr
		_chips(c, w, since - rr / 40.0, 5, 900 + i * 11, 280.0, 1.2, Vector2(cos(a), sin(a)), 0.8)
		if i % 2 == 0:
			_dust(c, w, since - rr / 40.0, 3, 950 + i * 3, 0.8, 1.0, 1.4)


# CARVING A GOLEM

## A MAN'S SHAPE on the floor (a golem lying as it is cut out), in its frame: tiles forward and to the left.
const SHAPE := [Vector2(0.88, 0.13), Vector2(0.88, -0.13), Vector2(0.62, -0.16), Vector2(0.55, -0.42), Vector2(0.45, -0.64),
	Vector2(-0.05, -0.62), Vector2(-0.1, -0.42), Vector2(-0.2, -0.4), Vector2(-0.82, -0.38), Vector2(-0.88, -0.08), Vector2(-0.32, -0.05),
	Vector2(-0.32, 0.05), Vector2(-0.88, 0.08), Vector2(-0.82, 0.38), Vector2(-0.2, 0.4), Vector2(-0.1, 0.42), Vector2(-0.05, 0.62),
	Vector2(0.45, 0.64), Vector2(0.55, 0.42), Vector2(0.62, 0.16)]


static func _shape_poly(o: Vector2, f: Vector2, lf: Vector2, k: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	for v in SHAPE:
		out.append(_pt(o, f, lf, v.x * k, v.y * k))
	return out


## THE SHAPE'S MARK: the man's shape filled out on the floor, its edges dashed and marching, pink to gold, flashing as the blow comes;
## at the blow its outline splits gold-white and the floor inside drops away dark as the golem drags itself up out of it; then the
## rift closing, cooling.
static func _shape_draw(P, p: Dictionary, t: float) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var lf: Vector2 = p["lf"]
	var hit := float(p["hit"])
	if t < hit:
		var grow := A1.smooth((t - 0.05) / 0.3)
		if grow <= 0.0:
			return
		_tele(P, _shape_poly(o, f, lf, grow), _k(t, 0.0, hit), t, 1.2)
		return
	var since := t - hit
	var fade := clampf((float(p["dur"]) - t) / 0.6, 0.0, 1.0)
	var rift := _shape_poly(o, f, lf, 1.0)
	P.draw_colored_polygon(rift, Color(BED, 0.9 * fade))
	# (its edge split: gold-white at the blow, cooling)
	var heat := maxf(0.0, 1.0 - since / 1.0)
	var ring := rift.duplicate()
	ring.append(rift[0])
	P.draw_polyline(ring, Color(WHITE.lerp(GOLD, 1.0 - heat).lerp(DEEP, 1.0 - heat), fade), 2.0 + 2.0 * heat)
	# (cracks out from it into the floor)
	for i in 8:
		var v: Vector2 = SHAPE[(i * 5) % SHAPE.size()]
		var a := o + f * v.x + lf * v.y
		var out := (a - o).normalized()
		_crack(P, a, a + out * (0.3 + 0.3 * _h(i, 171)), 180 + i, GOLD.lerp(DEEP, 1.0 - heat), fade * minf(1.0, since / 0.06), 1.0)


## (over what stands) Stone burst up out of it at the blow; grit and dust as the golem drags itself up.
static func _shape_air(c: CanvasItem, p: Dictionary, t: float) -> void:
	var since := t - float(p["hit"])
	if since < 0.0:
		return
	var o := Vector2(p["x"], p["y"])
	_chips(c, o, since, 12, 1000, 300.0, 1.4)
	_dust(c, o, since, 5, 1010, 0.9, 1.1, 1.3)
	var rise := float(FM.CARVE["open"])
	for k in 3:
		_chips(c, o, since - rise - k * 0.25, 6, 1020 + k * 9, 160.0, 0.9)
		_dust(c, o, since - rise - k * 0.3, 3, 1040 + k * 5, 0.7, 0.9, 1.0)
