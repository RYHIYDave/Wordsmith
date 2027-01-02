## THE GOLEM IN THE ROCK, AND THE HOLE HE LEAVES. Both are the canyon's own wall: the numbers its rock is kept as (canyon.gd: which rock, how light,
## how high, how near a runnel) taken out of its blocks, changed where he is, and laid back over the same dots with the wall's own shader. So
## the beds run on over him and on inside the hole, and the sun, the rain and the runnels do to both what they do to the wall.
##   THE BULGE, while he is in it: the rock standing out over him, lit where it turns to the light, its shadow on the wall behind.
##   THE HOLE, from the moment he is off it: his shape, the wall's beds going on deeper in it, plum and brown; its lip lit toward the light, the
##     cut's far side lit; grit running down in it, rubble at its foot. None of it is ever over the floor.
## WHAT A PLACE MUST HAVE (a laying that deals him, a `wall` pack): within 5 tiles to either side of where he is dealt, on the far side of the way, 3.2 tiles (144 dots) of wall whose foot runs straight to within a quarter of a tile, bare rock (no trunk, no cut) from its foot to 2.3 tiles up, and floor to stand on before it. Where there is none, HE IS NOT DEALT.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const SHAPE := "res://assets/canyonfolk/canyon_hole.png"
## (canyon_hole.png: its foot's line; assets/canyon's numbers: src/art/canyon_slot.ts ROW)
const FOOT := 166
const FLOOR := 8
const CUT := 9
const ROW_STEP := 20
const TONE := 21.0
const Z := 26.0
const LOOK := 256
## (how far the hole goes in, picture dots down the wall; how far the bulge stands out)
const DEEP := 24
const OUT := 13.0

var desert
## what was found: {} while it is being looked for; {"no": true} if no wall here will do
var place := {}
var _bulge: Sprite2D
var _hole: Sprite2D
var _job := -1
var _made := {}
var _in: PackedByteArray
var _w := 0
var _h := 0
var _from := Vector2i.ZERO
var _near := Vector2.ZERO
var _shape: PackedByteArray
var _sw := 0
var _sh := 0
var _t := 0.0
var _open := -1.0


## Begin to look for a wall by `at` (tiles), off the game's thread.
func seek(D, at: Vector2) -> void:
	desert = D
	var size := int(D.land["block"])
	_near = Iso.to_screen(at.x, at.y)
	_from = Vector2i(_near) - Vector2i(LOOK + 180, 330)
	_w = (LOOK + 180) * 2
	_h = 560
	var all := Image.create(_w, _h, false, Image.FORMAT_RGBA8)
	for by in range(floori(float(_from.y) / size), floori(float(_from.y + _h) / size) + 1):
		for bx in range(floori(float(_from.x) / size), floori(float(_from.x + _w) / size) + 1):
			var path := "%sg_%d_%d.png" % [D.DIR, bx, by]
			if not ResourceLoader.exists(path):
				continue
			var im: Image = (load(path) as Texture2D).get_image()
			if im.is_compressed():
				im.decompress()
			im.convert(Image.FORMAT_RGBA8)
			all.blit_rect(im, Rect2i(0, 0, size, size), Vector2i(bx, by) * size - _from)
	_in = all.get_data()
	var s: Image = (load(SHAPE) as Texture2D).get_image()
	s.convert(Image.FORMAT_RGBA8)
	_shape = s.get_data()
	_sw = s.get_width()
	_sh = s.get_height()
	_job = WorkerThreadPool.add_task(_look)


func _row(x: int, y: int) -> int:
	return _row_of(_in[(y * _w + x) * 4])


## (what is over the row's own number: which step of the bed it is counted from, canyon.gd `bed`)
static func _row_of(r: int) -> int:
	return (r + 1) / ROW_STEP


## The wall's foot in a column: its lowest dot of standing rock, above the floor.
func _foot(x: int) -> int:
	var y := _h - 1
	while y > 0 and _row(x, y) != FLOOR:
		y -= 2
	while y > 0 and _row(x, y) >= FLOOR:
		y -= 1
	return y


## The nearest stretch of wall that will do: where its middle is, and its foot's height and slope there.
func _look() -> void:
	var feet := {}
	for step in range(0, LOOK / 8):
		for side in ([1, -1] if step > 0 else [1]):
			var cx: int = LOOK + 180 + side * step * 8
			var xs := []
			for u in range(-72, 73, 8):
				if not feet.has(cx + u):
					feet[cx + u] = _foot(cx + u)
				xs.append([u, feet[cx + u]])
			var sy := 0.0
			var suy := 0.0
			var suu := 0.0
			for q in xs:
				sy += q[1]
				suy += q[0] * q[1]
				suu += q[0] * q[0]
			var b := sy / xs.size()
			var a := suy / suu
			if xs.any(func(q): return absf(q[1] - (b + a * q[0])) > 8.0) or b < 190.0 or absf(a) > 0.42:
				continue
			if _bare(cx, a, b):
				_made = {"x": cx, "a": a, "b": b}
				_make(cx, a, b)
				return
	_made = {"no": true}


func _bare(cx: int, a: float, b: float) -> bool:
	for v in range(18, FOOT - 14, 5):
		for u in range(14, _sw - 14, 5):
			if _shape[(v * _sw + u) * 4 + 1] == 0:
				continue
			var x := cx + u - _sw / 2
			var y := roundi(b + a * (x - cx)) + v - FOOT
			if _row(x, y) >= FLOOR:
				return false
	return _in[((roundi(b) - 118) * _w + cx) * 4 + 2] / Z > 2.2


func _s(u: int, v: int, c: int) -> int:
	return _shape[(v * _sw + u) * 4 + c] if u >= 0 and v >= 0 and u < _sw and v < _sh else 0


## The two pictures: the wall's own numbers all through, but for what he does to them.
func _make(cx: int, a: float, b: float) -> void:
	var M := 16
	var W := _sw + M * 2
	var up := ceili(absf(a) * W * 0.5) + 6
	var H := _sh + up * 2 + M
	var at := Vector2i(cx - W / 2, roundi(b) - FOOT - up)
	at.y = clampi(at.y, 0, _h - H - DEEP - 2)
	var bulge := PackedByteArray()
	var hole := PackedByteArray()
	bulge.resize(W * H * 4)
	hole.resize(W * H * 4)
	for j in H:
		for i in W:
			var x := at.x + i
			var y := at.y + j
			var o := (y * _w + x) * 4
			var n := (j * W + i) * 4
			var r0 := _in[o]
			var t0 := _in[o + 1]
			for c in 4:
				bulge[n + c] = _in[o + c]
				hole[n + c] = _in[o + c]
			var u := i - M
			var v := y - roundi(b + a * (x - cx)) + FOOT
			var row := _row_of(r0)
			var tone := t0 / TONE
			if row == FLOOR:
				# (the bulge's shadow on the floor at its foot)
				if _s(u - 10, v - 15, 1) > 25:
					bulge[n + 1] = roundi(clampf(tone - 1.2, 0.0, 11.0) * TONE)
				continue
			if row > FLOOR:
				continue
			# THE BULGE
			var h := _s(u, v, 1) / 255.0
			if h > 0.0:
				var q := ((y + roundi(h * OUT)) * _w + x - roundi(h * 4.0)) * 4
				var r2 := _in[q]
				var t2 := _in[q + 1] / TONE
				if _row_of(r2) >= FLOOR:
					r2 = r0
					t2 = tone
				var gx := (_s(u + 3, v, 1) - _s(u - 3, v, 1)) / 255.0
				var gy := (_s(u, v + 3, 1) - _s(u, v - 3, 1)) / 255.0
				bulge[n] = r2
				bulge[n + 1] = roundi(clampf(t2 + gx * 5.5 + gy * 3.2 + h * 0.5, 0.0, 11.0) * TONE)
			elif _s(u - 13, v - 9, 1) > 25:
				bulge[n + 1] = roundi(clampf(tone - 2.0, 0.0, 11.0) * TONE)
			# THE HOLE
			if _s(u, v, 0) > 127:
				var q := ((y + DEEP) * _w + x - 6) * 4
				var r2 := _row_of(_in[q])
				var t2 := _in[q + 1] / TONE
				var is_back := r2 < FLOOR
				var t := 3.4
				if is_back:
					t = 1.5 + 0.62 * t2 + (1.0 if r2 % 2 == 1 else 0.0)
				if _s(u + 9, v, 0) < 128:
					# (the thickness of the wall, on the side that faces the light)
					t = 3.6 + 0.62 * tone
					is_back = true
				elif is_back and (_s(u - 9, v, 0) < 128 or _s(u - 3, v - 12, 0) < 128):
					t -= 1.5
				hole[n] = (CUT if is_back else FLOOR) * ROW_STEP + r0 - row * ROW_STEP
				hole[n + 1] = roundi(clampf(t, 0.0, 11.0) * TONE)
				# (no runnel in it)
				hole[n + 3] = 8
			elif _s(u + 3, v, 0) > 127 or _s(u + 1, v + 3, 0) > 127 or _s(u + 3, v + 3, 0) > 127:
				hole[n + 1] = roundi(clampf(tone + 2.6, 0.0, 11.0) * TONE)
			elif _s(u - 3, v, 0) > 127:
				hole[n + 1] = roundi(clampf(tone - 1.6, 0.0, 11.0) * TONE)
	_made["at"] = at + _from
	_made["bulge"] = Image.create_from_data(W, H, false, Image.FORMAT_RGBA8, bulge)
	_made["hole"] = Image.create_from_data(W, H, false, Image.FORMAT_RGBA8, hole)


## The floor just before the hole's foot, tiles: where he comes to stand.
func before(far := 16.0) -> Vector2:
	var p := Vector2(_from) + Vector2(place["x"], place["b"] + far)
	return Vector2(p.x / 64.0 + p.y / 32.0, p.y / 32.0 - p.x / 64.0)


func _pic(im: Image) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(im)
	s.position = Vector2(_made["at"])
	s.material = desert._ground_mat
	add_child(s)
	return s


## He is off it.
func open() -> void:
	if _open >= 0.0 or place.is_empty() or place.has("no"):
		return
	_open = 0.0
	_bulge.visible = false
	_hole.visible = true


func _process(dt: float) -> void:
	_t += dt
	if _job >= 0:
		if not WorkerThreadPool.is_task_completed(_job):
			return
		WorkerThreadPool.wait_for_task_completion(_job)
		_job = -1
		_in = PackedByteArray()
		_shape = PackedByteArray()
		place = _made
		if place.has("no"):
			return
		_bulge = _pic(_made["bulge"])
		_hole = _pic(_made["hole"])
		_hole.visible = false
		var L := Loose.new()
		L.of = self
		add_child(L)
		_made.erase("bulge")
		_made.erase("hole")
	if _bulge != null and desert != null and is_instance_valid(desert) and _bulge.material != desert._ground_mat:
		# (the plain rock, for a phone that cannot keep up: canyon.gd)
		_bulge.material = desert._ground_mat
		_hole.material = desert._ground_mat
	if _open >= 0.0:
		_open += dt


func _exit_tree() -> void:
	if _job >= 0:
		WorkerThreadPool.wait_for_task_completion(_job)
		_job = -1


static func _rnd(i: int, a: int) -> float:
	return fposmod(sin(i * 127.1 + a * 311.7) * 43758.5453, 1.0)


## What runs and lies at it, over the pictures (a child of its own, for a node draws itself before its children).
class Loose extends Node2D:
	var of
	func _process(_dt: float) -> void:
		visible = of._open >= 0.0
		queue_redraw()
	func _draw() -> void:
		of._loose(self)


const STONE: Array[Color] = [Color("#2a1b34"), Color("#5a3440"), Color("#8a4a48"), Color("#b8694e"), Color("#dc9a68")]
func _loose(c: CanvasItem) -> void:
	if _open < 0.0 or place.has("no") or place.is_empty():
		return
	var foot := Vector2(_from) + Vector2(place["x"], place["b"])
	var a: float = place["a"]
	# RUBBLE along its foot, fallen in the first half second
	for i in 26:
		var u := (_rnd(i, 1) - 0.5) * 190.0
		var big := 3.0 + _rnd(i, 2) ** 3.0 * 13.0
		var s := clampf((_open - _rnd(i, 3) * 0.35) / 0.22, 0.0, 1.0)
		if s <= 0.0:
			continue
		var o := (foot + Vector2(u, a * u + 3.0 + _rnd(i, 4) * 9.0 - (1.0 - s * s) * 60.0)).round()
		var h := big * 0.8
		var C := STONE[1 + int(_rnd(i, 5) * 2.9)]
		c.draw_colored_polygon(PackedVector2Array([o + Vector2(-big, 1), o + Vector2(-big * 0.7, -h * 0.8), o + Vector2(big * 0.1, -h), o + Vector2(big, -h * 0.4), o + Vector2(big * 0.8, 2)]), C)
		c.draw_colored_polygon(PackedVector2Array([o + Vector2(-big * 0.7, -h * 0.8), o + Vector2(big * 0.1, -h), o + Vector2(big, -h * 0.4), o + Vector2(0, -h * 0.45)]), C.lerp(STONE[4], 0.28))
		c.draw_line(o + Vector2(-big, 2), o + Vector2(big * 0.8, 3), STONE[0], 2.0)
	# GRIT running down in it: much at first, then a thread or two for good
	var many := int(lerpf(46.0, 9.0, clampf(_open / 6.0, 0.0, 1.0)))
	for i in many:
		var u := (_rnd(i, 6) - 0.5) * 116.0
		var age := fposmod(_t * (0.7 + _rnd(i, 7) * 0.5) + _rnd(i, 8), 1.0)
		var top := -108.0 + absf(u) * 0.5
		var y := lerpf(top, 2.0, age * age)
		c.draw_rect(Rect2((foot + Vector2(u, a * u + y)).round(), Vector2(2, 3 + roundi(age * 5.0))), Color(STONE[4] if i % 3 else Color("#f0c890"), 0.85))
	# (and the small cones of it on the floor)
	for i in 5:
		var u := (_rnd(i, 9) - 0.5) * 110.0
		var w := 5.0 + 9.0 * minf(1.0, _open / 5.0) * _rnd(i, 10)
		var o := (foot + Vector2(u, a * u + 6.0)).round()
		c.draw_colored_polygon(PackedVector2Array([o + Vector2(-w, 2), o + Vector2(0, -w * 0.5), o + Vector2(w, 2), o + Vector2(0, 4)]), Color("#a06c58"))
