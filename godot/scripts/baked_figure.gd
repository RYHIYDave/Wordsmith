## A monster figure as the game bakes it (tools/bake_monsters.mjs; render/monsters_bake_list.ts MonsterBakeFile), its pack
## unpacked by tools/godot_unpack_monsters.mjs: `<name>.json` and its sheets `<name>-N.png`.
##   frames: [sheet, x, y, w, h, part] in sheet pixels.  parts: {w, h, ax, ay, density} in GAME pixels.
##   lens[side][list]: how many frames each list has; at = [side, list, frame, frame index, ...].
## The lists' names and paces (idle, walk, attack, heavy, die, reel, then its own moves) come from lists.json
## (tools/godot_monster_lists.ts, from the game's own art/bestiary.ts framesOf).
## Seen from two sides, the front (0) and the back (1), MIRRORED for the other two (render/figure.ts: `left` when
## fx - fy < 0, `away` when fx + fy < -0.2); a figure painted from eight sides is numbered as the heroes are; one painted truly
## from FOUR (the art rulebook's Monsters 9: floor 7's giant centipede) has the other two of its own, never mirrored: 2 the front
## facing left, 3 the back facing left. Which of them is shown: side_of (THE MONSTERS' TRUE FACINGS, facings.gd FACINGS: with it
## off, a figure of four or eight sides is shown from its front and back mirrored, as before, unless it is drawn truly already).
## A FIGURE TOO BIG TO HOLD WHOLE (the Moth, floor 20's boss: render/monsters_bake_list.ts TOO_BIG; baked for Godot a move at a time
## by tools/godot_bake_moth.mjs) has `groups` in its file, the sheets each side's list lies on: only the sheets of what it is
## playing are taken in (`want` reads a move's ahead, off the game's thread), and those not shown for KEEP_MS are let go of.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Facings := preload("res://scripts/facings.gd")
const Anew := preload("res://scripts/warrior_anew.gd")

var name := ""
var sides := 2
var sheets: Array[Texture2D] = []
var _frames: Array = []
var _parts: Array = []
var _lists: Array = []  # [side][list] -> PackedInt32Array
var _names := {}  # list name -> list index
var _fps := PackedFloat32Array()
var _cache := {}
## (a figure taken in a move at a time: its sheets' paths, the sheets each "side:list" lies on, when each was last shown or asked
## for (ms), those asked for off the game's thread and not yet taken)
const KEEP_MS := 4000
## (its own, where it is set shorter: the Carrion Queen's, act1/queen.gd KEEP_MS: her moves from a side she has turned from let go of
## sooner, as she turns often and each side's moves are 28 sheets of about 2000 x 2000)
var keep_ms := KEEP_MS
var lazy := false
var _paths: Array[String] = []
var _groups := {}
var _used := PackedInt64Array()
var _asked := {}
var _trimmed := 0
## A FIGURE FETCHED WHEN IT IS WANTED (floor 9's two side bosses, the Troll Chieftain and the Mist Wolf, eight big sheets each):
## none of its sheets taken in as the floor begins; all of them asked for off the game's thread as its lair is entered (`fetch`,
## monsters.gd); one wanted before then is taken in at once.
var deferred := false
var fetched := false
## A FIGURE HELD ONLY NEAR HIM (every floor's own monsters' figures, from 22 Nov 2026, after the web game's crashes on his phone on
## the later floors: “Will this be a problem in godot?”): none of its sheets taken in as the floor begins; all of them asked for
## off the game's thread once one of its monsters comes within reach (`fetch`, monsters.gd NEAR_FETCH), and let go of once none
## has been near for a while (`let_go`, NEAR_DROP, NEAR_KEEP). A frame wanted before they have come in is taken in at once, so
## that none is ever shown missing (a boss's sheets, held from the floor's start till then, were up to 147 MB on a floor).
var near := false
## (THE CULT ANEW, cult_anew.gd: its pictures drawn in its stead by another figure: none of its own sheets asked for)
var stand_in := false
## (one whose new fight shows him by pictures of its own, his body here hidden from first to last: nothing_old.gd: its measures are as ever, its pictures one empty one, none
## of its sheets asked for; so nothing that lies over a body, a tint of fire or frost, has the old one's shape)
var clear := false
static var _empty: Texture2D = null


func _init(dir: String, figure: String, lists_info: Dictionary, defer := false, near_him := false) -> void:
	name = figure
	# (a figure the game draws in pictures of its own, not baked as a monster's: the Swamp Colossus, figure "eye", whose fight draws
	# him and his tentacles (act1/colossus_draw.gd): a figure with no lists)
	if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [dir, figure]) or not lists_info.has(figure):
		_lists = [[]]
		return
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [dir, Anew.figure(figure)]))
	lazy = data.has("groups")
	deferred = defer and not lazy
	stand_in = load("res://scripts/cult_anew.gd").stands_in(figure)
	near = (near_him or stand_in) and not lazy and not deferred
	clear = near and preload("res://scripts/nothing_old.gd").bodiless(figure)
	_list = Ink.list_beside("%s/%s_ink.png" % [dir, figure])
	for s in data["sheets"]:
		var path := Ink.path("%s/%s" % [dir, s])
		_paths.append(path)
		sheets.append(null if lazy or deferred or near else _own(load(path)))
	if lazy or deferred or near:
		_groups = data.get("groups", {})
		_used.resize(_paths.size())
		_used.fill(0)
	_frames = data["frames"]
	_parts = data["parts"]
	var lens: Array = data["lens"]
	# (its TRUE BACK, a side more after its own where its back is a mirror: drawn for side 1 with FACINGS on, side_of)
	true_back = int(data.get("trueBack", -1))
	sides = lens.size() - (1 if true_back >= 0 else 0)
	for side in lens.size():
		var per: Array = []
		for n in lens[side]:
			var a := PackedInt32Array()
			a.resize(int(n))
			per.append(a)
		_lists.append(per)
	var at: Array = data["at"]
	for i in range(0, at.size(), 4):
		_lists[int(at[i])][int(at[i + 1])][int(at[i + 2])] = int(at[i + 3])
	var info: Array = lists_info[figure]["lists"]
	for i in info.size():
		_names[info[i]["name"]] = i
		# (a list it has no pictures of has no pace: the King's Hush, which never walks)
		_fps.append(float(info[i]["fps"]) if info[i]["fps"] != null else 0.0)
	# (a side baked with fewer lists than the front, or a list it has none of: that side shows the front's. Floor 6's Unfinished,
	# fused in the wall, has those pictures from the front only, and turned away it asked for what its back had not, a script error
	# every frame: the bug hunt's third round, 25 Nov 2026)
	for side in range(1, _lists.size()):
		while _lists[side].size() < _lists[0].size():
			_lists[side].append(_lists[0][_lists[side].size()])
		for k in _lists[side].size():
			if (_lists[side][k] as PackedInt32Array).is_empty() and k < _lists[0].size():
				_lists[side][k] = _lists[0][k]


## (a figure painted one byte a dot from birth, its list of colours in a picture beside it, `<figure>_ink.png`: its sheets told of it, and
## from there on it goes the packed sheets' way: ink.gd)
var _list: Texture2D = null


func _own(tex: Texture2D) -> Texture2D:
	if not inks.is_empty() and tex != null and _list == null and not tex.has_meta(&"ink_list"):
		# (not packed, as only we ever see it: a sheet of its own, dyed as it is taken in)
		var img: Image = tex.get_image()
		if img.is_compressed():
			img.decompress()
		img.convert(Image.FORMAT_RGBA8)
		return ImageTexture.create_from_image(Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8, Ink.recoloured(img.get_data(), inks)))
	return tex if _list == null else Ink.told(tex, _list)


## IN OTHER COLOURS THAN ITS SHEETS' (junglefolk/folk.gd centipede): {"#rrggbb": "#rrggbb"}, and the name of them; told before any of it is taken in. Its packed sheets are the same ones, read through a second
## list (ink.gd other).
var inks := {}
var inks_name := ""


func has(list: String) -> bool:
	return _names.has(list) and count(0, list) > 0


func count(side: int, list: String) -> int:
	return _lists[side][_names[list]].size() if _names.has(list) else 0


func fps(list: String) -> float:
	return _fps[_names[list]]


## How long a list takes to play once, seconds.
func length(list: String) -> float:
	return count(0, list) / fps(list)


## Of a figure painted from all eight sides, the one it is seen from facing (fx, fy), as the game numbers them (art/sides.ts
## EIGHT_ORDER; art/warrior_up_art.ts wuFacing: the nearest eighth, round from down and to the right).
const EIGHT_ORDER := ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
const EIGHT_ROUND := ["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"]


static func eight_side(fx: float, fy: float) -> int:
	var a := rad_to_deg(atan2(fy, fx))
	var k := ((int(floorf(a / 45.0 + 0.5)) % 8) + 8) % 8
	return EIGHT_ORDER.find(EIGHT_ROUND[k])


## Figures of four sides drawn truly whatever FACINGS says: already so behind switches of their own (floor 7's centipede,
## act1/crawler.gd CENTIPEDE).
const TRUE_ALREADY := ["centipede",
	# (the open dunes' six: dunefolk/folk.gd)
	"dune_jackal", "dune_devil", "dune_grub", "dune_raider", "dune_archer", "dune_giant",
	# (the slot canyon's four: canyonfolk/)
	"canyon_bat", "canyon_vulture", "canyon_snake", "canyon_golem",
	# (the Broken Tusk's four, and the turtle's back: junglefolk/)
	"jungle_finback", "jungle_monkey", "jungle_hunter", "jungle_turtle", "jungle_turtle_top",
	# (the Last Mooring's: shorefolk/)
	"shore_eel", "shore_gull", "shore_figurehead", "shore_hulkback"]


## The side it is seen from facing (fx, fy), and whether that side's pictures are mirrored: [side, left].
##   TWO SIDES: the front (0) or the back (1, fx + fy < -0.2), mirrored when it faces left (fx - fy < 0).
##   FOUR (facings.gd FACINGS on, or one of TRUE_ALREADY): the same tests, those facing left their own pictures, never mirrored:
##     0 front, 1 back, 2 the front facing left (down the screen and to the left), 3 the back facing left (up it and to the left).
##   EIGHT (FACINGS on, or `eight` asked for by its caller): the heroes' order, eight_side, never mirrored.
##   FACINGS off, four or eight and not asked for: as two, from its sides 0 and 1, mirrored: the game as it was.
## TRUE BACKS (art Monsters 9, never a mirrored picture): the side, after its own, that is its back truly turned (the figure facing up
## the screen and to the right, its weapon in its own hand), where its side 1 is today's view from behind turned over as in a mirror
## (tools/godot_bake_figures.mjs, src/dev/bake_monsters_page.ts). -1: none (its back is already true, or the same both ways round).
## Drawn in place of side 1 with FACINGS on only: with it off, the game is as it was.
var true_back := -1


func side_of(fx: float, fy: float, eight := false) -> Array:
	var got := _side_of(fx, fy, eight)
	if Facings.FACINGS and true_back >= 0 and int(got[0]) == 1 and not bool(got[1]):
		got[0] = true_back
	return got


func _side_of(fx: float, fy: float, eight := false) -> Array:
	var left := fx - fy < 0.0
	var side := 1 if fx + fy < -0.2 else 0
	if sides == 8 and (eight or Facings.FACINGS or name in TRUE_ALREADY):
		# (one painted truly from each of the eight, never mirrored: the endless boss, art/act1_figs/wsboss.ts)
		return [eight_side(fx, fy), false]
	if sides == 4 and (Facings.FACINGS or name in TRUE_ALREADY):
		# (one painted truly from four sides, never mirrored: those facing left its own pictures, art/centipede.ts CP_SIDES)
		return [side + (2 if left else 0), false]
	return [side, left]


## The frame: its picture, where to hang it from the figure's anchor, and whether it is mirrored; `fx`, `fy` the way
## the figure faces on the floor; `eight`: a figure painted from all eight sides seen truly from the one it faces (with FACINGS on,
## every one of eight sides is: side_of).
func frame(fx: float, fy: float, list: String, i: int, eight := false) -> Dictionary:
	var sl := side_of(fx, fy, eight)
	var side: int = sl[0]
	var left: bool = sl[1]
	var n := count(side, list)
	if n == 0:
		side = 0
		n = count(0, list)
	var idx: int = _lists[side][_names[list]][clampi(i, 0, n - 1)]
	var key := idx * 2 + (1 if left else 0)
	if not lazy and _cache.has(key):
		return _cache[key]
	var f: Array = _frames[idx]
	if lazy:
		_used[int(f[0])] = Time.get_ticks_msec()
		_trim()
		if _cache.has(key):
			return _cache[key]
		# (the sheet this picture is on, taken in now if it is neither in hand nor asked for, and only then the rest of its list asked
		# for off the game's thread: waiting on one just asked for runs the game's other work in the meantime, and a figure being
		# made (monster.gd _ready) is not ready for that: the bug hunt's crash going down to floor 6, 9 Dec 2026, its eight-sided
		# Unfinished's first picture)
		var si := int(f[0])
		if sheets[si] == null and not _asked.has(si):
			var t0 := Time.get_ticks_usec()
			sheets[si] = _own(load(_paths[si]))
			_count_at_once(t0)
		want(list, side)
	elif _cache.has(key):
		return _cache[key]
	var p: Dictionary = _parts[int(f[5])]
	var d := float(p.get("density", 1))
	var tex := AtlasTexture.new()
	if clear:
		if _empty == null:
			_empty = ImageTexture.create_from_image(Image.create_empty(512, 512, false, Image.FORMAT_LA8))
		tex.atlas = _empty
		tex.region = Rect2(0, 0, minf(f[3], 512.0), minf(f[4], 512.0))
	else:
		tex.atlas = _sheet(int(f[0]))
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		if not inks.is_empty() and tex.atlas.has_meta(&"ink_list"):
			tex.set_meta(&"ink_list", Ink.other(tex.atlas.get_meta(&"ink_list"), inks_name, inks))
	var anchor := Vector2(p["ax"], p["ay"]) * d
	# (mirrored about its anchor: what was ax from the left edge is ax from the right)
	var offset := Vector2(anchor.x - float(f[3]), -anchor.y) if left else -anchor
	# (what its picture gives off, the bake's part `lights` ({x, y, r, color, a}, game pixels from its top left), each as far from its
	# anchor as it is in the picture, mirrored with it: engine/px.ts flipped, its lights at `w - x` and its anchor at `w - 1/d - ax`)
	var lights: Array = []
	for l in p.get("lights", []):
		var dx: float = float(p["ax"]) - float(l["x"]) + 1.0 / d if left else float(l["x"]) - float(p["ax"])
		lights.append({"dx": dx, "dy": float(l["y"]) - float(p["ay"]), "r": float(l["r"]), "color": l["color"], "a": l.get("a", 0.5)})
	var out := {"tex": tex, "offset": offset, "flip": left, "scale": 2.0 / d, "sheet": int(f[0]), "lights": lights}
	_cache[key] = out
	return out


# --- a figure taken in a move at a time ---

## A sheet, taken in now if it is not in hand (waited for, if it was asked for off the game's thread).
func _sheet(i: int) -> Texture2D:
	if sheets[i] != null:
		return sheets[i]
	_used[i] = Time.get_ticks_msec()
	var t0 := Time.get_ticks_usec()
	if _asked.has(i):
		_asked.erase(i)
		# (asked for ahead and come in already: no wait)
		var ready_now := ResourceLoader.load_threaded_get_status(_paths[i]) == ResourceLoader.THREAD_LOAD_LOADED
		sheets[i] = _own(ResourceLoader.load_threaded_get(_paths[i]))
		if not ready_now:
			_count_at_once(t0)
	else:
		sheets[i] = _own(load(_paths[i]))
		_count_at_once(t0)
	return sheets[i]


## THE SHEETS TAKEN IN AT ONCE (the launch audit, 13 Dec 2026; fix G): how many times a frame was wanted whose sheet was not in hand
## and the game waited for it, and the longest wait, real milliseconds, for every figure (the checks read them: check_queen_mem.gd).
static var at_once := 0
static var at_once_ms := 0.0


static func _count_at_once(t0: int) -> void:
	at_once += 1
	at_once_ms = maxf(at_once_ms, (Time.get_ticks_usec() - t0) / 1000.0)


## (a figure fetched when it is wanted) All its sheets asked for off the game's thread now, to be in hand when it is first seen.
func fetch() -> void:
	if not (deferred or near) or fetched or stand_in or clear:
		return
	fetched = true
	for n in _paths.size():
		if sheets[n] != null or _asked.has(n):
			continue
		if ResourceLoader.load_threaded_request(_paths[n], "Texture2D") == OK:
			_asked[n] = true


## One of its sheets not yet in hand asked for off the game's thread (chained.gd: his next form, a sheet at a time).
func fetch_next() -> void:
	for n in _paths.size():
		if sheets[n] == null and not _asked.has(n):
			if ResourceLoader.load_threaded_request(_paths[n], "Texture2D") == OK:
				_asked[n] = true
			return


## The sheets of a list asked for off the game's thread, to be in hand when it is played: seen from `side` (0 its front, 1 its
## back: as `frame` has it, fx + fy < -0.2), or from both (-1).
func want(list: String, side := -1) -> void:
	if not lazy or not _names.has(list):
		return
	var now := Time.get_ticks_msec()
	for v in _lists.size():
		if side >= 0 and v != side:
			continue
		# (its true back only for FACINGS on, as side_of draws it)
		if v == true_back and side < 0 and not Facings.FACINGS:
			continue
		for i in _groups.get("%d:%d" % [v, _names[list]], []):
			var n := int(i)
			_used[n] = maxi(_used[n], now)
			if sheets[n] != null or _asked.has(n):
				continue
			if ResourceLoader.load_threaded_request(_paths[n], "Texture2D") == OK:
				_asked[n] = true


## Whether every sheet of a list is in hand (or asked for and come in), from `side` or from both (-1).
func ready(list: String, side := -1) -> bool:
	if not lazy or not _names.has(list):
		return true
	for v in _lists.size():
		if side >= 0 and v != side:
			continue
		# (its true back only for FACINGS on, as side_of draws it)
		if v == true_back and side < 0 and not Facings.FACINGS:
			continue
		for i in _groups.get("%d:%d" % [v, _names[list]], []):
			var n := int(i)
			if sheets[n] == null and not (_asked.has(n) and ResourceLoader.load_threaded_get_status(_paths[n]) == ResourceLoader.THREAD_LOAD_LOADED):
				return false
	return true


## Those asked for off the game's thread that have come in, taken into hand (a figure fetched or held only near him: monsters.gd,
## every NEAR_EVERY), so that none is left with the loader: a picture asked for and never taken stays held by Godot's loader
## after the figure, and the floor, are gone.
func collect() -> void:
	for i in _asked.keys():
		var st := ResourceLoader.load_threaded_get_status(_paths[int(i)])
		if st == ResourceLoader.THREAD_LOAD_LOADED:
			sheets[int(i)] = _own(ResourceLoader.load_threaded_get(_paths[int(i)]))
			_asked.erase(i)
		elif st != ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			_asked.erase(i)


## (a figure held only near him) Whether every sheet of it is in hand (those come in taken first).
func whole() -> bool:
	if not near or stand_in or clear:
		return true
	if not fetched:
		return false
	collect()
	if not _asked.is_empty():
		return false
	for t in sheets:
		if t == null:
			return false
	return true


## (the figure gone with its floor) What it asked for and has not taken, taken off the loader's hands, and so let go of.
func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		for i in _asked.keys():
			ResourceLoader.load_threaded_get(_paths[int(i)])
		_asked.clear()


## (a figure held only near him) Its sheets let go of, the frames cut from them with them: taken in again as one comes near. Those
## asked for and not yet come in are taken off the loader's hands first.
func let_go() -> void:
	if not (near or lazy or deferred):
		return
	for i in _asked.keys():
		ResourceLoader.load_threaded_get(_paths[int(i)])
	_asked.clear()
	for i in sheets.size():
		sheets[i] = null
	_cache.clear()
	fetched = false


## How many of its sheets are in hand now (for the checks).
func held() -> int:
	var n := 0
	for s in sheets:
		if s != null:
			n += 1
	return n


## Those not shown nor asked for these KEEP_MS let go of (once a second at most): the frames cut from them forgotten with them.
func _trim() -> void:
	var now := Time.get_ticks_msec()
	if now - _trimmed < 1000:
		return
	_trimmed = now
	var gone := {}
	for i in sheets.size():
		if now - _used[i] <= keep_ms:
			continue
		if sheets[i] != null:
			sheets[i] = null
			gone[i] = true
		elif _asked.has(i):
			_asked.erase(i)
			ResourceLoader.load_threaded_get(_paths[i])
	if gone.is_empty():
		return
	for k in _cache.keys():
		if gone.has(int(_cache[k]["sheet"])):
			_cache.erase(k)
