## THE OPEN DUNES, the desert's first floor (src/art/dunes.ts painted it, tools/godot_dunes.ts baked it: assets/dunes/). Behind
## DESERT: off, nothing here is ever made (`--desert=1`; main.gd _build, the place "dunes").
##   THE LAND HAS TRUE HEIGHT: `at` is the painter's own height field; floor_map.gd lift_at and iso.gd on_land ask it, so whatever
##     walks, falls or is drawn on the floor rises and sinks with the dunes. No slope hides the ground behind it.
##   THE GROUND comes in by blocks round him (512 dots a side, a byte a dot, coloured by a shader): those the screen shows and a
##     margin; the rest let go of.
##   THE FALLEN GIANT is a layer of his own (giant.json, giant.png; src/art/dunes_giant.ts): slices among what stands, so that a body goes
##     behind, under and before him; his shadows; the tiles he lies on. Taken away or changed, the ground and the way are the same.
##     A piece that stands before the hero turns clear round him, as the walls of other floors do (look.gd SEE_ONE's oval).
##   THE PRINTS: one MultiMesh of PRINTS marks, the oldest used again; the wind fills each in FILL seconds (its own shader).
##   THE BLOWING SAND: one MultiMesh of strips along the crests, drawn by a shader; on a phone that runs slow it is thinned, then
##     put away (WIND), before anything else is.
##   THE GREAT BANKS at the sides: too steep to climb; the sand runs under his feet and carries him back down, faster the higher
##     he has got. THE SOFT SAND: he sinks to the knee, and walks at SOFT_PACE.
##   THE PACKS (land.json `waits`): each held where it waits till he is near: in plain sight, beyond a crest and pouring over it, or
##     under the sand and up round him. AWAKE_MOST are awake at once: a pack past that waits till he is on it.
extends Node2D

## PICTURES FIRST: off until the yes. THE WHOLE DESERT hangs on it: its five floors (PLACES), their own monsters, their bosses.
static var DESERT := false

# --- THE DESERT'S FIVE FLOORS, ONE TABLE (main.gd asks only here; how a branch's next commit comes in: docs/audit/2026-12-23/desert/JOIN.md)

## (the number of the desert's first floor)
const FIRST_FLOOR := 21
## Each by its folder in assets/ (the name main.gd builds it by): `say`, what `--place=` calls it; `n`, which of the five; `own`, its
## monsters: true its own, false stand-ins of the game's still; `boss`, his kind, "" none yet; `song`, music.json's (the desert has none
## of its own yet: borrowed); `fog`, only what he has seen is shown; `corners`, how dark the screen's corners; `veil`, 0 where its light
## is painted in it. A place's layings: assets/newfloor/layouts.json, `<folder>_n1`, `_n2`.
const PLACES := {
	"dunes": {"say": "dunes", "n": 0, "name": "THE OPEN DUNES", "script": "desert.gd", "own": true, "boss": "sandking", "song": "f7", "fog": true, "corners": 0.1},
	"canyon": {"say": "canyon", "n": 1, "name": "THE SLOT CANYON", "script": "canyon.gd", "own": true, "boss": "flood", "song": "f8", "fog": true, "corners": 0.42},
	"oasis_town": {"say": "town", "n": 2, "name": "THE OASIS TOWN", "script": "oasis_town.gd", "own": true, "plain": "canyon_snake", "boss": "djinn", "song": "f11", "fog": true, "corners": 0.3, "veil": 0.0},
	"pyramid_floor": {"say": "pyramid", "n": 3, "name": "THE PYRAMID", "script": "pyramid_floor.gd", "own": true, "boss": "pharaoh2", "song": "f13", "fog": false, "corners": 0.25, "veil": 0.0},
	"salt": {"say": "salt", "n": 4, "name": "THE SALT FLAT", "script": "salt.gd", "own": true, "boss": "saltworm", "song": "f15", "fog": false, "corners": 0.3},
}
## What hangs on DESERT, each turned off alone by its own argument (`--ownfolk=0`: the stand-ins): [script, its switch].
const HANGS := {
	"ownfolk": ["dunefolk/folk.gd", "ON"], "sandking": ["act4/sandking.gd", "SANDKING_ON"], "oasis": ["oasis_town.gd", "OASIS"],
	"saltflat": ["salt.gd", "DESERT"], "saltfight": ["salt.gd", "FIGHT"],
	"flood": ["flood_spirit.gd", "FLOOD"], "djinn": ["djinn.gd", "DJINN"], "pharaoh2": ["pharaoh2.gd", "PHARAOH_2"],
	# (the bosses' entrances, boss_cines/)
	"sandkingintro": ["boss_cines/sandking.gd", "SANDKING_INTRO"], "floodintro": ["boss_cines/flood.gd", "FLOOD_INTRO"],
	"djinnintro": ["boss_cines/djinn.gd", "DJINN_INTRO"], "saltintro": ["boss_cines/saltworm.gd", "SALT_INTRO"],
	"pharaoh2intro": ["boss_cines/pharaoh2.gd", "PHARAOH2_INTRO"],
}
## (the place that is there only while its own switch is on)
const NEEDS := {"oasis_town": "oasis", "salt": "saltflat"}
const CHECKS := {"dunes": "check_dunes.gd", "canyon": "check_canyon.gd", "oasistown": "check_oasis_town.gd", "pyramidfloor": "check_pyramid_floor.gd",
	"salt": "check_salt.gd", "saltmoves": "check_salt_moves.gd", "saltfight": "check_salt_fight.gd", "sandking": "check_sandking.gd", "dunefolk": "check_dunefolk.gd", "townfolk": "check_townfolk.gd",
	"canyonfolk": "check_canyonfolk.gd", "tombfolk": "check_tombfolk.gd", "tombmoves": "check_tombmoves.gd", "tomb": "check_tomb.gd", "saltfolk": "check_salt_folk.gd", "saltland": "check_salt_land.gd", "pharaoh2": "check_pharaoh2.gd", "flood": "check_flood.gd", "djinn": "check_djinn.gd", "desert": "check_desert.gd"}
## HOW STRONG THEY ARE, one rule for the five: a place's plain monster is set at floor 20's plain one (LAST: the middle one's life and
## blow, assets/floor20), carried on up the game's own line (life 0.35 a floor, blows 0.22) to its own floor; and, there being three
## times as many of them, at HORDE of that (weighed by the open dunes walked by the level select's hero: at 0.73 of the life he was 335 s to the bowl). Each kind keeps how it
## stands to its place's plain one. The bosses' numbers are their own (act4/sandking.gd LAID, salt_boss.gd N).
const LAST := {"life": 275.0, "dmg": 69.9, "xp": 83.0}
const HORDE := {"life": 0.5, "dmg": 0.9, "xp": 0.4}

## NO BLOW OF A BOSS OF THESE FLOORS takes more of a whole hero (life and barrier) than this: hero.gd _hurt_by.
const BOSS_MOST := 0.45

static var laying := ""
static var _off := {}
## (the files whose switches are set: one that nobody holds is let go of, and its switch with it)
static var _held := []


static func hang(arg: Callable) -> void:
	if arg.call("desert") != "":
		DESERT = arg.call("desert") == "1"
	# (floor 25's boss asked for by his number)
	if arg.call("only") == "saltfight" or arg.call("bosskind") in ["sandking", "flood", "saltworm"] or (arg.call("only") == "boss" and arg.call("floor") == str(FIRST_FLOOR + 4)):
		DESERT = true
	for k in HANGS:
		var v: String = arg.call(k)
		_off[k] = v == "0"
		if DESERT or v != "":
			var F = load("res://scripts/" + HANGS[k][0])
			F.set(HANGS[k][1], v == "1" or (DESERT and v == ""))
			_held.append(F)
	# (the king of the open dunes with an army, off unless asked for: `--kingarmy=1`)
	if arg.call("kingarmy") != "":
		var KA = load("res://scripts/act4/sandking_army.gd")
		KA.KING_ARMY = arg.call("kingarmy") == "1"
		_held.append(KA)
	if arg.call("plainsky") == "1":
		load("res://scripts/salt.gd").PLAIN_SKY = true


static func has(where: String) -> bool:
	return DESERT and PLACES.has(where) and not _off.get(NEEDS.get(where, ""), false)


## What `--place=` asks for, as main.gd names it: "town", the oasis town; "pyramid_n2", the pyramid's third laying.
static func asked(what: String) -> String:
	if not DESERT:
		return what
	for k in PLACES:
		for said in [PLACES[k]["say"], k]:
			if what == said:
				return k
			if what.begins_with(said + "_n"):
				laying = k + what.trim_prefix(said)
				return k
	return what


## The place that is floor `n` of the way down.
static func place_at(n: int) -> String:
	for k in PLACES:
		if DESERT and int(PLACES[k]["n"]) >= 0 and n == FIRST_FLOOR + int(PLACES[k]["n"]):
			return k
	return "floor%d" % n


static func floor_of(where: String) -> int:
	return FIRST_FLOOR + int(PLACES[where]["n"])


static func last_floor(n: int) -> int:
	return FIRST_FLOOR + 4 if DESERT and n >= FIRST_FLOOR - 1 else n


static func rows(all: Array) -> Array:
	return all + [["THE DESERT", FIRST_FLOOR, FIRST_FLOOR + 4]] if DESERT else all


## A test hero for a floor past the story's last: floor 20's, a level and five points of his best a floor more.
static func grown(run: Dictionary, last: Dictionary, d: int) -> Dictionary:
	var up := d - (FIRST_FLOOR - 1)
	if up <= 0 or last.is_empty():
		return run
	run["level"] = int(last["level"]) + up
	run["gear"] = last["gear"]
	run["words"] = last["words"]
	run["attrs"] = (last["attrs"] as Dictionary).duplicate()
	var best := ""
	for k in run["attrs"]:
		if best == "" or float(run["attrs"][k]) > float(run["attrs"][best]):
			best = k
	run["attrs"][best] = float(run["attrs"][best]) + 5.0 * up
	return run


## main.gd _build, in its order: made (`open`), laid (`put`), its monsters made ready (`before`), begun (`begun`).
static func open(where: String, dir: String):
	return load("res://scripts/" + PLACES[where]["script"]).new(dir + "/") if has(where) else null


static func put(main, where: String, ground: Node2D, parts: Dictionary) -> void:
	var D = main.desert
	for k in parts:
		if k in D:
			D.set(k, parts[k])
	# (true height: the dunes, and the canyon where its bed falls)
	if where == "dunes" or ("land" in D and not D.land.get("falls", []).is_empty()):
		main.map.dunes = D
	if int(PLACES[where]["n"]) >= 0:
		main.map.depth = floor_of(where)
	D.lay(ground, main.map)
	main._place.add_child(D)


static func before(main, where: String, monsters, data: Dictionary) -> void:
	if int(PLACES[where]["n"]) < 0:
		return
	var D = main.desert
	if where == "salt" and load("res://scripts/salt.gd").FIGHT:
		# (the packs' strength laid on them here, in the floor's own numbers: his are his own, and he is laid beside them)
		var K := how_strong(data["monsters"], floor_of(where))
		for m in data["monsters"]:
			for k in ["life", "maxLife", "dmgMin", "dmgMax", "xp"]:
				m[k] = float(m[k]) * float(K[{"life": "life", "maxLife": "life", "dmgMin": "dmg", "dmgMax": "dmg", "xp": "xp"}[k]])
			m["life"] = roundf(m["life"])
			m["maxLife"] = m["life"]
		# (his own check has him alone on the flat)
		var alone: bool = main._arg("only") in ["saltfight", "boss", "bossintro", "saltmoves", "scenesafe", "bossretry"]
		load("res://scripts/salt_boss.gd").lay(main.map, data, main.loot.words_found_at(20), Array(main._arg("words").split(",", false)), alone)
		main.map.depth = floor_of(where)
		return
	# (the open dunes' king comes himself: his stand-in goes)
	if where == "dunes" and load("res://scripts/act4/sandking.gd").SANDKING_ON:
		data["monsters"] = data["monsters"].filter(func(m): return not m["boss"])
	# (the town's are dealt anew out of its own kinds: the rule is laid on those, not on the stand-ins)
	var S := how_strong(load("res://scripts/dunefolk/folk.gd").dealt(monsters, data.duplicate(true), D.DIR + "monsters.json"), floor_of(where), str(PLACES[where].get("plain", "")))
	S["words"] = main.loot.words_found_at(20)
	S.merge(monsters.strength)
	monsters.strength = S


## (`kind`: which of its kinds is the plain one, where more than half are its smallest, as the town's imps are: else the whole floor would be
## set by those, half as strong again as the others)
static func how_strong(all: Array, n: int, kind := "") -> Dictionary:
	var plain := all.filter(func(m): return not m["boss"] and not m.get("elite", false) and not m.get("champion", false) and (kind == "" or m["kind"] == kind))
	var mid := func(of: Callable) -> float:
		var v := plain.map(of)
		v.sort()
		return maxf(0.1, float(v[v.size() / 2])) if not v.is_empty() else 1.0
	var line := func(a: float) -> float: return (1.0 + a * (n - 1)) / (1.0 + a * (FIRST_FLOOR - 2))
	var life: float = LAST["life"] * HORDE["life"] * line.call(0.35) / mid.call(func(m): return float(m["life"]))
	return {"life": life, "boss": life, "dmg": LAST["dmg"] * HORDE["dmg"] * line.call(0.22) / mid.call(func(m): return (float(m["dmgMin"]) + float(m["dmgMax"])) / 2.0),
		"xp": LAST["xp"] * HORDE["xp"] * line.call(0.25) / mid.call(func(m): return float(m["xp"]))}


static func begun(main, where: String, monsters, veil: ShaderMaterial) -> void:
	var P: Dictionary = PLACES[where]
	var D = main.desert
	# (a boss's numbers are his own: the horde's strength is not laid on him)
	var strong: Dictionary = monsters.strength
	monsters.strength = {}
	if "monsters" in D:
		D.monsters = monsters
	if D.has_method("begin"):
		D.begin()
	veil.set_shader_parameter("deep", P["corners"])
	if P.has("veil"):
		veil.set_shader_parameter("veil_a", P["veil"])
	if int(P["n"]) < 0:
		monsters.strength = strong
		return
	var end: Vector2 = main.map.end
	match where:
		"dunes":
			if load("res://scripts/act4/sandking.gd").SANDKING_ON:
				load("res://scripts/act4/sandking.gd").lay(main, end, Vector2(0, 1))
		"canyon":
			if load("res://scripts/flood_spirit.gd").FLOOD:
				load("res://scripts/flood_fight.gd").lay(monsters)
		"oasis_town":
			# (THE FIRE DJINN comes out here, of the lamp in the square)
			if load("res://scripts/djinn.gd").DJINN:
				load("res://scripts/djinn_place.gd").lay(main, end)
		"pyramid_floor":
			pass  # (THE PHARAOH: laid by his floor, pyramid_floor.gd `begin`, on his throne)
	monsters.strength = strong
	var way = load("res://scripts/desert_way.gd").new()
	way.main = main
	way.hero = main.hero
	way.sfx = main.sfx
	way.at = main._free_near(Vector2(D.land["home"][0], D.land["home"][1]) if "land" in D and D.land.has("home") else end + Vector2(3.4, -3.4))
	main._way = way
	main._place.add_child(way)


static func song(where: String) -> String:
	return str(PLACES[where]["song"]) if has(where) else ""


## THE WAY IN, testers only: a door in the practice room (desert_door.gd); none with the switch off. The level select has the five too (title.gd).
static func door(main, stands: Node2D):
	if not DESERT:
		return null
	var d = load("res://scripts/desert_door.gd").new()
	d.main = main
	d.hero = main.hero
	stands.add_child(d)
	return d


## (`--only=<name>`: a check of the desert's, run whole; false, none of them)
static func check(main, hero, dir: String) -> bool:
	var only: String = main._arg("only")
	if only == "boss" and main._arg("floor") == str(FIRST_FLOOR + 4):
		only = "saltfight"
	if not CHECKS.has(only):
		return false
	# (`--keep=<dir>`: every picture of it as the phone shows it, by its number, for a film; the sound from --write-movie, whose own pictures
	# are cut to the project's size)
	var keep: String = main._arg("keep")
	if keep != "":
		DirAccess.make_dir_recursive_absolute(keep)
		RenderingServer.frame_post_draw.connect(func(): main.get_viewport().get_texture().get_image().save_jpg("%s/%06d.jpg" % [keep, Engine.get_process_frames()], 0.92))
	await load("res://scripts/" + CHECKS[only]).new().run(main, hero, dir)
	return true


# --- the open dunes themselves ---

const Iso := preload("res://scripts/iso.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const PRINTS := 6000
const FILL := 40.0
const GRAINS := 900
## (a step along the shadows on the screen: the light goes along (0.965, -0.262), 25 degrees over the sand: art/dunes.ts SUN)
const LIGHT := Vector2(0.965, -0.262)
const AWAKE_MOST := 50
## (one he walks right into may wake past that, never past this)
const AWAKE_CEILING := 62
const GIVE_UP := 22.0
## (past this many living on his screen, those of a pack who have fallen LEFT tiles behind him give him up: under the sand, and home)
const SEEN_MOST := 70
const LEFT := 6.5
const WAKE := {"open": 13.0, "over": 14.0, "under": 3.6}
## (a pack that sits, lies and sharpens its blades is seen at it before it notices him)
const SEEN_WAITING := 10.5
const Waiting := preload("res://scripts/dunefolk/waiting.gd")
const SOFT_PACE := 0.42
const KNEE := 13.0

var main = null
var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
## (how strong the wind blows: 2 whole, 1 half its strips, 0 none; `wind_held` for the checks: never changed by the clock)
var wind := 2
var wind_held := false
var _h := PackedFloat32Array()
var _shade := PackedByteArray()
var _edge := PackedFloat32Array()
var _g := 4
var _w := 0
var _rows := 0
var _tw := 0
var _th := 0
var _prints: MultiMesh
var _print_mat: ShaderMaterial
var _wind_mat: ShaderMaterial
var _wind_n: MultiMeshInstance2D
var _grains: MultiMesh
var _grain_mat: ShaderMaterial
var _next := 0
var _next_grain := 0
var _t := 1000.0
var _walkers := {}
var _casts: Node2D
var _ground: Node2D
var _ground_mat: ShaderMaterial
var _blocks := {}
var _coming := {}
## (how far past the screen a block is kept once it is up, blocks)
var keep := 1.1
var _all_blocks := {}
var _giant_mat: ShaderMaterial
var _giant_boxes: Array = []
var _chests := {}
var _packs := {}
var _skirt: Sprite2D
var _sunk := 0.0
var _slow := 0.0
var _slide_t := 0.0


## (its files: the laying dealt this visit, new_floor.gd: assets/dunes/, dunes_n1/, ...)
var DIR := "res://assets/dunes/"


func _init(from := "res://assets/dunes/") -> void:
	DIR = from
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))
	_g = int(land["hg"])
	_tw = int(land["w"])
	_th = int(land["h"])
	_w = _tw * _g + 1
	_rows = _th * _g + 1
	_h = FileAccess.get_file_as_bytes(DIR + "heights.bin.gz").decompress(_w * _rows * 4, FileAccess.COMPRESSION_GZIP).to_float32_array()
	_shade = FileAccess.get_file_as_bytes(DIR + "shade.bin.gz").decompress(_w * _rows, FileAccess.COMPRESSION_GZIP)
	_edge.resize(_tw * _th)
	for i in _tw * _th:
		_edge[i] = float(land["edge"][i]) / 10.0
	land.erase("edge")
	for b in land["blocks"]:
		_all_blocks[Vector2i(int(b[0]), int(b[1]))] = true


## The heights are the game's while this place is laid (iso.gd): let go of with it.
func _exit_tree() -> void:
	if Iso.land == self:
		Iso.land = null
	if hero != null and is_instance_valid(hero):
		hero.ride_lift = 0.0


## How high the sand is at (x, y), picture pixels.
func at(x: float, y: float) -> float:
	var fx := clampf(x * _g, 0.0, _w - 1.001)
	var fy := clampf(y * _g, 0.0, _rows - 1.001)
	var i := int(fx)
	var j := int(fy)
	var u := fx - i
	var v := fy - j
	var o := j * _w + i
	return lerpf(lerpf(_h[o], _h[o + 1], u), lerpf(_h[o + _w], _h[o + _w + 1], u), v)


func shaded(x: float, y: float) -> bool:
	return _shade[clampi(roundi(y * _g), 0, _rows - 1) * _w + clampi(roundi(x * _g), 0, _w - 1)] != 0


## How far past the open sand (x, y) is, tiles (less than 0: on it).
func edge(x: float, y: float) -> float:
	var fx := clampf(x - 0.5, 0.0, _tw - 1.001)
	var fy := clampf(y - 0.5, 0.0, _th - 1.001)
	var i := int(fx)
	var j := int(fy)
	var o := j * _tw + i
	return lerpf(lerpf(_edge[o], _edge[o + 1], fx - i), lerpf(_edge[o + _tw], _edge[o + _tw + 1], fx - i), fy - j)


func on_screen(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, at(p.x, p.y))


## The small map's colour of tile `i`: crests light, shade dark, the giant bone, the bowl its own.
const CHART := ["#6b4c50", "#7a5570", "#c48f5a", "#dcae6c", "#ffe9b0", "#e8a050"]
var _chart_c: PackedColorArray = []
func chart(i: int, lit: bool) -> Color:
	if _chart_c.is_empty():
		for c in CHART:
			_chart_c.append(Color(c))
	var c: Color = Color("#d8cfc0") if main != null and main.map.tiles[i] == FloorMap.WALL else _chart_c[land["chart"].unicode_at(i) - 48]
	return c if lit else c.darkened(0.32)


# --- laid ---

const TONES := """
shader_type canvas_item;
uniform vec4 tones[24] : source_color;
uniform float step_of = 25.0;
void fragment() {
	COLOR = tones[int(texture(TEXTURE, UV).r * 255.0 / step_of + 0.5)];
}
"""


static func _tones(list: Array, blank := false) -> PackedColorArray:
	var out := PackedColorArray()
	if blank:
		out.append(Color(0, 0, 0, 0))
	for c in list:
		out.append(Color(c))
	while out.size() < 24:
		out.append(Color(0, 0, 0, 0))
	return out


static func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


## Laid as the place is built: the sand under everything, the giant among what stands, the tiles he lies on shut.
func lay(ground: Node2D, map) -> void:
	Iso.land = self
	_ground = ground
	_ground_mat = _mat(TONES)
	_ground_mat.set_shader_parameter("tones", _tones(land["sand"]))
	_ground_mat.set_shader_parameter("step_of", float(land["tone"]))
	_lay_giant(map)
	_make_prints()
	_casts = Node2D.new()
	_casts.draw.connect(_draw_casts)
	flats.add_child(_casts)
	_make_wind()
	_make_grains()
	_lay_chests(map)
	_skirt = Sprite2D.new()
	_skirt.texture = _skirt_pic()
	_skirt.visible = false
	stands.add_child(_skirt)


## Begun once everyone is on the floor: the packs held where they wait, the word laid in the giant's shade.
func begin() -> void:
	_packs = {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or not land["waits"].has(str(m.pack_id)):
			continue
		var id: int = m.pack_id
		if not _packs.has(id):
			var w: Dictionary = land["waits"][str(id)]
			_packs[id] = {"how": str(w["how"]), "first": str(w["how"]), "home": Vector2(w["x"], w["y"]), "at": Vector2(w["x"], w["y"]), "all": [], "out": false}
		_packs[id]["all"].append(m)
		m.set_meta("laid", m.world)
		m.held_in = true
		if _packs[id]["how"] == "under":
			m.set_meta("row_hidden", true)
	for P in _packs.values():
		if P["how"] == "open":
			Waiting.deal(P["all"])
	var loot = main.loot
	var pool: Array = loot.drops_at(loot.power()).filter(func(w): return loot.pics.has("word:" + str(w)))
	if not pool.is_empty():
		loot._word(Vector2(land["word"][0], land["word"][1]), str(pool.pick_random()), true)
	_stream(true)


## THE GROUND BY BLOCKS: those in sight and a margin asked for (on a thread), a few put up each frame; those far off let go of.
func _stream(now := false) -> void:
	var cam := get_viewport().get_camera_2d()
	var c: Vector2 = cam.get_screen_center_position() if cam != null else on_screen(hero.world)
	if now:
		c = on_screen(hero.world)
	var half := get_viewport_rect().size / 2.0
	var size := float(land["block"])
	var a := ((c - half - Vector2(200, 160)) / size).floor()
	var b := ((c + half + Vector2(200, 160)) / size).floor()
	for y in range(int(a.y), int(b.y) + 1):
		for x in range(int(a.x), int(b.x) + 1):
			var k := Vector2i(x, y)
			if _blocks.has(k) or not _all_blocks.has(k):
				continue
			var path := DIR + "g_%d_%d.png" % [x, y]
			if now:
				_put_block(k, load(path))
			elif not _coming.has(k):
				_coming[k] = path
				ResourceLoader.load_threaded_request(path)
	var put := 0
	for k in _coming.keys():
		if put >= 2:
			break
		var st := ResourceLoader.load_threaded_get_status(_coming[k])
		if st == ResourceLoader.THREAD_LOAD_LOADED:
			_put_block(k, ResourceLoader.load_threaded_get(_coming[k]))
			_coming.erase(k)
			put += 1
		elif st != ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			_coming.erase(k)
	var far := Rect2(c - half, half * 2.0).grow(size * keep)
	for k in _blocks.keys():
		if not far.intersects(Rect2(Vector2(k) * size, Vector2(size, size))):
			_blocks[k].queue_free()
			_blocks.erase(k)


func _put_block(k: Vector2i, tex: Texture2D) -> void:
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.material = _ground_mat
	s.position = Vector2(k) * float(land["block"])
	_ground.add_child(s)
	_blocks[k] = s


const GIANT := """
shader_type canvas_item;
uniform vec4 tones[24] : source_color;
uniform float step_of = 11.0;
uniform vec4 win[4];
uniform vec2 round_him = vec2(250.0, 140.0);
uniform vec2 round_it = vec2(62.0, 62.0);
varying vec2 world;
varying flat float foot;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	foot = MODEL_MATRIX[3].y;
}
void fragment() {
	vec4 c = tones[int(texture(TEXTURE, UV).r * 255.0 / step_of + 0.5)];
	float cut = 0.0;
	for (int k = 0; k < 4; k++) {
		// (win: where, how far down the painter's order it stands, how open)
		if (win[k].w > 0.0 && foot > win[k].z) {
			vec2 o = world - win[k].xy;
			vec2 r = k == 0 ? vec2(round_him.x, o.y > 0.0 ? 240.0 : round_him.y) : round_it;
			cut = max(cut, win[k].w * (1.0 - smoothstep(0.5, 1.0, length(o / r))));
		}
	}
	c.a *= 1.0 - 0.85 * cut;
	COLOR = c;
}
"""


func _lay_giant(map) -> void:
	if not FileAccess.file_exists(DIR + "giant.json"):
		return
	var L: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "giant.json"))
	var sheet: Texture2D = load(DIR + "giant.png")
	_giant_mat = _mat(GIANT)
	var under := _mat(TONES)
	for m in [_giant_mat, under]:
		m.set_shader_parameter("tones", _tones(L["tones"], true))
		m.set_shader_parameter("step_of", float(L["tone"]))
	var boxes := {}
	for e in L["slices"]:
		var s := Sprite2D.new()
		s.texture = sheet
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(e["sx"], e["sy"], e["w"], e["h"])
		if float(e["d"]) < 0.0:
			s.material = under
			s.position = Vector2(e["x"], e["y"])
			flats.add_child(s)
			continue
		s.material = _giant_mat
		s.position = Vector2(0, float(e["d"]) * Iso.HH)
		s.offset = Vector2(e["x"], float(e["y"]) - s.position.y)
		stands.add_child(s)
		var r := Rect2(e["x"], e["y"], e["w"], e["h"])
		if boxes.has(e["id"]):
			var b: Array = boxes[e["id"]]
			b[0] = (b[0] as Rect2).merge(r)
			b[1] = maxf(b[1], s.position.y)
		else:
			boxes[e["id"]] = [r, s.position.y]
	_giant_boxes = boxes.values()
	for i in L["solid"]:
		map.tiles[int(i)] = FloorMap.WALL
		map.walk[int(i)] = 0


## Whether a piece of the giant stands before a body of `up` picture pixels at `p`.
func _behind(p: Vector2, tall := 50.0) -> bool:
	var s := on_screen(p)
	var y := (p.x + p.y) * Iso.HH
	for b in _giant_boxes:
		if float(b[1]) > y and (b[0] as Rect2).intersects(Rect2(s.x - 14.0, s.y - tall, 28.0, tall)):
			return true
	return false


var _open := [0.0, 0.0, 0.0, 0.0]
var _open_at := [Vector4.ZERO, Vector4.ZERO, Vector4.ZERO, Vector4.ZERO]
func _see_through(dt: float) -> void:
	if _giant_mat == null:
		return
	var who: Array = []
	if _behind(hero.world):
		who.append(hero.world)
	else:
		who.append(null)
	var near: Array = []
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_squared_to(hero.world) < 200.0:
			near.append(m.world)
	if near.size() > 1:
		var h: Vector2 = hero.world
		near.sort_custom(func(a, b): return a.distance_squared_to(h) < b.distance_squared_to(h))
	for p in near.slice(0, 14):
		if who.size() >= 4:
			break
		if _behind(p):
			who.append(p)
	for k in 4:
		var on: bool = k < who.size() and who[k] != null
		_open[k] = move_toward(_open[k], 1.0 if on else 0.0, dt / 0.2)
		if on:
			var s := on_screen(who[k]) - Vector2(0, 0.0 if k == 0 else 24.0)
			_open_at[k] = Vector4(s.x, s.y, (who[k].x + who[k].y) * Iso.HH, 0)
		var q: Vector4 = _open_at[k]
		_open_at[k] = Vector4(q.x, q.y, q.z, _open[k])
	_giant_mat.set_shader_parameter("win", _open_at)


func _lay_chests(map) -> void:
	var tex: Texture2D = load(DIR + "chest.png")
	for p in map.props:
		if p["kind"] != "chest":
			continue
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 56, 64)
		s.position = Iso.to_screen(p["x"], p["y"])
		s.offset = Vector2(-28, -48.0 - roundf(at(p["x"], p["y"])))
		stands.add_child(s)
		_chests[int(p["i"])] = [p, s]


func _quad(w: float, h: float) -> ArrayMesh:
	return _shape(PackedVector2Array([Vector2(0, 0), Vector2(w, 0), Vector2(0, h), Vector2(w, h)]))


## A band of a mesh: its points in pairs, one edge and the other.
func _shape(v: PackedVector2Array) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_TEX_UV] = v
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, a)
	return m


func _many(n: int, mesh: ArrayMesh) -> MultiMesh:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_2D
	mm.use_custom_data = true
	mm.mesh = mesh
	mm.instance_count = n
	for i in n:
		mm.set_instance_transform_2d(i, Transform2D(0.0, Vector2(-1e5, -1e5)))
		mm.set_instance_custom_data(i, Color(-1000, 0, 0, 0))
	return mm


func _show_many(mm: MultiMesh, mat: ShaderMaterial, on: Node2D) -> MultiMeshInstance2D:
	var n := MultiMeshInstance2D.new()
	n.multimesh = mm
	n.material = mat
	on.add_child(n)
	return n


# --- the prints ---

const PRINT_W := 30.0
const PRINT_H := 18.0
const PRINT_SHADER := """
shader_type canvas_item;
uniform float now = 0.0;
uniform float fill = 40.0;
varying flat vec4 what;
varying vec2 at;
void vertex() { what = INSTANCE_CUSTOM; at = VERTEX; if (now - what.x >= fill) { VERTEX = vec2(0.0); } }
float foot(vec2 p, vec2 dir, float size) {
	vec2 f = vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	return length(vec2(dot(f, dir), dot(f, vec2(-dir.y, dir.x)) * 1.7)) / size;
}
void fragment() {
	float age = (now - what.x) / fill;
	vec2 p = floor(at) + 0.5 - vec2(15.0, 9.0);
	vec2 dir = vec2(cos(what.z), sin(what.z));
	// (the wind fills it from its sunward side: it closes and pales)
	float size = what.y * (1.0 - 0.45 * age * age);
	float d = foot(p, dir, size);
	float side = foot(p + vec2(-2.0, -1.0), dir, size);
	bool dark = what.w > 0.5;
	float left = 1.0 - floor(age * 5.0) / 5.0;
	if (d < 1.0) {
		vec3 deep = dark ? vec3(0.255, 0.192, 0.305) : vec3(0.549, 0.373, 0.408);
		vec3 mid = dark ? vec3(0.353, 0.267, 0.376) : vec3(0.69, 0.486, 0.361);
		COLOR = vec4(side > 1.0 ? deep : mid, 0.8 * left);
	} else if (side < 1.0) {
		COLOR = vec4(dark ? vec3(0.549, 0.373, 0.408) : vec3(0.965, 0.851, 0.6), 0.5 * left);
	} else {
		COLOR = vec4(0.0);
	}
}
"""


func _make_prints() -> void:
	_prints = _many(PRINTS, _quad(PRINT_W, PRINT_H))
	_print_mat = _mat(PRINT_SHADER)
	_print_mat.set_shader_parameter("fill", FILL)
	_show_many(_prints, _print_mat, flats)


## One print at `p`, made `ago` seconds ago by a foot `size` tiles long going along `way`.
func print_at(p: Vector2, way: Vector2, size: float, ago := 0.0) -> void:
	var s := on_screen(p) - Vector2(PRINT_W, PRINT_H) / 2.0
	_prints.set_instance_transform_2d(_next, Transform2D(0.0, s.round()))
	_prints.set_instance_custom_data(_next, Color(_t - ago, size, way.angle(), 1.0 if shaded(p.x, p.y) else 0.0))
	_next = (_next + 1) % PRINTS


func _stride(r: float) -> float:
	return 0.3 + r * 0.85


func _foot(c: Vector2, way: Vector2, r: float, i: int) -> void:
	var f := way.normalized()
	print_at(c + f.orthogonal() * r * (0.42 if i % 2 == 0 else -0.42), f, minf(0.24, 0.035 + r * 0.27))
	if r > 0.5:
		burst(c, 3, 26.0)


# --- grains thrown up ---

const GRAIN_SHADER := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat float tone;
varying flat float a;
void vertex() {
	float t = now - INSTANCE_CUSTOM.x;
	float life = 0.35 + abs(INSTANCE_CUSTOM.w) * 0.35;
	a = t >= 0.0 && t < life ? 1.0 : 0.0;
	VERTEX = a * (VERTEX * (INSTANCE_CUSTOM.w > 0.6 ? 4.0 : 2.0) + floor(vec2(INSTANCE_CUSTOM.y * t, INSTANCE_CUSTOM.z * t + 190.0 * t * t)));
	tone = INSTANCE_CUSTOM.w;
}
void fragment() { COLOR = vec4(tone > 0.5 ? vec3(0.929, 0.776, 0.51) : vec3(0.769, 0.561, 0.353), a); }
"""


func _make_grains() -> void:
	_grains = _many(GRAINS, _quad(1.0, 1.0))
	_grain_mat = _mat(GRAIN_SHADER)
	_show_many(_grains, _grain_mat, self)


## Sand thrown up at `p`: `n` grains, `force` picture pixels a second at most, drifting down the wind.
func burst(p: Vector2, n: int, force: float, wait := 0.0) -> void:
	var s := on_screen(p)
	for i in n:
		_grains.set_instance_transform_2d(_next_grain, Transform2D(0.0, (s + Vector2(randf_range(-9, 9), randf_range(-5, 3))).round()))
		_grains.set_instance_custom_data(_next_grain, Color(_t + wait + randf() * 0.06, randf_range(-0.5, 0.8) * force, -randf_range(0.3, 1.0) * force * 1.3, randf()))
		_next_grain = (_next_grain + 1) % GRAINS


# --- each frame ---

func _process(dt: float) -> void:
	_t += dt
	_print_mat.set_shader_parameter("now", _t)
	_grain_mat.set_shader_parameter("now", _t)
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	_stream()
	_wait_and_wake(dt)
	_walked(hero, 0.36)
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.visible and m.kind != "vulture" and m.kind != "bat":
			_walked(m, m.r)
			_carry_back(m, m.r, dt)
	if hero.alive:
		_carry_back(hero, 0.3, dt)
		_soft_sand(dt)
	_see_through(dt)
	_casts.queue_redraw()
	_lift_loot()
	for i in _chests:
		var q: Array = _chests[i]
		if int(q[0]["state"]) != 0 and q[1].region_rect.position.x == 0.0:
			q[1].region_rect.position.x = 56.0
			burst(Vector2(q[0]["x"], q[0]["y"]), 14, 70.0)
	_ease_wind(dt)


## THE WIND GOES FIRST on a phone that cannot keep up: slower than 45 frames a second for 3 s on end, half its strips; and again, none.
func _ease_wind(dt: float) -> void:
	_wind_mat.set_shader_parameter("now", fmod(_t, 512.0))
	if wind_held:
		return
	_slow = maxf(0.0, _slow + (dt if dt > 1.0 / 45.0 else -dt * 2.0))
	if _slow > 3.0 and wind > 0:
		_slow = 0.0
		set_wind(wind - 1)


func set_wind(k: int) -> void:
	wind = k
	_wind_n.visible = k > 0
	_wind_n.multimesh.visible_instance_count = -1 if k > 1 else _wind_n.multimesh.instance_count / 2


## THE GREAT BANKS: past the open sand's edge the sand runs, and takes whoever is on it back down: more the higher he is.
func _carry_back(who, r: float, dt: float) -> void:
	var p: Vector2 = who.world
	var e := edge(p.x, p.y)
	if e <= 0.0:
		return
	var down := -Vector2(edge(p.x + 1, p.y) - edge(p.x - 1, p.y), edge(p.x, p.y + 1) - edge(p.x, p.y - 1))
	if down.length() < 0.01:
		return
	down = down.normalized()
	who.world = main.map.slide(p, r, down * minf(11.0, e * 2.6) * dt)
	if who == hero and e > 0.5:
		_slide_t -= dt
		if _slide_t <= 0.0:
			_slide_t = 0.07
			burst(p + down * 0.3, 2, 30.0)
			print_at(p, down, 0.16)


func _soft_sand(dt: float) -> void:
	var k := 0.0
	for q in land["soft"]:
		var d: float = hero.world.distance_to(Vector2(q[0], q[1])) / float(q[2])
		if d < 1.0:
			k = clampf((1.0 - d) * 4.0, 0.0, 1.0)
	_sunk = move_toward(_sunk, k, dt * 3.0)
	if k > 0.0:
		hero._slow_t = maxf(hero._slow_t, 0.12)
		hero._slow_by = maxf(hero._slow_by if hero._slow_t > 0.13 else 0.0, (1.0 - SOFT_PACE) * k)
	if _sunk > 0.0 or hero.ride_lift != 0.0:
		hero.ride_lift = -KNEE * _sunk
	_skirt.visible = _sunk > 0.15
	if _skirt.visible:
		_skirt.position = Vector2(roundf(hero.position.x), hero.position.y + 0.5)
		_skirt.offset = Vector2(0, 7.0 - roundf(at(hero.world.x, hero.world.y)))


## The sand heaped round his knees as he wades: painted once, in the soft sand's own tones.
func _skirt_pic() -> Texture2D:
	var img := Image.create(52, 26, false, Image.FORMAT_RGBA8)
	for y in 26:
		for x in 52:
			var d := Vector2((x + 0.5 - 26.0) / 25.0, (y + 0.5 - 13.0) / 12.0)
			var l := d.length() + 0.07 * sin(x * 1.3 + y)
			if l > 1.0:
				continue
			var ring := fmod(l * 4.0, 1.0) < 0.3
			img.set_pixel(x, y, Color("#e0b26c") if y < 5 and not ring else (Color("#b07c5c") if ring else Color("#c48f5a")))
	return ImageTexture.create_from_image(img)


# --- the packs ---

func _wait_and_wake(dt: float) -> void:
	var awake := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep":
			awake += 1
	var h: Vector2 = hero.world
	_thin(h, dt)
	# (those on their way up are as good as awake)
	for P in _packs.values():
		if P.has("rising") or P.has("noticing"):
			awake += P["all"].filter(func(m): return is_instance_valid(m) and not m.dead and m.held_in).size()
	for id in _packs:
		var P: Dictionary = _packs[id]
		if P.has("sinking"):
			_sink(P, dt)
			continue
		if P["out"]:
			if P.has("rising"):
				_rise(P, dt)
			elif P.has("noticing"):
				P["noticing"] = float(P["noticing"]) + dt
				if Waiting.tick(P["all"], dt, P["noticing"], h) == 0:
					P.erase("noticing")
			elif not P["all"].is_empty():
				# (run past and left behind: they give him up, and wait where they are till he comes again)
				var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
				P["all"] = L
				if not L.is_empty() and L.all(func(m): return m.world.distance_squared_to(h) > GIVE_UP * GIVE_UP):
					awake -= L.size()
					_rest(P)
			continue
		var c: Vector2 = P["at"]
		var d := h.distance_to(c)
		if d > 24.0:
			continue
		var how: String = P["how"]
		if how == "open":
			if not P.has("faced"):
				P["faced"] = true
				Waiting.face(P["all"].filter(func(m): return is_instance_valid(m)), h)
			P["waits"] = Waiting.tick(P["all"], dt, -1.0, h) > 0
		if how == "under":
			if d < float(WAKE["under"]) and awake + P["all"].size() <= AWAKE_CEILING:
				_erupt(P)
				awake += P["all"].size()
			continue
		var near := 99.0
		for m in P["all"]:
			if is_instance_valid(m):
				near = minf(near, m.world.distance_to(h))
		if near > (SEEN_WAITING if how == "open" and P.get("waits", false) else float(WAKE[how])):
			continue
		# (more than a phone should move at once: those furthest from him rest first; none far enough, these wait)
		if awake + P["all"].size() > AWAKE_MOST:
			awake -= _rest_far(h, awake + P["all"].size() - AWAKE_MOST)
			if awake + P["all"].size() > (AWAKE_MOST if near > 4.0 else AWAKE_CEILING):
				continue
		P["out"] = true
		awake += P["all"].size()
		if how == "open" and Waiting.notice(P["all"], h):
			P["noticing"] = 0.0
			# (those of the pack who have no such way, a giant, a grub, start at once)
			for m in P["all"]:
				if is_instance_valid(m) and Waiting._of(m) == null:
					m.held_in = false
					m.wake_up()
			continue
		for m in P["all"]:
			if is_instance_valid(m):
				m.held_in = false
		for m in P["all"]:
			if is_instance_valid(m) and not m.dead:
				monsters.wake(m)
				break
		for m in P["all"]:
			if is_instance_valid(m):
				m.wake_up()


## A pack gives him up: held again where its own stand, in plain sight.
func _rest(P: Dictionary) -> void:
	P["out"] = false
	P["gave"] = true
	P["how"] = "open"
	var c := Vector2.ZERO
	for m in P["all"]:
		m.state = "sleep"
		m.held_in = true
		c += m.world
	P["at"] = c / maxi(1, P["all"].size())


## The packs furthest behind rest till `n` fewer are awake: only those wholly off his screen. How many.
func _rest_far(h: Vector2, n: int) -> int:
	var out := 0
	var L: Array = _packs.values().filter(func(P): return P["out"] and not P.has("rising") and not P.has("noticing") and not P["all"].is_empty())
	for P in L:
		P["all"] = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
		P["near"] = P["all"].reduce(func(v, m): return minf(v, m.world.distance_to(h)), 99.0)
	L.sort_custom(func(a, b): return a["near"] > b["near"])
	for P in L:
		if out >= n or float(P["near"]) < 13.0:
			break
		out += P["all"].size()
		_rest(P)
	return out


static func _in_sight(d: Vector2) -> bool:
	return absf(d.x - d.y) < 20.5 and absf(d.x + d.y) < 19.0


## TOO MANY ON HIS SCREEN (he has run past pack after pack): those left furthest behind go under the sand where they are.
var _thin_t := 0.0
var _backs := 0
func _thin(h: Vector2, dt: float) -> void:
	_thin_t -= dt
	if _thin_t > 0.0:
		return
	_thin_t = 0.3
	var seen := 0
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.get_meta("row_hidden", false) and _in_sight(m.world - h):
			seen += 1
	if seen <= SEEN_MOST:
		return
	# (the pack with the most of its own left behind: those, not the ones still at his heels)
	var from = null
	var last: Array = []
	for P in _packs.values():
		if P.has("sinking") or P.has("rising") or P.has("noticing") or not (P["out"] or P.has("gave")):
			continue
		var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h) > LEFT)
		if L.size() > last.size():
			last = L
			from = P
	if from == null:
		return
	from["all"] = from["all"].filter(func(m): return not last.has(m))
	_backs += 1
	_packs["back%d" % _backs] = {"how": from["first"], "first": from["first"], "home": from["home"], "at": from["home"], "all": last, "out": true, "sinking": 0.0}
	for i in last.size():
		last[i].held_in = true
		last[i].state = "sleep"
		burst(last[i].world, 8, 80.0, i * 0.045)


## Down into it one after another, as they come up; then each at its own place again, unseen till he is well away from there.
func _sink(P: Dictionary, dt: float) -> void:
	P["sinking"] = float(P["sinking"]) + dt
	var k_all := 1.0
	for i in P["all"].size():
		var m = P["all"][i]
		if not is_instance_valid(m) or m.dead:
			continue
		var k := clampf((float(P["sinking"]) - i * 0.045) / RISE, 0.0, 1.0)
		k_all = minf(k_all, k)
		m.set_meta("row_hidden", k >= 1.0)
		m.pop = -30.0 * k * k if k < 1.0 else 0.0
		if k < 1.0:
			var s := on_screen(m.world) + Vector2(0, 3)
			HideClip.apply(m._sprite, PackedVector2Array([s + Vector2(-90, 0), s + Vector2(0, 0), s + Vector2(90, 0), s + Vector2(90, 130), s + Vector2(0, 130), s + Vector2(-90, 130)]))
		else:
			HideClip.apply(m._sprite, PackedVector2Array())
	if k_all < 1.0 or P["home"].distance_to(hero.world) < 24.0:
		return
	for m in P["all"]:
		if is_instance_valid(m) and not m.dead:
			m.world = m.get_meta("laid", m.world)
			m.set_meta("row_hidden", P["first"] == "under")
	for k in ["sinking", "gave"]:
		P.erase(k)
	P["out"] = false
	P["how"] = P["first"]
	P["at"] = P["home"]


## UP OUT OF THE SAND, round him: one after another, each in a spray of it.
func _erupt(P: Dictionary) -> void:
	P["out"] = true
	P["rising"] = 0.0
	var h: Vector2 = hero.world
	var L: Array = P["all"].filter(func(m): return is_instance_valid(m))
	L.sort_custom(func(a, b): return a.world.distance_squared_to(h) < b.world.distance_squared_to(h))
	P["all"] = L
	for i in L.size():
		var m = L[i]
		# (never on top of him: those nearest stand off a step)
		var off: Vector2 = m.world - h
		if off.length() < 1.7:
			m.world = main._free_near(h + (off.normalized() if off.length() > 0.05 else Vector2.RIGHT.rotated(i * 2.4)) * 1.9)
		burst(m.world, 12, 105.0, i * 0.045)
	hero.kick(1.2)
	main.sfx.play("explode", -6.0)


const RISE := 0.42
func _rise(P: Dictionary, dt: float) -> void:
	P["rising"] = float(P["rising"]) + dt
	var done := true
	for i in P["all"].size():
		var m = P["all"][i]
		if not is_instance_valid(m) or m.dead or not m.held_in:
			continue
		var k := clampf((float(P["rising"]) - i * 0.045) / RISE, 0.0, 1.0)
		if k <= 0.0:
			done = false
			continue
		m.set_meta("row_hidden", false)
		m.face = (hero.world - m.world).normalized()
		if k < 1.0:
			done = false
			# (what of it is still under the sand is not drawn: hide_clip.gd's block, from its feet's line down)
			m.pop = -30.0 * (1.0 - k) * (1.0 - k)
			var s := on_screen(m.world) + Vector2(0, 3)
			HideClip.apply(m._sprite, PackedVector2Array([s + Vector2(-90, 0), s + Vector2(0, 0), s + Vector2(90, 0), s + Vector2(90, 130), s + Vector2(0, 130), s + Vector2(-90, 130)]))
		else:
			m.pop = 0.0
			HideClip.apply(m._sprite, PackedVector2Array())
			m.held_in = false
			m.wake_up()
	if done:
		P.erase("rising")


## What lies dropped on the sand, at the sand's height there: its place among what stands is kept, only its picture is raised
## (loot.gd lays everything as if on a flat floor).
func _lift_loot() -> void:
	if monsters.loot == null:
		return
	for d in monsters.loot._drops:
		var n = d["node"]
		if not is_instance_valid(n):
			continue
		var up := roundf(at(d["at"].x, d["at"].y))
		var had: float = n.get_meta("up", 0.0)
		if up == had:
			continue
		n.set_meta("up", up)
		if n.get("anchor") != null:
			n.anchor.y += up - had
		for c in n.get_children():
			if c is Node2D and c != d.get("tag"):
				c.position.y -= up - had


func _walked(who, r: float) -> void:
	var id: int = who.get_instance_id()
	var w = _walkers.get(id)
	if w == null:
		_walkers[id] = [who.world, 0]
		return
	var d: Vector2 = who.world - w[0]
	if d.length() < _stride(r):
		return
	# (set down somewhere else: no step between)
	if d.length() < 2.5:
		_foot(who.world, d, r, w[1])
	w[0] = who.world
	w[1] += 1


# --- the long shadows ---

func _draw_casts() -> void:
	var tex := _soft()
	if hero != null and is_instance_valid(hero) and hero.is_visible_in_tree():
		_cast(tex, hero.world, 0.36)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.visible and m.pop >= 0.0 and m._sprite != null and m._sprite.visible and not (m.kind == "king_soldier" and m.h2.shadowless(m)):
				_cast(tex, m.world, m.r)
	_casts.draw_set_transform_matrix(Transform2D.IDENTITY)


func _cast(tex: Texture2D, p: Vector2, r: float) -> void:
	if shaded(p.x, p.y):
		return
	# (as long as its light is low, laid on the ground as it lies: short up a slope, long down one)
	var far := p + LIGHT * (1.3 + r * 3.2)
	var a := on_screen(p)
	var b := on_screen(far)
	var way := b - a
	var wide := Vector2(-way.y, way.x).normalized() * r * 34.0
	wide.y *= 0.75
	_casts.draw_set_transform_matrix(Transform2D(way * 0.62, wide, a + way * 0.5))
	_casts.draw_texture_rect(tex, Rect2(-1, -1, 2, 2), false, Color(0.31, 0.215, 0.36, 0.72))


var _blot: GradientTexture2D


## A soft round of white, to be laid in the shade's own violet.
func _soft() -> Texture2D:
	if _blot == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.8), Color(1, 1, 1, 0)])
		_blot = GradientTexture2D.new()
		_blot.gradient = g
		_blot.width = 64
		_blot.height = 64
		_blot.fill = GradientTexture2D.FILL_RADIAL
		_blot.fill_from = Vector2(0.5, 0.5)
		_blot.fill_to = Vector2(1.0, 0.5)
	return _blot


# --- the wind ---

const WIND_W := 230.0
const WIND_SHADER := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat vec4 what;
varying flat float gust;
varying vec2 at;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void vertex() {
	what = INSTANCE_CUSTOM;
	at = VERTEX;
	// (a gust takes one stretch of the crest and leaves the next: a strip with none is folded away, and costs nothing)
	gust = smoothstep(0.36, 0.66, vn(vec2(now * 0.35 + what.x * 9.0, what.z * 0.16 - now * 0.12)));
	if (gust * what.y < 0.2) { VERTEX = vec2(0.0); }
}
void fragment() {
	vec2 p = floor(at);
	float k = p.x / 230.0;
	// (thrown off the crest nearly level, bending down the wind, snaking a little as it goes)
	float v = p.y - floor(p.x * 0.5) + 20.0 * k * (1.0 - 0.6 * k) + 3.5 * sin(k * 7.0 - now * 3.0 + what.x * 6.3) * k;
	float off = abs(v) / (1.5 + 10.0 * sqrt(k));
	// (its body: a veil of grains, thick at the crest, torn into threads, then single grains)
	float s = vn(vec2(p.x / 70.0 - now * 3.0 + what.x * 77.0, v / 4.0 + what.x * 13.0));
	float grain = r2(vec2(floor(p.x / 3.0 - now * 60.0), floor(v) + 91.0 * what.x));
	float have = (0.35 + 0.65 * s) * gust * what.y * (1.0 - 0.5 * off * off) * (1.0 - k * k) * (1.0 - 0.45 * k);
	float on = step(off, 1.0) * step(0.2 + 0.42 * grain, have);
	COLOR = vec4(k < 0.3 ? vec3(0.965, 0.851, 0.6) : vec3(0.929, 0.776, 0.51), on * (k < 0.3 ? 0.9 : (k < 0.6 ? 0.7 : 0.5)));
}
"""


func _make_wind() -> void:
	var c: Array = land["crests"]
	# (a strip no wider than its sand: along its own bend)
	var v := PackedVector2Array()
	for i in 7:
		var k := i / 6.0
		var mid := k * WIND_W * 0.5 - 20.0 * k * (1.0 - 0.6 * k)
		var half := 2.5 + 10.0 * sqrt(k) + 3.5 * k
		v.append(Vector2(k * WIND_W, mid - half))
		v.append(Vector2(k * WIND_W, mid + half))
	var mm := _many(c.size(), _shape(v))
	# (dealt out so that the first half of them is every other one along the crests)
	var order: Array = range(0, c.size(), 2) + range(1, c.size(), 2)
	for n in c.size():
		var i: int = order[n]
		mm.set_instance_transform_2d(n, Transform2D(0.0, (Iso.to_screen(c[i][0], c[i][1]) - Vector2(4, float(c[i][2]))).round()))
		mm.set_instance_custom_data(n, Color(fmod(i * 0.618034, 1.0), 0.75 + 0.5 * float(c[i][3]), float(c[i][1]) + 40.0 * floorf(float(c[i][0]) / 17.0), 0))
	_wind_mat = _mat(WIND_SHADER)
	_wind_n = _show_many(mm, _wind_mat, self)
	_wind_n.z_index = 1
