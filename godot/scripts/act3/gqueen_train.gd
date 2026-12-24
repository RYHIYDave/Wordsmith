## HER TRAIN (the Queen of Glass's new fight: act3/gqueen_fight.gd; off with it): broken mirror, a cloth of its own over the floor. It is not in
## her pictures: they say where it hangs on her (gqueen_fight.json `hems`: src/art/gqueen_fight.ts hemOf), and it goes after that point.
##   HOW IT LIES: a row of stations one after another, each a link behind the one before (`_go`): dragged, it keeps to the way she went; it lies
##     where it was let lie; it never bends more in one link than so wide a cloth can (`_most`), so that when she turns on her heel the whole of
##     it comes sweeping round after her.
##   IT PASSES THROUGH NOTHING: it is drawn on the floor, under her, under him and under all that stands; no station lies where nobody can walk;
##     and beside a wall it is gathered in to what floor there is (`_room`).
##   IT IS MIRROR: each piece blazes when the cloth under it lies so that it takes the light, so it glitters as it moves and is still when she is.
##   IT THROWS FLECKS OF LIGHT (`_flecks`): torn bits of white-blue over floor, walls and glasses round her; they run as it moves, slow as it slows, stand
##     as it stands, and are a whole shower as it goes up. And one step darker floor lies under it and under her, so that its white edge stands out.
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
## (how far the flecks have run, and where those are that fall on what stands: drawn over it by `over`, a node of its own)
var _run := 0.0
var _pace := 0.0
var _mid := Vector2.INF
var over: Node2D
var _at := NAN
var _laid := false
var _cloth: Node2D
var _mat: ShaderMaterial
var _t := 0.0


func _init() -> void:
	_mat = ShaderMaterial.new()
	_mat.shader = _shader()
	# (the cloth itself is a node of its own over the shade and the flecks, which are plain)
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
		_pace = lerpf(_pace, _mid.distance_to(mid) / dt + 3.2 * sail, minf(1.0, 7.0 * dt))
	_mid = mid
	_run += minf(_pace, 9.0) * dt
	queue_redraw()
	_cloth.queue_redraw()
	if over != null and is_instance_valid(over):
		over.queue_redraw()


## THE FLECKS: every one a torn bit of light, sharp, never a round dot: [its middle on the screen, the way it is long, how long, how broad, how bright,
## whether it lies on something that stands]. Where one meets a wall that faces the eye it goes on up it.
const FLECKS := 84
func _flecks() -> Array:
	var out: Array = []
	if not _laid or not through.is_empty() or map == null:
		return out
	var c: Vector2 = P[mini(left, 4)]
	for i in roundi(lerpf(FLECKS, FLECKS * 2.4, sail)):
		var h := _h(i, 1)
		var h2 := _h(i, 2)
		var h3 := _h(i, 3)
		var way := 1.0 if i % 3 else -1.0
		var a := h * TAU + way * _run * (0.16 + 0.3 * h2)
		var r := 1.0 + 5.2 * sqrt(h3) + 0.5 * sin(_run * 0.8 + h * 9.0) + 1.6 * sail * h2
		# (each comes and goes as the piece that throws it turns: with the running, not with the time)
		var on := sin(_run * (0.9 + 1.3 * h3) + h2 * 40.0)
		if on < -0.25:
			continue
		var u := Vector2.from_angle(a)
		var hit := -1.0
		for k in range(1, 15):
			if r < k * 0.5:
				break
			var q := c + u * k * 0.5
			if not map.walkable(floori(q.x), floori(q.y)):
				hit = k * 0.5
				break
		var k := minf(1.0, (on + 0.25) / 0.35)
		var long := (8.0 + 17.0 * h2) * (1.0 + 0.5 * sail)
		var broad := 3.4 + 5.0 * h
		if hit < 0.0:
			var q := c + u * r
			var t := q + Vector2(-u.y, u.x) * 0.3 * way
			out.append([Iso.to_screen(q.x, q.y), (Iso.to_screen(t.x, t.y) - Iso.to_screen(q.x, q.y)).normalized(), long, broad, k, false, i])
		elif u.x + u.y < 0.25:
			# (the two walls at the back of the hall: up them, and along)
			var q := c + u * (hit - 0.2)
			out.append([Iso.to_screen(q.x, q.y) - Vector2(0, 8.0 + (r - hit) * 40.0), Vector2(0.62 if u.x < u.y else 0.62, 0.78 if h2 > 0.5 else -0.78), long, broad, k, true, i])
	return out


static func _h(i: int, k: int) -> float:
	return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)


## (four corners, none like another: one end drawn out, a bite out of its side)
static func _fleck(n: CanvasItem, f: Array) -> void:
	var c: Vector2 = f[0]
	var u: Vector2 = f[1]
	var v := Vector2(-u.y, u.x) * (1.0 if f[5] else 0.6)
	var l: float = f[2]
	var b: float = f[3]
	var h := _h(f[6], 5)
	n.draw_colored_polygon(PackedVector2Array([c + u * l * 0.62, c + u * l * (0.1 + 0.2 * h) + v * b * 0.7, c - u * l * 0.38 + v * b * 0.35, c - u * l * (0.22 + 0.2 * h) - v * b * 0.65]), Color(0.80, 0.88, 1.0, 0.42 + 0.45 * float(f[4]) * (0.5 + 0.5 * h)))
	if f[6] % 3 == 0:
		n.draw_line(c - u * l * 0.3, c + u * l * 0.6, Color(1, 1, 1, 0.85 * float(f[4])), 1.0)


func draw_over() -> void:
	if visible:
		for f in _flecks():
			if f[5]:
				_fleck(over, f)


## One step darker floor: under all of the train, a hand wider than it, and round her feet.
func _shade() -> void:
	if not _laid or sail > 0.6 or not through.is_empty():
		return
	var dark := Color(0.035, 0.03, 0.16, 0.42)
	var c := Iso.to_screen(P[0].x, P[0].y)
	var o := PackedVector2Array()
	for i in 16:
		var w := i * TAU / 16.0
		o.append(c + Vector2(cos(w) * 46.0, sin(w) * 23.0) * (1.0 if i % 2 else 0.92))
	draw_colored_polygon(o, dark)
	var was := PackedVector2Array()
	for i in range(1, left + 2):
		var j := mini(i, left)
		var w := (W[j] + W[mini(j + 1, left)]).normalized()
		var n := Vector2(w.y, -w.x)
		var at := P[j] + (w * 0.45 if i > left else Vector2.ZERO)
		var now := PackedVector2Array([at + n * (L[j] + 0.2), at - n * (R[j] + 0.2)])
		if not was.is_empty():
			var Q := PackedVector2Array()
			for q in [was[0], now[0], now[1], was[1]]:
				Q.append(Iso.to_screen(q.x, q.y))
			draw_primitive(Q, PackedColorArray([dark, dark, dark, dark]), PackedVector2Array())
		was = now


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


func _draw() -> void:
	_shade()
	for f in _flecks():
		if not f[5]:
			_fleck(self, f)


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
varying vec2 wp;
const vec3 T0 = vec3(0.039, 0.039, 0.141);
const vec3 T1 = vec3(0.078, 0.094, 0.220);
const vec3 T2 = vec3(0.137, 0.165, 0.329);
const vec3 T3 = vec3(0.353, 0.408, 0.643);
const vec3 T4 = vec3(0.722, 0.784, 0.957);
const vec3 T5 = vec3(0.933, 0.957, 1.0);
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
	for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
		vec2 g = b + vec2(float(i), float(j));
		vec2 o = g + 0.12 + 0.76 * vec2(h(g), h(g.yx + 40.0));
		vec2 v = (q - o) * vec2(0.9, 1.0);
		float l = length(v);
		if (l < d1) { d2 = d1; d1 = l; id = h(g * 7.0 + 9.0); mx = v.x + v.y; } else if (l < d2) { d2 = l; }
	}
	vec3 col;
	if (d2 - d1 < 0.12) col = T0;
	else {
		// (which way this piece looks: as the cloth under it turns, others take the light)
		float lit = fract(id * 5.0 + c.r * 3.0 + (fract(c.g * 5.0) < 0.5 ? 0.0 : 0.11));
		lit = mix(lit, 0.45 + 0.6 * lit, blaze);
		if (lit > 0.76) col = mx < 0.0 ? vec3(1.0) : T5;
		else if (lit > 0.6) col = mx < 0.0 ? T4 : T3;
		else if (lit > 0.42) col = T3;
		else if (lit > 0.2) col = mx < -0.12 ? T2 : T1;
		else col = T0;
	}
	// its edge: a hem of silver, and round it the enemy's own rim
	if (e < 1.1) col = vec3(0.50, 0.13, 0.31);
	else if (e < 2.4) col = vec3(0.68, 0.70, 0.82);
	float cl = glassy;
	if (cl > 0.0) { float y = dot(col, vec3(0.3, 0.55, 0.15)); vec3 g = y < 0.12 ? vec3(0.27, 0.29, 0.56) : y < 0.5 ? vec3(0.435, 0.478, 0.816) : y < 0.85 ? vec3(0.725, 0.784, 1.0) : vec3(1.0); if (uv.y - 1000.0 + 130.0 < cl * 145.0) { col = g; c.a *= 0.84; } }
	COLOR = vec4(col, c.a);
}
"""
	return s
