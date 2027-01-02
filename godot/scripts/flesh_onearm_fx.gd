## WHAT THE ONE GREAT ARM DOES TO THE FLOOR, AND HIS LIGHT ON IT (flesh_onearm.gd ONE_ARM, off): as the stills that were passed have it (tools/flesh_onearm_page.py). It decides
## nothing: flesh_onearm_rules.gd says what lands where, this draws it.
##   THE FLOOR THAT BREAKS IS THIS FLOOR: its flags (half a tile each) are cut out of the hall's own ground along its joints, each with its thickness, lifted, tipped, thrown; what lay under is dark.
##   HIS SHADE is painted with him, as it truly falls. HIS LIGHT lies on the paving flag by flag, each stone with its own step; it is what is there made lighter, no paint.
##   THE SIGN of a blow is something that happens to this floor: the shade of the arm races ahead the way the arm will go, and where it runs the flags leap out of their bed, one after the
##     other, lie loose and tremble, and light comes up in their joints: pink, and gold at the last. No line round it, no shape: its edge is single stones. Then the blow itself goes through them.
extends "res://scripts/flesh_heart_fx.gd"

var place = null
## (under the flags what is dark; then what glows there; then the flags)
var low0: Node2D
var bed: Node2D
var low: Node2D
## (those the card moves: _loosen)
var loose: Node2D
var shade_: Sprite2D
## (the shade of a blow to come, that races ahead of it)
var ahead: Sprite2D
var copy_: BackBufferCopy
var light_: Node2D
## (over the lit floor, under everybody)
var over_: Node2D
## (his fire and what else gives light: [where on the screen, how far, how strong, colour])
var lamps: Array = []
## (how much lighter the whole of the hall is while he is fought)
var day := 0.42
## (how far the hall's own light has gone down, 0 to 1: his last act)
var dusk := 0.0
var events: Array = []
## (the stones a blow will strike: [corner i, j, how far along its way 0 to 1, how much of it it feels 0 to 1, when it is struck, how many flags it is]; how far its shade has raced, how hot they are, 0 to 1; and
## how long the blow is under way, seconds)
var sign_: Array = []
var sign_run := 0.0
var sign_hot := 0.0
var sign_t := 0.0
var _n := 0

## The hall's own dots, by the place's own colours, lighter or darker (a quarter of it is as it is: a stone in the light is more than itself).
const FLAG := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
// (what shines in the joints, on the sides of a flag that has come loose: the less it covers, the more of it)
uniform vec3 hot = vec3(1.0, 0.31, 0.54);
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (n == 0) discard;
	COLOR = vec4(mix(hot, min(texelFetch(tones, ivec2(n, 0), 0).rgb * tint.rgb * 4.0, vec3(1.0)), tint.a), 1.0);
}
"""
## FLAGS THAT HAVE COME LOOSE, moved by the picture's card and not by the game: each is laid once, with what it must know of itself, and the card lifts and tips it (`_loosen`). Three kinds: the
## stones of a sign (`how` 0), stones pressed or broken out by something heavy (1).
const LOOSE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec3 hot = vec3(1.0, 0.31, 0.54);
uniform int how = 0;
uniform float now = 0.0;
// (a sign: how far its shade has run, how hot, how long the blow is under way)
uniform float run_ = 0.0;
uniform float heat = 0.0;
uniform float blow = 0.0;
// (how high they stand for it)
uniform float strong = 1.0;
// (a sign that is called off: 0 as it stood, 1 flat in its bed again)
uniform float shut = 0.0;
// (the shade that races over them: its picture, where on it and how large, where on the floor, which of its eight; how dark; the way it runs and how far it has: SHADE. It lies on the stones:
// what shines in the joints shines through it)
uniform sampler2D shade : filter_nearest;
uniform vec4 shade_part = vec4(0.0);
uniform vec2 shade_at = vec2(0.0);
uniform float shade_bit = 0.0;
uniform float shade_k = 0.0;
uniform vec4 race = vec4(0.0);
uniform float ran = 9999.0;
// (those that stand among the figures, not on the lit floor: how much lighter they are)
uniform vec3 gain_ = vec3(1.0);
// (the others: how long they last, how dark it is under them)
uniform float dur = 1.0;
uniform float dark_ = 0.5;
// (how fast they stand up, seconds, and how far beyond it the first of it goes)
uniform float rise = 0.05;
uniform float beyond = 1.3;
varying vec2 px;
varying vec3 tint;
varying float glow;
varying float all_;
varying float shape;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() {
	vec2 off = UV;
	vec2 m = VERTEX - off;
	int code = int(COLOR.r * 64.0 + 0.5);
	float wide = code > 31 ? 24.0 : 16.0;
	int role = code % 32;
	// (which flag it is, by where it lies)
	vec2 cell = floor(vec2(m.x / 32.0 + m.y / 16.0, m.y / 16.0 - m.x / 32.0) + 0.01);
	float own = h(cell * vec2(0.73, 0.29) + 0.31);
	float two = h(cell * vec2(0.19, 0.51) + 4.7);
	float up = 0.0, big = 1.0, th = 6.0, tone = 1.0, dark = 1.0, shine = 0.0, side = 0.0;
	vec2 tilt = vec2(0.0);
	bool on = true;
	if (how == 0) {
		float much = COLOR.g, past = run_ - COLOR.b, gone = blow - COLOR.a * 2.0;
		on = past > 0.0;
		if (gone > 0.0) {
			// (struck: up, over, and down)
			float u = gone / (0.26 + 0.12 * own);
			on = on && u < 1.35;
			up = (9.0 + 15.0 * two) * much * (u < 1.0 ? 4.0 * u * (1.0 - u) : 0.175 * sin((u - 1.0) * PI / 0.35));
			tilt = vec2(two - 0.5, own - 0.5) * 34.0 * much * sin(PI * min(u, 1.0));
			dark = 0.34;
			big = mix(0.94, 1.0, u / 1.35);
			th = 5.0;
		} else {
			// (the wave: up as the shade's edge reaches it, and back; later what stands shakes harder and harder. First a third of them stand up and the others hardly stir; toward the end it is most)
			float r = clamp(past / 0.06, 0.0, 1.0);
			float hop = sin(PI * clamp(past / 0.2, 0.0, 1.0)) * much;
			float gold = clamp((heat - 0.7) / 0.3, 0.0, 1.0);
			float stands = smoothstep(0.56 - 0.4 * heat, 0.88 - 0.34 * heat, own) * much * r;
			float k = stands * (0.4 + 0.6 * heat);
			float a = two * TAU;
			tilt = vec2(cos(a), sin(a)) * (7.5 * k + 7.0 * hop * (0.4 + own)) + vec2(two - 0.5, own - 0.5) * 2.4 * r * much;
			tilt += vec2(sin(now * 49.0 + two * 30.0), cos(now * 53.0 + own * 30.0)) * 2.2 * heat * heat * (0.25 + stands);
			up = max(0.0, 11.0 * hop * (0.3 + 0.7 * own) + 7.0 * k + (0.7 + 1.6 * heat) * heat * abs(sin(now * 41.0 + own * 40.0)) * much);
			up *= strong;
			tilt *= strong;
			// (it wells up here and there)
			float well = 0.4 + 0.6 * h(floor(cell / 3.0) + 0.37);
			shine = clamp((0.35 + 0.8 * heat + 0.5 * gold) * well + 0.5 * hop, 0.0, 1.0) * clamp(stands * 1.8 + hop + 0.3 * gold, 0.0, 1.0) * r;
			dark = 0.3;
			tone = mix(1.0, 0.94, r * much);
			big = 1.0 - 0.09 * r * much;
			th = 3.0;
			if (shut > 0.0) {
				float open = 1.0 - shut;
				up *= open;
				tilt *= open;
				shine *= open;
				th *= open;
				dark = mix(dark, 1.0, shut * shut);
				tone = mix(tone, 1.0, shut);
				big = mix(big, 1.0, shut);
			}
			side = 0.72 * shine;
		}
	} else {
		float u = now - rise * own;
		float k = clamp(u / rise, 0.0, 1.0) * (1.0 + beyond * max(0.0, 1.0 - u / (4.0 * rise))) * smoothstep(0.0, 0.3, dur - now);
		on = k > 0.02;
		up = COLOR.g * 64.0 * k;
		tilt = (COLOR.ba - 0.5) * 64.0 * k;
		dark = mix(1.0, role == 11 ? COLOR.g : dark_, min(1.0, k));
		shine = min(1.0, k);
	}
	vec2 s = VERTEX, from = VERTEX;
	bool top = abs(off.x) < 9.0 && off.y < 0.0;
	tint = vec3(tone);
	glow = 0.0;
	all_ = 1.0;
	shape = 0.0;
	if (role == 0 || role == 11) {
		tint = vec3(dark, dark * 0.92, dark * 1.05);
	} else if (role == 1) {
		shape = 1.0;
		all_ = shine;
		on = on && shine > 0.02;
	} else if (role == 12) {
		shape = 2.0;
		all_ = 0.5 * shine;
	} else {
		s = m + off * big - vec2(0.0, up + tilt.x * off.x / wide + tilt.y * off.y / (wide * 0.5));
		float bright = clamp(1.04 + 0.014 * (tilt.y - tilt.x), 0.75, 1.5);
		if (role == 2 || role == 3) {
			tint *= vec3(0.62, 0.6, 0.7);
			glow = side;
		} else if (role == 4 || role == 5) {
			tint *= vec3(0.36, 0.35, 0.44);
			glow = side * 0.8;
		} else {
			tint *= role == 6 ? bright : 1.75 * bright;
		}
		if (role == 3 || role == 5) { s.y += th; from.y -= 3.0; }
		if (role == 8) { s.y += 1.4; from += top ? vec2(0.0, 2.0) : vec2(1.0, 1.0); }
		if (role == 10) { s.y += 1.4; from += top ? vec2(0.0, 2.0) : vec2(-1.0, 1.0); }
		s = floor(s + 0.5);
	}
	VERTEX = on ? s : m;
	px = VERTEX;
	UV = clamp(from - floor(m / 512.0) * 512.0, vec2(0.5), vec2(511.5)) * TEXTURE_PIXEL_SIZE;
}
void fragment() {
	if (shape > 0.5) {
		COLOR = vec4(shape > 1.5 ? vec3(0.0) : hot, all_);
	} else {
		int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
		if (n == 0) discard;
		vec3 c = min(texelFetch(tones, ivec2(n, 0), 0).rgb * tint * gain_, vec3(1.0));
		vec2 l = floor(px - shade_at);
		if (shade_k > 0.0 && l.x >= 0.0 && l.y >= 0.0 && l.x < shade_part.z && l.y < shade_part.w && dot(px - race.xy, race.zw) <= ran) {
			int b = int(texelFetch(shade, ivec2(shade_part.xy + l), 0).r * 255.0 + 0.5);
			if (((b >> int(shade_bit + 0.5)) & 1) == 1) c *= mix(vec3(1.0), vec3(0.42, 0.40, 0.50), shade_k);
		}
		COLOR = vec4(mix(c, hot, glow), 1.0);
	}
}
"""
const SHADE := """
shader_type canvas_item;
render_mode blend_mul, unshaded;
uniform float bit = 0.0;
uniform vec3 to = vec3(0.46, 0.46, 0.50);
uniform float k = 1.0;
// (a sign: only so far as it has raced: its way on the screen, from where, how far)
uniform vec4 race = vec4(0.0);
uniform float ran = 9999.0;
varying vec2 px;
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (((n >> int(bit + 0.5)) & 1) == 0) discard;
	if (dot(px - race.xy, race.zw) > ran) discard;
	COLOR = vec4(mix(vec3(1.0), to, k), 1.0);
}
"""
## The light: what is drawn of the floor so far is read once and made lighter, flag by flag (tools/flesh_onearm_page.py `light`, `done`).
const LIGHT := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec4 at[14];
uniform vec4 col[14];
uniform int n = 0;
uniform vec3 day = vec3(0.0);
// (the hall's own light goes down, and it is violet)
uniform float dusk = 0.0;
varying vec2 px;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px);
	vec2 f = floor(vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0));
	vec2 mid = vec2((f.x - f.y) * 16.0, (f.x + f.y + 1.0) * 8.0);
	float own = 0.1 * (h(f + 5.0) - 0.5) + 0.04 * (h(floor(p / vec2(2.0, 1.0))) - 0.5);
	float grid = 0.3 * (mod(p.x + p.y, 2.0) - 0.5);
	vec3 g = day;
	for (int i = 0; i < n; i++) {
		vec2 r = vec2(at[i].z, at[i].z * 0.5);
		float d = 0.45 * length((p - at[i].xy) / r) + 0.55 * length((mid - at[i].xy) / r) + own;
		if (d < 1.04) g += col[i].rgb * at[i].w * clamp(ceil(pow(1.04 - d, 1.35) * 7.0 - 0.3 + grid), 0.0, 7.0) / 7.0;
	}
	vec3 c = texture(floor_seen, SCREEN_UV).rgb * mix(vec3(1.0), vec3(0.5, 0.45, 0.72), dusk);
	c = c * (1.0 + g) + g * 0.055;
	COLOR = vec4(mix(c, 0.588 + 0.353 * (1.0 - exp(-(c - 0.588) / 0.431)), step(vec3(0.588), c)), 1.0);
}
"""


func _init(p) -> void:
	super(p)
	low0 = Node2D.new()
	bed = Node2D.new()
	bed.draw.connect(_draw_bed)
	low = Node2D.new()
	for n in [low0, bed, low]:
		if n != bed:
			n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			n.material = _mat(FLAG)
		add_child(n)
	loose = Node2D.new()
	shade_ = Sprite2D.new()
	ahead = Sprite2D.new()
	for s in [ahead, shade_]:
		s.centered = false
		s.region_enabled = true
		s.visible = false
		s.material = _mat(SHADE)
	# (the shade to come lies under the flags that are loose already, and they know of it themselves: LOOSE)
	for n in [ahead, loose, shade_]:
		add_child(n)
	copy_ = BackBufferCopy.new()
	copy_.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	add_child(copy_)
	flesh_tones = ["2b1030", "57304a", "8d5a66", "c48f84", "e9bfa6", "fde2c8", "fff0dc"]
	flesh_under = ["1c0a22", "1c0a22", "2e1232", "2e1232", "431d3e", "431d3e"]
	light_ = Node2D.new()
	light_.material = _mat(LIGHT)
	light_.draw.connect(func() -> void:
		var c: Vector2 = (get_viewport().get_canvas_transform().affine_inverse() * (get_viewport_rect().size * 0.5)).round()
		light_.draw_rect(Rect2(c - Vector2(760, 420), Vector2(1520, 840)), Color.WHITE))
	add_child(light_)
	over_ = Node2D.new()
	over_.draw.connect(_draw_sparks)
	add_child(over_)


## (each shader made once, shared by all that use it)
static var _made := {}

static func _mat(code: String) -> ShaderMaterial:
	if not _made.has(code):
		_made[code] = Shader.new()
		_made[code].code = code
	var m := ShaderMaterial.new()
	m.shader = _made[code]
	return m


func begin(dt: float) -> void:
	super(dt)
	lamps.clear()
	under.clear()
	_n = 0


func end(dt: float) -> void:
	for e in events:
		e["t"] += dt
		if e["t"] >= 0.0:
			call("_show_" + str(e["k"]), e)
	for e in events:
		if e["t"] >= e["dur"] and e.has("n") and is_instance_valid(e["n"]):
			e["n"].queue_free()
	events = events.filter(func(e): return e["t"] < e["dur"])
	_sink(dt)
	_lay_low()
	bed.queue_redraw()
	over_.queue_redraw()
	super(dt)


## (his light in the first two acts; the heart's in the last is flesh_heart_fx.gd's)
func _light_up() -> void:
	if net != null:
		super()
		return
	if glow != null:
		glow.visible = false
	var A: Array = []
	var C: Array = []
	# (only those that reach into the picture)
	var see: Rect2 = get_viewport().get_canvas_transform().affine_inverse() * get_viewport_rect()
	for l in lamps:
		if A.size() < 14 and see.intersects(Rect2(l[0] - Vector2(l[1], l[1] * 0.5) * 1.04, Vector2(l[1] * 2.0, l[1]) * 1.04)):
			A.append(Vector4(l[0].x, l[0].y, l[1], l[2]))
			C.append(Vector4(l[3].r, l[3].g, l[3].b, 1.0))
	var n := A.size()
	while A.size() < 14:
		A.append(Vector4(0, 0, 1, 0))
		C.append(Vector4.ZERO)
	light_.material.set_shader_parameter("at", A)
	light_.material.set_shader_parameter("col", C)
	light_.material.set_shader_parameter("n", n)
	light_.material.set_shader_parameter("day", Vector3(1.0, 0.97, 1.0) * day)
	light_.material.set_shader_parameter("dusk", dusk)
	light_.queue_redraw()


## A light on the floor: where on the screen, how far, how strong, what colour.
func lamp(at: Vector2, r: float, k: float, col: Color) -> void:
	if k > 0.01:
		lamps.append([at, r, k, col])


## HIS OWN FIRE, from the skull on his staff: ember near it, rose and violet farther out.
func skull_light(at: Vector2, k: float, r := 1.0) -> void:
	# (and where he stands the whole floor is lighter, in no colour of its own: wide, and no brighter in its middle for it)
	lamp(at, 725.0 * r, 0.62, Color8(235, 222, 255))
	lamp(at, 365.0 * r, 0.8 * k, Color8(186, 88, 156))
	lamp(at, 185.0 * r, 0.95 * k, Color8(244, 92, 104))
	lamp(at, 104.0 * r, k, Color8(255, 128, 74))


## How much lighter what is at `p` on the screen is for it.
func gain(p: Vector2) -> Color:
	var g := Color(day, day, day)
	for l in lamps:
		var d: float = ((p - l[0]) / Vector2(l[1], l[1] * 0.5)).length()
		if d < 1.0:
			var q: float = pow(1.0 - d, 1.35) * l[2]
			g += Color(l[3].r * q, l[3].g * q, l[3].b * q)
	return g


## HIS SHADE: `row` of its table: [x, y, w, h, ax, ay, bit]; `at` his floor point on the screen.
func shade_of(tex: Texture2D, row: Array, at: Vector2, k := 1.0, s: Sprite2D = shade_) -> void:
	s.visible = tex != null and k > 0.01
	if not s.visible:
		return
	s.texture = tex
	s.region_rect = Rect2(row[0], row[1], row[2], row[3])
	s.position = at
	s.offset = -Vector2(row[4], row[5])
	s.material.set_shader_parameter("bit", float(row[6]))
	s.material.set_shader_parameter("k", k)


## (the same shade on the flags that have come loose under it)
func shade_on_flags(tex: Texture2D, row: Array, at: Vector2, k: float, race: Vector4, ran: float) -> void:
	if _sign == null or not is_instance_valid(_sign):
		return
	var m: ShaderMaterial = _sign.material
	m.set_shader_parameter("shade_k", k if tex != null else 0.0)
	if tex == null:
		return
	m.set_shader_parameter("shade", tex)
	m.set_shader_parameter("shade_part", Vector4(row[0], row[1], row[2], row[3]))
	m.set_shader_parameter("shade_at", at - Vector2(row[4], row[5]))
	m.set_shader_parameter("shade_bit", float(row[6]))
	m.set_shader_parameter("race", race)
	m.set_shader_parameter("ran", ran)


# --- THE FLAGS OF THIS FLOOR ----------------------------------------------------------------------------------------------------------------------------------------

## The corner (i, j) of the paving, on the screen: half a tile to a flag.
static func corner(i: float, j: float) -> Vector2:
	return Vector2((i - j) * 16.0, (i + j) * 8.0)


static func flag_at(w: Vector2) -> Vector2i:
	return Vector2i(floori(w.x * 2.0), floori(w.y * 2.0))


## (gathered by the block of ground they are cut from: each block a picture of its own)
var _heap := {}

func _quad(P: Array, S: Array, tint: Color) -> void:
	if place == null:
		return
	var mid: Vector2 = (S[0] + S[2]) / 2.0
	var k := Vector2i((mid / 512.0).floor())
	if not _heap.has(k):
		var b = place._blocks.get(k)
		var tex: Texture2D = b["node"].texture if b != null and b["node"] != null and is_instance_valid(b["node"]) else null
		_heap[k] = {"tex": tex, "p": PackedVector2Array(), "c": PackedColorArray(), "u": PackedVector2Array(), "i": PackedInt32Array(), "s": tex.get_size() if tex != null else Vector2.ONE}
	var h: Dictionary = _heap[k]
	if h["tex"] == null:
		return
	var n: int = h["p"].size()
	var col := Color(tint.r / 4.0, tint.g / 4.0, tint.b / 4.0, tint.a)
	for q in 4:
		h["p"].append((P[q] as Vector2).round())
		h["u"].append(((S[q] as Vector2) - Vector2(k) * 512.0).clamp(Vector2(0.5, 0.5), Vector2(511.5, 511.5)) / h["s"])
		h["c"].append(col)
	h["i"].append_array([n, n + 1, n + 2, n, n + 2, n + 3])


## ONE FLAG (or `size` of them) lifted by `up` dots and tipped (`tilt`: how much its right end, its near end is higher), its thickness under it. `lit`: the light on it, where it is not under
## the floor's own (what flies, what stands before him).
func lift(c: Vector2i, size: Vector2i, up: float, tilt := Vector2.ZERO, shift := Vector2.ZERO, tone := 1.0, lit := Color.BLACK, off := Vector2.ZERO, th := 6.0, big := 1.0, glow := 0.0) -> void:
	var S: Array = [corner(c.x, c.y), corner(c.x + size.x, c.y), corner(c.x + size.x, c.y + size.y), corner(c.x, c.y + size.y)]
	var mid: Vector2 = (S[0] + S[2]) / 2.0
	var wide: float = (S[1].x - S[3].x) / 2.0
	var high: float = (S[2].y - S[0].y) / 2.0
	var P: Array = []
	for s in S:
		P.append(mid + (s - mid) * big + off + shift - Vector2(0.0, up + tilt.x * (s.x - mid.x) / wide + tilt.y * (s.y - mid.y) / high))
	var g := Color((1.0 + lit.r) * tone, (1.0 + lit.g) * tone, (1.0 + lit.b) * tone)
	var d := Vector2(0, th)
	# (its two near sides, the face, and a thin line of light along its far edges)
	_quad([P[3], P[2], P[2] + d, P[3] + d], [S[3], S[2], S[2] - Vector2(0, 3), S[3] + Vector2(0, -3)], Color(g.r * 0.62, g.g * 0.6, g.b * 0.7, 1.0 - glow))
	_quad([P[2], P[1], P[1] + d, P[2] + d], [S[2], S[1], S[1] - Vector2(0, 3), S[2] - Vector2(0, 3)], Color(g.r * 0.36, g.g * 0.35, g.b * 0.44, 1.0 - glow * 0.8))
	var bright := clampf(1.04 + 0.014 * (tilt.y - tilt.x), 0.75, 1.5)
	_quad(P, S, Color(g.r * bright, g.g * bright, g.b * bright))
	var e := 1.75 * bright
	_quad([P[3], P[0], P[0] + Vector2(0, 1.4), P[3] + Vector2(0, 1.4)], [S[3], S[0], S[0] + Vector2(0, 2), S[3] + Vector2(1, 1)], Color(g.r * e, g.g * e, g.b * e))
	_quad([P[0], P[1], P[1] + Vector2(0, 1.4), P[0] + Vector2(0, 1.4)], [S[0], S[1], S[1] + Vector2(-1, 1), S[0] + Vector2(0, 2)], Color(g.r * e, g.g * e, g.b * e))


## Where a flag was: what is under it.
func hollow(c: Vector2i, size := Vector2i.ONE, k := 0.5) -> void:
	var S: Array = [corner(c.x, c.y), corner(c.x + size.x, c.y), corner(c.x + size.x, c.y + size.y), corner(c.x, c.y + size.y)]
	_quad(S, S, Color(k, k * 0.92, k * 1.05))


func _lay(ci: RID) -> void:
	for h in _heap.values():
		if h["tex"] != null and not h["i"].is_empty():
			RenderingServer.canvas_item_add_triangle_array(ci, h["i"], h["p"], h["c"], h["u"], PackedInt32Array(), PackedFloat32Array(), h["tex"].get_rid())
	_heap.clear()


## THE FLAGS `L` ([corner, how many flags, a, b, c]: what the card is told of each) LAID ONCE, for the card to move: under all of them what is dark, then what glows, then they themselves from the
## far wall to the near. `holes`: flags gone into the ground ([corner, how dark, 0 to 1 where it is broken]). The node it hangs on is given back; who asked for it tells it the time and frees it.
func _loosen(L: Array, how: int, holes: Array = []) -> Node2D:
	var n := Node2D.new()
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	n.material = _mat(LOOSE)
	n.material.set_shader_parameter("how", how)
	n.material.set_shader_parameter("tones", place._tones if place != null else null)
	loose.add_child(n)
	if place == null:
		return n
	L.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)
	var H := {}
	for part in 3:
		for q in (holes if part == 0 else []):
			var S := _corners(q[0], Vector2i.ONE)
			_four(H, S, [S[0], S[1], S[2], S[3]], 11, 11, Color(0.0, q[1], 0.5, 0.5), false)
			# (broken across, one half deeper than the other)
			var A := corner(q[0].x + float(q[2]) * 0.6 + 0.2, q[0].y)
			var B := corner(q[0].x + 0.8 - float(q[2]) * 0.6, q[0].y + 1)
			_four(H, S, [A, A + Vector2(2, 0), B + Vector2(2, 0), B], 12, 12, Color(0.0, 1.0, 0.5, 0.5), false)
		for q in L:
			var S := _corners(q[0], q[1])
			var two: bool = q[1] != Vector2i.ONE
			var c := Color(0.0, q[2], q[3], q[4])
			if part == 0:
				_four(H, S, S, 0, 0, c, two)
			elif part == 1:
				if how == 0:
					_four(H, S, S, 1, 1, c, two)
			else:
				_four(H, S, [S[3], S[2], S[2], S[3]], 2, 3, c, two)
				_four(H, S, [S[2], S[1], S[1], S[2]], 4, 5, c, two)
				_four(H, S, S, 6, 6, c, two)
				_four(H, S, [S[3], S[0], S[0], S[3]], 7, 8, c, two)
				_four(H, S, [S[0], S[1], S[1], S[0]], 9, 10, c, two)
	var of: Array = []
	for h in H.values():
		if h["tex"] != null:
			RenderingServer.canvas_item_add_triangle_array(n.get_canvas_item(), h["i"], h["p"], h["c"], h["u"], PackedInt32Array(), PackedFloat32Array(), h["tex"].get_rid())
			of.append(h["tex"])
	# (the ground they are cut from is let go of where nobody sees it: these hold on to their piece of it)
	n.set_meta("of", of)
	return n


static func _corners(c: Vector2i, z: Vector2i) -> Array:
	return [corner(c.x, c.y), corner(c.x + z.x, c.y), corner(c.x + z.x, c.y + z.y), corner(c.x, c.y + z.y)]


## (four corners of it: the first two by the one name, the other two by the other)
func _four(H: Dictionary, S: Array, P: Array, a: int, b: int, c: Color, two: bool) -> void:
	var mid: Vector2 = (S[0] + S[2]) / 2.0
	var k := Vector2i((mid / 512.0).floor())
	if not H.has(k):
		var g = place._blocks.get(k)
		H[k] = {"tex": g["node"].texture if g != null and g["node"] != null and is_instance_valid(g["node"]) else null, "p": PackedVector2Array(), "c": PackedColorArray(), "u": PackedVector2Array(), "i": PackedInt32Array()}
	var h: Dictionary = H[k]
	var n: int = h["p"].size()
	for q in 4:
		h["p"].append(P[q])
		h["u"].append((P[q] as Vector2) - mid)
		h["c"].append(Color(((a if q < 2 else b) + (32 if two else 0)) / 64.0, c.g, c.b, c.a))
	h["i"].append_array([n, n + 1, n + 2, n, n + 2, n + 3])


var _lows: Array = []

## What lies on the floor, under everybody: first what is dark, then what glows in there, then what stands up out of it, from the far wall to the near.
func _lay_low() -> void:
	for n in [low0, low]:
		RenderingServer.canvas_item_clear(n.get_canvas_item())
		if place != null:
			n.material.set_shader_parameter("tones", place._tones)
	for q in _lows:
		if q[0] == 0:
			hollow(q[1], q[2], q[3])
	_lay(low0.get_canvas_item())
	var up := _lows.filter(func(q): return q[0] == 2)
	up.sort_custom(func(a, b): return a[1].x + a[1].y + (a[5] as Vector2).y / 8.0 < b[1].x + b[1].y + (b[5] as Vector2).y / 8.0)
	for q in up:
		if q.size() > 7:
			lift(q[1], q[2], q[3], q[4], q[5], q[6], Color.BLACK, Vector2.ZERO, q[8], q[7], q[9])
		else:
			lift(q[1], q[2], q[3], q[4], q[5], q[6])
	_lay(low.get_canvas_item())
	_glow_in = _lows.filter(func(q): return q[0] == 3)
	_lines_in = _lows.filter(func(q): return q[0] == 1)
	_lows.clear()


var _glow_in: Array = []
var _lines_in: Array = []

func _draw_bed() -> void:
	for q in _lines_in:
		bed.draw_polyline(q[1], q[2], q[3])
	for q in _glow_in:
		var c: Vector2i = q[1]
		var z: Vector2i = q[3]
		bed.draw_colored_polygon(PackedVector2Array([corner(c.x, c.y), corner(c.x + z.x, c.y), corner(c.x + z.x, c.y + z.y), corner(c.x, c.y + z.y)]), q[2])


## Flags standing or flying among the figures: `L`: [cell, size, up, tilt, shift, tone]; `at`: where on the floor, how much `deeper` they are laid.
func among(key, at: Vector2, deeper: float, L: Array) -> void:
	solid(key, at, deeper, func(ci: RID, off: Vector2) -> void:
		for q in L:
			var mid := corner(q[0].x + q[1].x / 2.0, q[0].y + q[1].y / 2.0) + (q[4] as Vector2)
			lift(q[0], q[1], q[2], q[3], q[4], q[5], gain(mid), off)
		_lay(ci))
	var n: Node2D = _all[key]
	if n.material == null:
		n.material = _mat(FLAG)
		n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	n.material.set_shader_parameter("tones", place._tones if place != null else null)


# --- THE SIGN --------------------------------------------------------------------------------------------------------------------------------------------------------------

const PINK := Color8(255, 79, 138)
const GOLD := Color8(255, 196, 104)

## THE STONES THE BLOW WILL STRIKE come loose where the arm's shade has run: a wave goes through the paving, each flag leaps in it by itself and falls back crooked: some lie still, some stand up
## on one edge and tremble, and out from under those comes the light: rose, and gold at the last; where a flag lies flat there is none. Toward its edge they feel less and less of it. Then the
## arm goes through them: each is flung up as it passes, and lies in its bed again. (LOOSE has how each moves.)
var _sign: Node2D = null
## (where a sign's stones lie, if not with the others: under the vessels in his last act)
var signs_in: Node2D = null

func sign_on(L: Array, strong := 1.0) -> void:
	sign_off()
	sign_ = L
	sign_run = 0.0
	sign_hot = 0.0
	sign_t = 0.0
	if not L.is_empty():
		_sign = _loosen(L.map(func(q): return [Vector2i(q[0], q[1]), q[5], q[3], q[2], float(q[4]) / 2.0]), 0)
		_sign.material.set_shader_parameter("strong", strong)
		if signs_in != null and is_instance_valid(signs_in):
			_sign.reparent(signs_in, false)
		_sign_low()


func sign_off() -> void:
	sign_ = []
	sign_hot = 0.0
	if _sign != null and is_instance_valid(_sign):
		if sinks:
			_sinking.append([_sign, 0.0])
		else:
			_sign.queue_free()
	sinks = false
	_sign = null


## A SIGN WHOSE BLOW DOES NOT COME (`sinks`: said of the sign that lies now, by who lays it): its flags go down into their beds again before one's eyes, within SINKS seconds, and do not vanish.
const SINKS := 0.24
var sinks := false
var _sinking: Array = []
func _sink(dt: float) -> void:
	for q in _sinking:
		q[1] += dt
		if is_instance_valid(q[0]):
			if q[1] >= SINKS:
				q[0].queue_free()
			else:
				q[0].material.set_shader_parameter("shut", smoothstep(0.0, 1.0, q[1] / SINKS))
	_sinking = _sinking.filter(func(q): return q[1] < SINKS and is_instance_valid(q[0]))


func _sign_low() -> void:
	if _sign == null or not is_instance_valid(_sign):
		return
	var c := PINK.lerp(GOLD, clampf((sign_hot - 0.7) / 0.3, 0.0, 1.0) * 0.9)
	var m: ShaderMaterial = _sign.material
	m.set_shader_parameter("hot", Vector3(c.r, c.g, c.b))
	m.set_shader_parameter("now", fposmod(t, 60.0))
	m.set_shader_parameter("run_", sign_run)
	m.set_shader_parameter("heat", sign_hot)
	m.set_shader_parameter("blow", sign_t)
	# (sparks of it rise out of the joints)
	if sign_hot < 0.25 or sign_hot >= 1.0:
		return
	for q in sign_:
		var two := h1(q[0] * 1.9 + 4.0, q[1] * 5.1)
		if two < 0.72 or sign_run < float(q[2]) + 0.1 or sign_t > float(q[4]):
			continue
		var own := h1(q[0] * 7.3, q[1] * 2.9)
		var v := fposmod(t * (1.1 + own) + own * 9.0, 1.0)
		var at := corner(q[0] + own, q[1] + two) - Vector2(3.0 * sin(v * 7.0 + own * 20.0), 4.0 + 30.0 * v * (0.5 + 0.5 * own))
		_sparks.append([at.round(), 2.0 if v < 0.45 else 1.0, c.lerp(Color.WHITE, 0.45 * (1.0 - v)), clampf(sign_hot * 1.4 * float(q[3]) * (1.0 - v), 0.0, 1.0)])


# --- THE ONE SKIN: what else is of flesh in his fight, painted as his arm is (tools/flesh_onearm_props.ts) --------------------------------------------------------------------------------

static var _own = null
static var _own_tex: Texture2D = null
var _own_ink: ShaderMaterial

## A picture among what stands: his own of that name, if it has been painted anew; else the fight's.
func put(key, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, tint := Color.WHITE) -> Sprite2D:
	if _own == null:
		_own = JSON.parse_string(FileAccess.get_file_as_string(DIR + "oneprops.json"))
		_own_tex = load(DIR + "oneprops.png")
	if _own_ink == null:
		_own_ink = Anew.ink(DIR + "oneprops_ink.png")
	var mine: bool = _own["films"].has(film)
	var D: Dictionary = _own if mine else _data
	var f: Array = D["films"][film]
	var q: Array = D["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	var s = _all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		stands.add_child(s)
		_all[key] = s
	s.texture = _own_tex if mine else (_tex2 if film in _data["second"] else _tex)
	s.material = _own_ink if mine else _ink
	_seen[key] = true
	s.visible = true
	var c := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(c.x, y)
	s.offset = Vector2(float(q[4]), float(q[5]) + c.y - y - high)
	s.modulate = tint
	return s


## A ROPE OF HIS RING, torn, coming down and lying on the floor: under whoever stands or lies there. Once it lies it is painted no more: it is as it is.
var _under := 0.0
var _rope_as := {}
func rope(key, a: Vector3, b: Vector3, bow: float, there: float) -> void:
	var how := [a, b, bow]
	var n = _all.get(key)
	if _rope_as.get(key) == how and n != null and is_instance_valid(n):
		_seen[key] = true
	else:
		_under = -1.6 if a.z < 6.0 else 0.0
		cord(key, a, b, -1.0, 3.0, -1.0, bow)
		_under = 0.0
		_rope_as[key] = how
	_all[key].modulate.a = there


func solid(key, at: Vector2, deeper: float, paint: Callable) -> void:
	super(key, at, deeper + _under, paint)


## (what he alone needs is let go when the last of these has left the place)
static var _alive := 0
func _enter_tree() -> void:
	_alive += 1


func _exit_tree() -> void:
	_alive -= 1
	if _alive <= 0:
		drop()


static func drop() -> void:
	_own = null
	_own_tex = null
	load("res://scripts/flesh_last_hand.gd").drop()
	load("res://scripts/flesh_heart_fx.gd").drop()


# --- WHAT IS THROWN UP ----------------------------------------------------------------------------------------------------------------------------------------------------------

## GROUND STONE THROWN OUT ALONG THE FLOOR from where something heavy came down (or only `way`, radians on the screen, `arc` to either side): in low torn sheets, no two of a length, bare floor
## between them, in the floor's own brown violet; they run out, thin, tear, and are gone in half a second. Laid once, moved by the picture's card. `rx`, `ry`: how far, dots.
const DUST_SHEET := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 c = vec2(0.0);
uniform float age = 0.0;
uniform vec3 lit = vec3(1.0);
varying float seed;
varying float long_;
varying float high_;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() {
	seed = COLOR.r * 97.0;
	float out_ = 1.0 - pow(1.0 - clamp(age * 1.45, 0.0, 1.0), 2.4), tail = smoothstep(0.12, 1.0, age) * 0.7, r0 = COLOR.b;
	float r = mix(r0 + (1.0 - r0) * tail, r0 + (1.0 - r0) * out_, UV.x);
	vec2 p = c + VERTEX * r;
	high_ = COLOR.g * 64.0 * (0.4 + 0.6 * out_) * (1.0 - 0.45 * age);
	long_ = length(VERTEX) * max(0.12, (1.0 - r0) * (out_ - tail));
	p.y -= UV.y * high_ - 2.0;
	VERTEX = p;
}
void fragment() {
	// (torn: its top in rags, its front in tongues, holes in it that grow till nothing holds together)
	vec2 q = vec2(UV.x * long_, UV.y * high_);
	float a = n(q / vec2(13.0, 4.5) + vec2(seed * 3.1 - age * 3.0, seed)), b = n(q / vec2(4.5, 2.0) + vec2(seed * 7.7 - age * 5.0, seed * 1.3)), g = h(floor(q) + seed);
	float top = (0.3 + 0.85 * n(vec2(q.x / 15.0 + seed * 5.0, seed))) * (0.35 + 0.65 * sin(3.14159 * clamp(0.1 + 0.8 * UV.x, 0.0, 1.0)));
	float d = (1.0 - UV.y / top) * 0.95 + 0.75 * (a - 0.5) + 0.5 * (b - 0.5) + 0.12 * (g - 0.5);
	d -= 0.75 * smoothstep(0.72, 1.0, UV.x) + 0.6 * smoothstep(0.3, 0.0, UV.x) * smoothstep(0.0, 0.3, age);
	float gone = 0.1 + 1.15 * age * age;
	if (d < gone) discard;
	// (three flat tones of the floor: its upper torn edge takes the light, its foot is dark)
	vec3 col = d < gone + 0.16 ? vec3(0.54, 0.45, 0.58) : (UV.y < 0.2 * top || b < 0.32 ? vec3(0.27, 0.21, 0.34) : vec3(0.40, 0.32, 0.45));
	COLOR = vec4(min(col * lit, vec3(0.8)), d < gone + 0.07 ? 0.62 : 0.88);
}
"""

func burst(at: Vector2, rx: float, ry: float, k := 1.0, deeper := 0.0, way := INF, arc := PI, dur := 0.5) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var node := Node2D.new()
	node.position = Vector2(c.x, (at.x + at.y + deeper) * 16.0)
	node.material = _mat(DUST_SHEET)
	node.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var g := gain(c)
	node.material.set_shader_parameter("c", c - node.position)
	node.material.set_shader_parameter("lit", Vector3(0.82 + 0.5 * minf(g.r, 1.1), 0.8 + 0.42 * minf(g.g, 1.1), 0.84 + 0.42 * minf(g.b, 1.1)))
	stands.add_child(node)
	var P := PackedVector2Array()
	var C := PackedColorArray()
	var U := PackedVector2Array()
	var I := PackedInt32Array()
	var n := maxi(3, roundi(8.0 * k * (1.0 if way == INF else minf(1.0, arc / 1.8))))
	var L: Array = []
	for i in n:
		L.append([((i + 0.85 * randf()) / n * 2.0 - 1.0) * (PI if way == INF else arc) + (0.0 if way == INF else way), randf_range(0.6, 1.14), randf_range(0.17, 0.32), randf(), randf_range(0.1, 0.34)])
	# (the far ones behind the near ones)
	L.sort_custom(func(a, b): return sin(a[0]) * a[1] < sin(b[0]) * b[1])
	for q in L:
		var to := Vector2(cos(q[0]) * rx, sin(q[0]) * ry) * float(q[1])
		var hi := clampf(rx * float(q[2]) * (0.75 + 0.35 * absf(cos(q[0]))) / 64.0, 0.08, 0.6)
		# (one that runs toward the eye or away from it is short on the picture: it is as broad as it is long)
		var o := Vector2(maxf(0.0, 0.32 * rx - absf(to.x)), 0.0) * 0.5
		for e in 9:
			var u := e / 8.0
			for v in [0.0, 1.0]:
				P.append(to + (o * (u - 0.5) if o.x > 0.0 else Vector2.ZERO))
				U.append(Vector2(u, v))
				C.append(Color(q[3], hi, q[4], 1.0))
			if e > 0:
				var m := P.size()
				I.append_array([m - 4, m - 3, m - 1, m - 4, m - 1, m - 2])
	RenderingServer.canvas_item_add_triangle_array(node.get_canvas_item(), I, P, C, U)
	events.append({"k": "dust", "n": node, "at": at, "rx": rx, "ry": ry, "t": 0.0, "dur": dur, "far": L})


func _show_dust(e: Dictionary) -> void:
	e["n"].material.set_shader_parameter("age", e["t"] / e["dur"])


## SPLINTERS OF THE PAVING in the air, each with corners: up, over, and down again.
func bits(at: Vector2, n: int, r: float, high: float, deeper := 0.0, way := INF, arc := 0.7, big := 4.0) -> void:
	var L: Array = []
	for q in n:
		var a := randf() * TAU if way == INF else way + randf_range(-arc, arc)
		L.append([a, r * randf_range(0.45, 1.25), high * pow(randf(), 0.8), randf_range(1.3, big), randi() % 3, randf_range(0.7, 1.0)])
	events.append({"k": "bits", "at": at, "L": L, "t": 0.0, "dur": 0.75, "deeper": deeper, "id": randi()})


func _show_bits(e: Dictionary) -> void:
	var c := Iso.to_screen(e["at"].x, e["at"].y)
	var g := gain(c)
	solid("bits%d" % e["id"], e["at"], e["deeper"], func(ci: RID, off: Vector2) -> void:
		for q in e["L"]:
			var u: float = e["t"] / (float(q[5]) * 0.62)
			if u >= 1.15:
				continue
			var v := minf(u, 1.0)
			var p := (c + off + Vector2(cos(q[0]) * q[1] * v, sin(q[0]) * q[1] * 0.45 * v - q[2] * 4.0 * v * (1.0 - v))).round()
			var s: float = q[3]
			var tone := Color(STONE[2 if q[4] < 2 else 3])
			tone = Color(minf(1.0, tone.r * (1.1 + g.r)), minf(1.0, tone.g * (1.05 + g.g)), minf(1.0, tone.b * (1.1 + g.b)))
			var P := PackedVector2Array([p + Vector2(-s, 0), p + Vector2(-s * 0.2, -s * 0.8), p + Vector2(s, -s * 0.1), p + Vector2(s * 0.3, s * 0.7)])
			RenderingServer.canvas_item_add_triangle_array(ci, PackedInt32Array([0, 1, 2, 0, 2, 3]), P, PackedColorArray([tone]))
			RenderingServer.canvas_item_add_line(ci, P[0], P[1], tone.lightened(0.3), 1.0))


## WHAT A HEAVY THING STANDS ON GIVES: a few flags tip up under the weight of the great hand, none over its fingers; and lie again as it is gone.
func press(at: Vector2, r: float, dur: float, k := 1.0) -> void:
	_heave(at, r, dur, 0.8, 1.5, 0.5, func(d: float, a: float) -> Array: return [(2.0 + 4.0 * randf()) * k, Vector2(-5.0 * cos(a) * randf(), -4.0 * sin(a) * randf()) * k], 0.12, 0.7)


func _heave(at: Vector2, r: float, dur: float, d0: float, d1: float, skip: float, how: Callable, big: float, dark_: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var L: Array = []
	var used := {}
	var m := flag_at(at)
	var n := int(r / 11.0) + 3
	for i in range(m.x - n, m.x + n + 1):
		for j in range(m.y - n, m.y + n + 1):
			var cell := Vector2i(i, j)
			var o := (corner(i + 0.5, j + 0.5) - c) / Vector2(r, r * 0.46)
			var d := o.length()
			if used.has(cell) or d < d0 or d > d1 or randf() < skip:
				continue
			var s := Vector2i.ONE
			if randf() < big:
				s = [Vector2i(2, 1), Vector2i(1, 2)][randi() % 2]
				if used.has(cell + s - Vector2i.ONE):
					s = Vector2i.ONE
			for a in s.x:
				for b in s.y:
					used[cell + Vector2i(a, b)] = true
			var h: Array = how.call(d, atan2(o.y, o.x))
			L.append([cell, s, h[0], h[1]])
	_flags(L, [], dur, dark_)


## (flags that stand up [corner, how many, how high, how tipped], and lie again `dur` seconds after)
func _flags(L: Array, holes: Array, dur: float, dark_: float) -> void:
	var n := _loosen(L.map(func(q): return [q[0], q[1], clampf(float(q[2]) / 64.0, 0.0, 1.0), clampf(q[3].x / 64.0 + 0.5, 0.0, 1.0), clampf(q[3].y / 64.0 + 0.5, 0.0, 1.0)]), 1, holes)
	n.material.set_shader_parameter("dur", dur)
	n.material.set_shader_parameter("dark_", dark_)
	events.append({"k": "flags", "n": n, "t": 0.0, "dur": dur})


func _show_flags(e: Dictionary) -> void:
	e["n"].material.set_shader_parameter("now", e["t"])


## WHERE SOMETHING VERY HEAVY CAME DOWN: the flags in the middle gone into the ground, broken; round them the next ones tipped, their outer edge up; cracks out into the floor. `r`: dots.
func crater(at: Vector2, r: float, dur: float, deep := 8.0) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var L: Array = []
	var H: Array = []
	var m := flag_at(at)
	var n := int(r / 11.0) + 3
	for i in range(m.x - n, m.x + n + 1):
		for j in range(m.y - n, m.y + n + 1):
			var o := (corner(i + 0.5, j + 0.5) - c) / Vector2(r, r * 0.5)
			var d := o.length()
			var a := atan2(o.y, o.x)
			if d < 0.78:
				H.append([Vector2i(i, j), randf_range(0.3, 0.52), randf()])
			elif d < 1.42 and randf() > 0.1:
				var T: float = deep * (1.5 - d) * (0.8 + 0.8 * randf())
				if sin(a) > 0.35:
					T = minf(T, 5.5)
				L.append([Vector2i(i, j), Vector2i.ONE, T + 1.0, Vector2(T * cos(a) + 3.0 * (randf() - 0.5), T * sin(a) + 3.0 * (randf() - 0.5))])
	_flags(L, H, dur, 0.42)
	cracks(at, r * 1.05, r * 2.0, 8, dur)


## (what the fight's own rules ask for by these names, on this floor: where a hand comes down; the shade of a limb to come is here the stones' own stirring, and the split a line of them)
func hole(at: Vector2, r: float, _dur := 7.0) -> void:
	if r < 0.6:
		press(at, 60.0 * r, 1.2, 1.3)
		return
	crater(at, 46.0 * r, 1.9)
	burst(at, 130.0 * r, 56.0 * r, 1.15 * r, -0.7)
	bits(at, int(14.0 * r), 84.0 * r, 36.0 * r, -0.5)


func shade(a: Vector2, b: Vector2, wide: float, whole: float, dur: float) -> Dictionary:
	return {"k": "none", "a": a, "b": b, "r": wide, "whole": whole, "dur": dur, "t": 0.0}


func split(_a: Vector2, _way: Vector2, _far: float, _secs: float, _dur: float) -> void:
	pass


## (no ring is burnt into the floor)
func flame(_at: Vector2, _face: Vector2, _from: float, _to: float, _r: float) -> void:
	pass


## HIS SKULL'S FIRE thrown once round him: ONE LINE OF FIRE, joined at its foot; out of it stand flames of three sizes, no order in them, each bent back from where it goes; behind, it burns down and
## tears apart. `a0` where it began, `a1` where the skull is.
func curtain(key: String, at: Vector2, a0: float, a1: float, r: float, high: float) -> void:
	var on := signf(a1 - a0)
	var n := clampi(int(absf(a1 - a0) * r * 12.0), 2, 200)
	for back in [true, false]:
		solid(key + ("b" if back else "f"), at, -1.6 if back else 1.6, func(ci: RID, off: Vector2) -> void:
			# (each layer of it whole, one over the other: the rose behind, the light within)
			for l in [[1.0, 1], [0.74, 2], [0.47, 3], [0.24, 4]]:
				var P := PackedVector2Array()
				var C := PackedColorArray()
				var I := PackedInt32Array()
				var k: float = l[0]
				var was := false
				for i in n + 1:
					var u := float(i) / n
					# (counted from where it began: a flame stays the one it is)
					var s := i / 12.0
					var an := a0 + on * s / r
					var p := at + Vector2.from_angle(an) * (r + 0.12 * sin(s * 7.0) + 0.08 * sin(s * 17.0 + 2.0))
					var here: bool = (p.x + p.y < at.x + at.y) == back
					# (three sizes of flame, each its own width: small ones everywhere, some middling, few great)
					var small := maxf(0.0, sin(s * 19.0 + 0.6 * sin(s * 5.0) + t * 5.0))
					var mid := pow(maxf(0.0, sin(s * 8.3 + 1.7 * sin(s * 2.3) + t * 3.0)), 1.6)
					var great := pow(maxf(0.0, sin(s * 3.1 + 1.3 * sin(s * 1.7) + 1.0 + t * 1.5)), 3.0)
					var burn := pow(clampf(u, 0.0, 1.0), 0.6)
					var H := high * (0.2 + 0.22 * small + 0.55 * mid + 1.1 * great) * (0.12 + 0.9 * burn) * (0.85 + 0.15 * sin(t * 21.0 + s * 9.0))
					# (it burns down behind, and there are gaps in it)
					var whole := burn > 0.22 or sin(s * 6.1 + 2.0) > -0.5 + 2.2 * (0.22 - burn) / 0.22
					H = H * k - (1.0 - k) * 1.5
					if not here or not whole or H < 1.2:
						was = false
						continue
					var q := (Iso.to_screen(p.x, p.y) + off).round()
					var way := Vector2.from_angle(an + on * PI / 2.0)
					var lean := Iso.to_screen(way.x, way.y).normalized() * -(H * (0.1 + 0.4 * burn))
					P.append(q + Vector2(0.0, 2.0 * k))
					P.append((q + lean + Vector2(1.5 * sin(t * 13.0 + s * 11.0), -H)).round())
					C.append_array([Color(FIRE[l[1]]), Color(FIRE[l[1]])])
					var m := P.size()
					if was:
						I.append_array([m - 4, m - 3, m - 1, m - 4, m - 1, m - 2])
					was = true
				if not I.is_empty():
					RenderingServer.canvas_item_add_triangle_array(ci, I, P, C))


## CRACKS that run out: jagged, each of its own length, forked once, thinner outward; a lit lower lip.
func cracks(at: Vector2, r0: float, r1: float, n: int, dur: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var L: Array = []
	var a0 := randf() * TAU
	for i in n:
		var a := a0 + (i + 0.7 * randf()) * TAU / n
		var q := randf_range(0.6, 1.0) * r0
		var e := randf_range(0.55, 1.0) * r1
		var P := PackedVector2Array()
		while q < e:
			P.append((c + Vector2(cos(a), sin(a) * 0.5) * q).round())
			q += randf_range(8.0, 17.0)
			a += randf_range(-0.3, 0.3)
		if P.size() > 1:
			L.append(P)
		if P.size() > 3:
			var u := P[P.size() / 2]
			var b := a + (0.7 if randf() < 0.5 else -0.7)
			L.append(PackedVector2Array([u, (u + Vector2(cos(b) * 17.0, sin(b) * 9.0)).round()]))
	events.append({"k": "cracks", "L": L, "t": 0.0, "dur": dur})


func _show_cracks(e: Dictionary) -> void:
	var k := smoothstep(0.0, 0.5, e["dur"] - e["t"])
	var ran := clampf(e["t"] / 0.09, 0.0, 1.0)
	for P in e["L"]:
		var n := maxi(2, ceili(P.size() * ran))
		for j in range(1, mini(n, P.size())):
			var w := 3.0 if j < 2 else (2.0 if j < P.size() / 2 else 1.0)
			_lines.append([P[j - 1], P[j], Color(0.02, 0.0, 0.06, 0.62 * k), w])
			_lines.append([P[j - 1] + Vector2(0, w * 0.5 + 0.5), P[j] + Vector2(0, w * 0.5 + 0.5), Color(0.8, 0.7, 0.9, 0.16 * k), 1.0])


var _lines: Array = []
var _sparks: Array = []
## (the shades of what flies, on the floor under it, for this picture: [where, how large in tiles, how dark 0 to 1])
var under: Array = []

func _draw() -> void:
	super()
	for q in under:
		for ring in [[1.0, 0.2], [0.72, 0.24]]:
			var P := PackedVector2Array()
			for j in 14:
				var p: Vector2 = q[0] + Vector2.from_angle(TAU * j / 14.0) * float(q[1]) * float(ring[0])
				P.append(Iso.to_screen(p.x, p.y).round())
			draw_colored_polygon(P, Color(0.035, 0.02, 0.10, float(ring[1]) * float(q[2])))
	for q in _lines:
		draw_line(q[0], q[1], q[2], q[3])
	_lines.clear()


func _draw_sparks() -> void:
	for q in _sparks:
		over_.draw_rect(Rect2(q[0], Vector2(q[1], q[1])), Color(q[2].r, q[2].g, q[2].b, q[3]))
	_sparks.clear()


## FLAGS IN THE AIR, each thrown out of the floor by itself, turning over; down again, they lie a moment where they fell, on the floor, under whoever is there. `way`, `arc`: only that way (radians
## on the picture, to either side), so that none comes down on him.
func fly(at: Vector2, n: int, r: float, high: float, deeper := 0.0, way := 0.0, arc := PI) -> void:
	var L: Array = []
	var m := flag_at(at)
	for q in n:
		var a := way + ((q + 0.8 * randf()) / n * 2.0 - 1.0) * arc
		var d := Vector2(cos(a), sin(a) * 0.5)
		# (the flag it is: from the hole's edge, that way)
		var g := Vector2(d.x / 32.0 + d.y / 16.0, d.y / 16.0 - d.x / 32.0).normalized() * randf_range(1.1, 2.1)
		L.append({"c": m + Vector2i(g.round()), "s": [Vector2i.ONE, Vector2i.ONE, Vector2i(2, 1), Vector2i(1, 2)][randi() % 4], "to": d * r * randf_range(0.6, 1.2), "h": high * randf_range(0.55, 1.1), "v": Vector2(randf_range(-1, 1), randf_range(-1, 1)).normalized() * randf_range(8.0, 13.0), "d": randf_range(0.42, 0.62)})
	events.append({"k": "fly", "at": at, "L": L, "t": 0.0, "dur": 1.5, "deeper": deeper, "id": randi()})


func _show_fly(e: Dictionary) -> void:
	var air: Array = []
	for q in e["L"]:
		var u: float = e["t"] / float(q["d"])
		_lows.append([0, q["c"], q["s"], lerpf(1.0, 0.45, smoothstep(0.0, 0.3, e["dur"] - e["t"]))])
		var to: Vector2 = q["to"] * (1.0 - pow(1.0 - minf(u, 1.0), 1.4))
		if u < 1.0:
			air.append([q["c"], q["s"], q["h"] * 4.0 * u * (1.0 - u), (q["v"] as Vector2) * sin(u * 9.0), to, 1.0])
		else:
			var k := smoothstep(0.0, 0.35, e["dur"] - e["t"])
			_lows.append([2, q["c"], q["s"], 1.5 * k + maxf(0.0, 5.0 * sin((u - 1.0) * 9.0)) * maxf(0.0, 1.0 - (u - 1.0) * 3.0), (q["v"] as Vector2) * 0.3 * k, to, 1.0, lerpf(0.4, 1.0, k), 5.0 * k, 0.0])
	if not air.is_empty():
		air.sort_custom(func(a, b): return a[0].x + a[0].y + (a[4] as Vector2).y / 8.0 < b[0].x + b[0].y + (b[4] as Vector2).y / 8.0)
		among("fly%d" % e["id"], e["at"], e["deeper"], air)


## WHERE THE GREAT ARM WAS A MOMENT AGO: torn into streaks along its way round, the older the thinner (tools/flesh_onearm_page.py `ghosts`).
const GHOST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 mid = vec2(0.0);
uniform float f = 0.78;
uniform float a = 0.65;
varying vec2 px;
float nz(vec2 p, float s) { p = floor(p); return fract(sin(p.x * 12.9898 + p.y * 78.233 + s * 37.7) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec2 d = (floor(px) - mid) * vec2(1.0, 2.0);
	float r = length(d), w = atan(d.y, d.x);
	if (n == 0 || 0.7 * nz(vec2(r / 4.5, w * 5.0 + 3.0 * nz(vec2(r / 4.5, 0.0), 4.0)), 3.0) + 0.3 * nz(vec2(r / 2.0, w * 14.0), 5.0) > f) discard;
	COLOR = vec4(texelFetch(ink, ivec2(n, 0), 0).rgb * 0.78 + vec3(0.172, 0.063, 0.133), a);
}
"""


## WHAT THE GREAT HAND TEARS OFF THE FLOOR AS IT GOES ROUND: one torn sheet from where it has been to where it is: broad and thick at the hand, in rags behind it, gone before it is half way
## round. `a0`, `a1`: the picture's way round `at` (radians); `r0`, `r1`: dots.
const SWEEP := """
shader_type canvas_item;
render_mode unshaded;
uniform vec4 way = vec4(0.0);
uniform vec2 mid = vec2(0.0);
uniform float k = 1.0;
uniform float sd = 3.0;
uniform vec3 lit = vec3(1.0);
varying vec2 px;
float nz(vec2 p, float s) { p = floor(p); return fract(sin(p.x * 12.9898 + p.y * 78.233 + s * 37.7) * 43758.5453); }
float sm(vec2 p, float s) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(nz(i, s), nz(i + vec2(1, 0), s), f.x), mix(nz(i + vec2(0, 1), s), nz(i + vec2(1, 1), s), f.x), f.y); }
float cover(vec2 d, out float n) {
	float r = length(d), a = atan(d.y, d.x), s = way.y > way.x ? 1.0 : -1.0;
	float u = mod((a - way.x) * s, 6.2831853) / abs(way.y - way.x);
	float half_ = way.w - 0.36 * (way.w - way.z), w = (way.w - way.z) * (0.1 + 0.42 * pow(clamp(u, 0.0, 1.0), 1.6));
	float n1 = sm(vec2(r / 13.0, a * 6.5 + 2.2 * sm(vec2(r / 13.0, 0.0), 9.0)), sd), n2 = sm(vec2(r / 5.0, a * 15.0), sd + 1.0);
	float v = abs(r - half_ - 5.0 * (n1 - 0.5)) / w;
	n = 0.62 * n1 + 0.38 * n2;
	return u < 1.0 && v < 1.15 ? pow(clamp((u - 0.3) / 0.7, 0.0, 1.0), 1.1) * pow(clamp(1.2 - v, 0.0, 1.0), 0.6) : 0.0;
}
void vertex() { px = VERTEX - mid; }
void fragment() {
	vec2 d = floor(px) * vec2(1.0, 2.0);
	float n, m, f = cover(d, n) * k, g = cover(d - vec2(0.0, 4.0), m) * k;
	if (n > 0.86 * f || f <= 0.0) discard;
	bool thick = n < 0.42 * f, over = m < 0.42 * g && g > 0.0;
	COLOR = vec4(min(vec3(0.5, 0.44, 0.51) * lit * (thick ? (over ? 1.0 : 1.34) : 0.96), vec3(0.93)), thick ? 0.82 : 0.4);
}
"""
func sweep(key: String, at: Vector2, a0: float, a1: float, r0: float, r1: float, k: float, deeper := -1.2) -> void:
	if k <= 0.02 or absf(a1 - a0) < 0.1:
		return
	var g := gain(Iso.to_screen(at.x, at.y))
	solid(key, at, deeper, func(ci: RID, off: Vector2) -> void:
		var c := Iso.to_screen(at.x, at.y) + off
		RenderingServer.canvas_item_add_rect(ci, Rect2(c - Vector2(r1 + 30.0, r1 * 0.5 + 20.0), Vector2(r1 * 2.0 + 60.0, r1 + 40.0)), Color.WHITE))
	var n: Node2D = _all[key]
	if n.material == null:
		n.material = _mat(SWEEP)
	n.material.set_shader_parameter("mid", Iso.to_screen(at.x, at.y) - n.position)
	n.material.set_shader_parameter("way", Vector4(a0, a1, r0, r1))
	n.material.set_shader_parameter("k", k)
	n.material.set_shader_parameter("lit", Vector3(0.75 + 0.5 * minf(g.r, 1.1), 0.72 + 0.45 * minf(g.g, 1.1), 0.78 + 0.45 * minf(g.b, 1.1)))


## THE FINGERS' FURROWS where he drags the great hand over the stones: behind each finger the flags tip up one after another and drop back askew, and it leaves a dark groove, broken from flag to
## flag, one edge of it in the light; no finger's as long as its neighbour's. `P`: [finger][places on the picture].
var _torn := {}

func rake_begins() -> Dictionary:
	_torn.clear()
	var e := {"k": "furrow", "F": [[], [], [], []], "t": 0.0, "dur": 1.9, "open": true, "sd": randf() * 90.0}
	events.append(e)
	return e


## Finger `i` is at `p` now, going `way` (dots).
func rake(e: Dictionary, i: int, p: Vector2, way: Vector2) -> void:
	# (it does not run true: a flag's edge throws it a little to a side)
	var cell := Vector2i(floori((p.x / 16.0 + p.y / 8.0) / 2.0), floori((p.y / 8.0 - p.x / 16.0) / 2.0))
	var o := way.normalized().orthogonal() * (h1(cell.x * 3.1 + i, cell.y * 1.7) - 0.5) * 5.0
	e["F"][i].append((p + o).round())
	if _torn.has(cell) or place == null:
		return
	_torn[cell] = true
	if h1(cell.x * 1.3 + 7.0, cell.y * 4.1) < 0.24:
		return
	var w := way.normalized()
	var up := randf_range(1.2, 3.4)
	_flags([[cell, Vector2i.ONE, up, Vector2(w.x, w.y) * randf_range(2.5, 5.5) + Vector2(randf_range(-1.5, 1.5), randf_range(-1.5, 1.5))]], [], randf_range(0.9, 1.7), 0.5)


func _show_furrow(e: Dictionary) -> void:
	if e["open"]:
		e["t"] = 0.0
	var k := smoothstep(0.0, 0.7, e["dur"] - e["t"])
	for i in 4:
		var Q: Array = e["F"][i]
		for j in range(1, Q.size()):
			var own := h1(j * 1.7 + i * 5.0, e["sd"])
			if own < 0.16:
				continue
			var a: Vector2 = Q[j - 1]
			var b: Vector2 = Q[j]
			var wide := 2.0 + 2.0 * h1(j * 2.3 + i, e["sd"] + 4.0) * (0.4 if j < 2 or j > Q.size() - 2 else 1.0)
			_lines.append([a, b, Color(0.05, 0.02, 0.09, 0.78 * k), wide])
			if own > 0.4:
				var s := Vector2(0, wide * 0.5 + 0.5)
				_lines.append([a + s, b + s, Color(0.62, 0.5, 0.66, 0.5 * k), 1.0])


func over() -> void:
	if not is_queued_for_deletion():
		events.clear()
	super()
