## THE SLAB THE UNFINISHED TIPS UP (act1/unfinished_fight_fx.gd): the hall's own floor of that very place, lifted. Its top is what lay there a moment ago, joint for joint
## and mark for mark (the paving's rule, unfinished_floor.gd `bed`; the sun's picture, tools/unfinished_sun.ts: saw marks, dust, chips), his chalk still along its edges,
## sand running off it as it tips; its sides broken, in two beds of stone; its underside raw dark rock with the old mortar's roots where the joints were.
extends RefCounted

const Floor := preload("res://scripts/act1/unfinished_floor.gd")
const FINE := 24
const BITS := 15
## (UV: the slab's own place, 0 to 1 along and across it; 2 more: seen from under; below 0: a side, its colour as it is given)
const LOOK := """
shader_type canvas_item;
uniform vec3 who = vec3(0.0); // (the middle of the hero, and how far open: he shows through it, every other dot)
uniform sampler2D paving : filter_nearest, repeat_disable; // (red: how light each slab is; green: a joint)
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 from = vec2(0.0);
uniform vec2 along = vec2(1.0, 0.0);
uniform vec2 across = vec2(0.0, 1.0);
uniform sampler2D beam : filter_nearest, repeat_disable;
uniform vec4 beam_at = vec4(0.0);
uniform float day = 1.0;
uniform float slides = 0.0; // (how much sand runs off it now)
uniform float run = 0.0;    // (and how far it has run)
uniform float wide = 3.0;
uniform float long_ = 3.0;
uniform vec3 suns[5];
uniform vec3 shades[5];
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h2(vec2 p) { return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453); }
void fragment() {
	if (who.z > 0.0) {
		float q = length((floor(at / 2.0) * 2.0 - who.xy) / vec2(34.0, 48.0));
		ivec2 c = ivec2(floor(at / 2.0));
		if (q < who.z && (((c.x + c.y) & 1) == 0 || (q < 0.62 && (c.x & 1) == 0))) discard;
	}
	vec4 light = COLOR;
	if (UV.x >= 0.0) {
		bool under = UV.x > 1.5;
		vec2 u = under ? UV - 2.0 : UV, w = from + along * u.x + across * u.y, t = u * vec2(long_, wide);
		vec4 p = texture(paving, (w - box.xy) / box.zw);
		int k;
		float sun = day;
		if (!under) {
			k = 2 + int(p.r * 255.0 + 0.5) - 1;
			if (beam_at.z > 0.0) {
				int n = int(texture(beam, (w - beam_at.xy) / beam_at.zw).r * 255.0 + 0.5);
				sun = n > 0 && n < 5 ? 1.0 : 0.0; // (the shade that lay on it lies on it still)
				k += n == 3 ? 1 : (n == 2 || n == 4) ? -1 : 0;
			}
			if (p.g > 0.5) k = 0;
			// (sand and grit going down it, faster and faster)
			float lane = floor(t.y * 24.0), off = h2(vec2(lane, 3.0));
			if (slides > 0.0 && off < slides * 0.26 && fract(t.x * 0.7 - run * (0.7 + off) + h2(vec2(lane, 8.0))) < 0.1 + 0.12 * h2(vec2(lane, 1.0))) k = 4;
		} else {
			float r = h2(t * vec2(2.6, 4.2) + floor(t.y * 4.2) * 0.4), r2 = h2(t * 15.0 + 50.0);
			k = r > 0.72 ? 1 : 0;
			if (r2 > 0.92) k += 1;
			// (the mortar's roots: lumps of it along where the joints are)
			vec2 b = 1.4 / vec2(24.0) / box.zw, q = (w - box.xy) / box.zw;
			float near = max(p.g, max(texture(paving, q + vec2(b.x, b.y)).g, texture(paving, q - vec2(b.x, b.y)).g));
			if (near > 0.5 && h2(t * 9.0 + 20.0) > 0.3) k = h2(t * 17.0) > 0.5 ? 4 : 3;
		}
		k = clamp(k, 0, 4);
		vec3 c = under ? mix(shades[k], suns[k], k > 2 ? 0.45 * day : 0.12 * day) * (k > 2 ? 0.8 : 0.72) : mix(shades[k], suns[k], sun);
		light.rgb *= c;
	}
	COLOR = light;
}
"""
static var _shader: Shader = null

var mat: ShaderMaterial
var _rag: Array = []       # how far each piece of its four sides has broken in, 0 to 1 of a dot's worth: [side][piece]
var _deep: Array = []


func begin(from: Vector2, along: Vector2, across: Vector2, day: float, place) -> void:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = LOOK
	mat = ShaderMaterial.new()
	mat.shader = _shader
	var lo := from.min(from + along).min((from + across).min(from + along + across)).floor()
	var hi := from.max(from + along).max((from + across).max(from + along + across)).ceil()
	var img := Image.create(int(hi.x - lo.x) * FINE, int(hi.y - lo.y) * FINE, false, Image.FORMAT_RG8)
	img.fill(Color(0, 1, 0))
	for y in range(int(lo.y), int(hi.y)):
		var x := lo.x
		while x < hi.x:
			var b := Floor.bed(Vector2(x + 0.01, y + 0.5))
			var a := ((b.position - lo) * FINE).round()
			var e := ((b.end - lo) * FINE).round()
			var r := Floor.h2(int(roundf(b.position.x * 2.0)), y, 301)
			img.fill_rect(Rect2i(Vector2i(a) + Vector2i.ONE, Vector2i(e - a) - Vector2i.ONE).intersection(Rect2i(Vector2i.ZERO, img.get_size())), Color((1.0 if place != null or r < 0.86 else 2.0) / 255.0, 0, 0))
			x = maxf(b.end.x, x + 0.25)
	mat.set_shader_parameter("paving", ImageTexture.create_from_image(img))
	mat.set_shader_parameter("box", Vector4(lo.x, lo.y, hi.x - lo.x, hi.y - lo.y))
	mat.set_shader_parameter("from", from)
	mat.set_shader_parameter("along", along)
	mat.set_shader_parameter("across", across)
	mat.set_shader_parameter("long_", along.length())
	mat.set_shader_parameter("wide", across.length())
	mat.set_shader_parameter("day", day)
	mat.set_shader_parameter("suns", PackedColorArray([Color("#a88870"), Color("#c6a482"), Color("#dcbc94"), Color("#e8cca2"), Color("#f6e6c2")]))
	mat.set_shader_parameter("shades", PackedColorArray([Color("#26305a"), Color("#364a72"), Color("#46587e"), Color("#58698f"), Color("#7485a8")]))
	var beam = Floor.beam_of(place)
	if beam != null:
		mat.set_shader_parameter("beam", beam)
		mat.set_shader_parameter("beam_at", place.beam_at)
	for s in 4:
		var a: Array = []
		var d: Array = []
		for i in BITS:
			a.append(randf_range(0.0, 0.022) + (randf_range(0.02, 0.045) if randf() < 0.28 else 0.0))
			d.append(randf_range(0.72, 1.12))
		_rag.append(a)
		_deep.append(d)


func turn(slides: float, run: float) -> void:
	mat.set_shader_parameter("slides", slides)
	mat.set_shader_parameter("run", run)


## Its outline, broken: piece by piece round its four sides, [u, v] of each corner; `side` alone gives that side's.
func edge(side: int) -> PackedVector2Array:
	var o := PackedVector2Array()
	for i in BITS:
		for e in [i, i + 1]:
			var k := clampf(float(e) / BITS, 0.05 if e == 0 else 0.0, 0.95 if e == BITS else 1.0)
			var g: float = _rag[side][i]
			match side:
				0: o.append(Vector2(g, k))
				1: o.append(Vector2(k, 1.0 - g))
				2: o.append(Vector2(1.0 - g, 1.0 - k))
				3: o.append(Vector2(1.0 - k, g))
	return o


func deep(side: int, i: int) -> float:
	return _deep[side][i]
