## THE WARDEN'S GATE (act1/warden_anew.gd; its pictures: tools/warden_gate_bake.ts, src/art/warden_prison.ts greatGate, wallPoint). His hall is cut in
## two and one half of it struck:
##   falls   0.7 s   the chains scream; a gate drops across the middle row of the hall and strikes the floor. One door stands open in it, two tiles
##                   wide. Its bars are a wall to every body and every shot (floor_map.gd shut); he and the hero see through them (bars).
##   red     5 s the first time, 4.2 s after     the half the hero stands in: the joints of its floor light one after another from the far wall to the
##                   gate, and the shadows of the points that hang over it grow and sharpen.
##   down    1.1 s   the wall of spikes comes down out of the dark: 30% of the hero's life, and half a second between the points; the Warden 12% of
##                   his and 2.5 s on his face; his dead under it are gone. It stands in the floor.
##   rise    1.5 s   points and gate go up again on their chains. The holes crumble shut one after another.
## And the picture drawn back from the moment it falls, so that the door, the red half and he are all in it.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")

const FALLS := 0.7
const DROP := 0.3
const RED_FIRST := 5.0
const RED := 4.2
const DOWN := 1.1
const RISE := 1.5
const HERO_LOSES := 0.3
const HERO_LIES := 0.5
## (how far up the wall of spikes hangs unseen; how long it is in the air)
const HIGH := 460.0
const COMES := 0.2
const BACK := 0.74
const EASE := 2.6

static var _data := {}
static var _tex: Texture2D = null

const FightMix := preload("res://scripts/fight_mix.gd")
var rules
var boss
var mgr
var phase := "none"
var t := 0.0
var room := Rect2()
## (the gate's row; its door's middle)
var row := 0
var door := Vector2.ZERO
var red := Rect2()
## (which side of the row is red: 1 nearer the eye, -1 beyond it)
var side := 1
var times := 0
var zoom := 1.0
var lean := Vector2.ZERO
var _bars: Array = []
var _points: Array = []
## (how long it takes till the last of his spikes' holes is shut; the next gate is 27 s after the last strike)
const CRUMBLE := 14.0
var _holes := {1: [], -1: []}
var _joints: MeshInstance2D
var _mat: ShaderMaterial
var _was := {}
var _door_flow := PackedInt32Array()
var _out_flow := PackedInt32Array()
var _lamp: Node2D
var _snd := 0


func _ready() -> void:
	process_priority = 100
	var P := Hall.plan()
	if P.is_empty():
		return
	room = Rect2(P["room"][0], P["room"][1], P["room"][2], P["room"][3])
	row = int(room.position.y) + int(room.size.y) / 2
	door = Vector2(room.position.x + floorf(room.size.x / 2.0), row + 0.5)
	if _data.is_empty():
		_data = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/warden_gate.json"))
		_tex = load("res://assets/monsters/warden_gate.png")


## (no hall of his here: no gate)
func closed() -> bool:
	return room.size.x <= 0.0


func red_secs() -> float:
	return RED_FIRST if times == 0 else RED


func side_of(p: Vector2) -> int:
	return 1 if p.y > row + 0.5 else -1


func is_red(p: Vector2) -> bool:
	return phase in ["red", "down"] and side_of(p) == side and absf(p.y - row - 0.5) > 0.5


## Where he waits out of it: beyond the door, room left for whoever comes through.
func stand_off() -> Vector2:
	var s := side if phase == "red" else side_of(mgr.hero.world)
	var at := door + Vector2(2.6, -4.2 * s)
	for k in 12:
		var q: Vector2 = at + Vector2.from_angle(k * 2.4) * (k * 0.3)
		if mgr.clear(q.x, q.y, 0.42):
			return q
	return door + Vector2(0, -2.5 * s)


func flow_door(p: Vector2) -> Vector2:
	if _door_flow.is_empty():
		_door_flow = mgr.flow_to(door)
	return mgr.flow_dir(p, _door_flow)


func way_to_door(p: Vector2) -> float:
	flow_door(p)
	var c := _door_flow[floori(p.y) * mgr.map.w + floori(p.x)]
	return c / 10.0 if c >= 0 else 99.0


func flow_out(p: Vector2) -> Vector2:
	if _out_flow.is_empty():
		_out_flow = mgr.flow_to(stand_off())
	var to := stand_off() - p
	return to.normalized() if to.length() < 0.8 else mgr.flow_dir(p, _out_flow)


# --- its pictures ---

func _pic(name: String, x0 := 0, w := -1) -> Sprite2D:
	var q: Array = _data["pics"][name]
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex
	s.region_enabled = true
	s.region_rect = Rect2(int(q[0]) + x0, q[1], int(q[2]) - x0 if w < 0 else w, q[3])
	s.offset = -Vector2(int(q[4]) - x0, q[5])
	s.set_meta("at", s.offset)
	return s


## A piece of the gate `n` tiles long about `x`, in strips a tile wide, each standing at its own place (what is before the bars and what is behind).
func _piece(name: String, x: float, n: int) -> void:
	var q: Array = _data["pics"][name]
	var u: Array = _data["pics"][name + "up"]
	for k in n:
		var both: Array = []
		for p: Array in [q, u]:
			var a := 0 if k == 0 else int(p[4]) + (k - n / 2) * 32
			var b := int(p[2]) if k == n - 1 else int(p[4]) + (k + 1 - n / 2) * 32
			var s := _pic(name if p == q else name + "up", a, b - a)
			# (its own tile's place, the picture where the whole of it has it)
			var mid := (k + 0.5 - n / 2.0)
			s.position = Iso.to_screen(x + mid, row + 0.5)
			s.offset -= Vector2(mid * 32.0, mid * 16.0)
			s.set_meta("at", s.offset)
			mgr.stands.add_child(s)
			both.append(s)
		_bars.append(both)


func _hang(lift: float) -> void:
	for b in _bars:
		b[0].visible = lift <= 0.0
		b[1].visible = lift > 0.0
		b[1].offset = (b[1].get_meta("at") as Vector2) - Vector2(0, roundf(lift - float(_data["up"])))
		b[1].modulate.a = clampf((HIGH - lift) / 90.0, 0.0, 1.0)


## WHERE HIS STONE CAME DOWN: a flag broken and beaten in. Four stay at the most: with the fifth the oldest goes.
const DENTS := 4
var _dents: Array = []


func dent(at: Vector2) -> void:
	var s := lie(at, "dent%d" % (int(at.x * 7.0 + at.y * 13.0) % 4), true)
	_dents.append(s)
	while _dents.size() > DENTS:
		var old = _dents.pop_front()
		if is_instance_valid(old):
			var tw: Tween = old.create_tween()
			tw.tween_property(old, "modulate:a", 0.0, 0.8)
			tw.tween_callback(old.queue_free)


## Something lying on his floor, there for good: under everyone's feet, or standing among them.
func lie(at: Vector2, name: String, flat := true) -> Sprite2D:
	var s := _pic(name)
	s.position = Iso.to_screen(at.x, at.y)
	(mgr.main.look.flat_layer if flat and mgr.main != null else mgr.stands).add_child(s)
	return s


## STONE DUST, thrown out low along the floor and gone in half a second.
class Dust extends Node2D:
	var n := 8
	var wide := 1.0
	var t := 0.0
	var seed := 0.0

	func _r(a: float, b: float) -> float:
		var v := sin((a + seed) * 12.9898 + b * 78.233) * 43758.5453
		return v - floorf(v)

	func _process(dt: float) -> void:
		t += dt
		if t > 0.5:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		var u := t / 0.5
		for i in n:
			var a := (i + _r(i, 1.0)) * TAU / n
			var out := (18.0 + 58.0 * _r(i, 2.0)) * wide * (1.0 - (1.0 - u) * (1.0 - u))
			var big := (10.0 + 16.0 * _r(i, 3.0)) * wide * (0.6 + 0.6 * u) * (1.0 - 0.75 * u * u)
			var p := Vector2(cos(a) * out, sin(a) * out * 0.5 - 20.0 * u * _r(i, 4.0))
			var c := Color("#8d8494").lerp(Color("#c9c0c4"), _r(i, 5.0))
			for q in [[0.0, 0.0, 1.0], [-0.45, 0.2, 0.7], [0.45, 0.25, 0.65]]:
				var b: float = big * q[2]
				draw_rect(Rect2((p + Vector2(q[0], q[1]) * big - Vector2(b, b * 0.7) / 2.0).snapped(Vector2(2, 2)), Vector2(b, b * 0.7).snapped(Vector2(2, 2))), Color(c.darkened(0.25 * q[1] * 4.0), 0.85 if u < 0.6 else 0.45))


func dust(at: Vector2, n: int, wide: float) -> void:
	var d := Dust.new()
	d.n = n
	d.wide = wide
	d.seed = at.x * 3.1 + at.y * 7.7
	d.position = Iso.to_screen(at.x, at.y) + Vector2(0, 2)
	mgr.stands.add_child(d)


## THE RED: laid once, all of it, each part with when its turn comes; the shader lights it. COLOR.r: how far on its way from the wall to the gate; .g: a
## joint 0, a stone's own redness 0.5, a point's shadow 1; .b: a joint's own strength.
const REDS := """shader_type canvas_item;
render_mode unshaded;
uniform float front = 0.0;
uniform float near = 0.0;
uniform float struck = 0.0;
uniform float all = 1.0;
varying vec4 q;
void vertex() { q = COLOR; }
void fragment() {
	float lit = clamp((front - q.r) * 9.0, 0.0, 1.0);
	float edge = lit * clamp(1.0 - (front - q.r) * 5.0, 0.0, 1.0);
	vec3 c = vec3(0.0);
	float a = 0.0;
	if (q.g < 0.25) {
		float m = abs(UV.y - 0.5) * 2.0;
		c = m < 0.45 ? mix(vec3(0.95, 0.16, 0.34), vec3(1.0, 0.72, 0.66), max(edge, step(0.8, q.b) * 0.7) + near * 0.35) : vec3(0.5, 0.05, 0.2);
		a = lit * (0.55 + 0.45 * max(edge, near)) * step(0.1, q.b);
	} else if (q.g < 0.75) {
		c = mix(vec3(0.62, 0.03, 0.14), vec3(1.0, 0.3, 0.3), max(edge * 0.5, struck));
		a = lit * (0.24 + 0.1 * near) + struck * 0.5;
	} else {
		vec2 p = abs(floor((UV - 0.5) * 24.0) + 0.5) / 12.0;
		float size = 0.12 + 0.88 * near;
		float d = max(p.x, p.y);
		float soft = 0.7 * (1.0 - near) + 0.02;
		c = vec3(0.03, 0.01, 0.09);
		a = lit * floor(clamp((size - d) / soft, 0.0, 1.0) * 4.0 + 0.5) / 4.0 * (0.35 + 0.5 * near) * (1.0 - struck);
	}
	COLOR = vec4(c, a * all);
}"""


func _h(a: float, b: float) -> float:
	var v := sin(a * 12.9898 + b * 78.233) * 43758.5453
	return v - floorf(v)


func _lay_red() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var far := red.position.y if side < 0 else red.end.y
	var deep := red.size.y
	var quad := func(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
		for v in [[a, Vector2(0, 0)], [b, Vector2(1, 0)], [c, Vector2(1, 1)], [a, Vector2(0, 0)], [c, Vector2(1, 1)], [d, Vector2(0, 1)]]:
			var s := Iso.to_screen(v[0].x, v[0].y)
			st.set_color(col)
			st.set_uv(v[1])
			st.add_vertex(Vector3(s.x, s.y, 0))
	var M = mgr.map
	var on := func(x: int, y: int) -> bool: return M.walkable(x, y) or M.open_at(x, y)
	for y in range(int(red.position.y), int(red.end.y)):
		for x in range(int(red.position.x), int(red.end.x)):
			if not on.call(x, y):
				continue
			var k := absf(y + 0.5 - far) / deep * 0.92 + 0.08 * _h(x, y)
			quad.call(Vector2(x, y), Vector2(x + 1, y), Vector2(x + 1, y + 1), Vector2(x, y + 1), Color(k, 0.5, 0.0))
	for y in range(int(red.position.y), int(red.end.y)):
		for x in range(int(red.position.x), int(red.end.x)):
			if not on.call(x, y):
				continue
			# (the paving's own rows, a stone a tile, every other row half a stone on)
			var k := absf(y + 0.5 - far) / deep * 0.92
			var w := 0.055
			quad.call(Vector2(x, y - w), Vector2(x + 1, y - w), Vector2(x + 1, y + w), Vector2(x, y + w), Color(k + 0.08 * _h(x, y * 3.0), 0.0, _h(x * 7.1, y * 3.3)))
			var s := 0.5 if y % 2 else 0.0
			var a := Vector2(x + s, y)
			quad.call(a + Vector2(w, 0), a + Vector2(w, 1), a + Vector2(-w, 1), a + Vector2(-w, 0), Color(k + 0.08 * _h(x * 5.0, y), 0.0, _h(x * 2.7, y * 9.1)))
	for p in _points:
		var c: Vector2 = p["at"]
		var k := absf(c.y - far) / deep * 0.92
		var w := 0.46
		quad.call(c + Vector2(-w, -w), c + Vector2(w, -w), c + Vector2(w, w), c + Vector2(-w, w), Color(k, 1.0, 0.0))
	_joints = MeshInstance2D.new()
	_joints.mesh = st.commit()
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = REDS
	_joints.material = _mat
	mgr.main.look.flat_layer.add_child(_joints)


## The light of the way out, on the floor before its door.
class Lamp extends Node2D:
	var k := 0.0

	func _init() -> void:
		var m := CanvasItemMaterial.new()
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		material = m

	func _draw() -> void:
		for i in 6:
			var w := 128.0 * (1.0 - i * 0.155)
			var P := PackedVector2Array()
			for j in 40:
				var a := j * TAU / 40.0
				var n := 1.0 + 0.04 * sin(j * 2.3 + i)
				P.append((Vector2(cos(a) * w * n, sin(a) * w * 0.5 * n) / 2.0).floor() * 2.0)
			draw_colored_polygon(P, Color(0.95, 0.5, 0.16, 0.075 * k))


# --- what it does ---

## (his stone has struck: the chains let go)
func begin() -> void:
	if phase != "none" or closed():
		return
	phase = "falls"
	t = 0.0
	_snd = 0
	var x := door.x
	_piece("door", x, 4)
	var c := x - 3.0
	while c > room.position.x - 0.5:
		_piece("bars", c, 2)
		c -= 2.0
	c = x + 3.0
	while c < room.end.x + 0.5:
		_piece("bars", c, 2)
		c += 2.0
	_hang(HIGH)
	_lamp = Lamp.new()
	_lamp.position = Iso.to_screen(door.x, door.y)
	mgr.main.look.flat_layer.add_child(_lamp)


func _land() -> void:
	phase = "red"
	t = 0.0
	var h = mgr.hero
	side = side_of(h.world)
	red = Rect2(room.position.x, row + 1, room.size.x, room.end.y - row - 1) if side > 0 else Rect2(room.position.x, room.position.y, room.size.x, row - room.position.y)
	var M = mgr.map
	_was = {}
	for x in range(int(room.position.x) - 1, int(room.end.x) + 1):
		var i: int = row * M.w + x
		if x >= int(door.x) - 1 and x < int(door.x) + 1:
			continue
		_was[i] = [int(M.walk[i]), int(M.shut[i])]
		M.walk[i] = 0
		M.shut[i] = 1
		M.bars[i] = true
	# (whoever stands under it is thrust out to his own side of it)
	for who in [h] + mgr.list:
		if is_instance_valid(who) and absf(who.world.y - row - 0.5) < 0.9 and absf(who.world.x - door.x) > 0.7 and room.grow(1.0).has_point(who.world):
			who.world.y = row + 0.5 + 0.95 * side_of(who.world)
	_out_flow = PackedInt32Array()
	_door_flow = PackedInt32Array()
	_hang(0.0)
	h.kick(9.0)
	mgr.sfx.play("warden_gate")
	for x in range(int(room.position.x), int(room.end.x)):
		dust(Vector2(x + 0.5, row + 0.5), 5, 0.8)
	_points = []
	for p in _holes[side]:
		if is_instance_valid(p):
			p.queue_free()
	_holes[side] = []
	var y := red.position.y + 1.0
	while y < red.end.y - (1.3 if side > 0 else 0.0):
		var x := red.position.x + 1.0
		while x < red.end.x - 1.3:
			if M.walkable(floori(x), floori(y)) or M.walkable(floori(x) - 1, floori(y) - 1):
				_points.append({"at": Vector2(x, y), "up": null, "in": null})
			x += 2.0
		y += 2.0
	_lay_red()
	if rules != null:
		rules._tell("red %s, %.1f s" % ["near half" if side > 0 else "far half", red_secs()])


## The wall of spikes strikes.
func _strike() -> void:
	phase = "down"
	t = 0.0
	times += 1
	var h = mgr.hero
	h.kick(12.0)
	mgr.sfx.play("warden_spikes")
	for p in _points:
		if p["up"] != null:
			p["up"].visible = false
		var clear := true
		for who in [h, boss]:
			if is_instance_valid(who) and who.world.distance_to(p["at"]) < (0.75 if who == h else 1.25):
				clear = false
		var hole := _pic("hole%d" % int(_h(p["at"].x, p["at"].y) * 3.99))
		hole.position = Iso.to_screen(p["at"].x, p["at"].y)
		hole.visible = false
		mgr.main.look.flat_layer.add_child(hole)
		_holes[side].append(hole)
		# (none stands in whom it has struck: he lies between them)
		if clear:
			var s := _pic("in%d" % int(_h(p["at"].y, p["at"].x) * 2.99))
			s.position = Iso.to_screen(p["at"].x, p["at"].y)
			mgr.stands.add_child(s)
			p["in"] = s
		if int(p["at"].x + p["at"].y) % 4 < 2:
			dust(p["at"], 5, 0.9)
	if h.alive and is_red(h.world) and not h.untouched():
		h.hurt_by(floorf(h.max_life * HERO_LOSES), "phys", [], {}, null, Vector2.INF, true)
		h.root_t = maxf(h.root_t, HERO_LIES)
		rules._tell("the hero under it")
	for m in mgr.list.duplicate():
		if is_instance_valid(m) and m != boss and not m.dead and is_red(m.world):
			m._take(m.max_life * 10.0, "phys", false, false, [], false, false)
	if is_instance_valid(boss) and not boss.dead and is_red(boss.world):
		rules.struck_down(boss)
		if not boss.dead:
			rules.later(self, 0.1, mgr.sfx, "warden_pain" if times % 2 == 1 else "warden_grunt")
	else:
		rules._tell("he is out of it")
	rules.due = rules.clock + rules.EVERY
	rules.quiet = maxf(rules.quiet, rules.clock + 5.0)


func _process(dt: float) -> void:
	if closed() or mgr == null or mgr.hero == null or get_tree().paused:
		return
	t += dt
	match phase:
		"falls":
			if _snd == 0:
				_snd = 1
				mgr.sfx.play("warden_chains")
				# (his one cry of the fight, over the first of them)
				if times == 0:
					mgr.sfx.play("warden_roar")
			var k := clampf((t - (FALLS - DROP)) / DROP, 0.0, 1.0)
			_hang(maxf(1.0, HIGH * (1.0 - k * k)))
			_lamp.k = k
			_lamp.queue_redraw()
			if t >= FALLS:
				_land()
		"red":
			var long := red_secs()
			var k := t / long
			_mat.set_shader_parameter("front", minf(1.2, k / 0.6 * 1.1))
			_mat.set_shader_parameter("near", clampf(k, 0.0, 1.0) ** 1.6)
			_hang(0.0 if t > 0.09 else 0.0)
			if t >= long - COMES:
				_come(1.0 - (long - t) / COMES)
			if t >= long:
				_strike()
		"down":
			_mat.set_shader_parameter("struck", clampf(1.0 - t / 0.35, 0.0, 1.0))
			_mat.set_shader_parameter("all", clampf(1.0 - (t - 0.35) / 0.5, 0.0, 1.0))
			if t >= DOWN:
				phase = "rise"
				t = 0.0
				mgr.sfx.play("warden_haul")
				rules.later(self, 1.35, mgr.sfx, "warden_haul", -4.4)
				# (THEY CRUMBLE SHUT, one after another, from the gate outward: the last long before the next gate)
				var hs: Array = _holes[side].duplicate()
				hs.sort_custom(func(a, b): return absf(Iso.to_world(a.position).y - row) + 3.0 * _h(a.position.x, 1.0) < absf(Iso.to_world(b.position).y - row) + 3.0 * _h(b.position.x, 1.0))
				for i in hs.size():
					var h: Node2D = hs[i]
					h.visible = true
					var tw: Tween = h.create_tween()
					tw.tween_interval(1.2 + CRUMBLE * i / maxf(1.0, hs.size() - 1))
					tw.tween_callback(func() -> void: dust(Iso.to_world(h.position), 2, 0.45))
					tw.tween_property(h, "scale", Vector2(0.72, 0.5), 0.2)
					tw.parallel().tween_property(h, "modulate:a", 0.0, 0.32)
				_open()
		"rise":
			# (hauled up link by link, slow and then quicker)
			var k := clampf(t / RISE, 0.0, 1.0)
			var lift := maxf(1.0, floorf(HIGH * (0.35 * k + 0.65 * k * k) / 9.0) * 9.0)
			_hang(lift)
			_raise(lift)
			_lamp.k = 1.0 - k
			_lamp.queue_redraw()
			if k >= 1.0:
				_clear_all()
	_thin(dt)
	_camera(dt)


## (the hero beyond the bars is seen: those right before him let him through)
func _thin(dt: float) -> void:
	var h = mgr.hero
	var at := Iso.to_screen(h.world.x, h.world.y)
	for b in _bars:
		var s: Sprite2D = b[0]
		var over: bool = h.world.y < row + 0.4 and absf(s.position.x - at.x) < 44.0 and s.position.y - at.y < 170.0
		# (and he, big as he is, a little)
		if not over and is_instance_valid(boss) and boss.world.y < row + 0.4:
			var him := Iso.to_screen(boss.world.x, boss.world.y)
			over = absf(s.position.x - him.x) < 62.0 and s.position.y - him.y < 190.0
		s.modulate.a = move_toward(s.modulate.a, 0.38 if over else 1.0, dt * 5.0)


## (the points in the air, `k` of the way down; the far edge of the wall a hair before the near)
func _come(k: float) -> void:
	for p in _points:
		if p["up"] == null:
			var s := _pic("up")
			s.position = Iso.to_screen(p["at"].x, p["at"].y)
			mgr.stands.add_child(s)
			p["up"] = s
		var u := clampf(k * 1.12 - 0.12 * (p["at"].y - red.position.y) / red.size.y, 0.0, 1.0)
		var lift := HIGH * (1.0 - u * u)
		p["up"].offset = (p["up"].get_meta("at") as Vector2) - Vector2(0, roundf(lift))
		p["up"].modulate.a = clampf((HIGH - lift) / 60.0, 0.0, 1.0)


func _raise(lift: float) -> void:
	for p in _points:
		if p["in"] != null:
			p["in"].queue_free()
			p["in"] = null
		if p["up"] != null:
			p["up"].visible = true
			p["up"].offset = (p["up"].get_meta("at") as Vector2) - Vector2(0, lift)
			p["up"].modulate.a = clampf((HIGH - lift) / 90.0, 0.0, 1.0)


func _open() -> void:
	var M = mgr.map
	for i in _was:
		M.walk[i] = _was[i][0]
		M.shut[i] = _was[i][1]
		M.bars.erase(i)
	_was = {}


func _clear_all() -> void:
	phase = "none"
	for b in _bars:
		b[0].queue_free()
		b[1].queue_free()
	_bars = []
	for p in _points:
		for k in ["up", "in"]:
			if p[k] != null:
				p[k].queue_free()
	_points = []
	if _joints != null:
		_joints.queue_free()
		_joints = null
	if _lamp != null:
		_lamp.queue_free()
		_lamp = null


## He has fallen, or the hero has: it goes up, and nothing is struck.
func over() -> void:
	if phase == "red" or phase == "falls":
		_open()
		if _mat != null:
			_mat.set_shader_parameter("all", 0.0)
		phase = "rise"
		t = 0.0


## THE PICTURE DRAWN BACK while it is down (as act1/stone.gd does it for floor 10's boss), over the hero's own camera.
func _camera(dt: float) -> void:
	var cam: Camera2D = mgr.hero._cam
	if cam == null:
		return
	if not mgr.hero.alive and phase != "none":
		over()
	var on := phase in ["falls", "red", "down"]
	var want := BACK if on else 1.0
	if want == zoom and lean == Vector2.ZERO and want == 1.0:
		return
	zoom += (want - zoom) * (1.0 - exp(-dt * EASE))
	if absf(want - zoom) < 0.003:
		zoom = want
	var to := Vector2.ZERO
	if on:
		var s := side if phase != "falls" else side_of(mgr.hero.world)
		var mid := Vector2(room.get_center().x, row + 0.5 + s * room.size.y * 0.2)
		var at := Iso.to_screen(mid.x, mid.y)
		var me := Iso.to_screen(mgr.hero.world.x, mgr.hero.world.y)
		var view: Vector2 = cam.get_viewport().get_visible_rect().size / BACK
		to = (at + Vector2(0, -40) - me) * 0.75
		# (he is never nearer the picture's edge than a sixth of it)
		to = to.clamp(-view * 0.33, view * 0.33)
	lean += (to - lean) * (1.0 - exp(-dt * EASE))
	if not on and lean.length() < 1.0:
		lean = Vector2.ZERO
	cam.zoom = Vector2(zoom, zoom)
	# (told to the hero's own camera, which puts it there with his next step: whatever is laid by where the camera looks goes with it)
	mgr.hero.lean = lean


func _exit_tree() -> void:
	if not _was.is_empty() and mgr != null and is_instance_valid(mgr):
		_open()
	if mgr != null and is_instance_valid(mgr) and mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero._cam != null and zoom != 1.0:
		mgr.hero._cam.zoom = Vector2.ONE
		mgr.hero.lean = Vector2.ZERO
