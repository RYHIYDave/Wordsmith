## WHAT THE FLESHMANCER PAINTED ANEW SENDS OUT, LAID (src/art/fleshmancer_anew_fx.ts, baked by tools/fleshmancer_anew_fx_bake.ts): his splinters of
## bone, his dead's arms, his fire, the floor broken by them. perils.gd hands each of his marks here while fleshmancer_anew.gd FLESH_ANEW is on; where
## each thing is and what it strikes stays his rules' (fleshmancer.gd), and is read from them.
##   What stands is a picture among the figures at its own depth (`_spr`, kept with the mark in its `fa`, gone with it: perils.gd _film_free). What
##   lies on the floor is painted from straight above and laid down in the game's slant (`flat`), on a layer under the figures.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FM := preload("res://scripts/fleshmancer.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const DIR := "res://assets/fx/"
const KINDS := ["fm_shards", "fm_rings", "fm_fire", "fm_rise", "fm_glow", "fm_pit", "fm_heap", "fm_circle", "fm_death"]
## (dots a tile, as they were painted: FLAT)
const FLAT := 32.0
const WAYS := 32

static var _d := {}
static var _sheets: Array = []
static var _ink: ShaderMaterial = null

var perils
var floor_node: Node2D


static func data() -> Dictionary:
	if _d.is_empty():
		_d = JSON.parse_string(FileAccess.get_file_as_string(DIR + "fleshanew.json"))
		for s in _d["sheets"]:
			_sheets.append(load(DIR + str(s)))
		_ink = Anew.ink(DIR + "fleshanew_ink.png")
	return _d


## (his pictures let go of as the floor is left)
static func drop() -> void:
	_d = {}
	_sheets.clear()
	_ink = null


func _init(p) -> void:
	perils = p
	data()
	floor_node = Node2D.new()
	floor_node.material = _ink
	floor_node.draw.connect(_draw_floor)
	perils.add_child(floor_node)


static func mine(p: Dictionary) -> bool:
	return Anew.FLESH_ANEW and p["kind"] in KINDS and not p.get("mini", false)


static func _hash(a: int, b: int) -> float:
	return fposmod(sin(float(a) * 12.9898 + float(b) * 78.233) * 43758.5453, 1.0)


# --- pictures among the figures -----------------------------------------------------------------------------------------------------------------

## The mark's picture `key`, made when first wanted.
func _spr(p: Dictionary, key) -> Sprite2D:
	var all: Dictionary = p.get("fa", {})
	p["fa"] = all
	var s = all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.material = _ink
		perils.stands.add_child(s)
		all[key] = s
		# (gone with the mark: perils.gd _film_free)
		var pool: Array = p.get("fx_pool", [])
		pool.append(s)
		p["fx_pool"] = pool
	return s


func _hide(p: Dictionary, key) -> void:
	var s = p.get("fa", {}).get(key)
	if s != null and is_instance_valid(s):
		s.visible = false


## Picture `i` of a film at `at` on the floor, `high` dots over it, at that depth.
func _put(p: Dictionary, key, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0) -> Sprite2D:
	var f: Array = _d["films"][film]
	var s := _spr(p, key)
	s.visible = i >= 0 and i < int(f[1])
	if not s.visible:
		return s
	var q: Array = _d["pics"][int(f[0]) + i]
	var scr := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.texture = _sheets[int(q[0])]
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.position = Vector2(scr.x, y)
	s.offset = Vector2(float(q[5]), float(q[6]) + scr.y - y - high)
	return s


## Each step, for each of his marks (perils.gd).
func step(p: Dictionary) -> void:
	floor_node.queue_redraw()
	if perils.stands == null:
		return
	var t: float = p["t"]
	var at := Vector2(p.get("x", 0.0), p.get("y", 0.0))
	match p["kind"]:
		"fm_shards":
			_shards(p, t, at)
		"fm_rings":
			_arms(p, t, at)
		"fm_fire":
			_stream(p, t, at)
		"fm_rise":
			# (a second of it swelling; then it breaks)
			_put(p, "swell", "swell", floori((t + float(FM.RISE_MARK["warn"])) * 20.0), at, 0.0, -0.3 if t < 0.0 else 0.1)
		"fm_glow":
			_put(p, "small", "small", floori(t * 20.0) if t >= 0.0 else -1, at, 0.0, -0.05)
		"fm_death":
			_death(p, t, at)


## HIS SPLINTERS: hauled up out of the floor on their ends, turning over to their way; hung there, turning in the light, trembling; flung, spinning.
func _shards(p: Dictionary, t: float, at: Vector2) -> void:
	var shown := {}
	if not p.get("dead", false):
		for s in FM.shards_now(t, p["aim"], p["aim2"]):
			var i := int(s["i"]) + int(s["fan"]) * 20
			var a: float = s["a"]
			var way := posmod(roundi(a / TAU * WAYS), WAYS)
			var on := at + Vector2(s["x"], s["y"])
			var z: float = s["z"]
			shown[i] = true
			match s["state"]:
				"rising":
					var k: float = s["k"]
					if k < 0.82:
						_put(p, i, "up%d" % clampi(int(k / 0.82 * 3.0), 0, 2), way, on, z - 14.0 * (1.0 - k))
					else:
						_put(p, i, "shard", way * 4, on, z)
				"hanging":
					_put(p, i, "shard", way * 4 + posmod(floori(t * 7.0 + i * 1.7), 4), on, z + 1.6 * sin(t * 47.0 + i * 2.1))
				"flying":
					_put(p, i, "shard", way * 4 + posmod(floori(t * 24.0 + i), 4), on, z)
				"burst":
					_put(p, i, "burst%d" % (i % 3), floori(float(s["k"]) * float(FM.SHARDS["burst"]) * 20.0), on, 0.0)
	for i in p.get("fa", {}).keys():
		if i is int and i < 100 and not shown.has(i):
			_hide(p, i)
	# (the floor broken where they come up)
	for fan in 2:
		var aim: float = p["aim"] if fan == 0 else p["aim2"]
		if is_nan(aim):
			continue
		for k in 3:
			var a := aim + (k - 1) * 0.42 + 0.07 * fan
			_put(p, "hole%d%d" % [fan, k], "small", 17 + floori((t - float(FM.SHARD_DRAW[fan][0]) - 0.03 * k) * 20.0) if t >= float(FM.SHARD_DRAW[fan][0]) + 0.03 * k else -1,
				at + Vector2(cos(a), sin(a)) * float(FM.SHARDS["hang_r"]), 0.0, -0.1)


## THE ARMS OF HIS RINGS, each among the figures at its own depth, each begun a hair apart; he dead, all dragged down at once.
func _arms(p: Dictionary, t: float, at: Vector2) -> void:
	var aim: float = p["aim"]
	var radii: Array = FM.RINGS["radii"]
	for i in radii.size():
		var since := t - FM.ring_burst(i)
		if since < 0.0:
			continue
		var ring: Dictionary = FM.ring_hands(i)
		for a in ring["hands"]:
			var j := roundi(float(a) / float(ring["step"]))
			var f := floori((since - ((j * 7) % 5) * 0.012) * 20.0)
			if p.has("sunk"):
				f = maxi(f, perils.FM2_SINK_FRAME + floori((t - float(p["sunk"])) * 20.0))
			var key := i * 1000 + j
			if f < 0 or f >= 24:
				_hide(p, key)
				continue
			var on := at + Vector2(cos(aim + a), sin(aim + a)) * float(radii[i])
			if perils._fm_floor(on):
				_put(p, key, "arm%d" % ((j * 3 + i) % 4), f, on)


func _way(p: Dictionary, a: float) -> float:
	var f: Vector2 = p["face"]
	return atan2(f.y, f.x) - a * int(p["hand"])


func _stream(p: Dictionary, t: float, at: Vector2) -> void:
	var a := FM.fire_way(t, false)
	if is_nan(a) or p.get("dead", false):
		_hide(p, "stream")
		return
	var w := _way(p, a)
	var d := Vector2(cos(w), sin(w))
	# (toward the eye it is before him, away from it behind)
	_put(p, "stream", "stream", posmod(roundi(w / TAU * WAYS), WAYS) * 4 + posmod(floori(t * 24.0), 4), at, 0.0, (d.x + d.y) * 1.6)


func _death(p: Dictionary, t: float, at: Vector2) -> void:
	# (his dead come up all round the pit he goes down in)
	var rows: Array = perils._fx.get("tables", {}).get("fm_death_hands", [])
	for i in rows.size():
		var q: Array = rows[i]
		var f := floori((t - float(q[2])) * 20.0)
		_put(p, i, "arm%d" % (i % 4), f if f >= 0 else -1, at + Vector2(float(q[0]), float(q[1])) * 1.15)


# --- what lies on the floor -------------------------------------------------------------------------------------------------------------------------

## A picture seen from straight above laid on the floor: its own point at `at` tiles, turned to `a`; `upto` of its length only.
func _flat(film: String, at: Vector2, a: float, tint: Color, upto := 1.0, from := 0.0) -> void:
	if tint.a <= 0.01 or upto <= from:
		return
	var q: Array = _d["pics"][int(_d["films"][film][0])]
	var o := Iso.to_screen(at.x, at.y)
	var x: Vector2 = (Iso.to_screen(at.x + cos(a), at.y + sin(a)) - o) / FLAT
	var y: Vector2 = (Iso.to_screen(at.x - sin(a), at.y + cos(a)) - o) / FLAT
	floor_node.draw_set_transform_matrix(Transform2D(x, y, o))
	var w0 := float(q[3]) * from
	var w := float(q[3]) * (minf(1.0, upto) - from)
	floor_node.draw_texture_rect_region(_sheets[int(q[0])], Rect2(float(q[5]) + w0, float(q[6]), w, float(q[4])), Rect2(float(q[1]) + w0, float(q[2]), w, float(q[4])), tint)
	floor_node.draw_set_transform_matrix(Transform2D.IDENTITY)


func _pic(film: String, i: int, at: Vector2, tint := Color.WHITE) -> void:
	var q: Array = _d["pics"][int(_d["films"][film][0]) + i]
	var o := Iso.to_screen(at.x, at.y)
	floor_node.draw_texture_rect_region(_sheets[int(q[0])], Rect2(o + Vector2(q[5], q[6]), Vector2(q[3], q[4])), Rect2(q[1], q[2], q[3], q[4]), tint)


func _draw_floor() -> void:
	for p in perils.list:
		if not mine(p):
			continue
		var t: float = p["t"]
		var at := Vector2(p.get("x", 0.0), p.get("y", 0.0))
		var left := clampf((float(p.get("dur", 1.0)) - t) / 0.5, 0.0, 1.0)
		match p["kind"]:
			"fm_shards":
				_lanes(p, t, at, left)
			"fm_rings":
				_cracks(p, t, at, left)
			"fm_fire":
				_burning(p, t, at, left)
			"fm_death":
				# (the floor split all round where he went, his light going out of it)
				var k := FM.smooth((t - 0.1) / 0.3)
				_flat("ring0d", at, 0.6, Color(1, 1, 1, 0.9 * k * left))
				_flat("ring0g", at, 0.6, Color(1, 1, 1, k * (1.0 - FM.smooth((t - 1.9) / 0.9))))


## Where each splinter will go: the floor cracking open along it, his light in the crack; hot as it flies; then dark.
func _lanes(p: Dictionary, t: float, at: Vector2, left: float) -> void:
	for fan in 2:
		var aim: float = p["aim"] if fan == 0 else p["aim2"]
		if is_nan(aim):
			continue
		var from: float = FM.SHARD_DRAW[fan][0]
		var hit: float = FM.SHARD_HITS[fan]
		var n: int = FM.SHARDS["fan"][fan]
		for j in n:
			var off := j - (n - 1) / 2.0
			var a: float = aim + off * float(FM.SHARDS["apart"]) * PI / 180.0
			var k := (t - from - absf(off) * 0.012) / 0.34
			if k <= 0.0:
				continue
			var on := at + Vector2(cos(a), sin(a)) * float(FM.SHARDS["hang_r"])
			var film := "lane%d" % posmod(j * 2 + fan, 3)
			var cool := FM.smooth((t - hit) / 0.55)
			_flat(film + "d", on, a, Color(1, 1, 1, 0.85 * left * (1.0 - 0.6 * cool)), k)
			_flat(film + "g", on, a, Color(1, 1, 1, (0.62 + 0.3 * sin(t * 31.0 + j)) * (1.0 - cool)) if t < hit else Color(1.25, 1.2, 1.2, 1.0 - cool), k)


func _cracks(p: Dictionary, t: float, at: Vector2, left: float) -> void:
	for i in 5:
		var lit: float = FM.RINGS["lit"] + 0.04 * i
		if t < lit:
			continue
		var burst := FM.ring_burst(i)
		var k := clampf((t - lit) / (burst - lit), 0.0, 1.0)
		var since := t - burst
		_flat("ring%dd" % i, at, float(p["aim"]), Color(1, 1, 1, minf(1.0, (t - lit) * 7.0) * left))
		var a := (0.25 + 0.75 * k * k) * (0.82 + 0.18 * sin(t * (16.0 + 26.0 * k) + i)) if since < 0.0 else 1.0 - FM.smooth((since - 0.25) / 0.7)
		_flat("ring%dg" % i, at, float(p["aim"]), Color(1.0 + 0.35 * k, 1.0 + 0.25 * k, 1.0 + 0.2 * k, a))


## WHERE HIS FIRE WENT: the stone burnt black, low tongues standing on it, dying back from its far end.
func _burning(p: Dictionary, t: float, at: Vector2, left: float) -> void:
	var tufts: Array = []
	var burn: float = FM.FIRE["burn"]
	var die: float = FM.FIRE["die"]
	var land: float = FM.FIRE["land"]
	var reach: float = FM.FIRE["reach"]
	var n := 0
	for l in FM.fire_lanes(false):
		n += 1
		var on: float = t - float(l["at"])
		if on <= 0.0:
			continue
		var w := _way(p, float(l["a"]))
		var d := Vector2(cos(w), sin(w))
		var out := clampf(on / 0.12, 0.0, 1.0)
		_flat("char%dd" % (n % 2), at + d * land, w, Color(1, 1, 1, 0.9 * left), out)
		_flat("char%dg" % (n % 2), at + d * land, w, Color(1, 0.85, 0.85, (1.0 - FM.smooth((on - burn) / 0.9)) * (0.7 + 0.3 * sin(t * 9.0 + n))), out)
		if on > burn or p.get("dead", false):
			continue
		var far := lerpf(reach, land, clampf((on - burn + die) / die, 0.0, 1.0))
		var r := land + 0.25
		var j := 0
		while r < minf(far, land + (reach - land) * out):
			var side := (_hash(j, n) - 0.5) * 0.34
			var spot := at + d * r + Vector2(-d.y, d.x) * side
			tufts.append([spot.x + spot.y, spot, (j * 5 + n) % 4, posmod(floori(t * 15.0 + 8.0 * _hash(j, n + 9)), 8)])
			r += 0.44
			j += 1
	tufts.sort_custom(func(a, b): return a[0] < b[0])
	for q in tufts:
		if perils._fm_floor(q[1]):
			_pic("flame%d" % q[2], q[3], q[1])
