## ECHO CANYON ANEW: floor 8 at sunset (src/art/canyon_anew.ts made it, canyon_deep.ts what lies over its rims; solid_place.gd draws it: read its
## head). Behind places_anew.gd ON, floor 8 (`--placesanew=8`): off, nothing here is ever made. What only this place has:
##   THE LIGHT CHANGES SIDES: at each bend the other wall burns, and with it every figure's shade goes over to the other side (`_fall_at`).
##   THE SAND HEARS HIM: far ahead his bell; the sand of the bed shivers, runs together and stands in clean ridges with bare rock between them; they come
##     down the canyon to the hero, under them and past, and fall flat. Far from him one low ripple, before his gorge the whole floor. Sand on sand, gone
##     in a second or two, none while anybody fights near, none once he is met (`_step_sand`).
##   THE BELLS strung across the gap: they turn to whoever goes by, and swing as the sound passes.
##   THE WALL OF PIPES breathes out dust, and hums as one goes by.
##   THE WAYPOINT'S own light, the traps' small pictures, sand that drifts low over the bed.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const Packed := preload("res://scripts/packed.gd")
const HERE := "res://assets/canyon_anew/"
const LOOKS := "res://assets/looks/"
## The way the burning wall's light goes over the sand, for each unit it falls: the right wall's, the left wall's (canyon_anew.ts THROWN, eight tenths of it).
const FROM_RIGHT := Vector2(-0.496, 0.84)
const FROM_LEFT := Vector2(0.84, -0.496)
## THE TOLL: so long between two (seconds), the sand so long after it is heard; how fast the ridges run (tiles a second), how long a piece of the bed stands
## in them (tiles).
const EVERY := Vector2(11.0, 16.0)
const LATE := 0.7
const FAST := 11.0
const LONG := 8.0
const SIGHT := 24.0

var _today := {}
var _lamp := PackedByteArray()
var _lamp_w := 1
var _way: Node2D
var _awake := false
var _warp := -1.0
var _boss = null
var _sand: Polygon2D
var _hear := {}
var _hear_px: Image
var _toll := 6.0
var _front := -1.0
var _loud := 0.0
var _late := -1.0
var _tolls := 0
var _strings: Array = []
var _bells: Node2D
var _bell_tex: Texture2D
var _pipes: Array = []
var _hum := 0.0


## Whether this laying of floor 8 is laid so now.
static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(8) and where == "floor8" and made(HERE, name)


## The traps where they are, their small pictures; the waypoint.
func look_data() -> Dictionary:
	traps_by_look = true
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for k in ["waypoint", "traps", "zones"]:
		if _today.has(k):
			d[k] = _today[k]
	_today = {"traps": _today.get("traps", {})}
	return d


## The traps' own pictures, cut out of today's sheet in the light of this place, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today.get("traps", {})
	var keys: Array = T.get("holes", []) + T.get("spikes", []) + T.get("plate", [])
	var pics: Dictionary = JSON.parse_string(Packed.text(LOOKS + laying + "_pics.json"))
	var out := {}
	var wide := 2
	var high := 2
	for k in keys:
		wide += int(pics[k][2]) + 1
		high = maxi(high, int(pics[k][3]))
	var i := Image.create(wide, high, false, Image.FORMAT_RGBA8)
	if not keys.is_empty():
		var sheet: Image = Packed.pic(LOOKS + laying + ".png").get_image()
		if sheet.is_compressed():
			sheet.decompress()
		sheet.convert(Image.FORMAT_RGBA8)
		var x := 2
		for k in keys:
			var p: Array = pics[k]
			i.blit_rect(sheet, Rect2i(p[0], p[1], p[2], p[3]), Vector2i(x, 0))
			out[k] = {"rect": Rect2(x, 0, p[2], p[3]), "anchor": Vector2(p[4], p[5])}
			x += int(p[2]) + 1
	for k in (T.get("slot", {}) as Dictionary).values():
		out[k] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	return [ImageTexture.create_from_image(i), out]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	FALL = FROM_RIGHT
	in_shade = Color(0.80, 0.72, 0.92)
	in_light = Color(1.12, 1.0, 0.94)
	night_cast = Vector3(0.275, 0.18, 0.30)
	thrown = Color("#d8a47c")
	dust = Color("#ffd8a0")
	wind = 1.0
	cloudy = 1.01
	run_by = Vector2(9, 2)
	sky_at = Vector2(500, 120)
	sky_slides = Vector2(0.05, 0.035)
	super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	_lamp_w = int(more["lamp"]["w"])
	for q in str(more["lamp"]["z"]).split(",", false):
		for i in int(q.substr(1)):
			_lamp.append(int(q[0]))
	_lay_sand(more["heard"])
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_way.visible = not (more["marks"] as Array).is_empty()
	if _way.visible:
		_way.position = Iso.to_screen(more["marks"][0][0], more["marks"][0][1])
	_pipes = more["pipes"]
	for s in more["strings"]:
		var at: Array = s.map(func(b): return Iso.to_screen(b[0], b[1]) - Vector2(0, float(b[2]) * ZPX))
		var box := Rect2(at[0], Vector2.ZERO)
		for p in at:
			box = box.expand(p)
		_strings.append({"at": at, "box": box.grow(20.0), "turn": PackedFloat32Array(at.map(func(_b): return 0.0)), "far": _heard_at(Vector2(s[s.size() / 2][0], s[s.size() / 2][1]))})
	_bell_tex = _bell_pics()
	_bells = Node2D.new()
	_bells.z_index = 1
	_bells.draw.connect(_draw_bells)
	place.add_child(_bells)
	head["more"] = {}


# --- the light's two sides ---
func _side(w: Vector2) -> float:
	# (0 the left wall burns, 1 the right one; over a bend it goes from the one to the other)
	var u := w.x / 2.0 - 0.5
	var v := w.y / 2.0 - 0.5
	var i := floori(u)
	var j := floori(v)
	var at := func(a: int, b: int) -> float:
		var c := b * _lamp_w + a
		return float(_lamp[c]) if a >= 0 and a < _lamp_w and c >= 0 and c < _lamp.size() else 1.0
	return lerpf(lerpf(at.call(i, j), at.call(i + 1, j), u - i), lerpf(at.call(i, j + 1), at.call(i + 1, j + 1), u - i), v - j)


func _fall_at(w: Vector2) -> Vector2:
	return FROM_LEFT.lerp(FROM_RIGHT, _side(w))


func _breadth_at(_w: Vector2, f: Vector2) -> Vector2:
	return Vector2(-0.37, 0.45) if f.x > f.y else Vector2(0.37, 0.45)


func _light_at(w: Vector2) -> float:
	var k := 0.0
	var f := _fall_at(w)
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(w + f * float(z)).r / 3.0
	return k


# --- the sand ---
const SAND := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D heard : filter_nearest;
uniform sampler2D ground : filter_nearest;
uniform vec2 size;
uniform vec4 part; // its corner (tiles), its breadth and height (halves of a tile)
uniform float front = -100.0; // how far from him the first ridge is by now
uniform float loud = 1.0;
uniform float longer = 8.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
vec2 told(ivec2 c) { vec3 v = texelFetch(heard, c, 0).rgb * 255.0; return vec2((v.r + v.g * 256.0) / 64.0, v.b / 255.0); }
void fragment() {
	vec2 w = floor(at / 2.0) * 2.0 + 1.0;
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	vec2 q = (p - part.xy) * 2.0 - 0.5;
	COLOR = vec4(0.0);
	if (q.x > 0.0 && q.y > 0.0 && q.x < part.z - 1.0 && q.y < part.w - 1.0) {
		ivec2 c = ivec2(floor(q));
		vec2 f = fract(q), a = told(c), b = told(c + ivec2(1, 0)), d = told(c + ivec2(0, 1)), e = told(c + ivec2(1, 1));
		vec2 v = mix(mix(a, b, f.x), mix(d, e, f.x), f.y);
		float u = front - v.x; // (so far has it gone past here)
		if (v.y > 0.72 && a.x * b.x * d.x * e.x > 0.0 && u > -0.7 && u < longer) {
			// (they rise in a breath, stand, and run flat again; broken here and there, bowed a little)
			float up = smoothstep(-0.7, 0.9, u) * (1.0 - smoothstep(longer - 3.2, longer, u)) * loud * smoothstep(0.72, 0.9, v.y);
			float bow = sin(p.x * 1.1 + p.y * 0.4) * 0.09 + sin(p.y * 1.7 - p.x * 0.6) * 0.06;
			float k = fract((v.x + bow) / 1.04);
			bool lit = texture(ground, p * 8.0 / size).r > 0.5;
			float crest = 0.04 + 0.23 * up;
			if (k < crest) COLOR = vec4(lit ? vec3(0.945, 0.800, 0.608) : vec3(0.514, 0.337, 0.396), 1.0);
			else if (k < crest + 0.05 + 0.13 * up) COLOR = vec4(lit ? vec3(0.514, 0.329, 0.361) : vec3(0.243, 0.145, 0.263), 1.0);
			else if (up > 0.45 && k > crest + 0.24 && k < 0.94) COLOR = vec4(lit ? vec3(0.690, 0.467, 0.416) : vec3(0.322, 0.196, 0.310), 1.0);
			if (up < 0.12) COLOR.a = 0.0;
			// (where it begins, the grains hop)
			vec2 g = floor(w / 4.0);
			if (u < 0.6 && fract(sin(dot(g, vec2(12.99, 78.23)) + floor(front * 3.0)) * 43758.5) > 1.0 - 0.10 * loud) COLOR = vec4(lit ? vec3(1.0, 0.91, 0.74) : vec3(0.62, 0.44, 0.45), 1.0);
		}
	}
}
"""

func _lay_sand(H: Dictionary) -> void:
	_hear = H
	var raw := Marshalls.base64_to_raw(str(H["z"])).decompress(int(H["w"]) * int(H["h"]) * 3, FileAccess.COMPRESSION_DEFLATE)
	_hear_px = Image.create_from_data(int(H["w"]), int(H["h"]), false, Image.FORMAT_RGB8, raw)
	_sand = Polygon2D.new()
	_sand.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = SAND
	m.set_shader_parameter("heard", ImageTexture.create_from_image(_hear_px))
	m.set_shader_parameter("ground", _floor_tex)
	m.set_shader_parameter("size", Vector2(_floor.get_size()))
	m.set_shader_parameter("part", Vector4(H["x0"], H["y0"], H["w"], H["h"]))
	m.set_shader_parameter("longer", LONG)
	_sand.material = m
	_sand.visible = false
	_flat.add_child(_sand)


## How far he is from a place of the bed, by the way one walks (tiles).
func _heard_at(w: Vector2) -> float:
	var i := int((w.x - float(_hear["x0"])) * 2.0)
	var j := int((w.y - float(_hear["y0"])) * 2.0)
	if i < 0 or j < 0 or i >= _hear_px.get_width() or j >= _hear_px.get_height():
		return 0.0
	var c := _hear_px.get_pixel(i, j)
	return (c.r8 + c.g8 * 256) / 64.0


## Whether his bell may be heard now: he is there, not yet met, and nobody fights near the hero.
func _quiet() -> bool:
	if _boss == null or not is_instance_valid(_boss) or _boss.dead or _boss.state != "sleep":
		return false
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and m.state != "sleep" and m.world.distance_squared_to(hero.world) < 120.0:
			return false
	return true


func _step_sand(dt: float) -> void:
	if _boss == null or not is_instance_valid(_boss):
		_boss = null
		for m in monsters.list if monsters != null else []:
			if is_instance_valid(m) and m.kind == "cantor":
				_boss = m
				break
	var quiet := _quiet()
	var d := _heard_at(hero.world)
	_toll -= dt
	if _toll <= 0.0 and _front < 0.0 and _late < 0.0:
		_toll = lerpf(EVERY.x, EVERY.y, _rand(_tolls, 3))
		if quiet and d > 9.0:
			_tolls += 1
			_late = LATE
			# (far off a ripple; from some sixty tiles on more and more; before his gorge all of it)
			_loud = clampf(1.15 - d / 130.0, 0.38, 1.0)
			if main.sfx != null:
				main.sfx.play("bell_ring", lerpf(-24.0, -11.0, clampf(1.0 - d / 200.0, 0.0, 1.0)))
	if _late >= 0.0:
		_late -= dt
		if _late < 0.0:
			_front = maxf(0.0, d - SIGHT)
	if _front >= 0.0:
		# (a fight that begins: it falls flat at once)
		_loud = _loud if quiet else maxf(0.0, _loud - dt * 2.5)
		_front += FAST * dt
		if _front > d + SIGHT + LONG or _loud <= 0.05:
			_front = -1.0
	_sand.visible = _front >= 0.0
	if _sand.visible:
		_sand.position = _mid()
		_sand.material.set_shader_parameter("front", _front)
		_sand.material.set_shader_parameter("loud", _loud)


# --- the bells ---
## One bell in five pictures, hanging straight to leaning far over (turned over for the other side): 24 by 20 dots each.
func _bell_pics() -> Texture2D:
	var i := Image.create(24 * 5, 20, false, Image.FORMAT_RGBA8)
	var rows := [1, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 7]
	for n in 5:
		for y in rows.size():
			var lean := 10 + 24 * n + int(roundf(n * 0.13 * y))
			for x in range(-rows[y], rows[y] + 1):
				var u: float = float(x) / float(rows[y])
				var c := Color("#5a363a") if u > 0.5 else Color("#f0cc78") if u > -0.72 and u < -0.25 else Color("#8a5c40") if u > 0.1 else Color("#c08c4c")
				if y >= rows.size() - 2:
					c = c.lightened(0.12) if y == rows.size() - 2 else c.darkened(0.3)
				i.set_pixel(lean + x, 3 + y, c)
		for y in 3:
			i.set_pixel(10 + 24 * n, y, Color("#3a2238"))
		var tongue := 10 + 24 * n + int(roundf(n * 0.13 * 14.0))
		i.fill_rect(Rect2i(tongue - 1, 15, 2, 3), Color("#3a2030"))
	return ImageTexture.create_from_image(i)


func _step_bells(dt: float) -> void:
	var mid := _mid()
	var his := Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 30)
	for s in _strings:
		s["on"] = (s["box"] as Rect2).intersects(Rect2(mid - Vector2(660, 320), Vector2(1320, 640)))
		if not s["on"]:
			continue
		var turn: PackedFloat32Array = s["turn"]
		# (the sound goes through them; else all their mouths turn to him, the nearest first)
		var u: float = _front - float(s["far"])
		var swing := _loud if _front >= 0.0 and u > -1.0 and u < 14.0 else 0.0
		for i in turn.size():
			var p: Vector2 = s["at"][i]
			var want := clampf((his.x - p.x) / 38.0, -4.0, 4.0) * clampf(1.4 - p.distance_to(his) / 420.0, 0.0, 1.0)
			if swing > 0.0:
				want += sin(_t * 11.0 + i * 0.9) * 4.0 * swing * (1.0 - u / 14.0)
			turn[i] = lerpf(turn[i], clampf(want, -4.0, 4.0), minf(1.0, dt * (12.0 if swing > 0.0 else 2.6)))
		s["turn"] = turn
	_bells.queue_redraw()


func _draw_bells() -> void:
	for s in _strings:
		if not s.get("on", false):
			continue
		var at: Array = s["at"]
		for i in at.size() - 1:
			_bells.draw_line(at[i].round(), at[i + 1].round(), Color("#3a2238"), 1.0)
		for i in range(1, at.size() - 1):
			var n := int(roundf(s["turn"][i]))
			var p: Vector2 = at[i].round()
			_bells.draw_texture_rect_region(_bell_tex, Rect2(p + Vector2(-10 if n >= 0 else -13, 0), Vector2(24, 20)), Rect2(24 * absi(n), 0, 24 if n >= 0 else -24, 20))


# --- the rest ---
func way_woken() -> void:
	super()
	_awake = true


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_warp = from


## The waypoint's light let into its stone, cyan: two rings and eight marks; asleep a thread of it, awake breathing; a column of it as he warps.
func _draw_way() -> void:
	var b := (0.75 + 0.25 * sin(_t * 1.8)) if _awake else 0.45
	for i in 60:
		var a := i * TAU / 60.0
		for q in [[0.62, 0.95], [0.31, 0.8]]:
			if (i % 10 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			var p := (Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round()
			_way.draw_rect(Rect2(p - Vector2(2, 1), Vector2(4, 3)), Color(0.10, 0.24, 0.42, 0.85))
			_way.draw_rect(Rect2(p - Vector2(1, 1), Vector2(2, 2)), Color(0.30, 0.95, 1.0, b * float(q[1])))
	if _awake:
		for i in 10:
			var u: float = fposmod(_t * 0.35 + _rand(i, 2), 1.0)
			var a := i * 2.4
			_way.draw_rect(Rect2(Vector2(cos(a) * 26.0, sin(a) * 13.0 - u * 46.0).round(), Vector2(2, 2)), Color(0.12, 0.75, 0.9, 0.9 * (1.0 - u)))
	if _warp >= 0.0:
		var k := 1.0 - absf(_warp / 0.3 - 1.0)
		for x in range(-26, 27, 4):
			var h := roundf((150.0 + 60.0 * _rand(x, int(_t * 20.0))) * k)
			_way.draw_rect(Rect2(x, -h + 10.0, 4, h), Color(0.35, 0.95, 1.0, 0.8 * k * (1.0 - absf(x) / 34.0)))


func on_layer(v: int) -> void:
	super(v)
	_bells.visibility_layer = v


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _way == null or rests:
		return
	if monsters != null:
		_step_sand(dt)
	_step_bells(dt)
	if _warp >= 0.0:
		_warp += dt
		if _warp > 0.6:
			_warp = -1.0
	if _way.visible:
		_way.queue_redraw()
	# (the wall of pipes hums as one goes by)
	_hum -= dt
	for p in _pipes:
		if _hum <= 0.0 and hero.world.distance_squared_to(Vector2(p[0], p[1])) < 49.0:
			_hum = 9.0
			if main.sfx != null:
				main.sfx.play("singing_stones", -13.0)


func _draw_air() -> void:
	super()
	var mid := _mid()
	# (sand that runs low over the bed with the wind, in threads that begin and end; and gold dust in the last light)
	for i in 26:
		var v := 40.0 + 50.0 * _rand(i, 7)
		var x := fposmod(_rand(i, 8) * 1400.0 - _t * v - mid.x, 1400.0) - 700.0
		var y := fposmod(_rand(i, 9) * 700.0 + _t * v * 0.3 - mid.y, 700.0) - 350.0
		var w := Iso.to_world(mid + Vector2(x, y))
		if main == null or main.map == null or not main.map.walkable(floori(w.x), floori(w.y)):
			continue
		var f := maxf(0.0, sin(_t * (0.5 + _rand(i, 5)) + i * 1.9))
		var c := Color(1.0, 0.89, 0.70, 0.75 * f) if at_floor(w).r > 0.5 else Color(0.62, 0.42, 0.45, 0.75 * f)
		for k in 5:
			_air.draw_rect(Rect2((mid + Vector2(x + k * 5.0, y - k * 1.5 + sin(_t * 3.0 + k + i) * 1.5)).round(), Vector2(3, 1)), c)
	# (what the pipes breathe out)
	for p in _pipes:
		var at := Iso.to_screen(p[0], p[1])
		if at.distance_to(mid) > 900.0:
			continue
		for i in 18:
			var u: float = fposmod(_t * 0.4 + _rand(i, 21), 1.0)
			var along := (_rand(i, 22) - 0.5) * 5.0
			var q := at + (Vector2(along * 32.0, along * 16.0) if int(p[2]) == 1 else Vector2(-along * 32.0, along * 16.0))
			q += Vector2((-34.0 if int(p[2]) == 1 else 34.0) * u, -60.0 - 40.0 * _rand(i, 23) + 74.0 * u * u)
			_air.draw_rect(Rect2(q.round(), Vector2(2, 2)), Color(1.0, 0.84, 0.62, 0.7 * (1.0 - u)))
