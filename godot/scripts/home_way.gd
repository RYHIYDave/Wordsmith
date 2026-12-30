## THE WAYPOINT HOME (one_floor.gd ONE_FLOOR): at the end of a floor, its boss dead, what takes him home. Its pictures:
## src/art/home_way.ts, assets/home_way.
##   1, IN THE WAY OUT: the floor's own way out bursts open as it does today, and the ring lies in it: on the landing two steps down
##     the stairwell (floors 1 and 2), on the ground inside a cave's mouth, a doorway, a gate (the tile he is taken on). As the way
##     stands open the ring wakes and its light comes up out of it, over the stone round it (`_relit`: the way's own pictures lit).
##   2, OUT OF THE FLOOR: a while after he falls the floor by him splits, light in the splits; it bursts, and a round of dressed stone
##     three tiles across comes up through it with three standing stones round its far side, in heaves; they set, their cuts light one
##     after another, and the light stands up out of the ring. Clear of the body, of the hero, and of what lies on the floor.
## He walks onto it and is taken by its light: the last steps are walked for him, the light closes over him, and he is in town.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const OneFloor := preload("res://scripts/one_floor.gd")
const BossEnd := preload("res://scripts/boss_end.gd")
const DIR := "res://assets/home_way/"

## (2) its times, seconds from the boss's fall: the floor begins to split; bursts; the stones up; set; their cuts light, one after
## another; the ring's; his to walk onto.
const SPLIT := 1.3
const BURST := 2.1
const UP := 3.9
const LIT := [4.15, 4.4, 4.65]
const RING := 4.95
const OPEN := 5.2
## (1) how long its waking takes, from the way's standing open
const WAKE := 0.9
## how long the light takes him: closing over him; then gone
const CLOSE := 0.55
const TAKE := 1.05
## (THE WAY THROUGH, portal_fall.gd: one flies into the light while it still has him, and that brings its own sounds: home_light.gd)
var takes := TAKE
## (2) the standing stones: where from the ring's middle (tiles), which, when each comes up after the burst
const STONES := [[Vector2(-1.5, 1.5), "low", 0.25], [Vector2(1.5, -1.5), "low", 0.45], [Vector2(-1.5, -1.5), "tall", 0.0]]
const WELL_AT := Vector2(1.42, 0.62)

## THE LIGHT standing up out of the ring: a round shaft of it, `ab` its foot's half width and half height, `tall` how high it fades
## out, `k` how strong; `flare` closes it, white, over whoever stands in it.
const BEAM := """
shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;
uniform vec2 size;
uniform vec2 foot;
uniform vec2 ab;
uniform float tall = 200.0;
uniform float k = 0.0;
uniform float flare = 0.0;
uniform float t = 0.0;
float h1(float n) { return fract(sin(n * 91.7) * 4375.5); }
void fragment() {
	vec2 p = floor(UV * size / 2.0) * 2.0 + 1.0 - foot;
	float dx = p.x / ab.x;
	if (abs(dx) >= 1.0) { discard; }
	float rim = sqrt(1.0 - dx * dx);
	float up = ab.y * rim - p.y;
	if (up < 0.0) { discard; }
	float high = clamp(up / (tall * (0.55 + 0.45 * rim)), 0.0, 1.0);
	float fade = pow(1.0 - high, 1.6);
	// (its shafts, each going up at its own pace)
	float c = floor(p.x / 4.0);
	float s = fract(up / (70.0 + 60.0 * h1(c)) - t * (0.5 + 0.7 * h1(c + 7.0)) + h1(c + 3.0));
	float shaft = 0.55 + 0.45 * smoothstep(0.35, 1.0, s) * step(0.35, h1(c + 11.0));
	float i = k * fade * shaft * (0.45 + 0.55 * rim);
	i = floor(i * 9.0 + 0.5) / 9.0;
	vec3 col = mix(vec3(0.09, 0.62, 0.72), vec3(0.75, 1.0, 0.98), clamp(i * 1.1, 0.0, 1.0)) * i;
	float cover = i * 0.25;
	float core = step(abs(dx), flare * 1.02) * step(high, 0.35 + 0.65 * flare) * step(0.01, flare);
	vec3 hot = mix(vec3(1.0), vec3(0.72, 1.0, 0.97), smoothstep(0.45, 0.9, abs(dx) / max(flare, 0.01)));
	float f = core * clamp(fade * 2.4, 0.0, 1.0);
	COLOR = vec4(mix(col, hot, f), max(cover, f));
}
"""
## A picture lit from the ring (added over itself): `at` the ring's middle in the picture's own place, `r` how far its light goes.
const RELIT := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform vec2 at;
uniform float r = 90.0;
uniform float k = 0.0;
varying vec2 v;
void vertex() { v = VERTEX; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float d = clamp(1.0 - length((v - at) * vec2(1.0, 1.35)) / r, 0.0, 1.0);
	d = floor(d * 7.0 + 0.5) / 7.0;
	float g = dot(c.rgb, vec3(0.3, 0.5, 0.2)) + 0.05;
	COLOR = vec4(vec3(0.25, 1.35, 1.55) * g * d * k * 1.7, c.a);
}
"""
## A thing coming up out of the floor: what of it is below the floor's line is not drawn (`foot`: its foot's half width and height;
## `lie`: where its foot is drawn in the picture's own place).
const RISE := """
shader_type canvas_item;
uniform vec2 foot;
uniform float square = 0.0;
varying vec2 v;
void vertex() { v = VERTEX; }
uniform float lie = 0.0;
void fragment() {
	float x = clamp(abs(v.x) / foot.x, 0.0, 1.0);
	float line = foot.y * mix(sqrt(1.0 - x * x), 1.0 - x, square);
	if (v.y - lie > line + 0.5) { discard; }
}
"""
## (of the stairwell, its near kerb alone, over whoever stands on the landing: `way` 1 where it goes down along y)
const KERB := """
shader_type canvas_item;
varying vec2 v;
uniform float way = 0.0;
void vertex() { v = VERTEX; }
void fragment() {
	vec2 q = vec2(mix(v.x, -v.x, way) / 32.0, (v.y + 6.0) / 16.0);
	float al = (q.x + q.y) / 2.0;
	float ac = (q.y - q.x) / 2.0;
	if (ac < 1.25 && al < 2.4) { discard; }
}
"""

static var _pics := {}
static var _sheet: Texture2D = null
static var _white: Texture2D = null
static var _glow: Texture2D = null

var main
var map
var hero
var monsters
var look
var sfx

## "" the boss alive (or his way not yet open); "coming"; "open"; "taking"; "gone"
var state := ""
## the floor's boss has fallen
var won := false
var at := Vector2.INF
var mode := 0
## seconds since it began to come
var t := 0.0
var _take_t := -1.0
var _from := Vector2.ZERO
var _clock := 0.0
var _sink := 0.0
var _unhurt := false
## (1) where he is taken from: the tiles, or the stairwell's top step
var _way := ""
var _reach := 0.0
var _heard := {}
## its nodes: [node, the picture's name, lit?]
var _n := {}
var _bits: Array = []
var _relit: Array = []
var _tint := Color.WHITE
var _tall := 230.0
var _over: Array = []


func _ready() -> void:
	mode = OneFloor.ONE_FLOOR
	z_index = 0
	if _pics.is_empty():
		var P := preload("res://scripts/packed.gd")
		_pics = JSON.parse_string(P.text(DIR + "pics.json"))
		_sheet = P.pic(DIR + "pics.png")
		var im := Image.create(2, 2, false, Image.FORMAT_RGBA8)
		im.fill(Color.WHITE)
		_white = ImageTexture.create_from_image(im)


## Is it there, his to walk onto?
func open() -> bool:
	return state == "open"


func _boss_down() -> bool:
	var had := false
	for m in monsters.list:
		if is_instance_valid(m) and m.boss:
			had = true
			if not m.dead:
				return false
	return had or monsters.boss_fell


func _process(dt: float) -> void:
	if hero == null or monsters == null or main == null or state == "gone":
		return
	if _in_t >= 0.0:
		_step_in(dt)
	_clock += dt
	if state == "":
		# (THE QUESTS, ONE FLOOR EACH: floor 9 is won when all three beasts of the ward-stone's hunt are down: act1/quest610.gd)
		if not _boss_down() or (main.quest610 != null and main.quest610.hunt_holds()):
			return
		if not won:
			won = true
			# (HIS END PLAYS FIRST, every boss's: the floor does not so much as crack before it is over. The owner, 27 Dec 2026: “If you're going to have death
			# animations, the portal needs to wait to spawn until the animation is done”. How long it is, is told in one place for all that waits for it: boss_end.gd.
			# `way_waits` of his fight: longer still)
			for m in monsters.list:
				if is_instance_valid(m) and m.boss:
					t = minf(t, SPLIT - BossEnd.secs(m))
					if m.h2 != null and m.h2.has_method("way_waits"):
						t = minf(t, -float(m.h2.way_waits()))
			main.floor_won()
		if mode == 1:
			_wait_for_way(dt)
		else:
			t += dt
			# (THE MELDSTONE he leaves stands first: loot.gd _first_stone)
			if main.loot.stone_comes() > 0.0:
				t = minf(t, SPLIT - 0.01)
			if t >= SPLIT and hero.alive:
				_choose()
		return
	t += dt
	if mode == 2:
		_rise(dt)
	else:
		_waken()
	_draw_light()
	_step_bits(dt)
	# (not while a scene plays, the Queen's eyrie: act1/quest610.gd)
	if state == "open" and hero.alive and not main._going and (main.quest610 == null or main.quest610.scene.is_empty()) and _on_it():
		# (never held: what quest pieces were still out on the floor came to him as the boss fell: quest_guard.gd)
		_take()
	if state == "taking":
		_taking(dt)


# --- THE LIGHT HE CAME BY, at the floor's start: standing over him as the floor is laid, thinning off him

const ARRIVE := 1.1
var _in_t := -1.0
var _in_beam: Sprite2D = null
var _in_pool: Sprite2D = null
var _in_at := Vector2.ZERO


func arrive() -> void:
	_in_at = hero.world
	_in_t = 0.0
	var p: Vector2 = Iso.to_screen(_in_at.x, _in_at.y) - Vector2(0, map.lift_at(_in_at.x, _in_at.y))
	_in_beam = _beam(p, Vector2(40, 20), 250.0, _in_at.x + _in_at.y + 0.6, false)
	_in_pool = _pool(p, 230.0)
	_step_in(0.0)


func _step_in(dt: float) -> void:
	_in_t += dt
	var k := clampf(_in_t / ARRIVE, 0.0, 1.0)
	var left := 1.0 - k * k
	var m: ShaderMaterial = _in_beam.material
	m.set_shader_parameter("k", left)
	m.set_shader_parameter("t", _in_t)
	m.set_shader_parameter("flare", clampf(1.0 - _in_t / 0.5, 0.0, 1.0))
	_in_pool.modulate.a = left * 0.9
	if look != null:
		look.spot(Iso.to_screen(_in_at.x, _in_at.y) / 2.0, 120.0, 0.9 * left)
	if k >= 1.0:
		_in_t = -1.0
		_in_beam.queue_free()
		_in_pool.queue_free()


func _hear(key: String, sound: String, vol: float, kick := 0.0) -> void:
	if _heard.has(key):
		return
	_heard[key] = true
	if sfx != null and sound != "":
		sfx.play(sound, linear_to_db(vol))
	if kick > 0.0:
		hero.kick(kick)


# --- its pictures

func _pic(parent: Node, name: String, add := false) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _sheet
	s.region_enabled = true
	s.centered = false
	parent.add_child(s)
	_set_pic(s, name)
	if add:
		var m := CanvasItemMaterial.new()
		m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
		s.material = m
	return s


func _set_pic(s: Sprite2D, name: String) -> void:
	var p: Array = _pics[name]
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = -Vector2(p[4], p[5])


func _shaded(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func _flat() -> Node:
	return look.flat_layer if look != null and look.flat_layer != null else self


func _stands() -> Node:
	return monsters.stands if monsters.stands != null else self


## The light, its foot at `p` (the screen's), `ab` its foot's halves, `tall` high; stood in depth at `d` (x + y), or flat in `flat`.
func _beam(p: Vector2, ab: Vector2, tall: float, d: float, flat: bool) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _white
	s.centered = false
	var size := Vector2(ab.x * 2.0 + 4.0, tall + ab.y + 4.0)
	s.scale = size / 2.0
	var foot := Vector2(ab.x + 2.0, tall + 2.0)
	var y := p.y if flat else d * 16.0
	s.position = Vector2(p.x - foot.x, y)
	# (its place in the row of what stands is its depth, not where its foot is drawn)
	s.offset = Vector2(0.0, (p.y - foot.y - y) / s.scale.y)
	var m := _shaded(BEAM)
	m.set_shader_parameter("size", size)
	m.set_shader_parameter("foot", foot)
	m.set_shader_parameter("ab", ab)
	m.set_shader_parameter("tall", tall)
	s.material = m
	(_flat() if flat else _stands()).add_child(s)
	return s


## A pool of its light on the floor.
func _pool(p: Vector2, r: float) -> Sprite2D:
	if _glow == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.25, 0.5, 0.75, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.55), Color(1, 1, 1, 0.24), Color(1, 1, 1, 0.07), Color(1, 1, 1, 0)])
		var gt := GradientTexture2D.new()
		gt.gradient = g
		gt.fill = GradientTexture2D.FILL_RADIAL
		gt.fill_from = Vector2(0.5, 0.5)
		gt.fill_to = Vector2(1.0, 0.5)
		gt.width = 128
		gt.height = 128
		_glow = gt
	var s := Sprite2D.new()
	s.texture = _glow
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	s.material = m
	s.position = p
	s.scale = Vector2(r, r * 0.55) / 64.0
	s.modulate = Color(0.1, 0.62, 0.72, 0.0)
	_flat().add_child(s)
	return s


# --- 1: IN THE WAY OUT

func _wait_for_way(_dt: float) -> void:
	var st = main._stairs
	if st != null and is_instance_valid(st):
		if st.opened < 0 or st.t < st.STAIR_OPENING - 0.25:
			return
		_way = "stair"
		_in_stairwell(map.stairs[st.opened])
	elif main.ways != null and is_instance_valid(main.ways):
		if main.ways.state != "open":
			return
		_way = main.ways.way_kind()
		_in_way()
	else:
		# (a floor with no way out of its own to lie in: it comes out of the floor)
		mode = 2
		return
	state = "coming"
	t = 0.0


func _in_stairwell(s: Dictionary) -> void:
	var y_way: bool = str(s["way"]) != "x"
	at = Vector2(float(s["x"]), float(s["y"])) + (Vector2(WELL_AT.y, WELL_AT.x) if y_way else WELL_AT)
	var p := Iso.to_screen(float(s["x"]), float(s["y"]))
	var nm := "welly" if y_way else "well"
	_n["stone"] = _pic(_flat(), "%s of %d" % [nm, clampi(map.depth, 1, 2)])
	_n["stone"].position = p
	_n["stone"].modulate = Color(0.25, 0.25, 0.3, 0.0)
	_n["lit"] = _pic(_flat(), nm + " 0", true)
	_n["lit"].position = p
	_n["lit"].modulate.a = 0.0
	_n["lit"].set_meta("of", nm)
	var mid := Iso.to_screen(at.x, at.y) + Vector2(0, 9)
	# (the stairwell's own picture lit from below)
	if look != null and main._stairs._still != null:
		_light_up(main._stairs._still, _flat(), mid, 84.0)
		var k := Sprite2D.new()
		var still: Sprite2D = main._stairs._still
		k.texture = still.texture
		k.region_enabled = true
		k.region_rect = still.region_rect
		k.centered = false
		k.offset = still.offset
		var d := at.x + at.y + 0.75
		k.position = Vector2(p.x, d * 16.0)
		k.offset.y += p.y - d * 16.0
		k.material = _shaded(KERB)
		k.material.set_shader_parameter("way", 1.0 if y_way else 0.0)
		# (its own place in the picture is by the opening's corner)
		k.material.shader.code = KERB.replace("(v.y + 6.0)", "(v.y + 6.0 + %f)" % (d * 16.0 - p.y))
		_stands().add_child(k)
	_n["pool"] = _pool(mid + Vector2(0, 4), 190.0)
	# (the light comes up between the kerbs: its foot no wider than the landing)
	_n["beam"] = _beam(mid + Vector2(0, -2), Vector2(33, 13), _tall, at.x + at.y + 0.02, false)
	_sink = -9.0
	_reach = 0.0
	# (the landing his to walk on)
	for i in main._stairs._tiles(s):
		map.walk[i] = 1


## In any other way out: on the ground of the tiles that take him.
func _in_way() -> void:
	var tiles: Array = []
	match _way:
		"exit", "cave":
			tiles = main.ways._way_tiles()
		"shaft":
			tiles = [int(main.ways._w["shaft"]["y"]) * map.w + int(main.ways._w["shaft"]["x"])]
		"onward":
			tiles = main.ways.onward_tiles("takes").filter(func(i): return map.walk[i] == 1)
		"plain":
			at = Vector2(float(main.ways._w["onward"]["x"]), float(main.ways._w["onward"]["y"]))
	if at == Vector2.INF:
		var sum := Vector2.ZERO
		for i in tiles:
			sum += Vector2(int(i) % map.w + 0.5, int(int(i) / map.w) + 0.5)
		var mid := sum / maxf(1.0, tiles.size())
		# (the tile of them nearest their middle)
		var bd := INF
		for i in tiles:
			var c := Vector2(int(i) % map.w + 0.5, int(int(i) / map.w) + 0.5)
			if c.distance_to(mid) < bd:
				bd = c.distance_to(mid)
				at = c
	if at == Vector2.INF:
		mode = 2
		return
	var p := Iso.to_screen(at.x, at.y) - Vector2(0, map.lift_at(at.x, at.y))
	var walled := _way in ["exit", "cave", "shaft"]
	_n["stone"] = _pic(_flat(), "small")
	_n["stone"].position = p
	_n["stone"].modulate = Color(0.25, 0.25, 0.3, 0.0)
	_n["lit"] = _pic(_flat(), "small 0", true)
	_n["lit"].position = p
	_n["lit"].modulate.a = 0.0
	_n["lit"].set_meta("of", "small")
	# (the way's own pictures lit from it)
	if look != null and look._shown is Dictionary:
		for v in [_way, "onward"]:
			for node in (look._shown.get(v, {}) as Dictionary).get("nodes", []):
				if is_instance_valid(node) and node is Sprite2D:
					_light_up(node, node.get_parent(), p, 130.0)
	_n["pool"] = _pool(p + Vector2(0, 6), 260.0)
	_n["beam"] = _beam(p + Vector2(0, -7), Vector2(44, 21), 92.0 if walled else _tall, at.x + at.y + 0.02, walled)
	# (in a mouth in a wall its light ends at the wall's head; closing over him it stands up before it)
	if walled:
		_n["close"] = _beam(p + Vector2(0, -7), Vector2(44, 21), _tall, at.x + at.y + 1.2, false)
	_reach = 0.8


## A copy of a picture lit by the ring, laid right over it.
func _light_up(of: Sprite2D, parent: Node, mid: Vector2, r: float) -> void:
	var s := Sprite2D.new()
	s.texture = of.texture
	s.region_enabled = of.region_enabled
	s.region_rect = of.region_rect
	s.centered = of.centered
	s.offset = of.offset
	s.scale = of.scale
	s.position = of.position
	s.material = _shaded(RELIT)
	s.material.set_shader_parameter("at", mid - of.position)
	s.material.set_shader_parameter("r", r)
	parent.add_child(s)
	parent.move_child(s, of.get_index() + 1)
	_relit.append(s.material)


func _waken() -> void:
	var k := clampf(t / WAKE, 0.0, 1.0)
	if t > 0.05:
		_hear("wake", "singing_stones", 0.9)
	if t > WAKE * 0.45:
		_hear("power", "ring_power", 0.9, 5.0)
	_n["stone"].modulate = Color(0.25, 0.25, 0.3, 1.0).lerp(Color.WHITE, k)
	_n["stone"].modulate.a = clampf(t / 0.25, 0.0, 1.0)
	_n["lit"].modulate.a = clampf((t - 0.2) / 0.25, 0.0, 1.0)
	if state == "coming" and t >= WAKE:
		state = "open"
		_say()


# --- 2: OUT OF THE FLOOR

## Where: the nearest place to where he fell with room for all of it, clear of the body, of the hero and of what lies there; rather
## up the screen of the body or beside it than before it, so that nothing of him hides it or lies under it.
func _choose() -> void:
	var body: Vector2 = monsters.boss_at
	var boss = null
	for m in monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss != null:
		body = boss.world
	# (the hunt's last beast fallen far from him: by that one)
	if main.quest610 != null and main.quest610.fell_at != Vector2.INF:
		body = main.quest610.fell_at
	var best := INF
	for clear in [3.4, 2.8, 2.2]:
		for pad in [2, 1]:
			for dy in range(-11, 12):
				for dx in range(-11, 12):
					var c := Vector2(roundf(body.x) + dx, roundf(body.y) + dy)
					var far := c.distance_to(body)
					if far < clear or c.distance_to(hero.world) < 2.6 or not _room(c, pad):
						continue
					var toward := ((c.x + c.y) - (body.x + body.y)) / 2.0
					if best < INF and far > best:
						continue
					var score := _crowd(c) * 5.0 + far + maxf(0.0, toward) * 0.8 + c.distance_to(hero.world) * 0.25
					if score < best:
						best = score
						at = c
			if at != Vector2.INF:
				break
		if at != Vector2.INF:
			break
	if at == Vector2.INF:
		at = main._free_near(hero.world + Vector2(3, 0)).floor()
	_lay()


## Its pictures laid, nothing of it seen yet.
func _lay() -> void:
	state = "coming"
	_tint = _floor_tint()
	var p := _foot()
	_n["cracks"] = _pic(_flat(), "cracks 1", true)
	_n["cracks"].position = p
	_n["broken"] = _pic(_flat(), "broken")
	_n["broken"].position = p
	_n["broken"].visible = false
	_n["broken"].modulate = _tint
	_n["pool"] = _pool(p, 330.0)
	_n["stone"] = _pic(_flat(), "big")
	_n["stone"].position = p
	_n["stone"].visible = false
	_n["stone"].material = _shaded(RISE)
	_n["stone"].material.set_shader_parameter("foot", Vector2(68, 34))
	_n["lit"] = _pic(_flat(), "big 0", true)
	_n["lit"].position = p
	_n["lit"].modulate.a = 0.0
	_n["lit"].set_meta("of", "big")
	_n["beam"] = _beam(p + Vector2(0, -14), Vector2(44, 22), 300.0, at.x + at.y + 0.02, false)
	_n["stones"] = []
	for s in STONES:
		var q := _foot(s[0])
		var d: float = at.x + at.y + s[0].x + s[0].y
		var both: Array = []
		for lit in [false, true]:
			var n := _pic(_stands(), str(s[1]) + (" 0" if lit else ""), lit)
			n.position = Vector2(q.x, d * 16.0)
			n.offset.y += q.y - d * 16.0
			n.visible = false
			n.set_meta("dy", q.y - d * 16.0)
			if not lit:
				n.material = _shaded(RISE)
				n.material.set_shader_parameter("foot", Vector2(19, 10))
				n.material.set_shader_parameter("square", 1.0)
				n.material.set_shader_parameter("lie", q.y - d * 16.0)
			both.append(n)
		_n["stones"].append(both)
	_reach = 1.15


func _foot(off := Vector2.ZERO) -> Vector2:
	return Iso.to_screen(at.x + off.x, at.y + off.y) - Vector2(0, map.lift_at(at.x, at.y))


## Room for it, its middle on the corner of four tiles: open level floor all round it, nothing on it.
func _room(c: Vector2, pad: int) -> bool:
	var cx := int(c.x)
	var cy := int(c.y)
	var lift: float = map.lift_at(c.x, c.y)
	for y in range(cy - 2 - (pad - 1), cy + 2 + (pad - 1)):
		for x in range(cx - 2 - (pad - 1), cx + 2 + (pad - 1)):
			if not map.walkable(x, y) or absf(map.lift_at(x + 0.5, y + 0.5) - lift) > 0.5:
				return false
			if map.shut.size() > y * map.w + x and map.shut[y * map.w + x] != 0:
				return false
	for d in main.loot._drops:
		if (d["at"] as Vector2).distance_to(c) < 2.3:
			return false
	if main.quest610 != null:
		for d in main.quest610._things:
			if (d["at"] as Vector2).distance_to(c) < 2.3:
				return false
	for p in map.props:
		if Vector2(float(p["tx"]) + 0.5, float(p["ty"]) + 0.5).distance_to(c) < 2.6:
			return false
	return monsters.sees(c, hero.world)


## How much of the place's own things (a scaffold, a cart, a heap) is drawn over where it would lie: the pictures of what stands there,
## before it or level with it.
func _crowd(c: Vector2) -> float:
	if look == null:
		return 0.0
	if _over.is_empty():
		_over = [[Rect2(), -INF]]
		var body: Vector2 = monsters.boss_at
		for it in look.data.get("items", []):
			if it.has("g") or it.get("d") == null or absf(float(it["d"]) - body.x - body.y) > 32.0:
				continue
			var f: Array = it["f"] if it.has("f") else it.get("frames", [])
			if f.is_empty() or not look._pics.has(str(f[0])):
				continue
			var q: Dictionary = look._pics[str(f[0])]
			var size: Vector2 = q["rect"].size
			if size.x < 24.0 and size.y < 24.0:
				continue
			_over.append([Rect2(Vector2(float(it["x"]), float(it["y"])) * 2.0 - q["anchor"], size), float(it["d"])])
	var p := Iso.to_screen(c.x, c.y)
	var ring := Rect2(p - Vector2(58, 34), Vector2(116, 62))
	var n := 0.0
	for r in _over:
		# (what stands behind it covers none of it)
		if float(r[1]) > c.x + c.y - 1.6 and (r[0] as Rect2).intersects(ring):
			n += 1.0
	return n


## The colour the floor's own stones are, for what is thrown up of it.
func _floor_tint() -> Color:
	var d: int = map.depth
	if d <= 5:
		return [Color("#8d86c8"), Color("#8078d0"), Color("#9a8f9a"), Color("#8a7a70"), Color("#8c7068")][clampi(d, 1, 5) - 1]
	if d <= 10:
		return Color("#a89a80")
	return Color("#a0a0b4")


func _rise(dt: float) -> void:
	var p := _foot()
	if t < BURST:
		var k := clampf((t - SPLIT) / (BURST - SPLIT), 0.0, 1.0)
		_set_pic(_n["cracks"], "cracks %d" % clampi(1 + int(k * 6.0), 1, 6))
		_hear("quake", "slab_quake", 1.0)
		# (the floor trembling, harder and harder)
		for i in 5:
			if k > 0.18 * i:
				_hear("tremble%d" % i, "", 0.0, 1.2 + i * 0.7)
		return
	if not _heard.has("burst"):
		_hear("burst", "golem_boulder", 1.0, 12.0)
		sfx.play("slam", 0.0)
		_through()
		_throw(p, 30, 1.7, 1.0)
	var span := UP - BURST
	_heave(_n["stone"], (t - BURST - 0.1) / (span - 0.1), 16.0, 0.0)
	for i in STONES.size():
		var s: Array = STONES[i]
		var k: float = (t - BURST - float(s[2])) / (span - float(s[2]))
		var pair: Array = _n["stones"][i]
		pair[0].visible = k > 0.0
		_heave(pair[0], k, 118.0 if s[1] == "tall" else 94.0, float(pair[0].get_meta("dy")))
		if k > 0.0:
			_hear("up%d" % i, "gate_rise" if i == 2 else "", 0.8, 3.0)
		if k > 0.0 and k < 1.0 and randf() < dt * 14.0:
			_puff(_foot(s[0]) + Vector2(randf_range(-18, 18), randf_range(0, 8)), float(at.x + at.y + s[0].x + s[0].y) + 0.6)
	for i in [1, 2]:
		if t > BURST + span * i / 3.0:
			_hear("heave%d" % i, "slam", 0.55, 6.0)
	if t >= UP and not _heard.has("set"):
		_hear("set", "golem_hammer", 1.0, 13.0)
		sfx.play("slam", 0.0)
		_throw(p, 8, 1.7, 0.45)
		for i in 16:
			var a := i * TAU / 16.0
			_puff(p + Vector2(cos(a) * 82.0, sin(a) * 41.0), at.x + at.y + sin(a) * 2.6 + 0.3, Vector2(cos(a), sin(a) * 0.5) * 55.0)
	for i in 3:
		# (the two low ones, then the tall one behind)
		var lit: Sprite2D = _n["stones"][i][1]
		if t >= float(LIT[i]):
			_hear("lit%d" % i, "singing_stones" if i == 0 else "crystal", 0.8, 2.0)
			lit.visible = true
			lit.modulate = Color(1, 1, 1, clampf((t - float(LIT[i])) / 0.12, 0.0, 1.0))
	if t >= RING:
		_hear("ring", "ring_power", 1.0, 9.0)
		_hear("ring2", "power", 0.8)
		_n["lit"].modulate.a = clampf((t - RING) / 0.12, 0.0, 1.0)
	if state == "coming" and t >= OPEN:
		state = "open"
		_say()


## A thing on its way up, in three heaves, each slower to start than to stop; `deep` its whole height.
func _heave(n: Sprite2D, k: float, deep: float, lie: float) -> void:
	k = clampf(k, 0.0, 1.0)
	var st := minf(2.0, floorf(k * 3.0))
	var u := k * 3.0 - st
	var e := (st + (1.0 - pow(1.0 - clampf(u / 0.78, 0.0, 1.0), 2.2))) / 3.0
	var p: Array = _pics["big" if n == _n["stone"] else ("tall" if deep > 100.0 else "low")]
	# (sunk by its picture alone, so that its place in the row of what stands does not change; RISE leaves out what is under the floor)
	n.offset.y = lie - float(p[5]) + roundf((1.0 - e) * deep)


func _through() -> void:
	_n["cracks"].visible = false
	_n["broken"].visible = true
	_n["stone"].visible = true
	_shut()


## There already, a floor picked up again after its boss fell (floor_keep.gd): nothing of its coming played again. `where`: where it
## stood (INF: it had not come yet, and is come now).
func already(where: Vector2) -> void:
	won = true
	for k in ["wake", "power", "quake", "burst", "set", "ring", "ring2", "tremble0", "tremble1", "tremble2", "tremble3", "tremble4", "up0", "up1", "up2", "heave1", "heave2", "lit0", "lit1", "lit2"]:
		_heard[k] = true
	if mode == 1:
		_wait_for_way(0.0)
		t = WAKE
	if mode == 2:
		if where != Vector2.INF:
			at = where
			_lay()
		else:
			_choose()
		_through()
		t = OPEN
	state = "open"


## The standing stones' tiles nobody's to walk on; whoever stands on any of it put off it.
func _shut() -> void:
	for s in STONES:
		var c: Vector2 = at + s[0]
		map.walk[floori(c.y) * map.w + floori(c.x)] = 0
	if hero.world.distance_to(at) < 2.2:
		hero.world = main._free_near(at + (hero.world - at).normalized() * 2.6 if hero.world != at else at + Vector2(1.9, 1.9))
	for d in main.loot._drops:
		var q: Vector2 = d["at"]
		if q.distance_to(at) < 1.9:
			d["at"] = main._free_near(at + ((q - at).normalized() if q != at else Vector2(0.7, 0.7)) * 2.6)
			if is_instance_valid(d["node"]):
				d["node"].position = Iso.to_screen(d["at"].x, d["at"].y)


# --- what is thrown up

func _throw(p: Vector2, n: int, r: float, k: float) -> void:
	for i in n:
		var a := i * TAU / n + randf() * 0.4
		var way := Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5)
		var s := _pic(_stands(), "chunk %d" % (randi() % 6))
		s.modulate = _tint
		var g := p + way * r * 22.0
		_bits.append({"n": s, "g": g, "v": way * randf_range(40, 120) * k, "z": 4.0, "vz": randf_range(150, 390) * k, "t": 0.0, "off": s.offset, "life": 1.6 + randf() * 0.8, "kind": "chunk"})
		if i % 2 == 0:
			_puff(g, at.x + at.y + (cos(a) + sin(a)) * r * 0.6 + 0.2, way * 40.0)


func _puff(g: Vector2, _d: float, v := Vector2.ZERO) -> void:
	if _bits.size() > 90:
		return
	var s := _pic(_stands(), "puff 0")
	s.modulate = Color(_tint, 0.75)
	_bits.append({"n": s, "g": g, "v": v + Vector2(randf_range(-8, 8), 0), "z": 0.0, "vz": randf_range(10, 34), "t": 0.0, "off": s.offset, "life": 0.7 + randf() * 0.4, "kind": "puff"})


func _step_bits(dt: float) -> void:
	var keep: Array = []
	for b in _bits:
		b["t"] += dt
		var n: Sprite2D = b["n"]
		var k: float = b["t"] / b["life"]
		if k >= 1.0:
			n.queue_free()
			continue
		b["g"] += b["v"] * dt
		b["z"] += b["vz"] * dt
		if b["kind"] == "chunk":
			b["vz"] -= 900.0 * dt
			if b["z"] < 0.0:
				b["z"] = 0.0
				b["vz"] = -b["vz"] * 0.3 if b["vz"] < -60.0 else 0.0
				b["v"] *= 0.45 if b["vz"] > 0.0 else 0.0
			n.modulate.a = clampf((1.0 - k) * 4.0, 0.0, 1.0)
		else:
			_set_pic(n, "puff %d" % mini(4, int(k * 5.0)))
			b["off"] = n.offset
			n.modulate.a = 0.75 * (1.0 - k * k)
			b["v"] *= 1.0 - 2.0 * dt
		n.position = b["g"]
		n.offset = b["off"] - Vector2(0, b["z"])
		keep.append(b)
	_bits = keep


# --- the light, and he in it

func _draw_light() -> void:
	var k := 0.0
	if mode == 1:
		k = clampf((t - WAKE * 0.4) / (WAKE * 0.6), 0.0, 1.0)
	elif t >= RING:
		k = clampf((t - RING) / 0.25, 0.0, 1.0)
	# (it leaps up, then stands, breathing)
	var leap := 0.0
	var since := t - (RING if mode == 2 else WAKE * 0.6)
	if since > 0.0 and since < 0.7:
		leap = (1.0 - since / 0.7) * 0.6
	var breath := 0.92 + 0.08 * sin(_clock * 2.6)
	var fl := 0.0
	if _take_t >= 0.0:
		fl = clampf(_take_t / CLOSE, 0.0, 1.0)
		leap = maxf(leap, fl * 0.5)
	var m: ShaderMaterial = _n["beam"].material
	m.set_shader_parameter("k", k * breath * (0.85 + leap))
	m.set_shader_parameter("t", _clock)
	m.set_shader_parameter("flare", 0.0 if _n.has("close") else fl)
	if _n.has("close"):
		var c: ShaderMaterial = _n["close"].material
		c.set_shader_parameter("k", fl)
		c.set_shader_parameter("t", _clock)
		c.set_shader_parameter("flare", fl)
	_n["pool"].modulate.a = k * breath * (0.75 + leap * 0.5)
	for r in _relit:
		# (the open country's ways out are pale stone in daylight: lit less, so that they stay stone)
		r.set_shader_parameter("k", k * breath * (1.0 + leap) * (0.42 if _way == "onward" else 1.0))
	var f := posmod(int(_clock * 10.0), 12)
	_set_pic(_n["lit"], "%s %d" % [_n["lit"].get_meta("of"), f])
	if _n.has("stones"):
		for i in 3:
			var s: Sprite2D = _n["stones"][i][1]
			_set_pic(s, "%s %d" % [STONES[i][1], f])
			s.offset.y += float(s.get_meta("dy"))
	if look != null and at != Vector2.INF:
		var g := Iso.to_screen(at.x, at.y) / 2.0
		if mode == 2 and t < RING:
			var c := clampf((t - SPLIT) / (BURST - SPLIT), 0.0, 1.0)
			look.spot(g, 95.0, 0.9 * c)
			_n["pool"].modulate.a = (0.5 * c if t < BURST else 0.2) + 0.08 * sin(_clock * 31.0) * c
		if k > 0.0:
			look.spot(g, 130.0, 0.95 * k)
			look.spot(g - Vector2(0, 60), 90.0, 0.8 * k)


func _on_it() -> bool:
	if _way == "stair":
		return main._stairs.on_top_step(map.stairs[main._stairs.opened], hero.world)
	if _way in ["exit", "cave", "shaft", "onward"] and main.ways._taken():
		return true
	return hero.world.distance_to(at) < _reach


func _take() -> void:
	state = "taking"
	_take_t = -1.0
	_from = hero.world
	_unhurt = hero.unhurt
	hero.unhurt = true


## The last steps walked for him, to the ring's middle; the light closes over him; home.
func _taking(dt: float) -> void:
	hero.scene_pace = 1.0
	var gap: Vector2 = at - hero.world
	if _take_t < 0.0:
		var walked: float = _from.distance_to(hero.world)
		if gap.length() > 0.14 and walked < _from.distance_to(at) + 0.4 and _clock_in(dt) < 1.2:
			hero.auto_dir = Vector2((gap.x - gap.y) * 32.0, (gap.x + gap.y) * 16.0).normalized()
		else:
			hero.auto_dir = Vector2.ZERO
			hero.world = at if gap.length() < 0.5 else hero.world
			_take_t = 0.0
			_hear("take", "ring_power", 1.0, 5.0)
		if _sink != 0.0:
			hero.ride_lift = _sink * clampf(1.0 - gap.length() / maxf(0.2, _from.distance_to(at)), 0.0, 1.0)
		return
	hero.auto_dir = Vector2.ZERO
	_take_t += dt
	# (what is his goes with him, not all at once in the frame he is gone: the Tinkerer's turrets and her Golem fold up, the Demon's ring
	# draws in; and he himself, whose wings are wider than the light, goes into it)
	var k := clampf(_take_t / CLOSE, 0.0, 1.0)
	if hero.kit != null and hero.kit.has_method("goes_home"):
		hero.kit.goes_home(k)
	hero.modulate.a = 1.0 - smoothstep(0.4, 0.95, k)
	if _take_t >= CLOSE:
		hero.visible = false
	if _take_t >= takes and not main._going:
		state = "gone"
		hero.visible = true
		hero.modulate.a = 1.0
		hero.unhurt = _unhurt
		hero.scene_pace = 0.0
		hero.ride_lift = 0.0
		if takes == TAKE:
			sfx.play("portal")
		# (once this frame is done: the floor, and this with it, is freed as the town is laid)
		main.go_home.call_deferred()


var _walk_t := 0.0
func _clock_in(dt: float) -> float:
	_walk_t += dt
	return _walk_t


func _say() -> void:
	main.loot.say("The floor is won. The waypoint home is awake.", Color("#7af8f0"))


## (the exits' names: exit_names.gd)
func exit_labels() -> Array:
	if state != "open":
		return []
	return [{"at": at, "text": "HOME", "lift": 90.0 if mode == 2 else 40.0}]
