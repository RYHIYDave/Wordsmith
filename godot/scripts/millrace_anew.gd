## THE MILLRACE ANEW: floor 13, the bleaching fields (src/art/millrace_anew.ts made it; solid_place.gd draws it: read its head). Behind
## places_anew.gd, off (`--placesanew=13`): off, nothing here is ever made. What only this place has:
##   THE WASHING MOVES: each sheet sways, a gust goes over the fields and lifts them one after another, and a sheet lifts for whoever comes to it
##     and stays up over a fight, so that nothing hangs between the eye and a blow (`_sheets`).
##   THE SHADOWS ON THE SHEETS (`_shadows`): the Scraper's and the Quill's own outlines (tools/millrace_shadows.py), as large as they are, dark on lit cloth, one row further on
##     than he is. They keep step with him; he stops, they stop; then the wind lifts the cloth, and nobody is there. Never while anything is at him.
##     On the last sheet, before the beating floor, they stand and wait; it is torn away: there they are, and their entrance is their own.
##   THE GREAT MOMENT, once, on the great row before the hall as he goes by it: the Scraper lifts one claw and opens it, slowly; the Quill bends down to it, and its
##     beak opens and shuts once. Then a gust, and nobody is there. Nothing else moves big while it lasts (`_great`).
##   THE CORN: now and then one long slow wave of light goes through a whole field (`CORN`). THE POLES that stand on open ground are shut tiles.
##   THE WATER runs: its nine beats' colours moved on (`_run_water`); the great wheel goes round; clouds' shade runs over the fields.
##   THE CLOUDS' SHADE (`_lay_sky`, OUT): a field of its own, torn, no rim of it straight; the stones, the stubble and the grass are drawn on in it; and never over
##     the two bosses' yard, nor within a few steps of it.
##   THE HAMMERS, heard like a heart, nearer the further on he is.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/millrace_anew/"
const HALL := Vector2(88.5, 28.5)
## (what hangs of a shadow below its feet's own height, in dots: they stand a step behind the cloth, the sun behind them)
const LOW := 34.0
const LOW_BIG := -4.0
## The great moment's times: the claw up, the bending, the claw open, the beak open and shut, the gust; and where on the row the two are.
const G_UP := 0.7
const G_BENDS := 1.5
const G_OPENS := 2.2
const G_BEAK := 4.5
const G_GUST := 5.7
const G_AT := [9.4, 2.9]
## The corn's light: a broad band, its edge torn, that goes over the field from where the sun is.
const CORN := """
uniform int corn = 1000;
uniform float wave = -9999.0;
int lit(int n, vec2 w) {
	if (n < corn || n > corn + 8) return n;
	vec2 g = floor(w / 2.0) * 2.0;
	float d = g.x * 0.42 + g.y - wave + (texture(clouds, g / vec2(700.0, 420.0)).r - 0.5) * 150.0;
	return d > 0.0 || d < -190.0 ? n : min(corn + 8, n + (d > -70.0 ? 2 : 1));
}
"""
## A sheet's dot where a shadow falls on it: the same cloth, seven tones down; whatever else it is, nothing.
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D fig : filter_nearest;
uniform vec4 reg;
uniform vec4 box;
uniform bool flip = false;
uniform float strong = 1.0;
uniform int linen = 28;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5) - linen;
	vec2 p = (floor(at) + 0.5 - box.xy) / box.zw;
	if (n < 0 || n > 8 || p.x < 0.0 || p.y < 0.0 || p.x >= 1.0 || p.y >= 1.0) discard;
	if (flip) p.x = 1.0 - p.x;
	vec2 s = vec2(textureSize(fig, 0));
	if (texture(fig, (reg.xy + p * reg.zw) / s).r < 0.5) discard;
	COLOR = vec4(texelFetch(tones, ivec2(linen + max(0, n - 7), 0), 0).rgb, strong);
}
"""

## WHERE NO CLOUD COMES: the bosses' yard (its middle on the floor's plane, half as far as it reaches), and so many tiles beyond it the shade frays out.
const YARD := Vector2(88.5, 28.5)
const YARD_HALF := 9.0
const FRAYS := 6.0
const OUT := """
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform float cloudy = 0.6;
uniform vec2 run = vec2(0.0);
bool under(vec2 w) {
	vec2 g = floor(w / 2.0) * 2.0;
	vec2 b = abs(vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) * 0.5 - vec2(88.5, 28.5)) - 9.0;
	float off = length(max(b, 0.0)) / 6.0;
	return off > 0.0 && texture(clouds, (g - run) / vec2(2300.0, 1150.0)).r > cloudy + 0.45 * max(0.0, 1.0 - off);
}
"""
## (how much of the light's own drawing is left in the shade, and its colour)
const SHADE_KEEPS := 0.62
const SHADE_TINT := Color(0.8, 0.79, 0.98)

var _sheets: Array = []   # {at, along, half, line, key, up, shown, torn}
var _lines: Array = []    # {at (its beginning), along, long, sheets: [n]}
var _sways := 3
var _lifts := 5
var _gust := -1.0
var _gust_in := 9.0
var _flows: Array = []
var _tone_img: Image
var _tone_was: Image
var _beat := -1
var _way: Node2D
var _warp := -9.0
## (the two behind the cloth: on which line, how far along it, which way, how much of them is seen, how long he has stood)
var line := -1
var along := 0.0
var _goes := 1.0
var _seen_k := 0.0
var _stood := 0.0
var _rest_for := 3.0
var _last := -1
var _over: Array = []
var _mats2: Array = []
var _figs := {}
var _was := Vector2.INF
var _heart := 0.0
var _beats := 0
var _torn_t := -1.0
var _row := -1
var _great := -1.0
var _great_done := false
var _klak := false
var _wave := -1.0
var _wave_in := 6.0
var _wave_from := 0.0
var _last_shade: Polygon2D
## (how near the camera was as it was torn: once it comes in for their entrance, nothing of the cloth is left in the air)
var _near_by := 1.0
## (those who stand still on a line's own ground, asked for twice a second: the cloth lies over nobody)
var _still: Array = []
var _still_in := 0.0


static func here(on: Array, where: String, name: String) -> bool:
	return on.has(13) and where == "floor13" and made(HERE, name)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(2.5, 1.4)
	in_shade = Color(0.84, 0.82, 1.02)
	in_light = Color(1.16, 1.09, 0.98)
	day_shade = in_shade
	day_light = in_light
	night_cast = Vector3(0.235, 0.21, 0.385)
	day_cast = night_cast
	thrown = Color(0.72, 0.56, 0.36)
	wind = 1.0
	cloudy = 0.6
	run_by = Vector2(30, 13)
	run = Vector2(-300, 120)
	clouded = OUT
	await super(place, back, floor_layer)
	# (ground on every side: the sky is never seen, only its clouds' shade)
	_deep[0].visible = false
	var more: Dictionary = head["more"]
	_shade_shows()
	_sways = int(more["sways"])
	_lifts = int(more["lifts"])
	_flows = more["flows"]
	_tone_was = _tones.get_image()
	_tone_img = _tone_was.duplicate()
	for l in more["lines"]:
		_lines.append({"at": Vector2(l["x"], l["y"]), "along": str(l["along"]), "long": 0.0, "sheets": []})
	for n in more["sheets"].size():
		var q: Array = more["sheets"][n]
		var L: Dictionary = _lines[int(q[0])]
		L["sheets"].append(n)
		var mid := Vector2(q[1], q[2])
		L["long"] = maxf(L["long"], (mid - L["at"]).length() + float(q[4]) * 0.5)
		_sheets.append({"at": mid, "along": str(q[3]), "half": float(q[4]) * 0.5, "line": int(q[0]), "key": "sheet%d" % n, "up": 0.0, "torn": false})
	_last = int(more.get("last", -1))
	_row = int(more["great"])
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("corn", int(more["corn"]))
	# (a pole that stands on open ground is a thing one goes round, as a basket is)
	for p in more["poles"]:
		main.map.walk[int(p[1]) * main.map.w + int(p[0])] = 0
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]) + 0.5, float(main.map.waypoint["y"]) + 0.5) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	# (the lobster and the crane, where they are the ones who wait there: tools/pair_shadows.ts)
	var whose := HERE + ("shadows_simple.solid" if preload("res://scripts/pair_anew.gd").PAIR_ANEW else "shadows.solid")
	var two: Array = _open(whose)
	_figs = two[0]["figures"]
	var outlines := ImageTexture.create_from_image(_numbers(whose, two[1], two[0]["at"]))
	if _last >= 0:
		# (the last sheet's shadow over the lane, till it is torn away)
		var q: Dictionary = _lines[_last]
		_last_shade = Polygon2D.new()
		for c in [[0.25, 0.3], [float(q["long"]), 0.3], [float(q["long"]), 3.0], [0.25, 3.0]]:
			var g: Vector2 = q["at"] + (Vector2(c[0], 0) if q["along"] == "x" else Vector2(0, c[0])) + FALL * float(c[1])
			_last_shade.polygon += PackedVector2Array([Iso.to_screen(g.x, g.y)])
		_last_shade.color = Color(night_cast.x, night_cast.y, night_cast.z, 0.66)
		_flat.add_child(_last_shade)
	for i in 2:
		var m := _mat(SHADE)
		m.set_shader_parameter("fig", outlines)
		m.set_shader_parameter("linen", int(more["linen"]))
		_mats2.append(m)


## THE CLOUDS: few and large, their rims torn. (The yard's own, that this place borrowed, are laid on a grid: their rims ran straight for half a screen.) As much of the
## ground lies under them as did.
func _lay_sky(place: Node2D, back: Node2D, sh: Array) -> void:
	await super(place, back, sh)
	var made: Array = await Ahead.aside(_torn.bind(_clouds, cloudy))
	_clouds = made[0]
	cloudy = made[1]
	_clouds_tex = ImageTexture.create_from_image(_clouds)


## (of no thread's own: [the clouds, from how bright a dot of them on it is one], as much of them as of the yard's `of` from `from` on)
static func _torn(of: Image, from: float) -> Array:
	var was := _spread(of)
	var n := FastNoiseLite.new()
	n.seed = 13
	n.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	n.frequency = 0.0042
	n.fractal_octaves = 4
	n.fractal_gain = 0.4
	n.domain_warp_enabled = true
	n.domain_warp_amplitude = 46.0
	n.domain_warp_frequency = 0.012
	# (twice as wide as high on the picture, as what lies on the ground is)
	var i := n.get_seamless_image(512, 512, false, false, 0.2)
	i.convert(Image.FORMAT_L8)
	var now := _spread(i)
	var share := 0.0
	for k in range(int(from * 255.0) + 1, 256):
		share += was[k]
	var sum := 0.0
	var thick := 1.0
	for k in range(255, 0, -1):
		sum += now[k]
		if sum >= share:
			thick = float(k) / 255.0
			break
	print_verbose("floor 13's clouds: %.2f of the ground under them, from %.3f on" % [sum, thick])
	return [i, thick]


## (which share of a picture's dots has each brightness)
static func _spread(i: Image) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(256)
	# (one byte a dot, R8 or L8)
	var d := i.get_data()
	for k in range(0, d.size(), 7):
		out[d[k]] += 7.0 / d.size()
	return out


## THE STONES SHOW THROUGH: a tone in the light (six to nine of a stuff's nine) keeps two thirds of its step over the shade's lightest in a cloud's shade, cooler;
## what lay in the shade already, and what gives light, stays. (As baked they were pressed into one tone, and the paving was a plain sheet.)
func _shade_shows() -> void:
	var i := _tones.get_image()
	for m in 28:
		var base := 1 + m * 9
		if base + 8 >= 256 or i.get_pixel(base + 7, 0).is_equal_approx(i.get_pixel(base + 7, 1)):
			continue
		var five := i.get_pixel(base + 4, 0)
		for t in range(5, 9):
			var c := five.lerp(i.get_pixel(base + t, 0), SHADE_KEEPS)
			i.set_pixel(base + t, 1, Color(c.r * SHADE_TINT.r, c.g * SHADE_TINT.g, c.b * SHADE_TINT.b))
	_tones.update(i)


func under_cloud(at: Vector2) -> bool:
	var w := Iso.to_world(at)
	var off := ((w - YARD).abs() - Vector2(YARD_HALF, YARD_HALF)).max(Vector2.ZERO).length() / FRAYS
	if _clouds == null or off <= 0.0:
		return false
	var q := (at - run) / CLOUDS_WIDE * Vector2(_clouds.get_size())
	return _clouds.get_pixel(posmod(int(q.x), _clouds.get_width()), posmod(int(q.y), _clouds.get_height())).r > cloud_at() + 0.45 * maxf(0.0, 1.0 - off)


## (the low sun lays a figure's breadth straight across the screen)
func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(1.0, 0.0)


## THE LOBSTER AND THE CRANE throw a pale shade and a short one, not half as dark as the others' nor two thirds as long, and in their yard the hero does so too: the one dark shade on its floor is the
## one that says where something comes down out of the sky (act2/pair/duet.gd, which lays a soft oval under each).
const THEIRS := {"long": 0.62, "dark": 0.44}
var _long := 1.0


func _fall_at(_w: Vector2) -> Vector2:
	return FALL * _long


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var k := 0.0
	if m != hero:
		k = 1.0 if m.get("h2") != null and m.h2.get("duet") != null else 0.0
	elif preload("res://scripts/pair_anew.gd").PAIR_ANEW:
		k = 1.0 - smoothstep(0.0, 2.0, ((hero.world - YARD).abs() - Vector2(YARD_HALF, YARD_HALF)).max(Vector2.ZERO).length())
	_long = lerpf(1.0, float(THEIRS["long"]), k)
	super._light_one(m, dt, seen)
	_long = 1.0
	if k > 0.0 and _shades.has(m.get_instance_id()):
		(_shades[m.get_instance_id()][1] as Sprite2D).self_modulate.g = lerpf(1.0, float(THEIRS["dark"]), k)


## (the corn's wave is the same dots, a tone or two lighter: in the ground's picture and in what stands)
func _materials() -> void:
	super()
	for m in [_ground_mat, _stand_mat]:
		var code: String = m.shader.code
		code = code.replace("void vertex()", CORN + "void vertex()")
		code = code.replace("	COLOR = n == 0 ? vec4(0.0)", "	n = lit(n, at);\n	COLOR = n == 0 ? vec4(0.0)").replace("	float a = 1.0;", "	if (live == 0) n = lit(n, at);\n	float a = 1.0;")
		var sh := Shader.new()
		sh.code = code
		m.shader = sh


func held() -> String:
	return "%.1f MB held (ground %d blocks %.1f, what stands %.1f, the light and the clouds %.1f)" % [(_most * BLOCK * BLOCK + _sheet.get_width() * _sheet.get_height() + _floor.get_width() * _floor.get_height() + 131072.0) / 1048576.0, _most, _most * BLOCK * BLOCK / 1048576.0, _sheet.get_width() * _sheet.get_height() / 1048576.0, (_floor.get_width() * _floor.get_height() + 131072.0) / 1048576.0]


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	_run_water()
	var foes := _foes()
	_wash(dt, foes)
	_shadows(dt, foes)
	_hammers(dt)
	_corn(dt)
	_show("wheel0", int(_t * 8.0) % int(head["more"]["turns"]))
	if _way.position != Vector2.INF and _way.position.distance_squared_to(_mid()) < 640000.0:
		_way.queue_redraw()


## Whoever is awake near him.
func _foes() -> Array:
	var out: Array = []
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.visible and m.world.distance_squared_to(hero.world) < 220.0:
				out.append(m)
	return out


# --- the water ---

func _run_water() -> void:
	var b := int(_t * 11.0)
	if b == _beat:
		return
	_beat = b
	for r in _flows:
		for i in 9:
			for y in 2:
				_tone_img.set_pixel(int(r) + i, y, _tone_was.get_pixel(int(r) + posmod(i - b, 9), y))
	_tones.update(_tone_img)


# --- the corn ---

func _corn(dt: float) -> void:
	if _wave < 0.0:
		_wave_in -= dt
		if _wave_in > 0.0 or _great >= 0.0:
			return
		_wave = 0.0
	_wave += dt
	var mid := _mid()
	# (it is the world's, not the screen's: begun beyond the screen's upper edge, it goes on whatever he does)
	if _wave <= dt:
		_wave_from = mid.x * 0.42 + mid.y - 700.0
	var at := _wave_from + _wave * 210.0
	if _wave > 8.0:
		_wave = -1.0
		_wave_in = 9.0 + 7.0 * _rand(int(_t), 5)
		at = -99999.0
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("wave", at)


# --- the washing ---

func _wash(dt: float, foes: Array) -> void:
	_gust_in -= dt
	if _gust_in < 0.0 and _great < 0.0:
		_gust_in = 13.0 + 6.0 * _rand(int(_t), 3)
		_gust = 0.0
	if _gust >= 0.0:
		_gust += dt
		if _gust > 3.4:
			_gust = -1.0
	_still_in -= dt
	if _still_in < 0.0 and monsters != null:
		_still_in = 0.5
		_still = monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_squared_to(hero.world) < 600.0).map(func(m): return m.world)
	var mid := _mid()
	for n in _sheets.size():
		var s: Dictionary = _sheets[n]
		if s["torn"]:
			continue
		var at: Vector2 = Iso.to_screen(s["at"].x, s["at"].y)
		if absf(at.x - mid.x) > 900.0 or absf(at.y - mid.y) > 560.0:
			continue
		var want := 0.0
		if _beside(s, hero.world, 1.5):
			want = 1.0
		for m in foes:
			if want < 1.0 and (_beside(s, m.world, 1.5) or _before(s, m.world) or _before(s, hero.world)):
				want = 1.0
		for w in _still:
			if want < 1.0 and _beside(s, w, 0.7):
				want = 1.0
		if _gust >= 0.0:
			# (it comes over from where the sun is: the further down the screen, the later)
			var u := _gust - (at.y - mid.y + 330.0) / 520.0 - 0.25 * _rand(n, 9)
			if u > 0.0 and u < 1.0:
				want = maxf(want, 0.75 * sin(u * PI))
		if s["line"] == line and _rest_for > 0.0 and _seen_k > 0.0 and _stood > 0.0:
			want = 1.0
		if s["line"] == _row and _great >= 0.0:
			want = 1.0 if _great > G_GUST else 0.0
		s["up"] = move_toward(s["up"], want, dt / (0.34 if want > s["up"] else 0.75))
		var k := int(_t * 1.5 + _rand(n, 4) * 3.0) % _sways
		if s["up"] > 0.04:
			var j := ceili(s["up"] * _lifts)
			if j == _lifts and int(_t * 6.0 + n) % 2 == 0:
				j -= 1
			k = _sways + j - 1
		_show(s["key"], k)


## Whether somebody is so near a sheet that it gives way to him.
static func _beside(s: Dictionary, w: Vector2, by: float) -> bool:
	var d: Vector2 = w - s["at"]
	return absf(d.x if s["along"] == "x" else d.y) < float(s["half"]) + 0.6 and absf(d.y if s["along"] == "x" else d.x) < by


## Whether it would hang before somebody who fights: nearer the eye than he is, over where he is seen.
static func _before(s: Dictionary, w: Vector2) -> bool:
	var a := Iso.to_screen(s["at"].x, s["at"].y)
	var b := Iso.to_screen(w.x, w.y)
	return a.y > b.y - 30.0 and a.y < b.y + 190.0 and absf(a.x - b.x) < float(s["half"]) * 32.0 + 60.0


# --- the shadows ---

func _boss(kind: String):
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.kind == kind and not m.dead:
				return m
	return null


## How far along line `l` a place of the screen's breadth is.
func _on_line(l: Dictionary, sx: float) -> float:
	var a: Vector2 = Iso.to_screen(l["at"].x, l["at"].y)
	return (sx - a.x) / (32.0 if l["along"] == "x" else -32.0)


func _pick() -> int:
	var hp := Iso.to_screen(hero.world.x, hero.world.y)
	var mid := _mid()
	var best := -1
	var bd := INF
	for i in _lines.size():
		var l: Dictionary = _lines[i]
		if i == _last or i == _row or l["sheets"].is_empty() or float(l["long"]) < 2.9 or _sheets[l["sheets"][0]]["torn"]:
			continue
		var m: Vector2 = l["at"] + (Vector2(l["long"], 0) if l["along"] == "x" else Vector2(0, l["long"])) * 0.5
		var p := Iso.to_screen(m.x, m.y)
		# (beyond him, never between him and the eye; whole on the screen)
		if p.y > hp.y - 24.0 or p.y < mid.y - 190.0 or absf(p.x - mid.x) > 520.0:
			continue
		var d := absf(p.x - hp.x - (hero.face.x - hero.face.y) * 90.0) + (hp.y - p.y) * 0.8 - float(l["long"]) * 14.0
		if d < bd:
			bd = d
			best = i
	return best


func _shadows(dt: float, foes: Array) -> void:
	var gone: Vector2 = hero.world - _was if _was != Vector2.INF else Vector2.ZERO
	_was = hero.world
	if gone.length() > 2.0:
		gone = Vector2.ZERO
	var step := (gone.x - gone.y) * 32.0
	var moving := gone.length() > dt * 0.6
	var near_hall: bool = hero.world.distance_to(HALL) < 17.0
	if near_hall and _last >= 0 and _torn_t < 0.0:
		_wait_on_last(dt, foes)
		return
	if _torn_t >= 0.0:
		_tear(dt)
	if _great >= 0.0 or (not _great_done and foes.is_empty() and _by_row()):
		_great_goes(dt, foes)
		return
	_rest_for -= dt
	if line >= 0 and (not foes.is_empty() or near_hall):
		_seen_k = move_toward(_seen_k, 0.0, dt / 0.2)
		if _seen_k == 0.0:
			line = -1
			_rest_for = 4.0
	elif line >= 0 and _stood > 1.5:
		# (the wind lifts the cloth, and nobody is there)
		if _rest_for <= 0.0:
			_rest_for = 1.6
			if main.sfx != null:
				main.sfx.play("gust", -7.0)
		_seen_k = move_toward(_seen_k, 0.001, dt / 0.16)
		if _rest_for < 0.5:
			line = -1
			_seen_k = 0.0
			_stood = 0.0
			_rest_for = 5.0
	elif line >= 0:
		_seen_k = move_toward(_seen_k, 1.0, dt / 0.25)
		_rest_for = 0.0
		var l: Dictionary = _lines[line]
		if absf(step) > 0.3:
			_goes = signf(step) * (1.0 if l["along"] == "x" else -1.0)
		along += (step / 32.0) * (1.0 if l["along"] == "x" else -1.0)
		_stood = 0.0 if moving else _stood + dt
		if along < -2.2 or along > float(l["long"]) + 2.2:
			line = -1
			_seen_k = 0.0
			_rest_for = 0.35
	elif foes.is_empty() and moving and _rest_for <= 0.0 and not near_hall and _boss("scraper") != null:
		line = _pick()
		_stood = 0.0
		if line >= 0:
			var l: Dictionary = _lines[line]
			var way := 1.0 if l["along"] == "x" else -1.0
			_goes = (signf(step) if absf(step) > 0.1 else 1.0) * way
			# (they are there already, a little before him, on the cloth)
			along = clampf(_on_line(l, Iso.to_screen(hero.world.x, hero.world.y).x) + _goes * 1.2, 0.8, float(l["long"]) - 0.8)
			if along * _goes > (float(l["long"]) * 0.7 if _goes > 0.0 else -float(l["long"]) * 0.3):
				along = float(l["long"]) * (0.35 if _goes > 0.0 else 0.65)
		else:
			_rest_for = 0.3
	_draw_shadows(moving)


## Whether he goes by the great row, before it, the whole of it on his screen.
func _by_row() -> bool:
	if _row < 0 or _boss("scraper") == null:
		return false
	var d: Vector2 = hero.world - _lines[_row]["at"]
	return d.y > 1.7 and d.y < 7.5 and d.x > 2.0 and d.x < 13.0


func _great_goes(dt: float, foes: Array) -> void:
	if _great < 0.0:
		_great = 0.0
		_klak = false
		_seen_k = 0.0
	_great += dt
	if not foes.is_empty() or hero.world.distance_to(HALL) < 17.0:
		# (never while anything is at him: another time, if he comes by again)
		_great = -1.0
		_rest_for = 4.0
		line = -1
		_seen_k = 0.0
		_draw_shadows(false)
		return
	line = _row
	_seen_k = clampf(_great / 0.3, 0.0, 1.0) if _great < G_GUST + 0.12 else maxf(0.0, 1.0 - (_great - G_GUST - 0.12) / 0.16)
	if not _klak and _great > G_BEAK + 0.32:
		_klak = true
		if main.sfx != null:
			main.sfx.play("scraper_claw", -4.0)
			if main.sfx.last_player != null:
				main.sfx.last_player.pitch_scale = 1.5
	if _great > G_GUST and _great - dt <= G_GUST and main.sfx != null:
		main.sfx.play("gust", 0.0)
	_draw_shadows(false)
	if _great > G_GUST + 2.2:
		_great = -1.0
		_great_done = true
		line = -1
		_seen_k = 0.0
		_rest_for = 5.0


## Which picture of the great moment: the Scraper's ten (rest, rising, risen, the claw opening in five), the Quill's seven (up, bending, bent and shut, the beak parting).
func _great_pic(i: int) -> int:
	if i == 0:
		if _great < G_OPENS:
			return clampi(int((_great - G_UP) / (G_OPENS - G_UP) * 5.0) + 1, 0, 5)
		return clampi(5 + int((_great - G_OPENS) / 0.42), 5, 9)
	if _great < G_BEAK:
		return clampi(int((_great - G_BENDS) / 0.3) + 1, 0, 3)
	var u := _great - G_BEAK
	return 3 + (clampi(int(u / 0.08), 0, 3) if u < 0.32 else 0)


## Before the beating floor: on the last sheet they stand; as he comes to it, it is torn away.
func _wait_on_last(dt: float, foes: Array) -> void:
	var l: Dictionary = _lines[_last]
	line = _last
	along = 2.7
	_goes = -1.0
	_stood = 0.0
	_seen_k = move_toward(_seen_k, 1.0 if foes.is_empty() else 0.0, dt / 0.3)
	var m: Vector2 = l["at"] + (Vector2(l["long"], 0) if l["along"] == "x" else Vector2(0, l["long"])) * 0.5
	if hero.world.distance_to(m) < 5.8 or hero.world.distance_to(HALL) < 11.5:
		_torn_t = 0.0
		_near_by = get_viewport().get_canvas_transform().x.length()
		_seen_k = 0.0
		line = -1
		if main.sfx != null:
			main.sfx.play("gust", 0.0)
	_draw_shadows(false)


func _tear(dt: float) -> void:
	if _torn_t > 1.6 and not _movers[_sheets[_lines[_last]["sheets"][0]]["key"]]["steps"].any(func(st): return st.any(func(p): return p.visible)):
		return
	_torn_t += dt
	if get_viewport().get_canvas_transform().x.length() > _near_by * 1.03:
		_torn_t = maxf(_torn_t, 1.55)
	_last_shade.color.a = 0.66 * maxf(0.0, 1.0 - _torn_t / 0.5)
	for n in _lines[_last]["sheets"]:
		var s: Dictionary = _sheets[n]
		s["torn"] = true
		var k := _sways + clampi(int(_torn_t * 14.0), 0, _lifts - 1)
		_show(s["key"], k)
		# (off its line and away over the hall's edge, turning as it goes)
		var u := maxf(0.0, _torn_t - 0.3)
		for st in _movers[s["key"]]["steps"]:
			for p in st:
				if not p.has_meta("home"):
					p.set_meta("home", p.offset)
				p.offset = p.get_meta("home") + (Vector2(150.0 * u + 260.0 * u * u, -190.0 * u + 130.0 * u * u)).round()
				p.self_modulate.a = 1.0
				if _torn_t > 1.5:
					p.visible = false


func _draw_shadows(moving: bool) -> void:
	for s in _over:
		s.visible = false
	if line < 0 or _seen_k <= 0.0:
		return
	var l: Dictionary = _lines[line]
	var x: bool = l["along"] == "x"
	var axis := Vector2(1, 0) if x else Vector2(0, 1)
	var used := 0
	for i in 2:
		# (the thin quick one skips round the other: before it, behind it, never still for long while they go)
		var u := along + (0.0 if i == 0 else (4.7 * _goes * clampf(cos(_t * 0.4) * 5.0 + 2.0, -1.0, 1.0) if line != _last else 4.4))
		var P: Array = _figs[["scraper", "quill"][i]]["%s_%s" % ["on" if _goes > 0.0 else "back", "walk" if moving else "idle"]]
		var f: Array = P[int(_t * (12.0 if moving else 2.0) * (1.0 if i == 0 else 1.25)) % P.size()]
		var w: Vector2 = l["at"] + axis * u
		var turned := not x
		if _great >= 0.0:
			# (the two face one another: the Scraper turned about)
			P = _figs[["scraper", "quill"][i]]["great"]
			f = P[_great_pic(i)]
			w = l["at"] + axis * float(G_AT[i])
			turned = i == 0
		var foot := Iso.to_screen(w.x, w.y) + Vector2(0, (LOW_BIG - (10.0 if _great >= 0.0 else 0.0)) if line in [_row, _last] else LOW)
		var k: float = f[6]
		var size := Vector2(f[2], f[3]) * k
		var m: ShaderMaterial = _mats2[i]
		# (along the other way of the map they go the other way of the screen: turned over)
		var at := foot + Vector2(-f[4] - f[2] if turned else f[4], f[5]) * k
		m.set_shader_parameter("reg", Vector4(f[0], f[1], f[2], f[3]))
		m.set_shader_parameter("box", Vector4(at.x, at.y, size.x, size.y))
		m.set_shader_parameter("flip", turned)
		m.set_shader_parameter("strong", _seen_k)
		var r := Rect2(at, size)
		for q in l["sheets"]:
			var mv: Dictionary = _movers[_sheets[q]["key"]]
			if int(mv["shown"]) < 0:
				continue
			for p in mv["steps"][int(mv["shown"])]:
				if not r.intersects(Rect2(p.position + p.offset, p.region_rect.size)):
					continue
				if used >= _over.size():
					var o := Sprite2D.new()
					o.texture = _sheet
					o.centered = false
					o.region_enabled = true
					stands.add_child(o)
					_over.append(o)
				var o: Sprite2D = _over[used]
				used += 1
				o.material = m
				o.region_rect = p.region_rect
				o.position = p.position + Vector2(0, 0.05 + 0.02 * i)
				o.offset = p.offset - Vector2(0, 0.05 + 0.02 * i)
				o.visible = true


# --- the hammers ---

## Two beats and a rest, like a heart; low and far where he comes in, at the hall's edge under his feet. Silent once they fight.
func _hammers(dt: float) -> void:
	if main.sfx == null:
		return
	_heart -= dt
	if _heart > 0.0:
		return
	_beats += 1
	_heart = 0.3 if _beats % 2 == 1 else 1.35
	var b = _boss("scraper")
	if hero.world.distance_to(HALL) < 12.0 or b == null:
		return
	var k: float = clampf(1.0 - hero.world.distance_to(HALL) / 95.0, 0.0, 1.0)
	main.sfx.play("golem_hammer", lerpf(-27.0, -9.0, k) - (3.0 if _beats % 2 == 0 else 0.0))
	if main.sfx.last_player != null:
		main.sfx.last_player.pitch_scale = 0.62 if _beats % 2 == 1 else 0.54


# --- what the look is told ---

## (the bells by their states: act2/bells.gd; the way on)
func clear_variant(name: String) -> void:
	_show(name + "0", 0)


func show_variant(name: String, k: float) -> void:
	var m = _movers.get(name + "0")
	if m != null:
		_show(name + "0", clampi(roundi(k * (m["steps"].size() - 1)), 0, m["steps"].size() - 1))


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


## THE WAYPOINT, let into the stubble on a flat stone: a ring, eight marks in it, and light that goes up; a warp on it, a column of light.
func _draw_way() -> void:
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(Vector2(cos(TAU * i / 24.0) * 34.0, sin(TAU * i / 24.0) * 17.0))
	_way.draw_colored_polygon(dark, Color(0.05, 0.10, 0.20, 0.9))
	for i in 72:
		var u := TAU * i / 72.0
		var c := Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a)
		_way.draw_rect(Rect2(Vector2(cos(u) * 28.0, sin(u) * 14.0).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), c)
	for i in 8:
		var u := TAU * (i + 0.5) / 8.0
		for r in range(8, 22, 3):
			_way.draw_rect(Rect2(Vector2(cos(u) * r, sin(u) * r * 0.5).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.06, 0.62, 0.78, a))
	for i in 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
		_way.draw_rect(Rect2(Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))
	var w := _t - _warp
	if w >= 0.0 and w < 0.45:
		var wide: float = [4.0, 20.0, 40.0, 72.0, 66.0, 40.0, 18.0, 8.0, 4.0][mini(int(w * 20.0), 8)]
		for q in [[1.0, Color("#0e6a80")], [0.8, Color("#22c4d8")], [0.5, Color("#a8fff4")], [0.28, Color.WHITE]]:
			var h: float = roundf(wide * float(q[0]) / 2.0)
			_way.draw_rect(Rect2(Vector2(-h, -210.0 + h * 0.5), Vector2(h * 2.0, 210.0 - h * 0.5)), q[1])
