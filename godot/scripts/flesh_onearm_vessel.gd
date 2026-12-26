## A VESSEL THAT HAS TORN LOOSE (flesh_onearm_heart.gd; the Fleshmancer's last act with one great arm, off): its far end rips itself out of the paving and is thrown up by what it pumps, as a
## burst pipe is thrown, three heroes high, its end open and streaming; and it comes down along a line, whole, and lies there; and is hauled back into its bed. It is not baked: it goes where the
## hero is. Its skin is the painter's own (src/art/fleshmancer_open.ts vessel, art/anew_solid.ts paint7, art/fleshmancer_lit.ts), asked dot by dot: facets, rings, small veins, the wet light broken at
## every ring; and THE HEART'S LIGHT LIES ON THE SIDE OF IT THAT IS TURNED TO THE HEART.
## Its own lengths: 39.19 to a tile; x to the picture's right, y toward the eye along the floor, z up; from the hall's middle.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const U := 39.19
const N := 56
const ART := ["17041f", "35082c", "5c0c34", "861438", "ab223c", "c93f45", "e8776a"]
const VEIN := ["0c0624", "1a0d3c", "2c1654", "41216a", "593280", "785196", "a684b8"]
const LIP := ["4a1230", "7a2040", "b04858", "d8807a", "f0aa98", "fccfbc", "fff0e4"]
const FIRE := ["7a1058", "c0206a", "ff4f8a", "ffb070", "fff0a0"]
const ASH := ["14101f", "272036", "3d344c", "574b62", "74677c", "93869a", "b6aab8"]
const SHINE := Vector3(-0.62, 1.286, 1.2)

const SKIN := """
shader_type canvas_item;
render_mode unshaded;
const int N = 56;
// (each place of it: where, how thick; what is `up` on it there; how deep a ring draws it in)
uniform vec4 way[57];
uniform vec4 up_[57];
uniform vec3 art[7];
uniform vec3 thin[7];
// (small veins across it: from which place to which, from which side to which; the wet dashes: from, to, how far aside, how broad)
uniform vec4 veins[7];
uniform vec4 wet[18];
uniform int wets = 0;
// (the heart: where, how strong, and the light of what it pumps, at its end)
uniform vec4 heart = vec4(0.0);
uniform vec4 end_ = vec4(0.0);
uniform float hot = -9.0;
uniform float grey = 0.0;
const vec3 L = vec3(-0.6003, 0.4202, 0.6804);
const vec3 HOT[7] = vec3[](vec3(0.478, 0.102, 0.329), vec3(0.659, 0.165, 0.361), vec3(0.839, 0.267, 0.408), vec3(0.973, 0.416, 0.455), vec3(1.0, 0.58, 0.486), vec3(1.0, 0.753, 0.549), vec3(1.0, 0.941, 0.737));
const vec3 WARM[7] = vec3[](vec3(0.29, 0.071, 0.282), vec3(0.478, 0.118, 0.314), vec3(0.659, 0.196, 0.337), vec3(0.8, 0.298, 0.369), vec3(0.902, 0.424, 0.408), vec3(0.965, 0.573, 0.486), vec3(1.0, 0.753, 0.612));
float wrap(float a) { return a - 6.28318 * floor((a + 3.14159) / 6.28318); }
float lamp(vec4 q, float r, vec3 p, vec3 n) {
	vec3 to = q.xyz - p;
	float d = max(0.001, length(to)), nl = (dot(n, to) / d + 0.12) / 1.12;
	return nl <= 0.03 ? 0.0 : q.w * (0.15 + 0.85 * nl) / (1.0 + (d / r) * (d / r));
}
void fragment() {
	float s = clamp(UV.x, 0.0, float(N) - 0.001), v = UV.y;
	if (abs(v) > 1.0) { COLOR = vec4(0.055, 0.016, 0.10, 1.0); }
	else {
		int i = int(s);
		vec3 a = way[max(0, i - 1)].xyz, b = way[min(N, i + 2)].xyz, t = normalize(b - a), x = normalize(up_[i].xyz - t * dot(up_[i].xyz, t)), y = cross(t, x);
		// (which side of it is seen here: square to its way, `v` of the way across it on the picture)
		vec2 t2 = vec2(t.x, 0.5 * t.y - 0.866 * t.z);
		float l = max(0.05, length(t2)), tz = 0.866 * t.y + 0.5 * t.z;
		vec2 n2 = vec2(-t2.y, t2.x) / l;
		vec3 e = vec3(n2 * v, 0.0) + vec3(-tz * t2 / l, l) * sqrt(max(0.0, 1.0 - v * v));
		vec3 w = vec3(e.x, 0.5 * e.y + 0.866 * e.z, -0.866 * e.y + 0.5 * e.z);
		float g = atan(dot(w, y), dot(w, x));
		// (a facet: twenty round it)
		float q = (floor(g / 0.314159) + 0.5) * 0.314159;
		vec3 n = x * cos(q) + y * sin(q);
		float crease = up_[i].w, nl = dot(n, L), eye = 0.866 * n.y + 0.5 * n.z;
		bool sun = nl > 0.02;
		float k = 0.225 + 0.09 * n.z + 0.05 * eye + 0.05 * max(0.0, -nl) + (sun ? 0.5 * nl : 0.07 * max(0.0, nl) - 0.05 * n.x) - 0.13 * crease * (sun ? 1.0 : 0.6);
		int tone = clamp(int(floor((0.42 + (k - 0.42) * 1.45 - 0.02) * 6.9)), 1, 6);
		float h = exp(-pow((s - hot) / (s > hot ? 5.6 : 17.0), 2.0));
		vec3 c = vec3(0.0);
		float ridge = 0.0;
		bool small = false, shine = false;
		for (int j = 0; j < 7; j++) {
			vec4 z = veins[j];
			float u = (s - z.x) / max(0.01, z.y - z.x);
			if (u > 0.0 && u < 1.0 && abs(wrap(g - mix(z.z, z.w, u) - 0.24 * sin(u * 7.0 + float(j) * 2.0))) < 0.10 - 0.045 * u) { small = true; ridge = 1.0; }
		}
		vec3 sh = normalize(vec3(-0.62, 1.286, 1.2) - t * dot(vec3(-0.62, 1.286, 1.2), t));
		float gs = atan(dot(sh, y), dot(sh, x));
		float lum = 0.0;
		for (int j = 0; j < wets; j++) {
			vec4 z = wet[j];
			float u = (s - z.x) / max(0.01, z.y - z.x);
			if (u > 0.0 && u < 1.0 && abs(wrap(g - gs - z.z)) < z.w * pow(sin(3.14159 * clamp(0.08 + 0.84 * u, 0.0, 1.0)), 0.7)) { shine = true; lum = z.z > 0.2 ? 0.0 : 1.0; }
		}
		// (what light it takes: the heart's, on the side that is turned to it; and at its end that of what it spurts)
		vec3 p = mix(way[i].xyz, way[min(N, i + 1)].xyz, s - float(i)) + n * way[i].w;
		float f = max(lamp(heart, 230.0, p, n), lamp(end_, 60.0, p, n));
		int st = f > 0.66 ? 4 : (f > 0.44 ? 3 : (f > 0.27 ? 2 : (f > 0.13 ? 1 : 0)));
		int T = min(6, tone + (st == 0 ? 0 : (st < 3 ? 1 : (st == 3 ? 2 : 3))));
		if (small) c = thin[min(6, T + 1)];
		else if (h > 0.62) c = HOT[clamp(tone + 1, 0, 6)];
		else if (h > 0.2) c = WARM[clamp(tone, 0, 6)];
		else c = art[T];
		if (st > 0 && h <= 0.2) c = min(vec3(1.0), c * (st == 1 ? vec3(1.0, 0.83, 0.86) : (st == 2 ? vec3(1.07, 0.88, 0.76) : (st == 3 ? vec3(1.12, 0.96, 0.74) : vec3(1.1, 1.0, 0.8)))) + (st == 1 ? vec3(0.035, 0.004, 0.031) : (st == 2 ? vec3(0.067, 0.024, 0.02) : (st == 3 ? vec3(0.102, 0.055, 0.016) : vec3(0.133, 0.094, 0.039)))));
		if (shine && !small && h <= 0.2 && grey < 0.45) c = lum > 0.5 ? vec3(1.0, 0.81, 0.75) : vec3(0.94, 0.54, 0.49);
		c = mix(c, vec3(0.5, 0.45, 0.62) * dot(c, vec3(0.36, 0.48, 0.16)), grey);
		COLOR = vec4(c, 1.0);
	}
}
"""
const DARK := """
shader_type canvas_item;
render_mode blend_mul, unshaded;
uniform vec3 to = vec3(0.46, 0.46, 0.50);
uniform float k = 1.0;
uniform float ran = 99.0;
varying vec2 px;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	// (torn at its edge, along the stones)
	if (UV.x > ran - 1.5 * h(floor(px / vec2(4.0, 2.0))) || abs(UV.y) > 0.9 + 0.12 * h(floor(px / vec2(6.0, 3.0)))) discard;
	COLOR = vec4(mix(vec3(1.0), to, k), 1.0);
}
"""

## (where the hall's middle is on the screen; its foot; the way it lies in till it tears, from there on; the way it will come down; how long it is; how thick)
var c := Vector2.ZERO
var foot := Vector3.ZERO
var bed := PackedVector3Array()
var way_ := Vector3.RIGHT
var length := 280.0
var thick := 20.0
## (as thick as the rest of it is where it has torn away)
var from_r := 20.0
var fx
## (seconds since it tore; when it falls; how long it takes; when it is hauled back; done)
var t := 0.0
var falls := 1.3
var back := 5.0
const FALL := 0.24
const TEARS := 0.5
const HOME := 0.75
var P := PackedVector3Array()
var R := PackedFloat32Array()
var _X := PackedVector3Array()
var _rings: Array = []
var _seed := 0.0
var body: Node2D
var marks: Node2D
var dark: Node2D
var shade: Node2D
var drops: Array = []
var _drip := 0.0
var heart_k := 1.1
var hot := -9.0
var grey := 0.0


static func scr(p: Vector3) -> Vector2:
	return Vector2(1.1547 * p.x, 0.57735 * p.y - p.z)


## A place of the floor (tiles, the world's) as one of its own, `o` the hall's middle.
static func of_world(w: Vector2, o: Vector2) -> Vector3:
	var d := w - o
	return Vector3((d.x - d.y) * 0.70711, (d.x + d.y) * 0.70711, 0.0) * U


static func to_world(p: Vector3, o: Vector2) -> Vector2:
	return o + Vector2(p.x + p.y, p.y - p.x) * 0.70711 / U


static func h1(a: float, b: float) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


func begin(fx_, seed_: float) -> void:
	fx = fx_
	_seed = seed_
	dark = Node2D.new()
	dark.material = fx._mat(DARK)
	shade = Node2D.new()
	shade.material = fx._mat(DARK)
	shade.material.set_shader_parameter("k", 0.9)
	for n in [dark, shade]:
		fx.add_child(n)
		fx.move_child(n, fx.shade_.get_index())
	body = Node2D.new()
	body.material = fx._mat(SKIN)
	marks = Node2D.new()
	marks.draw.connect(_draw_end)
	add_child(body)
	add_child(marks)
	# (its rings, as the painter lays them: uneven, each with its own strength; what lies between two of them swells)
	var s := -thick * 0.8
	var q := 0
	while s < length + 4.0 * thick:
		_rings.append([s if q > 0 else 1.0, 0.25 + 0.75 * pow(h1(q, seed_ + 12.0), 1.4) if q > 0 else 1.0])
		s += thick * (1.9 + 6.4 * pow(h1(q, seed_ + 11.0), 1.3))
		q += 1
	var V: Array = []
	for j in 7:
		var i0 := N * (0.05 + 0.13 * j + 0.05 * h1(j, seed_))
		var sg := 1.0 if h1(j, seed_ + 22.0) > 0.5 else -1.0
		V.append(Vector4(i0, i0 + N * (0.1 + 0.08 * h1(j, seed_ + 21.0)), sg * (1.5 - 0.3 * h1(j, seed_ + 23.0)), -sg * (0.5 + 0.9 * h1(j, seed_ + 24.0))))
	var W: Array = []
	for row in 2:
		for j in _rings.size() - 1:
			var a: float = _rings[j][0]
			var gap: float = float(_rings[j + 1][0]) - a
			if h1(j, seed_ + row + 31.0) < (0.5 if row > 0 else 0.15) or W.size() >= 18:
				continue
			var s0 := a + gap * (0.14 + 0.3 * h1(j, seed_ + row + 32.0))
			var s1 := minf(a + gap * 0.84, s0 + minf(thick * 2.6, gap * (0.24 + 0.4 * h1(j, seed_ + row + 33.0))))
			if s0 > 0.0 and s1 < length and s1 - s0 > 6.0:
				W.append(Vector4(s0 / length * N, s1 / length * N, 0.0 if row == 0 else 0.42, 0.15 if row == 0 else 0.07))
	var n := W.size()
	while W.size() < 18:
		W.append(Vector4.ZERO)
	var M: ShaderMaterial = body.material
	M.set_shader_parameter("veins", V)
	M.set_shader_parameter("wet", W)
	M.set_shader_parameter("wets", n)
	M.set_shader_parameter("art", _rgb(ART))
	M.set_shader_parameter("thin", _rgb(VEIN))


static func _rgb(L: Array) -> PackedVector3Array:
	var out := PackedVector3Array()
	for q in L:
		var k := Color(str(q))
		out.append(Vector3(k.r, k.g, k.b))
	return out


static func smooth(k: float) -> float:
	return smoothstep(0.0, 1.0, k)


## Where its own bed goes at `s` along (its way there).
func _own(s: float) -> Vector3:
	var i := clampi(int(s / length * (bed.size() - 1)), 0, bed.size() - 2)
	return (bed[i + 1] - bed[i]).normalized()


## ITS SHAPE `at` seconds after it has torn: each piece of it goes its own way, and the one after it goes on from there.
func shape(at: float) -> PackedVector3Array:
	var out := PackedVector3Array([foot])
	var d := length / N
	var p := foot
	# (lying, it comes out of its bed as it always did, and bends round to where it goes: a thing so thick has no corners)
	var out0 := _own(0.0)
	var bend := Vector2(out0.x, out0.y).angle_to(Vector2(way_.x, way_.y))
	var up_z := Vector3(0, 0, 1)
	for i in N:
		var u := (i + 0.5) / N
		var own := _own(u * length)
		# (its far end goes first, and it is thrown up; there it stands, bent in an S, and swings)
		var up := smooth((at - 0.2 * (1.0 - u)) / (TEARS - 0.12))
		var a_up := deg_to_rad(86.0 + 36.0 * sin(TAU * (0.92 * u + 0.05)) + (7.0 + 9.0 * u) * sin(at * 6.5 - 4.5 * u) * clampf((at - 0.35) / 0.3, 0.0, 1.0))
		# (it falls from its foot on; the end last, and fastest)
		var fall := pow(clampf((at - falls - 0.05 * u) / (FALL - 0.05), 0.0, 1.0), 2.1)
		var a := lerpf(a_up, 0.0, fall)
		if fall >= 1.0:
			var on := at - falls - FALL
			a = deg_to_rad(20.0 * exp(-on * 7.0) * sin(on * 26.0) * sin(PI * u) * u)
		var flat := Vector3(way_.x, way_.y, 0.0) if fall <= 0.0 else Vector3(out0.x, out0.y, 0.0).normalized().rotated(up_z, bend * lerpf(1.0, smooth(u / 0.3), minf(1.0, fall * 3.0)))
		var way: Vector3 = (flat.rotated(up_z, deg_to_rad(22.0) * sin(TAU * 1.35 * u + _seed) * fall * smooth((u - 0.16) / 0.3))) * cos(a) + up_z * sin(a)
		var dir: Vector3 = own.lerp(way, up)
		if dir.length() < 0.2:
			dir = way
		# (hauled back: over the stones, a hand's breadth up, into its bed)
		var home := smooth((at - back - 0.12 * u) / (HOME - 0.12))
		if home > 0.0:
			dir = dir.normalized().slerp(own, home) + Vector3(0, 0, 0.5 * sin(PI * home) * (1.0 - 1.7 * u))
		# (it still comes out of the floor the way it lies)
		dir = out0.lerp(dir.normalized(), smooth(u / 0.17)) if fall <= 0.0 else out0.slerp(dir.normalized(), smooth(u / 0.17)) if out0.dot(dir.normalized()) > -0.95 else dir
		p += dir.normalized() * d
		out.append(Vector3(p.x, p.y, maxf(p.z, 0.0)))
		p.z = maxf(p.z, 0.0)
	return out


## Where it lies when it is down: its places on the floor, the world's.
func lies(o: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for p in shape(falls + FALL + 0.6):
		out.append(to_world(p, o))
	return out


## How far up it is (0: it lies).
func high() -> float:
	return P[N].z if P.size() > N else 0.0


func done() -> bool:
	return t > back + HOME


func show_(dt: float, heart_at: Vector3) -> void:
	t += dt
	P = shape(t)
	# --- how thick: thinner toward its end, which stands open; drawn in at every ring
	R.resize(N + 1)
	var ways := PackedVector4Array()
	var ups := PackedVector4Array()
	var X := Vector3(0, 0, 1)
	for i in N + 1:
		var u := float(i) / N
		var s := u * length
		var r := thick * lerpf(1.16, 0.74, pow(u, 0.8)) * (1.0 + 1.6 * maxf(0.0, u - 0.93)) * (1.0 + 0.05 * sin(i * 0.33) + 0.03 * sin(i * 0.6 + 1.0))
		r = lerpf(from_r, r, smooth(u / 0.16))
		# (what it pumps goes through it, a swelling at a time)
		r *= 1.0 + 0.11 * (1.0 - grey) * pow(maxf(0.0, sin(t * 9.0 - u * 9.0)), 3.0) + 0.42 * exp(-pow((i - hot) / 6.0, 2.0)) - 0.32 * grey
		var crease := 0.0
		for j in _rings.size() - 1:
			var a: float = _rings[j][0]
			var b: float = _rings[j + 1][0]
			var da: float = _rings[j][1] * exp(-pow((s - a) / (0.3 * r), 2.0))
			if s >= a and s < b:
				r *= 1.0 + (0.03 + 0.045 * minf(3.4, (b - a) / r * 0.5)) * (0.5 + h1(j, _seed + 14.0)) * sin(PI * (s - a) / (b - a))
			crease = maxf(crease, _rings[j][1] * exp(-pow((s - a) / (0.2 * r + 1.0), 2.0)))
			r *= 1.0 - 0.13 * da
		R[i] = r
		var T := (P[mini(N, i + 1)] - P[maxi(0, i - 1)]).normalized()
		X = (X - T * X.dot(T)).normalized() if absf(X.dot(T)) < 0.98 else Vector3(0.3, 0.6, 0.1)
		var q := P[i] + Vector3(0, 0, r * 0.36 * clampf(1.0 - P[i].z / 30.0, 0.0, 1.0))
		ways.append(Vector4(q.x, q.y, q.z, r))
		ups.append(Vector4(X.x, X.y, X.z, crease))
	_ways = ways
	_ups = ups
	var M: ShaderMaterial = body.material
	M.set_shader_parameter("way", ways)
	M.set_shader_parameter("up_", ups)
	M.set_shader_parameter("heart", Vector4(heart_at.x, heart_at.y, heart_at.z, heart_k))
	M.set_shader_parameter("end_", Vector4(ways[N].x, ways[N].y, ways[N].z + 8.0, 0.8 * (1.0 - grey)))
	M.set_shader_parameter("hot", hot)
	M.set_shader_parameter("grey", grey)
	# --- where among those who stand it is: by its foot; lying, under them
	var y: float = c.y + 0.57735 * foot.y
	if t > falls + 0.1:
		for i in range(0, N + 1, 4):
			y = minf(y, c.y + 0.57735 * P[i].y - 8.0)
	position = Vector2(c.x, y)
	_strip(body.get_canvas_item(), ways, c - position, false)
	marks.position = Vector2.ZERO
	_strip(shade.get_canvas_item(), ways, c, true)
	marks.queue_redraw()
	_pumps(dt)


var _ways := PackedVector4Array()
var _ups := PackedVector4Array()

## It, laid out flat on the picture: two triangles to a piece; `floor_`: what it keeps the light from.
func _strip(ci: RID, W: PackedVector4Array, off: Vector2, floor_: bool, lo := 0, hi := N) -> void:
	RenderingServer.canvas_item_clear(ci)
	var S := PackedVector2Array()
	for q in W:
		S.append(Vector2(1.1547 * q.x + 0.62 * q.z, 0.57735 * q.y - 0.24 * q.z) if floor_ else Vector2(1.1547 * q.x, 0.57735 * q.y - q.z))
	var V := PackedVector2Array()
	var T := PackedVector2Array()
	var I := PackedInt32Array()
	for i in range(lo, hi + 1):
		var d := S[mini(N, i + 1)] - S[maxi(0, i - 1)]
		var n := Vector2(-d.y, d.x).normalized()
		var r := W[i].w * (1.1547 if not floor_ else 0.86)
		var o := (r + 1.2) / r if not floor_ else 1.0
		V.append(S[i] + off + n * r * o)
		V.append(S[i] + off - n * r * o)
		T.append(Vector2(i, o))
		T.append(Vector2(i, -o))
		if i > lo:
			var k := V.size()
			I.append_array([k - 4, k - 3, k - 1, k - 4, k - 1, k - 2])
	RenderingServer.canvas_item_add_triangle_array(ci, I, V, PackedColorArray([Color.WHITE]), T)


## The shade of it where it will come down, while it still stands: as far as `ran` (0 to 1), as dark as `k`.
func shade_ahead(ran: float, k: float) -> void:
	dark.visible = k > 0.01 and ran > 0.0
	if not dark.visible:
		return
	if not has_meta("ahead"):
		var L := shape(falls + FALL + 0.6)
		var W := PackedVector4Array()
		for i in N + 1:
			W.append(Vector4(L[i].x, L[i].y, 0.0, thick * lerpf(1.2, 0.95, float(i) / N)))
		_strip(dark.get_canvas_item(), W, c, true)
		set_meta("ahead", true)
	dark.material.set_shader_parameter("ran", ran * N)
	dark.material.set_shader_parameter("k", k)


# --- its end, and what comes out of it ------------------------------------------------------------------------------------------------------------------------------------------------

## (a ring seen so nearly from its edge that it crosses itself is no ring)
func _disc(L: PackedVector2Array, col: Color) -> void:
	if not Geometry2D.triangulate_polygon(L).is_empty():
		marks.draw_colored_polygon(L, col)


func _draw_end() -> void:
	if _ways.size() <= N:
		return
	var e := _ways[N]
	var a := _ways[N - 3]
	var T := (Vector3(e.x, e.y, e.z) - Vector3(a.x, a.y, a.z)).normalized()
	var X := Vector3(_ups[N].x, _ups[N].y, _ups[N].z)
	X = (X - T * X.dot(T)).normalized()
	var Y := T.cross(X)
	var o := c - position
	var toward: float = 0.866 * T.y + 0.5 * T.z
	var ring := func(k: float, out_: float) -> PackedVector2Array:
		var L := PackedVector2Array()
		for j in 16:
			var g := j * TAU / 16.0
			var tear := e.w * (0.18 + 0.16 * sin(g + _seed) + 0.08 * sin(g * 2.0 + _seed * 2.0) + 0.06 * h1(j, _seed))
			L.append((o + scr(Vector3(e.x, e.y, e.z) + (X * cos(g) + Y * sin(g)) * e.w * k + T * (tear * out_))).round())
		return L
	# (seen from so far aside that nothing of its mouth shows: no more than its rim)
	var seen_ := 0.0
	var R0: PackedVector2Array = ring.call(0.5, 0.4)
	for j in R0.size():
		seen_ += R0[j].cross(R0[(j + 1) % R0.size()]) * 0.5
	if absf(seen_) < 12.0:
		toward = -1.0
	# (its wall turned out and torn, pale; inside dark, and deep in it what it pumps)
	var glow: float = 0.65 + 0.35 * sin(t * 23.0)
	if toward > 0.0:
		_disc(ring.call(1.24, 1.0), Color(LIP[2]).lerp(Color(ASH[2]), grey))
		_disc(ring.call(1.16, 1.05), Color(LIP[4]).lerp(Color(ASH[3]), grey))
		_disc(ring.call(0.86, 0.9), Color("1c0830"))
		if grey < 0.5:
			_disc(ring.call(0.66, 0.4), Color(FIRE[1]))
			_disc(ring.call(0.5, 0.4), Color(FIRE[2]).lerp(Color(FIRE[3]), glow))
	else:
		var L: PackedVector2Array = ring.call(1.2, 1.0)
		L.append(L[0])
		marks.draw_polyline(L, Color(LIP[4]).lerp(Color(ASH[3]), grey), 2.0)
	# --- the drops, the far ones first: round, heavy, burning pink at the rim and gold within
	for q in drops:
		if q["t"] < 0.0:
			continue
		var p: Vector2 = (o + scr(q["p"])).round()
		var r: float = q["r"]
		if q["down"] > 0.0:
			var k: float = 1.0 - q["down"] / 0.4
			_blot(p, r * (1.0 + 0.9 * (1.0 - k)), 0.42, k)
		else:
			_blot(p, r, 0.92, 1.0)


func _blot(p: Vector2, r: float, flat: float, k: float) -> void:
	for q in [[1.0, 1], [0.8, 2], [0.52, 3], [0.26, 4]]:
		var P2 := PackedVector2Array()
		for j in 9:
			var g := j * TAU / 9.0
			P2.append(p + Vector2(cos(g), sin(g) * flat) * r * float(q[0]) * (0.92 + 0.16 * h1(j, p.x)))
		if r * float(q[0]) > 1.0:
			var col := Color(FIRE[q[1]])
			marks.draw_colored_polygon(P2, Color(col.r, col.g, col.b, clampf(k * 1.6, 0.0, 1.0)))


## What it pumps leaves it in heavy drops, up and over while it stands, spurting along the floor when it lies.
func _pumps(dt: float) -> void:
	var e := _ways[N]
	var a := _ways[N - 3]
	var T := (Vector3(e.x, e.y, e.z) - Vector3(a.x, a.y, a.z)).normalized()
	var lying := t > falls + FALL
	var runs: bool = t > 0.3 and t < back and grey < 0.5
	_drip -= dt
	while runs and _drip <= 0.0:
		var beat := 0.5 + 0.5 * sin(t * 9.0)
		_drip += lerpf(0.075, 0.03, beat) if not lying else lerpf(0.2, 0.06, beat)
		var v := T * randf_range(120.0, 190.0) * (0.6 + 0.5 * beat) + Vector3(randf_range(-26, 26), randf_range(-26, 26), randf_range(-10, 34)) if not lying else T * randf_range(50.0, 110.0) + Vector3(randf_range(-20, 20), randf_range(-20, 20), randf_range(40, 90))
		drops.append({"p": Vector3(e.x, e.y, e.z) + T * e.w * 0.4, "v": v, "r": randf_range(3.0, 8.5) * (0.7 + 0.5 * beat) * (1.0 if not lying else 0.7), "t": 0.0, "down": -1.0})
	for q in drops:
		q["t"] += dt
		if q["down"] > 0.0:
			q["down"] += dt
			continue
		q["v"].z -= 430.0 * dt
		q["p"] += (q["v"] as Vector3) * dt
		if q["p"].z <= 0.0:
			q["p"].z = 0.0
			q["down"] = 0.001
	drops = drops.filter(func(q): return q["down"] < 0.4)


func over() -> void:
	for n in [dark, shade]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	queue_free()
