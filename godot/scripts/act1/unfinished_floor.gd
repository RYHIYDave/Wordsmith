## THE FLOOR OF THE UNFINISHED'S HALL, BROKEN (act1/unfinished_fight_fx.gd lays it, only in his new fight): what a rock, a fist, a torn-out block and his shove leave.
## No picture of a hole: a small MAP of how deep the floor is there, seen from straight above, CELL cells a tile, and a shader that looks down into it as the game's
## camera looks: where its way meets a wall there are courses of stone, where it meets the ground below, rubble, in the sun or not as the hall's own light falls.
## The holes are the floor's own slabs (`bed`, the paving's one rule, src/art/quarry_anew.ts bedAt), broken in steps; the cracks run in its joints.
extends Node2D

const SEEN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D deep : filter_nearest, repeat_disable;
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0); // (its corner and its size, tiles)
uniform float cell = 0.03125;
uniform float open = 1.0; // (a cleft closing: how much of its breadth is open)
uniform sampler2D beam : filter_nearest, repeat_disable;
uniform vec4 beam_at = vec4(0.0);
uniform float clock = 0.0;
uniform float trickles = 0.0;
varying vec2 at;
const vec3 SHADE[5] = { vec3(0.110, 0.102, 0.220), vec3(0.180, 0.180, 0.345), vec3(0.262, 0.278, 0.450), vec3(0.345, 0.372, 0.541), vec3(0.455, 0.470, 0.620) };
const vec3 WARM[3] = { vec3(0.408, 0.314, 0.439), vec3(0.560, 0.408, 0.439), vec3(0.720, 0.540, 0.460) };
const vec3 LIT[4] = { vec3(0.610, 0.470, 0.430), vec3(0.745, 0.600, 0.510), vec3(0.860, 0.730, 0.575), vec3(0.980, 0.920, 0.780) };
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h2(vec2 p) { return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453); }
float down(vec2 w) {
	vec2 q = (w - box.xy) / box.zw;
	if (q.x < 0.0 || q.y < 0.0 || q.x >= 1.0 || q.y >= 1.0) return 0.0;
	vec4 t = texture(deep, q);
	return t.g > open ? 0.0 : floor(t.r * 63.75 + 0.5);
}
bool sunny(vec2 w) {
	if (beam_at.z <= 0.0) return false;
	int n = int(texture(beam, (w - beam_at.xy) / beam_at.zw).r * 255.0 + 0.5);
	return n > 0 && n < 5;
}
void fragment() {
	vec2 s = floor(at) + 0.5, w = vec2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5;
	float d0 = down(w);
	bool day = sunny(w);
	vec3 c = vec3(0.0);
	float a = 1.0;
	if (d0 <= 0.0) {
		// (the lip on this side: the slab's broken edge, pale where the light strikes it)
		float x = down(w - vec2(cell * 1.3, 0.0)), y = down(w - vec2(0.0, cell * 1.3));
		if (max(x, y) < 3.0) a = 0.0;
		c = day ? (max(x, y) > 6.0 ? LIT[3] : LIT[2]) : SHADE[4];
	} else {
		vec2 p = w;
		float d = 0.0, h = d0;
		for (int i = 0; i < 44; i++) {
			if (h <= d) break;
			d += 1.0;
			p = w - vec2(d / 32.0);
			h = down(p);
		}
		if (d0 <= 6.0 && h <= 0.0) c = day ? vec3(0.300, 0.215, 0.310) : SHADE[0]; // (a crack: too narrow for its walls to be seen)
		else if (h < d - 1.5) {
			// A WALL: courses, their joints one above the other never in line; its upper edge has the light, its foot the dark
			bool left = down(p + vec2(cell * 1.6, 0.0)) > h + 1.0;
			float u = (left ? p.y : p.x) * 32.0, under = d - h, q = floor(d / 8.0), long_ = 15.0 + 9.0 * h2(vec2(q, 3.0)), v = u / long_ + q * 0.43;
			int k = (left ? 3 : 2) - int(q) / 2;
			if (h2(vec2(floor(v), q + 7.0)) > 0.7) k += 1;
			if (d - q * 8.0 < 1.0 || fract(v) * long_ < 1.2) k -= 1;
			c = SHADE[clamp(k, 0, 4)];
			if (under < 2.5) c = day ? (h <= 0.0 ? LIT[1] : WARM[2]) : SHADE[4];
			else if (day && under < 6.0 && h2(vec2(u / 5.0, 9.0)) > 0.35) c = WARM[left ? 1 : 0];
			else if (day && h > 0.0 && !left) c = WARM[clamp(k, 0, 2)]; // (a step within: the lit ground before it shines on it)
			// (a little of the dust still runs down it)
			if (trickles > 0.0 && h2(vec2(u / 2.0, 21.0)) > 0.93 && fract(d / 34.0 - clock * 0.9 + h2(vec2(u / 2.0, 5.0))) < 0.13) c = day ? LIT[2] : SHADE[4];
		} else {
			// THE GROUND BELOW: broken stone, lit where the sun gets over the edge
			float r = h2(p / cell / 4.0 + 40.0), r2 = h2(p / cell / 2.0 + 90.0);
			bool sun = sunny(p);
			for (int i = 1; i < 12; i++) {
				float g = float(i) * 0.075;
				if (down(p - vec2(0.952, 0.305) * g) < h - 41.0 * g) { sun = false; break; }
			}
			int k = r > 0.86 ? 1 : r < 0.12 ? -1 : 0;
			if (r2 > 0.9) k += 1;
			c = sun ? LIT[clamp(1 + k, 0, 2)] : SHADE[clamp((h > 26.0 ? 0 : h > 14.0 ? 1 : 2) + k, 0, 3)];
			if (!sun && day && h < 16.0 && r > 0.6) c = WARM[r > 0.85 ? 1 : 0];
		}
	}
	COLOR = vec4(c, a * COLOR.a);
}
"""
static var _shader: Shader = null
static var _beam: Texture2D = null
static var _beam_of: Image = null

var box := Rect2()
var cells := 32
var _map: Image
var _tex: ImageTexture
var _mat: ShaderMaterial
var _rng := RandomNumberGenerator.new()
## (one slab beside it that has tilted up: its corners on the floor, its raised side first; and how high)
var tilted: Array = []
var _path: Array = []


# --- the paving's one rule (quarry_anew.ts bedAt, shapes.ts h2) ---
static func _i32(n: int) -> int:
	n &= 0xffffffff
	return n - 0x100000000 if n >= 0x80000000 else n


static func h2(i: int, j: int, s: int) -> float:
	var n := _i32(_i32(i * 374761393) + _i32(j * 668265263) + _i32(s * 1442695041))
	n = _i32(_i32(n ^ ((n & 0xffffffff) >> 13)) * 1274126177)
	n = _i32(_i32(n ^ ((n & 0xffffffff) >> 15)) * 1911520717)
	return float((n ^ ((n & 0xffffffff) >> 16)) & 0xffffffff) / 4294967296.0


## The slab that lies at a place: from where to where, tiles.
static func bed(p: Vector2) -> Rect2:
	var j := int(floorf(p.y))
	var o := (j & 1) * 0.25 + floorf(h2(j, 3, 41) * 12.0) / 2.0
	var u := (p.x + o) * 2.0
	var c := int(floorf(u / 12.0))
	var s := int(floorf(u - c * 12.0))
	var a := 0
	while true:
		var q := h2(c * 12 + a, j, 42)
		var l := mini(12 - a, 2 if q < 0.38 else 3 if q < 0.75 else 4)
		if 12 - a - l == 1:
			l = 12 - a if 12 - a - 2 > 1 and 12 - a <= 4 else l - 1
		if s < a + l or l <= 0:
			return Rect2((c * 12 + a) / 2.0 - o, j, maxi(l, 1) / 2.0, 1.0)
		a += l
	return Rect2()


## The hall's sun (quarry_anew.gd `beam`) as a picture for a shader, made once.
static func beam_of(place) -> Texture2D:
	if place == null or not is_instance_valid(place) or place.get("beam") == null:
		return null
	if _beam_of != place.beam:
		_beam_of = place.beam
		_beam = ImageTexture.create_from_image(place.beam)
	return _beam


# --- the map ---
func begin(at: Vector2, r: float, fine: int, place) -> void:
	cells = fine
	box = Rect2((at - Vector2(r, r)).floor(), Vector2.ONE * ceilf(r * 2.0 + 1.0))
	_rng.seed = hash(at)
	_map = Image.create(int(box.size.x) * cells, int(box.size.y) * cells, false, Image.FORMAT_RG8)
	if _shader == null:
		_shader = Shader.new()
		_shader.code = SEEN
	_mat = ShaderMaterial.new()
	_mat.shader = _shader
	_mat.set_shader_parameter("box", Vector4(box.position.x, box.position.y, box.size.x, box.size.y))
	_mat.set_shader_parameter("cell", 1.0 / cells)
	var sun = beam_of(place)
	if sun != null:
		_mat.set_shader_parameter("beam", sun)
		_mat.set_shader_parameter("beam_at", place.beam_at)
	material = _mat
	show_behind_parent = true
	# (whole till something breaks: a map never handed over reads as white, and the whole hall was a pit for as long as his shove had not moved half a tile)
	shown()


func shown() -> void:
	if _tex == null:
		_tex = ImageTexture.create_from_image(_map)
		_mat.set_shader_parameter("deep", _tex)
	else:
		_tex.update(_map)
	queue_redraw()


func turn(clock: float, open: float, trickles: float) -> void:
	_mat.set_shader_parameter("clock", clock)
	_mat.set_shader_parameter("open", open)
	_mat.set_shader_parameter("trickles", trickles)


func _draw() -> void:
	var P := PackedVector2Array()
	for c in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
		var w: Vector2 = box.position + box.size * c
		P.append(Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0))
	draw_colored_polygon(P, Color.WHITE)


func _fill(r: Rect2, d: float) -> void:
	var a := ((r.position - box.position) * cells).round()
	var b := ((r.end - box.position) * cells).round()
	_map.fill_rect(Rect2i(Vector2i(a), Vector2i(b - a).max(Vector2i.ONE)).intersection(Rect2i(Vector2i.ZERO, _map.get_size())), Color(d * 4.0 / 255.0, 0, 0))


## A piece of the floor gone, its edges broken in steps (a side that is a joint of the paving stays nearly straight).
func gone(r: Rect2, d: float, rough := 0.13) -> void:
	_fill(r.grow(-rough * 0.5), d)
	for side in 4:
		var long_: float = r.size.x if side < 2 else r.size.y
		var u := 0.0
		while u < long_ - 0.02:
			var w := minf(_rng.randf_range(0.09, 0.3), long_ - u)
			var o := _rng.randf_range(0.0, rough)
			match side:
				0: _fill(Rect2(r.position.x + u, r.position.y + o, w, rough * 1.5 - o), d)
				1: _fill(Rect2(r.position.x + u, r.end.y - rough * 1.5, w, rough * 1.5 - o), d)
				2: _fill(Rect2(r.position.x + o, r.position.y + u, rough * 1.5 - o, w), d)
				3: _fill(Rect2(r.end.x - rough * 1.5, r.position.y + u, rough * 1.5 - o, w), d)
			u += w


## A crack from a corner of the hole along the joints, turning where they turn, over a slab's corner at its end; thinner and thinner.
func crack(from: Vector2, way: float, long_: float) -> void:
	var p := Vector2(from.x, roundf(from.y))
	var gone_ := 0.0
	var turn_ := -1.0 if _rng.randf() < 0.5 else 1.0
	var thin := func(l: float) -> float: return maxf(1.0, 3.2 * (1.0 - l / long_)) / cells
	while gone_ < long_:
		# (along the row's joint, to where a slab of the next row ends)
		var B := bed(p + Vector2(0.06 * way, 0.5 * turn_))
		var to: float = B.end.x if way > 0.0 else B.position.x
		var run := minf(absf(to - p.x), long_ - gone_)
		var u := 0.0
		while u < run:
			var w := minf(0.14, run - u)
			_fill(Rect2(p.x + (u if way > 0.0 else -u - w), p.y + _rng.randi_range(-1, 0) * 0.5 / cells, w, thin.call(gone_ + u)), 6.0 if gone_ + u < long_ * 0.6 else 4.0)
			u += w
		gone_ += run
		p.x += run * way
		if gone_ >= long_ - 0.05:
			break
		if long_ - gone_ < 0.7:
			# (over the corner of a slab, and out)
			for i in int((long_ - gone_) * cells * 0.7):
				_fill(Rect2(p.x + way * i * 1.0 / cells, p.y + turn_ * i * (0.6 if i % 9 < 5 else 0.9) / cells, 1.5 / cells, thin.call(gone_ + float(i) / cells)), 4.0)
			break
		run = minf(1.0, long_ - gone_)
		u = 0.0
		while u < run:
			var w := minf(0.17, run - u)
			_fill(Rect2(p.x, p.y + (u if turn_ > 0.0 else -u - w), thin.call(gone_ + u), w), 5.0)
			u += w
		gone_ += run
		p.y += run * turn_
		turn_ = -turn_ if _rng.randf() < 0.6 else turn_


## Where a rock or a wedge strikes: a slab, or two, gone; cracks in the joints; one beside it tilted up.
func struck(at: Vector2, k: float) -> void:
	var r := 0.42 + 0.55 * k
	var B := bed(at)
	var one := B.intersection(Rect2(at - Vector2(r, 0.62), Vector2(r * 2.0, 1.24)))
	if one.size.x < 0.45:
		one = Rect2(B.position, Vector2(minf(B.size.x, r * 1.6), 1.0))
	var near := -1.0 if at.y - B.position.y < 0.5 else 1.0
	var C := bed(at + Vector2(0.0, near))
	var two := C.intersection(Rect2(at + Vector2(-r * 0.7, near * 0.62 - 0.62), Vector2(r * 1.3, 1.24)))
	gone(one, 11.0 + 9.0 * k)
	if k > 0.35 and two.size.x > 0.3 and two.size.y > 0.15:
		gone(two, 8.0 + 6.0 * k)
	# (what fell in)
	for i in 5:
		var p := one.position + one.size * Vector2(_rng.randf_range(0.1, 0.8), _rng.randf_range(0.15, 0.75))
		_fill(Rect2(p, Vector2(_rng.randf_range(0.08, 0.2), _rng.randf_range(0.08, 0.18))), _rng.randf_range(5.0, 9.0) + 6.0 * k)
	var L := [2.6, 1.7, 1.0, 0.6]
	var S := [[one.position, -1.0], [one.end, 1.0], [Vector2(one.end.x, one.position.y), 1.0], [Vector2(one.position.x, one.end.y), -1.0]]
	for i in 4 if k > 0.35 else 3:
		var s: Array = S[(i + int(at.x * 3.0)) % 4]
		crack(s[0], s[1], L[i] * (0.6 + 0.7 * k) * _rng.randf_range(0.85, 1.15))
	# (the slab behind it or to its left, broken off with it, has its near side in the air: along, across, how high, which of the two)
	var left := _rng.randf() < 0.5
	var T := bed(Vector2(one.position.x - 0.1, one.get_center().y) if left else Vector2(one.get_center().x, one.position.y - 0.5))
	if left:
		tilted = [one.position.y + 0.02, one.end.y - _rng.randf_range(0.0, 0.14), maxf(T.position.x, one.position.x - _rng.randf_range(0.7, 1.0)), one.position.x - 0.02, _rng.randf_range(9.0, 13.0), true, _rng.randf()]
	else:
		var x0 := maxf(T.position.x, one.position.x - 0.35)
		tilted = [x0, minf(T.end.x, x0 + _rng.randf_range(0.75, 1.15)), one.position.y - _rng.randf_range(0.7, 0.96), one.position.y - 0.03, _rng.randf_range(9.0, 13.0), false, _rng.randf()]


## Both fists: a bowl of broken paving, its far wall in steps, rubble on its ground.
func bowl(at: Vector2, k: float) -> void:
	for ring in [[1.0, 8.0], [0.76, 18.0], [0.5, 30.0]]:
		var r: float = (0.62 + 0.75 * k) * ring[0]
		var y := -r
		while y < r - 0.01:
			var h := minf(_rng.randf_range(0.22, 0.42), r - y)
			var m := (y + h * 0.5) / r
			var half := r * sqrt(maxf(0.08, 1.0 - m * m)) * _rng.randf_range(0.86, 1.12)
			_fill(Rect2(at.x - half, at.y + y, half * 2.0 * _rng.randf_range(0.92, 1.05), h), ring[1])
			y += h
	for i in 18:
		var p := at + Vector2.from_angle(_rng.randf() * TAU) * sqrt(_rng.randf()) * (0.5 + 0.6 * k)
		var was: float = _map.get_pixelv(Vector2i((p - box.position) * cells).clamp(Vector2i.ZERO, _map.get_size() - Vector2i.ONE)).r * 63.75
		if was > 8.0:
			_fill(Rect2(p, Vector2(_rng.randf_range(0.07, 0.24), _rng.randf_range(0.07, 0.2))), was - _rng.randf_range(3.0, 7.0))
	for i in 4:
		var a := TAU * (i + _rng.randf_range(0.2, 0.7)) / 4.0
		crack(at + Vector2.from_angle(a) * (0.5 + 0.62 * k), signf(cos(a)), [2.8, 1.9, 1.3, 0.8][i])


## HIS SHOVE'S CLEFT: opened piece by piece from one place to the next, ragged in steps as the slabs' ends are; its breadth is kept too, so that it can close.
func cleft(a: Vector2, b: Vector2) -> void:
	var f := (b - a).normalized()
	var n := f.orthogonal()
	var L := a.distance_to(b)
	_path.append([a, b])
	var lo := Vector2i((a.min(b) - Vector2.ONE - box.position) * cells).clamp(Vector2i.ZERO, _map.get_size() - Vector2i.ONE)
	var hi := Vector2i((a.max(b) + Vector2.ONE - box.position) * cells).clamp(Vector2i.ZERO, _map.get_size() - Vector2i.ONE)
	for y in range(lo.y, hi.y):
		for x in range(lo.x, hi.x):
			var w := box.position + Vector2(x + 0.5, y + 0.5) / cells
			var u := (w - a).dot(f)
			if u < -0.12 or u > L + 0.12:
				continue
			# (every stretch of a slab's end breaks at its own length)
			var side := (w - a).dot(n)
			var e := 0.5 + 0.3 * h2(int(floorf(w.x * 1.6)), int(floorf(w.y * 1.6)), 71 if side > 0.0 else 72) + 0.05 * h2(int(floorf(w.x * 5.0)), int(floorf(w.y * 5.0)), 73)
			var v := absf(side) / e
			if v > 1.0:
				continue
			var ledge := v > 0.7 and h2(int(floorf(w.x * 2.5)), int(floorf(w.y * 2.5)), 74) > 0.72
			var was := _map.get_pixel(x, y)
			if was.r > 0.0 and was.g <= v:
				continue
			_map.set_pixel(x, y, Color((10.0 if ledge else 34.0 if v < 0.55 else 27.0) * 4.0 / 255.0, v, 0))


## A tread too hard: two or three short cracks in the joints beside it, nothing gone.
func trodden(at: Vector2) -> void:
	var B := bed(at)
	crack(Vector2(B.position.x, B.position.y), -1.0, _rng.randf_range(0.5, 0.9))
	crack(Vector2(B.end.x, B.end.y), 1.0, _rng.randf_range(0.6, 1.1))
	if _rng.randf() < 0.6:
		crack(Vector2(B.end.x, B.position.y), 1.0, 0.5)


## Where the slab lies again: its broken edges, a dark line in steps, here and there a chip gone.
func outline(P: Array) -> void:
	for i in 4:
		var a: Vector2 = P[i]
		var b: Vector2 = P[(i + 1) % 4]
		var n := int(a.distance_to(b) * cells)
		var off := Vector2.ZERO
		var side := (b - a).normalized().orthogonal() / cells
		for j in n:
			# (it wanders a dot or two from the straight, is wider here, all but gone there)
			if j % 7 == 0:
				off = side * _rng.randi_range(-2, 2)
			var w := 1.0 + float(h2(j / 11, i, 75) > 0.35) + float(h2(j / 5, i, 76) > 0.8)
			if h2(j / 9, i, 77) > 0.12:
				_fill(Rect2(a.lerp(b, float(j) / n) + off, Vector2(w, w) / cells), 6.0)


## What lay under the slab he tips up: its bed, with the marks of its edges.
func lifted(P: Array, d: float) -> void:
	var y0: float = minf(minf(P[0].y, P[1].y), minf(P[2].y, P[3].y))
	var y1: float = maxf(maxf(P[0].y, P[1].y), maxf(P[2].y, P[3].y))
	var y := y0
	while y < y1:
		var m := y + 0.5 / cells
		var xs: Array = []
		for i in 4:
			var a: Vector2 = P[i]
			var b: Vector2 = P[(i + 1) % 4]
			if (a.y <= m) != (b.y <= m):
				xs.append(a.x + (b.x - a.x) * (m - a.y) / (b.y - a.y))
		if xs.size() == 2:
			_fill(Rect2(minf(xs[0], xs[1]), y, absf(xs[1] - xs[0]), 1.0 / cells), d)
		y += 1.0 / cells
	for i in 40:
		var p: Vector2 = (P[0] as Vector2).lerp(P[1], _rng.randf_range(0.05, 0.9)) + ((P[3] as Vector2) - P[0]) * _rng.randf_range(0.05, 0.9)
		_fill(Rect2(p, Vector2(_rng.randf_range(0.05, 0.2), _rng.randf_range(0.05, 0.14))), d - _rng.randf_range(2.0, 4.0))
