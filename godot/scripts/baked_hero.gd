## A hero as the game bakes him (tools/bake_heroes.mjs; render/baked.ts BakeFile), read straight from the released
## game's files: `<group>.json` and its sheets `<group>-N.png`.
##   frames: [sheet, x, y, w, h, part] in sheet pixels.  parts: {w, h, ax, ay, density} in GAME pixels, the anchor the
##   ground point under his feet; `density` picture pixels to a game pixel.  keys: one per place (town, dungeon) and
##   veteran or not: `lens[side][list]` how many frames each list has, `at` = [side, list, frame, frame index, ...].
## The lists are known by their place only (art/heroes3.ts bakeLists); the eight sides are in the bake's order
## (art/sides.ts EIGHT_ORDER), each truly painted, never mirrored.
## A HERO KEPT IN PACKS (render/baked.ts PACKS: the Warlock, the Brawler): what `frames` and the keys' `at` hold is what he always
## holds (each list's first frame); the rest are in `packs`, each one move from one side on a sheet of its own ({name, sheet, frames:
## [x, y, w, h, part], at: [key, side, list, frame, frame's index in the pack]}). Here a pack's sheet is taken in when a frame of it is
## first wanted, and let go of when none of it has been wanted for a while, as the game holds his packs (all of them at once would be
## hundreds of megabytes).
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Anew := preload("res://scripts/warrior_anew.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const TinkAnew := preload("res://scripts/heroes/tinkerer_anew.gd")

const SIDES := ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
const IDLE := 0
const WALK := 2
const ATTACK := 14
const ATTACK2 := 19
const HEAVY := 20

var sheets: Array[Texture2D] = []
## (his tails' own looks, where his group has them: the Warrior painted anew, tools/warrior_anew_bake.mjs)
var tail_looks := {}
## (his lists that have a name, where his file gives them one: {"roll": 44, "big_in": 45, ...}: aimed_move.gd, roll.gd)
var _names := {}
## (THE WARRIOR MOVES ANEW: whether these are his new moves' pictures, warrior_moves.gd)
var moves := false
var _frames: Array = []
var _parts: Array = []
var _lists: Array = []  # [side][list] -> PackedInt32Array of frame indices (-1: in a pack)
var _cache := {}
var _dir := ""
## (what he was made of: the checks)
var group := ""
var place := ""
## (his packs: their sheets' files and frames; where each frame in a pack is, by side, list and frame; the sheets taken in, and when
## each was last wanted)
var _packs: Array = []
var _packed := {}
var _ptex := {}
var _pcache := {}
var _pused := {}
var _ptrim := 0
## (how long a pack not wanted is kept, milliseconds)
const PACK_KEEP := 6000


## THE MAGE PAINTED ANEW (src/art/mage_anew.ts; every list of hers baked by tools/mage_anew_bake.ts into a folder of its own, laid out as
## today's): off; `--mageanew=1` on for a run (main.gd), before her pictures are first asked for. All of her or nothing: her own staff and
## the six others, in a dungeon and in town, her class card, her doll in the inventory, and her braids' ends (tails_of).
static var MAGE_ANEW := false
const ANEW_DIR := "res://assets/heroes_anew"
## THE BRAWLER PAINTED ANEW (src/art/brawler_anew.ts; every list and pack of his baked by tools/brawler_anew_bake.ts into a folder of its own, laid
## out as today's): off; `--brawleranew=1` on for a run (main.gd), before his pictures are first asked for. All of him: his own wraps and the six
## others, in a dungeon and in town, his class card, his doll in the inventory (his copy of floor 18: monster_art.gd).
static var BRAWLER_ANEW := false
const BRAWLER_DIR := "res://assets/brawler_anew"


## The heroes' tails (clips.json `tails`), the Mage's braids as she is painted now.
static func tails_of(tails: Dictionary) -> Dictionary:
	if MAGE_ANEW:
		tails = tails.duplicate()
		tails.merge(JSON.parse_string(preload("res://scripts/ink.gd").words(ANEW_DIR + "/tails.json")), true)
	return tails


## ONE FILE READ ONCE, for however many show it at a time (memory, 2 Jan 2027: a hero in the dungeon and the same hero in town read and held it each for himself). Nobody writes in it;
## it goes with the last who holds it.
class Lists extends RefCounted:
	static var _all := {}
	var data: Dictionary

	static func of(path: String) -> Lists:
		var had = _all[path].get_ref() if _all.has(path) else null
		if had == null:
			had = Lists.new()
			had.data = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
			_all[path] = weakref(had)
		return had


var _from: Lists


## `cls`: of a group that holds several heroes (the class cards, `cards`), which. The Brawler is baked only as the veteran
## (game/veteran.ts VETERAN, on): a place with no other key takes its veteran's.
func _init(dir: String, of: String, at_place := "dungeon", cls := "") -> void:
	group = of
	place = at_place
	dir = load("res://scripts/first/first.gd").dir_for(dir, group)
	var file := group
	# (a file of the painted moves is read by its own name: painted_moves.gd)
	var plain := group.ends_with("_moves") or group.contains("_moves-")
	if plain:
		pass
	elif MAGE_ANEW and (group == "mage" or group.begins_with("mage-") or (group == "cards" and cls == "mage")):
		dir = ANEW_DIR
	elif BRAWLER_ANEW and (group == "brawler" or group.begins_with("brawler-") or (group == "cards" and cls == "brawler")):
		dir = BRAWLER_DIR
	elif TinkAnew.hers(group, cls):
		dir = TinkAnew.DIR
		file = TinkAnew.group(group)
	_from = Lists.of("%s/%s.json" % [dir, file if plain else Anew.group(file, cls)])
	var data: Dictionary = _from.data
	# (THE HEROES FIRST: of a hero drawn new only the old lists are read, not one old picture: first/first.gd in_place_of)
	_new = load("res://scripts/first/first.gd").in_place_of(group, cls)
	if _new == null:
		for s in data["sheets"]:
			sheets.append(load(Ink.path("%s/%s" % [dir, s])))
	tail_looks = data.get("tails", {})
	_names = data.get("names", {})
	moves = str(data.get("group", "")).ends_with("-moves")
	_frames = data["frames"]
	_parts = data["parts"]
	_dir = dir
	var key: Dictionary = {}
	var ki := -1
	var keys: Array = data["keys"]
	for n in keys.size():
		var k: Dictionary = keys[n]
		if k["place"] == place and (cls == "" or k.get("cls", "") == cls) and (key.is_empty() or (key["vet"] and not k["vet"])):
			key = k
			ki = n
	var lens: Array = key["lens"]
	for side in lens.size():
		var per: Array = []
		for n in lens[side]:
			var a := PackedInt32Array()
			a.resize(int(n))
			per.append(a)
		_lists.append(per)
	var at: Array = key["at"]
	for i in range(0, at.size(), 4):
		_lists[int(at[i])][int(at[i + 1])][int(at[i + 2])] = int(at[i + 3])
	var packs: Array = data.get("packs", [])
	for pi in packs.size():
		var pk: Dictionary = packs[pi]
		_packs.append({"sheet": pk["sheet"], "frames": pk["frames"]})
		var pat: Array = pk["at"]
		for n in range(0, pat.size(), 5):
			if int(pat[n]) != ki:
				continue
			var side := int(pat[n + 1])
			var list := int(pat[n + 2])
			var fr := int(pat[n + 3])
			_lists[side][list][fr] = -1
			_packed[_key(side, list, fr)] = Vector2i(pi, int(pat[n + 4]))


static func _key(side: int, list: int, fr: int) -> int:
	return (side * 1024 + list) * 4096 + fr


## How many sides he is painted from: eight, or two (the front and the back, mirrored when he faces left: the Warlock's demon).
func sides() -> int:
	return _lists.size()


func count(side: int, list: int) -> int:
	return _lists[side][list].size()


## The list called `what`, -1 where his pictures have none of that name.
func named(what: String) -> int:
	return int(_names.get(what, -1))


## The frame: its picture, and where to hang it from his anchor (Sprite2D offset and scale, in picture pixels at two
## to a game pixel).
var _new = null
func frame(side: int, list: int, i: int) -> Dictionary:
	if _new != null:
		return _new.frame(self, side, list, i)
	var idx: int = _lists[side][list][i]
	if idx < 0:
		return _pack_frame(_packed[_key(side, list, i)])
	if _cache.has(idx):
		return _cache[idx]
	var f: Array = _frames[idx]
	var p: Dictionary = _parts[int(f[5])]
	var d := float(p.get("density", 1))
	var tex := AtlasTexture.new()
	tex.atlas = sheets[int(f[0])]
	tex.region = Rect2(f[1], f[2], f[3], f[4])
	# (`part`: the frame's own numbers, game pixels: its anchor (ax, ay), where its scarf or feather is fixed (`tails`), the pool of
	# light behind it (`aura`))
	var out := {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d, "part": p}
	_cache[idx] = out
	return out


## The packs none of which has been wanted for PACK_KEEP let go of (once a second at most). Asked as a frame of a pack is, and of the looks he is
## not in now (hero.gd _show): a look left, the Warlock's demon burnt out, asked for no more frames and held its last packs, tens of
## megabytes, till the hero was made anew.
func trim() -> void:
	if _ptex.is_empty():
		return
	var now := Time.get_ticks_msec()
	if now - _ptrim <= 1000:
		return
	_ptrim = now
	for q in _ptex.keys():
		if now - int(_pused.get(q, 0)) > PACK_KEEP:
			_ptex.erase(q)
			_pcache.erase(q)


## A frame from a pack (PACKS): its sheet taken in if it is not yet; packs not wanted for PACK_KEEP let go of.
func _pack_frame(at: Vector2i) -> Dictionary:
	var pi := at.x
	var now := Time.get_ticks_msec()
	_pused[pi] = now
	trim()
	var cache: Dictionary = _pcache.get(pi, {})
	if cache.has(at.y):
		return cache[at.y]
	if not _ptex.has(pi):
		_ptex[pi] = load(Ink.path("%s/%s" % [_dir, _packs[pi]["sheet"]]))
	var f: Array = _packs[pi]["frames"][at.y]
	var p: Dictionary = _parts[int(f[4])]
	var d := float(p.get("density", 1))
	var tex := AtlasTexture.new()
	tex.atlas = _ptex[pi]
	tex.region = Rect2(f[0], f[1], f[2], f[3])
	var out := {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d, "part": p}
	cache[at.y] = out
	_pcache[pi] = cache
	return out
