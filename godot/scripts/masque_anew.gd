## FLOOR 17 ANEW, THE MASQUE (src/art/masque_anew.ts and masque_kit.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd ON, off
## (`--placesanew=17`): off, nothing here is ever made. What only this place has:
##   THE FIRES LEAP: what is lit in a room goes up and down in a few uneven states, each room by itself (its own rows of the colours: nothing is drawn
##     for it), and tongues of shade run up through the light that lies on floor and wall (in the shader).
##   THE CLOCK STOPS THE LIGHT (`strike`, told by act3/masque.gd through the look's `clock4`): all fires sink within a breath, the colour runs out to
##     grey; then they leap, and the colour comes back from the windows inward (the brightest tones first). Its beat is the game's own. The dancers
##     stand then; if a blow may still fall (`_others`), or the Prince fights, the light sinks less than half as deep.
##   SHADOWS WALTZ on three stretches of coloured wall in two of the seven rooms, where nobody dances (`_couples`); they stop with the clock.
##   THE PENDULUM swings.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const HERE := "res://assets/masque_anew/"
const AX := 2.35
const AY := 2.0
## (seconds from the stroke: the fires down; they leap; all colour back)
const DOWN := 0.45
const LEAP := 1.3
const BACK := 2.1
## (what the sinking comes to while something but the dancers fights him)
const SHALLOW := 0.42

const FIRE := """
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
uniform float now = 0.0;
uniform float sunk = 0.0;
uniform int upto = 0;
// (the black room's light on its floor given up to the Prince's own: x that of the window he waltzes by, y all of it)
uniform vec2 his = vec2(0.0);
// (the black room's windows dark for good, each 0 lit to 1 out: the Prince's new fight, prince_fight_hall.gd)
uniform float dark_w[7];
uniform bool any_dark = false;
// (while the Prince fights by his new rules: the light on the black room's floor a third darker and redder, so that his cloak stands out before it)
uniform float fought = 0.0;
float dark_at(vec2 f) {
	float a = 0.0;
	if (f.x > 109.6 && f.y > 19.6 && f.x < 135.2 && f.y < 42.2) {
		if (f.y < 24.05 && f.x - f.y > 89.9) {
			a = (f.x - f.y + 24.0 - 114.0) / 4.2;
			return a < 0.0 || a >= 5.0 ? 0.0 : dark_w[2 + int(a)];
		}
		if (f.x < 114.05) {
			float y = f.y - f.x + 114.0;
			return y < 33.0 ? dark_w[0] : dark_w[1];
		}
		float x = f.x - 1.175 * (f.y - 24.0) + 0.5 * (h1(floor(f * 5.0)) - 0.5);
		if (x > 114.0) return dark_w[clamp(2 + int((x - 114.0) / 4.2), 2, 6)];
		float y = f.y - (f.x - 114.0) / 1.175;
		return y < 33.0 ? dark_w[0] : dark_w[1];
	}
	return a;
}
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
// (tongues of shade that run up through what is lit, along the way the light falls)
int leap(int n, vec2 f) {
	if (n == 0 || n > upto) return n;
	int t = (n - 1) % 9;
	if (any_dark && t > 2) {
		float o = dark_at(f);
		if (o > 0.0 && h1(floor(f * 7.0) + 3.0) < o) return n - t + (t > 5 ? 2 : 1);
	}
	if (t < 5) return n;
	if ((his.x > 0.0 || his.y > 0.0) && f.x > 114.05 && f.y > 24.05 && f.x < 135.0 && f.y < 42.0) {
		float k = abs(f.x - 116.1 - 1.175 * (f.y - 24.0)) < 1.15 ? max(his.x, his.y) : his.y;
		if (h1(floor(f * 7.0)) < k) return n - t + (min(f.x - 114.0, f.y - 24.0) < 3.6 ? 4 : 3);
	}
	float along = dot(f, vec2(0.7615, 0.6481));
	float over = dot(f, vec2(0.6481, -0.7615));
	float v = vn(vec2(over * 2.7 + 0.35 * sin(along * 1.6 + now), along * 0.85 - now * 1.6));
	return v > 0.70 - 0.34 * sunk ? n - 1 : n;
}
"""
## The couple's shadow on a wall: cut to the great pointed shape of light that falls there.
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 wall = vec4(0.0);
uniform vec3 pic = vec3(0.0);
uniform vec2 cell = vec2(92.0, 96.0);
uniform float feet = 94.0;
uniform int row = 0;
uniform int dark = 1;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float point(float u, float b, float h, float r) {
	float R = r * 1.3; float up = b - (h - sqrt(R * R - (R - r) * (R - r)));
	return up > 0.0 ? max(length(vec2(abs(u) + R - r, up)) - R, abs(u) - r) : max(abs(u) - r, -b);
}
void fragment() {
	vec2 w = floor(at) + 0.5;
	float o = wall.x < 0.5 ? w.x / 32.0 + wall.y : wall.y - w.x / 32.0;
	float u = o - wall.z;
	float z = ((o + wall.y) * 16.0 - w.y) / 39.2;
	float d = point(u, z - 0.42, 2.42, 1.18);
	vec2 q = vec2((u - pic.z) * 32.0 * (wall.x < 0.5 ? 1.0 : -1.0) + cell.x * 0.5, feet - (z - 0.42) * 39.2);
	if (d > -0.03 || q.x < 0.0 || q.y < 0.0 || q.x >= cell.x || q.y >= cell.y) discard;
	if (texelFetch(TEXTURE, ivec2(q + vec2(pic.x * cell.x, pic.y * cell.y)), 0).r < 0.5) discard;
	COLOR = vec4(texelFetch(tones, ivec2(row + dark, 0), 0).rgb, 1.0);
}
"""

var _fires: Array = []
var _whole: Image           # the colours as they were baked
var _as_baked := PackedColorArray()
var _now_img: Image
var _state: Array = []      # each room's fire: [its level now, till when]
var _struck := -99.0        # when the clock struck last
var _deep_as := 1.0
var _level := 0.0           # 0 the fires burn, 1 all sunk
var _grey := []             # how grey each of the nine tones is
var _painted := -1
var _couples: Array = []
var _ways: Array = []
var _warps := {}
var _swing := 0.0
var _room_tint := Color(1, 1, 1)
var _part := PackedByteArray()
var _shade_of: Shader


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(17) and where == "floor17" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\n" + FIRE + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {")
		c = c.replace("	COLOR = n == 0", "	vec2 w = floor(at) + 0.5;\n	n = leap(n, vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5);\n	COLOR = n == 0").replace(", 0), 0).rgb, 1.0);", ", 0), 0).rgb, 1.0);\n	{ vec2 f = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5; if (fought > 0.0 && n > 0 && n <= upto && (n - 1) % 9 > 4 && f.x > 114.05 && f.y > 24.05 && f.x < 135.0 && f.y < 42.0) COLOR.rgb *= mix(vec3(1.0), vec3(0.70, 0.50, 0.52), fought); }")
	elif code == STANDS:
		# (the rim of the window he is seen through breaks up in the picture's own dots)
		c = c.replace("	COLOR = vec4(texelFetch(tones", "	if (a < 0.999) { ivec2 g = ivec2(mod(floor(at), 4.0)); int b = ((g.x ^ g.y) & 1) * 8 + (g.y & 1) * 4 + (((g.x ^ g.y) >> 1) & 1) * 2 + ((g.y >> 1) & 1); a = (1.0 - a) / 0.83 > (float(b) + 0.5) / 16.0 ? 0.17 : 1.0; }\n	COLOR = vec4(texelFetch(tones")
	elif code == CAST:
		c = c.replace("0.62 * wet)", "0.34 * wet)").replace("(1.0 - wet * (1.0 - every))", "1.0")
	var m := super(c)
	if code == NUMBERS:
		_fires.append(m)
		if not head.is_empty():
			m.set_shader_parameter("upto", int(head["more"]["rows"]["floor"]) - 1)
	return m


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["variants"] = {"clock4": {"kind": "clock", "at": {"x": 114.5, "y": 33.5}}}
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	FALL = Vector2(AX, AY)
	in_shade = Color(0.98, 0.97, 1.06)
	in_light = Color(1.26, 1.24, 1.22)
	night_cast = Vector3(0.10, 0.09, 0.20)
	warm_tint = Color(0.30, 0.12, -0.12, 0.0)
	dust = Color(1.0, 0.94, 0.86)
	drips = 0.0
	thrown = Color(0.72, 0.66, 0.74)
	deep_far = [0.42, Vector2(140, 60)]
	deep_near = [0.22, Vector2(-260, 120)]
	await super(place, back, floor_layer)
	_whole = _tones.get_image()
	_now_img = _whole.duplicate()
	for n in 256:
		_as_baked.append(_whole.get_pixel(n, 0))
	var more: Dictionary = head["more"]
	for i in 8:
		_state.append([0.0, 0.0])
	for t in 9:
		_grey.append(0.0)
	_part.resize(main.map.w * main.map.h if main != null and main.map != null else 0)
	_part.fill(7)
	for z in more["zones"]:
		for y in range(int(z[1]), int(z[3])):
			for x in range(int(z[0]), int(z[2])):
				var i: int = y * main.map.w + x
				if _part.size() > i and _part[i] == 7:
					_part[i] = int(z[4])
	var own: Array = _open(HERE + "couples.solid")
	var pic := ImageTexture.create_from_image(_numbers(HERE + "couples.solid", own[1], own[0]["sheet"]))
	_shade_of = Shader.new()
	_shade_of.code = SHADE
	for q in more["couples"]:
		var m := ShaderMaterial.new()
		m.shader = _shade_of
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("wall", Vector4(q[0], q[1], q[2], 0))
		m.set_shader_parameter("cell", Vector2(own[0]["w"], own[0]["h"]))
		m.set_shader_parameter("feet", float(own[0]["foot"]))
		m.set_shader_parameter("row", int(more["rows"]["room"]) + 63 + int(q[3]) * 9)
		var s := Sprite2D.new()
		s.texture = pic
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 96, 190)
		var at := Vector2(q[2], q[1]) if int(q[0]) == 0 else Vector2(q[1], q[2])
		s.position = Iso.to_screen(at.x, at.y) - Vector2(48, 150)
		s.material = m
		_flat.add_child(s)
		_flat.move_child(s, 0)
		_couples.append({"s": s, "who": int(q[4]), "t": 7.0 * float(q[4]), "at": at})
	for w in [main.map.waypoint, main.map.ways.get("onward") if main.map.get("ways") is Dictionary else null] if main != null and main.map != null else []:
		if w is Dictionary:
			var n := Node2D.new()
			n.position = Iso.to_screen(float(w["x"]), float(w["y"]))
			n.draw.connect(_draw_way.bind(n, "warp" if _ways.is_empty() else "onwarp"))
			_flat.add_child(n)
			_ways.append(n)
	for m in _fires:
		m.set_shader_parameter("upto", int(more["rows"]["floor"]) - 1)


## 0 to 6 the seven rooms (blue, purple, green, orange, white, violet, black), 7 a gallery, 8 a card room, 9 a passage.
func part_at(w: Vector2) -> int:
	if main == null or main.map == null:
		return 7
	var i := int(w.y) * int(main.map.w) + int(w.x)
	return _part[i] if i >= 0 and i < _part.size() else 7


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _whole == null:
		return
	_burn()
	_darken(dt)
	_dance(dt)
	var still := _t - _struck < LEAP
	if not still:
		_swing += dt
	_show("swing0", clampi(roundi(2.0 + 2.45 * sin(_swing * PI)), 0, 4))
	for n in _ways:
		n.queue_redraw()
	_give_way(dt)
	# (whoever is in a room is a little of its colour)
	var k := part_at(hero.world)
	var want := Color(1, 1, 1)
	if k < 7:
		var c := _whole.get_pixel(1 + k * 9 + 7, 0)
		var g := maxf(c.r, maxf(c.g, c.b))
		want = Color(1, 1, 1).lerp(Color(c.r / g, c.g / g, c.b / g), 0.55 if k != 6 else 0.4)
	_room_tint = _room_tint.lerp(want, minf(1.0, dt * 4.0))
	var low := 1.0 - 0.16 * _level
	in_light = Color(1.26 * _room_tint.r, 1.24 * _room_tint.g, 1.22 * _room_tint.b) * Color(low, low, low)
	in_shade = Color(0.98, 0.97, 1.06).lerp(Color(0.98 * _room_tint.r, 0.97 * _room_tint.g, 1.06 * _room_tint.b), 0.4) * Color(low, low, low)


## THE PRINCE BRINGS LIGHT OF HIS OWN: his entrance (boss_cines/prince.gd) one window's, and, painted anew, his whole fight (prince_anew_hall.gd, a child
## of the perils' layer): there this room's own goes from the floor; the windows stay lit.
var _his := Vector2.ZERO
var _asked := 0.0
var _wants := Vector2.ZERO
func _give_way(dt: float) -> void:
	if hero.world.x < 95.0:
		return
	if _t > _asked:
		_asked = _t + 0.2
		_wants = Vector2.ZERO
		if monsters != null:
			for m in monsters.list:
				if is_instance_valid(m) and m.boss and m.has_meta("prince_scene") and is_instance_valid(m.get_meta("prince_scene")):
					_wants.x = 1.0
			if monsters.get("perils") != null and is_instance_valid(monsters.perils):
				for c in monsters.perils.get_children():
					var of: Script = c.get_script()
					if of != null and of.resource_path.ends_with("prince_anew_hall.gd") and not c.is_queued_for_deletion():
						_wants.y = 1.0
	if _his != _wants:
		_his = _his.move_toward(_wants, dt / 0.5)
		for m in _fires:
			m.set_shader_parameter("his", _his)


## The windows of the black room that are dark for good (their numbers: the clock's wall's two, then the long wall's five): prince_fight_hall.gd.
var _dark := PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
var _fought := 0.0
var _fought_to := 0.0
func fought(k: float) -> void:
	_fought_to = k


var _dark_to: Array = []
func windows_out(which: Array) -> void:
	_dark_to = which.duplicate()


func _darken(dt: float) -> void:
	var was := _dark.duplicate()
	for i in 7:
		_dark[i] = move_toward(_dark[i], 1.0 if _dark_to.has(i) else 0.0, dt / 0.6)
	if _fought != _fought_to:
		_fought = move_toward(_fought, _fought_to, dt / 0.8)
		for m in _fires:
			m.set_shader_parameter("fought", _fought)
	if was != _dark:
		for m in _fires:
			m.set_shader_parameter("dark_w", _dark)
			m.set_shader_parameter("any_dark", _dark != PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]))


# --- the fires, and the clock ---

## The clock strikes: act3/masque.gd shows its picture `clock4`; so do the Prince's entrance and his Midnight.
func show_variant(name: String, k: float) -> void:
	if name == "clock4" and k > 0.0:
		_show("clock4", 1)
		if _t - _struck > 3.0:
			_struck = _t
			_deep_as = SHALLOW if _others() else 1.0


func has_variant(name: String) -> bool:
	return name in ["clock4", "onway"]


func clear_variant(name: String) -> void:
	if name == "clock4":
		_show("clock4", 0)


## Whether a blow may still fall while the clock holds the room: anything but the dancers is up and near him, or a dancer has begun a throw or a spin (it
## ends what it has begun before it stands: act3/dancer.gd forced).
func _others() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and (m.kind != "dancer" or (m.h2 != null and m.h2.act != null)) and m.state not in ["sleep", "gone"] and m.world.distance_squared_to(hero.world) < 170.0:
				return true
	return false


func _burn() -> void:
	var t := _t - _struck
	# (down in a breath, dead still, then up past themselves)
	var s := smoothstep(0.0, DOWN, t) if t < LEAP else (1.0 - smoothstep(LEAP, LEAP + 0.22, t)) - 0.3 * sin(PI * clampf((t - LEAP - 0.18) / 0.5, 0.0, 1.0))
	_level = s * _deep_as if t < BACK + 1.0 else 0.0
	for i in 8:
		if _t >= float(_state[i][1]):
			var r := _rand(int(_t * 60.0), i * 7 + 3)
			_state[i][0] = [0.0, -0.32, 0.22, -0.7][int(r * 3.99)]
			_state[i][1] = _t + [0.10, 0.16, 0.09, 0.30][int(fposmod(r * 17.0, 1.0) * 3.99)]
	for m in _fires:
		m.set_shader_parameter("now", floorf(_t * 10.0) / 10.0 if _level < 0.7 else floorf((_struck + DOWN) * 10.0) / 10.0)
		m.set_shader_parameter("sunk", clampf(_level, 0.0, 1.0))
	var tick := int(_t * (30.0 if t < BACK + 0.3 else 12.0))
	if tick == _painted:
		return
	_painted = tick
	for i in 9:
		# (it runs out of the dark first and out of the panes last, and comes back the other way about)
		var out := smoothstep(0.08 + 0.045 * i, 0.30 + 0.045 * i, t)
		var back := smoothstep(LEAP + 0.07 * (8 - i), LEAP + 0.07 * (8 - i) + 0.22, t)
		_grey[i] = clampf(out - back, 0.0, 1.0) * _deep_as
	_colour()


## The rows of colours as the fires stand now.
func _colour() -> void:
	var rows: Dictionary = head["more"]["rows"]
	var warm := int(rows["floor"])
	var flame := int(rows["flame"])
	var out := int(rows["stone"])
	for n in range(1, _as_baked.size() - 8):
		var t := (n - 1) % 9
		var at := n - t
		# (the walls' heads and the night outside go grey with it, not all the way; no fire lights them)
		if n >= out and n < out + 18:
			var o := _as_baked[n]
			var l := o.get_luminance() * 0.9
			o = o.lerp(Color(l * 0.96, l * 0.97, l * 1.14), _grey[t] * 0.78)
			_now_img.set_pixel(n, 0, o)
			_now_img.set_pixel(n, 1, o)
			continue
		var room := ((n - 1) / 9) % 7 if n < warm else 7
		var v := float(t)
		if t > 3:
			v += float(_state[room][0]) * (0.8 if n < warm else 0.3) * (1.0 - clampf(_level, 0.0, 1.0))
			v = v - (v - 3.0) * 0.72 * _level
		if at == flame:
			v = lerpf(v, 1.0, 0.75 * maxf(0.0, _level))
		v = clampf(v, 0.0, 8.0)
		var a := int(v)
		var c := _as_baked[at + a].lerp(_as_baked[at + mini(8, a + 1)], v - a)
		if _grey[t] > 0.0:
			var g := c.get_luminance() * 0.96 + 0.03
			c = c.lerp(Color(g * 0.98, g * 0.98, g * 1.08), _grey[t])
		_now_img.set_pixel(n, 0, c)
		_now_img.set_pixel(n, 1, c)
	(_tones as ImageTexture).update(_now_img)


## (each figure's picture in the polished floor, and each shadow, is one more to draw: the floor gives back him and those near him; and who stands where no
## light lies before him throws no shadow, so none is asked for)
func _light_one(m, dt: float, seen: Dictionary) -> void:
	super(m, dt, seen)
	if m == hero:
		return
	var two = _shades.get(m.get_instance_id())
	if two == null:
		return
	if m.world.distance_squared_to(hero.world) > 42.0:
		two[0].visible = false
	if two[1].visible:
		var lit := false
		for z in [0.0, 0.25, 0.5, 0.8, 1.1, 1.45]:
			if at_floor(m.world + FALL * float(z)).r > 0.0:
				lit = true
				break
		two[1].visible = lit


# --- the couples ---

func _dance(dt: float) -> void:
	var mid := _mid()
	var pace := 1.0 - clampf(_level / maxf(0.01, _deep_as), 0.0, 1.0)
	for c in _couples:
		c["t"] = float(c["t"]) + dt * pace
		var s: Sprite2D = c["s"]
		s.visible = absf(s.position.x - mid.x) < 760.0 and absf(s.position.y - mid.y) < 460.0
		if not s.visible:
			continue
		var t: float = c["t"]
		var who: int = c["who"]
		# (each has its own time, and its own way over the wall)
		var f := posmod(int(t * [7.0, 4.5, 5.5][who]), 24)
		var sway: float = [0.42 * sin(t * 0.42), -0.12, 0.16 * sin(t * 0.3 + 1.0)][who]
		s.material.set_shader_parameter("pic", Vector3(f, who, roundf(sway * 32.0) / 32.0))


# --- the ways ---

func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warps[name] = _t - from


func _draw_way(n: Node2D, warp: String) -> void:
	if n.position.distance_squared_to(_mid()) > 900000.0:
		return
	var w = main.map.waypoint if warp == "warp" else main.map.ways.get("onward")
	var on: bool = w is Dictionary and bool(w.get("awake", false))
	var up := Vector2(0, -0.2 * ZPX)
	var a := (0.7 + 0.3 * sin(_t * 2.2)) if on else 0.45
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	n.draw_colored_polygon(dark, Color(0.05, 0.08, 0.20, 0.85))
	for i in 72:
		var u := TAU * i / 72.0
		n.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a))
	var since: float = _t - float(_warps.get(warp, -9.0))
	if not on and since > 0.7:
		return
	for i in 40 if since < 0.7 else 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) * (5.0 if since < 0.7 else 1.0) + r * 5.0, 1.0)
		n.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * (150.0 if since < 0.7 else 58.0))).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.05, 0.62, 0.78, (1.0 - u) * 0.95))
