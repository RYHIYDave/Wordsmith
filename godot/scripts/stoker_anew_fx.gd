## WHAT THE STOKER PAINTED ANEW SENDS OUT (STOKER_ANEW: stoker_anew.gd), laid over the same marks as today's (perils.gd THE STOKER'S: what strikes, when and
## where is theirs and does not change): his warnings are the FLOOR GOING HOT from under, cracks of it running through the stones where his fire will come;
## then torn fire, and soot. And his own fire's light on the floor before him. Pictures: tools/stoker_anew_fx_bake.ts, one sheet.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const ST := preload("res://scripts/stoker.gd")
const SHEET := "res://assets/monsters/stoker_anew_fx.png"

static var _tex: Texture2D = null
static var _at := {}
static var _add: CanvasItemMaterial = null


static func _ready_up() -> void:
	if _tex == null:
		_tex = load(SHEET)
		_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/stoker_anew_fx.json"))


## (a number of its own for a thing, 0 to 1)
static func _own(a: int, b: int) -> float:
	var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
	return v - floorf(v)


static func _pic(c: CanvasItem, set: String, i: int, p: Vector2, tint := Color.WHITE, flip := false) -> void:
	var q: Array = _at[set][i]
	var r := Rect2(roundf(p.x) - float(q[4]), roundf(p.y) - float(q[5]), q[2], q[3])
	if flip:
		r = Rect2(roundf(p.x) - (float(q[2]) - float(q[4])) + float(q[2]), r.position.y, -float(q[2]), q[3])
	c.draw_texture_rect_region(_tex, r, Rect2(q[0], q[1], q[2], q[3]), tint)


## Whether the floor runs unbroken from `a` to `w`: what lies beyond a wall is not laid on the wall's face. Kept with the mark, by its number `own`.
static func _open(c, p: Dictionary, own: int, a: Vector2, w: Vector2) -> bool:
	var kept: Dictionary = p.get_or_add("open", {})
	if not kept.has(own):
		var n := ceili(a.distance_to(w) / 0.3)
		kept[own] = true
		for i in n + 1:
			if not c._fm_floor(a.lerp(w, float(i) / maxi(1, n))):
				kept[own] = false
				break
	return kept[own]


## The floor going hot at `w`: `u` 0 to 1 how near the fire is, `t` its clock (it beats, faster and faster); `own` which it is.
static func _heat(c, w: Vector2, u: float, t: float, own: int) -> void:
	if u <= 0.0 or not c._fm_floor(w):
		return
	# (by a wall, no further than the floor goes)
	for q in [Vector2(0.5, 0), Vector2(-0.5, 0), Vector2(0, 0.5), Vector2(0, -0.5)]:
		if not c._fm_floor(w + q):
			u *= 0.42
			break
	var beat := 0.86 + 0.14 * sin(t * (8.0 + 22.0 * u))
	_pic(c, "heat", (own % 3) * 6 + clampi(int(u * 6.0), 0, 5), Iso.to_screen(w.x, w.y), Color(beat, beat, beat, minf(1.0, 0.55 + u)), own % 2 == 1)


## THE FIRES. Patches of them, each [where, how live (0 to 1), its age, its own number, how thick the fire lies there (0 at its torn edge, 1 where it lies
## thickest), the way it was flung on the screen (-1 left .. 1 right)], the farthest from the eye first. Each burns by its own clock, flares and sinks in its own
## time, and is a shape of its own: never the same as the one beside it.
static func _fires(c, patches: Array) -> void:
	patches.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)
	var last := -1
	for q in patches:
		var own := int(q[3])
		var age: float = q[2]
		var beat := 0.8 + 0.28 * sin(age * lerpf(2.1, 4.6, _own(own, 21)) + own * 2.4)
		var live: float = float(q[1]) * beat
		if live <= 0.07 or not c._fm_floor(q[0]):
			continue
		var mass: float = (0.12 + 0.95 * float(q[4])) * lerpf(0.5, 1.0, clampf(live * 1.5, 0.0, 1.0)) + 0.24 * (_own(own, 22) - 0.5)
		var kind := 0
		if mass > 0.7:
			kind = 4 if _own(own, 23) < 0.6 else 3
		elif mass > 0.46:
			kind = [3, 2, 1][int(_own(own, 23) * 2.99)]
		elif mass > 0.25:
			kind = 1 if _own(own, 23) < 0.55 else 2
		if kind == last:
			kind = [1, 0, 1, 4, 3][kind] if mass > 0.6 else [1, 2, 1, 1, 2][kind]
		last = kind
		var lean := clampi(roundi(float(q[5]) + 0.9 * (_own(own, 24) - 0.5)), -1, 1)
		var f := (int(age * lerpf(8.0, 15.0, _own(own, 25))) + own * 3) % 8
		_pic(c, "flame", (kind * 3 + lean + 1) * 8 + f, Iso.to_screen(q[0].x, q[0].y) + Vector2(0, 3), Color.WHITE if live > 0.24 else Color(0.8, 0.6, 0.6))


## The way `d` on the floor lies on the screen, left (-1) to right (1).
static func _across(d: Vector2) -> float:
	return clampf(Iso.to_screen(d.x, d.y).normalized().x * 1.3, -1.0, 1.0) if d.length() > 0.01 else 0.0


static func _scorch(c, w: Vector2, left: float, own: int, k := 1.0) -> void:
	if left > 0.03 and c._fm_floor(w):
		_pic(c, "scorch", own % 3, Iso.to_screen(w.x, w.y), Color(1, 1, 1, left * k), own % 2 == 1)


## (perils.gd _draw_st, on the floor under the figures)
static func draw(c, p: Dictionary) -> void:
	_ready_up()
	var t: float = p["t"]
	var k: int = p["frame"]
	var o := Vector2(p["x"], p["y"])
	match p["kind"]:
		"st_coals":
			_coals(c, p, t, k, o, p["aim"])
		"st_rake":
			_rake(c, p, t, k, o)
		"st_ring":
			_ring(c, p, t, k, o)
		"st_blast":
			_blast(c, t, o)


static func _coals(c, p: Dictionary, t: float, k: int, o: Vector2, aim: Vector2) -> void:
	var burns: float = ST.COAL_FIRE["burns"]
	var dies: float = ST.COAL_FIRE["dies"]
	var fires: Array = []
	for i in int(ST.COALS["n"]):
		var w := ST.coal_spot(k, o, aim, i)
		var lands := ST.COALS_HIT + ST.coal_lands(i)
		# (where he aims is settled at the mark: asked from then on)
		if t < ST.COALS_MARK + 0.05 or not _open(c, p, i, ST.spot_of(k, o, aim.x, aim.y), w):
			continue
		if t >= ST.COALS_MARK and t < lands:
			_heat(c, w, 0.08 + 0.92 * (t - ST.COALS_MARK) / (lands - ST.COALS_MARK), t, i)
		var age := t - lands
		if age < 0.0 or age >= burns + 1.2:
			continue
		_scorch(c, w, 1.0 - ST.smooth(burns, burns + 1.2, age), i)
		var live := 1.0 if age < 0.25 else (0.72 if age < burns - dies else 0.72 * (1.0 - ST.smooth(burns - dies, burns, age)))
		# (thick where it broke; small and torn round that, flung on the way it came)
		var on := (w - o).normalized()
		var n := 3 + int(_own(i, 31) * 2.0)
		for j in n:
			var off := Vector2.ZERO if j == 0 else (on.rotated((_own(i, j + 32) - 0.5) * 3.4) * (0.26 + 0.3 * _own(i, j + 36)))
			fires.append([w + off, live * (1.0 if j == 0 else 0.75) * clampf((age + 0.02) / (0.02 + 0.12 * j), 0.0, 1.0), age + 1.7 * _own(i, j + 40), i * 7 + j, [0.95, 0.6, 0.8, 0.5, 1.0, 0.45, 0.7][i] if j == 0 else 0.12 + 0.2 * _own(i, j + 44), _across(on)])
		# (what it throws up as it breaks)
		if age < 0.34:
			for j in 9:
				var a2 := j * 0.698 + _own(i, j)
				var far := (0.5 + 1.1 * _own(j, i)) * age * 4.0
				var q := Iso.to_screen(w.x + cos(a2) * far, w.y + sin(a2) * far) - Vector2(0, (150.0 + 90.0 * _own(i, j + 9)) * age * (1.0 - age / 0.34) + 1.0)
				var side := 5.0 if j % 3 == 0 else 3.0
				c.draw_rect(Rect2(q.round(), Vector2(side, side - 1.0)), Color("#ffe07c") if age < 0.14 else (Color("#fb7a1c") if age < 0.24 else Color("#8c1a1a")))
	_fires(c, fires)


static func _rake(c, p: Dictionary, t: float, k: int, o: Vector2) -> void:
	var burns: float = ST.RAKE_FIRE["burns"]
	var dies: float = ST.RAKE_FIRE["dies"]
	var a0: float = ST.RAKE_ARC[0]
	var a1: float = ST.RAKE_ARC[1]
	var since := t - ST.RAKE_HIT
	var fires: Array = []
	var nth := 0
	# (three rows of it, from the band's inner edge to its outer; the floor hot in every other place of them, so that each is seen)
	for row in 3:
		var r: float = lerpf(ST.RAKE_FIRE["r0"] + 0.45, ST.RAKE_FIRE["r1"] - 0.45, row / 2.0)
		var n := ceili(deg_to_rad(a1 - a0) * r / 1.0)
		for j in n:
			var way := lerpf(a0, a1, (j + 0.5) / n)
			var w: Vector2 = c._st_way(k, o, r + 0.16 * (_own(nth, 1) - 0.5), way + 3.0 * (_own(nth, 2) - 0.5))
			var passes: float = ST.rake_passes(way)
			nth += 1
			if not _open(c, p, nth, o, w):
				continue
			if since < passes:
				if t >= ST.RAKE_MARK and (row + j) % 2 == 0:
					_heat(c, w, clampf((t - ST.RAKE_MARK) / (ST.RAKE_HIT - ST.RAKE_MARK), 0.0, 1.0), t, nth)
				continue
			var age := since - passes
			if age > burns + 1.2:
				continue
			_scorch(c, w, 1.0 - ST.smooth(burns, burns + 1.2, age), nth, 0.8)
			# (a sheet of it stands up behind the blade, and is down again to a low burning in a third of a second)
			var live := 1.0 if age < 0.2 else lerpf(1.0, 0.55, clampf((age - 0.2) / 0.2, 0.0, 1.0))
			if age > burns - dies:
				live = 0.55 * (1.0 - ST.smooth(burns - dies, burns, age))
			# (it lies thickest along the middle of the band; leant the way the blade went; at its two edges rags)
			var drag: Vector2 = c._st_dir(k, way + 90.0)
			var thick: float = [0.12, 1.0, 0.35][row] * (0.5 + 0.7 * _own(nth, 51))
			# (and here and there it has not caught)
			if row != 1 and _own(nth, 58) < 0.25:
				continue
			fires.append([w, live, age + 2.0 * _own(nth, 52), nth * 3, thick, _across(drag)])
			if _own(nth, 53) < 0.62:
				var a := TAU * _own(nth, 54)
				fires.append([w + Vector2(cos(a), sin(a)) * (0.28 + 0.2 * _own(nth, 55)), live * 0.8, age + 2.0 * _own(nth, 56), nth * 3 + 1, 0.25 * _own(nth, 57), _across(drag)])
	_fires(c, fires)


static func _ring(c, p: Dictionary, t: float, k: int, o: Vector2) -> void:
	var r0: float = ST.RING["r0"]
	var r1: float = ST.RING["r1"]
	var deep: float = ST.RING["deep"]
	var since := t - ST.BURST_HIT
	var u := clampf((t - ST.BURST_MARK) / (ST.BURST_HIT - ST.BURST_MARK), 0.0, 1.0)
	var front: float = r0 + ST.RING["pace"] * maxf(0.0, since)
	# (the floor hot in the three great wedges his fire will take, spreading out from him; its three gaps left cold: the way through)
	var nth := 0
	var r := r0 + 0.2
	while r < r1 + 0.2:
		var n := roundi(TAU * r / 1.7)
		for j in n:
			nth += 1
			var way := (j + 0.5 * (nth % 2)) * 360.0 / n
			if ST.in_gap(way) or ST.in_gap(way + 24.0 / r) or ST.in_gap(way - 24.0 / r):
				continue
			var w: Vector2 = c._st_way(k, o, r, way)
			if t < ST.BURST_MARK or not _open(c, p, nth, o, w):
				continue
			if since < 0.0 or front < r:
				_heat(c, w, clampf(u * 1.7 - 0.7 * (r - r0) / (r1 - r0), 0.0, 1.0), t, nth)
			else:
				_scorch(c, w, (1.0 - ST.smooth(ST.RING["scorch"], ST.RING["scorch"] + 0.8, since - (r - r0) / ST.RING["pace"])), nth, 0.8)
		r += 1.2
	if since < 0.0 or front > r1 + deep:
		return
	# (a wall of it, two deep, torn, rolling)
	var fires: Array = []
	for deepness in 3:
		var at := front - deep * 0.42 * deepness
		if at < 0.6:
			continue
		var n2 := roundi(TAU * at / (0.62 + 0.16 * deepness))
		for j in n2:
			var way2 := j * 360.0 / n2 + 5.0 * _own(j, deepness)
			var w2: Vector2 = c._st_way(k, o, at + 0.22 * (_own(j, deepness + 5) - 0.5), way2)
			# (its way out to there open: asked by the way, two degrees, and by half a tile)
			if not ST.in_gap(way2) and _open(c, p, 1000 + int(way2 / 2.0) * 20 + int(at * 2.0), o, w2):
				fires.append([w2, [1.0, 0.8, 0.5][deepness] * (1.0 - 0.4 * ST.smooth(r1 - 1.2, r1 + deep, front)), since + 2.0 * _own(j, 61), j * 3 + deepness, ([0.75, 0.4, 0.1][deepness] as float) * (0.4 + 0.9 * _own(j, 62)), _across(w2 - o)])
	_fires(c, fires)


static func _blast(c, t: float, o: Vector2) -> void:
	var since := t - ST.DIES_HIT
	if since < 0.0:
		return
	var left := 1.0 - ST.smooth(ST.DIES_LONG, ST.DIES_LONG + 1.3, t)
	for i in 6:
		var a := i * TAU / 5.0
		_scorch(c, o + Vector2(cos(a), sin(a)) * (0.0 if i == 5 else 0.75) * clampf(since / 0.12, 0.0, 1.0), left, i)
	var front := ST.blast_at(since)
	var fires: Array = []
	if not is_nan(front):
		var n := roundi(TAU * front / 0.5)
		for j in n:
			fires.append([o + Vector2.from_angle(j * TAU / n + 0.2 * _own(j, 1)) * (front - 0.4 * _own(j, 2)), 1.0 - 0.6 * front / 3.5, since + _own(j, 5), j, 0.8 * _own(j, 3), _across(Vector2.from_angle(j * TAU / n))])
	# (what is left burning where he stood)
	for j in 7:
		var a2 := j * 2.4
		fires.append([o + Vector2(cos(a2), sin(a2)) * (0.25 + 0.75 * _own(j, 4)), 0.8 * (1.0 - ST.smooth(0.8, 2.2, since - 0.1 * j)), since + _own(j, 6), j + 40, 0.15 + 0.6 * _own(j, 7), 0.0])
	_fires(c, fires)


## (perils.gd _st_stands) His coals in the air, among the figures: each with a rag of its own fire behind it.
static func air(c, p: Dictionary) -> void:
	if c.stands == null:
		return
	_ready_up()
	var since: float = float(p["t"]) - ST.COALS_HIT
	var n := int(ST.COALS["n"])
	var pool: Array = p.get("fx_pool", [])
	p["fx_pool"] = pool
	if since < 0.0 or since > ST.coal_lands(n - 1):
		for s in pool:
			s.visible = false
		return
	while pool.size() < n * 3:
		var made: Sprite2D = c._film_sprite()
		made.texture = _tex
		pool.append(made)
	var o := Vector2(p["x"], p["y"])
	for i in n:
		for j in 3:
			var s: Sprite2D = pool[i * 3 + j]
			var then := since - j * 0.04
			s.visible = since <= ST.coal_lands(i) and then >= 0.0
			if not s.visible:
				continue
			var q: Vector3 = ST.coal_at(i, then, p["aim"])
			var w := ST.spot_of(p["frame"], o, q.x, q.y)
			var P: Array = _at["lump"][(int(since * 20.0) + i * 3) % 8] if j == 0 else _at["rag"][(j - 1) * 4 + (int(since * 24.0) + i) % 4]
			var scr := Iso.to_screen(w.x, w.y)
			s.region_rect = Rect2(P[0], P[1], P[2], P[3])
			s.position = Vector2(scr.x, (w.x + w.y) * 16.0 - j * 0.1)
			s.offset = Vector2(-float(P[4]), -float(P[5]) + scr.y - (w.x + w.y) * 16.0 - q.z * ST.TILE3 * 0.82)
			s.modulate.a = 1.0


## HIS FIRE'S LIGHT ON THE FLOOR, with his bars' shadow in it; it turns as he turns, breathes as he breathes, and roars as he winds up. A picture on the floor
## under everyone, laid once a frame he is shown.
static func gleam(m, list: String, _i: int) -> void:
	_ready_up()
	var s = m.get_node_or_null("StokerGleam")
	if s == null:
		s = Gleam.new()
		s.name = "StokerGleam"
		s.of = m
		if _add == null:
			_add = CanvasItemMaterial.new()
			_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		s.material = _add
		m.add_child(s)
		m.move_child(s, 0)
	s.list = list
	s.asked = Engine.get_process_frames()


class Gleam extends Node2D:
	var of
	var list := ""
	var asked := 0

	func _process(_dt: float) -> void:
		var m = of
		visible = is_instance_valid(m) and m._sprite != null and m._sprite.visible and Engine.get_process_frames() - asked < 3 and not (m.dead and m._anim_t > ST.DIES_HIT)
		if not visible:
			return
		position = m._sprite.position
		var lk = m.mgr.perils.look if m.mgr != null and m.mgr.perils != null else null
		var t: float = m._anim_t
		var k := 0.62 + 0.1 * sin(t / 2.4 * TAU)
		match list:
			"attack":
				k = 0.6 + 0.55 * ST.smooth(0.1, 0.38, t) - 0.5 * ST.smooth(ST.COALS_HIT, 3.0, t)
			"rake":
				k = 0.6 + 0.5 * ST.smooth(0.1, 0.42, t) - 0.45 * ST.smooth(1.5, 2.8, t)
			"burst":
				k = 0.6 + 0.8 * ST.smooth(0.3, 1.05, t) - 1.2 * ST.smooth(1.7, 2.3, t) + 0.35 * ST.smooth(2.6, 3.4, t)
			"die":
				k = 0.6 + 0.9 * ST.smooth(0.3, 1.45, t)
		k *= 1.0 + 0.05 * sin(Time.get_ticks_msec() * 0.021) * sin(Time.get_ticks_msec() * 0.013)
		var col: Color = Color(k, k, k, 1.0) * float(m._sprite.modulate.a)
		modulate = col
		# (and in the dark round him: his fire is his lamp)
		if lk != null and lk.has_method("spot") and m.cine == null:
			var at: Vector2 = m.position / 2.0
			var f: Vector2 = Iso.to_screen(m.face.x, m.face.y).normalized()
			lk.spot(at + Vector2(0, -34), 66.0, clampf(0.8 + 0.2 * k, 0.0, 1.0))
			lk.spot(at + f * 26.0, 44.0, clampf(0.75 * k, 0.0, 0.9))
		queue_redraw()

	func _draw() -> void:
		var side: int = of.art.side_of(of.face.x, of.face.y)[0]
		var open: bool = list == "burst" and of._anim_t > 0.95 and of._anim_t < 2.6
		StokerFx._pic(self, "gleam", side + (8 if open else 0), Vector2.ZERO)

	const StokerFx := preload("res://scripts/stoker_anew_fx.gd")
