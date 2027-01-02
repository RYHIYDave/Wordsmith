## THE PORTAL, a prize wheel that throws him into a nightmare (src/art/portal_anew.ts made it, tools/godot_portal.ts baked it). Behind PORTAL, OFF (`--portal=1`): off, nothing here is
## ever made and every town is as it was. It stands only in a town painted anew (`--townanew=1`), over that town's own pictures, which it leaves alone.
##   HOW THE TWO MEET (portal_run.gd has the rules, this the show): `begin(pick)` starts the wheel; `locked(pick)` as the blade falls and the light tears open; `gone_in(pick)` once the light
##     has him; `come_out()`: he is thrown home. pick: {"level": 7, "floor": 9, "name": "THE HOLLOW WOOD", "big": false, "boss": ""}
##   EVERY DOT TWO BYTES: its number in the town's own colours, and how strongly the wheel's light falls on it; so one picture serves every colour the light takes (`hue`, a row of
##     `lights`), and godot lays no light of its own. On the wheel the second byte says whose stone it is too: each stone burns by itself (`fire`).
##   THE WHEEL is painted for each of its steps (eight to a stone). `pos`: how many stones have gone by under the blade; a whole number: the blade on a stone's middle; and a half: on the peg between two.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const HOME := "res://assets/portal/"
static var PORTAL := false
## THE LIGHT'S HUM, off (`--portalhum=1`): the towns have no constant sound but the music (src/game/world_sounds.ts WORLD_LOOPS, tests/no_constant_sounds.test.ts: a standing
##  word of the owner's), and this one never stops. It stays silent until that is answered.
static var HUM := false

signal locked(pick: Dictionary)
signal gone_in(pick: Dictionary)

## How the turn goes, in seconds: it gathers way, runs, dies down, hangs on a peg, tips over; the light tears open; and he is drawn in.
## (`last`: the last three clacks, each alone and each further from the one before; then it looks as if it had stopped; `tip`: and it falls over one more.
##  `tear`: how long the light takes to tear open; at a big boss's stone it waits `dread` first)
const T := {"away": 0.28, "slow": 0.75, "last": [1.4, 1.64, 1.98], "hang": 2.32, "tip": 2.58, "clunk": 2.68, "tear": 0.4, "dread": 0.5, "stay": 0.75, "in": 0.5}
const LETS_GO := 0.62       # (how far a stone has come under the blade when its peg lets the blade go: there it claps)
var STONES := 23           # (as many as the wheel was baked with: its list of places, src/art/portal_anew.ts PLACE_OF)

const LIT := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D lights : filter_nearest;
uniform float level = 1.0;
uniform int hue = 0;
uniform bool turns = false;
uniform float fire[31];
uniform float line = 1.0;
uniform float beat = -1.0;
uniform int rs = 46;
// (a dot under the light: its own tone goes up, and the light's colour lies over it, in flat steps; a dot a lamp burns on takes less of it)
vec3 under(int n, float q, int h) {
	if (q < 0.5) return texelFetch(tones, ivec2(n, 0), 0).rgb;
	int t = (n - 1) % 9, row = n - t, t2 = min(8, t + int(q * 0.52 + 0.5));
	float k = q > 4.5 ? 0.84 : q > 2.4 ? 0.62 : q > 1.2 ? 0.4 : 0.22;
	return mix(texelFetch(tones, ivec2(row + t2, 0), 0).rgb, texelFetch(lights, ivec2(t2, h), 0).rgb, k);
}
void fragment() {
	vec2 c = texture(TEXTURE, UV).rg;
	int n = int(c.r * 255.0 + 0.5), g = int(c.g * 255.0 + 0.5), who = g / 8, s = g - who * 8;
	if (n == 0) COLOR = vec4(0.0);
	else if (turns) {
		float f = who < 31 ? fire[who] : 0.0, q = float(s) * level;
		int h = hue;
		// (2 and more: this one burns the enemy's pink, whatever the light is)
		bool pink = f >= 2.0;
		if (pink) f -= 2.0;
		if (n >= 253) {
			int own = n == 253 || pink ? 1 : 0, t = int(clamp(2.5 + f * 6.0, 0.0, 8.0));
			COLOR = vec4(f > 0.08 ? texelFetch(lights, ivec2(t, own), 0).rgb : texelFetch(tones, ivec2(rs + (n == 253 ? 3 : 0), 0), 0).rgb, 1.0);
		} else {
			// (the stone whose sign burns is lit by it, but never so that the sign is lost)
			if (f > 0.3 && f * 3.4 > q) { h = hue == 1 || pink ? 1 : 0; q = f * 3.4; }
			COLOR = vec4(under(n, q, h), 1.0);
		}
	} else if (who > 0 && who < 31) {
		// (the line of light in the floor's joints: it beats toward the wheel)
		float at = float(who - 1) / 30.0, up = beat >= 0.0 ? max(0.0, 1.0 - abs(at - beat) * 9.0) : 0.0, l = line * (0.72 + 0.6 * up);
		COLOR = vec4(l < 0.1 ? texelFetch(tones, ivec2(n, 0), 0).rgb : s >= 5 ? texelFetch(lights, ivec2(int(clamp(float(s) * l + 0.8, 0.0, 8.0)), 0), 0).rgb : under(n, 3.0 * l + 2.0 * up, 0), 1.0);
	} else COLOR = vec4(under(n, float(s) * level, hue), 1.0);
}
"""
## The light in it: its round, one picture after another; while it spins the places fly by in rags of the swirl; at the end it tears open from the middle out.
const DEEP := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D well : filter_nearest;
uniform sampler2D map : filter_nearest;
uniform sampler2D places : filter_nearest;
uniform sampler2D inks : filter_nearest;
uniform ivec2 mouth = ivec2(110, 144);
uniform ivec2 from = ivec2(0);   // (this picture's corner in the mouth)
uniform int cols = 10;
uniform int frame = 0;
uniform int row = 0;
uniform int many = 4;            // (how many places it has pictures of)
uniform float open = 0.0;
uniform int shows = -1;
uniform float spin = 0.0;
uniform float spun = 0.0;
uniform float flash = 0.0;
uniform vec2 slid = vec2(0.0);
// WHAT DRIFTS IN IT, the far ones first, and the hand: `lies` its corner in the mouth, its corner on its sheet; `large` how large, how bright the rags of light may be before they hide it, whose sheet
uniform sampler2D drift : filter_nearest;
uniform sampler2D hand : filter_nearest;
uniform sampler2D own : filter_nearest;
uniform vec4 lies[5];
uniform vec4 large[5];
vec3 ink(int n) { return texelFetch(inks, ivec2(clamp(n, 0, 15), row), 0).rgb; }
void fragment() {
	ivec2 p = ivec2(floor(UV / TEXTURE_PIXEL_SIZE));
	if (texelFetch(TEXTURE, p, 0).r < 0.001) { COLOR = vec4(0.0); }
	else {
		p += from;
		int n = int(texelFetch(well, ivec2(frame % cols, frame / cols) * mouth + p, 0).r * 255.0 + 0.5) - 1;
		vec2 m = texelFetch(map, p, 0).rg;
		vec3 c = ink(n);
		for (int i = 0; i < 5; i++) {
			ivec2 q = p - ivec2(lies[i].xy), z = ivec2(large[i].xy);
			if (z.x == 0 || q.x < 0 || q.y < 0 || q.x >= z.x || q.y >= z.y || n >= int(large[i].z)) continue;
			q += ivec2(lies[i].zw);
			int k = int((i == 4 ? texelFetch(hand, q, 0).r : texelFetch(drift, q, 0).r) * 255.0 + 0.5);
			if (k > 0) c = texelFetch(own, ivec2(k - 1, i == 4 ? 1 : 0), 0).rgb;
		}
		if (spin > 0.01) {
			// (THE PLACES FLY PAST: each comes up out of the depth and rushes out over the rim in a torn ring, the next one on its heels; its picture dragged round with it)
			for (int e = 0; e < 2; e++) {
				float gone = spun + float(e) * 0.5, u = fract(gone);
				int k = (int(floor(gone)) * 3 + e * 2) % many;
				float outer = u * 1.7, inner = outer - 0.42 - 0.2 * spin;
				if (m.g < outer * spin && m.g > inner) {
					vec2 q = vec2(p) - vec2(mouth) * 0.5;
					float an = (1.1 - m.g) * 0.8 * spin, big = 0.55 + 0.6 * u;
					q = vec2(q.x * cos(an) - q.y * sin(an) * 0.8, q.x * sin(an) * 1.25 + q.y * cos(an)) / big + vec2(mouth) * 0.5;
					c = m.g > outer - 0.035 ? ink(7) : m.g < inner + 0.03 ? ink(5) : texelFetch(places, clamp(ivec2(q), ivec2(0), mouth - 1) + ivec2(k * mouth.x, 0), 0).rgb;
				}
			}
		}
		if (shows >= 0 && open > 0.0) {
			vec4 s = texelFetch(places, clamp(p + ivec2(slid), ivec2(0), mouth - 1) + ivec2(shows * mouth.x, 0), 0);
			float e = open * 1.02 - m.r;
			if (e > 0.045) c = s.rgb;
			else if (e > 0.0) c = ink(e > 0.02 ? 7 : 8);
			else if (e > -0.03) c = ink(6);
		}
		// (something that moves in the place itself: the eye between the firs)
		if (shows >= 0 && open > 0.9 && large[4].w > 0.5) {
			ivec2 q = p - ivec2(lies[4].xy), z = ivec2(large[4].xy);
			if (q.x >= 0 && q.y >= 0 && q.x < z.x && q.y < z.y) { int k = int(texelFetch(hand, q + ivec2(lies[4].zw), 0).r * 255.0 + 0.5); if (k > 0) c = texelFetch(own, ivec2(k - 1, 1), 0).rgb; }
		}
		if (flash > 0.0 && m.r < flash) c = ink(m.r < flash * 0.72 ? 8 : 7);
		COLOR = vec4(c, 1.0);
	}
}
"""

var town = null           # town.gd, whose portal this is
var hero = null
var main = null
var sfx = null
var kind := ""
var at := Vector3.ZERO    # its middle: tiles, and how high
var pos := 0.0            # how many stones have gone by
var fire := PackedFloat32Array()
var level := 0.8
var hue := 0
var open := 0.0
var shows := -1
var big := false
var spin := 0.0
var spun := 0.0
var flash := 0.0
var drinks := 0.0         # how much of the ring's light it has taken (town_anew.gd); whether the fires in the room duck before what looks out of it
var ducked := false
var push := 0.0           # the tongue: how far a peg has it aside
var state := "still"      # still, turning, open, taking, throwing
var pick := {}
var t := 0.0              # since the state began
var gives := ""           # what its wind brings: needles, petals, sparks, drops, scales
var _clock := 0.0
var _went := 0.0
var _wells := {}
var _head := {}
var _shared := {}
var _pics := {}
var _lit_ground: ShaderMaterial
var _lit_wheel: ShaderMaterial
var _deep: ShaderMaterial
var _wheel: Array = []    # its sprites: one, or, where he can walk round it, one to each slice a tile wide
var _tongue: Array = []
var _mouth: Array = []
var _turns: Array = []
var _tongues: Array = []
## The sword off its nail (src/art/portal_anew.ts SWINGS): how far round it hangs, degrees (INF: on its nail); and how far it has hopped.
const SWINGS := [-78, -52, -26, 26, 52, 78]
var _swings: Array = []
var swing := INF
var hop := Vector2.ZERO
var _sheet: ImageTexture
var _live: Node2D
var _under: Node2D
var _floor: Node2D         # what lies about casts its shadow here
var _bits: Array = []     # what flies: [screen place, speed, born, lives, colour, size, how high over the floor it began, sort]
var _from := 0.0
var _to := 0.0
var _was := 0
var _order: Array = []
var _taken: Node2D
var _shadow: Sprite2D      # his, which this light throws
var _taking := -1.0
## (how long he flies, in the pictures of his being struck back, off his feet, and coming down out of it)
const FLIES := 0.52
const ROLLS := 0.44         # (and how long he rolls on from there, the Warrior, whose own pictures of it are drawn: tools/portal_flight.ts)
var _thrown := -1.0


static func made(name: String) -> bool:
	return FileAccess.file_exists(HOME + name + ".solid") and FileAccess.file_exists(HOME + "shared.solid")


static func _open(path: String) -> Dictionary:
	var f := FileAccess.open(path, FileAccess.READ)
	f.seek(4)
	var n := f.get_32()
	var whole := f.get_32()
	var h: Dictionary = JSON.parse_string(f.get_buffer(n).decompress(whole, FileAccess.COMPRESSION_GZIP).get_string_from_utf8())
	h["by"] = {}
	for p in h["pics"]:
		h["by"][p["key"]] = p
	h["path"] = path
	h["base"] = 12 + n
	return h


static func _image(h: Dictionary, p: Dictionary) -> Image:
	var f := FileAccess.open(h["path"], FileAccess.READ)
	f.seek(int(h["base"]) + int(p["at"]))
	var b := f.get_buffer(int(p["n"])).decompress(int(p["whole"]), FileAccess.COMPRESSION_GZIP)
	var each := int(p["whole"]) / (int(p["w"]) * int(p["h"]))
	return Image.create_from_data(int(p["w"]), int(p["h"]), false, {1: Image.FORMAT_R8, 2: Image.FORMAT_RG8, 4: Image.FORMAT_RGBA8}[each], b)


static func _rows(R: Array, wide: int) -> ImageTexture:
	var i := Image.create(wide, R.size(), false, Image.FORMAT_RGB8)
	for y in R.size():
		for x in R[y].size():
			i.set_pixel(x, y, Color8(int(R[y][x][0]), int(R[y][x][1]), int(R[y][x][2])))
	return ImageTexture.create_from_image(i)


## All that is reckoned and unpacked for the one of town `name`, nothing of it seen yet: its files' heads, its pictures (each by what it is asked for), the wheel's
## all on one sheet (`sx`, `sy` in its list say where), the places side by side. Of no thread's own (portal_ahead.gd).
const Ahead := preload("res://scripts/portal_ahead.gd")
static func unpack(name: String) -> Dictionary:
	var h := _open(HOME + name + ".solid")
	var sh := _open(HOME + "shared.solid")
	var out := {"head": h, "shared": sh}
	for p in h["pics"]:
		if str(p["key"]) in ["ground", "mouth"] or str(p["key"]).begins_with("stand"):
			out[p["key"]] = _image(h, p)
	for k in ["well", "map", "drift", "hand"]:
		out[k] = _image(sh, sh["by"][k])
	# (the places side by side)
	var W := int(sh["mouth"][0])
	var H := int(sh["mouth"][1])
	var keys: Array = sh["places"].map(func(f): return "place%d" % int(f))
	var all := Image.create(W * keys.size(), H, false, Image.FORMAT_RGBA8)
	for i in keys.size():
		all.blit_rect(_image(sh, sh["by"][keys[i]]), Rect2i(0, 0, W, H), Vector2i(i * W, 0))
	out["places"] = all
	# (all the wheel's pictures on one sheet)
	var L: Array = h["pics"].filter(func(p): return str(p["key"]).begins_with("turn") or str(p["key"]).begins_with("tongue") or str(p["key"]).begins_with("swing"))
	var x := 0
	var y := 0
	var high := 0
	var wide := 0
	for p in L:
		if x + int(p["w"]) > 4080:
			x = 0
			y += high
			high = 0
		p["sx"] = x
		p["sy"] = y
		x += int(p["w"])
		wide = maxi(wide, x)
		high = maxi(high, int(p["h"]))
	var one := Image.create(wide, y + high, false, Image.FORMAT_RG8)
	for p in L:
		one.blit_rect(_image(h, p), Rect2i(0, 0, int(p["w"]), int(p["h"])), Vector2i(int(p["sx"]), int(p["sy"])))
	out["wheel"] = one
	out["parts"] = L
	return out


var _unpacked := {}


# --- laid ---

## In the town `T` (town.gd), over its place `T.anew`.
func lay(T, name: String) -> void:
	town = T
	kind = name
	hero = T.hero
	main = T.main
	sfx = T.sfx
	_unpacked = await Ahead.ready("portal " + name, unpack.bind(name))
	_head = _unpacked["head"]
	_shared = _unpacked["shared"]
	at = Vector3(_head["at"][0], _head["at"][1], _head["at"][2])
	STONES = _head["places"].size()
	fire.resize(31)
	for k in _head["places"].size():
		_order.append(int(_head["places"][k]))
	var place = T.anew
	var lights := _rows(_shared["lights"], 9)
	_lit_ground = _mat(LIT, place, lights)
	_lit_wheel = _mat(LIT, place, lights)
	_lit_wheel.set_shader_parameter("turns", true)
	# (over the place's own ground and what lies on it, under all that stands)
	_under = Node2D.new()
	var flat: Node2D = place._flat
	flat.get_parent().add_child(_under)
	flat.get_parent().move_child(_under, flat.get_index() + 1)
	_put(_head["by"]["ground"], _lit_ground, _under)
	for p in _head["pics"]:
		if str(p["key"]).begins_with("stand"):
			var s := _put(p, _lit_ground, place.stands)
			s.position = Vector2(0, (float(p["d"]) + 0.01) * Iso.HH)
			s.offset = Vector2(p["x"], p["y"]) - s.position
	await Ahead.breath("the wheel's ground")
	_put_by(place)
	_lay_mouth()
	await Ahead.breath("the wheel's light")
	_lay_wheel()
	_unpacked = {}
	await Ahead.breath("the wheel")
	_live = Node2D.new()
	_live.z_index = 2
	_live.draw.connect(_draw_live)
	place.add_child(_live)
	_floor = Node2D.new()
	_floor.draw.connect(_flyer_shadow)
	_under.add_child(_floor)
	_shadow = Sprite2D.new()
	_shadow.centered = false
	_under.add_child(_shadow)
	_taken = Node2D.new()
	_taken.draw.connect(_draw_taken)
	# (over all that stands: he flies before it)
	_taken.z_index = 1
	place.add_child(_taken)
	_lay_ears()
	_order_now()


## What of the town's own stands there no more (the bake found it: its box, how deep it sorts): its pictures put by, and a fire of its with it.
func _put_by(place) -> void:
	for g in _head.get("gone", []):
		var box := Rect2(g[0], g[1], g[2] - g[0] + 1.0, g[3] - g[1] + 1.0)
		for s in place._own:
			var r := Rect2(s.position + s.offset, s.region_rect.size)
			if absf(s.position.y - float(g[4]) * Iso.HH) < 0.1 and r.intersects(box) and r.intersection(box).get_area() > 0.6 * minf(r.get_area(), box.get_area()):
				s.visible = false
		for k in place._movers.keys():
			var m: Dictionary = place._movers[k]
			var foot := Iso.to_screen(m["at"].x, m["at"].y)
			if str(k).begins_with("fire") and absf(foot.y - float(g[4]) * Iso.HH) < 1.0 and absf(foot.x - box.get_center().x) < 12.0:
				place._show(k, 99)
				place._movers.erase(k)


func _mat(code: String, place, lights: Texture2D) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	m.set_shader_parameter("tones", place._tones)
	m.set_shader_parameter("lights", lights)
	m.set_shader_parameter("rs", int(place.head["more"]["rows"][1][0]))
	return m


func _put(p: Dictionary, m: Material, on: Node2D) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(_unpacked[p["key"]])
	s.centered = false
	s.offset = Vector2(p["x"], p["y"])
	s.material = m
	on.add_child(s)
	return s


func _lay_mouth() -> void:
	var p: Dictionary = _head["by"]["mouth"]
	_deep = ShaderMaterial.new()
	_deep.shader = Shader.new()
	_deep.shader.code = DEEP
	_mouth = _slices(ImageTexture.create_from_image(_unpacked["mouth"]), _deep, 0.02)
	_show_slices(_mouth, Rect2(0, 0, p["w"], p["h"]), Vector2(p["x"], p["y"]))
	var W := int(_shared["mouth"][0])
	var H := int(_shared["mouth"][1])
	var mid := middle()
	_deep.set_shader_parameter("mouth", Vector2i(W, H))
	_deep.set_shader_parameter("cols", int(_shared["cols"]))
	_deep.set_shader_parameter("from", Vector2i(int(p["x"]) - int(mid.x) + W / 2, int(p["y"]) - int(mid.y) + H / 2))
	for k in ["well", "map", "drift", "hand"]:
		_wells[k] = ImageTexture.create_from_image(_unpacked[k])
	_deep.set_shader_parameter("well", _wells["well"])
	for k in ["map", "drift", "hand"]:
		_deep.set_shader_parameter(k, _wells[k])
	_deep.set_shader_parameter("own", _rows([_shared["drift"]["pal"], _shared["hand"]["pal"]], 256))
	_deep.set_shader_parameter("inks", _rows(_shared["inks"], 16))
	_deep.set_shader_parameter("places", ImageTexture.create_from_image(_unpacked["places"]))
	_deep.set_shader_parameter("many", _shared["places"].size())


func _lay_wheel() -> void:
	# (all its pictures on one sheet)
	var L: Array = _unpacked["parts"]
	_sheet = ImageTexture.create_from_image(_unpacked["wheel"])
	var by := func(a, b): return int(str(a["key"]).lstrip("turnogeswi")) < int(str(b["key"]).lstrip("turnogeswi"))
	_turns = L.filter(func(p): return str(p["key"]).begins_with("turn"))
	_turns.sort_custom(by)
	_tongues = L.filter(func(p): return str(p["key"]).begins_with("tongue"))
	_tongues.sort_custom(by)
	_swings = L.filter(func(p): return str(p["key"]).begins_with("swing"))
	_swings.sort_custom(by)
	_wheel = _slices(_sheet, _lit_wheel, 0.03)
	_tongue = _slices(_sheet, _lit_wheel, 0.04)


## The sprites a picture of the wheel is shown on: one on the ground; or, where he can walk round it (the camp), one to each tile along it, among all that stands, each as deep as it is.
func _slices(tex: Texture2D, m: Material, over := 0.0) -> Array:
	var out: Array = []
	var from = _head.get("from")
	for k in 7 if from != null else 1:
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.material = m
		if from != null:
			s.position.y = (float(from) + k + 0.5 + at.y + over) * Iso.HH
			s.set_meta("cut", (float(from) + k - at.y) * Iso.HW)
			town.anew.stands.add_child(s)
		else:
			_under.add_child(s)
		out.append(s)
	return out


func _show_slices(L: Array, r: Rect2, corner: Vector2) -> void:
	for s in L:
		if not s.has_meta("cut"):
			s.region_rect = r
			s.offset = corner
			continue
		var a := maxf(corner.x, s.get_meta("cut"))
		var b := minf(corner.x + r.size.x, float(s.get_meta("cut")) + Iso.HW)
		s.visible = b > a
		s.region_rect = Rect2(r.position.x + a - corner.x, r.position.y, maxf(1.0, b - a), r.size.y)
		s.offset = Vector2(a, corner.y) - s.position


func _shown(L: Array, p: Dictionary, by := Vector2.ZERO) -> void:
	_show_slices(L, Rect2(p["sx"], p["sy"], p["w"], p["h"]), Vector2(p["x"], p["y"]) + by.round())


## Its middle on the screen; what it holds in the picture memory, for the checks.
func middle() -> Vector2:
	return Iso.to_screen(at.x, at.y) - Vector2(0, roundf(at.z * 39.2))


func held() -> float:
	var n := _sheet.get_width() * _sheet.get_height() * 2.0
	for p in _head["pics"]:
		if not p.has("sx"):
			n += float(p["whole"])
	for p in _shared["pics"]:
		n += float(p["whole"])
	return n / 1048576.0


## Which of its stones (0 the first of its list) leads to that floor.
func stone_of(floor_no: int) -> int:
	return maxi(0, _order.find(place_of(floor_no)))


## Which place that floor is: its own, or, past the last there is, round again from the first: every fifth round the black stones, the others round the others, however many there are of each.
func place_of(floor_no: int) -> int:
	if _order.has(floor_no) or _shared["places"].any(func(q): return int(q) == floor_no):
		return floor_no
	var great := floor_no % 5 == 0
	var round_it: Array = _order.filter(func(q): return (int(q) % 5 == 0) == great)
	round_it.sort()
	return int(round_it[((floor_no / 5 if great else floor_no - floor_no / 5) - 1) % round_it.size()])


## The stone under the blade at `pos`.
func top_at(p: float) -> int:
	return posmod(-roundi(p), STONES)


# --- what others call ---

func begin(p: Dictionary) -> void:
	pick = p
	_thrown = -1.0
	big = bool(p.get("big", false))
	state = "turning"
	t = 0.0
	_from = roundf(pos)
	# (round once and a half at the least, and on to the stone it must be)
	var want := posmod(-stone_of(int(p["floor"])), STONES)
	_to = _from + 27.0
	while posmod(int(_to), STONES) != want:
		_to += 1.0
	_was = _claps(_from)
	_rolls = false
	warped = int(p.get("level", 0)) > 0 and int(p.get("level", 0)) % 25 == 0
	if warped:
		_to = _from - STONES - 1.0
	_end_great()
	_hold(false)
	_say("pt_go")


func come_out() -> void:
	_end_great()
	warped = false
	swing = INF
	hop = Vector2.ZERO
	for k in STONES:
		fire[k] = 0.0
	state = "throwing"
	t = 0.0
	_thrown = 0.0
	_from = roundf(pos)
	_was = _claps(_from)
	_hold(true)
	_say("pt_out")


## How many stones have clapped the blade when the wheel is at `p`.
static func _claps(p: float) -> int:
	return int(floor(p + 1.0 - LETS_GO))


## The light stands open so many seconds after the wheel began.
func opens() -> float:
	return clunks() + T["tear"] + (T["dread"] if big else 0.0)


## The blow with which it stands (or, the wrong way round, with which the sword jumps).
func clunks() -> float:
	return WARPS["jumps"] if warped else T["clunk"]


## And stands open so long before it takes him.
func stays() -> float:
	return great.stays() if great != null else T["stay"]


## WHO LOOKS OUT of a fifth (portal_great.gd), while he does.
const Great := preload("res://scripts/portal_great.gd")
var great = null
func _end_great() -> void:
	if great != null:
		great.end()
	great = null
	ducked = false


## A sound of the game's own, at its own height.
func game(n: String, db: float, pitch := 1.0) -> void:
	told.append([_clock, n])
	if not _heard.has(n):
		var file := "res://assets/sound/%s_1.mp3" % n
		_heard[n] = load(file) if ResourceLoader.exists(file) else null
	if _heard[n] == null:
		return
	var a: AudioStreamPlayer = _ears[2 + _next]
	_next = (_next + 1) % (PLAYERS - 2)
	a.stream = _heard[n]
	a.volume_db = db
	a.pitch_scale = pitch
	a.play()


## A finger on the burning stone: dust out of its joints, and it flares.
func tapped() -> void:
	for i in 7:
		var q := _rim(_r(-0.14, 0.14), _r(1.7, 2.1))
		_bit(q[0], q[1], Vector2(_r(-34, 24), _r(-4, 16)), _r(0, 60), _r(0.3, 0.6), STONE[randi() % 3] if i % 2 else SPARK[randi() % 3], Vector2(2, 2), "stone")


## THE WRONG WAY ROUND (level 25, portal_great.gd): it gathers way backward, stone after stone turns pink under the sword, and it does not stop there: at `jumps` the sword flies off its nail
## and swings; the wheel creeps on, backward, till he is gone.
const WARPS := {"away": 0.5, "all": 2.15, "jumps": 2.3, "creep": 0.9}
var warped := false
func _warped(s: float) -> void:
	var a: float = WARPS["away"]
	var b: float = WARPS["jumps"]
	var fast := (STONES + 0.4) / (WARPS["all"] - a * 0.5)
	var slow: float = WARPS["creep"]
	if s < a:
		pos = _from - fast * s * s / (2.0 * a)
	elif s < b:
		pos = _from - fast * (s - a * 0.5)
	else:
		# (it loses its haste in most of a second, never all of it)
		var w := s - b
		pos = _from - fast * (b - a * 0.5) - slow * w - (fast - slow) * 0.24 * (1.0 - exp(-w / 0.24))
	push = -_push_back() if s < b else 0.0
	spin = clampf(s / 0.5, 0.0, 1.0) * (1.0 - clampf((s - b + 0.25) / 0.3, 0.0, 1.0))
	spun = 40.0 + (pos - _from) * 0.24
	# (the sword: off its nail with a hop, then it hangs from its thong and swings)
	swing = INF
	hop = Vector2.ZERO
	if s >= b:
		var w := s - b
		swing = 92.0 * exp(-w * 0.42) * sin(w * 5.2)
		hop = Vector2(0, -9.0 * sin(clampf(w / 0.22, 0.0, 1.0) * PI))
	for k in STONES:
		# (it has gone by once: pink from there on, brightest as it goes by)
		var gone := (_from - pos) - fposmod(float(k) - float(top_at(_from)), float(STONES))
		fire[k] = 0.0 if gone < 0.0 else 2.0 + clampf(1.0 - 0.10 * gone, 0.5, 1.0) + (0.14 * sin(_clock * 7.0 + k * 1.9) if s > b else 0.0)
	open = 0.0
	flash = 0.0
	shows = -1
	hue = 1 if s > 1.35 else 0
	big = true
	_deep.set_shader_parameter("row", hue)
	level = 0.95 + 0.35 * spin
	if s >= b:
		open = clampf((s - opens() + T["tear"]) / T["tear"], 0.0, 1.0)
		flash = clampf(0.42 * (1.0 - (s - b) / 0.15), 0.0, 1.0)
		level = 1.5 - 0.35 * clampf((s - opens()) / 0.6, 0.0, 1.0)
		if great == null and Great.has(25):
			great = Great.new(self, 25)
		gives = "embers"
	_order_now()


## The peg that comes at the blade from the other side.
func _push_back() -> float:
	var u := fposmod(-pos, 1.0)
	return 0.35 if u > 0.25 and u < LETS_GO else -0.6 if u >= LETS_GO and u < 0.8 else 0.0


## THE HALL GOES DARK round a great one. Every dot of the town takes its colour from one small table (solid_place.gd `_tones`), the wheel's stones too, under its light: that table is told darker, in
## two dozen steps, toward the night's blue; its last row, the fires, is left. The hero, and what else is lit where it stands: on_him.
var gloom := 0.0
var _gloom_at := 0
var _bright: Array = []    # [the table, as it was, how much of the dark it takes, how many of its rows]: the hall's; and the grounds' round it (grounds.gd), which lie under the night sky
func _dims(dt: float) -> void:
	gloom = move_toward(gloom, great.gloom if great != null else 0.0, dt / 0.7)
	var step := roundi(gloom * 24.0)
	if step == _gloom_at:
		return
	_gloom_at = step
	if _bright.is_empty():
		_bright.append([town.anew._tones, town.anew._tones.get_image(), 1.0, 2])
		# (what lies round the town is one still picture, with a table of its own: grounds.gd lays it among the deep)
		for n in town.anew._deep:
			var far = n.material.get_shader_parameter("tones") if n is CanvasItem and n.material is ShaderMaterial else null
			if far is ImageTexture and far != town.anew._tones and not _bright.any(func(q): return q[0] == far):
				_bright.append([far, far.get_image(), 1.0, 1])
		# (and its people at their work, each with a table of his own: town_folk.gd)
		if town.folk != null:
			for w in town.folk._who.values():
				var his: ImageTexture = w["mat"].get_shader_parameter("pal")
				_bright.append([his, his.get_image(), 0.9, 9])
	for q in _bright:
		var dim: Image = q[1].duplicate()
		var k: float = step / 24.0 * float(q[2])
		for y in mini(int(q[3]), dim.get_height()):
			var burns := false
			for x in dim.get_width():
				var c := dim.get_pixel(x, y)
				# (coals, flames and lit windows burn on in the dark: the row's reds and yellows of fire, and the two that follow them, its heart)
				burns = c.r > 0.74 and c.b < (0.39 if q[2] == 1.0 else 0.25) * c.r or burns and c.r > 0.97
				var d := k * 0.3 if burns else k
				dim.set_pixel(x, y, Color(c.r * (1.0 - 0.80 * d), c.g * (1.0 - 0.76 * d), c.b * (1.0 - 0.60 * d), c.a))
		q[0].update(dim)


## Dark gold: the last row of its lights (floor 15, when his strokes have run off).
func dusk() -> int:
	return _shared["lights"].size() - 1


## From `a` to `b` between two moments, with the speeds it has at both.
static func _between(s: float, s0: float, s1: float, a: float, b: float, va: float, vb: float) -> float:
	var w := s1 - s0
	return _hermite(a, b, va * w, vb * w, clampf((s - s0) / w, 0.0, 1.0))


static func _hermite(a: float, b: float, ma: float, mb: float, u: float) -> float:
	return (2.0 * u * u * u - 3.0 * u * u + 1.0) * a + (u * u * u - 2.0 * u * u + u) * ma + (-2.0 * u * u * u + 3.0 * u * u) * b + (u * u * u - u * u) * mb


## Where the wheel is, `s` seconds after it began.
const CREEPS := [4.7, 3.5, 2.6]   # (stones a second, at each of the last three clacks)
func pos_at(s: float) -> float:
	var hang := _to - 0.56
	if s >= T["clunk"]:
		return _to + 0.09 * exp(-(s - T["clunk"]) * 13.0) * cos((s - T["clunk"]) * 38.0) * -1.0
	if s >= T["tip"]:
		var u: float = (s - T["tip"]) / (T["clunk"] - T["tip"])
		return lerpf(hang + 0.05, _to, u * u)
	if s >= T["hang"]:
		# (it stands; only at the very end does it lean)
		var u: float = (s - T["hang"]) / (T["tip"] - T["hang"])
		return hang + 0.05 * u * u * u
	var L: Array = T["last"]
	var first := _to - 4.0 + LETS_GO
	for i in [2, 1, 0]:
		if s >= L[i]:
			return _between(s, L[i], L[i + 1] if i < 2 else T["hang"], first + i, first + i + 1.0 if i < 2 else hang, CREEPS[i], CREEPS[i + 1] if i < 2 else 0.0)
	# (gathering way, then running, then slowing to the first of the three)
	var a: float = T["away"]
	var b: float = T["slow"]
	var c: float = L[0]
	var v: float = (first - _from - CREEPS[0] * (c - b) * 0.5) / (a * 0.5 + (b - a) + (c - b) * 0.5)
	if s < a:
		return _from + v * s * s / (2.0 * a)
	if s < b:
		return _from + v * (a * 0.5 + s - a)
	var w := s - b
	return _from + v * (a * 0.5 + b - a) + v * w - (v - CREEPS[0]) * w * w / (2.0 * (c - b))


## The whole of it as it is `s` seconds after it began (the clock goes by it; a check may ask for any moment).
func at_time(s: float) -> void:
	if warped:
		_warped(s)
		return
	pos = pos_at(s)
	_push()
	var a: float = clampf((s - 0.1) / 0.3, 0.0, 1.0) * (1.0 - clampf((s - T["last"][0]) / 0.4, 0.0, 1.0))
	spin = a
	spun = 1.0 + pos * 0.24
	# (each stone flares as the blade slaps it, and dies away behind it; a black one stays dead)
	for k in STONES:
		var last := pos - fposmod(pos + float(k) + 1.0 - LETS_GO, float(STONES))   # (when that stone last came under the blade)
		var gone := pos - last
		fire[k] = 0.0 if _black(k) else maxf(0.0, 1.0 - gone * 0.34) if s < T["hang"] and gone < 3.0 and last > _from - 0.4 else 0.0
	var k_to := top_at(_to)
	if s >= T["hang"] and s < T["clunk"]:
		fire[posmod(k_to + 1, STONES)] = 0.0 if _black(posmod(k_to + 1, STONES)) else 0.55 + 0.25 * sin(s * 60.0)
	open = 0.0
	flash = 0.0
	if s >= T["clunk"]:
		fire[k_to] = 1.0
		open = clampf((s - opens() + T["tear"]) / T["tear"], 0.0, 1.0)
		open = 1.0 - pow(1.0 - open, 2.0)
		flash = clampf(0.42 * (1.0 - (s - T["clunk"]) / 0.15), 0.0, 1.0)
	level = 0.95 + 0.25 * spin
	hue = 0
	shows = -1
	_deep.set_shader_parameter("row", 0)
	if s >= T["clunk"]:
		_look_of(pick)
		# (the light tears open: for a moment far brighter than ever, then steady, and still brighter than at rest)
		level = 2.1 - 0.9 * clampf((s - opens() + T["tear"] - 0.1) / 0.5, 0.0, 1.0)
	_order_now()


## How far the blade is aside: a peg comes at it, takes it along, and lets it go.
func _push() -> void:
	var u := fposmod(pos, 1.0)
	push = 0.0
	if u > 0.22 and u <= LETS_GO:
		push = (u - 0.22) / (LETS_GO - 0.22)
	elif u > LETS_GO and u < 0.8:
		push = -0.35


func _black(k: int) -> bool:
	return Great.STAYS.has(_order[k])


## The light goes over into the place's own; every fifth: dark, pink and gold, a shape in it, and all the other stones out.
func _look_of(p: Dictionary) -> void:
	var f := place_of(int(p["floor"]))
	big = bool(p.get("big", false))
	if big:
		hue = 1
		_deep.set_shader_parameter("row", 1)
		shows = -1
		if great == null and Great.has(f):
			great = Great.new(self, f)
		gives = {10: "tears", 15: "blots", 20: "scales"}.get(f, WINDS[f])
	else:
		var i: int = _shared["places"].map(func(q): return int(q)).find(f)
		shows = maxi(0, i)
		hue = 2 + shows
		gives = WINDS[int(_shared["places"][shows])]


## At rest: it turns by itself, slowly, the light in it breathing.
func rest() -> void:
	state = "still"
	_hold(false)
	if great != null or warped:
		_end_great()
		warped = false
		swing = INF
		hop = Vector2.ZERO
	spin = 0.0
	open = 0.0
	flash = 0.0
	shows = -1
	hue = 0
	level = 0.95
	_deep.set_shader_parameter("row", 0)
	for k in STONES:
		fire[k] = 0.0
	if not _black(top_at(pos)):
		fire[top_at(pos)] = 0.75
	push = 0.0
	_order_now()


## All that is shown, told to the pictures.
func _order_now() -> void:
	if _turns.is_empty():
		return
	var steps := int(_head["steps"])
	var n := posmod(roundi(pos * steps / STONES), steps)
	_shown(_wheel, _turns[posmod(roundi(float(n) / float(_head["every"])), _turns.size())])
	var best := 1
	var W := [-0.35, 0.0, 0.25, 0.5, 0.75, 1.0]
	for i in W.size():
		if absf(W[i] - push) < absf(W[best] - push):
			best = i
	if absf(swing) < 180.0 and absf(swing) > 13.0 and not _swings.is_empty():
		var near := 0
		for i in SWINGS.size():
			if absf(SWINGS[i] - swing) < absf(SWINGS[near] - swing):
				near = i
		_shown(_tongue, _swings[near], hop)
	else:
		_shown(_tongue, _tongues[mini(best, _tongues.size() - 1)], hop)
	_tell_lights()
	_lit_ground.set_shader_parameter("line", 1.0 - 0.8 * gloom)
	_lit_ground.set_shader_parameter("beat", fposmod(_clock * 0.55, 1.4) if state != "turning" else fposmod(_clock * 1.8, 1.1))
	_deep.set_shader_parameter("frame", posmod(int(_went), int(_shared["round"])))
	_deep.set_shader_parameter("open", open)
	_deep.set_shader_parameter("shows", shows)
	_deep.set_shader_parameter("spin", spin)
	_deep.set_shader_parameter("spun", spun)
	_deep.set_shader_parameter("flash", flash)


func _tell_lights() -> void:
	for m in [_lit_ground, _lit_wheel]:
		m.set_shader_parameter("level", level)
		m.set_shader_parameter("hue", hue)
	_lit_wheel.set_shader_parameter("fire", fire)


## How the wheel's light lies on one who stands before it (town_anew.gd `more_light`).
func on_him(w: Vector2) -> Color:
	var d := Vector2(w.x - at.x, w.y - at.y)
	var dark := Color(-0.60, -0.55, -0.38, 0.0) * gloom
	if d.y < 0.1:
		return dark
	var k := clampf(1.35 - d.length() / 5.2, 0.0, 1.0) * clampf(d.y / (absf(d.x) * 0.6 + 0.4), 0.0, 1.0) * level
	var c: Array = _shared["lights"][hue][6]
	return dark + Color((float(c[0]) / 255.0 - 0.42) * 0.7 * k, (float(c[1]) / 255.0 - 0.42) * 0.7 * k, (float(c[2]) / 255.0 - 0.42) * 0.7 * k, 0.0)


# --- it goes ---

func _process(dt: float) -> void:
	if _turns.is_empty() or hero == null or not is_instance_valid(hero):
		return
	_clock += dt
	t += dt
	# (what drifts in it goes slowly round; only while it turns does it race)
	_went = fposmod(_went + dt * (lerpf(8.0, 43.0, spin) if state != "open" or not big else 14.0) * (-1.0 if warped else 1.0), 72.0 * 100.0)
	_hum()
	# (THE CAMERA comes nearer by a third while it is at work, slowly, and up, so that he and all of the wheel are in it; and goes back as slowly)
	if nearer and state != "still" and _thrown < 2.8:
		hero.look_zoom_want = 4.0 / 3.0
		hero.look_pace = 2.5
		hero.look_want = middle() + Vector2(-26, 82) - Iso.to_screen(hero.world.x, hero.world.y)
	drinks = move_toward(drinks, 0.52 if state in ["turning", "open", "taking"] or state == "gone" and great != null else 0.0, dt / 0.5)
	_drifts(dt)
	_dims(dt)
	match state:
		"still":
			if idles > 0.0 or pos != roundf(pos):
				# (THE PORTAL RUN, portal_town.gd: it goes slowly round; and on to its next stone once it is to stand)
				var to := pos + maxf(idles, 1.0) * dt
				pos = to if idles > 0.0 else minf(to, ceilf(pos))
			rest()
			if pos != roundf(pos):
				_push()
				_order_now()
			level = 0.95 + 0.06 * sin(_clock * 1.7)
			_breath(dt)
		"turning":
			at_time(t)
			_slaps()
			if t >= opens():
				state = "open"
				t = 0.0
				locked.emit(pick)
		"open":
			at_time(opens() + t)
			_wind(dt, 1.0)
			if t >= stays() and not holds:
				state = "taking"
				t = 0.0
				_snap(-1, 0.0)
				hero.visible = false
				_hold(true)
				_say("pt_in")
		"taking":
			at_time(opens() + stays() + t)
			_wind(dt, 0.5)
			_taking = clampf(t / float(T["in"]), 0.0, 1.0)
			if t >= T["in"]:
				state = "gone"
				t = 0.0
				if great != null:
					great.met()
				_taking = -1.0
				_hold(false)
				gone_in.emit(pick)
		"throwing":
			_throw_step(dt)
			if _thrown > 4.6:
				state = "still"
				_thrown = -1.0
	if great != null and state in ["turning", "open", "taking", "gone"]:
		# (since the CLUNK, his own way of it over the wheel's)
		great.step((t if state == "turning" else opens() + t + (0.0 if state == "open" else stays()) + (T["in"] if state == "gone" else 0.0)) - clunks(), dt, t if state == "gone" else 0.0)
		_tell_lights()
	_fly(dt)
	_throw_shadow()
	_live.queue_redraw()
	_floor.queue_redraw()
	_taken.queue_redraw()


## (for a picture: the light stays open; the camera stays where it is)
var holds := false
var nearer := true
## (stones a second it goes round while it is at rest)
var idles := 0.0


# --- what one hears (assets/sound/pt_*, HOW.md of 25 December: docs/audit/2026-12-25/sounds/portal) ---

## Its own players, not the game's twelve (sfx.gd): those go round, and its many clacks would cut its own roll short.
const PLAYERS := 9
var _ears: Array = []
var _heard := {}
var _next := 0
var _hums: AudioStreamPlayer
var _rolls := false
var _clacks := 0
var told := []            # (what has sounded: [seconds since the portal was laid, name]; a check empties and reads it)
func _lay_ears() -> void:
	for n in ["pt_go", "pt_roll", "pt_lock", "pt_black", "pt_open", "pt_in", "pt_out"]:
		_heard[n] = "res://assets/sound/%s_1.mp3" % n
	for i in 5:
		_heard["pt_clack_%d" % (i + 1)] = "res://assets/sound/pt_clack_%d.mp3" % (i + 1)
	for n in _heard:
		_heard[n] = load(_heard[n]) if ResourceLoader.exists(_heard[n]) else null
	for i in PLAYERS:
		var p := AudioStreamPlayer.new()
		p.bus = &"Effects"
		add_child(p)
		_ears.append(p)
	var hum := "res://assets/sound/pt_hum_1.ogg"
	if not HUM or not ResourceLoader.exists(hum):
		return
	_hums = AudioStreamPlayer.new()
	_hums.bus = &"Effects"
	_hums.stream = load(hum).duplicate()
	_hums.stream.loop = true
	_hums.volume_db = -80.0
	add_child(_hums)
	_hums.play()


## (the first two players are kept for what is long: the roll and the light's opening; the rest go round)
func _say(n: String) -> void:
	told.append([_clock, n])
	if _heard.get(n) == null:
		return
	var i: int = {"pt_roll": 0, "pt_open": 1}.get(n, 2 + _next)
	if i > 1:
		_next = (_next + 1) % (PLAYERS - 2)
	_ears[i].stream = _heard[n]
	_ears[i].volume_db = 0.0
	_ears[i].pitch_scale = 1.0
	_ears[i].play()


## The light breathes: all of it within two tiles, none beyond nine.
func _hum() -> void:
	if _hums == null:
		return
	var k: float = clampf(1.0 - (Vector2(at.x, at.y).distance_to(hero.world) - 2.0) / 7.0, 0.0, 1.0)
	_hums.volume_db = linear_to_db(maxf(k, 0.0001))


## HE STANDS IN ITS LIGHT, and throws his own picture's shadow behind him, long, away from the wheel, shorter and fainter the further off he is.
func _throw_shadow() -> void:
	var w: Vector2 = hero.world
	var spr: Sprite2D = hero._sprite
	var on: bool = spr.visible and hero.visible
	if state == "throwing" and not hero.visible and _lit and _flyer.visible:
		w = _flyer_at
		spr = _flyer
		on = true
	var d := Vector2(w.x - at.x, w.y - at.y)
	var k := clampf(1.3 - d.length() / 5.2, 0.0, 1.0) * level
	_shadow.visible = on and d.y > 0.5 and k > 0.12 and state != "taking"
	if not _shadow.visible:
		return
	preload("res://scripts/ink.gd").wear(_shadow, spr.texture)
	_shadow.region_enabled = spr.region_enabled
	_shadow.region_rect = spr.region_rect
	_shadow.offset = spr.offset
	_shadow.scale = Vector2.ONE
	_shadow.modulate = Color(0.03, 0.04, 0.16, minf(0.62, 0.55 * k + 0.12))
	_shadow.self_modulate = Color(0, 0, 0, 1)
	# (a dot of his height lies so far over the floor as the light's own fall makes it: from its middle, over his head)
	var long := clampf(d.length() / (at.z - 0.5) * 0.9, 0.7, 2.4) / 39.2
	var away := d.normalized() * long
	var up := -Vector2((away.x - away.y) * Iso.HW, (away.x + away.y) * Iso.HH)
	var z: float = spr.scale.x
	_shadow.transform = Transform2D(Vector2(z, 0), up * z, Iso.to_screen(w.x, w.y))


# --- what flies about it ---

const STONE := [Color("#5e6096"), Color("#8288b6"), Color("#aeb4d0")]
const SPARK := [Color("#fffbe0"), Color("#ffc062"), Color("#e07030")]
## WHAT THE WIND OF A PLACE BRINGS OVER THE FLOOR: `c` its colours, `g` how fast it falls (below 0: it rises), `n` how much of it (1: 120 a second), `s` how large where it has no shape of
## its own (SHAPES), `long` how long a stroke it is drawn as (seconds of its way), `fast` how fast it comes, `lives` how long it stays; `with`: what else comes with it, `one` in so many.
const WIND := {
	"needles": {"c": [Color("#62b088"), Color("#9cd0a0"), Color("#dcecd0"), Color("#a8dcf0")], "g": 26.0},
	"drops": {"c": [Color("#c8a848"), Color("#f0d878"), Color("#6a7a40"), Color("#fff0b8")], "g": -6.0},
	"petals": {"c": [Color("#d8405c"), Color("#f07880"), Color("#f6d8d4"), Color("#fff6ee")], "g": 20.0},
	"sparks": {"c": [Color("#fff2c0"), Color("#ffc060"), Color("#f07830"), Color("#b84028")], "g": -14.0, "n": 1.5, "long": 0.045},
	"dust": {"c": [Color("#e8f0fc"), Color("#b0c8ec"), Color("#8098c8"), Color("#d0d8b0")], "s": Vector2(2, 2), "g": 6.0, "n": 0.9, "fast": 0.55},
	"feathers": {"c": [Color("#6478a0"), Color("#8094b8"), Color("#48587c"), Color("#a0b4cc")], "g": 12.0, "n": 0.7},
	"flames": {"c": [Color("#fff4c8"), Color("#ffd880"), Color("#e8a848"), Color("#a8904c")], "s": Vector2(2, 3), "g": -26.0, "n": 0.6, "fast": 0.6},
	"grit": {"c": [Color("#e8d4a8"), Color("#c8b088"), Color("#a08c78"), Color("#fff0d0")], "s": Vector2(3, 2), "g": 60.0, "n": 1.1},
	"snow": {"c": [Color("#ffffff"), Color("#dce8fc"), Color("#b8cce8"), Color("#f0f4ff")], "s": Vector2(3, 3), "g": 22.0, "n": 1.3},
	"sand": {"c": [Color("#ffd8a0"), Color("#f0a468"), Color("#d0744c"), Color("#a85048")], "g": 16.0, "n": 1.7, "long": 0.07, "fast": 1.5},
	"rain": {"c": [Color("#c8d4f0"), Color("#98acd8"), Color("#7084b8"), Color("#ffdc98")], "g": 170.0, "n": 1.4, "long": 0.05, "fast": 1.2},
	"water": {"c": [Color("#58b888"), Color("#a0e0b0"), Color("#2c7c68"), Color("#f0dc90")], "g": 46.0, "n": 0.9},
	"inks": {"c": [Color("#e8b83c"), Color("#4474cc"), Color("#c83c48"), Color("#f4ecd8")], "g": 24.0, "n": 0.9},
	"gauze": {"c": [Color("#f4ecdc"), Color("#dcd0d0"), Color("#b8b0c0"), Color("#c8d8b8")], "g": 14.0, "n": 0.6},
	"scraps": {"c": [Color("#58c880"), Color("#e8c050"), Color("#8c58b8"), Color("#e8f4d8")], "g": 18.0, "n": 0.9},
	"glass": {"c": [Color("#c8d8fc"), Color("#98a8e4"), Color("#e8e0fc"), Color("#7078c0")], "g": 34.0, "n": 0.9},
	"gold": {"c": [Color("#fff0b0"), Color("#f4c050"), Color("#d08c2c"), Color("#5868c8")], "s": Vector2(2, 2), "g": 8.0, "n": 1.2, "fast": 0.7},
	"threads": {"c": [Color("#c02c44"), Color("#e85860"), Color("#8c1c3c"), Color("#f0c8a8")], "g": 10.0, "n": 1.0},
	"tears": {"c": [Color("#f0c860"), Color("#fff0b0"), Color("#c08c34"), Color("#a86850")], "g": 40.0, "n": 0.8},
	"pages": {"c": [Color("#f4f0e4"), Color("#dcd6cc"), Color("#c4bcb8"), Color("#ffffff")], "g": 16.0, "n": 0.4, "lives": 1.4},
	"mist": {"c": [Color("#a8d4b0"), Color("#d8f0cc"), Color("#5c9890"), Color("#e8c060")], "g": 14.0, "n": 1.6},
	"leaves": {"c": [Color("#e88a34"), Color("#8cb83c"), Color("#c8d85c"), Color("#c0502c")], "g": 18.0, "n": 1.0},
	"squall": {"c": [Color("#ffffff"), Color("#cfe0f0"), Color("#a4c4dc"), Color("#e8f4f8")], "g": 26.0, "n": 1.7, "long": 0.055, "fast": 1.5},
	"spray": {"c": [Color("#f4fbf8"), Color("#c0dedc"), Color("#84b0b8"), Color("#fff0c8")], "g": 84.0, "n": 1.8, "long": 0.035, "fast": 1.45, "lives": 0.75, "with": "gull", "one": 0.07},
	"gull": {"c": [Color("#f6f4ee"), Color("#e2e4e8"), Color("#c4cad6"), Color("#ffffff")], "g": 8.0, "lives": 1.2},
	"embers": {"c": [Color("#fff0b0"), Color("#ff8c7a"), Color("#ff4f8a"), Color("#cc246e")], "g": -20.0, "n": 0.9, "long": 0.04, "fast": 0.7},
	"blots": {"c": [Color("#101828"), Color("#1b2940"), Color("#05060e"), Color("#40587a")], "s": Vector2(3, 3), "g": 70.0, "n": 0.4, "fast": 0.6},
	"scales": {"c": [Color("#c4c2c8"), Color("#a6a5b2"), Color("#dcd8d0"), Color("#8e8d9c")], "g": 2.0, "n": 0.24, "lives": 1.5},
}
## Which of them each floor has.
const WINDS := {1: "dust", 2: "feathers", 3: "sparks", 4: "flames", 5: "threads", 6: "grit", 7: "snow", 8: "sand", 9: "mist", 10: "drops", 11: "rain", 12: "water", 13: "inks", 14: "gauze", 15: "pages", 16: "petals", 17: "scraps", 18: "glass", 19: "gold", 20: "scales", 21: "leaves", 22: "squall", 23: "spray"}


func _r(a: float, b: float) -> float:
	return randf_range(a, b)


## A bit thrown: from a place on the screen `p`, `z` dots over the floor there.
func _bit(p: Vector2, z: float, v: Vector2, vz: float, lives: float, c: Color, size: Vector2, sort: String) -> void:
	if _bits.size() < 320:
		_bits.append({"p": p, "z": z, "v": v, "vz": vz, "born": _clock, "lives": lives, "c": c, "s": size, "sort": sort, "k": randf()})


## A place on its rim: `a` from the top, the way a clock goes; `r` how far out: on the screen, its foot on the floor and how high.
func _rim(a: float, r: float) -> Array:
	return [Iso.to_screen(at.x + sin(a) * r, at.y + 0.3), (at.z + cos(a) * r) * 39.2]


## The blade slaps from stone to stone: each time dust jumps out of the joints; and iron grinds on the wheels that bear it.
func _slaps() -> void:
	var now := _claps(pos)
	if state == "turning":
		if t >= 0.15 and not _rolls:
			_rolls = true
			_say("pt_roll")
		var clunk := clunks()
		if t >= clunk and t - get_process_delta_time() < clunk:
			_clunk()
		# (its sound tears as the light does: its blow lies 0.4 s after it begins, where the hole stands open)
		if t >= opens() - 0.4 and t - get_process_delta_time() < opens() - 0.4:
			_say("pt_open")
	if now == _was:
		return
	# (one take after another, never one twice; while they fly past only every second one; the last stone's clap is the CLUNK itself)
	if state == "turning" and t < (WARPS["jumps"] if warped else T["tip"]):
		var runs := 12.0 if warped else (pos_at(t) - pos_at(t - 0.02)) / 0.02   # (stones a second)
		if runs <= 11.0 or floori(now / 2.0) != floori(_was / 2.0):
			_clacks += 1
			_say("pt_clack_%d" % (_clacks % 5 + 1))
	_was = now
	for i in 3:
		var q := _rim(_r(-0.5, 0.5), _r(1.6, 2.2))
		_bit(q[0], q[1], Vector2(_r(-26, 10), _r(-4, 16)), _r(-10, 40), _r(0.35, 0.7), STONE[randi() % 3], Vector2(2, 2), "stone")
	for sgn in [-1.0, 1.0]:
		var q: Array = [Iso.to_screen(at.x + sgn * 1.65, at.y + 0.3), 34.0]
		for i in 2:
			_bit(q[0], q[1], Vector2(_r(-70, -10), _r(-10, 40)), _r(20, 90), _r(0.2, 0.45), SPARK[randi() % 3], Vector2(2, 1), "spark")


## CLUNK: all of it jolts, dust out of every joint, the floor's joints light up.
func _clunk() -> void:
	_say("pt_black" if big else "pt_lock")
	if hero.has_method("kick"):
		hero.kick(5.0)
	for i in 34:
		var a := _r(-PI, PI)
		var q := _rim(a, _r(1.5, 2.3))
		_bit(q[0], q[1], Vector2(_r(-40, 20) + sin(a) * 30.0, _r(-10, 30)), _r(-10, 60) + cos(a) * 30.0, _r(0.4, 0.9), STONE[randi() % 3], Vector2(2, 2) if randf() < 0.7 else Vector2(3, 3), "stone")


## WHAT DRIFTS IN IT AT REST (src/art/portal_drift.ts): at most four, never two of a kind: two near, that come in behind the stones on one side and go out behind them on the other; two far, half
## as large, that come up out of the blue and are swallowed again by the rags of light. And seldom, once in a minute or so, somebody's gloved hand. When it turns, all of it is flung out.
const ROUNDS := 3.0         # (seconds one takes to turn over)
const HAND_FPS := 10.0
const EYE_AT := Vector2(83, 112)
var _things: Array = []
var _hand_in := 22.0
var _hand_at := -1.0
var _out := 0.0
func _thing(far: bool, age := 0.0) -> void:
	var kinds: int = _shared["drift"]["kinds"].size()
	var k := randi() % kinds
	while _things.any(func(q): return q["k"] == k):
		k = (k + 1) % kinds
	var a := _r(-PI, PI)
	# (near: across it, past its middle on one side; far: a slow turn about the deep)
	_things.append({"k": k, "far": far, "a": a, "b": a + PI + _r(0.4, 0.9) * (1.0 if randf() < 0.5 else -1.0), "r": _r(0.42, 0.72), "lives": _r(13.0, 17.0) if far else _r(10.0, 13.0), "age": age, "turn": _r(0.0, 1.0), "way": 1.0 if randf() < 0.5 else -1.0, "wait": 0.0 if age > 0.0 else _r(0.3, 3.0)})


func _drifts(dt: float) -> void:
	var lies: Array = []
	var large: Array = []
	for i in 5:
		lies.append(Vector4.ZERO)
		large.append(Vector4.ZERO)
	_out = _out + dt * 2.2 if spin > 0.02 else 0.0
	if state == "still" and _things.is_empty():
		for i in 4:
			_thing(i < 2, _r(2.0, 7.0))
	var D: Dictionary = _shared["drift"]
	var mid := Vector2(_shared["mouth"][0], _shared["mouth"][1]) * 0.5
	for i in _things.size():
		var q: Dictionary = _things[i]
		if q["wait"] > 0.0:
			q["wait"] -= dt
			continue
		q["age"] += dt
		q["turn"] = fposmod(float(q["turn"]) + dt / ROUNDS * float(q["way"]) * (1.0 + 2.0 * spin), 1.0)
		var u := clampf(float(q["age"]) / float(q["lives"]), 0.0, 1.0)
		var p: Vector2
		var veil := 99.0
		if q["far"]:
			var a: float = float(q["a"]) + float(q["way"]) * u * 2.6
			p = Vector2(sin(a), -cos(a)) * (float(q["r"]) * (0.35 + 0.75 * u))
			veil = roundf(lerpf(-1.0, 5.0, smoothstep(0.0, 0.22, u) * (1.0 - smoothstep(0.8, 1.0, u))))
		else:
			var a := Vector2(sin(q["a"]), -cos(q["a"])) * 1.42
			var b := Vector2(sin(q["b"]), -cos(q["b"])) * 1.42
			p = a.lerp(b, u) * (1.0 - 0.25 * sin(u * PI)) + (b - a).orthogonal() * 0.10 * sin(u * PI) * float(q["way"])
		p *= 1.0 + 3.0 * _out * _out
		var n := int(float(q["turn"]) * int(D["turns"])) % int(D["turns"])
		var box: float = D["box"][1 if q["far"] else 0]
		var c: Array = D["cells"][(D["kinds"].size() * int(D["turns"]) if q["far"] else 0) + int(q["k"]) * int(D["turns"]) + n]
		var at_ := (mid + Vector2(p.x * 54.0, p.y * 66.0 + p.x * 27.0) - Vector2(box, box) * 0.5).round() + Vector2(c[4], c[5])
		lies[i] = Vector4(at_.x, at_.y, c[0], c[1])
		large[i] = Vector4(c[2], c[3], veil, 0.0)
	for i in range(_things.size() - 1, -1, -1):
		if _things[i]["age"] >= _things[i]["lives"]:
			var far: bool = _things[i]["far"]
			_things.remove_at(i)
			if state == "still":
				_thing(far)
				_things.insert(i, _things.pop_back())
	if _out > 1.2 or state == "open":
		_things.clear()
	# (the hand)
	if state == "still" and _hand_at < 0.0:
		_hand_in -= dt
		if _hand_in <= 0.0:
			_hand_at = 0.0
			_hand_in = _r(48.0, 75.0)
	if _hand_at >= 0.0:
		_hand_at += dt * HAND_FPS
		var F: Array = _shared["hand"]["cells"]
		if _hand_at >= F.size() or _out > 0.6 or state == "open":
			_hand_at = -1.0
		else:
			var c: Array = F[int(_hand_at)]
			lies[4] = Vector4(mid.x + c[4], mid.y + c[5], c[0], c[1])
			large[4] = Vector4(c[2], c[3], 99.0, 0.0)
	# (THE HOLLOW WOOD: between the firs one gold eye opens, finds him, and there are only the firs again)
	if state in ["open", "taking"] and shows >= 0 and int(_shared["places"][shows]) == 9:
		var s := (t if state == "open" else stays() + t) if not holds else 0.6
		var wide := smoothstep(0.12, 0.3, s) * (1.0 - smoothstep(0.86, 0.96, s))
		if wide > 0.02:
			var n := 0 if wide < 0.3 else 1 if wide < 0.6 else 2 if wide < 0.9 else 3 if s < 0.42 else 4 if Iso.to_screen(hero.world.x, hero.world.y).x < middle().x + 10.0 else 5
			var c: Array = _shared["hand"]["eye"][n]
			lies[4] = Vector4(EYE_AT.x + c[4], EYE_AT.y + c[5], c[0], c[1])
			large[4] = Vector4(c[2], c[3], 99.0, 1.0)
	_deep.set_shader_parameter("lies", lies)
	_deep.set_shader_parameter("large", large)


var _due := 0.0
## The place's own wind, out of the light and over the floor.
func _wind(dt: float, k: float) -> void:
	var brings: String = gives if gives != "" else "needles"
	_due += dt * 120.0 * k * float(WIND[brings].get("n", 1.0))
	while _due > 1.0:
		_due -= 1.0
		var sort: String = WIND[brings]["with"] if WIND[brings].has("with") and randf() < float(WIND[brings]["one"]) else brings
		var W: Dictionary = WIND[sort]
		var a := _r(-PI, PI)
		var r := sqrt(randf()) * 1.35
		var fast := _r(90, 210) * float(W.get("fast", 1.0))
		var v := Vector2(-2.0, 1.0).normalized() * fast + Vector2(_r(-40, 40), _r(-12, 26))
		_bit(Iso.to_screen(at.x + sin(a) * r, at.y + 0.2), (at.z + cos(a) * r) * 39.2, v, _r(-20, 26), _r(0.9, 1.9) * float(W.get("lives", 1.0)), W["c"][randi() % 4], W.get("s", Vector2(2, 2)), sort)


## At rest it breathes: now and then a rag of its light comes off the rim and goes out over the floor.
func _breath(dt: float) -> void:
	_due += dt * 9.0
	while _due > 1.0:
		_due -= 1.0
		var a := _r(-PI, PI)
		var q := _rim(a, _r(1.1, 1.5))
		_bit(q[0], q[1], Vector2(-2.0, 1.0).normalized() * _r(14, 46) + Vector2(_r(-8, 8), _r(-6, 6)), _r(-4, 16), _r(0.8, 1.8), _light_of(6 if randf() < 0.6 else 7), Vector2(2, 2), "mote")


func _light_of(n: int) -> Color:
	var c: Array = _shared["lights"][hue][n]
	return Color8(int(c[0]), int(c[1]), int(c[2]))


func _fly(dt: float) -> void:
	var left: Array = []
	for b in _bits:
		if _clock - float(b["born"]) > float(b["lives"]):
			continue
		var heavy: bool = b["sort"] in ["stone", "spark"]
		if heavy:
			b["vz"] -= 420.0 * dt
		else:
			# (carried: it eddies, sinks, and slides on along the floor)
			b["vz"] = lerpf(b["vz"], -float(WIND.get(b["sort"], WIND["needles"])["g"]) + 26.0 * sin(_clock * 5.0 + b["k"] * 40.0), minf(1.0, dt * 3.0))
			b["v"] += Vector2(sin(_clock * 4.0 + b["k"] * 30.0) * 60.0, cos(_clock * 3.0 + b["k"] * 20.0) * 26.0) * dt
			b["v"] *= 1.0 - 0.7 * dt
		b["p"] += b["v"] * dt
		b["z"] += b["vz"] * dt
		if b["z"] <= 0.0:
			b["z"] = 0.0
			if heavy:
				b["vz"] = -b["vz"] * 0.35 if b["vz"] < -40.0 else 0.0
				b["v"] *= 0.5
		left.append(b)
	_bits = left


func _draw_live() -> void:
	_draw_smoke()
	for b in _bits:
		var u: float = (_clock - float(b["born"])) / float(b["lives"])
		var q: Vector2 = (b["p"] - Vector2(0, b["z"])).round()
		var c: Color = b["c"]
		var z: Vector2 = b["s"]
		var sort: String = b["sort"]
		if SHAPES.has(sort) or sort == "gull":
			# (it turns over as it goes; the last of it is only a speck; a gull's feather is a feather)
			var like := "feathers" if sort == "gull" else sort
			var L: Array = NEAR[like] if NEAR.has(like) and float(b["k"]) > 0.62 else SHAPES[like]
			var turn := int(_clock * float({"drops": 6.0, "scales": 14.0}.get(sort, 9.0)) + b["k"] * 8.0) % L.size()
			if u > 0.86:
				_live.draw_rect(Rect2(q, Vector2(2, 1)), c)
			else:
				_shape(L[turn], q, {"l": c.lightened(0.28), "L": c, "m": c.darkened(0.34), "k": Color("#14121c") if sort == "pages" else Color("#2a0a28"), "w": Color.WHITE, "b": Color("#4a3a50")})
		elif sort == "mote":
			if u < 0.75 or int(_clock * 20.0) % 2 == 0:
				_live.draw_rect(Rect2(q, z if u < 0.5 else Vector2.ONE), c)
		elif sort == "spark" or float(WIND.get(sort, {}).get("long", 0.0)) > 0.0:
			if u < 0.85:
				# (a stroke the way it flies, white at its head)
				var back: Vector2 = (b["v"] - Vector2(0, b["vz"])) * (0.02 if sort == "spark" else float(WIND[sort]["long"]))
				_live.draw_line(q - back.round(), q, c.darkened(0.2), 1.0)
				_live.draw_rect(Rect2(q, Vector2(2, 2) if sort in ["spark", "sparks"] else Vector2(2, 1)), c)
		elif WIND.has(sort):
			# (a speck of its own: it glints as it turns, and grows less)
			var less := 1.0 if u > 0.7 else 0.0
			_live.draw_rect(Rect2(q, (z - Vector2(less, less)).clamp(Vector2.ONE, z)), c.lightened(0.5) if int(_clock * 9.0 + float(b["k"]) * 17.0) % 7 == 0 else c)
		else:
			_live.draw_rect(Rect2(q, z), c)
			if z.x > 2:
				_live.draw_rect(Rect2(q + Vector2(0, z.y - 1), Vector2(z.x, 1)), c.darkened(0.35))


## THE WIND'S OWN SHAPES, as they turn over: a leaf broad, half on edge, on edge, seen from beneath; a petal so; a small moth, pale grey, its wings open, closing, shut, opening.
const SHAPES := {
	"needles": [["...lL", ".lLLm", "lLmm.", "mm..."], ["..lL.", "lLmm.", "m...."], ["...l", ".lm.", "m..."], [".mm..", "mmlm.", ".mlLl", "...l."]],
	"mist": [["...lL", ".lLLm", "lLmm.", "mm..."], ["..lL.", "lLmm.", "m...."], ["...l", ".lm.", "m..."], [".mm..", "mmlm.", ".mlLl", "...l."]],
	"leaves": [["...lL.", ".lLLLm", "lLLLm.", ".mLm..", "b....."], ["..lLL.", "bLLLLm", ".mmm.."], ["...lL", ".lLm.", "bm..."], [".mmm..", "mmlLm.", ".mLLLb", "..lL.."]],
	"petals": [[".lL.", "lLLm", "lLmm", ".mm."], ["lLL.", ".mmm"], ["lLm."], [".mm.", "mmlm", ".lL."]],
	"scales": [["lLl.k.lLl", "LLmLkLmLL", ".LLLkLLL.", ".mLL.LLm."], [".lL.k.Ll.", ".LmLkLmL.", "..LLkLL..", "..m...m.."], ["...l.l...", "...LkL...", "...mkm...", "....k...."], [".lL.k.Ll.", ".LmLkLmL.", "..LLkLL..", "..m...m.."]],
	"drops": [[".l.", "lLl", ".l."], [".L.", "LwL", ".L."], [".l.", "lLl", ".l."], [".m."]],
	"water": [[".l.", "lLL", "LLm", ".m."], [".L.", "lwL", "LLm", ".m."], ["lL.", "LLm", ".m."]],
	"tears": [[".l.", "lLL", "LLm", ".m."], [".L.", "lwL", "LLm", ".m."], ["lL.", "LLm", ".m."]],
	"feathers": [["....lL", "..lLm.", ".lLmm.", "bLm...", "b....."], ["..lL..", ".LLLm.", "bmmm.."], ["b.....", ".mm...", ".mlLm.", "...lLL"], [".lL...", "bLLLm.", "..mmm."]],
	"inks": [["lLL", "LLm", ".m."], ["lLLL", ".mm."], [".mm", "mLl", "mm."], ["LL", "mm"]],
	"gauze": [["ll.....", ".lLL...", "...LLm.", ".....mm"], ["..lLL..", "lL...Lm", "......m"], [".....lL", "..lLLm.", "lLm...."], ["l.....m", "LL..LLm", "..LL..."]],
	"scraps": [["lL.", "LLm", ".mm"], ["lLm"], [".mm", "mlL", "lL."], ["Lm", "Lm"]],
	"snow": [[".l.", "lLl", ".l."], ["lL", "Ll"], [".l.", "lLl", ".l."], [".l.", "lLl", ".l."]],
	"glass": [["..l", ".lL", "lLm", "Lm."], ["l", "w", "L", "m"], ["lL..", ".Lwm", "..mm"], ["w", "m"]],
	"threads": [["ll....", "..L...", ".L..mm", "..LLm."], [".lLL..", "l...L.", "....mm"], ["...lL.", ".LL..m", "l....."], ["l..LL.", ".LL..m"]],
	"pages": [["lllllL.", "lkkkkL.", ".lllllL", ".lkkllL", ".lkkkkL", "..LLLLm"], [".lllLL.", "lkkllLm", ".LLLmm."], ["LLLmmm", ".mmmm."], ["..lllL.", ".lkkkLm", "llkkLm.", "LLLLm.."]],
}
## (the near ones, one in three)
const NEAR := {
	"feathers": [["......llL", "....llLLm", "..llLLLm.", ".lLLLmm..", "bLmmm....", "b........"], ["...lLLL..", ".lLLLLLm.", "bLLmmm...", "b........"], ["b........", ".mmm.....", ".mLLLll..", "..mmLLLl.", "....mLLlL"], [".llL.....", "lLLLLm...", "bmLLLLLm.", "...mmmm.."]],
	"threads": [["lll......", "...L.....", "..LL..mm.", ".L...L..m", "..LLL...."], [".lLLl....", "l....L...", "......L.m", ".......mm"], ["....lLL..", ".LLL...L.", "l......m.", ".l......."], ["l...LLL..", ".LLL...L.", "........m"]],
	"pages": [["llllllll..", "lkkkkkkL..", "llllllllL.", ".lkkkkllL.", ".lllllllL.", ".lkkkkkklL", "..LLLLLLLm"], ["..lllllL..", "llkkkkkLm.", "lkkkkllLLm", "LLLLLLmm.."], [".LLLLmmm..", "mmmm...mmm"], ["...lllllL.", "..lkkkkkLm", ".llllllLm.", "lkkkkkLm..", "LLLLLLm..."]],
	"scraps": [["lLL.", "LLLm", ".LLm", "..mm"], ["lLLm", ".mm."], ["..mm", ".mLl", "mLl.", "ll.."], ["LLm", "LLm"]],
	"inks": [[".lL.", "lLLL", "LLLm", ".mm."], ["lLLLL", ".mmm."], ["..mm", ".mLl", "mLL.", ".m.."], ["LLm", "LLm"]],
	"glass": [["...l", "..lw", ".lLL", "lLLm", "LLm.", "m..."], [".l", "lw", "LL", "Lm", "m."], ["lL....", ".LwLL.", "..LLmm"], ["wl", "Lm"]],
	"leaves": [["....lLL..", "..lLLLLm.", ".lLLlLLLm", "lLLlLLmm.", ".mLLmm...", "bbm......"], ["...lLLL..", ".lLLLLLm.", "bLlmmmm..", "b........"], ["....lLL", "..lLLm.", ".bmm...", "b......"], [".mmm.....", "mmlLLm...", ".mLLLLLm.", "..mmLLLbb", "....lL..."]],
	"needles": [["....lLL.", "..lLLLLm", ".lLLlLmm", "lLllLmm.", "bmmmm...", "b......."], ["..lLL..", ".lLLLm.", "bLmmm..", "b......"], ["....lL", "..lmm.", "bmm..."], ["b..mmm..", ".mmmllm.", ".mmlLLm.", "..mLLl..", "...ll..."]],
	"petals": [["..lLL.", ".lLLLL", "lLLLmm", "lLLmm.", ".mmm.."], [".lLLl.", "lLLLmm", ".mmmm."], ["lLLlm.", ".mmmm."], ["..mm..", ".mmlm.", "mmlLLm", ".mLLl.", "..ll.."]],
	"scales": [[".lLl.k.k.lLl.", "lLLLl.k.lLLLl", "LLmLLlkLLLmLL", ".LLLLLkLLLLL.", "..mLLLkLLLm..", ".mLLL.k.LLLm.", "..mm.....mm.."], ["...lL.k.Ll...", "..lLLl.lLLl..", "..LmLLkLLmL..", "...LLLkLLL...", "...mLLkLLm...", "....m.k.m...."], [".....k.k.....", "....lL.Ll....", "....LLkLL....", "....mLkLm....", ".....mkm.....", "......k......"], ["...lL.k.Ll...", "..lLLl.lLLl..", "..LmLLkLLmL..", "...LLLkLLL...", "...mLLkLLm...", "....m.k.m...."]],
}
func _shape(L: Array, q: Vector2, inks: Dictionary) -> void:
	for y in L.size():
		var row: String = L[y]
		var x := 0
		while x < row.length():
			var c := row[x]
			var n := 1
			while x + n < row.length() and row[x + n] == c:
				n += 1
			if c != ".":
				_live.draw_rect(Rect2(q.x + x - row.length() / 2, q.y + y - L.size(), n, 1), inks[c])
			x += n


## His little shadow under him while he is in the air, the smaller the higher.
func _flyer_shadow() -> void:
	_draw_furrow()
	# (lit by the wheel in the air, the long shade it throws is enough)
	if _flyer != null and _flyer.visible and not (_lit and _flyer_z > 1.0):
		var r := 15.0 * clampf(1.0 - _flyer_z / 170.0, 0.4, 1.0)
		var f := Iso.to_screen(_flyer_at.x, _flyer_at.y)
		for y in range(-int(r * 0.42), int(r * 0.42) + 1):
			var w := roundf(sqrt(maxf(0.0, 1.0 - pow(y / (r * 0.42), 2.0))) * r)
			_floor.draw_rect(Rect2(roundf(f.x) - w, roundf(f.y) + y, w * 2.0, 1), Color(0.03, 0.04, 0.16, 0.45))


# --- he goes in, he comes out ---

## His picture as he is drawn away or thrown: [texture, its corner from his feet, how large]. `list`: which of his moves, `k` how far through it (0 to 1).
var _pic: Array = []
func _snap(list: int, k: float) -> void:
	var side: int = hero._side
	var art = hero._town_moves(side, list) if list >= 0 else null
	if art == null or art.count(side, list) == 0:
		_pic = [hero._sprite.texture, hero._sprite.offset, absf(hero._sprite.scale.x)]
		return
	var n: int = art.count(side, list)
	var g: Dictionary = art.frame(side, list, clampi(int(k * n), 0, n - 1))
	_pic = [g["tex"], g["offset"], float(g["scale"])]


## DRAWN OUT LONG: his picture row by row, each on its own way between his feet's place `foot` and the middle of the light: how far each is there (`way`, from
## his head's row 0 to his feet's 1), thinner and brighter the nearer it is.
func _long(foot: Vector2, to: Vector2, way: Callable) -> void:
	if _pic.is_empty():
		return
	var tex: Texture2D = _pic[0]
	var z: float = _pic[2]
	var size := tex.get_size()
	var rows := int(size.y)
	var c: Array = _shared["lights"][hue][7]
	var bright := Color(float(c[0]) / 255.0, float(c[1]) / 255.0, float(c[2]) / 255.0)
	var spot := func(r: int) -> Vector2:
		return (foot + Vector2(0, (_pic[1].y + r) * z)).lerp(to, way.call(float(r) / rows))
	for r in rows:
		var a: Vector2 = spot.call(r)
		var b: Vector2 = spot.call(r + 1)
		var q: float = way.call(float(r) / rows)
		if q >= 0.995:
			continue
		var n := maxi(1, absi(roundi(b.y) - roundi(a.y)))
		var thin := 1.0 - 0.72 * q * q
		for k in n:
			var p := a.lerp(b, float(k) / n)
			var w: float = size.x * z * thin
			var x: float = p.x + (_pic[1].x * z + size.x * z * 0.5) * thin - w * 0.5
			_taken.draw_texture_rect_region(tex, Rect2(roundf(x), roundf(a.y) + (k if b.y >= a.y else -k), w, 1), Rect2(0, r, size.x, 1), Color.WHITE.lerp(Color(1.0 + bright.r * 1.6, 1.0 + bright.g * 1.6, 1.0 + bright.b * 1.6), q))


func _draw_taken() -> void:
	if _taking >= 0.0:
		var u := _taking
		var foot := Iso.to_screen(hero.world.x, hero.world.y)
		_long(foot, middle() + Vector2(6, 2), func(r: float) -> float: return pow(clampf(u * 1.75 - r * 0.75, 0.0, 1.0), 1.8))
		# (the light takes hold of him: threads of it that run from him into the middle)
		var c: Array = _shared["lights"][hue][7]
		for i in 14:
			var a := fposmod(u * 1.6 + i * 0.37, 1.0)
			var p := (foot - Vector2(8 - (i * 7) % 24, 8 + (i * 13) % 44)).lerp(middle(), a * a)
			var q := (foot - Vector2(8 - (i * 7) % 24, 8 + (i * 13) % 44)).lerp(middle(), minf(1.0, a * a + 0.07))
			_taken.draw_line(p.round(), q.round(), Color8(int(c[0]), int(c[1]), int(c[2])), 2.0 if i % 3 == 0 else 1.0)
	elif state == "throwing" and not _own.is_empty():
		if _thrown < FLIES + ROLLS:
			var now := _own_now(_thrown)
			var w := int(_own["w"])
			var h := int(_own["h"])
			# (white as he leaves the light, his own colours before he is half way)
			var glare := clampf(1.0 - _thrown / 0.14, 0.0, 1.0)
			_taken.draw_texture_rect_region(_own["tex"], Rect2((now[1] + Vector2(_own["off"][0], _own["off"][1])).round(), Vector2(w, h)), Rect2(int(now[0]) * w, int(_own["row"]) * h, w, h), Color.WHITE.lerp(Color(2.6, 3.0, 3.0), glare))


# --- THROWN HOME ---

const LANDS := Vector2(-0.4, 2.9)  # (how far before the wheel he stands at last; and where he first comes down, if he rolls from there)
const DOWN := Vector2(-0.05, 1.55)
var _own := {}                      # (the Warrior's own pictures of it: {tex, w, h, off, row}; empty: HOMES)
func _own_flight() -> Dictionary:
	# (THE HEROES FIRST: drawn new he flies as the others do, in his own new pictures: HOMES "warrior_new")
	if hero.cls != "warrior" or hero.First.on("warrior") or hero.arms() != "" or not ResourceLoader.exists(HOME + "flight_warrior.png"):
		return {}
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(HOME + "flight_warrior.json"))
	d["tex"] = load(HOME + "flight_warrior.png")
	# (painted anew, or as today)
	d["row"] = 1 if preload("res://scripts/warrior_moves.gd").ON or preload("res://scripts/warrior_anew.gd").group("warrior", "") != "warrior" else 0
	return d


## Which of them he is in, `s` seconds after it threw him, and where his feet's place is on the screen.
func _own_now(s: float) -> Array:
	if s < FLIES:
		return [0 if s < FLIES * 0.5 else 1, _throw_foot(s / FLIES)]
	var u := clampf((s - FLIES) / ROLLS, 0.0, 1.0)
	var a := Iso.to_screen(at.x + DOWN.x, at.y + DOWN.y)
	return [2 + mini(int(u * int(_own["rolls"])), int(_own["rolls"]) - 1), a.lerp(Iso.to_screen(at.x + LANDS.x, at.y + LANDS.y), 1.0 - (1.0 - u) * (1.0 - u))]


## EACH HIS OWN WAY HOME. A list of what he does, one after another: `l` which of his own lists (HOME_LISTS for the six of old), from `a` to `b` of it, over `d` seconds; `r` turned from so many
## degrees to so many (head over heels: more than a whole turn), about a place `c` dots over his feet; `p` from where to where (tiles from the wheel), `z` how high from and to, `up` how high it
## goes between; `wheel`: he faces it; `gone`: he is not to be seen; `do`: what happens as it begins (_does). In the air, the fall; on the floor, his roll; and then half a second that is his alone.
const OUT := Vector2(0.0, 0.3)
const HOMES := {
	"warrior": [{"d": 0.12, "l": "struck_b", "a": 0.95, "b": 1.0}, {"d": 0.5, "l": "struck_b", "a": 0.45, "b": 0.7, "wheel": true, "do": "draws"}],
	"warrior_new": [{"d": 0.52, "l": "roll", "a": 0.12, "b": 0.5, "r": [-30, -330], "c": 22, "p": [0.0, 1.0], "fly": true}, {"d": 0.40, "l": "roll", "a": 0.5, "b": 0.99, "do": "down"}, {"d": 0.5, "l": "struck_b", "a": 0.45, "b": 0.7, "wheel": true, "do": "draws"}],
	"ranger": [{"d": 0.30, "l": "struck_b", "a": 0.4, "b": 0.5, "r": [-60, -250], "p": [0.0, 0.62], "fly": true}, {"d": 0.22, "l": "roll", "a": 0.0, "b": 0.2, "r": [-250, -360], "c": 16, "p": [0.62, 1.0], "fly": true},
		{"d": 0.42, "l": "roll", "a": 0.0, "b": 0.3, "r": [0, -360], "c": 13, "slide": true, "do": "down"}, {"d": 0.40, "l": "roll", "a": 0.4, "b": 1.0}, {"d": 0.34, "l": "stand", "a": 0.0, "b": 0.1}, {"d": 0.42, "l": "struck_b", "a": 0.1, "b": 1.0}],
	"mage": [{"d": 0.46, "l": "struck_b", "a": 0.3, "b": 0.6, "r": [-20, -180], "c": 34, "p": [0.0, 1.0], "z": [50, 40], "up": 30.0}, {"d": 0.42, "l": "struck_b", "a": 0.6, "b": 0.6, "r": [-180, -180], "c": 34, "z": [40, 38], "do": "stops"},
		{"d": 0.34, "l": "struck_f", "a": 0.4, "b": 0.9, "r": [-180, -360], "c": 34, "z": [38, 30]}, {"d": 0.42, "l": "stand", "a": 0.0, "b": 0.1, "z": [30, 0]}, {"d": 0.2, "l": "stand", "a": 0.1, "b": 0.14, "do": "steps"}],
	"warlock": [{"d": 0.52, "l": "struck_b", "a": 0.3, "b": 0.5, "r": [-30, -350], "p": [0.0, 1.0], "fly": true}, {"d": 0.42, "l": "fall", "a": 0.80, "b": 0.86, "do": "down"}, {"d": 0.26, "l": "fall", "a": 0.4, "b": 0.2}, {"d": 0.34, "l": "light", "a": 0.0, "b": 0.1},
		{"d": 0.5, "l": "light", "a": 0.1, "b": 0.7, "do": "alight"}],
	"brawler": [{"d": 0.52, "l": "struck_f", "a": 0.22, "b": 0.42, "r": [-40, -360], "p": [0.0, 1.0], "fly": true}, {"d": 0.36, "l": "fall", "a": 0.86, "b": 0.93, "do": "fist"}, {"d": 0.24, "l": "fall", "a": 0.4, "b": 0.2},
		{"d": 0.7, "l": "struck_f", "a": 0.2, "b": 0.42, "wheel": true, "do": "shout"}],
	"tinkerer": [{"d": 0.52, "l": "struck_f", "a": 0.25, "b": 0.5, "r": [30, 385], "p": [0.0, 1.0], "fly": true}, {"d": 0.50, "l": "fall", "a": 0.27, "b": 0.34, "do": "down"}, {"d": 0.42, "l": "fall", "a": 0.56, "b": 0.62}, {"d": 0.34, "l": "fall", "a": 0.26, "b": 0.0}],
	"assassin": [{"d": 0.36, "l": "roll", "a": 0.12, "b": 0.5, "r": [-40, -300], "c": 18, "p": [0.0, 0.66], "fly": true}, {"d": 0.62, "gone": true, "l": "stand", "a": 0.0, "b": 0.0, "do": "smoke"}, {"d": 1.05, "l": "stand2", "a": 0.12, "b": 0.72, "do": "there"}],
	# (drawn new: out of the smoke he flicks his blades clean, and stands as he does in town)
	"assassin_new": [{"d": 0.36, "l": "roll", "a": 0.12, "b": 0.5, "r": [-40, -300], "c": 18, "p": [0.0, 0.66], "fly": true}, {"d": 0.62, "gone": true, "l": "stand", "a": 0.0, "b": 0.0, "do": "smoke"}, {"d": 0.73, "l": "flick", "a": 0.0, "b": 0.99, "do": "there"}, {"d": 0.32, "l": "town_stand", "a": 0.0, "b": 0.13}],
	"cannoneer": [{"d": 0.52, "l": "roll", "a": 0.22, "b": 0.5, "r": [-20, -330], "c": 26, "p": [0.0, 1.0], "fly": true}, {"d": 0.36, "l": "fall", "a": 0.20, "b": 0.3, "do": "down"}, {"d": 0.30, "l": "fall", "a": 0.42, "b": 0.36, "do": "goes_off", "p": [1.0, 0.82]},
		{"d": 0.46, "l": "struck_b", "a": 0.45, "b": 1.0, "p": [0.82, 0.82]}],
	"cleric": [{"d": 0.52, "l": "roll", "a": 0.15, "b": 0.6, "r": [-30, -300], "c": 18, "p": [0.0, 1.0], "fly": true}, {"d": 0.44, "l": "roll", "a": 0.62, "b": 0.86, "do": "down"}, {"d": 0.24, "l": "roll", "a": 0.86, "b": 0.99}, {"d": 0.36, "l": "struck_f", "a": 0.12, "b": 0.6, "do": "ping"},
		{"d": 0.3, "l": "struck_f", "a": 0.6, "b": 1.0}],
	"gladiator": [{"d": 0.52, "l": "roll", "a": 0.18, "b": 0.5, "r": [-30, -300], "c": 20, "p": [0.0, 1.0], "fly": true}, {"d": 0.36, "l": "roll", "a": 0.52, "b": 0.99, "do": "down"}, {"d": 0.52, "l": "stand2", "a": 0.1, "b": 0.45, "do": "salutes"}, {"d": 0.46, "l": "roll", "a": 0.09, "b": 0.1},
		{"d": 0.2, "l": "stand2", "a": 0.9, "b": 0.99}],
	"necromancer": [{"d": 0.86, "l": "town_stand", "a": 0.0, "b": 0.3, "p": [0.0, 1.0], "z": [50, 0], "smooth": true}, {"d": 0.7, "l": "stand2", "a": 0.2, "b": 0.7}],
	"spellslinger": [{"d": 0.52, "l": "roll", "a": 0.1, "b": 0.45, "r": [-30, -330], "c": 18, "p": [0.0, 1.0], "fly": true}, {"d": 0.40, "l": "roll", "a": 0.5, "b": 0.99, "do": "down"}, {"d": 0.9, "l": "reload", "a": 0.05, "b": 0.72, "do": "twirls"}],
	# (designed new, six_art.gd NECRO_NEW: a list painted for it, thirty pictures a second, with the way she goes in it: src/art/necro_new_moves.ts HOME, HOME_AT. `drags`: from which of them to
	#  which her scythe's butt is on the flags: _drag; `lit`: the wheel's light lies on her and throws her shade all the way, as it does the moment after)
	# (drawn new, the Raven Queen: down on both her wings, and they close as her feet are on the floor)
	# (the Demon drawn new: out of it with his wings and his claws flung open, down on all fours, his claws dug in till he stands)
	"beast": [{"d": 0.7, "l": "tap3", "a": 0.47, "b": 0.62, "p": [0.0, 0.82], "z": [56, 0]}, {"d": 0.46, "l": "halt", "a": 0.0, "b": 0.99, "p": [0.82, 1.0]}, {"d": 0.4, "l": "stand", "a": 0.0, "b": 0.14}],
	"raven": [{"d": 0.95, "l": "glide", "a": 0.0, "b": 0.68, "p": [0.0, 1.0], "z": [56, 0], "smooth": true}, {"d": 0.3, "l": "glide", "a": 0.7, "b": 0.99}, {"d": 0.4, "l": "town_stand", "a": 0.0, "b": 0.14}],
	"necromancer_new": [{"lit": true, "d": 8 / 30.0, "l": "home", "a": 0.0, "b": 8 / 58.0, "p": [0.0, 1.0], "z": [30, 0], "up": 6.0}, {"d": 18 / 30.0, "l": "home", "a": 8.01 / 58.0, "b": 26 / 58.0, "slide": true, "do": "scrapes", "drags": [9, 25]},
		{"d": 5 / 30.0, "l": "home", "a": 26.01 / 58.0, "b": 31 / 58.0}, {"d": 5 / 30.0, "l": "home", "a": 31.01 / 58.0, "b": 36 / 58.0, "do": "plants"}, {"d": 7 / 30.0, "l": "home", "a": 36.01 / 58.0, "b": 43 / 58.0, "do": "rises"},
		{"d": 15 / 30.0, "l": "home", "a": 43.01 / 58.0, "b": 1.0}],
}
const HOME_LISTS := {"stand": 0, "struck_f": 46, "struck_b": 47, "fall": 57, "roll": 45, "light": 45}
var _home: Array = []
var _sides := [0, 0]         # (which of his eight sides one sees as he comes from it, and as he looks back at it)
var _lit := false
var _flyer: Sprite2D
var _flyer_at := Vector2.ZERO
var _flyer_z := 0.0


## Whose way home it is: his own; the Necromancer's designed new, where her pictures of it are.
func _whose() -> String:
	if hero.cls in ["warrior", "assassin"] and hero.First.on(hero.cls):
		return hero.cls + "_new"
	if hero.cls == "necromancer" and hero.First.on(hero.cls):
		return "raven"
	if hero.cls == "demon" and hero.First.on(hero.cls):
		return "beast"
	return "necromancer_new" if hero.cls == "necromancer" and hero.art.named("home") >= 0 else hero.cls


func _begin_home() -> void:
	_stood = Vector2.INF
	_furrow = []
	_lit = false
	_home = HOMES.get(_whose(), HOMES["warrior"] if not _own.is_empty() else HOMES["ranger"])
	if hero.cls == "warrior" and _own.is_empty() and _whose() != "warrior_new":
		# (with another weapon in his hands: his own pictures of that one)
		_home = HOMES["ranger"].slice(0, 4) + HOMES["warrior"].slice(1)
	_lit = _home[0].get("lit", false)
	for i in 2:
		hero._turn(Vector2(0, 1 - 2 * i))
		_sides[i] = hero._side
	hero._turn(Vector2(0, 1))
	hero._side = _sides[0]
	if _hangs != null:
		_hangs.done()
		_hangs = null
	if _flyer == null:
		_flyer = Sprite2D.new()
		_flyer.centered = false
		town.anew.stands.add_child(_flyer)
	_flyer.visible = false
	_flyer.modulate = Color.WHITE


## While it has him, or he is in the air, no stick, key or thumb moves him (hero.gd scene_pace, as the films do it: a thumb that lies on the glass is heard again the moment he is let go).
var _held := false
func _hold(on: bool) -> void:
	if on != _held and hero != null and is_instance_valid(hero):
		hero.scene_pace = 0.0001 if on else 0.0
	_held = on


func _exit_tree() -> void:
	_hold(false)


## ON HIS FEET HE IS HIS OWN MAN: from that part of his way home on (`FEET`: which of its parts is the first he does standing) he may be steered. What he does there he does to its end only if he
## is let: a step, a blow, and he is himself at once.
const FEET := {"warrior": 0, "ranger": 4, "mage": 4, "warlock": 3, "brawler": 3, "tinkerer": 4, "assassin": 2, "cannoneer": 3, "cleric": 3, "gladiator": 2, "necromancer": 1, "raven": 1, "beast": 1, "necromancer_new": 5, "spellslinger": 2}
var _stood := Vector2.INF
func _stands(first: float) -> bool:
	var n: int = FEET.get(_whose(), 99) if not (_whose() == "warrior" and _own.is_empty()) else 4
	var t0 := first
	for i in mini(n, _home.size()):
		t0 += float(_home[i]["d"])
	return _thrown >= t0


func _home_step(before: float) -> void:
	var first := FLIES + ROLLS if not _own.is_empty() else 0.0
	if not _own.is_empty() and before < FLIES and _thrown >= FLIES:
		_does("down")
	if hero.visible:
		return
	if _stands(first):
		if _stood == Vector2.INF:
			_stood = hero.world
			_hold(false)
		elif hero.world.distance_to(_stood) > 0.02 or Input.is_action_pressed("attack") or Input.is_action_pressed("lunge") or Input.is_action_pressed("whirl"):
			hero.visible = true
			_flyer.visible = false
			return
	var t0 := first
	for q in _home:
		var d: float = q["d"]
		if _thrown >= t0 and _thrown < t0 + d:
			if before < t0 or t0 == 0.0 and before <= 0.0:
				if q.has("do"):
					_does(q["do"])
			_fly_as(q, clampf((_thrown - t0) / d, 0.0, 1.0))
			if q.has("drags"):
				_drag(q, clampf((_thrown - t0) / d, 0.0, 1.0), _thrown - before)
			return
		t0 += d
	if _thrown >= t0 and not hero.visible:
		hero.visible = true
		_flyer.visible = false


## His own list of that name, seen from `side`: [art, list]; the nearest he has.
func _list_of(side: int, name: String) -> Array:
	for n in [name, {"struck_b": "struck_f", "light": "stand", "reload": "stand2", "stand2": "stand", "town_stand": "stand"}.get(name, "struck_f"), "stand"]:
		var arts: Array = [hero.art] + ([hero.arts["dungeon"]] if hero.arts.has("dungeon") else [])
		if hero.art.get("_new") != null:
			var new_ = hero.art._new.list_named(n)
			if new_ != null:
				return [new_, 0]
			continue
		for a in arts:
			var l: int = a.named(n) if not a._names.is_empty() else int(HOME_LISTS.get(n, -1))
			if l >= 0 and side < a.sides() and a.count(side, l) > 0:
				return [a, l]
	return []


## WHAT HANGS LOOSE ON HIM (the Brawler's headband, the Warrior's scarf; first/cloth.gd) flies home with him: in no picture of his, it is hung on this one as it is on him.
class _Hangs extends RefCounted:
	class Spot extends RefCounted:
		var world := Vector2.ZERO
	var him
	var cloth
	var back := Node2D.new()
	var over := Node2D.new()
	var at := Vector2.ZERO
	func _init(first, on: Sprite2D) -> void:
		him = load("res://scripts/first/first.gd").new()
		him.h = Spot.new()
		him.file = first.file
		him.lists = first.lists
		cloth = load("res://scripts/first/cloth.gd").new(him, first.file.d["cloth"])
		back.show_behind_parent = true
		back.draw.connect(func(): cloth.draw_on(back, at, 0, true); cloth.draw_on(back, at, 0))
		over.draw.connect(func(): cloth.draw_on(over, at, 1))
		on.add_child(back)
		on.add_child(over)
	func move(L: Dictionary, name: String, i: int, side: int, w: Vector2, big: float, at_: Vector2, dt: float, white: Color) -> void:
		him.h.world = w
		him.now = {"name": name, "i": i, "side": side, "L": L}
		cloth.step(dt, side)
		at = at_
		for n in [back, over]:
			n.scale = Vector2.ONE / big
			n.self_modulate = white
			n.queue_redraw()
	func done() -> void:
		# (the two hold each other)
		cloth.first = null
		cloth = null
		for n in [back, over]:
			if is_instance_valid(n):
				n.queue_free()


var _hangs: _Hangs = null


func _hang(L, name: String, i: int, side: int, big: float, at_: Vector2) -> void:
	var first = hero.first
	if first == null or not first.file.d.has("cloth") or L.get("L") == null or not (L.L as Dictionary).has("room"):
		if _hangs != null:
			_hangs.done()
			_hangs = null
		return
	if _hangs == null:
		_hangs = _Hangs.new(first, _flyer)
	_hangs.move(L.L, name, i, side, _flyer_at, big, at_, get_process_delta_time(), _flyer.self_modulate)


func _fly_as(q: Dictionary, u: float) -> void:
	var gone: bool = q.get("gone", false)
	_flyer.visible = not gone
	# (where he is: thrown, from the light to where he lands; or on the floor there)
	var P: Array = q.get("p", [1.0, 1.0])
	var k := lerpf(P[0], P[1], smoothstep(0.0, 1.0, u) if q.get("smooth", false) else u)
	var to := DOWN if _home.any(func(z): return z.has("slide")) else LANDS
	var w := OUT.lerp(to, k)
	if q.has("slide"):
		w = DOWN.lerp(LANDS, 1.0 - (1.0 - u) * (1.0 - u))
	elif not q.has("p"):
		w = LANDS if _home.find(q) > 0 else w
	var z := 0.0
	if q.get("fly", false):
		z = 50.0 * (1.0 - k) + 40.0 * sin(k * PI)
	elif q.has("z"):
		z = lerpf(q["z"][0], q["z"][1], u) + float(q.get("up", 0.0)) * sin(u * PI)
	_flyer_at = Vector2(at.x, at.y) + w
	_flyer_z = z
	if gone:
		return
	var side: int = _sides[1 if q.get("wheel", false) else 0]
	var L := _list_of(side, q["l"])
	if L.is_empty():
		_flyer.visible = false
		return
	var n: int = L[0].count(side, L[1])
	var i_ := clampi(int(lerpf(q["a"], q["b"], u) * n), 0, n - 1)
	var g: Dictionary = L[0].frame(side, L[1], i_)
	preload("res://scripts/ink.gd").wear(_flyer, g["tex"])
	var big: float = absf(float(g["scale"]))
	# (turned in steps, as a drawn thing is; about his middle)
	var R: Array = q.get("r", [0, 0])
	var c := Vector2(0, -float(q.get("c", 26)))
	var foot := Iso.to_screen(_flyer_at.x, _flyer_at.y)
	_flyer.rotation = deg_to_rad(roundf(lerpf(R[0], R[1], u) / 15.0) * 15.0)
	_flyer.scale = Vector2(big, big)
	_flyer.offset = Vector2(g["offset"]) - c / big
	# (sorted by where he is over the floor; the height is in his drawing. Hers to the dot where she will stand: only whole dots are drawn, and 0.3 more is now and then the next one)
	_flyer.position = foot + Vector2(0, 0.0 if _lit else 0.3)
	var up := (c - Vector2(0, z)).round()
	_flyer.offset += (up / big).rotated(-_flyer.rotation)
	# (white as he leaves the light)
	var glare := clampf(1.0 - _thrown / 0.14, 0.0, 1.0)
	_flyer.self_modulate = Color.WHITE.lerp(Color(2.6, 3.0, 3.0), glare)
	_hang(L[0], str(q["l"]), i_, side, big, -c + up.rotated(-_flyer.rotation))
	if _lit:
		# (the place's light as it lies on him where he lands, and the wheel's as it lies here, never as hard as the floor has it: it comes from behind; and his stand begins with its first
		#  picture: the last of these)
		var l: Color = hero._sprite.modulate - on_him(hero.world) + on_him(_flyer_at) * minf(1.0, 0.7 / level)
		_flyer.modulate = Color(l.r, l.g, l.b)
		if hero.kit != null:
			hero.kit._anim_t = 0.0


## What happens as he does it.
func _does(what: String) -> void:
	var f := Iso.to_screen(_flyer_at.x, _flyer_at.y) if _own.is_empty() else _throw_foot(1.0)
	var here := Iso.to_screen(at.x + LANDS.x, at.y + LANDS.y)
	match what:
		"down", "fist":
			if hero.has_method("kick"):
				hero.kick(4.0)
			if _own.is_empty():
				f = Iso.to_screen(at.x + DOWN.x, at.y + DOWN.y) if _home.any(func(z): return z.has("slide")) else here
			for i in 26:
				var a := TAU * i / 26.0
				_bit(f + Vector2(cos(a) * 9.0, sin(a) * 4.0), 1.0, Vector2(cos(a) * _r(70, 130), sin(a) * _r(34, 62)), _r(16, 74), _r(0.35, 0.65), STONE[randi() % 3], Vector2(3, 3) if i % 3 else Vector2(4, 3), "stone")
			if what == "fist":
				game("slam", -9.0, 1.25)
		"stops":
			game("warp", -9.0, 1.3)
			for i in 22:
				var a := TAU * i / 22.0
				_bit(here, 40.0 + sin(a) * 26.0, Vector2(cos(a) * 60.0, 0), sin(a) * 40.0, _r(0.3, 0.5), Color("#8ff0f4") if i % 2 else Color("#e8ffff"), Vector2(2, 2), "mote")
		"steps":
			game("step_stone", -8.0, 1.1)
		"alight":
			game("fire_pop", -7.0, 1.0)
		"shout":
			game("brawler_attack_b", -6.0, 1.0)
		"draws":
			game("warrior_attack_c", -9.0, 1.0)
		"smoke", "there":
			if what == "smoke":
				game("smoke_puff", -6.0, 1.0)
				for i in 9:
					_puffs.append({"p": f + Vector2(_r(-14, 14), -_flyer_z - _r(4, 40)), "born": _clock - _r(0.0, 0.1), "lives": _r(0.5, 0.8), "r": _r(8, 13), "k": int(_r(0, 900))})
		"goes_off":
			# (it was loaded)
			game("cn_shot", -5.0, 1.0)
			if hero.has_method("kick"):
				hero.kick(6.0)
			var m := here + Vector2(-27, -13)
			for i in 26:
				var a := _r(-0.35, 0.35)
				_bit(m, 0.0, Vector2(-cos(a), sin(a) * 0.6 + 0.42) * _r(120, 360), _r(-10, 50), _r(0.16, 0.42), SPARK[i % 3], Vector2(3, 2), "spark")
			for i in 5:
				_puffs.append({"p": m + Vector2(-i * 9.0, i * 4.0), "born": _clock - 0.06, "lives": _r(0.7, 1.1), "r": _r(7, 11), "k": int(_r(0, 900))})
		"ping":
			# (a last splinter of the light, off his shield)
			game("cl_ward_caught", -8.0, 1.2)
			for i in 8:
				_bit(here + Vector2(17, 2), 34.0, Vector2(_r(-60, 90), _r(-30, 30)), _r(-20, 70), _r(0.15, 0.3), Color("#c8ffff"), Vector2(2, 1), "spark")
		"salutes":
			game("gl_salute", -6.0, 1.0)
		"twirls":
			game("ss_reload", -6.0, 1.0)
		"scrapes":
			# (the butt of her scythe comes down behind her)
			game("rake", -9.0, 0.8)
			if hero.has_method("kick"):
				hero.kick(3.0)
		"plants":
			game("step_stone", -4.0, 0.8)
		"rises":
			game("nc_hem", -8.0, 1.0)


## HER SCYTHE'S BUTT DRAGGED OVER THE FLAGS (`drags`): where it is in each picture is in her list (`tip2`, in halves of a dot from her foot). Iron on stone: sparks thrown back the way it came, the
## harder the faster she goes; and a furrow, hot where it is new, a pale scratch as it cools, gone dot by dot.
var _furrow: Array = []
func _drag(q: Dictionary, u: float, dt: float) -> void:
	var L := _list_of(_sides[0], q["l"])
	if L.is_empty():
		return
	var n: int = L[0].count(_sides[0], L[1])
	var i := int(lerpf(q["a"], q["b"], u) * n)
	var tip: Vector2 = L[0].tip(q["l"], _sides[0], i, "tip2")
	if i < int(q["drags"][0]) or i > int(q["drags"][1]) or tip == Vector2.INF:
		return
	var p := Iso.to_screen(_flyer_at.x, _flyer_at.y) + tip * 2.0
	var fast := 1.0 - u
	if _furrow.is_empty():
		for k in 14:
			var a := TAU * k / 14.0
			_bit(p, 1.0, Vector2(cos(a) * _r(40, 90), sin(a) * _r(20, 45)), _r(20, 80), _r(0.3, 0.55), STONE[randi() % 3], Vector2(3, 2) if k % 3 else Vector2(3, 3), "stone")
	var back := (Iso.to_screen(DOWN.x, DOWN.y) - Iso.to_screen(LANDS.x, LANDS.y)).normalized()
	for k in int(dt * lerpf(60.0, 420.0, fast) + randf()) + (16 if _furrow.is_empty() else 0):
		_bit(p + Vector2(_r(-2, 2), _r(-1, 1)), 1.0, back.rotated(_r(-0.5, 0.5)) * _r(30, 230) * (0.4 + 0.6 * fast), _r(20, 170) * (0.5 + 0.5 * fast), _r(0.16, 0.46), SPARK[mini(2, int(randf() * randf() * 4.0))], Vector2(2, 1), "spark")
	_furrow.append([p if _furrow.is_empty() else _furrow[-1][1], p, _clock])


func _draw_furrow() -> void:
	for s in _furrow:
		var old: float = _clock - s[2]
		if old > 2.4:
			continue
		var c: Color = SPARK[0] if old < 0.1 else SPARK[1] if old < 0.24 else SPARK[2] if old < 0.42 else Color("#9a4a52") if old < 0.6 else STONE[2] if old < 1.0 else STONE[1]
		var a: Vector2 = s[0]
		var b: Vector2 = s[1]
		for x in range(int(minf(a.x, b.x)), int(maxf(a.x, b.x)) + 1):
			# (as it goes, one dot after another)
			if old > 1.0 and fposmod(sin(x * 12.9898) * 43758.5453, 1.0) < (old - 1.0) / 1.4:
				continue
			var y := roundf(lerpf(a.y, b.y, clampf((x - a.x) / (b.x - a.x), 0.0, 1.0)) if absf(b.x - a.x) > 0.5 else b.y)
			_floor.draw_rect(Rect2(x, y, 1, 1), c)
			_floor.draw_rect(Rect2(x, y + 1.0, 1, 1), Color("#15173c"))


var _puffs: Array = []
func _throw_foot(u: float) -> Vector2:
	var a := Iso.to_screen(at.x, at.y + 0.3) - Vector2(0, 50)
	var b := Iso.to_screen(at.x + DOWN.x, at.y + DOWN.y) if not _own.is_empty() else Iso.to_screen(at.x + LANDS.x, at.y + LANDS.y)
	return a.lerp(b, u) - Vector2(0, 40.0 * sin(u * PI))


func _throw_step(dt: float) -> void:
	var before := _thrown
	_thrown += dt
	# (the cough kicks the wheel back a hand's breadth; it swings to again and rolls over one stone, whose clack is in the cough's own sound, at 1.12 s)
	pos = _from - 0.18 * smoothstep(0.0, 0.16, _thrown) + 1.18 * smoothstep(0.55, 1.468, _thrown)
	spin = 0.0
	flash = clampf(1.1 - _thrown * 4.5, 0.0, 1.0)
	open = 0.0
	shows = -1
	hue = 0
	_deep.set_shader_parameter("row", 0)
	level = maxf(0.55, 1.7 - _thrown * 1.4)
	for k in STONES:
		fire[k] = maxf(0.0, fire[k] - dt * 2.0)
	_push()
	_slaps()
	_order_now()
	if before <= 0.0:
		_own = _own_flight()
		_begin_home()
		hero.visible = false
		hero.world = Vector2(at.x + LANDS.x, at.y + LANDS.y)
		hero.home = hero.world
		hero.face = Vector2(0, 1)
		hero._turn(hero.face)
		hero._place()
	_home_step(before)
	# (and the wheel smokes: out of three of its joints, each a column that climbs, swells and leans over)
	if _thrown > 0.2 and _thrown < 3.6 and int(before * 15.0) != int(_thrown * 15.0):
		var n := int(_thrown * 15.0)
		var a: float = [-0.8, 0.45, 1.2][n % 3]
		var most := clampf(1.5 - _thrown / 3.2, 0.35, 1.0)
		_puffs.append({"p": middle() + Vector2(sin(a) * 68.0, -cos(a) * 85.0 + sin(a) * 34.0) + Vector2(_r(-2, 2), 0), "born": _clock, "lives": _r(1.3, 1.9), "r": _r(8, 13) * most * (1.15 if n % 3 == 1 else 0.85), "k": int(_r(0, 900))})
	_puffs = _puffs.filter(func(p): return _clock - p["born"] < p["lives"])


## ITS SMOKE: puff after puff, each of three lobes, grown into one torn column: all their shade first, then all their bodies, then the light on their upper left; so none is a ball by itself.
const LOBES := [Vector3(0, 0, 1.0), Vector3(-0.8, 0.3, 0.66), Vector3(0.62, -0.5, 0.72)]
func _draw_smoke() -> void:
	var L: Array = []
	for p in _puffs:
		var u: float = (_clock - p["born"]) / p["lives"]
		var o: Vector2 = p["p"] + Vector2(22.0 * u * u + 5.0 * sin(u * 4.0 + p["k"]), -64.0 * u)
		var grown: float = p["r"] * (0.3 + 0.8 * minf(1.0, u * 1.7)) * clampf(2.3 - u * 2.0, 0.0, 1.0)
		for i in 3:
			var q: Vector3 = LOBES[i]
			var turn: float = p["k"] * 0.7 + u * 1.4
			var r := grown * q.z
			if r > 1.6:
				L.append([o + Vector2(q.x * cos(turn) - q.y * sin(turn), (q.x * sin(turn) + q.y * cos(turn)) * 0.8) * grown, r])
	for q in L:
		_disc(q[0] + Vector2(1, 2), q[1] + 0.5, Color("#38376a"))
	for q in L:
		_disc(q[0], q[1] - 0.6, Color("#5a5a92"))
	for q in L:
		if q[1] > 3.0:
			_disc(q[0] - Vector2(q[1] * 0.3, q[1] * 0.34), q[1] * 0.52, Color("#7e7eb0"))
	for i in range(0, L.size(), 3):
		if L[i][1] > 6.0:
			_disc(L[i][0] - Vector2(L[i][1] * 0.42, L[i][1] * 0.5), L[i][1] * 0.24, Color("#a8a8cc"))


func _disc(o: Vector2, r: float, c: Color) -> void:
	for y in range(-int(r), int(r) + 1):
		# (its edge a little uneven: no ball)
		var w := roundf(sqrt(maxf(0.0, r * r - y * y)) + 1.2 * sin(y * 1.9 + r * 3.0 + o.x * 0.35))
		if w > 0.0:
			_live.draw_rect(Rect2(roundf(o.x) - w, roundf(o.y) + y, w * 2.0, 1), c)
