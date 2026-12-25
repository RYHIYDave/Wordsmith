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

const INKS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float dusk = 0.0;
// (the light that runs up the fall: how high it is now, how strong; the fall's foot on the screen)
uniform vec4 run = vec4(0.0);
uniform ivec2 fall = ivec2(22, 31);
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
	c *= mix(vec3(1.0), vec3(0.46, 0.48, 0.62), dusk);
	COLOR = vec4(c, 1.0);
}
"""

var main = null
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
var _firs: Array = []
var _run := -1.0


func _init() -> void:
	name = "wolf_lake"
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "lake.json"))


func lay(floor_layer: Node2D, _map) -> void:
	middle = Vector2(land["middle"][0], land["middle"][1])
	mid = Iso.to_screen(middle.x, middle.y)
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
		if str(q[0]).begins_with("fir"):
			_firs.append([s, float(c[3])])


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


## He howls: a light runs up the frozen fall.
func howl() -> void:
	_run = 0.0


func _process(dt: float) -> void:
	if snow != null and is_instance_valid(snow):
		mat.set_shader_parameter("dusk", snow.dusk)
	if _run >= 0.0:
		_run += dt
		var k := smoothstep(0.0, 0.2, _run) * (1.0 - smoothstep(2.3, 3.4, _run))
		mat.set_shader_parameter("run", Vector4(340.0 * smoothstep(0.0, 0.75, _run), k, 0.0, mid.y - 258.0))
		if _run > 3.4:
			_run = -1.0
			mat.set_shader_parameter("run", Vector4.ZERO)
