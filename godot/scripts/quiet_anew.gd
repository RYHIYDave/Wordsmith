## THE QUIET TOWER ANEW: floor 20 in white fog (src/art/quiet_anew.ts made it, quiet_deep.ts the city far below; solid_place.gd draws it: read its
## head). Behind places_anew.gd ON, off (`--placesanew=20`): off, nothing here is ever made. What only this place has:
##   NO LIGHT OF ITS OWN: the ground a middle grey, the distance nearly white (the deep is paler the higher on the screen it lies).
##   THE FOG ONE WALKS THROUGH, three layers that slide at three speeds, all cut out of one picture (fog.solid), torn, two flat tones each:
##     1 on the floor, in the ground's own shader (two more looks into that picture a dot, nothing drawn twice);
##     2 BANKS among the figures, before some and behind others (`BANKS` pieces of 560 x 150 dots);
##     3 SHREDS near the eye, quickest, only along the screen's upper and lower edge (two strips of 1300 x 130).
##     It parts where he goes, thins while anybody fights him, and lies thick in the rooms the fog has filled.
##   THE WINGBEAT: every so often the white dims slowly from one side to the other and comes back, and pushes the fog before it; longer and nearer
##     the higher he is. Then grey fur goes by behind the windows. It is in the place's own shaders and costs no layer. Not on the top while she lives.
##   THE LAST WORD: a small warm flame under a bell of glass on the stand; it does what the book did, at the same moments (`lectern`).
##   COLOUR COMES BACK at her fall, first in the city below (the second list of colours, laid over the first row by row).
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/quiet_anew/"
const PlacesAnew := preload("res://scripts/places_anew.gd")
const MO := preload("res://scripts/act3/moth.gd")
## How thick the fog lies in each room (its id), 0 to 1.
const THICK := {0: 0.45, 1: 0.4, 12: 0.4, 2: 0.55, 3: 0.72, 4: 0.45, 11: 0.8, 5: 0.6, 6: 0.72, 7: 0.45, 8: 0.6, 9: 0.5, 10: 0.3}
## How far up each room is (quiet_anew.ts STEP).
const STEP := {0: 0, 1: 1, 12: 1, 2: 2, 3: 3, 4: 4, 11: 5, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10}
const BANKS := 5
const PALE := [Color(0.80, 0.805, 0.835), Color(0.90, 0.90, 0.905)]
const PALE_HOME := [Color(0.80, 0.74, 0.80), Color(1.0, 0.90, 0.78)]
const WARM := [Color("#b4481e"), Color("#f08a2c"), Color("#ffc45e"), Color("#fff2c8")]
## (how long the colour takes to come back: the city first, then the tower)
const HOME := [5.0, 4.0, 6.0]

var _fog: Texture2D
var _top_shape: Texture2D
var _airs: Array = []          # every material that knows the fog and the wingbeat
var _tones_deep: Texture2D
var _night: Image
var _day: Image
var _passes: Node2D
var _banks: Array = []
var _bank_mat: ShaderMaterial
var _shreds: Node2D
var _shred_mat: ShaderMaterial
var _slide := [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
var _wind := 0.0
var _thick := 0.4
var _room := 0
## the wingbeat: its clock (seconds to the next), where it is across the screen, how strong
var _next := 7.0
var _beat := -1.0
var _long := 3.0
var _deepest := 0.2
var _wave := Vector2(-3, 0)
## the last word: when it was knocked down (-1: on its stand)
var _word: Node2D
var _down := -1.0
var _down_at := Vector2.ZERO
var _way: Node2D
var _way_warp := -1.0
var _on_way := false
var _on_warp := -1.0
var _hands_k := 0.0
var _her = null
var _met := false
var _home := -1.0
var _home_k := Vector2.ZERO
## HER FIGHT'S OWN (act3/moth_fight.gd): the hour (white: day), how high the flame burns (1 as ever), and the light in her belly (where, how far, how strong)
var amb := Color.WHITE
var lamp := 1.0
var _dimmed := false
var other := Vector4(0, 0, 1, 0)

const AIR := """
uniform sampler2D fog : filter_nearest, repeat_enable;
uniform vec4 slide = vec4(0.0);
uniform vec2 mid = vec2(0.0);
uniform vec2 him = vec2(-9999.0);
uniform float thick = 0.4;
uniform vec2 wave = vec2(-3.0, 0.0);
uniform vec4 flame = vec4(0.0, 0.0, 1.0, 0.0);
uniform vec3 pale_a = vec3(0.8);
uniform vec3 pale_b = vec3(0.9);
uniform vec3 amb = vec3(1.0);      // (the hour: 1 the white day; act3/moth_fight.gd brings the evening and the night)
uniform vec4 other = vec4(0.0, 0.0, 1.0, 0.0);      // (a light that is not the flame's: hers, who has drunk it)
vec3 beaten(vec3 c, vec2 p, float n) {
	float d = wave.x - (p.x - mid.x) / 633.0 - (p.y - mid.y) / 1500.0 - (n - 0.5) * 0.5;
	float s = floor(smoothstep(0.0, 0.7, d) * (1.0 - smoothstep(1.4, 2.6, d)) * 6.0 + 0.5) / 6.0;
	return c * mix(vec3(1.0), vec3(0.52, 0.55, 0.68), s * wave.y);
}
vec3 warmed(vec3 c, vec2 p, float n) {
	if (flame.w <= 0.0) return c;
	float q = length((p - flame.xy) * vec2(1.0, 2.0)) / flame.z + (n - 0.5) * 0.22;
	float w = q < 0.36 ? 1.0 : q < 0.66 ? 0.62 : q < 1.0 ? 0.3 : 0.0;
	return mix(c, c * vec3(1.42, 1.08, 0.66) + vec3(0.07, 0.03, 0.0), w * min(flame.w, 1.35));
}
// (what the hour takes away, and what a light gives back round it, in four steps)
vec3 houred(vec3 c, vec2 p, float n) {
	if (amb.g > 0.995) return c;
	float q = length((p - flame.xy) * vec2(1.0, 2.0)) / (flame.z * 1.5) + (n - 0.5) * 0.16;
	float o = length((p - other.xy) * vec2(1.0, 1.8)) / other.z + (n - 0.5) * 0.16;
	float k = max(floor(clamp(1.15 - q, 0.0, 1.0) * 4.0 + 0.5) / 4.0 * min(flame.w, 1.2), floor(clamp(1.15 - o, 0.0, 1.0) * 5.0 + 0.5) / 5.0 * other.w);
	return c * mix(amb, vec3(1.12, 0.94, 0.78), clamp(k, 0.0, 1.0));
}
float fogged(vec2 p, vec2 s, float big) { return texture(fog, (floor(p / big) + s) / vec2(512.0, 256.0)).r; }
"""
const ON_GROUND := """
	{
		vec2 p = floor(at / 2.0) * 2.0;
		float a = fogged(p, slide.xy, 2.0), b = fogged(p, slide.zw, 3.0);
		float th = 0.86 - thick * 0.36 + 0.5 * (1.0 - smoothstep(60.0, 190.0, length((p - him) * vec2(1.0, 2.0))));
		float n = (a + b) * 0.5;
		COLOR.rgb = warmed(COLOR.rgb, p, a);
		COLOR.rgb = mix(COLOR.rgb, pale_a, n > th + 0.07 ? 0.52 : n > th ? 0.26 : 0.0);
		COLOR.rgb = houred(beaten(COLOR.rgb, p, a), p, a);
	}
}
"""
const ON_STANDS := """
	{
		vec2 p = floor(at / 2.0) * 2.0;
		float a = fogged(p, slide.xy, 2.0);
		COLOR.rgb = houred(beaten(warmed(COLOR.rgb, p, a), p, a), p, a);
	}
}
"""
## (what is far is white, what is far below a little greyer)
const ON_DEEP := """
	{
		vec2 p = floor(at / 2.0) * 2.0 + mid;
		float a = fogged(p, slide.xy, 2.0);
		float up = clamp(0.5 - at.y / 584.0 + (a - 0.5) * 0.12, 0.0, 1.0);
		COLOR.rgb = mix(COLOR.rgb * mix(0.80, 1.0, smoothstep(0.0, 0.5, up)), pale_b * 1.035, floor(clamp(up * 1.05 - 0.2, 0.0, 0.72) * 8.0 + 0.5) / 8.0);
		COLOR.rgb = beaten(COLOR.rgb, p, a) * amb;
	}
}
"""
## A bank among the figures: its own stretch of the fog's picture, drawn in at its ends; it opens round him.
const BANK := """
shader_type canvas_item;
render_mode unshaded;
//AIR
varying vec2 at;
varying vec2 q;
varying flat float own;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; q = VERTEX / vec2(280.0, 75.0); own = COLOR.r * 10.0; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0;
	float n = fogged(q * vec2(280.0, 75.0), vec2(own * 97.0 + slide.x * 0.6, own * 53.0), 2.0);
	float env = 1.0 - q.x * q.x * abs(q.x) - 0.9 * q.y * q.y;
	float v = n * 0.8 + env * 0.9 - 1.45 + thick * 0.4 - 0.9 * (1.0 - smoothstep(66.0, 190.0, length((p - him) * vec2(1.0, 1.7))));
	if (v < 0.0) discard;
	COLOR = vec4(beaten(v < 0.09 ? pale_a : pale_b, p, n) * amb, v < 0.09 ? 0.42 : 0.74);
}
"""
const SHRED := """
shader_type canvas_item;
render_mode unshaded;
//AIR
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	float n = fogged(at, slide.zw * 1.0, 3.0);
	float edge = clamp((abs(at.y) - 168.0) / 124.0, 0.0, 1.0);
	float v = n - 1.03 + edge * (0.3 + thick * 0.32);
	if (v < 0.0) discard;
	COLOR = vec4(beaten(pale_b, floor(at) + mid, n), v < 0.07 ? 0.34 : 0.62);
}
"""
## Fur that goes by behind a window: long hairs laid one way, in locks, darker between them; torn where she begins and ends.
const FUR := """
shader_type canvas_item;
render_mode unshaded;
//AIR
uniform float gone = 0.0;
varying vec2 at;
float h(float n) { return fract(sin(n * 91.7) * 43758.5453); }
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0;
	float d = wave.x - (p.x - mid.x) / 633.0 - (p.y - mid.y) / 1500.0;
	// (rows of shaggy tufts laid one over the next, all hanging the way she flies; each lit at its tips, dark at its root)
	float x = p.x + gone, y = p.y + 0.35 * p.x + 5.0 * sin(x / 61.0);
	float v = 0.2, own = 0.0;
	for (int i = 0; i < 3; i++) {
		float row = floor(y / 17.0) - float(i), wide = 15.0 + 5.0 * h(row);
		float down = y - row * 17.0, u = (x - down * 0.55) / wide + h(row + 3.0) * 7.0, n = floor(u), f = fract(u);
		float spike = (f < 0.62 ? f / 0.62 : (1.0 - f) / 0.38) * (13.0 + 15.0 * h(n + row * 7.0));
		if (down < 4.0 + spike) {
			own = h(n * 3.0 + row);
			v = 0.27 + 0.10 * own + 0.0035 * down + (4.0 + spike - down < 3.0 ? 0.08 : 0.0) - (fract(f * 3.0 + own) < 0.3 ? 0.035 : 0.0);
		}
	}
	float in_ = 0.10 + 0.10 * h(floor(y / 17.0)) + 0.04 * own, out_ = 2.1 - 0.2 * h(floor(y / 17.0) + 7.0) + 0.05 * own;
	if (d < in_ || d > out_) discard;
	COLOR = vec4(vec3(0.96, 0.95, 1.08) * v, 1.0);
}
"""


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(20) and where == "floor20" and made(HERE, name)


## (moth_marks.gd, boss_cines/moth.gd: this place keeps the last word itself)
func last_word() -> bool:
	return true


## The tower's top cut out of what it stands in, for her entrance (tools/quiet_shape.py).
func top_shape() -> Texture2D:
	if _top_shape == null:
		_top_shape = _picture("top.solid")
	return _top_shape


func _picture(name: String) -> Texture2D:
	var f := FileAccess.open(HERE + name, FileAccess.READ)
	var i := Image.new()
	i.load_webp_from_buffer(f.get_buffer(f.get_length()))
	i.convert(Image.FORMAT_R8)
	return ImageTexture.create_from_image(i)


func look_data() -> Dictionary:
	var d := super()
	d["variants"] = {"lectern": {}, "trap": {}, "onway": {}, "onwarp": {}}
	return d


# --- laid out ---

func _airy(m: ShaderMaterial) -> ShaderMaterial:
	m.set_shader_parameter("fog", _fog)
	_airs.append(m)
	return m


func _mat(code: String) -> ShaderMaterial:
	var m := super(code)
	var c: String = m.shader.code
	var more := ON_GROUND if code == NUMBERS else (ON_STANDS if code == STANDS else (ON_DEEP if code == DEEP else ""))
	if more == "":
		return m
	if code == NUMBERS:
		c = c.replace("void fragment()", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment()")
	c = c.replace("render_mode unshaded;", "render_mode unshaded;" + AIR)
	m.shader.code = c.substr(0, c.rfind("}")) + more
	return _airy(m)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	deep_far = [0.42, Vector2(210, 130)]
	deep_near = [0.2, Vector2(-120, 60)]
	in_shade = Color(1.03, 1.02, 1.05)
	# (no shadow but the mist's own: a short pale one under whoever stands)
	night_cast = Vector3(0.27, 0.27, 0.36)
	thrown = Color(0.72, 0.72, 0.77)
	dust = Color(0.97, 0.97, 1.0)
	_fog = _picture("fog.solid")
	await super(place, back, floor_layer)
	var sh: Dictionary = _open(dir + "shared.solid")[0]
	_night = _tones.get_image()
	_day = _colours([sh["day"], sh["day"], []]).get_image()
	_tones_deep = ImageTexture.create_from_image(_night)
	for d in _deep:
		d.material.set_shader_parameter("tones", _tones_deep)
	# (what goes by behind the windows: over what lies far below, under the place itself: the walls cut it)
	_passes = Node2D.new()
	place.add_child(_passes)
	place.move_child(_passes, _deep[1].get_index() + 1)
	var fur := _airy(_made(FUR))
	for w in head["more"]["windows"]:
		var q := Polygon2D.new()
		var pts := PackedVector2Array()
		for c in [[-1.0, 0.0], [1.0, 0.0], [1.0, 1.0], [-1.0, 1.0]]:
			var u: float = float(w[2]) - 0.62 + float(c[0]) * (float(w[3]) + 0.42)
			var z: float = lerpf(float(w[4]) - 0.9, float(w[5]) - 0.35, float(c[1]))
			var at := Vector2(u, float(w[1]) - 0.86) if str(w[0]) == "y" else Vector2(float(w[1]) - 0.86, u)
			pts.append(Iso.to_screen(at.x, at.y) - Vector2(0, z * ZPX))
		q.polygon = pts
		q.material = fur
		q.visible = false
		_passes.add_child(q)
	_bank_mat = _airy(_made(BANK))
	for n in BANKS:
		var b := Polygon2D.new()
		b.polygon = PackedVector2Array([Vector2(-280, -75), Vector2(280, -75), Vector2(280, 75), Vector2(-280, 75)])
		b.material = _bank_mat
		b.color = Color(n / 10.0, 0, 0)
		b.set_meta("anew", true)
		stands.add_child(b)
		_banks.append(b)
	_shred_mat = _airy(_made(SHRED))
	_shreds = Node2D.new()
	_shreds.z_index = 3
	place.add_child(_shreds)
	for y in [-1.0, 1.0]:
		var b := Polygon2D.new()
		b.polygon = PackedVector2Array([Vector2(-650, 168 * y), Vector2(650, 168 * y), Vector2(650, 298 * y), Vector2(-650, 298 * y)])
		b.material = _shred_mat
		_shreds.add_child(b)
	var top: Array = head["more"]["top"]
	_word = Node2D.new()
	_word.position = Vector2(0, (float(top[0]) + float(top[1]) + 0.1) * Iso.HH)
	_word.set_meta("anew", true)
	_word.draw.connect(_draw_word)
	stands.add_child(_word)
	_way = Node2D.new()
	_way.draw.connect(_draw_ways)
	_flat.add_child(_way)


func _made(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code.replace("//AIR", AIR)
	return m


# --- frame by frame ---

func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _word == null:
		return
	var mid := _mid()
	var w: Vector2 = hero.world
	for r in head["more"]["rooms"]:
		if Rect2(float(r[1]) - 1.0, float(r[2]) - 1.0, float(r[3]) + 2.0, float(r[4]) + 2.0).has_point(w):
			_room = int(r[0])
	var foes := 0
	if _her == null or not is_instance_valid(_her):
		_her = null
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead:
				if m.boss and str(m.kind) == "moth":
					_her = m
					_met = true
				if m.state != "sleep" and m.world.distance_squared_to(w) < 120.0:
					foes += 1
	# (her entrance has its own flame and its own white, till the dust has gone over all of it)
	var sc = _her.get_meta("moth_scene") if _her != null and _her.has_meta("moth_scene") else null
	var scene: bool = sc != null and is_instance_valid(sc) and not sc._turned
	_thick = move_toward(_thick, 0.0 if scene else (float(THICK.get(_room, 0.4)) * (0.5 if foes > 0 else 1.0) * (0.55 if _home >= 0.0 else 1.0)), dt * 0.35)
	_step_beat(dt, mid, scene, foes > 0)
	if amb != Color.WHITE or _dimmed:
		_dimmed = amb != Color.WHITE
		# (whoever stands in a light stands in it: the lamp's, or hers)
		var hs := Iso.to_screen(hero.world.x, hero.world.y)
		var qf := _flame_now()
		var near := clampf(1.25 - ((hs - Vector2(qf.x, qf.y)) * Vector2(1, 2)).length() / (qf.z * 1.5), 0.0, 1.0) * minf(1.0, qf.w)
		near = maxf(near, clampf(1.25 - ((hs - Vector2(other.x, other.y)) * Vector2(1, 1.8)).length() / other.z, 0.0, 1.0) * other.w)
		in_shade = Color(1.03, 1.02, 1.05) * amb.lerp(Color(1.08, 0.94, 0.80), 0.85 * near)
	_wind = move_toward(_wind, 0.0, dt * 26.0)
	var push := 1.0 + _wind * 0.16
	_slide[0] += Vector2(-5.0 * push, -0.8) * dt
	_slide[1] += Vector2(-9.0 * push, 0.9) * dt
	_slide[2] += Vector2(-26.0 * push, 0.0) * dt
	_step_home(dt)
	var hp := Iso.to_screen(w.x, w.y) - Vector2(0, 16)
	var fl := _flame_now()
	var a: Color = PALE[0].lerp(PALE_HOME[0], _home_k.x)
	var b: Color = PALE[1].lerp(PALE_HOME[1], _home_k.x)
	for m in _airs:
		m.set_shader_parameter("mid", mid)
		m.set_shader_parameter("him", hp)
		m.set_shader_parameter("thick", _thick)
		m.set_shader_parameter("wave", _wave)
		m.set_shader_parameter("flame", fl)
		m.set_shader_parameter("amb", Vector3(amb.r, amb.g, amb.b))
		m.set_shader_parameter("other", other)
		m.set_shader_parameter("pale_a", Vector3(a.r, a.g, a.b))
		m.set_shader_parameter("pale_b", Vector3(b.r, b.g, b.b))
		m.set_shader_parameter("slide", Vector4(roundf(_slide[0].x), roundf(_slide[0].y), roundf(_slide[1].x), roundf(_slide[1].y)))
	# (the shreds near the eye go against him faster than the floor does)
	_shreds.position = mid
	var s: Vector2 = _slide[2] + mid * 0.45
	_shred_mat.set_shader_parameter("slide", Vector4(0, 0, roundf(s.x), roundf(s.y)))
	# (none near the eye while she is fought: they would lie over her)
	_shreds.visible = not scene and not (_room == 10 and _her != null)
	# (the banks stand in the place, drift, and come in again on the other side)
	var span := Vector2(1960.0, 820.0)
	for n in _banks.size():
		var at := Vector2(_rand(n, 11) * span.x + _slide[1].x * (1.6 + 0.9 * _rand(n, 12)), _rand(n, 13) * span.y + n * span.y / BANKS)
		at = (at - mid + span * 0.5).posmodv(span) - span * 0.5 + mid
		_banks[n].position = at.round()
	var hu: float = clampf((9.0 - w.distance_to(Vector2(head["more"]["hands"][0], head["more"]["hands"][1]))) / 2.5, 0.0, 2.0)
	_hands_k = move_toward(_hands_k, hu, dt * 1.4)
	_show("hands0", roundi(_hands_k))
	if _way_warp >= 0.0:
		_way_warp = _way_warp + dt if _way_warp < 0.5 else -1.0
	if _on_warp >= 0.0:
		_on_warp = _on_warp + dt if _on_warp < 0.5 else -1.0
	_way.queue_redraw()
	_word.visible = not scene
	_word.queue_redraw()


# --- the wingbeat ---

## (none begins while anybody fights him: nothing dims behind a warning; one that is on its way goes on to its end)
func _step_beat(dt: float, mid: Vector2, scene: bool, fought: bool) -> void:
	var step := int(STEP.get(_room, 0))
	if _beat < 0.0:
		_next -= dt
		if _next > 0.0 or scene or fought or _home >= 0.0 or (step == 10 and _her != null):
			_wave = Vector2(-3, 0)
			for q in _passes.get_children():
				q.visible = false
			return
		_beat = 0.0
		_long = 3.6 + 0.2 * step
		_deepest = 0.42 + 0.055 * step
		_next = 13.0 - 0.6 * step
		_wind = 40.0 + 8.0 * step
		if main.sfx != null:
			for s in [["gust", -13.0 + 1.25 * step, 0.42], ["whirl", -19.0 + 1.3 * step, 0.5]]:
				main.sfx.play(s[0], s[1])
				if main.sfx.last_player != null:
					main.sfx.last_player.pitch_scale = s[2]
	_beat += dt
	var u := _beat / _long
	_wave = Vector2(lerpf(-1.35, 3.9, u), _deepest * smoothstep(0.0, 0.12, u))
	if u >= 1.0:
		_beat = -1.0
	for q in _passes.get_children():
		q.visible = Rect2(mid - Vector2(660, 320), Vector2(1320, 640)).has_point(q.polygon[0]) and _beat >= 0.0
	if _passes.get_child_count() > 0:
		_passes.get_child(0).material.set_shader_parameter("gone", roundf(-_beat * 420.0 / 2.0) * 2.0)
	# (whoever stands in it is dimmed with it)
	var d := _wave.x - (Iso.to_screen(hero.world.x, hero.world.y).x - mid.x) / 633.0
	var s := smoothstep(0.0, 0.7, d) * (1.0 - smoothstep(1.4, 2.6, d)) * _wave.y
	in_shade = Color(1.03, 1.02, 1.05).lerp(Color(0.72, 0.74, 0.86), s)


# --- the last word ---

const STAND_H := 1.08


func _stand_at() -> Vector2:
	var top: Array = head["more"]["top"]
	return Iso.to_screen(float(top[0]), float(top[1]))


## Where the bell is (its middle's foot), how far it leans, and how high the flame in it burns.
func _bell_now() -> Array:
	var up := _stand_at() - Vector2(0, STAND_H * ZPX)
	if _down < 0.0:
		return [up, 0.0, lamp]
	var t := _t - _down
	var k := clampf(t / 0.38, 0.0, 1.0)
	# (it goes over in a high short arc, strikes, rolls on past and back, and lies; it gutters, and does not go out)
	var at := up.lerp(_down_at, k) - Vector2(0, 46.0 * sin(PI * k) * (1.0 - 0.35 * k))
	var u := maxf(0.0, t - 0.38)
	var roll := 34.0 * sin(u * 4.6) * exp(-u * 1.5)
	at += Vector2(roll, roll * 0.5 - absf(sin(u * 11.0)) * 9.0 * exp(-u * 5.0))
	return [at, lerpf(0.0, 1.5, k) + roll * 0.045, 0.45 if u < 0.5 else lerpf(0.45, 1.0, clampf(u - 0.5, 0.0, 1.0))]


func _flame_now() -> Vector4:
	if _word == null or not _word.visible:
		return Vector4(0, 0, 1, 0)
	var b := _bell_now()
	var at: Vector2 = b[0] + (Vector2(0, STAND_H * ZPX) if _down < 0.0 else Vector2.ZERO)
	return Vector4(at.x, at.y, 215.0 + 10.0 * sin(_t * 9.0) + 6.0 * sin(_t * 23.0), float(b[2]))


func _draw_word() -> void:
	var b := _bell_now()
	draw_bell(_word, b[0] - _word.position, float(b[1]), float(b[2]), _t, 1.0)


## A bell of glass with a small flame in it, its foot's middle at `at`, leaning `lean` (radians), the flame `lit` high (0: out); `k` how large a dot.
static func draw_bell(c: CanvasItem, at: Vector2, lean: float, lit: float, t: float, k: float) -> void:
	var s := k * 2.0
	c.draw_set_transform(at.round(), 0.0, Vector2(s, s))
	# THE FLAME stands upright whatever the bell does
	var foot := Vector2(0, -3).rotated(lean) + Vector2(sin(lean) * 5.0, 0)
	if lit > 0.02:
		for i in 4:
			var wide: float = [4.0, 3.0, 2.0, 1.0][i]
			var high: float = [11.0, 8.0, 5.0, 2.5][i] * lit * (1.0 + 0.12 * sin(t * 11.0 + i) + 0.08 * sin(t * 27.0))
			for x in range(-int(wide), int(wide) + 1):
				var h := high * (1.0 - absf(x) / (wide + 1.0)) ** 0.8
				var sway := sin(t * 7.0 + 1.0) * 0.8
				c.draw_rect(Rect2((foot + Vector2(x - 0.5, -h - 1.0)).round(), Vector2(1, roundf(h))), WARM[i])
				if h > 5.0:
					c.draw_rect(Rect2((foot + Vector2(x - 0.5 + sway, -h - 2.0)).round(), Vector2(1, 2)), WARM[i])
	c.draw_set_transform(at.round(), snappedf(lean, 0.13), Vector2(s, s))
	# THE GLASS: its two sides and its crown, a long gleam on the left, a thin one on the right; a dark foot, a knob
	c.draw_rect(Rect2(-8, -2, 16, 2), Color("#23243a"))
	c.draw_rect(Rect2(-7, -3, 14, 1), Color("#8d90a6"))
	for y in range(3, 20):
		var w := 6.0 if y < 14 else roundf(sqrt(maxf(0.0, 36.0 - pow((y - 13.0) * 1.0, 2.0))))
		c.draw_rect(Rect2(-w, -y - 1, w * 2.0, 1), Color(0.93, 0.95, 1.0, 0.17))
		c.draw_rect(Rect2(-w - 1, -y - 1, 1, 1), Color("#4d5170"))
		c.draw_rect(Rect2(w, -y - 1, 1, 1), Color("#33354f"))
		if y > 5 and y < 16:
			c.draw_rect(Rect2(-w + 1, -y - 1, 1, 1), Color(1, 1, 1, 0.95))
		if y > 8 and y < 12:
			c.draw_rect(Rect2(w - 2, -y - 1, 1, 1), Color(1, 1, 1, 0.6))
	c.draw_rect(Rect2(-2, -21, 4, 2), Color("#4d5170"))
	c.draw_rect(Rect2(-1, -22, 2, 1), Color("#c9ccd8"))
	c.draw_set_transform(Vector2.ZERO)


# --- what the look is told ---

func show_variant(name: String, k: float) -> void:
	match name:
		"lectern":
			if k > 0.0 and _down < 0.0:
				var B: Dictionary = MO.book_of(main.map)
				var at: Vector2 = B["book"] if not B.is_empty() else Vector2(88.5, 52.5)
				_down_at = Iso.to_screen(at.x, at.y)
				_down = _t
				_word.position = Vector2(0, (at.x + at.y + 0.3) * Iso.HH)
			elif k <= 0.0:
				_down = -1.0
		"trap":
			_show("lid0", 1 if k > 0.5 else 0)
		_:
			super(name, k)


func clear_variant(name: String) -> void:
	if name == "trap":
		_show("lid0", 0)
	elif name == "lectern":
		_down = -1.0


func has_variant(name: String) -> bool:
	return name in ["lectern", "trap", "onway", "onwarp"] or super(name)


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_way_warp = from
	elif name == "onwarp":
		_on_warp = from
	if name in ["onway", "onwarp"] and not _on_way:
		_on_way = true
		_show("onward0", 1)


## What is alive in a waypoint's stone: a ring, eight marks, light that goes up; a warp on it, a column.
func _draw_ways() -> void:
	var L: Array = []
	if main != null and main.map != null and main.map.waypoint is Dictionary:
		L.append([Vector2(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])), _way_warp])
	var m = _movers.get("onward0")
	if _on_way and m != null:
		L.append([m["at"], _on_warp])
	for q in L:
		var o := Iso.to_screen(q[0].x, q[0].y) - Vector2(0, 0.08 * ZPX)
		if o.distance_squared_to(_mid()) > 800000.0:
			continue
		var a := 0.75 + 0.25 * sin(_t * 2.2)
		for i in 66:
			var u := TAU * i / 66.0
			var c := Color(0.03, 0.62, 0.74, a) if i % 11 < 9 else Color(0.55, 1.0, 1.0, a)
			_way.draw_rect(Rect2((o + Vector2(cos(u) * 24.0, sin(u) * 12.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), c)
		for i in 8:
			var u := TAU * (i + 0.5) / 8.0
			for r in range(7, 19, 3):
				_way.draw_rect(Rect2((o + Vector2(cos(u) * r, sin(u) * r * 0.5)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.08, 0.72, 0.84, a))
		for i in 9:
			var r := _rand(i, 77)
			var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
			_way.draw_rect(Rect2((o + Vector2(cos(r * 40.0) * 21.0, sin(r * 40.0) * 10.5 - u * 58.0)).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.04, 0.60, 0.74, 1.0 - u))
		if float(q[1]) >= 0.0:
			var wide: float = [4.0, 20.0, 40.0, 72.0, 66.0, 40.0, 18.0, 8.0, 4.0, 4.0, 4.0][clampi(int(float(q[1]) * 20.0), 0, 10)]
			for p in [[1.0, Color("#0e6a80")], [0.8, Color("#22c4d8")], [0.5, Color("#a8fff4")], [0.28, Color.WHITE]]:
				var h: float = roundf(wide * float(p[0]) / 2.0)
				_way.draw_rect(Rect2(o + Vector2(-h, -210.0 + h * 0.5), Vector2(h * 2.0, 210.0 - h * 0.5)), p[1])


# --- colour comes back ---

func _step_home(dt: float) -> void:
	if _home < 0.0:
		if not _met or (_her != null and not _her.dead):
			return
		_home = 0.0
	if _home > HOME[1] + HOME[2] + 1.0:
		return
	_home += dt
	var k := Vector2(snappedf(smoothstep(0.0, HOME[0], _home), 0.02), snappedf(smoothstep(HOME[1], HOME[1] + HOME[2], _home), 0.02))
	if k == _home_k:
		return
	_home_k = k
	for q in [[_tones_deep, k.x], [_tones, k.y]]:
		var now := _night.duplicate() as Image
		for x in 256:
			now.set_pixel(x, 0, _night.get_pixel(x, 0).lerp(_day.get_pixel(x, 0), q[1]))
		(q[0] as ImageTexture).update(now)
	in_shade = Color(1.03, 1.02, 1.05).lerp(Color(1.14, 1.05, 0.98), k.y)


# --- the figures: no light falls on them, a short pale shadow holds them to the floor ---

func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var m := super(sort, pal, water)
	if not water:
		m.set_shader_parameter("every", 1.0)
	return m


func _fall_at(_w: Vector2) -> Vector2:
	return Vector2(0.42, -0.2)


func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(0.94, 0.1)
