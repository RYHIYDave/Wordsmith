## THE WHEEL COMES ALIVE: what moves in the start screen's picture 1 (title_anew.gd, `--titleanew=1`; `--titlealive=0` leaves it still).
##   Made by tools/title_anew/live.py: assets/title_anew/live.bin holds films, each of one thing, every dot a number into its own inks, and
## 1_plate.png is the still without them, its place in the wheel left open. Every film begins at 0 exactly as the still has it. Leaves, sparks,
## grit and dust are flown here, out of flat pieces.
##   All of it is put together in a small view of its own, one dot of it for one of the painting, only as large as the screen sees of it; title_anew.gd
## shows that view where it showed the still. So everything stands in whole dots, and little is drawn.
##   The heroes' levels are the chalk on the wall (strokes). A GAME IS BEGUN: begin(): the wheel goes on by one stone, the light comes out of it, and
## title_light.gd carries that light over into the game.
extends Node

const DIR := "res://assets/title_anew/"
const Light := preload("res://scripts/title_light.gd")
const SIZE := Vector2i(768, 512)
## (where the scene's own numbers begin in the picture: the phone's part at 67, 132, and all of it twenty dots further right)
const ZERO := Vector2(87, 132)
## (the camera the hall was built with: 600 dots a step at one step's distance; it stands ten steps before the wall, 1.1 high)
const EYE := Vector2(403.5, 300.0)
const FAR := 600.0
## His hand's four fingers, where their tips press the rim; the wheel's middle and how large its stones' ring is.
const TIPS := [Vector2(512, 82), Vector2(511, 92), Vector2(511, 102), Vector2(513, 112)]
const HUB := Vector2(505, 194)
const RING := Vector2(166, 172)

## WHEN, once a game is begun, seconds: the stone falls into its place; he looks up; the light breaks out; it covers all, and the game takes over.
const LOCK := 0.75
const LOOK_UP := 0.44
const BURST := 0.87
const FULL := 1.24
const SOUND := {"go": 0.0, "roll": 0.12, "open": 0.52, "clack": 0.60, "lock": 0.735}

const INK := "shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest;
uniform vec3 shaft[4];
uniform float flare = 0.0;
uniform float bare = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	// (alpha 254: what lies in the light that breaks through)
	if (c.a > 0.99 && c.a < 0.998) {
		vec2 p = floor(at) - vec2(87.0, 132.0);
		for (int i = 0; i < 4; i++) {
			if (abs(p.x - (shaft[i].x - (p.y - 20.0) * 0.42)) < shaft[i].y * (1.0 + (p.y + 40.0) / 260.0)) { c.rgb = mix(c.rgb, vec3(0.992, 0.984, 0.831), shaft[i].z); }
		}
		c.a = 1.0;
	}
	// (a game begun: the light behind him grows, what lies furthest goes first; at last all of it is light)
	c.rgb = mix(c.rgb, vec3(0.996, 0.988, 0.890), floor(clamp(flare * bare + max(0.0, flare - 1.0), 0.0, 1.0) * 9.0 + 0.01) / 9.0);
	COLOR = c;
}"
const PLATE := "shader_type canvas_item;
render_mode unshaded;
// (how much of each dot's light is the fire's, the word light's, the place's: more or less of it as they burn)
uniform sampler2D light : filter_linear;
uniform float fire = 0.0;
uniform float place = 0.0;
uniform float burning = 0.0;
uniform float burn[9];
uniform vec2 rune[9];
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec3 l = texture(light, UV).rgb;
	float k = l.r * fire;
	float day = floor(l.b * place * 24.0 + 0.5) / 24.0;
	if (burning > 0.0) {
		for (int i = 0; i < 9; i++) {
			vec2 d = abs(floor(at) - rune[i]) / vec2(26.0, 46.0);
			k += l.g * burn[i] * max(0.0, 1.0 - max(d.x, d.y)) * 1.5;
		}
	}
	c.rgb *= 1.0 + floor(k * 40.0 + 0.5) / 40.0 + min(day, 0.3) + max(0.0, day - 0.3) * 0.62;
	c.rgb = mix(c.rgb, vec3(1.0, 0.98, 0.84), clamp((day - 0.3) * 0.26, 0.0, 0.8));
	COLOR = c;
}"
const NAME := "shader_type canvas_item;
render_mode unshaded;
// (each letter hangs on its own chains; r of the picture its ink, g whose dot it is, times 16, and how far from the cut of its rune)
uniform sampler2D ink : filter_nearest;
uniform vec2 zero;
uniform float foot = 214.0;
uniform float swing[9];
uniform float burn[9];
varying vec2 at;
varying flat int who;
void vertex() { at = VERTEX; who = int(COLOR.r * 255.0 + 0.5); }
void fragment() {
	ivec2 p = ivec2(floor(at));
	p.x -= int(floor(swing[who - 1] * (float(p.y) + 1.0) / foot + 0.5));
	p -= ivec2(zero);
	ivec2 n = textureSize(TEXTURE, 0);
	vec2 t = vec2(0.0);
	if (p.x >= 0 && p.y >= 0 && p.x < n.x && p.y < n.y) { t = floor(texelFetch(TEXTURE, p, 0).rg * 255.0 + 0.5); }
	int own = int(t.g) / 16;
	int d = int(t.g) % 16;
	vec4 c = own == who ? texelFetch(ink, ivec2(int(t.r), 0), 0) : vec4(0.0);
	float b = floor(burn[who - 1] * 5.0 + 0.5) / 5.0;
	if (c.a > 0.95 && b > 0.0) {
		if (d == 0) { c.rgb = mix(c.rgb, vec3(0.93, 1.0, 1.0), b * 0.9); }
		else if (float(d) <= b * 3.0) { c.rgb = mix(c.rgb, c.rgb * 0.5 + vec3(0.16, 0.72, 0.80), 0.62); }
		else if (float(d) <= b * 6.0) { c.rgb = mix(c.rgb, c.rgb * 0.6 + vec3(0.10, 0.50, 0.58), 0.40); }
	}
	COLOR = c;
}"
const MAN := "shader_type canvas_item;
render_mode unshaded;
// (the Warrior out of his four pieces, the nearest last; one line of a friend's light round all of him together)
uniform sampler2D ink : filter_nearest;
uniform sampler2D legs : filter_nearest;
uniform sampler2D skirt : filter_nearest;
uniform sampler2D upper : filter_nearest;
uniform sampler2D scarf : filter_nearest;
uniform vec4 box[4];
uniform float blade = 0.0;
uniform float flare = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
vec4 one(sampler2D s, int row, ivec2 p) {
	p -= ivec2(box[row].xy);
	if (p.x < 0 || p.y < 0 || p.x >= int(box[row].z) || p.y >= int(box[row].w)) { return vec4(0.0); }
	return texelFetch(ink, ivec2(int(texelFetch(s, p, 0).r * 255.0 + 0.5), row), 0);
}
void fragment() {
	ivec2 p = ivec2(floor(at));
	vec4 c = vec4(0.0);
	bool line = false;
	vec4 q = one(legs, 0, p);
	if (q.a > 0.99) { c = q; } else if (q.a > 0.5) { line = true; }
	q = one(skirt, 1, p);
	if (q.a > 0.99) { c = q; } else if (q.a > 0.5) { line = true; }
	q = one(upper, 2, p);
	if (q.a > 0.99) { c = q; if (q.b > 0.55 && q.g > q.r * 1.45) { c.rgb = mix(c.rgb, vec3(0.86, 1.0, 1.0), floor(blade * 4.0 + 0.5) * 0.09); } } else if (q.a > 0.5) { line = true; }
	q = one(scarf, 3, p);
	if (q.a > 0.99) { c = q; } else if (q.a > 0.5) { line = true; }
	if (c.a < 0.5 && line) { c = mix(vec4(0.098, 0.533, 0.580, 0.73), vec4(0.99, 0.98, 0.80, 1.0), flare); }
	else { c.rgb *= 1.0 - 0.35 * flare; }
	COLOR = c;
}"

const DUST := "shader_type canvas_item;
render_mode unshaded;
// (DUST the falling stone drives out: out of each joint a jet, straight out over the rim; at the foot two low sheets along the floor. Torn
// streaks along their way, in three flat tones, holes where it has blown apart; never a ball, never half see-through)
uniform float since = -1.0;
uniform float strong = 1.0;
uniform float turned = 0.0;
uniform vec2 hub;
uniform vec2 ring;
varying vec2 at;
void vertex() { at = VERTEX; }
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
void fragment() {
	vec2 p = floor(at) + 0.5;
	float on = -1.0;
	float t = since;
	vec2 d = (p - hub) / ring;
	float r = length(d);
	if (r > 0.93 && r < 2.1 && d.y < 0.62 * r) {
		float a = atan(d.x, -d.y) / 6.2831853 * 20.0 - turned;
		float i = mod(floor(a), 20.0);
		float j = fract(a) - 0.5;
		float own = h(vec2(i, 7.0));
		float front = 0.96 + (0.34 + 0.62 * own) * strong * (1.0 - exp(-t * 8.0));
		float back = 0.92 + 0.80 * strong * pow(t / 0.62, 1.5);
		float w = 0.09 + 0.30 * (r - 0.95);
		// (blown thin along its way: fine across it, long along it)
		float n = n2(vec2(j * 17.0 + own * 40.0, r * 5.0 - t * 4.0)) * 0.55 + n2(vec2(j * 41.0 + own * 90.0, r * 9.0 - t * 7.0)) * 0.45;
		float edge = min(min((w - abs(j)) / 0.10, (front - r) / 0.22), (r - back) / 0.10);
		on = min(edge, 1.0) * 0.42 + n - 0.56 - 0.36 * smoothstep(0.12, 0.60, t);
	}
	if (strong > 0.8) {
		float u = abs(p.x - hub.x) - 12.0;
		float front = 60.0 + 330.0 * (1.0 - exp(-t * 4.8));
		float foot = 366.0 + 9.0 * clamp(u / 330.0, 0.0, 1.0);
		float high = 34.0 * (1.0 - exp(-t * 14.0)) * (0.30 + 0.70 * smoothstep(0.10, 0.90, u / front)) * (1.0 - 0.5 * smoothstep(0.25, 0.7, t));
		float s = sign(p.x - hub.x);
		// (its streaks lie along the floor and lift towards its front)
		float lift = p.y + (u / front) * 7.0 * sin(u * 0.045 - t * 5.0);
		float n = n2(vec2((p.x - s * t * 250.0) / 34.0, lift / 2.7)) * 0.55 + n2(vec2((p.x - s * t * 340.0) / 13.0, lift / 1.7)) * 0.45;
		float edge = min(min((front - u) / 60.0, u / 24.0), min((p.y - foot + high) / 20.0, (foot + 2.0 - p.y) / 2.0));
		on = max(on, min(edge, 1.0) * 0.46 + n - 0.54 - 0.40 * smoothstep(0.18, 0.70, t) - 0.26 * smoothstep(0.0, 1.0, t * 2.4 - u / front));
	}
	if (on <= 0.0) { discard; }
	COLOR = vec4(on > 0.20 ? vec3(0.918, 0.898, 0.812) : on > 0.09 ? vec3(0.714, 0.690, 0.737) : vec3(0.482, 0.471, 0.604), 1.0);
}"


## One film: its pictures packed some eight together; only the one that is on is a texture.
class Film:
	var x := 0
	var y := 0
	var w := 0
	var h := 0
	var n := 1
	var pack := 1
	var more := {}
	var tex: ImageTexture
	var now := -1
	var deep := 1
	var _at: Array
	var _ln: Array
	var _d: PackedByteArray
	var _raw := PackedByteArray()
	var _p := -1

	func _init(d: Dictionary, data: PackedByteArray, base: int, deep_ := 1) -> void:
		x = int(d["x"])
		y = int(d["y"])
		w = int(d["w"])
		h = int(d["h"])
		n = int(d["n"])
		pack = int(d["pack"])
		deep = deep_
		more = d
		_d = data
		_at = (d["at"] as Array).map(func(v): return base + int(v))
		_ln = (d["len"] as Array).map(func(v): return int(v))
		show(0)

	func show(i: int) -> void:
		i = clampi(i, 0, n - 1)
		if i == now:
			return
		now = i
		var k := i / pack
		var one := w * h * deep
		if k != _p:
			_p = k
			_raw = _d.slice(_at[k], _at[k] + _ln[k]).decompress(one * mini(pack, n - k * pack), FileAccess.COMPRESSION_ZSTD)
		var im := Image.create_from_data(w, h, false, Image.FORMAT_R8 if deep == 1 else Image.FORMAT_RG8, _raw if pack == 1 else _raw.slice((i % pack) * one, (i % pack + 1) * one))
		if tex == null:
			tex = ImageTexture.create_from_image(im)
		else:
			tex.update(im)


## A leaf in the air or on the floor. `way`: which way through the air it goes, -1 one that falls, lands and slides on.
class Leaf:
	var way := -1
	var s := 0.0
	var v := 0.25
	var off := Vector2.ZERO
	var m := 1.0
	var at := Vector2.ZERO
	var l := 2.0
	var p := Vector3.ZERO
	var u := Vector3.ZERO
	var fall := 0.7
	var an := 0.0
	var wa := 0.0
	var ro := 0.0
	var wr := 0.0
	var ti := 0.0
	var wt := 0.0
	var ph := 0.0
	var om := 3.0
	var pal := 0
	var state := 0
	var t := 0.0


var vp: SubViewport
## Where in the picture the view begins.
var base := Vector2i.ZERO
var tall := false
## How many strokes of chalk are on the wall (title_anew.gd strokes); the painted wall has room for so many.
var strokes := 98
var room_for := 98
## (what the check looks at: the film's numbers, what is in the air)
var F := {}
var leaves: Array[Leaf] = []

var _room: Node2D
var _n := {}
var _data: PackedByteArray
var _base := 0
var _head := {}
var _light_tex: ImageTexture
var _plates: Array = [null, null]
var _open := BitMap.new()
var _ways: Array = []
var _sizes: Array = []
var _pals: Array = []
var _r := RandomNumberGenerator.new()
var _t := -1.0
var _ph := {}
var _shaft: Array[Vector3] = []
## THE WIND: 0 calm, 1 the height of a gust.
var wind := 0.0
var _w := 0.0
var _gust := true
var _gust_t := 1.5
## his eyes, his hand
var _look := "us"
var _look_t := 1.5
var _looks: Array = []
var _hand := -1.0
var _hand_t := 5.4
var _pressed := 0
## the Warrior: which foot, where in his breath
var _man := "A"
var _mk := 0.0
var _stay := 1
var _up := -1.0
## the name
var _rune_t := 3.0
var _runes := -1.0
var _kick := 0.0
## what flies
var _born := 0.1
var _near_t := 1.1
var _near_n := 0
var _coat_t := 0.8
var _spark_t := [0.2, 0.5, 0.9]
## [where, how fast, how long it lives, how old, what: 0 a spark, 1 grit, 2 a streak of dust, its length, its size]
var _bits: Array = []
var _shake: Array = []
## A GAME IS BEGUN: how long ago (below 0: not), what to call then, what has been done of it.
var _go := -1.0
var _then := Callable()
var _done := {}
var _light: CanvasLayer = null
## (sfx.gd, for the buses' volumes; none in a check without sound)
var sfx: Node = null


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_r.seed = 21
	_read()
	vp = SubViewport.new()
	vp.disable_3d = true
	vp.transparent_bg = false
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.size = Vector2i(634, 293)
	add_child(vp)
	_room = Node2D.new()
	vp.add_child(_room)
	_shaft = [Vector3(338, 13, 0.14), Vector3(366, 9, 0.20), Vector3(388, 16, 0.10), Vector3(318, 7, 0.0)]
	# IN THE WHEEL
	_film("far")
	_film("he")
	_film("eyes")
	_film("trunk")
	_film("hand")
	_own("back")
	_film("near")
	# THE HALL
	var p := _put("plate", PLATE, func(ci: Node2D) -> void: ci.draw_texture(_plates[int(tall)], Vector2.ZERO))
	p.material.set_shader_parameter("light", _light_tex)
	_film("turn")
	for k in ["turn", "eyes", "hand"]:
		_n[k].visible = false
	_film("sign")
	_film("fire1")
	_film("fire2")
	_film("glow")
	_n["glow"].modulate.a = 0.0
	_put("tally", "", func(ci: Node2D) -> void:
		if _tally_tex != null:
			ci.draw_texture(_tally_tex, _tally_at))
	_put("dust", DUST, func(ci: Node2D) -> void: ci.draw_rect(Rect2(Vector2.ZERO, Vector2(SIZE)), Color.WHITE))
	_n["dust"].visible = false
	_n["dust"].material.set_shader_parameter("hub", HUB)
	_n["dust"].material.set_shader_parameter("ring", RING)
	_put("name", NAME, _draw_name)
	_own("mid")
	# THE WARRIOR
	_put("man", MAN, func(ci: Node2D) -> void: ci.draw_rect(_man_box, Color.WHITE))
	_own("front")
	_chalk()
	_set_man()
	_first_air()
	_place_lights(0.0)
	_name_form()


func _read() -> void:
	_data = FileAccess.get_file_as_bytes(DIR + "live.bin")
	var n := _data.decode_u32(4)
	_base = 8 + n
	_head = JSON.parse_string(_data.slice(8, _base).get_string_from_utf8())
	for k in _head["films"]:
		F[k] = Film.new(_head["films"][k], _data, _base, 2 if str(k).begins_with("name") else 1)
		_ph[k] = 0.0
	_plates = [load(DIR + "1_plate.png"), load(DIR + "1_plate_tall.png")]
	var L: Dictionary = _head["light"]
	var w := int(L["w"])
	var h := int(L["h"])
	_light_tex = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RGB8, _data.slice(_base + int(L["at"]), _base + int(L["at"]) + int(L["len"])).decompress(w * h * 3, FileAccess.COMPRESSION_ZSTD)))
	# (where the wheel is open: 1 the stone, 0 the place behind)
	_open.create_from_image_alpha((_plates[0] as Texture2D).get_image())
	room_for = int(_head["tally"]["strokes"])
	for c in _head["leaves"]:
		_pals.append((c as Array).map(func(q): return Color(str(q))))
	for i in (_head["ways"] as Array).size():
		_add_way(_head["ways"][i], _head["sizes"][i])
	# (the still's second way went over the name; here it goes up and out of sight. Then the ways of the few that come close to the eye)
	_ways[1] = _curve([[372, 34], [338, 10], [316, -24], [300, -70], [290, -130]])
	_add_way([[392, 104], [372, 150], [318, 196], [214, 226], [66, 236], [-120, 214]], [1.6, 42.0])
	_add_way([[428, 118], [452, 158], [506, 198], [588, 206], [700, 168]], [1.6, 36.0])
	_add_way([[404, 150], [424, 196], [440, 246], [424, 300], [380, 352]], [1.6, 46.0])
	_add_way([[448, 122], [486, 168], [560, 232], [650, 292]], [1.6, 30.0])


func _add_way(pts: Array, size: Array) -> void:
	_ways.append(_curve(pts))
	_sizes.append(Vector2(float(size[0]), float(size[1])))


## A way through the air as a hundred places on a smooth line through the points told.
func _curve(pts: Array) -> PackedVector2Array:
	var q: Array[Vector2] = []
	for p in pts:
		q.append(Vector2(float(p[0]), float(p[1])) + ZERO)
	var out := PackedVector2Array()
	var n := q.size() - 1
	for i in 101:
		var f := i / 100.0 * n
		var k := mini(int(f), n - 1)
		out.append(q[k].cubic_interpolate(q[k + 1], q[maxi(0, k - 1)] if k > 0 else q[0] * 2.0 - q[1], q[k + 2] if k + 2 <= n else q[n] * 2.0 - q[n - 1], f - k))
	return out


# --- the layers ----------------------------------------------------------------------------------------------------------------

func _put(what: String, code: String, draws: Callable) -> Node2D:
	var c := Node2D.new()
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if code != "":
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		c.material = m
	c.draw.connect(draws.bind(c))
	_room.add_child(c)
	_n[what] = c
	return c


func _film(what: String) -> void:
	var f: Film = F[what]
	var c := _put(what, INK, func(ci: Node2D) -> void: ci.draw_texture(f.tex, Vector2(f.x, f.y)))
	c.material.set_shader_parameter("ink", _inks([what]))
	c.material.set_shader_parameter("shaft", _shaft)
	c.material.set_shader_parameter("bare", {"far": 1.0, "he": 0.45, "eyes": 0.45, "trunk": 0.6, "hand": 0.6, "near": 0.7}.get(what, 0.0))


## One flat piece after another, all in one go (leaves, sparks, grit, dust): [points, colours, indices].
func _own(what: String) -> void:
	var a := [PackedVector2Array(), PackedColorArray(), PackedInt32Array()]
	_n[what + ":"] = a
	_put(what, "", func(ci: Node2D) -> void:
		if not (_n[what + ":"][2] as PackedInt32Array).is_empty():
			RenderingServer.canvas_item_add_triangle_array(ci.get_canvas_item(), _n[what + ":"][2], _n[what + ":"][0], _n[what + ":"][1]))


## The inks of one film or several, a row each.
func _inks(of: Array) -> ImageTexture:
	var b := PackedByteArray()
	for k in of:
		var p := _base + int(F[k].more["pal"])
		b.append_array(_data.slice(p, p + 1024))
	return ImageTexture.create_from_image(Image.create_from_data(256, of.size(), false, Image.FORMAT_RGBA8, b))


## Put to what the screen sees of the picture (title_anew.gd place).
func place(part: Rect2, tall_: bool) -> void:
	var a := Vector2i(part.position.floor()).clamp(Vector2i.ZERO, SIZE - Vector2i.ONE)
	var b := Vector2i(part.end.ceil()).clamp(a + Vector2i.ONE, SIZE)
	base = a
	vp.size = b - a
	_room.position = -Vector2(a)
	if tall_ != tall:
		tall = tall_
		_name_form()
		_n["plate"].queue_redraw()


# --- THE CHALK -----------------------------------------------------------------------------------------------------------------

var _tally_tex: ImageTexture = null
var _tally_at := Vector2.ZERO


## So many strokes as `strokes` says, in the order they were put there; none: the wall is clean.
func _chalk() -> void:
	var T: Dictionary = _head["tally"]
	var from := _base + int(T["at"])
	var n := int(T["len"]) / 6
	var ink: Array = (T["inks"] as Array).map(func(c): return Color(Color(str(c)), 0.8))
	var lo := Vector2i(9999, 9999)
	var hi := Vector2i.ZERO
	for i in n:
		var q := Vector2i(_data.decode_u16(from + i * 6), _data.decode_u16(from + i * 6 + 2))
		lo = lo.min(q)
		hi = hi.max(q)
	_tally_tex = null
	if strokes > 0:
		var im := Image.create_empty(hi.x - lo.x + 1, hi.y - lo.y + 1, false, Image.FORMAT_RGBA8)
		for i in n:
			var o := from + i * 6
			if _data.decode_u8(o + 4) < strokes:
				im.set_pixel(_data.decode_u16(o) - lo.x, _data.decode_u16(o + 2) - lo.y, ink[_data.decode_u8(o + 5)])
		_tally_tex = ImageTexture.create_from_image(im)
		_tally_at = Vector2(lo)
	_n["tally"].queue_redraw()


func set_strokes(n: int) -> void:
	n = clampi(n, 0, room_for)
	if n != strokes:
		strokes = n
		if not _n.is_empty():
			_chalk()


# --- each frame ----------------------------------------------------------------------------------------------------------------

## `t` the start screen's own time (title.gd, each frame).
func at(t: float) -> void:
	var dt := clampf(t - _t, 0.0, 0.1) if _t >= 0.0 else 0.0
	_t = t
	if dt > 0.0:
		_step(dt)


func _step(dt: float) -> void:
	_gust_t -= dt
	if _gust_t <= 0.0:
		_gust = not _gust
		_gust_t = _r.randf_range(1.5, 2.4) if _gust else _r.randf_range(3.2, 5.2)
	wind = move_toward(wind, 1.0 if _gust else 0.0, dt / (0.8 if _gust else 1.9))
	_w = smoothstep(0.0, 1.0, wind)
	_run("far", lerpf(17.0, 25.0, _w), dt)
	_run("near", lerpf(18.0, 28.0, _w), dt)
	_run("he", 24.0, dt)
	_run("fire1", 24.0, dt)
	_run("fire2", 22.5, dt)
	_run("sign", 24.0, dt)
	_run("scarf", lerpf(24.0, 32.0, _w), dt)
	_run("skirt", lerpf(24.0, 31.0, _w), dt)
	_eyes(dt)
	_hold(dt)
	_stand(dt)
	_name(dt)
	_fly(dt)
	_bits_on(dt)
	if _go >= 0.0:
		_begun(dt)
	_place_lights(_t)
	_draw_air()


func _run(what: String, rate: float, dt: float) -> void:
	_ph[what] = fmod(float(_ph[what]) + rate * dt, float(F[what].n))
	F[what].show(int(_ph[what]))


# --- THE CHIEFTAIN -------------------------------------------------------------------------------------------------------------

## His eyes: on whoever holds the phone; to the Warrior, and back, mostly with a blink; a blink by itself, slow and heavy.
func _eyes(dt: float) -> void:
	_look_t -= dt
	while _look_t <= 0.0:
		if _looks.is_empty():
			if _r.randf() < 0.42:
				_looks = [["half", 0.05], ["shut", 0.12], ["half", 0.08], ["us", _r.randf_range(1.6, 3.2)]]
			else:
				_looks = [["mid", 0.09], ["him", _r.randf_range(1.5, 2.6)]]
				_looks.append_array([["mid", 0.09]] if _r.randf() < 0.3 else [["half", 0.05], ["shut", 0.12], ["half", 0.08]])
				_looks.append(["us", _r.randf_range(1.4, 3.0)])
		var q: Array = _looks.pop_front()
		_look = q[0]
		_look_t += float(q[1])
	var e: Film = F["eyes"]
	_n["eyes"].visible = _look != "us"
	if _look != "us":
		e.show(int(e.more["states"][_look]) + int(_ph["he"]))


## His fingers let go of the rim one after the other and take hold anew; grit falls where each presses.
func _hold(dt: float) -> void:
	var f: Film = F["hand"]
	if _hand < 0.0:
		_hand_t -= dt
		_n["hand"].visible = false
		if _hand_t > 0.0:
			return
		_hand = 0.0
		_pressed = 0
	_hand += dt
	_n["hand"].visible = true
	f.show(int(_hand * 24.0))
	while _pressed < 4 and _hand > 0.42 + 0.26 * _pressed:
		for i in 4:
			_bits.append([ZERO + TIPS[_pressed] + Vector2(_r.randf_range(-3, 2), _r.randf_range(0, 3)), Vector2(_r.randf_range(-16, 4), _r.randf_range(-14, 10)), _r.randf_range(0.6, 1.0), 0.0, 1, 0.0, 1.0 if i > 0 else 2.0])
		_bits.append([ZERO + TIPS[_pressed] + Vector2(-2, 3), Vector2(-9, 16), 0.5, 0.0, 2, 7.0, 1.0])
		_pressed += 1
	if int(_hand * 24.0) >= f.n:
		_hand = -1.0
		_hand_t = _r.randf_range(9.0, 13.0)


# --- THE WARRIOR ---------------------------------------------------------------------------------------------------------------

var _man_box := Rect2()


func _set_man() -> void:
	var m: ShaderMaterial = _n["man"].material
	m.set_shader_parameter("ink", _inks(["legs", "skirt", "upper", "scarf"]))
	var lo := Vector2(9999, 9999)
	var hi := Vector2.ZERO
	for k in ["legs", "skirt", "upper", "scarf"]:
		m.set_shader_parameter(k, F[k].tex)
		lo = lo.min(Vector2(F[k].x, F[k].y))
		hi = hi.max(Vector2(F[k].x + F[k].w, F[k].y + F[k].h))
	_man_box = Rect2(lo - Vector2(5, 5), hi - lo + Vector2(10, 10))
	_boxes()


## His strips go with his hips, his scarf with his neck.
func _boxes() -> void:
	var u: Film = F["upper"]
	var hip := int(u.more["hip"][u.now])
	var neck: Array = u.more["neck"][u.now]
	var out := PackedVector4Array()
	for k in ["legs", "skirt", "upper", "scarf"]:
		var d := Vector2i(hip, 0) if k == "skirt" else (Vector2i(int(neck[0]), int(neck[1])) if k == "scarf" else Vector2i.ZERO)
		out.append(Vector4(F[k].x + d.x, F[k].y + d.y, F[k].w, F[k].h))
	_n["man"].material.set_shader_parameter("box", out)


## He breathes; after some breaths his weight goes to the other foot. A game begun: he lets his breath go and looks up.
func _stand(dt: float) -> void:
	var R: Dictionary = F["upper"].more["ranges"]
	var quick := 2.6 if _go >= 0.0 else 1.0
	if _up >= 0.0:
		_up = minf(_up + 24.0 * dt, 10.0)
		F["upper"].show(int(R["upA" if _man == "A" else "upB"][0]) + int(_up))
		_boxes()
		return
	_mk += 24.0 * dt * quick
	if _man == "A" or _man == "B":
		if _go >= 0.0:
			# (what he has breathed in he lets go again, by the shorter way)
			_mk = _mk - 48.0 * dt * quick if _mk < 40.0 else minf(_mk + 48.0 * dt, 95.0)
			_mk = maxf(_mk, 0.0)
		elif _mk >= 96.0:
			_mk -= 96.0
			_stay -= 1
			if _stay <= 0:
				_man = "AB" if _man == "A" else "BA"
				_stay = 2
	if (_man == "AB" or _man == "BA") and _mk >= 28.0:
		_man = "B" if _man == "AB" else "A"
	var k := int(_mk)
	F["upper"].show(int(R[_man][0]) + k)
	F["legs"].show({"A": 0, "B": 29, "AB": 1 + k, "BA": 28 - k}[_man])
	_boxes()


# --- THE NAME ------------------------------------------------------------------------------------------------------------------

func _name_form() -> void:
	var f: Film = F["nametall" if tall else "name"]
	var m: ShaderMaterial = _n["name"].material
	m.set_shader_parameter("ink", _inks(["nametall" if tall else "name"]))
	m.set_shader_parameter("zero", Vector2(f.x, f.y))
	m.set_shader_parameter("foot", float(f.y + f.h))
	var mid := PackedVector2Array()
	for o in f.more["own"]:
		mid.append(Vector2(f.x + float(o[0]) + float(o[2]) / 2.0, f.y + float(o[1]) + float(o[3]) - 26.0))
	_n["plate"].material.set_shader_parameter("rune", mid)
	_n["name"].queue_redraw()


func _draw_name(ci: Node2D) -> void:
	var f: Film = F["nametall" if tall else "name"]
	var i := 0
	for o in f.more["own"]:
		i += 1
		var r := Rect2(f.x + float(o[0]) - 4.0, f.y + float(o[1]), float(o[2]) + 8.0, float(o[3]))
		ci.draw_texture_rect_region(f.tex, r, Rect2(r.position - Vector2(f.x, f.y), r.size), Color(i / 255.0, 0, 0, 1))


## On its chains it swings a hair, each letter a little after the one before; now and then its runes burn up, one after another.
func _name(dt: float) -> void:
	_rune_t -= dt
	if _rune_t <= 0.0:
		_rune_t = _r.randf_range(8.0, 11.0)
		_runes = 0.0
	if _runes >= 0.0:
		_runes += dt
		if _runes > 4.0:
			_runes = -1.0
	_kick = move_toward(_kick, 0.0, dt * 1.7)
	var swing := PackedFloat32Array()
	var burn := PackedFloat32Array()
	var most := 0.0
	var on_ := smoothstep(0.0, 2.5, _t)
	for i in 9:
		swing.append((sin(_t * 1.15 - i * 0.42) * lerpf(0.75, 1.5, _w) + 0.35 * sin(_t * 1.93 + i * 1.7)) * on_ + _kick * 2.4 * sin(_t * 15.0 + i * 2.3))
		var u := _runes - i * 0.17
		var b := 0.0
		if _runes >= 0.0 and u > 0.0:
			b = smoothstep(0.0, 0.16, u) * (1.0 - smoothstep(0.42, 1.5, u))
		if _go >= 0.0:
			b = maxf(b, smoothstep(LOCK + i * 0.02, LOCK + 0.10 + i * 0.02, _go))
		burn.append(b)
		most = maxf(most, b)
	var m: ShaderMaterial = _n["name"].material
	m.set_shader_parameter("swing", swing)
	m.set_shader_parameter("burn", burn)
	var p: ShaderMaterial = _n["plate"].material
	p.set_shader_parameter("burn", burn)
	p.set_shader_parameter("burning", most)


# --- LIGHT ---------------------------------------------------------------------------------------------------------------------

## The hall's light goes with the fires as high as they stand, the place's with what breaks through; his sword's comes and goes on the flags.
func _place_lights(t: float) -> void:
	var a: Array = F["fire1"].more["high"]
	var b: Array = F["fire2"].more["high"]
	var fire := (float(a[F["fire1"].now]) - float(a[0])) / maxf(1.0, float(a[0])) * 0.16 + (float(b[F["fire2"].now]) - float(b[0])) / maxf(1.0, float(b[0])) * 0.05
	var flare := smoothstep(0.30, 0.90, _go) if _go >= 0.0 else 0.0
	var all := smoothstep(0.74, BURST, _go) if _go >= 0.0 else 0.0
	var wave := func(per: float, ph: float) -> float: return sin(TAU * (t / per + ph)) - sin(TAU * ph)
	var s: Array[Vector3] = [
		Vector3(338.0 + 5.0 * wave.call(13.0, 0.1), 13, maxf(0.0, 0.14 * (1.0 + 0.62 * wave.call(6.1, 0.0)))),
		Vector3(366.0 + 6.0 * wave.call(17.0, 0.6), 9, maxf(0.0, 0.20 * (1.0 + 0.55 * wave.call(8.3, 0.55)))),
		Vector3(388.0 + 4.0 * wave.call(11.0, 0.3), 16, maxf(0.0, 0.10 * (1.0 + 0.9 * wave.call(7.1, 0.08)))),
		Vector3(316.0 + 5.0 * wave.call(15.0, 0.2), 7, maxf(0.0, 0.13 * wave.call(9.7, 0.0)))]
	for k in ["far", "he", "eyes"]:
		_n[k].material.set_shader_parameter("shaft", s)
	for k in ["far", "he", "eyes", "trunk", "hand", "near"]:
		_n[k].material.set_shader_parameter("flare", flare + all)
	var place_: float = 0.05 * wave.call(8.3, 0.55) + 0.04 * wave.call(6.1, 0.0)
	var p: ShaderMaterial = _n["plate"].material
	p.set_shader_parameter("fire", fire)
	p.set_shader_parameter("place", place_ + 2.4 * flare)
	var blade := 0.5 - 0.5 * cos(TAU * t / 4.6)
	_n["glow"].modulate.a = floorf(blade * 8.0 + 0.5) / 8.0 * maxf(0.0, 1.0 - flare * 4.0)
	var m: ShaderMaterial = _n["man"].material
	m.set_shader_parameter("blade", blade)
	m.set_shader_parameter("flare", floorf(flare * 5.0) / 5.0)


# --- WHAT FLIES ----------------------------------------------------------------------------------------------------------------

## The leaves the still has in the air, each where it is there; from there they go on.
func _first_air() -> void:
	# (in the order in which they lie along their ways, so that neighbours are of different speeds: _give)
	var air: Array = _head["air"]
	air.sort_custom(func(a, b) -> bool: return a[0] < b[0] if a[0] != b[0] else a[1] < b[1])
	for a in air:
		var q := Leaf.new()
		q.way = int(a[0])
		q.s = float(a[1])
		q.pal = int(a[7])
		var at_ := Vector2(float(a[2]), float(a[3])) + ZERO
		q.off = at_ - _along(q.way, q.s)
		var z: Vector2 = _sizes[q.way]
		q.m = float(a[4]) / lerpf(z.x, z.y, q.s)
		q.an = float(a[5])
		q.ro = acos(clampf(float(a[6]), 0.0, 1.0)) * (1 if _r.randf() < 0.5 else -1)
		_give(q)
		if Rect2(20, 40, 700, 440).has_point(at_):
			leaves.append(q)
			q.at = at_
			q.l = float(a[4])
	_draw_air()


## How it tumbles and how fast it goes: no two alike, and never one like the one before.
var _given := 0


func _give(q: Leaf) -> void:
	_given += 1
	q.v = lerpf(0.19, 0.37, fposmod(_given * 0.618034, 1.0))
	q.wa = _r.randf_range(0.5, 1.7) * (1 if _r.randf() < 0.5 else -1)
	q.wr = _r.randf_range(1.6, 4.4) * (1 if _r.randf() < 0.5 else -1)
	q.wt = _r.randf_range(0.6, 1.5)
	q.om = _r.randf_range(2.2, 3.9)
	q.ph = 0.0
	q.fall = _r.randf_range(0.62, 1.0)


func _along(way: int, s: float) -> Vector2:
	var w: PackedVector2Array = _ways[way]
	var f := clampf(s, 0.0, 1.0) * 100.0
	var k := mini(int(f), 99)
	var p := w[k].lerp(w[k + 1], f - k)
	return p if s <= 1.0 else p + (w[100] - w[96]) * 25.0 * (s - 1.0)


func _new_leaf(way: int) -> Leaf:
	var q := Leaf.new()
	q.way = way
	q.pal = [0, 0, 1, 1, 1, 2, 2, 3, 4][_r.randi() % 9]
	q.an = _r.randf() * TAU
	q.ro = _r.randf() * TAU
	q.ti = _r.randf_range(-0.5, 0.5)
	_give(q)
	return q


## One that will fall in the hall: it comes out of the wheel where he does not stand in the way, and his face stays free.
func _falling() -> void:
	var q := _new_leaf(-1)
	var at_ := Vector2.ZERO
	for i in 20:
		var a := _r.randf_range(0.10, 0.98) * TAU
		at_ = Vector2(418, 62) + Vector2(cos(a), sin(a)) * _r.randf_range(0.45, 0.80) * 96.0
		if not Rect2(424, 14, 128, 112).has_point(at_) and not Rect2(322, 100, 74, 130).has_point(at_) and at_.y > -40.0:
			break
	q.p = _in_hall(at_ + ZERO, -1.35)
	var aside := -1.0 if at_.x < 400.0 else 1.0
	q.u = Vector3(aside * _r.randf_range(0.35, 1.7), _r.randf_range(0.2, 1.0), _r.randf_range(1.0, 2.3))
	q.m = _r.randf_range(0.040, 0.066)
	leaves.append(q)


## (from a dot of the picture to the place in the hall that far away, and back)
func _in_hall(d: Vector2, z: float) -> Vector3:
	return Vector3((d.x - EYE.x) * (10.0 - z) / FAR, 1.1 - (d.y - EYE.y) * (10.0 - z) / FAR, z)


func _seen(p: Vector3) -> Vector2:
	var k := FAR / maxf(0.6, 10.0 - p.z)
	return Vector2(EYE.x + p.x * k, EYE.y - (p.y - 1.1) * k)


func _fly(dt: float) -> void:
	# NEW ONES: more in a gust, few between; never many
	_born -= dt * lerpf(0.42, 1.0, _w)
	if _born <= 0.0:
		_born += _r.randf_range(0.10, 0.27)
		if leaves.size() < 60:
			if _r.randf() < 0.42:
				_falling()
			else:
				var way: int = [0, 0, 0, 2, 2, 3, 3, 4, 1][_r.randi() % 9]
				var q := _new_leaf(way)
				q.m = _r.randf_range(0.6, 1.25)
				q.off = Vector2(_r.randfn(0.0, 1.0), _r.randfn(0.0, 0.62)) * 13.0
				leaves.append(q)
	# (a few come close to the eye, one at a time)
	_near_t -= dt
	if _near_t <= 0.0:
		_near_t = _r.randf_range(4.2, 6.4)
		var q := _new_leaf(5 + _near_n % 4)
		_near_n += 1
		q.v = _r.randf_range(0.42, 0.52)
		q.m = _r.randf_range(0.86, 1.08)
		q.wr = _r.randf_range(2.6, 3.6) * signf(q.wr)
		q.wa = _r.randf_range(0.7, 1.3) * signf(q.wa)
		q.pal = [1, 0, 2, 1, 0][_near_n % 5]
		q.off = Vector2(_r.randf_range(-10, 10), _r.randf_range(-8, 8))
		leaves.append(q)
	# (one comes loose from his coat, falls before him, and the wind takes it out through the wheel)
	_coat_t -= dt * lerpf(0.6, 1.4, _w)
	if _coat_t <= 0.0:
		_coat_t = _r.randf_range(1.1, 2.2)
		var q := _new_leaf(-1)
		var from: Vector2 = [Vector2(402, 76), Vector2(420, 40), Vector2(412, 100), Vector2(436, 20), Vector2(396, 60)][_r.randi() % 5]
		q.p = _in_hall(from + ZERO + Vector2(_r.randf_range(-6, 6), _r.randf_range(-6, 6)), -2.9)
		q.u = Vector3(_r.randf_range(-0.5, 0.1), 0.15, 0.25)
		q.m = _r.randf_range(0.040, 0.054)
		q.fall = _r.randf_range(0.5, 0.8)
		q.pal = [1, 1, 2, 0][_r.randi() % 4]
		q.state = 3
		leaves.append(q)
	var down := 0
	for i in range(leaves.size() - 1, -1, -1):
		var q := leaves[i]
		q.t += dt
		q.ph += dt * q.om
		if q.way >= 0:
			q.s += dt * q.v * lerpf(0.72, 1.28, _w) * (0.62 + 0.85 * q.s)
			var z: Vector2 = _sizes[q.way]
			var s := minf(q.s, 1.25)
			q.l = lerpf(z.x, z.y, s * s * 0.55 + s * 0.45 if q.way >= 5 else s) * q.m
			q.at = _along(q.way, q.s) + q.off * (0.25 + q.s if q.t > 0.0 and q.way >= 5 else 1.0) + Vector2(cos(q.an), sin(q.an) * 0.6) * (sin(q.ph) * q.l * 0.9)
			q.an += dt * (q.wa + 1.1 * cos(q.ph))
			q.ro += dt * q.wr
			q.ti = 0.75 * sin(q.t * q.wt)
			if q.s > 1.25 or not Rect2(Vector2(base) - Vector2(80, 80), Vector2(vp.size) + Vector2(160, 160)).has_point(q.at):
				leaves.remove_at(i)
			continue
		_fall(q, dt)
		if q.state > 0:
			down += 1 if q.state < 3 else 0
		if q.at.y > base.y + vp.size.y + 12.0 or q.at.x < base.x - 14.0 or q.at.x > base.x + vp.size.x + 14.0 or q.p.z > 6.0 or q.t > 40.0:
			leaves.remove_at(i)


## Down through the air, from side to side; on the floor it slides on, comes to rest, and the next gust takes it further. (state 0 in the air,
## 1 on the floor, 3 still behind the wheel's stones)
func _fall(q: Leaf, dt: float) -> void:
	if q.state == 1:
		var hold := 0.35 + 0.5 * absf(sin(q.om * 7.0))
		var push := maxf(0.0, _w - hold) * 3.4
		q.u.x += (signf(q.u.x) * 0.45 * push - q.u.x * 1.9) * dt
		q.u.z += (push - q.u.z * 1.9) * dt
		q.p.x += q.u.x * dt
		q.p.z += q.u.z * dt
		var quick := minf(1.0, Vector2(q.u.x, q.u.z).length())
		q.an += dt * q.wa * quick * 0.8
		q.ro = lerp_angle(q.ro, signf(q.wr) * (0.75 + 0.35 * quick * sin(q.t * 11.0)), 1.0 - exp(-dt * 9.0))
		q.ti = lerpf(q.ti, 0.0, 1.0 - exp(-dt * 9.0))
	else:
		var out := lerpf(0.55, 1.75, _w)
		var k := 1.0 - exp(-dt * 1.3)
		q.u.x += (signf(q.u.x) * 0.5 * out - q.u.x) * k * 0.6
		q.u.z += ((out if q.state == 0 else out * 1.4) - q.u.z) * k
		# (it falls faster as it goes through the middle of its swing, slower at the ends)
		q.u.y += (-q.fall * (0.75 + 0.55 * cos(q.ph) * cos(q.ph)) + 0.5 * _w * maxf(0.0, 1.0 - q.t) - q.u.y) * (1.0 - exp(-dt * 2.6))
		q.p += q.u * dt
		q.p.x += cos(q.ph) * 0.42 * dt
		q.an += dt * (q.wa * 0.6 + 1.2 * cos(q.ph))
		q.ro += dt * q.wr * 0.8
		q.ti = 0.6 * sin(q.t * q.wt)
		if q.state == 3 and q.p.z > -1.4:
			var d := Vector2i(_seen(q.p))
			if d.x >= 0 and d.y >= 0 and d.x < SIZE.x and d.y < SIZE.y and not _open.get_bit(d.x, d.y):
				q.state = 0
			else:
				q.p.z = -1.4
				if q.t > 6.0:
					q.t = 99.0
		if q.p.y <= 0.0 and q.state == 0:
			q.p.y = 0.0
			q.state = 1
			q.an = 0.0 + _r.randf_range(-0.3, 0.3) + (PI if cos(q.an) < 0.0 else 0.0)
	q.at = _seen(q.p)
	q.l = q.m * FAR / maxf(0.6, 10.0 - q.p.z)


# --- drawn out of flat pieces --------------------------------------------------------------------------------------------------

func _draw_air() -> void:
	for k in ["back", "mid", "front"]:
		_n[k + ":"] = [PackedVector2Array(), PackedColorArray(), PackedInt32Array()]
	var B: Array = _n["back:"]
	var M: Array = _n["mid:"]
	var N: Array = _n["front:"]
	# (their shade on the floor, as they come down)
	for q in leaves:
		if q.way < 0 and q.state == 0 and q.p.y < 1.1 and q.p.z > -1.0:
			var f := _seen(Vector3(q.p.x, 0.0, q.p.z))
			var w := q.l * (1.0 - 0.45 * q.p.y)
			_four(M, f + Vector2(-w, 0), f + Vector2(0, -0.9), f + Vector2(w, 0), f + Vector2(0, 1.1), Color(0.03, 0.03, 0.10, 0.42 * (1.0 - q.p.y / 1.1)))
	for q in _bits:
		_bit(N if int(q[4]) != 1 else M, q)
	leaves.sort_custom(func(a: Leaf, b: Leaf) -> bool: return a.l < b.l)
	for q in leaves:
		if q.state == 3:
			_leaf(B, q)
		elif q.way < 0 and q.p.z < 0.0:
			_leaf(M, q)
		else:
			_leaf(N, q)
	for k in ["back", "mid", "front"]:
		_n[k].queue_redraw()


func _four(A: Array, a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	var n := (A[0] as PackedVector2Array).size()
	A[0].append_array(PackedVector2Array([a, b, c, d]))
	A[1].append_array(PackedColorArray([col, col, col, col]))
	A[2].append_array(PackedInt32Array([n, n + 1, n + 2, n, n + 2, n + 3]))


## (how broad a leaf is along its rib, of its greatest; the small ones by a few, the large ones by many, their edge notched)
const SMALL := [[-1.0, 0.0], [-0.45, 0.80], [0.0, 1.0], [0.5, 0.66], [1.0, 0.0]]
const LARGE := [[-1.0, 0.0], [-0.86, 0.34], [-0.66, 0.66], [-0.60, 0.58], [-0.40, 0.90], [-0.33, 0.80], [-0.10, 1.0], [-0.03, 0.88], [0.18, 0.96], [0.25, 0.82], [0.44, 0.76], [0.50, 0.62], [0.68, 0.48], [0.73, 0.36], [0.88, 0.17], [1.0, 0.0]]


## One leaf: two halves folded along its rib, each a flat piece in the ink its tilt gives it (the light comes from behind, out of the wheel, and
## shines through), the edge that stands to the light paler, the rib and the stem dark; a large one has its veins.
func _leaf(A: Array, q: Leaf) -> void:
	var ca := cos(q.an)
	var sa := sin(q.an)
	var ct := cos(q.ti)
	var st := sin(q.ti)
	var cr := cos(q.ro)
	var sr := sin(q.ro)
	var l := q.l
	var u := Vector2(ca, sa) * (ct * l)
	var w := l * (0.36 if l < 9.0 else 0.43)
	var v := Vector2(-sa * cr - ca * st * sr, ca * cr - sa * st * sr) * w
	var n := Vector2(sa * sr - ca * st * cr, -ca * sr - sa * st * cr) * w
	var nz := ct * cr
	var P: Array = _pals[q.pal]
	var large := l > 9.0
	var prof: Array = LARGE if large else SMALL
	# (folded a little; each half turns its own way to the light)
	const CF := 0.88
	const SF := 0.47
	var to := (HUB - q.at).normalized()
	var deep := clampf(HUB.distance_to(q.at) / 260.0, 0.0, 1.0)
	var halves: Array = [1.0, -1.0]
	if (ct * sr) * CF + nz * SF > -(ct * sr) * CF + nz * SF:
		halves = [-1.0, 1.0]
	for h in halves:
		var e: Vector2 = v * (CF * float(h)) + n * SF
		# (its own upright: how far it stands across the light)
		var up2: Vector2 = (n * CF - v * (SF * float(h))) / w
		var upz: float = nz * CF - ct * sr * SF * float(h)
		var lit := absf(upz) * lerpf(0.95, 0.55, deep) + absf(up2.dot(to)) * lerpf(0.25, 0.75, deep)
		var tone := 2 if lit > 0.52 else 1
		if lit > 0.93 and deep < 0.8:
			tone = 3
		elif lit < 0.24:
			tone = 0
		var col: Color = P[tone]
		var pts := PackedVector2Array()
		var ns := prof.size()
		for s in prof:
			var r: Vector2 = q.at + u * float(s[0]) + n * (0.34 * (float(s[0]) * float(s[0]) - 0.35))
			pts.append(r)
			pts.append(r + e * float(s[1]))
		_strip(A, pts, ns, col)
		# (the paler edge, on the side that looks up)
		if l > 3.6 and e.y < 0.0 and tone > 0 and tone < 3:
			for k in ns:
				pts[k * 2] = pts[k * 2].lerp(pts[k * 2 + 1], 0.52)
			_strip(A, pts, ns, P[tone + 1])
		if large:
			var vein: Color = P[maxi(0, tone - 1)]
			for k in [2, 4, 6, 8, 10, 12]:
				var s: Array = prof[k]
				var r: Vector2 = q.at + u * (float(s[0]) - 0.16) + n * (0.34 * (float(s[0]) * float(s[0]) - 0.35))
				_stroke(A, r, r + u * 0.20 + e * (float(s[1]) * 0.84), 1.0 if l < 22.0 else 1.3, vein)
	var rib: Color = P[0] if large else P[1]
	if l > 3.4:
		var b := n * (0.34 * 0.65)
		var c := n * (-0.34 * 0.35)
		_stroke(A, q.at - u + b, q.at + c, 0.9 if l < 14.0 else 1.6, rib)
		_stroke(A, q.at + c, q.at + u * 0.92 + b, 0.9 if l < 20.0 else 1.2, rib)
	_stroke(A, q.at - u * 1.36 + n * 0.32, q.at - u * 0.96 + n * 0.22, 0.9 if l < 14.0 else 1.6, P[0])


func _strip(A: Array, pts: PackedVector2Array, ns: int, col: Color) -> void:
	var at0 := (A[0] as PackedVector2Array).size()
	A[0].append_array(pts)
	var c := PackedColorArray()
	c.resize(pts.size())
	c.fill(col)
	A[1].append_array(c)
	for k in ns - 1:
		var i := at0 + k * 2
		A[2].append_array(PackedInt32Array([i, i + 1, i + 2, i + 1, i + 3, i + 2]))


func _stroke(A: Array, a: Vector2, b: Vector2, wide: float, col: Color) -> void:
	var d := (b - a).orthogonal().normalized() * (wide * 0.5)
	_four(A, a - d, a + d, b + d, b - d, col)


# --- SPARKS, GRIT, DUST --------------------------------------------------------------------------------------------------------

const SPARKS := ["fff0a4", "ffc048", "f8862c", "d8481c", "8a2418"]


func _bits_on(dt: float) -> void:
	# (out of the two pans and off the burning stone: one at a time)
	var from := [[ZERO + Vector2(256, 146), 0.24, 9.0], [ZERO + Vector2(612, 138), 0.34, 5.0], [ZERO + Vector2(304, 32), 0.75, 5.0]]
	for i in 3:
		_spark_t[i] -= dt
		if _spark_t[i] <= 0.0:
			_spark_t[i] += float(from[i][1]) * _r.randf_range(0.5, 1.9)
			_bits.append([from[i][0] + Vector2(_r.randf_range(-1, 1) * float(from[i][2]), _r.randf_range(-6, 4)), Vector2(_r.randf_range(-5, 5) - 7.0 * _w, _r.randf_range(-44, -22)), _r.randf_range(0.8, 1.9), 0.0, 0, _r.randf() * TAU, 1.0 if _r.randf() < 0.8 else 2.0])
	for i in range(_bits.size() - 1, -1, -1):
		var b: Array = _bits[i]
		b[3] += dt
		if float(b[3]) >= float(b[2]):
			_bits.remove_at(i)
			continue
		var u: Vector2 = b[1]
		match int(b[4]):
			0:
				u.x += cos(float(b[3]) * 5.0 + float(b[5])) * 40.0 * dt - 10.0 * _w * dt
				u.y += 9.0 * dt
			1:
				u.y += 260.0 * dt
			2:
				u *= exp(-dt * 5.5)
				u.y += 16.0 * dt
		b[1] = u
		b[0] += u * dt


func _bit(A: Array, b: Array) -> void:
	var p: Vector2 = (b[0] as Vector2).floor()
	var k := float(b[3]) / float(b[2])
	match int(b[4]):
		0:
			var s := float(b[6]) if k < 0.4 else 1.0
			_four(A, p, p + Vector2(s, 0), p + Vector2(s, s), p + Vector2(0, s), Color(SPARKS[mini(4, int(k * 5.0))]))
		1:
			var s := float(b[6])
			_four(A, p, p + Vector2(s, 0), p + Vector2(s, s), p + Vector2(0, s), Color("9a9db4") if s > 1.0 else Color("71758f"))
		2:
			# (DUST: a torn streak along its flight, never a ball: a long sliver, and as it ages two, then only scraps)
			var d := (b[1] as Vector2).normalized()
			if d == Vector2.ZERO:
				d = Vector2.DOWN
			var o := d.orthogonal()
			var len_ := float(b[5]) * (0.35 + 1.3 * minf(1.0, k * 2.2))
			var w := float(b[6]) * 2.6 * (1.0 - k * 0.55)
			var at_: Vector2 = b[0]
			var c := Color("a9abc0") if k < 0.35 else (Color("8488a4") if k < 0.7 else Color("62667f"))
			if k < 0.45:
				A[0].append_array(PackedVector2Array([at_ - d * len_, at_ + o * w * 0.5, at_ + d * len_ * 0.6, at_ - o * w * 0.5]))
				_quad_of(A, c)
			else:
				var gap := (k - 0.45) * 0.9
				A[0].append_array(PackedVector2Array([at_ - d * len_, at_ - d * len_ * (0.5 - gap) + o * w * 0.5, at_ - d * len_ * (0.12 + gap), at_ - d * len_ * 0.55 - o * w * 0.35]))
				_quad_of(A, c)
				A[0].append_array(PackedVector2Array([at_ + d * len_ * gap, at_ + d * len_ * 0.35 + o * w * 0.45, at_ + d * len_ * (0.72 - gap * 0.6), at_ + d * len_ * 0.30 - o * w * 0.45]))
				_quad_of(A, c)


func _quad_of(A: Array, c: Color) -> void:
	var n := (A[0] as PackedVector2Array).size() - 4
	A[1].append_array(PackedColorArray([c, c, c, c]))
	A[2].append_array(PackedInt32Array([n, n + 1, n + 2, n, n + 2, n + 3]))


# --- A GAME IS BEGUN -----------------------------------------------------------------------------------------------------------

## The wheel goes on by one stone, heavy; the light comes out of it and covers the screen; then `then` is called and the light opens on the game.
func begin(then: Callable) -> bool:
	if _go >= 0.0:
		return false
	_go = 0.0
	_then = then
	_light = Light.new()
	get_tree().root.add_child(_light)
	return true


## Tapped again: at once.
func hurry() -> void:
	if _go >= 0.0 and not _done.has("then"):
		_go = maxf(_go, FULL)


func going() -> bool:
	return _go >= 0.0


func _once(what: String, when: float) -> bool:
	if _done.has(what) or _go < when:
		return false
	_done[what] = true
	return true


func _begun(dt: float) -> void:
	_go += dt
	for k in SOUND:
		if _once("s:" + k, SOUND[k]) and _go < FULL + 0.2:
			_light.sound({"go": "pt_go_1", "roll": "pt_roll_1", "open": "pt_open_1", "clack": "pt_clack_3", "lock": "pt_lock_1"}[k], k)
	var turn: Film = F["turn"]
	var k := int(_go * 24.0) - 1
	if k >= 0:
		_n["turn"].visible = true
		_n["sign"].visible = false
		turn.show(k)
	if _go >= LOOK_UP and _up < 0.0:
		_man = "A" if _man in ["A", "BA"] else "B"
		_up = 0.0
	# (as it tears loose: grit out of the joints; as it falls into its place: the floor gives, the chains jump, dust is pushed out of every joint)
	if _once("loose", 0.125):
		_grit(8, false)
	if _once("lock", LOCK):
		_shake = [[0.045, 3], [0.045, -2], [0.05, 1], [0.05, 0]]
		_kick = 1.0
		_grit(18, true)
	var since := _go - LOCK if _go >= LOCK else _go - 0.125
	_n["dust"].visible = since >= 0.0 and since < 0.74 and (_go >= LOCK or since < 0.40)
	if _n["dust"].visible:
		var D: ShaderMaterial = _n["dust"].material
		D.set_shader_parameter("since", since)
		D.set_shader_parameter("strong", 1.0 if _go >= LOCK else 0.42)
		D.set_shader_parameter("turned", 0.5 + 0.6 * minf(1.0, _go / LOCK))
	if not _shake.is_empty():
		_room.position = -Vector2(base) + Vector2(0, float(_shake[0][1]))
		_shake[0][0] -= dt
		if float(_shake[0][0]) <= 0.0:
			_shake.pop_front()
			if _shake.is_empty():
				_room.position = -Vector2(base)
	if _go >= BURST and not _done.has("then"):
		_light.grow((_go - BURST) / (FULL - BURST), _on_screen(HUB), _dot())
	if _once("then", FULL):
		_light.full(_on_screen(HUB), _dot())
		_light.wait_for_game()
		_then.call()


## Grit out of the joints; and as the stone falls, out of the dark above what sat on the chains and the hoop.
func _grit(n: int, above: bool) -> void:
	for i in n:
		var a := _r.randf() * TAU
		var d := Vector2(sin(a), -cos(a))
		_bits.append([HUB + d * RING * _r.randf_range(0.7, 1.0), d * 40.0 + Vector2(_r.randf_range(-40, 40), _r.randf_range(-80, 0)), _r.randf_range(0.5, 0.9), 0.0, 1, 0.0, 1.0 if _r.randf() < 0.5 else 2.0])
	if above:
		for i in 26:
			_bits.append([ZERO + Vector2(_r.randf_range(-10, 600), _r.randf_range(-20, 30)), Vector2(_r.randf_range(-6, 6), _r.randf_range(0, 50)), _r.randf_range(0.5, 0.95), 0.0, 1, 0.0, 1.0 if i % 3 > 0 else 2.0])


## (where a dot of the picture is on the screen, how large it is there: title_anew.gd, whose child this is, stands where the picture does)
func _on_screen(p: Vector2) -> Vector2:
	var n: Node2D = get_parent()
	return n.get_global_transform_with_canvas() * p


func _dot() -> float:
	return (get_parent() as Node2D).scale.x


func _exit_tree() -> void:
	# (gone before the light was needed: it goes too)
	if _light != null and is_instance_valid(_light) and not _done.has("then"):
		_light.queue_free()
