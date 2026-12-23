## WHAT THE FLOOD PUSHES BEFORE IT (flood_spirit.gd): no surf: everything it has torn loose. A mat of broken branches, roots, reeds and
## stones, knee high to hip high, tumbling over itself like a tread: what lies on top is carried forward, falls over the front, is rolled
## under and comes up behind. Some of it is thrown on ahead; some is left behind on the water. Each piece is a few flat faces; where it is
## is worked out by the shader from its own lane, its turn and the flood's front, so that nothing is counted by the script.
extends RefCounted

const Alive := preload("res://scripts/drawn_alive.gd")
const W := preload("res://scripts/flood_water.gd")
const WRACK := """
shader_type spatial;
render_mode unshaded, cull_back, skip_vertex_transform;
""" + Alive.COMMON + W.LANE + """
uniform float front = -12.0;
uniform float high = 1.0;
uniform vec4 stone[6];
uniform float row = 11.0;
uniform float base = 2.6;
varying vec3 wp;
varying vec3 wn;
varying vec3 lp;
varying flat float own;
float bow(float z) {
	float n = textureLod(grain, vec2(z * 0.055 + 0.1, now * 0.09), 0.0).a;
	float n2 = textureLod(grain, vec2(z * 0.16, now * 0.31), 0.0).g;
	return front + 2.4 * (n - 0.5) + 1.1 * (n2 - 0.5) - 0.02 * z * z;
}
void vertex() {
	float z = INSTANCE_CUSTOM.x;
	float ph = INSTANCE_CUSTOM.y;
	float how = INSTANCE_CUSTOM.z;
	own = INSTANCE_CUSTOM.w;
	vec3 P = mat3(MODEL_MATRIX) * VERTEX;
	vec3 N = normalize(mat3(MODEL_MATRIX) * NORMAL);
	// (its lane: as far across the floor as the floor is wide there)
	vec2 L = lane_(front - 1.0);
	float lane = z / 9.0;
	float x = bow(L.x + lane * L.y);
	float y;
	float a;
	if (how < 0.5) {
		// (in the tread: over the top and forward, down the face, under)
		a = ph * 6.2831853 + now * (5.2 + 1.6 * own);
		float lump = textureLod(grain, vec2(z * 0.09, 0.7 + now * 0.06), 0.0).a;
		x += -1.45 + (1.3 + 0.5 * own) * sin(a);
		y = 0.42 + (0.42 + 0.9 * (lump - 0.35)) * cos(a);
	} else if (how < 1.5) {
		// (thrown on ahead, in hops)
		float t = fract(ph + now * (0.9 + 0.5 * own));
		a = now * 7.0 + ph * 9.0;
		x += 0.1 + 1.7 * t;
		y = 0.1 + 3.6 * (0.35 + 0.65 * own) * t * (1.0 - t);
	} else {
		// (left behind, afloat)
		a = 0.25 * sin(now * 2.0 + ph * 40.0);
		x -= 2.6 + 5.2 * ph * ph;
		y = 0.62 + 0.16 * sin(now * 2.7 + ph * 31.0) + 0.1 * own;
		lane += 0.03 * sin(now * 0.9 + ph * 17.0);
	}
	L = lane_(x);
	z = L.x + lane * L.y * 1.02;
	y *= 1.0 + 0.55 * (1.0 - smoothstep(3.4, 5.6, L.y));
	float c = cos(-a), s = sin(-a);
	P.xy = vec2(P.x * c - P.y * s, P.x * s + P.y * c);
	N.xy = vec2(N.x * c - N.y * s, N.x * s + N.y * c);
	// (borne round the standing stones and their lees, never through them)
	for (int i = 0; i < 6; i++) {
		if (stone[i].w < 0.5) continue;
		vec2 d = vec2(x, z) - stone[i].xy;
		float far = stone[i].z * 1.3 + 0.45;
		if (d.x > -3.0 && d.x < 5.0 && abs(d.y) < far) z = stone[i].y + (d.y >= 0.0 ? 1.0 : -1.0) * mix(abs(d.y), far, smoothstep(-1.7, -0.6, d.x) * (1.0 - smoothstep(2.6, 5.0, d.x)));
	}
	float inside = inside_(vec2(x, z));
	float k = smoothstep(0.0, 0.35, inside) * smoothstep(0.0, 0.3, high);
	lp = VERTEX + own * 7.0;
	wp = vec3(x, y * high, z) + P * k;
	wn = N;
	if (k < 0.02) wp = vec3(0.0, -50.0, 0.0);
	VERTEX = (VIEW_MATRIX * vec4(wp, 1.0)).xyz;
}
void fragment() {
	if (wp.y < 0.03) discard;
	vec3 N = normalize(wn);
	vec4 a = texture(grain, vec2(lp.x * 0.5 + lp.z * 0.7, lp.y * 0.11));
	float lit = dot(N, SUN);
	float shine = smoothstep(0.86, 0.98, dot(reflect(-EYE, normalize(N + 0.3 * (a.rgb - 0.5))), normalize(vec3(-0.35, 0.9, 0.05))));
	// (deep in the heap it is black: so each stick on top stands off what is under it)
	float tone = base + 1.6 * (own - 0.5) + 2.9 * lit + 3.4 * (a.r - 0.5) + 2.4 * shine - 3.0 * (1.0 - smoothstep(0.1, 0.85, wp.y));
	if (dot(N, EYE) < 0.3) tone = min(tone, 0.6);
	vec3 to = lamp.xyz - wp;
	tone += lamp.w * 2.6 * max(dot(N, normalize(to)), 0.0) / (1.0 + dot(to, to) * 0.8);
	vec3 c = pick(tone, row, FRAGCOORD.xy);
	ALBEDO = mix(c, vec3(0.86, 0.9, 1.0), flash * 0.3);
}
"""


## A crooked stick with its twigs: from point to point, thinner and thinner; few sides, their faces flat.
static func _stick(st: SurfaceTool, p: Array, r0: float, r1: float, sides: int) -> void:
	var rings := []
	for i in p.size():
		var way: Vector3 = ((p[mini(i + 1, p.size() - 1)] as Vector3) - p[maxi(i - 1, 0)]).normalized()
		var x := way.cross(Vector3(0.31, 0.2, 0.93)).normalized()
		var z := x.cross(way)
		var r := lerpf(r0, r1, float(i) / (p.size() - 1))
		var ring := []
		for s in sides:
			var a := TAU * s / sides
			ring.append([(p[i] as Vector3) + (x * cos(a) + z * sin(a)) * r, x * cos(a) + z * sin(a)])
		rings.append(ring)
	var face := func(q: Array) -> void:
		for v in q:
			st.set_normal(v[1])
			st.add_vertex(v[0])
	for i in p.size() - 1:
		for s in sides:
			var a: Array = rings[i][s]
			var b: Array = rings[i][(s + 1) % sides]
			var c: Array = rings[i + 1][s]
			var d: Array = rings[i + 1][(s + 1) % sides]
			face.call([a, b, c])
			face.call([b, d, c])
	# (its broken ends)
	for e in [[0, -1.0], [p.size() - 1, 1.0]]:
		var way: Vector3 = ((p[1] as Vector3) - p[0]).normalized() * float(e[1])
		for s in range(1, sides - 1):
			var t := [rings[e[0]][0][0], rings[e[0]][s][0], rings[e[0]][s + 1][0]]
			if float(e[1]) < 0.0:
				t.reverse()
			for v in t:
				st.set_normal(way)
				st.add_vertex(v)


static func _way(rng: RandomNumberGenerator, from: Vector3, way: Vector3, long_: float, n: int, bent: float) -> Array:
	var o := [from]
	var w := way.normalized()
	for i in n:
		w = (w + Vector3(rng.randfn(), rng.randfn(), rng.randfn()) * bent).normalized()
		o.append((o[-1] as Vector3) + w * long_ / n)
	return o


static func piece(kind: String, rng: RandomNumberGenerator) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	match kind:
		"branch":
			var l := rng.randf_range(1.5, 2.3)
			var p := _way(rng, Vector3(0, -l / 2.0, 0), Vector3.UP, l, 5, 0.17)
			_stick(st, p, rng.randf_range(0.085, 0.12), 0.04, 5)
			for i in [2, 3, 4]:
				var a := rng.randf() * TAU
				_stick(st, _way(rng, p[i], Vector3(cos(a), 0.8, sin(a)), rng.randf_range(0.4, 0.8), 2, 0.2), 0.05, 0.025, 4)
		"root":
			for i in 7:
				_stick(st, _way(rng, Vector3.ZERO, Vector3(rng.randfn(), rng.randfn(), rng.randfn()), rng.randf_range(0.5, 0.95), 4, 0.42), 0.085, 0.022, 4)
		"reed":
			for i in 5:
				var o := Vector3(rng.randfn(), 0, rng.randfn()) * 0.07
				_stick(st, _way(rng, o + Vector3(0, -0.75, 0), Vector3(rng.randfn() * 0.12, 1, rng.randfn() * 0.12), rng.randf_range(1.0, 1.6), 3, 0.09), 0.03, 0.016, 3)
		"stone":
			var S := SphereMesh.new()
			S.radius = 0.3
			S.height = 0.5
			S.radial_segments = 8
			S.rings = 5
			var a := S.get_mesh_arrays()
			var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
			var q := Vector3(rng.randf(), rng.randf(), rng.randf()) * 9.0
			for i in v.size():
				v[i] *= 1.0 + 0.16 * sin(v[i].x * 9.0 + q.x) + 0.13 * sin(v[i].y * 11.0 + q.y) + 0.12 * sin(v[i].z * 10.0 + q.z)
			for i in a[Mesh.ARRAY_INDEX]:
				st.add_vertex(v[i])
			st.generate_normals()
	return st.commit()


## what of it there is: kind, how many shapes of it, how many of each in the tread, thrown ahead, left behind; its colours, how light
const MUCH := [["branch", 5, 112, 5, 9, 11.0, 2.9], ["root", 3, 56, 3, 3, 11.0, 2.4], ["reed", 3, 56, 4, 8, 12.0, 2.6], ["stone", 3, 32, 4, 0, 13.0, 2.6]]


## The mat, hidden: one drawing to each shape. Its mat() is the figure's own (drawn_alive.gd _mat).
static func make(into: Node, mat: Callable) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var out := []
	for M in MUCH:
		var m: ShaderMaterial = mat.call(WRACK, 0)
		m.set_shader_parameter("row", M[5])
		m.set_shader_parameter("base", M[6])
		for v in M[1]:
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_custom_data = true
			mm.mesh = piece(M[0], rng)
			mm.instance_count = M[2] + M[3] + M[4]
			for i in mm.instance_count:
				var how := 0.0 if i < M[2] else (1.0 if i < M[2] + M[3] else 2.0)
				# (most lie across its way, as what is rolled does; what floats lies flat)
				var b := Basis(Vector3.UP, rng.randfn() * 0.55) * Basis(Vector3.RIGHT, PI / 2.0 + rng.randfn() * (0.35 if how < 1.5 else 0.08)) * Basis(Vector3.UP, rng.randf() * TAU)
				if M[0] == "root" or M[0] == "stone":
					b = Basis(Vector3(rng.randfn(), rng.randfn(), rng.randfn()).normalized(), rng.randf() * TAU)
				var k := rng.randf_range(0.7, 1.15) * (0.5 if how == 1.0 else 1.0)
				mm.set_instance_transform(i, Transform3D(b.scaled(Vector3.ONE * k), Vector3.ZERO))
				mm.set_instance_custom_data(i, Color((float(i % M[2]) + rng.randf()) / M[2] * 18.0 - 9.0 if how < 0.5 else rng.randf_range(-9, 9), rng.randf(), how, rng.randf()))
			var n := MultiMeshInstance3D.new()
			n.multimesh = mm
			n.material_override = m
			n.custom_aabb = AABB(Vector3(-34, -5, -20), Vector3(60, 30, 40))
			n.visible = false
			into.add_child(n)
			out.append(n)
	return out
