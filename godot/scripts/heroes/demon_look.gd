## THE DEMON'S LOOK (heroes/demon.gd): the Warlock's own pieces (warlock_look.gd: the smoke step, the erupting floor, his fire on what
## burns, the balls of it leaping) and what is his alone:
##   THE BLAZE   a ring of his cyan fire on the floor round his feet, as wide as it reaches: small tongues at 2 tiles, tall at 5, and
##               all white-hot at its widest. On a node of its own UNDER the place's perils, so that no enemy's mark is ever under it.
##   HIS BODY    the fire climbs him as the ring spreads: his claws, his forearms, his arms, his shoulders, his back; before him or
##               behind him as each of those is in the picture shown (demon_fire.json `at`, from the sculpt's bones). And its light
##               behind him, which is what shows him: his body is pure shadow.
##   ITS FEEDING one that dies burning: its fire runs home to him in an arc
##   DAMNING     a tall jet ripped up out of the floor under each he pays out, and the ring snatched in to his feet
##   HIS FALL    his last picture crumbling, a cyan edge eating through it (the smoke step's own way of it)
## Tongues of fire are eight pictures each, in one sheet (tools/godot_demon_fire.ts); nothing here is a particle or a light of its own.
extends "res://scripts/heroes/warlock_look.gd"

const Glow := preload("res://scripts/figure_glow.gd")
const HOME := 0.42
const RIP := 0.7
const SCORCH := Color("#06222e")

var _ring: Node2D
var _behind: Node2D
var _before: Node2D
var _fsheet: Texture2D
var _fp := {}
var _points := 0
var _lens := {}
var _at := {}
## (the ring as it is shown: it follows the ring's reach, quick to be snatched in; how high it burns)
var _r := 2.0
var _k := 0.0
var _rips: Array = []
var _strain := 0.0
var _strain_for := 0.0
var _flare := 0.0
## (how much hotter each burns for how few do: demon.gd lone)
var _hotter := 0.0


class _Ring extends Node2D:
	var look

	func _draw() -> void:
		look.draw_ring(self)


class _Body extends Node2D:
	var look
	var front := false

	func _draw() -> void:
		look.draw_body(self, front)


func _ready() -> void:
	super()
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/demon_fire.json"))
	_fp = d["pics"]
	_points = int(d["points"])
	_lens = d["lens"]
	for l in d["at"]:
		_at[int(l)] = (d["at"][l] as Array).map(func(s): return Marshalls.base64_to_raw(s))
	_fsheet = load("res://assets/heroes/demon_fire.png")
	_nodes.call_deferred()


## The ring's node under the perils; the fire on him, before and behind his picture.
func _nodes() -> void:
	if kit == null or not is_inside_tree() or not is_instance_valid(kit.h):
		return
	_ring = _Ring.new()
	_ring.look = self
	var place := get_parent()
	place.add_child(_ring)
	place.move_child(_ring, maxi(0, get_index() - 1))
	var h = kit.h
	_behind = _Body.new()
	_behind.look = self
	h.add_child(_behind)
	h.move_child(_behind, h._sprite.get_index())
	_before = _Body.new()
	_before.look = self
	_before.front = true
	h.add_child(_before)
	h.move_child(_before, h._sprite.get_index() + 1)


func _exit_tree() -> void:
	super()
	for n in [_ring, _behind, _before]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	if kit != null and is_instance_valid(kit.h) and kit.h._sprite != null:
		kit.h._sprite.material = null


func on_event(e: Dictionary, fx) -> void:
	super(e, fx)
	match str(e.get("t", "")):
		"rip":
			for a in e["at"]:
				_rips.append({"x": a["x"], "y": a["y"], "t": -0.04 * (hash(a["id"]) % 3)})
				if _rips.size() <= 14:
					erupts.append({"x": a["x"], "y": a["y"], "t": 0.0})
			rings.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0})
			_flare = 1.0
			if e.get("earth", false):
				_earth.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0, "seed": randi() % 1000})
		"roar":
			if e.get("terrible", false):
				_shape_of_him(1.9, 0.9)
				_flare = 1.0
				rings.append({"x": e["x"], "y": e["y"], "r": float(e["r"]) * 0.6, "t": -0.06})
		"strain":
			_strain = 0.001
			_strain_for = float(e["secs"])
		"slam":
			rings.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0})
			for i in 9:
				var a := TAU * i / 9.0 + 0.3
				_rips.append({"x": float(e["x"]) + cos(a) * float(e["r"]) * 0.62, "y": float(e["y"]) + sin(a) * float(e["r"]) * 0.62, "t": -0.015 * (i % 4), "small": true})
		# HIS TREE (demon_tree.gd)
		"flare":
			_flare = maxf(_flare, 0.7)
		"ember":
			_embers.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"pounce":
			rings.append({"x": e["x"], "y": e["y"], "r": 1.8, "t": 0.0})
			for i in 7:
				var a := TAU * i / 7.0
				_rips.append({"x": float(e["x"]) + cos(a) * 1.1, "y": float(e["y"]) + sin(a) * 1.1, "t": -0.012 * i, "small": true})
		"devour":
			_jaws.append({"x": e["x"], "y": e["y"], "t": 0.0, "big": e["big"]})
		"chains":
			for m in e["to"]:
				_chains.append({"m": m, "t": 0.0, "secs": float(e["secs"]) + 0.12})
		"pyre":
			rings.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0})
			_rips.append({"x": e["x"], "y": e["y"], "t": 0.0})
			for i in 8:
				var a := TAU * i / 8.0 + 0.2
				_rips.append({"x": float(e["x"]) + cos(a) * float(e["r"]) * 0.75, "y": float(e["y"]) + sin(a) * float(e["r"]) * 0.75, "t": -0.02, "small": true})
		"wall":
			_rips.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"rites":
			_shape_of_him(2.6, 1.1)
			_flare = 1.0
		"blazeFull":
			rings.append({"x": e["x"], "y": e["y"], "r": 5.0, "t": 0.0})
			_flare = 1.0


func _process(dt: float) -> void:
	super(dt)
	if kit == null or not is_instance_valid(kit.h):
		return
	var want: float = kit.ring_r()
	_r = lerpf(_r, want, 1.0 - exp(-dt * (14.0 if want < _r - 0.6 else 5.0)))
	_k = lerpf(_k, float(kit.blaze), 1.0 - exp(-dt * 6.0))
	_flare = maxf(0.0, _flare - dt * 2.0)
	_hotter = lerpf(_hotter, float(kit.lone()), 1.0 - exp(-dt * 6.0))
	if _strain > 0.0:
		_strain += dt
		if _strain > _strain_for or kit.windup.is_empty():
			_strain = 0.0
	for i in range(_rips.size() - 1, -1, -1):
		_rips[i]["t"] = float(_rips[i]["t"]) + dt
		if float(_rips[i]["t"]) >= (0.45 if _rips[i].get("small", false) else RIP):
			_rips.remove_at(i)
	for pair in [[_embers, HOME], [_jaws, JAWS], [_earth, EARTH]]:
		for i in range(pair[0].size() - 1, -1, -1):
			pair[0][i]["t"] = float(pair[0][i]["t"]) + dt
			if float(pair[0][i]["t"]) >= float(pair[1]):
				pair[0].remove_at(i)
	for i in range(_chains.size() - 1, -1, -1):
		_chains[i]["t"] = float(_chains[i]["t"]) + dt
		if float(_chains[i]["t"]) >= float(_chains[i]["secs"]) or not is_instance_valid(_chains[i]["m"]):
			_chains.remove_at(i)
	_shapes_go(dt)
	for n in [_ring, _behind, _before]:
		if n != null and is_instance_valid(n):
			n.queue_redraw()
	_fall()


## Whether his fire burns: not in a town, not fallen.
func _lit() -> bool:
	return kit != null and is_instance_valid(kit.h) and kit.h.alive and not kit.h.in_town and kit.h.visible


func _tongue(c: CanvasItem, key: String, i: int, px: float, py: float, a := 1.0) -> void:
	var p = _fp.get("%s:%d" % [key, i % 8])
	if p != null:
		c.draw_texture_rect_region(_fsheet, Rect2(roundf(px / 2.0) * 2.0 - float(p[4]), roundf(py / 2.0) * 2.0 - float(p[5]), p[2], p[3]), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, a))


func _open(p: Vector2) -> bool:
	return kit.h.map == null or kit.h.map.open_at(floori(p.x), floori(p.y))


## THE RING, and his burning ground: flat light, then the tongues, farthest first.
func draw_ring(c: CanvasItem) -> void:
	if not _lit():
		return
	var o: Vector2 = kit.h.world
	var hot: bool = kit.hot
	var f := floori(_t * 13.0)
	for q in _earth:
		_torn_earth(c, q, f)
	for g in kit.grounds:
		_burning_ground(c, g, f)
	var mid := Vector2(_gx(o.x, o.y), _gy(o.x, o.y)) * 2.0
	var rx := _r * 16.0 * sqrt(2.0) * 2.0
	# (the light it lies in, faint; the floor scorched along its edge; and along that the fire itself, a ragged burning line, no two
	# lengths of it alike from one moment to the next: nothing here is a drawn circle)
	c.draw_set_transform(mid, 0.0, Vector2(1.0, 0.5))
	c.draw_circle(Vector2.ZERO, rx, Color(HELL[1], 0.07 + 0.07 * _k + (0.05 if hot else 0.0) + 0.12 * _flare))
	var segs := clampi(roundi(_r * 22.0), 44, 110)
	var beat := floori(_t * 9.0)
	for i in segs:
		var a0 := TAU * i / segs
		var a1 := TAU * (i + 0.9) / segs
		var h0 := _hash(i * 13)
		var h1 := _hash(i * 7 + beat * 3)
		var r0 := rx * (0.95 + 0.06 * h0)
		c.draw_line(Vector2.from_angle(a0) * r0 * 0.95, Vector2.from_angle(a1) * r0 * 0.95, Color(SCORCH, 0.34 + 0.2 * h0), 14.0 + 12.0 * _k)
		if h1 > 0.22:
			c.draw_line(Vector2.from_angle(a0) * r0, Vector2.from_angle(a1) * (r0 + 6.0 * (h1 - 0.5)), Color(HELL[2] if hot or h1 > 0.8 else HELL[1], 0.55 + 0.4 * h1), 4.0 + 6.0 * h1 * (0.6 + _k))
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var pull := smoothstep(0.0, 1.0, _strain / maxf(0.01, _strain_for)) if _strain > 0.0 else 0.0
	# (Unquenchable: a wall of fire, never low)
	var wall: bool = kit.h.has("dmunquench")
	var tall := _k * 2.2 + (0.8 if hot else 0.0) + pull * 1.2 + (1.4 if wall else 0.0)
	var fam := "w" if hot or pull > 0.6 else "f"
	# (inside it, low tongues here and there: the floor itself alight, more of them the wider it is)
	for i in roundi(_k * 24.0):
		var u := sqrt(_hash(i * 3 + 1)) * 0.86
		var p: Vector2 = o + Vector2.from_angle(_hash(i * 7 + 2) * TAU) * _r * u
		if _open(p):
			_tongue(c, "%s%d" % [fam, 1 if hot and i % 3 == 0 else 0], f + i * 5, _gx(p.x, p.y) * 2.0, _gy(p.x, p.y) * 2.0)
	# (its tongues, two at a time from its far side round to its near one, so that the nearer is before the farther)
	var half := clampi(roundi(_r * (10.0 if wall else 7.0)), 16, 44 if wall else 34)
	for j in half:
		for way: float in [-1.0, 1.0]:
			var i := j * 2 + (1 if way > 0.0 else 0)
			var a: float = PI * 1.25 + float(way) * PI * (j + 0.5 + 0.35 * sin(_t * 1.9 + i * 2.1)) / half
			var p: Vector2 = o + Vector2.from_angle(a) * _r * (0.96 + 0.05 * _hash(i * 11))
			if _open(p):
				_tongue(c, "%s%d" % [fam, clampi(floori(tall + 1.5 * _hash(i * 5 + 3) - 0.4), 0, 3)], f + i * 3, _gx(p.x, p.y) * 2.0, _gy(p.x, p.y) * 2.0)


func _burning_ground(c: CanvasItem, g: Dictionary, f: int) -> void:
	var left: float = float(g["dur"]) - float(g["t"])
	var a := clampf(left / 0.5, 0.0, 1.0)
	c.draw_set_transform(Vector2(_gx(g["x"], g["y"]), _gy(g["x"], g["y"])) * 2.0, 0.0, Vector2(1.0, 0.5))
	c.draw_circle(Vector2.ZERO, float(g["r"]) * 45.0, Color(HELL[0], 0.32 * a))
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	for i in 22:
		var u := sqrt((i + 0.5) / 22.0) * 0.95
		var w := i * 2.39996
		var p := Vector2(float(g["x"]) + cos(w) * float(g["r"]) * u, float(g["y"]) + sin(w) * float(g["r"]) * u)
		if _open(p):
			_tongue(c, "f%d" % (1 if left > 0.8 and i % 3 != 0 else 0), f + i * 3, _gx(p.x, p.y) * 2.0, _gy(p.x, p.y) * 2.0, a)


## HIS BODY'S FIRE: along each arm from the claw to the shoulder, one burning line of it, and down his back. [between which two of his
## points, how far from the first; from what blaze it burns; its size as it catches, and at the widest].
const CLIMB := [[0, 0, 0.0, -1.0, 0, 2], [0, 2, 0.5, 0.08, 0, 1], [2, 2, 0.0, 0.16, 0, 2], [2, 4, 0.5, 0.24, 0, 1], [4, 4, 0.0, 0.32, 0, 2],
	[4, 6, 0.5, 0.4, 0, 1], [6, 6, 0.0, 0.48, 0, 2], [6, 8, 0.5, 0.54, 0, 1], [8, 8, 0.0, 0.6, 1, 3]]
const SPINE := [[10, 0.72, 0, 2], [11, 0.8, 1, 2], [12, 0.88, 2, 3]]
const BACKS := [1, 5, 6]
const FACES := [0, 2, 3]


func draw_body(c: CanvasItem, front: bool) -> void:
	if not _lit() or kit.h._coming > 0.0:
		return
	var up: float = -kit.h._lift
	# (its light behind him: what shows a body of pure shadow)
	if not front:
		var s := (52.0 + 46.0 * _k + 20.0 * _flare) * 2.0
		c.draw_texture_rect(Glow.tex(), Rect2(-s, up - 92.0 - s, s * 2.0, s * 2.0), false, Color(HELL[1], 0.32 + 0.34 * _k + 0.3 * _flare))
	if not kit.move.is_empty():
		return
	var side: int = kit.shown[0]
	var list: int = kit.shown[1]
	if not _at.has(list):
		return
	var by: PackedByteArray = _at[list][side]
	var base := clampi(int(kit.shown[2]), 0, int(_lens[str(list)]) - 1) * _points * 3
	var f := floori(_t * 13.0)
	var hot: bool = kit.hot
	var fam := "w" if hot else "f"
	var back := BACKS.has(side)
	# (his back's: over it where his back is what is seen, else behind him, licking up over his shoulders)
	if back == front:
		for q in SPINE:
			if hot or _k >= float(q[1]):
				var b: int = base + int(q[0]) * 3
				_tongue(c, "%s%d" % [fam, _size(q, 1)], f + int(q[0]) * 5, (by[b] - 128) * 2.0, (by[b + 1] - 160) * 2.0 + up + (6.0 if back else -8.0))
	# (his arms': from the shoulder down to the claw, so that the claw's is over the rest)
	for n in range(CLIMB.size() - 1, -1, -1):
		var q: Array = CLIMB[n]
		if not hot and _k < float(q[3]):
			continue
		for arm in 2:
			var a: int = base + (int(q[0]) + arm) * 3
			var b: int = base + (int(q[1]) + arm) * 3
			# (seen from before him his far arm is seen too, past his body: its fire is on it, not behind it; only its shoulder's is)
			if (by[a + 2] == 1 or (FACES.has(side) and int(q[0]) <= 4)) != front:
				continue
			var x := lerpf(by[a], by[b], q[2]) - 128.0
			var y := lerpf(by[a + 1], by[b + 1], q[2]) - 160.0
			# (Pounce ready: his claws ablaze, white, as high as he burns)
			var claw: bool = n <= 1 and kit.pounce_ready()
			_tongue(c, "w3" if claw else "%s%d" % [fam, _size(q, 3)], f + n * 5 + arm * 3, x * 2.0, y * 2.0 + up + 6.0)


func _size(q: Array, k: int) -> int:
	var from := maxf(0.0, float(q[k]))
	return 3 if kit.hot and int(q[k + 2]) == 3 else roundi(lerpf(float(q[k + 1]), float(q[k + 2]), clampf((_k - from) / maxf(0.05, 1.0 - from), 0.0, 1.0)))


## Over everything: his fire on what burns, the jets of what he rips up, the fires running home.
func draw_air(c: CanvasItem) -> void:
	super(c)
	if kit == null or not is_instance_valid(kit.h):
		return
	var h = kit.h
	if h.monsters != null and not h.in_town:
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead or m.burn_t <= 0.0 or not m.visible:
				continue
			var x := roundf(_gx(m.world.x, m.world.y))
			var y := roundf(_gy(m.world.x, m.world.y))
			var i := floori((_t + m.id * 0.53) / BURN_LOOP * 16.0)
			# (so few burn that each burns hotter: tall tongues of it, as much taller, up its back and out of its shoulders)
			# (Fan the Flames: as much taller again)
			var hotter: float = minf(1.3, _hotter + kit.heat_of(m))
			if hotter > 0.05:
				# (from its feet to over its head: a great one before it, two at its sides, more up its body the hotter)
				var big: float = 1.6 if m.boss else 1.0
				var fa := "w" if hotter > 0.7 else "f"
				var g := floori(_t * 13.0) + int(m.id)
				for q in [[0.0, 30.0, 3, 0.45], [-10.0, 23.0, 2, 0.2], [8.0, 15.0, 2, 0.2], [-8.0, 6.0, 1, 0.7], [12.0, 1.0, 2, 0.7], [0.0, -2.0, 3, 0.0]]:
					if hotter >= float(q[3]):
						_tongue(c, "%s%d" % [fa, clampi(roundi(int(q[2]) - 1.2 * (1.0 - hotter)), 0, 3)], g + int(q[2]) * 3 + int(q[0]), (x + float(q[0]) * big) * 2.0, (y - float(q[1]) * big) * 2.0)
			_piece(c, "burn:%d" % (i % 16), x, y)
			if m.boss:
				_piece(c, "burn:%d" % ((i + 5) % 16), x - 15, y - 12)
				_piece(c, "burn:%d" % ((i + 10) % 16), x + 15, y - 12)
	_draw_tree(c)
	for r in _rips:
		if float(r["t"]) < 0.0:
			continue
		var small: bool = r.get("small", false)
		var u := float(r["t"]) / (0.45 if small else RIP)
		var x := _gx(r["x"], r["y"])
		var y := _gy(r["x"], r["y"])
		if small:
			_tongue(c, "w%d" % maxi(0, roundi(3.0 * (1.0 - u))), floori(_t * 16.0), x * 2.0, (y - u * 10.0) * 2.0)
			continue
		var p = _fp["rip:%d" % mini(13, floori(u * 14.0))]
		c.draw_texture_rect_region(_fsheet, Rect2(roundf(x) * 2.0 - float(p[4]), roundf(y) * 2.0 - float(p[5]), p[2], p[3]), Rect2(p[0], p[1], p[2], p[3]))
	for l in kit.homes + _embers:
		for j in 6:
			var k: float = float(l["t"]) / HOME - j * 0.07
			if k < 0.0:
				continue
			k = k * k
			var x := lerpf(float(l["x"]), h.world.x, k)
			var y := lerpf(float(l["y"]), h.world.y, k)
			var lift := sin(PI * k) * 34.0 + 14.0 + 18.0 * k
			if j == 0:
				_piece(c, "ball:%d" % (floori(_t * 20.0) % 4), _gx(x, y), _gy(x, y) - lift)
			else:
				_tongue(c, "f%d" % (1 if j < 3 else 0), floori(_t * 16.0) + j, _gx(x, y) * 2.0, (_gy(x, y) - lift) * 2.0, 1.0 - j * 0.14)


## The light it casts in the dark: the ring's own reach, the wider the farther; his burning ground; what runs home.
func lights(spot: Callable, fx) -> void:
	super(spot, fx)
	if not _lit():
		return
	var o: Vector2 = kit.h.world
	spot.call(fx.gx(o.x, o.y), fx.gy(o.x, o.y) - 14.0, 34.0 + _r * 22.0, 0.72 + 0.28 * _k)
	for g in kit.grounds:
		spot.call(fx.gx(g["x"], g["y"]), fx.gy(g["x"], g["y"]) - 6.0, 44.0, 0.6)
	for l in kit.homes:
		var k: float = pow(float(l["t"]) / HOME, 2.0)
		spot.call(fx.gx(lerpf(l["x"], o.x, k), lerpf(l["y"], o.y, k)), fx.gy(lerpf(l["x"], o.x, k), lerpf(l["y"], o.y, k)) - 26.0, 22.0, 0.6)


## HIS FALL: sagged onto one knee, he crumbles.
func _fall() -> void:
	var h = kit.h
	if h.alive:
		if h._sprite.material != null and h._sprite.material == _crumble:
			h._sprite.material = null
		return
	var F: Dictionary = kit.N["fall"]
	var u: float = (h._down_for - float(F["sag"])) / float(F["crumble"])
	if u <= 0.0:
		return
	if _crumble == null:
		_crumble = _dissolver(true)
	h._sprite.material = _crumble
	var reg: Rect2 = (h._sprite.texture as AtlasTexture).region
	_crumble.set_shader_parameter("region", Vector4(reg.position.x, reg.position.y, reg.size.x, reg.size.y))
	_crumble.set_shader_parameter("amount", clampf(u, 0.0, 1.0))
	_crumble.set_shader_parameter("dark", clampf(u * 1.5, 0.0, 0.8))
	if u < 1.0 and _rand() < 0.7:
		_mote(h.world.x, h.world.y, {"w": 22.0, "h": 40.0 * (1.0 - u) + 6.0}, true, 36.0)
var _crumble: ShaderMaterial = null


# =====================================================================================================================
# HIS TREE'S LOOKS (demon_tree.gd), all of his own cyan fire:
##   DAMNED SOULS    a horned burning skull torn up out of the dead, its fire streaming behind it as it flies
##   DEVOUR          two rows of great teeth of fire snapping shut on the one he eats
##   HELL ON EARTH   the floor under his ring split open, its cracks burning for four seconds
##   LAST RITES      he rises out of himself, a burning shape of him two and a half times his size, as his fire goes off
##   TERRIBLE ROAR   the same shape thrown out of him by the roar
##   UNQUENCHABLE    his ring a wall of tall fire; a jet under whoever steps through it
##   DRAG TO HELL    chains of fire from his claws to each he drags in
const JAWS := 0.42
const EARTH := 4.0
const SKULL := [
	"X.......X",
	"XX.....XX",
	".XXoooXX.",
	".XoooooX.",
	".o#ooo#o.",
	".o##o##o.",
	".Xoo#ooX.",
	"..XoooX..",
	"..o#o#o..",
	"...X.X..."]
var _embers: Array = []
var _jaws: Array = []
var _earth: Array = []
var _chains: Array = []
var _shapes: Array = []
static var _shape_shader: Shader = null


func _draw_tree(c: CanvasItem) -> void:
	var h = kit.h
	# (the chains: links of fire from between his claws to each one)
	for q in _chains:
		var m = q["m"]
		if not is_instance_valid(m):
			continue
		var a := Vector2(_gx(h.world.x, h.world.y), _gy(h.world.x, h.world.y) - 14.0) * 2.0
		var b := Vector2(_gx(m.world.x, m.world.y), _gy(m.world.x, m.world.y) - 14.0) * 2.0
		var len := a.distance_to(b)
		var fade := clampf((float(q["secs"]) - float(q["t"])) / 0.12, 0.0, 1.0)
		var n := maxi(2, roundi(len / 14.0))
		var side := (b - a).orthogonal().normalized()
		c.draw_line(a, b, Color(HELL[1], 0.45 * fade), 6.0)
		for k in n:
			var u := (k + 0.5) / n
			var p := a.lerp(b, u) + side * sin(u * 14.0 + _t * 40.0) * 3.0
			var dir := (b - a).normalized() * (6.0 if k % 2 == 0 else 3.0)
			c.draw_line(p - dir, p + dir, Color(HELL[2], fade), 5.0 if k % 2 == 0 else 8.0)
		_tongue(c, "w2", floori(_t * 16.0), b.x, b.y + 10.0, fade)
	# (the souls)
	for so in kit.souls:
		var to = so["to"]
		var at := Vector2(_gx(so["x"], so["y"]), _gy(so["x"], so["y"])) * 2.0
		var way := Vector2(0, -1)
		if is_instance_valid(to) and float(so["t"]) >= 0.4:
			way = (Vector2(_gx(to.world.x, to.world.y), _gy(to.world.x, to.world.y)) * 2.0 - at).normalized()
		var rise := smoothstep(0.0, 0.4, float(so["t"]))
		# (it flies in a high arc, over the heads of the rest)
		if is_instance_valid(to):
			at.y -= sin(PI * clampf(1.0 - to.world.distance_to(Vector2(so["x"], so["y"])) / float(so["far"]), 0.0, 1.0)) * 22.0 * float(so["far"])
		at.y -= 20.0 + 44.0 * rise + sin(float(so["t"]) * 11.0) * 5.0
		for k in range(8, 0, -1):
			var p := at - way * k * 12.0 + way.orthogonal() * sin(float(so["t"]) * 16.0 + k * 1.1) * k * 1.4
			_tongue(c, "%s%d" % ["w" if k < 4 else "f", clampi(3 - k / 3, 0, 3)], floori(_t * 16.0) + k * 3, p.x, p.y + 16.0, 1.0 - k * 0.1)
		var s := 5.0 * (0.4 + 0.6 * rise)
		for y in SKULL.size():
			for x in 9:
				var ch: String = SKULL[y][x]
				if ch != ".":
					c.draw_rect(Rect2(at.x + (x - 4.5) * s, at.y + (y - 6.0) * s, s, s), HELL[1] if ch == "X" else (Color("#e8ffff") if ch == "o" else Color("#041821")))
	# (the jaws: wide open, then shut, and a flash of fire as they meet)
	for q in _jaws:
		var u := float(q["t"]) / JAWS
		var shut := smoothstep(0.18, 0.5, u)
		var fade := clampf((1.0 - u) / 0.35, 0.0, 1.0)
		var k := 1.5 if q["big"] else 1.0
		var at := Vector2(_gx(q["x"], q["y"]), _gy(q["x"], q["y"]) - 20.0) * 2.0
		var gap := lerpf(74.0, 3.0, shut) * k
		var w := 62.0 * k
		for up: float in [-1.0, 1.0]:
			var gum := PackedVector2Array()
			for i in 9:
				var v := i / 8.0 * 2.0 - 1.0
				gum.append(at + Vector2(v * w, up * (gap * (1.0 - 0.45 * v * v) + 18.0 * k)))
			for i in range(8, -1, -1):
				var v := i / 8.0 * 2.0 - 1.0
				gum.append(at + Vector2(v * w, up * gap * (1.0 - 0.45 * v * v)))
			c.draw_colored_polygon(gum, Color(HELL[1], 0.85 * fade))
			for i in 6:
				var v := (i + 0.5) / 6.0 * 2.0 - 1.0
				var root := at + Vector2(v * w * 0.94, up * gap * (1.0 - 0.45 * v * v))
				var long := (34.0 if i == 1 or i == 4 else 22.0) * k
				c.draw_colored_polygon(PackedVector2Array([root + Vector2(-9.0 * k, up * 3.0), root + Vector2(9.0 * k, up * 3.0), root + Vector2(0, -up * long)]), Color("#e8ffff", fade))
		if u > 0.45:
			for i in 5:
				_tongue(c, "w%d" % maxi(0, 3 - floori((u - 0.45) * 6.0)), floori(_t * 18.0) + i * 3, at.x + (i - 2) * 22.0 * k, at.y + 14.0, fade)


## The floor under his ring torn open: cracks from under him out to its edge, forking, burning, their fires along them.
func _torn_earth(c: CanvasItem, q: Dictionary, f: int) -> void:
	var u := float(q["t"]) / EARTH
	var a := clampf((1.0 - u) / 0.3, 0.0, 1.0)
	var grown := clampf(float(q["t"]) / 0.18, 0.0, 1.0)
	var o := Vector2(q["x"], q["y"])
	var sd: int = q["seed"]
	# (each crack a jagged split, wide at his feet and run out to nothing: a black gulf, its lips lit, fire deep in it; a fork off each)
	for i in 8:
		var ang := TAU * (i + 0.7 * _hash(sd + i * 5)) / 8.0
		var p := o + Vector2.from_angle(ang) * 0.25
		_crack(c, p, ang, float(q["r"]) * (0.8 + 0.2 * _hash(sd + i)), 26.0, grown, a, sd + i * 31, f, 14)


func _crack(c: CanvasItem, from: Vector2, ang: float, far: float, wide: float, grown: float, a: float, sd: int, f: int, steps: int) -> void:
	var mids := PackedVector2Array()
	var p := from
	var at_fork := Vector2.INF
	for k in steps + 1:
		if float(k) / steps > grown or not _open(p):
			break
		mids.append(Vector2(_gx(p.x, p.y), _gy(p.x, p.y)) * 2.0)
		if k == steps / 3:
			at_fork = p
		p += Vector2.from_angle(ang + (0.75 if k % 2 == 0 else -0.75) * (0.5 + _hash(sd + k * 3))) * far * 1.15 / steps
	if mids.size() < 3:
		return
	for lay in [[1.0, Color(HELL[1], 0.55 * a)], [0.72, Color(0.01, 0.05, 0.08, 0.95 * a)], [0.34, Color(HELL[1], a)], [0.14, Color("#e8ffff", a)]]:
		for k in range(1, mids.size()):
			var w0 := wide * float(lay[0]) * (1.0 - float(k - 1) / mids.size()) * (0.7 + 0.6 * _hash(sd + k - 1))
			var w1 := wide * float(lay[0]) * (1.0 - float(k) / mids.size()) * (0.7 + 0.6 * _hash(sd + k))
			var n := (mids[k] - mids[k - 1]).orthogonal().normalized() * 0.5
			if w0 > 0.8 and (mids[k] - mids[k - 1]).length() > 1.0:
				c.draw_colored_polygon(PackedVector2Array([mids[k - 1] + n * w0, mids[k] + n * maxf(0.4, w1), mids[k] - n * maxf(0.4, w1), mids[k - 1] - n * w0]), lay[1])
	for k in range(1, mids.size(), 3):
		_tongue(c, "f%d" % (2 if k < 5 else 1), f + sd + k * 3, mids[k].x, mids[k].y, a)
	if steps > 8 and at_fork != Vector2.INF:
		_crack(c, at_fork, ang + (0.8 if sd % 2 == 0 else -0.8), far * 0.5, wide * 0.55, clampf(grown * 2.0 - 1.0, 0.0, 1.0), a, sd + 7, f, 7)


## A burning shape of him, as he is in this picture, thrown up out of him to `big` times his size over `secs`.
func _shape_of_him(big: float, secs: float) -> void:
	var src: Sprite2D = kit.h._sprite
	if src == null or src.texture == null:
		return
	if _shape_shader == null:
		_shape_shader = Shader.new()
		_shape_shader.code = """shader_type canvas_item;
uniform float shown = 1.0;
void fragment() {
	vec2 p = TEXTURE_PIXEL_SIZE * 2.0;
	float a = texture(TEXTURE, UV).a;
	float r = min(min(texture(TEXTURE, UV + vec2(p.x, 0.0)).a, texture(TEXTURE, UV - vec2(p.x, 0.0)).a), min(texture(TEXTURE, UV + vec2(0.0, p.y)).a, texture(TEXTURE, UV - vec2(0.0, p.y)).a));
	float glow = texture(TEXTURE, UV).b;
	vec3 c = mix(vec3(0.13, 0.82, 0.88), vec3(0.91, 1.0, 1.0), clamp((1.0 - r) + step(0.5, glow), 0.0, 1.0));
	COLOR = vec4(c, a * shown * mix(0.55, 1.0, clamp((1.0 - r) + step(0.5, glow), 0.0, 1.0)));
}"""
	var sp := Sprite2D.new()
	sp.texture = src.texture
	sp.centered = src.centered
	sp.offset = src.offset
	sp.position = src.position
	sp.scale = src.scale
	sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var mat := ShaderMaterial.new()
	mat.shader = _shape_shader
	sp.material = mat
	kit.h.add_child(sp)
	kit.h.move_child(sp, src.get_index())
	_shapes.append({"n": sp, "t": 0.0, "secs": secs, "big": big, "k": src.scale})


func _shapes_go(dt: float) -> void:
	for i in range(_shapes.size() - 1, -1, -1):
		var g: Dictionary = _shapes[i]
		g["t"] = float(g["t"]) + dt
		var u := float(g["t"]) / float(g["secs"])
		if not is_instance_valid(g["n"]) or u >= 1.0:
			if is_instance_valid(g["n"]):
				g["n"].queue_free()
			_shapes.remove_at(i)
			continue
		var out := 1.0 - pow(1.0 - minf(1.0, u / 0.35), 3.0)
		g["n"].scale = (g["k"] as Vector2) * lerpf(1.0, float(g["big"]), out)
		g["n"].material.set_shader_parameter("shown", 1.0 - smoothstep(0.45, 1.0, u))
