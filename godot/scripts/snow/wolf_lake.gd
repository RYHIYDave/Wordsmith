## THE MIST WOLF'S HALL: a frozen mountain lake by night, the fall behind it that froze as it fell (src/art/wolf_lake.ts, tools/wolf_lake_bake.ts:
## assets/wolf_lake/). Behind WOLF_ICE, which goes on with his new fight (anew.gd FIGHTS): off, nothing here is ever made. It is a place of its own, `wolf_lake` (main.gd _build; `--place=wolf_lake`):
## the boss list leads to it (boss_door.gd), and with it on he is met here ALONE: the pinewood's glade has no wolf.
##   THE HALL is one picture, one byte a dot, coloured by one shader; what stands on the lake and round it are pieces of one sheet, coloured the same.
##   THE MIST on it is snow/wolf_mist.gd; its ice, what his claws do to it and what his howl breaks out of the fall, snow/wolf_ice.gd. Both are made as the wolf first asks for them.
##   A CLOUD goes before the moon (`cloud`): its shade comes over the lake from the left, half a second; and goes from it the same way, twice as fast.
extends Node2D

## PICTURES FIRST: off until the yes. (`--wolfice=1` for a run; `--newfights=wolf`: he with all that is his.)
static var WOLF_ICE := false

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/wolf_lake/"
## The firs that carry snow.
const LOADED := ["whole1", "whole2", "bowed", "snapped", "leaning", "twins", "buried", "buried2", "old", "young", "young2"]

const INKS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
// (the cloud before the moon: from where to where its shade lies over the lake, and how deep: `cloud`)
uniform vec3 shade = vec3(0.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5) - 1;
	if (d < 0) discard;
	vec3 c = texelFetch(tones, ivec2(d, 0), 0).rgb;
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	// (a block of ice behind which somebody stands thins: snow/wolf_ice.gd Block)
	COLOR = vec4(c, COLOR.a);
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
var hall: Sprite2D
var tones: ImageTexture
var ground_pic: Texture2D
var bare_pic: Texture2D
var mat: ShaderMaterial
## Its mist, its ice; how the six banks were painted (tools/wolf_mist_bake.ts).
var mist = null
var ice = null
var land_mist := {}
var _snowy := PackedByteArray()
var firs: Array = []
var _slides = null
## The cloud's shade: from where to where it lies, and how deep (INKS); whether it is wanted.
var shade := Vector3.ZERO
var _cloud := false


func _init() -> void:
	name = "wolf_lake"
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "lake.json"))
	land_mist = JSON.parse_string(FileAccess.get_file_as_string(DIR + "mist.json"))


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
	hall = Sprite2D.new()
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


## THE LAKE'S OWN SOUNDS (docs/audit/2026-12-26/wolf-seen/SOUNDS.md): each has its moment here; one whose file is not there is noted in `wished` (check_wolf_anew.gd says so).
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


## The mist of this lake and its ice, made as the wolf first asks for them (act1/wolf_ground.gd of).
func mist_of(m):
	if ice == null or not is_instance_valid(ice):
		ice = load("res://scripts/snow/wolf_ice.gd").new()
		ice.lay_on(self, m.mgr)
	if mist == null or not is_instance_valid(mist):
		mist = load("res://scripts/snow/wolf_mist.gd").new()
		mist.lay_on(m, self)
	return mist


## Does snow lie at `p` (world), or is it bare ice?
func snowy(p: Vector2) -> bool:
	var s := Iso.to_screen(p.x, p.y) - mid - Vector2(land["bare"]["x"], land["bare"]["y"])
	var x := floori(s.x / 8.0)
	var y := floori(s.y / 8.0)
	var w := int(land["snow"]["w"])
	return x >= 0 and y >= 0 and x < w and y < int(land["snow"]["h"]) and _snowy[y * w + x] > 0


## The fall comes down on the lake, and it shakes: the snow slides off the firs, the near ones first.
func shakes() -> void:
	for i in firs.size():
		var s: Sprite2D = firs[i][0]
		var far := s.position.distance_to(Iso.to_screen(block.x, block.y))
		if hash(i * 7) % 3 > 0:
			slides(i, 0.1 + far / 900.0)
	# (one of them is heard for all)
	get_tree().create_timer(0.4, false).timeout.connect(func() -> void: sound("wolfn_slide", -4.0))


## The snow on fir `i` lets go, `after` seconds from now.
func slides(i: int, after: float) -> void:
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


## A cloud goes before the moon, or from before it.
const SHADE_FROM := -1050.0
const SHADE_TO := 1650.0
const SHADE_PACE := 4600.0
## (it goes twice as fast as it came: he bursts out into the moon)
const SHADE_GOES := 9800.0


## What the cloud makes of a colour that lies at `p` (the screen), as INKS has it: for what is drawn by hand (snow/wolf_ice.gd Score).
func dark(p: Vector2) -> Color:
	var s := p.x + 0.42 * p.y + 30.0 * sin(p.y * 0.019) + 19.0 * sin(p.x * 0.031 + 1.0)
	return Color(0.52, 0.55, 0.72) if shade.z > 0.0 and s >= shade.x and s <= shade.y else Color.WHITE


func cloud(on: bool) -> void:
	if on and not _cloud:
		shade = Vector3(SHADE_FROM, SHADE_FROM, 1.0)
	_cloud = on


func _process(dt: float) -> void:
	if shade.z <= 0.0:
		return
	if _cloud:
		shade.y = minf(SHADE_TO, shade.y + SHADE_PACE * dt)
	else:
		shade.x += SHADE_GOES * dt
		shade.y = maxf(shade.y, minf(SHADE_TO, shade.y + SHADE_GOES * dt))
		if shade.x > SHADE_TO:
			shade = Vector3.ZERO
	mat.set_shader_parameter("shade", shade)
