## FLOOR 18 ANEW, THE GLASS GALLERY BY SNOW LIGHT (src/art/gallery_anew.ts and gallery_kit.ts made it; solid_place.gd draws it: read its head). Behind
## places_anew.gd ON, off (`--placesanew=18`): off, nothing here is ever made. What only this place has:
##   SHE WALKS IN THE MIRRORS (`_she`): along a gallery the Queen keeps step with him, one mirror ahead, behind the silver, and never in the gallery
##     itself; he stops, she stops; in the last glass before her hall she turns her head to him. In some glasses nobody is ever seen, one is blind
##     with frost; while anything fights him she is not there.
##   HE IS IN THEM TOO: his own picture, as far behind the glass as he is before it; not in the one she is in.
##   IT SNOWS: beyond the walls, behind the windows, and the flakes' shadows go over floor and walls where the light falls (all in the shaders: no
##     picture is drawn for a flake).
##   A MIRROR THAT CRACKS LOSES ITS LIGHT (`_out`): the patch it lays on the floor goes out for good.
##   IN HER HALL THE MIRRORS THROW THE LIGHT (`GLASSES`): the day comes in by one great window in its end wall (painted), and from there on each of her glasses that stands
##     whole throws its own arched shape on the floor, each its own way, so that they cross; it sways a little, very slowly. Broken in her fight it is blind, and its
##     shape goes. All of it is asked in the ground's shader, nothing is painted for it.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const QN := preload("res://scripts/act3/gqueen.gd")
const HighWindows := preload("res://scripts/high_windows.gd")
const HERE := "res://assets/gallery_anew/"
const AX := 1.8
const AY := 1.6
## (how many patches gone out the shader knows at once: those nearest; how far behind the glass she goes; how far ahead of him; from how near he is seen)
const PANES := 6
const BEHIND := 0.3
const AHEAD := 3.1
const SEEN := 6.5
## HER GLASSES (act3/gqueen_fight_marks.gd HALL, the last her great one): the wall's line and the middle, how wide the glass is, how long its shape lies on the floor (tiles, never
## more than one and a half times as long as the glass is high), and how far it leans aside for each tile it goes out from the wall. None straight out, and none from
## glass to glass: so go her blows. No two of them cross.
const GLASSES := [
	{"of": 0, "face": 0, "p": 35.3, "c": 133.1, "w": 1.5, "h": 2.5, "long": 3.4, "lean": 0.95},
	{"of": 1, "face": 0, "p": 35.3, "c": 137.5, "w": 1.5, "h": 2.5, "long": 3.6, "lean": 0.4},
	{"of": 2, "face": 0, "p": 35.3, "c": 141.9, "w": 1.5, "h": 2.5, "long": 3.7, "lean": 0.14},
	{"of": 3, "face": 0, "p": 35.3, "c": 146.3, "w": 1.5, "h": 2.5, "long": 3.4, "lean": 0.72},
	{"of": 4, "face": 0, "p": 35.3, "c": 150.7, "w": 1.5, "h": 2.5, "long": 3.6, "lean": 0.24},
	{"of": 6, "face": 1, "p": 132.3, "c": 44.5, "w": 2.3, "h": 3.2, "long": 4.7, "lean": 0.42},
]
const GLASS_FOOT := 0.12
## (the day's own way in her hall: gallery_anew.ts HALL_DAY)
const HALL_DAY := Vector2(1.9, -2.0)
## (the glasses that never show her: she is not in every one)
const EMPTY := [0, 3, 6, 8, 11, 15]
const LAST := 17

const LIGHT := """
uniform vec4 pan[6];
uniform vec4 siz[6];
uniform float now = 0.0;
uniform vec4 rows = vec4(0.0);
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// (1; 2 in her hall)
int gone(vec2 f) {
	for (int i = 0; i < 6; i++) {
		if (siz[i].z <= 0.0) continue;
		float k = pan[i].x < 0.5 ? (f.y - pan[i].y) / 1.6 : (f.x - pan[i].y) / 1.8;
		vec2 q = vec2(pan[i].x < 0.5 ? f.x - 1.8 * k - pan[i].z : f.y - 1.6 * k - pan[i].z, k - pan[i].w);
		if (abs(q.x) < siz[i].x * 0.5 + 0.04 && q.y > -0.04 && q.y < siz[i].y + 0.04 && h1(floor(q * 5.0)) < siz[i].z) return siz[i].w > 0.5 ? 2 : 1;
	}
	return 0;
}
// HER GLASSES' LIGHT in her hall. (face, line, middle, how blind; wide, long, its lean)
uniform vec4 gl[6];
uniform vec4 gw[6];
uniform vec4 hall = vec4(0.0);
bool in_hall(vec2 f) { return f.x > hall.x && f.y > hall.y && f.x < hall.z && f.y < hall.w; }
// (how much lighter a place is by it: a glass's own shape, straight sides and a round arch at its far end; the glass's frame, a thin darker line just inside
// the rim; two gleams aslant, a step more; where two touch, a step more)
int thrown(vec2 f) {
	int d = 0;
	for (int i = 0; i < 6; i++) {
		if (gl[i].w >= 1.0) continue;
		float out_ = (gl[i].x < 0.5 ? f.y : f.x) - gl[i].y;
		float b = out_ - 0.12, r = gw[i].x * 0.5;
		if (b < 0.0 || b > gw[i].y) continue;
		float u = (gl[i].x < 0.5 ? f.x : f.y) - gw[i].z * out_ - gl[i].z, up = b - (gw[i].y - r);
		float e = max(up > 0.0 ? length(vec2(u, up)) - r : abs(u) - r, -b);
		if (e > 0.0 || h1(floor(vec2(u, b) * 5.0)) < gl[i].w) continue;
		float q = b / gw[i].y - 0.22 * u / r;
		d += e > -0.17 && e < -0.1 ? 1 : (d > 0 ? 1 : 3) + ((q > 0.34 && q < 0.52) || (q > 0.62 && q < 0.7) ? 1 : 0);
	}
	return d;
}
// (a flake's shadow: soft, as big as a hand; it goes up the light's way as the flake comes down, and sways)
int flake(vec2 f) {
	int d = 0;
	for (int i = 0; i < 2; i++) {
		float c = i == 0 ? 0.74 : 1.18;
		vec2 q = (f + vec2(1.8, 1.6) * now * (i == 0 ? 0.42 : 0.27) + vec2(1.6, -1.8) * 0.08 * sin(now * 0.7 + float(i) * 2.0 + f.x * 0.6)) / c;
		vec2 g = floor(q);
		float r = h1(g + float(i) * 17.0);
		if (r < 0.42) continue;
		float e = length((q - g - 0.3 - 0.4 * vec2(h1(g + 3.1), h1(g + 7.7))) * vec2(1.0, 0.8)) / (0.1 + 0.13 * h1(g + 5.3));
		d = max(d, e < 0.62 ? 2 : (e < 1.0 ? 1 : 0));
	}
	return d;
}
// (out of the light a square is again as dark as its own kind: the light squares and the dark ones)
int shaded(int n) { if (n < 1) return n; int t = (n - 1) % 9; return t < 5 ? n : n - t + (t > 6 ? 3 : 1); }
int lit_dot(int n, vec2 f) {
	if (n < 1) return n;
	int t = (n - 1) % 9;
	if (t < 5 && (n > 9 || t < 2)) return n;
	int g = gone(f);
	// (her hall's floor is a board: a light square or a dark one, and nothing left of the window's bars)
	if (g == 2 && n < 10) return mod(floor(f.x) + floor(f.y), 2.0) < 0.5 ? 4 : 3;
	if (t < 5) return n;
	if (g > 0) return shaded(n);
	// (no flakes' shadows in her hall: on a phone they are spots)
	return in_hall(f) ? n : n - min(t - 3, flake(f));
}
"""
## (the ground's own dots: those in the light; the panes, behind which it snows)
const GROUND_AT := """
	vec2 w = floor(at) + 0.5;
	if (n >= int(rows.x) && n < int(rows.x) + 9) {
		for (int i = 0; i < 2; i++) {
			vec2 q = (w + vec2(6.0 * sin(now * 0.8 + float(i)), -now * (i == 0 ? 46.0 : 27.0))) / (i == 0 ? 15.0 : 10.0);
			vec2 g = floor(q);
			if (h1(g + float(i) * 9.0) > 0.45 && length(q - g - 0.3 - 0.4 * vec2(h1(g + 1.7), h1(g + 4.1))) < (i == 0 ? 0.14 : 0.13)) n = max(int(rows.x), n - (i == 0 ? 4 : 2));
		}
	} else if (n > 0 && n < int(rows.y)) n = lit_dot(n, vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5);
	// (marble and the runner, each square still its own; never lighter than the window's own day)
	if ((n > 0 && n < 10) || (n > int(rows.z) && n < int(rows.z) + 10)) {
		vec2 f = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
		if (in_hall(f)) {
			int d = thrown(f), t = (n - 1) % 9;
			// (in the day itself its frame is the darker line, all else of it a step lighter)
			if (d > 0) n += t >= 5 ? (d == 1 ? -2 : min(1, 7 - t)) : min(7 - t, d);
		}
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
	COLOR = e < -0.05 ? vec4(c.rgb * tint.rgb, c.a * keep * tint.a) : vec4(0.0);
}
"""

var _all_mats: Array = []
var _panes: Array = []
var _high := HighWindows.new()
var _mir: Array = []        # each: {q: its numbers, i, him: Sprite2D, she: Sprite2D}
var _her: Dictionary = {}
var _her_pic: Texture2D
var _her_pal: Texture2D
var _q := Vector2.ZERO      # where she is along the wall, and how far she has come out of the dark
var _q_wall := -1
var _way := 1.0
var _was := Vector2.INF
var _gait := 0.0
var _turned := 0.0
var _here := 0.0
var _seen_in := -1
var _ways: Array = []
var _warps := {}
var _hall_gone := 0


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(18) and where == "floor18" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\n" + LIGHT + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {")
		c = c.replace("	COLOR = n == 0", GROUND_AT + "	COLOR = n == 0")
	elif code == STANDS:
		c = HighWindows.shader(c).replace("varying vec2 at;", LIGHT + "varying vec2 at;")
		c = c.replace("	float a = 1.0;", """	if (live == 0) {
		float z = (deep - at.y) / 39.2;
		n = lit_dot(n, vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5 + vec2(1.8, 1.6) * z);
	}
	float a = 1.0;""")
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
	if code == DEEP or code == STANDS or code == NUMBERS:
		_all_mats.append(m)
		_tell(m)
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
	for q in more["panes"]:
		var z: float = float(q[3]) + float(q[5]) * 0.5
		var along := Vector2(float(q[2]) + AX * z, float(q[1]) + AY * z) if int(q[0]) == 0 else Vector2(float(q[1]) + AX * z, float(q[2]) + AY * z)
		_panes.append({"q": q, "who": int(q[6]), "mid": along, "k": 0.0, "on": false})
	var own: Array = _open(HERE + "she.solid")
	_her = own[0]
	_her_pic = ImageTexture.create_from_image(_numbers(HERE + "she.solid", own[1], _her["sheet"]))
	_her_pal = _colours([_her["tones"]])
	var under := Node2D.new()
	_flat.add_child(under)
	_flat.move_child(under, 0)
	var L: Array = more["mirrors"]
	for i in L.size():
		var one := {"q": L[i], "i": i}
		for who in ["him", "she"]:
			var s := Sprite2D.new()
			s.centered = false
			s.visible = false
			var m := ShaderMaterial.new()
			m.shader = _glass_shader()
			m.set_shader_parameter("glass", Vector4(L[i][0], L[i][1], L[i][2], L[i][3]))
			m.set_shader_parameter("shape", Vector4(L[i][4], L[i][5], L[i][6], L[i][8]))
			if who == "she":
				m.set_shader_parameter("numbers", true)
				m.set_shader_parameter("pal", _her_pal)
				s.texture = _her_pic
				s.region_enabled = true
			s.material = m
			under.add_child(s)
			one[who] = s
		_mir.append(one)
	for w in [main.map.waypoint, main.map.ways.get("onward") if main.map.get("ways") is Dictionary else null] if main != null and main.map != null else []:
		if w is Dictionary:
			var n := Node2D.new()
			n.position = Iso.to_screen(float(w["x"]), float(w["y"]))
			n.draw.connect(_draw_way.bind(n, "warp" if _ways.is_empty() else "onwarp"))
			_flat.add_child(n)
			_ways.append(n)
	for m in _all_mats:
		_tell(m)


var _in_glass: Shader
func _glass_shader() -> Shader:
	if _in_glass == null:
		_in_glass = Shader.new()
		_in_glass.code = IN_GLASS
	return _in_glass


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s: Sprite2D = super(p, on)
	if on == stands:
		_high.piece(s, p)
	return s


func _tell(m: ShaderMaterial) -> void:
	if head.is_empty():
		return
	var r: Dictionary = head["more"]["rows"]
	m.set_shader_parameter("rows", Vector4(float(r["pane"]), float(r["pane"]), float(r["violet"]) - 1.0, 0))
	var L := _nearest_out()
	m.set_shader_parameter("pan", L[0])
	m.set_shader_parameter("siz", L[1])


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _mir.is_empty():
		return
	FALL = HALL_DAY if _in_hall(hero.world) else Vector2(AX, AY)
	_glasses(dt)
	for m in _all_mats:
		m.set_shader_parameter("now", _t)
	_high.go(dt, head["more"].get("high", []), hero, Iso, rests)
	_go_out(dt)
	_she(dt)
	_him()
	for n in _ways:
		n.queue_redraw()


# --- her glasses' light ---

var _blind := PackedFloat32Array()
var _leans := PackedFloat32Array()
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


## Which of them are blind now (each goes in a third of a second), and how each sways: a hand's breadth at its shape's far end, some ten seconds there and back.
func _glasses(dt: float) -> void:
	if not _hall_r.grow(20.0).has_point(hero.world):
		return
	if _blind.is_empty():
		_blind.resize(GLASSES.size())
		_leans.resize(GLASSES.size())
	var stand: Array = []
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "gqueen":
				stand = QN.hall_of(m).get("panes", [])
	var changed := false
	if not stand.is_empty() or not _in_scene.is_empty():
		for i in GLASSES.size():
			var of: int = GLASSES[i]["of"]
			var out_ := 1.0 if _in_scene.has(of) or (of < stand.size() and is_instance_valid(stand[of]) and stand[of].gone) else 0.0
			if _blind[i] != out_:
				_blind[i] = move_toward(_blind[i], out_, dt / 0.35)
				changed = true
	# (they move in steps of a dot or so: asked anew eight times a second)
	if not changed and _t - _glass_at < 0.125 and _glass_at >= 0.0:
		return
	_glass_at = _t
	var a := PackedVector4Array()
	var b := PackedVector4Array()
	for i in GLASSES.size():
		var g: Dictionary = GLASSES[i]
		_leans[i] = float(g["lean"]) + 0.05 * sin(_t * TAU / (9.0 + 1.7 * i) + i * 2.1)
		a.append(Vector4(g["face"], g["p"], g["c"], _blind[i]))
		b.append(Vector4(g["w"], g["long"], _leans[i], 0.0))
	for m in _all_mats:
		m.set_shader_parameter("gl", a)
		m.set_shader_parameter("gw", b)
		m.set_shader_parameter("hall", Vector4(_hall_r.position.x, _hall_r.position.y, _hall_r.end.x, _hall_r.end.y))
	if _beams == null:
		_beams = Node2D.new()
		_beams.draw.connect(_draw_beams)
		_cast.get_parent().add_child(_beams)
		_beams.get_parent().move_child(_beams, _cast.get_index())
	_beams.queue_redraw()


## Whether a glass's shape lies at a place (who stands in it is lit by it).
func _thrown_at(w: Vector2) -> bool:
	if _blind.is_empty() or not _in_hall(w):
		return false
	for i in GLASSES.size():
		if _blind[i] >= 0.5:
			continue
		var g: Dictionary = GLASSES[i]
		var y_wall := int(g["face"]) == 0
		var out: float = (w.y if y_wall else w.x) - float(g["p"])
		var u: float = (w.x if y_wall else w.y) - _leans[i] * out - float(g["c"])
		if out > GLASS_FOOT and out < GLASS_FOOT + float(g["long"]) and absf(u) < float(g["w"]) * 0.5:
			return true
	return false


## (in her hall the light falls nearly along the picture: a figure's shade keeps its breadth)
func _breadth_at(w: Vector2, f: Vector2) -> Vector2:
	if not _in_hall(w):
		return super(w, f)
	var n := Vector2(-f.y, f.x).normalized() * 0.62
	var b := Vector2(n.x - n.y, (n.x + n.y) * 0.5)
	return b if b.x > 0.0 else -b


func at_floor(w: Vector2) -> Color:
	var c := super(w)
	if _thrown_at(w):
		c.r = 1.0
	return c


# --- the light that goes out ---

func _nearest_out() -> Array:
	var L := _panes.filter(func(q): return q["k"] > 0.0)
	if hero != null and is_instance_valid(hero):
		L.sort_custom(func(a, b): return a["mid"].distance_squared_to(hero.world) < b["mid"].distance_squared_to(hero.world))
	var pan := PackedVector4Array()
	var siz := PackedVector4Array()
	for i in PANES:
		if i < L.size():
			var q: Array = L[i]["q"]
			pan.append(Vector4(q[0], q[1], q[2], q[3]))
			siz.append(Vector4(q[4], q[5], L[i]["k"], 1.0 if int(L[i]["who"]) >= 1000 else 0.0))
		else:
			pan.append(Vector4.ZERO)
			siz.append(Vector4.ZERO)
	return [pan, siz]


var _out_seen := Vector2.INF
func _go_out(dt: float) -> void:
	# (her hall: one great light less with each third of her life)
	if monsters != null and _hall_gone < 2:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "gqueen":
				var want: int = QN.phase_of(m)
				if want > _hall_gone and not m.dead:
					_hall_gone += 1
					_out(999 + _hall_gone)
	_quieter(dt)
	var going := false
	for q in _panes:
		if q["on"] and q["k"] < 1.0:
			going = true
			q["k"] = minf(1.0, q["k"] + dt / 0.35)
			if q["k"] >= 1.0:
				_dark(q["q"])
	if going or (_out_seen.distance_to(hero.world) > 2.0 and _panes.any(func(q): return q["on"])):
		_out_seen = hero.world
		var L := _nearest_out()
		for m in _all_mats:
			m.set_shader_parameter("pan", L[0])
			m.set_shader_parameter("siz", L[1])


## HER HALL WHILE SHE FIGHTS IN IT, and as she comes (her new fight only: act3/gqueen_fight.gd): the light of its drawn page (docs/audit/2026-12-23/gqueen-fight/). What lies in
## no light is a step quieter than in the gallery, and quieter again with each window that goes out; THE WINDOWS' LIGHT ON THE FLOOR IS A DIM WARM CREAM, never the brightest thing
## there: that is her face, and her train; and over each of its patches pale beams of it stand in the air (`_draw_beams`). As her train goes up to throw the sun she takes the
## light out of the hall, till she has thrown it. Her end is seen in it; then it is as it was.
const QUIET := [0.86, 0.80, 0.74]
const CREAM := Color(0.82, 0.785, 0.735)
var _quiet := 1.0
var _lit_k := 1.0
var _cream := 0.0
var _day: Image
var _over := 0.0
var _beams: Node2D
func _quieter(dt: float) -> void:
	if not load("res://scripts/act3/gqueen_fight.gd").GQUEEN_FIGHT or monsters == null or not (_tones is ImageTexture):
		return
	var want := 1.0
	var lit := 1.0
	var cream := 0.0
	for m in monsters.list:
		if is_instance_valid(m) and m.boss and m.kind == "gqueen" and m.world.distance_squared_to(hero.world) < 500.0:
			if m.dead:
				_over += dt
			if not m.dead or _over < 9.0:
				# (and a little darker with every glass of the hall that is broken: the light goes with it)
				want = QUIET[2 if m.dead else QN.phase_of(m)] - 0.011 * int(QN.hall_of(m).get("dark", 0))
				cream = 1.0
				if m.dead:
					lit = 0.85
				elif m.h2 != null and m.h2.has_method("_id") and m.h2._id() == "gqueen:sail":
					want = 0.70
					lit = 0.72
	if absf(_quiet - want) < 0.001 and absf(_lit_k - lit) < 0.001 and absf(_cream - cream) < 0.001 and not _panes.any(func(q): return q["k"] > 0.0 and q["k"] < 1.0):
		return
	_quiet = move_toward(_quiet, want, dt * (0.25 if lit == 1.0 and _lit_k == 1.0 else 0.6))
	_lit_k = move_toward(_lit_k, lit, dt * 0.7)
	_cream = move_toward(_cream, cream, dt * 1.2)
	if _beams != null:
		_beams.queue_redraw()
	if _day == null:
		_day = (_tones as ImageTexture).get_image()
		# (what lies out there in the snow keeps its own light)
		var its := ImageTexture.create_from_image(_day)
		for n in _deep:
			if n.material is ShaderMaterial:
				n.material.set_shader_parameter("tones", its)
	var i: Image = _day.duplicate()
	var warm := Color.WHITE.lerp(CREAM, _cream) * _lit_k
	var pane: int = int(head["more"]["rows"]["pane"])
	for x in range(1, i.get_width()):
		if x >= pane and x < pane + 9:
			continue
		# (of each stuff's nine tones the first five are those out of the light)
		var c: Color = i.get_pixel(x, 0)
		i.set_pixel(x, 0, Color(c.r * _quiet, c.g * _quiet, c.b * lerpf(1.0, _quiet, 0.85)) if (x - 1) % 9 < 5 else Color(c.r * warm.r, c.g * warm.g, c.b * warm.b))
	(_tones as ImageTexture).update(i)


## THE AIR between each of her glasses and the shape it throws: one pale step, from the glass's own breadth down to the shape's far end.
func _draw_beams() -> void:
	for i in _blind.size():
		var a := 0.06 * (1.0 - _blind[i])
		if a <= 0.001:
			continue
		var g: Dictionary = GLASSES[i]
		var y_wall := int(g["face"]) == 0
		var pts := PackedVector2Array()
		for e in [-0.5, 0.5]:
			for q in [[0.0, 0.0], [0.0, float(g["h"]) * 0.7], [GLASS_FOOT + float(g["long"]) - float(g["w"]) * 0.35, 0.0]]:
				var u: float = float(g["c"]) + float(g["w"]) * e * (1.0 if float(q[0]) == 0.0 else 0.8) + _leans[i] * float(q[0])
				var p: float = float(g["p"]) + float(q[0])
				pts.append((Iso.to_screen(u, p) if y_wall else Iso.to_screen(p, u)) - Vector2(0, float(q[1]) * ZPX))
		_beams.draw_colored_polygon(Geometry2D.convex_hull(pts).slice(0, -1), Color(0.86, 0.92, 1.0, a).lerp(Color(1.0, 0.965, 0.84, a), _cream))


## The patch of light `who` (a mirror's number; 1000 to 1002 the hall's) goes out.
func _out(who: int) -> void:
	var F := load("res://scripts/act3/gqueen_fight.gd")
	if who >= 1000 and F.GQUEEN_FIGHT and monsters != null:
		F.goes_dark(self, monsters.sfx)
	for q in _panes:
		if q["who"] == who:
			q["on"] = true


## (and for whoever walks there: no light falls on the floor there any more)
func _dark(q: Array) -> void:
	var across := int(q[0]) == 1
	var a: float = AX if across else AY
	var b: float = AY if across else AX
	var z0 := float(q[3])
	for i in range(int((float(q[1]) + a * z0) * FINE), int((float(q[1]) + a * (z0 + float(q[5]))) * FINE) + 2):
		var mid := float(q[2]) + b * ((i + 0.5) / FINE - float(q[1])) / a
		for j in range(int((mid - float(q[4]) / 2.0) * FINE) - 1, int((mid + float(q[4]) / 2.0) * FINE) + 2):
			var x := i if across else j
			var y := j if across else i
			if x < 0 or y < 0 or x >= _floor.get_width() or y >= _floor.get_height():
				continue
			var n := int(_floor.get_pixel(x, y).r * 255.0 + 0.5)
			if n >= 128:
				_floor.set_pixel(x, y, Color8(n - 128, 0, 0))
	(_floor_tex as ImageTexture).update(_floor)


func show_variant(name: String, k: float) -> void:
	if not name.begins_with("mirror"):
		return
	var i := int(name.trim_prefix("mirror"))
	_show(name, clampi(roundi(k * 2.0), 0, 2))
	if k > 0.0:
		_out(i)


func has_variant(name: String) -> bool:
	return _movers.has(name) or name == "onway"


func clear_variant(name: String) -> void:
	if _movers.has(name):
		_show(name, 0)


# --- who is in the glass ---

func _whole(i: int) -> bool:
	var m = _movers.get("mirror%d" % i)
	return m == null or int(m["shown"]) <= 0


## Whether anything is up and at him.
func _fought() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state not in ["sleep", "gone"] and m.world.distance_squared_to(hero.world) < 80.0:
				return true
	return false


## THE QUEEN BEHIND THE SILVER. Which wall he walks along; she goes ahead of him the way he goes, at his pace, by the glasses there.
func _she(dt: float) -> void:
	var w: Vector2 = hero.world
	var by := -1
	var best := SEEN
	for m in _mir:
		var q: Array = m["q"]
		var out: float = (w.y if int(q[0]) == 0 else w.x) - float(q[1])
		var off: float = absf((w.x if int(q[0]) == 0 else w.y) - float(q[2]))
		if out > 0.0 and out < SEEN and off < 7.0 and out + off * 0.3 < best:
			best = out + off * 0.3
			by = m["i"]
	var moved := Vector2.ZERO if _was == Vector2.INF else w - _was
	_was = w
	var wall := -1 if by < 0 else int(_mir[by]["q"][0]) * 1000 + int(_mir[by]["q"][1])
	var show := by >= 0 and not _fought() and moved.length() < 1.5
	if wall != _q_wall and _here <= 0.0:
		_q_wall = wall
		_q.x = INF
	if wall != _q_wall:
		show = false
	var face := 0 if by < 0 else int(_mir[by]["q"][0])
	var s: float = w.x if face == 0 else w.y
	var ds: float = moved.x if face == 0 else moved.y
	var pace: float = absf(ds) / maxf(dt, 0.001)
	if show and pace > 0.8 and signf(ds) != _way:
		# (he has turned about: she goes from where she was and is before him again)
		if _here <= 0.0:
			_way = signf(ds)
			_q.x = INF
		else:
			show = false
	var walking := false
	var turn := false
	if by >= 0 and wall == _q_wall:
		var to := s + _way * AHEAD
		var last: Array = _mir[LAST]["q"]
		var at_last: bool = face == int(last[0]) and int(last[1]) == wall % 1000 and _way > 0.0 and to > float(last[2]) - 0.2
		if at_last:
			to = float(last[2]) - BEHIND
			turn = _q.x != INF and absf(_q.x - to) < 0.25 and s > to - 5.0
			if s > to + 3.0:
				show = false
		elif pace <= 0.6:
			# (he stands: she goes on to the middle of the next glass that shows her, and stands in it)
			var near := INF
			for m in _mir:
				var q: Array = m["q"]
				var far: float = (float(q[2]) - s) * _way
				if int(q[0]) == face and int(q[0]) * 1000 + int(q[1]) == wall and not EMPTY.has(m["i"]) and _whole(m["i"]) and far > 0.8 and far < 6.5 and far < near:
					near = far
			if near < INF:
				to = s + _way * near - BEHIND
		if _q.x == INF:
			_q.x = to - _way * 0.6
		var d := to - _q.x
		# (she goes when he goes, and stands when he stands; if he has drawn level she is quicker for a step)
		if absf(d) > 0.12 and (pace > 0.6 or absf(d) > 0.15):
			walking = true
			_q.x += signf(d) * minf(absf(d), dt * clampf(pace, 2.6, 9.0) * (1.25 if absf(d) > 0.8 else 1.0))
	_here = move_toward(_here, 1.0 if show else 0.0, dt / (0.5 if show else 0.3))
	_turned = move_toward(_turned, 5.0 if turn and not walking else 0.0, dt * 9.0)
	_gait = fposmod(_gait + dt * 12.0, 16.0)
	var list := (0 if _way > 0.0 else 1) if face == 0 else (2 if _way > 0.0 else 3)
	var n := int(_gait) if walking else 16 + int(_turned)
	_seen_in = -1
	for m in _mir:
		var spr: Sprite2D = m["she"]
		var q: Array = m["q"]
		spr.visible = false
		if _here <= 0.0 or _q.x == INF or int(q[0]) * 1000 + int(q[1]) != _q_wall or EMPTY.has(m["i"]) or not _whole(m["i"]) or absf(float(q[2]) - BEHIND - _q.x) > 2.4:
			continue
		var f: Array = _her["frames"][list][n]
		var at := Vector2(_q.x, float(q[1]) - BEHIND) if int(q[0]) == 0 else Vector2(float(q[1]) - BEHIND, _q.x)
		spr.visible = true
		spr.region_rect = Rect2(f[0], f[1], f[2], f[3])
		spr.offset = Vector2(-float(f[4]), -float(f[5]))
		spr.position = Iso.to_screen(at.x, at.y).round()
		spr.material.set_shader_parameter("tint", Color(1, 1, 1, floorf(_here * 5.0) / 5.0))
		if absf(float(q[2]) - BEHIND - _q.x) < 0.8:
			_seen_in = m["i"]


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
		if out > 0.05 and out < 4.2 and off < 1.7 and _whole(m["i"]) and int(q[7]) == 0 and not m["she"].visible:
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
