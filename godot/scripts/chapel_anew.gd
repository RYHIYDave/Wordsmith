## THE CHAPEL OF BONES ANEW: floor 4 by its candles (src/art/bone_chapel.ts made it; solid_place.gd draws it: read its head). Behind PRISON_ANEW
## (prison_anew.gd ON, off; `--prisonanew=1`): off, nothing here is ever made. What only this place has:
##   THE CHANDELIERS: one to a room (`more.hangs`), a film of 32 pictures, a sixth of a turn. IT NEVER HIDES A FIGHT: with a figure, a shot or a
##     warning on the ground behind it, it goes thin (THIN) in a quarter of a second, its candles less. In the Amalgamation's hall it hangs
##     before the far left wall, over no floor one fights on.
##   THEIR SHADOW TURNS WITH THEM, over the floor, up the walls and over whoever stands there: not baked. Each block of the ground carries how high
##     every fourth dot of it is, so that a dot knows its place; from there toward the light, the plane the chandelier hangs in, and its shadow's
##     picture there. In it a dot goes two tones down (one in its outer third) its own stuff's row (a dot lit by candles near by, not).
##   SHADOWS OF WHOEVER MOVES run away from the nearest chandelier.
##   CANDLES: some hundreds of small flames (`more.flames`); they lean as a figure runs by.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/chapel_anew/"
## How high the light is, how high the chandelier hangs in it, how wide its shadow's picture is on that plane (tiles), how long a sixth turn takes.
const LIGHT := 7.0
const HANG := 5.2
const PLANE := 4.94
const WIDE := 6.0
const SIXTH := 9.0

const TURNING := """
uniform sampler2D shade : filter_nearest;
uniform sampler2D whose : filter_nearest;
uniform vec2 size = vec2(1.0);
uniform vec4 hangs[32];
uniform vec2 turn = vec2(1.0, 0.0);
// n, the dot's number; p, its place on the floor's plane; z, how high it is
int turned(int n, vec2 p, float z) {
	if (n < 1) return n;
	int tone = (n - 1) % 9;
	int row = (n - 1) / 9;
	if (tone < 3 || (row < 21 && row % 3 == 2) || row == 21 || row == 24 || row > 25) return n;
	vec2 t = p / size;
	if (t.x < 0.0 || t.y < 0.0 || t.x > 1.0 || t.y > 1.0) return n;
	int w = int(texture(whose, t).r * 255.0 + 0.5);
	if (w == 0 || hangs[w - 1].w > 0.5) return n;
	vec2 q = (p - hangs[w - 1].xy) * ((7.0 - 4.94) / (7.0 - min(z, 4.6)));
	q = vec2(q.x * turn.x + q.y * turn.y, -q.x * turn.y + q.y * turn.x) / 6.0 + 0.5;
	if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return n;
	float dark = texture(shade, q).r;
	if (dark < 0.25) return n;
	int down = tone >= 4 && dark > 0.75 ? 2 : 1;
	if (row < 21 && row % 3 == 1) down = 1;
	return n - down;
}
"""

var _hangs: Array = []         # [x, y, r, room]
var _whose: Image
var _lamps: Array = []         # each chandelier: {node, at, open}
var _film: Array = []
var _film_tex: Texture2D
var _shade: Image
var _turn := 0.0
var _candles: Array = []       # [node, middle, its flames, how it leans]
var _candle_n := -1


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	heights = true
	keep_by = 480.0
	deep_far = [0.5, Vector2(342, 61)]
	deep_near = [0.26, Vector2(-188, 123)]
	drips = 0.0
	thrown = Color(0.55, 0.48, 0.44)
	warm_tint = Color(0.24, 0.1, -0.1, 0.0)
	dust = Color(1.0, 0.88, 0.62)
	in_shade = Color(0.84, 0.82, 1.0)
	in_light = Color(1.22, 1.12, 0.94)
	day_shade = in_shade
	day_light = in_light
	night_cast = Vector3(0.2, 0.165, 0.29)
	day_cast = night_cast
	await super(place, back, floor_layer)
	if load("res://scripts/amalgam.gd").AMALGAM_GIANT:
		_his_bones()
	if main.map.waypoint != null:
		_lay_dais(Vector2(main.map.waypoint["x"], main.map.waypoint["y"]))
	await _hang_up(place)
	_light_candles()


func _materials() -> void:
	_ground_mat = _mat(NUMBERS.replace("void fragment() {\n\tint n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);", TURNING + """
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	ivec2 t = ivec2(UV * vec2(textureSize(TEXTURE, 0)));
	int n = int(texelFetch(TEXTURE, t, 0).r * 255.0 + 0.5);
	if (n > 3 && textureSize(TEXTURE, 0).y == 544) {
		int c = (t.y / 4) * 128 + t.x / 4;
		float z = texelFetch(TEXTURE, ivec2(c % 512, 512 + c / 512), 0).r * 6.0 - 1.0;
		vec2 w = at + vec2(0.0, z * 39.2);
		n = turned(n, vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5, z);
	}"""))
	_stand_mat = _mat(STANDS.replace("varying vec2 at;", TURNING + "varying vec2 at;").replace("	float a = 1.0;", """	float z = clamp((deep - at.y) / 39.2, 0.0, 4.6);
	if (live < 1) n = turned(n, vec2(at.x / 32.0 + deep / 16.0, deep / 16.0 - at.x / 32.0) * 0.5, z);
	float a = 1.0;"""))


## What of it is only reckoned: its film's pictures; whose light each tile lies in.
func _hang_read() -> Image:
	_hangs = head["more"]["hangs"]
	var own: Array = _open(dir + "chandelier.solid")
	_film = own[0]["frames"]
	_shade = _numbers(dir + "chandelier.solid", own[1], own[0]["shade"]["at"])
	# (whose light a tile lies in: the nearest, as the painter has it: solid/world.ts seal)
	var w := int(_floor.get_width() / FINE)
	var h := int(_floor.get_height() / FINE)
	_whose = Image.create(w, h, false, Image.FORMAT_R8)
	for i in _hangs.size():
		var q: Array = _hangs[i]
		var r: float = float(q[2]) + 1.5
		for y in range(maxi(0, int(q[1] - r)), mini(h, int(q[1] + r) + 1)):
			for x in range(maxi(0, int(q[0] - r)), mini(w, int(q[0] + r) + 1)):
				var d := Vector2(x + 0.5 - float(q[0]), y + 0.5 - float(q[1])).length() / r
				if d < 1.0:
					var had := int(_whose.get_pixel(x, y).r * 255.0 + 0.5)
					if had == 0 or d < Vector2(x + 0.5 - float(_hangs[had - 1][0]), y + 0.5 - float(_hangs[had - 1][1])).length() / (float(_hangs[had - 1][2]) + 1.5):
						_whose.set_pixel(x, y, Color8(i + 1, 0, 0))
	return _numbers(dir + "chandelier.solid", own[1], own[0]["sheet"]["at"])


func _hang_up(place: Node2D) -> void:
	_film_tex = ImageTexture.create_from_image(await Ahead.aside(_hang_read))
	var w := _whose.get_width()
	var h := _whose.get_height()
	var at := PackedVector4Array()
	for q in _hangs:
		# (the last: whether a chandelier hangs there, or only a miner's lantern: then no shadow turns)
		at.append(Vector4(q[0], q[1], q[2], 0 if int(q[3]) >= 0 else 1))
	at.resize(32)
	var st := ImageTexture.create_from_image(_shade)
	var wt := ImageTexture.create_from_image(_whose)
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("shade", st)
		m.set_shader_parameter("whose", wt)
		m.set_shader_parameter("size", Vector2(w, h))
		m.set_shader_parameter("hangs", at)
	# (its candles, wax and flame, fade less than its bones)
	var mat := _mat(NUMBERS.replace("rgb, 1.0);\n}", "rgb, (n - 1) / 9 == 21 || (n - 1) / 9 == 24 ? min(1.0, thin * 1.9) : thin);\n}").replace("void fragment()", "varying float thin;\nvoid vertex() { thin = COLOR.a; }\nvoid fragment()"))
	for q in _hangs:
		if int(q[5]) == 1:
			continue
		var s := Sprite2D.new()
		s.texture = _film_tex
		s.centered = false
		s.region_enabled = true
		s.material = mat
		s.z_index = 1
		s.position = (Iso.to_screen(q[0], q[1]) - Vector2(0, HANG * ZPX)).round()
		place.add_child(s)
		# (what it hangs by goes up out of sight)
		var c := Node2D.new()
		c.draw.connect(_draw_stay.bind(c))
		c.show_behind_parent = true
		s.add_child(c)
		_lamps.append({"node": s, "at": Vector2(q[0], q[1]), "open": 1.0, "behind": false})


func _draw_stay(c: Node2D) -> void:
	var y := -132.0
	var i := 0
	while y > -420.0:
		var a := clampf((420.0 + y) / 230.0, 0.0, 1.0)
		var big := i % 2 == 0
		c.draw_rect(Rect2(-5 if big else -3, y - 14, 10 if big else 6, 16), Color("#241c36", a))
		c.draw_rect(Rect2(-4 if big else -2, y - 13, 3 if big else 2, 13), Color("#a87c58", a) if y > -200.0 else Color("#6a5a68", a))
		y -= 13.0
		i += 1


## The chandelier whose light lies on a place: [x, y, r, room], or null.
func _hung_over(w: Vector2):
	if _whose == null or w.x < 0 or w.y < 0 or w.x >= _whose.get_width() or w.y >= _whose.get_height():
		return null
	var n := int(_whose.get_pixel(int(w.x), int(w.y)).r * 255.0 + 0.5)
	return _hangs[n - 1] if n > 0 else null


func _fall_at(w: Vector2) -> Vector2:
	var q = _hung_over(w)
	if q == null:
		return Vector2(0.5, 0.2)
	var d := (w - Vector2(q[0], q[1])) / float(q[4])
	return d.normalized() * clampf(d.length() * 1.15, 0.35, 1.5) if d.length() > 0.01 else Vector2(0.35, 0)


func _breadth_at(_w: Vector2, f: Vector2) -> Vector2:
	var n := Vector2(-f.y, f.x).normalized() * 0.62
	var b := Vector2(n.x - n.y, (n.x + n.y) * 0.5)
	return b if b.x > 0.0 else -b


## What is behind each chandelier's picture: whoever stands there, awake or not, what flies (the children of `stands` that are not the place's own),
## and the marks on the ground (perils.gd `list`). Asked eight times a second.
const THIN := 0.34
var _asked := -1
func _look_behind(mid: Vector2) -> void:
	if int(_t * 8.0) == _asked:
		return
	_asked = int(_t * 8.0)
	var near := _lamps.filter(func(l): return l["node"].visible)
	for l in near:
		l["behind"] = false
	if near.is_empty():
		return
	var pts: Array = []
	for n in stands.get_children():
		if n is Node2D and n.visible and not n.has_meta("anew") and absf(n.position.x - mid.x) < 800.0 and absf(n.position.y - mid.y) < 500.0:
			# (the Amalgamation is wider than any door: it goes thin as soon as any of him comes near)
			pts.append([n.position - Vector2(0, 30), 130.0 if n.get("boss") == true else 14.0])
	if monsters != null and monsters.perils != null:
		for p in monsters.perils.list:
			if p.has("x") and p.has("y"):
				pts.append([Iso.to_screen(float(p["x"]), float(p["y"])), float(p.get("r", 0.7)) * 45.0])
			elif p.get("a") is Vector2 and p.get("b") is Vector2:
				for k in 7:
					var w: Vector2 = p["a"].lerp(p["b"], k / 6.0)
					pts.append([Iso.to_screen(w.x, w.y), 24.0])
	for l in near:
		var c: Vector2 = l["node"].position + Vector2(0, -8)
		for q in pts:
			var d: Vector2 = q[0] - c
			if (Vector2(d.x, d.y * 1.75) / (178.0 + float(q[1]))).length() < 1.0:
				l["behind"] = true
				break


## THE WALL OF HIS HALL COMES DOWN (solid_place.gd show_variant): its bones fall first, in their own shapes, then its stone; cold air after.
var _falls: Array = []     # [from, speed, born, how long it falls, what (0 skull, 1 bone, 2 stone), one's own number]
var _fall_node: Node2D
var _cave_at := Vector2.INF
var _cave_open := 0.0
func show_variant(name: String, k: float) -> void:
	var m = _movers.get(name + "0")
	var was: int = m["shown"] if m != null else -1
	super(name, k)
	if m == null or name != "cave" or m["shown"] == was:
		return
	_cave_at = m["at"]
	_cave_open = k
	var along: Vector2 = Vector2(32, 16) if str(main.map.ways["cave"]["spot"].get("alongX", true)) == "true" else Vector2(-32, 16)
	var n: int = m["shown"]
	if n < 1:
		return
	if _fall_node == null:
		_fall_node = Node2D.new()
		_fall_node.set_meta("anew", true)
		_fall_node.position = Vector2(0, (_cave_at.x + _cave_at.y + 1.6) * Iso.HH)
		_fall_node.draw.connect(_draw_falls)
		stands.add_child(_fall_node)
	for i in 26 if n < 5 else 16:
		var a := _rand(i, n * 7) - 0.5
		var high := (2.6 - 0.55 * n + 0.5 * _rand(i, n)) if n < 5 else 0.5 + 1.7 * _rand(i, n)
		_falls.append([Iso.to_screen(_cave_at.x, _cave_at.y) + along * a * 3.0 - Vector2(0, high * ZPX), Vector2(a * 60.0 + 26.0 * (_rand(i, n + 3) - 0.5), 14.0 + 30.0 * _rand(i, n + 5)), _t + 0.22 * _rand(i, n + 9), high * ZPX, (0 if i % 2 == 0 else 1) if n < 5 else 2, i])


func _draw_falls() -> void:
	var left: Array = []
	for q in _falls:
		var u: float = _t - q[2]
		if u < 0.0:
			left.append(q)
			continue
		var fell := 260.0 * u * u
		if fell > float(q[3]) + 6.0:
			if u < 1.2:
				_burst(q[0] + q[1] * u + Vector2(0, q[3]), 2, 50.0)
			continue
		left.append(q)
		var at: Vector2 = (q[0] + q[1] * u + Vector2(0, fell)).round() - _fall_node.position
		var turn := int(u * 9.0 + q[5]) % 4
		if q[4] == 0:
			# (a skull turning over: its round, its jaw, its two holes going round with it)
			for q2 in [[-5, -5, 10, 9, "#7e6e72"], [-4, -7, 8, 3, "#a4927f"], [-4, -5, 5, 4, "#bfab8e"], [-3, 4, 6, 3, "#66585f"]]:
				_fall_node.draw_rect(Rect2(at + Vector2(q2[0], q2[1]), Vector2(q2[2], q2[3])), Color(q2[4]))
			if turn < 3:
				_fall_node.draw_rect(Rect2(at + Vector2(-5 + turn * 2, -2), Vector2(4, 4)), Color("#2b2036"))
				_fall_node.draw_rect(Rect2(at + Vector2(1 + turn, -2), Vector2(3, 4)), Color("#2b2036"))
		else:
			var big := Vector2(20, 5) if q[4] == 1 else Vector2(18, 13)
			_fall_node.draw_set_transform(at, turn * PI / 4.0)
			_fall_node.draw_rect(Rect2(-big / 2.0, big), Color("#7e6c62") if q[4] == 1 else Color("#4a5866"))
			_fall_node.draw_rect(Rect2(-big / 2.0, Vector2(big.x, 2 if q[4] == 1 else 4)), Color("#b8a284") if q[4] == 1 else Color("#7c8c8c"))
			if q[4] == 1:
				for e in [-1, 1]:
					_fall_node.draw_rect(Rect2(Vector2(e * 9 - 3, -5), Vector2(6, 10)), Color("#9a8672"))
			_fall_node.draw_set_transform(Vector2.ZERO)
	_falls = left
	# (the cold air out of the mine: it runs low over the floor, pale, and is gone)
	if _cave_open > 0.6:
		var o := Iso.to_screen(_cave_at.x, _cave_at.y) - _fall_node.position
		var into: Vector2 = Vector2(-32, 16) if str(main.map.ways["cave"]["spot"].get("alongX", true)) == "true" else Vector2(32, 16)
		for i in 34:
			var u := fposmod(_t * (0.16 + 0.12 * _rand(i, 1)) + _rand(i, 2), 1.0)
			var p := o + into * u * 4.6 + Vector2(-into.x, into.y) * (_rand(i, 3) - 0.5) * (1.5 + u * 1.6) - Vector2(0, 26.0 * _rand(i, 4) * (1.0 - u * 0.7))
			var wide := 6.0 + 18.0 * _rand(i, 5)
			_fall_node.draw_rect(Rect2(p.round(), Vector2(roundf(wide / 2.0) * 2.0, 2)), Color(0.78, 0.86, 1.0, 0.34 * sin(u * PI)))


## Whether the turning shadow lies on a place, so high up.
func shaded(w: Vector2, z: float) -> bool:
	var q = _hung_over(w)
	if q == null or int(q[3]) < 0:
		return false
	var p := ((w - Vector2(q[0], q[1])) * ((LIGHT - PLANE) / (LIGHT - z))).rotated(-_turn) / WIDE + Vector2(0.5, 0.5)
	if p.x < 0.0 or p.y < 0.0 or p.x >= 1.0 or p.y >= 1.0:
		return false
	return _shade.get_pixel(int(p.x * _shade.get_width()), int(p.y * _shade.get_height())).r > 0.25


func _light_at(w: Vector2) -> float:
	var q = _hung_over(w)
	if q == null or at_floor(w).r < 0.5:
		return 0.0
	var far: float = w.distance_to(Vector2(q[0], q[1])) / float(q[2])
	return (1.0 if far < 0.5 else 0.8 if far < 0.76 else 0.5) * (0.35 if shaded(w, 0.8) else 1.0)


func _process(dt: float) -> void:
	_turn = fposmod(_turn + dt * TAU / 6.0 / SIXTH, TAU)
	super(dt)
	if hero == null or not is_instance_valid(hero) or _film.is_empty():
		return
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("turn", Vector2(cos(_turn), sin(_turn)))
	var mid := _mid()
	var f: Array = _film[int(fposmod(_turn, TAU / 6.0) / (TAU / 6.0) * _film.size()) % _film.size()]
	for l in _lamps:
		var s: Sprite2D = l["node"]
		var on: bool = absf(s.position.x - mid.x) < 860.0 and absf(s.position.y - mid.y) < 560.0
		s.visible = on
		if not on:
			continue
		s.region_rect = Rect2(f[0], f[1], f[2], f[3])
		s.offset = Vector2(f[4], f[5])
		l["open"] = move_toward(l["open"], THIN if l["behind"] else 1.0, dt * (1.0 - THIN) / 0.25)
		s.modulate.a = l["open"]
	if _runes.is_empty() and loot != null and not loot.pics.is_empty():
		_lay_runes()
	for q in _runes:
		if q != null:
			q[1].visible = float(main.map.doors[q[0]]["open"]) < 0.05
			q[1].modulate = Color(1, 1, 1).lerp(Color(1.5, 1.5, 1.5), 0.5 + 0.5 * sin(_t * 2.4))
	_look_behind(mid)
	if _fall_node != null:
		_fall_node.queue_redraw()
	_step_candles(mid, dt)


# --- its candles ---

## (no torch burns here: what warms is told by the flames themselves)
func _make_flames() -> void:
	pass


## The flames: eight pictures of a small tongue, each leaning left, upright, leaning right, put under what stands on the same sheet, in the
## same numbers: so they are drawn in one go with the walls and pillars among which they are sorted.
var _candle_y := 0
func _sheet_with(i: Image) -> Image:
	_candle_y = i.get_height()
	var out := Image.create(i.get_width(), i.get_height() + 48, false, Image.FORMAT_R8)
	out.blit_rect(i, Rect2i(0, 0, i.get_width(), i.get_height()), Vector2i.ZERO)
	var row := int(head["more"].get("flame", 217))
	for lean in 3:
		for n in 8:
			var h := 9 + int(_rand(n, 1) * 5.0)
			for y in h:
				var u := float(y) / h
				var wide := 1 + int(2.2 * sin(minf(1.0, u * 1.5 + 0.22) * PI) + 0.5) if u < 0.85 else 1
				var x := 5 + int(round((lean - 1) * u * u * 4.0 + (_rand(n, 2) - 0.5) * u * 2.2))
				for a in range(-wide, wide):
					var deep := absf(a + 0.5) / (wide + 0.01)
					var tone := 8 if deep < 0.55 and u > 0.12 and u < 0.62 else 6 if u > 0.08 and u < 0.86 else 3
					out.set_pixel(clampi(n * 10 + x + a, n * 10, n * 10 + 9), _candle_y + lean * 16 + 15 - y, Color8(row + tone, 0, 0))
	return out


func _light_candles() -> void:
	var by := {}
	for f in head["more"]["flames"]:
		var at := (Iso.to_screen(f[0], f[1]) - Vector2(0, float(f[2]) * ZPX)).round()
		var key := "%d,%d,%s" % [int(at.x / 72.0), int(at.y / 72.0), "w" if float(f[4]) < 0.0 else str(snappedf(f[4], 0.5))]
		if not by.has(key):
			by[key] = {"d": float(f[4]), "L": [], "w": Vector2(f[0], f[1])}
		by[key]["L"].append([at, float(f[3]), int(_rand(int(at.x), int(at.y)) * 8.0)])
	for k in by:
		var g: Dictionary = by[k]
		var n := Node2D.new()
		n.set_meta("anew", true)
		n.material = _ground_mat if g["d"] < 0.0 else _stand_mat
		if g["d"] < 0.0:
			_flat.add_child(n)
		else:
			n.position = Vector2(0, (float(g["d"]) + 0.1) * Iso.HH)
			stands.add_child(n)
		var c := [n, g["L"][0][0], g["L"], 1, g["w"]]
		n.draw.connect(_draw_candles.bind(c))
		_candles.append(c)


func _draw_candles(c: Array) -> void:
	for f in c[2]:
		var k: float = f[1]
		c[0].draw_texture_rect_region(_sheet, Rect2(f[0] - c[0].position - Vector2(5, 15) * k, Vector2(10, 16) * k).abs(), Rect2(((_candle_n + f[2]) % 8) * 10, _candle_y + c[3] * 16, 10, 16), Color.WHITE, false, false)


## THE SEALED DOOR'S RUNE: the word it wants, burning in the round of its slab till it opens.
var _runes: Array = []
func _lay_runes() -> void:
	_runes = [null]
	for i in main.map.doors.size():
		var d: Dictionary = main.map.doors[i]
		var p: Dictionary = loot.pics.get("word:" + str(d.get("word", "")), {}) if d["kind"] == "worddoor" else {}
		if p.is_empty():
			continue
		var s := Sprite2D.new()
		s.texture = loot.sheet if "sheet" in loot else null
		s.region_enabled = true
		s.region_rect = p["rect"]
		var along: bool = d["alongX"]
		var w := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"])) + (Vector2(0, 0.08) if along else Vector2(0.08, 0))
		var foot := (w.x + w.y + 0.12) * Iso.HH
		var at := Iso.to_screen(w.x, w.y) - Vector2(0, 1.0 * ZPX)
		var k: float = 20.0 / maxf(p["rect"].size.x, p["rect"].size.y)
		s.transform = Transform2D(Vector2(k, k * 0.5 if along else -k * 0.5), Vector2(0, k * 1.15), Vector2(at.x, foot))
		s.offset = Vector2(0, (at.y - foot) / (k * 1.15))
		s.set_meta("anew", true)
		stands.add_child(s)
		_runes.append([i, s])


func _step_candles(mid: Vector2, _dt: float) -> void:
	var n := int(_t * 9.0)
	if n == _candle_n:
		return
	_candle_n = n
	# (they lean the way he runs, as he goes by)
	var run := Vector2.ZERO
	if hero.has_meta("anew_was"):
		run = Iso.to_screen(hero.world.x, hero.world.y) - Vector2(hero.get_meta("anew_was"))
	hero.set_meta("anew_was", Iso.to_screen(hero.world.x, hero.world.y))
	for c in _candles:
		var on: bool = absf(c[1].x - mid.x) < 720.0 and absf(c[1].y - mid.y) < 400.0
		c[0].visible = on
		if not on:
			continue
		c[3] = 1
		if absf(run.x) > 6.0 and hero.world.distance_squared_to(c[4]) < 7.0:
			c[3] = 2 if run.x > 0.0 else 0
		c[0].queue_redraw()


## THE HALL'S BONES OF THE SAME KIND AS HIS WHO RISES FROM THEM (the giant Amalgamation, amalgam.gd AMALGAM_GIANT; only with him): its two stuffs of bone, whose
## tones are a list (src/art/bone_chapel.ts STUFFS 2 and 3, each in three warmths of nine tones), brought most of the way to his ivory and honey
## (src/art/amalgam_giant.ts). Nothing of the place is painted again.
const BONES := [55, 82]
const HIS := [["#1a1238", "#382858", "#513f6a", "#69527c", "#a5866f", "#bc9a72", "#d3ae74", "#edd49c", "#fff3cf"], ["#170f34", "#30214f", "#43305a", "#573f66", "#86624f", "#9b7550", "#b18750", "#d2ac6c", "#efd59c"]]
const FIRST := [Color8(34, 26, 50), Color8(29, 21, 42)]


func _his_bones() -> void:
	var i := _tones.get_image()
	for b in 2:
		# (only where the list is as it was when this was written)
		if not i.get_pixel(BONES[b], 0).is_equal_approx(FIRST[b]) and not by_day:
			return
		for w in 3:
			for t in 9:
				var x: int = BONES[b] + w * 9 + t
				var c := i.get_pixel(x, 0)
				var his := Color(str(HIS[b][t]))
				# (as bright as it was: its colour turned, not its light)
				his = his * (c.get_luminance() / maxf(0.01, his.get_luminance()))
				for y in 2 if i.get_height() > 2 else 1:
					i.set_pixel(x, y, Color(c.lerp(his.clamp(), [0.8, 0.6, 0.25][w] * (0.4 if t < 4 else 1.0)), 1.0))
	(_tones as ImageTexture).update(i)
