## WHAT THE ATTACKS ARE MADE OF (docs/audit/2026-12-23/attacks/KIT.md and MATERIALS.md): one row to a material, and nothing of a material anywhere else. attack_pile.gd lays
## the parts, swipe_true.gd the sheet, each by what the row says. PICTURES ONLY.
extends RefCounted

const PATH := "res://assets/attacks/"

## WHAT A ROW SAYS
##   atlas, map     its painted parts (<atlas>.png and .json) and its sheet's burn map; `past` how far past the blade's tip the map goes; `rim` whether a rent's edge glows
##   rows           which rows of colours (swipe_true.gd TONES): its sheet's, its pictures', what it leaves on the floor, the floor's own broken pieces
##   hang, thin     how long its sheet hangs behind the blade (seconds), and never thinner than so many dots
##   sheet          how the sheet moves as it ages: `rise` up, `on` the way the blade went, `curl` and `turn` each piece its own way, `back` and `lift` its outer edge; `top` how
##                  far out it is laid; `inner` where its inner edge begins and how far out it goes; `sheds` what falls off it: how often a place, how fast at least and at most, between which ways (radians)
##   spark          what flies off: `tones` as it ages, `drag`, `grav`, `up` its own way up, `dur`, `broad`, `long` (dots to a dot a second), `most` and `least` long
##   light          its light on the floor: what the stones are multiplied by in the dark, how pale ones, what is added, the lit edges of the stones, and by day; {} none
##   figure         its light on one side of a figure: its edge, and further in
##   leaves         what is left on the floor: the first tone of its `floor` row
##   stands         the picture that stands on the floor (how many kinds, how many frames a second), and whether it is thrown off the blade's end too (`licks`)
##   bursts, column pictures played once where a blow lands; where the ground breaks
##   body           what is seen on whoever it holds: the same picture, `size` for one of 66 dots, `rate`
const TABLE := {
	"fire": {
		"atlas": "fire", "map": "sail.png", "past": 1.4, "rim": true,
		"rows": {"sheet": "sail", "pics": "blaze", "floor": "light", "stone": "stone"},
		"hang": 0.42, "thin": 46.0,
		"sheet": {"rise": 17.0, "on": 9.0, "curl": 10.0, "turn": 0.34, "back": 15.0, "lift": 10.0, "top": 1.42, "inner": [0.1, 0.4], "sheds": [0.035, 30.0, 120.0, -2.4, -0.7]},
		"spark": {"tones": [0, 2, 3, 4], "drag": 2.6, "grav": 150.0, "up": [-60.0, -10.0], "dur": [0.28, 0.6], "broad": [1.0, 2.2], "long": 0.045, "least": 4.0, "most": 15.0},
		"light": {"dark": Vector3(2.5, 1.35, 0.62), "pale": Vector3(1.22, 0.86, 0.5), "add": Vector3(0.07, 0.025, 0.0), "edge": Vector3(1.0, 0.66, 0.24), "day": Vector3(1.22, 0.9, 0.58)},
		"figure": [Color(1.0, 0.91, 0.54, 1.0), Color(1.0, 0.54, 0.12, 0.82)],
		"leaves": 4,
		"stands": {"pic": "flame", "kinds": 5, "frames": 12, "rate": 16.0}, "licks": true,
		"bursts": ["blast0", "blast1"], "column": "column",
		"body": {"pic": "flame", "size": 0.62, "rate": 16.0},
	},
}
## Which material a kind of damage is.
const OF := {"fire": "fire"}

static var _mats := {}
static var _pics := {}


static func has(el) -> bool:
	return OF.has(str(el))


static func row(name: String) -> float:
	var S = load("res://scripts/swipe_true.gd")
	return (S.NAMES.find(name) + 0.5) / S.ROWS


## Its pictures: {pics: {name: {w, h, ax, ay, fps, at}}, size}.
static func pics(name: String) -> Dictionary:
	if not _pics.has(name):
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PATH + TABLE[name]["atlas"] + ".json"))
		_pics[name] = {"pics": d["pics"], "size": Vector2(d["size"][0], d["size"][1])}
	return _pics[name]


## The shader that draws its sheet and its pictures.
static func material(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var S = load("res://scripts/swipe_true.gd")
		S.ready_up()
		var T: Dictionary = TABLE[name]
		var m := ShaderMaterial.new()
		m.shader = load("res://scripts/sheet.gdshader")
		m.set_shader_parameter("burn", load(PATH + T["map"]))
		m.set_shader_parameter("tones", S._tones)
		m.set_shader_parameter("pics", load(PATH + T["atlas"] + ".png"))
		m.set_shader_parameter("past", T["past"])
		m.set_shader_parameter("rim", T["rim"])
		_mats[name] = m
	return _mats[name]
