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
##   leaves, torn   what is left on the floor: the first tone of its `floor` row, and how jagged its edge is (0 round lumps, 1 a star)
##   shines         whether it is a light: then it lights a side of the figures, and by day they throw a shadow away from it
##   lands          how big its burst is where a blow lands that has no blast of its own (0: only what flies off)
##   stands         the picture that stands on the floor (how many kinds, how many frames, how many a second; `whole` its frames are its whole life, not a loop), and whether it is thrown off the blade's end too (`licks`)
##   bursts, column pictures played once where a blow lands; where the ground breaks
##   cools          how much further on in its colours the sheet goes with its age (1 fire: from white to soot; 0 a thing that stays as it is till it is gone)
##   flick          between which ages the sheet is not there: it is seen, it is gone, it is seen once more; [2, 2] never
##   lamp           how much of the dark it opens round it (0 none)
##   body           what is seen on whoever it holds: the same picture, `size` for one of 66 dots, `rate`
const TABLE := {
	"fire": {
		"atlas": "fire", "map": "sail.png", "past": 1.4, "rim": true, "cools": 1.0, "flick": Vector2(2, 2), "lamp": 1.0,
		"rows": {"sheet": "sail", "pics": "blaze", "floor": "light", "stone": "stone"},
		"hang": 0.42, "thin": 46.0,
		"sheet": {"rise": 17.0, "on": 9.0, "curl": 10.0, "turn": 0.34, "back": 15.0, "lift": 10.0, "top": 1.42, "inner": [0.1, 0.4], "sheds": [0.035, 30.0, 120.0, -2.4, -0.7]},
		"spark": {"tones": [0, 2, 3, 4], "drag": 2.6, "grav": 150.0, "up": [-60.0, -10.0], "dur": [0.28, 0.6], "broad": [1.0, 2.2], "long": 0.045, "least": 4.0, "most": 15.0},
		"light": {"dark": Vector3(2.5, 1.35, 0.62), "pale": Vector3(1.22, 0.86, 0.5), "add": Vector3(0.07, 0.025, 0.0), "edge": Vector3(1.0, 0.66, 0.24), "day": Vector3(1.22, 0.9, 0.58)},
		"figure": [Color(1.0, 0.91, 0.54, 1.0), Color(1.0, 0.54, 0.12, 0.82)],
		"leaves": 4, "lands": 0.0, "torn": 0.0, "shines": true,
		"stands": {"pic": "flame", "kinds": 5, "frames": 12, "rate": 16.0, "whole": false}, "licks": true,
		"bursts": ["blast0", "blast1"], "column": "column",
		"body": {"pic": "flame", "size": 0.62, "rate": 16.0},
	},
	"ice": {
		"atlas": "ice", "map": "splinters.png", "past": 1.4, "rim": false, "cools": 0.12, "flick": Vector2(2, 2), "lamp": 0.35,
		"rows": {"sheet": "ice", "pics": "ice", "floor": "rime", "stone": "icestone"},
		"hang": 0.5, "thin": 44.0,
		"sheet": {"rise": -12.0, "on": 0.0, "curl": 0.0, "turn": 0.0, "back": 0.0, "lift": 0.0, "top": 1.42, "inner": [0.06, 0.0], "sheds": [0.03, 10.0, 60.0, 0.6, 2.5]},
		"spark": {"tones": [0, 1, 3, 4], "drag": 1.6, "grav": 620.0, "up": [-130.0, -30.0], "dur": [0.25, 0.5], "broad": [1.6, 3.2], "long": 0.03, "least": 6.0, "most": 14.0},
		"light": {"dark": Vector3(0.95, 1.12, 1.4), "pale": Vector3(0.95, 1.02, 1.12), "add": Vector3(0.0, 0.006, 0.016), "edge": Vector3(0.26, 0.38, 0.56), "day": Vector3(0.86, 1.0, 1.16)},
		"figure": [Color(0.93, 0.99, 1.0, 1.0), Color(0.5, 0.77, 0.98, 0.8)],
		"leaves": 4, "lands": 0.0, "torn": 0.7, "shines": false,
		"stands": {"pic": "spike", "kinds": 5, "frames": 13, "rate": 0.0, "whole": true}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "column",
		"body": {"pic": "crust", "kinds": 3, "frames": 1, "size": 0.9, "rate": 0.0},
	},
	"lightning": {
		"atlas": "lightning", "map": "forks.png", "past": 1.4, "rim": false, "cools": 0.55, "flick": Vector2(0.34, 0.52), "lamp": 1.2,
		"rows": {"sheet": "volt", "pics": "volt", "floor": "scorch", "stone": "voltstone"},
		"hang": 0.2, "thin": 40.0,
		"sheet": {"rise": 0.0, "on": 4.0, "curl": 6.0, "turn": 0.2, "back": 0.0, "lift": 0.0, "top": 1.42, "inner": [0.0, 0.0], "sheds": [0.03, 160.0, 420.0, -3.1, 3.1]},
		"spark": {"tones": [0, 1, 3, 5], "drag": 5.0, "grav": 60.0, "up": [-40.0, 40.0], "dur": [0.1, 0.24], "broad": [0.8, 1.5], "long": 0.055, "least": 5.0, "most": 24.0},
		"light": {"dark": Vector3(1.6, 1.55, 2.2), "pale": Vector3(1.1, 1.08, 1.25), "add": Vector3(0.03, 0.03, 0.06), "edge": Vector3(0.7, 0.68, 0.86), "day": Vector3(1.06, 1.05, 1.16)},
		"figure": [Color(1.0, 1.0, 0.86, 1.0), Color(0.72, 0.66, 1.0, 0.85)],
		"leaves": 5, "lands": 0.0, "torn": 1.0, "shines": true,
		"stands": {"pic": "arc", "kinds": 5, "frames": 12, "rate": 26.0, "whole": false}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "column",
		"body": {"pic": "arc", "kinds": 5, "frames": 12, "size": 0.75, "rate": 22.0},
	},
	"venom": {
		"atlas": "venom", "map": "skin.png", "past": 1.4, "rim": false, "cools": 0.6, "flick": Vector2(2, 2), "lamp": 0.0,
		"rows": {"sheet": "venomskin", "pics": "venom", "floor": "slick", "stone": "venomstone"},
		"hang": 0.62, "thin": 42.0,
		"sheet": {"rise": -30.0, "on": 6.0, "curl": 7.0, "turn": 0.12, "back": 4.0, "lift": -10.0, "top": 1.42, "inner": [0.08, 0.1], "sheds": [0.05, 0.0, 30.0, 1.2, 1.9]},
		"spark": {"tones": [1, 2, 2, 3], "drag": 0.8, "grav": 700.0, "up": [-90.0, 10.0], "dur": [0.3, 0.55], "broad": [1.6, 2.8], "long": 0.03, "least": 4.0, "most": 14.0},
		"light": {}, "figure": [Color(0.96, 1.0, 0.77, 0.9), Color(0.63, 0.81, 0.16, 0.7)],
		"leaves": 4, "lands": 0.85, "torn": 0.0, "shines": false,
		"stands": {"pic": "puddle", "kinds": 5, "frames": 14, "rate": 0.0, "whole": true}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "column",
		"body": {"pic": "drip", "kinds": 5, "frames": 12, "size": 0.8, "rate": 9.0},
	},
	# WHERE TWO MEET (MEET, below)
	"steam": {
		"atlas": "steam", "map": "vapour.png", "past": 1.4, "rim": false, "cools": 0.35, "flick": Vector2(2, 2), "lamp": 0.6,
		"rows": {"sheet": "steam", "pics": "steam", "floor": "wet", "stone": "stone"},
		"hang": 0.5, "thin": 46.0,
		"sheet": {"rise": 30.0, "on": 6.0, "curl": 12.0, "turn": 0.3, "back": 6.0, "lift": 10.0, "top": 1.42, "inner": [0.06, 0.1], "sheds": [0.03, 20.0, 90.0, 0.4, 2.7]},
		"spark": {"tones": [0, 1, 6, 3], "drag": 1.8, "grav": 520.0, "up": [-130.0, -30.0], "dur": [0.25, 0.5], "broad": [1.4, 2.8], "long": 0.03, "least": 5.0, "most": 13.0},
		"light": {"dark": Vector3(1.9, 1.35, 1.0), "pale": Vector3(1.08, 1.0, 0.95), "add": Vector3(0.04, 0.02, 0.01), "edge": Vector3(1.0, 0.85, 0.66), "day": Vector3(0.94, 0.98, 1.05)},
		"figure": [Color(1.0, 0.98, 0.92, 1.0), Color(1.0, 0.7, 0.4, 0.7)],
		"leaves": 4, "lands": 0.0, "torn": 0.0, "shines": false,
		"stands": {"pic": "puff", "kinds": 5, "frames": 14, "rate": 0.0, "whole": true}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "column",
		"body": {"pic": "puff", "kinds": 5, "frames": 14, "size": 0.6, "rate": 14.0},
	},
}
## TWO THAT MEET make a third (MATERIALS.md says of every two what); where it is not made yet, the first of the two is seen.
const MEET := {"fire+frost": "steam", "frost+fire": "steam"}
## Which material a kind of damage is.
const OF := {"fire": "fire", "frost": "ice", "lightning": "lightning", "poison": "venom"}

static var _mats := {}
static var _pics := {}


static func has(el) -> bool:
	return OF.has(str(el))


## What a move is made of, by what it resolves to (loadout.gd r): its kind of damage, or of its two kinds what they make; "" what the kit does not draw.
static func of_move(r: Dictionary) -> String:
	var el := str(r.get("element", ""))
	var two = r.get("element2")
	return MEET.get(el + "+" + str(two), OF.get(el, "")) if two != null and str(two) != "" else OF.get(el, "")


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
		for k in ["rim", "cools", "flick"]:
			m.set_shader_parameter(k, T[k])
		_mats[name] = m
	return _mats[name]
