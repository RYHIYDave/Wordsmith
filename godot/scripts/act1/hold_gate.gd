## A STRONGHOLD'S DOOR ONE SEES OPEN, AND THE LIGHT THAT COMES OUT OF IT (levels 6 to 10; act1/holds.gd has one for each gate). Behind ON: off, the seal and the altar are gone
## in one frame, as before. His words, 26 Dec 2026: “I know the door opens to the strong hold but can we get a visual representation of that?  Like a pink glow
## emanating from the door and the "stronghold" label appears”.
##   What it shows is baked on each level's own gatehouse, which stays as it is painted (tools/stronghold_gates.ts: read its head; assets/stronghold/<laying>.solid):
##     the two leaves, step by step, in the place's numbers; the hallway behind them; what of the shut door burns; and for each dot of the ground and of what
##     stands there how strongly the doorway's light falls on it and how far the leaves must be open for it.
##   ITS CLOCK, seconds from the runes given: the seal cracks and burns, and the altar with it (BURN); a line of light down the middle and out over the ground
##     (LINE); the leaves swing in, heavy, dust out of their hinges (SWING for so long); mist creeps out at the foot. He can walk in from `IN` on.
##   THE LIGHT IS LIGHT: no thing laid over the picture. Crisp steps of it, each the ground's own drawing in the enemy's pinks; whoever crosses it is lit by it
##     (solid_place.gd `door_lights`) and throws his shade in it, away from the door. It breathes a little.
##   Come back to, or the game opened again (`stand_open`): light and label simply stand.
extends Node2D

static var ON := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/stronghold/"
const ANGLES := [0, 3, 7, 12, 18, 25, 32, 39, 46, 53, 60, 66, 72, 77, 82, 87]
const BURN := 0.95
const LINE := 0.8
const SWING := 1.25
const SWUNG := 1.75
const IN := 2.45
## (how near he must be for its name to be up, tiles)
const NAMED := 9.0
const PINK := Color("#ff6fa4")

var main
var place # (solid_place.gd: the level painted anew)
var g := {}
var open := false
var t := 0.0
var _pic := {}
var _tex := {}
var _steps: Array = []
var _shown := -1
var _seal: Sprite2D
var _altar: Array = []
var _lights: Array = []
var _mist: Polygon2D
var _all: Array = []
var _done := {}
var _breath := 0.0

const HEAD := """
shader_type canvas_item;
render_mode unshaded;
varying vec2 at;
varying flat int plain;
float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(grain(i), grain(i + vec2(1.0, 0.0)), f.x), mix(grain(i + vec2(0.0, 1.0)), grain(i + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
"""
## THE LIGHT ON A DOT: red how light the dot is, green how strong the light falls there, blue how far the leaves must be open. `folk`: who stands in it (tiles, half his width).
const LIT := HEAD + """
uniform float gap = 0.0;
uniform float strong = 1.0;
uniform float reach = 9.0;
uniform vec2 from = vec2(0.0);
uniform int many = 0;
uniform vec4 folk[8];
const vec3 PINK[8] = { vec3(0.051, 0.035, 0.078), vec3(0.149, 0.047, 0.165), vec3(0.329, 0.063, 0.275), vec3(0.573, 0.102, 0.376), vec3(0.831, 0.173, 0.486), vec3(1.0, 0.361, 0.596), vec3(1.0, 0.588, 0.627), vec3(1.0, 0.808, 0.69) };
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float l = c.g * strong;
	if (c.g < 0.01 || c.b > gap) discard;
	if (many >= 0) {
		vec2 p = vec2(at.x / 32.0 + at.y / 16.0, at.y / 16.0 - at.x / 32.0) * 0.5, d = p - from;
		float n = length(d);
		if (n > reach) discard;
		for (int i = 0; i < min(many, 8); i++) {
			vec2 v = folk[i].xy - from;
			float a = dot(v, d) / n;
			if (a > 0.5 && a < n && abs(v.x * d.y - v.y * d.x) / n < folk[i].z * (0.75 + 0.25 * n / a)) { l *= 0.2; break; }
		}
	}
	float a = l > 0.8 ? 0.78 : l > 0.6 ? 0.62 : l > 0.4 ? 0.43 : l > 0.22 ? 0.24 : l > 0.09 ? 0.1 : 0.0;
	if (a <= 0.0) discard;
	float b = l > 0.8 ? 0.95 : l > 0.6 ? 0.75 : l > 0.4 ? 0.55 : 0.35;
	COLOR = vec4(PINK[int(clamp(c.r * 0.62 + b * 0.34 + 0.06, 0.0, 1.0) * 7.0 + 0.5)], a);
}
"""
## IT CRACKS AND BURNS AWAY, from its middle outward: `k` 0 to 1; `numbers` 1: the picture is the place's numbers.
const BURNS := HEAD + """
uniform sampler2D tones : filter_nearest;
uniform int numbers = 0;
uniform float k = 0.0;
uniform vec2 mid = vec2(0.0);
uniform vec2 wide = vec2(30.0, 40.0);
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (numbers > 0) { int n = int(c.r * 255.0 + 0.5); c = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0); }
	if (c.a < 0.5) discard;
	vec2 q = floor(at), p = floor(at / 2.0) * 2.0;
	float far = length((p - mid) / wide);
	float ridge = abs(noise(q * vec2(0.13, 0.1) + 7.0) - 0.5) + 0.35 * abs(noise(q * 0.31 + 3.0) - 0.5);
	float crack = smoothstep(0.0, 0.38, k) * 0.075 - max(0.0, far - k * 4.0) * 0.1;
	float eaten = (k - 0.36) / 0.64 * 1.75 - far * 0.75 - noise(p * 0.16) * 0.6;
	if (eaten > 0.16) discard;
	vec3 o = c.rgb;
	if (ridge < crack) o = ridge < crack * 0.45 ? vec3(1.0, 0.94, 0.66) : vec3(1.0, 0.31, 0.54);
	if (eaten > 0.1) o = vec3(1.0, 0.94, 0.66);
	else if (eaten > 0.04) o = vec3(1.0, 0.55, 0.5);
	else if (eaten > -0.04) o = vec3(0.84, 0.16, 0.44);
	else if (eaten > -0.16) o *= vec3(0.5, 0.28, 0.4);
	COLOR = vec4(o, 1.0);
}
"""
## A LITTLE LOW MIST that creeps out at the foot of it: torn banks, three tones, gaps between them; gone two and a half tiles off.
const MIST := HEAD + """
uniform vec2 from = vec2(0.0);
uniform float half_wide = 0.66;
uniform float wall = 0.4;
uniform float there = 0.0;
uniform float clock = 0.0;
float bank(vec2 q) { return noise(vec2(q.x * 1.35 + 0.35 * sin(q.y * 1.6 + clock * 0.3), q.y * 2.0 - clock * 0.36)) * 0.72 + noise(vec2(q.x * 3.4 + clock * 0.11, q.y * 4.6 - clock * 0.58) + 9.0) * 0.28; }
void fragment() {
	vec2 w = floor(at / 2.0) * 2.0 + 1.0, q = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5 - from;
	float s = q.y, side = abs(q.x) / (half_wide * (1.0 + 0.55 * max(0.0, s)));
	float body = bank(q) + 0.3 * there - 0.3 - 0.17 * max(0.0, s) - 0.55 * max(0.0, side - 0.55) - 2.0 * max(0.0, -s);
	float lee = bank(q + vec2(-0.1, -0.16));
	if (s > 2.7 || body < 0.25 || (s < wall && abs(q.x) > half_wide)) discard;
	float up = bank(q) - lee;
	COLOR = body < 0.31 ? vec4(0.62, 0.2, 0.45, 0.5) : up > 0.02 ? vec4(0.98, 0.7, 0.8, 0.62) : vec4(0.83, 0.42, 0.62, 0.56);
}
"""


## The gate of stronghold `q` (its number `n`) of the floor laid, or null: the switch off, or nothing baked for it.
static func of(holds, q: Dictionary, n: int):
	var L = holds.look
	if not ON or L == null or L.get("anew") == null or not "door_lights" in L.anew:
		return null
	var path: String = DIR + str(L.anew.laying) + ".solid"
	if not FileAccess.file_exists(path):
		return null
	var own: Array = L.anew._open(path)
	for e in own[0]["gates"]:
		if int(e["n"]) == n and int(e["x"]) == int(q["gx"]) and int(e["y"]) == int(q["gy"]):
			var G = new()
			G.main = holds.main
			G.place = L.anew
			G.g = e
			G._read(path, own)
			holds.add_child(G)
			G._lay()
			return G
	return null


func _read(path: String, own: Array) -> void:
	for f in ["num", "glow", "lit"]:
		var at: Array = own[0][f]
		if f == "num":
			_pic[f] = place._numbers(path, own[1], at)
		else:
			var i := Image.new()
			var file := FileAccess.open(path, FileAccess.READ)
			file.seek(int(own[1]) + int(at[0]))
			i.load_webp_from_buffer(file.get_buffer(int(at[1])))
			i.convert(Image.FORMAT_RGBA8 if f == "glow" else Image.FORMAT_RGB8)
			_pic[f] = i
		_tex[f] = ImageTexture.create_from_image(_pic[f])


## A picture of its sheet where it lies; `depth` tiles deep among what stands, or null: on the ground.
func _put(sheet: String, p, depth, mat: Material) -> Sprite2D:
	if p == null:
		return null
	var s := Sprite2D.new()
	s.texture = _tex[sheet]
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.material = mat
	s.position = Vector2(0, float(depth) * Iso.HH) if depth != null else Vector2.ZERO
	s.offset = Vector2(p[4], p[5]) - s.position
	s.visible = false
	s.set_meta("anew", true)
	(place.stands if depth != null else place._flat).add_child(s)
	_all.append(s)
	return s


static func _shader(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func _lay() -> void:
	var d := float(g["d"])
	var foot := Vector2(float(g["x"]), float(g["leaf"]))
	# (the quarry's cliff out of its doorway: there from the first, and the shut door seen in it)
	var clear := _put("num", g["clear"], d - 0.01, place._stand_mat)
	for q in g["steps"]:
		_steps.append([_put("num", q[0], d + 0.004, place._stand_mat), _put("glow", q[1], d + 0.008, null)])
	var burn := _shader(BURNS)
	_seal = _put("glow", g["seal"], d + 0.012, burn)
	if _seal != null:
		burn.set_shader_parameter("mid", _seal.position + _seal.offset + _seal.region_rect.size * 0.5)
		burn.set_shader_parameter("wide", _seal.region_rect.size * 0.62)
	if clear != null:
		clear.visible = true
		_show(0)
		_seal.visible = true
	for l in g["lights"]:
		var m := _shader(LIT)
		var s := _put("lit", l[0], null if l[1] == null else float(l[1]) + 0.004, m)
		m.set_shader_parameter("many", 0 if l[1] == null else -1)
		m.set_shader_parameter("from", foot - Vector2(0, 1.8))
		_lights.append({"node": s, "mat": m, "at": l[0], "ground": l[1] == null})
	_mist = Polygon2D.new()
	var half := float(g["half"])
	var box := PackedVector2Array()
	for c in [Vector2(-half - 1.4, -0.1), Vector2(half + 1.4, -0.1), Vector2(half + 1.4, 2.7), Vector2(-half - 1.4, 2.7)]:
		box.append(Iso.to_screen(foot.x + c.x, foot.y + c.y))
	_mist.polygon = box
	_mist.material = _shader(MIST)
	_mist.material.set_shader_parameter("from", foot)
	_mist.material.set_shader_parameter("half_wide", half)
	_mist.material.set_shader_parameter("wall", float(g["y"]) - foot.y + 0.1)
	_mist.visible = false
	place._flat.add_child(_mist)
	_all.append(_mist)
	# (on the layer of the screen its place is on: holds.gd _in_hall)
	for n in _all:
		n.visibility_layer = place._flat.visibility_layer
	place.door_lights.append(self)


func _exit_tree() -> void:
	if place != null and is_instance_valid(place):
		place.door_lights.erase(self)


func _show(k: int) -> void:
	if k == _shown:
		return
	for i in _steps.size():
		for s in _steps[i]:
			if s != null:
				s.visible = i == k
	_shown = k


## THE RUNES GIVEN: it opens. `at_once`: it has long been open.
func opens(at_once := false) -> void:
	if open:
		return
	open = true
	t = 60.0 if at_once else 0.0
	_take_altar(not at_once)
	_show(0)
	if _seal != null:
		_seal.visible = not at_once
	_step(0.0)


func stands_open() -> bool:
	return open and t >= IN


## The painted door and its altar taken out of the place; the altar's own picture burns with the seal.
func _take_altar(burns: bool) -> void:
	var n := int(g["n"])
	var key := "hold%d" % n if place._movers.has("hold%d" % n) else "hold%d0" % n
	var deep := (float(g["altar"]["x"]) + float(g["altar"]["y"])) * Iso.HH
	var mid := Iso.to_screen(float(g["altar"]["x"]), float(g["altar"]["y"]))
	var gone: Array = place._movers[key]["steps"][0].duplicate() if place._movers.has(key) else []
	# (none of its steps drawn any more: the leaves are this one's)
	place._show(key, -2)
	if g["fix"] != null:
		# (the Hollow Wood's altar is painted into the wood itself)
		for s in place._own:
			if s is Sprite2D and absf(s.position.y - deep) < 0.02 and absf(s.position.x + s.offset.x + s.region_rect.size.x * 0.5 - mid.x) < 70.0:
				gone.append(s)
				s.visible = false
				place._own.erase.call_deferred(s)
				s.queue_free.call_deferred()
		var f := _put("num", g["fix"], null, place._ground_mat)
		if f != null:
			f.visible = true
			f.visibility_layer = place._flat.visibility_layer
			place._flat.move_child(f, 0)
	if not burns:
		return
	# (the quarry's and the fen's are baked in one picture with the door: its part of it)
	var alone: bool = gone.any(func(s): return absf(s.position.y - deep) < 0.02)
	for s in gone:
		var part: Rect2 = s.region_rect
		var off: Vector2 = s.position + s.offset
		if not alone:
			var here := Rect2(off, part.size).intersection(Rect2(mid - Vector2(56, 34), Vector2(108, 64)))
			if not here.has_area():
				continue
			part = Rect2(part.position + here.position - off, here.size)
			off = here.position
		elif absf(s.position.y - deep) > 0.02:
			continue
		var m := _shader(BURNS)
		m.set_shader_parameter("numbers", 1)
		m.set_shader_parameter("tones", place._tones)
		m.set_shader_parameter("mid", mid - Vector2(0, 16))
		m.set_shader_parameter("wide", Vector2(48, 32))
		var c := Sprite2D.new()
		c.texture = s.texture
		c.centered = false
		c.region_enabled = true
		c.region_rect = part
		c.position = Vector2(0, deep)
		c.offset = off - c.position
		c.material = m
		c.visibility_layer = place._flat.visibility_layer
		place.stands.add_child(c)
		_altar.append(c)
		_all.append(c)


func _once(what: String) -> bool:
	if _done.has(what):
		return false
	_done[what] = true
	return true


func _process(dt: float) -> void:
	if open:
		_step(dt)


## How far open the leaves are at `s` seconds of their swing, 0 to 1: slow to start, then their own weight, a small rebound from the wall.
static func swing(s: float) -> float:
	var u := clampf(s / SWUNG, 0.0, 1.0)
	if u < 0.86:
		var v := u / 0.86
		return v * v * (2.2 - 1.2 * v)
	return 1.0 - 0.05 * sin((u - 0.86) / 0.14 * PI)


func _step(dt: float) -> void:
	var fresh := t < 30.0
	t += dt
	_breath += dt
	var hero = main.hero
	var foot := Vector2(float(g["x"]), float(g["leaf"]))
	if fresh:
		var burnt := clampf(t / BURN, 0.0, 1.0)
		if _seal != null and _seal.visible:
			_seal.material.set_shader_parameter("k", burnt)
			_seal.visible = burnt < 1.0
		for s in _altar:
			s.material.set_shader_parameter("k", burnt)
			if burnt >= 1.0:
				_all.erase(s)
				s.queue_free()
		if burnt >= 1.0:
			_altar = []
		if t >= LINE and _once("line"):
			hero.kick(2.0)
		if t >= SWING and _once("swing"):
			main.sfx.play("hold_door")
			_dust(10, 60.0)
		if t >= SWING + SWUNG * 0.86 and _once("home"):
			hero.kick(4.0)
			_dust(16, 100.0)
	var far := swing(t - SWING)
	if t < SWING:
		_show(1 if t >= LINE else 0)
	else:
		var best := 1
		for i in range(2, ANGLES.size()):
			if absf(ANGLES[i] - far * 87.0) < absf(ANGLES[best] - far * 87.0):
				best = i
		_show(best)
	# (what one is not near is not reckoned; in its hall the whole place is put away: holds.gd)
	var near: bool = hero != null and is_instance_valid(hero) and hero.world.distance_squared_to(foot) < 900.0
	var gap := 0.0 if t < LINE else maxf(0.045, (1.0 - cos(deg_to_rad(far * 87.0))) * 1.12)
	for l in _lights:
		l["node"].visible = near and gap > 0.0 and not place.rests
	_mist.visible = near and t > SWING + 0.7 and not place.rests
	if not near:
		return
	var folk := PackedVector4Array()
	for m in _who():
		folk.append(Vector4(m.world.x, m.world.y, 0.34 if m.get("boss") == true else 0.24, 0.0))
	for l in _lights:
		var m: ShaderMaterial = l["mat"]
		m.set_shader_parameter("gap", gap)
		m.set_shader_parameter("strong", 1.0 + 0.055 * sin(_breath * 1.35) + 0.02 * sin(_breath * 3.7))
		if l["ground"]:
			m.set_shader_parameter("reach", 1.8 + (t - LINE) * 16.0 if t < SWING else 30.0)
			m.set_shader_parameter("many", folk.size())
			var eight := folk.duplicate()
			eight.resize(8)
			m.set_shader_parameter("folk", eight)
	_mist.material.set_shader_parameter("there", clampf((t - SWING - 0.7) / 2.2, 0.0, 1.0))
	_mist.material.set_shader_parameter("clock", fposmod(_breath, 3000.0))


func _dust(n: int, fast: float) -> void:
	for e in [-1.0, 1.0]:
		for z in [6.0, 62.0]:
			place._burst(Iso.to_screen(float(g["x"]) + e * float(g["half"]), float(g["leaf"]) + 0.2) - Vector2(0, z), n / 2, fast)


## Who stands before it, the nearest eight at the most: he, and whoever lives.
func _who() -> Array:
	var out: Array = []
	var foot := Vector2(float(g["x"]), float(g["leaf"]))
	if main.hero != null and main.hero.alive and _before(main.hero.world - foot):
		out.append(main.hero)
	if main._monsters != null:
		for m in main._monsters.list:
			if out.size() >= 8:
				break
			if is_instance_valid(m) and not m.dead and m.visible and _before(m.world - foot):
				out.append(m)
	return out


static func _before(d: Vector2) -> bool:
	return d.y > 0.0 and d.y < 7.5 and absf(d.x) < 1.6 + d.y


## How much of its light falls on one who stands at `w`, 0 to 1 (solid_place.gd _light_one).
func on(w: Vector2) -> float:
	if not open or t < LINE or not _before(w - Vector2(float(g["x"]), float(g["leaf"]))):
		return 0.0
	var gap := maxf(0.045, (1.0 - cos(deg_to_rad(swing(t - SWING) * 87.0))) * 1.12)
	var p := Iso.to_screen(w.x, w.y)
	var k := 0.0
	for l in _lights:
		if not l["ground"]:
			continue
		for o in [Vector2.ZERO, Vector2(-7, 0), Vector2(7, 0), Vector2(0, 5)]:
			var q: Vector2 = p + o - Vector2(l["at"][4], l["at"][5])
			if q.x < 0.0 or q.y < 0.0 or q.x >= float(l["at"][2]) or q.y >= float(l["at"][3]):
				continue
			var c: Color = _pic["lit"].get_pixel(int(l["at"][0] + q.x), int(l["at"][1] + q.y))
			if c.g > 0.01 and c.b <= gap:
				k += c.g * 0.25
	return k


## Its name over it: {at (tiles), lift (game pixels), up (0 to 1)}, or empty (exit_names.gd draws it).
func label() -> Dictionary:
	if not open or t < SWING or main.hero == null:
		return {}
	var at := Vector2(float(g["x"]), float(g["y"]))
	if main.hero.world.distance_to(at) > NAMED:
		return {}
	return {"at": at, "text": "STRONGHOLD", "lift": 56.0, "color": PINK, "up": clampf((t - SWING) / 0.4, 0.0, 1.0)}
