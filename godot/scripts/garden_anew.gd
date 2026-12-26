## THE SWAN GARDENS ANEW: floor 16 (src/art/garden_anew.ts and garden_things.ts made it; solid_place.gd draws it: read its head).
## Behind places_anew.gd, off (`--placesanew=16`): off, nothing here is ever made. What only this place has:
##   THE HOUR BY THE HEIGHT (`HUE`): the place is baked once, in the lake's gold; three more lists of colours (`hours`) are the earlier hours, and how far up the
##     hill a dot lies says which two of them it is mixed of: blue before dawn at the gate, grey rose, rose, gold. When she has fallen the sun comes up on all of it.
##   THE ELEVEN (`_flock`): her own swans (assets/monsters/princess_swan), sat on the first terrace's water. As he comes they go up together, once over him, their
##     shadows with them, and uphill; and on each terrace they are there before him, always eleven; at the last on the lake. Never over a fight.
##   THE CITY BELOW lies in mist that drifts (`_mist`); a little of it on the waters. The sun's flakes on the lake run by their colours alone (`_glitter`).
extends "res://scripts/solid_place.gd"

const BakedFigure := preload("res://scripts/baked_figure.gd")
const HERE := "res://assets/garden_anew/"
const MONSTERS := "res://assets/monsters/"
const SWAN := "princess_swan"
## (the rows of the table of colours: the lake's gold; grey rose; the live things' own; blue; rose)
const ROWS := {"gold": 0, "grey": 1, "live": 2, "blue": 3, "rose": 4}
const HOUR := [0.0, 1.0, 1.7, 2.35, 3.0]
const HUE := """
uniform vec4 walls = vec4(100.0, 81.0, 65.0, 45.0);
uniform float up = 0.0;
uniform float dusk = 0.0;
float hour_at(vec2 w) {
	float y = (w.y / 16.0 - w.x / 32.0) * 0.5;
	vec4 k = smoothstep(vec4(-2.4), vec4(2.4), walls + 0.5 - y);
	return max(mix(k.x * 1.0 + k.y * 0.7 + k.z * 0.65 + k.w * 0.65, 0.12, dusk), up * 3.0);
}
vec3 hue(int n, vec2 w) {
	float h = hour_at(w);
	int a = h < 1.0 ? 3 : (h < 2.0 ? 1 : 4);
	int b = h < 1.0 ? 1 : (h < 2.0 ? 4 : 0);
	float f = h < 1.0 ? h : (h < 2.0 ? h - 1.0 : min(1.0, h - 2.0));
	return mix(texelFetch(tones, ivec2(n, a), 0).rgb, texelFetch(tones, ivec2(n, b), 0).rgb, f);
}
"""
const DEEP_HUED := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec2 slid = vec2(0.0);
uniform float shown = 1.0;
varying vec2 at;
varying vec2 place;
//HUE
void vertex() { at = VERTEX; place = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	ivec2 p = ivec2(floor(at + slid));
	p = ivec2(mod(vec2(p) + 0.5, vec2(s))); // (never the rest of a number below 0: GLSL ES leaves it to the graphics card)
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(hue(n, place), 1.0);
}
"""
## MIST: torn flat sheets of the city's own mist, two tones, drifting. `mid`, `reach`: cut to a water (reach 0: everywhere under the place).
const MIST := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D cloth : filter_linear, repeat_enable;
uniform int pale = 1;
uniform float t;
uniform float strong = 0.6;
uniform float thick = 0.52;
uniform vec4 only = vec4(0.0);
uniform vec2 slid = vec2(0.0);
varying vec2 at;
varying vec2 place;
//HUE
void vertex() { at = VERTEX; place = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 g = floor((at + slid) / 2.0) * 2.0;
	float a = texture(cloth, vec2(g.x * 0.5 - t * 7.0, g.y * 1.5) / vec2(512.0)).r;
	float b = texture(cloth, vec2(g.x * 0.27 + t * 4.0, g.y * 0.8 + 90.0) / vec2(512.0)).r;
	float h = a * 0.5 + b * 0.5;
	if (only.z > 0.0) {
		vec2 w = vec2(place.y / 16.0 + place.x / 32.0, place.y / 16.0 - place.x / 32.0) * 0.5;
		vec2 e = min(w - only.xy, only.zw - w);
		h -= 0.22 * (1.0 - smoothstep(0.0, 1.6, min(e.x, e.y)));
		if (min(e.x, e.y) < 0.15) h = 0.0;
	}
	COLOR = h > thick + 0.07 ? vec4(hue(pale, place), strong) : (h > thick ? vec4(hue(pale, place), strong * 0.55) : vec4(0.0));
}
"""
## A SWAN'S PICTURE is numbers (princess_swan_ink.png their colours). `sort` 0 the bird, in its hour's light; 1 its shadow on the ground; 2 itself upside down in the water.
const BIRD := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int sort = 0;
uniform vec3 light = vec3(1.0);
varying vec2 place;
void vertex() { place = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec4 c = texelFetch(ink, ivec2(int(t.r * 255.0 + 0.5), 0), 0);
	// (the enemy's pink edge is for those he fights: these are nobody's enemy)
	float a = step(0.02, c.a * t.a) * (c.r > 0.45 && c.b > 0.22 && c.g < c.r * 0.5 && c.g < c.b * 0.85 ? 0.0 : 1.0);
	if (sort == 0) COLOR = vec4(c.rgb * light, a);
	else if (sort == 1) COLOR = vec4(0.10, 0.12, 0.26, a * 0.5);
	else COLOR = vec4(c.rgb * light * vec3(0.52, 0.60, 0.78), a * 0.8 * step(0.24, fract(sin(floor(place.y / 3.0) * 12.9898) * 43758.5453)));
}
"""

var sun_up := 0.0
## (THE PRINCESS'S HUSH: her finger on her lips, and the morning goes back to the blue before it, till she falls: princess_flock_fx.gd night)
var dusk := 0.0
var _hued: Array = []
var _walls := Vector4(100, 81, 65, 45)
var _cloth_tex: Texture2D
var _mists: Array = []
var _tone_img: Image
var _tone_was: Image
var _beat := -1
var _way: Node2D
var _warp := -9.0
# (the eleven: which terrace they are on, how long they have been up, each its own)
var _art = null
var _birds: Array = []
var stage := 0
var _fly := -1.0
var _start := Vector2.INF
var _inks := {}
var _ink_tex: Texture2D
var _heads := 0.0


static func here(on: Array, where: String, name: String) -> bool:
	return on.has(16) and where == "floor16" and made(HERE, name)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(0.45, 1.95)
	night_cast = Vector3(0.10, 0.14, 0.27)
	day_cast = night_cast
	warm_tint = Color(0.42, 0.18, -0.16, 0.0)
	deep_far = [0.42, Vector2(300, 140)]
	deep_near = [0.62, Vector2.ZERO]
	drips = 0.0
	thrown = Color(0.42, 0.44, 0.34)
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	if _cloth_tex == null:
		_cloth_tex = ImageTexture.create_from_image(await Ahead.aside(_cloth))
	# (mist between the city's two depths, over them, and on the waters)
	for i in 2:
		var p := _sheet_of(Rect2(-900, -520, 1800, 1040), 0.62 if i == 0 else 0.5, 0.46 if i == 0 else 0.53)
		place.add_child(p)
		place.move_child(p, _deep[0].get_index() + 1 if i == 0 else _deep[1].get_index() + 1)
		_mists.append(p)
		await Ahead.breath("mist")
	for r in [more["pond"], more["lake"]]:
		var a := Iso.to_screen(float(r[0]), float(r[3]))
		var b := Iso.to_screen(float(r[2]), float(r[1]))
		var c := Iso.to_screen(float(r[0]), float(r[1]))
		var d := Iso.to_screen(float(r[2]), float(r[3]))
		var p := _sheet_of(Rect2(a.x, c.y, b.x - a.x, d.y - c.y), 0.42 if r == more["pond"] else 0.3, 0.56 if r == more["pond"] else 0.61)
		p.material.set_shader_parameter("only", Vector4(r[0], r[1], r[2], r[3]))
		_flat.add_child(p)
		_mists.append(p)
		await Ahead.breath("mist on its waters")
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	await _lay_flock(more)


## What the look tells its floor's own script (act3/garden.gd): each patch of nettles that stirs, her vine in the yew.
func look_data() -> Dictionary:
	var d := super()
	var v := {}
	if main != null and main.map != null:
		for key in _movers_told():
			v[key[0]] = key[1]
	d["variants"] = v
	return d


func _movers_told() -> Array:
	var out: Array = []
	var own: Array = _open(HERE + laying + ".solid")
	var w: int = main.map.w
	for m in own[0]["movers"]:
		var i := int(m["i"])
		if m["kind"] == "nettle":
			out.append(["nettle%d" % i, {"kind": "nettle", "at": {"tx": i % w, "ty": i / w}}])
		elif m["kind"] == "yew":
			out.append(["yew%d" % i, {"kind": "yew", "at": {"x": m["x"], "y": m["y"]}}])
	return out


func show_variant(name: String, k: float) -> void:
	# (nettles and her vine are movers by the map's own number; nothing shakes the camera for them)
	if _movers.has(name):
		var n: int = _movers[name]["steps"].size() - 1
		_show(name, clampi(roundi(k * n), 0, n))
		return
	super(name, k)


func clear_variant(name: String) -> void:
	if _movers.has(name):
		_show(name, 0)


func has_variant(name: String) -> bool:
	return _movers.has(name) or super(name)


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


# --- the hour ---

## (figures throw a shorter shade than the hill does: a low sun would draw them out to a line; and it is as broad as they are)
func _fall_at(_w: Vector2) -> Vector2:
	return FALL * 0.52


func _breadth_at(_w: Vector2, _f: Vector2) -> Vector2:
	return Vector2(0.66, 0.2)


## THE SHADOW OF A SWAN IN THE AIR (hers, act3/pswan.gd `wings`): a flat swan with spread wings in the shadow's own blue, thrown the light's way, the further the
## higher it flies; four shapes by the beat of its wings. (Sat on the lawn it throws its own picture, as everyone does.)
func _light_one(m, dt: float, seen: Dictionary) -> void:
	super._light_one(m, dt, seen)
	var h2 = m.get("h2")
	if m == hero or h2 == null or not h2.has_method("wings"):
		return
	var id: int = m.get_instance_id()
	if not _shades.has(id):
		return
	var two: Array = _shades[id]
	if two.size() < 3:
		var s := Polygon2D.new()
		s.material = _cast_of(0, null, false)
		_cast.add_child(s)
		two.append(s)
	var flat: Polygon2D = two[2]
	var k: float = m._sprite.modulate.a * m.modulate.a * (1.0 - smoothstep(110.0, 175.0, h2.high))
	var beat: int = h2.wings(m)
	flat.visible = beat >= 0 and k > 0.05
	if not flat.visible:
		return
	flat.polygon = FLAT_SWAN.of(beat)
	flat.color = Color(0.5, k, 1.0)
	# (its body rides some way over its own floor point)
	var f := _fall_at(m.world)
	var up: float = (h2.high + 15.0) / ZPX
	var x := Iso.to_screen(m.face.x, m.face.y)
	var y := Iso.to_screen(-m.face.y, m.face.x)
	flat.transform = Transform2D(x, y, Iso.to_screen(m.world.x, m.world.y) + Vector2((f.x - f.y) * 32.0, (f.x + f.y) * 16.0) * up)


class FLAT_SWAN:
	## (tiles: x its way, y its side; one side, from the bill round to the tail: how wide the wings, how far drawn back)
	const BEATS := [[0.66, 0.02], [1.0, 0.0], [0.86, 0.1], [0.95, 0.06]]
	static var _made := {}

	static func of(i: int) -> PackedVector2Array:
		if not _made.has(i):
			var w: float = BEATS[i][0]
			var b: float = BEATS[i][1]
			var half := [Vector2(0.98, 0.0), Vector2(0.9, 0.05), Vector2(0.78, 0.045), Vector2(0.4, 0.05), Vector2(0.27, 0.13), Vector2(0.33 - b, 0.42 * w), Vector2(0.24 - b * 1.6, 0.74 * w),
				Vector2(0.02 - b * 2.2, 1.06 * w), Vector2(-0.1 - b * 2.2, 1.03 * w), Vector2(-0.02 - b * 1.8, 0.86 * w), Vector2(-0.14 - b * 1.6, 0.8 * w), Vector2(-0.05 - b, 0.6 * w), Vector2(-0.12, 0.38 * w), Vector2(-0.13, 0.17),
				Vector2(-0.34, 0.11), Vector2(-0.5, 0.13)]
			var all := PackedVector2Array(half)
			for n in range(half.size() - 1, 0, -1):
				all.append(Vector2(half[n].x, -half[n].y))
			_made[i] = all
		return _made[i]


func _materials() -> void:
	var more: Dictionary = head["more"]
	var w: Array = more["walls"]
	_walls = Vector4(w[0], w[1], w[2], w[3])
	var was := _tones.get_image()
	_tone_was = Image.create(256, 5, false, Image.FORMAT_RGB8)
	_tone_was.blit_rect(was, Rect2i(0, 0, 256, 1), Vector2i.ZERO)
	_tone_was.blit_rect(was, Rect2i(0, 2, 256, 1), Vector2i(0, 2))
	for q in [[0, ROWS["blue"]], [1, ROWS["grey"]], [2, ROWS["rose"]]]:
		var c: Array = more["hours"][q[0]]
		for x in c.size():
			_tone_was.set_pixel(x, q[1], Color8(int(c[x][0]), int(c[x][1]), int(c[x][2])))
	more.erase("hours")
	_tone_img = _tone_was.duplicate()
	_tones = ImageTexture.create_from_image(_tone_img)
	for m in _hued:
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("walls", _walls)
	super()


## (every material of the place asks the hour)
func _mat(code: String) -> ShaderMaterial:
	if code == CAST:
		return super(code)
	var c := code
	if code == NUMBERS:
		c = NUMBERS_OPEN.replace("texelFetch(tones, ivec2(n, OPEN_ROW), 0).rgb", "hue(n, at)").replace("//CLOUDED", HUE)
	elif code == STANDS:
		c = STANDS.replace("texelFetch(tones, ivec2(n, ROWS), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : hue(n, at))").replace("//CLOUDED", HUE)
	elif code == DEEP:
		c = DEEP_HUED
	c = c.replace("//HUE", HUE)
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = c
	m.set_shader_parameter("tones", _tones)
	m.set_shader_parameter("walls", _walls)
	_hued.append(m)
	return m


## How far on the morning is at a place: 0 blue, 1 grey rose, 2 rose, 3 gold.
func hour_at(y: float) -> float:
	var h: float = HOUR[0]
	for i in 4:
		h += (float(HOUR[i + 1]) - float(HOUR[i])) * smoothstep(-2.4, 2.4, float(_walls[i]) + 0.5 - y)
	return maxf(lerpf(h, 0.12, dusk), sun_up * 3.0)


static func _of(h: float, L: Array) -> Color:
	var i := clampi(int(h), 0, 2)
	return (L[i] as Color).lerp(L[i + 1], clampf(h - i, 0.0, 1.0))


func _hour() -> void:
	var h := hour_at(hero.world.y)
	# (they have their light from the sky over them: never a black shape against the sun)
	in_shade = _of(h, [Color(0.80, 0.90, 1.16), Color(0.84, 0.86, 1.06), Color(0.92, 0.84, 1.0), Color(0.86, 0.88, 1.04)])
	in_light = _of(h, [Color(0.86, 0.96, 1.2), Color(1.06, 1.04, 1.12), Color(1.18, 1.06, 1.04), Color(1.14, 1.08, 0.96)])
	day_shade = in_shade
	day_light = in_light


func _boss():
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "princess":
				return m
	return null


func _process(dt: float) -> void:
	if hero != null and is_instance_valid(hero) and _under != null:
		_hour()
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	var mid := _mid()
	# (the sun comes up over the whole hill as she has fallen)
	var b = _boss()
	if b != null and b.dead:
		sun_up = minf(1.0, sun_up + dt / 9.0)
		for m in _hued:
			m.set_shader_parameter("up", sun_up)
	var n: float = b.h2.night() if b != null and b.h2 != null and b.h2.has_method("night") else 0.0
	if absf(n - dusk) > 0.004 or (n == 0.0 and dusk != 0.0):
		dusk = n
		for m in _hued:
			m.set_shader_parameter("dusk", dusk)
	_glitter()
	for i in _mists.size():
		var p: Polygon2D = _mists[i]
		p.material.set_shader_parameter("t", _t)
		if i < 2:
			p.position = mid
			p.material.set_shader_parameter("slid", (mid * (1.0 - (0.5 if i == 0 else 0.75))).round())
	if _way.position != Vector2.INF and _way.position.distance_squared_to(mid) < 640000.0:
		_way.queue_redraw()
	_eleven(dt, mid, b)


## The sun's flakes on the water: nine beats of one stuff, moved on in the table of colours.
func _glitter() -> void:
	var b := int(_t * 6.0)
	if b == _beat:
		return
	_beat = b
	var r := int(head["more"]["glint"])
	for i in 9:
		for y in [0, 1, 3, 4]:
			_tone_img.set_pixel(r + i, y, _tone_was.get_pixel(r + posmod(i - b, 9), y))
	_tones.update(_tone_img)


static func _cloth() -> Image:
	var n := FastNoiseLite.new()
	n.seed = 16
	n.frequency = 0.012
	n.fractal_octaves = 3
	return n.get_seamless_image(512, 512)


func _sheet_of(r: Rect2, strong: float, thick: float) -> Polygon2D:
	if _cloth_tex == null:
		_cloth_tex = ImageTexture.create_from_image(_cloth())
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([r.position, r.position + Vector2(r.size.x, 0), r.end, r.position + Vector2(0, r.size.y)])
	p.material = _mat(MIST)
	p.material.set_shader_parameter("cloth", _cloth_tex)
	p.material.set_shader_parameter("pale", int(head["more"]["mist"]))
	p.material.set_shader_parameter("strong", strong)
	p.material.set_shader_parameter("thick", thick)
	return p


# --- the eleven ---

## (one for all birds, one for all their shadows, one for all that is seen of them in the water)
func _ink(sort: int) -> ShaderMaterial:
	if not _inks.has(sort):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = BIRD
		m.set_shader_parameter("ink", _ink_tex)
		m.set_shader_parameter("sort", sort)
		_inks[sort] = m
	return _inks[sort]


func _lay_flock(more: Dictionary) -> void:
	if not preload("res://scripts/ink.gd").words_here(MONSTERS + SWAN + ".json"):
		return
	_art = await Ahead.aside(func(): return BakedFigure.new(MONSTERS.trim_suffix("/"), SWAN, JSON.parse_string(FileAccess.get_file_as_string(MONSTERS + SWAN + "_lists.json"))))
	_ink_tex = load(MONSTERS + SWAN + "_ink.png")
	for i in 11:
		var b := {"i": i, "from": Vector2.ZERO, "a": Vector2.ZERO, "b": Vector2.ZERO, "to": Vector2.ZERO, "wait": 0.0, "high": 0.0, "at": Vector2.ZERO, "face": Vector2(0.4, 1.0), "nodes": []}
		for s in 3:
			var n := Sprite2D.new()
			n.centered = false
			n.material = _ink(s)
			n.region_enabled = true
			n.visible = false
			(stands if s == 0 else _flat).add_child(n)
			n.set_meta("anew", true)
			b["nodes"].append(n)
		_birds.append(b)
	_perch(0)


## They sit on terrace `n`.
func _perch(n: int) -> void:
	stage = n
	_fly = -1.0
	var P: Array = head["more"]["perches"][n]
	for i in 11:
		var b: Dictionary = _birds[i]
		b["at"] = Vector2(P[i][0], P[i][1])
		b["high"] = float(P[i][2])
		b["water"] = float(P[i][3]) > 0.0
		b["face"] = Vector2(0.7 * sin(i * 2.4), 1.0).normalized()


## Whether anybody near him is awake: then they do not fly over.
func _fighting() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.visible and m.world.distance_squared_to(hero.world) < 110.0:
				return true
	return false


## Up, all together: toward him, over him, round, and up the hill.
func _go_up() -> void:
	_fly = 0.0
	var over: bool = not _fighting()
	var P: Array = head["more"]["perches"][stage]
	var c := Vector2.ZERO
	for q in P:
		c += Vector2(q[0], q[1]) / 11.0
	var h: Vector2 = hero.world
	# (which way round: to the side the hill has room on)
	var side := Vector2(6.5, -3.0) if h.x < 46.0 else Vector2(-6.5, -3.0)
	# (they go as wild swans go: one before, the others behind it in two long lines)
	var legs := [(h - c).normalized(), side.normalized(), Vector2(0, -1)]
	for i in 11:
		var b: Dictionary = _birds[i]
		var rank := float((i + 1) / 2)
		var hand := 1.0 if i % 2 == 0 else -1.0
		var off: Array = legs.map(func(d: Vector2) -> Vector2: return -d * rank * 0.95 + d.orthogonal() * hand * rank * 0.85)
		b["from"] = b["at"]
		b["wait"] = 0.045 * i
		if over:
			b["a"] = h + off[0] * 0.9 + Vector2(1.0, 1.2)
			b["b"] = h + side + off[1]
			b["to"] = h + side + Vector2(0, -21.0) + off[2] * 1.2
		else:
			b["a"] = b["at"] + Vector2(0, -5.0)
			b["b"] = b["at"] + Vector2(0, -11.0) + off[2] * 0.3
			b["to"] = b["at"] + Vector2(0, -24.0) + off[2]
	if main != null and main.sfx != null:
		main.sfx.play("pswan_allup", -4.0)


const FLIGHT := 3.7

func _eleven(dt: float, mid: Vector2, boss) -> void:
	if _birds.is_empty():
		return
	if _start == Vector2.INF:
		_start = hero.world
	# (her fight has eleven of its own: these are gone before those come)
	var hers: bool = boss != null and boss.state != "sleep" and boss.world.distance_squared_to(hero.world) < 500.0
	if _fly < 0.0:
		# (he has gone past them: they are ahead of him again)
		var on := 0
		for i in 4:
			if hero.world.y < float(_walls[i]) - 0.5:
				on = i + 1
		if on > stage:
			_perch(on)
		var c := Vector2.ZERO
		var close := 99.0
		for b in _birds:
			c += b["at"] / 11.0
			close = minf(close, b["at"].distance_to(hero.world))
		var goes := false
		if stage == 0:
			goes = close < 4.0 or hero.world.distance_to(_start) > 2.6
		elif stage < 4:
			goes = close < 5.6
		else:
			goes = hers or (boss != null and boss.dead and sun_up > 0.3)
		# (all their heads go to him first)
		_heads = _heads + dt if goes else 0.0
		if goes and _heads > 0.45:
			_go_up()
	else:
		_fly += dt
		if _fly > FLIGHT + 1.4:
			if stage < 4:
				_perch(stage + 1)
			else:
				_fly = 999.0
	var h := hour_at(hero.world.y)
	var light := _of(h, [Color(0.80, 0.89, 1.06), Color(0.94, 0.94, 1.02), Color(1.04, 0.94, 0.94), Color(1.06, 1.0, 0.92)])
	for s in [0, 2]:
		_ink(s).set_shader_parameter("light", Vector3(light.r, light.g, light.b))
	for b in _birds:
		_one(b, mid)


func _one(b: Dictionary, mid: Vector2) -> void:
	var list := "idle"
	var i := int(_t * 4.0 + b["i"] * 1.7)
	var at: Vector2 = b["at"]
	var high: float = b["high"]
	var face: Vector2 = b["face"]
	var wet: bool = b["water"]
	var gone := _fly > 900.0
	var u := -1.0
	if _fly >= 0.0 and not gone:
		u = (_fly - b["wait"]) / FLIGHT
		if u >= 1.0:
			gone = true
		elif u > 0.0:
			# (a curve through him: out of its place, over him, round, and up the hill; fast from the third beat on)
			var v := u * u * (1.6 - 0.6 * u)
			var p0: Vector2 = b["from"]
			var way := _curve(p0, b["a"], b["b"], b["to"], v)
			var next := _curve(p0, b["a"], b["b"], b["to"], v + 0.02)
			face = (next - way).normalized() if next != way else face
			at = way
			high = float(b["high"]) + 150.0 * smoothstep(0.0, 0.42, u) + 60.0 * u + 5.0 * sin(_t * 9.0 + b["i"])
			wet = false
			list = "takeoff" if u < 0.13 else "fly"
			var n: int = _art.count(0, list)
			i = int(u / 0.13 * n) if list == "takeoff" else int(_t * 14.0 + b["i"] * 3) % n
	elif _fly < 0.0:
		if _heads > 0.0:
			face = (hero.world - at).normalized()
	var foot := Iso.to_screen(at.x, at.y)
	var near: bool = absf(foot.x - mid.x) < 780.0 and absf(foot.y - high - mid.y) < 460.0
	var N: Array = b["nodes"]
	if gone or not near:
		for n in N:
			n.visible = false
		return
	var f: Dictionary = _art.frame(face.x, face.y, list, i % maxi(1, _art.count(0, list)), true)
	var k: float = f["scale"]
	var tex: AtlasTexture = f["tex"]
	var part: Rect2 = tex.region
	var bird: Sprite2D = N[0]
	var bob := 1.5 * sin(_t * 1.3 + b["i"]) if wet else 0.0
	var off: Vector2 = f["offset"] + Vector2(0, (-high + (9.0 if wet else 0.0) + bob) / k)
	if wet:
		# (what of it is under the water is not drawn, neither of it nor of its picture in the water)
		part.size.y = clampf(roundf(1.0 / k - off.y), 1.0, part.size.y)
	for s in 3:
		var n: Sprite2D = N[s]
		n.texture = tex.atlas
		n.region_rect = part
		n.offset = off
		n.flip_h = f["flip"]
		n.visible = true
	bird.position = foot
	bird.scale = Vector2(k, k)
	bird.z_index = 3 if u > 0.05 else 0
	# its shadow: under it on the ground, the light's way off as it goes up
	var shade: Sprite2D = N[1]
	shade.visible = not wet and (u > 0.0 or float(b["high"]) < 2.0)
	if shade.visible:
		shade.offset = f["offset"]
		var g := foot + (Vector2((FALL.x - FALL.y) * 32.0, (FALL.x + FALL.y) * 16.0) * minf(high, 120.0) / ZPX * 0.4 if u > 0.0 else Vector2.ZERO)
		shade.transform = Transform2D(Vector2(k, 0), Vector2(0.35 * k, 0.42 * k), g.round())
	var twin: Sprite2D = N[2]
	twin.visible = wet
	if wet:
		twin.position = foot + Vector2(0, 2)
		twin.scale = Vector2(k, -k)


static func _curve(a: Vector2, b: Vector2, c: Vector2, d: Vector2, t: float) -> Vector2:
	# (through b at a third of the way and c at two thirds)
	var p1 := (b * 18.0 - a * 5.0 - c * 9.0 + d * 2.0) / 6.0
	var p2 := (c * 18.0 + a * 2.0 - b * 9.0 - d * 5.0) / 6.0
	return a.bezier_interpolate(p1, p2, d, t)


# --- the waypoint (floor 9's and 13's) ---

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
