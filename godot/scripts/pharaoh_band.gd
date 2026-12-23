## ONE OF THE PHARAOH'S BANDS (pharaoh.gd): a strip of linen as broad as a man, laid live. It is moved by HOLD places along it (tiles
## from the middle of his room, z up): led through shapes (`go`), by a sum (`follow`), or let go, and then it falls as cloth does (`drop`).
## It is laid along them in JOINTS pieces of even length; every three of them are one item
## among the figures at their own depth, so that it passes behind one and before another as it should; what lies on the floor is laid
## under them all. Its cloth, its folds, its frayed edges and its torn end are the shader's: no picture is held for it.
extends RefCounted

const JOINTS := 42
const EACH := 3
## The places it is moved by: this many, even along it.
const HOLD := 13
const HW := 32.0
const HH := 16.0
const ZPX := 39.2
## A tile's length seen square on, in dots.
const TILE := 45.25
const EYE := Vector3(0.61237, 0.61237, 0.5)
const RIGHT := Vector3(0.70711, -0.70711, 0.0)
const UP := Vector3(-0.35355, -0.35355, 0.86603)
const EDGE := 9.0
const CORD := 0.42

## Where it runs (HOLD places). How it is worn, all of it eased from what it was to what is asked (`wear`): breadth at its root, middle
## and end (dots); how it lies turned at its root (radians), how many times it turns over and how far along that is done; how tight it
## is drawn (0 slack, 1 a rope); light of its own.
var pts: Array[Vector3] = []
var wide := Vector3(16, 28, 26)
var turn := 0.15
var turns := 0.1
var by := 1.0
var tight := 0.0
var lit := 0.15
var _ask := {}
## Where a fist is closed round it (tiles): it is gathered there.
var grips: Array = []
## It has a weight, hung from a cord at its end.
var weight := true
var shaded := true
## A fold running along it (how far, how strong), after a crack.
var ripple := -1.0
var ripple_k := 0.0
## (let go: it falls; or it is led: by `_keys`, or by `led`, a Callable (seconds) -> its places)
var free := false
var pinned := false
var _keys: Array = []
var _t := 0.0
var led := Callable()
var _blend := 1.0
var _from: Array[Vector3] = []
var _vel: Array[Vector3] = []
var _seg := 0.5
var still := false
## What it is fast to (-> a place): his cuff, his fist, his back.
var fast := Callable()
var _fast_k := 1.0
var _stir := 0.0

var home := Vector2.ZERO
var end_at := Vector3.ZERO
var tip := Vector3.ZERO
var _tip_v := Vector3.ZERO
var _up: Array = []
var _low: Array = []
var _tip: Sprite2D
var _cord: Node2D
var _mat: ShaderMaterial
var _king
var _n := 0
var hidden := false
var resting := false
## How much nearness one piece of it may span (tiles): near-still or far behind, it is laid in fewer pieces.
var span := 1.5
## (its shade on the floor, laid with all the others': pharaoh.gd)
var shade_v := PackedVector2Array()
var shade_c := PackedColorArray()


func _init(king, n: int) -> void:
	_king = king
	_n = n
	home = king.at
	_mat = ShaderMaterial.new()
	_mat.shader = king.linen()
	_mat.set_shader_parameter("own", 3.0 + n * 5.0)
	for i in ceili(float(JOINTS) / EACH):
		var a := Node2D.new()
		a.material = _mat
		king.P.stands.add_child(a)
		_up.append(a)
		var b := Node2D.new()
		b.material = _mat
		king.floor_of(b)
		_low.append(b)
	_cord = Node2D.new()
	king.P.stands.add_child(_cord)
	_cord.draw.connect(func() -> void:
		_cord.draw_line(_seen(end_at) - _cord.position, _seen(tip) - _cord.position, Color("#1a1228"), 4.0)
		_cord.draw_line(_seen(end_at) - _cord.position, _seen(tip) - _cord.position, Color("#c89a4a"), 2.0))
	_tip = king.pic("weight0", Vector2.ZERO, 0.0)


func hide() -> void:
	hidden = true
	shade_v = PackedVector2Array()
	shade_c = PackedColorArray()
	for n in _up + _low + [_tip, _cord]:
		n.visible = false


func grey(k: float) -> void:
	_mat.set_shader_parameter("grey", k)
	_tip.material = _king._mat("grey", 1.0) if k > 0.5 else _king._mat("own")


## Any number of places made HOLD, even along the way.
static func even(p: Array) -> Array[Vector3]:
	var fine: Array[Vector3] = []
	var run := PackedFloat32Array()
	var n := p.size() * 10
	for i in n + 1:
		fine.append(curve(p, float(i) / n))
		run.append(0.0 if i == 0 else run[i - 1] + fine[i].distance_to(fine[i - 1]))
	var out: Array[Vector3] = []
	var j := 0
	for i in HOLD:
		var want := run[n] * i / (HOLD - 1)
		while j < n - 1 and run[j + 1] < want:
			j += 1
		out.append(fine[j].lerp(fine[j + 1], clampf((want - run[j]) / maxf(0.0001, run[j + 1] - run[j]), 0.0, 1.0)))
	return out


## LED THROUGH SHAPES: [seconds from now, places, ease ("io", "in", "out")]; `lag`: how much later its end goes than its root.
func go(keys: Array, lag := 0.0) -> void:
	free = false
	led = Callable()
	still = false
	hidden = false
	resting = false
	_t = 0.0
	_keys = [[0.0, pts.duplicate(), "io"]]
	for k in keys:
		_keys.append([k[0], even(k[1]), k[2] if k.size() > 2 else "io"])
	_from = []
	_blend = lag


## LED BY A SUM, from now on (`f`: seconds -> HOLD places), eased to over `secs`.
func follow(f: Callable, secs := 0.5) -> void:
	free = false
	still = false
	hidden = false
	_keys = []
	_t = 0.0
	resting = false
	led = f
	_from = pts.duplicate()
	_blend = secs


## LET GO: cloth falls. `hold`: its root still fast to him.
func drop(hold := false, push := Vector3.ZERO) -> void:
	free = true
	still = false
	resting = false
	pinned = hold
	led = Callable()
	_keys = []
	_t = 0.0
	_vel = []
	for i in HOLD:
		_vel.append(push * randf_range(0.6, 1.3))
	_seg = 0.0
	for i in HOLD - 1:
		_seg += pts[i].distance_to(pts[i + 1]) / (HOLD - 1)


func wear(how: Dictionary, secs := 0.25) -> void:
	_ask = {"t": 0.0, "secs": maxf(0.001, secs), "from": {"wide": wide, "turn": turn, "turns": turns, "by": by, "tight": tight, "lit": lit}, "to": how}


static func eased(k: float, e: String) -> float:
	k = clampf(k, 0.0, 1.0)
	return k * k * k if e == "in" else (1.0 - pow(1.0 - k, 3.0) if e == "out" else k * k * (3.0 - 2.0 * k))


func hold_to(f: Callable) -> void:
	fast = f
	_fast_k = 0.0


## A STEP of it. `dt` seconds.
func step(dt: float) -> void:
	if hidden or pts.is_empty():
		return
	_t += dt
	if not _ask.is_empty():
		_ask["t"] += dt
		var k := eased(_ask["t"] / _ask["secs"], "io")
		for n in _ask["to"]:
			set(n, lerp(_ask["from"][n], _ask["to"][n], k))
		if k >= 1.0:
			_ask = {}
	if ripple >= 0.0:
		ripple += dt * 1.5
		still = false
		if ripple > 1.4:
			ripple = -1.0
	if free:
		_fall(dt)
	elif led.is_valid():
		var to: Array = led.call(_t)
		var k := eased(_t / maxf(0.01, _blend), "io")
		for i in HOLD:
			pts[i] = _from[i].lerp(to[i], k)
	elif not _keys.is_empty():
		var last := true
		for i in HOLD:
			var t := _t - _blend * float(i) / (HOLD - 1)
			var q := 0
			while q < _keys.size() - 2 and _keys[q + 1][0] <= t:
				q += 1
			var A: Array = _keys[q]
			var B: Array = _keys[q + 1]
			if t < B[0]:
				last = false
			pts[i] = A[1][i].lerp(B[1][i], eased((t - A[0]) / maxf(0.001, B[0] - A[0]), B[2]))
			var g: float = _king.ground(pts[i]) + 0.02
			if pts[i].z < g:
				pts[i].z = g
		if last:
			_keys = []
	else:
		# (lying: only its torn end lifts and stirs, as cloth does in a draught)
		still = ripple < 0.0 and _ask.is_empty()
		_stir += dt
	if fast.is_valid() and not (free and not pinned):
		var r: Vector3 = fast.call()
		_fast_k = minf(1.0, _fast_k + dt * 6.0)
		var was := pts[0]
		pts[0] = pts[0].lerp(r, _fast_k)
		pts[1] += (pts[0] - was) * 0.5
	_hang(dt)
	if not still or (Engine.get_process_frames() + _n) % 3 == 0:
		lay()


func _fall(dt: float) -> void:
	var n := minf(dt, 0.034) / 2.0
	var moved := 0.0
	for r in 2:
		var was := pts.duplicate()
		for i in HOLD:
			if i == 0 and pinned:
				continue
			# (it sails: broad cloth falls slowly at first, and swings from side to side)
			_vel[i].z -= 9.0 * n
			_vel[i] *= 1.0 - 1.9 * n
			_vel[i].x += sin(_t * 5.0 + i * 0.7 + _n) * 1.6 * n
			_vel[i].y += cos(_t * 4.3 + i * 0.6 + _n) * 1.6 * n
			pts[i] += _vel[i] * n
		for q in 3:
			for i in HOLD - 1:
				var d := pts[i + 1] - pts[i]
				var l := maxf(0.001, d.length())
				if l > _seg:
					var m := d * (0.5 * (l - _seg) / l)
					if i == 0 and pinned:
						pts[1] -= m * 2.0
					else:
						pts[i] += m
						pts[i + 1] -= m
		for i in HOLD:
			var g: float = _king.ground(pts[i]) + 0.02 + 0.004 * _n
			if pts[i].z <= g:
				pts[i].z = g
				pts[i].x = lerpf(was[i].x, pts[i].x, 0.35)
				pts[i].y = lerpf(was[i].y, pts[i].y, 0.35)
			_vel[i] = (pts[i] - was[i]) / n
			moved = maxf(moved, pts[i].distance_to(was[i]) / n)
	if _t > 1.2 and moved < 0.12:
		free = false


## Its weight, swinging after it on its cord.
func _hang(dt: float) -> void:
	var d := minf(dt, 0.034)
	var e := pts[HOLD - 1]
	if tip == Vector3.ZERO or tip.distance_to(e) > 3.0:
		tip = e
	_tip_v.z -= 14.0 * d
	var was := tip
	tip += _tip_v * d
	var v := tip - e
	if v.length() > CORD:
		tip = e + v.normalized() * CORD
	var g: float = _king.ground(tip) + 0.13
	if tip.z < g:
		tip.z = g
		tip.x = lerpf(was.x, tip.x, 0.5)
		tip.y = lerpf(was.y, tip.y, 0.5)
	_tip_v = (tip - was) / maxf(0.001, d) * 0.985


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
	var n := HOLD * 6
	for i in n + 1:
		fine.append(curve(pts, float(i) / n))
		run.append(0.0 if i == 0 else run[i - 1] + fine[i].distance_to(fine[i - 1]))
	var long := run[n]
	var at: Array[Vector3] = []
	var j := 0
	for i in JOINTS + 1:
		var want := long * i / JOINTS
		while j < n - 1 and run[j + 1] < want:
			j += 1
		at.append(fine[j].lerp(fine[j + 1], clampf((want - run[j]) / maxf(0.0001, run[j + 1] - run[j]), 0.0, 1.0)))
	if ripple >= 0.0:
		for i in range(1, JOINTS + 1):
			var o := (float(i) / JOINTS - ripple) / 0.13
			at[i].z += ripple_k * exp(-o * o) * (0.6 + 0.4 * cos(o * 3.0))
	elif still:
		for i in range(JOINTS - 9, JOINTS + 1):
			var o := float(i - JOINTS + 9) / 9.0
			at[i].z += o * o * 0.30 * maxf(0.0, sin(_stir * 1.3 + _n * 1.9) * 0.7 + 0.3 * sin(_stir * 3.1 + o * 3.0 + _n))
	var floor_z := PackedFloat32Array()
	for p in at:
		floor_z.append(_king.ground(p))
	var v := PackedVector2Array()
	var uv := PackedVector2Array()
	var col := PackedColorArray()
	var sh := PackedVector2Array()
	var deep := PackedFloat32Array()
	for i in JOINTS + 1:
		var k := float(i) / JOINTS
		var p := at[i]
		var way := (at[mini(JOINTS, i + 1)] - at[maxi(0, i - 1)]).normalized()
		var w := lerpf(wide.x, wide.y, smoothstep(0.12 if resting else 0.0, 0.36 if resting else 0.3, k)) if k < 0.5 else lerpf(wide.y, wide.z, smoothstep(0.5, 1.0, k))
		# (in the air it turns as it goes; on the floor it lies flat, as cloth does)
		# (gathered into the ring of its weight)
		if weight:
			w = lerpf(w, w * 0.55, smoothstep(0.90, 1.0, k))
		for g in grips:
			w *= lerpf(0.42, 1.0, smoothstep(0.05, 0.6, p.distance_to(g)))
		# (it lies broad for as long as it can and turns over quickly, as a ribbon does)
		var a := turn + turns * TAU * minf(1.0, k / by)
		a -= 0.34 * sin(2.0 * a)
		var side := way.cross(EYE).normalized()
		var over := (EYE - way * way.dot(EYE)).normalized()
		var across := side * cos(a) + over * sin(a)
		var lie := 1.0 - smoothstep(0.04, 0.28, p.z - floor_z[i])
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
		# (at rest what hangs from him is narrow, and in his own shade; what lies on the steps is broad and takes the light)
		if resting:
			nl -= 0.75 * (1.0 - smoothstep(0.10, 0.34, k))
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
		var g := _seen(Vector3(p.x, p.y, floor_z[i]))
		var gw := (Vector2(way.x, way.y).orthogonal().normalized() if Vector2(way.x, way.y).length() > 0.05 else Vector2(1, 0)) * w * 0.42 / TILE
		var gs := Vector2((gw.x - gw.y) * HW, (gw.x + gw.y) * HH)
		sh.append(g - gs)
		sh.append(g + gs)
	_mat.set_shader_parameter("long", long * TILE)
	# (joined into as few pieces as its nearness lets it be: each still passes behind one and before another as it should)
	var piece := 0
	var i0 := 0
	while i0 < JOINTS and piece < _up.size():
		var i1 := i0
		var low := at[i0].z < 0.12 and at[mini(JOINTS, i0 + 1)].z < 0.12
		var d0 := deep[i0]
		var d1 := deep[i0]
		while i1 < JOINTS:
			var n0 := minf(d0, deep[i1 + 1])
			var n1 := maxf(d1, deep[i1 + 1])
			# (high up nobody stands among it: one long piece will do; low down, where they walk, each its own)
			if i1 - i0 >= EACH and n1 - n0 > (span if minf(at[i1].z, at[i1 + 1].z) < 1.7 else maxf(span, 9.0)):
				break
			if i1 - i0 >= 2 and (at[i1 + 1].z < 0.12) != low:
				break
			d0 = n0
			d1 = n1
			i1 += 1
		if piece == _up.size() - 1:
			i1 = JOINTS
		var on: Node2D = _low[piece] if low else _up[piece]
		(_up[piece] if low else _low[piece]).visible = false
		on.visible = true
		var y := 0.0 if low else (d0 + d1) * 0.5 * HH
		on.position = Vector2(0, y)
		var ps := v.slice(i0 * 2, i1 * 2 + 2)
		for i in ps.size():
			ps[i].y -= y
		_strip(on, ps, uv.slice(i0 * 2, i1 * 2 + 2), col.slice(i0 * 2, i1 * 2 + 2))
		piece += 1
		i0 = i1
	for q in range(piece, _up.size()):
		_up[q].visible = false
		_low[q].visible = false
	shade_v = PackedVector2Array()
	shade_c = PackedColorArray()
	if shaded:
		shade_v = sh
		for i in JOINTS + 1:
			var c := Color(0.03, 0.015, 0.09, 0.5 / (1.0 + (at[i].z - floor_z[i]) * 0.5))
			shade_c.append(c)
			shade_c.append(c)
	_king.shades_changed = true
	end_at = at[JOINTS]
	_tip.visible = weight
	_cord.visible = weight
	if weight:
		var way := (_seen(tip) - _seen(end_at)).normalized()
		_king.turn_to(_tip, "weight%d" % posmod(roundi(way.angle() / (TAU / 16.0)), 16), _seen(tip) + way * 5.0, tip.x + tip.y + home.x + home.y + 0.1)
		_cord.position = Vector2(0, _tip.position.y - 1.0)
		_cord.queue_redraw()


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
uniform vec3 him = vec3(0.0, 0.0, 1e9);
varying vec2 at;
varying vec4 how;
varying vec3 place;
void vertex() { at = UV; how = COLOR; place = vec3((MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy, MODEL_MATRIX[3].y); }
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
	// (where it would hide the hero it is a thin veil: one dot in five)
	if (place.z > him.z) {
		vec2 o = (place.xy - him.xy) / vec2(34.0, 50.0);
		vec2 q = floor(place.xy);
		if (dot(o, o) < 1.0 && mod(q.x + 2.0 * q.y, 5.0) > 0.5) al = 0.0;
	}
	COLOR = vec4(c, al);
}
"""
