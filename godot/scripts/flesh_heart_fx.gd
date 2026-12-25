## THE HALL IS HIS BODY (the Fleshmancer's last act, as his drawn page has it): what flesh_fight_fx.gd draws of it, drawn anew. A CHEST: a spine through
## the middle of the floor, three pairs of ribs leaning together over it, his heart hung from their tips, one tree of vessels in the breaks of the paving.
## Baked by tools/flesh_heart_bake.ts (src/art/fleshmancer_heart.ts, _chest.ts, _end.ts): the heart, the floor, his end, a rib and a vessel unrolled.
## THE RIBS and what the heart hangs by are laid here as strips of flat planes, each dot of them looked up in the unrolled picture, lit from the upper left
## and by the heart; so that a rib that stands, bites or falls is one rib. THE LIGHT is the heart's: stone by stone on the floor, coming and going with it.
extends "res://scripts/flesh_fight_fx.gd"

## (where each rib stands, tiles to the picture's right and up it from the middle; how far in its tip reaches; how much of it is height; how broad.
## THE FIRST SIX BITE. Behind them two smaller pairs, before them two pairs of stumps: they are only seen: they stop no step and no shot)
const FEET := [Vector2(-3.55, 3.5), Vector2(3.55, 3.5), Vector2(-4.35, 0.75), Vector2(4.35, 0.75), Vector2(-4.95, -2.35), Vector2(4.95, -2.35),
	Vector2(-3.0, 4.85), Vector2(3.0, 4.85), Vector2(-2.4, 5.95), Vector2(2.4, 5.95), Vector2(-4.9, -3.75), Vector2(4.9, -3.75), Vector2(-4.5, -4.95), Vector2(4.5, -4.95)]
const BITERS := 6
const REACH := [128.0, 126.0, 134.0, 131.0, 128.0, 132.0, 112.0, 110.0, 90.0, 92.0, 130.0, 130.0, 130.0, 130.0]
const TALL := [0.98, 1.0, 1.05, 1.03, 0.94, 0.95, 0.94, 0.92, 0.82, 0.84, 0.9, 0.9, 0.86, 0.86]
const BROAD := [15.0, 15.0, 16.0, 16.0, 16.0, 16.0, 12.5, 12.5, 10.0, 10.0, 15.5, 15.0, 14.0, 14.5]
## (a stump: how much of its length still stands)
const LEFT := [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.2, 0.24, 0.23, 0.17]
const N := 36
## (the middle of the heart, dots over its place)
const MID := 53.0
## THE FOUR IT HANGS BY, to either side, never up: which rib, how far along it, where on the heart (dots to the right of its place, over it), how thick,
## how slack.
const HANGS := [[2, 0.82, -36.0, 82.0, 5.6, 0.3], [3, 0.8, 38.0, 80.0, 5.2, 0.34], [4, 0.9, -42.0, 54.0, 5.0, 0.42], [5, 0.88, 40.0, 50.0, 5.4, 0.38]]


## So many dots to the picture's right, as a place on the floor.
static func aside(dots: float) -> Vector3:
	return Vector3(dots / 64.0, -dots / 64.0, 0.0)


static var _heart = null
static var _sheet: Texture2D = null
static var _chest: Texture2D = null
static var _rib: Texture2D = null

var _hink: ShaderMaterial
var _chest_ink: ShaderMaterial
## (the ribs as they stood last: what has not moved is not laid again)
var _lain := {}
var lines: Array = []
## (the heart's light: how strong, 0 to 1 and over; where its middle is on the screen; how far the vessels are still alive, 0 to 1; how dim all of it is)
var glows := 0.5
var heart_scr := Vector2.ZERO
var alive := 2.0
## (how bright the bones and vessels in the floor are of themselves: his end lets them go dark)
var dim := 1.0


func _init(p) -> void:
	super(p)
	fetch()
	_hink = Anew.ink(DIR + "fleshheart_ink.png")


static func fetch() -> void:
	if _heart == null:
		_heart = JSON.parse_string(FileAccess.get_file_as_string(DIR + "fleshheart.json"))
		_sheet = load(DIR + "fleshheart.png")
		_chest = load(DIR + "fleshchest.png")
		_rib = load(DIR + "fleshrib.png")


static func drop() -> void:
	_heart = null
	_sheet = null
	_chest = null
	_rib = null
	load("res://scripts/flesh_fight_fx.gd").drop()


static func on_floor(ru: Vector2) -> Vector2:
	return RIGHT * ru.x + UP * ru.y


func root(i: int) -> Vector2:
	return centre + on_floor(FEET[i])


## A picture of this sheet among what stands (as `put`).
func set_up(key, film: String, i: int, at: Vector2, high := 0.0, deeper := 0.0, tint := Color.WHITE) -> Sprite2D:
	var f: Array = _heart["films"][film]
	var q: Array = _heart["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	var s = _all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = _sheet if film != "end" else load(DIR + "fleshend.png")
		s.material = _hink
		stands.add_child(s)
		_all[key] = s
	_seen[key] = true
	s.visible = true
	var c := Iso.to_screen(at.x, at.y)
	var y := (at.x + at.y + deeper) * 16.0
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(c.x, y)
	s.offset = Vector2(float(q[4]), float(q[5]) + c.y - y - high)
	s.modulate = tint
	return s


# --- strips: ribs and vessels ----------------------------------------------------------------------------------------------------------------------

const STRIP := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D laid : filter_nearest, repeat_disable;
uniform vec3 ramp[7];
uniform vec3 meat[7];
uniform vec2 heart = vec2(0.0);
uniform float hk = 0.0;
uniform float grey = 0.0;
uniform float stop = 1.0;
varying vec2 px;
varying flat vec4 how;
const vec3 ROSE[7] = vec3[](vec3(0.24, 0.04, 0.22), vec3(0.42, 0.08, 0.28), vec3(0.63, 0.13, 0.32), vec3(0.82, 0.22, 0.38), vec3(0.95, 0.38, 0.45), vec3(1.0, 0.59, 0.54), vec3(1.0, 0.82, 0.70));
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() {
	px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	how = COLOR;
}
void fragment() {
	// (how: which picture; the way its outer edge looks on the screen; how far it is up out of the floor)
	float row = floor(how.r * 8.0 + 0.5);
	vec2 n = how.gb * 2.0 - 1.0;
	float v = UV.y;
	vec3 col;
	// (a broken end: splinters, long and short)
	if (stop < 0.999 && UV.x > stop - 0.055 * h(vec2(floor(clamp(v, 0.0, 0.99) * 6.0), stop * 40.0))) { discard; }
	if (v < 0.0 || v > 1.0 || UV.x > 1.0) {
		vec2 o = v < 0.5 ? n : -n;
		if (dot(o, vec2(0.6, 0.7)) < -0.15) { discard; }
		col = vec3(0.07, 0.06, 0.17);
	} else {
		vec4 t = texelFetch(laid, ivec2(int(clamp(UV.x, 0.0, 0.999) * 256.0), int(row) * 32 + int(clamp(v, 0.0, 0.999) * 32.0)), 0);
		if (t.g > 0.88) { discard; }
		// (a rib is a blade, flat, its broad side to the eye: a thin upper edge that takes the light, one broad plane, a thin dark edge. a vessel is round)
		bool blade = row < 2.5;
		float a = blade ? (v < 0.13 ? 1.0 : (v < 0.84 ? 0.10 : -1.0)) : (v < 0.2 ? 1.0 : (v < 0.55 ? 0.38 : (v < 0.82 ? -0.3 : -1.0)));
		vec3 f = normalize(vec3(n * a, abs(a) > 0.9 ? 0.45 : 0.9));
		float l = dot(f, normalize(vec3(-0.62, -0.66, 0.42)));
		float tone = 2.85 + 3.1 * l + (t.r * 255.0 - 128.0) / 24.0 + 0.55 * (h(vec2(floor(UV.x * 17.0), a + row)) - 0.5) - (v > 0.82 ? 0.5 : 0.0);
		if (blade) { tone += v < 0.13 ? 1.3 : (v < 0.84 ? 0.5 - 0.9 * v : -0.6); }
		// (the heart's own light on what faces it)
		vec2 d = heart - px;
		float e = hk * clamp(dot(f.xy, normalize(d)) * 0.95 + 0.26, 0.0, 1.0) / (1.0 + pow(length(d) / 150.0, 2.0));
		int q = int(clamp(floor(tone), 0.0, 6.0));
		col = t.g > 0.55 ? ramp[0] * 1.35 : (t.g > 0.2 ? meat[q] : ramp[q]);
		int r = int(clamp(floor(tone + (e > 0.42 ? 1.6 : 0.8)), 0.0, 6.0));
		col = mix(col, ROSE[r], e > 0.5 ? 0.66 : (e > 0.32 ? 0.48 : (e > 0.17 ? 0.28 : (e > 0.09 ? 0.12 : 0.0))));
		if (t.b > 0.5) { col = mix(col, vec3(1.0, 0.86, 0.84), 0.8); }
	}
	float g = dot(col, vec3(0.38, 0.46, 0.16));
	col = mix(col, vec3(0.80, 0.78, 0.98) * g * 0.82, grey);
	COLOR = vec4(col, COLOR.a);
	if (how.a < 0.002) { discard; }
}
"""
const BONES := ["1c1434", "392b48", "665058", "97806c", "c4aa86", "e4d0a6", "f8eed0"]
const FLESH := ["1c0a30", "3d1440", "692448", "944250", "b85c60", "d88478", "f2bca6"]
static var _strip_shader: Shader = null


static func _rgb(L: Array) -> PackedVector3Array:
	var out := PackedVector3Array()
	for c in L:
		var k := Color(str(c))
		out.append(Vector3(k.r, k.g, k.b))
	return out


## A strip among what stands: `P` its line (x, y on the floor, z up in dots), `W` half its breadth at each, `row` which picture of fleshrib.png, `outer` the
## way its outer edge looks (on the screen) at each. `u0`, `u1`: the piece of it that is there. What is under the floor is not drawn (`cut`). `much`: how much of its picture's length it
## takes.
func strip(key, at: Vector2, deeper: float, P: PackedVector3Array, W: PackedFloat32Array, row: int, outer: PackedVector2Array, grey := 0.0, u0 := 0.0, u1 := 1.0, cut := true, much := 1.0) -> void:
	var s = _all.get(key)
	if s == null or not is_instance_valid(s):
		s = MeshInstance2D.new()
		if _strip_shader == null:
			_strip_shader = Shader.new()
			_strip_shader.code = STRIP
		var M := ShaderMaterial.new()
		M.shader = _strip_shader
		M.set_shader_parameter("laid", _rib)
		M.set_shader_parameter("ramp", _rgb(BONES if row < 3 else FLESH))
		M.set_shader_parameter("meat", _rgb(FLESH))
		s.material = M
		s.mesh = ArrayMesh.new()
		stands.add_child(s)
		_all[key] = s
	_seen[key] = true
	s.visible = true
	var y := (at.x + at.y + deeper) * 16.0
	s.position = Vector2(Iso.to_screen(at.x, at.y).x, y)
	s.material.set_shader_parameter("heart", heart_scr)
	s.material.set_shader_parameter("hk", glows)
	s.material.set_shader_parameter("grey", grey)
	s.material.set_shader_parameter("stop", u1)
	var n := P.size() - 1
	var S := PackedVector2Array()
	for p in P:
		S.append(scr(p) - s.position)
	var order: Array = range(n)
	order.sort_custom(func(a, b): return P[a].x + P[a].y + P[a].z * 0.004 < P[b].x + P[b].y + P[b].z * 0.004)
	var V := PackedVector2Array()
	var T := PackedVector2Array()
	var C := PackedColorArray()
	for i in order:
		var ua := float(i) / n
		var ub := float(i + 1) / n
		if ub <= u0 or ua >= u1:
			continue
		var za = P[i].z
		var zb = P[i + 1].z
		if cut and za <= 0.0 and zb <= 0.0:
			continue
		# (cut at the floor)
		var ka: float = 0.0 if za > 0.0 or not cut else za / (za - zb)
		var kb: float = 1.0 if zb > 0.0 or not cut else za / (za - zb)
		var A := S[i].lerp(S[i + 1], ka)
		var B := S[i].lerp(S[i + 1], kb)
		var na := _side(S, i, outer[i])
		var nb := _side(S, i + 1, outer[i + 1])
		var m := (na + nb).normalized()
		var ra := lerpf(W[i], W[i + 1], ka)
		var rb := lerpf(W[i], W[i + 1], kb)
		var va := 0.55 / maxf(0.6, ra)
		var vb := 0.55 / maxf(0.6, rb)
		var c := Color(row / 8.0, m.x * 0.5 + 0.5, m.y * 0.5 + 0.5, 1.0)
		ua = lerpf(float(i) / n, float(i + 1) / n, ka)
		ub = lerpf(float(i) / n, float(i + 1) / n, kb)
		var q := [A + na * (ra + 1.1), A - na * (ra + 1.1), B + nb * (rb + 1.1), B - nb * (rb + 1.1)]
		var w := [Vector2(ua * much, -va), Vector2(ua * much, 1.0 + va), Vector2(ub * much, -vb), Vector2(ub * much, 1.0 + vb)]
		for k in [0, 1, 2, 1, 3, 2]:
			V.append(q[k])
			T.append(w[k])
			C.append(c)
	s.mesh.clear_surfaces()
	if V.is_empty():
		s.visible = false
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_TEX_UV] = T
	arr[Mesh.ARRAY_COLOR] = C
	s.mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)


## Square to the line at `i`, on the side its outer edge is.
static func _side(S: PackedVector2Array, i: int, o: Vector2) -> Vector2:
	var d := S[mini(S.size() - 1, i + 1)] - S[maxi(0, i - 1)]
	var n := Vector2(-d.y, d.x).normalized()
	return n if n.dot(o) >= 0.0 else -n


## Rib `i` as it stands: [in from its foot (dots), toward the eye (tiles), up (dots)], the bones' own bow.
func _stands(i: int) -> Array:
	var L: float = REACH[i]
	var z: float = TALL[i]
	var f: float = [0.35, 0.3, 0.42, 0.36, 0.3, 0.38, 0.3, 0.26, 0.2, 0.24, 0.3, 0.3, 0.3, 0.3][i]
	return [Vector3(8, 0, -26 * z), Vector3(-9, 0.0, 22 * z), Vector3(-13, 0.0, 66 * z), Vector3(4, f * 0.1, 112 * z), Vector3(L * 0.36, f * 0.35, 146 * z), Vector3(L * 0.72, f * 0.75, 158 * z), Vector3(L, f * 1.1, 145 * z)]


## Rib `i`, risen by `k`; `to`, `down`: it bites (rears first, below a quarter; then its point is driven in). Its tip.
func rib(i: int, k: float, to := Vector2.INF, down := 0.0) -> Vector3:
	var r := root(i)
	var inward := RIGHT * (-signf(FEET[i].x))
	var near := -UP
	var key := "rib%d" % i
	if k >= 1.0 and to == Vector2.INF and _lain.has(i) and is_instance_valid(_all.get(key)):
		_seen[key] = true
		_all[key].visible = true
		_all[key].material.set_shader_parameter("heart", heart_scr)
		_all[key].material.set_shader_parameter("hk", glows)
		stones(i, 1.0)
		return _lain[i][N]
	_lain.erase(i)
	var Q: Array = []
	var rear := smoothstep(0.0, 0.25, down) if to != Vector2.INF else 0.0
	for q in _stands(i):
		var w: Vector2 = r + inward * (q.x - rear * 26.0 * (q.z / 158.0) * (q.z / 158.0)) / T3 + near * q.y
		Q.append(Vector3(w.x, w.y, q.z + rear * 20.0 * clampf(q.z / 158.0, 0.0, 1.0)))
	if to != Vector2.INF and down > 0.25:
		var d := to - r
		var u := smoothstep(0.25, 1.0, down)
		# (as long as it was: the further it reaches, the lower its bow)
		var far := d.length() * T3
		var peak := maxf(64.0, sqrt(maxf(0.0, 160.0 * 160.0 - far * far * 0.25)))
		var Z := [[0.0, -26.0], [-14.0 / maxf(far, 20.0), 0.34 * peak], [-0.04, 0.72 * peak], [0.2, 1.0 * peak], [0.55, 1.02 * peak], [0.86, 0.6 * peak], [1.0, -9.0]]
		for j in 7:
			var w: Vector2 = r + d * Z[j][0]
			Q[j] = (Q[j] as Vector3).lerp(Vector3(w.x, w.y, Z[j][1]), clampf(u * 1.25, 0.0, 1.0))
	# (coming: it is thrust up out of the floor and swings in over the hall as it comes)
	if k < 1.0:
		for j in Q.size():
			var o: float = ((Vector2(Q[j].x, Q[j].y) - r).dot(inward)) * T3
			var an := (1.0 - k) * 0.7
			var w: Vector2 = r + inward * (o * cos(an) - Q[j].z * sin(an) * 0.5) / T3 + near * (Vector2(Q[j].x, Q[j].y) - r).dot(near)
			Q[j] = Vector3(w.x, w.y, Q[j].z - (1.0 - k) * 185.0)
	var C := curve(Q, N)
	_lay_rib(key, i, r, C, 0.0, 0.0, LEFT[i])
	# (never a bent one: it would be kept so)
	if k >= 1.0 and to == Vector2.INF:
		_lain[i] = C
	# (the floor heaves as the bone comes through it; its flesh is seen only once it stands in it)
	stones(i, clampf((k - 0.06) * 2.6, 0.0, 1.0), k < 0.45)
	return C[N]


func _lay_rib(key: String, i: int, at: Vector2, C: Array, grey: float, u0 := 0.0, u1 := 1.0, cut := true) -> void:
	var P := PackedVector3Array()
	var W := PackedFloat32Array()
	var O := PackedVector2Array()
	while lines.size() <= i:
		lines.append(null)
	if u0 < 0.3:
		lines[i] = C
	for j in N + 1:
		var q := float(j) / N
		P.append(C[j])
		# (broad nearly to its end, then drawn to a point; a little broader at its foot)
		W.append(BROAD[i] * (1.0 + 0.16 * exp(-pow(q / 0.1, 2.0)) + 0.05 * sin(q * 9.0 + i)) * lerpf(1.0, 0.16, pow(clampf((q - 0.66) / 0.34, 0.0, 1.0), 1.9)))
		# (its outer edge: away from the chest at the foot, up over the bow)
		var d := scr(C[mini(N, j + 1)]) - scr(C[maxi(0, j - 1)])
		O.append(Vector2(d.y, -d.x) if signf(FEET[i].x) < 0.0 else Vector2(-d.y, d.x))
	strip(key, at, 0.02, P, W, i % 3, O, grey, u0, u1, cut)


## A place on rib `i` as it is now, `q` of its length along.
func on_rib(i: int, q: float) -> Vector3:
	var L = lines[i] if i < lines.size() and lines[i] != null else null
	if L == null:
		return Vector3(root(i).x, root(i).y, 0.0)
	var u := q * N
	return (L[int(u)] as Vector3).lerp(L[mini(N, int(u) + 1)], u - int(u))


## The stones about its foot: those behind it, those before it.
func stones(i: int, k: float, bare := false) -> void:
	if k < 0.05:
		return
	var r := root(i)
	var up := (1.0 - k) * -14.0
	set_up("far%d" % i, "far%d" % (i % 3), 0, r, up, -0.45)
	set_up("near%d" % i, ("bare%d" if bare else "near%d") % ((i + 1) % 3), 0, r, up, 0.3)


## What the heart hangs by: from `b`, on its side, where it is thick, in a long slack curve to `a`, on a rib, where it frays; `slack`: how far it sags, of
## its length; it swings, and at a beat (`jump`) it is drawn up and falls back.
func sinew(key: String, a: Vector3, b: Vector3, thick: float, slack: float, jump := 0.0, grey := 0.0) -> void:
	var L := scr(a).distance_to(scr(b))
	var way := signf(scr(a).x - scr(b).x)
	var sag := L * slack * (1.0 - 0.7 * jump) + 6.0 * sin(t * 1.9 + a.x)
	var n := 16
	for strand in 3:
		var P := PackedVector3Array()
		var W := PackedFloat32Array()
		var O := PackedVector2Array()
		for j in n + 1:
			var q := float(j) / n
			var p := b.lerp(a, q)
			p.z -= 4.0 * q * (1.0 - q) * sag * (1.0 + 0.1 * strand)
			p += aside(way * 5.0 * sin(PI * q) * sin(t * 1.5 + a.y + strand * 0.4))
			# (toward the bone it parts into threads, each taking hold of its own place)
			var part := pow(clampf((q - 0.55) / 0.45, 0.0, 1.0), 1.4)
			p += aside([0.0, -15.0, 13.0][strand] * part * way)
			p.z += [0.0, 3.0, -4.0][strand] * part
			P.append(p)
			W.append(maxf(0.9, thick * (1.25 * exp(-q * 5.0) + 0.55) * (1.0 - 0.62 * part) * [1.0, 0.6, 0.5][strand] * (1.0 + 0.6 * jump * exp(-pow((q - 0.2) / 0.2, 2.0)))))
			O.append(Vector2(-0.3, -1.0))
		strip(key + "abc"[strand], Vector2(b.x, b.y), 0.06 + 0.01 * strand, P, W, 3, O, grey, 0.0, 1.0, false, clampf(L / 200.0, 0.1, 1.0))


## Who stands behind it is seen through it: how much of `s` is left (0.42 to 1). `r`: how wide it is there.
func thin(at: Vector2, up: float, r: float, who: Array) -> float:
	var out := 1.0
	for w in who:
		if w.x + w.y >= at.x + at.y - 0.15:
			continue
		var d := (scr(Vector3(w.x, w.y, 30.0)) - scr(Vector3(at.x, at.y, up))) / Vector2(r + 14.0, r + 30.0)
		out = minf(out, lerpf(0.42, 1.0, smoothstep(0.75, 1.15, d.length())))
	return out


## The ribs before somebody thin as the heart does.
func thin_ribs(who: Array) -> void:
	for i in FEET.size():
		var s = _all.get("rib%d" % i)
		if s == null or not is_instance_valid(s) or i >= lines.size() or lines[i] == null:
			continue
		var a := 1.0
		for w in who:
			var r := root(i)
			if w.x + w.y >= r.x + r.y - 0.1:
				continue
			var me := scr(Vector3(w.x, w.y, 30.0))
			for j in range(0, int(N * LEFT[i]) + 1, 3):
				a = minf(a, lerpf(0.42, 1.0, smoothstep(16.0, 40.0, scr(lines[i][j]).distance_to(me))))
		s.modulate.a = move_toward(s.modulate.a, a, 0.12)


# --- the floor ------------------------------------------------------------------------------------------------------------------------------------------

const CHEST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform float grown = 0.0;
uniform float beat = -1.0;
uniform float alive = 2.0;
uniform float lump = -1.0;
uniform float chain[8];
uniform float hk = 0.0;
uniform vec4 lamp = vec4(0.0);
uniform float dim = 1.0;
varying vec4 tint;
varying vec2 px;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { tint = COLOR; px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	if (t.a < 0.01) { discard; }
	vec2 g = floor(UV / TEXTURE_PIXEL_SIZE / 2.0);
	float k = t.b * 255.0 / 200.0, z = h(g);
	// (it breaks open from the middle out, torn)
	if (k > grown * 1.3 - 0.06 * z) { discard; }
	float e = beat < 0.0 ? 0.0 : 1.0 - abs(k - beat) / 0.17;
	if (lump >= 0.0) {
		float who = floor(255.0 - t.a * 255.0 + 0.5);
		for (int i = 0; i < 8; i++) { if (abs(chain[i] - who) < 0.4) { e = max(e, 1.0 - abs(k - lump) / 0.10); } }
	}
	float d = clamp((k - alive) * 5.0, 0.0, 1.0);
	int i = int((e > 0.22 + 0.16 * z ? t.g : t.r) * 255.0 + 0.5);
	if (i == 0) { discard; }
	vec4 c = texelFetch(ink, ivec2(i, 0), 0);
	// (before and behind the swelling the skin is flushed)
	if (e > 0.0 && e <= 0.38) { c.rgb *= 1.0 + 0.5 * e; }
	float l = dot(c.rgb, vec3(0.34, 0.48, 0.18));
	c.rgb = mix(c.rgb, vec3(0.86, 0.79, 1.06) * (l * 0.92 + 0.05), floor(d * 4.0 + 0.5 * z) / 4.0);
	// (the heart's light on it: nearer, brighter, a little rose)
	float o = hk / (1.0 + k * k * 4.5);
	c.rgb = mix(c.rgb * (0.72 + 0.42 * o), vec3(1.0, 0.45, 0.5) * l * 1.5, clamp(0.34 * o, 0.0, 0.45) * (1.0 - d));
	// (his own fire on it, where he is; and the ruins go dark round him)
	float q = clamp(1.0 - length((px - lamp.xy) / vec2(lamp.z, lamp.z * 0.55)), 0.0, 1.0) * lamp.w;
	q = floor(q * 7.0 + 0.6 * z) / 7.0;
	c.rgb = c.rgb * dim + (vec3(1.0, 0.34, 0.42) * (l * 0.95 + 0.05)) * q;
	COLOR = c * tint;
}
"""


## Laid once round `at`: the vessels as they are painted; those places of them count where one can stand.
func lay_net(at: Vector2, map) -> void:
	centre = at
	paths = []
	for q in _heart["paths"]:
		var P: Array = []
		var K: Array = []
		for j in q["p"].size():
			var p := at + Vector2(q["p"][j][0], q["p"][j][1])
			if not map.walkable(floori(p.x), floori(p.y)):
				break
			P.append(p)
			K.append(float(q["k"][j]))
		paths.append({"p": P, "k": K, "main": q["main"], "from": int(q["from"])})
	if net == null:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = _chest
		_chest_ink = ShaderMaterial.new()
		_chest_ink.shader = Shader.new()
		_chest_ink.shader.code = CHEST
		_chest_ink.set_shader_parameter("ink", load(DIR + "fleshchest_ink.png"))
		s.material = _chest_ink
		s.offset = Vector2(_heart["floor"][0], _heart["floor"][1])
		net = s
		add_child(net)
	net.position = Iso.to_screen(at.x, at.y)


func on_cord(p: Vector2, off_of := Vector2.INF, off := 0.0) -> Dictionary:
	var best := {"d": INF}
	for i in paths.size():
		var q: Dictionary = paths[i]
		var P: Array = q["p"]
		for j in P.size():
			if float(q["k"][j]) < 0.12 or off > 0.0 and P[j].distance_to(off_of) < off:
				continue
			var d: float = P[j].distance_to(p)
			if d < float(best["d"]):
				best = {"path": i, "k": q["k"][j], "at": P[j], "d": d}
	return best


func end(dt: float) -> void:
	super(dt)
	if net == null:
		return
	_chest_ink.set_shader_parameter("grown", grown)
	_chest_ink.set_shader_parameter("beat", beat)
	_chest_ink.set_shader_parameter("alive", alive)
	_chest_ink.set_shader_parameter("hk", glows)
	_chest_ink.set_shader_parameter("dim", dim)
	# (the nearest lamp of his: he himself comes first in the list, or none)
	var L := Vector4.ZERO
	for q in lights:
		if q["col"].b > 0.12 and q["col"].r > 0.9 and q["col"].g < 0.5:
			var p := Iso.to_screen(q["at"].x, q["at"].y)
			L = Vector4(p.x, p.y, float(q["r"]) * 0.8, minf(1.0, float(q["k"]) * 0.62))
	_chest_ink.set_shader_parameter("lamp", L)
	_chest_ink.set_shader_parameter("lump", lump.y if lump.x >= 0.0 else -1.0)
	if lump.x >= 0.0:
		# (his lump comes along the trunk and the branch it is on)
		var c := PackedFloat32Array()
		var i := int(lump.x)
		while i >= 0 and c.size() < 8:
			c.append(i)
			i = int(paths[i]["from"])
		while c.size() < 8:
			c.append(-9.0)
		_chest_ink.set_shader_parameter("chain", c)


# --- the light -------------------------------------------------------------------------------------------------------------------------------------------

## THE HEART'S LIGHT ON THE STONES, added: each stone takes its own, by how far it is and how it lies; behind a rib's foot it is less. No rim, no disc.
const ROSE_FLOOR := """
shader_type canvas_item;
render_mode blend_add, unshaded;
varying vec2 px;
uniform vec2 at;
uniform float k = 0.0;
uniform vec2 feet[6];
uniform float stand = 0.0;
uniform vec4 lamp[4];
uniform vec4 lamp_col[4];
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 g = floor(px / 2.0) * 2.0 + 1.0;
	vec2 w = vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) * 0.5;
	// (a stone: half a tile; here and there two are one)
	vec2 c = floor(w * 2.0);
	float two = h(floor(c / vec2(2.0, 1.0)) + 3.0);
	vec2 id = two < 0.35 ? vec2(floor(c.x / 2.0) * 2.0 + 0.5, c.y) : c;
	vec2 m = (id + 0.5) / 2.0;
	float own = h(id + 0.7);
	vec2 d = m - at;
	float r = length(d);
	float e = k * (0.86 + 0.34 * own) / pow(1.0 + r * r / 19.0, 1.15);
	// (each stone's far edge toward the light catches it, its near one does not)
	vec2 in_ = (w - m) * 2.0;
	e *= 1.0 - 0.16 * dot(in_, d / max(r, 0.4));
	for (int i = 0; i < 6; i++) {
		vec2 f = feet[i] - at;
		float along = dot(w - at, normalize(f)) - length(f);
		float off = abs(dot(w - at, normalize(vec2(-f.y, f.x))));
		if (along > 0.15 && off < 0.26 + 0.10 * along + 0.05 * h(floor(w * 6.0))) { e *= 1.0 - 0.6 * stand / (1.0 + along * 0.25); }
	}
	e = e / (1.0 + 0.75 * e);
	e = floor(e * 15.0 + 0.55 * h(g)) / 15.0;
	vec3 col = mix(vec3(0.55, 0.24, 0.60), vec3(1.0, 0.27, 0.38), clamp(e * 2.6, 0.0, 1.0)) * e;
	for (int i = 0; i < 4; i++) {
		float q = clamp(1.0 - length((g - lamp[i].xy) / vec2(lamp[i].z, lamp[i].z * 0.5)), 0.0, 1.0);
		col += lamp_col[i].rgb * floor(q * q * lamp[i].w * 9.0 * (0.8 + 0.4 * own) + 0.6 * h(g)) / 9.0 * 0.42;
	}
	COLOR = vec4(col, 1.0);
}
"""
var rose: Node2D = null
var foots := 0.0


## (in his last act the hall's light is this one; before it, flesh_fight_fx.gd's)
func _light_up() -> void:
	if net == null:
		super()
		return
	if glow != null:
		glow.visible = false
	if rose == null:
		rose = Node2D.new()
		var M := ShaderMaterial.new()
		M.shader = Shader.new()
		M.shader.code = ROSE_FLOOR
		rose.material = M
		rose.draw.connect(func() -> void:
			var c := Iso.to_screen(centre.x, centre.y)
			rose.draw_rect(Rect2(c - Vector2(860, 600), Vector2(1720, 1200)), Color.WHITE))
		add_child(rose)
		# (under the vessels and the spine: they take the light for themselves)
		move_child(rose, 0)
		var f := PackedVector2Array()
		for i in BITERS:
			f.append(root(i))
		M.set_shader_parameter("feet", f)
	var M: ShaderMaterial = rose.material
	M.set_shader_parameter("at", light_at)
	M.set_shader_parameter("k", glows)
	M.set_shader_parameter("stand", foots)
	var A: Array = []
	var C: Array = []
	for l in lights.slice(0, 4):
		var p := Iso.to_screen(l["at"].x, l["at"].y)
		A.append(Vector4(p.x, p.y, l["r"], l["k"]))
		C.append(Vector4(l["col"].r, l["col"].g, l["col"].b, 1.0))
	while A.size() < 4:
		A.append(Vector4(0, 0, 1, 0))
		C.append(Vector4.ZERO)
	M.set_shader_parameter("lamp", A)
	M.set_shader_parameter("lamp_col", C)
var light_at := Vector2.ZERO


## THE HALL GONE VIOLET: it is multiplied, so that every stone and the far wall stay to be made out; round the two who fight it is as it is.
const DUSK := """
shader_type canvas_item;
render_mode blend_mul, unshaded;
varying vec2 px;
uniform float dark = 0.0;
uniform vec4 spots[8];
uniform int spot_n = 0;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 g = floor(px / 2.0) * 2.0;
	float a = 1.0;
	for (int i = 0; i < spot_n; i++) {
		vec2 q = (g - spots[i].xy) / vec2(spots[i].z, spots[i].z * 0.72);
		a *= 1.0 - spots[i].w * (1.0 - smoothstep(0.15, 1.0, length(q)));
	}
	a = floor(a * 14.0 + 0.8 * h(g)) / 14.0;
	COLOR = vec4(mix(vec3(1.0), vec3(0.60, 0.47, 0.84), clamp(a * dark, 0.0, 1.0)), 1.0);
}
"""
func shut_out(spots: Array) -> void:
	if veil == null:
		veil = Node2D.new()
		veil.z_index = 49
		var M := ShaderMaterial.new()
		M.shader = Shader.new()
		M.shader.code = DUSK
		veil.material = M
		veil.draw.connect(func() -> void:
			var c := Iso.to_screen(centre.x, centre.y)
			veil.draw_rect(Rect2(c - Vector2(1400, 1000), Vector2(2800, 2000)), Color.WHITE))
		add_child(veil)
	# (as far as its light goes the hall is not dusk: broad, and coming and going with it; and itself always whole)
	spots = spots.duplicate()
	spots.append([light_at, 30.0, 560.0, clampf(0.35 + 0.6 * glows, 0.0, 0.96) if glows > 0.02 else 0.0])
	spots.append([light_at, heart_scr.y * -1.0 + Iso.to_screen(light_at.x, light_at.y).y, 170.0, clampf(0.6 + glows, 0.0, 1.0)])
	super(spots)


func over() -> void:
	if rose != null and is_instance_valid(rose):
		rose.queue_free()
	super()
