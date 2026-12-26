## THE FIRE HE DRAWS ACROSS THE HALL (flesh_onearm_staff.gd, off): a stream out of the jaws of the skull on his staff, as long as a hall is wide; it runs, it licks, it is torn, and it bends as he turns, for
## what has left the jaws goes on the way it went. Laid as a band along its own middle, a piece among whoever stands there, each at its own depth; the card paints the fire into it, dot by dot, in his fire's own
## seven colours (src/art/fleshmancer_anew.ts FIRE7).
## And what leans toward the skull as it draws breath: the hall's own fires, and the candles of his workshop.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FIRE := """
shader_type canvas_item;
render_mode unshaded;
uniform float now = 0.0;
varying vec2 q;
varying vec3 c_;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
// (a tongue every `l` dots along it, each bellying out the way the fire runs and torn off at its tip; none as long as the last)
float lick(float x, float l, float s) {
	float u = x / l + s * 3.71, i = floor(u), f = u - i, r = h(vec2(i, s));
	return pow(f, 1.8) * (0.2 + 0.8 * r) * smoothstep(1.0, 0.9, f);
}
void vertex() { q = UV; c_ = COLOR.rgb; }
void fragment() {
	// (`q.y`: over 0 is the side toward the sky: fire goes up, there it is high and ragged; the other lies on the floor)
	float hw = c_.r * 64.0, far = c_.g, k = c_.b;
	float x = q.x - now * 980.0;
	// (it snakes and rolls, the more the farther out it is)
	float y = q.y + far * (6.0 * sin(x / 53.0) + 3.5 * sin(x / 21.0 + 1.7));
	bool up = y > 0.0;
	float side = up ? 7.0 : 0.0, tall = up ? 1.28 : 0.86;
	float a = abs(y) + 5.0 * (n(vec2(x / 9.0, y / 5.0)) - 0.5) + 2.0 * (n(vec2(x / 3.5, y / 2.5)) - 0.5);
	int lev = 0;
	for (int i = 0; i < 5; i++) {
		float s = float(i), share = 1.0 - 0.18 * s;
		float big = max(lick(x, 88.0 - 11.0 * s, s + side), 0.78 * lick(x, 37.0 - 4.0 * s, s + side + 20.0));
		float e = hw * k * share * tall * (0.34 + (up ? 0.98 : 0.55) * big + 0.34 * (n(vec2(x / 27.0, s * 5.0 + side)) - 0.35));
		if (a < e) lev = i + 1;
	}
	// (a scrap of it torn off beside it, here and there)
	if (lev == 0 && far > 0.2 && a < hw * k * (up ? 1.75 : 1.2) && n(vec2(x / 17.0 + 3.0, y / 6.0 - now * (up ? 9.0 : 0.0))) > 0.8) lev = 2;
	// (hot at the jaws, and less of it the farther out; at its end it is rags)
	if (lev > 0) lev = clamp(lev + (far < 0.14 ? 1 : 0) - (far > 0.55 + 0.35 * n(vec2(x / 31.0, 3.0)) ? 1 : 0), 1, 6);
	float rag = n(vec2(x / 26.0, y / 9.0 + 9.0)) * 0.7 + n(vec2(x / 9.0, y / 3.5)) * 0.3;
	if (lev == 0 || rag < smoothstep(0.66, 1.06, far)) discard;
	// (dark seams run in it, between one tongue and the next)
	if (lev > 1 && lev < 6 && n(vec2(x / 44.0, y / 4.2 + 40.0)) > 0.66) lev -= 1;
	if (lev > 2 && lev < 6 && n(vec2(x / 30.0 + 7.0, y / 3.0 + 11.0)) > 0.76) lev -= 1;
	vec3 col = lev == 1 ? vec3(0.42, 0.07, 0.46) : (lev == 2 ? vec3(0.78, 0.13, 0.52) : (lev == 3 ? vec3(1.0, 0.31, 0.58) : (lev == 4 ? vec3(1.0, 0.66, 0.46) : (lev == 5 ? vec3(1.0, 0.94, 0.63) : vec3(1.0, 0.985, 0.92)))));
	COLOR = vec4(col, 1.0);
}
"""
const PIECES := 8

static var _made: Shader = null
var stands: Node2D
var _nodes: Array = []
var _mat: ShaderMaterial


func _init(s: Node2D) -> void:
	stands = s
	if _made == null:
		_made = Shader.new()
		_made.code = FIRE
	_mat = ShaderMaterial.new()
	_mat.shader = _made
	# (there from the beginning and never hidden: a node that is shown again draws itself anew, and what was laid on it by hand is gone for that picture)
	for i in PIECES:
		var n := Node2D.new()
		n.material = _mat
		stands.add_child(n)
		_nodes.append(n)


## `P`: its middle from the jaws out, evenly: [where over the floor, how high (tiles), half its breadth (dots), how far along it (dots), how far out (0 to 1), how strong (0 to 1)].
func show(P: Array, now: float) -> void:
	_mat.set_shader_parameter("now", fposmod(now, 40.0))
	var S: Array = P.map(func(q): return Iso.to_screen(q[0].x, q[0].y) - Vector2(0.0, float(q[1]) * 39.19))
	var N: Array = []
	# (one side of all of it is the one toward the sky)
	var over := 1.0 if (S.back() as Vector2).x < (S[0] as Vector2).x else -1.0
	for i in P.size():
		var t: Vector2 = (S[mini(i + 1, P.size() - 1)] - S[maxi(i - 1, 0)]).normalized()
		N.append(Vector2(-t.y, t.x) * over)
	for k in PIECES:
		var n: Node2D = _nodes[k]
		var ci := n.get_canvas_item()
		RenderingServer.canvas_item_clear(ci)
		var a := int(float(k) * (P.size() - 1) / PIECES)
		var b := int(float(k + 1) * (P.size() - 1) / PIECES)
		if b <= a:
			continue
		var mid: Vector2 = (P[a][0] + P[b][0]) * 0.5
		var y := (mid.x + mid.y) * 16.0
		n.position = Vector2(0.0, y)
		var pts := PackedVector2Array()
		var uvs := PackedVector2Array()
		var cols := PackedColorArray()
		var idx := PackedInt32Array()
		for i in range(a, b + 1):
			var q: Array = P[i]
			var w: float = float(q[2]) * 1.8 + 8.0
			var c := Color(float(q[2]) / 64.0, q[4], q[5])
			for sd in [-1.0, 1.0]:
				pts.append(S[i] + N[i] * w * sd - n.position)
				uvs.append(Vector2(float(q[3]), w * sd))
				cols.append(c)
			if i > a:
				var j := (i - a) * 2
				idx.append_array([j - 2, j - 1, j, j - 1, j + 1, j])
		RenderingServer.canvas_item_add_triangle_array(ci, idx, pts, cols, uvs)


func hide() -> void:
	for n in _nodes:
		if is_instance_valid(n):
			RenderingServer.canvas_item_clear(n.get_canvas_item())


func away() -> void:
	for n in _nodes:
		if is_instance_valid(n):
			n.queue_free()
	_nodes = []


# --- WHAT BURNS IN THE HALL LEANS -------------------------------------------------------------------------------------------------------------------------------------------------------------------

var _leant := false
## All that burns there leans toward `at` (the screen), `k` 0 to 1: drawn out long and thin, trembling. `place`: solid_place.gd (its `_flames`: where on the screen, the picture of it).
func lean(place, at: Vector2, k: float, now: float) -> void:
	if place == null or not is_instance_valid(place) or k <= 0.0 and not _leant:
		return
	_leant = k > 0.0
	for f in place._flames:
		var s: Sprite2D = f[1]
		if not is_instance_valid(s):
			continue
		if not s.has_meta("stood"):
			s.set_meta("stood", s.transform)
		var T: Transform2D = s.get_meta("stood")
		if k <= 0.0:
			s.transform = T
			continue
		var foot: Vector2 = f[0] + Vector2(0.0, 3.0)
		var to := at - foot
		var far := clampf(1.25 - to.length() / 900.0, 0.35, 1.0)
		var over := k * far * (1.0 + 0.12 * sin(now * 31.0 + float(f[2]) * 3.0))
		var sx := clampf(to.x / 90.0, -1.0, 1.0) * 1.25 * over
		var up := 1.0 + 0.35 * over
		# (sheared about its own foot: x moves by how high it is, y is drawn out; its place in the order stays)
		var by := Transform2D(Vector2(1.0 - 0.25 * over, 0.0), Vector2(-sx * up, up), Vector2(0.25 * over * foot.x + sx * up * foot.y, foot.y * (1.0 - up)))
		var was := T.origin
		var M := by * T
		# (`origin.y` is what it is sorted by: the picture is moved back by its offset instead)
		var d := M.origin.y - was.y
		M.origin.y = was.y
		s.transform = M
		if not s.has_meta("lay"):
			s.set_meta("lay", s.offset)
		s.offset = (s.get_meta("lay") as Vector2) + M.affine_inverse().basis_xform(Vector2(0.0, d))
	if k <= 0.0:
		for f in place._flames:
			if is_instance_valid(f[1]) and f[1].has_meta("lay"):
				f[1].offset = f[1].get_meta("lay")
