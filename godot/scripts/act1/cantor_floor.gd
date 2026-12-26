## THE CANTOR'S OWN FLOOR (CANTOR_FIGHT: act1/cantor_fight_fx.gd): the sand of his gorge while he is there. The gorge laid it as one flat tone; his waves want something under them:
##   THREE CALM TONES in large shapes: a wide hollow, deepest where he stands; round it the sand as it was; and banked up along the rock, and in at the way one comes, where the light falls in,
##                    a lighter rim (it goes over into the sand outside without a seam).
##   THE WIND'S RIPPLES  long and low from one side to the other, each by itself, pointed at both ends, a lit crest with its shade under it.
##   AND THE WAVES    wipe them out: where one ran the sand lies smooth (but not in the lee of a stone), and the ripples come back slowly, the strongest first.
##   ALL THAT LAY ABOUT in it is gone, and its shade with it (white logs, dead trees, loose rocks: one walked straight through them, and seen small they were letters and crosses): his voice
##                    has swept his yard. A few great ribs stand at the foot of the rock, outside the way (`ribs`).
## It lies only on what is sand of the gorge's own ground (its numbers, solid_place.gd), so the shade of rock and stones stays where it was. All of that is reckoned once, into one picture
## (`_still`); from then on a dot costs one look at it, and only the ripples ask which wave ran over them.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const WIDE := 1232
const HIGH := 616
## (the sand's numbers in the gorge's own ground: in its shade, and in the light: canyon_anew.ts)
const SHADE := [55, 58]
const LIT := [59, 63]
const RUNS := 12
## (where the feet of a row of great ribs are, dots along it: tools/cantor_thrown.py RIBS)
const FEET := [[-45.0, -15.0, 16.0, 45.0], [-26.0, 0.0, 27.0]]
## (so long after a wave the first ripple stands again, and the last, seconds)
const BACK := Vector2(2.6, 7.5)

const WORDS := """
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float n1(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h1(vec2(i, s)), h1(vec2(i + 1.0, s)), f); }
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
"""
## What does not change: each dot's tone (and 16 more in the shade), how strong the ripple over it is, which row of the ripple it is.
const STILL := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D was : filter_nearest, repeat_disable;
uniform sampler2D ends : filter_linear, repeat_enable;
uniform vec2 o;
uniform vec2 mid;
uniform vec2 hall;
uniform float mouth;
uniform float seed;
uniform vec3 gone[8];
varying vec2 at;
//WORDS
int number(vec2 q) { return int(texelFetch(was, ivec2(clamp(q, vec2(0.0), vec2(1231.0, 615.0))), 0).r * 255.0 + 0.5); }
int shut(vec2 q) { int n = number(q); return n < 59 || n > 63 ? 1 : 0; }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = floor(at), p = q + o + 0.5, w = tile(p), d = w - mid;
	int n = number(q);
	COLOR = vec4(0.0);
	if (n >= 55 && n <= 63 && distance(w, hall) < 13.5) {
		bool shade = n < 59;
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
		vec2 g = vec2(p.x, p.y * 2.0) / 45.25;
		float toward = cos(a - mouth), up = -(d.x + d.y) * 0.7071 / max(r, 0.01);
		float wide = 0.25 + 0.75 * smoothstep(-0.1, 0.9, up) + 1.5 * smoothstep(0.35, 1.0, toward);
		float wob = 1.3 * (n2(vec2(g.x * 0.5 + seed, g.y * 0.8)) - 0.5) + 0.45 * (n2(vec2(g.x * 1.3, g.y * 2.6 + seed)) - 0.5);
		int tone = e + wob < wide ? 5 : (e + 1.6 * wob - 2.3 - 0.5 * toward > 0.0 ? 2 : 3);
		// THE RIPPLES: long lines across the picture, bowed a little, near enough of one distance
		float bow = (p.x - (mid.x - mid.y) * 32.0) / 45.25;
		float x = (g.y + 0.018 * bow * bow) / 0.42 + 1.5 * n2(vec2(g.x * 0.33 + seed, g.y * 0.5)) + 0.5 * n2(vec2(g.x * 0.9, g.y * 1.1 + seed)), line = floor(x), row = floor((x - line) * 9.5);
		float strong = 0.62 * n1(g.x * 0.42 + 37.0 * h1(vec2(line, 5.0)), line) + 0.55 * n2(vec2(g.x * 0.21 + seed * 2.0, g.y * 0.34));
		COLOR = vec4(float(tone + (shade ? 16 : 0)) / 255.0, strong / 1.2, min(row, 9.0) / 255.0, 1.0);
	}
}
"""
const LIES := """
shader_type canvas_item;
uniform sampler2D still : filter_nearest, repeat_disable;
uniform vec2 o;
uniform float now = 0.0;
uniform vec2 back = vec2(2.6, 7.5);
uniform vec3 lit[8] : source_color;
uniform vec3 shade[2] : source_color;
uniform int runs = 0;
uniform vec4 ran[12];   // where from (tiles), how far it is out, when it was there
uniform vec4 how[12];   // which way, how far to either side of it (over 3.2: all round), how fast, whether a stone breaks it
uniform vec3 stone[4];  // the singers' stones: where, half how broad
varying vec2 px;
//WORDS
float off(float x, float y) { return abs(mod(x - y + 3.14159, 6.28318) - 3.14159); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px) + 0.5;
	vec4 s = texelFetch(still, ivec2(floor(p - o)), 0);
	if (s.a < 0.5) { discard; }
	int tone = int(s.r * 255.0 + 0.5), row = int(s.b * 255.0 + 0.5);
	float strong = s.g * 1.2;
	int crest = 0;
	if (row < 4 && strong > 0.5) {
		vec2 w = tile(p);
		float age = 99.0;
		for (int i = 0; i < runs; i++) {
			vec2 d = w - ran[i].xy;
			float r = length(d);
			if (r < ran[i].z && (how[i].y > 3.2 || off(atan(d.y, d.x), how[i].x) < how[i].y)) {
				bool lee = false;
				if (how[i].w > 0.5) {
					for (int j = 0; j < 4; j++) {
						vec2 to = stone[j].xy - ran[i].xy;
						float far = length(to), along = dot(d, to) / max(far, 0.01) - far;
						lee = lee || (stone[j].z > 0.0 && far > 2.4 && along > -0.35 && along < 2.7 && abs(d.x * to.y - d.y * to.x) / max(far, 0.01) < stone[j].z * (1.0 - 0.18 * max(0.0, along)));
					}
				}
				if (!lee) { age = min(age, now - ran[i].w + (ran[i].z - r) / how[i].z); }
			}
		}
		// (the strongest of it first: each line grows from its middle to both ends)
		float k = clamp((strong - mix(1.25, 0.5, smoothstep(back.x, back.y, age))) * 7.0, 0.0, 1.0);
		crest = float(row) < floor(k * 2.0 + 0.5) ? 1 : (row >= 2 && float(row) < 2.0 + floor(k * 1.3 + 0.5) && k > 0.3 ? -1 : 0);
	}
	COLOR = vec4(tone > 15 ? shade[crest > 0 ? 1 : 0] : lit[tone + (crest > 0 ? 2 : crest)], 1.0);
}
"""
## (its tones, darkest first; the gorge's own are the second, the fourth, the sixth: 59 to 61)
const TONES: Array[Color] = [Color8(118, 78, 92), Color8(136, 90, 96), Color8(152, 103, 99), Color8(168, 116, 102), Color8(182, 129, 107), Color8(196, 142, 112), Color8(208, 156, 120), Color8(222, 174, 134)]
const DARK: Array[Color] = [Color8(70, 44, 76), Color8(81, 51, 81)]

var fx = null                # cantor_fight_fx.gd
var ready_ := false
var _place = null            # the gorge (canyon_anew.gd)
var _o := Vector2.ZERO
var _was: Image = null
var _ends := PackedFloat32Array()
var _mouth := 0.0
var _gone: Array = []
var _still: SubViewport = null
var _shown := 0
var _mat: ShaderMaterial = null
var _task := -1
## (great ribs at the rim: [where, which row of them, turned over])
var ribs: Array = []
var _stand_there: Array = []
## (the waves that ran: [where from, how far out, when, which way, how far to either side, how fast, whether a stone breaks it, which one])
var _ran: Array = []


## Whether this gorge is one that can be laid over: the one painted anew, its ground known dot by dot.
static func can(place) -> bool:
	return place != null and "_blocks" in place and "_own" in place and "HERE" in place and str(place.HERE).contains("canyon_anew")


func lay(who, place) -> void:
	fx = who
	_place = place
	var c := Iso.to_screen(fx.mid.x, fx.mid.y)
	_o = (c - Vector2(WIDE, HIGH) / 2.0).floor()
	_sweep_out()
	# (its ground is unpacked beside the game, as the gorge's own is)
	var asked: Array = []
	var box := Rect2(_o, Vector2(WIDE, HIGH))
	for k in _place._blocks:
		if Rect2(Vector2(k) * _place.BLOCK, Vector2.ONE * _place.BLOCK).intersects(box):
			asked.append([k, _place._blocks[k]["at"]])
	_task = WorkerThreadPool.add_task(_read.bind(asked, _place._path, _place._base))


func _read(asked: Array, path: String, base: int) -> void:
	var im := Image.create(WIDE, HIGH, false, Image.FORMAT_R8)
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
			if p.x < 0.0 or p.y < 0.0 or p.x >= WIDE or p.y >= HIGH:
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
	_rim(im)
	_was = im


## A FEW GREAT RIBS at the foot of the rock, one row by the left wall and one by the right: where there is flat ground in the shade about each of their feet, nobody walks there, nothing else
## stands there, and as near to his sand as may be.
func _rim(im: Image) -> void:
	var c := Iso.to_screen(fx.mid.x, fx.mid.y) - _o
	for side in [-1.0, 1.0]:
		# (where nowhere is even enough, once more on rougher ground)
		if not _row(im, c, side, 4):
			_row(im, c, side, 3)


func _row(im: Image, c: Vector2, side: float, even: int) -> bool:
	var best := INF
	var got: Array = []
	for row in 2:
		for gy in range(-66, 12):
			for gx in range(6, 70):
				var a := c + Vector2(side * gx * 8.0, gy * 4.0)
				var cost := 0.0
				for s in FEET[row]:
					var p: Vector2 = a + Vector2(-side * float(s), -float(s) / 2.0)
					if p.x < 12.0 or p.y < 6.0 or p.x > WIDE - 12.0 or p.y > HIGH - 6.0 or not _flat(im, p, even):
						cost = INF
						break
					var q := p + _o
					var w := Vector2(q.y / 16.0 + q.x / 32.0, q.y / 16.0 - q.x / 32.0) / 2.0
					var d: Vector2 = w - fx.mid
					if fx.bare_rock(w) or absf(angle_difference(d.angle(), _mouth)) < 0.5 or _stand_there.any(func(r): return (r as Rect2).has_point(q)):
						cost = INF
						break
					cost += d.length() - _ends[int((d.angle() / TAU + 0.5) * 128.0) % 128]
				if cost == INF:
					continue
				cost = cost / FEET[row].size() + 0.9 * row
				for o in fx.places:
					cost += maxf(0.0, 2.2 - (Iso.to_screen(o.x, o.y) - _o - a).length() / 45.0)
				if cost < best:
					best = cost
					var q := a + _o
					got = [Vector2(q.y / 16.0 + q.x / 32.0, q.y / 16.0 - q.x / 32.0) / 2.0, row, side > 0.0]
	if got.is_empty() or best >= 3.2:
		return false
	ribs.append(got)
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


## A wave ran out from `at`, or runs yet: `key`, which one; `r`, how far out it is.
func ran(key, at: Vector2, r: float, speed: float, way := 0.0, half := 4.0, breaks := false) -> void:
	for q in _ran:
		if q[7] == key:
			q[0] = at
			q[1] = r
			q[2] = fx.clock
			q[5] = maxf(0.6, speed)
			return
	_ran.append([at, r, fx.clock, way, half, maxf(0.6, speed), breaks, key])
	if _ran.size() > RUNS:
		_ran.pop_front()


func step() -> void:
	if _was != null and _still == null:
		WorkerThreadPool.wait_for_task_completion(_task)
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
	_ran = _ran.filter(func(q): return fx.clock - q[2] < BACK.y + 2.0)
	var a := PackedVector4Array()
	var b := PackedVector4Array()
	for q in _ran:
		a.append(Vector4(q[0].x, q[0].y, q[1], q[2]))
		b.append(Vector4(q[3], q[4], q[5], 1.0 if q[6] else 0.0))
	while a.size() < RUNS:
		a.append(Vector4.ZERO)
		b.append(Vector4.ZERO)
	_mat.set_shader_parameter("runs", _ran.size())
	_mat.set_shader_parameter("ran", a)
	_mat.set_shader_parameter("how", b)
	_mat.set_shader_parameter("now", fx.clock)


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
	M.set_shader_parameter("o", _o)
	M.set_shader_parameter("mid", fx.mid)
	M.set_shader_parameter("hall", fx.mid.floor() + Vector2(0.5, 0.5))
	M.set_shader_parameter("mouth", _mouth)
	M.set_shader_parameter("seed", 3.0)
	var gone := PackedVector3Array(_gone.slice(0, 8))
	while gone.size() < 8:
		gone.append(Vector3.ZERO)
	M.set_shader_parameter("gone", gone)
	_still = SubViewport.new()
	_still.size = Vector2i(WIDE, HIGH)
	_still.disable_3d = true
	_still.transparent_bg = true
	_still.render_target_update_mode = SubViewport.UPDATE_ONCE
	var all := ColorRect.new()
	all.size = Vector2(WIDE, HIGH)
	all.material = M
	_still.add_child(all)
	add_child(_still)
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = LIES.replace("//WORDS", WORDS)
	_mat.set_shader_parameter("still", _still.get_texture())
	_mat.set_shader_parameter("o", _o)
	_mat.set_shader_parameter("back", BACK)
	_mat.set_shader_parameter("lit", PackedColorArray(TONES))
	_mat.set_shader_parameter("shade", PackedColorArray(DARK))
	var stones := PackedVector3Array()
	for i in 4:
		stones.append(Vector3(fx.places[i].x, fx.places[i].y, 0.8) if i < fx.places.size() else Vector3.ZERO)
	_mat.set_shader_parameter("stone", stones)
	material = _mat
	visible = false
	_was = null


func _draw() -> void:
	if ready_:
		draw_rect(Rect2(_o, Vector2(WIDE, HIGH)), Color.WHITE)


func _exit_tree() -> void:
	if _task >= 0:
		WorkerThreadPool.wait_for_task_completion(_task)
		_task = -1
