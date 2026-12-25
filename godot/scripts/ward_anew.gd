## THE GATE WARD ANEW: floor 11, the lower city behind its broken gate (src/art/ward_anew.ts made it; solid_place.gd draws it: read its head). Behind
## places_anew.gd, off (`--placesanew=11`): off, nothing here is ever made. What only this place has:
##   THE PANES (`PANE`): the last sun comes through what is left of the dome, so its light lies on streets and fronts in great tilted panes of three colours that
##     creep, on two sheets that go each its own way (`_creep`). The ground's blocks know how high each dot of them is, so a pane climbs a wall as light does.
##     Everything else is dusk. A figure is lit when it walks into one.
##   THE CITY PUTS OUT ITS LIGHTS (`_city`): the windows before him go dark one by one and their shutters close; behind him they are lit again, and somebody
##     stands in most of them. Never while anything is at him.
##   IT CLOUDS OVER as he comes near the Crier's square (`_weather`): the panes go, it rains; his square is slate blue, wet, and every window on it is dark.
##   THE WINDOWS ROUND THE SQUARE are his fight's to light: `light_windows(n, from)` lights the `n` dark ones nearest to `from`, one after another; `lit_windows()` how
##     many are; `window_places()` where they are; `put_out()` all dark again. A lit one lies long and warm on the wet stones.
##   A HOUSE ONE GOES INTO fades whole, front and roof, while he is in it (`_houses`). PIGEONS burst off a roof by the way (`_pigeons`).
##   THE GLASS OF THE DOME hangs over the roofs in pieces as large as houses, turning (`SHARDS`); none is seen from the square.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/ward_anew/"
const COPPER := 0
const DUSK := 1
const ROSE := 3
const VIOLET := 4
const SHUT := 0
const HALF := 1
const LIT := 2
const FOLK := 3
## (how far before him the windows go out, tiles; how long between two of them)
const PUTS_OUT := 13.0
const EACH := 0.09
## What hangs over the roofs: where on the floor's plane its middle is, how high, how large, how it is turned. None of them ever over a place one can walk to,
## and none where one sees it from the Crier's square: a pink edge there is the enemy's.
const SHARDS := [[27.0, 70.5, 3.2, 1.0, 0.3], [66.0, 37.0, 3.4, 1.15, 1.4], [38.0, 27.0, 3.2, 0.95, 2.2], [66.0, 80.0, 3.0, 1.1, 2.9], [14.0, 45.0, 3.6, 1.0, 1.9]]

const PANE := """
uniform sampler2D panes : filter_linear;
uniform vec2 creep_a = vec2(0.0);
uniform vec2 creep_b = vec2(0.0);
uniform float sun = 1.0;
uniform float rainy = 0.0;
// (which row of the colours a place is seen in: x the row, y how much of it, the rest dusk; `w`: the floor under it on the screen's own plane, `z` how high it is)
vec2 pane(vec2 sc, float z) {
	float s = sc.x / 32.0;
	float t = (sc.y + z * 39.2) / 16.0;
	vec2 p = vec2(s + t, t - s) * 0.5 + vec2(1.15, -0.62) * z;
	vec4 a = texture(panes, (p + creep_a) / vec2(121.0, 102.0));
	vec4 b = texture(panes, (p + creep_b) / vec2(121.0, 102.0));
	float d = max(a.r, b.b) * 255.0 - 128.0;
	float hue = a.r > b.b ? a.g : b.a;
	int h = int(hue * 255.0 + 0.5);
	return d < 0.0 ? vec2(1.0, 0.0) : vec2(h < 60 ? 0.0 : h < 160 ? 3.0 : 4.0, h % 100 > 15 ? 0.74 : 1.0);
}
vec3 seen(sampler2D colours, int n, vec2 q) {
	vec3 c = texelFetch(colours, ivec2(n, 1), 0).rgb;
	c = mix(c, texelFetch(colours, ivec2(n, int(q.x)), 0).rgb, q.y * sun);
	return c * mix(vec3(1.0), vec3(0.94, 0.95, 0.92), rainy);
}
"""

var _pane_img: Image
var _creep_a := Vector2.ZERO
var _creep_b := Vector2.ZERO
var _sun := 1.0
var _wet := 0.0
var _win: Array = []       # {key, at, z, face, state, want, hall, folk}
var _near_win: Array = []
var _look_in := 0.0
var _next := 0.0
var _way := Vector2(1, 0)
var _was := Vector2.INF
var _shells: Array = []    # [house's sprites]
var _open_k: Array = []
var _homes: Array = []
var _hall := Rect2()
var _glow: Node2D
var _shine: Node2D
var _rain: Node2D
var _shafts: Node2D
var _over: Node2D
var _spot: Texture2D
var _drops := PackedVector3Array()
var _dais_at: Node2D
var _warp := -9.0
var _birds: Array = []
var _roost := []
var _flown := -1.0
## (the Crier's own fight has a rain of its own that hangs and is blown away: his while it goes on)
var _his_rain := 0.0
var _falls := 1.0
var _won := false


static func here(on: Array, where: String, name: String) -> bool:
	return on.has(11) and where == "floor11" and made(HERE, name)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	heights = true
	keep_by = 480.0
	FALL = Vector2(1.15, -0.62)
	in_shade = Color(0.88, 0.92, 1.1)
	in_light = Color(1.24, 1.1, 0.94)
	day_shade = in_shade
	day_light = in_light
	night_cast = Vector3(0.15, 0.17, 0.31)
	day_cast = night_cast
	thrown = Color(0.55, 0.52, 0.6)
	warm_tint = Color(0.3, 0.1, -0.16, 0.0)
	run_by = Vector2.ZERO
	var sh: Array = _open(HERE + "shared.solid")
	var wide := int(sh[0]["panes"]["w"]) / 4
	_pane_img = Image.create_from_data(wide, int(sh[0]["panes"]["h"]), false, Image.FORMAT_RGBA8, _numbers(HERE + "shared.solid", sh[1], sh[0]["panes"]["at"]).get_data())
	super(place, back, floor_layer)
	_rows(sh[0])
	var more: Dictionary = head["more"]
	_hall = Rect2(more["hall"][0], more["hall"][1], more["hall"][2] - more["hall"][0], more["hall"][3] - more["hall"][1])
	for h in more["houses"]:
		_homes.append(Rect2(h["room"][0], h["room"][1], h["room"][2] - h["room"][0], h["room"][3] - h["room"][1]))
		_open_k.append(0.0)
	for n in more["windows"].size():
		var w: Array = more["windows"][n]
		var at := Vector2(w[0], w[1])
		var hall: bool = _hall.grow(1.0).has_point(at)
		_win.append({"key": "win%d" % n, "at": at, "z": float(w[2]), "face": str(w[3]), "state": SHUT if hall else LIT, "hall": hall, "folk": FOLK + n % 3 if _rand(n, 6) < 0.62 else LIT, "k": 0.0})
		_show("win%d" % n, SHUT if hall else LIT)
	_roost = more["birds"]
	_make_nodes(place, floor_layer)


## The colours' rows: the sun in copper as it was baked; the dusk; the live things' own; the same sun through rose and through violet glass.
func _rows(sh: Dictionary) -> void:
	var lit: Array = sh["night"]
	var burns := [int(head["more"]["lamp"]), int(head["more"]["glass"])]
	# (THE DUSK has no sun, so no shadow either: what the sun was baked on goes back to what lies beside it in the shade; a lamp's own light stays)
	var dusk: Array = lit.duplicate(true)
	var warmed: Array = head["more"]["warmed"]
	for i in range(1, lit.size()):
		var tone := (i - 1) % 9
		if tone < 5 or burns.any(func(b): return i >= b and i < b + 9):
			continue
		var t: float = 4.0 + (tone - 4) * 0.6 if warmed.any(func(b): return i >= int(b) and i < int(b) + 18) else 2.8 + (tone - 5) * 0.4
		var a := i - tone + int(t)
		for c in 3:
			dusk[i][c] = lerpf(float(lit[a][c]), float(lit[a + 1][c]), t - int(t))
	var rose: Array = lit.duplicate(true)
	var violet: Array = lit.duplicate(true)
	for i in range(1, lit.size()):
		if burns.any(func(b): return i >= b and i < b + 9):
			continue
		if (i - 1) % 9 < 5:
			continue
		for c in 3:
			rose[i][c] = minf(255.0, float(lit[i][c]) * [0.97, 0.88, 1.17][c])
			violet[i][c] = minf(255.0, float(lit[i][c]) * [0.8, 0.9, 1.42][c])
	var t := _colours([lit, dusk, [[0, 0, 0]] + LIVE.map(func(c): return [c.r8, c.g8, c.b8]), rose, violet])
	_tones.set_image(t.get_image())


func _mat(code: String) -> ShaderMaterial:
	var m := super(code)
	if code == CAST:
		# (a shadow falls only where a pane lies)
		var sh := Shader.new()
		sh.code = m.shader.code.replace("bool under(vec2 w)", PANE + "bool under(vec2 w)").replace("under(at) ? 0.3 : 1.0", "pane(at, 0.0).y > 0.5 ? sun : 0.0")
		m.shader = sh
		m.set_shader_parameter("panes", _pane_tex())
	return m


var _pane_t: Texture2D
func _pane_tex() -> Texture2D:
	if _pane_t == null:
		_pane_t = ImageTexture.create_from_image(_pane_img)
	return _pane_t


func _materials() -> void:
	super()
	var g: String = _ground_mat.shader.code
	g = g.replace("void vertex()", PANE + "float high(sampler2D s, ivec2 q) { q = clamp(q, ivec2(0), ivec2(127)); int c = q.y * 128 + q.x; return texelFetch(s, ivec2(c % 512, 512 + c / 512), 0).r * 6.0 - 1.0; }\nvarying flat float foot;\nvoid vertex()").replace("deep = MODEL", "deep = MODEL")
	g = g.replace("xy; }", "xy; foot = MODEL_MATRIX[3].y; }")
	# (a block of the ground has under it, in 32 rows more, how high every fourth dot is; what else lies flat is a window or a thing on a wall, told by where it stands)
	g = g.replace("int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);", """ivec2 size = textureSize(TEXTURE, 0);
	ivec2 t = ivec2(UV * vec2(size));
	int n = int(texelFetch(TEXTURE, t, 0).r * 255.0 + 0.5);
	float z = 0.0;
	if (size.y == 544) {
		ivec2 q = t / 4;
		z = high(TEXTURE, q);
		// (between two of them as the wall or the roof goes, where it goes on)
		vec2 f = vec2(t - q * 4) - 1.5;
		float dy = high(TEXTURE, q + ivec2(0, f.y < 0.0 ? -1 : 1)) - z;
		float dx = high(TEXTURE, q + ivec2(f.x < 0.0 ? -1 : 1, 0)) - z;
		if (abs(dy) < 0.24) z += dy * abs(f.y) * 0.25;
		if (abs(dx) < 0.24) z += dx * abs(f.x) * 0.25;
	} else if (foot > 1.0) z = (foot - at.y) / 39.2;""")
	g = g.replace("vec4(texelFetch(tones, ivec2(n, under(at) ? 1 : 0), 0).rgb, 1.0)", "vec4(seen(tones, n, pane(at, max(z, 0.0))), 1.0)")
	_ground_mat.shader = Shader.new()
	_ground_mat.shader.code = g
	# (what stands: a house whose back is to the eye is dusk, COLOR.g 0; a front knows the line it stands on, COLOR.g 2 or 3 and COLOR.b; all else by its foot)
	var s: String = _stand_mat.shader.code
	s = s.replace("void vertex()", PANE + "varying flat vec4 own;\nvoid vertex()").replace("live = COLOR.r", "own = COLOR; live = COLOR.r")
	s = s.replace("COLOR = vec4(texelFetch(tones, ivec2(n, live > 0 ? 2 : (under(at) ? 1 : 0)), 0).rgb, a);", """float z = clamp((deep - at.y) / 39.2, 0.0, 4.9);
	if (own.g > 1.5) {
		float line = own.b * 128.0;
		float u = own.g > 2.5 ? line - at.x / 32.0 : line + at.x / 32.0;
		z = clamp(((u + line) * 16.0 - at.y) / 39.2, 0.0, 4.9);
	}
	vec2 q = own.g < 0.5 ? vec2(1.0, 0.0) : pane(at, z);
	COLOR = vec4(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : seen(tones, n, q), a * own.a);""")
	_stand_mat.shader = Shader.new()
	_stand_mat.shader.code = s
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("panes", _pane_tex())


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s := super(p, on)
	var tag := int(p[7]) if p.size() > 7 else 0
	if tag >= 64:
		s.self_modulate.g = 0.0
	elif tag >= 2:
		var n := tag / 2 - 1
		while _shells.size() <= n:
			_shells.append([])
		_shells[n].append(s)
		var h: Dictionary = head["more"]["houses"][n]["front"]
		s.self_modulate.g = 2.0 if h["along"] == "x" else 3.0
		s.self_modulate.b = (float(h["at"]) + 1.0) / 128.0
	elif on != stands and p.size() > 6 and float(p[6]) > 0.0 and heights and int(p[3]) < 80:
		# (a window lies on its front: it stands where the front does)
		s.position = Vector2(0, float(p[6]) * Iso.HH)
		s.offset -= s.position
	return s


func _make_nodes(place: Node2D, floor_layer: Node2D) -> void:
	var i := Image.create(64, 64, false, Image.FORMAT_RGBA8)
	for y in 64:
		for x in 64:
			var d := Vector2(x - 31.5, y - 31.5).length() / 32.0
			i.set_pixel(x, y, Color(1, 1, 1, floorf(clampf(1.0 - d, 0.0, 1.0) ** 1.6 * 7.0) / 7.0))
	_spot = ImageTexture.create_from_image(i)
	var add := CanvasItemMaterial.new()
	add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_shine = Node2D.new()
	_shine.material = add
	_shine.draw.connect(_draw_shine)
	_flat.add_child(_shine)
	_glow = Node2D.new()
	_glow.material = add
	_glow.draw.connect(_draw_glow)
	_flat.add_child(_glow)
	if main.map.waypoint is Dictionary:
		_dais_at = Node2D.new()
		_dais_at.position = Iso.to_screen(float(main.map.waypoint["x"]) + 0.5, float(main.map.waypoint["y"]) + 0.5)
		_dais_at.draw.connect(_draw_way)
		_flat.add_child(_dais_at)
	_over = Node2D.new()
	_over.z_index = 1
	_over.draw.connect(_draw_over)
	place.add_child(_over)
	_shafts = Node2D.new()
	_shafts.z_index = 1
	_shafts.material = add
	_shafts.draw.connect(_draw_shafts)
	place.add_child(_shafts)
	_rain = Node2D.new()
	_rain.z_index = 2
	_rain.draw.connect(_draw_rain)
	place.add_child(_rain)
	for k in 120:
		_drops.append(Vector3(_rand(k, 1), _rand(k, 2), _rand(k, 3)))
	var axis := Vector2(1, 0) if int(_roost[3]) == 1 else Vector2(0, 1)
	for k in 15:
		var u: float = (_rand(k, 21) - 0.5) * (float(_roost[4]) - 0.6)
		var w := Vector2(_roost[0], _roost[1]) + axis * u
		_birds.append({"at": Iso.to_screen(w.x, w.y) - Vector2(0, float(_roost[2]) * ZPX), "goes": _rand(k, 22) * 0.35, "way": Vector2(150.0 + 190.0 * _rand(k, 23), -120.0 - 110.0 * _rand(k, 24)), "r": _rand(k, 25)})


# --- the light on what moves ---

## Whether a pane lies on a place of the floor just now.
func in_pane(p: Vector2) -> bool:
	if _pane_img == null or _sun < 0.5:
		return false
	var a := (p + _creep_a) * float(FINE)
	var b := (p + _creep_b) * float(FINE)
	var r := Rect2(Vector2.ZERO, Vector2(_pane_img.get_size()))
	return (r.has_point(a) and _pane_img.get_pixelv(Vector2i(a)).r8 >= 128) or (r.has_point(b) and _pane_img.get_pixelv(Vector2i(b)).b8 >= 128)


func at_floor(w: Vector2) -> Color:
	var c := super(w)
	if c.r > 0.0:
		c.r = 1.0 if in_pane(w) else 0.0
	return c


func under_cloud(_at: Vector2) -> bool:
	return false


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests or _win.is_empty():
		return
	_creep_a = Vector2(sin(_t * 0.055) * 0.9, cos(_t * 0.043) * 0.5)
	_creep_b = Vector2(-sin(_t * 0.047 + 1.0) * 0.8, sin(_t * 0.06) * 0.6)
	_weather(dt)
	var foes := _foes()
	_city(dt, foes)
	_houses(dt)
	_pigeons(dt)
	for m in [_ground_mat, _stand_mat] + _cast_mats.values():
		m.set_shader_parameter("creep_a", _creep_a)
		m.set_shader_parameter("creep_b", _creep_b)
		m.set_shader_parameter("sun", _sun)
		m.set_shader_parameter("rainy", _wet)
	_glow.queue_redraw()
	_shine.queue_redraw()
	_over.queue_redraw()
	_shafts.queue_redraw()
	_rain.queue_redraw()
	if _dais_at != null and _dais_at.position.distance_squared_to(_mid()) < 640000.0:
		_dais_at.queue_redraw()


func _foes() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.visible and m.world.distance_squared_to(hero.world) < 90.0:
				return true
	return false


func _boss():
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss:
				return m
	return null


## Sun to rain, on the last of the way to the square: by where he is, never by a clock.
func _weather(dt: float) -> void:
	var k := smoothstep(66.0, 79.0, hero.world.x)
	_sun = move_toward(_sun, 1.0 - k, dt * 0.6)
	_wet = move_toward(_wet, k, dt * 0.6)
	var b = _boss()
	var h2 = b.get("h2") if b != null else null
	var his: bool = h2 != null and h2.get("fx") != null
	# (he is dead: the rain stops, and every window on the square is lit)
	if b != null and b.dead and not _won:
		_won = true
		light_windows(999, b.world)
	if _won:
		_falls = move_toward(_falls, 0.0, dt)
	_his_rain = move_toward(_his_rain, 1.0 if his else 0.0, dt * 2.0)


# --- the windows ---

func _set_win(w: Dictionary, state: int) -> void:
	w["state"] = state
	_show(w["key"], state)


func _city(dt: float, foes: bool) -> void:
	var step: Vector2 = hero.world - _was if _was != Vector2.INF else Vector2.ZERO
	_was = hero.world
	if step.length() > 2.0:
		step = Vector2.ZERO
		_look_in = 0.0
	if step.length() > dt * 0.6:
		_way = _way.lerp(step.normalized(), minf(1.0, dt * 2.2)).normalized()
	_look_in -= dt
	if _look_in <= 0.0:
		_look_in = 0.4
		_near_win = _win.filter(func(w): return w["at"].distance_squared_to(hero.world) < 620.0)
	for w in _near_win:
		w["k"] = move_toward(w["k"], 1.0 if int(w["state"]) >= LIT else (0.35 if int(w["state"]) == HALF else 0.0), dt * 6.0)
		if w.has("until") and _t > float(w["until"]):
			w.erase("until")
			_set_win(w, SHUT)
	_next -= dt
	if _next > 0.0 or foes:
		return
	var best = null
	var bd := INF
	for w in _near_win:
		if w["hall"] or w.has("until"):
			continue
		var d: Vector2 = w["at"] - hero.world
		var on := d.dot(_way)
		var far := d.length()
		var want := int(w["state"])
		if on > -1.0 and far < PUTS_OUT:
			want = SHUT
		elif on < -3.0 or far > PUTS_OUT + 4.5:
			want = int(w["folk"]) if on < 0.0 else LIT
		if want != int(w["state"]) and not (want >= LIT and int(w["state"]) >= LIT and far < PUTS_OUT + 2.0 and on > 0.0) and far < bd:
			bd = far
			best = [w, want]
	if best != null:
		_next = EACH
		if best[1] == SHUT:
			_set_win(best[0], HALF)
			best[0]["until"] = _t + 0.14
			if main.sfx != null and _rand(int(_t * 10.0), 3) < 0.3:
				main.sfx.play("door", -24.0)
		else:
			_set_win(best[0], best[1])


## THE CRIER'S SQUARE: the `n` dark windows round it nearest to a place of the floor are lit, one after another. (His fight: a clang, a window.)
func light_windows(n: int, from: Vector2) -> void:
	var dark: Array = _win.filter(func(w): return w["hall"] and int(w["state"]) < LIT)
	dark.sort_custom(func(a, b): return a["at"].distance_squared_to(from) < b["at"].distance_squared_to(from))
	for i in mini(n, dark.size()):
		_set_win(dark[i], int(dark[i]["folk"]))
		dark[i]["k"] = -0.25 * i


func lit_windows() -> int:
	return _win.filter(func(w): return w["hall"] and int(w["state"]) >= LIT).size()


## Where the windows round the square are: [on the floor's plane, how high (units of 39.2 dots), which front it is in, lit or not].
func window_places() -> Array:
	return _win.filter(func(w): return w["hall"]).map(func(w): return [w["at"], w["z"], w["face"], int(w["state"]) >= LIT])


func put_out() -> void:
	for w in _win:
		if w["hall"]:
			_set_win(w, SHUT)


func _seen_by(mid: Vector2, p: Vector2, by := 60.0) -> bool:
	return absf(p.x - mid.x) < 640.0 + by and absf(p.y - mid.y) < 300.0 + by


## The warmth of lit windows on their fronts and on the street before them.
func _draw_glow() -> void:
	var mid := _mid()
	for w in _near_win:
		var k: float = clampf(w["k"], 0.0, 1.0)
		if k <= 0.0:
			continue
		var out := Vector2(0, 1) if w["face"] == "y" else Vector2(1, 0)
		var foot := Iso.to_screen(w["at"].x, w["at"].y)
		var at := foot - Vector2(0, float(w["z"]) * ZPX)
		if not _seen_by(mid, foot):
			continue
		var on := Iso.to_screen(w["at"].x + out.x * 1.1, w["at"].y + out.y * 1.1)
		_glow.draw_texture_rect(_spot, Rect2(at - Vector2(44, 40), Vector2(88, 80)), false, Color(1.0, 0.56, 0.2, 0.34 * k))
		_glow.draw_texture_rect(_spot, Rect2(on - Vector2(64, 32), Vector2(128, 64)), false, Color(1.0, 0.6, 0.24, (0.34 if w["hall"] else 0.22) * k))


## And on wet stones: each window long and broken under itself.
func _draw_shine() -> void:
	if _wet < 0.1:
		return
	var mid := _mid()
	for w in _near_win:
		var k: float = clampf(w["k"], 0.0, 1.0) * _wet
		if k <= 0.05 or not w["hall"]:
			continue
		var foot := Iso.to_screen(w["at"].x, w["at"].y)
		if not _seen_by(mid, foot, 160.0):
			continue
		var z: float = float(w["z"]) * ZPX
		# (a soft long smear, and in it a few bright pieces where a stone lies flat: no two alike, fewer and wider the nearer to the eye)
		var seed := int(w["at"].x * 7.0 + w["at"].y * 3.0 + z)
		# (only on the square's own stones: a window at its rim threw its light on the roofs below it)
		if not _hall.has_point(Iso.to_world(foot + Vector2(0, z + 8.0))):
			continue
		_shine.draw_texture_rect(_spot, Rect2(foot + Vector2(-15, z - 34.0), Vector2(30, 104)), false, Color(1.0, 0.6, 0.26, 0.42 * k))
		for i in 6:
			var b := _rand(i, seed)
			if b < 0.22:
				continue
			var y := z - 15.0 + i * 9.0 + 7.0 * _rand(i, seed + 1)
			var x := sin(_t * 1.3 + i * 1.9 + seed) * 1.5 + 5.0 * (_rand(i, seed + 2) - 0.5)
			var wide := 5.0 + 9.0 * b
			if not _hall.has_point(Iso.to_world(foot + Vector2(0, y + 4.0))):
				continue
			_shine.draw_rect(Rect2((foot + Vector2(x - wide * 0.5, y)).round(), Vector2(roundf(wide), 2 if b < 0.6 else 4)), Color(1.0, 0.7, 0.36, (0.5 - 0.06 * i) * k))


# --- the houses one goes into ---

func _houses(dt: float) -> void:
	for n in mini(_homes.size(), _shells.size()):
		var r: Rect2 = _homes[n]
		var f: Dictionary = head["more"]["houses"][n]["front"]
		var inn: bool = r.has_point(hero.world) or (hero.world.x >= r.position.x and hero.world.x < r.end.x and hero.world.y >= r.end.y and hero.world.y < float(f["at"]) + 0.9 if f["along"] == "x" else hero.world.y >= r.position.y and hero.world.y < r.end.y and hero.world.x >= r.end.x and hero.world.x < float(f["at"]) + 0.9)
		var k: float = move_toward(_open_k[n], 1.0 if inn else 0.0, dt / 0.35)
		if k == _open_k[n]:
			continue
		_open_k[n] = k
		for s in _shells[n]:
			s.self_modulate.a = 1.0 - k
			s.visible = k < 1.0


# --- over the roofs ---

func _pigeons(dt: float) -> void:
	if _flown >= 0.0:
		_flown += dt
		return
	if hero.world.distance_to(Vector2(_roost[0], _roost[1])) < 9.6 and hero.world.y > float(_roost[1]):
		_flown = 0.0
		if main.sfx != null:
			main.sfx.play("f11_pigeons", -3.0)


func _draw_over() -> void:
	var mid := _mid()
	_lines_at = PackedVector2Array()
	_lines_of = PackedColorArray()
	if _flown < 3.0:
		for b in _birds:
			var u: float = maxf(0.0, _flown - float(b["goes"]))
			var p: Vector2 = b["at"] + b["way"] * u * (0.6 + 0.4 * minf(u, 1.0)) + Vector2(sin(u * 5.0 + b["r"] * 9.0) * 12.0 * minf(u, 1.0), 0)
			if _seen_by(mid, p):
				_bird(p.round(), u, b["r"])
	for i in SHARDS.size():
		var q: Array = SHARDS[i]
		var p := Iso.to_screen(q[0], q[1]) - Vector2(0, float(q[2]) * ZPX + 5.0 * sin(_t * 0.5 + i))
		if _seen_by(mid, p, 130.0):
			_hang(p, float(q[3]) * 74.0, float(q[4]) + 0.35 * sin(_t * 0.11 + i * 2.0))
	_paint(_over)
	if not _lines_at.is_empty():
		_over.draw_multiline_colors(_lines_at, _lines_of, 2.0)


## Flat pieces gathered, and drawn all in one go (one by one each is a call of its own).
var _pts := PackedVector2Array()
var _cols := PackedColorArray()
var _tris := PackedInt32Array()
var _lines_at := PackedVector2Array()
var _lines_of := PackedColorArray()


func _fan(p: PackedVector2Array, c: PackedColorArray) -> void:
	var n := _pts.size()
	for i in p.size():
		_pts.append(p[i])
		_cols.append(c[i] if c.size() > 1 else c[0])
	for i in range(1, p.size() - 1):
		_tris.append_array([n, n + i, n + i + 1])


func _paint(on: Node2D) -> void:
	if not _tris.is_empty():
		RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), _tris, _pts, _cols)
	_pts = PackedVector2Array()
	_cols = PackedColorArray()
	_tris = PackedInt32Array()


func _line(a: Vector2, b: Vector2, c: Color) -> void:
	_lines_at.append_array([a, b])
	_lines_of.append(c)


## A pigeon: sitting, or in flight, its wings up and down.
func _bird(p: Vector2, u: float, r: float) -> void:
	var body := Color("#8c8fae") if r < 0.6 else Color("#c9c2cc")
	var dark := Color("#4a4c6c")
	if u <= 0.0:
		var turn := 1.0 if r < 0.5 else -1.0
		_box(p + Vector2(-4, -6), Vector2(8, 4), body)
		_box(p + Vector2(2.0 * turn - 1.0, -9), Vector2(3, 4), dark)
		_box(p + Vector2(-6 if turn > 0.0 else 3, -5), Vector2(4, 2), dark)
		return
	var up := sin(u * 34.0 + r * 9.0)
	_box(p + Vector2(-4, -2), Vector2(9, 3), body)
	_box(p + Vector2(4, -4), Vector2(3, 3), dark)
	for s in [-1.0, 1.0]:
		_fan(PackedVector2Array([p + Vector2(-3, -1), p + Vector2(3, -1), p + Vector2(-2.0 + s * 3.0, -1.0 - 11.0 * up - s * 2.0), p + Vector2(-5.0 + s * 3.0, -7.0 * up - s)]), PackedColorArray([body.lightened(0.12) if s > 0.0 else dark]))


func _box(at: Vector2, size: Vector2, c: Color) -> void:
	_fan(PackedVector2Array([at, at + Vector2(size.x, 0), at + size, at + Vector2(0, size.y)]), PackedColorArray([c]))


## A piece of the dome: a great broken pane, thick, seen a little from below; it is clear in its middle, its broken edge pink.
func _hang(p: Vector2, r: float, a: float) -> void:
	var out := [[0.0, 1.0], [0.9, 0.86], [1.75, 1.12], [2.5, 0.7], [3.5, 1.05], [4.3, 0.92], [5.25, 0.62]]
	var top := PackedVector2Array()
	for q in out:
		var t: float = q[0] + 0.0
		var v := Vector2(cos(t), sin(t)) * r * float(q[1])
		# (it turns about its own height: broad, then narrow)
		top.append(p + Vector2(v.x * (0.62 + 0.38 * cos(a * 2.0)), v.y * 0.9 + v.x * 0.34 * sin(a * 2.0)))
	var thick := Vector2(5.0, 9.0) * (r / 74.0)
	var back := PackedVector2Array()
	for v in top:
		back.append(v + thick)
	for i in top.size():
		var j := (i + 1) % top.size()
		_fan(PackedVector2Array([top[i], top[j], back[j], back[i]]), PackedColorArray([Color("#e486b4") if (top[j] - top[i]).x < 0.0 else Color("#8f4f86")]))
	# (clear below, clouded above: one looks through it at the roofs)
	var tint := PackedColorArray()
	for v in top:
		var h := clampf(0.5 - (v.y - p.y) / (2.0 * r), 0.0, 1.0)
		tint.append(Color(0.66, 0.62, 0.92, 0.16 + 0.42 * h).lerp(Color(0.5, 0.58, 0.78, 0.16 + 0.4 * h), _wet))
	_fan(top, tint)
	var s := fposmod(a * 0.7, 1.0) * 1.4 - 0.7
	for n in 2:
		var w := 0.26 - 0.17 * n
		var c := s + n * 0.42
		for poly in Geometry2D.intersect_polygons(PackedVector2Array([p + Vector2((c - 0.5) * r, -r * 1.3), p + Vector2((c - 0.5 + w) * r, -r * 1.3), p + Vector2((c + 0.55 + w) * r, r * 1.3), p + Vector2((c + 0.55) * r, r * 1.3)]), top):
			_fan(poly, PackedColorArray([Color(1.0, 0.8, 0.66, 0.2 * _sun + 0.06)]))
	# (where it was struck: cracks out to its corners)
	var hurt := p + Vector2(r * 0.18, -r * 0.12)
	for i in [0, 2, 3, 5]:
		_line(hurt, hurt.lerp(top[i], 0.96), Color(0.92, 0.9, 1.0, 0.36))
	for i in top.size():
		var j := (i + 1) % top.size()
		var e := top[j] - top[i]
		_line(top[i], top[j], Color("#ff9cc6") if e.y > 0.0 and e.x < r * 0.4 else Color(0.9, 0.88, 1.0, 0.8))


## The light in the air over each pane: a few straight blades that come down to it from the upper left, wide where they land, lost above.
func _draw_shafts() -> void:
	if _sun < 0.05:
		return
	var mid := _mid()
	var up := Vector2(-(FALL.x - FALL.y) * 32.0, -(FALL.x + FALL.y) * 16.0 - ZPX)
	var side := up.orthogonal().normalized()
	var panes: Array = head["more"]["panes"]
	for n in panes.size():
		var q: Array = panes[n]
		var c: Vector2 = Vector2(q[0], q[1]) - (_creep_a if int(q[6]) == 0 else _creep_b)
		var at := Iso.to_screen(c.x, c.y)
		if not _seen_by(mid, at, 260.0):
			continue
		var r: float = minf(float(q[2]), float(q[3]) * 1.5) * 20.0
		var hue: Color = [Color(1.0, 0.72, 0.42), Color(1.0, 0.62, 0.62), Color(0.72, 0.62, 1.0)][int(q[5])]
		for i in 3:
			var u: float = [-0.72, -0.1, 0.56][i] + 0.1 * (_rand(n, i) - 0.5) + 0.03 * sin(_t * 0.3 + n + i)
			var w: float = [0.16, 0.24, 0.1][i] * r
			var a := at + side * u * r
			var k: float = [0.075, 0.1, 0.085][i] * _sun
			var high: float = 3.6 + 1.4 * _rand(n, i + 5)
			_fan(PackedVector2Array([a - side * w, a + side * w, a + side * w * 0.8 + up * high, a - side * w * 0.8 + up * high]), PackedColorArray([Color(hue, k), Color(hue, k), Color(hue, 0.0), Color(hue, 0.0)]))
	_paint(_shafts)


# --- the rain ---

func _draw_rain() -> void:
	var k := _wet * (1.0 - _his_rain) * _falls
	if k < 0.05:
		return
	var V := Rect2(_mid() - Vector2(660, 320), Vector2(1320, 640))
	var far := PackedVector2Array()
	var near := PackedVector2Array()
	for i in int(_drops.size() * k):
		var d := _drops[i]
		var fast := 620.0 + 260.0 * d.z
		var x := fposmod(d.x * V.size.x - _t * fast * 0.24 - V.position.x, V.size.x)
		var y := fposmod(d.y * V.size.y + _t * fast - V.position.y, V.size.y)
		var p := V.position + Vector2(x, y)
		var l := 13.0 + 15.0 * d.z
		(near if d.z > 0.62 else far).append_array([p, p + Vector2(-0.24 * l, l)])
	if not far.is_empty():
		_rain.draw_multiline(far, Color(0.62, 0.7, 0.88, 0.26), 1.0)
	if not near.is_empty():
		_rain.draw_multiline(near, Color(0.74, 0.8, 0.95, 0.4), 2.0)
	# (where a drop strikes the stones: two dots that leap, for a moment)
	for i in 34:
		var u := fposmod(_t * 2.6 + i * 0.37, 1.0)
		var n := int(_t * 2.6 + i * 0.37)
		var w: Vector2 = hero.world + Vector2(_rand(i, n) - 0.5, _rand(n, i + 50) - 0.5) * 24.0
		if u < 0.4 and i < 34.0 * k and main.map.walkable(floori(w.x), floori(w.y)):
			var p := Iso.to_screen(w.x, w.y).round()
			_rain.draw_rect(Rect2(p + Vector2(-3.0 - u * 8.0, -u * 9.0).round(), Vector2(2, 2)), Color(0.8, 0.87, 1.0, 0.6))
			_rain.draw_rect(Rect2(p + Vector2(2.0 + u * 8.0, -u * 7.0).round(), Vector2(2, 2)), Color(0.8, 0.87, 1.0, 0.6))


# --- what the look is told ---

func clear_variant(name: String) -> void:
	_show(name + "0", 0)


func show_variant(name: String, k: float) -> void:
	var m = _movers.get(name + "0")
	if m != null:
		_show(name + "0", clampi(roundi(k * (m["steps"].size() - 1)), 0, m["steps"].size() - 1))


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


func held() -> String:
	var b := (_most * 512 * 544) / 1048576.0
	var s := (_sheet.get_width() * _sheet.get_height()) / 1048576.0
	var l := (_floor.get_width() * _floor.get_height() + _pane_img.get_width() * _pane_img.get_height() * 4) / 1048576.0
	return "%.1f MB held (ground %d blocks %.1f, what stands %.1f, the light and the panes %.1f); %d windows, %d round the square" % [b + s + l, _most, b, s, l, _win.size(), window_places().size()]


## THE WAYPOINT, let into the setts: a ring, eight marks in it, and light that goes up; a warp on it, a column of light.
func _draw_way() -> void:
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(Vector2(cos(TAU * i / 24.0) * 34.0, sin(TAU * i / 24.0) * 17.0))
	_dais_at.draw_colored_polygon(dark, Color(0.05, 0.10, 0.20, 0.9))
	for i in 72:
		var u := TAU * i / 72.0
		_dais_at.draw_rect(Rect2(Vector2(cos(u) * 28.0, sin(u) * 14.0).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a))
	for i in 8:
		var u := TAU * (i + 0.5) / 8.0
		for r in range(8, 22, 3):
			_dais_at.draw_rect(Rect2(Vector2(cos(u) * r, sin(u) * r * 0.5).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.06, 0.62, 0.78, a))
	for i in 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
		_dais_at.draw_rect(Rect2(Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))
	var w := _t - _warp
	if w >= 0.0 and w < 0.45:
		var wide: float = [4.0, 20.0, 40.0, 72.0, 66.0, 40.0, 18.0, 8.0, 4.0][mini(int(w * 20.0), 8)]
		for q in [[1.0, Color("#0e6a80")], [0.8, Color("#22c4d8")], [0.5, Color("#a8fff4")], [0.28, Color.WHITE]]:
			var h: float = roundf(wide * float(q[0]) / 2.0)
			_dais_at.draw_rect(Rect2(Vector2(-h, -210.0 + h * 0.5), Vector2(h * 2.0, 210.0 - h * 0.5)), q[1])
