## WHAT IS SEEN OF THE CHAINED ONE'S NEW FIGHT BUT HIMSELF (chained_fight.gd, whose numbers it reads; pictures of src/art/chained_fight_fx.ts, baked by
## tools/chained_fight_fx_bake.ts): the great chain from his collar to its post, hanging and lying as a chain does; the loose chain flung out in the sweep and wound
## round a column; the post, its hole, the stone torn out with it; the four columns; the fire baskets; the floor worn pale as far as he reaches; and the dark.
## One node for him, made as he is (begin), gone with him or his floor.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/chained_anew.gd")
const CoFx := preload("res://scripts/chained_anew_fx.gd")
const CO := preload("res://scripts/chained.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const DIR := "res://assets/fx/"
## (links' own length along a chain, tiles: the great one's, the loose one's; dots to a tile's height)
const GREAT := 0.35
const LOOSE := 0.22
const SWEEP := 0.29
const UP := 39.19
const N := 23

static var _d := {}
static var _sheets: Array = []
static var _ink: ShaderMaterial = null

var m
var h
var perils
var _spr := {}
var _used := {}
var _floor: Node2D
## (what lies flat in his hall; the furrows of his stone, fresh)
var _ground: Node2D
var _marks: Node2D
var _night: Node2D
var _glow: Node2D
var _t := 0.0
var _jerk := -9.0
var _tight := -9.0
var _roar := -9.0
var _dying := -1.0
var _from := Vector2.ZERO
## (the great chain: N points, where they are and were: tiles, tiles, dots up)
var _p: PackedVector3Array = []
var _q: PackedVector3Array = []
var _stone := Vector3.ZERO
var _stone_u := Vector3(0, 0, 1)
var _bits: Array = []


static func data() -> void:
	if _d.is_empty():
		_d = JSON.parse_string(FileAccess.get_file_as_string(DIR + "chainedfight.json"))
		for s in _d["sheets"]:
			_sheets.append(load(DIR + str(s)))
		_ink = Anew.ink(DIR + "chainedfight_ink.png")


func begin(who, brain) -> void:
	m = who
	h = brain
	perils = m.mgr.perils
	data()
	CoFx.data()
	perils.add_child(self)
	perils.co_fight = self
	_ground = Node2D.new()
	_ground.material = _ink
	_ground.draw.connect(_draw_ground)
	add_child(_ground)
	_marks = Node2D.new()
	_marks.material = _ink
	_marks.draw.connect(_draw_marks)
	add_child(_marks)
	_furnish()
	_floor = Node2D.new()
	_floor.material = _worn()
	_floor.draw.connect(_draw_floor)
	add_child(_floor)
	_night = Node2D.new()
	_night.material = _dark()
	_night.draw.connect(_draw_night)
	add_child(_night)
	_glow = Node2D.new()
	_glow.material = Glow.added()
	_glow.draw.connect(_draw_glow)
	add_child(_glow)
	tree_exiting.connect(_clear)


func _clear() -> void:
	for s in _spr.values():
		if is_instance_valid(s):
			s.queue_free()
	_spr.clear()


# --- pictures among the figures --------------------------------------------------------------------------------------------------------------------------

## Picture `i` of `film` at `at` on the floor, `high` dots over it, at that depth and `deeper` more; `old`: a film of chained_anew_fx.gd's.
func _put(key: String, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, a := 1.0, old := false) -> void:
	var d: Dictionary = CoFx._d if old else _d
	var f: Array = d["films"][film]
	if i < 0 or i >= int(f[1]) or a <= 0.01 or perils.stands == null:
		return
	var s = _spr.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		perils.stands.add_child(s)
		_spr[key] = s
	_used[key] = true
	s.material = CoFx._ink if old else _ink
	s.visible = true
	var q: Array = d["pics"][int(f[0]) + i]
	var scr := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.texture = (CoFx._sheets if old else _sheets)[int(q[0])]
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.position = Vector2(scr.x, y)
	s.offset = Vector2(float(q[5]), float(q[6]) + scr.y - y - high)
	var n: float = 1.0 - 0.42 * _dim
	s.self_modulate = Color(n, n, lerpf(1.0, 0.72, _dim), a)
	if film.begins_with("dust"):
		# (the dust of this floor, not of the Stoker's)
		s.self_modulate = Color(1.12 * n, 0.86 * n, 0.74 * n, a)


## A chain along points of the hall ([where on the floor, dots up] each): link after link, each a quarter turned from the last. `great`: the heavy one; `hot`: so many
## of its first links glow. `solid`: what stands and the chain is wound round: nearer or farther than its middle.
func _links(key: String, pts: Array, great: bool, hot := 0, deeper := 0.0, neck := false, sweep := false) -> void:
	var cum := [0.0]
	for i in range(1, pts.size()):
		var d: Vector2 = pts[i][0] - pts[i - 1][0]
		cum.append(cum[-1] + sqrt(d.length_squared() + pow((float(pts[i][1]) - float(pts[i - 1][1])) / UP, 2.0)))
	var n := clampi(roundi(cum[-1] / (GREAT if great else (SWEEP if sweep else LOOSE))), 1, 90)
	var i0 := 1
	for i in n:
		var ends: Array = []
		for s: float in [(i + 0.08) / n * cum[-1], (i + 0.92) / n * cum[-1]]:
			var j := i0
			while j < pts.size() - 1 and cum[j] < s:
				j += 1
			if ends.is_empty():
				i0 = j
			var k := clampf((s - cum[j - 1]) / maxf(1e-6, cum[j] - cum[j - 1]), 0.0, 1.0)
			ends.append([(pts[j - 1][0] as Vector2).lerp(pts[j][0], k), lerpf(pts[j - 1][1], pts[j][1], k)])
		var a: Array = ends[0]
		var b: Array = ends[1]
		var on := Iso.to_screen(b[0].x, b[0].y) - Iso.to_screen(a[0].x, a[0].y) + Vector2(0, -(float(b[1]) - float(a[1])))
		var w := posmod(roundi(on.angle() / PI * 24.0), 24)
		var film := ("ghot" if i < hot else "great") if great else ("sweep" if sweep else "loose")
		# (none beaten like the next: five of each, by its place in the chain)
		if not film.begins_with("ghot"):
			w += 24 * ((i * 7 + i / 3) % 5)
		var on_floor: Vector2 = (a[0] as Vector2).lerp(b[0], 0.5)
		var dp := deeper
		if neck and on_floor.distance_to(m.world) < 1.1:
			# (the ring is at the back of his neck: before him only when his back is to us)
			var f: Vector2 = h.snap(m.face)
			var lies: Vector2 = on_floor - m.world
			dp += (-0.1 if f.x + f.y > -0.3 else 0.15) - (lies.x + lies.y) * (1.0 if f.x + f.y > -0.3 or lies.x + lies.y < 0.0 else 0.0)
		_put("%s%d" % [key, i], film + ("a" if i % 2 == 0 else "b"), w, on_floor, (float(a[1]) + float(b[1])) * 0.5, dp)


# --- EACH FRAME --------------------------------------------------------------------------------------------------------------------------------------------

var _dim := 0.0
## (where the sweep's chain has just run: warm on the floor for a moment)
var _glints: Array = []


func jerked() -> void:
	_jerk = _t


func roared() -> void:
	_roar = _t


func dying() -> void:
	_dying = 0.0
	_from = m.face


func chipped(at: Vector2) -> void:
	for i in 10:
		_bits.append({"at": at, "v": Vector2(randf_range(-3, 3), randf_range(-3, 3)), "z": randf_range(20, 50), "u": randf_range(60, 170), "k": randi() % 4, "t": 0.0})


func _process(dt: float) -> void:
	if not is_instance_valid(m) or m.mgr == null or perils == null or not is_instance_valid(perils) or m.is_queued_for_deletion():
		queue_free()
		return
	_t += dt
	_used.clear()
	_dim = move_toward(_dim, 1.0 if h.dark > 0.0 else 0.0, dt * (5.0 if h.dark > 0.0 else 2.2))
	if _dying >= 0.0:
		_end(dt)
	_look(dt)
	_stands(dt)
	_dust()
	if not _hidden():
		_chain(dt)
		_loose()
		if h.signs != null and is_instance_valid(h.signs):
			h.signs.irons(self)
	for k in _spr:
		if not _used.has(k) and is_instance_valid(_spr[k]):
			_spr[k].visible = false
	_marks.queue_redraw()
	_floor.queue_redraw()
	_night.queue_redraw()
	_glow.queue_redraw()


## THE CAMERA WHILE HIS ARM IS UP (the winding of the sweep, the stone over his head): so far up that his hand is under his name, no farther than MOST; then back.
## As chained_anew_view.gd does it for the ball, but nothing smaller. Not while a scene has the camera.
const TALL := 268.0
const NAME := 58.0
const MOST := 135.0
var _up := 0.0
var _need := 0.0
func _look(dt: float) -> void:
	var hero = m.mgr.hero
	if hero == null or hero._cam == null:
		return
	if Cine._on != null and is_instance_valid(Cine._on):
		_up = 0.0
		return
	var act = h.act
	var his: bool = act != null and not m.dead and hero.alive and (str(act["id"]) == "sweep" and not act.has("drag") and float(act["t"]) < 1.7 or str(act["id"]) == "slam" and float(act["t"]) < 0.95)
	var was := _up
	_up = move_toward(_up, 1.0 if his else 0.0, dt / (0.35 if his else 0.6))
	if _up <= 0.0:
		if was > 0.0:
			hero.lean = Vector2.ZERO
		return
	if his:
		var half: float = m.get_viewport().get_visible_rect().size.y / 2.0
		_need = clampf(m.position.y - TALL - (hero.position.y - 24.0) + half - NAME, -MOST, 0.0)
	hero.lean = Vector2(0.0, _need * _up * _up * (3.0 - 2.0 * _up))


## (while his entrance has him his iron is his entrance's)
func _hidden() -> bool:
	return not is_instance_valid(m) or m.cine != null and is_instance_valid(m.cine)


func _stands(dt: float) -> void:
	for i in h.columns.size():
		var c: Dictionary = h.columns[i]
		var since: float = h._clock - float(c["since"])
		var shake := 1.6 * sin(_t * 70.0) * exp(-since * 9.0) if since < 0.6 else 0.0
		_put("col%d" % i, "column", 2 - int(c["hp"]), c["at"] + Vector2(shake, -shake) * 0.02)
	for i in h.baskets.size():
		var b: Dictionary = h.baskets[i]
		var at: Vector2 = b["at"]
		_put("bas%d" % i, "basket", 0, at)
		var r := _t - _roar
		if r >= 0.0 and r < 0.45 and _dim < 0.9:
			var side := Iso.to_screen(at.x, at.y).x - Iso.to_screen(m.world.x, m.world.y).x
			_put("fla%d" % i, "flameR" if side > 0.0 else "flameL", int(_t * 18.0 + i) % 3, at, 0.0, 0.05)
		elif b["lit"]:
			_put("fla%d" % i, "flame", int(_t * 11.0 + i * 3) % 8, at, 0.0, 0.05)
	if h.fell < 0.0:
		var j := exp(-(_t - _jerk) * 7.0) if _t > _jerk else 0.0
		var up := 0.0
		if h.act != null and str(h.act["id"]) == "tear":
			# (three jerks: at each it comes up a hand's breadth out of the floor and half of it back)
			var t: float = h.act["t"]
			for q in [0.5, 0.9, 1.4]:
				if t > q:
					up += 4.0 + 7.0 * exp(-(t - q) * 9.0)
				if t > q and t - q < 0.05 and _jerk < _t - 0.2:
					_jerk = _t
					m.mgr.hero.kick(3.0)
					for i in 4:
						_puffs.append({"at": h.post + Vector2.from_angle(i * 1.6 + q) * 0.8, "t": _t, "k": i % 2})
					for i in 3:
						_bits.append({"at": h.post + Vector2.from_angle(i * 2.1 + q * 5.0) * 0.7, "v": Vector2.from_angle(i * 2.1 + q * 5.0) * 1.2, "z": 4.0, "u": 90.0 + 40.0 * i, "k": i % 4, "t": 0.0})
		_put("post", "post", 0, h.post + h.given_way * 0.3 * j * sin(_t * 50.0), up)
	for i in _things.size():
		_put("thing%d" % i, _things[i]["film"], 0, _things[i]["at"])
	if not _wall.is_empty():
		_put("wall", _wall["film"], 0, _wall["at"], 0.0, 0.1)
	for b in _bits:
		b["t"] = float(b["t"]) + dt
		b["at"] = (b["at"] as Vector2) + (b["v"] as Vector2) * dt * (1.0 if float(b["z"]) > 0.0 else 0.0)
		b["u"] = float(b["u"]) - 520.0 * dt
		b["z"] = maxf(0.0, float(b["z"]) + float(b["u"]) * dt)
	for i in _bits.size():
		var b: Dictionary = _bits[i]
		_put("bit%d" % i, "chunk%d" % (int(b["k"]) % 3), posmod(int(minf(float(b["t"]), 0.7) * 16.0) + i, 8), b["at"], b["z"], 0.0, clampf((2.4 - float(b["t"])) / 0.4, 0.0, 1.0))
	_bits = _bits.filter(func(b): return float(b["t"]) < 2.4)


# --- HIS HALL ----------------------------------------------------------------------------------------------------------------------------------------------

## THE CELL OF SOMEBODY CHAINED UP FOR YEARS (src/art/chained_fight_hall.ts), all of it by the walls, behind the columns or overhead: [film, where from the pit's middle in
## shares of its half, whether one walks round it].
const THINGS := [
	["dead0", Vector2(-0.9, -0.42), true], ["dead1", Vector2(0.46, -0.9), true], ["dead2", Vector2(-0.9, 0.8), true], ["derrick1", Vector2(-0.52, -0.88), true],
	["derrick0", Vector2(-0.88, 0.3), true], ["heap0", Vector2(-0.78, -0.8), true], ["heap1", Vector2(0.88, -0.78), true], ["bones0", Vector2(0.18, -0.86), false],
	["bones1", Vector2(-0.84, 0.02), false], ["heap1", Vector2(0.86, 0.5), true], ["bones1", Vector2(0.3, 0.88), false], ["dead2", Vector2(0.84, -0.4), true],
]
var _things: Array = []
var _wall := {}


func _furnish() -> void:
	var map = m.mgr.map
	# (every way in and out)
	var ways: Array = [h.gate(m)]
	var come := Vector2.INF
	for d in map.doors:
		var p := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
		if p.distance_to(h.mid) < h.half.length() + 3.0:
			ways.append(p)
			if str(d["kind"]) == "bossgate":
				come = p
	var clear := func(at: Vector2, far: float) -> bool: return ways.all(func(p): return at.distance_to(p) > far)
	for q in THINGS:
		var at: Vector2 = h.mid + Vector2(q[1].x * h.half.x, q[1].y * h.half.y)
		# (not in the way in or out, not where a column or a fire is, not into a wall or what stands there already)
		if not clear.call(at, 3.8) or h.baskets.any(func(b): return at.distance_to(b["at"]) < 1.5) or not map.walkable(int(at.x), int(at.y)):
			continue
		_things.append({"film": q[0], "at": at})
		if q[2]:
			map.walk[int(at.y) * map.w + int(at.x)] = 0
	# (the guards' balcony high on a back wall, away from both gates; the wall the way in is not in is whole to its top)
	var ne: float = h.mid.y - h.half.y
	var nw: float = h.mid.x - h.half.x
	var tries: Array = []
	for u in [0.1, 0.5, -0.45]:
		tries.append(["balcony1", Vector2(h.mid.x + u * h.half.x, ne)])
	for u in [-0.12, 0.42, -0.5]:
		tries.insert(tries.size() if absf(come.y - ne) > 2.0 else 0, ["balcony0", Vector2(nw, h.mid.y + u * h.half.y)])
	for q in tries:
		if clear.call(q[1], 5.0):
			_wall = {"film": q[0], "at": q[1]}
			break
	_ground.queue_redraw()


## What lies flat, under all: THE ROUND HE HAS WORN, his straw, the drain.
func _draw_ground() -> void:
	_lay_flat("round", h.mid)
	_lay_flat("drain", h.mid + Vector2(-2.9, 1.5))
	_lay_flat("straw", h.mid + Vector2(-1.7, -2.3))


func _lay_flat(film: String, at: Vector2) -> void:
	var q: Array = _d["pics"][int(_d["films"][film][0])]
	var o := Iso.to_screen(at.x, at.y)
	_ground.draw_texture_rect_region(_sheets[int(q[0])], Rect2(o + Vector2(q[5], q[6]), Vector2(q[3], q[4])), Rect2(q[1], q[2], q[3], q[4]))


## A FURROW where the stone has just been dragged: broken, deep in the middle, its near lip in the light, chips along it; it silts up in FRESH seconds.
const FRESH := 11.0
var _furrow: Array = []
func _draw_marks() -> void:
	# (once he dies the floor stays as he left it)
	var now := _t - maxf(0.0, _dying)
	_furrow = _furrow.filter(func(q): return now - float(q["t"]) < FRESH)
	for i in _furrow.size():
		var q: Dictionary = _furrow[i]
		var d := Iso.to_screen(q["b"].x, q["b"].y) - Iso.to_screen(q["a"].x, q["a"].y)
		_pic(_marks, "furrow%d" % (int(q["k"]) % 3), posmod(roundi(d.angle() / PI * 16.0), 16), q["b"], clampf((FRESH - (now - float(q["t"]))) / 3.0, 0.0, 1.0))
	if h.fell >= 0.0 and h.post != Vector2.INF:
		_pic(_marks, "hole", 0, h.post)
	_craters = _craters.filter(func(q): return now - float(q["t"]) < FRESH)
	for q in _craters:
		_pic(_marks, "crater%d" % int(q["k"]), 0, q["at"], clampf((FRESH - (now - float(q["t"]))) / 2.0, 0.0, 1.0))


## Where he or his stone has broken the floor (perils.gd co_ring comes here in his new fight).
var _craters: Array = []
func crater(at: Vector2, great: bool) -> void:
	_craters.append({"at": at, "t": _t, "k": 0 if great else 1})
	if _craters.size() > 5:
		_craters.pop_front()


func _pic(on: Node2D, film: String, i: int, at: Vector2, a := 1.0) -> void:
	var q: Array = _d["pics"][int(_d["films"][film][0]) + i]
	var o := Iso.to_screen(at.x, at.y).round()
	on.draw_texture_rect_region(_sheets[int(q[0])], Rect2(o + Vector2(q[5], q[6]), Vector2(q[3], q[4])), Rect2(q[1], q[2], q[3], q[4]), Color(1, 1, 1, a))


var _puffs: Array = []
func _dust() -> void:
	_puffs = _puffs.filter(func(q): return _t - float(q["t"]) < 0.8)
	for i in _puffs.size():
		var q: Dictionary = _puffs[i]
		_put("pf%d" % i, "dust%d" % int(q["k"]), int((_t - float(q["t"])) * 17.0), q["at"], 0.0, 0.05, float(q.get("a", 0.75)), true)
	# (his chain gone tight at once: links of it thrown, of its own iron: perils.gd co_snap)
	for p in perils.list:
		if p["kind"] != "co_snap":
			continue
		var t: float = p["t"]
		for i in 9:
			var a := (i + 0.7 * CoFx._hash(i, 1)) / 9.0 * TAU
			var up := 150.0 + 190.0 * CoFx._hash(i, 3)
			var q := minf(t, 2.0 * up / 700.0 + 0.12)
			_put("sn%d" % i, "loose" + ("a" if i % 2 else "b"), posmod(floori(q * (20.0 + 30.0 * CoFx._hash(i, 5))) + i * 5, 24) + 24 * (i % 5), Vector2(p["x"], p["y"]) + Vector2.from_angle(a) * (2.2 + 3.2 * CoFx._hash(i, 2)) * q, maxf(1.5, 58.0 + up * q - 350.0 * q * q) * 0.8, 0.0, clampf((1.5 - t) / 0.35, 0.0, 1.0))


# --- THE CHAINS ----------------------------------------------------------------------------------------------------------------------------------------------

## THE GREAT CHAIN. Fast to the post, or to the stone he has.
func _chain(dt: float) -> void:
	if _dying > 0.5:
		# (what holds him at the last is in his pictures; the stone lies where it lay)
		if h.fell >= 0.0 and not _lay.is_empty():
			_put("stone", _lay[0], _lay[1], Vector2(_stone.x, _stone.y), REST)
		return
	var neck: Array = h.held_at(m, 0)
	var a := Vector3(neck[0].x, neck[0].y, float(neck[1]) * 2.0)
	if h.fell >= 0.0:
		_laden(a, dt)
		return
	var p: Vector2 = h.post
	var hot := clampi(roundi(5.0 * (1.0 - (_t - _jerk) / 0.7)), 0, 4)
	if absf(h.wound) > PI * 0.7:
		_wound(a, p, hot)
		return
	var w: Vector2 = (neck[0] - p)
	w = w.normalized() if w.length() > 0.05 else Vector2(1, 0)
	var z := Vector3(p.x + w.x * 0.42, p.y + w.y * 0.42, 66.0)
	var off := Vector2(a.x - z.x, a.y - z.y).length()
	# (the nearer he is, the more of it lies at the post's foot)
	var foot := Vector3(p.x + w.x * 0.66, p.y + w.y * 0.66, 66.0)
	var heap := _coil(foot, m.world, float(h.CHAIN[mini(h.form, 1)]) + 0.7 - off) if _t - _jerk > 1.2 else []
	if not heap.is_empty():
		_links("c", heap, true)
		z = Vector3(heap[-1][0].x, heap[-1][0].y, 6.0)
	_hang(a, z, maxf((2.4 if not heap.is_empty() else float(h.CHAIN[mini(h.form, 1)]) + 0.9), Vector2(a.x - z.x, a.y - z.y).length() + 0.05), dt)
	if _jerk > _tight + 0.3 and not _p.is_empty():
		# (gone straight at once: the dust of years jumps off it, all along)
		_tight = _jerk
		for i in 6:
			var q := _p[3 + i * 3]
			_puffs.append({"at": Vector2(q.x, q.y), "t": _t, "k": i % 2, "a": 0.6})
	_links("g", _pts(), true, hot, 0.0, true)


func _pts() -> Array:
	var o: Array = []
	for q in _p:
		o.append([Vector2(q.x, q.y), q.z])
	return o


## A chain `long` tiles long between two places, falling, lying on the floor, dragged.
func _hang(a: Vector3, z: Vector3, long: float, dt: float) -> void:
	if _p.size() != N:
		_p.resize(N)
		_q.resize(N)
		for i in N:
			_p[i] = a.lerp(z, float(i) / (N - 1))
			_q[i] = _p[i]
	var seg := long / (N - 1)
	var k := minf(dt, 0.034)
	for i in range(1, N - 1):
		var was := _p[i]
		var v := (_p[i] - _q[i]) * 0.93
		if was.z <= 5.0:
			v.x *= 0.55
			v.y *= 0.55
		v = v.limit_length(40.0)
		_p[i] = was + Vector3(clampf(v.x, -0.6, 0.6), clampf(v.y, -0.6, 0.6), clampf(v.z, -22.0, 22.0) - 1500.0 * k * k)
		_q[i] = was
	_p[0] = a
	_p[N - 1] = z
	for _r in 9:
		for i in N - 1:
			var d := _p[i + 1] - _p[i]
			var l := sqrt(d.x * d.x + d.y * d.y + d.z * d.z / (UP * UP))
			if l < 1e-5:
				continue
			var off := d * ((l - seg) / l) * (0.5 if i > 0 and i < N - 2 else 1.0)
			if l < seg:
				off *= 0.25
			if i > 0:
				_p[i] += off
			if i < N - 2:
				_p[i + 1] -= off
		for i in range(1, N - 1):
			if _p[i].z < 5.0:
				_p[i].z = 5.0


## What of a chain is over lies in coils on the stones: from `ring` down, round and round beside it, none of its rounds as wide as the last, and out toward `to`; `over`: tiles of it.
func _coil(ring: Vector3, to: Vector2, over_: float) -> Array:
	var turns := clampf(over_ / 2.0, 0.0, 1.9)
	if turns < 0.25:
		return []
	var way := (to - Vector2(ring.x, ring.y)).normalized()
	# (toward us, where it is seen, not under his feet)
	var c := Vector2(ring.x, ring.y) + way * 0.3 + Vector2(0.62, 0.62)
	var g := (Vector2(ring.x, ring.y) - c).angle()
	var pts: Array = [[Vector2(ring.x, ring.y), ring.z]]
	var n := maxi(6, roundi(turns * 14.0))
	for i in n + 1:
		var u := float(i) / n
		var a := g + u * turns * TAU
		var q := lerpf(0.56, 0.32, u) * (1.0 + 0.16 * sin(a * 3.0 + 1.0))
		pts.append([c + Vector2.from_angle(a) * q + way * 0.2 * u, 4.0 + 3.0 * u])
	return pts


## Wound round the post: from his neck to its side, and round and round it down to the floor.
func _wound(a: Vector3, p: Vector2, hot: int) -> void:
	var s := signf(h.wound)
	var turns := (absf(h.wound) - PI * 0.4) / TAU
	var from := (Vector2(a.x, a.y) - p).angle() - s * 0.9
	var pts: Array = [[Vector2(a.x, a.y), a.z]]
	var r := 0.72
	var n := maxi(3, roundi(turns * 12.0))
	for i in n + 1:
		var u := float(i) / n
		var g := from - s * u * turns * TAU
		pts.append([p + Vector2.from_angle(g) * r, lerpf(52.0, 12.0, u)])
	_links("g", pts, true, hot, 0.0)
	_p.resize(0)


## THE STONE. It lies on the floor and nowhere else, but while he has it in the air with all he is: the chain comes tight first; it scrapes, and leaves a furrow; it goes up slowly
## and comes down fast; and where it falls it stays, till he pulls again. Between his blows it comes behind him over the floor, a jerk to each step.
const REST := 13.0
const ROPE := 2.7
var _was_low := true
var _step := 0.0
var _lay: Array = []
func _laden(neck: Vector3, dt: float) -> void:
	var fists: Array = h.held_at(m, 2)
	var back: Array = h.held_at(m, 3)
	var f: Vector2 = h.snap(m.face)
	var fist := Vector3(fists[0].x, fists[0].y, float(fists[1]) * 2.0)
	var on := 0.25 if f.x + f.y < 0.3 else -0.1
	var over := Vector3(back[0].x + f.x * on + f.y * 0.28, back[0].y + f.y * on - f.x * 0.28, float(back[1]) * 2.0 + (16.0 if f.x + f.y < 0.3 else -8.0))
	var act = h.act
	var id := str(act["id"]) if act != null else ""
	var me := m.world as Vector2
	if _stone == Vector3.ZERO:
		_stone = Vector3(h.post.x, h.post.y, REST)
		_stone_u = Vector3(f.x, f.y, 0.5)
	var was := _stone
	var lies := Vector2(_stone.x, _stone.y)
	var at := Vector3(lies.x, lies.y, REST)
	# (0: slack; 1: tight; who holds it: his shoulder, or both his fists)
	var tight := 0.0
	var by := over
	if id == "tear":
		var t: float = act["t"]
		at = Vector3(h.post.x, h.post.y, REST)
		if t > 1.5:
			# (it comes: out in one lurch, over the edge of its own hole, and lies)
			var k := clampf((t - 1.5) / 0.42, 0.0, 1.0)
			var to: Vector2 = h.post + ((me - h.post).normalized() if me.distance_to(h.post) > 0.1 else f) * 1.25
			lies = h.post.lerp(to, 1.0 - (1.0 - k) * (1.0 - k))
			at = Vector3(lies.x, lies.y, REST + 62.0 * k * (1.0 - k))
		tight = 1.0 if t > 0.3 and t < 1.75 else 0.0
		_stone = at
	elif id == "slam":
		var t: float = act["t"]
		var to: Vector2 = act["at"]
		by = fist
		if t < 0.56:
			# (tight at 0.2; then it grates up to his heels)
			tight = clampf((t - 0.1) / 0.1, 0.0, 1.0)
			var heel := me - f * 1.25
			var k := smoothstep(0.26, 0.56, t)
			if not act.has("lay"):
				act["lay"] = lies
			lies = (act["lay"] as Vector2).lerp(heel, k)
			_stone = Vector3(lies.x, lies.y, REST)
		elif t < 0.84:
			# (off the floor, slowly, he coming up under it)
			tight = 1.0
			var k := (t - 0.56) / 0.28
			var g := lerpf(PI, 1.95, k * k * (3.0 - 2.0 * k))
			_stone = Vector3(me.x + f.x * cos(g) * lerpf(1.25, 0.9, k), me.y + f.y * cos(g) * lerpf(1.25, 0.9, k), REST + 200.0 * pow(k, 1.7))
		elif t < 0.98:
			tight = 1.0
			var k := (t - 0.84) / 0.14
			var g := lerpf(1.95, 0.0, k * k)
			var r := lerpf(0.9, me.distance_to(to), k * k)
			_stone = Vector3(me.x + f.x * r * absf(cos(g)) * (1.0 if g < PI / 2.0 else -1.0), me.y + f.y * r * absf(cos(g)) * (1.0 if g < PI / 2.0 else -1.0), REST + 200.0 * (1.0 - k * k * k) + 30.0 * sin(k * PI))
		else:
			_stone = Vector3(to.x, to.y, REST)
			tight = 1.0 if t < 1.7 else 0.0
	elif id == "towed":
		by = fist
		tight = 1.0 if float(act["t"]) > 0.16 else 0.0
		var way := Vector2.from_angle(float(act["a"]))
		if act["clip"] == "towed":
			var out: float = float(act.get("r", 4.0))
			# (it grates round the first half turn, and is off the floor after it, never high)
			var done: float = float(act.get("done", 0.0))
			var up := smoothstep(PI * 0.5, PI * 1.6, done)
			_stone = Vector3(me.x + way.x * out, me.y + way.y * out, REST + 26.0 * up + 9.0 * up * sin(done * 2.0))
		else:
			if not act.has("lay"):
				act["lay"] = lies
			var k := smoothstep(0.3, 0.8, float(act["t"]))
			lies = (act["lay"] as Vector2).lerp(me + way * 4.0, k)
			_stone = Vector3(lies.x, lies.y, REST)
	else:
		# (it lies; and comes after him when the chain is out, a jerk to each step)
		var off := me - lies
		if off.length() > ROPE and _dying < 0.0:
			tight = 1.0
			_step += dt
			var pull := clampf((off.length() - ROPE) * 5.0, 0.0, 5.5) * (1.7 if fmod(_step, 0.42) < 0.2 else 0.25)
			lies += off.normalized() * pull * dt
		elif off.length() > ROPE - 0.35:
			tight = 0.8
		_stone = Vector3(lies.x, lies.y, maxf(REST, _stone.z - 420.0 * dt))
	var low := _stone.z < REST + 3.0
	var went := Vector2(_stone.x - was.x, _stone.y - was.y)
	if low and went.length() > 0.004:
		_scrape(Vector2(was.x, was.y), Vector2(_stone.x, _stone.y))
	if low and not _was_low:
		_landed()
	_was_low = low
	# (its ring to whoever pulls; lying slack, on its side, the ring where the chain left it)
	var to_him := Vector3(by.x - _stone.x, by.y - _stone.y, 0.0)
	var u := Vector3(to_him.x, to_him.y, 0.0).normalized() * (1.0 if tight > 0.5 else 0.0) + Vector3(0, 0, 0.25 if low else 0.7)
	if tight > 0.5 or not low:
		_stone_u = _stone_u.lerp(u, 1.0 - exp(-26.0 * dt))
	else:
		_stone_u.z = lerpf(_stone_u.z, 0.3, 1.0 - exp(-8.0 * dt))
	var ang := Vector2(_stone_u.x, _stone_u.y)
	var el := rad_to_deg(atan2(_stone_u.z, ang.length()))
	var row := 2 if el > 62.0 else (1 if el > 25.0 else 0)
	var az := posmod(roundi(ang.angle() / TAU * 8.0), 8)
	var jolt := 1.0 if low and went.length() > 0.004 and int(_t * 30.0) % 2 else 0.0
	_lay = ["stone%d" % h.stone, az + (8 * row if h.stone > 0 else 0)]
	_put("stone", "stone%d" % h.stone, az + (8 * row if h.stone > 0 else 0), Vector2(_stone.x, _stone.y), _stone.z + jolt * 2.0, -0.6 if id == "slam" and not low and float(act["t"]) < 0.9 and f.x + f.y > -0.4 else 0.0)
	var ring := _stone + _stone_u.normalized() * Vector3(0.55, 0.55, 30.0) * (1.0 if h.stone > 0 else 0.3)
	ring.z = maxf(ring.z, 7.0)
	# (the chain: straight as he hauls; else it hangs from him, and what is over lies on the stones)
	var gap := Vector2(ring.x - by.x, ring.y - by.y).length()
	var long := sqrt(gap * gap + pow((ring.z - by.z) / UP, 2.0))
	if tight > 0.5:
		_p.resize(0)
		_links("g", [[Vector2(ring.x, ring.y), ring.z], [Vector2(by.x, by.y), by.z]], true, 0, 0.05, by == over)
		if tight > 0.5 and _slack:
			for i in 5:
				var q := ring.lerp(by, 0.15 + 0.17 * i)
				_puffs.append({"at": Vector2(q.x, q.y), "t": _t, "k": i % 2, "a": 0.55})
		_slack = false
	else:
		var heap := _coil(ring, me, ROPE + 0.9 - gap)
		if not heap.is_empty():
			_links("c", heap, true, 0, 0.0)
			ring = Vector3(heap[-1][0].x, heap[-1][0].y, 6.0)
			long = sqrt(Vector2(ring.x - by.x, ring.y - by.y).length_squared() + pow((ring.z - by.z) / UP, 2.0))
		_hang(by, ring, long + 0.45, dt)
		# (from his shoulder down his BACK: seen from the front he is before it)
		_links("g", _pts(), true, 0, 0.02, true)
		_slack = true
	if by == fist:
		var mid := fist.lerp(neck, 0.5) - Vector3(0, 0, 26.0)
		_links("n", [[Vector2(fist.x, fist.y), fist.z], [Vector2(mid.x, mid.y), maxf(6.0, mid.z)], [Vector2(neck.x, neck.y), neck.z]], true, 0, 0.05, true)


var _slack := true
var _since_mark := Vector2.INF
var _nth := 0
## Dragged over the floor: a furrow, dust off it, a chip now and then.
func _scrape(from: Vector2, to: Vector2) -> void:
	if _since_mark == Vector2.INF or _since_mark.distance_to(from) > 1.2:
		_since_mark = from
	# (mark to mark without a gap, however fast it goes)
	while _since_mark.distance_to(to) >= 0.2:
		var on := _since_mark.move_toward(to, 0.2)
		_nth += 1
		_furrow.append({"a": _since_mark, "b": on, "t": _t, "k": _nth})
		_since_mark = on
		if _nth % 2:
			_puffs.append({"at": on, "t": _t, "k": _nth % 4 / 2, "a": 0.6})
		if _nth % 4 == 0:
			_bits.append({"at": on, "v": Vector2(randf_range(-1.6, 1.6), randf_range(-1.6, 1.6)), "z": 3.0, "u": randf_range(60, 120), "k": 2 + _nth % 2, "t": 0.0})
	while _furrow.size() > 170:
		_furrow.pop_front()
	while _puffs.size() > 40:
		_puffs.pop_front()


## Come down: the floor's slabs hop round it, dust goes out along the ground.
func _landed() -> void:
	var at := Vector2(_stone.x, _stone.y)
	crater(at, true)
	_since_mark = Vector2.INF
	for i in 9:
		var a := i / 9.0 * TAU + 0.3 * CoFx._hash(i, 5)
		_bits.append({"at": at + Vector2.from_angle(a) * 1.1, "v": Vector2.from_angle(a) * (0.7 + CoFx._hash(i, 6)), "z": 2.0, "u": 90.0 + 90.0 * CoFx._hash(i, 7), "k": i % 4, "t": 0.0})
	for i in 8:
		_puffs.append({"at": at + Vector2.from_angle(i / 8.0 * TAU) * 1.5, "t": _t, "k": i % 2, "a": 0.8})


## THE LOOSE CHAIN of his wrist where it is not in his pictures: over his head, out over the hall, round a column.
func _loose() -> void:
	var act = h.act
	if act == null:
		return
	var id := str(act["id"])
	var cuff: Array = h.held_at(m, 1)
	var o: Vector2 = cuff[0]
	var up: float = float(cuff[1]) * 2.0
	if id == "sweep" and act["clip"] == "wind":
		var t: float = act["t"]
		if t < 0.16:
			return
		# (twice over his head, longer with each turn)
		var s: float = act["s"]
		var r := lerpf(0.8, 2.9, smoothstep(0.16, 1.05, t))
		var g: float = m.face.angle() + s * (t - 0.16) * 14.5
		var pts: Array = []
		for i in 9:
			var u := i / 8.0
			pts.append([o + Vector2.from_angle(g - s * u * 0.9) * r * u, up + 10.0 * u - 6.0 * u * u])
		_links("l", pts, false, 0, 0.03, false, true)
		_put("lh", "hook", posmod(roundi((g - s * 0.2) / TAU * 32.0), 32), pts[8][0], pts[8][1], 0.03)
		return
	if id == "sweep" and act.has("now"):
		var g: float = act["now"]
		var s: float = act["s"]
		var way := Vector2.from_angle(g)
		var far := wall_from(m.world, way)
		var r := maxf(1.2, far * float(act.get("out", 1.0)))
		if act.has("drag") and m.mgr.hero != null:
			r = maxf(0.8, m.world.distance_to(m.mgr.hero.world) - 0.1)
		if float(act["t"]) > float(h.SWEEP["wind"]) + float(h.SWEEP["round"]) + 0.12:
			return
		var pts: Array = []
		var n := 22
		for i in n + 1:
			var u := float(i) / n
			# (it lags behind its own hand, the further out the more, and runs flat)
			var b := 0.0 if act.has("drag") else -s * 0.34 * u * u
			var z := lerpf(up, 14.0, minf(1.0, u * 3.2)) + (3.0 * sin(u * 30.0 - _t * 46.0) if not act.has("drag") else 0.0)
			pts.append([o.lerp(m.world, minf(1.0, u * 2.0)) + Vector2.from_angle(g + b) * r * u, z])
		_links("l", pts, false, 0, 0.0, false, true)
		_put("lh", "hook", posmod(roundi((g - s * 0.4) / TAU * 32.0), 32), pts[n][0], pts[n][1], 0.03)
		if not act.has("drag"):
			# (it strikes sparks all along where it runs over the stones, and they stay a moment behind it)
			for i in 9:
				var u := 0.3 + 0.0875 * i
				var c: Array = pts[clampi(roundi((u + 0.03 * CoFx._hash(int(_t * 12.0), i)) * n), 0, n)]
				_put("sq%d" % i, "sparks%d" % (i % 2), int(_t * 26.0 + i * 3) % 7, c[0], 0.0, 0.12, 1.0, true)
				_glints.append([c[0] - Vector2.from_angle(g + s * PI / 2.0) * 0.15, _t])
			for i in 4:
				var u := 0.4 + 0.2 * i
				var q: Array = pts[roundi(u * n)]
				_put("sp%d" % i, "sparks%d" % (i % 2), int(_t * 24.0 + i * 3) % 7, q[0], 0.0, 0.1, 1.0, true)
				_put("du%d" % i, "dust%d" % (i % 2), 3 + int(_t * 20.0 + i * 2) % 5, q[0] - Vector2.from_angle(g + s * 1.3) * 0.5, 0.0, -0.1, 0.4, true)
		return
	if id == "caught" and act.has("col"):
		var c: Vector2 = act["col"]["at"]
		var pull := 2.0 * sin(float(act["t"]) * 15.0)
		var g: float = (o - c).angle() + 1.0
		var pts: Array = [[o, up]]
		for i in 27:
			pts.append([c + Vector2.from_angle(g - i * TAU / 10.0) * 0.4, 50.0 - i * 1.1 + pull * 0.4])
		_links("l", pts, false, 0, 0.0)


func wall_from(at: Vector2, way: Vector2) -> float:
	var r := 1.0
	while r < 15.0 and m.mgr.map.tile(floori(at.x + way.x * r), floori(at.y + way.y * r)) == 1:
		r += 0.4
	return r


# --- HIS END -----------------------------------------------------------------------------------------------------------------------------------------------

## He turns to the gate, side by side; goes two steps to it; what follows is in his pictures.
const TURN := 0.7
func _end(dt: float) -> void:
	_dying += dt
	var g: Vector2 = h.gate(m) - m.world
	var a0 := _from.angle()
	var k := clampf((_dying - 0.1) / 0.6, 0.0, 1.0)
	m.face = Vector2.from_angle(a0 + wrapf(g.angle() - a0, -PI, PI) * k)
	if k >= 1.0 and m._list != "die":
		m._set_list("die", true)
	if _dying > TURN + 0.9 and _dying < TURN + 2.4:
		var p: Vector2 = m.world + g.normalized() * 1.05 * dt
		if g.length() > 2.0 and m.mgr.clear(p.x, p.y, 0.35):
			m.world = p
	if _dying < 7.0:
		m._place()


# --- THE FLOOR ----------------------------------------------------------------------------------------------------------------------------------------------

## THE WORN CIRCLE: slab by slab, each paler the oftener he has trodden it; scored by his links. Added to the floor, so its own joints and shade stay.
static func _worn() -> ShaderMaterial:
	var s := Shader.new()
	s.code = """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec2 post;
uniform float r = 5.8;
uniform float k = 1.0;
varying vec2 w;
void vertex() { vec2 q = VERTEX; w = vec2(q.x / 32.0 + q.y / 16.0, q.y / 16.0 - q.x / 32.0) * 0.5; }
float hash(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	float row = floor(w.y * 2.0);
	vec2 c = vec2(floor(w.x + 0.5 * mod(row, 2.0)), row);
	vec2 mid = vec2(c.x + 0.5 - 0.5 * mod(row, 2.0), (row + 0.5) * 0.5);
	float d = distance(mid, post);
	float b = clamp(1.15 - abs(d - r + 0.65) / 0.8 + (hash(c + 7.0) - 0.5) * 0.8, 0.0, 1.0) * step(distance(w, post), r + 0.12);
	b = ceil(b * 3.0) / 3.0;
	vec2 f = vec2(fract(w.x + 0.5 * mod(row, 2.0)), fract(w.y * 2.0));
	b *= (step(0.03, f.x) * step(0.07, f.y)) * 0.8 + 0.2;
	b *= 0.85 + 0.15 * hash(w * 32.0);
	COLOR = vec4(vec3(0.12, 0.10, 0.075) * b * k, 1.0);
}
"""
	var q := ShaderMaterial.new()
	q.shader = s
	return q


var _worn_k := 0.0
var _worn_r := 5.8


func _draw_floor() -> void:
	_worn_k = move_toward(_worn_k, 0.0 if h.form == 2 or h.fell >= 0.0 or _hidden() else 1.0, 0.02)
	_worn_r = lerpf(_worn_r, h.reach(), 0.04)
	if _worn_k <= 0.0 or h.post == Vector2.INF:
		return
	var o := Iso.to_screen(h.post.x, h.post.y)
	_floor.material.set_shader_parameter("post", h.post)
	_floor.material.set_shader_parameter("r", _worn_r)
	_floor.material.set_shader_parameter("k", _worn_k)
	var s := Vector2(_worn_r + 0.6, (_worn_r + 0.6) / 2.0) * 45.26
	_floor.draw_rect(Rect2(o - s, s * 2.0), Color.WHITE)


## THE DARK, laid over the floor and under who stands on it, and the lights left in it; the hole the post has left; the stone's own shadow.
static func _dark() -> ShaderMaterial:
	var s := Shader.new()
	s.code = """
shader_type canvas_item;
render_mode blend_mul, unshaded;
uniform vec4 lamps[4];
uniform vec4 tints[4];
uniform float k = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float hash(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	if (COLOR.a < 0.99) { COLOR = vec4(mix(vec3(1.0), vec3(0.42, 0.38, 0.5), COLOR.r), 1.0); }
	else {
		vec3 l = vec3(0.17, 0.18, 0.34);
		for (int i = 0; i < 4; i++) {
			if (lamps[i].z <= 0.0) { continue; }
			vec2 d = (at - lamps[i].xy) / lamps[i].z;
			float q = length(vec2(d.x, d.y * 1.8)) + 0.10 * (hash(at / vec2(5.0, 3.0)) - 0.5);
			l += tints[i].rgb * floor(clamp(1.05 - q, 0.0, 1.0) * 6.0) / 6.0;
		}
		COLOR = vec4(mix(vec3(1.0), min(l, vec3(1.15)), k), 1.0);
	}
}
"""
	var q := ShaderMaterial.new()
	q.shader = s
	return q


func _draw_night() -> void:
	if _stone != Vector3.ZERO and h.fell >= 0.0 and h.stone > 0:
		var g := Iso.to_screen(_stone.x, _stone.y)
		var r: float = (30.0 + 5.0 * h.stone) * clampf(1.15 - _stone.z / 420.0, 0.5, 1.0)
		var pts := PackedVector2Array()
		for i in 14:
			pts.append(g + Vector2(cos(i / 14.0 * TAU) * r, sin(i / 14.0 * TAU) * r * 0.5))
		_night.draw_colored_polygon(pts, Color(0.8, 0, 0, 0.5))
	if _dim <= 0.0:
		return
	var hero = m.mgr.hero
	var lamps := PackedVector4Array()
	var tints := PackedVector4Array()
	var me: Vector2 = m.position
	lamps.append(Vector4(me.x, me.y, 210.0, 0))
	tints.append(Vector4(0.98, 0.6, 0.36, 0))
	if hero != null:
		lamps.append(Vector4(hero.position.x, hero.position.y, 165.0, 0))
		tints.append(Vector4(0.34, 0.6, 0.72, 0))
	while lamps.size() < 4:
		lamps.append(Vector4.ZERO)
		tints.append(Vector4.ZERO)
	_night.material.set_shader_parameter("lamps", lamps)
	_night.material.set_shader_parameter("tints", tints)
	_night.material.set_shader_parameter("k", _dim)
	var view: Transform2D = _night.get_viewport_transform().affine_inverse()
	var size: Vector2 = _night.get_viewport_rect().size
	_night.draw_rect((view * Rect2(Vector2.ZERO, size)).grow(60.0), Color.WHITE)


## THE ONE SLIT OF LIGHT, from high in the wall behind to where he is chained: cold, in blades with dark between, wide where it lies. It is there in the dark as well.
func _draw_slit() -> void:
	var o := Iso.to_screen(h.mid.x, h.mid.y)
	var from := o + Vector2(-330, -470)
	for i in 4:
		var u := (i - 1.5) * 46.0 + 4.0 * sin(i * 2.3)
		var w: float = [15.0, 19.0, 17.0, 11.0][i]
		var a := o + Vector2(u - 58.0, -30.0 + u * 0.26)
		var b := o + Vector2(u + 74.0, 40.0 + u * 0.26)
		var c := Color(0.42, 0.52, 0.78)
		_glow.draw_colored_polygon(PackedVector2Array([a, a + Vector2(w, 3), b + Vector2(w * 1.5, 5), b]), Color(c, 0.2))
		_glow.draw_colored_polygon(PackedVector2Array([from + Vector2(i * 5.0, 0), from + Vector2(i * 5.0 + 3.0, 0), b + Vector2(w * 1.2, 4), a + Vector2(2, 0)]), Color(c, 0.055))
	for i in 14:
		var k := fmod(CoFx._hash(i, 21) + _t * (0.012 + 0.012 * CoFx._hash(i, 22)), 1.0)
		var p := from.lerp(o + Vector2(-60.0 + 130.0 * CoFx._hash(i, 23), 10.0), 0.35 + 0.6 * CoFx._hash(i, 24)) + Vector2(sin(_t * 0.4 + i) * 9.0, k * 40.0 - 20.0)
		_glow.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(0.6, 0.7, 0.95, 0.4 * sin(k * PI)))


## What gives light: the baskets on the floor about them, the torn link on his wrist, the hero's prints in the dark.
func _draw_glow() -> void:
	for b in h.baskets:
		if b["lit"]:
			var o := Iso.to_screen(b["at"].x, b["at"].y)
			var f := 0.94 + 0.06 * sin(_t * 9.0 + o.x)
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(120, 62) * f, Vector2(240, 124) * f), false, Color(1.0, 0.6, 0.25, 0.26))
	_draw_slit()
	_glints = _glints.filter(func(q): return _t - float(q[1]) < 0.22)
	for q in _glints:
		var a := 1.0 - (_t - float(q[1])) / 0.22
		var o := Iso.to_screen(q[0].x, q[0].y)
		_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(26, 13), Vector2(52, 26)), false, Color(1.0, 0.62, 0.28, 0.2 * a))
	if _dim > 0.0:
		for q in h.trail:
			if q == null or not (q is Array):
				continue
			var age: float = h._clock - float(q[1])
			var a := clampf(1.0 - age / 6.0, 0.0, 1.0) * _dim
			var o := Iso.to_screen(q[0].x, q[0].y)
			_glow.draw_circle(o, 3.4, Color(0.24, 0.85, 0.95, 0.6 * a))
			_glow.draw_circle(o, 8.0, Color(0.1, 0.5, 0.65, 0.22 * a))
