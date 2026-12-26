## THE MIST WOLF'S HALL: a frozen mountain lake by night, the fall behind it that froze as it fell (src/art/wolf_lake.ts, tools/wolf_lake_bake.ts:
## assets/wolf_lake/). Behind WOLF_ICE: off, nothing here is ever made (`--wolfice=1 --place=wolf_lake`; main.gd _build).
##   THE HALL is one picture, one byte a dot, coloured by one shader; what stands on the lake and round it are pieces of one sheet, coloured the same.
##   THE FALL is its light: when he howls a light runs up it (`howl`), and the snow slides off the firs.
##   THE DRIVEN SNOW he hides in is snow/wolf_snow.gd; it asks here where the lake is and where snow lies on it.
extends Node2D

## PICTURES FIRST: off until the yes.
static var WOLF_ICE := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/wolf_lake/"
## The firs that carry snow.
const LOADED := ["whole1", "whole2", "bowed", "snapped", "leaning", "twins", "buried", "buried2", "old", "young", "young2"]

const INKS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float dusk = 0.0;
// (the light that runs up the fall: how high it is now, how strong; the fall's foot on the screen)
uniform vec4 run = vec4(0.0);
uniform ivec2 fall = ivec2(22, 31);
// (the moon looks down into the ring he is shut in: its middle on the screen, how wide, how much)
uniform vec4 well = vec4(0.0);
// (his end: the sky full of stars)
uniform float stars = 0.0;
uniform float clock = 0.0;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5) - 1;
	if (d < 0) discard;
	if (run.y > 0.0 && d >= fall.x && d <= fall.y) {
		float h = run.w - w.y + 22.0 * sin(w.x * 0.11) + 13.0 * sin(w.x * 0.37) + 9.0 * sin(w.x * 0.83);
		float k = run.y * (exp(-pow((h - run.x) / 46.0, 2.0)) * 2.6 + 2.4 * step(h, run.x));
		d = min(fall.y, d + int(k + 0.5));
	}
	vec3 c = texelFetch(tones, ivec2(d, 0), 0).rgb;
	if (stars > 0.0 && d >= 32 && d <= 37) {
		vec2 q = floor(w / 2.0);
		float h = hash(q);
		if (h > 0.988) { c = mix(c, vec3(0.93, 0.96, 1.0), stars * (0.45 + 0.55 * sin(clock * (1.5 + 3.0 * hash(q + 5.0)) + h * 9000.0)) * smoothstep(0.985, 0.998, h)); }
	}
	float in_ = well.w > 0.0 ? well.w * (1.0 - smoothstep(0.75, 1.08, length((w - well.xy) * vec2(1.0, 2.0)) / well.z)) : 0.0;
	c *= mix(vec3(1.0), vec3(0.50, 0.53, 0.68), dusk * (1.0 - in_));
	COLOR = vec4(c, 1.0);
}
"""

var main = null
## (what an arrival asks of a floor's looks, look.gd: its layers; no dark is laid here, so nothing to light)
var flat_layer: Node2D:
	get:
		return flats
var _glow_nodes: Array = []
var hero = null
var flats: Node2D
var stands: Node2D
var land := {}
## The lake's middle, world and on the screen; the block he howls on; the five boulders behind which the wave runs past.
var middle := Vector2.ZERO
var mid := Vector2.ZERO
var block := Vector2.ZERO
var lees: Array = []
var tones: ImageTexture
var ground_pic: Texture2D
var bare_pic: Texture2D
var mat: ShaderMaterial
var snow = null
var _snowy := PackedByteArray()
var firs: Array = []
var stars := 0.0
var _t := 0.0
var _slides = null
var _run := -1.0
var _well := Vector2.ZERO


func _init() -> void:
	name = "wolf_lake"
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "lake.json"))


func lay(floor_layer: Node2D, _map) -> void:
	middle = Vector2(land["middle"][0], land["middle"][1])
	mid = Iso.to_screen(middle.x, middle.y)
	hero.step_of = _step
	block = Vector2(land["block"][0], land["block"][1])
	for q in land["lees"]:
		lees.append([q[0], q[1], 1])
	_snowy = Marshalls.base64_to_raw(land["snow"]["d"])
	var im := Image.create(land["inks"].size(), 1, false, Image.FORMAT_RGB8)
	for i in land["inks"].size():
		im.set_pixel(i, 0, Color(land["inks"][i]))
	tones = ImageTexture.create_from_image(im)
	ground_pic = load(DIR + "ground.png")
	bare_pic = load(DIR + "bare.png")
	mat = ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = INKS
	mat.set_shader_parameter("tones", tones)
	var hall := Sprite2D.new()
	hall.texture = ground_pic
	hall.centered = false
	hall.position = pic_at()
	hall.material = mat
	floor_layer.add_child(hall)
	var sheet: Texture2D = load(DIR + "things.png")
	for q in land["things"]:
		var c: Array = land["cuts"][q[0]]
		var s := Sprite2D.new()
		s.texture = sheet
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(c[0], c[1], c[2], c[3])
		s.offset = Vector2(-c[4], -c[5])
		s.position = mid + Vector2(q[1], q[2])
		s.material = mat
		stands.add_child(s)
		if q[0] in LOADED:
			firs.append([s, float(c[5]), float(c[2])])


func spot(_at: Vector2, _r: float, _a: float) -> void:
	pass


## THE LAKE'S OWN SOUNDS (docs/audit/2026-12-25/wolf-ice/SOUNDS.md): each has its moment here; one whose file is not made yet is silent, and noted in `wished`.
static var wished: Array = []


func sound(what: String, db := 0.0) -> void:
	if hero == null or not is_instance_valid(hero) or hero.sfx == null:
		return
	if ResourceLoader.exists("res://assets/sound/%s_1.mp3" % what):
		hero.sfx.play(what, db)
	else:
		wished.append(what)


## What his foot falls on: snow, or ice; till there are steps of both, the nearest the game has.
func _step(p: Vector2) -> String:
	var on := "step_snow" if snowy(p) else "step_ice"
	return on if ResourceLoader.exists("res://assets/sound/%s_1.mp3" % on) else ("step_gravel" if on == "step_snow" else "step_stone")


## Where the hall's picture begins on the screen.
func pic_at() -> Vector2:
	return mid - Vector2(land["pic"]["x"], land["pic"]["y"])


## The driven snow of this lake, made as the wolf first asks for it (act1/wolf_ground.gd of).
func snow_of(m):
	if snow == null or not is_instance_valid(snow):
		snow = load("res://scripts/snow/wolf_snow.gd").new()
		snow.lay_on(m, self)
	return snow


## Does snow lie at `p` (world), or is it bare ice?
func snowy(p: Vector2) -> bool:
	var s := Iso.to_screen(p.x, p.y) - mid - Vector2(land["bare"]["x"], land["bare"]["y"])
	var x := floori(s.x / 8.0)
	var y := floori(s.y / 8.0)
	var w := int(land["snow"]["w"])
	return x >= 0 and y >= 0 and x < w and y < int(land["snow"]["h"]) and _snowy[y * w + x] > 0


## He howls: a light runs up the frozen fall; and as his cry goes over the lake the snow slides off the firs, the near ones first.
func howl() -> void:
	_run = 0.0
	sound("wolfn_ice")
	for i in firs.size():
		var s: Sprite2D = firs[i][0]
		var far := s.position.distance_to(Iso.to_screen(block.x, block.y))
		if hash(i * 7) % 3 > 0:
			slides(i, 0.55 + far / 900.0)


## The snow on fir `i` lets go, `after` seconds from now (`still`: not heard, for all of it falls at once and then there is nothing).
func slides(i: int, after: float, still := false) -> void:
	if after > 0.0 and i % 11 == 0 and not still:
		get_tree().create_timer(after, false).timeout.connect(func(): sound("wolfn_slide", -4.0))
	if _slides == null or not is_instance_valid(_slides):
		_slides = Slides.new()
		_slides.lake = self
		stands.add_child(_slides)
	_slides.begin(i, after)


## SNOW THAT SLIDES OFF A FIR: it goes from bough to bough down one side of it, faster and faster, in lumps with smoke after them, and breaks at its foot; the
## fir, rid of it, springs up and shakes.
class Slides extends Node2D:
	var lake
	var on: Array = []

	func _init() -> void:
		z_index = 2

	func begin(i: int, after: float) -> void:
		var s: Sprite2D = lake.firs[i][0]
		var tall: float = lake.firs[i][1]
		var wide: float = lake.firs[i][2] * 0.40
		var bits: Array = []
		for j in clampi(int(tall / 6.0), 9, 40):
			var u := randf_range(0.18, 0.92)
			var side := randf_range(-1.0, 1.0)
			bits.append([side * wide * (1.0 - u) * 0.9, u * tall, randf_range(2.0, 6.0) * (0.7 + tall / 500.0), (1.0 - u) * 0.0 + randf() * 0.45, signf(side) * randf_range(6.0, 34.0)])
		on.append([s, -after, bits, s.position.x, tall])

	func _process(dt: float) -> void:
		for i in range(on.size() - 1, -1, -1):
			var q: Array = on[i]
			q[1] = float(q[1]) + dt
			var a: float = q[1]
			if is_instance_valid(q[0]):
				q[0].position.x = float(q[3]) + (roundf(2.2 * sin(a * 34.0) * exp(-a * 4.5)) if a > 0.0 and a < 1.0 else 0.0)
			if a > 1.9:
				on.remove_at(i)
		if not on.is_empty() or visible:
			visible = not on.is_empty()
			queue_redraw()

	func _draw() -> void:
		const C := [Color("#8b9ccb"), Color("#aebddf"), Color("#d0dcf0"), Color("#f2f8ff")]
		for q in on:
			var a: float = q[1]
			if a <= 0.0 or not is_instance_valid(q[0]):
				continue
			var foot: Vector2 = Vector2(float(q[3]), q[0].position.y)
			for b in q[2]:
				var s: float = a - float(b[3])
				if s <= 0.0:
					continue
				var h: float = float(b[1]) - 330.0 * s * s
				var x: float = float(b[0]) + float(b[4]) * s
				var r: float = b[2]
				if h > 0.0:
					# (its smoke hangs behind it)
					for k in 4:
						var o := s - 0.05 * (k + 1)
						if o > 0.0:
							var c: Color = C[2 - mini(2, k)]
							c.a = 0.55 - 0.12 * k
							var w := roundf(r * (0.95 - 0.10 * k))
							draw_rect(Rect2((foot + Vector2(float(b[0]) + float(b[4]) * o - w / 2.0, -float(b[1]) + 330.0 * o * o - w / 2.0)).round(), Vector2(w, w)), c)
					draw_rect(Rect2((foot + Vector2(x - r / 2.0, -h - r / 2.0)).round(), Vector2(r, r * 0.8).round()), C[3])
					draw_rect(Rect2((foot + Vector2(x - r / 2.0, -h + r * 0.3)).round(), Vector2(r, r * 0.3).round()), C[1])
				else:
					var since := s - sqrt(float(b[1]) / 330.0)
					if since < 0.6:
						var c: Color = C[2]
						c.a = 0.75 * (1.0 - since / 0.6)
						var w := roundf(r * (1.0 + 3.2 * since))
						var y := roundf(r * (0.8 + 1.6 * since))
						draw_rect(Rect2((foot + Vector2(x - w / 2.0, -y)).round(), Vector2(w, y)), c)
						c = C[3]
						c.a = 0.8 * (1.0 - since / 0.6)
						draw_rect(Rect2((foot + Vector2(x - w * 0.3, -y - 2.0)).round(), Vector2(w * 0.5, y * 0.5)), c)


func _process(dt: float) -> void:
	if stars > 0.0:
		_t += dt
		mat.set_shader_parameter("stars", stars)
		mat.set_shader_parameter("clock", _t)
	if snow != null and is_instance_valid(snow):
		mat.set_shader_parameter("dusk", snow.dusk)
		var in_: Dictionary = snow.ring
		snow.well = move_toward(snow.well, 0.0 if in_.is_empty() or float(in_["high"]) < 60.0 else 1.0, dt * 1.6)
		if not in_.is_empty():
			_well = Iso.to_screen(in_["mid"].x, in_["mid"].y)
		mat.set_shader_parameter("well", Vector4(_well.x, _well.y, 205.0, snow.well * 0.85))
	if _run >= 0.0:
		_run += dt
		var k := smoothstep(0.0, 0.2, _run) * (1.0 - smoothstep(2.3, 3.4, _run))
		mat.set_shader_parameter("run", Vector4(340.0 * smoothstep(0.0, 0.75, _run), k, 0.0, mid.y - 258.0))
		if _run > 3.4:
			_run = -1.0
			mat.set_shader_parameter("run", Vector4.ZERO)
