## THE SLOT CANYON, the desert's second floor (src/art/canyon_slot.ts made its rock, tools/godot_canyon.ts baked it: assets/canyon/).
## Behind desert.gd DESERT: off, nothing here is ever made (`--desert=1 --place=canyon`; main.gd _build). Its blocks, its packs and its
## chests go by the dunes' (desert.gd), on a level floor.
##   THE ROCK is a picture of numbers, not of colours (rock, light, height, runnel): ROCK_SHADER makes the colours as it draws, so that
##     the sun's shafts light the true wall and floor they fall on, and one picture serves by day and in the rain.
##   THE SHAFTS (`beams`), each a round on the floor and a slanting pillar of light over it: they creep as the sun goes; whoever stands
##     in one is lit by it, whoever is between two is dim.
##   THE PACKS wait the dunes' ways, and three of their own: `hang`, bats high in the dark, down on him as he passes; `shadow`, something
##     large passes over the canyon and the shafts there go out a moment before they come; `wall`, a part of the rock till he is by it.
##   THE FLOOD COMES NEARER with every bend (`gone`, how much of the way is behind him): thunder, then a trickle, then gusts with spray.
##   THE TURN, in the hall (`turn`, its clock): the shafts go out one after another toward him, the hall's own last; a drop; the rain
##     (`dark`), the runnels up the walls (`climb`); then `flood_comes`, once, for whoever rises there.
##   A PHONE THAT RUNS SLOW is given the plain rock and the shafts painted still (`set_plain`).
extends "res://scripts/desert.gd"

signal flood_comes

## how many shafts may be near the screen at once; how far a shaft leans for each tile it climbs (tiles: to the left, on the screen)
const MOST := 5
const LEAN := Vector2(-0.24, 0.24)
const ZPX := 39.2
## how high the shafts reach, tiles; how far they creep to either side, and how long there and back takes (s)
const HIGH := 11.0
const CREEP := 1.1
const CREEP_FOR := 240.0
## the bats: how high they hang (picture pixels), how near he comes before they drop, how long the drop is
const HANG := 176.0
const DROP_AT := 4.0
const DROP := 0.38
const GOLEM_AT := 6.5
const PEEL := 1.5
const STAND_IN := {"hound": Color(1.75, 1.4, 1.2), "bat": Color(1.3, 1.2, 1.1), "dagger": Color(1.3, 1.2, 1.15), "vulture": Color(1.35, 1.2, 1.05), "qgolem": Color(1.5, 0.98, 0.72), "leech": Color(1.5, 1.2, 0.8)}

var dark := 0.0
var climb := 0.0
var trickle := 0.0
var beams: Array = []
## (the spirit's lamp: where, and how strongly it lights the hall round it)
var lamp := Vector3(0, 0, 0)
var hall := Vector3.ZERO
var gone := 0.0
var turn := -1.0
var plain := false
## (for the checks and pictures: the clocks of the storm and of the turn stand still)
var held := false
var _rock: ShaderMaterial
var _plain_rock: ShaderMaterial
var _rain: ShaderMaterial
var _rain_node: ColorRect
var _mine := {}
var _thunder := 14.0
var _gust := 24.0
var _blow := 0.0
var _drip := 3.0
var _told := 0
var _look_again := 0.0
var _chart_of := PackedByteArray()


func _init(from := "res://assets/canyon/") -> void:
	super(from)
	hall = Vector3(land["hall"]["x"], land["hall"]["y"], land["hall"]["r"])
	for b in land["beams"]:
		beams.append({"at": Vector2(b[0], b[1]), "home": Vector2(b[0], b[1]), "r": float(b[2]), "k": float(b[3]), "lit": 1.0, "out": 0.0, "wait": 0.0, "seed": float(beams.size())})
	var g: Array = land["glare"]
	beams.append({"at": Vector2(g[0], g[1]), "home": Vector2(g[0], g[1]), "r": float(g[2]), "k": float(g[3]), "lit": 1.0, "out": 0.0, "wait": 0.0, "seed": 0.0, "sky": true})


## (the floor is level)
func at(_x: float, _y: float) -> float:
	return 0.0


func shaded(_x: float, _y: float) -> bool:
	return false


const ROCK_SHADER := """
shader_type canvas_item;
uniform sampler2D colours : filter_nearest;
uniform vec4 beam[5];
uniform vec2 hero;
uniform vec3 lamp;
uniform float dark = 0.0;
uniform float climb = 0.0;
uniform float trickle = 0.0;
uniform vec3 hall;
uniform float now = 0.0;
const float TONES = 12.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float row = floor(t.r * 255.0 / 20.0 + 0.5);
	float tone = t.g * 255.0 / 21.0;
	float z = t.b * 255.0 / 26.0;
	float run = (t.a * 255.0 - 8.0) / 247.0;
	vec2 p = floor(at);
	float dith = (mod(floor(at.x) + floor(at.y), 2.0) - 0.5) * 0.45;
	// (where on the floor, and how high, this dot truly is)
	vec2 q = vec2(p.x / 32.0, (p.y + z * 39.2) / 16.0);
	vec2 w = vec2(q.x + q.y, q.y - q.x) * 0.5;
	float cut = row == 9.0 ? 0.35 : 1.0;
	float sun = 0.0;
	float warm = 0.0;
	vec2 foot = w - vec2(-0.24, 0.24) * z;
	for (int i = 0; i < 5; i++) {
		if (beam[i].w <= 0.0) continue;
		vec2 d = foot - beam[i].xy;
		// (its edge a little out of round: no angle is worked out for it)
		float l2 = dot(d, d) + 0.0001;
		float r = beam[i].z * (1.0 + 0.16 * d.x * d.y / l2 + 0.07 * (d.x * d.x - d.y * d.y) / l2 + 0.05 * sin(d.x * 4.0 / beam[i].z + beam[i].y));
		float e = sqrt(l2) / r;
		sun = max(sun, e < 0.86 ? beam[i].w : (e < 1.0 ? beam[i].w * 0.62 : 0.0));
		// (the pool throws its own light up the walls about it)
		vec3 v = vec3(w - beam[i].xy, z * 0.8);
		warm += beam[i].w * beam[i].z * 2.9 / (1.0 + dot(v, v) * 0.34 / beam[i].z);
	}
	float near = 1.5 * exp(-dot(w - hero, w - hero) / 9.0) * exp(-z * z / 5.0);
	// (in the sun itself the rock's own tones still tell: never bleached to one)
	float l = sun > 0.0 ? tone + 4.6 * sun + 0.6 : tone + min(warm, 3.6) * cut + near * cut;
	vec3 to = vec3(w - lamp.xy, z - 3.0);
	l += lamp.z * 3.2 * cut / (1.0 + dot(to, to) * 0.05);
	vec3 day = texelFetch(colours, ivec2(int(clamp(floor(l + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	float lw = l - 0.4;
	vec3 wet = texelFetch(colours, ivec2(int(TONES) + int(clamp(floor(lw + 0.5 + dith), 0.0, TONES - 1.0)), int(row)), 0).rgb;
	vec3 c = mix(day, wet, dark);
	// THE RUNNELS: water in the beds of the folds, gathering from the foot up, and running UP
	bool floor_ = row == 8.0;
	bool way = floor_ && distance(w, hall.xy) > hall.z + 0.6;
	if ((climb > 0.0 || (way && trickle > 0.0)) && run > 0.0 && row != 9.0 && row != 10.0) {
		float have = way ? 0.3 + 0.7 * trickle : floor_ ? smoothstep(0.0, 0.3, climb) : smoothstep(0.0, 1.0, climb * 10.5 - z);
		float go = floor_ ? 0.0 : z;
		float side = floor(p.x / 9.0);
		float s = fract(go * 0.55 - now * 1.5 + r2(vec2(side, 3.0)));
		float wide = way ? 0.55 : floor_ ? 0.45 : 0.4 + 0.45 * s;
		if (run > 1.0 - wide * have) {
			float core = (run - (1.0 - wide)) / wide;
			vec3 mud = core > 0.55 ? vec3(0.66, 0.46, 0.36) : vec3(0.42, 0.25, 0.27);
			if (!floor_ && s > 0.86 && core > 0.3) mud = vec3(0.96, 0.86, 0.74);
			else if (!floor_ && s > 0.7 && core > 0.6) mud = vec3(0.82, 0.63, 0.49);
			if (way) {
				// (THE TRICKLE: thin water over the sand, catching what light there is)
				float glint = r2(vec2(floor(p.x / 14.0 - now * 2.6 + 9.0 * r2(vec2(p.y, 1.0))), p.y));
				mud = mix(c * 0.86 + vec3(0.05, 0.045, 0.10), vec3(0.86, 0.76, 0.74), glint > 0.93 ? 0.7 : 0.0);
			}
			c = mix(c, mud, 0.9);
		} else if (run > 1.0 - (wide + 0.14) * have) c *= 0.55;
	}
	if (dark > 0.0 && row == 8.0) {
		// (rings where the drops strike, and the wet floor's shine)
		vec2 g = p / vec2(26.0, 13.0);
		vec2 cell = floor(g);
		float age = fract(now * 1.7 + r2(cell));
		vec2 mid = vec2(0.3) + 0.4 * vec2(r2(cell + 7.0 + floor(now * 1.7 + r2(cell))), r2(cell + 19.0));
		float ring = abs(length(g - cell - mid) - age * 0.42);
		if (ring < 0.035 && r2(cell + 31.0) > 0.35) c += vec3(0.30, 0.27, 0.33) * dark * (1.0 - age);
		float shine = r2(floor(vec2(p.x / 7.0, p.y / 2.0)));
		if (shine > 0.975 && tone > 3.4) c += vec3(0.10, 0.09, 0.12) * dark;
	}
	COLOR = vec4(c, 1.0);
}
"""
## (THE PLAIN ROCK, for a phone that cannot keep up: its colours only, day and storm; the shafts painted still over it)
const PLAIN_ROCK := """
shader_type canvas_item;
uniform sampler2D colours : filter_nearest;
uniform float dark = 0.0;
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	int row = int(t.r * 255.0 / 20.0 + 0.5);
	int l = int(clamp(t.g * 255.0 / 21.0 + 0.5, 0.0, 11.0));
	COLOR = vec4(mix(texelFetch(colours, ivec2(l, row), 0).rgb, texelFetch(colours, ivec2(12 + l, row), 0).rgb, dark), 1.0);
}
"""
const SHAFT_SHADER := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec4 beam;
uniform float now = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(r2(vec2(i, 5.0)), r2(vec2(i + 1.0, 5.0)), f); }
void fragment() {
	// (at: from the middle of its pool; the shaft leans left as it climbs)
	vec2 p = floor(at);
	float half_ = beam.z * 45.25;
	float lean = 0.24 * 2.0 * 32.0 / 39.2;
	float a = (p.x - p.y * lean) / half_;
	if (abs(a) >= 1.0) discard;
	float foot = half_ * 0.5 * sqrt(1.0 - a * a);
	if (p.y > foot) discard;
	float up = clamp(-p.y / 431.0, 0.0, 1.0);
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.5;
	// (sheets within it, sliding slowly past each other)
	float s = 0.55 * n1(a * 3.1 * beam.z + beam.x * 9.0 + now * 0.11) + 0.45 * n1(a * 8.0 * beam.z - now * 0.17 + beam.y * 5.0);
	float body = (1.0 - pow(abs(a), 9.0)) * (0.55 + 0.9 * s) * (0.42 + 0.95 * smoothstep(0.0, 0.45, up));
	// (it comes in over the rim: nothing at its head, whole a little below)
	body *= 1.0 - smoothstep(0.62, 0.97, up);
	body = floor(body * 6.0 + 0.5 + dith) / 6.0;
	vec3 c = mix(vec3(1.0, 0.66, 0.33), vec3(1.0, 0.82, 0.55), up) * body * 0.42;
	// (dust, falling slowly through it)
	for (int i = 0; i < 2; i++) {
		float sz = i == 0 ? 15.0 : 24.0;
		vec2 g = vec2(p.x - p.y * lean + 6.0 * sin(now * 0.4 + p.y * 0.012), p.y - now * (i == 0 ? 9.0 : 15.0));
		vec2 cell = floor(g / sz);
		vec2 d = abs(floor(g - (cell + 0.2 + 0.6 * vec2(r2(cell), r2(cell + 9.0))) * sz));
		float tw = r2(cell + 3.0);
		if (tw > 0.45 && max(d.x, d.y) < (tw > 0.86 ? 2.0 : 1.0)) c += vec3(1.0, 0.86, 0.6) * (0.35 + 0.6 * fract(tw * 7.0 + now * 0.3)) * (1.0 - a * a);
	}
	COLOR = vec4(c * beam.w, 1.0);
}
"""
const PLAIN_SHAFT := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec4 beam;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	float half_ = beam.z * 45.25;
	float a = (at.x - at.y * 0.392) / half_;
	vec2 q = at / vec2(half_, half_ * 0.5);
	float pool = step(dot(q, q), 1.0) * 0.30;
	float body = step(abs(a), 1.0) * step(at.y, 0.0) * 0.20 * clamp((431.0 + at.y) / 150.0, 0.0, 1.0);
	COLOR = vec4(vec3(1.0, 0.74, 0.42) * max(pool, body) * beam.w, 1.0);
}
"""
const RAIN_SHADER := """
shader_type canvas_item;
render_mode unshaded;
uniform float now = 0.0;
uniform float much = 1.0;
// (1: not rain but spray, blown up the way at him out of the bends)
uniform float blown = 0.0;
varying vec2 at;
uniform vec2 from;
void vertex() { at = VERTEX; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec2 p = floor(at + from);
	if (blown > 0.5) p = vec2(p.y + floor(p.x * 0.22), -p.x);
	float a = 0.0;
	for (int i = 0; i < 3; i++) {
		float f = float(i);
		vec2 g = p;
		g.x += g.y * 0.14;
		float w = 13.0 + 8.0 * f;
		float col = floor(g.x / w);
		float h = 190.0 + 70.0 * f;
		float y = g.y - now * (900.0 + 260.0 * f) + r2(vec2(col, f)) * 977.0;
		float drop = floor(y / h);
		float k = r2(vec2(col, drop + 41.0 * f));
		float x = floor(k * (w - 2.0));
		float len = (28.0 + 26.0 * f) * (0.6 + 0.6 * k);
		float in_y = y - drop * h;
		float dx = floor(g.x - col * w) - x;
		if (k > 0.3 && dx >= 0.0 && dx < (i == 2 ? 2.0 : 1.0) && in_y < len) a = max(a, (0.3 + 0.14 * f) * (0.35 + 0.65 * in_y / len));
	}
	COLOR = vec4(0.72, 0.66, 0.78, a * much);
}
"""


## Laid as the place is built: the rock under everything, the shafts over all that stands.
func lay(ground: Node2D, map) -> void:
	_ground = ground
	_rock = _mat(ROCK_SHADER)
	_plain_rock = _mat(PLAIN_ROCK)
	for m in [_rock, _plain_rock]:
		m.set_shader_parameter("colours", load(DIR + "colours.png"))
	_rock.set_shader_parameter("hall", hall)
	_ground_mat = _rock
	for b in beams:
		if b.has("sky"):
			continue
		var n := Polygon2D.new()
		var w: float = b["r"] * 45.25
		var h := HIGH * ZPX
		var lean := 0.48 * 32.0 / 39.2
		n.polygon = PackedVector2Array([Vector2(-w - h * lean, -h), Vector2(w - h * lean, -h), Vector2(w, 0), Vector2(w, w * 0.5), Vector2(-w, w * 0.5), Vector2(-w, 0)])
		b["full"] = _mat(SHAFT_SHADER)
		b["plain"] = _mat(PLAIN_SHAFT)
		n.material = b["full"]
		n.z_index = 1
		n.visible = false
		add_child(n)
		b["node"] = n
	# (the rain: one sheet as wide as what the camera sees, over all that stands and under the screen's buttons)
	_rain_node = ColorRect.new()
	_rain_node.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rain = _mat(RAIN_SHADER)
	_rain_node.material = _rain
	_rain_node.visible = false
	_rain_node.z_index = 3
	add_child(_rain_node)
	_make_grains()
	_lay_chests(map)


func set_plain(on: bool) -> void:
	plain = on
	_ground_mat = _plain_rock if on else _rock
	for k in _blocks:
		_blocks[k].material = _ground_mat
	for b in beams:
		if b.has("node"):
			b["node"].material = b["plain" if on else "full"]


## Begun once everyone is on the floor: the packs held where they wait.
func begin() -> void:
	var all: Dictionary = land["waits"]
	var theirs := {}
	for id in all:
		if str(all[id]["how"]) in ["open", "over", "under"]:
			theirs[id] = all[id]
	land["waits"] = theirs
	super()
	land["waits"] = all
	_mine = {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or theirs.has(str(m.pack_id)) or not all.has(str(m.pack_id)):
			continue
		var id: int = m.pack_id
		if not _mine.has(id):
			var w: Dictionary = all[str(id)]
			_mine[id] = {"how": str(w["how"]), "at": Vector2(w["x"], w["y"]), "all": [], "t": -1.0}
		_mine[id]["all"].append(m)
		m.held_in = true
		if _mine[id]["how"] == "hang":
			m.pop = HANG / 2.0
		elif _mine[id]["how"] == "wall" and m.kind in ["qgolem", "canyon_golem"]:
			m.set_meta("row_hidden", true)


# --- each frame ---

func _process(dt: float) -> void:
	_t += dt
	_grain_mat.set_shader_parameter("now", _t)
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	_stream()
	_wait_and_wake(dt)
	_wait_mine(dt)
	if not held:
		_come_nearer(dt)
		_turn(dt)
	_shine(dt)
	_wet()
	for i in _chests:
		var q: Array = _chests[i]
		if int(q[0]["state"]) != 0 and q[1].region_rect.position.x == 0.0:
			q[1].region_rect.position.x = 56.0
	_slow = maxf(0.0, _slow + (dt if dt > 1.0 / 45.0 else -dt * 2.0))
	if _slow > 3.0 and not plain and not wind_held:
		set_plain(true)


## How strong a shaft is now.
func strength(b: Dictionary) -> float:
	return b["k"] * b["lit"]


func _shine(dt: float) -> void:
	var here: Vector2 = hero.world
	var now := fmod(_t, 512.0)
	var near: Array = []
	for b in beams:
		# (out a moment as something passes over it: `wait` till it comes, then `out` seconds of dark)
		if b["wait"] > 0.0:
			b["wait"] -= dt
		else:
			b["out"] = maxf(0.0, b["out"] - dt)
		var want := 0.0 if (b["wait"] <= 0.0 and b["out"] > 0.0) or b.has("gone") else 1.0
		b["lit"] = move_toward(b["lit"], want, dt * 5.0)
		if not b.has("sky"):
			var c: float = CREEP * sin(TAU * (_t - 1000.0) / CREEP_FOR + b["seed"]) - CREEP * sin(b["seed"])
			b["at"] = b["home"] + Vector2(c, -c) * 0.7071 * (0.35 if b["r"] > 2.0 else 1.0)
		var k := strength(b)
		var d: float = b["at"].distance_to(here)
		var on := k > 0.01 and d < 27.0
		if b.has("node"):
			b["node"].visible = on
			if on:
				b["node"].position = Iso.to_screen(b["at"].x, b["at"].y).round()
				b["node"].material.set_shader_parameter("beam", Vector4(b["at"].x, b["at"].y, b["r"], k))
				if not plain:
					b["node"].material.set_shader_parameter("now", now)
		if on:
			near.append([d - b["r"] * 3.0, b])
	near.sort_custom(func(p, q): return p[0] < q[0])
	var list := PackedVector4Array()
	var lit: Array = []
	for i in near.size():
		lit.append(near[i][1])
	for i in MOST:
		list.append(Vector4(lit[i]["at"].x, lit[i]["at"].y, lit[i]["r"], strength(lit[i])) if i < lit.size() else Vector4.ZERO)
	if plain:
		_plain_rock.set_shader_parameter("dark", dark)
	else:
		_rock.set_shader_parameter("beam", list)
		_rock.set_shader_parameter("hero", here)
		_rock.set_shader_parameter("lamp", lamp)
		_rock.set_shader_parameter("dark", dark)
		_rock.set_shader_parameter("climb", climb)
		_rock.set_shader_parameter("trickle", trickle)
		_rock.set_shader_parameter("now", now)
	_light(hero, lit, true)
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.visible:
			_light(m, lit, false)


## Whoever walks: dim in the deep, flaring as a shaft takes him; the hero never dim; who hangs in the dark is all but black.
func _light(who, lit: Array, own: bool) -> void:
	var k := 0.0
	for b in lit:
		var d: float = who.world.distance_to(b["at"]) / b["r"]
		if d < 1.15:
			k = maxf(k, strength(b) * clampf((1.15 - d) / 0.3, 0.0, 1.0))
	var dim := Color(1.06, 1.03, 1.06) if own else Color(1.0, 0.94, 1.06).lerp(Color(0.92, 0.9, 1.06), dark)
	if not own and who.held_in and who.pop > 20.0:
		dim = Color(0.62, 0.5, 0.72)
		k = 0.0
	var c := dim.lerp(Color(1.14, 1.06, 0.94) if own else Color(1.75, 1.42, 1.04), k)
	# (the stand-ins are other floors' own: the dark-coated ones lifted off dark rock, the quarry's golem turned to sandstone)
	if not own and STAND_IN.has(who.kind):
		c *= STAND_IN[who.kind]
	who.modulate = Color(c.r, c.g, c.b, who.modulate.a)


func _wet() -> void:
	var much := clampf(dark * 1.4 - 0.4, 0.0, 1.0)
	var spray := 0.0 if _blow <= 0.0 or much > 0.0 else 0.85 * sin(PI * _blow / 1.8)
	_rain_node.visible = much > 0.0 or spray > 0.02
	if not _rain_node.visible or hero._cam == null:
		return
	var see: Vector2 = get_viewport().get_visible_rect().size / hero._cam.zoom + Vector2(8, 8)
	_rain_node.size = see
	_rain_node.position = (hero._cam.get_screen_center_position() - see / 2.0).floor()
	_rain.set_shader_parameter("from", _rain_node.position)
	_rain.set_shader_parameter("now", fmod(_t, 64.0))
	_rain.set_shader_parameter("much", maxf(much, spray))
	_rain.set_shader_parameter("blown", 1.0 if much <= 0.0 else 0.0)


# --- the packs' own ways of waiting ---

func _wait_mine(dt: float) -> void:
	var h: Vector2 = hero.world
	for id in _mine.keys():
		var P: Dictionary = _mine[id]
		var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
		P["all"] = L
		if L.is_empty():
			_mine.erase(id)
			continue
		if P["t"] < 0.0:
			if h.distance_squared_to(P["at"]) > 900.0:
				continue
			var near := 99.0
			for m in L:
				near = minf(near, m.world.distance_to(h))
			match P["how"]:
				"hang":
					if near < DROP_AT:
						P["t"] = 0.0
						L.sort_custom(func(a, b): return a.world.distance_squared_to(h) < b.world.distance_squared_to(h))
						main.sfx.voice("bat", "aggro")
				"shadow":
					if near < 15.0:
						P["t"] = 0.0
						_pass_over(P["at"])
				"wall":
					if near < GOLEM_AT:
						P["t"] = 0.0
						for m in L:
							if m.kind in ["qgolem", "canyon_golem"]:
								m.set_meta("row_hidden", false)
								m.modulate.a = 0.0
								m.set_meta("from", m.world)
						main.sfx.play("ledge_crumble", 0.0)
						hero.kick(1.6)
			continue
		P["t"] += dt
		var t: float = P["t"]
		var done := true
		match P["how"]:
			"hang":
				for i in L.size():
					var m = L[i]
					if not m.held_in:
						continue
					var k := clampf((t - i * 0.07) / DROP, 0.0, 1.0)
					m.pop = HANG / 2.0 * (1.0 - k * k)
					if k >= 1.0:
						m.pop = 0.0
						m.held_in = false
						m.wake_up()
					else:
						done = false
			"shadow":
				done = t > 1.25
			"wall":
				done = _peel(L, t)
		if done:
			for m in L:
				if m.held_in:
					m.held_in = false
					m.wake_up()
			_packs[id] = {"how": "open", "at": P["at"], "all": L, "out": true}
			_mine.erase(id)


## Something large goes over the canyon: the shafts near `p` go out one after another, and come back.
func _pass_over(p: Vector2) -> void:
	main.sfx.play("gust", -9.0)
	for b in beams:
		if b["home"].distance_to(p) < 17.0 or b["home"].distance_to(hero.world) < 13.0:
			var across: float = (b["home"].x - b["home"].y) - (hero.world.x - hero.world.y)
			b["wait"] = clampf(0.45 - across * 0.02, 0.0, 0.9)
			b["out"] = 0.75


## THE GOLEM comes off the wall: the rock's own colour, then its own, stone running off it; and stands clear.
func _peel(L: Array, t: float) -> bool:
	var k := clampf(t / PEEL, 0.0, 1.0)
	for m in L:
		if not m.kind in ["qgolem", "canyon_golem"] or not m.held_in:
			continue
		m.modulate.a = clampf(k * 2.2, 0.0, 1.0)
		m.pop = 26.0 * (1.0 - k) * (1.0 - k)
		if randf() < 0.55:
			burst(m.world + Vector2(randf_range(-0.7, 0.7), randf_range(-0.7, 0.7)), 5, 70.0)
		if k >= 1.0:
			m.pop = 0.0
			hero.kick(3.0)
			burst(m.world, 40, 130.0)
			main.sfx.play("golem_boulder", 0.0)
	return k >= 1.0


# --- the flood, nearer with every bend ---

func _come_nearer(dt: float) -> void:
	_blow = maxf(0.0, _blow - dt)
	_look_again -= dt
	if _look_again <= 0.0:
		_look_again = 0.3
		var best := 1e9
		var W: Array = land["way"]
		for i in W.size():
			var d: float = hero.world.distance_squared_to(Vector2(W[i][0], W[i][1]))
			if d < best:
				best = d
				gone = float(i) / (W.size() - 1)
	if turn >= 0.0:
		return
	trickle = move_toward(trickle, smoothstep(0.42, 0.95, gone), dt * 0.12)
	_thunder -= dt
	if _thunder <= 0.0:
		_thunder = lerpf(34.0, 9.0, gone) * randf_range(0.8, 1.25)
		main.sfx.play("thunder", lerpf(-24.0, -4.0, gone))
		if gone > 0.35:
			# (stone shaken loose along the wall's foot)
			for i in 3:
				burst(hero.world + Vector2(randf_range(-6, 6), randf_range(-6, 6)), 6, 40.0, 0.3)
		if gone > 0.7:
			hero.kick(0.8)
	if trickle > 0.05:
		_drip -= dt
		if _drip <= 0.0:
			_drip = lerpf(3.5, 0.9, trickle)
			main.sfx.play("step_water", lerpf(-26.0, -13.0, trickle))
	if gone > 0.6:
		_gust -= dt
		if _gust <= 0.0:
			_gust = randf_range(13.0, 22.0)
			_blow = 1.8
			main.sfx.play("gust", lerpf(-10.0, -2.0, gone))


## THE TURN. Its beats, seconds from his step into the middle of the hall.
const OUT_FROM := 0.5
const OUT_EACH := 0.8
const DROP_FALLS := 4.2
const RAIN_AT := 5.3
const CLIMB_AT := 6.4
const COMES_AT := 11.9

func _turn(dt: float) -> void:
	if turn < 0.0:
		if hero.alive and hero.world.distance_to(Vector2(hall.x, hall.y)) < hall.z - 4.2:
			turn = 0.0
			_told = 0
			main.sfx.play("thunder", -8.0)
		return
	turn += dt
	# (one after another, from the way in toward him; the hall's own the last)
	var L: Array = beams.filter(func(b): return b["home"].distance_to(Vector2(hall.x, hall.y)) < 24.0)
	L.sort_custom(func(a, b): return a["home"].distance_squared_to(Vector2(hall.x, hall.y)) > b["home"].distance_squared_to(Vector2(hall.x, hall.y)))
	for i in L.size():
		if turn > OUT_FROM + OUT_EACH * (i + (1.0 if i == L.size() - 1 else 0.0)) and not L[i].has("gone"):
			L[i]["gone"] = true
			main.sfx.play("gust", -12.0)
	if turn > DROP_FALLS and _told == 0:
		_told = 1
		main.sfx.play("step_water", 2.0)
	if turn > RAIN_AT and _told == 1:
		_told = 2
		for b in beams:
			b["gone"] = true
		main.sfx.play("thunder", 0.0)
		hero.kick(1.5)
	if turn > CLIMB_AT + 2.0 and _told == 2:
		_told = 3
		main.sfx.play("surge_wave", -5.0)
	dark = smoothstep(OUT_FROM + 1.0, RAIN_AT + 1.4, turn)
	climb = clampf((turn - CLIMB_AT) / 5.0, 0.0, 1.0)
	trickle = maxf(trickle, climb)
	if turn > COMES_AT and _told == 3:
		_told = 4
		main.sfx.play("colossus_wave", -2.0)
		hero.kick(2.0)
		flood_comes.emit()


## The small map's colour of tile `i`: rock, floor, and the floor under a shaft.
func chart(i: int, lit: bool) -> Color:
	if _chart_of.is_empty():
		_chart_of.resize(_tw * _th)
		for b in land["beams"]:
			var r := float(b[2]) + 0.4
			for y in range(int(b[1] - r), int(b[1] + r) + 1):
				for x in range(int(b[0] - r), int(b[0] + r) + 1):
					if Vector2(x + 0.5, y + 0.5).distance_to(Vector2(b[0], b[1])) < r:
						_chart_of[y * _tw + x] = 1
	var c := Color("#4a2440") if main.map.tiles[i] == FloorMap.WALL else (Color("#f0c070") if _chart_of[i] == 1 else Color("#94687c"))
	return c if lit else c.darkened(0.32)
