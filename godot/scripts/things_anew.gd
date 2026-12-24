## THE LAST OLD THINGS PAINTED ANEW, in the hand of the floors they lie on: one switch, THINGS_ANEW (`--thingsanew=1`), off; every place painted anew
## (`--placesanew`) turns it on (prison_whole.gd turn_on; `--thingsanew=0` keeps it off). Off, nothing here is ever asked and the game is as it was.
##   THE FALLEN WORDSMITH (loot.gd): two of him, floor by floor in turn, in the light of the spot he lies on. GOLD in three sizes; THE DROP OF LIFE, which beats.
##   SPIKES of floors 2, 6, 10 and 19, their holes and the darts' plates (each floor's own `small_pics`).
##   THE CULT'S GATE, altar, braziers and banners at the edge of endless levels (act1/altar_rooms.gd), and their HALL (cult_hall.gd).
## The pictures: assets/things/, baked by tools/godot_last_things.ts (src/art/last_things.ts, cult_hold.ts).
extends Object

static var THINGS_ANEW := false
const DIR := "res://assets/things/"

static var _small: Texture2D
static var _at := {}
static var _gate := {}
static var _tones: Image
static var _mats := {}


static func _ready_small() -> void:
	if _small == null:
		_small = load(DIR + "small.png")
		_at = JSON.parse_string(FileAccess.get_file_as_string(DIR + "small.json"))


## One of the small things' pictures on `s` (its floor point where the sprite stands).
static func put(s: Sprite2D, key: String) -> void:
	_ready_small()
	var p: Array = _at[key]
	var t := AtlasTexture.new()
	t.atlas = _small
	t.region = Rect2(p[0], p[1], p[2], p[3])
	s.texture = t
	s.offset = -Vector2(p[4], p[5])


## One of them as whoever draws for himself wants it: [the sheet, {rect, anchor}].
static func pic(key: String) -> Array:
	_ready_small()
	var p: Array = _at[key]
	return [_small, {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5])}]


## What lies on the floor, as loot.gd lays it: `pic` its key there.
static func dress(s: Sprite2D, pic: String) -> void:
	if pic == "orb":
		put(s, "orb:0")
		var b := _Beat.new()
		b.of = s
		s.add_child(b)
	elif pic.begins_with("gold:"):
		put(s, pic)


## THE FALLEN WORDSMITH of floor `depth`, searched or not, in the light of the place he lies in (`at`).
static func lay_body(s: Sprite2D, depth: int, searched: bool, main, at: Vector2) -> void:
	put(s, "body%d%s" % [depth % 2, ":searched" if searched else ""])
	var place = main.get("prison_anew") if main != null else null
	if place != null and is_instance_valid(place) and place.get("_floor") != null:
		var k: float = place._light_at(at)
		var a: Color = place.day_shade if place.by_day else place.in_shade
		var b: Color = place.day_light if place.by_day else place.in_light
		var c: Color = a.lerp(b, k) + place.warm_tint * place.at_floor(at).g
		# (half of it his own: a dead friend in the dark is still to be found)
		c = c.lerp(Color(1.08, 1.08, 1.08), 0.5)
		s.modulate = Color(c.r, c.g, c.b, 1.0)


## A floor's traps' pictures, as its `small_pics` gives them: `T`, what the look says of its traps.
static func small_pics(floor_n: int, T: Dictionary) -> Array:
	_ready_small()
	var out := {}
	for pair in [["holes", "hole"], ["spikes", "spike"], ["plate", "plate"]]:
		var keys: Array = T.get(pair[0], [])
		for i in keys.size():
			var p: Array = _at["%s%d:%d" % [pair[1], floor_n, i]]
			out[keys[i]] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5])}
	for k in (T.get("slot", {}) as Dictionary).values():
		out[k] = {"rect": Rect2(0, _small.get_height() - 1, 1, 1), "anchor": Vector2.ZERO}
	return [_small, out]


## THE DEAD IN IRONS and THE TURNKEY of floor 2's cell row (src/art/irons_anew.ts): their pictures in place of the old ones', list for list and picture for
## picture; the figure keeps the old one's NAME, so that whatever asks for it by name has its answer. Null for any other, or with the switch off.
static func figure(baked: Script, of: String, info: Dictionary):
	if not THINGS_ANEW or not of in ["irons8", "turnkey8"]:
		return null
	var its := of.trim_suffix("8") + "_anew8"
	var fig = baked.new(DIR.trim_suffix("/"), its, {its: info[of]})
	fig.name = of
	return fig


## The hold's colours on floor `depth`: its hall's, or its gate's.
static func tones(depth: int, hall: bool) -> Image:
	if _tones == null:
		_tones = (load(DIR + "tones.png") as Texture2D).get_image()
		if _tones.is_compressed():
			_tones.decompress()
		_tones.convert(Image.FORMAT_RGB8)
	return _tones.get_region(Rect2i(0, clampi(depth, 1, 20) - 1 + (0 if hall else 20), 256, 1))


const NUMBERS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## What the gate and all before it is drawn with on floor `depth`: one for all of it, so that it is drawn in one go.
static func gate_mat(depth: int) -> ShaderMaterial:
	if not _mats.has(depth):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = NUMBERS
		m.set_shader_parameter("tones", ImageTexture.create_from_image(tones(depth, false)))
		_mats = {depth: m}
	return _mats[depth]


## The gate's pictures as altar_rooms.gd keeps its own: key -> [{tex, ox, oy, w, h}].
static func gate_frames() -> Dictionary:
	if _gate.is_empty():
		var sheet: Texture2D = load(DIR + "gate.png")
		var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "gate.json"))["at"]
		for key in ["gate", "gate_y", "altar", "altar_y", "brazier", "banner"]:
			_gate[key] = []
			var i := 0
			while D.has("%s:%d" % [key, i]):
				var p: Array = D["%s:%d" % [key, i]]
				_gate[key].append({"tex": sheet, "at": Vector2(p[0], p[1]), "w": int(p[2]), "h": int(p[3]), "ox": float(p[4]), "oy": float(p[5])})
				i += 1
	return _gate


## THE DROP OF LIFE beats as a heart does: two quick swells, then still.
class _Beat extends Node:
	const T := preload("res://scripts/things_anew.gd")
	const STEPS := [1, 2, 0, 1, 2, 3, 0, 0, 0, 0]
	var of: Sprite2D
	var _t := 0.0
	var _k := 0

	func _process(dt: float) -> void:
		_t += dt
		var k: int = STEPS[int(_t * 9.0) % STEPS.size()]
		if k != _k and is_instance_valid(of):
			_k = k
			T.put(of, "orb:%d" % k)
