## THE FOREMAN'S SAW, bent and painted by the game: his body comes in pictures (assets/herdfolk/foreman*.bin), the blade is laid out from his hand piece by piece, so that
## it is one length always, points exactly where it strikes, bows, rings and is drawn taut. With it THE OTHER MAN'S GLOVES on the far grip, what is left of his sleeves
## (cloth: it hangs, and swings after the blade), and the forest's creepers. Its pictures: foreman_gear.bin (src/art/foreman_gear2.ts).
## THE PLANE: x to the right of the screen, y toward the eye along the ground, z up, all in picture dots; a tile is 45.25 of them; on the screen (x, y / 2 - 0.866 z).
extends RefCounted

const Ink := preload("res://scripts/jungle/herd_ink.gd")
const LOOK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
varying flat vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	// (what is only an edge says so by where it looks: two pictures on, the enemy's light; four, his dark line)
	float e = floor(UV.x * 0.5);
	int i = int(textureLod(TEXTURE, vec2(UV.x - e * 2.0, UV.y), 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	if (e > 0.5) i = e < 1.5 ? 2 : 1;
	COLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb * tint.rgb, tint.a);
}
"""
const TILE := 45.2548
const UPK := 0.866
const EYE := Vector3(0.0, 0.866, 0.5)
const SUN := Vector3(-0.6, 0.42, 0.68)
## (the blade: how many pieces; along it, dots; its middle line's place in its picture)
const N := 22
const LONG := 292.0
const K := 2.52
const BM := 18.0
const BH := 50.0
const PINK := Color(1, 1, 1, 0.2)
const INK := Color(1, 1, 1, 0.45)

static var J := {}

## One heap of three-cornered pieces, drawn in one call.
class Heap:
	extends RefCounted
	var p := PackedVector2Array()
	var uv := PackedVector2Array()
	var c := PackedColorArray()
	var ix := PackedInt32Array()
	func quad(a: Vector2, b: Vector2, d: Vector2, e: Vector2, ua: Vector2, ub: Vector2, ud: Vector2, ue: Vector2, col: Color) -> void:
		var n := p.size()
		if col.a < 0.6:
			var o := Vector2(2.0 if col.a < 0.3 else 4.0, 0.0)
			ua += o
			ub += o
			ud += o
			ue += o
			col = Color.WHITE
		p.append_array([a, b, d, e])
		uv.append_array([ua, ub, ud, ue])
		c.append_array([col, col, col, col])
		ix.append_array([n, n + 1, n + 2, n, n + 2, n + 3])
	func clear() -> void:
		p.clear()
		uv.clear()
		c.clear()
		ix.clear()
	func draw(on: CanvasItem) -> void:
		if not ix.is_empty():
			RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), ix, p, c, uv, PackedInt32Array(), PackedFloat32Array(), Ink.sheet("folk_foreman_gear").get_rid())


static func info() -> Dictionary:
	if J.is_empty():
		J = JSON.parse_string(FileAccess.get_file_as_string("res://assets/herdfolk/foreman.json"))
	return J


static func mat() -> ShaderMaterial:
	return Ink.mat("folk_foreman", LOOK, "foreman_gear")


static func scr(v: Vector3) -> Vector2:
	return Vector2(v.x, v.y * 0.5 - v.z * UPK)


static func plane(w: Vector2) -> Vector2:
	return Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 32.0)


static func world(p: Vector2) -> Vector2:
	return Vector2(p.x + p.y, p.y - p.x) / 64.0


static func _uv(at: Array, x: float, y: float) -> Vector2:
	var S: Array = info()["sheets"]["gear"]
	return Vector2((float(at[0]) + x) / float(S[0]), (float(at[1]) + y) / float(S[1]))


# --- the blade ---

## Its places from the hand to the far grip, each [where, which way it runs, which way its teeth look].
var line: Array = []
var _ring := 0.0
var _ringing := 0.0
var _beat := 26.0
var _t := 0.0
## The sleeves: two, each a chain of places; and where its glove's cuff ends.
var _sl: Array = []
var _far: Array = []
## (0 to 1: how much of the far gloves' creepers is there)
var closed := 0.0


## Struck, it sings: how far it swings (degrees), how fast.
func ring(much: float, beat := 26.0) -> void:
	_ringing = maxf(_ringing, much)
	_beat = beat


## Laid out anew: from `hand` (the plane's), facing `turn` (radians on the plane, right to the eye), by the pose's numbers `q` [yaw, up, by, bu, roll, tw, ring].
func lay(hand: Vector3, turn: float, q: Array, dt: float, steady := false) -> void:
	_t += dt
	_ringing *= exp(-dt * 1.5)
	_ring = _ringing * (sin(_t * _beat) if _beat > 0.0 else 1.0)
	line.clear()
	var a0 := turn - deg_to_rad(float(q[0]))
	var by := -deg_to_rad(float(q[2]))
	var e0 := deg_to_rad(float(q[1]))
	var bu := deg_to_rad(float(q[3]))
	var rr := deg_to_rad((float(q[6]) + _ring))
	var p := hand
	var add := 0.0
	if not steady:
		# (it turns about itself as it bends, a little toward where it is seen broad)
		var m := _bit(a0 + by * 0.5, e0 + bu * 0.5, deg_to_rad(float(q[4])))
		var n: Vector3 = (m[0] as Vector3).cross(m[1])
		var f: Vector3 = EYE - m[0] * EYE.dot(m[0])
		if f.length() > 0.05:
			f = f.normalized()
			var off := atan2(n.dot((m[0] as Vector3).cross(f)), n.dot(f))
			off = wrapf(off, -PI * 0.5, PI * 0.5)
			add = off * 0.85 * clampf((PI * 0.5 - absf(off)) / 0.5, 0.0, 1.0)
	for i in N + 1:
		var s := float(i) / N
		var b := _bit(a0 + by * s - rr * sin(s * PI * 3.0) * s, e0 + bu * s, deg_to_rad(float(q[4]) + float(q[5]) * s) + add)
		if i > 0:
			p += b[0] * (LONG / N)
			p.z = maxf(p.z, 3.0)
		line.append([p, b[0], b[1]])
	_gloves(dt)


static func _bit(a: float, e: float, r: float) -> Array:
	var d := Vector3(cos(e) * cos(a), cos(e) * sin(a), sin(e))
	var l := Vector3(sin(a), -cos(a), 0.0)
	# (his own ways are right-handed, the plane's left-handed: hence the turn of the sign)
	var v := l.cross(d)
	return [d, l * cos(r) + v * sin(r)]


## Between two pins: straight and taut, from his hand toward `to`.
func taut(hand: Vector3, to: Vector3, dt: float, roll := -52.0) -> void:
	var d := to - hand
	var flat := Vector2(d.x, d.y)
	lay(hand, flat.angle(), [0.0, rad_to_deg(atan2(d.z, flat.length())) + 1.5, 0.0, -3.0, roll, 0.0, 0.0], dt)


func end() -> Vector3:
	return line[N][0] if not line.is_empty() else Vector3.ZERO


func _gloves(dt: float) -> void:
	var e: Array = line[N]
	_far.clear()
	for k in 2:
		_far.append(_glove(e[0], e[1], e[2], [2.6, 10.0][k], [1.0, -1.0][k]))
	if _sl.is_empty():
		for k in 2:
			var c: Array = []
			for i in 5:
				var r: Vector3 = _far[k]["cuff"] - Vector3(0, 0, i * 15.0)
				c.append([r, r])
			_sl.append(c)
	for k in 2:
		var c: Array = _sl[k]
		var root: Vector3 = _far[k]["cuff"]
		if (c[0][0] as Vector3).distance_to(root) > 190.0:
			for i in 5:
				c[i] = [root - Vector3(0, 0, i * 15.0), root - Vector3(0, 0, i * 15.0)]
		c[0][0] = root
		for i in range(1, 5):
			var was: Vector3 = c[i][0]
			c[i][0] = was + (was - (c[i][1] as Vector3)).limit_length(26.0) * 0.9 + Vector3(sin(_t * 2.1 + i + k * 2.0) * 0.12, 0.0, -900.0 * dt * dt)
			c[i][1] = was
		for _n in 3:
			c[0][0] = root
			for i in range(1, 5):
				var d: Vector3 = c[i][0] - c[i - 1][0]
				var l := maxf(d.length(), 0.01)
				c[i][0] = c[i - 1][0] + d / l * 16.5
				c[i][0].z = maxf(c[i][0].z, 2.0)


## One glove at an end of the blade: the picture of it, where, and where its cuff ends. (gear2.ts glove)
static func _glove(at: Vector3, d: Vector3, up: Vector3, z: float, sg: float) -> Dictionary:
	var u := -up
	var c := at + (d * 1.6 + u * z) * K
	var a := posmod(int(roundf(atan2(d.y, d.x) / (TAU / 16.0))), 16)
	var e := rad_to_deg(asin(clampf(d.z, -1.0, 1.0)))
	var hang := (d + Vector3(0, 0, -0.5)).normalized()
	var sd := up.cross(d).normalized()
	return {"at": c, "pic": "glove_%d_%d_%d_%d" % [a, 0 if e < -25.0 else (1 if e < 25.0 else 2), 0 if absf(u.z) > 0.6 else 1, 0 if sg > 0.0 else 1], "cuff": c + (hang * 11.4 + sd * sg * 1.2 + Vector3(0, 0, -1.6)) * K}


## Its pieces from `i0` to `i1` into the heaps `pick` says (a piece's middle on the plane -> a heap or null), `o` where the figure stands on the screen's own origin.
## `sunk`: [from, to] of its length where its teeth are buried in wood.
func pieces(pick: Callable, sunk := Vector2(-1, -1)) -> void:
	if line.is_empty():
		return
	var P: Dictionary = info()["at"]
	var q: Array = []
	for i in N + 1:
		var b: Array = line[i]
		var c := scr(b[0])
		var w := scr(b[2])
		# (never thinner than two dots, however it is turned)
		var way := scr(b[1])
		var side := way.orthogonal().normalized() if way.length() > 0.01 else Vector2.DOWN
		var a := c - w * BM
		var z := c + w * (BH - BM)
		if absf((z - a).dot(side)) < 5.0:
			var sg := 1.0 if (z - a).dot(side) >= 0.0 else -1.0
			a -= side * sg * 1.6
			z += side * sg * 1.6
		q.append([a, z, c + w * 2.0])
	var body: Array = []
	for i in N:
		var b: Array = line[i]
		var mid: Vector3 = (b[0] + line[i + 1][0]) * 0.5
		var h = pick.call(mid)
		if h == null:
			continue
		var n: Vector3 = (b[1] as Vector3).cross(b[2])
		if n.dot(EYE) < 0.0:
			n = -n
		var row := clampi(int(roundf(1.7 + n.dot(SUN) * 2.7)), 0, 4)
		var at: Array = P["blade%d" % row]
		var x0 := LONG * i / N
		var x1 := LONG * (i + 1) / N
		var s := (i + 0.5) / N
		var short: bool = s > sunk.x and s < sunk.y
		var low := 2 if short else 1
		var v1 := (BM + 2.0) if short else BH
		var way2: Vector2 = (q[i + 1][0] - q[i][0] + q[i + 1][1] - q[i][1]).normalized()
		body.append([h, q[i][0], q[i + 1][0], q[i + 1][low], q[i][low], _uv(at, x0, 0), _uv(at, x1, 0), _uv(at, x1, v1), _uv(at, x0, v1), way2.orthogonal(), way2, i])
	# (its edges: to both sides, and along it only where the same heap goes on, so that no line is drawn across it where one heap ends)
	for w in [[2.0, PINK], [1.0, INK]]:
		for j in body.size():
			var b: Array = body[j]
			var L: Array = [b[9] * w[0], b[9] * -w[0]]
			if (j > 0 and body[j - 1][0] == b[0] and body[j - 1][11] == b[11] - 1) or b[11] == 0:
				L.append(b[10] * -w[0])
			if (j < body.size() - 1 and body[j + 1][0] == b[0] and body[j + 1][11] == b[11] + 1) or b[11] == N - 1:
				L.append(b[10] * w[0])
			for o in L:
				b[0].quad(b[1] + o, b[2] + o, b[3] + o, b[4] + o, b[5], b[6], b[7], b[8], w[1])
	for b in body:
		b[0].quad(b[1] - b[10], b[2] + b[10], b[3] + b[10], b[4] - b[10], b[5], b[6], b[7], b[8], Color.WHITE)


## The two gloves of an end into a heap; `sleeves` with what is left of his sleeves (the far end's only).
func hands(h: Heap, sleeves := true, near := false) -> void:
	if line.is_empty() or h == null:
		return
	var G: Array = _far
	if near:
		var b: Array = line[0]
		G = [_glove(b[0] - b[1] * 4.0, -b[1], b[2], 2.6, 1.0), _glove(b[0] - b[1] * 4.0, -b[1], b[2], 10.0, -1.0)]
	for k in ([1, 0] if (G[1]["at"] as Vector3).y < (G[0]["at"] as Vector3).y else [0, 1]):
		sprite(h, G[k]["pic"], scr(G[k]["at"]))

	# (the sleeves out of the gloves' mouths, over them: cloth is all one sees there)
	if sleeves and closed < 0.5:
		for k in 2:
			var pts: Array = [G[k]["at"].lerp(G[k]["cuff"], 0.74)]
			for q in _sl[k]:
				pts.append(q[0])
			strip(h, pts, 15.0, "sleeve%d" % k, 74.0, 30.0, 1.0, true)

static func sprite(h: Heap, pic: String, at: Vector2, col := Color.WHITE) -> void:
	var s: Array = info()["at"][pic]
	var o := (at + Vector2(s[4], s[5])).round()
	var w := float(s[2])
	var t := float(s[3])
	h.quad(o, o + Vector2(w, 0), o + Vector2(w, t), o + Vector2(0, t), _uv(s, 0, 0), _uv(s, w, 0), _uv(s, w, t), _uv(s, 0, t), col)


## Something soft along a line of places on the plane, `half` broad, its picture once along it (`once`) or again and again.
static func strip(h: Heap, pts: Array, half: float, pic: String, long: float, wide: float, taper := 1.0, once := false, dark := 1.0) -> void:
	var at: Array = info()["at"][pic]
	var S: Array = []
	for p in pts:
		S.append(scr(p) if p is Vector3 else p)
	var n := S.size()
	var E: Array = []
	for i in n:
		var t: Vector2 = S[mini(n - 1, i + 1)] - S[maxi(0, i - 1)]
		var o := t.orthogonal().normalized() if t.length() > 0.01 else Vector2.UP
		# (its lit edge always up)
		if not once and o.y > 0.0:
			o = -o
		var w := half * lerpf(1.0, taper, float(i) / (n - 1))
		E.append([S[i] + o * w, S[i] - o * w, o])
	var run := 0.0
	for pass_ in ([0, 1] if not once else [0, 1]):
		run = 0.0
		for i in n - 1:
			var l: float = (S[i + 1] - S[i]).length()
			var x0 := long * i / (n - 1) if once else fmod(run, long)
			var x1 := long * (i + 1) / (n - 1) if once else minf(long, x0 + l)
			run += l
			var a: Array = E[i]
			var b: Array = E[i + 1]
			if pass_ == 0:
				for o in [a[2] * 1.5, a[2] * -1.5]:
					h.quad(a[0] + o, b[0] + o, b[1] + o, a[1] + o, _uv(at, x0, 0.5), _uv(at, x1, 0.5), _uv(at, x1, wide - 0.5), _uv(at, x0, wide - 0.5), INK)
			else:
				h.quad(a[0], b[0], b[1], a[1], _uv(at, x0, 0.5), _uv(at, x1, 0.5), _uv(at, x1, wide - 0.5), _uv(at, x0, wide - 0.5), Color(dark, dark, dark, 1.0))


## CREEPERS from `a` to `b` (the plane's), `much` of the way (0 to 1): five, wound about each other, thick at `b` where they come out of the ground, leaves on them.
static func creepers(h: Heap, a: Vector3, b: Vector3, much: float, t: float, pull := 1.0, seed := 0, count := 5, from_b := false) -> void:
	if much <= 0.02:
		return
	var way := b - a
	var L := way.length()
	if L < 4.0:
		return
	var sd := Vector3(way.y, -way.x, 0.0).normalized() if Vector2(way.x, way.y).length() > 0.1 else Vector3.RIGHT
	var n := clampi(int(L / 22.0), 5, 16)
	for c in count:
		var pts: Array = []
		var a0 := c * 1.26 + seed
		for i in n + 1:
			var s := float(i) / n
			# (it grows from the ground's end when it comes, from the gloves' end else)
			var u := 1.0 - (1.0 - s) * much if from_b else s * much
			var o := minf(1.0, minf(u, 1.0 - u) * 5.0 + 0.12)
			var an := a0 + u * L / 34.0 * (1.0 if c % 2 else -1.0)
			var shake := sin(t * (17.0 + c) + u * 9.0) * 1.6 * pull * o
			var p: Vector3 = a + way * u + sd * ((cos(an) * 8.0) * o + shake) + Vector3(0, 0, (sin(an) * 7.0) * o - (1.0 - pull) * 26.0 * sin(u * PI))
			p.z = maxf(p.z, 2.0 + c % 3)
			pts.append(p)
		strip(h, pts, [5.4, 4.4, 5.0, 3.6, 4.2][c % 5], "creeper%d" % [0, 1, 2, 0, 1][c % 5], 96.0, 16.0, 1.45)
		for i in range(1 + c % 2, n, 3):
			sprite(h, "leaf%d" % posmod(i * 3 + c * 5 + (1 if sin(t * 3.0 + i) > 0.6 else 0), 8), scr(pts[i]))
