## THE BLACK IRON PRISON ANEW: floor 3 lit from below (src/art/iron_prison.ts made it; solid_place.gd draws it: read its head). Behind the prison's
## one switch, prison_anew.gd ON, off (`--prisonanew=1`): off, nothing here is ever made. What only this place has:
##   THE FURNACE BREATHES: the fire's colours are rows of their own in the table of colours, and that table is written anew twelve times a second:
##     every coal, every bar's shadow on every wall goes with it, and nothing is drawn for it. Its second line is the same place with the fire
##     out: the Chained One's hall goes over to it as the crank is turned (`dead`, 0 to 1).
##   WHO STANDS ON A GRATE is lit from beneath, and throws a shadow taller than himself up the wall behind it.
##   Anyone near a fire basket throws his shadow away from it. Sparks go up through the grates.
extends "res://scripts/solid_place.gd"

const PrisonAnew := preload("res://scripts/prison_anew.gd")
const HERE := "res://assets/iron_anew/"
const K := ZPX / 32.0
## (where a grate's fire is, from the wall behind it and under the floor: iron_prison.ts `lay`)
const FIRE_OUT := 3.7
const FIRE_DEEP := 2.3

## How far the hall's fire is out: 0 it burns, 1 dead.
var dead := 0.0
var _table: Image
var _table_tex: ImageTexture
var _rows := {}
var _night: Array = []
var _mats: Array = []
var _beat := 0.0
var _grates: Array = []   # [Rect2 in tiles, along x or not, its wall: line, middle, half, height]
var _rivers: Array = []
var _lamps: Array = []
var _under_glow := {}     # id -> Sprite2D
var _glow_mats := {}
var _wall_mats := {}


static func here(where: String, name: String) -> bool:
	return PrisonAnew.ON and where == "floor3" and made(HERE, name)


## The table of colours looked up with two lines: the place as it burns, and, within the hall, the place with its fire out.
const LOOKUP := """
uniform vec4 hall = vec4(0.0);
uniform float dead = 0.0;
vec3 tone(int n, vec2 w) {
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (dead > 0.0) {
		vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
		float lo = max(max((hall.x - p.x) / 1.225, (hall.y - p.y) / 1.225), -0.6);
		float hi = min(min((hall.z - p.x) / 1.225, (hall.w - p.y) / 1.225), 9.0);
		if (lo <= hi) c = mix(c, texelFetch(tones, ivec2(n, 1), 0).rgb, dead);
	}
	return c;
}
"""


func _mat(code: String) -> ShaderMaterial:
	if code == NUMBERS or code == STANDS:
		code = code.replace("texelFetch(tones, ivec2(n, 0), 0).rgb", "tone(n, at)")
		if not code.contains("varying vec2 at;"):
			code = code.replace("void fragment()", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment()")
		code = code.replace("void vertex()", LOOKUP + "void vertex()")
		var m := super(code)
		_mats.append(m)
		return m
	return super(code)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	drips = false
	in_shade = Color(0.9, 0.86, 1.06)
	in_light = Color(1.2, 1.08, 0.94)
	deep_far = [0.55, Vector2(342, 61)]
	deep_near = [0.3, Vector2(-188, 123)]
	super(place, back, floor_layer)
	var sh: Dictionary = _open(dir + "shared.solid")[0]
	_rows = sh["rows"]
	_night = sh["night"].map(func(c): return Color8(int(c[0]), int(c[1]), int(c[2])))
	_table = Image.create(256, 2, false, Image.FORMAT_RGB8)
	for i in _night.size():
		_table.set_pixel(i, 0, _night[i])
		_table.set_pixel(i, 1, _night[i])
	_out_line()
	_table_tex = ImageTexture.create_from_image(_table)
	var h: Array = head["more"]["hall"]
	for m in _mats:
		m.set_shader_parameter("tones", _table_tex)
		m.set_shader_parameter("hall", Vector4(h[0] - 0.6, h[1] - 0.6, h[0] + h[2] + 0.6, h[1] + h[3] + 0.6))
	for s in _deep:
		s.material.set_shader_parameter("tones", _table_tex)
	var W: Array = head["more"]["walls"]
	var G: Array = head["more"]["grates"]
	for i in G.size():
		_grates.append([Rect2(G[i][0], G[i][1], G[i][2] - G[i][0], G[i][3] - G[i][1]), int(W[i][0]) == 1, float(W[i][1]), float(W[i][2]), float(W[i][3]), float(W[i][4])])
	for r in head["more"]["rivers"]:
		_rivers.append(Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1]))
	for l in head["lamps"]:
		_lamps.append([Vector2(l[0], l[1]), float(l[2]), float(l[3])])
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_column = Node2D.new()
	_column.draw.connect(_draw_column)
	stands.add_child(_column)
	_set_dead()


func look_data() -> Dictionary:
	var d := super()
	if main != null and main.map != null and main.map.waypoint != null:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
		_way_at = Vector2(d["waypoint"]["wx"], d["waypoint"]["wy"])
	return d


# --- the waypoint: cyan, the friend's ---

var _way: Node2D
var _column: Node2D
var _way_at := Vector2.INF
var _warp := -1.0
const CYAN := [Color("#0f5f78"), Color("#22b8d0"), Color("#7af8f0"), Color("#e8fffc")]


## The groove of the plate full of light: dashes that go round it, and its heart.
func _draw_way() -> void:
	if _way_at == Vector2.INF:
		return
	var o := Iso.to_screen(_way_at.x, _way_at.y) - Vector2(0, 2)
	for i in 48:
		var a := TAU * i / 48.0
		var k := fposmod(i / 12.0 - _t * 0.45, 1.0)
		var w := Vector2(cos(a), sin(a)) * 0.67
		_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(2, 1)).round(), Vector2(5, 3)), CYAN[0] if k < 0.35 else CYAN[1] if k < 0.8 else CYAN[2])
	for r in 3:
		_way.draw_rect(Rect2((o - Vector2(8 - r * 2, 4 - r)).round(), Vector2(16 - r * 4, 8 - r * 2)), CYAN[r + (1 if sin(_t * 2.2) > 0.4 and r == 2 else 0)])


## Motes that rise from it; as he goes or comes by it, a column of blades of light (0.6 s).
func _draw_column() -> void:
	if _way_at == Vector2.INF:
		return
	_column.position = Vector2(0, (_way_at.x + _way_at.y + 0.05) * Iso.HH)
	var o := Iso.to_screen(_way_at.x, _way_at.y) - _column.position
	for i in 9:
		var u := fposmod(_t * (0.25 + 0.2 * _rand(i, 1)) + _rand(i, 2), 1.0)
		var a := TAU * _rand(i, 3) + _t * 0.4
		var at := o + Vector2(cos(a) * 24.0, sin(a) * 12.0 - 70.0 * u)
		_column.draw_rect(Rect2(at.round(), Vector2(2, 3)), Color(CYAN[2 if u < 0.6 else 1], 1.0 if u < 0.7 else 0.5))
	if _warp >= 0.0 and _warp < 0.6:
		var k := sin(PI * _warp / 0.6)
		for i in 9:
			var x := (i - 4) * 7.0
			var h := (150.0 + 90.0 * _rand(i, int(_t * 20.0))) * k
			_column.draw_rect(Rect2((o + Vector2(x - 2, 10 - absf(x) * 0.1 - h)).round(), Vector2(3 + (i % 3) * 2, h)), Color(CYAN[3 if i % 3 == 1 else 2 if i % 2 == 0 else 1], 0.85))


## The fire out: what it lit goes to the last of its embers, deep red, two tones down; its coals black with a dull red in the cracks.
func _out_line() -> void:
	for m in _rows["all"]:
		if int(m[2]) == int(m[0]):
			continue
		for i in 9:
			var cold: Color = _night[int(m[0]) + maxi(0, i - 2)]
			_table.set_pixel(int(m[2]) + i, 1, cold.lerp(Color(0.42, 0.12, 0.14), 0.42 if i > 3 else 0.2))
	for i in 9:
		_table.set_pixel(int(_rows["hot"]) + i, 1, [Color8(26, 14, 34), Color8(32, 16, 36), Color8(38, 18, 38), Color8(46, 20, 40), Color8(56, 24, 42), Color8(84, 28, 42), Color8(120, 36, 42), Color8(140, 44, 42), Color8(160, 56, 44)][i])


## The crank turned: from its first turn done the fire sinks, and is out as the one in the hall's gateway is (furnace.gd TURN, FURNACE_OUT).
func show_state(name: String, k: float) -> void:
	if name == "warp":
		_warp = k
	elif name == "furnace":
		dead = clampf((k * 2.8 - 1.2) / 1.6, 0.0, 1.0)


func _set_dead() -> void:
	# (in six flat steps, no smooth fading)
	var d := roundf(dead * 6.0) / 6.0
	for m in _mats:
		m.set_shader_parameter("dead", d)


func _process(dt: float) -> void:
	super(dt)
	if _table == null or hero == null or not is_instance_valid(hero):
		return
	if _warp >= 0.0:
		_warp += dt
	if _way_at != Vector2.INF and hero.world.distance_squared_to(_way_at) < 700.0:
		_way.queue_redraw()
		_column.queue_redraw()
	_set_dead()
	_beat -= dt
	if _beat <= 0.0:
		_beat = 1.0 / 12.0
		_breathe()
	for k in _under_glow.keys():
		if not _shades.has(k):
			_under_glow.erase(k)
	for k in _fires_seen.keys():
		if not _shades.has(k):
			_fires_seen[k].queue_free()
			_fires_seen.erase(k)


## The bellows under the floor: a slow swell, a quick flicker in it; the coals' brightest run a little ahead of it.
func _breathe() -> void:
	var slow := 0.5 + 0.5 * sin(_t * 1.35)
	var k := 0.32 * slow * slow + 0.1 * _rand(int(_t * 12.0), 3)
	for m in _rows["all"]:
		if int(m[2]) == int(m[0]):
			continue
		for i in range(2, 9):
			var a: Color = _night[int(m[2]) + i]
			_table.set_pixel(int(m[2]) + i, 0, a.darkened(0.16).lerp(_night[int(m[2]) + mini(8, i + 1)], k))
	for i in 9:
		var q := 0.45 * (0.5 + 0.5 * sin(_t * 1.35 + 0.7 + i * 0.9)) + 0.12 * _rand(int(_t * 12.0), i)
		_table.set_pixel(int(_rows["hot"]) + i, 0, _night[int(_rows["hot"]) + i].darkened(0.1).lerp(_night[int(_rows["hot"]) + mini(8, i + 1)], q))
	for i in 9:
		_table.set_pixel(int(_rows["deep"]) + i, 0, _night[int(_rows["deep"]) + i].darkened(0.08).lerp(_night[int(_rows["deep"]) + mini(8, i + 1)], k * 0.8))
	_table_tex.update(_table)


# --- whoever moves in this light ---

## A shadow up the wall behind a grate: `line`: the wall's line, whether it runs along x, its height; a dot off the wall is none.
const ON_WALL := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform int sort = 0;
uniform float line = 0.0;
uniform float alongx = 1.0;
uniform vec3 part = vec3(0.0);
uniform float strong = 0.8;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (sort > 0) c.a = c.r > 0.001 ? 1.0 : 0.0;
	vec2 w = floor(at) + 0.5;
	float u = alongx > 0.5 ? w.x / 32.0 + line : line - w.x / 32.0;
	float z = ((u + line) * 16.0 - w.y) / 39.2;
	if (z < 0.22 || z > part.z - 0.06 || abs(u - part.x) > part.y) discard;
	COLOR = vec4(0.115, 0.07, 0.19, step(0.5, c.a) * strong);
}
"""
## Lit from beneath: what of him looks down burns, and the light goes out up his body in two flat steps.
const FROM_BELOW := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform sampler2D pal : filter_nearest;
uniform int sort = 0;
uniform float foot = 0.0;
uniform float strong = 1.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float solid(sampler2D t, vec2 uv) { vec4 c = texture(t, uv); return sort > 0 ? (c.r > 0.001 ? 1.0 : 0.0) : step(0.5, c.a); }
void fragment() {
	if (solid(TEXTURE, UV) < 0.5) discard;
	float under = 1.0 - solid(TEXTURE, UV + vec2(0.0, 2.0) * TEXTURE_PIXEL_SIZE);
	float h = (foot - at.y) / 62.0;
	float k = (h < 0.3 ? 0.26 : h < 0.62 ? 0.12 : 0.04) + under * 0.6;
	COLOR = vec4(vec3(1.0, 0.34, 0.08) * k * strong, 1.0);
}
"""
var _fires_seen := {}


func _mat_for(spr: Sprite2D, code: String, all: Dictionary, own: String) -> ShaderMaterial:
	var pal = null
	if spr.material is ShaderMaterial and spr.material.shader.code.contains("uniform sampler2D pal"):
		pal = spr.material.get_shader_parameter("pal")
	var key := own + ("p" if pal != null else "")
	if not all.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("sort", 1 if pal != null else 0)
		all[key] = m
	return all[key]


static func _same(s: Sprite2D, spr: Sprite2D) -> void:
	s.texture = spr.texture
	s.region_enabled = spr.region_enabled
	s.region_rect = spr.region_rect
	s.hframes = spr.hframes
	s.vframes = spr.vframes
	s.frame = spr.frame
	s.offset = spr.offset
	s.centered = spr.centered
	s.flip_h = spr.flip_h


## The grate a place is on (or half a step from), or -1.
func grate_at(w: Vector2) -> int:
	for i in _grates.size():
		if (_grates[i][0] as Rect2).grow(0.45).has_point(w):
			return i
	return -1


## One figure in this light: its tint; its shadow away from the nearest basket; on a grate, lit from beneath and tall on the wall.
func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var here := at_floor(m.world)
	var g := grate_at(m.world)
	var in_hall := false
	if g >= 0 and dead > 0.0:
		var h: Array = head["more"]["hall"]
		in_hall = Rect2(h[0], h[1], h[2], h[3]).has_point(m.world)
	var burns := (1.0 - dead if in_hall else 1.0) if g >= 0 else 0.0
	var want: Color = in_shade.lerp(in_light, minf(1.0, here.g * 1.5)) + Color(0.12, -0.04, -0.2, 0.0) * burns
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 12.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	if not _shades.has(id):
		var two: Array = []
		for i in 2:
			var s := Sprite2D.new()
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	var on_wall: Sprite2D = _shades[id][0]
	var on_floor: Sprite2D = _shades[id][1]
	on_wall.visible = false
	on_floor.visible = false
	var glow: Sprite2D = _fires_seen.get(id)
	if glow != null:
		glow.visible = false
	if spr.modulate.a <= 0.5:
		return
	var lift: float = main.map.lift_at(m.world.x, m.world.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, lift)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	# (a basket near him: the strongest there)
	var best := 0.25
	var from := Vector2.ZERO
	var high := 2.0
	for l in _lamps:
		var d2: float = l[0].distance_squared_to(m.world)
		if d2 > 49.0 or d2 < 0.02 or l[2] < 1.0:
			continue
		var k: float = l[2] / (1.0 + d2 / 5.0)
		if k > best:
			best = k
			from = l[0]
			high = l[1]
	if best > 0.25 and here.r > 0.5 and burns < 0.5:
		var way: Vector2 = m.world - from
		var far := clampf(way.length() / high, 0.25, 1.15)
		way = way.normalized()
		var across := Iso.to_screen(-way.y, way.x) / 45.25
		if across.x < 0.0:
			across = -across
		_same(on_floor, spr)
		on_floor.material = _cast_mat(spr, false)
		on_floor.material.set_shader_parameter("shade", Vector3(0.15, 0.1, 0.24))
		on_floor.self_modulate = Color(lift / 100.0, 1, 1)
		on_floor.transform = Transform2D(across, -Iso.to_screen(way.x * far, way.y * far) / ZPX, foot) * home
		on_floor.visible = true
	if burns <= 0.05:
		return
	if glow == null:
		glow = Sprite2D.new()
		spr.add_child(glow)
		_fires_seen[id] = glow
	_same(glow, spr)
	glow.material = _mat_for(spr, FROM_BELOW, _glow_mats, str(id))
	glow.material.set_shader_parameter("foot", foot.y)
	glow.material.set_shader_parameter("strong", burns * (0.85 + 0.15 * sin(_t * 1.35)))
	glow.visible = true
	var q: Array = _grates[g]
	var out: float = clampf((m.world.y if q[1] else m.world.x) - q[2], 0.3, 2.9)
	var t: float = FIRE_OUT / (FIRE_OUT - out)
	var u: float = q[3] + ((m.world.x if q[1] else m.world.y) - q[3]) * t
	var z := FIRE_DEEP * (t - 1.0)
	var at := (Iso.to_screen(u, q[2]) if q[1] else Iso.to_screen(q[2], u)) - Vector2(0, z * ZPX)
	_same(on_wall, spr)
	on_wall.material = _mat_for(spr, ON_WALL, _wall_mats, str(id))
	on_wall.material.set_shader_parameter("line", q[2])
	on_wall.material.set_shader_parameter("alongx", 1.0 if q[1] else 0.0)
	on_wall.material.set_shader_parameter("part", Vector3(q[3], q[4] + 3.0, q[5]))
	on_wall.material.set_shader_parameter("strong", 0.86 * burns)
	on_wall.transform = Transform2D(Vector2(0.78, 0.39 if q[1] else -0.39) * t, Vector2(0, t), at) * home
	on_wall.visible = true


# --- what goes up from below ---

## Sparks through a grate's bars and off the river, each on its own way up, white, then orange, then dull red as it dies.
func _sparks(c: Rect2, n: int, seed: int, tall: float, mid: Vector2) -> void:
	var o := Iso.to_screen(c.get_center().x, c.get_center().y)
	if absf(o.x - mid.x) > 860.0 or absf(o.y - mid.y) > 620.0:
		return
	for i in n:
		var r := _rand(seed * 31 + i, 1)
		var life := 1.3 + 1.6 * _rand(seed * 31 + i, 2)
		var run := _t / life + r * 7.0
		var u := fposmod(run, 1.0)
		var turn := int(floorf(run))
		var p := c.position + Vector2(_rand(seed + i * 7, turn), _rand(seed + i * 11, turn + 5)) * c.size
		var z := tall * (1.0 - (1.0 - u) * (1.0 - u)) * (0.45 + 0.55 * r)
		var at := Iso.to_screen(p.x, p.y) + Vector2(sin(u * 9.0 + r * 40.0) * (3.0 + 9.0 * u) , -z * ZPX)
		var col := Color("#fff0c0") if u < 0.16 else Color("#ffb04a") if u < 0.46 else Color("#f0682a") if u < 0.76 else Color("#8e2a2a")
		var big := 3.0 if u < 0.3 and r > 0.55 else 2.0
		_air.draw_rect(Rect2((at / 1.0).round(), Vector2(big, big)), col)


func _draw_air() -> void:
	var mid := _mid()
	var h: Array = head["more"]["hall"]
	var hall := Rect2(h[0], h[1], h[2], h[3])
	for i in _grates.size():
		if dead > 0.4 and hall.intersects(_grates[i][0]):
			continue
		_sparks(_grates[i][0], 13, i + 1, 5.2, mid)
	for i in _rivers.size():
		_sparks(_rivers[i], 16, i + 50, 3.4, mid)
	super()
