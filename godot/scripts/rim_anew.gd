## THE SHAFT'S RIM PAINTED ANEW (src/art/rim_anew.ts, rim_grounds.ts; baked by tools/godot_solid.ts rim and tools/grounds_bake.ts rim). Behind town_anew.gd TOWN_ANEW, OFF: the
## same switch, the same hand; off, nothing here is ever made and the Rim is today's. The map, the services, the records and the shards are town.gd's, rim.gd's and main.gd's,
## untouched: rim.gd hands over what it would show, and it is shown here:
##   THE RECORD STONE's notches, five and then a gap, the newest burning on the visit it is cut; THE TROPHIES on their mounts; THE TABLET'S SHARDS in the bench, dark, then lit one
##   after another; THE LANDING opening plate by plate, the light standing up out of it.   IT LIVES: the works' wheels turn, a load goes up and down, and out of the pit the wind
##   from below brings ash and now and then a spark.
##   THE STRANGER has a post to lean on here (his back is drawn for one): its tile, by the rail behind him, is shut while this place is laid.
extends "res://scripts/town_anew.gd"

const RIM := "res://assets/rim_anew/"
const WAY := Vector2(12.5, 7.5)
const PIT := Vector2(12, 12)
const POST := Vector2i(3, 11)
const RECORD := Vector2(5.5, 9.5)
const SLAB := Vector2(10.5, 18.5)
const LIT := Color("#a8fff4")
var _fires := 0
var _notches: Node2D
var _cut := [0, false]
var _beams: Node2D
var _bench: Node2D
var _land := Vector2(10.27, 12.24)
var _opens := -1.0   # frames since the landing began to open; -1 shut
var _set_for := -1.0    # frames since the tablet was set; -1 not
var _was_step := 0


func _init() -> void:
	home = RIM
	iron_at = Vector3(17.45, 10.5, 0.72)
	# (the smoke of his forge, out of its flue)
	pot_at = Vector3(18.6, 8.4, 4.55)


static func here(where: String, name: String) -> bool:
	return TOWN_ANEW and where == "rim" and made(RIM, name)


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["waypoint"] = {"wx": WAY.x, "wy": WAY.y}
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	by_day = false
	await super(place, back, floor_layer)


func _lay_own(_floor_layer: Node2D) -> void:
	for k in _movers:
		if str(k).begins_with("fire"):
			_fires += 1
	if main != null and main.map != null:
		main.map.walk[POST.y * int(main.map.w) + POST.x] = 0
	_lay_dais(WAY)
	way_lit(true)
	_notches = _on_stands((RECORD.x + RECORD.y + 0.2) * Iso.HH, _draw_notches)
	_bench = _on_stands((SLAB.x + SLAB.y + 0.1) * Iso.HH, _draw_bench)
	_beams = _on_stands((_land.x + _land.y) * Iso.HH, _draw_beam)
	for i in 4:
		_show("trophy%d" % i, 99)
		_show("shard%d" % i, 99)


func _on_stands(y: float, draws: Callable) -> Node2D:
	var n := Node2D.new()
	n.position = Vector2(0, y)
	n.set_meta("anew", true)
	n.draw.connect(draws)
	stands.add_child(n)
	return n


# --- what rim.gd tells it ---

func show_record(n: int, fresh: bool) -> void:
	_cut = [n, fresh]
	_notches.queue_redraw()


func show_held(held: Array) -> void:
	for i in 4:
		var has: bool = i < held.size() and held[i]
		_show("trophy%d" % i, 0 if has else 99)
		if _set_for < 0.0:
			_show("shard%d" % i, 0 if has else 99)


## `lit`: frames since the tablet was set in the bench, or -1; `rise`: frames since the landing began to open, or -1; `K`: rim.gd's own times.
func show_key(lit: float, rise: float, K: Dictionary) -> void:
	_set_for = lit
	_opens = rise
	if lit >= 0.0:
		var kindle := float(K["lit"]["kindle"])
		for i in 4:
			var mine := lit - i * kindle / 4.0
			_show("shard%d" % i, 0 if mine < 0.0 else 3 if mine < 5.0 or (lit >= kindle and lit < kindle + float(K["lit"]["flare"])) else 1 + int(sin(_t * 2.2 + i * 1.3) > 0.2))
	var k := 0
	if rise >= 0.0:
		var u := rise / float(K["portalOpen"])
		k = 1 if u < 0.22 else clampi(2 + int((u - 0.22) / 0.13), 2, 6)
	if k != _was_step:
		if k > 1 and k > _was_step and rise < float(K["portalOpen"]) + 3.0:
			_burst(Iso.to_screen(_land.x, _land.y), 9, 60.0)
		_was_step = k
	_show("landing0", k)


## (for the checks) How much of each is shown: [notches, trophies, shards, the landing's step].
func shows() -> Array:
	var c := func(what: String) -> int: return range(4).filter(func(i): return int(_movers[what + str(i)]["shown"]) < 4).size()
	return [_cut[0], c.call("trophy"), c.call("shard"), _was_step]


# --- drawn as it goes ---

## THE NOTCHES: on the slab's face, seven to a row, ten rows; each a short slanting cut, dark, its lower lip catching light.
func _draw_notches() -> void:
	var o := Iso.to_screen(RECORD.x, RECORD.y) - _notches.position
	for i in int(_cut[0]):
		var c := i % 7
		var r := i / 7
		var a := -0.36 + 0.115 * c + (0.03 if c > 4 else 0.0)
		var z := 1.62 - 0.128 * r
		var p := (o + Vector2((a - 0.17) * 32.0, (a + 0.17) * 16.0 - z * ZPX)).round()
		var new: bool = _cut[1] and i == int(_cut[0]) - 1
		_notches.draw_rect(Rect2(p, Vector2(1, 4)), LIT if new else Color("#1c1634"))
		_notches.draw_rect(Rect2(p + Vector2(1, 1), Vector2(1, 3)), Color.WHITE if new else Color("#8a86a8"))
		if new:
			var g := 0.5 + 0.5 * sin(_t * 3.0)
			_notches.draw_rect(Rect2(p + Vector2(-1, -1), Vector2(4, 6)), Color(0.4, 1.0, 0.98, 0.25 + 0.25 * g))


## A shaft of light out of `at`, `wide` and `tall`, in flat bands, torn at its head.
func _shaft_of(on: Node2D, at: Vector2, wide: float, tall: float, strong: float) -> void:
	for q in [[1.0, Color("#0e6a80"), 0.55], [0.78, Color("#22c4d8"), 0.7], [0.5, Color("#a8fff4"), 0.9], [0.24, Color.WHITE, 1.0]]:
		var w := roundf(wide * float(q[0]) / 2.0)
		if w < 1.0:
			continue
		for i in range(-int(w), int(w), 2):
			var h := tall * (1.0 - 0.35 * absf(i) / w) * (0.72 + 0.28 * _rand(i + 40, int(_t * 14.0) % 64)) * float(q[2])
			on.draw_rect(Rect2((at + Vector2(i, -h + 0.5 * sqrt(maxf(0.0, w * w - i * i)))).round(), Vector2(2, roundf(h))), Color(q[1], strong * float(q[2])))


func _motes_up(on: Node2D, at: Vector2, n: int, r: float, high: float) -> void:
	for i in n:
		var u := fposmod(_t * (0.2 + 0.2 * _rand(i, 1)) + _rand(i, 2), 1.0)
		var a := _rand(i, 3) * TAU + _t * 0.4
		on.draw_rect(Rect2((at + Vector2(cos(a) * r, sin(a) * r * 0.5 - high * u)).round(), Vector2(2, 4 if i % 3 == 0 else 2)), Color(0.55, 1.0, 0.98, (1.0 - u) * 0.9))


func _draw_bench() -> void:
	if _set_for < 0.0:
		return
	var at := Iso.to_screen(SLAB.x, SLAB.y) - Vector2(0, 0.69 * ZPX) - _bench.position
	var k := clampf(_set_for / 28.0, 0.0, 1.0)
	var flare := clampf(1.0 - absf(_set_for - 40.0) / 14.0, 0.0, 1.0)
	_shaft_of(_bench, at, 5.0 + 13.0 * flare, (46.0 + 6.0 * sin(_t * 2.0)) * k + 90.0 * flare, 0.8)
	_motes_up(_bench, at, 8, 14.0, 60.0)


func _draw_beam() -> void:
	if _opens < 0.0:
		return
	var at := Iso.to_screen(_land.x, _land.y) - _beams.position
	var u := _opens / 104.0
	if u < 1.0:
		var k := sin(clampf(u * 1.1, 0.0, 1.0) * PI)
		_shaft_of(_beams, at, 8.0 + 44.0 * k, 240.0 * k, 0.85)
	else:
		_shaft_of(_beams, at, 20.0 + 2.0 * sin(_t * 1.7), 64.0 + 8.0 * sin(_t * 2.3), 0.4)
	_motes_up(_beams, at, 16, 26.0, 96.0)


# --- it lives ---

func _lives(_dt: float) -> void:
	for i in _fires:
		_show("fire%d" % i, int(_t * (8.2 + 0.7 * i) + 1.3 * sin(_t * (0.7 + 0.13 * i) + i) + i * 3) % 8)
	if grounds != null:
		grounds.show_piece("wheel0", int(_t * 5.0) % 18)
		grounds.show_piece("wheel1", int(_t * 5.0) % 12)
		grounds.show_piece("wheel2", int(_t * 4.0) % 18)
		grounds.show_piece("wheel3", int(_t * 4.0) % 12)
		# (the load: up, held, down again, held)
		var u := fposmod(_t / 26.0, 1.0)
		grounds.show_piece("load", clampi(roundi(15.0 * (u / 0.32 if u < 0.32 else 1.0 if u < 0.5 else 1.0 - (u - 0.5) / 0.32 if u < 0.82 else 0.0)), 0, 15))
	if _cut[1]:
		_notches.queue_redraw()
	_bench.queue_redraw()
	_beams.queue_redraw()


## THE WIND FROM BELOW: ash turning as it comes up out of the pit, carried off to one side higher up; a spark among it now and then.
func _draw_live() -> void:
	super()
	var o := Iso.to_screen(PIT.x, PIT.y)
	for i in 46:
		var pace := 0.07 + 0.06 * _rand(i, 5)
		var u := fposmod(_t * pace + _rand(i, 6), 1.0)
		var a := _rand(i, 7) * TAU
		var r := sqrt(_rand(i, 8)) * 128.0
		var p := o + Vector2(cos(a) * r + 14.0 * sin(_t * (0.6 + _rand(i, 9)) + i) - 60.0 * u * u, sin(a) * r * 0.5 + 24.0 - 250.0 * u)
		var fade := minf(1.0, u * 7.0) * (1.0 - u)
		if i % 9 == 0:
			_live_node.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(Color("#ffc062") if u < 0.35 else Color("#c84a26"), fade))
		else:
			_live_node.draw_rect(Rect2(p.round(), Vector2(2, 1) if int(_t * 5.0 + i) % 2 else Vector2(1, 2)), Color(0.62, 0.6, 0.76, fade * 0.8))
