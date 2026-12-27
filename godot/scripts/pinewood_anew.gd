## THE PINEWOOD ANEW: floor 9 and its two lairs (src/art/pinewood_anew.ts and pinewood_things.ts made it; solid_place.gd draws it: read its head).
## Behind places_anew.gd, off (`--placesanew=9`): off, nothing here is ever made. What only this place has:
##   THE ROOF OF NEEDLES (`ROOF`): the place is baked in full sun; a picture of coins of light (shared.solid `clouds`), held against how thick the roof is
##     there (`region`, red), says which dots the sun reaches. Two layers of it sway against each other: the coins swim, over the grass and over him.
##     Now and then a wind: they all run one way (`_wind`). Toward the Stag (`region`, green) they grow large and stand still.
##   THREE HOURS (`region`, blue and alpha): over the wolf's glade it is night, over the trolls' camp a light, quiet afternoon: the same dots by other lists of
##     colours (`hours`), mixed along the lane. The light's way there is its own (`WAYS`: figures' shadows; the bake has the same).
##   THE WOOD LOOKS BACK (`_eyes`): in a hollow trunk an eye opens, gold, follows him and shuts. In the dead wood they all blink at once.
##   A HERD far off between the trunks: grazing; as he comes near all heads are up. THE MOONBEAM, the mist and the camp's smoke; the river runs.
##   THE CAMP'S PIECES (palisade, barricades, lean-tos) can go down and pines at its edge be torn out, for its chieftain's fight: `camp_pieces()`, `camp_down(mover)`.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/pinewood_anew/"
## (the light's way over the floor: by day, in the glade, in the camp: pinewood_anew.ts SUN, MOONWAY, LOW)
const WAYS := [Vector2(0.62, -0.46), Vector2(1.0, 0.2), Vector2(0.42, -0.3)]
const CAMP_CAST := Vector3(0.27, 0.35, 0.25)
const COINS := Vector2(640, 320)
## (how far a coin's half light reaches past it; where its edge is)
const ROOF := """
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform sampler2D region : filter_linear, repeat_disable;
uniform vec2 rsize = vec2(1.0);
uniform vec2 sway1 = vec2(0.0);
uniform vec2 sway2 = vec2(0.0);
uniform float cloudy = 0.6;
uniform vec2 run = vec2(0.0);
vec4 where_at(vec2 w) {
	vec2 g = floor(w / 2.0) * 2.0;
	return texture(region, vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) * 0.5 / rsize);
}
float through(vec2 w, vec4 q) {
	if (q.r < 0.02) return 1.0;
	vec2 g = floor(w / 2.0) * (q.g > 0.6 ? 0.55 : 1.0);
	float swims = 1.0 - smoothstep(0.4, 0.6, q.g);
	return max(texture(clouds, (g + sway1 * swims) / vec2(640.0, 320.0)).r, texture(clouds, (g + sway2 * swims + vec2(211.0, 97.0)) / vec2(640.0, 320.0)).r * 0.92) - q.r;
}
bool under(vec2 w) { return through(w, where_at(w)) < -0.06; }
"""
const HUE := """
vec3 hue(int n, vec2 w) {
	vec4 q = where_at(w);
	float t = through(w, q);
	vec3 c = texelFetch(tones, ivec2(n, t > -0.06 ? 0 : 1), 0).rgb;
	if (t > -0.16 && t <= -0.06) c = (c + texelFetch(tones, ivec2(n, 0), 0).rgb) * 0.5;
	if (q.b > 0.08) c = mix(c, texelFetch(tones, ivec2(n, 3), 0).rgb, floor(q.b * 6.0 + 0.5) / 6.0);
	if (q.a > 0.08) c = mix(c, texelFetch(tones, ivec2(n, 4), 0).rgb, floor(q.a * 6.0 + 0.5) / 6.0);
	return c;
}
"""
## MIST over the glade's ground, and smoke: torn heaps in two flat steps, made of the coins' picture; the mist is cut to the glade by `region`.
const MIST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform sampler2D region : filter_linear, repeat_disable;
uniform vec2 rsize = vec2(1.0);
uniform vec2 mid;
uniform vec2 reach;
uniform float t;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0;
	float d = length((g - mid) / reach);
	float a = texture(clouds, vec2(g.x * 0.42 - t * 5.0, g.y * 1.1) / vec2(1280.0, 640.0)).r;
	float b = texture(clouds, vec2(g.x * 0.23 + t * 3.0, g.y * 0.7 + 90.0) / vec2(1280.0, 640.0)).r;
	float h = a * 0.5 + b * 0.8 - smoothstep(0.55, 1.0, d) * 0.9 - 0.36;
	COLOR = h > 0.24 ? vec4(0.70, 0.78, 0.88, 0.62) : h > 0.10 ? vec4(0.52, 0.61, 0.76, 0.46) : vec4(0.0);
}
"""
const SMOKE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform float t;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	// (at: from the fire's middle, up is below 0; it widens and leans as it goes up)
	vec2 g = floor(at / 2.0) * 2.0;
	float u = -g.y / 330.0;
	float lean = 70.0 * u * u + 9.0 * sin(t * 0.7 + u * 5.0) * u;
	float wide = 10.0 + 62.0 * u;
	float x = (g.x - lean) / wide;
	float n = texture(clouds, vec2((g.x - lean) * (0.9 - 0.4 * u), g.y * 0.8 + t * 46.0) / vec2(320.0, 320.0)).r * 0.75 + texture(clouds, vec2((g.x - lean) * 0.35 + 60.0, g.y * 0.4 + t * 30.0) / vec2(320.0, 320.0)).r * 0.6;
	float h = n * (1.0 - x * x) - 0.22 - 0.5 * u * u;
	vec3 c = mix(vec3(0.62, 0.63, 0.62), vec3(0.84, 0.86, 0.82), clamp(u * 1.2 + 0.25, 0.0, 1.0));
	COLOR = u < 0.0 || u > 1.0 || h < 0.0 ? vec4(0.0) : vec4(h > 0.22 ? c * 1.1 : c, (0.5 - 0.45 * u) * step(0.03, u));
}
"""

var _region: Image
var _region_tex: Texture2D
var _roofed: Array = []
var _sway1 := Vector2.ZERO
var _sway2 := Vector2.ZERO
var _ran := 0.0
var _gust := -1.0
var _gust_in := 7.0
var _flows: Array = []
var _tone_img: Image
var _tone_was: Image
var _beat := -1
var _way: Node2D
var _warp := -9.0
var _eyes: Array = []      # {at (dots), hole, dead, open, left, rest, node}
var _blink := 0.0
var _blink_in := 5.0
var _mist: Polygon2D
var _smoke: Polygon2D
var _beam := Vector2.INF
## (its moonbeam: out while the wolf is fought, or its blades of light lay across it: act1/wolf_ground.gd)
var beam_on := true
var _beam_k := 1.0
var _lift_t := 0.0
## (the fog the wolf fights with is its own fight's: it puts this one away)
var mist := true


## THE GLADE GROWS DARK, `k` 0 to 1 (the Mist Wolf's ring of eyes: act1/wolf_ground.gd): its hour's colours, in eight steps.
const HUSHED := Color(0.40, 0.42, 0.56)
var _hush := 0


func hushed(k: float) -> void:
	var n := roundi(k * 8.0)
	if n == _hush or _tone_img == null:
		return
	_hush = n
	var by := Color.WHITE.lerp(HUSHED, n / 8.0)
	for x in 256:
		var c := _tone_was.get_pixel(x, 3)
		_tone_img.set_pixel(x, 3, Color(c.r * by.r, c.g * by.g, c.b * by.b))
	_tones.update(_tone_img)


## (the ground's stuffs, as pinewood_anew.ts numbers them: grass, sere, dead, earth, moss, fern, litter; and what the moon makes of them)
const MOONGREEN := [0, 1, 2, 3, 11, 12, 22]
const MOON := [Color("#0e1a28"), Color("#1e323e"), Color("#3a545a"), Color("#5c7a7a"), Color("#88a69e"), Color("#cee0d6")]


static func here(on: Array, where: String, name: String) -> bool:
	return on.has(9) and where == "floor9" and made(HERE, name)


## (where it lies and how its light is: another dress of the same floor has its own, autumn_wood.gd)
func _dressed() -> void:
	dir = HERE
	FALL = WAYS[0]
	night_cast = Vector3(0.13, 0.17, 0.27)
	thrown = Color(0.45, 0.42, 0.30)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	_dressed()
	day_cast = night_cast
	run_by = Vector2.ZERO
	await super(place, back, floor_layer)
	# (ground on every side: the sky is never seen)
	_deep[0].visible = false
	var more: Dictionary = head["more"]
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]) + 0.5, float(main.map.waypoint["y"]) + 0.5) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	for e in more["eyes"]:
		var n := Node2D.new()
		n.position = Iso.to_screen(e[0], e[1]) - Vector2(0, float(e[2]) * ZPX)
		_flat.add_child(n)
		var q := {"world": Vector2(e[0], e[1]), "dead": float(e[3]), "open": 0.0, "stays": 0.0, "rest": 0.0, "node": n, "look": Vector2.ZERO}
		n.draw.connect(_draw_eye.bind(q))
		_eyes.append(q)
	var g: Array = more["glade"]
	_mist = _cloth(MIST, Iso.to_screen(g[0], g[1]), Vector2(float(g[2]) * 45.0, float(g[2]) * 23.0))
	_flat.add_child(_mist)
	_smoke = _cloth(SMOKE, Vector2(0, -165), Vector2(120, 165))
	_smoke.position = Iso.to_screen(more["fire"][0], more["fire"][1]) - Vector2(0, 34)
	_smoke.z_index = 2
	place.add_child(_smoke)
	_beam = Vector2(more["beam"][0], more["beam"][1])
	for i in more["camps"].size():
		_prop_shadow(_movers["camp%d" % i])
	for i in more["pulls"].size():
		_prop_shadow(_movers["pull%d" % i])


## (a sheet of a shader's own: its middle and how far it reaches)
func _cloth(code: String, mid: Vector2, reach: Vector2) -> Polygon2D:
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([mid - reach, mid + Vector2(reach.x, -reach.y), mid + reach, mid + Vector2(-reach.x, reach.y)])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	m.set_shader_parameter("clouds", _clouds_tex)
	m.set_shader_parameter("mid", mid)
	m.set_shader_parameter("reach", reach)
	p.material = m
	return p


func _materials() -> void:
	var more: Dictionary = head["more"]
	_flows = more["flows"]
	_region = Image.create_from_data(int(more["rw"]), int(more["rh"]), false, Image.FORMAT_RGBA8, Marshalls.base64_to_raw(more["region"]))
	# (and the wood behind its rock stands in the same night, further back than the glade's own reaches: the eye goes up there as it howls)
	if load("res://scripts/act1/wolf_fight.gd").in_glade():
		var mid := Vector2(more["glade"][0], more["glade"][1])
		for y in _region.get_height():
			for x in _region.get_width():
				var d := Vector2(x + 0.5, y + 0.5) - mid
				var off := d.length()
				if off > 34.0 or off < 1.0:
					continue
				var k := (1.0 - smoothstep(24.0, 33.0, off)) * smoothstep(0.25, 0.6, -(d.x + d.y) / off / sqrt(2.0))
				var c := _region.get_pixel(x, y)
				if k > c.b:
					_region.set_pixel(x, y, Color(c.r, c.g, k, c.a * (1.0 - k)))
	_region_tex = ImageTexture.create_from_image(_region)
	head["more"].erase("region")
	# (five rows: in the sun; under the roof; the live things' own; by night; in the evening)
	var was := _tones.get_image()
	_tone_was = Image.create(256, 5, false, Image.FORMAT_RGB8)
	_tone_was.blit_rect(was, Rect2i(0, 0, 256, 3), Vector2i.ZERO)
	for row in [["roofed", 1], ["nightly", 3], ["evening", 4]]:
		var c: Array = more["hours"][row[0]]
		for x in c.size():
			_tone_was.set_pixel(x, row[1], Color8(int(c[x][0]), int(c[x][1]), int(c[x][2])))
	# (the Mist Wolf's fight thought anew, off: its glade by moonlight is GREEN, as its drawn page has it: every lane cut in its fog shows it)
	if load("res://scripts/act1/wolf_fight.gd").in_glade():
		for m in MOONGREEN:
			for i in 9:
				var x: int = int(_flows[0]) + (int(m) - 13) * 9 + i
				var u := minf(4.99, pow(_tone_was.get_pixel(x, 0).get_luminance(), 0.9) * 6.3)
				_tone_was.set_pixel(x, 3, (MOON[floori(u)] as Color).lerp(MOON[mini(5, floori(u) + 1)], u - floorf(u)))
	_tone_img = _tone_was.duplicate()
	_tones = ImageTexture.create_from_image(_tone_img)
	super()


## (every material that knew of clouds knows of the roof instead)
func _mat(code: String) -> ShaderMaterial:
	var m := super(code)
	if m.shader.code.contains("bool under(vec2 w)"):
		var c: String = m.shader.code.replace(CLOUDED, ROOF + (HUE if m.shader.code.contains("uniform sampler2D tones") else ""))
		c = c.replace("texelFetch(tones, ivec2(n, under(at) ? 1 : 0), 0).rgb", "hue(n, at)")
		c = c.replace("texelFetch(tones, ivec2(n, live > 0 ? 2 : (under(at) ? 1 : 0)), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : hue(n, at))")
		var sh := Shader.new()
		sh.code = c
		m.shader = sh
		m.set_shader_parameter("region", _region_tex)
		m.set_shader_parameter("rsize", Vector2(_region.get_size()))
		_roofed.append(m)
	return m


func held() -> String:
	var mb := 1048576.0
	return "%.1f MB held (ground %d blocks %.1f, what stands %.1f, the light, the coins and the hours %.1f)" % [(_most * BLOCK * BLOCK + _sheet.get_width() * _sheet.get_height() + _floor.get_width() * _floor.get_height() + 204800.0 + _region.get_data_size()) / mb, _most, _most * BLOCK * BLOCK / mb, _sheet.get_width() * _sheet.get_height() / mb, (_floor.get_width() * _floor.get_height() + 204800.0 + _region.get_data_size()) / mb]


func _process(dt: float) -> void:
	if hero != null and is_instance_valid(hero) and _region != null:
		_hour()
		_wind(dt)
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	_run_water()
	_look_back(dt)
	_herd()
	var mid := _mid()
	if _way.position != Vector2.INF and _way.position.distance_squared_to(mid) < 640000.0:
		_way.queue_redraw()
	_mist.visible = mist and Iso.to_screen(_beam.x, _beam.y).distance_squared_to(mid) < 1960000.0
	if _mist.visible:
		_mist.material.set_shader_parameter("t", _t)
	_smoke.visible = _smoke.position.distance_squared_to(mid) < 810000.0
	if _smoke.visible:
		_smoke.material.set_shader_parameter("t", _t)


# --- the light ---

## How it is at a place: how thick the roof, how dead the wood, how much night, how much evening.
func region_at(w: Vector2) -> Color:
	var x := clampi(int(w.x), 0, _region.get_width() - 1)
	var y := clampi(int(w.y), 0, _region.get_height() - 1)
	return _region.get_pixel(x, y)


## (the shader's `through`, for a figure's own light)
func under_cloud(at: Vector2) -> bool:
	if _clouds == null or _region == null:
		return false
	var q := region_at(Vector2(at.x / 32.0 + at.y / 16.0, at.y / 16.0 - at.x / 32.0) * 0.5)
	if q.r < 0.02:
		return false
	var g := (at / 2.0) * (0.55 if q.g > 0.6 else 1.0)
	var live := 1.0 - smoothstep(0.4, 0.6, q.g)
	var a := g + _sway1 * live
	var b := g + _sway2 * live + Vector2(211, 97)
	return maxf(_coin(a), _coin(b) * 0.92) - q.r < -0.06


func _coin(p: Vector2) -> float:
	return _clouds.get_pixel(posmod(int(p.x), int(COINS.x)), posmod(int(p.y), int(COINS.y))).r


## Figures are tinted by the hour he is in.
func _hour() -> void:
	var q := region_at(hero.world)
	in_shade = Color(0.72, 0.86, 0.90).lerp(Color(0.66, 0.72, 1.0), q.b).lerp(Color(0.80, 0.88, 0.90), q.a)
	in_light = Color(1.12, 1.11, 0.98).lerp(Color(0.84, 0.92, 1.18), q.b).lerp(Color(1.04, 1.03, 0.98), q.a).lerp(Color(1.0, 0.98, 1.02), q.g * 0.7)
	day_shade = in_shade
	day_light = in_light
	# (and what they throw on the ground: over the camp's light meadow its own dark green, no black hole)
	for k in _cast_mats:
		_cast_mats[k].set_shader_parameter("shade", night_cast.lerp(CAMP_CAST, q.a))


func _fall_at(w: Vector2) -> Vector2:
	var q := region_at(w)
	return WAYS[1] if q.b > 0.5 else WAYS[2] if q.a > 0.5 else WAYS[0]


func _light_at(w: Vector2) -> float:
	var k := 0.0
	var f := _fall_at(w)
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(w + f * float(z)).r / 3.0
	return k


func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(-0.2, 0.42)


## The coins swim; every so often a wind comes over, and all of them run one way, and slow, and swim again.
func _wind(dt: float) -> void:
	_gust_in -= dt
	if _gust_in < 0.0:
		_gust_in = 12.0 + 8.0 * _rand(int(_t), 3)
		_gust = 0.0
		if main != null and main.sfx != null and region_at(hero.world).g < 0.5:
			main.sfx.play("gust", -17.0)
	if _gust >= 0.0:
		_gust += dt
		_ran += dt * 52.0 * sin(clampf(_gust / 3.0, 0.0, 1.0) * PI)
		if _gust > 3.0:
			_gust = -1.0
	_sway1 = Vector2(6.0 * sin(_t * 0.62) + 2.0 * sin(_t * 1.7) - _ran, 3.0 * cos(_t * 0.49))
	_sway2 = Vector2(-7.0 * sin(_t * 0.47 + 1.0) - _ran * 0.86, -3.0 * cos(_t * 0.66) + 1.0 * sin(_t * 1.9))
	for m in _roofed:
		m.set_shader_parameter("sway1", _sway1)
		m.set_shader_parameter("sway2", _sway2)


func _run_water() -> void:
	var b := int(_t * 11.0)
	if b == _beat:
		return
	_beat = b
	for r in _flows:
		for i in 9:
			for y in [0, 1, 3, 4]:
				_tone_img.set_pixel(int(r) + i, y, _tone_was.get_pixel(int(r) + posmod(i - b, 9), y))
	_tones.update(_tone_img)


# --- the wood looks back ---

func _boss():
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead and m.kind == "stag":
				return m
	return null


func _look_back(dt: float) -> void:
	_blink_in -= dt
	if _blink_in < 0.0:
		_blink_in = 3.4 + 2.6 * _rand(int(_t), 7)
		_blink = 0.26
	_blink = maxf(0.0, _blink - dt)
	var foes := 0
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and m.state != "sleep" and m.visible and m.world.distance_squared_to(hero.world) < 90.0:
				foes += 1
	var b = _boss()
	var fights: bool = b != null and b.state != "sleep" and b.world.distance_squared_to(hero.world) < 400.0
	# (as he sends his roots and closes the wood they are shut: nothing may be taken for his warning)
	var roots: bool = fights and b.state == "act"
	for e in _eyes:
		var d: float = e["world"].distance_to(hero.world)
		var want := 0.0
		if fights:
			want = 0.0 if roots else 1.0
		elif foes == 0 and d < 10.5 and d > 1.6:
			e["rest"] -= dt
			if e["rest"] <= 0.0:
				e["stays"] += dt
				want = 1.0
				if e["stays"] > 4.6 and e["dead"] < 0.6:
					e["stays"] = 0.0
					e["rest"] = 7.0
		else:
			e["stays"] = 0.0
		e["open"] = move_toward(e["open"], want, dt / (0.55 if want > 0.0 else 0.2))
		var n: Node2D = e["node"]
		n.visible = e["open"] > 0.02
		if n.visible:
			var to: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 30) - n.position
			e["look"] = (e["look"] as Vector2).lerp(to.normalized() * minf(1.0, to.length() / 160.0), minf(1.0, dt * 5.0))
			n.queue_redraw()


## An eye in its hollow: gold, a slit, lids of bark; it fills the hole it looks out of.
func _draw_eye(e: Dictionary) -> void:
	var n: Node2D = e["node"]
	var open: float = e["open"] * (1.0 - (sin((_blink / 0.26) * PI) if e["dead"] > 0.6 else 0.0))
	var at := (e["look"] as Vector2) * Vector2(4.0, 2.5)
	for y in range(-10, 11, 2):
		var k := 1.0 - pow(absf(y) / 11.0, 2.0)
		if k <= 0.0:
			continue
		var lid := 11.0 * open
		var half := 15.0 * sqrt(k)
		for x in range(-14, 15, 2):
			if absf(x) > half:
				continue
			var edge := lid * (1.0 - pow(absf(x) / 16.5, 2.0))
			if absf(y) > edge:
				continue
			var p := Vector2(x, y) - at
			var r := Vector2(p.x, p.y * 1.05).length()
			var c := Color("#5a2a18")
			if r < 9.6:
				c = Color("#b0641c")
			if r < 8.0:
				c = Color("#f0a72c")
			if r < 5.4:
				c = Color("#ffd866")
			if absf(p.x) < 2.0 * (1.0 - pow(p.y / 9.0, 2.0)) and absf(p.y) < 8.0:
				c = Color("#160c1c")
			elif Vector2(x + 4, y + 4).length() < 2.2:
				c = Color("#fff6d0")
			elif absf(y) > edge - 2.2:
				c = c.darkened(0.45)
			n.draw_rect(Rect2(x - 1, y - 1, 2, 2), c)


# --- the herd ---

## (true: another moves them for a while: the Troll Chieftain's end, act1/chief_anew_end.gd)
var herd_led := false


func _herd() -> void:
	var h: Array = head["more"]["herd"]
	if float(h[0]) == 0.0 or herd_led:
		return
	_show("herd0", 1 if Vector2(h[0], h[1]).distance_to(hero.world) < 13.0 else 0)


# --- the air ---

func _draw_air() -> void:
	super()
	var at := Iso.to_screen(_beam.x, _beam.y)
	_beam_k = move_toward(_beam_k, 1.0 if beam_on else 0.0, 0.02)
	if at.distance_squared_to(_mid()) > 1440000.0 or _beam_k <= 0.0:
		return
	# (his one moonbeam: blades of light side by side, out of the sky where the moon is; where it lands, a pale pool)
	var up := -Vector2((WAYS[1].x - WAYS[1].y) * 32.0, (WAYS[1].x + WAYS[1].y) * 16.0 + ZPX) * 7.0
	var breath := (0.9 + 0.1 * sin(_t * 0.6)) * _beam_k
	for y in range(-30, 31, 2):
		var half := roundf(sqrt(1.0 - pow(y / 31.0, 2.0)) * 31.0 + 2.0 * sin(y * 0.9)) * 2.0
		_air.draw_rect(Rect2(at + Vector2(-half, y), Vector2(half * 2.0, 2)), Color(0.72, 0.84, 1.0, 0.2 * breath))
	for b in [[-56.0, -34.0, 0.15], [-26.0, 12.0, 0.25], [18.0, 32.0, 0.18], [40.0, 58.0, 0.12]]:
		for i in 6:
			var u := i / 6.0
			var v := (i + 1) / 6.0
			var a: float = float(b[2]) * (1.0 - u) * breath
			_air.draw_colored_polygon(PackedVector2Array([at + up * u + Vector2(b[0], 0) * (1.0 - 0.25 * u), at + up * u + Vector2(b[1], 0) * (1.0 - 0.25 * u), at + up * v + Vector2(b[1], 0) * (1.0 - 0.25 * v), at + up * v + Vector2(b[0], 0) * (1.0 - 0.25 * v)]), Color(0.70, 0.82, 1.0, a))
	for i in 16:
		var u := fposmod(_t * 0.03 * (0.6 + _rand(i, 1)) + _rand(i, 2), 1.0)
		var p := at + up * (0.02 + 0.58 * u) + Vector2((_rand(i, 3) - 0.5) * 100.0 + 6.0 * sin(_t + i), 0)
		_air.draw_rect(Rect2(p.round(), Vector2(2, 2)), Color(0.9, 0.96, 1.0, 0.7 * sin(u * PI) * _beam_k))


# --- what the look is told ---

func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


## WHAT STANDS IN THE TROLLS' CAMP, for its chieftain's fight: {pieces: [{mover, what, node, at}], edge: [{mover, node, at}] (pines he can tear out), fire: {node, at}}.
func camp_pieces() -> Dictionary:
	var more: Dictionary = head["more"]
	var out := {"pieces": [], "edge": [], "fire": {}}
	for i in more["camps"].size():
		var c: Array = more["camps"][i]
		out["pieces"].append({"mover": "camp%d" % i, "what": str(c[0]), "node": _movers["camp%d" % i]["steps"][0][0], "at": Vector2(c[1], c[2])})
	for i in more["pulls"].size():
		var c: Array = more["pulls"][i]
		out["edge"].append({"mover": "pull%d" % i, "node": _movers["pull%d" % i]["steps"][0][0], "at": Vector2(c[0], c[1])})
	var at := Vector2(more["fire"][0], more["fire"][1])
	for f in _flames:
		if f[0].distance_to(Iso.to_screen(at.x, at.y)) < 24.0:
			out["fire"] = {"node": f[1], "at": at}
	return out


## One of them goes down (its splinters lie there) or is torn out.
func camp_down(mover: String) -> void:
	var m = _movers.get(mover)
	if m == null:
		return
	_show(mover, 1)
	if m["shadow"] != null:
		m["shadow"].visible = false
	_burst(Iso.to_screen(m["at"].x, m["at"].y) - Vector2(0, 16), 18, 140.0)


## THE WAYPOINT, let into the grass on a flat stone (floor 13's, millrace_anew.gd): a ring, eight marks in it, and light that goes up; a warp on it, a column of light.
func _draw_way() -> void:
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(Vector2(cos(TAU * i / 24.0) * 34.0, sin(TAU * i / 24.0) * 17.0))
	_way.draw_colored_polygon(dark, Color(0.05, 0.12, 0.18, 0.92))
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
