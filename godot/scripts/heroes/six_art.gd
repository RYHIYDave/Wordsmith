## A NEW HERO'S OWN PICTURES (six.gd), seen in the game as soon as `assets/heroes/<id>_anew.json` is there; till then his stand-in's. No code is
## asked for by a bake that is laid out so:
##   sheets, frames, parts, keys, packs   as every hero's (baked_hero.gd); keys' `place`: "dungeon", "town", and "card" (his card) if he has one
##   lists   the lists by their NAME (below), each {"at": its place among the key's lists, "n": pictures, "fps", "hit": seconds to the blow, "loop":
##           seconds from where a held one goes round, "tip": [[side], [x, y] a picture] the weapon's point or muzzle from his foot}. Or only the
##           names, in the order of the key's lists (then thirty a second, and the blow where the rules have it).
##   inks    if a dot is one byte, a place in a list: that list, "#rrggbb" each (or a picture beside it, <id>_anew-inks.png)
## THE NAMES: stand (stand2, stand3 now and then), run, town_stand, town_walk, tap1, tap2, tap3, hold, hold_on, hold_end, roll, big_in, big_1, big_2,
## big_3, big_on, big_go, big_end, big_walk, struck_f, struck_b, fall, card, reload. One that is missing is played by its nearest (NEAR).
extends "res://scripts/baked_hero.gd"

const NAMES := ["stand", "stand2", "stand3", "run", "town_stand", "town_walk", "tap1", "tap2", "tap3", "hold", "hold_on", "hold_end", "roll",
	"big_in", "big_1", "big_2", "big_3", "big_on", "big_go", "big_end", "big_walk", "struck_f", "struck_b", "fall", "card", "reload", "big_wait", "tap1_home", "tap2_home", "run_bare", "stand_bare", "big_go_1", "big_go_2", "glide", "reload_run", "over_leap", "over_cut",
	"big_walk_2", "big_walk_3", "big_lift_0", "big_lift_12", "big_take", "big_take_3", "big_set_0", "big_set_12", "big_set_3_0", "big_set_3_12", "big_plant_0", "big_plant_12", "step_low", "step_round", "step_over", "step_up", "flick", "cannonball", "home", "hold_walk", "big_walk_in",
	# (the Gladiator drawn new: his fourth blow, Encore's three cuts, and what each blow leaves on the air)
	"tap4", "tap3_home", "cut_a", "cut_b", "cut_c", "air_tap1", "air_tap2", "air_tap3", "air_tap4", "air_hold", "air_big_go", "air_cut_a", "air_cut_b", "air_cut_c",
	# (the crowd arms him: first/gladiator_kit.gd)
	"hold_net", "hold_trident", "hold_chain", "catch", "catch_r", "run_catch", "run_catch_r", "tap1_catch", "tap3_catch", "air_hold_net", "air_hold_chain"]
## The lists the rest of the game asks for by number (baked_hero.gd IDLE, WALK, ...; a throw's in an entrance 46 and 47): every other from 200 on.
const PLACES := {"stand": 0, "run": 2, "tap1": 14, "tap2": 19, "hold": 20, "roll": 40, "struck_f": 46, "struck_b": 47}
const NEAR := {"stand2": "stand", "stand3": "stand", "town_stand": "stand", "town_walk": "run", "tap2": "tap1", "tap3": "tap2", "hold_on": "hold",
	"hold_end": "hold", "big_1": "big_in", "big_2": "big_1", "big_3": "big_2", "big_on": "big_3", "big_go": "tap3", "big_end": "big_go",
	"big_walk": "", "big_in": "hold", "roll": "run", "struck_b": "struck_f", "struck_f": "stand", "fall": "", "card": "", "hold": "tap1", "reload": "hold_end",
	"step_low": "tap1", "step_round": "tap2", "step_over": "tap3", "step_up": "tap1", "flick": "stand"}
const ROOM := 300

## (where they are read from: a check lays its own elsewhere)
static var DIR := "res://assets/heroes"
static var _here := {}
## THE NECROMANCER DESIGNED NEW (src/art/necro_new_b.ts, necro_new_dead.ts; every list of hers and of her dead's baked by tools/necro_new_b_bake.ts into a folder of its own, laid out as
## today's): off; `--necronew=1` on for a run (main.gd), before her pictures are first asked for.
static var NECRO_NEW := false
const NECRO_DIR := "res://assets/necro_new"
## THE GLADIATOR DRAWN NEW AND A QUARTER LARGER (first/first.gd, its switch): every picture of his, in the fight, in the bag and on his card, out of a folder of its own, laid out as today's
## (tools/first/gladiator_lay.py).
const GLADIATOR_DIR := "res://assets/first/gladiator"


## Where the pictures of `c` (a hero, or a set of things of his) are kept.
static func dir_of(c: String) -> String:
	if c.begins_with("gladiator") and load("res://scripts/first/first.gd").on("gladiator"):
		return GLADIATOR_DIR
	return NECRO_DIR if NECRO_NEW and c.begins_with("necromancer") else DIR

## name -> {"n", "fps", "hit", "loop", "tip"}; only what is there
var lists := {}
## (what else his file says of him: `lamps`, `wands`: six_art.gd relit)
var more := {}
var _cols := PackedByteArray()


static func file(c: String) -> String:
	return "%s/%s_anew.json" % [dir_of(c), c]


static func is_here(c: String) -> bool:
	var k := dir_of(c) + c
	if not _here.has(k):
		_here[k] = preload("res://scripts/ink.gd").words_here(file(c))
	return bool(_here[k])


static func of(c: String, at_place: String):
	return new(dir_of(c), c + "_anew", at_place)


static func number(n: String) -> int:
	return int(PLACES[n]) if PLACES.has(n) else 200 + NAMES.find(n)


static func name_of(i: int) -> String:
	for n in PLACES:
		if PLACES[n] == i:
			return n
	return NAMES[i - 200] if i >= 200 and i - 200 < NAMES.size() else "stand"


## (baked_hero.gd: the big move's and the roll's pictures are asked for by name)
func named(what: String) -> int:
	return number(what) if lists.has(what) else -1


func _init(dir: String, group_: String, at_place := "dungeon", _cls := "") -> void:
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [dir, group_]))
	# (a place he has no pictures of his own for is his dungeon's)
	var there: bool = (data["keys"] as Array).any(func(k): return k["place"] == at_place)
	super(dir, group_, at_place if there else str(data["keys"][0]["place"]))
	_group_of = group_
	_place_of = at_place
	_inks(data, dir, group_)
	for k in ["lamps", "wands", "looks", "worn", "marks", "inks_by_dead", "inks_of", "things"]:
		if data.has(k):
			more[k] = data[k]
	if at_place == "card" and there:
		_lend_run(data)
	_named(data.get("lists"), at_place)


## CHOSEN ON HIS CARD HE RUNS (class_cards.gd), as the others do: one whose card was baked without his run (the Cannoneer, the Cleric, the
## Gunslinger: they stood still) runs there in the pictures he runs in on a floor. They are in the same sheets and packs: nothing more is taken in.
func _lend_run(data: Dictionary) -> void:
	var a := -1
	var L = data.get("lists")
	if L is Array:
		for i in L.size():
			if str(L[i]["name"] if L[i] is Dictionary else L[i]) == "run":
				a = i
	elif L is Dictionary and L.has("run"):
		a = int(L["run"].get("at", L["run"].get("list", (L as Dictionary).keys().find("run")))) if L["run"] is Dictionary else int(L["run"])
	var ki := (data["keys"] as Array).find_custom(func(k): return k["place"] == "dungeon")
	if a < 0 or ki < 0 or _some(a):
		return
	var lens: Array = data["keys"][ki]["lens"]
	for side in mini(lens.size(), _lists.size()):
		if a >= lens[side].size():
			continue
		while _lists[side].size() <= a:
			_lists[side].append(PackedInt32Array())
		var to := PackedInt32Array()
		to.resize(int(lens[side][a]))
		_lists[side][a] = to
	var at: Array = data["keys"][ki]["at"]
	for i in range(0, at.size(), 4):
		if int(at[i + 1]) == a:
			_lists[int(at[i])][a][int(at[i + 2])] = int(at[i + 3])
	var packs: Array = data.get("packs", [])
	for pi in packs.size():
		var pat: Array = packs[pi]["at"]
		for n in range(0, pat.size(), 5):
			if int(pat[n]) == ki and int(pat[n + 2]) == a:
				_lists[int(pat[n + 1])][a][int(pat[n + 3])] = -1
				_packed[_key(int(pat[n + 1]), a, int(pat[n + 3]))] = Vector2i(pi, int(pat[n + 4]))


## The names laid on: the lists put where the rest of the game looks for them.
func _named(L, at_place: String) -> void:
	var by := {}
	if L is Array:
		for i in L.size():
			if L[i] is Dictionary:
				by[str(L[i]["name"])] = (L[i] as Dictionary).merged({"at": i})
			else:
				by[str(L[i])] = {"at": i}
	elif L is Dictionary:
		var i := 0
		for k in L:
			by[str(k)] = (L[k] as Dictionary).merged({"at": i}) if L[k] is Dictionary else {"at": int(L[k])}
			i += 1
	# (in town he stands and walks as he does there)
	if at_place == "town":
		for p in [["town_stand", "stand"], ["town_walk", "run"]]:
			if by.has(p[0]) and _some(int(by[p[0]]["at"])):
				by[p[1]] = by[p[0]]
	# (on his card he has only what is drawn for it: that is how he stands there, and how he moves)
	if at_place == "card":
		var on := "card" if by.has("card") and _some(int(by["card"]["at"])) else "stand"
		for p in ["stand", "run"]:
			if by.has(on) and (not by.has(p) or not _some(int(by[p]["at"]))):
				by[p] = by[on]
	var was := _lists
	_lists = []
	for side in was.size():
		var per: Array = []
		per.resize(ROOM)
		for k in ROOM:
			per[k] = PackedInt32Array()
		_lists.append(per)
	var packed := _packed
	_packed = {}
	for n in by:
		if not NAMES.has(n):
			continue
		var a: int = int(by[n].get("at", by[n].get("list", 0)))
		var to := number(n)
		var most := 0
		for side in was.size():
			if a >= was[side].size():
				continue
			_lists[side][to] = was[side][a]
			most = maxi(most, was[side][a].size())
			for fr in was[side][a].size():
				if was[side][a][fr] < 0:
					_packed[_key(side, to, fr)] = packed[_key(side, a, fr)]
		if most > 0:
			var d: Dictionary = by[n]
			var fps := float(d.get("fps", most / float(d["secs"]) if float(d.get("secs", 0.0)) > 0.0 else 30.0))
			lists[n] = {"n": most, "fps": fps, "hit": d.get("hit"), "loop": d.get("loop"), "tip": d.get("tip"), "tip2": d.get("tip2"), "root": d.get("root"), "crest": d.get("crest"), "sweep2": d.get("sweep2"), "sweep": d.get("sweep"), "way": d.get("way"), "stands": d.get("stands"), "stride": d.get("stride", 0.0), "home": by.has(n + "_home")}

	# (the lists are found again under their numbers: nothing kept of the old ones)
	_cache.clear()


func _some(a: int) -> bool:
	return _lists.any(func(s): return a < s.size() and s[a].size() > 0)


## One byte a dot: every sheet told of its list of colours (ink.gd).
func _inks(data: Dictionary, dir: String, group_: String) -> void:
	var list: Texture2D = null
	if data.get("inks") is Array and not (data["inks"] as Array).is_empty() and data["inks"][0] is String:
		var cols := PackedByteArray()
		for c in data["inks"]:
			var k := Color.html(str(c))
			cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		list = Ink.Loader.list_of(group_ + str(hash(data["inks"])), cols)
	else:
		list = Ink.list_beside("%s/%s-inks.png" % [dir, group_])
	if list == null:
		return
	_cols = list.get_meta(&"ink_cols")
	for t in sheets:
		Ink.told(t, list)
	_ink_list = list


var _ink_list: Texture2D = null


func _pack_frame(at: Vector2i) -> Dictionary:
	var out := super(at)
	if _ink_list != null:
		Ink.told(_ptex[at.x], _ink_list)
	return out


## His pictures shown in other colours: `turn` {place in the list: colour}, or a whole list of colours; `key` its name (one is made for each and kept).
var _lit := {}
func relit(key: String, turn) -> void:
	if _ink_list == null or key == _key_now:
		return
	_key_now = key
	if not _lit.has(key):
		var c := _cols.duplicate()
		if turn is Array:
			for i in turn.size():
				_ink_in(c, i, str(turn[i]))
		else:
			for i in turn:
				_ink_in(c, int(i), str(turn[i]))
		_lit[key] = Ink.Loader.list_of("%s %s" % [_group_of, key], c)
	_ink_list = _lit[key]
	for t in (sheets if not _down else ([] as Array[Texture2D])) + _ptex.values():
		t.set_meta(&"ink_list", _ink_list)
	if over != null:
		over.relit(key, turn)


static func _ink_in(c: PackedByteArray, i: int, col: String) -> void:
	var k := Color.html(col)
	c[i * 4] = k.r8
	c[i * 4 + 1] = k.g8
	c[i * 4 + 2] = k.b8
	c[i * 4 + 3] = k.a8


## The same lists with another weapon in his hand (<id>_anew-<what>.json), shown in place of these where it has them; null: his plain one.
var over = null
var _overs := {}
func hold_weapon(what: String) -> void:
	var name := "%s-%s" % [_group_of, what]
	if what != "" and not _overs.has(what):
		if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [_dir, name]):
			_overs[what] = null
		elif _dir == NECRO_DIR:
			# (the new Necromancer's: only what each changes in her pictures)
			_overs[what] = load("res://scripts/heroes/necro_new_arms.gd").new(self, _dir, name)
		else:
			_overs[what] = new(_dir, name, _place_of)
	var to = _overs.get(what)
	if to != over:
		if over != null and over.has_method("rest"):
			over.rest()
		over = to
		if over != null:
			over._key_now = "-"


## (and those of the scythe in her hands: necro_new_arms.gd)
func trim() -> void:
	super()
	if over != null and over.has_method("rest"):
		over.trim()


## WITH ANOTHER WEAPON IN HAND whose file has every list of his, his plain one's sheets are not shown: `down` lets go of them, or takes them in again (the Cleric's
## four flails: two of them held at once are twice the pictures).
var _down := false
func down(on: bool) -> void:
	if on == _down or (on and (over == null or over.lists.size() < lists.size())):
		return
	_down = on
	for i in sheets.size():
		sheets[i] = null if on else load(Ink.path("%s/%s-%d.png" % [_dir, _group_of, i]))
		if not on and _ink_list != null:
			sheets[i].set_meta(&"ink_list", _ink_list)
	_cache.clear()


## (what was last asked for, for what is laid over him: his kegs)
var last := [0, 0, 0]
var last_scale := 2.0
func frame(side: int, list: int, i: int) -> Dictionary:
	last = [side, list, i]
	var f: Dictionary = over.frame(side, list, i) if over != null and over.count(side, list) > i else super(side, list, i)
	last_scale = f["scale"]
	return f


func group_of() -> String:
	return _group_of


var _place_of := ""
var place_now: String:
	get:
		return _place_of
var _key_now := ""
var _group_of := ""


## The list to play for `n`: itself, else its nearest that is there; "" none.
func nearest_to(n: String) -> String:
	while n != "" and not lists.has(n):
		n = str(NEAR.get(n, ""))
	return n


## Where the weapon's point (or muzzle) is in picture `i` of list `n` from side `side`: game pixels from his foot; Vector2.INF where the bake says
## nothing.
func tip(n: String, side: int, i: int, which := "tip") -> Vector2:
	if which == "tip" and over != null and over.has_method("point"):
		var on = over.point(n, side, i)
		if on != null:
			return on
	var t = lists.get(n, {}).get(which)
	if not t is Array or side >= t.size() or not t[side] is Array or (t[side] as Array).is_empty():
		return Vector2.INF
	var p = t[side][clampi(i, 0, t[side].size() - 1)]
	return Vector2(p[0], p[1]) if p is Array else Vector2.INF
