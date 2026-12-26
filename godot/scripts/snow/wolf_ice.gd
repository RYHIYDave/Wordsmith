## WHAT HAPPENS TO THE ICE OF THE MIST WOLF'S LAKE (snow/wolf_lake.gd), and what of it flies: act1/wolf_hunt.gd says when.
##   HIS CLAWS SCORE IT (`score`): four furrows behind him as he slides, each paw's own: a dark groove, a point at both its ends, its near lip lit. The wind fills them. Where he slashes by,
##     four grooves are torn in it close together (`claw`), and ice flies out of them.
##   WHAT HE THROWS UP (`kick_up`, `burst`): chips of ice and torn tongues of powder, low, along the way he goes, gone in half a second; rags of mist as he bursts out of a bank.
##   A CRACK is a dark slit, broad where the blow fell, a hair at its end, one lip of it lit: painted (src/art/wolf_cracks.ts; cracks.png), and let run along its own length (CRACK).
##   HIS HOWL BREAKS THE FALL (`fall_cracks`, `fall_breaks`): cracks burst out of it behind his muzzle and run between the pieces that will come; they tear loose one after another, and the rock behind is bare
##     (assets/wolf_lake/broken.png). EACH PIECE (`Block`; ice.png) is as large as a cart: it breaks off, tips out and drops, faster and faster; its shadow gathers on the lake, stands still half a
##     second, and it goes INTO the ice, too deep, and comes up again. What it does to the lake (`Foot`; foot.png): dark water wells up round it, the lake's own ice is pushed up in plates, its long
##     shade falls to the lower right, cracks run out from under it. There it stands for ten to fifteen seconds: nobody walks through it, no shot goes through it. Then it falls in; or he goes
##     through it; and its hole stays, with its plates and its rim.
##   THE WIND IS SEEN ONLY IN WHAT IT CARRIES: some grains of snow, and here and there a low skirt of drift that runs over the bare ice.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/wolf_lake/"
const WIND := Vector2(0.97, 0.235)
const CRACK := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float run = 1.0;
uniform float shut = 0.0;
uniform int gone = 0;
uniform int white = 0;
uniform vec3 shade = vec3(0.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 q = texture(TEXTURE, UV);
	int i = int(q.r * 255.0 + 0.5) - 1, by = int(q.b * 255.0 + 0.5), a = by & 15, b = by >> 4;
	if (i < 0 || q.g > run || q.g > 1.0 - shut) discard;
	// (what ran beside a piece that has come down went with it)
	if (a > 0 && ((gone >> (a - 1)) & 1) == 1 || b > 0 && ((gone >> (b - 1)) & 1) == 1) discard;
	// (where it runs just now the ice is white)
	vec3 c = texelFetch(tones, ivec2(run < 1.0 && q.g > run - 0.07 ? white : i, 0), 0).rgb;
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	COLOR = vec4(c, 1.0);
}"""

## A PIECE: its own ink; what of it is under the water is not seen, by how far it hangs over the place where it stands (`lift`, dots; below 0 it is in deeper).
const PIECE := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform vec3 shade = vec3(0.0);
uniform float lift = 0.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = texture(TEXTURE, UV).rg;
	int d = int(q.r * 255.0 + 0.5) - 1;
	if (d < 0 || floor(q.g * 255.0 + 0.5) - 128.0 + lift < 0.0) discard;
	vec3 c = texelFetch(tones, ivec2(d, 0), 0).rgb;
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	COLOR = vec4(c, COLOR.a);
}"""
## WHAT IT HAS DONE TO THE LAKE: each dot of it has its moment.
const FOOT := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform vec3 shade = vec3(0.0);
uniform float run = 1.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = texture(TEXTURE, UV).rg;
	int d = int(q.r * 255.0 + 0.5) - 1;
	if (d < 0 || q.g > run) discard;
	vec3 c = texelFetch(tones, ivec2(d, 0), 0).rgb;
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	COLOR = vec4(c, 1.0);
}"""
## What makes the ice darker there: its long shade, soaked snow (src/art/wolf_ice_foot.ts FAR, NEAR, SOAKED, BOTH). `cast`: is there anything left that throws a shade.
const DARKER := """shader_type canvas_item;
render_mode unshaded, blend_mul;
uniform float run = 1.0;
uniform bool cast = true;
void fragment() {
	vec2 q = texture(TEXTURE, UV).rg;
	int k = int(q.r * 255.0 + 0.5) - 1;
	if (k < 0 || q.g > run || (!cast && k < 2)) discard;
	COLOR = vec4(k == 2 || !cast ? vec3(0.72, 0.76, 0.87) : k == 0 ? vec3(0.60, 0.64, 0.79) : vec3(0.46, 0.50, 0.66), 1.0);
}"""
static var _shaders := {}


static func shader_of(code: String) -> Shader:
	if not _shaders.has(code):
		_shaders[code] = Shader.new()
		_shaders[code].code = code
	return _shaders[code]


var lake
var mgr
var hero
var sheet: Texture2D
var feet_pic: Texture2D
## What the pieces have done to the lake (`Foot`), the oldest first; so many of them stay.
var feet: Array = []
const FEET := 11
## The cracks (red which ink, green how far along the crack a dot is, blue which pieces of the fall it goes with, two of them), and what lets them run and closes them.
var cracks: Texture2D
var crack_run: Shader
var _last_star := -1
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
	feet_pic = load(DIR + "foot.png")
	cracks = load(DIR + "cracks.png")
	crack_run = Shader.new()
	crack_run.code = CRACK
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
uniform vec3 shade = vec3(0.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 q = texture(TEXTURE, UV);
	int of = int(q.g * 255.0 + 0.5);
	if (of == 0 || ((gone >> (of - 1)) & 1) == 0) { discard; }
	vec3 c = texelFetch(tones, ivec2(int(q.r * 255.0 + 0.5) - 1, 0), 0).rgb;
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	COLOR = vec4(c, 1.0);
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
	_broken.material.set_shader_parameter("shade", lake.shade)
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
		# (no white lines shine on while the moon is gone)
		if not all.is_empty() and not all[0].is_empty():
			modulate = ice.lake.dark(all[0][all[0].size() >> 1][0])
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
		var deep := [I.tone(L, "ice", 0), I.tone(L, "snow", 0)]
		var wall := [I.tone(L, "fall", 3), I.tone(L, "snow", 2)]
		var lip: Color = I.tone(L, "snow", 7 if _step == 0 else 6)
		for q in all:
			# (the snow fills them from the end where he came from)
			var from := floori(q.size() * [0.0, 0.0, 0.3, 0.55, 0.8][_step])
			var n: int = q.size() - 1 - from
			for i in range(from + 1, q.size()):
				var a: Vector2 = q[i - 1][0]
				var b: Vector2 = q[i][0]
				# (a groove as broad as a paw's claws, a point where it begins and where it runs out; lying flat, as the lake lies)
				var u := (i - from - 0.5) / maxf(1.0, n)
				var w := (8.0 if _step < 2 else 5.0) * minf(1.0, minf(u * n / 3.0, (1.0 - u) * n / 2.0) + 0.25)
				var d := (b - a).abs()
				var k := maxi(1, roundi(w * lerpf(0.55, 1.0, clampf(d.y / maxf(1.0, d.x + d.y), 0.0, 1.0))))
				var o := Vector2(0, -(k >> 1)) if d.x >= d.y else Vector2(-(k >> 1), 0)
				var on := 1 if q[i][1] else 0
				I.line(self, a + o, b + o, deep[on], k)
				if k > 2:
					I.line(self, a + o, b + o, wall[on], 1)
				I.line(self, a + o + (Vector2(1, k) if d.x >= d.y else Vector2(k, 1)), b + o + (Vector2(1, k) if d.x >= d.y else Vector2(k, 1)), lip, 1)


## FOUR GROOVES HIS CLAWS TEAR IN THE ICE as his slash ends: he is at `p` as the paw comes down and runs on along `face`; `side`: which paw (1 his left). Ice flies out of them the way they go.
func claw(p: Vector2, face: Vector2, side: float) -> void:
	var beside: Vector2 = face.rotated(-PI / 2.0) * signf(side)
	var at: Vector2 = p + face * float(TORN[0]) + beside * float(TORN[1])
	if not free_floor(at):
		return
	var s := Iso.to_screen(face.x, face.y)
	var c := Cracks.new()
	c.ice = self
	c.n = STARS + 2 + 2 * posmod(roundi(Vector2(s.x, s.y * 2.0).angle() / TAU * WAYS), WAYS) + (0 if side > 0.0 else 1)
	c.runs = 0.07
	c.stays = 3.4
	c.fills = 2.2
	c.position = Iso.to_screen(at.x, at.y).round()
	add_child(c)
	var way: Vector2 = (face * 0.5 - beside).normalized()
	kick_up(at + beside * 0.2, way, 9, 1.15, lake.snowy(at))
	kick_up(at - beside * 0.75, way, 8, 1.35, false, 0.0, 8)


## THE CUTS OF HIS PAW THROUGH THE AIR as he slashes by: `way` is the whole of its way (screen), which it takes in `takes` seconds; `foot` where it comes down (the floor, screen).
func swipe(way: Array, takes: float, foot: Vector2, behind := false) -> void:
	var s := Swipe.new()
	s.takes = takes
	s.lives = 0.05 if behind else 0.11
	# (it stands among the rest where his paw comes down: before him, or behind him, as that is)
	s.position = foot.round()
	s.way = way.map(func(q): return (q as Vector2) - s.position)
	lake.stands.add_child(s)


## Four of them, broad, close together, bowed as the paw's way is; each thick in its middle and a point at both ends, the two in the middle longer. They are where the paw has been, and no
## sooner; a moment after it is down they close, from where it came.
class Swipe extends Node2D:
	var way: Array = []
	var takes := 0.08
	var lives := 0.11
	var t := 0.0
	const CUTS := [[0.13, 0.93, 8.0], [0.0, 1.0, 11.0], [0.05, 0.98, 10.5], [0.2, 0.9, 7.5]]
	const APART := 11.5
	const PARTS := 26

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
		if t > takes + 0.05 + lives:
			queue_free()

	func _at(u: float) -> Vector2:
		var x := clampf(u, 0.0, 1.0) * (way.size() - 1)
		var i := mini(floori(x), way.size() - 2)
		return (way[i] as Vector2).lerp(way[i + 1], x - i)

	func _draw() -> void:
		var head := clampf(t / takes, 0.0, 1.0) * 1.12
		var shut := clampf((t - takes - 0.05) / lives, 0.0, 1.0)
		var tail := shut * 1.2 - 0.2
		for pass_ in 3:
			for k in 4:
				var was := []
				for i in PARTS + 1:
					var v := i / float(PARTS)
					var u: float = lerpf(CUTS[k][0], CUTS[k][1], v)
					var w: float = float(CUTS[k][2]) * pow(sin(PI * pow(v, 0.88)), 0.8) * (1.0 - 0.45 * shut)
					# (as far as the paw has come: a point there; and where they close: a point)
					w *= clampf((head - u) / 0.12, 0.0, 1.0) * clampf((u - tail) / 0.2, 0.0, 1.0)
					var d := (_at(u + 0.04) - _at(u - 0.04)).normalized()
					var n := Vector2(-d.y, d.x) if d.x > 0.0 else Vector2(d.y, -d.x)
					var c := _at(u) + n * (k - 1.5) * APART * (0.7 + 0.4 * sin(PI * u))
					var now := []
					if w > 0.4:
						# (the night under it; the cut; and the half of it that looks up, white)
						now = [c - n * (w * 0.5 + 0.5) + Vector2(1, 2), c + n * (w * 0.5 + 0.5) + Vector2(1, 2)] if pass_ == 0 else [c - n * w * 0.5, c + n * w * (0.5 if pass_ == 1 else 0.12)]
						if not was.is_empty():
							var col: Color = [Color("#2b2d5e"), Color("#a7b4e4"), Color("#ffffff")][pass_]
							draw_primitive(PackedVector2Array([was[0], now[0], now[1], was[1]].map(func(q): return (q as Vector2).round())), PackedColorArray([col, col, col, col]), PackedVector2Array())
					was = now


# --- what flies ---

## `n` chips and as many tongues of powder from `p`, along `way` (world); `high` over the floor there; `big`: so many slabs of ice as long as a hand, turning over as they go; `water`: it is the
## lake's dark water that is thrown up there.
func kick_up(p: Vector2, way: Vector2, n: int, power: float, snow: bool, high := 0.0, big := 0, water := false) -> void:
	var k := Kick.new()
	k.ice = self
	k.water = water
	k.begin(way, n, power, snow, big)
	k.position = Iso.to_screen(p.x, p.y).round()
	k.over = high
	lake.stands.add_child(k)


class Kick extends Node2D:
	var ice
	var t := 0.0
	var bits: Array = []
	var tongues: Array = []
	var slabs: Array = []
	var snow := true
	var water := false
	## (so high over the floor on which its place is)
	var over := 0.0
	const LONG := 0.55

	func begin(way: Vector2, n: int, power: float, on_snow: bool, big := 0) -> void:
		snow = on_snow
		var s := Iso.to_screen(way.x, way.y).normalized()
		for i in big:
			var a := s.rotated(randf_range(-0.6, 0.6)) * randf_range(60.0, 210.0) * power
			slabs.append([Vector2(randf_range(-18, 18), randf_range(-6, 6)), Vector2(a.x, a.y * 0.55), randf_range(2.0, 6.0), randf_range(120.0, 250.0) * power, randf_range(7.0, 13.0), randf() * TAU, randf_range(-14.0, 14.0)])
		for i in n:
			var a := s.rotated(randf_range(-0.85, 0.85)) * randf_range(50.0, 190.0) * power
			bits.append([Vector2(randf_range(-14, 14), randf_range(-5, 5)), Vector2(a.x, a.y * 0.55), randf_range(1.0, 5.0), randf_range(60.0, 230.0) * power, randi_range(2, 5), randi() % 3])
		for i in mini(7, ceili(n * 0.5)):
			var a := s.rotated(randf_range(-0.7, 0.7))
			tongues.append([Vector2(randf_range(-16, 16), randf_range(-4, 5)), Vector2(a.x, a.y * 0.5) * randf_range(26.0, 62.0) * power, randf_range(8.0, 30.0) * power, randf_range(3.0, 7.0), randf_range(0.0, 0.08)])

	func _process(dt: float) -> void:
		t += dt
		for b in slabs:
			b[0] += (b[1] as Vector2) * dt
			b[2] = maxf(0.0, float(b[2]) + float(b[3]) * dt)
			b[3] = float(b[3]) - 760.0 * dt
			b[5] = float(b[5]) + float(b[6]) * dt * (1.0 if float(b[2]) > 0.0 else 0.0)
			if float(b[2]) <= 0.0:
				b[1] = (b[1] as Vector2) * pow(0.02, dt)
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
		var C: Array = [I.tone(L, "snow", 7), I.tone(L, "snow", 6), I.tone(L, "snow", 4)] if snow else [I.tone(L, "fall", 5), I.tone(L, "fall", 3), I.tone(L, "ice", 1)] if water else [I.tone(L, "fall", 9), I.tone(L, "fall", 7), I.tone(L, "fall", 5)]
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
		# (slabs: broken plates, thicker at one end, turning over; one face lit, its edge white, the other deep)
		var D: Array = [I.tone(L, "fall", 9), I.tone(L, "fall", 7), I.tone(L, "fall", 4), I.tone(L, "fall", 1)]
		for b in slabs:
			var p := (b[0] as Vector2) - Vector2(0, float(b[2]))
			var l := float(b[4]) * (1.0 - 0.6 * smoothstep(LONG * 0.75, LONG, t))
			var a := Vector2(cos(float(b[5])), sin(float(b[5])) * 0.72)
			var o := Vector2(-a.y, a.x) * l * 0.42
			var lit: bool = sin(float(b[5]) * 0.5) > 0.0
			_tri([p - a * l * 0.5 + o * 0.5, p - a * l * 0.42 - o * 0.5, p + a * l * 0.5 - o * 0.9, p + a * l * 0.42 + o * 0.9], D[1] if lit else D[2])
			_tri([p - a * l * 0.5 + o * 0.5, p + a * l * 0.42 + o * 0.9, p + a * l * 0.42 + o * 0.9 + Vector2(0, 2), p - a * l * 0.5 + o * 0.5 + Vector2(0, 2)], D[3])
			I.line(self, p - a * l * 0.42 - o * 0.5, p + a * l * 0.5 - o * 0.9, D[0], 1)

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


## HIS BREATH AS HE HOWLS: one torn plume (snow/wolf_breath.gd). `at_`: between his jaws, on the screen; `s`: which way they point.
func breath(at_: Vector2, s: float) -> void:
	var b = preload("res://scripts/snow/wolf_breath.gd").new()
	b.z_index = 1
	lake.stands.add_child(b)
	b.howls(at_, s)


# --- the fall ---

## Cracks burst out of the fall behind his muzzle and run through it, between the pieces that will come.
func fall_cracks(n: int) -> void:
	var c := Cracks.new()
	c.ice = self
	c.n = STARS + (0 if n == 0 else 1)
	c.position = lake.mid + Vector2(0, -262)
	c.runs = 0.95
	c.stays = 8.0
	_broken.add_sibling(c)


## How many ways of a crack in the lake there are on the sheet; the two sets through the fall come after them; and then what his claws tear, for `WAYS` ways he may run, his left paw's and
## his right's; and where the middle of that is, seen from him (tiles before him, tiles to that side: src/art/wolf_cracks.ts TORN).
const STARS := 6
const WAYS := 16
const TORN := [2.45, 0.78]


## CRACKS: they run from where the blow fell to their ends in `runs` seconds, quick first; they stay; and the wind fills them, from their ends in.
class Cracks extends Node2D:
	var ice
	var n := 0
	var runs := 0.16
	var stays := 9.0
	var fills := 5.0
	var t := 0.0
	var _cut: Array

	func _ready() -> void:
		_cut = ice.lake.land["cracks"][n]
		var m := ShaderMaterial.new()
		m.shader = ice.crack_run
		m.set_shader_parameter("tones", ice.lake.tones)
		m.set_shader_parameter("white", int(ice.lake.land["at"]["snow"]) + 7)
		m.set_shader_parameter("run", 0.0)
		material = m

	func _process(dt: float) -> void:
		t += dt
		var u := clampf(t / runs, 0.0, 1.0)
		material.set_shader_parameter("run", 1.0 - pow(1.0 - u, 1.7))
		material.set_shader_parameter("shut", smoothstep(stays, stays + fills, t) * 1.01)
		material.set_shader_parameter("gone", ice._gone)
		material.set_shader_parameter("shade", ice.lake.shade)
		if t > stays + fills:
			queue_free()

	func _draw() -> void:
		draw_texture_rect_region(ice.cracks, Rect2(-_cut[4], -_cut[5], _cut[2], _cut[3]), Rect2(_cut[0], _cut[1], _cut[2], _cut[3]))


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
		var v := -0.10 * p.distance_to(lake.middle) - 0.25 * absf(d.length() - 175.0) / 60.0 - _on_a_hole(p)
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
		var v := minf(nearer, 3.6) - 0.5 * absf(p.distance_to(a) - 4.6) - maxf(0.0, 4.0 - far) - _on_a_hole(p)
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


## (what has struck there before: 0 it is whole ice, up to 1.5)
func _on_a_hole(p: Vector2) -> float:
	var most := 0.0
	for f in feet:
		if is_instance_valid(f):
			most = maxf(most, 1.5 * clampf((3.2 - f.world.distance_to(p)) / 1.6, 0.0, 1.0))
	return most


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


## Where a piece hung: where on the fall the middle of its foot was, on the picture.
func hung(kind: int) -> Vector2:
	var c: Array = lake.land["ice"][kind]
	return lake.mid + Vector2(float(c[9]), float(c[10]))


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


## ONE PIECE OF THE FALL. It breaks off: it tips out and slips, and drops, down and down, faster and faster, its shadow gathering where it will strike. It goes INTO the lake, too deep, comes up
## again, rocks, and stands (`Foot`: what it does to the ice).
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
	var foot = null
	var from := Vector2.ZERO
	var _near: Sprite2D
	var _lean := 0.0
	var _tile := -1
	var _was := [0, 0]
	var _shook := 0.0
	var _deep := 0.0
	var _sank := 9.0
	var _by := 0.0
	## (what crumbles off it as it goes: [where on the picture, how old, how large, how fast down, how fast aside])
	var _crumbs: Array = []
	var _owed := 0.0
	const COMES := 1.2
	const STILL := 0.5
	## (so long it tears loose; from then on it falls)
	const TEARS := 0.26

	func _ready() -> void:
		var c: Array = ice.lake.land["ice"][kind]
		pic = Sprite2D.new()
		pic.texture = ice.sheet
		pic.centered = false
		pic.region_enabled = true
		pic.region_rect = Rect2(c[0], c[1], c[2], c[3])
		pic.offset = Vector2(-c[4], -c[5])
		var ink := ShaderMaterial.new()
		ink.shader = ice.get_script().shader_of(PIECE)
		ink.set_shader_parameter("tones", ice.lake.tones)
		ink.set_shader_parameter("lift", 255.0)
		pic.material = ink
		# (as it comes off it is behind him who stands before the fall, till it is lower than his feet)
		ice.add_child(pic)
		top = ice.top_of(kind)
		stays = randf_range(10.5, 14.5)
		from = ice.hung(kind)
		_lean = deg_to_rad(float(c[7]))
		shade = Shade.new()
		shade.ice = ice
		ice.add_child(shade)
		z_index = 3
		_place(0.0)
		# (splinters burst out of the crack all round it)
		for i in 26:
			_crumbs.append([from + Vector2(randf_range(-0.5, 0.5) * float(c[2]) * 0.6, -randf() * float(c[5]) * 0.9), randf_range(-0.08, 0.0), randi_range(2, 5), randf_range(-60.0, 30.0), randf_range(-70.0, 70.0)])

	func stands() -> bool:
		return state == "stands"

	## Will it stand in `secs` seconds (or does it already)?
	func stands_in(secs: float) -> bool:
		return state == "stands" or state == "comes" and t > COMES - secs

	## Does its picture cover the point `p` of the picture (its own outline over the water, not the box round it)?
	func covers(p: Vector2) -> bool:
		var c: Array = ice.lake.land["ice"][kind]
		var q := p - position + Vector2(float(c[4]), float(c[5]))
		if q.x < 0.0 or q.y < 0.0 or q.x >= float(c[2]) or q.y >= float(c[3]):
			return false
		var d: Color = ice.dots().get_pixel(int(c[0]) + int(q.x), int(c[1]) + int(q.y))
		return d.r > 0.002 and d.g > 0.5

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

	## Where it is `s` seconds after it began to tear loose. On the picture it only ever goes down, faster and faster: nothing about it slides or hangs.
	func _place(s: float) -> void:
		var to := Iso.to_screen(world.x, world.y)
		position = to.round()
		var he: Vector2 = Iso.to_screen(fight.ground.rock.x, fight.ground.rock.y)
		if _by == 0.0:
			_by = 1.0 if (to.x - from.x if absf(to.x - from.x) > 20.0 else from.x - he.x) >= 0.0 else -1.0
		# (up there it stood upright; there it will lean: that is in its picture)
		var p := from
		var turned := -_lean
		if s < TEARS:
			var k := pow(s / TEARS, 2.0)
			p += Vector2(_by * 5.0, 9.0) * k
			turned += _by * 0.13 * k
		else:
			var k := minf(1.0, (s - TEARS) / (COMES - TEARS))
			var off := from + Vector2(_by * 5.0, 9.0)
			p = Vector2(lerpf(off.x, to.x, 1.0 - pow(1.0 - k, 1.4)), lerpf(off.y, to.y, 0.14 * k + 0.86 * k * k))
			turned = lerpf(-_lean + _by * 0.13, 0.0, smoothstep(0.0, 1.0, k)) + _by * 0.17 * sin(PI * k)
		if pic.get_parent() == ice and p.y > he.y + 4.0:
			ice.remove_child(pic)
			add_child(pic)
		pic.position = p.round() if pic.get_parent() == ice else (p - to).round()
		pic.rotation = turned
		pic.material.set_shader_parameter("lift", maxf(0.0, to.y - p.y) if s >= COMES - 0.10 else 255.0)
		_at = p

	var _at := Vector2.ZERO

	func _process(dt: float) -> void:
		t += dt
		pic.material.set_shader_parameter("shade", ice.lake.shade)
		match state:
			"comes":
				var hero = ice.hero
				if t < COMES - STILL and at_him and is_instance_valid(hero) and hero.alive:
					var p: Vector2 = world.move_toward(hero.world, dt * 7.0)
					if ice.mgr.clear(p.x, p.y, 0.3, false) and not ice.block_near(p, 1.5, self):
						world = p
				_place(minf(t, COMES))
				shade.at(Iso.to_screen(world.x, world.y).round(), clampf(t / (COMES - STILL), 0.0, 1.0), clampf((t - COMES + STILL) / STILL, 0.0, 1.0))
				_crumbles(dt)
				# (it tears loose; the cracks run, quicker and quicker, and end as it strikes: heard of the two that are meant for him)
				if at_him and t >= COMES - 0.5 and t - dt < COMES - 0.5:
					ice.lake.sound("wolfn_tears")
				if t >= COMES:
					_strikes()
			"stands":
				# (whoever is behind it, the wolf or the hero, is not to be lost there: it thins)
				pic.modulate.a = move_toward(pic.modulate.a, 0.34 if _hides() else 1.0, dt * 4.0)
				_shook = maxf(0.0, _shook - dt)
				# (it is deeper in than it will be, comes up, goes down, less and less: as heavy as it is)
				_sank += dt
				var in_ := roundf(_deep * exp(-6.5 * _sank) * cos(13.0 * _sank))
				pic.position = Vector2(roundf(2.0 * sin(t * 70.0)) if _shook > 0.0 else 0.0, in_)
				pic.material.set_shader_parameter("lift", -in_)
				if not _crumbs.is_empty():
					_crumbles(dt)
				if t > stays:
					_falls_in()
			"goes":
				if t > 0.9:
					queue_free()

	## What comes off it hangs behind it and falls slower.
	func _crumbles(dt: float) -> void:
		if state == "comes" and t > TEARS:
			_owed += dt * 46.0
			while _owed >= 1.0:
				_owed -= 1.0
				_crumbs.append([_at + Vector2(randf_range(-34.0, 34.0), -randf_range(30.0, top + 20.0)), 0.0, randi_range(1, 4), 60.0 + 160.0 * t, randf_range(-24.0, 24.0)])
		for i in range(_crumbs.size() - 1, -1, -1):
			var q: Array = _crumbs[i]
			q[1] = float(q[1]) + dt
			if float(q[1]) > 0.0:
				q[3] = float(q[3]) + 420.0 * dt
				q[0] += Vector2(float(q[4]), float(q[3])) * dt
			if float(q[1]) > 0.42:
				_crumbs.remove_at(i)
		queue_redraw()

	func _draw() -> void:
		var I = ice.get_script()
		var C := [I.tone(ice.lake, "snow", 7), I.tone(ice.lake, "fall", 8), I.tone(ice.lake, "fall", 5)]
		for q in _crumbs:
			if float(q[1]) <= 0.0:
				continue
			var r: int = q[2] if float(q[1]) < 0.28 else maxi(1, int(q[2]) - 2)
			var p := ((q[0] as Vector2) - position).round()
			draw_rect(Rect2(p, Vector2(r, r + (2 if state == "comes" else 0))), C[int(q[2]) % 3])

	func _strikes() -> void:
		state = "stands"
		t = 0.0
		z_index = 0
		shade.queue_free()
		pic.rotation = 0.0
		pic.position = Vector2.ZERO
		_deep = 9.0
		_sank = 0.0
		var hero = ice.hero
		if heard:
			ice.lake.sound("wolfn_strikes")
		hero.kick(9.0 if hero.world.distance_to(world) < 6.0 else 5.0)
		# (the lake gives: its hole, its plates, the water, the cracks from under it; the plates before it go over its foot)
		foot = ice.breaks_in(kind, world, stays)
		_near = foot.part("near")
		add_child(_near)
		var on: bool = ice.lake.snowy(world)
		for i in 7:
			var w := Vector2.from_angle(i * TAU / 7.0 + 0.4)
			ice.kick_up(world + w * 0.9, w, 6, 1.35, on and i % 3 == 0, 0.0, 2 if i % 2 == 0 else 0, i % 3 > 0)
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

	## He comes down on it, on his way: it goes in deeper under him, and holds.
	func trodden() -> void:
		_shook = 0.10
		_deep = 6.0
		_sank = 0.0
		stays = maxf(stays, t + 3.0)
		ice.kick_up(world + Vector2(0.15, 0.15), m.face, 7, 0.7, false, top)

	## His shoulder against it: it holds, and chips fly.
	func shaken() -> void:
		_shook = 0.35
		_deep = 4.0
		_sank = 0.0
		stays = minf(stays, t + 3.0)

	## He goes through it.
	func smashed(way: Vector2) -> void:
		if state != "stands":
			return
		_breaks(Iso.to_screen(way.x, way.y).normalized(), 1.0)
		ice.lake.sound("wolfn_smash")

	func _falls_in() -> void:
		_breaks(Vector2.ZERO, 0.35)
		# (of several that go together one is heard)
		if ice.quiet_since > 3.0:
			ice.quiet_since = 0.0
			ice.lake.sound("wolfn_falls_in")

	## Broken along its own cracks: the pieces of its picture, flung the way it was struck; or it only falls in on itself. Its hole stays.
	func _breaks(way: Vector2, power: float) -> void:
		state = "goes"
		t = 0.0
		_bar(false)
		pic.visible = false
		if is_instance_valid(_near):
			_near.queue_free()
		if is_instance_valid(foot):
			foot.is_left()
		var s := Shards.new()
		s.ice = ice
		s.begin(ice.lake.land["ice"][kind], way, power)
		s.position = position
		ice.lake.stands.add_child(s)
		for i in (4 if power > 0.6 else 2):
			ice.kick_up(world + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5)), Iso.to_world(way) if way != Vector2.ZERO else Vector2.from_angle(i * 2.4), 9, 0.7 + 0.7 * power, false)


## Where a piece strikes: what it does to the lake there. (Another's old hole under it is no more.)
func breaks_in(kind: int, p: Vector2, stays: float):
	for i in range(feet.size() - 1, -1, -1):
		if not is_instance_valid(feet[i]):
			feet.remove_at(i)
		elif feet[i].left and feet[i].world.distance_to(p) < 1.3:
			feet[i].queue_free()
			feet.remove_at(i)
	var f := Foot.new()
	f.ice = self
	f.kind = kind
	f.world = p
	f.position = Iso.to_screen(p.x, p.y).round()
	# (the lake splits from under it: another way each time)
	var s := Cracks.new()
	s.ice = self
	s.n = (_last_star + 1 + randi() % (STARS - 1)) % STARS
	s.runs = 0.2
	s.stays = maxf(9.0, stays + 3.0)
	_last_star = s.n
	f.star = s
	add_child(f)
	feet.append(f)
	# (the oldest of too many freezes over)
	if feet.size() > FEET:
		feet[0].closes = maxf(feet[0].closes, 0.0)
	return f


## WHAT A PIECE HAS DONE TO THE LAKE IT STANDS IN (foot.png), flat on the ice: its long shade and the soaked snow; the cracks from under it; the hole, dark water welling up in it and running out,
## plates of the lake's ice pushed up out of it. When the piece is gone, broken ice lies in the hole; and so it stays.
class Foot extends Node2D:
	var ice
	var kind := 0
	var world := Vector2.ZERO
	var star
	var t := 0.0
	var left := false
	## (from 0 on: it freezes over)
	var closes := -1.0
	var _parts := {}
	# (as it strikes there is the hole already, and the water in it)
	var _far := 0.86
	const RUNS := 0.6
	const OVER := 7.0

	func _ready() -> void:
		for k in ["shade", "", "flat", "gone", "near"]:
			if k == "":
				add_child(star)
				continue
			_parts[k] = part(k)
			_parts[k].visible = k in ["shade", "flat"]
			add_child(_parts[k])
		_run(1.0 - pow(_far, 1.7))

	## One of its parts, to be laid where its place is.
	func part(k: String) -> Sprite2D:
		var I = ice.get_script()
		var c: Array = ice.lake.land["foot"][kind][k]
		var n := Sprite2D.new()
		n.texture = ice.feet_pic
		n.centered = false
		n.region_enabled = true
		n.region_rect = Rect2(c[0], c[1], c[2], c[3])
		n.offset = Vector2(-c[4], -c[5])
		var q := ShaderMaterial.new()
		q.shader = I.shader_of(DARKER if k == "shade" else FOOT)
		if k != "shade":
			q.set_shader_parameter("tones", ice.lake.tones)
		q.set_shader_parameter("run", 0.0)
		n.material = q
		_mats.append(q)
		return n

	var _mats: Array = []

	func _run(u: float) -> void:
		for q in _mats:
			q.set_shader_parameter("run", u)

	func _process(dt: float) -> void:
		t += dt
		for q in _mats:
			q.set_shader_parameter("shade", ice.lake.shade)
		if closes >= 0.0:
			closes += dt
			_run(1.0 - closes / OVER)
			if closes > OVER:
				ice.feet.erase(self)
				queue_free()
		elif _far > 0.0:
			_far = maxf(0.0, _far - dt / RUNS)
			_run(1.0 - pow(_far, 1.7))

	## The piece is gone.
	func is_left() -> void:
		left = true
		_parts["gone"].visible = true
		_parts["near"].visible = true
		_parts["shade"].material.set_shader_parameter("cast", false)


## The shadow of what comes, on the lake: far off it is wide and thin, in torn scraps; they draw together where it will strike, darker and darker; then it stands still.
class Shade extends Node2D:
	var ice
	var k := 0.0
	var still := 0.0
	var _pts: Array = []
	## (its scraps: [which way it lies, how far off, where it ends, how long, its outline])
	var _scraps: Array = []

	## (the lake gives under what comes: cracks that open in it from the middle outward, each its own way: [its points, how far along each lies])
	var _arms: Array = []

	func _init() -> void:
		var way_ := randf() * TAU
		for i in 26:
			_pts.append(1.0 + 0.08 * sin(i * 0.9 + way_) + randf_range(-0.07, 0.07))
		for i in 11:
			var a := i * 2.39996
			var out := []
			for j in 12:
				out.append(randf_range(0.65, 1.2))
			_scraps.append([Vector2(cos(a), sin(a) * 0.5), randf_range(74.0, 128.0), randf_range(4.0, 34.0), randf_range(24.0, 44.0), out])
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

	func _torn(pts: PackedVector2Array, c: Color) -> void:
		if not Geometry2D.triangulate_polygon(pts).is_empty():
			draw_colored_polygon(pts, c)

	func at(p: Vector2, k_: float, still_: float) -> void:
		position = p
		k = k_
		still = still_
		queue_redraw()

	func _draw() -> void:
		var near := smoothstep(0.0, 1.0, k)
		for q in _scraps:
			var c := (q[0] as Vector2) * lerpf(q[1], q[2], near)
			var pts := PackedVector2Array()
			for e in 12:
				var a := e * TAU / 12.0
				# (long and flat, as all that lies on the lake; pointed at both its ends)
				pts.append((c + Vector2(cos(a) * float(q[3]) * lerpf(0.55, 1.0, near), signf(sin(a)) * pow(absf(sin(a)), 1.5) * float(q[3]) * 0.30) * float(q[4][e])).round())
			_torn(pts, Color(0.05, 0.07, 0.20, lerpf(0.10, 0.22, near)))
		# (and its heart, under it)
		for q in [[1.0, 0.34], [0.70, 0.40]]:
			var pts := PackedVector2Array()
			var r: float = 56.0 * smoothstep(0.15, 1.0, k) * float(q[0])
			if r < 6.0:
				continue
			for e in _pts.size():
				var a := e * TAU / _pts.size()
				# (flat, and drawn out to both its ends, as whatever lies on this lake)
				pts.append((Vector2(cos(a) * r * 1.12, signf(sin(a)) * pow(absf(sin(a)), 1.35) * r * 0.46) * float(_pts[(e + 9) % _pts.size()] if q[0] < 1.0 else _pts[e])).round())
			_torn(pts, Color(0.05, 0.07, 0.20, float(q[1]) * (0.35 + 0.4 * k + 0.55 * still)))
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
