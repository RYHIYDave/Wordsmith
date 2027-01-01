## THE SWIPE IS THE SHEET THE BLADE SWEEPS. It is laid from the blade's own root and tip in every picture shown (swing_path.gd): its front edge is the blade
## where it is painted now, its tail where the blade was LIFE seconds ago; it begins with the blow and ends where the blade ends, runs the way it runs, leans as it
## leans, and lies behind him where the blade is behind him. OFF till the owner's yes; `--swipetrue=1` turns it on for a run (main.gd). PICTURES ONLY: what a blow
## strikes, when, how hard and how far are the rules' own and untouched.
##   seen()    hero.gd tells it which picture of which list he is shown in, each frame: everything follows from that, whatever his pace
##   ghost()   the same sheet swept by somebody who is not there (the Twin's second cut, an echo, a reflection): fx.gd
##   floor_way()   the places of the floor under the blade's tip in the blow, for what the words strew along it: fx.gd
## THE TRUE REACH: where the rules reach further than the painted sword the sheet flies out past the blade's tip along the blade's own line, in FLY seconds.
## EVERY HERO'S: what a clip says of itself (tools/swing_paths.ts) makes the difference: several paths side by side (the Demon's claws), its KIND (which strip of the
## burn map: a blade's, a fist's and a foot's thick and blunt, a claw's thin and torn, a staff's), `half` (a fist driven straight, a claw: laid along its own way, so
## many dots to either side, in place of from root to tip) and `force` (what a blow throws on past the limb, as far as it strikes).
## Painted: assets/attacks/swipe.png (tools/attack_sheets.ts) says where it tears; sheet.gdshader draws it in the game's dots; the colours are a row of TONES.
extends Node2D

const Path := preload("res://scripts/swing_path.gd")
const L := preload("res://scripts/fx_looks.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
const Kit := preload("res://scripts/attack_kit.gd")
const Materials := preload("res://scripts/attack_materials.gd")

static var ON := false

## How long the sheet hangs behind the blade, and in how long it reaches as far as the blow does (seconds).
const LIFE := 0.16
const FLY := 0.06
## Never further out than so many times the painted blade.
const FURTHEST := 2.2
## Its outer edge, once the blade has passed, a sixth past the tip at least; and where the blade cuts straight at the eye, or along its own length, the sheet is
## never thinner than so many dots: a blade has a breadth, and the air it tears more.
const PAST := 1.16
const THIN := 17.0
## A lunge's wake: how far to either side it opens, and how long it hangs.
const WAKE := 32.0
const WAKE_LIFE := 0.34
## What a straight blow throws on past the fist: in how long it is as far as the blow strikes, and in how many places. A ring's own time to open.
const THROWN := 0.09
const THROWN_IN := 22
## (it is a blunt lump of air, so many dots long, not a beam)
const SLUG := 50.0
const RING := 0.12
## Who has a sheet, and of those whose old swipe it takes the place of (the others' blows were never told as a swing: fx.gd).
const WHO := ["warrior", "brawler", "demon", "mage"]
const CUTS := ["warrior", "demon"]
const KINDS := 4
## (rows of colours, at most)
const ROWS := 128.0
## How many dots of the way the burn map is long.
const LONG := 230.0
## Pieces out along the blade (each is before him or behind him by itself).
const BANDS := 3
## A lunge's wake frays at its back: how far back each of its streaks goes, side by side, a part of the whole.
const FRAY := [0.5, 0.82, 0.38, 0.95, 0.55, 1.0, 0.44, 0.9, 0.62, 1.0, 0.36, 0.78, 0.5]
const Z_FRONT := 53
## The rows of colours, each from the blade itself to its last shred.
const TONES := {
	"cyan": ["#ffffff", "#e6fffb", "#9df6f2", "#3fd9e8", "#22b4d6", "#167fb4", "#12528e", "#122f66"],
	"echo": ["#d8fff6", "#a4f0e2", "#66d2c8", "#3aa8a8", "#2a8088", "#205f6c", "#184452", "#122c3c"],
	"power": ["#ffffff", "#fff6dc", "#ffe6a0", "#ffc860", "#f49a3c", "#c8642c", "#8a3c28", "#4c2028"],
	"wind": ["#ffffff", "#f0fff4", "#c8f6d8", "#8ee6b4", "#5cc496", "#3a9478", "#28665c", "#1a4044"],
	"fire": ["#ffffff", "#fff4c0", "#ffd860", "#ff9c2c", "#ee5c1c", "#b43018", "#6c1c1c", "#34141c"],
	"frost": ["#ffffff", "#f0faff", "#c8ecff", "#92d2fa", "#5ca8ec", "#3c78cc", "#2c4c98", "#1e2c60"],
	"lightning": ["#ffffff", "#fffff0", "#ffffa8", "#fff060", "#e8c83c", "#8e9ad8", "#4c5cb0", "#28306c"],
	"poison": ["#ffffff", "#f6ffd0", "#dcf070", "#b4cc24", "#84a01c", "#587618", "#385018", "#202e18"],
	"leech": ["#ffffff", "#ffe4e4", "#ffa8a8", "#ee5a5a", "#c02c3c", "#8a1c34", "#58142c", "#300e20"],
	# (FIRE_ANEW, attack_kit.gd: a sheet of fire, his own edge cyan; the painted fires' eight tones; its light on the floor; stone, from white hot to cold)
	"sail": ["#fffbe6", "#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#d8481a", "#5c2a2c", "#4a3c48"],
	"blaze": ["#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#e84a14", "#96221a", "#2c1a26", "#d8481a"],
	"light": ["#ffb04a66", "#ff8a2e4c", "#e8541c38", "#c03a1828", "#0e0a1290", "#0e0a1260", "#0e0a1230", "#00000000"],
	"stone": ["#ffe98a", "#ff8a1e", "#c03a18", "#5e2a30", "#3a2c3a", "#241a28", "#120c16", "#0a0710"],
	# (hellfire; and the shade a thing in the air throws)
	"hellsail": ["#e8ffff", "#e8ffff", "#b0fbf6", "#5eeef0", "#22d0e0", "#12829a", "#123c50", "#162834"],
	"hellblaze": ["#e8ffff", "#b0fbf6", "#5eeef0", "#22d0e0", "#1396ac", "#0c5468", "#0e1c2a", "#12829a"],
	"helllight": ["#5eeef066", "#22d0e04c", "#12829a38", "#0c546828", "#060e1690", "#060e1660", "#060e1630", "#00000000"],
	"hellstone": ["#b0fbf6", "#22d0e0", "#12829a", "#1c4458", "#1e2c3e", "#141e2c", "#0a1018", "#06080e"],
	# (what the words are made of, attack_materials.gd WORDS: stone's pictures, 5 to 7 light and shade over the floor itself; its sheet; its pieces; wind; panes; steel; blood; shadow; smoke; his own light)
	"grit": ["#d8d0c4", "#b8aea4", "#7a707a", "#4a424e", "#fff6e450", "#0a061c40", "#0a0612d8", "#0a0612d8"],
	"gravel": ["#d8d0c4", "#b8aea4", "#988e8c", "#7a707a", "#605762", "#4a424e", "#342c3a", "#221c28"],
	"gritstone": ["#d8d0c4", "#4a424e", "#443c48", "#3c3440", "#b0a69e", "#847a80", "#5a525c", "#342c3a"],
	"gust": ["#f2f4ea", "#d2d8cc", "#a2aa9e", "#7e867e", "#5a625e", "#444a4a", "#2c3234", "#1c2022"],
	"pane": ["#f0fafa", "#c4dcdc", "#92b4b8", "#64888e", "#44646c", "#a8ccd070", "#64888e60", "#1c2c34"],
	"keen": ["#ffffff", "#dfe5ec", "#a9b4c2", "#77839a", "#4b5670", "#262c40", "#141826", "#0c0e18"],
	"gore": ["#f0b0a4", "#d2564e", "#a82e34", "#7e1c2a", "#581422", "#380e1a", "#20080f", "#14060a"],
	"gloom": ["#b8b4d8", "#7e78ac", "#565080", "#38324e", "#272238", "#16121f", "#0c0a14", "#06050c"],
	"reek": ["#a8a4a8", "#837e86", "#5f5a66", "#444050", "#322e3e", "#221e2c", "#16121e", "#00000000"],
	"ward": ["#ffffff", "#c8fbf6", "#74e6ea", "#2aa9c4", "#1a6f92", "#124a6c", "#0e2c48", "#2aa9c458"],
	# (where two of the four meet)
	"emberfork": ["#ffffff", "#fff6b8", "#ffd84a", "#ff9a28", "#d8501c", "#7e2018", "#2c1820", "#c8b8ff"],
	"greenfire": ["#eeeca8", "#c8c862", "#98a236", "#6c7e20", "#48591a", "#2a3516", "#191c12", "#48591a"],
	"ringice": ["#ffffff", "#dff6ff", "#a6dcf8", "#64b0ea", "#3a78cc", "#264c9c", "#c8b8ff", "#f2ecff"],
	"sickice": ["#ffffff", "#e4f2ee", "#b8d8d4", "#7cb0b4", "#4a7c80", "#2c4c4a", "#1a2c28", "#7c9a2c"],
	"spitfork": ["#ffffff", "#e4f08a", "#b2ce3a", "#82a41e", "#4e7016", "#28420f", "#fff27a", "#a898f0"],
	"shade": ["#04030a60", "#04030a60", "#04030a60", "#04030a60", "#04030a60", "#04030a60", "#04030a60", "#04030a60"],
	# (attack_materials.gd: ice, its rime on the floor and its broken floor; the bolt, what it burns; venom, its skin; steam, wet stone)
	"ice": ["#ffffff", "#dff6ff", "#a6dcf8", "#64b0ea", "#3a78cc", "#264c9c", "#172c62", "#f4ffff"],
	"rime": ["#ffffff", "#e8f8ff", "#cdeefc", "#a9dcf4", "#e2f6ffb0", "#c6e9fa90", "#b4dff660", "#00000000"],
	"icestone": ["#ffffff", "#dff6ff", "#a6dcf8", "#5a94c4", "#3e5a80", "#2a3c5c", "#1a2640", "#101828"],
	"volt": ["#ffffff", "#fffcd0", "#fff060", "#c8b8ff", "#8a78f0", "#4c44b0", "#2a2468", "#ffffff"],
	"scorch": ["#ffffff", "#fff060", "#8a78f0", "#4c44b0", "#0c081870", "#0c081878", "#0c081850", "#0c081828"],
	"voltstone": ["#ffffff", "#fff060", "#c8b8ff", "#4c4468", "#34304c", "#221e36", "#120f20", "#0a0814"],
	"venom": ["#f6ffc4", "#d2ee58", "#a2ce2a", "#6ea01c", "#467416", "#284c12", "#14280e", "#e8ff90"],
	"venomskin": ["#f6ffc4", "#dcf268", "#b2da34", "#82b420", "#568618", "#345c14", "#1c3810", "#10200c"],
	"slick": ["#f6ffc4", "#d2ee58", "#a2ce2a", "#6ea01c", "#4a7a18c0", "#2c5412b0", "#1c380e80", "#00000000"],
	"venomstone": ["#f6ffc4", "#b2da34", "#6ea01c", "#4e5a34", "#364024", "#242c1a", "#141a10", "#0a0e08"],
	"steam": ["#ffffff", "#e6f0f4", "#c0d2dc", "#90a6b6", "#64788c", "#3e4e64", "#ff9430", "#ffe0a0"],
	"wet": ["#ffffff", "#e6f0f4", "#c0d2dc", "#90a6b6", "#18203488", "#18203468", "#18203440", "#00000000"],
	# (THE LIGHT OF THE PAGES, tools/page_light_bake.py: hers, the dark of the floor's cracks and one more; his, and the wood of his arrow)
	"page_mage": ["#ffffff", "#d0fffa", "#68eaf0", "#22bcd6", "#147a9c", "#0e4a68", "#0c0c28", "#68eaf060"],
	"page_ranger": ["#ffffff", "#c6fffa", "#62e8ee", "#24bcd2", "#1688a4", "#0f5a74", "#e2b06c", "#b67c4a"],
	"page_cut": ["#ffffff", "#c4fbd6", "#78e0ac", "#36c08e", "#1c7a68", "#0e4a4c", "#062430", "#36c08e"],
	"page_brawler": ["#f2fffe", "#b4faf6", "#58e2ea", "#20aecb", "#156c9c", "#123a66", "#141c3c", "#2f9cc0"],
	"volatile": ["#ffffff", "#f8e8ff", "#dcb4ff", "#b47cf4", "#8a4cd8", "#6434a8", "#442474", "#281644"],
}
const NAMES := ["cyan", "echo", "power", "wind", "fire", "frost", "lightning", "poison", "leech", "volatile", "sail", "blaze", "light", "stone", "ice", "rime", "icestone", "volt", "scorch", "voltstone", "venom", "venomskin", "slick", "venomstone", "steam", "wet", "hellsail", "hellblaze", "helllight", "hellstone", "shade", "grit", "gravel", "gritstone", "gust", "pane", "keen", "gore", "gloom", "reek", "ward", "emberfork", "greenfire", "ringice", "sickice", "spitfork", "page_mage", "page_ranger", "page_brawler", "page_cut"]

static var _tones: ImageTexture
static var _mat: ShaderMaterial

## One stroke: the places the blade has been, on the screen as they were (he may walk on), each with the moment it was there.
class Stroke:
	var clip
	var side := 0
	var row := 0
	var k := 1.0
	var last := 0
	var over := false
	## (a lunge, the blade going along its own length: the wake of its point, a cone that opens behind it along his flight; `at` where he was at each place)
	var thrust := false
	## (a sheet of a material, attack_materials.gd: its name and its row; "" the blade's own light)
	var of := ""
	var T := {}
	var life := LIFE
	## (how large this one is among his: attack_materials.gd `combo`; and which side of its way is out, told by all its places together)
	var big := 1.0
	var sense := 0.0
	var less := 1.0
	## (THE PAGES: `band`: only along the blade's outer part, the Warrior's whirl; `claw`: one broad torn sheet for a whole hand, the Demon's)
	var band := false
	var claw := false
	## (which strip of the burn map; laid along its own way, so many dots to either side; a ring along the floor)
	var kind := 0
	var half := 0.0
	var ring := false
	var arc := 360.0
	var slug := false
	var wide := PackedFloat32Array()
	var sent := false
	var nth := 0
	## (where he stood when the last place was laid: he is carried on between two pictures, and the blade with him)
	var feet := Vector2.ZERO
	var at := PackedVector2Array()
	var seed_u := 0.0
	var r := PackedVector2Array()
	var t := PackedVector2Array()
	var out := PackedVector2Array()
	var nr := PackedFloat32Array()
	var nt := PackedFloat32Array()
	var born := PackedFloat32Array()
	var u := PackedFloat32Array()
	var fly := PackedFloat32Array()

var h
var clock := 0.0
var strokes: Array[Stroke] = []
## The lines of wind that leave the blade: {at, way (dots a second), born, life, long, broad, row}.
var winds: Array = []
## (the strokes being made now, one to a path; `_now` the first of them)
var _nows: Array = []
var _now: Stroke = null
var _pic := [-1, 0, 0]
var _bare := false
var _list := -1
var _back: Node2D
var _front: Node2D
## (the same two for each material: {name: [behind him, before him]})
var _made := {}
## (for the check: the front edge as it was last drawn, on the screen)
var edge := []
var edges := {}
## (for the checks: the list and the picture he was last shown in, and his side)
var at_now := []


## Which row of colours has this name.
static func row_named(name: String) -> int:
	var i := NAMES.find(name)
	return i if i >= 0 else NAMES.size() + Materials.PAIRS.keys().find(name)


static func ready_up() -> void:
	if _mat != null:
		return
	var img := Image.create(8, int(ROWS), false, Image.FORMAT_RGBA8)
	for y in NAMES.size():
		for x in 8:
			img.set_pixel(x, y, Color(TONES[NAMES[y]][x]))
	# (and where two of the materials meet: attack_materials.gd mixed)
	var y := NAMES.size()
	for k in Materials.PAIRS:
		var row: Array = Materials.mixed(k)
		for x in 8:
			img.set_pixel(x, y, row[x])
		y += 1
	_tones = ImageTexture.create_from_image(img)
	_mat = ShaderMaterial.new()
	_mat.shader = load("res://scripts/sheet.gdshader")
	_mat.set_shader_parameter("burn", load("res://assets/attacks/swipe.png"))
	_mat.set_shader_parameter("tones", _tones)
	_mat.set_shader_parameter("kinds", float(KINDS))


## His swipe, made when it is first wanted.
static func of(hero) -> Node2D:
	if hero.swipe == null:
		hero.swipe = new()
		hero.swipe.h = hero
		hero.add_child(hero.swipe)
		hero.move_child(hero.swipe, 0)
	return hero.swipe


## He is shown in picture `i` of `list`, from `side`. `bare`: no sheet is laid for it (THE HEROES FIRST: the stroke of a plain blow is painted with him, first/first.gd).
static func seen(hero, list: int, side: int, i: int, bare := false) -> void:
	if str(hero.cls) in WHO:
		of(hero)._pic = [list, side, i]
		of(hero)._bare = bare


## (after him, each frame: a child goes after its parent)
func _process(dt: float) -> void:
	var p := _pic
	_pic = [-1, 0, 0]
	if not ON:
		if not strokes.is_empty():
			clear()
		return
	shown(p[0], p[1], p[2], dt)


func _init() -> void:
	ready_up()
	_back = Node2D.new()
	_front = Node2D.new()
	_front.z_as_relative = false
	_front.z_index = Z_FRONT
	for n in [_back, _front]:
		n.material = _mat
		add_child(n)


## The two a material's sheets are drawn on, made when they are first wanted; the plain ones lie over them.
func _made_of(name: String) -> Array:
	if not _made.has(name):
		var two := [Node2D.new(), Node2D.new()]
		two[1].z_as_relative = false
		two[1].z_index = Z_FRONT
		for n in two:
			n.material = Materials.material(name)
			add_child(n)
		move_child(_front, -1)
		_made[name] = two
	return _made[name]


## (its material is put away: attack_kit.gd)
func forget(name: String) -> void:
	if _made.has(name) and not strokes.any(func(s): return s.of == name):
		for n in _made[name]:
			n.queue_free()
		_made.erase(name)


## Whether this hero's swipe is his blade's own: what fx.gd asks before it leaves the old one out.
static func covers(hero) -> bool:
	# (THE HEROES FIRST: the stroke of steel is in his new pictures: first/first.gd)
	if hero != null and is_instance_valid(hero) and hero.get("first") != null and hero.first.shows():
		of(hero)
		return true
	return ON and hero != null and is_instance_valid(hero) and hero.get("swipe") != null and str(hero.cls) in CUTS and not Path.of(group_of(hero)).is_empty()


static func group_of(hero) -> String:
	if hero.get("first") != null and hero.first.shows():
		return "first-" + hero.first.cls + ("-" + hero.first.arms if hero.first.arms != "" else "")
	if str(hero.cls) != "warrior":
		return str(hero.cls)
	var a: String = hero.arms()
	if a != "":
		return "warrior-" + a
	return "warrior-moves" if hero.art != null and hero.art.moves else "warrior"


## Which of his three moves a list is seen in.
func _move(list: int, clip = null) -> int:
	if clip != null and clip.m >= 0:
		return clip.m
	return 2 if list == 39 or list == 45 else (1 if list == 44 or list == 41 or (list == 20 and h.arms() == "hammer") else 0)


## The row of colours a move's words give its sheet: the blade's own light where they leave it its plain look.
func row_of(i: int, second := false, echo := false) -> int:
	if second or echo:
		return NAMES.find("echo")
	var el := str(h.loadout.r(i)["element"])
	if el in ["fire", "frost", "lightning", "poison"]:
		return NAMES.find(el)
	if Kit.ON and (Kit.made_of(h, i) == "own" or Kit.made_of(h, i).begins_with("page_")):
		return 0
	var w: Array = h.loadout.wfronts(i)
	if preload("res://scripts/bare_film.gd").ON:
		w = w.filter(func(x): return str(x) != "power")
	for pair in [["power", "power"], ["swift", "wind"], ["leech", "leech"], ["volatile", "volatile"], ["poison", "poison"]]:
		if w.has(pair[0]):
			return NAMES.find(pair[1])
	return 0


## How far this move's blow reaches by the rules, in tiles; 0 where it is no matter of the blade's length.
func _reach(i: int) -> float:
	# (the others' clips say it themselves)
	if str(h.cls) != "warrior":
		return 0.0
	var r: Dictionary = h.loadout.r(i)
	var def: Dictionary = h.Words.skill(h.loadout.id(i))
	if i == 0 and not def.has("spot"):
		return float(def.get("range", h.strike_reach())) * float(r["size"])
	if i == 1 and h.arms() == "":
		return float(def.get("radius", h.WHIRL["radius"])) * float(r["size"])
	return 0.0


func _stroke(clip, side: int, row: int, reach: float, of := "") -> Stroke:
	var s := Stroke.new()
	s.clip = clip
	s.side = side
	s.row = row
	s.seed_u = randf()
	s.kind = clip.kind
	s.half = clip.half
	if of != "" and Kit.ON and not Materials.TABLE[of].has("plain"):
		s.of = of
		s.T = Materials.TABLE[s.of]
		s.row = row_named(s.T["rows"]["sheet"])
		s.life = s.T["hang"]
	if s.of == "" and _paged():
		if str(h.cls) == "demon" and clip.kind == 2:
			s.claw = true
			s.kind = 0
			s.half = 17.0
	# (how much longer than the painted blade the blow is: measured where it is furthest out)
	var far := 0.0
	for k in clip.places():
		var v: Vector3 = clip.point(k, 1, side)
		far = maxf(far, Vector2(v.x, v.y).length() / clip.tile)
	# (a staff tears no more air than it goes through)
	var least := 1.02 if clip.kind == 3 else PAST
	s.k = clampf((clip.reach / clip.tile if clip.reach > 0.0 else reach) / maxf(far, 0.1), least, FURTHEST)
	return s


## The blade at place `k` of its path, `feet` where he stands on the screen, at the moment `when`.
func _put(s: Stroke, k: int, feet: Vector2, when: float) -> void:
	if s.half > 0.0:
		_put_along(s, s.clip.point(k, 1, s.side), s.clip.point(k, 2, s.side), s.half, feet, when)
		return
	var c = s.clip
	var r3: Vector3 = c.point(k, 0, s.side)
	var t3: Vector3 = c.point(k, 1, s.side)
	var b3: Vector3 = c.point(k, 2, s.side)
	# (its line made longer, never into the floor)
	var far := s.k
	if t3.z < r3.z and s.k > 1.0:
		far = clampf(maxf(r3.z, 0.0) / (r3.z - t3.z), 1.0, s.k)
	var o3 := r3 + (t3 - r3) * far
	var r2: Vector3 = c.seen(r3)
	var t2: Vector3 = c.seen(t3)
	var o2: Vector3 = c.seen(o3)
	var body: float = c.seen(b3).z
	var t := feet + Vector2(t2.x, t2.y)
	var n := s.t.size()
	var gone := s.t[n - 1].distance_to(t) if n > 0 else 0.0
	s.u.append(s.u[n - 1] + gone / (LONG * 3.0 if s.thrust else LONG) if n > 0 else s.seed_u)
	s.r.append(feet + Vector2(r2.x, r2.y))
	s.t.append(t)
	s.at.append(feet)
	if n > 0 and gone > 1.0 and not s.thrust:
		var line := t + Vector2(o2.x - t2.x, o2.y - t2.y) - s.r[n]
		var on := (t - s.t[n - 1]).normalized()
		var thick := line.cross(on)
		# (a blade of fire throws it wider: a cut seen edge on is as big a fire as any)
		s.sense += thick
		var thin: float = s.T["thin"] if s.of != "" else (6.0 if s.kind == 3 else THIN)
		if absf(thick) < thin:
			# (to the side it leans to already, or up)
			var up := Vector2(-on.y, on.x) if thick < -0.5 or (absf(thick) <= 0.5 and on.x < 0.0) else Vector2(on.y, -on.x)
			o2 += Vector3(up.x, up.y, 0.0) * (thin - absf(thick))
	s.out.append(feet + Vector2(o2.x, o2.y) - t)
	s.nr.append(r2.z - body)
	s.nt.append(t2.z - body)
	s.born.append(when)
	s.wide.append(0.0)
	if n > 0:
		var secs := maxf(when - s.born[n - 1], 0.001)
		var quick := gone / secs
		if s.of != "":
			var P = h.fx.kit.pile(s.of) if h.fx != null and is_instance_valid(h.fx) else null
			if quick > 700.0 and k % 2 == 0 and P != null and when <= clock + 0.001:
				P.swept(s.r[n].lerp(t, randf_range(0.5, 1.05)), (t - s.t[n - 1]).normalized(), at_floor(s, t3, feet))
				if k % 6 == 0:
					P.lick(t, (t - s.t[n - 1]).normalized(), P.clock)
		elif quick > 1100.0 and k % 3 == 0:
			_wind(s, n, (t - s.t[n - 1]).normalized(), when)
		if t3.z < 14.0 and quick > 700.0 and h.fx != null and is_instance_valid(h.fx):
			_dust(s, t3, c.point(k - 1, 1, s.side) if k > 0 else t3, feet)


## The same of a fist, a foot or a claw: `at` its place, `half` so many dots to either side of the way it goes on the screen.
func _put_along(s: Stroke, at: Vector3, body: Vector3, half: float, feet: Vector2, when: float) -> void:
	var c3: Vector3 = s.clip.seen(at)
	var t := feet + Vector2(c3.x, c3.y)
	var n := s.t.size()
	var gone := s.t[n - 1].distance_to(t) if n > 0 else 0.0
	s.u.append(s.u[n - 1] + gone / LONG if n > 0 else s.seed_u)
	s.r.append(t)
	s.t.append(t)
	s.out.append(Vector2.ZERO)
	s.at.append(feet)
	var near: float = c3.z - s.clip.seen(body).z
	s.nr.append(near)
	s.nt.append(near)
	s.born.append(when)
	s.wide.append(half)
	if s.of != "" and n > 0 and n % 4 == 0 and not s.slug and when <= clock + 0.001 and gone / maxf(when - s.born[n - 1], 0.001) > 500.0 and h.fx != null and is_instance_valid(h.fx):
		h.fx.kit.pile(s.of).swept(t, (t - s.t[n - 1]).normalized(), at_floor(s, at, feet))
	# (lines of wind are an edge's: a fist's sheet is blunt)
	if s.kind == 2 and n > 0 and gone / maxf(when - s.born[n - 1], 0.001) > 1100.0 and n % 3 == 0 and when <= clock + 0.001:
		_wind(s, n, (t - s.t[n - 1]).normalized(), when)


## The blow is home: what it throws on past the limb, as far as it strikes: the sheet goes on the way the fist went, opening; or a ring along the floor.
func _throw(s: Stroke, feet: Vector2) -> void:
	s.sent = true
	var c = s.clip
	var F: Dictionary = c.force
	var k: int = c.place(c.hit)
	var a: Vector3 = c.point(k, 1, s.side)
	var shape := str(F["shape"])
	_puff(feet, a, 12 if shape in ["ring", "round"] else 7)
	if shape in ["ring", "round", "crescent"]:
		var q := _stroke(c, s.side, s.row, 0.0, s.of)
		q.over = true
		q.ring = true
		q.half = 0.0
		q.life = maxf(LIFE + (RING if shape == "ring" else 0.05), float(s.T["hang"]) + 0.06 if s.of != "" else 0.0)
		# (a hammer's along the floor from under the fist; a round blow's at its own height, from him, as wide as it strikes)
		var flat := shape == "ring"
		q.arc = minf(float(F["deg"]), 360.0)
		var mid := Vector3(a.x, a.y, 0.0) if flat else Vector3(0.0, 0.0, a.z)
		var at: Vector3 = c.seen(mid)
		var body: float = c.seen(c.point(k, 2, s.side)).z
		# (the middle of it before him: the way he faces, turned for his side)
		var ahead := deg_to_rad(c.spin[s.side])
		for i in 41:
			var w := Vector2.from_angle(ahead + deg_to_rad(q.arc) * (i / 40.0 - 0.5))
			var o: Vector3 = c.seen(Vector3(w.x, w.y, 0.0) * float(F["reach"]))
			var near: float = -1.0 if flat else c.seen(mid + Vector3(w.x, w.y, 0.0) * 30.0).z - body
			q.r.append(feet + Vector2(at.x, at.y))
			q.t.append(q.r[i])
			q.out.append(Vector2(o.x, o.y))
			q.at.append(feet)
			q.u.append(q.seed_u + i / 40.0 * q.arc / 180.0)
			q.nr.append(near)
			q.nt.append(near)
			q.born.append(clock)
			q.wide.append(0.0)
		strokes.append(q)
		return
	var b: Vector3 = c.point(k, 2, s.side)
	var was: Vector3 = c.point(maxi(0, k - 5), 1, s.side)
	var way := (a - was).normalized()
	# (a straight one along the floor whatever the arm's own last inch did; one that rises, up)
	if float(F["up"]) <= 0.0:
		var f := Vector2(a.x, a.y).normalized()
		way = Vector3(f.x, f.y, way.z * 0.35).normalized()
	var more: float = float(F["up"]) if float(F["up"]) > 0.0 else maxf(10.0, float(F["reach"]) - Vector2(a.x, a.y).length())
	var open := s.half * (1.9 if float(F["deg"]) > 30.0 else 1.6)
	var t := _stroke(c, s.side, s.row, 0.0, s.of)
	t.over = true
	t.slug = true
	t.life = LIFE * 0.8 if s.of == "" else minf(float(s.T["hang"]), 0.26)
	for i in THROWN_IN + 1:
		var x := float(i) / THROWN_IN
		_put_along(t, a + way * more * (1.0 - (1.0 - x) * (1.0 - x)), b, lerpf(s.half, open, x), feet, clock + THROWN * x)
	strokes.append(t)


## The floor's dust, kicked up under the foot he strikes from.
func _puff(feet: Vector2, a: Vector3, n: int) -> void:
	if h.fx == null or not is_instance_valid(h.fx):
		return
	var at: Vector2 = Iso.to_world(feet + Vector2(0.0, h._lift))
	var way := floor_of(a).normalized()
	for i in n:
		var v := way.rotated(randf_range(-2.4, 2.4)) * randf_range(0.6, 2.4)
		h.fx.add(at.x + v.x * 0.06, at.y + v.y * 0.06, 1.0, v.x, v.y, randf_range(10.0, 46.0), randf_range(0.25, 0.5), L.P[["st6", "st5"][randi() % 2]], 2.0, 220.0)


## The place of the floor (tiles) under a point of his room.
func at_floor(s: Stroke, p: Vector3, feet: Vector2) -> Vector2:
	return Iso.to_world(feet + Vector2(0.0, h._lift)) + floor_of(p) / s.clip.tile


## A line of wind leaves the blade the way it goes just there.
func _wind(s: Stroke, n: int, way: Vector2, when: float) -> void:
	var u := randf_range(0.8, 1.02)
	winds.append({"at": s.r[n].lerp(s.t[n], u) + s.out[n] * randf_range(0.3, 1.0), "way": way * randf_range(300.0, 560.0), "born": when + randf_range(0.0, 0.03),
		"life": randf_range(0.09, 0.16), "long": randf_range(44.0, 96.0), "broad": randf_range(1.2, 2.0), "row": s.row})


## A blow has gone home at `at` (the screen's dots), going `way`: `n` torn lines of his own light fly on through it, gone in a tenth of a second.
func torn(at: Vector2, way: Vector2, n: int) -> void:
	for i in n:
		var w := way.rotated(randf_range(-1.0, 1.0) * (1.0 if i % 3 else 1.9))
		winds.append({"at": at + w * randf_range(2.0, 12.0), "way": w * randf_range(220.0, 520.0), "born": clock + randf_range(0.0, 0.03), "life": randf_range(0.08, 0.15), "long": randf_range(18.0, 46.0),
			"broad": randf_range(1.6, 3.2), "row": 0})


## Dust, only where the blade passes near the floor, flung along with it.
func _dust(s: Stroke, t3: Vector3, was: Vector3, feet: Vector2) -> void:
	var P: Dictionary = L.P
	var at: Vector2 = Iso.to_world(feet + Vector2(0.0, h._lift)) + floor_of(t3) / s.clip.tile
	var way := floor_of(t3 - was)
	way = way.normalized() if way.length() > 0.01 else floor_of(t3).normalized()
	for i in 2:
		var v := way.rotated(randf_range(-0.6, 0.6)) * randf_range(1.0, 3.6)
		h.fx.add(at.x + randf_range(-0.15, 0.15), at.y + randf_range(-0.15, 0.15), 1.0, v.x, v.y, randf_range(12.0, 60.0), randf_range(0.25, 0.5), P[["st6", "st5", "st4"][randi() % 3]], 3.0 if randf() < 0.3 else 2.0, 260.0)


## (the Brawler's: which of his moves a list belongs to; his punches 0, his kicks 1, his big move 2)
func _move_of(list: int) -> int:
	return 2 if list in [140, 141, 142, 143, 144] else (1 if list in [61, 63, 66, 67, 68, 70] else 0)


## Which picture he is shown in now (list -1: none that is known).
func shown(list: int, side: int, i: int, dt: float) -> void:
	clock += dt
	at_now = [list, i, side]
	# (THE LIGHT OF THE PAGES: the Brawler's own sheets, painted for his new pictures: page_light.gd)
	if str(h.cls) == "brawler" and Kit.page_of(h) != "" and h.fx != null and is_instance_valid(h.fx):
		# (his painted lists are told as a thousand and their number: hero.gd)
		var n := list - 1000 if list >= 1000 else list
		var made := Kit.made_of(h, _move_of(n))
		h.fx.kit.pile(Kit.page_of(h)).limb(h, n, i, side, made)
		list = -1 if made == Kit.page_of(h) else n
	var clips: Array = [] if _bare else Path.of(group_of(h)).get(list, [])
	# (his three claws are one hand: the middle one's way, as broad as all three)
	if str(h.cls) == "demon" and list >= 1000 and clips.size() % 3 == 0 and not clips.is_empty() and _paged() and Kit.made_of(h, _move(list, clips[0])) == "":
		clips = range(1, clips.size(), 3).map(func(i_): return clips[i_])
	for n in maxi(_nows.size(), clips.size()):
		if n >= _nows.size():
			_nows.append(null)
		_now = _nows[n]
		_go(clips[n] if n < clips.size() else null, list, side, i, dt)
		_nows[n] = _now
		if _now != null:
			_now.nth = n
	_now = _nows[0] if not _nows.is_empty() else null
	_list = list
	_draw_all()


## One path of it.
func _go(clip, list: int, side: int, i: int, dt: float) -> void:
	var lunging: bool = clip != null and i >= clip.thrust
	var same := _now != null and not _now.over and _now.side == side and (list == _list or (lunging and _list == 39)) and _now.thrust == lunging
	if clip == null or i < clip.from or i > clip.to:
		if _now != null:
			_ended(_now)
	else:
		var turned: bool = same and i < _now.last and clip.loop >= 0
		if not same or (i < _now.last and not turned):
			if _now != null:
				_ended(_now)
			var m := _move(list, clip)
			# (one turn given over to the whirlwind: the same blade goes on, it does not begin again)
			_now = _stroke(clip, side, row_of(m), _reach(m), Kit.made_of(h, m))
			_now.thrust = lunging
			if _now.of != "":
				# (nobody's tap covers more than the sword's: film_every_hero.gd cover: a staff carries less, an axe reaches further and is made shorter by it)
				_now.big = float(_now.T.get("combo", {}).get(list, 1.0)) * (0.7 if _now.kind == 3 else 1.0)
				_now.less = (0.7 if str(_now.T["shot"]) == "jag" else 0.84) if str(h.cls) == "warrior" and h.arms() == "axe" else 1.0
				_now.less *= float(_now.T.get("less", 1.0))
				for w in Kit.ways_of(h, m):
					_now.big *= {"broader": 1.22, "narrower": 0.62, "goes off": 1.08}.get(w, 1.0)
					_now.life *= {"quicker": 0.62, "hangs longer": 1.6}.get(w, 1.0)
			if _now.of == "":
				_now.band = m == 1 and not lunging and str(h.cls) == "warrior" and h.arms() == "" and _paged()
				_now.life = WAKE_LIFE if lunging else (0.32 if _now.band else (0.26 if _now.claw else LIFE))
			_now.last = maxi(i - 1, clip.from - 1) if clip.loop >= 0 or lunging else clip.from - 1
			strokes.append(_now)
			_now.feet = _feet()
			_put(_now, clip.place(_now.last), _feet(), clock - dt)
		elif _now.clip != clip:
			# (his flight's pictures lead on to his landing's)
			_now.clip = clip
			_now.last = clip.from - 1
		# (what it throws on past the fist is laid: it goes no further with the arm)
		if _now.sent and str(clip.force["shape"]) == "cone":
			return
		# (his page's: the floor lit blue along his line, gone in a third of a second)
		if lunging and _now.of == "" and str(h.cls) == "warrior" and _paged() and h.world.distance_to(_lit) > 0.55:
			_lit = h.world
			h.fx.kit.pile("page_own").glow_on(h.world, 1.7, 0.33)
		if lunging and i == _now.last:
			# (the point goes on with him between two pictures)
			_put(_now, clip.place(i), _feet(), clock)
			_now.feet = _feet()
		if lunging and _now.of != "" and h.fx != null and is_instance_valid(h.fx) and list == 39:
			h.fx.kit.pile(_now.of).trail(h.world)
		if i != _now.last:
			var ks := []
			if turned:
				# (a loop's last picture leads on to its first)
				for k in range(clip.place(_now.last) + 1, clip.places()):
					ks.append(k)
				for k in range(clip.place(clip.loop), clip.place(i) + 1):
					ks.append(k)
			else:
				for k in range(clip.place(_now.last) + 1, clip.place(i) + 1):
					ks.append(k)
			# (what lay between the picture before and this one was swept in that time, never in more than a thirtieth of a second a picture)
			var span := minf(ks.size() / float(clip.sub) / 30.0, maxf(dt, 1.0 / 30.0) * 1.5)
			for n in ks.size():
				_put(_now, ks[n], _now.feet.lerp(_feet(), float(n + 1) / ks.size()), clock - span * (1.0 - float(n + 1) / ks.size()))
			_now.feet = _feet()
			_now.last = i
		if not _now.sent and i >= clip.hit and not clip.force.is_empty():
			_throw(_now, _feet())


var _lit := Vector2.INF


## Whether the pages' light is on (attack_kit.gd clean).
func _paged() -> bool:
	return h.fx != null and is_instance_valid(h.fx) and h.fx.kit.clean()


## The cut has ended: what it is made of breaks off its end and flies on.
func _ended(s: Stroke) -> void:
	if s.over:
		return
	s.over = true
	if s.of == "" or s.thrust or s.t.size() < 6 or h.fx == null or not is_instance_valid(h.fx):
		return
	var at := PackedVector2Array()
	var on := PackedVector2Array()
	for i in range(1, s.t.size() - 1):
		var way := s.t[i + 1] - s.t[i - 1]
		if way.length() > 2.0:
			at.append(s.t[i] + s.out[i])
			on.append(way.normalized())
	# (three claws side by side: a third each)
	h.fx.kit.pile(s.of).breaks(at, on, s.big * (0.2 if s.kind == 2 else (0.6 if s.half > 0.0 else 1.0)))


func _feet() -> Vector2:
	return h.position - Vector2(0.0, h._lift)


## The sheet of a blow made by one who is not there: `list` as he makes it, from `at` (tiles) the way `way`, `wait` seconds from now.
func ghost(list: int, at: Vector2, way: Vector2, move: int, second: bool, wait := 0.0) -> void:
	var side := side_of(way)
	for clip in Path.of(group_of(h)).get(list, []):
		_ghost(clip, side, at, move, second, wait)


func _ghost(clip, side: int, at: Vector2, move: int, second: bool, wait: float) -> void:
	# (the second cut, the echo's: of what the move is made of, or of glass: attack_materials.gd)
	var of := Kit.made_of(h, move) if Kit.ON else ""
	var s := _stroke(clip, side, row_of(move, second, not second), _reach(move), "" if not Kit.ON else (of if "glass" in of else "glass"))
	# (it is the lesser of the two: both together cover no more than one blow does)
	if s.of != "":
		s.big = 0.4
	s.over = true
	strokes.append(s)
	var feet: Vector2 = Iso.to_screen(at.x, at.y) - Vector2(0.0, h._lift)
	for k in clip.places():
		_put(s, k, feet, clock + wait + k / float(clip.sub) / 30.0)


## Which of his eight sides (baked_hero.gd SIDES) is seen of one who faces `way` on the floor.
static func side_of(way: Vector2) -> int:
	return [0, 2, 3, 4, 5, 6, 1, 7][posmod(roundi(rad_to_deg(atan2(way.y, way.x)) / 45.0), 8)]


## A way in his room (forward, to his left, up; as turned for his side) as one on the game's floor.
static func floor_of(v: Vector3) -> Vector2:
	return Vector2(v.x, -v.y)


## `n` places of the floor (tiles, from where he stands) under the blade's tip through the blow of `list`; `reach` as far out as the blow goes.
func floor_way(list: int, side: int, n: int, reach: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	var clips: Array = Path.of(group_of(h)).get(list, [])
	if clips.is_empty():
		return out
	var clip = clips[0]
	for i in n:
		var v: Vector3 = clip.point(roundi(lerpf(clip.sub, clip.places() - 1, float(i) / maxf(1.0, n - 1.0))), 1, side)
		var q: Vector2 = floor_of(v) / clip.tile
		out.append(q * maxf(1.0, reach / maxf(q.length(), 0.4)))
	return out


func list_now() -> int:
	return _list


func clear() -> void:
	strokes = []
	winds = []
	_now = null
	_nows = []
	_list = -1
	_draw_all()


# --- drawn ---

func _draw_all() -> void:
	edge = []
	edges = {}
	position = -h.position
	for i in range(strokes.size() - 1, -1, -1):
		var s := strokes[i]
		if s.over or not _nows.has(s):
			if s.born.is_empty() or clock - s.born[s.born.size() - 1] > s.life:
				strokes.remove_at(i)
	winds = winds.filter(func(w): return clock - w["born"] < w["life"])
	RenderingServer.canvas_item_clear(_back.get_canvas_item())
	RenderingServer.canvas_item_clear(_front.get_canvas_item())
	for two in _made.values():
		for q in two:
			RenderingServer.canvas_item_clear(q.get_canvas_item())
	if strokes.is_empty() and winds.is_empty():
		return
	var m := [Mesh7.new(), Mesh7.new()]
	var made := {}
	for s in strokes:
		if s.of != "" and not made.has(s.of):
			made[s.of] = [Mesh7.new(), Mesh7.new()]
		_lay(s, made[s.of] if s.of != "" else m)
	for w: Dictionary in winds:
		_lay_wind(w, m[1])
	# (a blade of whatever stays his: its own edge, cyan, over the sheet)
	if _now != null and _now.of != "" and not _now.over and not _now.t.is_empty():
		var e := _now.t.size() - 1
		_edge(_now, e, m[1 if _now.nt[e] >= 0.0 else 0])
	for q in 2:
		m[q].draw_on([_back, _front][q])
	for name in made:
		for q in 2:
			made[name][q].draw_on(_made_of(name)[q])


## The corners of one layer.
class Mesh7:
	var pts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var cols := PackedColorArray()
	var ids := PackedInt32Array()

	func draw_on(c: CanvasItem) -> void:
		if not ids.is_empty():
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ids, pts, cols, uvs)


func _lay(s: Stroke, m: Array) -> void:
	var row := (s.row + 0.5) / ROWS
	var first := 0
	var n := s.born.size()
	while first < n and clock - s.born[first] > s.life:
		first += 1
	first = maxi(0, first - 1)
	while n > first and s.born[n - 1] > clock + 0.0001:
		n -= 1
	if n - first < 2:
		return
	if not s.over and _nows.has(s):
		edges[s.nth] = [s.r[n - 1], s.t[n - 1], s.r[n - 2], s.t[n - 2]]
		if s == _now:
			edge = edges[s.nth]
	var strip := s.kind * 0.025
	var bands := FRAY.size() - 1 if s.thrust else BANDS
	# (a wake lies along his blade)
	var along := (s.t[n - 1] - s.r[n - 1]).normalized()
	var across := along.orthogonal()
	# (each place's corners once a layer; a piece goes to the layer it is in: before him or behind)
	for lay in 2:
		var q: Mesh7 = m[lay]
		var base := q.pts.size()
		var used := false
		for i in range(first, n):
			var age := (clock - s.born[i]) / s.life
			var g := smoothstep(0.0, FLY, clock - s.born[i])
			var tip := s.t[i] + s.out[i] * g
			var inner := (lerpf(0.52, 0.86, clampf(age, 0.0, 1.0)) if s.band else 0.06 + 0.56 * clampf(age, 0.0, 1.0))
			var line := tip - s.r[i]
			var root := s.r[i]
			var top := 1.03
			if s.of != "" and not s.ring and s.wide[i] <= 0.0:
				var W: Dictionary = s.T["sheet"]
				# (it goes on a little the way the blade went, rises, and its outer edge falls behind: it rolls over)
				var a2 := age * age
				var on := (s.t[mini(i + 1, n - 1)] - s.t[maxi(i - 1, 0)]).normalized()
				# (and each piece curls its own way)
				var curl := sin(s.u[i] * TAU * 4.0 + 0.8) * a2
				root += on * W["on"] * a2 + Vector2(0.0, -W["rise"] * a2) - on * curl * W["curl"]
				if W.has("band"):
					# (only along its outermost path: thin where it began, broadest past the middle, thin again at its end once the blade is gone)
					var x := (s.u[i] - s.u[first]) / maxf(s.u[n - 1] - s.u[first], 0.001)
					var horn := pow(clampf(x / 0.4, 0.0, 1.0), 0.7) * (pow(clampf((1.0 - x) / 0.22, 0.0, 1.0), 0.6) if s.over else 1.0)
					var out := on.orthogonal() * (-1.0 if s.sense < 0.0 else 1.0) * lerpf(0.35, 1.0, horn) * s.big
					root = tip - out * float(W["band"][0]) + on * W["on"] * a2 + Vector2(0.0, -W["rise"] * a2) - on * curl * W["curl"]
					line = out * (float(W["band"][0]) + float(W["band"][1]))
				if s.less < 1.0 and not W.has("band"):
					root += line * (1.0 - s.less) * 0.6
					line *= s.less
				line = line.rotated(curl * W["turn"]) + on * -W["back"] * a2 + Vector2(0.0, -W["lift"] * a2)
				if lay == 0 and age > 0.4 and age < 0.95 and randf() < W["sheds"][0] and h.fx != null and is_instance_valid(h.fx):
					h.fx.kit.pile(s.of).ember(root + line * randf_range(0.6, 1.1), Vector2.from_angle(randf_range(W["sheds"][3], W["sheds"][4])), randf_range(W["sheds"][1], W["sheds"][2]))
				top = W["top"]
				inner = W["inner"][0] + W["inner"][1] * clampf(age, 0.0, 1.0)
				# (a staff is no blade: only its end carries it)
				if s.kind == 3 and not W.has("band"):
					inner = maxf(inner, 0.62)
			elif s.ring:
				var open := clampf((clock - s.born[i]) / RING, 0.0, 1.0)
				# (an arc's two ends run out thin)
				var end := 1.0 if s.arc >= 360.0 else pow(maxf(sin(PI * float(i) / (n - 1)), 0.0), 0.6)
				line = s.out[i] * (0.3 + 0.7 * (1.0 - (1.0 - open) * (1.0 - open))) * (0.93 + 0.07 * end)
				inner = lerpf(1.0, 0.52 + 0.34 * clampf(age, 0.0, 1.0), end)
			elif s.wide[i] > 0.0:
				# (to either side of its own way, its front end round, thinner as it goes out)
				var go := (s.t[mini(i + 1, n - 1)] - s.t[maxi(i - 1, first)]).normalized()
				var w := s.wide[i] * (1.0 - (0.45 if s.kind == 1 else 0.75) * age * age)
				if s.kind == 1:
					# (a fist is blunt: round before, and round behind)
					var to_front := minf((s.u[n - 1] - s.u[i]) * LONG / (w * 0.85), 1.0)
					var back := s.u[first]
					if s.slug:
						back = maxf(back, s.u[n - 1] - SLUG * (1.0 - 0.8 * clampf((clock - s.born[n - 1]) / s.life, 0.0, 1.0)) / LONG)
					var to_back := clampf((s.u[i] - back) * LONG / (w * (1.6 if s.slug else 2.4)), 0.0, 1.0)
					w *= maxf(sqrt(1.0 - (1.0 - to_front) * (1.0 - to_front)), 0.12) * sqrt(1.0 - (1.0 - to_back) * (1.0 - to_back))
				if s.of == "" and s.kind == 1:
					# (thin: the fist's own path, not a tube)
					w *= 0.6
				if s.of != "":
					# (a rope is as thick as a rope, whatever throws it; a flame is never a smooth ribbon: it swells and is torn)
					match str(s.T["shot"]):
						"drop":
							w = clampf(w, 5.0, 8.0) if s.kind != 2 else 4.0
						"flame":
							w = maxf(w * 0.85, 6.0) * (0.95 + 0.42 * sin(s.u[i] * 41.0 + s.seed_u * 9.0) * sin(s.u[i] * 23.0))
						_:
							w = maxf(w * 1.4, 6.0)
				var side := go.orthogonal()
				if s.claw:
					# (rounded off at the claws)
					var front := clampf((s.u[n - 1] - s.u[i]) * LONG / 40.0, 0.0, 1.0)
					# (thin where it began, and its edges in rags: no ribbon)
					var x := clampf((s.u[i] - s.u[0]) * LONG / 260.0, 0.0, 1.0)
					w = s.half * lerpf(1.0, 0.35, age) * lerpf(0.2, 1.0, sqrt(front * (2.0 - front))) * lerpf(0.12, 1.0, x)
					w *= 1.0 + 0.1 * sin(s.u[i] * 61.0 + s.seed_u * 9.0) * sin(s.u[i] * 37.0)
				root = s.t[i] - side * w
				line = side * w * 2.0
				inner = 0.0
				top = 1.0
			# (the same of a material: its own map across the band or the ring, and it goes as it goes)
			if s.of != "" and (s.ring or s.wide[i] > 0.0):
				var W: Dictionary = s.T["sheet"]
				var a2 := age * age
				root += line * inner + Vector2(0.0, -W["rise"] * a2 * 0.6)
				line *= (1.0 - inner) / (1.4 if float(s.T["past"]) > 1.0 else 1.0) * float(s.T.get("wake", 1.0))
				inner = 0.0
				top = W["top"]
			for b in bands + 1:
				if s.thrust:
					# (from his point back through all the places he flew through; closed at the point however long ago that was there)
					var x := lerpf(-0.03, 1.03, float(b) / bands)
					q.pts.append(s.t[n - 1] - along * s.at[i].distance_to(s.at[n - 1]) * float(FRAY[b]) + across * (x * 2.0 - 1.0) * lerpf(1.0, WAKE * (float(s.T.get("wake", 1.0)) if s.of != "" else 1.0), pow(clampf(age - (clock - s.born[n - 1]) / s.life, 0.0, 1.0), 0.9)))
					q.uvs.append(Vector2(s.u[i], x))
					q.cols.append(Color(age, row, 0.0, 0.0))
					continue
				# (a little past the edge, so that the edge is the map's and lies in dots)
				var v := lerpf(inner - 0.03, top, float(b) / bands)
				q.pts.append(root + line * v)
				q.uvs.append(Vector2(s.u[i], v))
				# (an arc flung out: white at its front, older the further behind it)
				q.cols.append(Color(age * 0.75 + 0.5 * (1.0 - v) / maxf(1.0 - inner, 0.05) if s.ring else age, row, strip, inner))
		for i in range(first, n - 1):
			for b in bands:
				var v := (b + 0.5) / bands * 0.7 + 0.3
				var near := lerpf(s.nr[i] + s.nr[i + 1], s.nt[i] + s.nt[i + 1], v)
				# (a wake lies behind him who flies out of it)
				if (1 if near >= 0.0 and not s.thrust else 0) != lay:
					continue
				used = true
				var a := base + (i - first) * (bands + 1) + b
				var c := a + bands + 1
				q.ids.append_array([a, a + 1, c + 1, a, c + 1, c])
		if not used:
			q.pts.resize(base)
			q.uvs.resize(base)
			q.cols.resize(base)


func _edge(s: Stroke, e: int, q: Mesh7) -> void:
	var along := s.t[e] - s.r[e]
	var base := q.pts.size()
	for lay in 2:
		var side := along.orthogonal().normalized() * (3.0 if lay == 0 else 1.3)
		q.pts.append_array([s.t[e] + side, s.t[e] - side, s.r[e] + side, s.r[e] - side])
		q.uvs.append_array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 0), Vector2(1, 1)])
		var a := Color((3.5 if lay == 0 else 0.5) / 8.0, 0.5 / ROWS, 1.0, 0.0)
		q.cols.append_array([a, a, a, a])
		var b := base + lay * 4
		q.ids.append_array([b, b + 1, b + 2, b + 1, b + 3, b + 2])


func _lay_wind(w: Dictionary, q: Mesh7) -> void:
	var t: float = clock - w["born"]
	if t < 0.0:
		return
	var k := t / float(w["life"])
	var way: Vector2 = w["way"]
	var dir := way.normalized()
	var at: Vector2 = w["at"] + way * t
	var long: float = float(w["long"]) * (1.0 - k * k)
	var side := dir.orthogonal() * float(w["broad"]) * (1.0 - 0.6 * k)
	var row: float = (w["row"] + 0.5) / ROWS
	var base := q.pts.size()
	q.pts.append_array([at + dir * long * 0.35 + side, at + dir * long * 0.35 - side, at - dir * long * 0.65 + side, at - dir * long * 0.65 - side])
	q.uvs.append_array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 0), Vector2(1, 1)])
	var a := Color((1.5 if k < 0.3 else (2.5 if k < 0.65 else 3.5)) / 8.0, row, 1.0, 0.0)
	q.cols.append_array([a, a, a, a])
	q.ids.append_array([base, base + 1, base + 2, base + 1, base + 3, base + 2])
