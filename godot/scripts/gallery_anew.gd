## FLOOR 18 ANEW, THE GLASS GALLERY: SHE STARES (src/art/gallery_anew.ts and gallery_kit.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd ON, off
## (`--placesanew=18`): off, nothing here is ever made. She has had every window shut: the only thing she looks at is herself. What only this place has:
##   THE MIRRORS ARE THE LIGHT (`GLOW`, `wash`): each glows from within in clean steps of cold silver blue; at its foot the floor takes a soft wash of it, on the wall round it a breath.
##     No shape on the floor, no edge. Warm there are only her two candles, the lamps, the seven candles round the coffin.
##   SHE STANDS IN THEM, dark. In the gallery her head follows him (`_she`); in her hall she looks about her, slowly (`_glows`), and as her fight begins all of them look at him at
##     once, half a second, and are gone. While she fights she stays in every whole one, fainter, her head after him: so none is taken for a lit window. The one that is struck cracks
##     across her face, and she is gone with it (`_struck`).
##   A GLASS THAT BREAKS IS OUT, and her hall is a step darker with each (`_quieter`).
##   WHEN SHE IS GONE (`_fallen`) every glass is blind, he sees himself in the gallery's again, and somebody has opened one curtain a hand's breadth: one thin blade of plain daylight
##     lies on her hall's floor, toward the way out. There is no other daylight on the level.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const QN := preload("res://scripts/act3/gqueen.gd")
const HERE := "res://assets/gallery_anew/"
const AX := 1.8
const AY := 1.6
const BEHIND := 0.3
## (the most glasses, the most fires that light the picture at once: the nearest)
const LIT := 8
const FIRES := 5
## HER GLASSES (act3/gqueen_fight_marks.gd HALL, the last her great one): the wall's line and the middle, how wide the glass is and how high; how strong its glow. And who is seen in it before
## her fight: which of her pictures (she.solid: 0 to 3), how large, how far aside and up (dots), what moment of her slow turn it begins at; the great one is empty, but for the candles.
const GLASSES := [
	{"of": 0, "face": 0, "p": 35.3, "c": 133.1, "w": 1.95, "h": 3.0, "k": 1.15, "she": [0, 0.62, 2, -34, 0.0]},
	{"of": 1, "face": 0, "p": 35.3, "c": 137.5, "w": 1.95, "h": 3.0, "k": 1.15, "she": [0, 1.0, 0, -6, 3.1]},
	{"of": 2, "face": 0, "p": 35.3, "c": 141.9, "w": 1.95, "h": 3.0, "k": 1.15, "she": [2, 1.4, 4, 30, 5.6]},
	{"of": 3, "face": 0, "p": 35.3, "c": 146.3, "w": 1.95, "h": 3.0, "k": 1.15, "she": [0, 0.8, -3, -20, 8.4]},
	{"of": 4, "face": 0, "p": 35.3, "c": 150.7, "w": 1.95, "h": 3.0, "k": 1.15, "she": [3, 1.0, 0, -6, 1.7]},
	{"of": 5, "face": 1, "p": 132.3, "c": 50.6, "w": 1.95, "h": 3.0, "k": 1.15, "she": [2, 1.0, 0, -6, 4.4]},
	{"of": 6, "face": 1, "p": 133.1, "c": 44.5, "w": 3.05, "h": 4.1, "k": 1.25, "she": []},
]
const LIGHT := """
uniform float now = 0.0;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// THE GLASSES' LIGHT AND THE FIRES'. (face, line, middle, how strong it glows now; wide, high) (where, how strong; the wall behind it: face, line; how far it goes)
uniform vec4 gl[8];
uniform vec2 gw[8];
uniform vec4 fire[5];
uniform vec3 fw[5];
// (how far each reaches on the picture, dots: left, top, right, bottom: nothing beyond is asked of it)
uniform vec4 gb[8];
uniform vec4 fb[5];
uniform vec4 bb = vec4(0.0);
uniform int glasses = 0;
uniform int fires = 0;
// (the one blade of day, when she is gone: where it comes in, how far down it has come)
uniform vec3 blade = vec3(0.0);
// (what a dot of the picture gets of it: on the floor a soft wash from the glass's foot, on the wall a breath of it round the frame. No shape, no edge: it only grows less. x the glasses', y the fires')
vec2 wash(vec2 w, vec2 f) {
	vec2 g = vec2(0.0);
	for (int i = 0; i < glasses; i++) {
		if (w.x < gb[i].x || w.x > gb[i].z || w.y < gb[i].y || w.y > gb[i].w) continue;
		bool y = gl[i].x < 0.5;
		float p = gl[i].y - 0.3, o = (y ? f.y : f.x) - p, q, r = gw[i].x * 0.5;
		if (o > 0.0) {
			if (o > 3.2) continue;
			q = length(vec2(max(abs((y ? f.x : f.y) - gl[i].z) - r * 0.6, 0.0), max(o - 0.25, 0.0) * 0.92)) / (1.15 + min(r, 1.6) * 0.8);
		} else {
			float u = y ? w.x / 32.0 + p : p - w.x / 32.0, z = ((u + p) * 16.0 - w.y) / 39.2;
			if (z < 0.0 || z > 4.3) continue;
			q = length(vec2(max(abs(u - gl[i].z) - r, 0.0), max(z - gw[i].y, 0.0))) / 1.25;
		}
		if (q >= 1.0) continue;
		q = 1.0 - q;
		g.x += q * q * (3.0 - 2.0 * q) * gl[i].w * (o > 0.0 ? 1.0 : 0.6);
	}
	for (int i = 0; i < fires; i++) {
		if (w.x < fb[i].x || w.x > fb[i].z || w.y < fb[i].y || w.y > fb[i].w) continue;
		bool y = fw[i].x < 0.5;
		float p = fw[i].y, o = (y ? f.y : f.x) - p, q;
		if (o > 0.0) q = length(vec3(f - fire[i].xy, min(fire[i].z, 1.0))) / fw[i].z;
		else { float u = y ? w.x / 32.0 + p : p - w.x / 32.0, z = ((u + p) * 16.0 - w.y) / 39.2; if (z < 0.0 || z > 4.3) continue; q = length(vec3(u - (y ? fire[i].x : fire[i].y), z - fire[i].z, (y ? fire[i].y : fire[i].x) - p)) / (fw[i].z * 0.68); }
		if (q >= 1.0) continue;
		q = 1.0 - q;
		g.y += q * q * fire[i].w;
	}
	return g;
}
vec3 washed(vec3 c, vec2 w) {
	vec2 f = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	vec2 g = min(wash(w, f), vec2(1.15, 1.5));
	if (g.x + g.y > 0.0) {
		// (whatever lies in it goes toward silver: her violet runner never turns a loud violet)
		c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.96, 1.06, 1.3), min(0.6, g.x * 0.6));
		c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(1.16, 1.02, 0.92), min(0.62, g.y * 0.8));
		c = c * (1.0 + g.x * vec3(0.46, 0.52, 0.56) + g.y * vec3(0.85, 0.5, 0.18)) + g.x * vec3(0.06, 0.09, 0.14) + g.y * vec3(0.09, 0.045, 0.0);
		c = min(c, vec3(0.70, 0.76, 0.88));
	}
	if (blade.z > 0.0 && w.x > bb.x && w.x < bb.z && w.y > bb.y && w.y < bb.w) {
		float s = f.y - blade.y, u = abs(f.x - blade.x - s * 1.12) - 0.09 - 0.012 * s;
		if (s > 0.2 && s < 8.0 * blade.z && u < 0.06) c = mix(c, c * 1.55 + vec3(0.27, 0.26, 0.23), (u < 0.0 ? 1.0 : 0.4) * (1.0 - smoothstep(3.8, 8.0, s)));
	}
	return c;
}
"""
## What is seen in a glass: cut to it (its face, line, middle, sill; wide, high, pointed or not, its gleams), dimmer where the silver gleams.
const IN_GLASS := """
shader_type canvas_item;
render_mode unshaded;
uniform vec4 glass = vec4(0.0);
uniform vec4 shape = vec4(1.0);
uniform sampler2D pal : filter_nearest;
uniform bool numbers = false;
uniform bool glows = false;
uniform vec4 tint = vec4(1.0);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (numbers) { int n = int(c.r * 255.0 + 0.5); c = n == 0 ? vec4(0.0) : vec4(texelFetch(pal, ivec2(n, 0), 0).rgb, 1.0); }
	vec2 w = floor(at) + 0.5;
	float p = glass.y - 0.05;
	float o = glass.x < 0.5 ? w.x / 32.0 + p : p - w.x / 32.0;
	float u = o - glass.z;
	float b = ((o + p) * 16.0 - w.y) / 39.2 - glass.w;
	float r = shape.x * 0.5;
	float e;
	if (shape.z < 0.5) { float up = b - (shape.y - r); e = up > 0.0 ? length(vec2(u, up)) - r : max(abs(u) - r, -b); }
	else { float R = shape.x * 1.05; float up = b - (shape.y - sqrt(R * R - (R - r) * (R - r))); e = up > 0.0 ? max(length(vec2(abs(u) + R - r, up)) - R, abs(u) - r) : max(abs(u) - r, -b); }
	float g = mod(u * 0.9 + b * 0.62 + shape.w + 20.0, 2.3);
	float keep = g < 0.42 ? 0.72 : (g > 0.56 && g < 0.68 ? 0.8 : 0.95);
	if (glows) {
		// (from within, in three clean steps; the gleams on the silver still seen on it)
		float d = length(vec2(u / r * 0.86, (b / shape.y - 0.47) * 1.8));
		vec3 v = d < 0.5 ? vec3(0.74, 0.82, 0.94) : (d < 0.8 ? vec3(0.55, 0.67, 0.87) : (d < 1.06 ? vec3(0.39, 0.50, 0.75) : vec3(0.27, 0.35, 0.60)));
		COLOR = e < -0.05 ? vec4(v + (keep < 0.9 ? 0.05 : 0.0), tint.a) : vec4(0.0);
	} else COLOR = e < -0.05 ? vec4(c.rgb * tint.rgb, c.a * keep * tint.a) : vec4(0.0);
}
"""

var _all_mats: Array = []
var _snow_mats: Array = []
var _mir: Array = []        # each mirror of the gallery: {q: its numbers, i, lit, him, she: Sprite2D, k: how much of its glow it has}
var _her: Dictionary = {}
var _her_pic: Texture2D
var _dark_pal: Texture2D
var _ways: Array = []
var _warps := {}
var _hall_gone := 0


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(18) and where == "floor18" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\n" + LIGHT + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {")
		c = c.substr(0, c.rfind("}")) + "	if (n > 0) COLOR.rgb = washed(COLOR.rgb, floor(at) + 0.5);\n}\n"
	elif code == DEEP:
		# (it snows out there: three depths of it, the near ones larger and faster)
		c = c.replace("varying vec2 at;", LIGHT + "varying vec2 at;")
		c = c.replace("	COLOR = n == 0 ||", """	if (n > 0) for (int i = 0; i < 3; i++) {
		float s = i == 0 ? 11.0 : (i == 1 ? 21.0 : 40.0);
		vec2 q = (floor(at + slid * (i == 2 ? 1.6 : 1.0)) + vec2(8.0 * sin(now * 0.6 + float(i)) + now * 7.0, -now * (i == 0 ? 24.0 : (i == 1 ? 44.0 : 78.0)))) / s;
		vec2 g = floor(q);
		if (h1(g + float(i) * 5.0) > (i == 2 ? 0.72 : 0.6) && length(q - g - 0.3 - 0.4 * vec2(h1(g + 2.3), h1(g + 6.1))) < (0.05 + 0.05 * h1(g + 8.3)) * (i == 2 ? 0.9 : 1.0)) n = n - (n - 1) % 9 + (i == 0 ? 4 : (i == 1 ? 6 : 7));
	}
	COLOR = n == 0 ||""")
	elif code == CAST:
		# (her hall's floor gives everybody back, faintly, and still takes his shadow)
		c = c.replace("0.62 * wet)", "0.3 * wet)").replace("(1.0 - wet * (1.0 - every))", "1.0")
	var m := super(c)
	if code == DEEP:
		_snow_mats.append(m)
	elif code == NUMBERS:
		_all_mats.append(m)
	return m


func look_data() -> Dictionary:
	var d: Dictionary = super()
	var V := {}
	var L: Array = main.map.land["gallery"]["mirrors"] if main != null and main.map != null and main.map.land != null else []
	for i in L.size():
		V["mirror%d" % i] = {"kind": "mirror", "at": {"tx": int(L[i]["tx"]), "ty": int(L[i]["ty"])}}
	d["variants"] = V
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	FALL = Vector2(AX, AY)
	in_shade = Color(0.93, 0.95, 1.08)
	in_light = Color(1.2, 1.2, 1.2)
	night_cast = Vector3(0.17, 0.18, 0.40)
	dust = Color(1.0, 1.0, 1.0)
	drips = 0.0
	thrown = Color(0.80, 0.86, 0.95)
	deep_far = [0.42, Vector2(140, 60)]
	deep_near = [0.22, Vector2(-260, 120)]
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	var own: Array = _open(HERE + "she.solid")
	_her = own[0]
	_her_pic = ImageTexture.create_from_image(_numbers(HERE + "she.solid", own[1], _her["sheet"]))
	# (she is dark in there: her own two ramps in four steps, her face the palest)
	var dark: Array = []
	for t in _her["tones"]:
		var l: float = (0.3 * float(t[0]) + 0.5 * float(t[1]) + 0.2 * float(t[2])) / 255.0
		dark.append([14, 13, 36] if l < 0.12 else ([20, 20, 51] if l < 0.3 else ([33, 36, 79] if l < 0.66 else [97, 117, 178])))
	_dark_pal = _colours([dark])
	var under := Node2D.new()
	_flat.add_child(under)
	_flat.move_child(under, 0)
	var L: Array = more["mirrors"]
	for i in L.size():
		var one := {"q": L[i], "i": i}
		for who in ["lit", "him", "she"]:
			var s := Sprite2D.new()
			s.centered = false
			s.visible = false
			var m := ShaderMaterial.new()
			m.shader = _glass_shader()
			m.set_shader_parameter("glass", Vector4(L[i][0], L[i][1], L[i][2], L[i][3]))
			m.set_shader_parameter("shape", Vector4(L[i][4], L[i][5], L[i][6], L[i][8]))
			if who == "she":
				m.set_shader_parameter("numbers", true)
				m.set_shader_parameter("pal", _dark_pal)
				s.texture = _her_pic
				s.region_enabled = true
			elif who == "lit":
				m.set_shader_parameter("glows", true)
				var face := int(L[i][0]) == 0
				var foot: Vector2 = Iso.to_screen(float(L[i][2]), float(L[i][1])) if face else Iso.to_screen(float(L[i][1]), float(L[i][2]))
				s.texture = _white()
				s.scale = Vector2(float(L[i][4]) * 32.0 + 4.0, (float(L[i][3]) + float(L[i][5])) * 39.2 + float(L[i][4]) * 16.0 + 8.0)
				s.position = foot - Vector2(s.scale.x * 0.5, s.scale.y - float(L[i][4]) * 8.0 - 4.0)
			s.material = m
			under.add_child(s)
			one[who] = s
		one["k"] = 1.0
		_mir.append(one)
	for w in [main.map.waypoint, main.map.ways.get("onward") if main.map.get("ways") is Dictionary else null] if main != null and main.map != null else []:
		if w is Dictionary:
			var n := Node2D.new()
			n.position = Iso.to_screen(float(w["x"]), float(w["y"]))
			n.draw.connect(_draw_way.bind(n, "warp" if _ways.is_empty() else "onwarp"))
			_flat.add_child(n)
			_ways.append(n)


var _in_glass: Shader
func _glass_shader() -> Shader:
	if _in_glass == null:
		_in_glass = Shader.new()
		_in_glass.code = IN_GLASS
	return _in_glass


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _mir.is_empty():
		return
	_glasses(dt)
	_she(dt)
	_lights()
	for m in _snow_mats:
		m.set_shader_parameter("now", _t)
	_quieter(dt)
	_him()
	for n in _ways:
		n.queue_redraw()


# --- her glasses' light ---

var _blind := PackedFloat32Array()
var _hall_r := Rect2()
var _glass_at := -1.0
func _in_hall(w: Vector2) -> bool:
	if _hall_r.size == Vector2.ZERO:
		var h: Array = head["more"]["hall"]
		_hall_r = Rect2(float(h[0]), float(h[1]), float(h[2]), float(h[3]))
	return _hall_r.has_point(w)


## In her entrance she cracks them all, one after another (boss_cines/gqueen_anew.gd): glass `of` goes blind with it; -1: the scene is over, and what stands there is whole.
var _in_scene := {}
func glass_cracks(of: int) -> void:
	if of < 0:
		_in_scene.clear()
	else:
		_in_scene[of] = true


## Which of them are blind now (each goes in a third of a second; whole again after her entrance they light up slowly).
var _shown := {}            # each standing glass of hers that has its glow: its number: [the glass, its glow, she in it, the flames in it, whether it is broken, how much of her there is beside herself, where her head is]
var _alone := 1.0           # (she is in them till she herself is awake)
var _looks := -1.0          # (since when all of them look at him; -1: not yet)
var _fights := false        # (they stand there as they do while she fights, FAINT of what they were)
const FAINT := 0.5
const LOOKS := 0.5
var _great := 1.0           # (as her entrance begins the light goes out of her great glass, and she comes in it: the scene's own glass, which waits there, is seen only then)
var _fallen := -1.0         # (how long she is gone; -1: she is not)
func _glasses(dt: float) -> void:
	if _blind.is_empty():
		_blind.resize(GLASSES.size())
		_in_hall(hero.world)
	var stand: Array = []
	var up := false
	var gone := true
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "gqueen":
				gone = m.dead
				stand = QN.hall_of(m).get("panes", [])
				up = m.state != "sleep"
				var sc = m.get_meta("gqueen_scene") if m.has_meta("gqueen_scene") else null
				var on: bool = is_instance_valid(sc) and m.cine != null and is_instance_valid(m.cine) and sc._made.has("mask")
				up = up or (on and not m.cine.waiting)
				_great = move_toward(_great, 0.0 if on and not m.cine.waiting and _looks >= LOOKS else 1.0, dt / 0.5)
				if on:
					sc._made["mask"].modulate.a = 1.0 - _great
				# (her hall's own sound as another third of her life is gone)
				if not m.dead and QN.phase_of(m) > _hall_gone and _hall_gone < 2:
					_hall_gone += 1
					load("res://scripts/act3/gqueen_fight.gd").goes_dark(self, monsters.sfx)
	# (carried in here when she is long gone: all is as she left it)
	if gone and monsters != null and _t > 1.0:
		_fallen = (20.0 if _fallen < 0.0 and stand.is_empty() else maxf(_fallen, 0.0)) + dt
	elif not gone:
		_fallen = -1.0
	if up and not gone and _looks < 0.0:
		_looks = 0.0
	if _looks >= 0.0:
		_looks += dt
		if _looks > LOOKS:
			# (gone first, all of them; and there again, faint, once her entrance is over)
			_fights = _fights or _alone <= 0.0
			_alone = move_toward(_alone, FAINT if _fights and _in_scene.is_empty() and _great >= 1.0 else 0.0, dt / (0.25 if not _fights else 1.6))
	for i in GLASSES.size():
		var of: int = GLASSES[i]["of"]
		var here_: bool = of < stand.size() and is_instance_valid(stand[of])
		var out_ := 1.0 if _in_scene.has(of) or (here_ and stand[of].gone) or _fallen > 1.0 else 0.0
		_blind[i] = move_toward(_blind[i], out_, dt / (1.6 if _fallen >= 0.0 or out_ < _blind[i] else 0.35))
		if here_:
			_glows(i, stand[of])
	var want := 1 if _fallen > 5.0 else 0
	if _movers.has("curtain0") and int(_movers["curtain0"]["shown"]) != want:
		_show("curtain0", want)


## WHAT LIGHTS THE PICTURE NOW, asked eight times a second: the nearest glasses, the nearest fires. A whole glass's glow breathes, very slowly.
func _lights() -> void:
	if _t - _glass_at < 0.125 and _glass_at >= 0.0:
		return
	_glass_at = _t
	var mid := _mid()
	var L: Array = []
	var add := func(face: int, p: float, c: float, w: float, h: float, k: float, n: float) -> void:
		var d: Vector2 = (Iso.to_screen(c, p) if face == 0 else Iso.to_screen(p, c)) - mid
		if k > 0.01 and absf(d.x) < 760.0 + w * 16.0 and absf(d.y) < 460.0 + w * 8.0:
			var foot := d + mid
			var x := w * 16.0 + 84.0
			L.append([d.length(), Vector4(face, p, c, k * (0.94 + 0.06 * sin(_t * TAU / (7.0 + 1.3 * fmod(n, 5.0)) + n * 2.1))), Vector2(w, h), Vector4(foot.x - x, foot.y - (h + 1.4) * 39.2 - w * 8.0, foot.x + x, foot.y + w * 8.0 + 90.0)])
	for i in GLASSES.size():
		var g: Dictionary = GLASSES[i]
		var great: bool = g["of"] == 6
		add.call(g["face"], g["p"], g["c"], g["w"], g["h"], float(g["k"]) * (1.0 - _blind[i] * (0.72 if great and _fallen < 0.0 else 1.0)) * (_great if great else 1.0), i)
	for m in _mir:
		var q: Array = m["q"]
		add.call(int(q[0]), float(q[1]) + 0.3, float(q[2]), float(q[4]), float(q[3]) + float(q[5]), float(m["k"]), 7.0 + int(m["i"]))
	for q in head["more"]["ice"]:
		add.call(int(q[0]), float(q[1]) + 0.3, float(q[2]), float(q[3]), float(q[4]), 0.42, 3.0)
	L.sort_custom(func(a, b): return a[0] < b[0])
	var gl := PackedVector4Array()
	var gw := PackedVector2Array()
	var gb := PackedVector4Array()
	for q in L.slice(0, LIT):
		gl.append(q[1])
		gw.append(q[2])
		gb.append(q[3])
	var F: Array = []
	for q in head["more"]["fires"]:
		var d: Vector2 = Iso.to_screen(q[0], q[1]) - mid
		if absf(d.x) < 780.0 and absf(d.y) < 480.0:
			F.append([d.length(), Vector4(q[0], q[1], q[2], float(q[3]) * (0.94 + 0.06 * sin(_t * 5.1 + float(q[0])) * sin(_t * 2.3 + float(q[1])))), Vector3(q[5], q[6], q[4]), Vector4(d.x + mid.x - float(q[4]) * 46.0, d.y + mid.y - float(q[2]) * 39.2 - float(q[4]) * 27.0, d.x + mid.x + float(q[4]) * 46.0, d.y + mid.y + float(q[4]) * 24.0)])
	F.sort_custom(func(a, b): return a[0] < b[0])
	var fire := PackedVector4Array()
	var fw := PackedVector3Array()
	var fb := PackedVector4Array()
	for q in F.slice(0, FIRES):
		fire.append(q[1])
		fw.append(q[2])
		fb.append(q[3])
	var n := gl.size()
	var o := fire.size()
	gl.resize(LIT)
	gw.resize(LIT)
	fire.resize(FIRES)
	fw.resize(FIRES)
	gb.resize(LIT)
	fb.resize(FIRES)
	var B: Array = head["more"]["blade"]
	var day := smoothstep(5.0, 8.0, _fallen)
	var from := Iso.to_screen(B[0], B[1])
	for m in _all_mats:
		m.set_shader_parameter("glasses", n)
		m.set_shader_parameter("fires", o)
		m.set_shader_parameter("gl", gl)
		m.set_shader_parameter("gw", gw)
		m.set_shader_parameter("fire", fire)
		m.set_shader_parameter("fw", fw)
		m.set_shader_parameter("gb", gb)
		m.set_shader_parameter("fb", fb)
		m.set_shader_parameter("bb", Vector4(from.x - 40.0, from.y - 10.0, from.x + 80.0, from.y + 290.0))
		m.set_shader_parameter("blade", Vector3(B[0], B[1], day))


## Which of her nine pictures looks at a place: her head goes with it as far as a neck turns. (`way` as she stands: tools/gallery_she.ts)
static func _turned(way: int, from: Vector2, to: Vector2) -> int:
	if way == 1 or way == 3:
		return 8
	var a := wrapf((to - from).angle() - (0.0 if way == 0 else PI / 2.0), -PI, PI)
	return clampi(4 - roundi(rad_to_deg(a) / 66.0 * 4.0), 0, 8)


var _px: Texture2D
func _white() -> Texture2D:
	if _px == null:
		var i := Image.create(1, 1, false, Image.FORMAT_RGBA8)
		i.fill(Color.WHITE)
		_px = ImageTexture.create_from_image(i)
	return _px


## A GLASS GLOWS FROM WITHIN, as if a lit room lay behind it: three clean steps of cold silver blue, brightest in its middle; its frame dark against it.
const GLOW := """
shader_type canvas_item;
render_mode unshaded;
uniform vec3 cut = vec3(31.0, 118.0, 0.5);
uniform float now = 0.0;
varying vec2 at;
varying float there;
void vertex() { at = VERTEX; there = COLOR.a; }
void fragment() {
	vec2 w = floor(at) + 0.5;
	vec2 q = vec2(w.x / cut.x, (-(w.y - w.x * cut.z) / cut.y - 0.47) * 2.0);
	float e = length(q * vec2(0.86, 0.9)) + 0.03 * sin(now * 0.8);
	COLOR = vec4(e < 0.5 ? vec3(0.80, 0.87, 0.97) : (e < 0.8 ? vec3(0.60, 0.72, 0.91) : (e < 1.06 ? vec3(0.42, 0.53, 0.78) : vec3(0.29, 0.37, 0.62))), texture(TEXTURE, UV).a * there);
}
"""
## (she in it, dark against that light)
const DARK := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform float here = 1.0;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(pal, ivec2(n, 0), 0).rgb, here);
}
"""
var _glow_code: Shader
var _dark_code: Shader
var _flick := -1.0
func _glows(i: int, g: Node2D) -> void:
	var one: Array = _shown.get(i, [])
	if one.is_empty() or one[0] != g:
		if _glow_code == null:
			_glow_code = Shader.new()
			_glow_code.code = GLOW
			_dark_code = Shader.new()
			_dark_code.code = DARK
		var Th := preload("res://scripts/act3/gqueen_things.gd")
		var lit := Th.sprite(g.mask, "mask_" + g.tag)
		var m := ShaderMaterial.new()
		m.shader = _glow_code
		m.set_shader_parameter("cut", Vector3(49.0, 160.0, -0.5) if g.tag == "g" else Vector3(31.0, 118.0, 0.5 if g.tag == "p" else -0.5))
		lit.material = m
		g.mask.move_child(lit, 0)
		var she: Sprite2D
		she = Th.sprite(g.mask)
		she.centered = false
		she.texture = _her_pic
		she.region_enabled = true
		m = ShaderMaterial.new()
		m.shader = _dark_code
		m.set_shader_parameter("pal", _dark_pal)
		she.material = m
		g.mask.move_child(she, 1)
		var flames: Node2D = null
		if (GLASSES[i]["she"] as Array).is_empty():
			flames = Node2D.new()
			flames.draw.connect(_flames_in.bind(flames))
			g.mask.add_child(flames)
			g.mask.move_child(flames, 2)
		# (and no slab of light before its foot: the ground's own wash is all there is)
		g.lies.self_modulate.a = 0.0
		g.pane.modulate.a = 0.55
		one = [g, lit, she, flames, g.gone, 1.0, null, -1.0]
		_shown[i] = one
	g.frame.modulate = Color(0.42, 0.42, 0.56) if not g.gone else Color(0.62, 0.62, 0.74)
	if g.gone:
		if not one[4]:
			one[4] = true
			if g.tag != "g" and _fallen < 0.0:
				_struck(g, one)
		return
	one[1].modulate.a = 1.0 - _blind[i]
	# (its glow breathes in steps no eye sees: told four times a second, each glass in its turn)
	if Engine.get_process_frames() % 14 == i * 2:
		one[1].material.set_shader_parameter("now", _t + i * 2.0)
	var L: Array = GLASSES[i]["she"]
	if one[3] != null:
		one[3].modulate.a = one[1].modulate.a
		if _t - _flick > 0.1:
			_flick = _t
			one[3].queue_redraw()
	var spr: Sprite2D = one[2]
	# (where she herself is seen in it there are not two of her)
	one[5] = move_toward(one[5], 0.0 if g.her.visible else 1.0, 0.12)
	var there: float = _alone * one[5]
	spr.visible = there > 0.0 and (_fights or not L.is_empty())
	if not spr.visible:
		return
	var way := (2 if g.tag == "p" else 0) if _fights else int(L[0])
	var n := 4
	if _looks >= 0.0:
		n = _turned(way, Vector2(g.w), hero.world)
		if _fights:
			one[6] = move_toward(float(n if one[6] == null else one[6]), float(n), 0.33)
			n = roundi(one[6])
	else:
		# (she turns her head slowly from side to side, and stays so, and turns it back; as her fight begins she looks at him, in all of them at once)
		var u := fposmod(_t + float(L[4]), 11.0)
		var k := clampf(u / 1.9, 0.0, 1.0) if u < 6.5 else 1.0 - clampf((u - 6.5) / 1.9, 0.0, 1.0)
		n = roundi(lerpf(4.0, 0.0, k)) if way == 0 else (roundi(lerpf(4.0, 8.0, k)) if way == 2 else roundi(8.0 * k))
	var f: Array = _her["frames"][way][n]
	spr.region_rect = Rect2(f[0], f[1], f[2], f[3])
	spr.offset = Vector2(-float(f[4]), -float(f[5]))
	if _fights:
		# (her face where a crack runs together: act3/gqueen_things.gd's own cracks)
		var size := 1.4 if g.tag == "g" else 1.1
		spr.scale = Vector2.ONE * size
		spr.position = ((Vector2(7, -93) if g.tag == "g" else (Vector2(-3, -74) if g.tag == "p" else Vector2(-3, -78))) - FACE[way] * size).round()
	else:
		spr.scale = Vector2.ONE * float(L[1])
		spr.position = Vector2(L[2], L[3])
	var here_ := ceilf(there * (1.0 - _blind[i]) * 8.0) / 8.0
	if here_ != one[7]:
		one[7] = here_
		spr.material.set_shader_parameter("here", here_)


## (where her face is in her two pictures from the front, from her foot)
const FACE := {0: Vector2(-2, -78), 2: Vector2(-1, -78)}
## A GLASS IS STRUCK: the crack runs across her face, and with it she and the light are gone.
func _struck(g: Node2D, one: Array) -> void:
	var Th := preload("res://scripts/act3/gqueen_things.gd")
	var last := Node2D.new()
	g.add_child(last)
	var cut := Th.sprite(last, "mask_" + g.tag)
	cut.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
	for q in [one[1], one[2]]:
		q.reparent(cut, false)
		q.modulate.a = 1.0
	one[2].visible = true
	one[2].material.set_shader_parameter("here", 1.0)
	Th.sprite(last, "crack1_" + g.tag)
	var more := Th.sprite(last, "crack2_" + g.tag)
	more.visible = false
	var tw := last.create_tween()
	tw.tween_interval(0.12)
	tw.tween_callback(more.show)
	tw.tween_interval(0.2)
	tw.tween_callback(last.queue_free)


## In her great glass her two candles again, and again, smaller and smaller, down into the depth of it.
func _flames_in(n: Node2D) -> void:
	# (all in one piece: one call to the card)
	var at := PackedVector2Array()
	var col := PackedColorArray()
	var by := PackedInt32Array()
	var shape := func(P: Array, c: Color) -> void:
		var o := at.size()
		for p in P:
			at.append(p)
			col.append(c)
		for q in range(2, P.size()):
			by.append_array([o, o + q - 1, o + q])
	var box := func(a: Vector2, b: Vector2, c: Color) -> void:
		shape.call([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)], c)
	for j in range(5, -1, -1):
		var k := pow(0.66, j)
		for side in [-1.0, 1.0]:
			# (they draw together toward one far place, a little above her eyes' height)
			var x: float = side * 37.0 * k + 3.0 * (1.0 - k)
			var top := Vector2(x, -x * 0.5 - 64.0 - 20.0 * (1.0 - k))
			var w := maxf(1.0, roundf(4.0 * k))
			var h := 58.0 * k
			var stem := Color(0.12, 0.13, 0.30).lerp(Color(0.42, 0.52, 0.76), j / 5.0 * 0.8)
			var a := (top - Vector2(w * 0.5, 0)).round()
			box.call(a, a + Vector2(w, h), stem)
			a = (top + Vector2(-w * 1.5, h - w)).round()
			box.call(a, a + Vector2(w * 3.0, w), stem)
			# (a flame: three tongues, one in the other, that lean a little)
			var lick := 1.0 + 0.14 * sin(_t * 6.1 + j * 1.7 + side)
			var lean := 1.6 * k * sin(_t * 3.3 + j + side * 2.0)
			for q in [[4.6, 17.0, Color(0.93, 0.52, 0.20)], [3.2, 12.0, Color(1.0, 0.78, 0.38)], [1.7, 7.0, Color(1.0, 0.96, 0.80)]]:
				var r: float = maxf(0.8, float(q[0]) * k)
				var b: float = maxf(2.0, float(q[1]) * k * lick)
				shape.call([top + Vector2(0, 0.5), top + Vector2(-r, -b * 0.28), top + Vector2(-r * 0.55, -b * 0.62), top + Vector2(lean, -b), top + Vector2(r * 0.6, -b * 0.58), top + Vector2(r, -b * 0.26)], q[2])
	RenderingServer.canvas_item_add_triangle_array(n.get_canvas_item(), by, at, col)


## How much of a glass's glow, or of her candles, is on one who stands here, 0 to 1.
func _by_glass(w: Vector2) -> float:
	if _blind.is_empty() or not _in_hall(w):
		return 0.0
	var k := 0.0
	for i in GLASSES.size():
		var g: Dictionary = GLASSES[i]
		var y_wall := int(g["face"]) == 0
		var d := Vector2(maxf(absf((w.x if y_wall else w.y) - float(g["c"])) - float(g["w"]) * 0.4, 0.0), (w.y if y_wall else w.x) - float(g["p"]))
		k = maxf(k, (1.0 - _blind[i]) * clampf(1.6 - d.length() / 2.6, 0.0, 1.0))
	return k


func at_floor(w: Vector2) -> Color:
	var c := super(w)
	c.r = maxf(c.r, _by_glass(w))
	return c


# --- her hall darkens ---

## HER HALL DARKENS WITH EVERY GLASS THAT BREAKS: its glow is gone from the floor before it, and the whole hall is a step darker. As her train goes up to throw the sun she takes
## the light out of the hall, till she has thrown it. Her end is seen in it; then it is as it was.
const WHOLE := 1.0
const STEP := 0.036
var _quiet := 1.0
var _day: Image
func _quieter(dt: float) -> void:
	if not (_tones is ImageTexture) or _blind.is_empty():
		return
	var want := 1.0
	if _hall_r.grow(1.5).has_point(hero.world):
		want = WHOLE
		for b in _blind:
			want -= STEP * b
		for m in monsters.list if monsters != null else []:
			if is_instance_valid(m) and m.boss and m.kind == "gqueen" and not m.dead and m.h2 != null and m.h2.has_method("_id") and m.h2._id() == "gqueen:sail":
				want *= 0.86
	if absf(_quiet - want) < 0.001:
		return
	_quiet = move_toward(_quiet, want, dt * (0.4 if want < _quiet else 0.14))
	if _day == null:
		_day = (_tones as ImageTexture).get_image()
		# (what lies out there in the snow keeps its own light)
		var its := ImageTexture.create_from_image(_day)
		for n in _deep:
			if n.material is ShaderMaterial:
				n.material.set_shader_parameter("tones", its)
	var i: Image = _day.duplicate()
	for x in range(1, i.get_width()):
		var c: Color = i.get_pixel(x, 0)
		i.set_pixel(x, 0, Color(c.r * _quiet, c.g * _quiet, c.b * lerpf(1.0, _quiet, 0.85)))
	(_tones as ImageTexture).update(i)


func show_variant(name: String, k: float) -> void:
	if name.begins_with("mirror"):
		_show(name, clampi(roundi(k * 2.0), 0, 2))


func has_variant(name: String) -> bool:
	return _movers.has(name) or name == "onway"


func clear_variant(name: String) -> void:
	if _movers.has(name):
		_show(name, 0)


# --- who is in the glass ---

func _whole(i: int) -> bool:
	var m = _movers.get("mirror%d" % i)
	return m == null or int(m["shown"]) <= 0


## SHE IS IN EACH OF THE GALLERY'S MIRRORS, dark against its light, and her head goes with him as he passes: only there, only in the glass, never in the gallery itself. One is blind
## with frost, and there is nobody in it. When she is gone they are blind, and he sees himself in them again.
func _she(dt: float) -> void:
	var w: Vector2 = hero.world
	for m in _mir:
		var q: Array = m["q"]
		var i: int = m["i"]
		var whole := _whole(i) and int(q[7]) == 0
		m["k"] = move_toward(float(m["k"]), 1.0 if whole and _fallen < 1.0 else 0.0, dt / 0.4)
		var k: float = m["k"]
		var y_wall := int(q[0]) == 0
		var c := Vector2(float(q[2]), float(q[1])) if y_wall else Vector2(float(q[1]), float(q[2]))
		var near := k > 0.0 and c.distance_squared_to(w) < 900.0
		var lit: Sprite2D = m["lit"]
		var spr: Sprite2D = m["she"]
		lit.visible = near
		spr.visible = near
		if not near:
			continue
		lit.material.set_shader_parameter("tint", Color(1, 1, 1, k))
		var way := 2 if y_wall else 0
		var n := _turned(way, c, w)
		# (a neck takes its time: a step in a tenth of a second)
		var was: float = m.get("head", 4.0)
		m["head"] = move_toward(was, float(n), dt * 10.0)
		var f: Array = _her["frames"][way][roundi(m["head"])]
		var size: float = [1.0, 0.8, 1.15, 0.9, 0.7][(i * 3 + 1) % 5]
		spr.region_rect = Rect2(f[0], f[1], f[2], f[3])
		spr.offset = Vector2(-float(f[4]), -float(f[5]))
		spr.scale = Vector2.ONE * size
		spr.position = ((Iso.to_screen(c.x, c.y - BEHIND) if y_wall else Iso.to_screen(c.x - BEHIND, c.y)) + Vector2(0, 26.0 * (size - 0.8))).round()
		spr.material.set_shader_parameter("tint", Color(1, 1, 1, k))


## HE HIMSELF, as the glass gives him back: turned as a mirror turns him (the picture of one who faces (x, y), turned over, faces (y, x)).
func _him() -> void:
	var w: Vector2 = hero.world
	var spr: Sprite2D = hero._sprite
	var near: Array = [[], []]
	for m in _mir:
		var q: Array = m["q"]
		m["him"].visible = false
		var out: float = (w.y if int(q[0]) == 0 else w.x) - float(q[1])
		# (as the eye stands, he is seen in the glass as far along the wall from him as he is out from it)
		var off: float = absf((w.x if int(q[0]) == 0 else w.y) + out - float(q[2]))
		if out > 0.05 and out < 4.2 and off < 1.7 and _whole(m["i"]) and int(q[7]) == 0 and _fallen > 1.0:
			near[int(q[0])].append(m)
	if spr == null or not spr.visible or not hero.visible or (near[0].is_empty() and near[1].is_empty()):
		return
	var was: Vector2 = hero.face
	var side = hero.get("_side")
	for f in 2:
		if near[f].is_empty():
			continue
		hero.face = Vector2(-was.y, was.x) if f == 0 else Vector2(was.y, -was.x)
		hero._show()
		for m in near[f]:
			var s: Sprite2D = m["him"]
			var p := float(m["q"][1])
			s.visible = true
			# (a packed picture is places in a list: ink.gd)
			preload("res://scripts/ink.gd").wear(s, spr.texture)
			s.region_enabled = spr.region_enabled
			s.region_rect = spr.region_rect
			s.centered = spr.centered
			s.offset = spr.offset
			s.scale = spr.scale * Vector2(-1, 1)
			s.position = Iso.to_screen(w.x, 2.0 * p - w.y) if f == 0 else Iso.to_screen(2.0 * p - w.x, w.y)
			s.material.set_shader_parameter("tint", Color(0.62, 0.72, 0.98, 1.0))
	hero.face = was
	if side != null:
		hero._side = side
	hero._show()


# --- the ways ---

func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warps[name] = _t - from


func _draw_way(n: Node2D, warp: String) -> void:
	if n.position.distance_squared_to(_mid()) > 900000.0:
		return
	var w = main.map.waypoint if warp == "warp" else main.map.ways.get("onward")
	var on: bool = w is Dictionary and bool(w.get("awake", false))
	var up := Vector2(0, -0.2 * ZPX)
	var a := (0.7 + 0.3 * sin(_t * 2.2)) if on else 0.45
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	n.draw_colored_polygon(dark, Color(0.05, 0.10, 0.26, 0.85))
	for i in 72:
		var u := TAU * i / 72.0
		n.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a))
	var since: float = _t - float(_warps.get(warp, -9.0))
	if not on and since > 0.7:
		return
	for i in 40 if since < 0.7 else 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) * (5.0 if since < 0.7 else 1.0) + r * 5.0, 1.0)
		n.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * (150.0 if since < 0.7 else 58.0))).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.05, 0.62, 0.78, (1.0 - u) * 0.95))
