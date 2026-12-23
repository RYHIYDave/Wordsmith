## THE SALT WORM'S BEAM (salt_worm.gd BREATH): he has swallowed a sunset and spits it out. No line of light but a torrent, torn as fire is: one
## stream out of his mouth, bent down onto the lake and away along it. Every edge of it hard, few tones, in the picture's own dots.
##   DRAWN IN   sand, drops and threads of light off the lake into his throat (`drink`); he glows from within, neck plate by neck plate (his
##     own shader: salt_worm.gd INK `rise`, `glare`)
##   THE BEAM   strips of one shader (BEAM) among what stands, each sorted by the ground under it; its tongues lean back the way it came from
##   BELOW HIM  the same strips once more, upside down, dim and rippled: all the water shows
##   THE GROUND one sheet over the lake (BURNT): it keeps for each way round him when he last burnt there (`_when`, one row of 256 numbers), and
##     shows the lake's own pieces white-hot, orange, then dark glass; ahead of the beam it splits
##   ITS LIGHT  a hot edge on the hero's near side, long shadows from him, his foes and the slabs it heaves up; the lake round it goes darker
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const PXA := 45.255
const PXB := 22.627
const PXZ := 39.192
## (how far round the ground remembers, degrees either way; where the stream meets the lake, and ends, tiles from him)
const ROUND := 84.0
const LAND := 5.4
const REACH := 17.0
## How long the ground glows, and hurts, after him; how long till the last dark glass has gone under.
const GLOWS := 1.1
const COOL := 3.0
const HALF := 74.0
const MOST := 84

const NOISE := """
float h1(float n) { n = fract(n * 0.1031); n *= n + 33.33; return fract(n * (n + n)); }
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
// (straight from one height to the next: what is cut by it has corners)
float f1(float x, float s) { float i = floor(x); return mix(h1(i + s), h1(i + 1.0 + s), x - i); }
float f2(vec2 p) { vec2 i = floor(p), f = p - i; return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
"""

## UV: how far along it, and how far to a side, picture pixels.
const BEAM := """
shader_type canvas_item;
uniform float now = 0.0;
uniform float front = 0.0;
uniform float back = -200.0;
uniform float land = 200.0;
uniform float long = 900.0;
uniform float k = 1.0;
uniform float water = 0.0;
varying vec2 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
""" + NOISE + """
void fragment() {
	vec2 to = floor(wp / 2.0) * 2.0 + 1.0 - wp;
	if (water > 0.5) to.x += 5.0 * sin(floor(wp.y / 3.0) * 0.9 + now * 3.0) + 9.0 * (h1(floor(wp.y / 3.0) + floor(now * 9.0) * 7.0) - 0.5);
	vec2 q = UV + dFdx(UV) * to.x / dFdx(wp.x) + dFdy(UV) * to.y / dFdy(wp.y);
	float s = q.x, d = q.y, a = abs(d), side = d < 0.0 ? 11.0 : 47.0;
	// (what flies in it flies forward; the further from its middle the further it is left behind)
	float run = s - now * 1050.0, torn = run + a * 2.3;
	float wide = mix(30.0, 17.0, smoothstep(0.0, 70.0, s)) + 11.0 * smoothstep(land * 0.55, land * 1.1, s) + 12.0 * smoothstep(long - 130.0, long - 20.0, s);
	wide *= k * (0.66 + 0.62 * f1(run / 150.0, 3.0));
	wide += 14.0 * (1.0 - smoothstep(0.0, 70.0, front - s)) * step(s, front);
	float lick = f1(torn / 31.0, side);
	float e = wide * (0.60 + 0.58 * f1(torn / 19.0, side + 5.0)) + k * 62.0 * lick * lick * lick * lick;
	if (s > front - 46.0 * f1(d / 9.0 + floor(now * 24.0) * 3.0, 9.0) || s < back + 60.0 * f1(d / 8.0, 2.0) || s < a * 0.85 - 4.0 + 12.0 * f1(d / 7.0 - now * 20.0, 6.0)) discard;
	float u = a / max(e, 1.0);
	// (its core goes from side to side within it)
	float core = abs(d - wide * 0.34 * (f1(run / 88.0, 71.0) - 0.5) * 2.0) / max(e, 1.0);
	vec3 c;
	if (u > 1.0) {
		// (rags of it, off by themselves, thinning)
		float rag = f2(vec2((run * 0.9 + a * 2.6) / 30.0, d / 7.0 + side));
		if (rag < 0.70 + 0.30 * clamp((a - e) / 34.0, 0.0, 1.0)) discard;
		c = rag > 0.90 ? vec3(1.0, 0.69, 0.44) : (rag > 0.80 ? vec3(1.0, 0.31, 0.54) : vec3(0.75, 0.13, 0.42));
	} else {
		float j = 0.20 * (f2(vec2(torn / 26.0, d / 6.0)) - 0.5);
		float bar = f2(vec2(torn / 74.0, d / 3.6 + 20.0));
		if (core + j < 0.36) c = vec3(1.0, 0.985, 0.90);
		else if (u + j < 0.60) c = vec3(1.0, 0.93, 0.60);
		else if (u + j < 0.80) c = vec3(1.0, 0.72, 0.36);
		else if (u + j < 0.92) c = vec3(0.96, 0.40, 0.36);
		else c = vec3(0.66, 0.09, 0.38);
		// (darker slivers lying in it, the way it flies)
		if (bar > 0.80 && u > 0.18) c = u < 0.55 ? vec3(1.0, 0.76, 0.40) : vec3(0.80, 0.20, 0.36);
	}
	float al = 1.0;
	if (water > 0.5) { c = mix(c, vec3(0.42, 0.24, 0.42), 0.42) * vec3(0.84, 0.72, 0.84); al = 0.62; if (h2(vec2(floor(wp.y / 2.0), floor(wp.x / 24.0 + now * 2.0))) > 0.80) discard; }
	COLOR = vec4(c, al * COLOR.a);
}
"""

## WHERE IT STRIKES: a crown of it torn up out of the lake, leaning the way it flies. UV: from the place itself, up is less, picture pixels.
const SPLASH := """
shader_type canvas_item;
uniform float now = 0.0;
uniform float lean = 0.0;
varying float size;
void vertex() { size = COLOR.a; }
""" + NOISE + """
void fragment() {
	vec2 q = floor(UV / 2.0) * 2.0 + 1.0;
	q.x -= lean * max(-q.y, 0.0);
	q.y *= q.y > 0.0 ? 2.6 : 0.86;
	float r = length(q) / size, a = atan(q.x, -q.y);
	// (torn sheets of it, heaped and leaning the way it flies: no ray of it straight, no two of a size, rags let go above)
	a += 0.35 * sin(r * 0.07 - now * 6.0);
	float sheet = f2(vec2(a * 1.7 + 30.0, now * 5.0)), tear = f2(vec2(a * 5.5 + 60.0, r / 17.0 - now * 8.0)), bit = f2(vec2(a * 13.0 + 90.0, r / 8.0 - now * 13.0));
	float R = 26.0 + 74.0 * sheet * sheet * (0.45 + 0.9 * tear) + 22.0 * tear;
	float u = r / R;
	if (u > 1.0) { if (u > 1.55 || bit < 0.66 + 0.5 * (u - 1.0)) discard; u = 0.95 - 0.5 * (bit - 0.66); }
	else u += 0.26 * (bit - 0.5);
	vec3 c = u < 0.40 ? vec3(1.0, 0.985, 0.90) : (u < 0.60 ? vec3(1.0, 0.93, 0.60) : (u < 0.78 ? vec3(1.0, 0.72, 0.36) : (u < 0.90 ? vec3(0.96, 0.40, 0.36) : vec3(0.66, 0.09, 0.38))));
	COLOR = vec4(c, 1.0);
}
"""

## THE LAKE WHERE HE HAS BURNT IT. (after salt.gd SKY: `water`, `now`, `wp`)
const BURNT := """
uniform vec2 mid;
uniform sampler2D burnt : filter_nearest;
uniform float t = 0.0;
// (which way the beam lies, degrees; which way it is going; how far ahead of it the lake splits; how bright it is)
uniform float ang = 0.0;
uniform float going = 1.0;
uniform float ahead = 0.0;
uniform float lit = 0.0;
uniform float reach = 17.0;
float nz(vec2 p) {
	vec2 i = floor(p), f = p - i;
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
float at_of(float th) { return texelFetch(burnt, ivec2(int(clamp((th + 84.0) / 168.0, 0.0, 1.0) * 255.0), 0), 0).r; }
void fragment() {
	vec2 p = floor(wp) + 0.5;
	vec2 f = (p - mid) / vec2(45.255, 22.627);
	float r = length(f), th = degrees(atan(f.x, f.y));
	if (r < 3.6 || r > 18.6 || abs(th) > 84.0) discard;
	float d = (th - ang) * going;
	float on = max(max(at_of(th), at_of(th - 5.0)), at_of(th + 5.0));
	bool was = t - on < 3.4, soon = d > -3.0 && d < ahead + 5.0;
	float off_line = r * abs(sin(radians(th - ang)));
	bool near = lit > 0.0 && off_line < 3.6 && abs(th - ang) < 80.0;
	if (!was && !soon && !near) discard;
	vec4 c = vec4(0.0);
	// (the light of it lying on the lake: level slivers, thick by it, few further off)
	if (near) {
		float row = floor(p.y / 2.0), x = p.x / 26.0 + r2(vec2(row, 3.0)) * 9.0;
		vec2 g = vec2(floor(x), row);
		float much = lit * exp(-off_line * 0.95) * (1.0 - smoothstep(16.0, 18.5, r));
		float n = r2(g + floor(now * 11.0) * 1.7);
		if (n < much * 0.62 && x - g.x < 0.15 + 0.85 * r2(g.yx + 3.0)) c = vec4(n < much * 0.22 ? vec3(1.0, 0.90, 0.60) : (n < much * 0.5 ? vec3(1.0, 0.58, 0.42) : vec3(0.80, 0.26, 0.48)), 1.0);
	}
	if (was) {
		// (THE FURROW: ploughed the way it flew, in long torn strands; each strand cools at its own pace, its thin places first)
		float wob = 1.5 * (nz(vec2(r * 1.3, th * 0.11)) - 0.5);
		float strand = nz(vec2((th + wob) * 0.62 + 90.0, r * 0.42 + 9.0)), fine = nz(vec2((th + wob) * 1.9 + 190.0, r * 1.15));
		float age = t - at_of(th + wob * 1.4) + 0.85 * (strand - 0.5) + 0.30 * (fine - 0.5);
		float true_age = t - at_of(th);
		float inner = 4.2 + 1.5 * fine, outer = reach - 1.3 + 1.9 * strand;
		if (r > inner && r < outer && true_age < 3.4) {
			// (its strands stand up out of it: a lit side and a dark)
			float up = nz(vec2((th + wob + 0.45) * 0.62 + 90.0, r * 0.42 + 9.0)) - strand;
			vec3 m = vec3(0.0);
			if (true_age < 1.1) {
				float h = age + (up > 0.045 ? -0.12 : (up < -0.045 ? 0.16 : 0.0));
				m = h < 0.09 ? vec3(1.0, 0.985, 0.88) : (h < 0.22 ? vec3(1.0, 0.92, 0.58) : (h < 0.44 ? vec3(1.0, 0.70, 0.34) : (h < 0.70 ? vec3(0.96, 0.44, 0.24) : (h < 0.98 ? vec3(0.70, 0.18, 0.24) : vec3(0.32, 0.06, 0.20)))));
				c = vec4(m, 1.0);
			} else if (age < 2.0 + 1.1 * fine) {
				// (dark glass: the evening in it, long and dim; its last heat in the deepest seams)
				vec3 seen = water(p + vec2(230.0 * (strand - 0.5), 420.0 * (strand - 0.5)));
				m = mix(vec3(0.070, 0.040, 0.13), seen, up > 0.07 ? 0.62 : (up < -0.05 ? 0.05 : 0.24));
				if (strand < 0.30 && true_age < 2.0 && fine > 0.42) m = true_age < 1.45 ? vec3(0.62, 0.13, 0.22) : vec3(0.34, 0.06, 0.20);
				if (up > 0.115) m = vec3(0.70, 0.55, 0.70);
				c = vec4(m, 1.0);
			}
		}
	}
	if (d > 0.0 && d < ahead && c.a < 0.5 || d > 0.0 && d < ahead && was) {
		// (AHEAD OF IT the lake splits, long ways: light comes up in the cracks, each piece out of its place)
		vec2 u = vec2(th / 5.2, log(r / 3.6) * 4.2), b = floor(u), best = b;
		float d1 = 9.0, d2 = 9.0;
		for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
			vec2 q = b + vec2(float(x), float(y));
			vec2 w = q + 0.5 + 0.86 * (vec2(r2(q + 61.0), r2(q.yx + 17.0)) - 0.5) - u;
			float e = dot(w, w);
			if (e < d1) { d2 = d1; d1 = e; best = q; } else if (e < d2) d2 = e;
		}
		float edge = (sqrt(d2) - sqrt(d1)) * r * 0.09, h = r2(best + 5.0), g = r2(best.yx + 9.0);
		float k = 1.0 - d / max(ahead, 0.1), away = 3.6 * exp((best.y + 0.5) / 4.2);
		if (away > 4.1 && away < reach + 0.8 * g && h < 0.25 + k * 1.1) {
			if (edge < 0.030 + 0.05 * k * g) c = vec4(k > 0.55 ? vec3(1.0, 0.90, 0.60) : (k > 0.25 ? vec3(1.0, 0.52, 0.56) : vec3(1.0, 0.90, 0.88)), 1.0);
			else if (edge < 0.08 + 0.07 * k) c = vec4(0.20, 0.06, 0.24, 1.0);
			else if (c.a < 0.5) c = vec4(water(p + (vec2(h, g) - 0.5) * vec2(300.0, 220.0) * (0.4 + k)) * (0.72 + 0.45 * h), 1.0);
		}
	}
	if (c.a < 0.5) discard;
	COLOR = c;
}
"""

## A figure's own shape in one tone: its hot edge, its shadow.
const FLAT := """
shader_type canvas_item;
varying vec4 tone;
uniform bool numbers = false;
void vertex() { tone = COLOR; }
void fragment() { vec4 c = textureLod(TEXTURE, UV, 0.0); if (c.a < 0.3 || numbers && c.r < 0.002) discard; COLOR = tone; }
"""

const TONES := [Color("#fff6d8"), Color("#ffb878"), Color("#f2e8da"), Color("#a890ac")]

var W
var S
var on := false
## (his mouth, picture pixels; which way round, degrees; how strong; where its front and its tail are along it)
var _mouth := Vector2.ZERO
var _mid := Vector2.ZERO
var _at := Vector2.ZERO
var _ang := 0.0
var _k := 0.0
var _front := 0.0
var _back := -200.0
var _land := 200.0
var _long := 900.0
var _line := PackedVector2Array()
var _low := PackedFloat32Array()
var _far := PackedFloat32Array()
var _nodes: Array = []
var _mat: ShaderMaterial
var _wet: ShaderMaterial
var _sheet: Node2D
var _shade: Node2D
var _shade2: Node2D
var _night: Node2D
var _edge: Node2D
var _deep: Node2D
var _foot: Array = []
var _when := PackedFloat32Array()
var _row: ImageTexture
var _bits: Array = []
var _puffs: Array = []
var _drink: Array = []
var _rears: Array = []
var _smoke: ImageTexture
var _t := 0.0
var _dark := 0.0


func begin(worm) -> void:
	W = worm
	S = worm.salt
	_when.resize(256)
	_when.fill(-99.0)


## All that is drawn of it, made once, as he first draws breath.
func ready_now() -> void:
	if _sheet != null:
		return
	_mat = _shaded(BEAM)
	_wet = _shaded(BEAM)
	_wet.set_shader_parameter("water", 1.0)
	var img := Image.create_from_data(256, 1, false, Image.FORMAT_RF, _when.to_byte_array())
	_row = ImageTexture.create_from_image(img)
	_sheet = Node2D.new()
	_sheet.material = S._made(S.SKY + BURNT)
	_sheet.material.set_shader_parameter("burnt", _row)
	_sheet.draw.connect(func(): _sheet.draw_rect(Rect2(_mid + Vector2(-845, -10), Vector2(1690, 440)), Color.WHITE))
	_shade = Node2D.new()
	_shade.material = _shaded(FLAT)
	_shade.draw.connect(_draw_shade.bind(false))
	# (the figures whose pictures are numbers)
	_shade2 = Node2D.new()
	_shade2.material = _shaded(FLAT)
	_shade2.material.set_shader_parameter("numbers", true)
	_shade2.draw.connect(_draw_shade.bind(true))
	_night = Node2D.new()
	_night.draw.connect(func(): _night.draw_rect(S._seen(), Color(0.07, 0.02, 0.17, 0.34 * _dark)))
	var g: Node = S._tell_n.get_parent()
	for n in [_night, _sheet, _shade, _shade2]:
		g.add_child(n)
		g.move_child(n, S._tell_n.get_index())
	_deep = Node2D.new()
	_deep.material = _wet
	_deep.draw.connect(_draw_deep)
	W._under.add_child(_deep)
	_edge = Node2D.new()
	_edge.material = _shaded(FLAT)
	_edge.draw.connect(_draw_edge)
	S.stands.add_child(_edge)
	# (the stream from his mouth to the lake is one piece, the rest seven, each sorted by the ground under it)
	for i in 8:
		var n := Node2D.new()
		n.draw.connect(_draw_part.bind(n, i))
		S.stands.add_child(n)
		var b := Node2D.new()
		b.material = _mat
		b.show_behind_parent = true
		b.draw.connect(_draw_strip.bind(b, i))
		n.add_child(b)
		_nodes.append([n, b])
	for i in 2:
		var n := Node2D.new()
		n.material = _shaded(SPLASH)
		n.draw.connect(_draw_foot.bind(n, i))
		S.stands.add_child(n)
		_foot.append(n)
	_smoke = _puff()
	_show(false)


func _shaded(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func _show(yes: bool) -> void:
	for q in _nodes:
		q[1].visible = yes
	for n in _foot:
		n.visible = yes
	_edge.visible = yes
	_deep.visible = yes


## Its steam, three tones and eight pictures of one heap coming to rags, worked out once (64 KB).
func _puff() -> ImageTexture:
	const D := 40
	var img := Image.create(D * 8, D, false, Image.FORMAT_RGBA8)
	var no := FastNoiseLite.new()
	no.seed = 5
	no.frequency = 0.075
	no.fractal_octaves = 2
	for f in 8:
		var u := f / 7.0
		for y in D:
			for x in D:
				var p := Vector2(x - D / 2.0 + 0.5, y - D / 2.0 + 0.5) / (D * 0.5)
				var h := 0.86 - p.length() + 0.75 * no.get_noise_3d(x, y + f * 4.0, f * 6.0) - 0.62 * u * u
				if h < 0.0:
					continue
				var l := -p.y * 0.6 - p.x * 0.3 + 0.9 * no.get_noise_3d(x + 60.0, y + f * 4.0, f * 6.0)
				img.set_pixel(f * D + x, y, Color("#fdeee6") if l > 0.24 else (Color("#e0bcc8") if l > -0.14 else Color("#a884ac")))
	return ImageTexture.create_from_image(img)


## Everything of it gone at once.
func clear() -> void:
	on = false
	_when.fill(-99.0)
	for l in [_bits, _puffs, _drink, _rears]:
		l.clear()
	_dark = 0.0
	if _sheet != null:
		_row.update(Image.create_from_data(256, 1, false, Image.FORMAT_RF, _when.to_byte_array()))
		_sheet.material.set_shader_parameter("ahead", 0.0)
		_sheet.material.set_shader_parameter("lit", 0.0)
		_show(false)
		_dim(0.0)


## Whether a place of the lake still glows from him, and hurts.
func hot(p: Vector2) -> bool:
	var d := p - _at
	var a := (d.x - d.y) / sqrt(2.0)
	var b := (d.x + d.y) / sqrt(2.0)
	var r := sqrt(a * a + b * b)
	var th := rad_to_deg(atan2(a, b))
	if r < 4.4 or r > REACH - 0.5 or absf(th) > ROUND:
		return false
	return _t - _when[int((th + ROUND) / (ROUND * 2.0) * 255.0)] < GLOWS


# --- once a step ---

## He is at it, out of `at`: `shown` the way his head is seen to look, `ang` the way the beam lies, `k` how strong it is (0, not yet or no
## more), `since` how long it has burnt this time; the lake splits `ahead` degrees on, `way` (1 or -1).
func set_to(at: Vector2, shown: float, ang: float, k: float, since: float, ahead: float, way: float) -> void:
	ready_now()
	_at = at
	_mid = Iso.to_screen(at.x, at.y)
	var h := deg_to_rad(shown)
	_mouth = _mid + Vector2(sin(h) * 2.7 * PXA, cos(h) * 2.7 * PXB - 4.2 * PXZ)
	var was := _ang
	var fresh := not on
	_ang = ang
	on = k > 0.0
	_k = k
	_sheet.material.set_shader_parameter("ang", ang)
	_sheet.material.set_shader_parameter("going", way)
	_sheet.material.set_shader_parameter("ahead", ahead)
	_sheet.material.set_shader_parameter("lit", k)
	if not on:
		return
	_lay()
	_front = 90.0 + since * 5200.0
	# (what it lies over now burns; nothing of the way between is left out)
	if _front > _long:
		var a := int((minf(ang, ang if fresh else was) - 3.4 + ROUND) / (ROUND * 2.0) * 255.0)
		var b := int((maxf(ang, ang if fresh else was) + 3.4 + ROUND) / (ROUND * 2.0) * 255.0)
		for i in range(maxi(a, 0), mini(b, 255) + 1):
			_when[i] = _t


## Where it lies now: a bend from his mouth down to the lake, then straight along it.
func _lay() -> void:
	var h := deg_to_rad(_ang)
	var d := Vector2(sin(h), cos(h))
	var g := func(far: float, z: float) -> Vector2: return _mid + Vector2(d.x * far * PXA, d.y * far * PXB - z * PXZ)
	var bend: Vector2 = g.call(LAND - 0.9, 0.9)
	var land: Vector2 = g.call(LAND + 1.1, 0.3)
	_line.clear()
	_low.clear()
	_far.clear()
	for i in 11:
		var u := i / 10.0
		_line.append(_mouth.lerp(bend, u).lerp(bend.lerp(land, u), u))
		_low.append(lerpf(lerpf(4.2, 0.9, u), lerpf(0.9, 0.3, u), u) * PXZ)
	for i in range(1, 15):
		_line.append(g.call(lerpf(LAND + 1.1, REACH - 0.6, i / 14.0), 0.3))
		_low.append(0.3 * PXZ)
	var s := 0.0
	for i in _line.size():
		if i > 0:
			s += _line[i].distance_to(_line[i - 1])
		_far.append(s)
	_land = _far[10]
	_long = s


func step(dt: float) -> void:
	_t = W._t
	if _sheet == null:
		return
	_row.update(Image.create_from_data(256, 1, false, Image.FORMAT_RF, _when.to_byte_array()))
	_sheet.material.set_shader_parameter("t", _t)
	_sheet.material.set_shader_parameter("mid", _mid)
	_dark = move_toward(_dark, 1.0 if on else 0.0, dt * (9.0 if on else 2.2))
	_dim(_dark)
	_show(on)
	if on:
		for m in [_mat, _wet]:
			m.set_shader_parameter("now", _t)
			m.set_shader_parameter("front", _front)
			m.set_shader_parameter("back", _back)
			m.set_shader_parameter("land", _land)
			m.set_shader_parameter("long", _long)
			m.set_shader_parameter("k", 1.0 if _k > 0.6 else _k)
		var d := _dir()
		for i in 2:
			var p := _ground(LAND + 0.4 if i == 0 else REACH - 0.5)
			_foot[i].visible = _front > (_land if i == 0 else _long)
			_foot[i].position = p + Vector2(0, 3)
			_foot[i].material.set_shader_parameter("now", _t + i * 3.0)
			_foot[i].material.set_shader_parameter("lean", clampf(d.x * 0.9, -0.8, 0.8))
			_foot[i].queue_redraw()
		_throw(dt)
	for q in _bits.duplicate():
		q["t"] += dt
		q["vz"] -= 17.0 * dt
		q["z"] += q["vz"] * dt
		q["p"] += q["v"] * dt
		q["r"] += q["spin"] * dt
		if q["z"] < 0.0 and q["vz"] < 0.0:
			_bits.erase(q)
			if q["s"] > 9.0:
				S.ring(_tile(q["p"]), 24.0)
	for l in [_puffs, _drink, _rears]:
		for q in l.duplicate():
			q["t"] += dt
			if q["t"] >= q["life"]:
				l.erase(q)
	for i in 8:
		_nodes[i][0].position = _sorted(i)
		_nodes[i][0].queue_redraw()
		_nodes[i][1].queue_redraw()
	if on or _dark > 0.0:
		_shade.queue_redraw()
		_shade2.queue_redraw()
		_deep.queue_redraw()
		var h = W.hero
		if h != null and is_instance_valid(h):
			_edge.position = h.position - Vector2(0, 1)
			_edge.queue_redraw()


func _dir() -> Vector2:
	return Vector2(sin(deg_to_rad(_ang)), cos(deg_to_rad(_ang)))


## The ground `far` tiles from him along it, picture pixels.
func _ground(far: float) -> Vector2:
	var d := _dir()
	return _mid + Vector2(d.x * far * PXA, d.y * far * PXB)


func _tile(p: Vector2) -> Vector2:
	return Vector2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5


## The ground under a part of it: what it is sorted by among what stands.
func _sorted(i: int) -> Vector2:
	return (_ground(LAND) if i == 0 else _ground(LAND + 1.1 + (i - 0.5) * (REACH - 0.6 - LAND - 1.1) / 7.0)).round()


## The lake and all that lies on it a little darker while it burns: what glows, and who stands there, stays as it was.
func _dim(k: float) -> void:
	_night.visible = k > 0.0
	_night.queue_redraw()


# --- what it throws ---

func _throw(dt: float) -> void:
	var d := _dir()
	var fly := Vector2(d.x * PXA, d.y * PXB)
	var n := dt * 30.0
	if _front < _land:
		return
	# (shards: many where it ends, some where it comes down, a few all along)
	for i in 5:
		if randf() > n or _bits.size() >= MOST:
			continue
		var end := i < 3 and _front > _long
		var far := REACH - 0.6 if end else (LAND + 0.4 if i == 3 else randf_range(LAND + 1.0, REACH - 1.0))
		var out := Vector2.from_angle(randf() * TAU) * Vector2(PXA, PXB) * randf_range(0.6, 3.0)
		_bits.append({"p": _ground(far) + out * 0.2, "v": out + fly * (randf_range(0.5, 3.2) if end else 0.6), "z": 0.1, "vz": randf_range(3.0, 9.5) if i < 4 else randf_range(2.5, 5.0), "r": randf() * TAU, "spin": randf_range(-11.0, 11.0),
			"s": randf_range(3.0, 7.0) if randf() < 0.6 else randf_range(7.0, 11.0), "h": randf(), "t": 0.0})
	# (steam, off the lake behind it)
	if randf() < 0.55 * n and _puffs.size() < 22:
		var far2 := REACH - 0.8 if randf() < 0.4 else randf_range(LAND, REACH)
		var lee := deg_to_rad(_ang - float(_sheet.material.get_shader_parameter("going")) * randf_range(5.0, 15.0))
		_puffs.append({"p": _mid + Vector2(sin(lee) * far2 * PXA, cos(lee) * far2 * PXB), "up": randf_range(46.0, 92.0), "to": randf_range(-24.0, 24.0), "t": 0.0, "life": randf_range(0.7, 1.3), "s": randf_range(1.0, 2.0), "z": 6.0})
	# (the lake's own pieces heaved up on the side it goes toward: they stand a moment, lit on its side, their shadows running off)
	if randf() < 0.34 * n and _rears.size() < 12:
		var w := float(_sheet.material.get_shader_parameter("going"))
		var e := deg_to_rad(_ang + w * randf_range(3.0, 7.0))
		var far3 := randf_range(LAND + 0.6, REACH - 1.5)
		var hh := randf_range(16.0, 38.0)
		_rears.append({"p": _mid + Vector2(sin(e) * far3 * PXA, cos(e) * far3 * PXB), "h": hh, "w": hh * randf_range(0.45, 0.8), "a": randf_range(-0.4, 0.4), "c": randf(), "t": 0.0, "life": randf_range(0.4, 0.7)})
		S.ring(_tile(_rears[-1]["p"]), 40.0)


## Off the lake into his throat, `n` more of them: threads of light, drops, chips of salt.
func drink(at: Vector2, shown: float, n: int) -> void:
	ready_now()
	_at = at
	_mid = Iso.to_screen(at.x, at.y)
	_mouth = _mid + Vector2(sin(deg_to_rad(shown)) * 2.5 * PXA, cos(deg_to_rad(shown)) * 2.5 * PXB - 4.2 * PXZ)
	for i in n:
		if _drink.size() > 130:
			return
		var a := deg_to_rad(shown + randf_range(-105.0, 105.0))
		var r := randf_range(4.5, 11.0)
		_drink.append({"p": _mid + Vector2(sin(a) * r * PXA, cos(a) * r * PXB), "turn": randf_range(-90.0, 90.0), "t": 0.0, "life": randf_range(0.42, 0.75), "kind": randi() % 5, "h": randf()})


## Where one of them is, `u` of its way in: along the lake first, then up.
func _going_in(q: Dictionary, u: float) -> Vector2:
	var v := clampf(u, 0.0, 1.0)
	v = v * v * 0.8 + v * 0.2
	var foot := Vector2(_mouth.x, _mid.y + 40.0)
	var p: Vector2 = (q["p"] as Vector2).lerp(foot, v)
	p += (foot - (q["p"] as Vector2)).orthogonal().normalized() * float(q["turn"]) * sin(v * PI)
	return p.lerp(_mouth, smoothstep(0.35, 1.0, v))


# --- drawn ---

func _strip(n: Node2D, from: int, to: int, off: Vector2, deep: bool) -> void:
	for i in range(from, to):
		var q := PackedVector2Array()
		var uv := PackedVector2Array()
		for e in [[i, -1.0], [i + 1, -1.0], [i + 1, 1.0], [i, 1.0]]:
			var j: int = e[0]
			var a := _point(maxi(j - 1, 0), deep)
			var b := _point(mini(j + 1, _line.size() - 1), deep)
			q.append(_point(j, deep) + (b - a).normalized().orthogonal() * HALF * e[1] - off)
			uv.append(Vector2(_far[j], HALF * e[1]))
		n.draw_primitive(q, PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]), uv)


func _point(i: int, deep: bool) -> Vector2:
	return _line[i] + (Vector2(0, 2.0 * _low[i]) if deep else Vector2.ZERO)


func _draw_strip(b: Node2D, i: int) -> void:
	if on and _line.size() == 25:
		var off: Vector2 = _nodes[i][0].position
		if i == 0:
			_strip(b, 0, 10, off, false)
		else:
			_strip(b, 8 + i * 2, 10 + i * 2, off, false)


func _draw_deep() -> void:
	if on and _line.size() == 25:
		_strip(_deep, 0, 24, Vector2.ZERO, true)


func _draw_foot(n: Node2D, i: int) -> void:
	var r := (0.62 if i == 0 else 1.25) * minf(_k, 1.0)
	var R := Rect2(-150, -130, 300, 175)
	n.draw_polygon(PackedVector2Array([R.position, Vector2(R.end.x, R.position.y), R.end, Vector2(R.position.x, R.end.y)]), PackedColorArray([Color(1, 1, 1, r), Color(1, 1, 1, r), Color(1, 1, 1, r), Color(1, 1, 1, r)]),
		PackedVector2Array([R.position, Vector2(R.end.x, R.position.y), R.end, Vector2(R.position.x, R.end.y)]))


## Which part of it a place on the screen is sorted with.
func _part_of(p: Vector2) -> int:
	var best := 0
	for i in 8:
		if absf(_nodes[i][0].position.y - p.y) + 0.3 * absf(_nodes[i][0].position.x - p.x) < absf(_nodes[best][0].position.y - p.y) + 0.3 * absf(_nodes[best][0].position.x - p.x):
			best = i
	return best


func _draw_part(n: Node2D, i: int) -> void:
	var o := n.position
	for q in _rears:
		if _part_of(q["p"]) == i:
			_draw_rear(n, q, o)
	# (steam and shards two parts on: the parts between lie under them, and cut none off)
	for q in _puffs:
		if mini(_part_of(q["p"]) + 2, 7) == i:
			var u: float = q["t"] / q["life"]
			var d: float = 40.0 * floorf(q["s"] + 0.5)
			var p: Vector2 = q["p"] - o + Vector2(q["to"] * u, -q["z"] - q["up"] * (1.0 - (1.0 - u) * (1.0 - u)))
			n.draw_texture_rect_region(_smoke, Rect2((p - Vector2(d, d) / 2.0).round(), Vector2(d, d)), Rect2(int(u * 7.99) * 40, 0, 40, 40), Color(1.0, 0.93, 0.92, 0.88) if u < 0.3 else Color(0.86, 0.78, 0.90, 0.80))
	for q in _bits:
		if mini(_part_of(q["p"]) + 2, 7) == i:
			_draw_bit(n, q["p"] - o - Vector2(0, q["z"] * PXZ), q["r"], q["s"], q["h"], q["t"] < 0.22)
	if i == 0:
		for q in _drink:
			var u: float = q["t"] / q["life"]
			var a := _going_in(q, u) - o
			var b := _going_in(q, u - 0.06 - 0.10 * q["h"]) - o
			if q["kind"] == 4:
				_draw_bit(n, a, u * 9.0 + q["h"] * 6.0, 9.0 * (1.0 - 0.5 * u), q["h"], false)
				continue
			# (a sliver, thick before and thin behind)
			var s := (a - b).orthogonal().normalized() * (4.4 if q["h"] > 0.7 else 2.6) * (1.0 - 0.4 * u)
			n.draw_primitive(PackedVector2Array([a + s, a - s, b]), PackedColorArray([[Color("#fff4e6"), Color("#ffb070"), Color("#fff0a0"), Color("#f0a0b4")][q["kind"]]]), PackedVector2Array())


## One shard, two of its sides seen: one in the fire's light, one in its own shade.
func _draw_bit(n: Node2D, p: Vector2, turned: float, s: float, h: float, hot_yet: bool) -> void:
	var flat_y := 0.45 + 0.5 * absf(sin(turned * 0.7 + h * 6.0))
	var v: Array = []
	for i in 4:
		var a: float = turned + [0.0, 1.5, 3.0, 4.5][i] + h
		v.append((p + Vector2(cos(a), sin(a) * flat_y) * s * [1.0, 0.72, 0.9, 0.8][i]).round())
	n.draw_primitive(PackedVector2Array([v[0], v[1], v[2]]), PackedColorArray([TONES[0] if hot_yet else TONES[2]]), PackedVector2Array())
	n.draw_primitive(PackedVector2Array([v[0], v[2], v[3]]), PackedColorArray([TONES[1] if hot_yet else TONES[3]]), PackedVector2Array())


static func _risen(q: Dictionary) -> float:
	var t: float = q["t"]
	return minf(1.0, t / 0.09) * clampf((float(q["life"]) - t) / 0.16, 0.0, 1.0)


func _draw_rear(n: Node2D, q: Dictionary, o: Vector2) -> void:
	var p: Vector2 = (q["p"] - o).round()
	var k := _risen(q)
	var up := Vector2(sin(q["a"]), -cos(q["a"])) * float(q["h"]) * k
	var w: float = q["w"]
	# (the side the fire is on)
	var s := signf(_near(q["p"]).x - q["p"].x)
	var a := p + Vector2(-w, 2)
	var b := p + Vector2(w, 0)
	var c := p + up + Vector2(w * 0.5, 5.0 * k)
	var d := p + up * 0.86 + Vector2(-w * 0.62, 0)
	var m := p + up * 0.45 + Vector2(w * (q["c"] - 0.5), 0)
	n.draw_primitive(PackedVector2Array([a, b, c, d]), PackedColorArray([Color("#6b5c85")]), PackedVector2Array())
	n.draw_primitive(PackedVector2Array([b, c, m] if s > 0.0 else [a, d, m]), PackedColorArray([Color("#ffd49a")]), PackedVector2Array())
	n.draw_primitive(PackedVector2Array([c, d, m]), PackedColorArray([Color("#dccdc9")]), PackedVector2Array())
	n.draw_line(b if s > 0.0 else a, c if s > 0.0 else d, Color("#fffbe0"), 2.0)


## The place of the lake under it that is nearest to `p`, picture pixels.
func _near(p: Vector2) -> Vector2:
	return Geometry2D.get_closest_point_to_segment(p, _ground(4.4), _ground(REACH))


## LONG SHADOWS, away from it: whoever stands there, laid along the lake from his own feet; the slabs' the same.
func _draw_shade(numbers: bool) -> void:
	var n := _shade2 if numbers else _shade
	if not on:
		return
	for who in [W.hero] + (S.monsters.list if S.monsters != null else []):
		if who == null or not is_instance_valid(who) or who.get("_sprite") == null or not who._sprite.visible or who.get("dead") == true:
			continue
		if numbers != (who._sprite.material != null and who._sprite.material.has_meta("figure")):
			continue
		var by: Vector2 = who.position - _near(who.position)
		var far := (by * Vector2(1.0, 2.0)).length()
		if far < 14.0 or far > 420.0:
			continue
		var up := -by / far * lerpf(2.1, 1.2, far / 420.0)
		_figure(n, who, Transform2D(Vector2(1, 0) if absf(up.y) > 0.3 else Vector2(0.8, 0.3 * signf(up.x)), up, who.position), Color(0.10, 0.04, 0.17, 0.62 * _k))
	n.draw_set_transform_matrix(Transform2D.IDENTITY)


## A hot edge on whichever side of the hero it is.
func _draw_edge() -> void:
	var h = W.hero
	if not on or h == null or not is_instance_valid(h) or not h._sprite.visible:
		return
	var by: Vector2 = _near(h.position) - h.position
	var far := (by * Vector2(1.0, 2.0)).length()
	if far > 460.0:
		return
	var to := Vector2(signf(by.x) * 2.0 if absf(by.x) > 6.0 else 0.0, 2.0 if by.y > 24.0 else (-2.0 if by.y < -24.0 else 0.0))
	for i in ([2, 1] if far < 200.0 else [1]):
		_figure(_edge, h, Transform2D(0.0, to * i), Color("#ff8a50") if i == 2 or far > 320.0 else Color("#fff0b0"))
	_edge.draw_set_transform_matrix(Transform2D.IDENTITY)


## A figure's own picture as it is showing now, laid by `how` from its feet.
func _figure(on_n: Node2D, who, how: Transform2D, c: Color) -> void:
	var s: Sprite2D = who._sprite
	if s.texture == null:
		return
	var m := how * Transform2D(0.0, s.scale, 0.0, s.position)
	var size: Vector2 = s.region_rect.size if s.region_enabled else s.texture.get_size()
	var o := s.offset - (size / 2.0 if s.centered else Vector2.ZERO)
	if s.flip_h:
		m = m * Transform2D(Vector2(-1, 0), Vector2(0, 1), Vector2(2.0 * o.x + size.x, 0))
	on_n.draw_set_transform_matrix(m)
	if s.region_enabled:
		on_n.draw_texture_rect_region(s.texture, Rect2(o, size), s.region_rect, c)
	else:
		on_n.draw_texture(s.texture, o, c)
