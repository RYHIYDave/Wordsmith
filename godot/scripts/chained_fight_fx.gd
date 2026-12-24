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
const GREAT := 0.46
const LOOSE := 0.21
const SWEEP := 0.28
const UP := 39.19
const N := 15

static var _d := {}
static var _sheets: Array = []
static var _ink: ShaderMaterial = null

var m
var h
var perils
var _spr := {}
var _used := {}
var _floor: Node2D
var _night: Node2D
var _glow: Node2D
var _t := 0.0
var _jerk := -9.0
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
	var n: float = (1.0 - 0.42 * _dim) * (0.82 if film.begins_with("great") else 1.0)
	s.self_modulate = Color(n, n, lerpf(1.0, 0.72, _dim), a)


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
		var film := ("ghot" if i < hot else "great") if great else ("sweep" if sweep else ("hot" if i < hot else "link"))
		var on_floor: Vector2 = (a[0] as Vector2).lerp(b[0], 0.5)
		var dp := deeper
		if neck and on_floor.distance_to(m.world) < 1.1:
			# (the ring is at the back of his neck: before him only when his back is to us)
			var f: Vector2 = h.snap(m.face)
			var lies: Vector2 = on_floor - m.world
			dp += (-0.1 if f.x + f.y > -0.3 else 0.15) - (lies.x + lies.y) * (1.0 if f.x + f.y > -0.3 or lies.x + lies.y < 0.0 else 0.0)
		_put("%s%d" % [key, i], film + ("a" if i % 2 == 0 else "b"), w, on_floor, (float(a[1]) + float(b[1])) * 0.5, dp, 1.0, not great and not sweep)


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
	if not _hidden():
		_chain(dt)
		_loose()
	for k in _spr:
		if not _used.has(k) and is_instance_valid(_spr[k]):
			_spr[k].visible = false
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
	return m.cine != null and is_instance_valid(m.cine)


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
		_put("post", "post", 0, h.post + h.given_way * 0.3 * j * sin(_t * 50.0))
	for b in _bits:
		b["t"] = float(b["t"]) + dt
		b["at"] = (b["at"] as Vector2) + (b["v"] as Vector2) * dt * (1.0 if float(b["z"]) > 0.0 else 0.0)
		b["u"] = float(b["u"]) - 520.0 * dt
		b["z"] = maxf(0.0, float(b["z"]) + float(b["u"]) * dt)
	for i in _bits.size():
		var b: Dictionary = _bits[i]
		_put("bit%d" % i, "slab%d" % int(b["k"]), 11, b["at"], b["z"], 0.0, clampf((2.4 - float(b["t"])) / 0.4, 0.0, 1.0), true)
	_bits = _bits.filter(func(b): return float(b["t"]) < 2.4)


## THE GREAT CHAIN. Fast to the post, or to the stone he has.
func _chain(dt: float) -> void:
	if _dying > 0.5:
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
	_hang(a, z, maxf(float(h.CHAIN[mini(h.form, 1)]) + 0.35, Vector2(a.x - z.x, a.y - z.y).length() + 0.1), dt)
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


## THE STONE at the chain's end: over his shoulder and down his back; up over him, down before him; out at the end of it as he is towed; by him as he sits.
func _laden(neck: Vector3, dt: float) -> void:
	var fists: Array = h.held_at(m, 2)
	var back: Array = h.held_at(m, 3)
	var f: Vector2 = h.snap(m.face)
	var fist := Vector3(fists[0].x, fists[0].y, float(fists[1]) * 2.0)
	var act = h.act
	var id := str(act["id"]) if act != null else ""
	var at := Vector3(back[0].x - f.x * 0.42, back[0].y - f.y * 0.42, maxf(30.0, float(back[1]) * 2.0 - 34.0))
	var u := Vector3(f.x * 0.2, f.y * 0.2, 1.0)
	var quick := 14.0
	var held := false
	if id == "tear":
		var t: float = act["t"]
		var k := clampf((t - 1.5) / 0.35, 0.0, 1.0)
		var way: Vector2 = Vector2(neck.x, neck.y) - h.post
		at = Vector3(h.post.x, h.post.y, 8.0 + 40.0 * k * (1.0 - k) * 2.0).lerp(Vector3(m.world.x - f.x * 1.5, m.world.y - f.y * 1.5, 22.0), clampf((t - 1.6) / 0.5, 0.0, 1.0))
		if t > 2.2:
			at = at.lerp(Vector3(back[0].x - f.x * 0.42, back[0].y - f.y * 0.42, float(back[1]) * 2.0 - 34.0), clampf((t - 2.2) / 0.4, 0.0, 1.0))
		u = Vector3(way.x, way.y, 0.6)
		quick = 40.0
		held = t < 2.2
	elif id == "slam":
		var t: float = act["t"]
		var to: Vector2 = act["at"]
		held = true
		quick = 60.0
		if t < 0.86:
			var k := smoothstep(0.1, 0.72, t)
			at = at.lerp(Vector3(m.world.x - f.x * 1.9, m.world.y - f.y * 1.9, 196.0), k)
			u = Vector3(f.x, f.y, 0.25)
		elif t < 0.98:
			var k := (t - 0.86) / 0.12
			var ang := lerpf(2.7, 0.0, k * k)
			var r := lerpf(2.4, m.world.distance_to(to), k)
			at = Vector3(m.world.x + f.x * r * cos(ang), m.world.y + f.y * r * cos(ang), 20.0 + 250.0 * sin(ang) + 170.0 * (1.0 - k) * 0.4)
			u = Vector3(-f.x * cos(ang), -f.y * cos(ang), -sin(ang) * 0.6 + 0.3)
		elif t < 1.8:
			at = Vector3(to.x, to.y, 20.0)
			u = Vector3(-f.x, -f.y, 0.55)
		else:
			at = Vector3(to.x, to.y, 20.0).lerp(at, smoothstep(1.8, 2.36, t)) + Vector3(0, 0, 60.0 * sin(PI * smoothstep(1.8, 2.36, t)))
			held = t < 2.25
	elif id == "towed":
		held = true
		quick = 60.0
		var g: float = act["a"]
		if act["clip"] == "towed":
			var way := Vector2.from_angle(g)
			var out: float = float(act.get("r", 4.0))
			at = Vector3(m.world.x + way.x * out, m.world.y + way.y * out, 34.0 + 16.0 * sin(g * 2.0))
			u = Vector3(-way.x, -way.y, 0.1)
		else:
			var k := smoothstep(0.1, 0.7, float(act["t"]))
			at = at.lerp(Vector3(fist.x - f.x * 1.6, fist.y - f.y * 1.6, 26.0), k)
			u = Vector3(f.x, f.y, 0.6)
	elif id == "sat" or id == "die" or _dying >= 0.0:
		quick = 9.0
		held = true
		at = Vector3(m.world.x + f.x * 2.1 - f.y * 0.5, m.world.y + f.y * 2.1 + f.x * 0.5, 16.0) if _dying < 0.0 else _stone
		if _dying >= 0.0:
			at.z = maxf(14.0, _stone.z - 260.0 * dt)
		u = Vector3(-f.x, -f.y, 0.3)
		if id == "sat" and float(act["t"]) > 1.75:
			held = false
			at = Vector3(back[0].x - f.x * 0.42, back[0].y - f.y * 0.42, float(back[1]) * 2.0 - 34.0)
	if _stone == Vector3.ZERO:
		_stone = at
	_stone = _stone.lerp(at, 1.0 - exp(-quick * dt))
	_stone_u = _stone_u.lerp(u, 1.0 - exp(-minf(quick, 30.0) * dt))
	var ang := Vector2(_stone_u.x, _stone_u.y)
	var el := rad_to_deg(atan2(_stone_u.z, ang.length()))
	var row := 2 if el > 62.0 else (1 if el > 25.0 else 0)
	var az := posmod(roundi(ang.angle() / TAU * 8.0), 8)
	var ground := Vector2(_stone.x, _stone.y)
	var behind := -0.5 if (ground - m.world).dot(Vector2(1, 1)) < 0.0 else 0.35
	_put("stone", "stone%d" % h.stone, az + (8 * row if h.stone > 0 else 0), ground, _stone.z, behind if not held else 0.0)
	# (its shadow is the floor's: _draw_night's own hand; the chain from its ring to his fists, and from them to his neck)
	var ring := _stone + _stone_u.normalized() * Vector3(0.55, 0.55, 30.0) * (1.0 if h.stone > 0 else 0.3)
	if held:
		_links("g", [[Vector2(ring.x, ring.y), ring.z], [Vector2(fist.x, fist.y), fist.z]], true, 0, 0.05)
		var mid := fist.lerp(neck, 0.5) - Vector3(0, 0, 26.0)
		_links("n", [[Vector2(fist.x, fist.y), fist.z], [Vector2(mid.x, mid.y), maxf(6.0, mid.z)], [Vector2(neck.x, neck.y), neck.z]], true, 0, 0.05)
	else:
		var over := Vector3(back[0].x + f.x * 0.25 + f.y * 0.28, back[0].y + f.y * 0.25 - f.x * 0.28, float(back[1]) * 2.0 + 16.0)
		_links("g", [[Vector2(ring.x, ring.y), ring.z], [Vector2(over.x, over.y), over.z]], true, 0, behind)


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
		_put("lh", "hook", posmod(roundi((g - s * 0.2) / TAU * 32.0), 32), pts[8][0], pts[8][1], 0.03, 1.0, true)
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
		_put("lh", "hook", posmod(roundi((g - s * 0.4) / TAU * 32.0), 32), pts[n][0], pts[n][1], 0.03, 1.0, true)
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
	COLOR = vec4(vec3(0.225, 0.185, 0.135) * b * k, 1.0);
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
	if h.fell >= 0.0 and h.post != Vector2.INF:
		# (the hole: its edge broken, the far side of the bed under the paving a little lighter)
		var o := Iso.to_screen(h.post.x, h.post.y)
		for q in [[1.0, 0.75, 0.0], [0.84, 1.0, 4.0]]:
			var pts := PackedVector2Array()
			for i in 13:
				var a := i / 13.0 * TAU
				var r: float = 44.0 * float(q[0]) * (0.84 + 0.3 * CoFx._hash(i, 9))
				pts.append(o + Vector2(cos(a) * r, sin(a) * r * 0.5 + float(q[2])))
			for _i in (1 if float(q[1]) < 1.0 else 3):
				_night.draw_colored_polygon(pts, Color(float(q[1]), 0, 0, 0.5))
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


## What gives light: the baskets on the floor about them, the torn link on his wrist, the hero's prints in the dark.
func _draw_glow() -> void:
	for b in h.baskets:
		if b["lit"]:
			var o := Iso.to_screen(b["at"].x, b["at"].y)
			var f := 0.94 + 0.06 * sin(_t * 9.0 + o.x)
			_glow.draw_texture_rect(Glow.tex(), Rect2(o - Vector2(120, 62) * f, Vector2(240, 124) * f), false, Color(1.0, 0.6, 0.25, 0.26))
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
