## THE BLACK IRON PRISON ANEW: floor 3 lit from below (src/art/iron_prison.ts made it; solid_place.gd draws it: read its head). Behind the prison's
## one switch, prison_whole.gd PRISON_ANEW, off (`--prisonanew=1`): off, nothing here is ever made. What only this place has:
##   THE FURNACE BREATHES: the fire's colours are rows of their own in the table of colours, and that table is written anew twelve times a second:
##     every coal, every bar's shadow on every wall goes with it, and nothing is drawn for it. Its second line is the same place with the fire
##     out: as the crank is turned that goes over the Stoker's room, then over the Chained One's hall, as ONE WAVE, tile by tile (`_go_out`).
##   WHO STANDS ON A GRATE is lit from beneath, and throws a shadow taller than himself up the wall behind it.
##   Anyone near a fire basket throws his shadow away from it. Sparks go up through the grates.
extends "res://scripts/solid_place.gd"

const Numbered := preload("res://scripts/numbered.gd")
const HERE := "res://assets/iron_anew/"
const K := ZPX / 32.0
## (where a grate's fire is, from the wall behind it and under the floor: iron_prison.ts `lay`)
const FIRE_OUT := 3.7
const FIRE_DEEP := 2.3

## How far the fire in his gateway is out: 0 it burns, 1 dead.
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


## The table of colours looked up with two lines: the place as it burns, and, within the hall, the place with its fire out.
const LOOKUP := """
uniform vec4 parts[3];
// (where the fire went out first, and how far it has gone out from there, tiles)
uniform vec3 src[3];
vec3 tone(int n, vec2 w) {
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (src[0].z + src[1].z + src[2].z > 0.0) {
		vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
		for (int i = 0; i < 3; i++) {
			vec4 q = parts[i];
			float lo = max(max((q.x - p.x) / 1.225, (q.y - p.y) / 1.225), -0.6);
			float hi = min(min((q.z - p.x) / 1.225, (q.w - p.y) / 1.225), 9.0);
			if (lo <= hi) {
				vec3 out_c = texelFetch(tones, ivec2(n, 1), 0).rgb;
				float d = distance(floor(p + 1.225 * max(lo, 0.0)) + 0.5, src[i].xy);
				// (the last of it flares up before it goes)
				if (d < src[i].z) c = out_c;
				else if (src[i].z > 0.0 && d < src[i].z + 1.6 && distance(c, out_c) > 0.2) c = min(c * vec3(1.3, 1.22, 1.0), vec3(1.0));
				break;
			}
		}
	}
	return c;
}
"""

## (THE PORTAL RUN, portal_furnace.gd: a map of the tiles no fire lights, in the table's fourth line; and where it goes out from as the Stoker falls)
const Furnace := preload("res://scripts/portal_furnace.gd")
const COLD := """
uniform sampler2D chill : filter_nearest;
uniform vec3 dies = vec3(0.0);
vec2 tile_of(vec2 w, float foot) {
	return floor(vec2(foot / 16.0 + w.x / 32.0, foot / 16.0 - w.x / 32.0) * 0.5);
}
float chill_at(vec2 w, float foot) {
	return texelFetch(chill, clamp(ivec2(tile_of(w, foot)), ivec2(0), textureSize(chill, 0) - 1), 0).r;
}
vec3 tone_at(int n, vec2 w, float foot) {
	if (chill_at(w, foot) > 0.6 || distance(tile_of(w, foot) + 0.5, dies.xy) < dies.z) return texelFetch(tones, ivec2(n, 3), 0).rgb;
	return tone(n, w);
}
"""
var _dies := Vector3.ZERO
var _chill_tex: ImageTexture


## The prison without its fire: what it lit is as the stone beside it, the baskets' light thin and pale on it, its coals dark.
func _cold_line() -> void:
	for i in _night.size():
		_table.set_pixel(i, 3, _night[i])
	for m in _rows["all"]:
		for i in 9:
			var stone: Color = _night[int(m[0]) + i]
			_table.set_pixel(int(m[1]) + i, 3, _night[int(m[1]) + i].lerp(_night[int(m[0]) + mini(8, i + 1)], 0.62) * Color(0.86, 0.97, 1.12))
			if int(m[2]) != int(m[0]):
				_table.set_pixel(int(m[2]) + i, 3, _night[int(m[0]) + maxi(0, i - 1)] * Color(0.84, 0.94, 1.08))
			_table.set_pixel(int(m[0]) + i, 3, stone * Color(0.86, 0.95, 1.08))
	for i in 9:
		_table.set_pixel(int(_rows["hot"]) + i, 3, Color8(18, 15, 34).lerp(Color8(58, 56, 96), i / 8.0))


func _mat(code: String) -> ShaderMaterial:
	if Furnace.chill != null and (code == NUMBERS or code == STANDS):
		var foot := "at.y" if code == NUMBERS else "deep"
		code = code.replace("texelFetch(tones, ivec2(n, 0), 0).rgb", "tone_at(n, at, %s)" % foot).replace("texelFetch(tones, ivec2(n, ROWS), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : tone_at(n, at, %s))" % foot)
		if not code.contains("varying vec2 at;"):
			code = code.replace("void fragment()", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment()")
		code = code.replace("void fragment() {", "void fragment() {\n	float shut = chill_at(at, %s);\n	if (shut > 0.4 && shut < 0.6) discard;" % foot)
		var c := super(code.replace("void vertex()", LOOKUP + COLD + "void vertex()"))
		c.set_shader_parameter("chill", ImageTexture.create_from_image(Furnace.chill))
		_mats.append(c)
		return c
	if code == NUMBERS or code == STANDS:
		code = code.replace("texelFetch(tones, ivec2(n, 0), 0).rgb", "tone(n, at)").replace("texelFetch(tones, ivec2(n, ROWS), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : tone(n, at))")
		if not code.contains("varying vec2 at;"):
			code = code.replace("void fragment()", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment()")
		code = code.replace("void vertex()", LOOKUP + "void vertex()")
		var m := super(code)
		_mats.append(m)
		return m
	return super(code)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	drips = 0.0
	in_shade = Color(0.9, 0.86, 1.06)
	in_light = Color(1.2, 1.08, 0.94)
	deep_far = [0.55, Vector2(342, 61)]
	deep_near = [0.3, Vector2(-188, 123)]
	await super(place, back, floor_layer)
	var sh: Dictionary = _open(dir + "shared.solid")[0]
	_rows = sh["rows"]
	_night = sh["night"].map(func(c): return Color8(int(c[0]), int(c[1]), int(c[2])))
	_table = Image.create(256, 3 if Furnace.chill == null else 4, false, Image.FORMAT_RGB8)
	for i in _night.size():
		_table.set_pixel(i, 0, _night[i])
		_table.set_pixel(i, 1, _night[i])
	for i in LIVE.size():
		_table.set_pixel(i + 1, 2, LIVE[i])
	# (a candle's flame is drawn with the sparks, not as a piece of its own: that spares two draw calls each)
	for f in _flames.duplicate():
		if f[1].scale.x < 1.0:
			# (none in the hall behind the wall of fire: portal_furnace.gd)
			var sum: float = f[1].position.y / Iso.HH
			if not Furnace.hidden_at(Vector2(sum + f[0].x / Iso.HW, sum - f[0].x / Iso.HW) / 2.0):
				_candles.append(f[0])
			f[1].queue_free()
			_flames.erase(f)
	_out_line()
	if Furnace.chill != null:
		_cold_line()
	_table_tex = ImageTexture.create_from_image(_table)
	var h: Array = head["more"]["hall"]
	var parts := PackedVector4Array([Vector4(h[0] - 0.6, h[1] - 0.6, h[0] + h[2] + 0.6, h[1] + h[3] + 0.6), Vector4.ZERO, Vector4.ZERO])
	_dead_parts = [Rect2(h[0], h[1], h[2], h[3])]
	var e = head["more"].get("arena")
	if e != null:
		parts[1] = Vector4(e[0] - 0.95, e[1] - 0.95, e[0] + e[2] + 0.6, e[1] + e[3] + 0.6)
		_dead_parts.append(Rect2(e[0], e[1], e[2], e[3]))
	var d = head["more"].get("gate")
	if d != null:
		_gate_at = Vector2(d[0], d[1])
		_gate_x = int(d[2]) == 1
		parts[2] = Vector4(d[0] - 4.6, d[1] - 4.6, d[0] + 4.6, d[1] + 4.6)
	var f = head["more"].get("mouth")
	if f != null:
		_mouth = [int(f[0]) == 1, float(f[1]), float(f[2])]
	for m in _mats:
		m.set_shader_parameter("tones", _table_tex)
		m.set_shader_parameter("parts", parts)
	for s in _deep:
		s.material.set_shader_parameter("tones", _table_tex)
	var W: Array = head["more"]["walls"]
	var G: Array = head["more"]["grates"]
	for i in G.size():
		_grates.append([Rect2(G[i][0], G[i][1], G[i][2] - G[i][0], G[i][3] - G[i][1]), int(W[i][0]) == 1, float(W[i][1]), float(W[i][2]), float(W[i][3]), float(W[i][4])])
	if Furnace.chill != null:
		Furnace.grates(_grates)
		_chill_tex = ImageTexture.create_from_image(Furnace.chill)
		for m in _mats:
			m.set_shader_parameter("chill", _chill_tex)
	for r in head["more"]["rivers"]:
		_rivers.append(Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1]))
	for l in head["lamps"]:
		_lamps.append([Vector2(l[0], l[1]), float(l[2]), float(l[3])])
	for k in _movers:
		var m: Dictionary = _movers[k]
		var kind: String = str(k).rstrip("0123456789")
		if kind in ["held", "wheel", "sway"]:
			_alive.append([kind, k, m["at"], _rand(int(m["at"].x * 7.0), int(m["at"].y * 3.0)), 0.0])
	if _gate_at != Vector2.INF:
		_wall_of_fire = Node2D.new()
		_wall_of_fire.position = Vector2(0, (_gate_at.x + _gate_at.y + 0.35) * Iso.HH)
		_wall_of_fire.draw.connect(_draw_wall_of_fire)
		stands.add_child(_wall_of_fire)
	var top: Array = head["more"]["crown"]
	_crown_at = Vector3(top[0], top[1], top[2])
	_crown = Node2D.new()
	_crown.position = Vector2(0, (_crown_at.x + _crown_at.y + 0.1) * Iso.HH)
	_crown.draw.connect(_draw_crown)
	stands.add_child(_crown)
	_make_deep(_open(dir + "shared.solid"))
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_column = Node2D.new()
	_column.draw.connect(_draw_column)
	stands.add_child(_column)
	_set_dead()


func look_data() -> Dictionary:
	traps_by_look = true
	var d := super()
	if main != null and main.map != null and main.map.waypoint != null:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
		_way_at = Vector2(d["waypoint"]["wx"], d["waypoint"]["wy"])
	if main != null and main.look != null:
		d["traps"] = _trap_pics(main.look)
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
	for i in 32:
		var a := TAU * i / 32.0
		if i % 4 != 3:
			var w := Vector2(cos(a), sin(a)) * 0.4
			_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(1, 1)).round(), Vector2(3, 2)), CYAN[1 if fposmod(i / 8.0 + _t * 0.6, 1.0) < 0.6 else 2])
		if i % 4 == 0:
			for r in 3:
				var w := Vector2(cos(a), sin(a)) * (0.47 + 0.055 * r)
				_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(1, 1)).round(), Vector2(2, 2)), CYAN[1])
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
			# (and what the baskets alone light now is a shade deeper)
			_table.set_pixel(int(m[1]) + i, 1, _night[int(m[1]) + i].darkened(0.13).lerp(Color(0.3, 0.12, 0.2), 0.08))
			_table.set_pixel(int(m[0]) + i, 1, _night[int(m[0]) + i].darkened(0.1))
	for i in 9:
		_table.set_pixel(int(_rows["hot"]) + i, 1, [Color8(26, 14, 34), Color8(32, 16, 36), Color8(38, 18, 38), Color8(46, 20, 40), Color8(56, 24, 42), Color8(84, 28, 42), Color8(120, 36, 42), Color8(140, 44, 42), Color8(160, 56, 44)][i])


## The crank turned: from its first turn done the fire sinks, and is out as the one in the hall's gateway is (furnace.gd TURN, FURNACE_OUT).
func show_variant(name: String, k: float) -> void:
	match name:
		"warp":
			_warp = k
		"exit":
			_show("exit0", clampi(roundi(k * 8.0), 0, 8))
		"crank_set":
			_show("crank0", 1)
		"furnace":
			# (its one turn, by sixths of the way from one cog to the next; then the fire sinks)
			var t := k * 2.8
			_show("crank0", 1 + (int(t * 14.0) % 6 if t < 1.2 else 0))


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	show_variant(name, from)


func _set_dead() -> void:
	if _src == _src_told:
		return
	_src_told = _src.duplicate()
	for m in _mats:
		m.set_shader_parameter("src", _src)


func _process(dt: float) -> void:
	super(dt)
	if _table == null or hero == null or not is_instance_valid(hero):
		return
	if _warp >= 0.0:
		_warp += dt
	if _way_at != Vector2.INF and hero.world.distance_squared_to(_way_at) < 700.0:
		_way.queue_redraw()
		_column.queue_redraw()
	_go_out(dt)
	_breath(dt)
	_all_moves(dt)
	_deep_live()
	if _wall_of_fire != null:
		_wall_of_fire.visible = main != null and main.furnace != null and dead < 1.0 and Iso.to_screen(_gate_at.x, _gate_at.y).distance_squared_to(_mid()) < 1.0e6
		if _wall_of_fire.visible:
			_wall_of_fire.queue_redraw()
	_pillars_light()
	var far: bool = Iso.to_screen(_crown_at.x, _crown_at.y).distance_squared_to(_mid()) > 1.2e6
	var gone := false
	if monsters != null and not far:
		for m in monsters.list:
			if is_instance_valid(m) and m.has_meta("pillars"):
				gone = true
	_show("crown0", -1 if gone else 0)
	_crown.visible = not gone and not far and not Furnace.hidden_at(Vector2(_crown_at.x, _crown_at.y))
	if _crown.visible:
		_crown.queue_redraw()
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


## The two pillars of his entrance (boss_cines/chained.gd) are cut from this hall: the same violet, the same red from below.
func _pillars_light() -> void:
	if monsters == null:
		return
	for m in monsters.list:
		if is_instance_valid(m) and m.has_meta("pillars") and is_instance_valid(m.get_meta("pillars")):
			for s in m.get_meta("pillars").spr.values():
				if is_instance_valid(s):
					s.modulate = Color(0.98, 0.8, 1.0)
	if main != null and main.look != null and is_instance_valid(main.look.flat_layer):
		for q in ["L", "R"]:
			var left = main.look.flat_layer.get_node_or_null("chained_pillar_left_" + q)
			if left != null:
				left.modulate = Color(1.0, 0.82, 1.06)


## The bellows under the floor: a slow swell, a quick flicker in it; the coals' brightest run a little ahead of it.
func _breathe() -> void:
	var slow := 0.5 + 0.5 * sin(_t * 1.35)
	var k := 0.32 * slow * slow + 0.1 * _rand(int(_t * 12.0), 3) + 0.9 * _flare()
	for m in _rows["all"]:
		if int(m[2]) == int(m[0]):
			continue
		# (the coals' amber too: a step darker, a step brighter, all of the level with one breath)
		for i in range(2, 9):
			_table.set_pixel(int(m[1]) + i, 0, _night[int(m[1]) + i].darkened(0.1).lerp(_night[int(m[1]) + mini(8, i + 1)], 0.42 * slow * slow + 0.06 * _rand(int(_t * 12.0), 5)))
		for i in range(2, 9):
			var a: Color = _night[int(m[2]) + i]
			_table.set_pixel(int(m[2]) + i, 0, a.darkened(0.16).lerp(_night[int(m[2]) + mini(8, i + 1)], k))
	for i in 9:
		var q := 0.45 * (0.5 + 0.5 * sin(_t * 1.35 + 0.7 + i * 0.9)) + 0.12 * _rand(int(_t * 12.0), i)
		_table.set_pixel(int(_rows["hot"]) + i, 0, _night[int(_rows["hot"]) + i].darkened(0.1).lerp(_night[int(_rows["hot"]) + mini(8, i + 1)], q))
	for i in 9:
		_table.set_pixel(int(_rows["deep"]) + i, 0, _night[int(_rows["deep"]) + i].darkened(0.08).lerp(_night[int(_rows["deep"]) + mini(8, i + 1)], k * 0.8))
	_table_tex.update(_table)


# --- what is alive in its walls ---

var _alive: Array = []     # [kind, its mover, where, its own number, how far along]
var _dead_parts: Array = []
var _candles: Array = []
var _gate_at := Vector2.INF
var _gate_x := true
var _mouth: Array = []
var _wall_of_fire: Node2D
const NEAR_CELL := 5.0


## Who is held behind the bars draws back into the dark as he comes by, and comes to the bars again when he has gone; the winches' wheels turn, a
## cog at a time, stop, and turn again; the cages sway.
func _all_moves(dt: float) -> void:
	for a in _alive:
		if absf(a[2].x - hero.world.x) + absf(a[2].y - hero.world.y) > 40.0:
			continue
		match a[0]:
			"held":
				a[4] = move_toward(a[4], 1.0 if a[2].distance_to(hero.world) < NEAR_CELL + a[3] else 0.0, dt * (2.6 if a[4] > 0.0 else 1.1))
				_show(a[1], roundi(a[4] * 2.0))
			"wheel":
				var u := fposmod(_t * 0.35 + a[3] * 5.0, 5.0)
				if u < 3.2:
					a[4] += dt * 7.0
				_show(a[1], int(a[4]) % 6)
			"sway":
				_show(a[1], clampi(roundi(2.0 + 2.0 * sin(_t * 1.1 + a[3] * 6.0)), 0, 4))


## THE FURNACE'S FIRE IN HIS GATEWAY: torn sheets of flame from pier to pier, three deep, taller than a man, low and gone as the furnace dies.
## (THE PORTAL RUN) It flares once as the hero comes out before it, high, and settles: the furnace's own breath (seconds since he stands there; FLARE: when
## it begins to rise, when it is at its highest, till when it stays so, when it has settled).
const FLARE := [0.35, 0.6, 0.85, 2.0]
var _came := -1.0


func _flare() -> float:
	if _came < FLARE[0] or _came > FLARE[3]:
		return 0.0
	return smoothstep(FLARE[0], FLARE[1], _came) if _came < FLARE[2] else pow(1.0 - (_came - FLARE[2]) / (FLARE[3] - FLARE[2]), 1.7)


func _breath(dt: float) -> void:
	if not Furnace.turned or _came > FLARE[3] or main == null:
		return
	if _came < 0.0:
		if main._going or hero.world.distance_to(_gate_at) > Furnace.OUT + 3.0:
			return
		_came = 0.0
	var was := _came
	_came += dt
	if was < FLARE[0] and _came >= FLARE[0]:
		main.sfx.play("wsn_fire_up", -4.0)
		hero.kick(1.5)


func _draw_wall_of_fire() -> void:
	if main == null or main.furnace == null or dead >= 1.0:
		return
	var along := Iso.to_screen(1, 0) if _gate_x else Iso.to_screen(0, 1)
	if along.x < 0.0:
		along = -along
	var o := Iso.to_screen(_gate_at.x, _gate_at.y) - _wall_of_fire.position
	var beat := int(_t * 11.0)
	var c := _wall_of_fire
	for deep in 3:
		var col: Color = [Color("#8e2430"), Color("#e0561e"), Color("#ffb648")][deep]
		var tall: float = [90.0, 68.0, 42.0][deep] * (1.0 - dead) * (1.0 - 0.3 * dead) * (1.0 + 1.5 * _flare())
		for i in 33:
			var u := (i - 16) / 16.0 * 1.42
			var n := _rand(i * 5 + deep * 71, beat) * 0.45 + _rand(i / 3 + deep * 13, beat / 2) * 0.55
			var h := tall * (0.35 + 0.85 * n) * (1.0 - 0.18 * absf(u))
			if deep == 2 and n < 0.34:
				continue
			var at := (o + along * u + Vector2(0, 8 - deep * 3)).round()
			var lean := roundf((_rand(i, beat + 3) - 0.5) * 6.0)
			c.draw_rect(Rect2(at + Vector2(-2, -h * 0.55), Vector2(4, h * 0.55)), col)
			c.draw_rect(Rect2(at + Vector2(-2 + lean, -h * 0.85), Vector2(3, h * 0.36)), col)
			c.draw_rect(Rect2(at + Vector2(-1 + lean * 1.8, -h), Vector2(2, h * 0.2)), col)
	for i in 16 + int(30.0 * _flare()):
		var u := fposmod(_t * (0.5 + 0.5 * _rand(i, 8)) + _rand(i, 9), 1.0)
		var at := o + along * ((_rand(i, int(_t + i)) - 0.5) * 2.6) + Vector2(sin(u * 8.0 + i) * 6.0, -30.0 - (100.0 + 130.0 * _flare()) * u * (1.0 - dead))
		c.draw_rect(Rect2(at.round(), Vector2(2, 2)), Color("#ffd98a") if u < 0.4 else Color("#f0682a"))


## The great fire over his hall: tongues out of the basket, and sparks that fall from it.
var _crown: Node2D
var _crown_at := Vector3.ZERO
func _draw_crown() -> void:
	var o := Iso.to_screen(_crown_at.x, _crown_at.y) - Vector2(0, (_crown_at.z + 0.18) * ZPX) - _crown.position
	var beat := int(_t * 11.0)
	for deep in 3:
		var col: Color = [Color("#b03a20"), Color("#f6882e"), Color("#ffd67a")][deep]
		for i in 15:
			var u := (i - 7) / 7.0
			var n := _rand(i * 7 + deep * 31, beat) * 0.5 + _rand(i / 2 + deep * 17, beat / 2) * 0.5
			var h: float = [37.0, 27.0, 16.0][deep] * (0.35 + 0.8 * n) * (1.0 - 0.45 * u * u)
			var at := (o + Vector2(u * (18.0 - deep * 3.5), 3.5 * (1.0 - u * u))).round()
			var lean := roundf((_rand(i, beat + 3) - 0.5) * 5.0)
			_crown.draw_rect(Rect2(at + Vector2(-2, -h * 0.6), Vector2(4, h * 0.6)), col)
			_crown.draw_rect(Rect2(at + Vector2(-1 + lean, -h), Vector2(2, h * 0.45)), col)
	for i in 7:
		var u := fposmod(_t * (0.35 + 0.3 * _rand(i, 4)) + _rand(i, 6), 1.0)
		var at := o + Vector2((_rand(i, 5) - 0.5) * 31.0 + 6.0 * sin(u * 7.0 + i), 8.0 + 165.0 * u * u)
		_crown.draw_rect(Rect2(at.round(), Vector2(2, 2)), Color("#ffb648") if u < 0.6 else Color("#b03a20"))


# --- THE FURNACE GOES OUT ---

## (a part of the floor its fire lights: where it goes out first, how far from there it has gone; the hall, the Stoker's room, his gateway)
var _src := PackedVector3Array([Vector3.ZERO, Vector3.ZERO, Vector3.ZERO])
var _src_told := PackedVector3Array()
var _showing := false
var crank_at := Vector2.ZERO
var _went := -1.0
const ALL := 900.0
## (seconds from the crank's first turn: the room begins to go dark, the camera goes to the hall, the wave runs from its far corner to his gate, and
## he has the camera back)
const ROOM_AT := 1.2
const CUT_AT := 2.0
const WAVE_AT := 2.4
const WAVE_FOR := 2.0
const BACK_AT := 5.4


## Whether the fire that lit this place is out.
func out_at(w: Vector2) -> bool:
	if Furnace.chill != null and (Furnace.cold_at(w) or w.distance_to(Vector2(_dies.x, _dies.y)) < _dies.z):
		return true
	for i in _dead_parts.size():
		if (_dead_parts[i] as Rect2).grow(0.6).has_point(w):
			return w.distance_to(Vector2(_src[i].x, _src[i].y)) < _src[i].z
	return false


## Whether the last of the fire is seen to be out: then only is the way open and said so (furnace.gd).
func fire_is_out() -> bool:
	return dead >= 1.0 or _dead_parts.is_empty()


## THE FLOOR'S GREAT MOMENT: the crank turned, the light dies in the Stoker's room from the crank outward; then the camera is in his hall, and there it
## dies in one wave, tile by tile, from the far corner to his gate, and the wall of fire with it. Nobody touches the hero while he is not seen.
func _go_out(dt: float) -> void:
	if main == null or main.furnace == null or str(main.furnace.step) != "out" or _dead_parts.is_empty():
		return
	var F = main.furnace
	var t: float = F.turned
	var hall: Rect2 = _dead_parts[0]
	# (out already as he came in: a game brought back)
	if _went < 0.0 and t > 3.0:
		_src = PackedVector3Array([Vector3(0, 0, ALL), Vector3(0, 0, ALL), Vector3(0, 0, ALL)])
		dead = 1.0
		_went = ALL
		Furnace.show_hall()
		_chill_tex = ImageTexture.create_from_image(Furnace.chill) if Furnace.chill != null else null
		_dying(ALL)
	if _went >= ALL:
		return
	if _went < 0.0:
		# (THE PORTAL RUN: it dies with the Stoker, the floor's boss, and the hall is nobody's: he stays where he is, by what fell)
		_showing = not main.PortalRun.active(main)
		var far := hall.position
		for c in [Vector2(hall.end.x, hall.position.y), Vector2(hall.position.x, hall.end.y), hall.end]:
			if c.distance_to(_gate_at) > far.distance_to(_gate_at):
				far = c
		var crank: Vector2 = Vector2(F._crank["x"], F._crank["y"]) if not F._crank.is_empty() else hero.world
		_src = PackedVector3Array([Vector3(far.x, far.y, 0), Vector3(crank.x, crank.y, 0), Vector3(far.x, far.y, 0)])
		crank_at = crank
		if Furnace.chill != null:
			Furnace.show_hall()
			_chill_tex = ImageTexture.create_from_image(Furnace.chill)
	var was := _went
	_went = t
	var o := Vector2(_src[0].x, _src[0].y)
	var whole := o.distance_to(_gate_at)
	var run := maxf(0.0, (t - WAVE_AT) / WAVE_FOR) * whole
	_src[1].z = maxf(0.0, (t - ROOM_AT) * 20.0)
	_src[0].z = run
	_src[2].z = run
	_dying(_src[1].z)
	dead = clampf((run - whole + 0.8) / 4.0, 0.0, 1.0)
	if _showing:
		# (from further back, so that the whole of it is seen: its burning walls, him in his chains, the gate)
		var look_at := (Iso.to_screen(hall.get_center().x, hall.get_center().y) - Vector2(0, 96)).lerp(Iso.to_screen(_gate_at.x, _gate_at.y), 0.16)
		also = Rect2(look_at - Vector2(960, 520), Vector2(1920, 1040))
		hero.held = maxf(hero.held, 0.25)
		hero.scene_on = true
		if t >= CUT_AT and t < BACK_AT:
			hero.lean = look_at - hero.position + Vector2(0, 24)
			hero._cam.zoom = Vector2.ONE * 0.7
		if was < WAVE_AT and t >= WAVE_AT and main.sfx != null:
			main.sfx.play("furnace_out", -3.0)
		var gate_t := WAVE_AT + WAVE_FOR
		if was < gate_t and t >= gate_t:
			hero.kick(3.0)
			if main.sfx != null:
				main.sfx.play("gate_fire_out", 0.0)
		if t >= BACK_AT or not hero.alive:
			_let_go()
	if t > BACK_AT + 1.0:
		_src = PackedVector3Array([Vector3(0, 0, ALL), Vector3(0, 0, ALL), Vector3(0, 0, ALL)])
		dead = 1.0
		_went = ALL
		_dying(ALL)


## (THE PORTAL RUN) The whole floor's fire dies with him, `r` tiles out from his furnace so far.
func _dying(r: float) -> void:
	if Furnace.chill == null:
		return
	_dies = Vector3(crank_at.x, crank_at.y, r)
	for m in _mats:
		m.set_shader_parameter("dies", _dies)
		m.set_shader_parameter("chill", _chill_tex)


func _let_go() -> void:
	if not _showing:
		return
	_showing = false
	also = Rect2()
	if hero != null and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		hero._cam.zoom = Vector2.ONE
		hero.scene_on = false
		hero.scene_after = 0.6


func _exit_tree() -> void:
	_let_go()


# --- what lives in the deep ---

var _doors: Node2D
var _doors_told := {}
var _wheel: Array = []      # [its steps' pictures, four sprites, where in the picture]
var _smoke: Array = []      # [sprite, its own number]
var _licks: Node2D


## The row of furnace doors far down, the wheel that turns, red smoke between; and the small flames that lick up through the grates.
func _make_deep(sh: Array) -> void:
	_doors_told = sh[0]["more"]["doors"]
	_doors = Node2D.new()
	_doors.draw.connect(_draw_doors)
	_deep[0].add_child(_doors)
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = NUMBERS
	m.set_shader_parameter("tones", _table_tex)
	var W: Dictionary = sh[0]["wheel"]
	var pics: Array = []
	for a in W["steps"]:
		pics.append(ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], a)))
	var four: Array = []
	for i in 4:
		var s := Sprite2D.new()
		s.centered = false
		s.material = m
		_deep[1].add_child(s)
		four.append(s)
	_wheel = [pics, four, Vector2(W["x"], W["y"])]
	var bank := _heap(3)
	for i in 7:
		var s := Sprite2D.new()
		s.texture = bank
		s.flip_h = i % 2 == 1
		s.scale = Vector2.ONE * (1.0 if i % 3 else 1.5)
		s.modulate = Color(1, 1, 1, 0.82)
		_deep[0].add_child(s)
		_smoke.append([s, i])
	_licks = Node2D.new()
	_licks.draw.connect(_draw_licks)
	_flat.add_child(_licks)


## A bank of smoke: rolling heaps, dark below, dull red above, in three flat tones, its edge torn in dots.
func _heap(n: int) -> ImageTexture:
	var I := Image.create(280, 110, false, Image.FORMAT_RGBA8)
	for b in 11:
		var c := Vector2(40 + b * 20 + 14 * _rand(n * 13 + b, 1), 66 - 26 * sin(PI * b / 10.0) * (0.5 + 0.7 * _rand(n * 7 + b, 2)))
		var r := 15.0 + 17.0 * sin(PI * (b + 0.5) / 11.0) * (0.6 + 0.6 * _rand(n * 5 + b, 3))
		for y in range(int(c.y - r), int(c.y + r), 2):
			for x in range(int(c.x - r * 1.5), int(c.x + r * 1.5), 2):
				var q := Vector2((x - c.x) / 1.5, y - c.y)
				var d := q.length() / r + (_rand(x + n, y) - 0.5) * 0.12
				if d > 1.0 or x < 0 or y < 0 or x > 277 or y > 107:
					continue
				var up := (c.y - y) / r + (c.x - x) / r * 0.3
				I.fill_rect(Rect2i(x, y, 2, 2), Color("#96423f") if up > 0.6 else Color("#6e2c3c") if up > 0.1 else Color("#4a2038"))
	return ImageTexture.create_from_image(I)


func _deep_live() -> void:
	if _doors == null:
		return
	var mid := _mid()
	var slid: Vector2 = (mid * (1.0 - float(deep_near[0])) + deep_near[1]).round()
	var big := Vector2(1536, 768)
	# (its box begins at most one picture to the left of the screen's own left edge)
	var base := Vector2(fposmod(_wheel[2].x - slid.x + 1100.0, big.x) - 1100.0, fposmod(_wheel[2].y - slid.y + 700.0, big.y) - 700.0)
	for i in 4:
		var s: Sprite2D = _wheel[1][i]
		s.position = base + Vector2(big.x * (i % 2), big.y * (i / 2))
		s.texture = _wheel[0][int(_t * 4.0) % _wheel[0].size()]
		s.visible = absf(s.position.x + 190.0) < 860.0 and absf(s.position.y + 165.0) < 520.0
	for q in _smoke:
		var r := _rand(q[1], 9)
		var p := Vector2(_t * (9.0 + 8.0 * r) + 611.0 * q[1], -_t * (3.0 + 2.0 * r) + 373.0 * q[1]) - mid * 0.4
		q[0].position = Vector2(fposmod(p.x, 1800.0) - 900.0, fposmod(p.y, 960.0) - 480.0).round()
	_doors.queue_redraw()
	_licks.queue_redraw()


## The doors: one after another goes up, the fire behind it falls out over the coals before it, and it comes down again.
func _draw_doors() -> void:
	var slid: Vector2 = (_mid() * (1.0 - float(deep_far[0])) + deep_far[1]).round()
	var D := _doors_told
	var at := func(x: float, y: float, z: float) -> Vector2:
		return Vector2(((x - y) * 32.0 - 420.0) / 2.0, ((x + y) * 16.0 - z * ZPX - 260.0) / 2.0)
	for n in 16:
		var i := n % 8
		var u := fposmod(_t / 1.1 - float(i) - 3.5 * (n / 8), 8.0)
		var up := clampf(u / 0.25, 0.0, 1.0) * clampf((2.6 - u) / 0.45, 0.0, 1.0)
		if up <= 0.02:
			continue
		var x: float = float(D["first"]) + i * float(D["every"])
		var y: float = float(D["y"]) - 12.0 * (n / 8)
		var w: float = float(D["half"]) - 0.05
		var h: float = float(D["high"]) * up
		var face := PackedVector2Array([at.call(x - w, y, 0.0), at.call(x + w, y, 0.0), at.call(x + w, y, h), at.call(x - w, y, h)])
		var core := PackedVector2Array([at.call(x - w * 0.6, y, 0.0), at.call(x + w * 0.6, y, 0.0), at.call(x + w * 0.5, y, h * 0.7), at.call(x - w * 0.5, y, h * 0.7)])
		var fall := PackedVector2Array([at.call(x - w, y, 0.0), at.call(x + w, y, 0.0), at.call(x + w * 2.3, y + 2.6 * up, 0.0), at.call(x - w * 2.3, y + 2.6 * up, 0.0)])
		var p0: Vector2 = face[0]
		for ky in 3:
			for kx in 3:
				var o := Vector2(fposmod(p0.x - slid.x + 900.0, 1536.0) - 900.0 + 1536.0 * (kx - 1), fposmod(p0.y - slid.y + 520.0, 768.0) - 520.0 + 768.0 * (ky - 1)) - p0
				if absf(p0.x + o.x) > 720.0 or absf(p0.y + o.y) > 360.0:
					continue
				_doors.draw_set_transform(o.round())
				_doors.draw_colored_polygon(fall, Color("#7c2c34"))
				_doors.draw_colored_polygon(face, Color("#d8602c"))
				if up > 0.6:
					_doors.draw_colored_polygon(core, Color("#ffc26a"))
	_doors.draw_set_transform(Vector2.ZERO)


## Small tongues of flame that come and go between the bars, never two alike.
func _draw_licks() -> void:
	var mid := _mid()
	for i in _grates.size():
		var g: Rect2 = _grates[i][0]
		var c := Iso.to_screen(g.get_center().x, g.get_center().y)
		if absf(c.x - mid.x) > 860.0 or absf(c.y - mid.y) > 480.0 or out_at(g.get_center()):
			continue
		for k in 6:
			var run := _t * (0.7 + 0.5 * _rand(i * 9 + k, 1)) + _rand(i * 9 + k, 2) * 9.0
			var n := int(run)
			var u := (run - n) / 0.62
			if u > 1.0:
				continue
			var p := g.position + Vector2(0.3 + (g.size.x - 0.6) * _rand(i * 9 + k, n), 0.3 + (g.size.y - 0.6) * _rand(i * 9 + k, n + 50))
			var at := Iso.to_screen(p.x, p.y).round()
			var h := roundf((8.0 + 16.0 * _rand(k, n + 3)) * sin(PI * u))
			var lean := roundf(3.0 * sin(_t * 9.0 + k))
			_licks.draw_rect(Rect2(at + Vector2(-3, -h * 0.55), Vector2(6, h * 0.55 + 1)), Color("#c4441f"))
			_licks.draw_rect(Rect2(at + Vector2(-2 + lean * 0.5, -h * 0.85), Vector2(4, h * 0.6)), Color("#f07a2c"))
			_licks.draw_rect(Rect2(at + Vector2(-1 + lean, -h), Vector2(2, h * 0.5)), Color("#ffc26a"))


## (no pale dust here: what floats is spark and ash)
func _motes_of(_c: Vector2i) -> Array:
	return []


# --- a trap's pieces, for traps.gd: its spikes step by step, the glint in its holes, a plate trodden down ---

var _pieces: Image
func _trap_pics(look) -> Dictionary:
	var I := Image.create(256, 128, false, Image.FORMAT_RGBA8)
	var pics := {}
	var dark := Color("#1f1a3c")
	var mid := Color("#4a4c80")
	var lit := Color("#c2cae0")
	# (the holes are in the floor itself: at rest nothing; before they rise a glint of ember in each)
	pics["h0"] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	for a in 3:
		for b in 3:
			var q := Iso.to_screen((a - 1) / 3.0, (b - 1) / 3.0) + Vector2(32, 16)
			I.fill_rect(Rect2i(int(q.x) - 2, int(q.y) - 1, 5, 3), Color("#e0561e"))
			I.fill_rect(Rect2i(int(q.x) - 1, int(q.y), 3, 1), Color("#ffd98a"))
	pics["h1"] = {"rect": Rect2(0, 0, 64, 32), "anchor": Vector2(32, 16)}
	for k in 7:
		var h := 4 + k * 4
		var x := 70 + k * 10
		for y in h:
			var w := 1 if y < h * 0.3 else 2 if y < h * 0.65 else 3
			I.fill_rect(Rect2i(x + 4 - w, 34 - h + y, w, 1), lit)
			I.fill_rect(Rect2i(x + 4, 34 - h + y, w, 1), mid)
			I.fill_rect(Rect2i(x + 4 + w, 34 - h + y, 1, 1), dark)
		pics["s%d" % k] = {"rect": Rect2(x, 0, 9, 35), "anchor": Vector2(4, 34)}
	# (a dart's plate: raised, and trodden flush)
	for k in 2:
		var o := Vector2i(150 + k * 50, 0)
		for y in 24:
			var half := (y + 1) * 2 if y < 12 else (24 - y) * 2
			I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + (3 if k else 0), half * 2, 1), Color("#74443e") if k == 0 else Color("#2c1430"))
			I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + (3 if k else 0), 2, 1), Color("#dca888") if k == 0 else Color("#58304a"))
			if y >= 12 and k == 0:
				I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + 1, half * 2, 3), Color("#40203a"))
		pics["p%d" % k] = {"rect": Rect2(o.x, 0, 48, 30), "anchor": Vector2(24, 15 if k == 0 else 12)}
	pics["none"] = {"rect": Rect2(250, 120, 1, 1), "anchor": Vector2.ZERO}
	look._sheet = ImageTexture.create_from_image(I)
	look._pics = pics
	var spots: Array = []
	for a in 3:
		for b in 3:
			spots.append([(a - 1) / 3.0, (b - 1) / 3.0])
	return {"holes": ["h0", "h1"], "spikes": ["s0", "s1", "s2", "s3", "s4", "s5", "s6"], "plate": ["p0", "p1"], "slot": {"x": "none", "y": "none"}, "spots": spots, "steps": 7}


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
	if (sort == 3) c.a = texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0).a;
	else if (sort > 0) c.a = c.r > 0.001 ? 1.0 : 0.0;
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
float solid(sampler2D t, vec2 uv) { vec4 c = texture(t, uv); if (sort == 3) return step(0.5, texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0).a); return sort > 0 ? (c.r > 0.001 ? 1.0 : 0.0) : step(0.5, c.a); }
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
	var pal = Numbered.list(spr.material)
	# (or a list that goes with the sheet itself: ink.gd)
	var own_list: Texture2D = InkArt.sheet_of(Twins.thrown(spr)).get_meta(&"ink_list") if pal == null and InkArt.listed(Twins.thrown(spr)) else null
	var key := own + ("p" if pal != null else str(own_list.get_instance_id()) if own_list != null else "")
	if not all.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("sort", 1 if pal != null else 3 if own_list != null else 0)
		if own_list != null:
			m.set_shader_parameter("pal", own_list)
		# (it reads the places itself: ink.gd)
		m.set_meta(&"looks_up", true)
		all[key] = m
	return all[key]


static func _same(s: Sprite2D, spr: Sprite2D) -> void:
	s.texture = Twins.thrown(spr)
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
	var burns := 0.0 if g < 0 or out_at(m.world) else 1.0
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
	# (and what is not seen again this frame holds no picture: a boss's scene must not lie in memory for it)
	var glow: Sprite2D = _fires_seen.get(id)
	for s in [on_wall, on_floor, glow]:
		if s != null:
			s.visible = false
			s.texture = null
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
		on_floor.self_modulate = Color(0.5 + lift / 100.0, 1, 1)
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
	# (ash that sinks into the grates)
	for i in _grates.size():
		var g: Rect2 = _grates[i][0]
		var o := Iso.to_screen(g.get_center().x, g.get_center().y)
		if absf(o.x - mid.x) > 800.0 or absf(o.y - mid.y) > 520.0:
			continue
		for k in 5:
			var run := _t * (0.16 + 0.1 * _rand(i * 5 + k, 7)) + _rand(i * 5 + k, 8) * 5.0
			var u := fposmod(run, 1.0)
			var p := g.position + Vector2(_rand(i * 5 + k, int(run)), _rand(i * 5 + k, int(run) + 40)) * g.size
			_air.draw_rect(Rect2((Iso.to_screen(p.x, p.y) + Vector2(sin(run * 9.0) * 8.0, -150.0 * (1.0 - u))).round(), Vector2(2, 2)), Color("#8d7c98") if u < 0.8 else Color("#e0561e"))
	for i in _grates.size():
		if out_at((_grates[i][0] as Rect2).get_center()):
			continue
		_sparks(_grates[i][0], 13, i + 1, 5.2, mid)
	for c in _candles:
		if absf(c.x - mid.x) < 700.0 and absf(c.y - mid.y) < 360.0:
			var up := 9.0 + roundf(4.0 * _rand(int(c.x), int(_t * 9.0)))
			_air.draw_rect(Rect2((c + Vector2(-3, -up * 0.6)).round(), Vector2(6, up * 0.6 + 2)), Color("#f6882e"))
			_air.draw_rect(Rect2((c + Vector2(-2, -up)).round(), Vector2(3, up)), Color("#ffb648"))
			_air.draw_rect(Rect2((c + Vector2(-1, -up * 0.4)).round(), Vector2(2, up * 0.4 + 1)), Color("#fffce8"))
	for i in _rivers.size():
		if Furnace.chill != null and out_at((_rivers[i] as Rect2).get_center()):
			continue
		_sparks(_rivers[i], 16, i + 50, 3.4, mid)
	if not _mouth.is_empty() and _src[1].z <= 2.0:
		var o := Vector2(_mouth[2] - 1.0, _mouth[1] + 0.1) if _mouth[0] else Vector2(_mouth[1] + 0.1, _mouth[2] - 1.0)
		_sparks(Rect2(o, Vector2(2.0, 0.9) if _mouth[0] else Vector2(0.9, 2.0)), 18, 77, 3.0, mid)
	super()
