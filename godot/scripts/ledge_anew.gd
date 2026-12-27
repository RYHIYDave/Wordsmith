## THE LEDGE ROAD ANEW: floor 7 over a lit sea of cloud (src/art/ledge_anew.ts made it, ledge_kit.ts what stands on it, ledge_deep.ts what lies beyond;
## solid_place.gd draws it: read its head). Behind places_anew.gd ON, floor 7 (`--placesanew=7`): off, nothing here is ever made. What only this place has:
##   HER SHADOW, three times on the way up, and nothing is in the sky: it slides down the mountain's wall, over the road, over him, and off over the drop.
##     The first time small and quick, a scream far off; the second time nearer; the third time it stops above him, and goes. Never in a fight, never in
##     anybody's scene, never on the eyrie: there she comes herself (boss_cines/queen.gd). It is no picture laid over the place: every dot asks whether it
##     lies in it (the colours' second row), by where it is and how high, so that it climbs what it goes over.
##   THE CLOUD TEARS at each lookout: the painted land and the town of today's look, in a hole of the cloud sea; and from the eyrie the town under its dome.
##   THE BRIDGE that has fallen away still swings. A bank of cloud goes by below. The wind is seen in what it carries: snow dust, now and then a feather.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const PlacesAnew := preload("res://scripts/places_anew.gd")
const Packed := preload("res://scripts/packed.gd")
## (HER ECLIPSE, the place in its night's colours: act1/eclipse_anew.gd; `--windanew=0`: none of it is made)
const Eclipse := preload("res://scripts/act1/eclipse_anew.gd")
const Wind := preload("res://scripts/wind_anew.gd")
var night = null
const HERE := "res://assets/ledge_anew/"
## THE SAME ROAD IN SNOW, EARLY (`--eyriesnow=1`, off till his yes; src/art/eyrie_snow.ts): snow trodden to the rock, a low sun over the clouds, her nests along the cliffs.
## Baked so far: floor7v3, round one place of it; any other laying is as ever.
const SNOWY := "res://assets/eyrie_snow/"
static var EYRIE_SNOW := false
var _snowy := false
const LOOKS := "res://assets/looks/"
## The three: how far along the way (0 to 1), half her breadth (tiles), how long it takes, how long it stands still over him, the scream's loudness, the wings'.
const SHADOWS := [[0.17, 2.8, 1.5, 0.0, -20.0, -16.0], [0.45, 4.0, 2.1, 0.0, -13.0, -10.0], [0.72, 5.6, 2.6, 1.7, -7.0, -5.0]]
const BIRD := """
uniform sampler2D clouds : filter_nearest;
uniform vec4 bird = vec4(0.0);
uniform vec2 bird_to = vec2(1.0, 0.0);
bool shadowed(vec2 s, float z) {
	if (bird.z <= 0.0) return false;
	s = floor(s / 2.0) * 2.0;
	float b = (s.y + z * 39.2) / 16.0;
	vec2 d = vec2(s.x / 32.0 + b, b - s.x / 32.0) * 0.5 - vec2(0.55) * z - bird.xy;
	// (the light is low: she is drawn out along her way, so that on the slanting ground her shape is whole)
	float v = -dot(d, bird_to) / (bird.z * 1.75);
	float u = dot(d, vec2(-bird_to.y, bird_to.x)) / bird.z;
	if (abs(u) >= 1.0 || abs(v) >= 0.5) return false;
	return texture(clouds, vec2((u * 0.5 + 0.5 + bird.w) / 6.0, v + 0.5)).r > 0.5;
}
bool under(vec2 s) { return shadowed(s, 0.0); }
"""
const TORN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D tear : filter_nearest;
uniform float shown = 1.0;
uniform sampler2D town : filter_nearest, hint_default_transparent;
uniform float town_k = 0.0;
void fragment() {
	int n = int(texture(tear, UV).r * 255.0 + 0.5);
	vec4 c = texture(TEXTURE, UV);
	vec4 t = texture(town, UV);
	c.rgb = mix(c.rgb, t.rgb, t.a * town_k);
	if (n == 255) c = vec4(0.0); else if (n > 0) c = vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
	COLOR = vec4(c.rgb, c.a * shown);
}
"""
const NUMBERS_PLAIN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
}
"""

## Her shadow now: {k: which of the three, t}; and which have been. (`shadow_now`: for the checks and films.)
var _her := {}
var _scene := false
var _been := [false, false, false]
var _way_pts: Array = []
var _along := 0.0
var _bird := Vector4.ZERO
var _bird_to := Vector2.RIGHT
var _banks: Array = []
var _views: Array = []
var _own_tones: Texture2D
var _bridge := 0.0
var _eyrie := Vector2.ZERO
var _side := 0.0
var _town_k := 0.0


## Whether this laying of floor 7 is laid so now.
static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(7) and where == "floor7" and made(HERE, name.trim_suffix("_lookouts"))


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	laying = laying.trim_suffix("_lookouts")
	_snowy = EYRIE_SNOW and made(SNOWY, laying)
	dir = SNOWY if _snowy else HERE
	by_day = false
	heights = true
	clouded = BIRD
	# (the light is before the road, low: what stands throws a short soft shade away from the drop, toward the mountain)
	FALL = Vector2(-0.42, -0.24)
	in_shade = Color(0.62, 0.62, 0.80)
	in_light = Color(1.05, 1.06, 1.12)
	night_cast = Vector3(0.235, 0.235, 0.385)
	dust = Color(0.93, 0.96, 1.0)
	thrown = Color(0.62, 0.66, 0.78)
	drips = 0.0
	wind = 3.0
	if _snowy:
		# (the sun is low over the clouds, to the left: long blue shadows, warm on whoever stands there: eyrie_snow.ts SUN)
		FALL = Vector2(1.0, -1.13)
		in_shade = Color(0.84, 0.86, 1.06)
		in_light = Color(1.16, 1.06, 0.98)
		night_cast = Vector3(0.36, 0.45, 0.66)
		dust = Color(1.0, 0.97, 0.94)
		whole_things = true
	sky_at = Vector2(560, 316)
	sky_slides = Vector2(0.03, 0.03)
	if Wind.WIND_ANEW:
		night = Eclipse.Night.new(self)
		_day = _open(dir + "shared.solid")[0]["night"]
	await super(place, back, floor_layer)
	var sh: Array = _open(dir + "shared.solid")
	if night != null:
		_night_falls(place, sh)
	_own_tones = _colours([sh[0]["sky"]["night"]])
	var more: Dictionary = head["more"]
	_way_pts = more["way"]
	_eyrie = Vector2(more["perch"][0], more["perch"][1])
	var tear := ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0]["tear"]["at"]))
	var bank := ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0]["bank"]["at"]))
	var S: Dictionary = JSON.parse_string(Packed.text(LOOKS + _today() + ".json"))["sky"]
	var under_all: int = _deep[0].get_index() + 1
	# (each lookout's view, held to its lookout: read in when he comes near it, let go behind him)
	for v in S["views"]:
		_views.append({"at": Vector2(v["lx"], v["ly"]), "off": Vector2(30, 178), "pic": str(v["pic"]), "from": Vector2(float(v["tx"]) - 400.0, maxf(0.0, float(v["ty"]) - 150.0)), "node": null, "reach": 600.0 if _snowy else 1500.0})
	# (which side of the screen the drop lies on, seen from the middle of the eyrie: the way's last place)
	_side = signf((_eyrie.x - _eyrie.y) - (float(_way_pts[-1][0]) - float(_way_pts[-1][1])))
	if _side == 0.0:
		_side = -1.0
	_views.append({"at": Iso.to_screen(_eyrie.x, _eyrie.y), "off": Vector2(_side * 330.0, 74), "pic": str(S["views"][2]["pic"]), "from": Vector2(1330, 24), "town": str(S["town"]["pic"]), "node": null, "reach": 1700.0})
	for v in _views:
		v["tear"] = tear
	for i in 2:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = bank
		s.material = _plain(NUMBERS_PLAIN)
		place.add_child(s)
		place.move_child(s, under_all)
		_banks.append(s)
	if main.map.waypoint != null:
		_lay_dais(Vector2(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])))


## (today's own look of this laying: its lookouts' views are kept)
func _today() -> String:
	return laying + "_lookouts" if FileAccess.file_exists(LOOKS + laying + "_lookouts.json") or Packed.has(LOOKS + laying + "_lookouts.json") else laying


func _materials() -> void:
	# (how high each dot is: of the ground, kept under its picture; of what stands, by where its foot is)
	_ground_mat = _mat(NUMBERS)
	var c: String = _ground_mat.shader.code
	_ground_mat.shader.code = c.replace("	COLOR = n == 0", """	float z = 0.0;
	if (textureSize(TEXTURE, 0).y == 544) {
		ivec2 t = ivec2(UV * vec2(512.0, 544.0));
		int h = (t.y / 4) * 128 + t.x / 4;
		z = texelFetch(TEXTURE, ivec2(h % 512, 512 + h / 512), 0).r * 6.0 - 1.0;
	}
	COLOR = n == 0""").replace("under(at) ?", "shadowed(at, z) ?")
	_stand_mat = _mat(STANDS)
	c = _stand_mat.shader.code
	_stand_mat.shader.code = c.replace("under(at) ?", "shadowed(at, max(0.0, (deep - at.y) / 39.2)) ?")


## (the night's list for each thing that is painted in numbers: the ground, what stands, the far picture)
func _night_falls(place: Node2D, sh: Array) -> void:
	for q in [[_ground_mat, "ground"], [_stand_mat, "stands"]]:
		q[0].shader.code = Eclipse.into(q[0].shader.code, q[1])
		night.takes(q[0], _day)
	var far: ShaderMaterial = _deep[0].material
	far.shader.code = Eclipse.into(far.shader.code, "far")
	_day_far = sh[0]["sky"]["night"]
	night.takes_sky(far, _deep[0].texture.get_image(), 18, _day_far)
	night.shafts = Eclipse.Shafts.new()
	# (on the ground, behind whoever stands there: never over a figure)
	place.add_child(night.shafts)
	place.move_child(night.shafts, _cast.get_index() + 1)


var _day: Array = []
var _day_far: Array = []


func more_light(m) -> Color:
	return night.on_figure(m.world) if night != null else super(m)


func has_variant(name: String) -> bool:
	return _movers.has(name) or super(name)


## (a stronghold's seal broken, its altar gone: `hold0`, `hold1`; her nest off the way on: `onward`)
func show_variant(name: String, k: float) -> void:
	if not _movers.has(name):
		super(name, k)
		return
	var to := 1 if k > 0.0 else 0
	if to != int(_movers[name]["shown"]):
		if to == 1:
			_burst(Iso.to_screen(_movers[name]["at"].x, _movers[name]["at"].y) - Vector2(0, 30), 18, 130.0)
		_show(name, to)


func on_layer(v: int) -> void:
	super(v)
	for n in _banks + _views.map(func(q): return q["node"]):
		if n != null:
			n.visibility_layer = v


# --- her shadow ---

func under_cloud(at: Vector2) -> bool:
	return _in_her(Iso.to_world(at))


func _in_her(p: Vector2) -> bool:
	if _bird.z <= 0.0 or _clouds == null:
		return false
	var d := p - Vector2(_bird.x, _bird.y)
	var v := -d.dot(_bird_to) / (_bird.z * 1.75)
	var u := d.dot(Vector2(-_bird_to.y, _bird_to.x)) / _bird.z
	if absf(u) >= 1.0 or absf(v) >= 0.5:
		return false
	return _clouds.get_pixel(int((u * 0.5 + 0.5 + _bird.w) / 6.0 * _clouds.get_width()), int((v + 0.5) * _clouds.get_height())).r > 0.5


## Whether anything goes on that her shadow must not lie over.
func _busy() -> bool:
	if monsters == null or not hero.alive:
		return true
	for m in monsters.list:
		if not is_instance_valid(m) or not m.visible:
			continue
		if m.boss and m.world.distance_to(hero.world) < 24.0:
			return true
		if m.state != "sleep" and m.state != "dead" and m.life > 0.0 and m.world.distance_to(hero.world) < 11.0:
			return true
	return false


func shadow_now(k: int) -> void:
	_her = {"k": k, "t": 0.0, "cried": false, "at": hero.world}
	_been[k] = true


## THE FOURTH TIME, in her own scene (boss_cines/queen.gd): she is at `at`, on her way `way`, `k` of it done; below 0: gone.
func her_own(at: Vector2, way: Vector2, k: float) -> void:
	_scene = k >= 0.0
	_her = {}
	if _scene:
		_bird_to = way
		_bird = Vector4(at.x, at.y, 9.0, int(k * 11.0) % 6)


func _step_her(dt: float) -> void:
	if _scene:
		return
	# (how far along the way he is)
	var best := 1e9
	for i in _way_pts.size():
		var q: float = hero.world.distance_squared_to(Vector2(_way_pts[i][0], _way_pts[i][1]))
		if q < best:
			best = q
			_along = float(i) / (_way_pts.size() - 1)
	if _her.is_empty():
		_bird.z = 0.0
		for k in 3:
			if not _been[k] and _along > float(SHADOWS[k][0]) and _along < float(SHADOWS[k][0]) + 0.2 and best < 90.0 and not _busy():
				shadow_now(k)
				break
		return
	var D: Array = SHADOWS[_her["k"]]
	_her["t"] += dt
	var t: float = _her["t"]
	var long: float = D[2]
	var still: float = D[3]
	# (a fight that begins: she is gone at once, faster than she came)
	if _busy() and not _her.has("off"):
		_her["off"] = true
	if _her.has("off"):
		_her["t"] += dt * 2.0
	if not _her["cried"] and t > long * 0.12:
		_her["cried"] = true
		if main.sfx != null:
			main.sfx.play("cqueen_roar", float(D[4]))
			main.sfx.play("gust", float(D[5]))
	# (she follows him as she comes, so that she does go over him; she goes on straight)
	var mid := long * 0.5
	if t < mid:
		_her["at"] = hero.world
	elif t < mid + still:
		_her["at"] = (_her["at"] as Vector2).lerp(hero.world, minf(1.0, dt * 2.6))
	var u := (t - mid) / mid if t < mid else (0.0 if t < mid + still else (t - mid - still) / mid)
	# (she slows over him the third time: comes in and goes out of it by a curve)
	if still > 0.0:
		u = -pow(absf(u), 1.7) if u < 0.0 else pow(u, 1.9)
	_bird_to = Vector2(0.80, 0.60) if _side < 0.0 else Vector2(0.60, 0.80)
	var far := 15.0
	var c: Vector2 = _her["at"] + _bird_to * u * far
	if still > 0.0 and t >= mid and t < mid + still:
		c += Vector2(sin(t * 2.3), cos(t * 1.9)) * 0.22
	# (her wings: spread as she glides, a slow beat over him)
	var beat := 0
	if (still > 0.0 and t > mid * 0.7) or t > mid * 1.2:
		beat = int(fposmod(t * 7.0, 6.0))
	_bird = Vector4(c.x, c.y, float(D[1]), beat)
	if t > long + still:
		_her = {}
		_bird.z = 0.0


## (WHAT LIES ABOUT ON THE SLATE, things_anew.gd THINGS_ANEW: its crates, pots and chests had the slate's own tones and no ground under them. Their darks are
## taken down and their lights up, a dark line runs down the side away from the light, and each stands in a shade of its own.)
var _prop_mat: ShaderMaterial
func _prop_shadow(m: Dictionary) -> void:
	super(m)
	# (on snow a thing stands out by itself: no pool under it, no rim round it)
	if not Things.THINGS_ANEW or m["steps"].is_empty() or _snowy:
		return
	if _prop_mat == null:
		_prop_mat = _mat(STANDS)
		_prop_mat.shader.code = _prop_mat.shader.code.replace("under(at) ?", "shadowed(at, max(0.0, (deep - at.y) / 39.2)) ?").replace("	COLOR = vec4(texelFetch(tones, ivec2(n, ", """	vec2 px = TEXTURE_PIXEL_SIZE;
	bool rim = texture(TEXTURE, UV + vec2(px.x, 0.0)).r < 0.002 || texture(TEXTURE, UV + vec2(0.0, px.y)).r < 0.002;
	bool top = texture(TEXTURE, UV - vec2(0.0, px.y)).r < 0.002;
	COLOR = vec4(texelFetch(tones, ivec2(n, """).replace("0).rgb, a);", """0).rgb, a);
	float l = dot(COLOR.rgb, vec3(0.3, 0.59, 0.11));
	COLOR.rgb = mix(vec3(0.075, 0.06, 0.16), COLOR.rgb * vec3(1.5, 1.32, 1.16), smoothstep(0.12, 0.52, l));
	if (rim) COLOR.rgb = vec3(0.09, 0.08, 0.19); else if (top) COLOR.rgb = min(vec3(1.0), COLOR.rgb * 1.35 + 0.05);""")
		if night != null:
			_prop_mat.shader.code = Eclipse.into(_prop_mat.shader.code, "stands")
			night.takes(_prop_mat, _day)
	for st in m["steps"]:
		for s in st:
			s.material = _prop_mat
	var w: Vector2 = m["at"]
	var lift: float = main.map.lift_at(w.x, w.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(w.x, w.y) - Vector2(0, lift)
	var pool := Polygon2D.new()
	pool.polygon = PackedVector2Array([Vector2(-34, -2), Vector2(-26, -10), Vector2(-8, -14), Vector2(12, -12), Vector2(24, -4), Vector2(26, 4), Vector2(12, 12), Vector2(-10, 14), Vector2(-24, 8)])
	pool.color = Color(0.11, 0.1, 0.24, 0.62)
	pool.position = foot
	_cast.add_child(pool)
	_cast.move_child(pool, 0)
	m["pool"] = pool


func prop_broken(i: int) -> void:
	super(i)
	var m = _movers.get("prop%d" % i)
	if m != null and m.get("pool") != null and is_instance_valid(m["pool"]):
		m["pool"].queue_free()
		m["pool"] = null


func _process(dt: float) -> void:
	if _prop_mat != null:
		_prop_mat.set_shader_parameter("win", _stand_mat.get_shader_parameter("win"))
		# (a crate or a pot is too low to hide him: seen through only a little, or its shade would lie there alone)
		var wide = _stand_mat.get_shader_parameter("wide")
		if wide is Array:
			_prop_mat.set_shader_parameter("wide", wide.map(func(v): return Vector4(v.x, v.y, v.z, maxf(v.w, 0.75))))
	if hero == null or not is_instance_valid(hero) or _under == null:
		super(dt)
		return
	_step_her(dt)
	if night != null and not rests:
		var c := _mid()
		night.step(monsters.perils if monsters != null else null, (sky_at + c * sky_slides).round(), c, dt)
	for m in _clouded:
		m.set_shader_parameter("bird", _bird)
		m.set_shader_parameter("bird_to", _bird_to)
	super(dt)
	if rests:
		return
	var mid := _mid()
	# (the bridge: out and back in some four seconds, a little more, a little less)
	if _movers.has("bridge0"):
		_bridge = sin(_t * 1.45) * (0.72 + 0.28 * sin(_t * 0.31))
		_show("bridge0", clampi(roundi((_bridge * 0.5 + 0.5) * 6.0), 0, 6))
	for i in 2:
		var wide := 1024.0 + 1500.0
		var x := fposmod(_t * (7.0 + 4.0 * i) - mid.x * (0.12 + 0.1 * i) + 900.0 * i, wide) - 1024.0 - 700.0
		_banks[i].position = (mid + Vector2(x, 96.0 + 74.0 * i)).round()
	_step_views(mid)
	var told: bool = main.quest610 != null and not main.quest610.scene.is_empty()
	_town_k = move_toward(_town_k, 1.0 if told else 0.0, dt / 0.6)
	if _views.back()["node"] != null:
		_views.back()["node"].material.set_shader_parameter("town_k", _town_k)
	# (the eyrie's film, once she has fallen, leans to where the town is seen: act1/quest610.gd)
	if main.quest610 != null and main.quest610.eyrie_side == 0.0:
		main.quest610.eyrie_side = _side


## The land where the cloud has torn: at half his own pace, as it lies far below.
func _step_views(mid: Vector2) -> void:
	for v in _views:
		var d: float = mid.distance_to(v["at"])
		if d > float(v["reach"]):
			if v["node"] != null:
				v["node"].queue_free()
				v["node"] = null
			continue
		if v["node"] == null:
			v["node"] = _view_of(v)
		var n: Sprite2D = v["node"]
		n.position = (mid + Vector2((v["at"].x - mid.x) * 0.5, (v["at"].y - mid.y) * 0.2) + v["off"] - Vector2(400, 150)).round()
		n.visible = absf(n.position.x + 400.0 - mid.x) < 1040.0


func _view_of(v: Dictionary) -> Sprite2D:
	var i := Image.create(800, 300, false, Image.FORMAT_RGBA8)
	var from := _whole(str(v["pic"]))
	i.blit_rect(from, Rect2i(Vector2i(v["from"]), Vector2i(800, 300)), Vector2i.ZERO)
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(i)
	var m := _plain(TORN)
	s.material = m
	m.set_shader_parameter("tear", v["tear"])
	if v.has("town"):
		# (the town under its dome, pink arches and all, is for the scene after her fall alone: act1/quest610.gd. In her fight it lay under the eyrie as a pink line and red dots)
		var t := _whole(str(v["town"]))
		var over := Image.create(800, 300, false, Image.FORMAT_RGBA8)
		over.blit_rect(t, Rect2i(0, 0, t.get_width(), t.get_height()), _town_at())
		m.set_shader_parameter("town", ImageTexture.create_from_image(over))
	s.visibility_layer = _under.visibility_layer
	_deep[0].get_parent().add_child(s)
	_deep[0].get_parent().move_child(s, _deep[0].get_index() + 1)
	return s


func _plain(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = Eclipse.into(code, "loose") if night != null else code
	m.set_shader_parameter("tones", _own_tones)
	if night != null:
		night.takes(m, _day_far, true)
	return m


## How much of the town under its dome is seen just now, for the checks: of its picture's dots, eight by eight, those on the screen between the scene's
## bars and with no rock of the place before them.
func town_seen() -> Dictionary:
	var out := {"seen": 0, "of": 0, "at": Vector2.ZERO}
	var v: Dictionary = _views.back()
	if v["node"] == null:
		return {"seen": 0, "of": 1, "at": Vector2.ZERO}
	out["at"] = v["node"].position - _mid()
	var town := _whole(str(v["town"]))
	var size := get_viewport_rect().size
	var tear: Image = v["tear"].get_image()
	var rock := {}
	for y in range(4, town.get_height(), 8):
		for x in range(4, town.get_width(), 8):
			# (the town itself, not the pink lines that lead away from it)
			if town.get_pixel(x, y).a < 0.5 or x < 200:
				continue
			out["of"] += 1
			var q := Vector2i(x, y) + _town_at()
			if q.x < 0 or q.y < 0 or q.x >= 800 or q.y >= 300 or tear.get_pixel(q.x, q.y).r > 0.0:
				continue
			var w: Vector2 = v["node"].position + Vector2(q)
			var p: Vector2 = w - _mid() + size * 0.5
			if p.x < 0.0 or p.x > size.x or p.y < size.y * 0.11 or p.y > size.y * 0.89:
				continue
			var k := Vector2i((w / BLOCK).floor())
			if _blocks.has(k) and _blocks[k]["node"] != null:
				if not rock.has(k):
					rock[k] = _blocks[k]["node"].texture.get_image()
				if rock[k].get_pixelv(Vector2i(w - Vector2(k) * BLOCK)).r > 0.0:
					continue
			out["seen"] += 1
	return out


func _town_at() -> Vector2i:
	return Vector2i(-40 if _side < 0.0 else 200, 16)


func _whole(pic: String) -> Image:
	var i: Image = Packed.pic(LOOKS + pic).get_image()
	if i.is_compressed():
		i.decompress()
	i.convert(Image.FORMAT_RGBA8)
	return i


## What this place holds in the picture memory at the most, in megabytes.
func held() -> String:
	var ground := _most * 512.0 * 544.0 / 1048576.0
	var sheet := _sheet.get_width() * _sheet.get_height() / 1048576.0
	var light := _floor.get_width() * _floor.get_height() / 1048576.0
	var beyond := (1792.0 * 900.0 + 1536.0 * 128.0 + 1024.0 * 190.0 + 800.0 * 300.0 * 5.0) / 1048576.0
	return "%.1f MB held (ground %d blocks %.1f, what stands %.1f, the light %.1f, beyond %.1f)" % [ground + sheet + light + beyond, _most, ground, sheet, light, beyond]


## THE WIND, in what it carries: snow dust off the ledges in short gusts, low and level; now and then one of her feathers turning over.
func _draw_air() -> void:
	super()
	var mid := _mid()
	var way := 1.0 if _side < 0.0 else -1.0
	for i in 46:
		var g := maxf(0.0, sin(_t * 0.55 + floorf(i / 12.0) * 1.7))
		if g < 0.25:
			continue
		var v := 150.0 + 130.0 * _rand(i, 7)
		var x := fposmod(_rand(i, 8) * 1500.0 + way * _t * v - mid.x, 1500.0) - 750.0
		var y := fposmod(_rand(i, 9) * 700.0 + sin(_t * 1.3 + i) * 12.0 - mid.y, 700.0) - 350.0
		_air.draw_rect(Rect2((mid + Vector2(x, y)).round(), Vector2(4 if i % 3 == 0 else 2, 2)), Color(0.96, 0.98, 1.0, 0.7 * g))
	var u := fposmod(_t, 13.0)
	if u < 7.0:
		var k := floorf(_t / 13.0)
		var p := mid + Vector2(way * (-720.0 + 210.0 * u), -190.0 + 260.0 * _rand(int(k), 3) + 34.0 * sin(u * 2.4) + 12.0 * u)
		var a := u * 2.1
		var h := Vector2(cos(a) * 9.0, sin(a * 1.3) * 5.0)
		_air.draw_line(p - h, p + h, Color("#221f3c"), 4.0)
		_air.draw_line(p - h * 0.8, p + h, Color("#5a587e"), 2.0)
