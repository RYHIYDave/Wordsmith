## WHAT HIS BLOWS DO TO THE BOARDS OF HIS WARD BEFORE THEY FALL (ph_hall.gd). Nothing is drawn on the floor: the floor itself moves. It is cut into the boards it is
## made of, a quarter of a tile broad, and each is drawn again from the hall's own picture of it, in the hall's own light, bent up or pressed down, and what
## comes up between them is his. What is struck is told by which boards are at it, and by nothing else: no line round it, no edge but the boards' own ends.
##   A SIGN: {id, box: Rect2 (tiles), env: Callable (tiles -> how much of it is there, 0 to 1), lift: dots the boards go up (below 0: down), k: 0 to 1, how near the blow is,
##   deep, hot: Color of what comes up, and as it needs them: front: Callable (tiles -> seconds since it came by, below 0: not yet), nails, sand, scraps, shade}
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const W := 0.25
const L := 0.74
const RIM := Color("#ff4f8a")
const GOLD := Color("#ffdf8e")
const DARK := Color("#0b0611")
const RAW: Array[Color] = [Color("#4c2c30"), Color("#865242"), Color("#d8a070")]
const LINEN: Array[Color] = [Color("#9a8f88"), Color("#e8dcc4")]
const PLAIN := Vector2(-1, -1)

var house = null
var hall = null
## This moment's signs; and those that are over: their boards fall back.
var now: Array = []
var _gone: Array = []
var _t := 0.0


func _init(of = null, in_ = null) -> void:
	hall = of
	house = in_
	if house == null:
		return
	# (the hall's own material, which also takes a plain colour: whatever has no place on its picture)
	var M: ShaderMaterial = house._ground_mat.duplicate()
	var S := Shader.new()
	S.code = house._ground_mat.shader.code.replace("void vertex() {", "varying vec4 tint;\nvoid vertex() { tint = COLOR;").replace("void fragment() {", "void fragment() {\n\tif (UV.x < -0.5) { COLOR = tint; } else {").strip_edges().trim_suffix("}") + "\tCOLOR.rgb = COLOR.rgb * tint.rgb;\n\t}\n}\n"
	M.shader = S
	material = M
	house._mats.append(M)


func _exit_tree() -> void:
	if house != null and is_instance_valid(house):
		house._mats.erase(material)


static func h(i: int, j: int, k: int) -> float:
	return fposmod(sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453, 1.0)


static func to(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


## Where the board `n` of row `j` begins: always the same place of the floor (two rows by two they end together, not quite).
static func end_of(j: int, n: int) -> float:
	var p := floori(j / 2.0)
	return (n + h(p, 3, 1) + 0.6 * (h(p, n, 2) - 0.5)) * L + 0.07 * (h(j, n, 3) - 0.5)


func step(dt: float, signs: Array) -> void:
	_t += dt
	for q in now:
		if not signs.any(func(s): return s["id"] == q["id"]):
			q["over"] = 0.0
			_gone.append(q)
	now = signs
	for q in _gone:
		q["over"] = float(q["over"]) + dt
	_gone = _gone.filter(func(q): return float(q["over"]) < 0.34)
	queue_redraw()


func _draw() -> void:
	for q in _gone:
		_one(q)
	for q in now:
		_one(q)


## The boards that are at it: [row, number, from x, to x, how much of it is there, how many rows broad, -, its two heights].
func boards(S: Dictionary) -> Array:
	var out: Array = []
	var box: Rect2 = S["box"]
	var env: Callable = S["env"]
	var up: float = S["lift"]
	var k: float = S["k"]
	if S.has("over"):
		# (they fall back, and jump once)
		var u: float = float(S["over"]) / 0.34
		up *= maxf(0.0, 1.0 - u * 2.6) + 0.22 * maxf(0.0, sin((u - 0.38) * 5.0))
	var n0 := floori(box.position.x / L) - 2
	var n1 := ceili(box.end.x / L) + 1
	for j in range(floori(box.position.y / W / 2.0) * 2, ceili(box.end.y / W)):
		var p := floori(j / 2.0)
		for n in range(n0, n1):
			# (most are half a tile broad, as one sees them on his floor; some are split down their middle)
			var whole: bool = h(p, n, 9) > 0.3
			if whole and j != p * 2:
				continue
			var rows := 2 if whole else 1
			var y := (j + 0.5 * rows) * W
			var a := end_of(j, n)
			var b := end_of(j, n + 1)
			if b < box.position.x or a > box.end.x:
				continue
			var m: float = env.call(Vector2((a + b) / 2.0, y))
			var ea: float = env.call(Vector2(a, y))
			var eb: float = env.call(Vector2(b, y))
			if maxf(m, (ea + eb) / 2.0) < 0.05:
				continue
			var ja: float = 0.45 + 0.85 * h(j, n, 4)
			var jb: float = 0.45 + 0.85 * h(j, n, 5)
			# (each has one end that comes loose first)
			if h(j, n, 6) > 0.5:
				jb *= 0.35
			else:
				ja *= 0.35
			var shake: float = sin(_t * 46.0 + h(j, n, 7) * 6.3) * k * k * minf(1.4, absf(up) * 0.14)
			out.append([j, n, a, b, m, rows, 0.0, up * lerpf(ea, m, 0.45) * ja + shake * m, up * lerpf(eb, m, 0.45) * jb + shake * m])
	return out


## How much of what `struck` says (tiles -> bool) in `box` lies under boards that are at it: for the checks.
func covered(S: Dictionary, struck: Callable) -> float:
	var B := boards(S)
	var all := 0
	var got := 0
	var box: Rect2 = (S["box"] as Rect2).grow(0.6)
	var y := box.position.y
	while y < box.end.y:
		var x := box.position.x
		while x < box.end.x:
			if struck.call(Vector2(x, y)):
				all += 1
				var j := floori(y / W)
				for b in B:
					if j >= int(b[0]) and j < int(b[0]) + int(b[5]) and x >= float(b[2]) and x <= float(b[3]):
						got += 1
						break
			x += 0.06
		y += 0.06
	return float(got) / maxi(1, all)


func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, ca: Color, cb: Color, cc: Color, cd: Color) -> void:
	draw_primitive(PackedVector2Array([a, b, c]), PackedColorArray([ca, cb, cc]), PackedVector2Array([PLAIN, PLAIN, PLAIN]))
	draw_primitive(PackedVector2Array([a, c, d]), PackedColorArray([ca, cc, cd]), PackedVector2Array([PLAIN, PLAIN, PLAIN]))


func _flat(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	_quad(a, b, c, d, col, col, col, col)


func _dot(p: Vector2, w: float, tall: float, col: Color) -> void:
	_flat(p, p + Vector2(w, 0), p + Vector2(w, tall), p + Vector2(0, tall), col)


## A stroke from `a` to `b`, `w` broad (`w1` at its end).
func _stroke(a: Vector2, b: Vector2, w: float, col: Color, w1 := -1.0, col1 := Color(0, 0, 0, -1)) -> void:
	var n := (b - a).orthogonal().normalized() * 0.5
	var c1 := col if col1.a < 0.0 else col1
	var e := w if w1 < 0.0 else w1
	_quad(a - n * w, b - n * e, b + n * e, a + n * w, col, c1, c1, col)


## The board from `a` to `b` of row `j`, its ends `ha` and `hb` dots up: its own picture out of the hall's floor, in strips, each broken off at another place; its grain.
func _board(j: int, n: int, rows: int, a: float, b: float, ha: float, hb: float, tint: Color, torn: float) -> void:
	var mid := to(Vector2((a + b) / 2.0, (j + rows / 2.0) * W))
	var tex: Texture2D = null
	var at := Vector2.ZERO
	if house != null:
		var c := Vector2i((mid / 512.0).floor())
		var q = house._blocks.get(c)
		if q != null and q["node"] != null:
			tex = q["node"].texture
			at = Vector2(c) * 512.0
	var size := tex.get_size() if tex != null else Vector2.ONE
	var many := rows * 2
	var wide := rows * W / many
	var C := PackedColorArray([tint, tint, tint])
	for i in many:
		var y0 := j * W + i * wide
		# (a hair over the next one: no light between them)
		var y1 := y0 + wide + (0.03 if i < many - 1 else 0.0)
		var xa := a + 0.15 * torn * (h(j + i, n, 61) - 0.45)
		var xb := b + 0.15 * torn * (h(j + i, n, 62) - 0.55)
		var F := [to(Vector2(xa, y0)), to(Vector2(xb, y0)), to(Vector2(xb, y1)), to(Vector2(xa, y1))]
		var P: Array = [F[0] - Vector2(0, ha), F[1] - Vector2(0, hb), F[2] - Vector2(0, hb), F[3] - Vector2(0, ha)]
		if tex == null:
			var w: Color = hall.WOOD[2] if hall != null else RAW[0]
			_flat(P[0], P[1], P[2], P[3], Color(w.r * tint.r, w.g * tint.g, w.b * tint.b))
			continue
		var U: Array = []
		for z in 4:
			var u: Vector2 = (F[z] as Vector2) - at
			U.append(Vector2(clampf(u.x, 0.5, 511.5) / size.x, clampf(u.y, 0.5, 511.5) / size.y))
		draw_primitive(PackedVector2Array([P[0], P[1], P[2]]), C, PackedVector2Array([U[0], U[1], U[2]]), tex)
		draw_primitive(PackedVector2Array([P[0], P[2], P[3]]), C, PackedVector2Array([U[0], U[2], U[3]]), tex)
	# (the grain, now that the sand has run off it)
	for i in rows:
		var y := (j + i + 0.25 + 0.5 * h(j, n, 63 + i)) * W
		var u0 := 0.05 + 0.4 * h(j, n, 65 + i)
		var u1 := u0 + 0.25 + 0.3 * h(j, n, 67 + i)
		var p := to(Vector2(lerpf(a, b, u0), y)) - Vector2(0, lerpf(ha, hb, u0))
		var q := to(Vector2(lerpf(a, b, u1), y)) - Vector2(0, lerpf(ha, hb, u1))
		_stroke(p, q, 1.1, Color(0.1, 0.05, 0.16, 0.32 * torn))
		_stroke(p + Vector2(0, 1.1), q + Vector2(0, 1.1), 0.9, Color(0.85, 0.74, 0.8, 0.22 * torn))


func _one(S: Dictionary) -> void:
	var B := boards(S)
	if B.is_empty():
		return
	var k: float = S["k"]
	var over: float = 1.0 - float(S["over"]) / 0.34 if S.has("over") else 1.0
	var last := smoothstep(0.72, 0.84, k)
	var down: bool = float(S["lift"]) < 0.0
	# (his own colour stays in it to the end; the gold is on the edges)
	var deep: Color = S["deep"]
	var hot: Color = (S["hot"] as Color).lerp(Color("#fff2c0"), last * 0.15)
	var rim := RIM.lerp(GOLD, last)
	var glow: float = clampf(0.25 + 0.9 * k, 0.0, 1.0) * over
	var front: Callable = S.get("front", Callable())
	var thick: float = S.get("thick", 1.0)
	var up: Dictionary = {}
	for b in B:
		for i in int(b[5]):
			up[Vector2i(int(b[0]) + i, b[1])] = b
	# (what is under them)
	for b in B:
		var y0: float = b[0] * W
		_flat(to(Vector2(b[2], y0)), to(Vector2(b[3], y0)), to(Vector2(b[3], y0 + W * int(b[5]))), to(Vector2(b[2], y0 + W * int(b[5]))), Color(DARK, minf(1.0, float(b[4]) * 3.0) * minf(1.0, over * 3.0)))
	for b in B:
		var j: int = b[0]
		var n: int = b[1]
		var ha: float = b[7]
		var hb: float = b[8]
		var m: float = b[4]
		var y0 := j * W
		var y1 := y0 + W * int(b[5])
		var gone: float = front.call(Vector2((float(b[2]) + float(b[3])) / 2.0, (y0 + y1) / 2.0)) if front.is_valid() else 1.0
		if gone < 0.0:
			continue
		# (just as it comes by it burns brightest)
		var fresh: float = exp(-gone * 7.0) if front.is_valid() else 0.0
		var g := clampf(glow * minf(1.0, m * 2.2) + fresh * 0.6, 0.0, 1.0)
		var flick := 0.8 + 0.2 * sin(_t * 23.0 + h(j, n, 11) * 6.3)
		if down:
			# (pressed in: the far edge of each shows what it hung on, and the joint above it opens and burns)
			var above = up.get(Vector2i(j - 1, n))
			var ta: float = minf(0.0, float(above[7])) if above != null else 0.0
			var tb: float = minf(0.0, float(above[8])) if above != null else 0.0
			var p0 := to(Vector2(b[2], y0))
			var p1 := to(Vector2(b[3], y0))
			_quad(p0 - Vector2(0, ta), p1 - Vector2(0, tb), p1 - Vector2(0, minf(hb, tb - 1.0)), p0 - Vector2(0, minf(ha, ta - 1.0)), Color(DARK), Color(DARK), deep, deep)
		var bright: float = clampf(1.0 + (0.01 * maxf(ha, hb) if not down else 0.03 * (ha + hb) / 2.0) + 0.05 * (h(j, n, 12) - 0.5) * minf(1.0, m * 3.0), 0.5, 1.15)
		if S.has("shade"):
			bright *= 1.0 - 0.7 * over * float((S["shade"] as Callable).call(Vector2((float(b[2]) + float(b[3])) / 2.0, (y0 + y1) / 2.0)))
		# (and what burns beneath lies on them)
		var on := Color.WHITE.lerp(Color(hot.r * 1.5, hot.g * 1.5, hot.b * 1.5), float(S.get("wash", 0.12)) * g)
		_board(j, n, b[5], b[2], b[3], ha, hb, Color(bright * on.r, bright * on.g, bright * on.b), clampf(m * 1.6, 0.0, 1.0))
		var q0 := to(Vector2(b[2], y1)) - Vector2(0, ha)
		var q1 := to(Vector2(b[3], y1)) - Vector2(0, hb)
		if down:
			# (the joints before it and at its end: lit from below, in pieces)
			var z0: float = 0.14 * h(j, n, 13)
			var z1: float = 1.0 - 0.3 * h(j, n, 14)
			var a := q0.lerp(q1, z0)
			var e := q0.lerp(q1, z1)
			_stroke(a, e, 1.0 + 2.6 * k * m, Color(rim, g * flick * 0.9))
			_stroke(a.lerp(e, 0.18), a.lerp(e, 0.8), 0.6 + 1.3 * k * m, Color(hot, g * flick))
		else:
			var f0 := to(Vector2(b[2], y1))
			var f1 := to(Vector2(b[3], y1))
			var e0 := to(Vector2(b[3], y0))
			var c0 := Color(DARK.lerp(deep, 0.35 * g), 1.0)
			var c1 := Color(DARK.lerp(hot, g * flick), 1.0)
			# (what one sees under a board that stands up: dark beneath it, light from below)
			if maxf(ha, hb) > 0.7:
				_quad(q0, q1, f1, f0, c0, c0, c1, c1)
				_quad(q1, e0 - Vector2(0, hb), e0, f1, c0, c0, c1, c1)
				# (its raw edge, broken; and the enemy's pink on it, gold at the last)
				var th := clampf(maxf(ha, hb) * 0.35, 0.8, 2.6)
				_quad(q0, q1, q1 + Vector2(0, th), q0 + Vector2(0, th), RAW[1], RAW[2], RAW[1], RAW[0])
				_quad(q1, e0 - Vector2(0, hb), e0 - Vector2(0, hb - th), q1 + Vector2(0, th), RAW[2], RAW[1], RAW[0], RAW[1])
				var r0 := q0 + Vector2(0, th)
				var r1 := q1 + Vector2(0, th)
				_stroke(r0.lerp(r1, 0.1 * h(j, n, 13)), r0.lerp(r1, 1.0 - 0.25 * h(j, n, 14)), 1.0 + 1.8 * k, Color(rim, g))
			else:
				_stroke(q0.lerp(q1, 0.2 * h(j, n, 13)), q0.lerp(q1, 1.0 - 0.35 * h(j, n, 14)), (1.4 + 2.0 * g) * thick, Color(rim, g))
				_stroke(q0.lerp(q1, 0.3 * h(j, n, 13)), q0.lerp(q1, 0.85 - 0.35 * h(j, n, 14)), (0.6 + 1.2 * g) * thick, Color(hot, g))
			# (splinters at the end that has come away)
			if maxf(ha, hb) > 4.0 and h(j, n, 15) > 0.35:
				var tip := q1 if hb > ha else q0
				var way := (q1 - q0).normalized() * (1.0 if hb > ha else -1.0)
				for i in 2:
					var o := tip + (e0 - f1) * (0.25 + 0.5 * i) * (1.0 if hb > ha else 1.0)
					_quad(o - Vector2(0, 1.5), o + way * (4.0 + 5.0 * h(j, n, 16 + i)) - Vector2(0, 1.0 + 3.0 * h(j, n, 18 + i)), o + way * 2.0 + Vector2(0, 1.0), o + Vector2(0, 1.5), RAW[2], RAW[2], RAW[1], RAW[1])
	# (and what comes up out of it, before all of them)
	for b in B:
		var j: int = b[0]
		var n: int = b[1]
		var m: float = b[4]
		var y1 := (j + int(b[5])) * W
		var gone: float = front.call(Vector2((float(b[2]) + float(b[3])) / 2.0, y1)) if front.is_valid() else 1.0
		if gone < 0.0:
			continue
		var fresh: float = exp(-gone * 7.0) if front.is_valid() else 0.0
		var q0 := to(Vector2(b[2], y1)) - Vector2(0, b[7])
		var q1 := to(Vector2(b[3], y1)) - Vector2(0, b[8])
		var g := clampf(glow * minf(1.0, m * 1.6) + fresh * 0.7, 0.0, 1.0)
		# (torn sheets of light standing in the joints)
		if h(j, n, 21) < float(S.get("sheets", 0.5)):
			var z := 0.1 + 0.5 * h(j, n, 22)
			var a := q0.lerp(q1, z)
			var e := q0.lerp(q1, minf(1.0, z + 0.25 + 0.3 * h(j, n, 23)))
			var tall: float = (6.0 + 20.0 * h(j, n, 24)) * (0.4 + 0.6 * k + 0.7 * fresh) * (0.85 + 0.15 * sin(_t * 17.0 + n + j * 2.0))
			var lean := Vector2(3.0 * (h(j, n, 25) - 0.5), 0)
			_quad(a, e, e - Vector2(0, tall * 0.7) + lean, a - Vector2(0, tall) + lean, Color(hot, 0.55 * g), Color(hot, 0.4 * g), Color(deep, 0.0), Color(deep, 0.0))
		# (nails jump out of its ends)
		if S.get("nails", false) and m > 0.25 and h(j, n, 31) > 0.35:
			var u := fposmod(_t * (2.2 + h(j, n, 32)) + h(j, n, 33), 1.0)
			var o: Vector2 = q0 if h(j, n, 34) > 0.5 else q1
			var p := o + Vector2(5.0 * (h(j, n, 35) - 0.5) * u * 3.0, -4.0 - 4.0 * u * (1.0 - u) * (7.0 + 13.0 * k) * over)
			var w := Vector2.from_angle(h(j, n, 36) * 6.3 + _t * 9.0 * (h(j, n, 37) - 0.5)) * 3.2
			_stroke(p - w, p + w, 3.4, Color(DARK, 0.9 * over), 2.4)
			_stroke(p - w, p + w, 1.6, Color(0.72, 0.74, 0.86, over), 0.7)
			_stroke(p - w - w.orthogonal() * 0.55, p - w + w.orthogonal() * 0.55, 1.7, Color(0.94, 0.95, 1.0, over))
		# (sand runs off it into the crack)
		if S.get("sand", false) and m > 0.12:
			for i in 3:
				var u := fposmod(_t * (1.3 + 0.8 * h(j, n, 41 + i)) + h(j, n, 44 + i), 1.0)
				var x := 0.1 + 0.8 * h(j, n, 47 + i)
				var p := q0.lerp(q1, x) + Vector2(8.0, -4.0) * (1.0 - u) * 0.8 if u < 0.6 else q0.lerp(q1, x) + Vector2(0, (u - 0.6) * 16.0)
				_dot(p, 1.7, 1.7 if u < 0.6 else 4.0, Color(0.76, 0.68, 0.76, (1.0 - u * 0.6) * over))
		# (dust, and scraps of old bandage, lift where it has come by)
		if S.get("scraps", false) and front.is_valid():
			var r := h(j, n, 51)
			var o := q0.lerp(q1, h(j, n, 52))
			if r < 0.5 and gone < 0.55:
				var u := gone / 0.55
				var w := 4.0 + 9.0 * u
				var p := o + Vector2(9.0 * (h(j, n, 53) - 0.5) * u, -13.0 * u - 2.0)
				_flat(p + Vector2(-w, 0), p + Vector2(-w * 0.2, -w * 0.55), p + Vector2(w, -w * 0.1), p + Vector2(w * 0.3, w * 0.45), Color(0.66, 0.6, 0.72, 0.34 * (1.0 - u)))
			if r > 0.62 and gone < 0.9:
				var u := gone / 0.9
				var p := o + Vector2(13.0 * sin(u * 5.0 + r * 20.0) * u, -8.0 - 34.0 * u * (1.4 - 0.4 * u))
				var a := r * 40.0 + u * 7.0
				var d := Vector2(cos(a), sin(a) * 0.7) * (4.0 + 4.0 * h(j, n, 54))
				var d2 := Vector2(cos(a + 1.1), sin(a + 1.1) * 0.7) * 5.0
				var c := Color(LINEN[1], clampf((1.0 - u) * 3.0, 0.0, 1.0))
				_stroke(p - d, p, 3.4, Color(LINEN[0], c.a), 3.0, c)
				_stroke(p, p + d2, 3.0, c, 2.2, Color(LINEN[0], c.a))
	if S.has("over_all"):
		(S["over_all"] as Callable).call(self, S, over)
