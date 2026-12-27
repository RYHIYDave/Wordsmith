## WHERE ONE OF THE TWO HAS STRUCK (duet.gd): THE YARD'S OWN PAVING PRESSED DOWN. It breaks along its joints into a few large pieces, no crumbs; those in the middle are driven in, those round them
## tilt, their far edges up; dark only in the gaps between them, else the floor's own stones in the floor's own tones, lit from the upper left as all of the yard is. Cracks run on into the paving.
## Within a second it settles to a quiet dent, and that closes. Straw and earth beside the paving do not break.
##   HOW: the picture of the floor as it lies on the screen is laid again, sett by sett (where each lies: room_signs.gd `_laid`), each sett as high as the piece it belongs to is there.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (a plan reaches so far, of the dent's own half size; so many cells across)
const REACH := 2.2
const N := 64
## Of each blow: from its middle outward, [how far, how many pieces, how deep at their inner edge, at their outer edge]; how far its cracks run. (deep: 1 is as deep as is said; above nothing: it stands up)
const PLANS := {
	"body": {"rings": [[0.36, 2, -1.0, -0.95], [0.70, 5, -0.95, -0.55], [1.0, 8, -0.5, 0.5]], "reach": 1.5},
	"beak": {"rings": [[0.42, 4, -1.4, -0.7], [1.0, 6, -0.6, 0.62]], "reach": 2.1},
	"claws": {"rings": [[0.5, 3, -1.0, -0.85], [1.0, 7, -0.7, 0.5]], "reach": 1.4},
	"tap": {"rings": [[1.0, 5, -1.0, 0.4]], "reach": 1.6},
}
## Pressed whole, then so much of it, quiet; the gaps so wide (tiles).
const QUIET := 0.45
const OPEN := 0.085
const LOOK := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D seen : hint_screen_texture, filter_nearest, repeat_disable;
uniform sampler2D laid : filter_nearest, repeat_disable; // (at each place the sett that lies there: its corner, its size)
uniform sampler2D plan : filter_nearest, repeat_disable; // (of which piece, how wide its gaps)
uniform vec4 laid_at = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec4 o = vec4(0.0, 0.0, 1.0, 0.0);  // (its middle, its way)
uniform vec2 size = vec2(1.0);              // (half as long, half as wide: tiles)
uniform float deep = 5.0;                   // (dots, as it is now)
uniform float open = 0.08;                  // (tiles, as it is now)
uniform float dark = 1.0;                   // (what is seen of the gaps: 1 deep and dark, 0 only a joint)
uniform vec4 plane[32];                     // (each piece: how deep in the middle, its lean along and across)
uniform int hi = 5;
uniform int lo = -9;
varying vec2 at;
void vertex() { at = VERTEX; }
vec2 world(vec2 p) { return vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5; }
vec2 local(vec2 w) { vec2 d = w - o.xy; return vec2(dot(d, o.zw) / size.x, dot(d, vec2(-o.w, o.z)) / size.y); }
int piece(vec2 mid, out float wide) {
	vec2 q = local(mid) / REACH_ * 0.5 + 0.5;
	wide = 0.0;
	if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 0;
	vec4 t = texture(plan, q);
	wide = t.g;
	return int(t.r * 255.0 + 0.5);
}
// (`uv`, `px`: where on the screen `at` is, and how far a dot is there)
float high(vec2 w, vec2 uv, vec2 px, out float gap, out float lit, out vec3 its) {
	gap = 0.0; lit = 0.0; its = vec3(0.0);
	vec4 c = texture(laid, (w - laid_at.xy) / laid_at.zw);
	if (c.z <= 0.0) return 0.0;
	vec2 a = c.xy + laid_at.xy, b = a + c.zw, mid = (a + b) * 0.5;
	float wide;
	int i = piece(mid, wide);
	if (i == 0) return 0.0;
	// (straw and earth: warm; stone is not)
	its = texture(seen, uv + (vec2((mid.x - mid.y) * 32.0, (mid.x + mid.y) * 16.0) - at) * px).rgb;
	if (its.r - its.b > 0.12) return 0.0;
	vec4 d = vec4(w.x - a.x, b.x - w.x, w.y - a.y, b.y - w.y);
	float e = min(min(d.x, d.y), min(d.z, d.w));
	if (e < open * wide) {
		vec2 to = e == d.x ? vec2(-1.0, 0.0) : e == d.y ? vec2(1.0, 0.0) : e == d.z ? vec2(0.0, -1.0) : vec2(0.0, 1.0);
		vec4 c2 = texture(laid, (w + to * (e + 0.04) - laid_at.xy) / laid_at.zw);
		float wide2;
		if (piece(c2.xy + laid_at.xy + c2.zw * 0.5, wide2) != i) { gap = 1.0; return float(lo); }
	}
	if (i >= 32) return 0.0;
	vec4 P = plane[i];
	vec2 q = local(w);
	vec2 lean = o.zw * P.y / size.x + vec2(-o.w, o.z) * P.z / size.y;
	lit = dot(lean, vec2(0.95, -0.15)) * deep * 0.034;
	return (P.x + P.y * q.x + P.z * q.y) * deep;
}
void fragment() {
	vec2 px = SCREEN_PIXEL_SIZE / max(vec2(0.001), vec2(abs(dFdx(at.x)), abs(dFdy(at.y))));
	vec2 dot_ = floor(at) + 0.5;
	float gap, lit;
	vec3 its, no;
	COLOR = vec4(0.0);
	bool low = false;
	// (out where only its cracks run nothing stands up)
	bool out_ = length(local(world(dot_))) > 1.35;
	for (int j = out_ ? 0 : hi; j >= (out_ ? 0 : lo); j--) {
		vec2 q = dot_ + vec2(0.0, float(j));
		float h = high(world(q), SCREEN_UV, px, gap, lit, its);
		if (gap > 0.5) { if (j <= 0) low = true; if (j > lo && !out_) continue; }
		if (gap < 0.5 && h < float(j) - 0.5) continue;
		if (gap < 0.5 && h == 0.0 && lit == 0.0 && j == 0 && !low) discard;
		vec3 c = texture(seen, SCREEN_UV + (q - at) * px).rgb;
		bool side = false;
		if (gap < 0.5 && h - float(j) >= 1.0) { float gf, lf; float f = high(world(q + vec2(0.0, 1.0)), SCREEN_UV, px, gf, lf, no); side = gf > 0.5 || f < h - 2.0; }
		if (gap > 0.5 || low) c *= mix(vec3(0.68, 0.65, 0.73), vec3(0.36, 0.32, 0.42), dark);
		else if (side) c = h - float(j) < 2.0 ? c * 1.1 : its * 0.6; // (each sett's own tone down its side)
		else c = clamp(c * (1.0 + clamp(lit, -0.28, 0.24)) * (1.0 + min(h, 0.0) * 0.024), 0.0, 1.0);
		COLOR = vec4(c, 1.0);
		break;
	}
}
"""

static var _shader: Shader = null
static var _plans := {}

var room = null
## (what else lies on this floor of theirs is seen to with it, each frame: duet.gd's ovals)
var each := Callable()
var _copy: BackBufferCopy
var _all: Array = []


## The one of this yard, under the trembling stones of `room_` (room_signs.gd).
static func under(room_):
	var d = load("res://scripts/act2/pair/dents.gd").new()
	d.name = "Dents"
	d.room = room_
	room_.get_parent().add_child(d)
	d.keeps_under()
	# (made now, not as the first blow lands)
	for p in PLANS:
		_plan(p)
	return d


func keeps_under() -> void:
	var on: Node = room.get_parent()
	if get_parent() != on:
		get_parent().remove_child(self)
		on.add_child(self)
	on.move_child(self, room.get_index() - (1 if get_index() < room.get_index() else 0))


func _ready() -> void:
	_copy = BackBufferCopy.new()
	_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
	add_child(_copy)


## Which piece each place of a dent belongs to, how wide its gaps are there, and how each piece lies.
static func _plan(name_: String) -> Dictionary:
	if _plans.has(name_):
		return _plans[name_]
	var R: Array = PLANS[name_]["rings"]
	var reach: float = PLANS[name_]["reach"]
	var rng := RandomNumberGenerator.new()
	rng.seed = name_.hash()
	var cuts: Array = []
	var first: Array = []
	var planes := PackedVector4Array()
	planes.resize(32)
	var id := 1
	for k in R.size():
		var n: int = R[k][1]
		var from := rng.randf() * TAU
		var c: Array = []
		for i in n:
			c.append(from + TAU * (i + rng.randf_range(-0.2, 0.2)) / n)
		cuts.append(c)
		first.append(id)
		var r0: float = 0.0 if k == 0 else float(R[k - 1][0])
		for i in n:
			var d := Vector2.from_angle((float(c[i]) + float(c[(i + 1) % n]) + (TAU if i == n - 1 else 0.0)) * 0.5)
			var z0 := float(R[k][2]) + rng.randf_range(-0.12, 0.12)
			var z1 := float(R[k][3]) + rng.randf_range(-0.2, 0.2)
			var s := (z1 - z0) / (float(R[k][0]) - r0)
			var g := d * s + d.orthogonal() * rng.randf_range(-0.3, 0.3)
			planes[id] = Vector4(z0 - r0 * s, g.x, g.y, 0.0)
			id += 1
	var last: Array = cuts[-1]
	var long: Array = last.map(func(_c): return lerpf(1.12, reach, rng.randf()))
	var gapes: Array = last.map(func(_c): return 0.75 if rng.randf() > 0.4 else 0.0)
	var f1 := rng.randf() * TAU
	var f2 := rng.randf() * TAU
	var im := Image.create(N, N, false, Image.FORMAT_RGBA8)
	for y in N:
		for x in N:
			var q := (Vector2(x + 0.5, y + 0.5) / N * 2.0 - Vector2.ONE) * REACH
			var r := q.length()
			if r > reach:
				continue
			var a := q.angle()
			var rr := r * (1.0 + 0.09 * sin(3.0 * a + f1) + 0.06 * sin(5.0 * a + f2))
			a += 0.22 * sin(r * 4.3 + f2)
			var k := 0
			while k < R.size() and rr >= float(R[k][0]):
				k += 1
			var c: Array = cuts[mini(k, R.size() - 1)]
			var i := 0
			var past := 9.0
			var by := 0
			var near := 9.0
			for m in c.size():
				var da := fposmod(a - float(c[m]), TAU)
				if da < past:
					past = da
					i = m
				if minf(da, TAU - da) < near:
					near = minf(da, TAU - da)
					by = m
			var wide := 1.0 - 0.3 * r
			if k == R.size():
				# (round it: only its cracks, each its own way far)
				wide = 0.62 * clampf((float(long[by]) - rr) / (float(long[by]) - 0.95), 0.0, 1.0)
			if rr > 0.9 and rr < 1.12 and near * rr > 0.14:
				wide = gapes[i]
			im.set_pixel(x, y, Color8((32 if k == R.size() else int(first[k])) + i, int(255.0 * wide), 0, 255))
	_plans[name_] = {"map": ImageTexture.create_from_image(im), "planes": planes, "reach": reach}
	return _plans[name_]


## Struck there: `shape` as the signs have it (duet.gd `disc`, `box`), `deep` dots deep; it is quiet after a second, and after `stays` it closes.
func dent(plan: String, shape: Dictionary, deep: float, stays: float) -> void:
	if room == null or not is_instance_valid(room):
		return
	if room._laid == null:
		room._lay()
	var S: Array = shape["size"]
	var o: Vector2 = shape["at"]
	var way: Vector2 = shape.get("way", Vector2.RIGHT)
	var size := Vector2(S[0], S[0])
	if int(shape["kind"]) == room.DISC:
		way = Vector2.from_angle(randf() * TAU)
	else:
		o += way * (float(S[0]) + float(S[1])) * 0.5
		size = Vector2((float(S[1]) - float(S[0])) * 0.5, float(S[2]))
	var P := _plan(plan)
	if _shader == null:
		_shader = Shader.new()
		_shader.code = LOOK.replace("REACH_", "%.2f" % REACH)
	var mat := ShaderMaterial.new()
	mat.shader = _shader
	mat.set_shader_parameter("laid", room._laid)
	mat.set_shader_parameter("laid_at", room._laid_at)
	mat.set_shader_parameter("plan", P["map"])
	mat.set_shader_parameter("plane", P["planes"])
	mat.set_shader_parameter("o", Vector4(o.x, o.y, way.x, way.y))
	mat.set_shader_parameter("size", size)
	var n := Polygon2D.new()
	n.material = mat
	var pts := PackedVector2Array()
	for i in 20:
		var a := Vector2.from_angle(TAU * i / 20.0) * (float(P["reach"]) + 0.1)
		var w := o + way * a.x * (size.x + 0.3) + way.orthogonal() * a.y * (size.y + 0.3)
		pts.append(Iso.to_screen(w.x, w.y) + Vector2(0, -6.0 if a.y + a.x < 0.0 else 4.0))
	n.polygon = Geometry2D.convex_hull(pts)
	add_child(n)
	_all.append({"node": n, "mat": mat, "t": 0.0, "deep": deep, "stays": stays})
	_lies_now(_all[-1])


func _lies_now(d: Dictionary) -> void:
	var t: float = d["t"]
	# (in at once and past it, back up a little; then the ground gives it back, all but a dent; then that)
	var press := clampf(t / 0.05, 0.3, 1.0) + 0.45 * exp(-maxf(0.0, t - 0.05) * 11.0)
	press *= lerpf(1.0, QUIET, smoothstep(0.35, 1.15, t))
	var shuts := 1.0 - smoothstep(float(d["stays"]), float(d["stays"]) + 0.7, t)
	var deep: float = float(d["deep"]) * press * shuts
	var mat: ShaderMaterial = d["mat"]
	mat.set_shader_parameter("deep", deep)
	mat.set_shader_parameter("open", OPEN * lerpf(1.0, 0.62, smoothstep(0.35, 1.15, t)) * shuts)
	mat.set_shader_parameter("dark", 1.0 - 0.62 * smoothstep(0.35, 1.15, t))
	mat.set_shader_parameter("hi", ceili(deep * 0.95) + 1)
	mat.set_shader_parameter("lo", -ceili(deep * 1.55) - 1)


func _process(dt: float) -> void:
	if each.is_valid():
		each.call()
	for d in _all:
		d["t"] = float(d["t"]) + dt
		if float(d["t"]) > float(d["stays"]) + 0.7:
			d["node"].queue_free()
			continue
		_lies_now(d)
	_all = _all.filter(func(d): return float(d["t"]) <= float(d["stays"]) + 0.7)
	_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED if _all.is_empty() else BackBufferCopy.COPY_MODE_VIEWPORT
