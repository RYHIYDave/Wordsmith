## HER TRAIN (the Queen of Glass's new fight: act3/gqueen_fight.gd; off with it): broken mirror, a cloth of its own over the floor. It is not in
## her pictures: they say where it hangs on her (gqueen_fight.json `hems`: src/art/gqueen_fight.ts hemOf), and it goes after that point.
##   HOW IT LIES: a row of stations one after another, each a link behind the one before (`_go`): dragged, it keeps to the way she went; it lies
##     where it was let lie; it never bends more in one link than so wide a cloth can (`_most`), so that when she turns on her heel the whole of
##     it comes sweeping round after her.
##   IT PASSES THROUGH NOTHING: it is drawn on the floor, under her, under him and under all that stands; no station lies where nobody can walk;
##     and beside a wall it is gathered in to what floor there is (`_room`).
##   IT IS MIRROR, the drawn page's (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png): pieces white, blue grey and black. WHERE A WINDOW'S LIGHT FALLS ON IT its
##     pieces blaze, one after another as it is drawn along (`_moved`), each a moment whiter than white as it takes the light; out of the light they are still.
##   IT THROWS THAT LIGHT ON THE FLOOR beside it (`_glow`): the paving round it brighter in three hard steps, more where more of it is lit; it goes where it goes.
##   AND IT IS HER TAIL (`whip`): in her lash the way each link points is told, not drawn after her.
##   SOMEBODY CAN STAND ON IT (`under`); and each time it is torn, a piece of it stays behind (`tear`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (a length of hers in tiles; the dots a length of hers is high: gqueen_anew.ts SCALE, new_mobs3.ts TILE3)
const LEN := 0.9 / 39.191835884530846
const HIGH := 0.9
const LINKS := 12
const LINK := 9.4 * LEN
const COLS := 10
const TEETH := 15.0

var map = null
## (its stations: where on the floor, how high over it in dots, the way each lies from the one before, half its width to its left and to its right)
var P := PackedVector2Array()
var Z := PackedFloat32Array()
var W: Array[Vector2] = []
var L := PackedFloat32Array()
var R := PackedFloat32Array()
## (how many links are left of it)
var left := LINKS
## (what was torn off: {pts, uvs, cols, t})
var torn: Array = []
## (her great move: how far it stands up behind her, 0 to 1; a glass it goes through, [where, the way into it]: what is beyond is not seen; and
## how far it has turned to clear glass as she ends)
var sail := 0.0
var through: Array = []
var glassy := 0.0
var whip := Callable()
## (the hall's own floor, as numbers: 128 and more where a window's light lies (solid_place.gd), its size, so many a tile; how far the whole of it has been
## drawn along; how much of each station lies in the light, 0 to 1)
var ground: Texture2D = null
var ground_size := Vector2.ONE
var ground_fine := 8.0
var light_at := Callable()
var _lit := PackedFloat32Array()
var _moved := 0.0
var _mid := Vector2.INF
var _end := Vector2.ZERO
var _glow: Node2D
var _at := NAN
var _laid := false
var _cloth: Node2D
var _mat: ShaderMaterial
var _t := 0.0


func _init() -> void:
	_mat = ShaderMaterial.new()
	_mat.shader = _shader()
	_glow = Node2D.new()
	_glow.material = ShaderMaterial.new()
	_glow.material.shader = _glow_shader()
	_glow.draw.connect(_draw_glow)
	add_child(_glow)
	# (the cloth itself is a node of its own over its light)
	_cloth = Node2D.new()
	_cloth.material = _mat
	_cloth.draw.connect(_draw_cloth)
	add_child(_cloth)


static func wide(i: int) -> float:
	return (15.0 + 27.0 * pow(float(i) / LINKS, 1.25)) * LEN


## The most it bends at station `i`: its inner edge just comes to a stand, no more, so it never folds over itself.
static func _most(i: int) -> float:
	return deg_to_rad(62.0) if i == 1 else minf(deg_to_rad(26.0), 0.55 * LINK / wide(i))


func _open(q: Vector2) -> bool:
	return not through.is_empty() or map == null or map.walkable(floori(q.x), floori(q.y))


## A step: `root`, where it hangs on her now; `back`, the way her back is turned; `high`, how far off the floor it hangs there, dots.
func go(dt: float, root: Vector2, back: Vector2, high: float) -> void:
	_t += dt
	if back.length() < 0.01:
		back = Vector2(-1, 0)
	var want := back.angle()
	# (her back turns in eighths, as her pictures do: the cloth comes round, it does not jump)
	if is_nan(_at) or not _laid:
		_at = want
	else:
		var d := wrapf(want - _at, -PI, PI)
		_at += clampf(d, -11.0 * dt, 11.0 * dt) if absf(d) > 0.02 else d
	var b := Vector2.from_angle(_at)
	if not _laid or P.is_empty() or P[0].distance_to(root) > 3.0:
		_lay(root, b)
	P[0] = root
	Z[0] = high
	for i in range(1, left + 1):
		if whip.is_valid():
			# (flung round low over the floor, straight out; where a wall is it is caught up against it)
			W[i] = whip.call(i)
			var flung := P[i - 1] + W[i] * LINK
			P[i] = flung if _open(flung) else P[i - 1] + W[i] * 0.02
			Z[i] = 3.0
			continue
		var ref: Vector2 = b if i == 1 else W[i - 1]
		var d: Vector2 = P[i] - P[i - 1]
		if d.length() < 1e-4:
			d = ref
		var a := clampf(ref.angle_to(d), -_most(i), _most(i))
		var w := ref.rotated(a)
		var q := P[i - 1] + w * LINK
		if not _open(q):
			# (round the corner of what stands there, the nearer way)
			for k in 18:
				var t := deg_to_rad(9.0) * ceilf((k + 1) / 2.0) * (1.0 if (k % 2 == 0) == (a >= 0.0) else -1.0)
				var u := w.rotated(t)
				if _open(P[i - 1] + u * LINK):
					w = u
					q = P[i - 1] + u * LINK
					break
		W[i] = w
		P[i] = q
		# (it comes down behind her: each station lower than the one before it)
		Z[i] = maxf(0.0, minf(high * pow(0.74, i) if high > 3.0 else 0.0, Z[i - 1]))
	W[0] = b
	if not whip.is_valid():
		_behind(dt, b)
	_room(dt)
	for q in torn:
		q["t"] += dt
	torn = torn.filter(func(q): return q["t"] < 6.0)
	_mat.set_shader_parameter("blaze", sail)
	_mat.set_shader_parameter("glassy", glassy)
	var mid := P[mini(left, 5)]
	if dt > 0.0 and _mid != Vector2.INF and _mid.distance_to(mid) < 2.0:
		_moved += _mid.distance_to(mid) + P[left].distance_to(_end) * 0.35 + sail * dt * 1.6
	_mid = mid
	_end = P[left]
	_lit.resize(LINKS + 1)
	for i in LINKS + 1:
		var on := 0.0
		if light_at.is_valid() and i <= left:
			var n := Vector2(W[i].y, -W[i].x)
			for q in [P[i], P[i] + n * L[i] * 0.6, P[i] - n * R[i] * 0.6]:
				on += float(light_at.call(q)) / 3.0
		_lit[i] = lerpf(_lit[i], maxf(on, sail), minf(1.0, 10.0 * dt)) if dt > 0.0 else on
	_mat.set_shader_parameter("moved", _moved)
	_mat.set_shader_parameter("has_ground", ground != null)
	if ground != null:
		_mat.set_shader_parameter("ground", ground)
		_mat.set_shader_parameter("size", ground_size)
		_mat.set_shader_parameter("fine", ground_fine)
	_glow.queue_redraw()
	_cloth.queue_redraw()


## THE LIGHT IT GIVES BACK, on the floor beside it: the paving brighter for a tile round it, in hard steps, most where a window's light falls on it; a little of it
## even where none does, for the hall is never without day.
const GIVES := 1.0
func _draw_glow() -> void:
	if not _laid or not through.is_empty() or whip.is_valid() or _lit.size() <= left:
		return
	# (every other station of it, and she herself before it: [where, half as wide as it is there, how lit])
	var st := PackedVector4Array()
	var from := Vector2(INF, INF)
	var to := Vector2(-INF, -INF)
	for k in 7:
		var i := mini(k * 2, left)
		var on := clampf(0.42 + 0.8 * _lit[i], 0.0, 1.0)
		# (up like a sail it stands on one spot)
		var at := P[i].lerp(P[0] + W[0] * 0.5, sail)
		st.append(Vector4(at.x, at.y, (L[i] + R[i]) * 0.5, on))
		var s := Iso.to_screen(at.x, at.y)
		from = from.min(s)
		to = to.max(s)
	_glow.material.set_shader_parameter("st", st)
	_glow.material.set_shader_parameter("gives", GIVES)
	var more := Vector2(45.3, 22.6) * (GIVES + 1.15)
	_glow.draw_rect(Rect2(from - more, to - from + more * 2.0), Color.WHITE)


static func _glow_shader() -> Shader:
	var s := Shader.new()
	s.code = """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform vec4 st[7];
uniform float gives = 1.0;
varying vec2 wp;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float sn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp / 2.0) * 2.0 + 1.0;
	vec2 t = vec2(q.x / 64.0 + q.y / 32.0, q.y / 32.0 - q.x / 64.0);
	float k = 0.0;
	for (int i = 0; i < 6; i++) {
		vec2 d = st[i + 1].xy - st[i].xy;
		float u = clamp(dot(t - st[i].xy, d) / max(dot(d, d), 0.0001), 0.0, 1.0);
		vec2 on = mix(st[i].zw, st[i + 1].zw, u);
		k = max(k, on.y * (1.0 - max(0.0, length(t - st[i].xy - d * u) - on.x) / gives));
	}
	k += 0.14 * (sn(q / vec2(13.0, 6.0)) - 0.5) + 0.08 * (sn(q / vec2(5.0, 2.0) + 7.0) - 0.5);
	float n = floor(clamp(k, 0.0, 0.999) * 4.0);
	if (n < 1.0) discard;
	COLOR = vec4(vec3(0.27, 0.27, 0.29) * n * 0.25, 1.0);
}
"""
	return s


## Where a window's light lies on the hall's floor, told by the place itself (solid_place.gd): what has gone dark there is dark.
func lit_by(place) -> void:
	if place == null or not is_instance_valid(place) or place.get("_floor_tex") == null:
		return
	ground = place._floor_tex
	ground_size = Vector2(place._floor.get_size())
	ground_fine = place.FINE
	light_at = func(q: Vector2) -> float: return place.at_floor(q).r


func _lay(root: Vector2, b: Vector2) -> void:
	P.resize(LINKS + 1)
	Z.resize(LINKS + 1)
	L.resize(LINKS + 1)
	R.resize(LINKS + 1)
	W.resize(LINKS + 1)
	for i in LINKS + 1:
		W[i] = b.rotated(deg_to_rad(4.0) * i)
		P[i] = root if i == 0 else P[i - 1] + W[i] * LINK
		L[i] = wide(i)
		R[i] = wide(i)
	_laid = true


## It comes round behind her: what of it lies further round than `ROUND` of the way her back is turned is drawn after the rest, a beat later.
const ROUND := 1.45
func _behind(dt: float, b: Vector2) -> void:
	var sum := 0.0
	var prev := b
	var turned := 0.0
	for i in range(1, left + 1):
		var a := prev.angle_to(W[i])
		prev = W[i]
		sum += a
		if absf(sum) > ROUND:
			turned -= signf(sum) * minf(absf(sum) - ROUND, 0.6) * 26.0 * dt / left
		if turned != 0.0:
			var w := W[i].rotated(turned)
			if _open(P[i - 1] + w * LINK):
				W[i] = w
		P[i] = P[i - 1] + W[i] * LINK


## Gathered in where there is no floor beside it: to each side as far as one can walk, and never much wider than at the station before.
func _room(dt: float) -> void:
	for i in left + 1:
		var w := (W[i] + W[mini(i + 1, left)]).normalized()
		var n := Vector2(w.y, -w.x)
		for s in 2:
			var side := n if s == 0 else -n
			var most := wide(i)
			var free := most
			for k in range(1, 6):
				if not _open(P[i] + side * most * k / 5.0):
					free = most * (k - 1) / 5.0 + 0.02
					break
			var was := L[i] if s == 0 else R[i]
			var to := maxf(0.08, free)
			var now := to if to < was else minf(to, was + 3.0 * dt)
			if s == 0:
				L[i] = now
			else:
				R[i] = now


## Laid behind a glass at `at`, `way` into it, to come out of it after her.
func lay_through(at: Vector2, way: Vector2) -> void:
	_at = way.angle()
	_lay(at + way * 0.2, way)
	for i in LINKS + 1:
		W[i] = way
		P[i] = at + way * (0.2 + i * LINK)
	through = [at, way]


## Out with her, all of it, as the glass flies to pieces: laid the way `way` behind her, or as near it as there is floor for it.
func burst_out(at: Vector2, way: Vector2) -> void:
	through = []
	for k in [0.0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]:
		var w := way.rotated(k)
		if range(1, left + 1).all(func(i): return _open(at + w * (0.2 + i * LINK))):
			way = w
			break
	_at = way.angle()
	_lay(at + way * 0.2, way)


## Whether none of it is behind the glass any more.
func clear_of() -> bool:
	for i in left + 1:
		if (P[i] - (through[0] as Vector2)).dot(through[1]) > 0.0:
			return false
	return true


## Whether `p` is on it, past its first `from` links; how far down it (links), or -1.
func under(p: Vector2, from := 2) -> int:
	if not _laid or sail > 0.05 or not through.is_empty():
		return -1
	for i in range(from, left + 1):
		var d := p - P[i]
		var w: Vector2 = W[i]
		var along := d.dot(w)
		if along > LINK * 0.8 or along < -LINK * 0.8:
			continue
		var side := d.dot(Vector2(w.y, -w.x))
		if side <= L[i] - 0.05 and side >= -(R[i] - 0.05) and Z[i] < 8.0:
			return i
	return -1


## A piece of it torn off: its last `n` links, left lying where they lie.
func tear(n: int) -> void:
	var keep := maxi(2, left - n)
	if keep >= left:
		return
	var m := _mesh(keep, left)
	m["t"] = 0.0
	torn.append(m)
	left = keep


## Where station `i` stands of the sail it makes behind her: [on the floor, how high, half as wide].
func _up(i: int) -> Array:
	var u := float(i) / left
	var x := 0.0
	var z := 0.0
	var K := [[0.0, 0.0], [30.0, 5.0], [62.0, 44.0], [92.0, 112.0]]
	var k := u * 3.0
	var n := mini(2, floori(k))
	x = lerpf(K[n][0], K[n + 1][0], k - n)
	z = lerpf(K[n][1], K[n + 1][1], k - n)
	return [P[0] + W[0] * x * LEN, z * HIGH + sin(_t * 9.0 + i * 0.8) * 1.6 * u, (17.0 + 41.0 * pow(u, 1.1)) * LEN]


func _mesh(a: int, b: int) -> Dictionary:
	if not through.is_empty():
		# (only what is on this side of the glass)
		var on := func(i: int) -> bool: return (P[i] - (through[0] as Vector2)).dot(through[1]) <= 0.0
		while a < b and not on.call(a):
			a += 1
		while b > a and not on.call(b):
			b -= 1
		if a >= b:
			return {}
	var pts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var cols := PackedColorArray()
	for i in range(a, b + 2):
		# (one row more, beyond its end, for the teeth of its hem)
		var j := mini(i, b)
		var w: Vector2 = (W[j] + W[mini(j + 1, b)]).normalized()
		var at: Vector2 = P[j]
		if i > b:
			at += w * (TEETH / HIGH) * LEN * (1.0 - sail)
		var n := Vector2(w.y, -w.x)
		var hl: float = L[j]
		var hr: float = R[j]
		var zz: float = Z[j] + (TEETH * 0.8 * sail if i > b else 0.0)
		if sail > 0.0:
			var U := _up(j)
			at = at.lerp(U[0], sail)
			zz = lerpf(zz, float(U[1]) + (TEETH * 0.8 if i > b else 0.0), sail)
			n = n.slerp(Vector2(W[0].y, -W[0].x), sail).normalized()
			hl = lerpf(hl, U[2], sail)
			hr = lerpf(hr, U[2], sail)
		var ang := fposmod(w.angle() / TAU, 1.0)
		for k in COLS + 1:
			var u := 1.0 - 2.0 * k / COLS
			var half: float = hl if u >= 0.0 else hr
			var q := at + n * u * half
			# (it lies in pleats: every other line of it stands up off the floor)
			var up: float = zz + (2.4 if k % 2 == 1 else 0.0) * minf(1.0, half / 0.3)
			pts.append(Iso.to_screen(q.x, q.y) - Vector2(0, up))
			uvs.append(Vector2(u * wide(j) / LEN, i * LINK / LEN if i <= b else b * LINK / LEN + TEETH))
			cols.append(Color(ang, 0.5 + 0.5 * u, clampf(half / wide(j), 0.0, 1.0), 1.0))
	if pts.size() < 2 * (COLS + 1):
		return {}
	return {"pts": pts, "uvs": uvs, "cols": cols, "rows": b + 2 - a, "end": b * LINK / LEN}


func _draw_cloth() -> void:
	if not _laid:
		return
	for q in torn:
		_put(q, clampf((6.0 - float(q["t"])) / 0.5, 0.0, 1.0))
	_put(_mesh(0, left), 1.0)


func _put(m: Dictionary, a: float) -> void:
	if m.is_empty():
		return
	var rows: int = m["rows"]
	var idx := PackedInt32Array()
	for i in rows - 1:
		for k in COLS:
			var o := i * (COLS + 1) + k
			idx.append_array([o, o + 1, o + COLS + 2, o, o + COLS + 2, o + COLS + 1])
	var uvs: PackedVector2Array = m["uvs"]
	var cols: PackedColorArray = m["cols"]
	if a < 1.0:
		cols = cols.duplicate()
		for i in cols.size():
			cols[i].a = a
	# (where its hem is, told with each corner: the last row's own `v` is so far past it)
	var end: float = m["end"]
	var uv2 := PackedVector2Array()
	for u in uvs:
		uv2.append(Vector2(u.x, u.y - end + 1000.0))
	RenderingServer.canvas_item_add_triangle_array(_cloth.get_canvas_item(), idx, m["pts"], cols, uv2)


static func _shader() -> Shader:
	var s := Shader.new()
	s.code = """
shader_type canvas_item;
render_mode unshaded;
// UV: lengths of hers across it (from its middle) and down it, 1000 at its hem. COLOR: r the way it lies (a turn), g across (0 to 1), b how far
// it is gathered in, a how much of it is left to see.
uniform float blaze = 0.0;
uniform float glassy = 0.0;
uniform float moved = 0.0;
uniform sampler2D ground : filter_nearest;
uniform vec2 size = vec2(1.0);
uniform float fine = 8.0;
uniform bool has_ground = false;
varying vec2 wp;
// (the page's own list, tools/gqueen_fight_drawn.ts: the cloth between two pieces, black, two dark blues, blue grey, pale, white)
const vec3 T0 = vec3(0.027, 0.020, 0.102);
const vec3 M0 = vec3(0.039, 0.039, 0.141);
const vec3 M1 = vec3(0.078, 0.094, 0.220);
const vec3 M2 = vec3(0.137, 0.165, 0.329);
const vec3 M3 = vec3(0.353, 0.408, 0.643);
const vec3 M4 = vec3(0.722, 0.784, 0.957);
const vec3 M5 = vec3(0.933, 0.957, 1.0);
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { wp = VERTEX; }
void fragment() {
	// (worked out at the middle of each picture dot, so that it is drawn in the game's own dots at any size of screen)
	vec2 snap = floor(wp) + 0.5 - wp;
	mat2 J = mat2(dFdx(wp), dFdy(wp));
	vec2 d = inverse(J) * snap;
	vec2 uv = UV + dFdx(UV) * d.x + dFdy(UV) * d.y;
	vec4 c = COLOR;
	float past = uv.y - 1000.0;
	// its hem: broken pieces, each its own length
	float tw = 7.0;
	float tn = floor(uv.x / tw + 0.5);
	float f = abs(uv.x / tw + 0.5 - floor(uv.x / tw + 0.5) - 0.5) * 2.0;
	float tooth = (0.35 + 0.65 * h(vec2(tn, 3.0))) * 14.0 * (1.0 - f) - 1.0;
	float in_end = tooth - past;
	float half_w = abs(c.g - 0.5) < 0.02 ? 30.0 : abs(uv.x) / (abs(c.g - 0.5) * 2.0);
	float in_side = (0.5 - abs(c.g - 0.5)) * 2.0 * half_w * max(c.b, 0.15);
	float e = min(in_end, in_side);
	if (e < 0.0) discard;
	// a piece of mirror: the nearest of a scatter of middles
	vec2 q = vec2(uv.y, uv.x + 100.0) / 8.0;
	vec2 b = floor(q);
	float d1 = 1e9, d2 = 1e9, id = 0.0, mx = 0.0;
	vec2 mid = q;
	for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
		vec2 g = b + vec2(float(i), float(j));
		vec2 o = g + 0.12 + 0.76 * vec2(h(g), h(g.yx + 40.0));
		vec2 v = (q - o) * vec2(0.9, 1.0);
		float l = length(v);
		if (l < d1) { d2 = d1; d1 = l; id = h(g * 7.0 + 9.0); mx = v.x + v.y; mid = o; } else if (l < d2) { d2 = l; }
	}
	// is a window's light on this piece? asked at its middle, so that it takes the light whole
	float sun = 0.0;
	if (has_ground) {
		mat2 U = mat2(dFdx(UV), dFdy(UV));
		vec2 to = vec2(mid.y * 8.0 - 100.0, mid.x * 8.0) - uv;
		vec2 at = floor(wp) + 0.5 + J * (inverse(U) * to);
		vec2 t = vec2(at.x / 64.0 + at.y / 32.0, at.y / 32.0 - at.x / 64.0) * fine;
		sun = texture(ground, (floor(t) + 0.5) / size).r > 0.498 ? 1.0 : 0.0;
	}
	// (each takes it in its turn as the whole is drawn along: `glint` the moment it does)
	float turn = fract(id * 7.0 + moved * 0.8);
	bool on = sun > 0.5 && turn < 0.52;
	bool glint = sun > 0.5 && turn < 0.12;
	// (as a sail: a band of it climbs from its foot and stands blazing across its middle)
	float up = 1.0 + past / 113.0;
	if (blaze > 0.05 && abs(up - mix(0.1, 0.56, blaze)) < 0.13 + 0.10 * id) on = true;
	vec3 col;
	if (d2 - d1 < 0.12) col = glint ? M4 : T0;
	else if (on) col = glint || mx < 0.1 ? vec3(1.0) : M5;
	else if (id > 0.76) col = mx < 0.0 ? vec3(1.0) : M5;
	else if (id > 0.44) col = id > 0.6 && mx < 0.0 ? M4 : M3;
	else if (id < 0.36) col = M0;
	else col = mx < -0.12 ? M2 : M1;
	// its edge: a hem of silver, and round it the enemy's own rim
	if (e < 1.1) col = vec3(0.50, 0.13, 0.31);
	else if (e < 2.4) col = vec3(0.68, 0.70, 0.82);
	float cl = glassy;
	if (cl > 0.0) { float y = dot(col, vec3(0.3, 0.55, 0.15)); vec3 g = y < 0.12 ? vec3(0.27, 0.29, 0.56) : y < 0.5 ? vec3(0.435, 0.478, 0.816) : y < 0.85 ? vec3(0.725, 0.784, 1.0) : vec3(1.0); if (uv.y - 1000.0 + 130.0 < cl * 145.0) { col = g; c.a *= 0.84; } }
	COLOR = vec4(col, c.a);
}
"""
	return s
