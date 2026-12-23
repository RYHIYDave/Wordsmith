## ONE OF THE PHARAOH'S BANDS (pharaoh.gd): a strip of linen as broad as a man, laid live. It is given a few places to run through
## (tiles from the middle of his room, z up) and is laid along them in JOINTS pieces of even length; every three of them are one item
## among the figures at their own depth, so that it passes behind one and before another as it should; what lies on the floor is laid
## under them all. Its cloth, its folds, its frayed edges and its torn end are the shader's: no picture is held for it.
extends RefCounted

const JOINTS := 42
const EACH := 3
const HW := 32.0
const HH := 16.0
const ZPX := 39.2
## A tile's length seen square on, in dots.
const TILE := 45.25
const EYE := Vector3(0.61237, 0.61237, 0.5)
const RIGHT := Vector3(0.70711, -0.70711, 0.0)
const UP := Vector3(-0.35355, -0.35355, 0.86603)
const EDGE := 9.0

## The places it runs through; how broad it is at its root, its middle and its end (dots); how it lies turned at its root (radians) and
## how many times it turns over along the way; how tight it is drawn (0 slack, 1 a rope).
var pts: Array = []
var wide := Vector3(16, 30, 26)
var turn := 0.0
var turns := 0.6
var tight := 0.0
## (all its turning over is done this far along it)
var by := 1.0
## Where a fist is closed round it (tiles): it is gathered there.
var grips: Array = []
var lit := 0.12
var shaded := true
## (how far along it is let out: 1, all of it)
var out := 1.0
var weight := true
var shown := true
## (the figures' own places: the room's middle, tiles; the sum of its two)
var home := Vector2.ZERO
var end_at := Vector3.ZERO
var end_way := Vector2.RIGHT

var _up: Array = []
var _low: Array = []
var _shade: Node2D
var _tip: Sprite2D
var _mat: ShaderMaterial
var _king


func _init(king, seed_of: float) -> void:
	_king = king
	home = king.at
	_mat = ShaderMaterial.new()
	_mat.shader = king.linen()
	_mat.set_shader_parameter("own", seed_of)
	_shade = Node2D.new()
	king.floor_of(_shade)
	for i in ceili(float(JOINTS) / EACH):
		var a := Node2D.new()
		a.material = _mat
		king.P.stands.add_child(a)
		_up.append(a)
		var b := Node2D.new()
		b.material = _mat
		king.floor_of(b)
		_low.append(b)
	_tip = king.pic("weight0", Vector2.ZERO, 0.0)


func free_all() -> void:
	for n in _up + _low + [_shade, _tip]:
		n.queue_free()


func hide() -> void:
	for n in _up + _low + [_shade, _tip]:
		n.visible = false


func grey(k: float) -> void:
	_mat.set_shader_parameter("grey", k)
	_tip.material = _king._mat("grey", 1.0) if k > 0.5 else _king._mat("own")


static func curve(p: Array, t: float) -> Vector3:
	var n := p.size() - 1
	var i := mini(n - 1, int(t * n))
	var u := t * n - i
	var a: Vector3 = p[maxi(0, i - 1)]
	var b: Vector3 = p[i]
	var c: Vector3 = p[i + 1]
	var d: Vector3 = p[mini(n, i + 2)]
	return 0.5 * (2.0 * b + (c - a) * u + (2.0 * a - 5.0 * b + 4.0 * c - d) * u * u + (3.0 * b - a - 3.0 * c + d) * u * u * u)


func _seen(p: Vector3) -> Vector2:
	return Vector2((home.x - home.y + p.x - p.y) * HW, (home.x + home.y + p.x + p.y) * HH - p.z * ZPX)


## LAID: the whole of it made anew from `pts`.
func lay() -> void:
	# (even steps along its own length)
	var fine: Array[Vector3] = []
	var run := PackedFloat32Array()
	var n := pts.size() * 14
	for i in n + 1:
		fine.append(curve(pts, float(i) / n))
		run.append(0.0 if i == 0 else run[i - 1] + fine[i].distance_to(fine[i - 1]))
	var long := run[n] * out
	var at: Array[Vector3] = []
	var j := 0
	for i in JOINTS + 1:
		var want := long * i / JOINTS
		while j < n - 1 and run[j + 1] < want:
			j += 1
		at.append(fine[j].lerp(fine[j + 1], clampf((want - run[j]) / maxf(0.0001, run[j + 1] - run[j]), 0.0, 1.0)))
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var sh := PackedVector2Array()
	var deep := PackedFloat32Array()
	for i in JOINTS + 1:
		var k := float(i) / JOINTS
		var p := at[i]
		var way := (at[mini(JOINTS, i + 1)] - at[maxi(0, i - 1)]).normalized()
		var w := lerpf(wide.x, wide.y, smoothstep(0.0, 0.3, k)) if k < 0.5 else lerpf(wide.y, wide.z, smoothstep(0.5, 1.0, k))
		# (in the air it turns as it goes; on the floor it lies flat, as cloth does)
		# (gathered into the ring of its weight)
		if weight:
			w = lerpf(w, 11.0, smoothstep(0.90, 1.0, k))
		for g in grips:
			w *= lerpf(0.42, 1.0, smoothstep(0.05, 0.6, p.distance_to(g)))
		# (it lies broad for as long as it can and turns over quickly, as a ribbon does)
		var a := turn + turns * TAU * minf(1.0, k / by)
		a -= 0.42 * sin(2.0 * a)
		var side := way.cross(EYE).normalized()
		var over := (EYE - way * way.dot(EYE)).normalized()
		var across := side * cos(a) + over * sin(a)
		var lie := 1.0 - smoothstep(0.03, 0.55, p.z)
		var face := cos(a)
		if lie > 0.0:
			var flat := way.cross(Vector3.BACK)
			if flat.length() > 0.2:
				across = across.lerp(flat.normalized() * (1.0 if face > 0.0 else -1.0), lie)
				if across.length() < 0.1:
					across = flat
				across = across.normalized()
		var m := way.cross(across).normalized()
		if m.dot(EYE) < 0.0:
			m = -m
		var nl := -0.52 * m.dot(RIGHT) + 0.62 * m.dot(UP) + 0.59 * m.dot(EYE) + lit
		var s := _seen(p)
		var h := Vector2(across.dot(RIGHT), -across.dot(UP)) * w * 0.5
		var hl := h.length()
		# (seen edge on, where it turns over, it is a fold of cloth and not a line)
		var least := maxf(1.6, w * 0.19)
		if hl < least:
			var o := (_seen(p + way * 0.1) - s).orthogonal().normalized()
			h = o * least * (1.0 if h.dot(o) >= 0.0 else -1.0)
			hl = least
		var e := h * ((hl + EDGE) / hl)
		v.append(s - e)
		v.append(s + e)
		var along := long * k * TILE
		uv.append(Vector2(along, -(hl + EDGE)))
		uv.append(Vector2(along, hl + EDGE))
		var c := Color(clampf(nl * 0.5 + 0.5, 0.0, 1.0), clampf(face * 2.0 + 0.5, 0.0, 1.0), hl / 64.0, tight)
		col.append(c)
		col.append(c)
		deep.append(p.x + p.y + home.x + home.y)
		var g := _seen(Vector3(p.x, p.y, 0.0))
		var gw := (Vector2(way.x, way.y).orthogonal().normalized() if Vector2(way.x, way.y).length() > 0.05 else Vector2(1, 0)) * w * 0.42 / TILE
		var gs := Vector2((gw.x - gw.y) * HW, (gw.x + gw.y) * HH)
		sh.append(g - gs)
		sh.append(g + gs)
	_mat.set_shader_parameter("long", long * TILE)
	for q in _up.size():
		var i0 := q * EACH
		var i1 := mini(JOINTS, i0 + EACH)
		var low := true
		var d := 0.0
		for i in range(i0, i1 + 1):
			low = low and at[i].z < 0.09
			d += deep[i] / (i1 - i0 + 1)
		var on: Node2D = _low[q] if low else _up[q]
		(_up[q] if low else _low[q]).visible = false
		on.visible = shown
		var y := 0.0 if low else d * HH
		on.position = Vector2(0, y)
		var ps := v.slice(i0 * 2, i1 * 2 + 2)
		for i in ps.size():
			ps[i].y -= y
		_strip(on, ps, uv.slice(i0 * 2, i1 * 2 + 2), col.slice(i0 * 2, i1 * 2 + 2))
	_shade.visible = shown and shaded
	var dark := PackedColorArray()
	for i in JOINTS + 1:
		var c := Color(0.03, 0.015, 0.09, 0.55 / (1.0 + at[i].z * 0.42))
		dark.append(c)
		dark.append(c)
	_strip(_shade, sh, PackedVector2Array(), dark)
	end_at = at[JOINTS]
	end_way = (_seen(at[JOINTS]) - _seen(at[JOINTS - 2])).normalized()
	_tip.visible = shown and weight
	if weight:
		_king.turn_to(_tip, "weight%d" % posmod(roundi(end_way.angle() / (TAU / 16.0)), 16), _seen(end_at) + end_way * 9.0, deep[JOINTS] + 0.35)


## (drawn on an item of its own under the node: a node's own is wiped whenever it is shown again)
static func _strip(on: Node2D, v: PackedVector2Array, uv: PackedVector2Array, col: PackedColorArray) -> void:
	if not on.has_meta("item"):
		var made := RenderingServer.canvas_item_create()
		RenderingServer.canvas_item_set_parent(made, on.get_canvas_item())
		RenderingServer.canvas_item_set_use_parent_material(made, true)
		on.set_meta("item", made)
		on.tree_exiting.connect(func() -> void: RenderingServer.free_rid(made))
	var item: RID = on.get_meta("item")
	var idx := PackedInt32Array()
	for i in range(0, v.size() - 2, 2):
		idx.append_array([i, i + 1, i + 2, i + 1, i + 3, i + 2])
	RenderingServer.canvas_item_clear(item)
	RenderingServer.canvas_item_add_triangle_array(item, idx, v, col, uv)


const LINEN := """
shader_type canvas_item;
render_mode unshaded;
uniform float long = 400.0;
uniform float own = 1.0;
uniform float grey = 0.0;
varying vec2 at;
varying vec4 how;
void vertex() { at = UV; how = COLOR; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030) + own * 0.071); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(float x, float s) { float i = floor(x); float f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(r2(vec2(i, s)), r2(vec2(i + 1.0, s)), f); }
vec3 ramp(int t, bool inside) {
	if (inside) return t < 1 ? vec3(0.180, 0.125, 0.247) : (t < 2 ? vec3(0.298, 0.216, 0.337) : (t < 3 ? vec3(0.455, 0.349, 0.408) : (t < 4 ? vec3(0.620, 0.506, 0.475) : vec3(0.745, 0.635, 0.553))));
	return t < 1 ? vec3(0.231, 0.173, 0.282) : (t < 2 ? vec3(0.435, 0.337, 0.408) : (t < 3 ? vec3(0.678, 0.561, 0.486) : (t < 4 ? vec3(0.875, 0.788, 0.627) : vec3(0.984, 0.941, 0.824))));
}
void fragment() {
	float x = at.x;
	float y = at.y;
	float a = abs(y);
	float h = how.b * 64.0;
	float v = y / h;
	float sd = y < 0.0 ? 3.0 : 8.0;
	bool inside = how.g < 0.5;
	float tight = how.a;
	// THE EDGE: worn away in bites, and nicked thread by thread
	float e = h - min(h * 0.25, 4.5 * smoothstep(0.62, 0.95, vn(x / 19.0, sd)) + 1.1 * step(0.6, r2(vec2(floor(x / 3.0), sd))));
	// THE END: torn in three tongues of their own lengths
	float d = long - x;
	int tongue = v < -0.36 ? 0 : (v < 0.3 ? 1 : 2);
	float cut = (tongue == 0 ? 17.0 : (tongue == 1 ? 2.0 : 11.0)) + 5.0 * r2(vec2(floor(y / 2.0), 21.0));
	float split = min(abs(v + 0.36), abs(v - 0.3)) * h;
	bool there = a < e && d > cut && !(d < 34.0 && split < 2.6 * (1.0 - d / 34.0));
	vec3 c = vec3(0.0);
	float al = 0.0;
	if (there) {
		float nl = how.r * 2.0 - 1.0;
		// ITS FOLDS: slack, it hangs in long soft pleats; drawn tight, they are thin lines from end to end
		float w1 = v * 4.2 + 1.5 * sin(x / 43.0 + own) + 0.9 * sin(x / 17.0 + own * 2.0);
		nl += 0.44 * (1.0 - 0.6 * tight) * sin(w1);
		float t = nl > 0.80 ? 4.0 : (nl > 0.12 ? 3.0 : (nl > -0.30 ? 2.0 : (nl > -0.75 ? 1.0 : 0.0)));
		float pull = v * 3.4 + 0.5 * sin(x / 60.0 + own);
		if (abs(fract(pull) - 0.5) < 0.09 && vn(x / 21.0, floor(pull) + 40.0) > mix(0.62, 0.34, tight)) t -= 1.0;
		// (creased across where it was once wound round somebody: never the same way twice, never from edge to edge)
		float cr = x + v * 7.0 * (r2(vec2(floor(x / 30.0), 5.0)) - 0.5) * 2.0;
		float ci = floor(cr / 11.0);
		if (r2(vec2(ci, 9.0)) < 0.42 * (1.0 - 0.75 * tight) && fract(cr / 11.0) < 0.12 && abs(v - (r2(vec2(ci, 11.0)) - 0.5)) < 0.55) t -= 1.0;
		// (its hem, and the thread it is woven of)
		if (a > e - 1.8) t -= 1.0;
		// (the selvedge: a drawn thread along each side)
		if (h > 7.0 && a < h - 4.5 && a > h - 5.6 && mod(floor(x), 9.0) > 1.5) t -= 1.0;
		// (where one length is sewn to the next)
		float jn = x + v * 9.0;
		if (h > 7.0 && r2(vec2(floor(jn / 47.0), 15.0)) < 0.6 && abs(fract(jn / 47.0) * 47.0 - 20.0) < 0.8) t -= 1.0;
		if (t > 2.5 && mod(floor(x) + 2.0 * floor(y), 5.0) < 0.5) t -= 1.0;
		// (old stains)
		float st = vn(x / 37.0 + v * 0.6, 60.0) * 0.7 + vn(x / 11.0 - v, 61.0) * 0.3;
		c = ramp(int(clamp(t, 0.0, 4.0)), inside);
		if (st > 0.70) c *= vec3(0.93, 0.85, 0.74);
		// (slits worn in it)
		float si = floor(x / 26.0);
		if (h > 8.0 && r2(vec2(si, 31.0)) < 0.09 && abs(v - (r2(vec2(si, 32.0)) * 1.2 - 0.6)) * h < 0.9 && fract(x / 26.0) > 0.3 && fract(x / 26.0) < 0.75) c = vec3(0.10, 0.06, 0.16);
		al = 1.0;
	} else {
		float off = a - e;
		if (d > cut && off < 1.2) { c = vec3(0.102, 0.071, 0.157); al = 1.0; }
		else if (d > cut && off < 2.2) { c = vec3(0.80, 0.24, 0.45); al = 0.9; }
		else if (d > cut - 2.0 && d <= cut && a < e) { c = vec3(0.102, 0.071, 0.157); al = 1.0; }
		// (threads come loose from it)
		float ti = floor(x / 23.0);
		float lean = (r2(vec2(ti, sd + 50.0)) - 0.5) * 3.6;
		if (h > 6.0 && r2(vec2(ti, sd + 51.0)) < 0.4 && off < 2.0 + 6.5 * r2(vec2(ti, sd + 52.0)) && off > -1.0 && abs(fract(x / 23.0) * 23.0 - 11.5 - lean * off) < 0.9 && d > cut) { c = ramp(inside ? 3 : 2, inside); al = 1.0; }
		if (a < e && d <= cut && d > cut - 9.0 && r2(vec2(floor(y), 77.0)) < 0.34 && d > cut - 9.0 * r2(vec2(floor(y), 78.0))) { c = ramp(2, inside); al = 1.0; }
	}
	float l = dot(c, vec3(0.35, 0.5, 0.15));
	c = mix(c, vec3(l * 0.72, l * 0.70, l * 0.80 + 0.03), grey * 0.85);
	COLOR = vec4(c, al);
}
"""
