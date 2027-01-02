## THE CANTOR'S OWN FLOOR (CANTOR_FIGHT: act1/cantor_fight_fx.gd): the sand of his gorge while he is there. The gorge laid it as one flat tone; his waves want something under them:
##   LIGHT AND DARK   the canyon's wall throws its shade over about a third of it, cool violet, its edge in steps, each as long as it likes, as the rim above is broken (`_shaded`).
##   THREE CALM TONES in large shapes: a wide hollow, deepest where he stands; round it the sand as it was; along the rock a lighter rim.
##   THE DRIFT        in at the way one comes lies the light sand of outside, blown in, in three tongues. (The gorge drew that edge, and the next, with a pair of compasses: `STILL` tears them.)
##   THE WIND'S RIPPLES in four large calm fields: long low ridges, bowed, pointed at both ends, one edge lit, a soft shade under it.
##   AND IT KEEPS WHAT WAS DONE ON IT: where a ring, a front or the great wall ran the sand lies smooth behind it and stays so (but not in the lee of a stone; and far out a ring is too low
##                    for it); after the great wall long thin scours point away from where he sang; the bell's pits stay as shallow dents, its furrows till a wave goes over them.
##   ALL THAT LAY ABOUT in it is gone, and its shade with it (white logs, dead trees, loose rocks: one walked straight through them, and seen small they were letters and crosses).
##   HIS OLD PIPES    a few of them, long dead, stand aslant at the foot of the rock, outside the way (`pipes`).
## It lies only on what is sand of the gorge's own ground (its numbers, solid_place.gd). All of that is reckoned once, into one picture (`_still`); from then on a dot costs one look at it and one
## at the marks, a map of a quarter of a tile that is written only where a wave runs.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (so large round his middle, dots; and so much further out where one comes in)
const WIDE := 1232
const HIGH := 616
const MORE := Vector2i(480, 112)
## (the sand's numbers in the gorge's own ground: in its shade, and in the light: canyon_anew.ts)
const SHADE := [55, 58]
const LIT := [59, 63]
## (the marks: so many cells each way, four to a tile)
const N := 96
## (the shade of the wall: over how much of his sand)
const DARK_PART := 0.33

const WORDS := """
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float n1(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h1(vec2(i, s)), h1(vec2(i + 1.0, s)), f); }
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
"""
## What does not change: each dot's tone (and 16 more in the shade), how strong the ripple over it is, which row of the ripple it is; and how far aside it looks in the marks, so that what is
## planed has a torn edge (four bits each way, and one: 0 is no floor of his).
const STILL := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D was : filter_nearest, repeat_disable;
uniform sampler2D ends : filter_linear, repeat_enable;
uniform sampler2D dark : filter_nearest, repeat_disable;
uniform vec2 o;
uniform vec2 size;
uniform vec2 mid;
uniform vec2 hall;
uniform float mouth;
uniform float seed;
uniform vec3 gone[8];
varying vec2 at;
//WORDS
int number(vec2 q) { return int(texelFetch(was, ivec2(clamp(q, vec2(0.0), size - 1.0)), 0).r * 255.0 + 0.5); }
float aside(vec2 p) {
	vec2 j = floor(clamp(vec2(n2(p / vec2(13.0, 7.0)), n2(p / vec2(12.0, 6.0) + 17.0)), vec2(0.0), vec2(0.999)) * vec2(16.0, 15.0));
	return (1.0 + j.x + 16.0 * j.y) / 255.0;
}
int shut(vec2 q) { int n = number(q); return n < 59 || n > 63 ? 1 : 0; }
bool sand(int n) { return n >= 55 && n <= 63; }
// (which of the light sands lies about there: its thin lines left out)
int about(vec2 q) {
	int a = number(q), b = number(q + vec2(5.0, 3.0)), c = number(q - vec2(5.0, 3.0));
	return a == b || a == c ? a : (b == c ? b : a);
}
// (how far within the drift that is blown in at the way: over 0 the light sand of outside)
float drift(vec2 p) {
	vec2 d = tile(p) - hall, m = vec2(cos(mouth), sin(mouth));
	float u = d.x * -m.y + d.y * m.x, r = length(d);
	float jag = 0.55 * (n2(vec2(p.x / 34.0, p.y / 9.0) + seed) - 0.5) + 0.22 * (n2(vec2(p.x / 11.0, p.y / 4.0)) - 0.5);
	float v = u + 0.5 * sin(r * 0.8 + seed);
	float t = 4.6 * exp(-pow(abs(v - 0.3) / 0.95, 1.9)) + 3.1 * exp(-pow(abs(v + 1.9) / 0.80, 1.9)) + 2.4 * exp(-pow(abs(v - 2.4) / 0.70, 1.9));
	return r - (12.9 - t) + jag;
}
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = floor(at), p = q + o + 0.5, w = tile(p), d = w - mid;
	int n = number(q);
	COLOR = vec4(0.0);
	float far = distance(w, hall), in_ = drift(p);
	if (sand(n) && far < 13.5 && in_ < 0.0) {
		bool shade = n < 59, stays = false;
		// (the shade of what is gone: whatever is not dark all round)
		if (shade) {
			for (int i = 0; i < 8; i++) {
				vec2 e = (p - gone[i].xy) / vec2(gone[i].z, gone[i].z * 0.5);
				if (gone[i].z > 0.0 && dot(e, e) < 1.0) {
					int s = 0, inner = 0;
					for (int j = 1; j <= 3; j++) {
						inner = s;
						vec2 b = vec2(float(j) * 10.0, float(j) * 5.5), l = b * 0.7;
						s += shut(q + vec2(b.x, 0.0)) + shut(q - vec2(b.x, 0.0)) + shut(q + vec2(0.0, b.y)) + shut(q - vec2(0.0, b.y)) + shut(q + l) + shut(q - l) + shut(q + vec2(l.x, -l.y)) + shut(q - vec2(l.x, -l.y));
					}
					if (s < 15 || s - inner < 4) { shade = false; }
				}
			}
		}
		float r = length(d), a = atan(d.y, d.x), e = texture(ends, vec2(a / 6.28318 + 0.5, 0.5)).r * 16.0 - r;
		vec2 g = vec2(p.x - (mid.x - mid.y) * 32.0, (p.y - (mid.x + mid.y) * 16.0) * 2.0) / 45.25;
		float up = -(d.x + d.y) * 0.7071 / max(r, 0.01);
		float wide = 0.25 + 0.75 * smoothstep(-0.1, 0.9, up);
		float wob = 1.3 * (n2(vec2(g.x * 0.5 + seed, g.y * 0.8)) - 0.5) + 0.45 * (n2(vec2(g.x * 1.3, g.y * 2.6 + seed)) - 0.5);
		int tone = e + wob < wide && in_ < -2.0 ? 5 : (e + 1.6 * wob - 2.3 - 0.5 * cos(a - mouth) > 0.0 ? 2 : 3);
		// (the shade of the wall: a cell of it is a quarter of a tile; its edge crumbles a little. The deep shade at the foot of the rocks stays as the gorge has it, but where the wall's reaches it)
		vec2 cell = (d + 0.10 * (vec2(n2(p / vec2(7.0, 4.0)), n2(p / vec2(6.0, 4.0) + 31.0)) - 0.5)) * 4.0 + 48.0;
		bool under_wall = texelFetch(dark, ivec2(clamp(cell, vec2(0.0), vec2(95.0))), 0).r > 0.5;
		if (under_wall && (n >= 59 || !shade || e > -0.35 || up > 0.05)) { shade = true; }
		else if (shade) { stays = true; }
		// (the drift stands a hand high: its foot in its own shade, or its lip lit, as it lies to the light)
		int lip = drift(p - vec2(5.0, 2.5)) > 0.0 ? -1 : 0;
		// THE RIPPLES, in four fields: where, how large, how they lie, how they are bowed
		float strong = 0.0, x = 0.0;
		for (int i = 0; i < 4; i++) {
			vec4 F = i == 0 ? vec4(-5.0, -1.2, 6.2, 4.4) : (i == 1 ? vec4(4.2, -3.6, 5.8, 3.6) : (i == 2 ? vec4(-1.2, 5.0, 6.8, 3.6) : vec4(6.2, 2.8, 5.0, 4.0)));
			vec2 B = i == 0 ? vec2(-0.10, 0.020) : (i == 1 ? vec2(0.12, 0.028) : (i == 2 ? vec2(0.05, -0.022) : vec2(-0.16, -0.026)));
			vec2 h = g - F.xy;
			float in_field = 1.0 - length(h / F.zw) + 0.42 * (n2(g * 0.45 + float(i) * 7.0 + seed) - 0.5);
			if (in_field > strong) {
				strong = in_field;
				x = (h.y + B.x * h.x + B.y * h.x * h.x) / 0.70 + 0.9 * n2(vec2(h.x * 0.36 + seed, h.y * 0.45 + float(i) * 11.0)) + 0.24 * sin(h.x * 1.15 + float(i) * 2.0) + float(i) * 40.0;
			}
		}
		float line = floor(x), row = floor((x - line) * 15.8);
		strong = clamp(strong * 3.0, 0.0, 1.0) * smoothstep(0.20, 0.50, n1(g.x * 0.30 + 37.0 * h1(vec2(line, 5.0)), line));
		// (a lip or a foot of the drift comes before a ripple)
		if (lip < 0) { tone = max(tone - 1, 1); strong = 0.0; }
		COLOR = stays ? vec4(0.0) : vec4(float(tone + (shade ? 16 : 0)) / 255.0, strong, min(row, 15.0) / 255.0, aside(p));
	} else if (sand(n) && n >= 59) {
		// (outside: the gorge's own light sands, but the edge between two of them torn, in long flat tongues)
		vec2 to = vec2(64.0 * (n2(vec2(p.x / 150.0, p.y / 17.0) + seed) - 0.5) + 20.0 * (n2(vec2(p.x / 40.0, p.y / 6.0)) - 0.5), 9.0 * (n2(p / vec2(60.0, 40.0)) - 0.5));
		bool mine = far < 13.5;
		int here = mine ? 61 : about(q), there = about(q + to);
		if (there == 60 || !sand(there) || there < 59 || distance(tile(p + to), hall) < 13.5) { there = here; }
		if (mine || there != here) {
			// (its lip toward the light)
			int tone = there >= 62 ? 6 : (there == 61 ? 5 : 3);
			if (mine && drift(p - vec2(3.0, 1.5)) < 0.0) { tone = 6; }
			COLOR = vec4(float(tone) / 255.0, 0.0, 15.0 / 255.0, aside(p));
		}
	}
}
"""
const LIES := """
shader_type canvas_item;
uniform sampler2D still : filter_nearest, repeat_disable;
uniform sampler2D marks : filter_nearest, repeat_disable;
uniform vec2 o;
uniform vec2 mid;
uniform vec2 sang;   // where he sang his last note
uniform vec3 lit[8] : source_color;
uniform vec3 shade[8] : source_color;
varying vec2 px;
//WORDS
// (the scours: long, thin, away from him; 1 on its lit edge, -1 in the soft shade beside it)
int scour(vec2 p) {
	vec2 d = tile(p) - sang;
	float r = length(d), x = (atan(d.y, d.x) / 6.28318 + 0.5) * 46.0, i = floor(x);
	float from = 2.4 + 4.6 * h1(vec2(i, 3.0)), long = 1.1 + 2.6 * h1(vec2(i, 4.0)), u = (r - from) / long;
	if (u < 0.0 || u > 1.0) { return 0; }
	float side = (x - i - 0.25 - 0.5 * h1(vec2(i, 5.0)) - 0.05 * sin(r * 1.3 + i)) * 4.1 * r, w = 1.5 * sin(3.14159 * sqrt(u));
	if (d.x + d.y < 0.4 * (d.y - d.x)) { side = -side; }
	return abs(side) < w ? 1 : (side > 0.0 && side < w + 2.0 && w > 0.5 ? -1 : 0);
}
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px) + 0.5;
	vec4 s = texelFetch(still, ivec2(floor(p - o)), 0);
	int j = int(s.a * 255.0 + 0.5) - 1;
	if (j < 0) { discard; }
	int tone = int(s.r * 255.0 + 0.5), row = int(s.b * 255.0 + 0.5), crest = 0;
	vec2 cell = (tile(p) - mid) * 4.0 + 48.0 + 1.1 * (vec2(float(j & 15), float(j >> 4)) / 15.0 - 0.5);
	vec4 m = texelFetch(marks, ivec2(clamp(cell, vec2(0.0), vec2(95.0))), 0);
	if (m.r < 0.002) {
		// (its lit edge, and the soft shade under it; toward both ends it is thinner)
		float strong = s.g;
		if (row < 6 && strong > 0.12) { crest = row < (strong > 0.45 ? 2 : 1) ? (strong > 0.3 ? 2 : 1) : (row >= 2 && row < (strong > 0.72 ? 6 : (strong > 0.4 ? 5 : 3)) ? -1 : 0); }
	} else if (m.g > 0.006) {
		crest = scour(p);
	}
	// (in the shade a ripple's edge needs one step more to be seen at all)
	int k = clamp((tone & 15) + crest + (tone > 15 && crest == 2 ? 1 : 0), 0, 7);
	COLOR = vec4(tone > 15 ? shade[k] : lit[k], 1.0);
}
"""
## The bell's furrows, as they stay: two lines, one dark, one lit; where a wave went over them after they were made they are gone. (red: lit; green: when)
const TRACE := """
shader_type canvas_item;
uniform sampler2D marks : filter_nearest, repeat_disable;
uniform vec2 mid;
varying vec2 px;
//WORDS
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = COLOR;
	vec2 p = floor(px) + 0.5, cell = (tile(p) - mid) * 4.0 + 48.0 + 1.1 * (vec2(n2(p / vec2(13.0, 7.0)), n2(p / vec2(12.0, 6.0) + 17.0)) - 0.5);
	if (texelFetch(marks, ivec2(clamp(cell, vec2(0.0), vec2(95.0))), 0).r > c.g + 0.002 || n2(p / vec2(64.0, 40.0) + 5.0) + 0.24 * (n2(p / vec2(9.0, 5.0)) - 0.5) < 0.52) { discard; }
	COLOR = c.r > 0.5 ? vec4(0.90, 0.68, 0.52, c.a) : vec4(0.30, 0.14, 0.30, c.a);
}
"""
## (its tones, darkest first; the gorge's own are the second, the fourth, the sixth, the seventh: 59 to 62)
const TONES: Array[Color] = [Color8(118, 78, 92), Color8(136, 90, 96), Color8(152, 103, 99), Color8(168, 116, 102), Color8(182, 129, 107), Color8(196, 142, 112), Color8(218, 168, 128), Color8(238, 196, 152)]
## (and the same in the shade of the wall: cooler, and bluer)
const COOL: Array[Color] = [Color8(74, 47, 78), Color8(84, 55, 85), Color8(97, 65, 95), Color8(107, 73, 101), Color8(118, 82, 107), Color8(129, 91, 113), Color8(143, 104, 121), Color8(160, 120, 130)]

var fx = null                # cantor_fight_fx.gd
var ready_ := false
var _place = null            # the gorge (canyon_anew.gd)
var _o := Vector2.ZERO
var _size := Vector2i(WIDE, HIGH)
var _was: Image = null
var _ends := PackedFloat32Array()
var _dark: Image = null
var shade_map: ImageTexture = null
var _shade_is: Image = null
var _mouth := 0.0
var _gone: Array = []
var _still: SubViewport = null
var _shown := 0
var _mat: ShaderMaterial = null
var _task := -1
## (his old pipes at the rim: [where, which])
var pipes: Array = []
var _stand_there: Array = []
## THE MARKS: when a wave last ran over each cell (seconds, and one; 0 never), and whether it was the great wall
var _marks := PackedByteArray()
var _marks_image: Image = null
var _marks_there: ImageTexture = null
var _written := false
## (how far out each wave was when it last wrote; how far its rim comes, each way round)
var _at := {}
var _traces: Traces = null


## Whether this gorge is one that can be laid over: the one painted anew, its ground known dot by dot.
static func can(place) -> bool:
	return place != null and "_blocks" in place and "_own" in place and "HERE" in place and str(place.HERE).contains("canyon_anew")


func lay(who, place) -> void:
	fx = who
	_place = place
	var c := Iso.to_screen(fx.mid.x, fx.mid.y)
	_o = (c - Vector2(WIDE, HIGH) / 2.0).floor()
	# (further out on the side one comes in at: there two sands of the gorge meet)
	var way := Vector2.ZERO
	for i in 64:
		var f := Vector2.from_angle(TAU * i / 64.0)
		if fx.bare_rock(fx.mid + f * 11.5):
			way += Iso.to_screen(f.x, f.y).normalized()
	if absf(way.x) > absf(way.y):
		_size.x += MORE.x
		_o.x -= MORE.x if way.x < 0.0 else 0
	else:
		_size.y += MORE.y
		_o.y -= MORE.y if way.y < 0.0 else 0
	_marks.resize(N * N * 2)
	_sweep_out()
	# (its ground is unpacked beside the game, as the gorge's own is)
	var asked: Array = []
	var box := Rect2(_o, _size)
	for k in _place._blocks:
		if Rect2(Vector2(k) * _place.BLOCK, Vector2.ONE * _place.BLOCK).intersects(box):
			asked.append([k, _place._blocks[k]["at"]])
	_task = WorkerThreadPool.add_task(_read.bind(asked, _place._path, _place._base))


func _read(asked: Array, path: String, base: int) -> void:
	var im := Image.create(_size.x, _size.y, false, Image.FORMAT_R8)
	for q in asked:
		var i: Image = _place._numbers(path, base, q[1])
		var at := Vector2i(Vector2(q[0]) * _place.BLOCK - _o)
		im.blit_rect(i, Rect2i(Vector2i.ZERO, i.get_size()), at)
	# (how far the light sand goes from his middle, each way round; over a narrow shade it goes on)
	var ends := PackedFloat32Array()
	var c := Iso.to_screen(fx.mid.x, fx.mid.y) - _o
	for i in 128:
		var f := Vector2.from_angle((i + 0.5) / 128.0 * TAU - PI)
		var r := 0.6
		var last := r
		while r < 13.2 and r - last < 0.8:
			var p := c + Iso.to_screen(f.x * r, f.y * r)
			if p.x < 0.0 or p.y < 0.0 or p.x >= _size.x or p.y >= _size.y:
				break
			var n := im.get_pixelv(Vector2i(p)).r8
			if n >= LIT[0] and n <= LIT[1]:
				last = r
			r += 0.16
		ends.append(last)
	for turn in 3:
		var was := ends.duplicate()
		for i in 128:
			ends[i] = (was[i] + was[(i + 1) % 128] + was[(i + 127) % 128] + was[(i + 2) % 128] + was[(i + 126) % 128]) / 5.0
	var way := Vector2.ZERO
	for i in 128:
		if ends[i] > 9.5:
			way += Vector2.from_angle((i + 0.5) / 128.0 * TAU - PI)
	_mouth = way.angle()
	_ends = ends
	_shaded(im, c)
	_rim(im)
	_was = im


## THE SHADE OF THE CANYON'S WALL: the light falls in from the upper left, along the rows of the floor (x). Row by row, half a tile each, the shade reaches so far from the rock, one row further, the
## next less far: so its edge goes in steps, as the rim's own does; as long as it must be to lie on a third of his sand.
func _shaded(im: Image, c: Vector2) -> void:
	# (each cell: 0 no sand, else how far the rock is off that way, quarters of a tile; 255 none)
	var off := PackedByteArray()
	off.resize(N * N)
	var all := 0
	for y in N:
		var since := 999
		var rock := 0
		for x in N:
			var w := Vector2(x - N / 2 + 0.5, y - N / 2 + 0.5) / 4.0
			var p := c + Iso.to_screen(w.x, w.y)
			var n := im.get_pixelv(Vector2i(p)).r8 if p.x >= 0.0 and p.y >= 0.0 and p.x < _size.x and p.y < _size.y else 0
			if n < SHADE[0] or n > LIT[1]:
				rock += 1
				if rock >= 3:
					since = 0
				continue
			rock = 0
			since += 1
			off[y * N + x] = clampi(since, 1, 255)
			all += 1 if w.length() < 10.5 else 0
	var long := 8
	var got := PackedByteArray()
	while long < 40:
		got = PackedByteArray()
		got.resize(N * N)
		var n := 0
		for y in N:
			var step_ := y / 2
			# (two rows out of three go together; now and then one stands out, or is bitten off)
			var luck: float = fx._h(step_ / 2, 71.0) * 5.0 + fx._h(step_, 72.0) * 3.0 + (3.0 if fx._h(step_, 73.0) > 0.84 else 0.0) - 4.0
			for x in N:
				var k := off[y * N + x]
				if k > 0 and k < 200 and k <= long + int(luck):
					got[y * N + x] = 255
					n += 1 if Vector2(x - N / 2 + 0.5, y - N / 2 + 0.5).length() < 42.0 else 0
		if n >= DARK_PART * all:
			break
		long += 1
	_dark = Image.create_from_data(N, N, false, Image.FORMAT_R8, got)


## A FEW OF HIS OLD PIPES at the foot of the rock: each where there is flat ground in the shade about its foot, nobody walks there, nothing else stands there, as near to his sand as may be, and
## none close by another; two to the left of him, two to the right.
func _rim(im: Image) -> void:
	var c := Iso.to_screen(fx.mid.x, fx.mid.y) - _o
	for i in 4:
		# (where nowhere is even enough, once more on rougher ground)
		if not _stands(im, c, i, 4):
			_stands(im, c, i, 3)


func _stands(im: Image, c: Vector2, i: int, even: int) -> bool:
	var best := INF
	var got: Array = []
	var side := -1.0 if i % 2 == 0 else 1.0
	for gy in range(-70, 40):
		for gx in range(4, 100):
			var a := c + Vector2(side * gx * 6.0, gy * 4.0)
			if a.x < 12.0 or a.y < 6.0 or a.x > _size.x - 12.0 or a.y > _size.y - 6.0 or not _flat(im, a, even):
				continue
			var q := a + _o
			var w := Vector2(q.y / 16.0 + q.x / 32.0, q.y / 16.0 - q.x / 32.0) / 2.0
			var d: Vector2 = w - fx.mid
			if fx.bare_rock(w) or absf(angle_difference(d.angle(), _mouth)) < 0.5 or _stand_there.any(func(r): return (r as Rect2).has_point(q)):
				continue
			var cost := d.length() - _ends[int((d.angle() / TAU + 0.5) * 128.0) % 128]
			# (the great ones behind, where they do not stand before anybody)
			cost += maxf(0.0, d.x + d.y + 3.0) * 0.6
			for o in fx.places:
				cost += maxf(0.0, 2.2 - (Iso.to_screen(o.x, o.y) - _o - a).length() / 45.0)
			for o in pipes:
				var l: float = (w - o[0]).length()
				cost += maxf(0.0, 3.4 - l) * 1.5
			if cost < best:
				best = cost
				got = [w, i]
	if got.is_empty() or best >= 4.5:
		return false
	pipes.append(got)
	return true


func _flat(im: Image, p: Vector2, even: int) -> bool:
	var n := 0
	for d in [Vector2.ZERO, Vector2(10, 0), Vector2(-10, 0), Vector2(0, 5), Vector2(0, -5)]:
		var k := im.get_pixelv(Vector2i(p + d)).r8
		if k >= LIT[0] and k <= LIT[1]:
			return false
		n += 1 if k >= SHADE[0] and k <= SHADE[1] else 0
	return n >= even


## WHAT LAY ABOUT IN HIS YARD GOES: of all that stands in the gorge within his sand, whatever one walks straight through (logs, dead trees, plants, loose rocks): it hid the hero behind a
## dotted window, and seen small it was letters and crosses. What holds one off stays.
func _sweep_out() -> void:
	var out: Array = []
	for s in _place._own:
		if not is_instance_valid(s) or not s.visible:
			continue
		var r := Rect2(s.position + s.offset, s.region_rect.size)
		var foot := Vector2(r.get_center().x, s.position.y)
		var w := Vector2(foot.y / 16.0 + foot.x / 32.0, foot.y / 16.0 - foot.x / 32.0) / 2.0
		var far: float = w.distance_to(fx.mid)
		var open := far < 8.4
		for q in 25 if open else 0:
			open = open and fx.bare_rock(w + Vector2(q % 5 - 2, q / 5 - 2) * 0.25)
		if open:
			out.append([s, r])
			_gone.append(Vector3(foot.x, foot.y, r.size.x * 0.5 + 80.0))
		elif far < 14.0:
			_stand_there.append(r.grow(8.0))
	for q in out:
		q[0].visible = false
		# (nor is anybody looked for behind it)
		for k in _place._bins:
			_place._bins[k] = _place._bins[k].filter(func(e): return e[0] != q[1])


# --- what is done on it ---

func _cell(w: Vector2, k: int, great: bool) -> void:
	var x := floori((w.x - fx.mid.x) * 4.0) + N / 2
	var y := floori((w.y - fx.mid.y) * 4.0) + N / 2
	if x >= 0 and y >= 0 and x < N and y < N:
		_marks[(y * N + x) * 2] = k
		_marks[(y * N + x) * 2 + 1] = 255 if great else 0


func _now() -> int:
	return clampi(int(fx.clock) + 1, 1, 255)


## A WAVE RUNS over it, from `at`: `key`, which one; `r`, how far out it is; the way it goes, how far to either side of that; whether a stone breaks it; how far out it still planes the sand.
func ran(key, at: Vector2, r: float, way := 0.0, half := 4.0, breaks := false, reach := 99.0, great := false) -> void:
	var from: float = _at.get(key, maxf(0.0, r - 0.4))
	if r - from < 0.18:
		return
	if _at.size() > 40:
		_at.clear()
	_at[key] = r
	var ends: PackedFloat32Array = fx.ends_from(at)
	var k := _now()
	var lee: Array = []
	if breaks:
		for q in fx.places:
			var to: Vector2 = q - at
			if to.length() > 2.4:
				lee.append([to.normalized(), to.length()])
	while from < r:
		from = minf(r, from + 0.2)
		if from > reach + 1.6:
			return
		var span := minf(PI, half)
		var n := clampi(ceili(2.0 * span * from / 0.19), 6, 420)
		for i in n:
			var a := way - span + 2.0 * span * (i + 0.5) / n
			if from > ends[int(fposmod(a / TAU + 0.5, 1.0) * 128.0) % 128] + 0.4:
				continue
			# (its reach is not the same each way: the edge of what it planed is no circle)
			if from > reach + 1.5 * (fx._h(floorf(a * 4.0), 81.0 + int(key) % 7) - 0.5):
				continue
			var f := Vector2.from_angle(a)
			var hid := false
			for q in lee:
				var along: float = f.dot(q[0]) * from - float(q[1])
				hid = hid or (along > -0.35 and along < 2.7 and absf(f.cross(q[0])) * from < 0.8 * (1.0 - 0.18 * maxf(0.0, along)))
			if not hid:
				_cell(at + f * from, k, great)
	_written = true
	if great and _mat != null:
		_mat.set_shader_parameter("sang", at)


func in_shade(w: Vector2) -> bool:
	if _shade_is == null:
		return false
	var x := floori((w.x - fx.mid.x) * 4.0) + N / 2
	var y := floori((w.y - fx.mid.y) * 4.0) + N / 2
	return x >= 0 and y >= 0 and x < N and y < N and _shade_is.get_pixel(x, y).r > 0.5


## All that he whirls the bell over.
func turned(at: Vector2, r: float) -> void:
	var k := _now()
	for y in range(-ceili(r * 4.0), ceili(r * 4.0) + 1):
		for x in range(-ceili(r * 4.0), ceili(r * 4.0) + 1):
			if Vector2(x, y).length() <= r * 4.0:
				_cell(at + Vector2(x, y) / 4.0, k, false)
	_written = true


## THE BELL'S PIT, as it stays.
func dent(at: Vector2, k: float) -> void:
	if _traces != null:
		_traces.dents.append([at, k, fx.clock])
		if _traces.dents.size() > 24:
			_traces.dents.pop_front()


## Its furrow, as it stays: `cut`, the points of it (cantor_fight_fx.gd `_cut`).
func furrow(cut: Array) -> void:
	if _traces == null or cut.size() < 4:
		return
	# (in pieces, where it goes over no sand it stops)
	var line := PackedVector2Array()
	for i in cut.size() + 1:
		var on: bool = i < cut.size() and fx.bare_rock(cut[i][0])
		if on:
			line.append(Iso.to_screen(cut[i][0].x, cut[i][0].y))
		if (not on or i == cut.size()) and line.size() > 2:
			_traces.lines.append([line, minf(1.0, (_now() + 1) / 255.0), fx.clock])
		if not on:
			line = PackedVector2Array()
	while _traces.lines.size() > 16:
		_traces.lines.pop_front()


func step() -> void:
	if _was != null and _still == null:
		preload("res://scripts/wait_beside.gd").done(_task)
		_task = -1
		_reckon()
	if _still == null:
		return
	# (its picture is there a frame after it was asked for)
	_shown += 1
	if _shown == 3:
		ready_ = true
		visible = true
		queue_redraw()
	if not ready_:
		return
	if _written:
		_written = false
		_marks_image.set_data(N, N, false, Image.FORMAT_RG8, _marks)
		_marks_there.update(_marks_image)
	if _traces.wants():
		_traces.queue_redraw()


## Once: each dot's tone and its ripple.
func _reckon() -> void:
	var far := Image.create(128, 1, false, Image.FORMAT_RF)
	for i in 128:
		far.set_pixel(i, 0, Color(_ends[i] / 16.0, 0, 0))
	var M := ShaderMaterial.new()
	M.shader = Shader.new()
	M.shader.code = STILL.replace("//WORDS", WORDS)
	M.set_shader_parameter("was", ImageTexture.create_from_image(_was))
	M.set_shader_parameter("ends", ImageTexture.create_from_image(far))
	shade_map = ImageTexture.create_from_image(_dark)
	M.set_shader_parameter("dark", shade_map)
	M.set_shader_parameter("o", _o)
	M.set_shader_parameter("size", Vector2(_size))
	M.set_shader_parameter("mid", fx.mid)
	M.set_shader_parameter("hall", fx.mid.floor() + Vector2(0.5, 0.5))
	M.set_shader_parameter("mouth", _mouth)
	M.set_shader_parameter("seed", 3.0)
	var gone := PackedVector3Array(_gone.slice(0, 8))
	while gone.size() < 8:
		gone.append(Vector3.ZERO)
	M.set_shader_parameter("gone", gone)
	_still = SubViewport.new()
	_still.size = _size
	_still.disable_3d = true
	_still.transparent_bg = true
	_still.render_target_update_mode = SubViewport.UPDATE_ONCE
	var all := ColorRect.new()
	all.size = Vector2(_size)
	all.material = M
	_still.add_child(all)
	add_child(_still)
	_marks_image = Image.create_from_data(N, N, false, Image.FORMAT_RG8, _marks)
	_marks_there = ImageTexture.create_from_image(_marks_image)
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = LIES.replace("//WORDS", WORDS)
	_mat.set_shader_parameter("still", _still.get_texture())
	_mat.set_shader_parameter("marks", _marks_there)
	_mat.set_shader_parameter("o", _o)
	_mat.set_shader_parameter("mid", fx.mid)
	_mat.set_shader_parameter("sang", fx.mid)
	_mat.set_shader_parameter("lit", PackedColorArray(TONES))
	_mat.set_shader_parameter("shade", PackedColorArray(COOL))
	material = _mat
	_traces = Traces.new()
	_traces.f = fx
	var T := ShaderMaterial.new()
	T.shader = Shader.new()
	T.shader.code = TRACE.replace("//WORDS", WORDS)
	T.set_shader_parameter("marks", _marks_there)
	T.set_shader_parameter("mid", fx.mid)
	_traces.material = T
	add_child(_traces)
	var D := Dents.new()
	D.of = _traces
	_traces.under = D
	add_child(D)
	visible = false
	_was = null
	_shade_is = _dark


func _draw() -> void:
	if ready_:
		draw_rect(Rect2(_o, Vector2(_size)), Color.WHITE)


func _exit_tree() -> void:
	if _task >= 0:
		preload("res://scripts/wait_beside.gd").done(_task)
		_task = -1


## The furrows that stay: drawn anew only when one is added, and while it comes.
class Traces extends Node2D:
	const COMES := 0.7
	var f
	var under: Node2D = null
	var lines: Array = []
	var dents: Array = []
	var _till := 0.0
	var _had := 0

	func wants() -> bool:
		var n := lines.size() * 100 + dents.size()
		if n != _had:
			_had = n
			_till = f.clock + 1.6
		if f.clock < _till + 0.1:
			under.queue_redraw()
			return true
		return false

	func _draw() -> void:
		for q in lines:
			var k := clampf((f.clock - float(q[2])) / COMES, 0.0, 1.0)
			if k > 0.0:
				draw_polyline(q[0], Color(0.0, q[1], 0.0, 0.13 * k), 11.0)
				draw_set_transform(Vector2(-1, -1))
				draw_polyline(q[0], Color(0.0, q[1], 0.0, 0.12 * k), 6.0)
				draw_set_transform(Vector2(3, 4))
				draw_polyline(q[0], Color(1.0, q[1], 0.0, 0.20 * k), 3.0)


## The bell's pits that stay: shallow, the side toward the light dark, the one across from it lit.
class Dents extends Node2D:
	const W := 72
	const H := 40
	static var _pics: Array = []
	var of = null

	func _draw() -> void:
		while _pics.size() < 4:
			_pics.append(_paint(_pics.size()))
		for q in of.dents:
			var k := clampf((of.f.clock - float(q[2]) - 0.7) / 0.8, 0.0, 1.0)
			if k > 0.0:
				var s := Iso.to_screen(q[0].x, q[0].y).round()
				var z := Vector2(W, H) * float(q[1])
				draw_texture_rect(_pics[int(absf(q[0].x * 31.0 + q[0].y * 17.0)) % 4], Rect2((s - z / 2.0).round(), z.round()), false, Color(1, 1, 1, k))

	static func _paint(i: int) -> ImageTexture:
		var im := Image.create(W, H, false, Image.FORMAT_RGBA8)
		var hh := func(a: float, b: float) -> float: return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)
		for y in H:
			for x in W:
				var d := Vector2((x + 0.5 - W / 2.0) / (W / 2.0), (y + 0.5 - H / 2.0) / (H / 2.0))
				var a := d.angle()
				var r := d.length() / (0.87 + 0.07 * sin(a * [3.0, 2.0, 4.0, 3.0][i] + 1.0 + i * 1.7) + 0.05 * sin(a * [7.0, 5.0, 6.0, 8.0][i] + 2.0 + i))
				var sun := -(d.x * 0.86 + d.y * 0.5) / maxf(d.length(), 0.01)
				var c := Color(0, 0, 0, 0)
				var out: float = hh.call(floorf(a * 5.0), 1.0 + i)
				if r < 0.66:
					# (its floor, a breath darker; nearer the light its wall throws shade over it)
					c = Color(0.26, 0.10, 0.30, 0.34 if r > 0.26 + 0.16 * out and sun > 0.0 else 0.19)
				elif r < 0.88:
					# (the wall away from the light in the dark, the one across from it lit, neither all along: no line is drawn round it)
					c = Color(0.24, 0.09, 0.28, 0.44) if sun > 0.12 else (Color(0.96, 0.76, 0.57, 0.34) if sun < -0.42 and out > 0.2 else Color(0.26, 0.10, 0.30, 0.10))
				elif r < 0.98:
					c = Color(0.96, 0.76, 0.57, 0.28) if sun > 0.62 and out > 0.34 else (Color(0.24, 0.09, 0.28, 0.16) if sun < -0.55 else Color(0, 0, 0, 0))
				im.set_pixel(x, y, c)
		return ImageTexture.create_from_image(im)
