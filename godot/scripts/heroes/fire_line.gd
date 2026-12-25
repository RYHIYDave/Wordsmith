## A LINE OF FIRE RUN OUT ALONG THE FLOOR (the Cleric's, from her hand to where her iron came down): one fire, joined at its foot; tongues of three sizes, never two alike side by side, low
## by her and high at the far end, all blown the way it ran; it dies from her side, and what is torn off it lifts and goes out. No picture: `set_to` tells its feet to a shader, which paints them
## as src/art/heroes6/cleric_fx.ts `sheet` paints the wall (how hot a dot is: the most of what any foot sends up there), two dots of the screen to one of its own.
extends Node2D

const LASTS := 1.35
const FEET := 48
const LOOSE := 12
## (how broad, how high beside the line's own height there)
const SIZES := [[15.0, 1.0], [9.5, 0.55], [5.5, 0.27]]
const CODE := "shader_type canvas_item;
uniform vec4 feet[48];
uniform float wide[48];
uniform vec4 loose[12];
uniform vec3 ramp[7] : source_color;
uniform float when;
uniform float way;
varying vec2 at;
void vertex() { at = VERTEX; }
float h(int i, int j, int s) {
	uint n = uint(i) * 374761393u + uint(j) * 668265263u + uint(s) * 982451653u;
	n = (n ^ (n >> 13u)) * 1274126177u;
	return float((n ^ (n >> 16u)) & 65535u) / 65535.0;
}
float soft(vec2 p, vec2 c, int s) {
	vec2 q = p / c;
	ivec2 i = ivec2(floor(q));
	vec2 f = q - floor(q);
	return mix(mix(h(i.x, i.y, s), h(i.x + 1, i.y, s), f.x), mix(h(i.x, i.y + 1, s), h(i.x + 1, i.y + 1, s), f.x), f.y);
}
void fragment() {
	vec2 p = floor(at / 2.0);
	// (this dot and the three under it: where the fire ends below is its foot)
	vec4 v = vec4(-9.0);
	for (int i = 0; i < 48; i++) {
		vec4 q = feet[i];
		if (q.z < 1.0) { continue; }
		vec4 up = vec4(q.y - p.y) - vec4(0.0, 1.0, 2.0, 3.0);
		vec4 k = max(up, vec4(0.0)) / q.z;
		vec4 x = vec4(p.x - q.x) - q.w * k * k;
		vec4 e = x / wide[i];
		vec4 w = 1.16 - k - e * e * (0.25 + 0.6 * k) - 0.1 * max(vec4(0.0), 4.0 - up);
		w = mix(w, vec4(-9.0), max(max(step(up, vec4(-2.5)), step(vec4(1.25), k)), step(vec4(1.0), abs(e))));
		v = max(v, w);
	}
	float torn = -9.0;
	for (int i = 0; i < 12; i++) {
		vec4 q = loose[i];
		if (q.z < 0.5) { continue; }
		float up = (q.y - p.y) / q.z;
		float u = clamp(up, 0.0, 1.0);
		float x = (p.x - q.x - way * q.z * 0.5 * u * u) / max(q.w, 1.0);
		torn = max(torn, 1.05 - (up > 0.0 ? up : -up * 1.9) - x * x * (0.6 + 0.8 * u));
	}
	float f = floor(when * 15.0);
	float s = p.x + 4.0 * sin(p.y * 0.11 + f * 0.8) + p.y * 0.35 * way;
	float g = soft(vec2(s - way * f * 3.0, p.y + f * 8.0), vec2(5.0, 12.0), 41) * 0.6 + soft(vec2(s + 40.0 - way * f * 4.0, p.y + f * 11.0), vec2(2.6, 7.0), 43) * 0.4;
	bool loose_one = torn > v.x;
	v += (g - 0.5) * 1.35;
	if (loose_one) { v = vec4(torn + (g - 0.5) * 1.35); }
	if (v.x <= 0.27) { discard; }
	int tone = v.x > 1.27 ? 6 : (v.x > 1.06 ? 5 : (v.x > 0.8 ? 4 : (v.x > 0.52 ? 3 : 2)));
	// (dark at its foot)
	if (!loose_one) {
		tone = v.y <= 0.27 ? 1 : (v.z <= 0.27 ? 1 : (v.w <= 0.27 ? min(tone, 2) : tone));
	}
	COLOR = vec4(ramp[tone], 1.0);
}
"
static var _shader: Shader
var _t := 9.0
var _a := Vector2.ZERO
var _b := Vector2.ZERO
var _seed := 3
var _tongues: Array = []
var _box := Rect2()


func _init() -> void:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	material = ShaderMaterial.new()
	material.shader = _shader
	visible = false


static func _h(i: int, j: int, s: int) -> float:
	var n := (i * 374761393 + j * 668265263 + s * 982451653) & 0xffffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
	return float((n ^ (n >> 16)) & 65535) / 65535.0


## It runs from `a` to `b` (the screen's places), in `ramp`'s seven colours, dark to white.
func light(a: Vector2, b: Vector2, ramp: Array, seed_ := 3) -> void:
	_t = 0.0
	_a = a / 2.0
	_b = b / 2.0
	_seed = seed_
	_tongues = []
	var far := _a.distance_to(_b)
	# (told from the far end back, a great one first: where the iron struck it is highest)
	var x := 4.0
	var c := 0
	var k := 0
	while x < far - 1.0:
		k += 1
		# (never the size the one beside it has)
		if k > 1:
			c = (c + 1 + int(_h(k, 2, seed_) * 1.999)) % 3
		var w: float = SIZES[c][0] * (0.85 + 0.3 * _h(k, 3, seed_))
		x += w * 0.36
		_tongues.append([far - x, w, SIZES[c][1] * (0.85 + 0.3 * _h(k, 4, seed_)), k])
		x += w * 0.36
	material.set_shader_parameter("ramp", PackedColorArray(ramp.map(func(q): return Color(q))))
	_box = Rect2(a, Vector2.ZERO).expand(b).grow_individual(70.0, 150.0, 70.0, 12.0)
	visible = true


func on() -> bool:
	return _t < LASTS


static func _high(s: float) -> float:
	return 10.0 + 44.0 * pow(maxf(0.0, s), 1.1)


func tick(dt: float) -> void:
	if not visible:
		return
	_t += dt
	if _t >= LASTS:
		visible = false
		return
	var far := maxf(1.0, _a.distance_to(_b))
	var d := (_b - _a) / far
	# (straight toward us or away its tongues lie one behind another: there it winds a little, broad and narrow)
	var steep := pow(absf(d.y), 2.5)
	var dead := maxf(0.0, (_t - 0.34) / 0.72)
	var feet := PackedVector4Array()
	feet.resize(FEET)
	var wide := PackedFloat32Array()
	wide.resize(FEET)
	for i in FEET:
		var s := i / float(FEET - 1)
		var e := clampf((s - dead * 1.12 + 0.1 * (_h(i / 3, 9, _seed) - 0.5)) / 0.13, 0.0, 1.0)
		if s > _t / 0.09 or e <= 0.0:
			continue
		var x := s * far
		var tall := 6.5 + 2.0 * sin(i * 1.7 + _t * 9.0)
		var side := 0.0
		for q in _tongues:
			var u: float = (x - q[0]) / q[1]
			if u > 0.4 or u < -0.7:
				continue
			# (steep before, long behind)
			var p := 1.0 - (u / 0.4) ** 2 if u > 0.0 else pow(1.0 + u / 0.7, 1.2)
			var up: float = _high(q[0] / far) * q[2] * (0.86 + 0.2 * sin(_t * (11.0 + 5.0 * _h(q[3], 7, _seed)) + q[3] * 2.1)) * p
			if up > tall:
				tall = up
				side = (1.0 if int(q[3]) % 2 else -1.0) * (0.5 + 0.5 * _h(q[3], 12, _seed))
		# (its tips torn)
		var j := x / 3.1 - _t * 7.0
		tall *= (0.25 + 0.75 * e) * (0.62 + 0.72 * lerpf(_h(floori(j), 5, 61), _h(floori(j) + 1, 5, 61), j - floorf(j)))
		var o := _a + d * x + Vector2(steep * 2.8 * sin(x * 0.17 + 1.1) * minf(1.0, s * 4.0), 0.0)
		feet[i] = Vector4(o.x, o.y, tall * (1.0 - 0.25 * steep), tall * 0.6 * (d.x + side * steep * 0.55 * (1.0 - absf(d.x))))
		wide[i] = 5.0 - steep * 1.6 + steep * 7.0 * clampf((tall / _high(s) - 0.2) * 1.3, 0.0, 1.0)
	var loose := PackedVector4Array()
	loose.resize(LOOSE)
	var n := 0
	for q in _tongues:
		var s: float = q[0] / far
		var since := _t - (0.34 + 0.72 * (s / 1.12))
		var life := 0.2 + 0.16 * _h(q[3], 8, _seed)
		if since <= 0.0 or since >= life or q[1] < 6.0 or n >= LOOSE:
			continue
		var k := since / life
		var tall: float = _high(s) * q[2]
		var o: Vector2 = _a + d * (q[0] + 20.0 * k)
		loose[n] = Vector4(o.x, o.y - tall * 0.35 - 27.0 * k, tall * 0.45 * pow(1.0 - k, 0.7), q[1] * 0.3 * (1.0 - k * 0.6))
		n += 1
	material.set_shader_parameter("feet", feet)
	material.set_shader_parameter("wide", wide)
	material.set_shader_parameter("loose", loose)
	material.set_shader_parameter("when", _t)
	material.set_shader_parameter("way", d.x)
	queue_redraw()


func _draw() -> void:
	draw_rect(_box, Color.WHITE)
