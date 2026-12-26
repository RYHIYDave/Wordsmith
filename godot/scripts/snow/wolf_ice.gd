## WHAT HAPPENS TO THE ICE OF THE MIST WOLF'S LAKE (snow/wolf_lake.gd), and what of it flies: act1/wolf_hunt.gd says when.
##   HIS CLAWS SCORE IT (`score`): four furrows behind him as he slides, each paw's own: in the snow a blue groove, its lower right lip lit; on bare ice white scratches. The wind fills them.
##   WHAT HE THROWS UP (`kick_up`, `burst`): chips of ice and torn tongues of powder, low, along the way he goes, gone in half a second; rags of mist as he bursts out of a bank.
##   HIS HOWL BREAKS THE FALL (`fall_cracks`, `fall_breaks`): white cracks run up it between the pieces that will come; they tear loose one after another, and the rock behind is bare
##     (assets/wolf_lake/broken.png). EACH PIECE (`Block`; ice.png) is as large as a cart: its shadow on the lake grows, stands still half a second, and it is there; the ice splits in a
##     star; and there it stands for ten to fifteen seconds: nobody walks through it, no shot goes through it. Then it falls in; or he goes through it.
##   THE WIND IS SEEN ONLY IN WHAT IT CARRIES: some grains of snow, and here and there a low skirt of drift that runs over the bare ice.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/wolf_lake/"
const WIND := Vector2(0.97, 0.235)

var lake
var mgr
var hero
var sheet: Texture2D
var blocks: Array = []
var _open: Array = [null, null, null, null]
var _score = null
var _broken: Sprite2D
var _gone := 0
var _later: Array = []
## How hard it blows, times what it blows all the fight long; and which way (screen): his end's (snow/wolf_end.gd).
var wind := 1.0
var wind_way := WIND


func lay_on(lake_, mgr_) -> void:
	name = "wolf_ice"
	lake = lake_
	mgr = mgr_
	hero = mgr.hero
	sheet = load(DIR + "ice.png")
	lake.flats.add_child(self)
	# (over the hall, under all that stands: the fall with the pieces gone)
	_broken = Sprite2D.new()
	_broken.texture = load(DIR + "broken.png")
	_broken.centered = false
	_broken.position = lake.mid + Vector2(lake.land["broken"][0], lake.land["broken"][1])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform int gone = 0;
void fragment() {
	vec4 q = texture(TEXTURE, UV);
	int of = int(q.g * 255.0 + 0.5);
	if (of == 0 || ((gone >> (of - 1)) & 1) == 0) { discard; }
	COLOR = vec4(texelFetch(tones, ivec2(int(q.r * 255.0 + 0.5) - 1, 0), 0).rgb, 1.0);
}"""
	m.set_shader_parameter("tones", lake.tones)
	_broken.material = m
	_broken.visible = false
	lake.hall.add_sibling(_broken)
	var g := Grains.new()
	g.ice = self
	lake.stands.add_child(g)
	var s := Skirt.new()
	s.ice = self
	add_child(s)


static func tone(l, stuff: String, i: int) -> Color:
	return Color(l.land["inks"][int(l.land["at"][stuff]) + i])


## (the pieces' picture, dot by dot)
var _dots: Image = null


func dots() -> Image:
	if _dots == null:
		_dots = sheet.get_image()
		if _dots.is_compressed():
			_dots.decompress()
	return _dots


## (how long since a block was heard to fall in)
var quiet_since := 9.0


func _process(dt: float) -> void:
	quiet_since += dt
	for i in range(_later.size() - 1, -1, -1):
		_later[i][0] -= dt
		if float(_later[i][0]) <= 0.0:
			var f: Callable = _later[i][1]
			_later.remove_at(i)
			f.call()
	for i in range(blocks.size() - 1, -1, -1):
		if not is_instance_valid(blocks[i]):
			blocks.remove_at(i)


func after(secs: float, f: Callable) -> void:
	_later.append([secs, f])


## A line of whole dots from `a` to `b`, `w` dots high (or wide, where it is steep).
static func line(n: CanvasItem, a: Vector2, b: Vector2, c: Color, w := 1) -> void:
	a = a.round()
	b = b.round()
	var dx := b.x - a.x
	var dy := b.y - a.y
	if absf(dx) >= absf(dy):
		var k := int(absf(dy)) + 1
		for i in k:
			var x0 := roundf(a.x + dx * i / k)
			var x1 := roundf(a.x + dx * (i + 1) / k)
			n.draw_rect(Rect2(minf(x0, x1), a.y + signf(dy) * i, maxf(1.0, absf(x1 - x0)), w), c)
	else:
		var k := int(absf(dx)) + 1
		for i in k:
			var y0 := roundf(a.y + dy * i / k)
			var y1 := roundf(a.y + dy * (i + 1) / k)
			n.draw_rect(Rect2(a.x + signf(dx) * i, minf(y0, y1), w, maxf(1.0, absf(y1 - y0))), c)


# --- what his claws score ---

## Paw `k` is on the ice at `p` (world) and goes with him.
func score(k: int, p: Vector2) -> void:
	if _score == null or not is_instance_valid(_score) or _score.closed:
		_score = Score.new()
		_score.ice = self
		add_child(_score)
		_open = [null, null, null, null]
	# (no furrow up a block of ice or a stone)
	if not free_floor(p):
		_open[k] = null
		return
	var s := Iso.to_screen(p.x, p.y).round()
	# (lifted and set down again between two pictures of him: another furrow)
	if _open[k] != null and not _score.all[_open[k]].is_empty() and (_score.all[_open[k]][-1][0] as Vector2).distance_to(s) > 30.0:
		_open[k] = null
	if _open[k] == null:
		_open[k] = _score.begin()
	_score.add(_open[k], s, lake.snowy(p))


func lifted(k: int) -> void:
	_open[k] = null


func free_floor(p: Vector2) -> bool:
	return mgr.map.walkable(floori(p.x), floori(p.y))


## The furrows of one slide.
class Score extends Node2D:
	var ice
	var all: Array = []
	var closed := false
	var t := 0.0
	var _since := 0.0
	var _step := 0
	const LASTS := 6.5

	func begin() -> int:
		all.append([])
		return all.size() - 1

	func add(i: int, s: Vector2, snow: bool) -> void:
		var L: Array = all[i]
		if not L.is_empty() and (L[-1][0] as Vector2).distance_to(s) < 3.0:
			return
		L.append([s, snow])
		_since = 0.0
		queue_redraw()

	func _process(dt: float) -> void:
		t += dt
		_since += dt
		if _since > 0.35:
			closed = true
		# (the wind fills them: thinner, then shorter, then gone)
		var step := clampi(floori((_since - LASTS * 0.45) / (LASTS * 0.14)), 0, 4)
		if step != _step:
			_step = step
			queue_redraw()
		if _since > LASTS:
			queue_free()

	func _draw() -> void:
		var I = ice.get_script()
		var L = ice.lake
		var deep: Color = I.tone(L, "snow", 0)
		var side: Color = I.tone(L, "snow", 1)
		var lip: Color = I.tone(L, "snow", 7)
		var soft: Color = I.tone(L, "snow", 6)
		var white: Color = I.tone(L, "fall", 8)
		var pale: Color = I.tone(L, "ice", 6)
		for q in all:
			# (the snow fills them from the end where he came from)
			for i in range(1 + floori(q.size() * [0.0, 0.0, 0.3, 0.55, 0.8][_step]), q.size()):
				var a: Vector2 = q[i - 1][0]
				var b: Vector2 = q[i][0]
				# (thin where it begins and where it runs out)
				var thick: bool = i > 1 and i < q.size() - 1 and _step < 2
				if q[i][1]:
					I.line(self, a + Vector2(0, -1), b + Vector2(0, -1), side, 3 if thick else 2)
					if thick:
						I.line(self, a, b, deep, 1)
					I.line(self, a + Vector2(1, 2 if thick else 1), b + Vector2(1, 2 if thick else 1), lip if _step == 0 else soft, 1)
				else:
					I.line(self, a, b, white, 1)
					if thick:
						I.line(self, a + Vector2(0, 1), b + Vector2(0, 1), pale, 1)
						if i % 3 == 0:
							I.line(self, a + Vector2(2, 3), b + Vector2(-3, 3), pale, 1)


## Four claws of one paw through it as his slash ends: from `a` to `b` (world).
func claw(a: Vector2, b: Vector2) -> void:
	var s := Score.new()
	s.ice = self
	add_child(s)
	var off := (b - a).normalized().orthogonal() * 0.17
	for k in 4:
		var i := s.begin()
		for j in 6:
			var p := a.lerp(b, j / 5.0 * (1.0 - 0.12 * absf(k - 1.5))) + off * (k - 1.5)
			if not free_floor(p):
				break
			s.add(i, Iso.to_screen(p.x, p.y).round(), lake.snowy(p))


var _swipe = null


## His paw, slashing, is over `p` (the floor, screen), `high` dots up; `begins`: a new swipe, that will end at `foot` (the floor, screen).
func swipe(p: Vector2, high: float, begins: bool, foot: Vector2, behind := false) -> void:
	if begins or _swipe == null or not is_instance_valid(_swipe):
		_swipe = Swipe.new()
		_swipe.ice = self
		_swipe.lives = 0.08 if behind else 0.17
		# (it stands among the rest where his paw comes down: before him, or behind him, as that is)
		_swipe.position = foot.round()
		lake.stands.add_child(_swipe)
	_swipe.add(p - Vector2(0, high) - _swipe.position)


## THE WAY HIS PAW TOOK THROUGH THE AIR as he slashes by: one sheet of his own mist that hangs on the paw, as broad as it is, and is torn behind it into tongues, one to a claw, none as
## long as the next; the edge that goes first is white, under it the night. It is where the paw was, and no sooner; a sixth of a second after it, it is gone, from its tail on.
class Swipe extends Node2D:
	var ice
	var pts: Array = []
	var t := 0.0
	# (seen from behind him, where the paw itself is hidden, it is gone with the paw)
	var lives := 0.17
	const ENDS := [0.84, 1.0, 0.68, 0.48]
	const INKS := [Color("#ffffff"), Color("#cfd9f6"), Color("#a7b4e4"), Color("#7c88c8")]
	const BROAD := 8.5

	func add(p: Vector2) -> void:
		pts.append([p, t])
		queue_redraw()

	func _process(dt: float) -> void:
		t += dt
		while not pts.is_empty() and t - float(pts[0][1]) > lives:
			pts.pop_front()
		queue_redraw()
		if pts.is_empty() and t > 0.05:
			queue_free()

	static func _torn(i: int, k: int) -> float:
		return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)

	func _draw() -> void:
		var n := pts.size()
		if n < 3:
			return
		var side: Array = []
		for i in n:
			var d: Vector2 = (pts[mini(n - 1, i + 3)][0] as Vector2) - (pts[maxi(0, i - 3)][0] as Vector2)
			side.append(d.normalized().orthogonal() if d.length() > 0.1 else Vector2(0, 1))
		for pass_ in 2:
			for k in 4:
				var was := []
				for i in n:
					var u := i / float(n - 1)
					# (its tail: so far back does this tongue reach, and there it is a point)
					var back := 1.0 - u
					if back > float(ENDS[k]):
						was = []
						continue
					var point := clampf((float(ENDS[k]) - back) / 0.34, 0.0, 1.0)
					var w := BROAD * (0.55 + 0.45 * pow(u, 0.7))
					var fray := (_torn(i / 2, k) - 0.5) * 5.0 * (1.0 - u)
					# (whole at the paw; behind it the tongues part, more and more)
					var c: Vector2 = (pts[i][0] as Vector2) + (side[i] as Vector2) * (w * (k - 1.5) * (0.8 + 0.5 * back) + fray)
					var h: float = w * 0.5 * point * lerpf(0.62, 1.12, smoothstep(0.45, 0.85, u)) * (1.0 - 0.4 * smoothstep(0.9, 1.0, u))
					var now := [c - (side[i] as Vector2) * h, c + (side[i] as Vector2) * h]
					if not was.is_empty():
						if pass_ == 0:
							_quad([was[0], now[0], now[1], was[1]].map(func(v): return v + Vector2(1, 2)), Color("#2b2d5e"))
						else:
							_quad([was[0], now[0], now[1], was[1]], INKS[k])
					was = now

	func _quad(q: Array, c: Color) -> void:
		draw_primitive(PackedVector2Array(q.map(func(v): return (v as Vector2).round())), PackedColorArray([c, c, c, c]), PackedVector2Array())


# --- what flies ---

## `n` chips and as many tongues of powder from `p`, along `way` (world); `high` over the floor there.
func kick_up(p: Vector2, way: Vector2, n: int, power: float, snow: bool, high := 0.0) -> void:
	var k := Kick.new()
	k.ice = self
	k.begin(way, n, power, snow)
	k.position = Iso.to_screen(p.x, p.y).round()
	k.over = high
	lake.stands.add_child(k)


class Kick extends Node2D:
	var ice
	var t := 0.0
	var bits: Array = []
	var tongues: Array = []
	var snow := true
	## (so high over the floor on which its place is)
	var over := 0.0
	const LONG := 0.55

	func begin(way: Vector2, n: int, power: float, on_snow: bool) -> void:
		snow = on_snow
		var s := Iso.to_screen(way.x, way.y).normalized()
		for i in n:
			var a := s.rotated(randf_range(-0.85, 0.85)) * randf_range(50.0, 190.0) * power
			bits.append([Vector2(randf_range(-14, 14), randf_range(-5, 5)), Vector2(a.x, a.y * 0.55), randf_range(1.0, 5.0), randf_range(60.0, 230.0) * power, randi_range(2, 5), randi() % 3])
		for i in mini(7, ceili(n * 0.5)):
			var a := s.rotated(randf_range(-0.7, 0.7))
			tongues.append([Vector2(randf_range(-16, 16), randf_range(-4, 5)), Vector2(a.x, a.y * 0.5) * randf_range(26.0, 62.0) * power, randf_range(8.0, 30.0) * power, randf_range(3.0, 7.0), randf_range(0.0, 0.08)])

	func _process(dt: float) -> void:
		t += dt
		for b in bits:
			b[0] += (b[1] as Vector2) * dt
			b[2] = maxf(0.0, float(b[2]) + float(b[3]) * dt)
			b[3] = float(b[3]) - 760.0 * dt
		queue_redraw()
		if t > LONG:
			queue_free()

	func _draw() -> void:
		draw_set_transform(Vector2(0, -over))
		var I = ice.get_script()
		var L = ice.lake
		var C: Array = [I.tone(L, "snow", 7), I.tone(L, "snow", 6), I.tone(L, "snow", 4)] if snow else [I.tone(L, "fall", 9), I.tone(L, "fall", 7), I.tone(L, "fall", 5)]
		# (tongues of powder, torn from the ice at their root as they go: pointed, their upper edge lit)
		for q in tongues:
			var u := (t - float(q[4])) / 0.34
			if u <= 0.0 or u >= 1.0:
				continue
			var reach := 1.0 - pow(1.0 - u, 2.0)
			var root := (q[0] as Vector2) + (q[1] as Vector2) * reach * 0.62 * u
			var tip := (q[0] as Vector2) + (q[1] as Vector2) * reach
			var high := float(q[2]) * sin(PI * minf(1.0, u * 0.8 + 0.12))
			var w := float(q[3]) * (1.0 - u * 0.75)
			var a := (root - Vector2(0, high * 0.15)).round()
			var b := (tip - Vector2(0, high)).round()
			var o := Vector2(0, w)
			var mid := (a.lerp(b, 0.42) - Vector2(0, high * 0.18)).round()
			_tri([a + o * 0.6, mid - o * 0.7, b, mid + o * 0.8], C[1])
			_tri([a + o * 0.6, mid + o * 0.15, b, mid + o * 0.9], C[2])
			I.line(self, mid - o * 0.7, b, C[0], 1)
		for b in bits:
			if float(b[2]) <= 0.0 and float(b[3]) < 0.0 and t > 0.2:
				continue
			var p := ((b[0] as Vector2) - Vector2(0, float(b[2]))).round()
			var r: int = b[4] if t < LONG * 0.7 else maxi(1, int(b[4]) - 2)
			draw_rect(Rect2(p, Vector2(r, maxi(1, r - 1))), C[1])
			draw_rect(Rect2(p, Vector2(maxi(1, r - 1), 1)), C[0])
			if r > 3:
				draw_rect(Rect2(p + Vector2(1, r - 1), Vector2(r - 1, 1)), C[2])

	func _tri(pts: Array, c: Color) -> void:
		var q := PackedVector2Array()
		for p in pts:
			var v: Vector2 = (p as Vector2).round()
			if q.is_empty() or q[-1] != v:
				q.append(v)
		if q.size() > 2 and not Geometry2D.triangulate_polygon(q).is_empty():
			draw_colored_polygon(q, c)


## He bursts out of the mist at `p`, along `way`: rags of it flung out before him and to both sides, each with its pale upper edge.
func burst(p: Vector2, way: Vector2) -> void:
	var b := Rags.new()
	b.ice = self
	var s := Iso.to_screen(way.x, way.y).normalized()
	for i in 13:
		var a := s.rotated(randf_range(-1.5, 1.5) * (0.4 + 0.6 * randf()))
		var big := randf()
		b.add(Vector2(randf_range(-38, 38), randf_range(-10, 10)), randf_range(8.0, 40.0), Vector2(a.x, a.y * 0.55) * lerpf(280.0, 110.0, big), randf_range(6.0, 46.0), lerpf(18.0, 50.0, big), lerpf(9.0, 24.0, big), randf_range(0.0, 0.05), randf_range(0.36, 0.60))
	b.position = Iso.to_screen(p.x, p.y).round()
	lake.stands.add_child(b)


## RAGS OF MIST that fly: long, bent, pointed at both ends, torn; pale above, darker below, the moon along their upper edge, and a deep line under them: so they are seen on the pale ice
## as on the dark rock.
class Rags extends Node2D:
	# (its underline, its shade, its lit half, its edge)
	const MIST := [Color("#5a66ab"), Color("#929ed6"), Color("#d3dcf8"), Color("#f6f9ff")]
	const THIN := [Color("#5a66ab"), Color("#a6b0de"), Color("#d3dcf8"), Color("#f6f9ff")]
	const HAIR := [Color("#0f0e22"), Color("#1c1d3e"), Color("#333a63"), Color("#7389a2")]
	var ice
	var t := 0.0
	var all: Array = []
	var drag := 2.2
	var keep := false

	## (from where, how high; its way on the screen a second, up a second; how long, how thick; after so long, for so long)
	## `hide`: not his mist, a rag of his own dark hair.
	func add(p: Vector2, high: float, v: Vector2, up: float, long: float, thick: float, late: float, lives: float, hide := false) -> void:
		all.append([p, high, v, up, long, thick, late, lives, randf() * 6.0, randf_range(-0.3, 0.3), hide])

	func _process(dt: float) -> void:
		t += dt
		for i in range(all.size() - 1, -1, -1):
			var q: Array = all[i]
			if t < float(q[6]):
				continue
			q[0] += (q[2] as Vector2) * dt
			q[1] = float(q[1]) + float(q[3]) * dt
			q[2] *= exp(-drag * dt)
			q[3] = float(q[3]) * exp(-drag * dt)
			if t > float(q[6]) + float(q[7]):
				all.remove_at(i)
		queue_redraw()
		if all.is_empty() and not keep:
			queue_free()

	func _draw() -> void:
		var I = ice.get_script()
		for q in all:
			var u := (t - float(q[6])) / float(q[7])
			if u <= 0.0:
				continue
			var v := (q[2] as Vector2) - Vector2(0, float(q[3]))
			var way := v.normalized() if v.length() > 1.0 else Vector2(1, 0)
			way = Vector2(way.x if absf(way.x) > 0.2 else 0.2, way.y * 0.7).normalized()
			var L := float(q[4]) * (0.5 + 0.7 * minf(1.0, u * 3.0)) * (1.0 - 0.45 * maxf(0.0, u - 0.5))
			var w := float(q[5]) * minf(1.0, u * 6.0 + 0.3) * pow(1.0 - u, 0.55)
			var c := (q[0] as Vector2) - Vector2(0, float(q[1]))
			var over_ := way.orthogonal()
			if over_.y > 0.0:
				over_ = -over_
			var top := PackedVector2Array()
			var low := PackedVector2Array()
			for j in 8:
				var k := j / 7.0
				var h := w * pow(sin(PI * pow(k, 0.75)), 0.9) * (0.75 + 0.35 * sin(float(q[8]) + k * 9.0))
				var p := c + way * L * (k - 0.5) + way.orthogonal() * (float(q[9]) * L * (k - 0.5) * (k - 0.5) * 3.0)
				top.append((p + over_ * h * 0.55).round())
				low.append((p - over_ * h * 0.6).round())
			var inks: Array = HAIR if q[10] else MIST if u < 0.6 else THIN
			for j in 7:
				_quad(top[j], top[j + 1], low[j + 1], low[j], inks[1])
				var m0 := top[j].lerp(low[j], 0.56).round()
				var m1 := top[j + 1].lerp(low[j + 1], 0.56).round()
				_quad(top[j], top[j + 1], m1, m0, inks[2])
				if j > 0 and j < 6 and low[j].distance_to(top[j]) > 5.0:
					I.line(self, low[j], low[j + 1], inks[0], 1)
			for j in range(1, 6):
				I.line(self, top[j], top[j + 1], inks[3], 1)

	func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
		draw_primitive(PackedVector2Array([a, b, c, d]), PackedColorArray([col, col, col, col]), PackedVector2Array())


## An empty heap of them, at `at_` (screen), to be added to.
func rags_at(at_: Vector2) -> Rags:
	var b := Rags.new()
	b.ice = self
	b.position = at_.round()
	b.z_index = 1
	lake.stands.add_child(b)
	return b


## HIS BREATH AS HE HOWLS stands in the cold over him: puff after puff out of his jaws, small and quick there, opening as they rise, torn at their edge, and gone. `at_`: between his jaws, on
## the screen; `s`: which way they point.
func breath(at_: Vector2, s: float) -> void:
	var b := Plume.new()
	for i in 34:
		b.all.append([0.055 * i, Vector2(s * randf_range(4.0, 40.0), -randf_range(92.0, 150.0) * (1.0 - 0.35 * i / 34.0)), randf_range(4.5, 9.0), randf() * 100.0, randf_range(0.85, 1.35)])
	b.position = at_.round()
	b.z_index = 1
	lake.stands.add_child(b)


class Plume extends Node2D:
	var t := 0.0
	var all: Array = []

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
		if t > float(all[-1][0]) + float(all[-1][4]):
			queue_free()

	func _draw() -> void:
		# (the oldest, uppermost, first)
		for q in all:
			var a: float = t - float(q[0])
			var u := a / float(q[4])
			if u <= 0.0 or u >= 1.0:
				continue
			var slow := (1.0 - exp(-1.7 * a)) / 1.7
			var p := (q[1] as Vector2) * slow + Vector2(7.0 * sin(float(q[3]) + a * 2.2) * u, 0)
			var r := float(q[2]) * (0.7 + 2.0 * minf(u, 0.65)) * (1.0 - 0.85 * smoothstep(0.62, 1.0, u))
			_puff(p.round(), r, float(q[3]))

	func _puff(p: Vector2, r: float, own: float) -> void:
		var pts := PackedVector2Array()
		var lit := PackedVector2Array()
		for i in 9:
			var w := i * TAU / 9.0
			var k := 0.68 + 0.5 * fposmod(sin(own * 12.9 + i * 78.2) * 43758.5, 1.0)
			pts.append((p + Vector2(cos(w) * r * 1.25, sin(w) * r) * k).round())
			lit.append((p + Vector2(cos(w) * r * 0.86, sin(w) * r * 0.62) * k + Vector2(-0.22, -0.26) * r).round())
		_poly(pts, Color("#9aa9d8"))
		_poly(lit, Color("#e4ebfb"))

	func _poly(pts: PackedVector2Array, c: Color) -> void:
		var q := PackedVector2Array()
		for p in pts:
			if q.is_empty() or q[-1] != p:
				q.append(p)
		if q.size() > 2 and q[0] == q[-1]:
			q.remove_at(q.size() - 1)
		if q.size() > 2 and not Geometry2D.triangulate_polygon(q).is_empty():
			draw_colored_polygon(q, c)


# --- the fall ---

## White cracks run up it from its foot, between the pieces that will come.
func fall_cracks(n: int) -> void:
	var c := Cracks.new()
	c.ice = self
	c.howl = 1 if n == 0 else 2
	_broken.add_sibling(c)


class Cracks extends Node2D:
	var ice
	var howl := 1
	var t := 0.0
	var all: Array = []
	const UP := 0.95

	func _ready() -> void:
		var L: Dictionary = ice.lake.land
		var seen := {}
		for i in L["chunks"].size():
			if int(L["ice"][i][6]) != howl:
				continue
			var P: Array = L["chunks"][i]
			for j in P.size():
				var a := Vector2(P[j][0], P[j][1])
				var b := Vector2(P[(j + 1) % P.size()][0], P[(j + 1) % P.size()][1])
				var key := "%d,%d" % [int(minf(a.x, b.x)) * 1000 + int(maxf(a.x, b.x)), int(minf(a.y, b.y)) * 1000 + int(maxf(a.y, b.y))]
				if seen.has(key):
					continue
				seen[key] = true
				if a.y < b.y:
					var q := a
					a = b
					b = q
				var k := maxi(2, int(a.distance_to(b) / 9.0))
				var pts: Array = []
				for e in k + 1:
					pts.append(ice.lake.mid + a.lerp(b, e / float(k)) + (Vector2(randf_range(-3.2, 3.2), randf_range(-2.0, 2.0)) if e > 0 and e < k else Vector2.ZERO))
				all.append(pts)

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
		if t > 4.5:
			queue_free()

	func _draw() -> void:
		var I = ice.get_script()
		var foot: float = ice.lake.mid.y - 290.0
		var high := 350.0 * (1.0 - pow(1.0 - clampf(t / UP, 0.0, 1.0), 1.7))
		var white: Color = I.tone(ice.lake, "fall", 9)
		var deep: Color = I.tone(ice.lake, "fall", 0)
		for pts in all:
			for e in range(1, pts.size()):
				var h: float = foot - (pts[e] as Vector2).y
				if h > high:
					break
				var near := high - h < 34.0 and t < UP + 0.2
				I.line(self, pts[e - 1] + Vector2(1, 1), pts[e] + Vector2(1, 1), deep, 2)
				I.line(self, pts[e - 1], pts[e], white, 3 if near else 2)
				if e % 3 == 1:
					var s := 1.0 if (e * 7) % 2 else -1.0
					I.line(self, pts[e], pts[e] + Vector2(s * (7 + e % 5), -6 + e % 4), white, 1)


## The fall breaks: `many` pieces of it come down on the lake one after another, `each` seconds apart: the first at him, and the fourth; the second and the third on the wolf's own way down
## to him: over them he comes (act1/wolf_hunt.gd _down); the rest where each stands apart from all and hides nobody. Each breaks out of that side of the fall on which it will lie: none
## goes across before him who stands there.
func fall_breaks(m, him, fight, n: int, many: int, each: float) -> void:
	var all: Array = []
	for i in lake.land["ice"].size():
		if int(lake.land["ice"][i][6]) == (1 if n == 0 else 2):
			all.append(i)
	all.shuffle()
	var kinds: Array = all.slice(0, many)
	# (from his second howl on what is gone is gone: the same ice again, if there is no more)
	while kinds.size() < mini(many, 4):
		kinds.append(all[randi() % all.size()])
	# (as the first of them strikes the lake shakes, and the firs shed their snow)
	after(1.2, func() -> void: lake.shakes())
	var steps: Array = [fight.ground.rock]
	for i in kinds.size():
		after(each * i, func() -> void:
			if not is_instance_valid(him) or not is_instance_valid(m) or m.dead:
				return
			# (the first at him, and the fourth: who has stepped out from under the one runs on)
			var at_him: bool = i == 0 or i == 3 and not block_near(him.world, 1.7, null)
			var p: Vector2 = him.world if at_him else _step(him, steps) if i in [1, 2] else Vector2.INF
			var step: bool = not at_him and p != Vector2.INF
			if step:
				steps.append(p)
			elif not at_him:
				p = _spot(him)
			var kind := _nearest_to(p, kinds)
			kinds.erase(kind)
			_gone |= 1 << kind
			_broken.visible = true
			_broken.material.set_shader_parameter("gone", _gone)
			if p == Vector2.INF:
				return
			var b := Block.new()
			b.ice = self
			b.kind = kind
			b.m = m
			b.fight = fight
			b.at_him = at_him
			b.step = step
			# (three of the five are heard: one great blow does not fall on the back of the next)
			b.heard = i in [0, 2, 3]
			b.world = p
			lake.stands.add_child(b)
			blocks.append(b))


## Where one more may stand: on the lake, clear of the others and of what stands there, as one sees them: a block is a hero and a half wide and high, and what stands behind it is not
## seen. To the hero's sides, or up the picture from him; never between him and us.
func _spot(him) -> Vector2:
	var best := Vector2.INF
	var worth := -INF
	var me := Iso.to_screen(him.world.x, him.world.y)
	for i in 60:
		var p: Vector2 = him.world + Vector2.from_angle(randf() * TAU) * randf_range(2.6, 6.4)
		if not has_room(p):
			continue
		var s := Iso.to_screen(p.x, p.y)
		var d := s - me
		if d.y > -10.0 and absf(d.x) < 120.0 or d.y > 78.0:
			continue
		var v := -0.10 * p.distance_to(lake.middle) - 0.25 * absf(d.length() - 175.0) / 60.0
		var shut := false
		for b in blocks:
			if is_instance_valid(b) and b.state != "goes":
				var o: Vector2 = Iso.to_screen(b.world.x, b.world.y) - s
				if absf(o.x) < 104.0 and absf(o.y) < 74.0:
					shut = true
				v -= maxf(0.0, 230.0 - o.length()) / 90.0
		if not shut and v > worth:
			worth = v
			best = p
	return best


## A place on the wolf's way down to him: one leap from the last of `steps` (the first is where he stands and howls), nearer to him. The first lies to the side, the side on which the hero is not;
## the second on the other: so his way goes to and fro, one sees him from the side, and the ice comes down where he is not. INF: there is none.
func _step(him, steps: Array) -> Vector2:
	var a: Vector2 = steps[-1]
	var first := steps.size() == 1
	var up := Iso.to_screen(steps[0].x, steps[0].y)
	var me := Iso.to_screen(him.world.x, him.world.y)
	var other: float = me.x - up.x if first else Iso.to_screen(a.x, a.y).x - up.x
	var best := Vector2.INF
	var worth := -INF
	for i in 160:
		var p: Vector2 = a + Vector2.from_angle(randf() * TAU) * randf_range(3.0, 5.6)
		var far: float = p.distance_to(him.world)
		var nearer: float = a.distance_to(him.world) - far
		if far < 3.0 or nearer < (0.6 if first else 0.3) or not has_room(p):
			continue
		var s := Iso.to_screen(p.x, p.y)
		var d := s - me
		if first and (absf(s.x - up.x) < 112.0 or s.y < up.y + 24.0) or d.y > -10.0 and absf(d.x) < 120.0 or d.y > 78.0:
			continue
		var v := minf(nearer, 3.6) - 0.5 * absf(p.distance_to(a) - 4.6) - maxf(0.0, 4.0 - far)
		if (s.x - up.x) * other < 0.0 and absf(s.x - up.x) > 40.0:
			v += 1.2 if first else 3.0
		var shut := false
		for b in blocks:
			if is_instance_valid(b) and b.state != "goes":
				var o: Vector2 = Iso.to_screen(b.world.x, b.world.y) - s
				if absf(o.x) < 104.0 and absf(o.y) < 74.0:
					shut = true
		if not shut and v > worth:
			worth = v
			best = p
	return best


## How high over its foot the top of a piece is on which he comes down: the middle one of its columns' upper ends, a hand to either side of its own middle.
func top_of(kind: int) -> float:
	if not _tops.has(kind):
		var c: Array = lake.land["ice"][kind]
		var ends := []
		for x in range(-26, 27, 2):
			for y in int(c[3]):
				if dots().get_pixel(int(c[0]) + int(c[4]) + x, int(c[1]) + y).r > 0.002:
					ends.append(float(c[5]) - y)
					break
		ends.sort()
		_tops[kind] = ends[ends.size() / 2] - 4.0 if not ends.is_empty() else 60.0
	return _tops[kind]


var _tops := {}


## Where a piece hung: the foot of its outline on the fall, on the picture.
func hung(kind: int) -> Vector2:
	var lo := -INF
	var x := 0.0
	var P: Array = lake.land["chunks"][kind]
	for q in P:
		lo = maxf(lo, float(q[1]))
		x += float(q[0]) / P.size()
	return lake.mid + Vector2(x, lo)


## Which of `kinds` hung nearest over `p`, on the same side of him who stands before the fall.
func _nearest_to(p: Vector2, kinds: Array) -> int:
	var best: int = kinds[0]
	var least := INF
	var x: float = Iso.to_screen(p.x, p.y).x - lake.mid.x if p != Vector2.INF else 0.0
	for k in kinds:
		var off: float = hung(k).x - lake.mid.x
		var far := absf(off - clampf(x, -180.0, 180.0)) + (150.0 if off * x < 0.0 and absf(off) > 20.0 else 0.0)
		if far < least:
			least = far
			best = k
	return best


func has_room(p: Vector2) -> bool:
	if not mgr.clear(p.x, p.y, 0.95, false):
		return false
	for q in lake.lees:
		if Vector2(q[0], q[1]).distance_to(p) < 2.2:
			return false
	return p.distance_to(lake.block) > 3.6


## Does another piece than `but` stand or come down within `r` of `p`?
func block_near(p: Vector2, r: float, but) -> bool:
	for b in blocks:
		if is_instance_valid(b) and b != but and b.state != "goes" and b.world.distance_to(p) < r:
			return true
	return false


## The piece that stands within `r` of `p`, or null.
func block_at(p: Vector2, r: float):
	for b in blocks:
		if is_instance_valid(b) and b.stands() and b.world.distance_to(p) < r:
			return b
	return null


## ONE PIECE OF THE FALL. Torn loose, over the lake in an arc, its shadow before it; there it stands.
class Block extends Node2D:
	var ice
	var kind := 0
	var m
	var fight
	var world := Vector2.ZERO
	var at_him := false
	## (on the wolf's way down)
	var step := false
	var heard := true
	var top := 60.0
	var t := 0.0
	var state := "comes"
	var stays := 12.0
	var pic: Sprite2D
	var shade: Shade
	var from := Vector2.ZERO
	var _tile := -1
	var _was := [0, 0]
	var _shook := 0.0
	const COMES := 1.2
	const STILL := 0.5
	const PAST_HIM := 132.0
	var _by := 0.0

	func _ready() -> void:
		var c: Array = ice.lake.land["ice"][kind]
		pic = Sprite2D.new()
		pic.texture = ice.sheet
		pic.centered = false
		pic.region_enabled = true
		pic.region_rect = Rect2(c[0], c[1], c[2], c[3])
		pic.offset = Vector2(-c[4], -c[5])
		pic.material = ice.lake.mat
		# (as it comes off it is behind him who stands before the fall; it goes over his head, and is before him from there on)
		ice.add_child(pic)
		top = ice.top_of(kind)
		stays = randf_range(10.5, 14.5)
		from = ice.hung(kind)
		shade = Shade.new()
		shade.ice = ice
		ice.add_child(shade)
		z_index = 3
		_place(0.0)

	func stands() -> bool:
		return state == "stands"

	## Will it stand in `secs` seconds (or does it already)?
	func stands_in(secs: float) -> bool:
		return state == "stands" or state == "comes" and t > COMES - secs

	## Does its picture cover the point `p` of the picture (its own outline, not the box round it)?
	func covers(p: Vector2) -> bool:
		var c: Array = ice.lake.land["ice"][kind]
		var q := p - position + Vector2(float(c[4]), float(c[5]))
		return q.x >= 0.0 and q.y >= 0.0 and q.x < float(c[2]) and q.y < float(c[3]) and ice.dots().get_pixel(int(c[0]) + int(q.x), int(c[1]) + int(q.y)).r > 0.002

	## (is more than half of the hero behind it)
	var hero_behind := false

	func _hides() -> bool:
		var h = ice.hero
		hero_behind = false
		if is_instance_valid(h) and h.position.y < position.y - 3.0:
			var n := 0
			for x in [-7.0, 0.0, 7.0]:
				for y in [14.0, 30.0, 46.0]:
					n += 1 if covers(h.position + Vector2(x, -y)) else 0
			hero_behind = n >= 5
		# (what he is about to leap through stands whole till he does, unless it hides more than half of him; the hero is seen through it all the same: snow/wolf_behind.gd)
		if not is_instance_valid(m) or m.dead or fight.now == "smash" and fight.ph == "pounce":
			return false
		var most := 5 if fight.now == "smash" and fight.ph == "crouch" else 3
		if hero_behind:
			return true
		if fight.gone() or m.position.y > position.y - 3.0 or m._sprite == null or not m._sprite.visible:
			return false
		var f := Iso.to_screen(m.face.x, m.face.y).normalized()
		var on := 0
		for k in [70.0, 42.0, 14.0, -18.0]:
			for y in [36.0, 58.0]:
				on += 1 if covers(m.position + f * k - Vector2(0, y + fight.lift_alive(m))) else 0
		return on >= most

	func _place(u: float) -> void:
		var to := Iso.to_screen(world.x, world.y)
		position = to.round()
		# (it leans out, and comes: over the lake in one arc, faster and faster down)
		var p := from.lerp(to, u)
		# (past him who stands before the fall, on the side on which it will lie: to that side it goes while it is still over his head, and it comes in only when it is lower than his feet)
		var he: Vector2 = Iso.to_screen(fight.ground.rock.x, fight.ground.rock.y)
		if _by == 0.0:
			_by = 1.0 if (to.x - he.x if absf(to.x - he.x) > 40.0 else from.x - he.x) >= 0.0 else -1.0
		var off := _by * (p.x - he.x)
		if off < PAST_HIM:
			p.x = he.x + _by * lerpf(off, PAST_HIM, smoothstep(0.0, 0.40, u) * (1.0 - smoothstep(0.66, 1.0, u)))
		var high := (240.0 * u + 60.0 * sin(PI * minf(1.0, u * 2.2))) * (1.0 - u * u) if u < 1.0 else 0.0
		if pic.get_parent() == ice and (u >= 0.6 or p.y > he.y + 4.0):
			ice.remove_child(pic)
			add_child(pic)
		pic.position = (p - Vector2(0, high)).round() if pic.get_parent() == ice else (p - to - Vector2(0, high)).round()

	func _process(dt: float) -> void:
		t += dt
		match state:
			"comes":
				var hero = ice.hero
				if t < COMES - STILL and at_him and is_instance_valid(hero) and hero.alive:
					var p: Vector2 = world.move_toward(hero.world, dt * 7.0)
					if ice.mgr.clear(p.x, p.y, 0.3, false) and not ice.block_near(p, 1.5, self):
						world = p
				var u := clampf(t / COMES, 0.0, 1.0)
				_place(u)
				shade.at(Iso.to_screen(world.x, world.y).round(), clampf(t / (COMES - STILL), 0.0, 1.0), clampf((t - COMES + STILL) / STILL, 0.0, 1.0))
				# (it tears loose; the cracks run, quicker and quicker, and end as it strikes: heard of the two that are meant for him)
				if at_him and t >= COMES - 0.5 and t - dt < COMES - 0.5:
					ice.lake.sound("wolfn_tears", -2.0, "wolfn_crust", -3.0)
				if t >= COMES:
					_strikes()
			"stands":
				# (whoever is behind it, the wolf or the hero, is not to be lost there: it thins)
				pic.modulate.a = move_toward(pic.modulate.a, 0.34 if _hides() else 1.0, dt * 4.0)
				_shook = maxf(0.0, _shook - dt)
				pic.position = Vector2(roundf(2.0 * sin(t * 70.0)) if _shook > 0.0 else 0.0, 0)
				if t > stays:
					_falls_in()
			"goes":
				if t > 0.9:
					queue_free()

	func _strikes() -> void:
		state = "stands"
		t = 0.0
		z_index = 0
		shade.queue_free()
		var hero = ice.hero
		if heard:
			ice.lake.sound("wolfn_strikes", 0.0, "wolfn_burst", -1.0, 0.72)
		hero.kick(9.0 if hero.world.distance_to(world) < 6.0 else 5.0)
		var s := Star.new()
		s.ice = ice
		s.position = position
		ice.add_child(s)
		var on: bool = ice.lake.snowy(world)
		for i in 5:
			var w := Vector2.from_angle(i * TAU / 5.0 + 0.4)
			ice.kick_up(world + w * 0.7, w, 7, 1.25, on and i % 2 == 0)
		if is_instance_valid(m) and hero.alive and not hero.untouched() and hero.world.distance_to(world) < 1.05:
			fight._blow(m, hero, 0.8, "howl")
			fight._count("ice", 1)
			hero.knock((hero.world - world).normalized() if hero.world.distance_to(world) > 0.05 else Vector2(1, 1).normalized(), 1.3)
		fight._count("ice", 0)
		_bar(true)

	## (nobody walks through it, no shot goes through it)
	func _bar(on: bool) -> void:
		var map = ice.mgr.map
		if on:
			var i: int = floori(world.y) * int(map.w) + floori(world.x)
			if map.walk[i] == 0:
				return
			var c := Vector2(floorf(world.x) + 0.5, floorf(world.y) + 0.5)
			# (not while the hero stands in it: he is put out of it first)
			if ice.hero.world.distance_to(c) < 0.95:
				var off: Vector2 = ice.hero.world - c
				ice.hero.world = c + (off.normalized() if off.length() > 0.05 else Vector2(0.7, 0.7)) * 1.05
				ice.hero._place()
			_tile = i
			_was = [map.walk[i], map.tiles[i]]
			map.walk[i] = 0
			map.tiles[i] = 2
		elif _tile >= 0:
			map.walk[_tile] = _was[0]
			map.tiles[_tile] = _was[1]
			_tile = -1

	func _exit_tree() -> void:
		_bar(false)
		if shade != null and is_instance_valid(shade):
			shade.queue_free()
		if is_instance_valid(pic) and pic.get_parent() != self:
			pic.queue_free()

	## He comes down on it, on his way: it gives, and holds.
	func trodden() -> void:
		_shook = 0.18
		stays = maxf(stays, t + 3.0)
		ice.kick_up(world + Vector2(0.15, 0.15), m.face, 7, 0.7, false, top)

	## His shoulder against it: it holds, and chips fly.
	func shaken() -> void:
		_shook = 0.35
		stays = minf(stays, t + 3.0)

	## He goes through it.
	func smashed(way: Vector2) -> void:
		if state != "stands":
			return
		_breaks(Iso.to_screen(way.x, way.y).normalized(), 1.0)
		ice.lake.sound("wolfn_smash", 0.0, "wolfn_burst", 0.0, 1.12)

	func _falls_in() -> void:
		_breaks(Vector2.ZERO, 0.35)
		# (of several that go together one is heard)
		if ice.quiet_since > 3.0:
			ice.quiet_since = 0.0
			ice.lake.sound("wolfn_falls_in", -5.0, "wolfn_slide", -2.0, 0.8)

	## Broken along its own cracks: the pieces of its picture, flung the way it was struck; or it only falls in on itself.
	func _breaks(way: Vector2, power: float) -> void:
		state = "goes"
		t = 0.0
		_bar(false)
		pic.visible = false
		var s := Shards.new()
		s.ice = ice
		s.begin(ice.lake.land["ice"][kind], way, power)
		s.position = position
		ice.lake.stands.add_child(s)
		for i in (4 if power > 0.6 else 2):
			ice.kick_up(world + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5)), Iso.to_world(way) if way != Vector2.ZERO else Vector2.from_angle(i * 2.4), 9, 0.7 + 0.7 * power, false)


## The shadow of what comes, on the lake: torn at its edge, growing; then it stands still.
class Shade extends Node2D:
	var ice
	var k := 0.0
	var still := 0.0
	var _pts: Array = []

	## (the lake gives under what comes: cracks that open in it from the middle outward, each its own way: [its points, how far along each lies])
	var _arms: Array = []

	func _init() -> void:
		for i in 26:
			_pts.append(1.0 + (0.16 if i % 2 else -0.10) * randf_range(0.4, 1.5))
		# (they do not all meet in one middle, and they fork: ice, not a star)
		for i in 3:
			var p := Vector2(randf_range(-46, -30), randf_range(-12, 12)).rotated(0.0) if i < 2 else Vector2(randf_range(-10, 14), -24)
			var way := randf_range(-0.35, 0.35) if i < 2 else randf_range(1.0, 2.1)
			var arm := [p.round()]
			for j in randi_range(6, 8):
				way = lerpf(way, 0.0 if i < 2 else PI / 2.0, 0.25) + randf_range(-0.75, 0.75)
				p += Vector2(cos(way), sin(way) * 0.5) * randf_range(9.0, 14.0)
				arm.append(p.round())
				if j > 0 and randf() < 0.45:
					var q := p
					var w := way + (1.0 if randf() < 0.5 else -1.0) * randf_range(0.7, 1.2)
					var fork := [p.round()]
					for e in randi_range(2, 3):
						w += randf_range(-0.4, 0.4)
						q += Vector2(cos(w), sin(w) * 0.5) * randf_range(7.0, 11.0)
						fork.append(q.round())
					_arms.append([fork, false])
			_arms.append([arm, true])

	func at(p: Vector2, k_: float, still_: float) -> void:
		position = p
		k = k_
		still = still_
		queue_redraw()

	func _draw() -> void:
		for q in [[1.0, 0.42], [0.72, 0.42]]:
			var pts := PackedVector2Array()
			var r: float = (14.0 + 44.0 * smoothstep(0.0, 1.0, k)) * float(q[0])
			for i in _pts.size():
				var a := i * TAU / _pts.size()
				pts.append(Vector2(cos(a) * r, sin(a) * r * 0.5) * float(_pts[(i * 3) % _pts.size()] if q[0] < 1.0 else _pts[i]))
			for i in pts.size():
				pts[i] = pts[i].round()
			if not Geometry2D.triangulate_polygon(pts).is_empty():
				draw_colored_polygon(pts, Color(0.05, 0.07, 0.20, float(q[1]) * (0.55 + 0.45 * k)))
		# (deep in the cracks it burns: pink, and gold at the very last)
		if k > 0.25:
			var I = ice.get_script()
			var far := clampf((k - 0.25) / 0.75, 0.0, 1.0)
			var hot := Color("#ff4f8a") if still < 0.6 else Color("#ffd060")
			for q in _arms:
				var arm: Array = q[0]
				var n: float = far * (arm.size() - 1)
				for j in range(1, arm.size()):
					if j - 1 >= n:
						break
					var a: Vector2 = arm[j - 1]
					var b: Vector2 = a.lerp(arm[j], clampf(n - (j - 1), 0.0, 1.0))
					I.line(self, a, b, Color("#0c0a26"), 3 if q[1] and j < 4 else 2)
					if still > 0.05 and (j + int(arm[0].x)) % 3 > 0 and q[1]:
						I.line(self, a.lerp(b, 0.2), a.lerp(b, 0.8), hot, 1)
		# (splinters fall into it, thicker and thicker: from what comes)
		if k > 0.3:
			var I = ice.get_script()
			for i in 5 + int(9.0 * still):
				var x := randf_range(-44.0, 44.0) * k
				var y := randf_range(-18.0, 18.0) * k
				var h := randf_range(4.0, 60.0)
				I.line(self, Vector2(x, y - h), Vector2(x, y - h - randf_range(3.0, 9.0)), I.tone(ice.lake, "fall", 8), 1)


## The ice split where it struck: cracks that run out from under it, each its own way and length, kinked, one side of each lit; plates between them that tilt.
class Star extends Node2D:
	var ice
	var t := 0.0
	var arms: Array = []
	var _step := 0

	func _ready() -> void:
		var a := randf() * TAU
		for i in 7:
			a += TAU / 7.0 * randf_range(0.65, 1.35)
			_arm(Vector2(cos(a) * 26.0, sin(a) * 13.0), a, randf_range(34.0, 104.0), 3)
		queue_redraw()

	func _arm(p: Vector2, a: float, long: float, w: int) -> void:
		var pts: Array = [p]
		var L := 0.0
		while L < long:
			var s := randf_range(9.0, 19.0)
			a += randf_range(-0.55, 0.55)
			p += Vector2(cos(a), sin(a) * 0.5) * s
			L += s
			pts.append(p.round())
			if w > 1 and randf() < 0.28:
				_arm(p, a + (0.9 if randf() < 0.5 else -0.9), long * 0.34, 1)
		arms.append([pts, w])

	func _process(dt: float) -> void:
		t += dt
		var s := 0 if t < 0.12 else 1 if t < 9.0 else 2 if t < 12.0 else 3
		if s != _step:
			_step = s
			queue_redraw()
		if t > 14.0:
			queue_free()

	func _draw() -> void:
		var I = ice.get_script()
		var L = ice.lake
		for q in arms:
			var pts: Array = q[0]
			# (runs out from the middle; and the snow fills it from its ends)
			var n: int = [maxi(2, pts.size() / 2), pts.size(), ceili(pts.size() * 0.66), ceili(pts.size() * 0.36)][_step] if int(q[1]) > 1 or _step < 2 else 0
			for i in range(1, n):
				var a: Vector2 = pts[i - 1]
				var b: Vector2 = pts[i]
				var on: bool = L.snowy(Iso.to_world(position + b))
				var w: int = maxi(1, int(q[1]) - (i - 1) * 2 / n - (1 if _step > 1 else 0))
				if on:
					I.line(self, a, b, I.tone(L, "snow", 0), w)
					I.line(self, a + Vector2(1, w), b + Vector2(1, w), I.tone(L, "snow", 7), 1)
				else:
					I.line(self, a + Vector2(1, w), b + Vector2(1, w), I.tone(L, "ice", 0), 1)
					I.line(self, a, b, I.tone(L, "fall", 8), w)


## The pieces of a piece.
class Shards extends Node2D:
	var ice
	var t := 0.0
	var all: Array = []
	const LONG := 0.85

	func begin(c: Array, way: Vector2, power: float) -> void:
		var w := float(c[2])
		var h := float(c[5])
		# (cut in crooked rows and columns)
		var R := 4
		var C := 3
		var P: Array = []
		for j in R + 1:
			var row: Array = []
			for i in C + 1:
				row.append(Vector2(w * (0.22 + 0.56 * i / C) + (randf_range(-9, 9) if i > 0 and i < C else 0.0), h * j / R + (randf_range(-10, 10) if j > 0 and j < R else 0.0)))
			P.append(row)
		var o := Vector2(c[4], c[5])
		for j in R:
			for i in C:
				var q := [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]
				var mid: Vector2 = (q[0] + q[1] + q[2] + q[3]) / 4.0
				var n := Polygon2D.new()
				n.texture = ice.sheet
				n.polygon = PackedVector2Array(q.map(func(v): return v - mid))
				n.uv = PackedVector2Array(q.map(func(v): return v + Vector2(c[0], c[1])))
				n.material = ice.lake.mat
				n.position = mid - o
				add_child(n)
				var up := (o.y - mid.y)
				var out_ := Vector2((mid.x - o.x) * 1.6, 0) * power + way * randf_range(110.0, 290.0) * power
				all.append([n, out_, up, randf_range(30.0, 210.0) * power, randf_range(-3.0, 3.0) * power, mid - o + Vector2(0, up)])

	func _process(dt: float) -> void:
		t += dt
		for q in all:
			var n: Polygon2D = q[0]
			q[5] += Vector2((q[1] as Vector2).x, (q[1] as Vector2).y * 0.55) * dt
			q[2] = float(q[2]) + float(q[3]) * dt
			q[3] = float(q[3]) - 900.0 * dt
			if float(q[2]) < 3.0:
				# (it lies; it slides a little on, and sinks into the snow)
				q[2] = 3.0
				q[3] = -float(q[3]) * 0.18 if float(q[3]) < -160.0 else 0.0
				q[1] *= exp(-7.0 * dt)
				q[4] *= exp(-9.0 * dt)
			n.position = ((q[5] as Vector2) - Vector2(0, float(q[2]))).round()
			n.rotation += float(q[4]) * dt
			var left := clampf((LONG - t) / 0.28, 0.0, 1.0)
			n.scale = Vector2.ONE * (0.45 + 0.55 * left) * (0.92 if t > 0.1 else 1.0)
			n.modulate.a = 1.0
			n.visible = left > 0.02
		if t > LONG:
			queue_free()


# --- the wind, in what it carries ---

## A few grains of snow.
class Grains extends Node2D:
	var ice
	var all: Array = []
	var gone := Vector2.ZERO
	var t := 0.0

	func _ready() -> void:
		z_index = 2
		for i in 90:
			all.append([randf(), randf(), randf_range(0.7, 1.4), randi_range(1, 2), randf() * 6.0])

	func _process(dt: float) -> void:
		t += dt
		gone += (ice.wind_way as Vector2) * 121.0 * ice.wind * dt
		if is_instance_valid(ice.hero):
			position = ice.hero.position.round()
		queue_redraw()

	func _draw() -> void:
		var I = ice.get_script()
		var c: Color = I.tone(ice.lake, "snow", 7)
		var box := Vector2(1500, 760)
		# (a few; in his end's wind many, and drawn out by it)
		var many := 22 if ice.wind < 1.5 else 90
		var long: Vector2 = (ice.wind_way as Vector2) * minf(16.0, 2.6 * (ice.wind - 1.0))
		for i in many:
			var q: Array = all[i]
			var x := fposmod(float(q[0]) * box.x + gone.x * float(q[2]) - position.x, box.x) - box.x / 2.0
			var y := fposmod(float(q[1]) * box.y + gone.y * float(q[2]) + 9.0 * sin(t * 1.3 + float(q[4])) - position.y, box.y) - box.y / 2.0
			if ice.wind > 1.5:
				I.line(self, Vector2(x, y), Vector2(x, y) + long * float(q[2]), c, int(q[3]))
			else:
				draw_rect(Rect2(Vector2(x, y).round(), Vector2(int(q[3]) + 1, int(q[3]))), c)


## A thin low skirt of drift that runs over the bare ice: dashes of powder close to the floor, all one way, in one torn front; three at most, and gone where the snow begins.
class Skirt extends Node2D:
	var ice
	var all: Array = []
	var t := 0.0
	var _next := 0.5

	func _process(dt: float) -> void:
		t += dt
		_next -= dt
		if _next <= 0.0 and all.size() < (3 if ice.wind < 1.5 else 8) and is_instance_valid(ice.hero):
			_next = randf_range(0.9, 2.0) / ice.wind
			for i in 14:
				var p: Vector2 = ice.hero.position + Vector2(randf_range(-560, 340), randf_range(-210, 230))
				if not ice.lake.snowy(Iso.to_world(p)) and _on(p):
					var q: Array = []
					for k in 26:
						q.append([Vector2(randf_range(-46, 0) - 30.0 * absf(k - 13.0) / 13.0, (k - 13.0) * 2.6 + randf_range(-2, 2)), randi_range(5, 22), randf()])
					all.append([p, q, 0.0, randf_range(1.5, 2.4)])
					break
		for i in range(all.size() - 1, -1, -1):
			all[i][2] = float(all[i][2]) + dt
			all[i][0] += (ice.wind_way as Vector2) * 128.0 * (0.5 + 0.5 * ice.wind) * dt
			if float(all[i][2]) > float(all[i][3]):
				all.remove_at(i)
		queue_redraw()

	func _on(p: Vector2) -> bool:
		var w := Iso.to_world(p)
		return ice.mgr.map.tile(floori(w.x), floori(w.y)) > 0

	func _draw() -> void:
		var I = ice.get_script()
		for q in all:
			var u := float(q[2]) / float(q[3])
			var k := minf(1.0, u * 5.0) * (1.0 - smoothstep(0.72, 1.0, u))
			for d in q[1]:
				if float(d[2]) > k:
					continue
				var p: Vector2 = ((q[0] as Vector2) + (d[0] as Vector2)).round()
				if ice.lake.snowy(Iso.to_world(p)) or not _on(p):
					continue
				var L: int = d[1]
				draw_rect(Rect2(p - Vector2(L, 0), Vector2(L, 1)), I.tone(ice.lake, "snow", 5))
				draw_rect(Rect2(p - Vector2(L * 0.35, 0), Vector2(maxf(2.0, L * 0.35), 1)), I.tone(ice.lake, "snow", 7))
