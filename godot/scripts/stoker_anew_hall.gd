## WHAT LIES OVER AND UNDER THE STOKER'S FIGHT (STOKER_ANEW), its layers: made as his fight first lays something, kept with perils.gd's own node.
##   FLOOR   what is on the stones (his warnings, scorch, his light with its long shadows), cut off where the hall's floor ends, to the dot
##   FIRE    THE BLOWOUT's jet, standing among the figures
##   OVER    smoke, dust and bricks; and over the dark, sparks
##   THE DARK  the hall's light is his doors: shut, it falls dark; open, everything is lit from his belly
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/stoker_anew_fx.gd")
const Great := preload("res://scripts/great_furnace.gd")
## (IN THE GREAT FURNACE the dark is the hall's own, in its table of colours, so that the coals burn on through it: furnace_anew.gd; so much of the veil is left)
const THIN := 0.22

## (never darker than this; his doors shut and running, and as he goes about)
const DARK := {"shut": 0.58, "walks": 0.34}
const OCCLUDERS := 10
const SPOTS := 20

var c  # perils.gd
var m = null
var mask: ImageTexture = null
var _mask_of = null
var floor_l: Node2D
var light: Node2D
var over: Node2D
var glow: Node2D
## (his bars' light on the floor, stoker_anew_fx.gd Gleam: cut off where the floor ends, as all of it)
var bars: ShaderMaterial
var veil: Node2D
var jet: Array = []
var props: Array = []  # [p, sprite]
var _posts: Array = []
var _dark := 0.0
var _open := 0.0
var _heat := 0.6

const GRID := """
uniform sampler2D mask : filter_nearest, repeat_disable;
varying vec2 px;
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
bool on_floor(vec2 w) { ivec2 g = ivec2(floor(w)), s = textureSize(mask, 0); return g.x >= 0 && g.y >= 0 && g.x < s.x && g.y < s.y && texelFetch(mask, g, 0).r > 0.5; }
"""
const NOISE := """
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
"""
const FLOOR := "shader_type canvas_item;" + GRID + """
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() { if (!on_floor(tile(px))) { discard; } COLOR = texture(TEXTURE, UV) * COLOR; }
"""
## HIS LIGHT: from his belly `o` the way `f`, as far as `far`; what stands in it throws its shadow away from him, longer the farther.
const LIGHT := "shader_type canvas_item; render_mode blend_add;" + GRID + NOISE + """
uniform vec2 o;
uniform vec2 f;
uniform float power = 0.0;
uniform float wide = 0.95;
uniform float far = 11.0;
uniform vec3 occ[10];
uniform int occ_n = 0;
uniform vec4 room = vec4(-1e5, -1e5, 1e5, 1e5);
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 w = tile(floor(px / 2.0) * 2.0 + 1.0);
	if (!on_floor(w) || w.x < room.x || w.y < room.y || w.x > room.z || w.y > room.w) { discard; }
	vec2 v = w - o;
	float d = length(v), n = n2(w * 4.0) * 0.6 + n2(w * 11.0) * 0.4;
	float a = acos(clamp(dot(v / max(d, 0.01), f), -1.0, 1.0));
	float e = (1.0 - smoothstep(wide * 0.72, wide * 1.25, a + (n - 0.5) * 0.12)) * clamp(1.12 - d / far, 0.0, 1.0);
	e = max(e, 0.55 * (1.0 - smoothstep(0.5, 1.7, d)));
	float sh = 0.0;
	for (int i = 0; i < occ_n; i++) {
		vec2 q = occ[i].xy - o;
		float l = length(q), al = dot(v, q / l), pe = abs(v.x * q.y - v.y * q.x) / l;
		if (al > l && l > 0.4) { float r = occ[i].z * al / l; sh = max(sh, 1.0 - smoothstep(r * 0.82, r * 1.05 + 0.03 * (al - l), pe)); }
	}
	e = (e * power + (n - 0.5) * 0.14 * power) * (1.0 - 0.94 * sh);
	int k = int(floor(e * 4.6));
	if (k < 1) { discard; }
	vec3 C = k > 3 ? vec3(1.0, 0.69, 0.36) : k > 2 ? vec3(0.93, 0.41, 0.15) : k > 1 ? vec3(0.62, 0.21, 0.1) : vec3(0.34, 0.09, 0.09);
	COLOR = vec4(C, k > 3 ? 0.5 : k > 2 ? 0.46 : 0.44);
}
"""
const VEIL := "shader_type canvas_item;" + """
varying vec2 px;
uniform float dark = 0.0;
uniform vec4 spots[20];
uniform int spot_n = 0;
uniform vec4 lane = vec4(0.0);
uniform float lane_k = 0.0;
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float a = dark;
	for (int i = 0; i < spot_n; i++) {
		vec2 q = (px - spots[i].xy) / vec2(spots[i].z, spots[i].z * 0.66);
		a *= 1.0 - spots[i].w * (1.0 - smoothstep(0.25, 1.0, length(q)));
	}
	if (lane_k > 0.0) {
		vec2 b = lane.zw - lane.xy, q = px - lane.xy;
		float u = clamp(dot(q, b) / max(1.0, dot(b, b)), 0.0, 1.0);
		a *= 1.0 - lane_k * (1.0 - smoothstep(16.0, 64.0, length((q - b * u) * vec2(0.8, 1.2))));
	}
	COLOR = vec4(0.03, 0.02, 0.075, a);
}
"""
## THE JET: a rolling, torn body of fire along its own way on the screen; `s` how far along it, tiles; one slice of it, so that what stands in it stands in it.
const JET := "shader_type canvas_item;" + NOISE + """
varying vec2 px;
uniform vec2 mouth;
uniform vec2 e;
uniform float far = 5.0;
uniform float s0;
uniform float s1;
uniform float t;
uniform float k = 1.0;
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(px) + 0.5 - mouth;
	float L = length(e), s = dot(q, e) / (L * L), across = (e.x * q.y - e.y * q.x) / L;
	if (s < s0 || s >= s1) { discard; }
	float R = (15.0 + 34.0 * pow(clamp(s / 2.2, 0.0, 1.0), 0.7) + 2.5 * s) * k, x = across / R, run = s * 2.1 - t * 15.0;
	// (it billows: great rolls of it coming along the way it goes, small ones on them, and rags off its edges)
	float n = n2(vec2(run * 0.9, x * 1.6 + 3.0)) * 0.5 + n2(vec2(run * 2.3, x * 3.6 - t * 3.0)) * 0.32 + n2(vec2(run * 5.5, x * 8.0)) * 0.18;
	float edge = 1.0 - abs(x) * (1.0 + 0.1 * s), tip = clamp((far + 0.35 - s) / 1.3, 0.0, 1.0);
	float v = edge * 0.95 + (n - 0.52) * (1.15 + 0.12 * s) - (1.0 - tip) * 0.95 + 0.12 * (1.0 - clamp(s, 0.0, 1.0));
	if (v < 0.1) { discard; }
	v = v * 1.25 - 0.045 * s + (across < 0.0 ? 0.06 : -0.05);
	vec3 C = v > 0.98 ? vec3(1.0, 0.984, 0.894) : v > 0.8 ? vec3(1.0, 0.878, 0.486) : v > 0.6 ? vec3(1.0, 0.698, 0.212) : v > 0.42 ? vec3(0.984, 0.478, 0.11) : v > 0.27 ? vec3(0.824, 0.235, 0.086) : v > 0.17 ? vec3(0.549, 0.102, 0.102) : vec3(0.29, 0.047, 0.11);
	COLOR = vec4(C, 1.0);
}
"""
static var _sh := {}


static func _mat(code: String) -> ShaderMaterial:
	if not _sh.has(code):
		_sh[code] = Shader.new()
		_sh[code].code = code
	var M := ShaderMaterial.new()
	M.shader = _sh[code]
	return M


class Layer extends Node2D:
	var how: Callable
	func _process(_dt: float) -> void:
		queue_redraw()
	func _draw() -> void:
		how.call(self)


func _layer(how: Callable, code: String, z: int, behind := false) -> Node2D:
	var n := Layer.new()
	n.how = how
	if code != "":
		n.material = _mat(code)
	n.z_index = z
	n.show_behind_parent = behind
	add_child(n)
	return n


## The hall of the perils `perils`, made the first time it is asked for.
static func of(perils):
	var h = perils.get_node_or_null("StokerHall")
	if h == null:
		h = load("res://scripts/stoker_anew_hall.gd").new()
		h.name = "StokerHall"
		h.c = perils
		h.show_behind_parent = true
		perils.add_child(h)
	return h


func _ready() -> void:
	Fx._ready_up()
	bars = _mat(FLOOR.replace("canvas_item;", "canvas_item; render_mode blend_add;"))
	light = _layer(_draw_light, LIGHT, 0)
	floor_l = _layer(_draw_floor, FLOOR, 0)
	over = _layer(_draw_over, "", 45)
	veil = _layer(_draw_veil, VEIL, 48)
	glow = _layer(_draw_glow, "", 52)
	_map()


func _map() -> void:
	var map = c.map
	if map == null or map == _mask_of:
		return
	_mask_of = map
	var b := PackedByteArray()
	b.resize(map.w * map.h)
	for y in map.h:
		for x in map.w:
			b[y * map.w + x] = 255 if map.open_at(x, y) else 0
	mask = ImageTexture.create_from_image(Image.create_from_data(map.w, map.h, false, Image.FORMAT_L8, b))
	for n in [light, floor_l]:
		n.material.set_shader_parameter("mask", mask)
	bars.set_shader_parameter("mask", mask)
	# (what stands in his hall, a tile of it by itself: pillars, throwing his light's shadows)
	_posts = []
	if map.arena != null and map.arena.has("room"):
		var R: Dictionary = map.arena["room"]
		var x0 := int(R["x"])
		var y0 := int(R["y"])
		var x1 := x0 + int(R["w"])
		var y1 := y0 + int(R["h"])
		for y in range(y0 + 1, y1 - 1):
			for x in range(x0 + 1, x1 - 1):
				if not map.walkable(x, y):
					var free := 0
					for q in [[1, 0], [-1, 0], [0, 1], [0, -1]]:
						free += 1 if map.walkable(x + q[0], y + q[1]) else 0
					if free >= 2:
						_posts.append(Vector3(x + 0.5, y + 0.5, 0.42))


func _process(dt: float) -> void:
	_map()
	var on: bool = m != null and is_instance_valid(m) and not m.dead and m.cine == null and m.state != "sleep" and not m.waits
	var want := 0.0
	var d := Vector2(0, 0.6)
	if on:
		d = m.h2.door(m)
		var list := str(m.h2.act["list"]) if m.h2.act != null else ""
		want = DARK["walks"]
		if list in ["start", "run", "wheel", "brake"]:
			want = DARK["shut"]
		elif list == "swell":
			want = 0.6
		want *= 1.0 - clampf(d.x * 1.4, 0.0, 1.0)
		if m.h2.fierce:
			want *= 0.85
	# (it falls dark as his doors bang; opens as fast)
	_dark = move_toward(_dark, want, dt * (7.0 if want > _dark else 5.0))
	_open = move_toward(_open, d.x if on else 0.0, dt * 9.0)
	_heat = move_toward(_heat, d.y, dt * 6.0)
	var own: bool = Great.laid and is_instance_valid(Great.look)
	if own:
		Great.look.fight_dusk(clampf(_dark / float(DARK["shut"]), 0.0, 1.0))
	veil.visible = _dark > 0.01
	light.visible = on and _open > 0.02
	var spots: Array = []
	if on:
		var f: Vector2 = m.h2.facing(m)
		var at := Iso.to_screen(m.world.x, m.world.y)
		if light.visible:
			var M: ShaderMaterial = light.material
			M.set_shader_parameter("o", m.world + f * 0.35)
			# (out of his hall, after a hero who left it: his light goes with him)
			var hall: Rect2 = m.h2.room(m)
			M.set_shader_parameter("room", Vector4(hall.position.x - 1.0, hall.position.y - 1.0, hall.end.x + 1.0, hall.end.y + 1.0) if hall.has_area() else Vector4(-1e5, -1e5, 1e5, 1e5))
			M.set_shader_parameter("f", f)
			M.set_shader_parameter("power", clampf(_open * (0.62 + 0.4 * _heat), 0.0, 1.25) * (1.0 + 0.05 * sin(Time.get_ticks_msec() * 0.023)))
			var occ: Array = []
			if c.hero != null:
				occ.append(Vector3(c.hero.world.x, c.hero.world.y, 0.24))
			for q in _posts:
				if occ.size() < OCCLUDERS and Vector2(q.x, q.y).distance_to(m.world) < 10.0:
					occ.append(q)
			M.set_shader_parameter("occ_n", occ.size())
			while occ.size() < OCCLUDERS:
				occ.append(Vector3.ZERO)
			M.set_shader_parameter("occ", occ)
		spots.append(Vector4(at.x, at.y - 44.0, 120.0 + 190.0 * _open, 0.55 + 0.4 * _open + (0.25 if m.h2.fierce else 0.0)))
		if _open > 0.05:
			for k in [2.0, 4.5, 7.0]:
				var q := Iso.to_screen(m.world.x + f.x * k, m.world.y + f.y * k)
				spots.append(Vector4(q.x, q.y - 20.0, 150.0 + 24.0 * k, 0.85 * _open))
	if veil.visible:
		if c.hero != null:
			var h := Iso.to_screen(c.hero.world.x, c.hero.world.y)
			spots.append(Vector4(h.x, h.y - 24.0, 124.0, 0.85))
		if c.map.arena != null and c.map.arena.get("furnace") is Dictionary and c.map.arena["furnace"].has("x"):
			var F: Dictionary = c.map.arena["furnace"]
			var fq := Iso.to_screen(float(F["x"]) + float(F.get("w", 1)) / 2.0, float(F["y"]) + float(F.get("h", 1)) / 2.0)
			spots.append(Vector4(fq.x, fq.y - 30.0, 240.0, 0.6))
		var lane := Vector4.ZERO
		var lane_k := 0.0
		for p in c.list:
			if p["kind"] != "sa":
				continue
			if p["a"] == "coal" and spots.size() < SPOTS and float(p["t"]) > float(p["flight"]):
				var q2 := Iso.to_screen(p["x"], p["y"])
				spots.append(Vector4(q2.x, q2.y - 10.0, 78.0, 0.75 * Fx.live(p)))
			elif p["a"] in ["lane", "jet"] and not p.get("gone", false):
				var a0 := Iso.to_screen(p["x"], p["y"])
				var e := Vector2(p["x"], p["y"]) + (p["f"] as Vector2) * float(p.get("far", 5.0))
				var a1 := Iso.to_screen(e.x, e.y)
				lane = Vector4(a0.x, a0.y, a1.x, a1.y)
				lane_k = 0.85
		var V: ShaderMaterial = veil.material
		V.set_shader_parameter("dark", _dark * (THIN if own else 1.0))
		V.set_shader_parameter("lane", lane)
		V.set_shader_parameter("lane_k", lane_k)
		V.set_shader_parameter("spot_n", spots.size())
		while spots.size() < SPOTS:
			spots.append(Vector4.ZERO)
		V.set_shader_parameter("spots", spots.slice(0, SPOTS))
	_jet(on)
	_stand()


## (a square round him, or round the hero, for a shader to fill)
func _round(n: Node2D, at: Vector2, w: float, h: float) -> void:
	n.draw_rect(Rect2(at - Vector2(w, h) / 2.0, Vector2(w, h)), Color.WHITE)


func _draw_light(n: Node2D) -> void:
	if m != null and is_instance_valid(m):
		_round(n, Iso.to_screen(m.world.x, m.world.y), 1480.0, 760.0)


func _draw_veil(n: Node2D) -> void:
	if c.hero != null:
		_round(n, Iso.to_screen(c.hero.world.x, c.hero.world.y), 3200.0, 2000.0)


func _draw_floor(n: Node2D) -> void:
	for p in c.list:
		if p["kind"] == "sa":
			Fx.on_floor(n, c, p)


func _draw_over(n: Node2D) -> void:
	for p in c.list:
		if p["kind"] == "sa":
			Fx.over(n, c, p)


func _draw_glow(n: Node2D) -> void:
	for p in c.list:
		if p["kind"] == "sa":
			Fx.sparkle(n, c, p)


# --- WHAT STANDS AMONG THE FIGURES ---

## A picture of the sheet among the figures for the mark `p`, its `k`th.
func prop(p: Dictionary, k: int) -> Sprite2D:
	for q in props:
		if is_same(q[0], p) and q[2] == k:
			return q[1]
	var s: Sprite2D = c._film_sprite()
	s.texture = Fx._tex
	props.append([p, s, k])
	return s


func _stand() -> void:
	if c.stands == null:
		return
	for p in c.list:
		if p["kind"] == "sa":
			Fx.stand(self, c, p)
	for q in props.duplicate():
		var there := false
		for p in c.list:
			if is_same(p, q[0]):
				there = true
				break
		if not there:
			if is_instance_valid(q[1]):
				q[1].queue_free()
			props.erase(q)


const SLICES := 7
func _jet(on: bool) -> void:
	var shown: bool = on and m.h2.act != null and str(m.h2.act["list"]) == "jet"
	if not shown:
		for s in jet:
			if is_instance_valid(s):
				s.visible = false
		return
	if c.stands == null:
		return
	while jet.size() < SLICES:
		var s := Node2D.new()
		s.material = _mat(JET)
		s.draw.connect(func() -> void: s.draw_rect(s.get_meta("box", Rect2()), Color.WHITE))
		c.stands.add_child(s)
		jet.append(s)
	var f: Vector2 = m.h2.facing(m)
	var o: Vector2 = m.world + f * 0.45
	var e := Iso.to_screen(f.x, f.y) + Vector2(0, 3.2)
	var mouth := Iso.to_screen(o.x, o.y) - Vector2(0, 42)
	var far: float = float(m.h2.act["peril"].get("reach", 5.0)) - 0.45
	var t: float = m.h2.act["lt"]
	for k in SLICES:
		var s: Node2D = jet[k]
		if not is_instance_valid(s):
			continue
		var a := (far + 0.5) * k / SLICES
		var b := (far + 0.5) * (k + 1) / SLICES
		var at := Iso.to_screen(o.x + f.x * (a + b) / 2.0, o.y + f.y * (a + b) / 2.0)
		s.visible = true
		s.position = Vector2(at.x, at.y + 1.0)
		var mid := mouth + e * (a + b) / 2.0
		s.set_meta("box", Rect2(mid - s.position - Vector2(130, 130), Vector2(260, 260)))
		var M: ShaderMaterial = s.material
		M.set_shader_parameter("mouth", mouth)
		M.set_shader_parameter("e", e)
		M.set_shader_parameter("far", far)
		M.set_shader_parameter("s0", a if k > 0 else -0.6)
		M.set_shader_parameter("s1", b if k < SLICES - 1 else 9.0)
		M.set_shader_parameter("t", t)
		M.set_shader_parameter("k", clampf(0.55 + t * 5.0, 0.0, 1.0) * (1.0 - 0.75 * smoothstep(1.48, 1.6, t)))
		s.queue_redraw()
