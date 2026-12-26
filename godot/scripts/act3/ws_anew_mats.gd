## THE MATERIALS HIS WORDS ARE MADE OF, taken by name out of the heroes' own kit (art/attacks-anew, docs/audit/2026-12-23/attacks/KIT.md): its painted parts (assets/attacks/<name>.png,
## one byte a dot, which tone of eight), its burn maps, its shader (sheet.gdshader), its rows of colours. Another material is a line in OF and its rows here.
extends RefCounted

const PATH := "res://assets/attacks/"
## name: [its painted parts, its sheet's burn map, whether a rent's edge glows, how much it cools with its age, its sheet's row of colours, its pictures' row]
const OF := {
	"fire": ["fire", "sail", true, 1.0, "sail", "blaze"], "foul": ["fire", "sail", true, 1.0, "foul", "foul"], "ice": ["ice", "splinters", false, 0.12, "ice", "ice"],
	# (HIS fire: the same, at his size, walls as high as he is: tools/ws_great_fire.py)
	"great": ["res://assets/act3/ws_great_fire", "sail", true, 1.0, "sail", "blaze"], "greatfoul": ["res://assets/act3/ws_great_fire", "sail", true, 1.0, "foul", "foul"],
	"lightning": ["lightning", "forks", false, 0.55, "volt", "volt"], "venom": ["venom", "skin", false, 0.6, "skin", "venom"], "steam": ["steam", "vapour", false, 0.35, "steam", "steam"],
}
const TONES := {
	"sail": ["#fffbe6", "#fff3b8", "#ffe07a", "#ffb634", "#ff8a1e", "#d8481a", "#7c1e1c", "#3a1a24"],
	"blaze": ["#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#e84a14", "#96221a", "#2c1a26", "#d8481a"],
	"foul": ["#fcffd8", "#e8f88a", "#c6e63e", "#94c626", "#5a8e18", "#2e5a10", "#16201a", "#74a01c"],
	"ice": ["#ffffff", "#dff6ff", "#a6dcf8", "#64b0ea", "#3a78cc", "#264c9c", "#172c62", "#f4ffff"],
	"volt": ["#ffffff", "#fffcd0", "#fff060", "#c8b8ff", "#8a78f0", "#4c44b0", "#2a2468", "#ffffff"],
	"venom": ["#f6ffc4", "#d2ee58", "#a2ce2a", "#6ea01c", "#467416", "#284c12", "#14280e", "#e8ff90"],
	"skin": ["#f6ffc4", "#dcf268", "#b2da34", "#82b420", "#568618", "#345c14", "#1c3810", "#10200c"],
	"power": ["#fff4ea", "#ffd2bc", "#ff9a7c", "#f2503a", "#d2222e", "#92142a", "#501020", "#ff7a5a"],
	"steam": ["#ffffff", "#e6f0f4", "#c0d2dc", "#90a6b6", "#64788c", "#3e4e64", "#ff9430", "#ffe0a0"],
}
const ROWS := 64.0

static var _tones: ImageTexture = null
static var _mats := {}
static var _pics := {}


static func row(name: String) -> float:
	return (TONES.keys().find(name) + 0.5) / ROWS


static func tones() -> ImageTexture:
	if _tones == null:
		var im := Image.create(8, int(ROWS), false, Image.FORMAT_RGBA8)
		var y := 0
		for k in TONES:
			for i in 8:
				im.set_pixel(i, y, Color(TONES[k][i]))
			y += 1
		_tones = ImageTexture.create_from_image(im)
	return _tones


static func mat(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var T: Array = OF[name]
		var m := ShaderMaterial.new()
		m.shader = load("res://scripts/sheet.gdshader")
		m.set_shader_parameter("burn", load(PATH + T[1] + ".png"))
		m.set_shader_parameter("tones", tones())
		m.set_shader_parameter("pics", load(PATH + T[0] + ".png"))
		m.set_shader_parameter("past", 1.4)
		m.set_shader_parameter("rim", T[2])
		m.set_shader_parameter("cools", T[3])
		_mats[name] = m
	return _mats[name]


## {name: {w, h, ax, ay, fps, at}} and the size of the picture they lie in.
static func pics(name: String) -> Dictionary:
	var a: String = OF[name][0]
	if not _pics.has(a):
		var at: String = a if a.begins_with("res://") else PATH + a
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(at + ".json"))
		_pics[a] = {"pics": d["pics"], "size": Vector2(d["size"][0], d["size"][1]), "tex": load(at + ".png")}
	return _pics[a]
