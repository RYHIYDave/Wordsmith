## THE HEROES FIRST (27 December 2026; who is in: `IN`, right below): a hero drawn new and a quarter larger, in place of his old pictures, wherever he is seen on a floor or in town.
## PICTURES ONLY: what he does, when, how hard and how far stays the rules'. His hit circle, his pace and the floor point under him are as they were.
##   HOW A HERO IS ENTERED: his file is there, godot/assets/first/<hero>/<hero>.json with its sheets, as `npx tsx tools/first/bake.ts <hero>` writes it from
##   tools/first/<hero>_lists.ts (that tool's head says what a list is). A move his file has not he stands through (the log says FIRST MISSING).
##   A script of his own, if he needs one: godot/scripts/first/<hero>.gd, `extends "res://scripts/first/first.gd"`; it is taken in place of this one.
## hero.gd goes on choosing as ever which picture he is in (his kit, his painted moves, his roll, his big move), and asks here for each one it has chosen (`pic`): this finds the new
## list of the same NAME and the same moment of it. So every rule about when a move begins, how it is quickened, held or broken off holds for the new pictures without a word said.
##   what a hero's own things may ask: `now` {name, i, side, L} what he is shown in;  `room(key)` a place of his own room now (dots: ahead, to his left, up);  `on_screen(p, side)` where
##   that is from his floor point on the screen;  `on_floor(p)` where on the floor, tiles from him;  `taller` how many dots he has grown
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const Cloth := preload("res://scripts/first/cloth.gd")
const Answers := preload("res://scripts/first/answers.gd")

## WHO IS IN: THE ONE LIST of the heroes whose new figure is the game's, for everybody, each on the owner's own yes. A name in it: that hero drawn new, with all that goes with it (his rules, his
## words); not in it: that hero exactly as he was, rules and all. After a change: `python3 tools/old_files.py` and `python3 tools/waiting_files.py` (the old pictures of who is in leave the app, the new
## ones of who is not stay out of it).
## FOR A TEST, on the command line: `--heroesfirst=mage,spellslinger` these too; `=1` every hero who has a file; `=0` nobody, the list or not.
const IN: Array[String] = ["brawler", "assassin", "spellslinger", "warrior", "mage", "ranger", "tinkerer", "cleric", "gladiator", "cannoneer", "demon"]
const DIR := "res://assets/first"
## How tall a hero was, sole to crown, and how many of his dots go to a tile of the floor.
const WAS := 58.0
const TILE := 39.19
## How far each painted side turns him to his left (baked_hero.gd SIDES in its order; art/warrior_up.ts WU_SPIN).
const SPIN := [0.0, 90.0, -45.0, -90.0, -135.0, 180.0, 135.0, 45.0]
## The old lists by their numbers (baked_hero.gd); of the Warrior's great sword and of the rest.
const NUMBERS := {0: "stand", 2: "run", 3: "run1", 4: "run2", 5: "run3", 14: "tap1", 19: "tap2", 20: "hold", 39: "leap", 40: "roll", 41: "hold_on", 42: "hold", 43: "hold_end", 45: "leap_land", 46: "struck_f",
	47: "struck_b", 57: "fall"}
const SWORD := {0: "stand", 2: "run", 14: "tap1", 19: "tap2", 20: "tap3", 39: "leap", 41: "hold_on", 44: "hold", 45: "leap_land", 46: "struck_f", 47: "struck_b", 57: "fall", 116: "rest1", 117: "rest2",
	118: "rest3"}
## And back: by which number the swipe and what the words strew know a move of his (swing_path.gd, fx.gd).
const OLD := {"tap1": 14, "tap2": 19, "tap3": 20, "leap": 39, "hold_on": 41, "hold_end": 43, "hold": 44, "leap_land": 45}
## One that is not there yet is its nearest, as far as that is no lie; everything else is his old pictures till it is painted.
const NEAR := {"town_stand": "stand", "town_run": "run", "run1": "run", "run2": "run", "run3": "run", "stand2": "stand", "stand3": "stand", "rest1": "stand", "rest2": "stand", "rest3": "stand", "hat": "stand",
	"struck_f": "stand", "struck_b": "struck_f", "tap2": "tap1", "tap3": "tap2", "town_walk": "town_run"}
## What he falls back into when a move is over: a move with pictures left is played to its end there.
const AT_REST := ["stand", "town_stand", "rest1", "rest2", "rest3"]


## The swipe (swipe_true.gd), what the words of a blow are laid with: taken in when it is first wanted; null on the stage of tools/first/stage.sh, which has none.
static var _swipe_ = null


static func swipe():
	if _swipe_ == null and ResourceLoader.exists("res://scripts/swipe_true.gd"):
		_swipe_ = load("res://scripts/swipe_true.gd")
	return _swipe_


## (who is in for this run; null: not asked yet. A check sets it: `tried`)
static var tried = null


## Whether hero `c` is drawn new. All that goes with a hero asks here, by his name.
static func on(c: String) -> bool:
	if tried == null:
		var said: String = load("res://scripts/test_switches.gd").arg("heroesfirst")
		tried = [] if said == "0" else Array(IN) + (Array(DirAccess.get_directories_at(DIR)) if said == "1" else Array(said.split(",", false)))
	return c in tried


## Hero `c`'s rules while he is drawn new, where they are others than his old ones (main.gd): first/<hero>_kit.gd; else `was`.
static func kit_of(c: String, was: String) -> String:
	var p := "res://scripts/first/%s_kit.gd" % c
	return p if on(c) and ResourceLoader.exists(p) else was


## And his big move's (aimed.gd), by its key there: [whose, the script]; "" it is the old one.
const BIG := {"demon": ["demon", "demon_big"], "warrior_axe": ["warrior", "axe_cyclone"], "spellslinger": ["spellslinger", "spellslinger_big"]}


static func big_of(key: String) -> String:
	return "res://scripts/first/%s.gd" % BIG[key][1] if BIG.has(key) and on(BIG[key][0]) else ""


# --- his file, taken in once ---

## HIS SHEETS LIE ON SHELVES (tools/first/bake.ts `shelf`), and what is held of them is what is looked at: those he needs at any moment of a fight (`hot`: he stands, runs, his taps, his roll) for as long as he is
## worn on a floor; every other move by itself, each side apart, taken in as one of its pictures is first shown and let go KEEP after the last; the menus' (`menu`: his card, the bag, the start screen) the same.
## A file without `hot` has them all in hand all the time, as it was. Packed for a phone (tools/pack_pictures.py) a sheet's dots are numbers in a list of the packer's: `cols` are his colours in the order the
## sheets in hand have them.
class File extends RefCounted:
	## (a tester's: every sheet taken in: [its name, in the middle of a fight, how long it took in milliseconds, its megabytes]; null: nobody asks)
	static var loads = null
	const KEEP := 6000
	const KEEP_HOT := 20000

	var d := {}
	var lists := {}
	var hot: Array = []
	var menu: Array = []
	var cols := PackedByteArray()
	## (the colours of the light alone; null: it is in his pictures)
	var rim: Texture2D = null
	## (all of them, the light with them: what the menus show him in)
	var all: Texture2D
	## (when he was last seen on a floor; whether what he needs there is in hand)
	var worn := -KEEP_HOT
	var _warm := false
	var _kept: Texture2D
	var _dir := ""
	var _hand := {}
	var _used := {}
	var _cut := {}
	## (the sheets of pieces he is laid together from before he is shown, tools/first/bake.ts `apart`: held as plain numbers, `image`, and never as a picture)
	var apart: Array = []

	func _init(at: String, name: String) -> void:
		_dir = at
		d = JSON.parse_string(Ink.words("%s/%s.json" % [at, name]))
		# (a look that is another's pictures in other colours: `as` whose, `swap` {this colour: that one})
		var swap: Dictionary = d.get("swap", {})
		if d.has("as"):
			d = JSON.parse_string(Ink.words("%s/%s.json" % [at, d["as"]]))
		lists = d["lists"]
		hot = (d["hot"] if d.has("hot") else range(d["sheets"].size())).map(func(k): return int(k))
		menu = d.get("menu", []).map(func(k): return int(k))
		apart = d.get("apart", []).map(func(k): return int(k))
		# (packed, the list stands at the head of each of his sheets: ink.gd Loader)
		var at_ := Ink.path("%s/%s" % [at, d["sheets"][0]]) if not d["sheets"].is_empty() else ""
		if at_.ends_with(".ink"):
			var b := FileAccess.open(at_, FileAccess.READ)
			var many := b.get_buffer(52).decode_u32(16)
			cols = b.get_buffer(many * 4)
			cols.resize(1024)
		else:
			for c in d["inks"]:
				var k := Color.html(str(c))
				cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		for c in swap:
			var this := Color.html(str(c)).to_abgr32()
			for i in cols.size() / 4:
				if cols.decode_u32(i * 4) == this:
					cols.encode_u32(i * 4, Color.html(str(swap[c])).to_abgr32())
		if not swap.is_empty():
			d["inks"] = d["inks"].map(func(c): return swap.get(c, c))
		all = _list(cols.duplicate())
		_kept = all
		# (with loose cloth of his own the one dot of light is laid round him and it together, under both: his pictures are shown without theirs)
		if d.has("cloth"):
			var body := cols.duplicate()
			var light := cols.duplicate()
			for i in cols.size() / 4:
				var thin := cols[i * 4 + 3] < 255
				light[i * 4 + 3] = cols[i * 4 + 3] if thin else 0
				body[i * 4 + 3] = 0 if thin else 255
			rim = _list(light)
			_kept = _list(body)

	## Sheet `k`, in hand or taken in now.
	func sheet(k: int) -> Texture2D:
		_used[k] = Time.get_ticks_msec()
		if not _hand.has(k):
			var t0 := Time.get_ticks_usec()
			var s := _sheet("%s/%s" % [_dir, d["sheets"][k]])
			s.set_meta(&"ink_list", all if menu.has(k) else (_dress if _dress != null else _kept))
			Ink.any = true
			_hand[k] = s
			if loads != null:
				loads.append([str(d["sheets"][k]), _warm and not hot.has(k), (Time.get_ticks_usec() - t0) / 1000.0, s.get_width() * s.get_height() / 1048576.0])
		return _hand[k]

	## Sheet `k` of pieces, as numbers, each the place of its colour in `cols`.
	func image(k: int) -> Image:
		_used[k] = Time.get_ticks_msec()
		if not _hand.has(k):
			var t0 := Time.get_ticks_usec()
			var at := "%s/%s" % [_dir, d["sheets"][k]]
			var img: Image = Ink.Loader.numbers(Ink.path(at)) if Ink.path(at).ends_with(".ink") else _sheet(at).get_image()
			if img.get_format() != Image.FORMAT_L8:
				img.convert(Image.FORMAT_L8)
			_hand[k] = img
			if loads != null:
				loads.append([str(d["sheets"][k]), _warm and not hot.has(k), (Time.get_ticks_usec() - t0) / 1000.0, img.get_width() * img.get_height() / 1048576.0])
		return _hand[k]

	## Every picture of his in these colours (a list in the order of `cols`; null: his own again), those in hand and those still to come: the pair of blades he carries, the dark of one nobody sees.
	var _dress: Texture2D = null
	func dress(to: Texture2D) -> void:
		_dress = to
		for k in _hand:
			if not menu.has(k) and not apart.has(k):
				_hand[k].set_meta(&"ink_list", to if to != null else _kept)

	## His list of colours with some of them others: `turn` {"#rrggbbaa" as it is in `inks`: the one in its place}. In the order the sheets in hand are read by.
	func inks_as(turn: Dictionary) -> Texture2D:
		var mine := cols.duplicate()
		for i in cols.size() / 4:
			var c := "#" + Color8(cols[i * 4], cols[i * 4 + 1], cols[i * 4 + 2], cols[i * 4 + 3]).to_html()
			if turn.has(c):
				mine.encode_u32(i * 4, Color.html(str(turn[c])).to_abgr32())
		return _list(mine)

	## Where colour number `i` of `inks` stands in the list his sheets in hand are read by (-1: no dot has it).
	func place_of(i: int) -> int:
		var this := Color.html(str(d["inks"][i])).to_abgr32()
		for k in cols.size() / 4:
			if cols.decode_u32(k * 4) == this:
				return k
		return -1

	## On a floor: what he needs at any moment in hand before he needs it.
	func wear() -> void:
		worn = Time.get_ticks_msec()
		if not _warm:
			_warm = true
			for k in hot:
				if apart.has(k):
					image(k)
				else:
					sheet(k)

	## What nobody has looked at for a while let go.
	func tidy(now: int) -> void:
		var fights := now - worn < KEEP_HOT
		# (one whose pictures are broad may ask for less: `keep` in the list's `more`, milliseconds)
		var keep := int(d.get("more", {}).get("keep", KEEP))
		for k in _hand.keys():
			if now - int(_used[k]) > keep and not (fights and hot.has(k)) and not (hot.size() == d["sheets"].size()):
				_hand.erase(k)
				_cut.erase(k)
				if hot.has(k):
					_warm = false

	## What is in hand now, megabytes.
	func held() -> float:
		var n := 0.0
		for k in _hand:
			n += _hand[k].get_width() * _hand[k].get_height()
		return n / 1048576.0

	## What lies over him in a blow (`over_inks`: its colours, the lightest first) in a word's colours: `to`, row `row` of swipe_true.gd TONES.
	func tinted(row: int, to: Array) -> ShaderMaterial:
		if _tints.has(row):
			return _tints[row]
		var where := {}
		for i in cols.size() / 4:
			where.get_or_add(cols.decode_u32(i * 4), i)
		var mine := cols.duplicate()
		var own: Array = d.get("over_inks", [])
		for i in own.size():
			var k := Color(str(to[roundi(6.0 * i / maxf(1.0, own.size() - 1.0))]))
			var was := Color.html(str(d["inks"][int(own[i])]))
			var at: int = where.get(was.r8 | was.g8 << 8 | was.b8 << 16 | was.a8 << 24, -1)
			if at < 0:
				continue
			mine[at * 4] = k.r8
			mine[at * 4 + 1] = k.g8
			mine[at * 4 + 2] = k.b8
			mine[at * 4 + 3] = 255
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = Ink.PLAIN
		m.set_shader_parameter(&"ink_list", _list(mine))
		m.set_meta(&"looks_up", true)
		_tints[row] = m
		return m

	var _tints := {}

	static func _list(of: PackedByteArray) -> Texture2D:
		return Ink.Loader.list_of("first " + of.hex_encode().md5_text(), of)

	## (as it was painted last, on a machine that has the picture itself: no import to wait for between two bakes; in the app, as every picture is)
	static func _sheet(png: String) -> Texture2D:
		if OS.has_feature("editor") and FileAccess.file_exists(png) and not Ink.path(png).ends_with(".ink"):
			var img := Image.new()
			img.load_png_from_buffer(FileAccess.get_file_as_bytes(png))
			return ImageTexture.create_from_image(img)
		# (each file its own: two looks of one hero, the one he wears and the one on his card, tell the same sheets of other colours)
		return ResourceLoader.load(Ink.path(png), "", ResourceLoader.CACHE_MODE_IGNORE)

	## Picture number `n` of the file: what hero.gd hangs on him (baked_hero.gd frame).
	func frame(n: int) -> Dictionary:
		var f: Array = d["frames"]
		var o := n * 7
		var k := int(f[o])
		var its: Dictionary = _cut.get_or_add(k, {})
		if its.has(n):
			_used[k] = Time.get_ticks_msec()
			return its[n]
		var tex := AtlasTexture.new()
		tex.atlas = sheet(k)
		tex.region = Rect2(f[o + 1], f[o + 2], f[o + 3], f[o + 4])
		# (`part`: the same numbers in the game's pixels, two dots each, as the bake's others have them)
		var out := {"tex": tex, "offset": -Vector2(f[o + 5], f[o + 6]), "scale": 1.0, "first": true,
			"part": {"w": float(f[o + 3]) / 2.0, "h": float(f[o + 4]) / 2.0, "ax": float(f[o + 5]) / 2.0, "ay": float(f[o + 6]) / 2.0, "density": 2, "tails": [], "aura": d.get("aura", {"x": float(f[o + 5]) / 2.0, "y": float(f[o + 6]) / 2.0 - 18.0, "r": 28, "color": "#28dcf0", "a": 0.2})}}
		its[n] = out
		return out


## Once a second, whoever shows one of these files: every hero's let go of what nobody looks at.
static var _tidied := 0


static func tidy() -> void:
	var now := Time.get_ticks_msec()
	if now - _tidied < 1000:
		return
	_tidied = now
	Ink.Loader.rest()
	for n in _files:
		var f = _files[n].get_ref() if _files[n] != null else null
		if f != null:
			f.tidy(now)


## The heroes' cards are shut (class_cards.gd): what only the menus show is let go at once.
static func menus_shut() -> void:
	for n in _files:
		var f = _files[n].get_ref() if _files[n] != null else null
		if f != null:
			for k in f.menu:
				f._hand.erase(k)
				f._cut.erase(k)


## (each is kept by whoever shows it, and goes out of the memory with the last of them; null: there is none of that name)
static var _files := {}


static func _file(name: String):
	var had = _files[name].get_ref() if _files.get(name) != null else null
	if had == null and not (_files.has(name) and _files[name] == null):
		var at := "%s/%s" % [DIR, name.get_slice("-", 0)]
		had = File.new(at, name) if Ink.words_here("%s/%s.json" % [at, name]) else null
		_files[name] = weakref(had) if had != null else null
	return had


## The new pictures of hero `h` as he is dressed now (hero.gd `first`), null where there are none: asked each time he is shown.
static func of(h):
	if not on(h.cls):
		return null
	var arms: String = h.kit.first_arms() if h.kit != null and h.kit.has_method("first_arms") else h.arms()
	if h.first != null and h.first.cls == h.cls and h.first.arms == arms and h.first.skin == h.skin:
		return h.first
	if h.first == null and h.first_none == h.cls + arms + h.skin:
		return null
	# (a weapon with a name of its own is a file of its own, <hero>-<its look>.json (skins.gd); without one he wears his plain pictures; another weapon altogether is another file, <hero>-<weapon>.json)
	var f = _file(h.skin) if h.skin != "" else null
	if f == null:
		f = _file(str(h.cls) + ("-" + arms if arms != "" else ""))
	if f == null:
		h.first_none = h.cls + arms + h.skin
		return null
	var own := "res://scripts/first/%s.gd" % h.cls
	var it = (load(own) if ResourceLoader.exists(own) else load("res://scripts/first/first.gd")).new()
	it.h = h
	it.cls = h.cls
	it.arms = arms
	it.skin = h.skin
	it.file = f
	it.lists = f.lists
	it.taller = float(f.d["tall"]) - WAS
	if f.d.has("cloth"):
		it.cloth = Cloth.new(it, f.d["cloth"])
	it.begun()
	return it


## HE AS THE PAGES SHOW HIM (the hero cards, the record, the bag): his new pictures where one of today's files is asked by its numbers; null where he has none, or the switch is off.
static func stands(cls_: String, look_ := "", guard := false):
	if not on(cls_) or laid_as_six(cls_):
		return null
	var f = _file(look_) if look_ != "" and Ink.words_here("%s/%s/%s.json" % [DIR, cls_, look_]) else _file(cls_)
	# (one who stands in town as she does everywhere: the Tinkerer, who says from which side she is seen here)
	return Stands.new(f, guard) if f != null and (f.lists.has("town_stand") or f.d.get("more", {}).has("card_side")) else null


## The game's own seconds, for who is shown on a page and has no clock of his own (not the wall's: a run made faster than it is played goes as it would).
static var _secs := 0.0
static var _secs_at := 0


static func clock() -> float:
	var f := Engine.get_process_frames()
	if f != _secs_at:
		_secs += minf((Engine.get_main_loop() as SceneTree).root.get_process_delta_time() * (f - _secs_at), 1.0)
		_secs_at = f
	return _secs


class Stands extends RefCounted:
	var f: File
	var guard := false
	var tail_looks := {}

	func _init(file_: File, guard_: bool) -> void:
		f = file_
		guard = guard_

	func sides() -> int:
		return 8

	func count(_side: int, _list: int) -> int:
		return 100000

	## He stands; he goes, on the card the pointer is over (any other number); 115: he is chosen, and shows what he can do, once. Each at its own pace.
	func frame(side: int, list: int, i: int) -> Dictionary:
		load("res://scripts/first/first.gd").tidy()
		var n := "stand" if guard else "town_stand"
		if list == 115:
			n = "nova" if f.lists.has("nova") else ("card_ready" if f.lists.has("card_ready") else ("big_go" if f.lists.has("big_wait") else "tap3"))
		elif list >= 2 and list <= 6 and f.lists.has("town_run"):
			n = "town_run"
		if not f.lists.has(n):
			n = {"town_stand": "stand"}.get(n, n)
		if list >= 2 and list <= 6 and n == "stand":
			n = "run"
		# (the Cannoneer's, his three kegs on his back: tools/first/cannoneer_lists.ts)
		n = {"town_stand": "card_stand", "stand": "card_guard", "town_run": "card_run"}.get(n, n) if f.lists.has("card_guard") else n
		# (the side he shows himself from there, where it is another than the others': the Assassin's mask is to be seen)
		if side == 0:
			side = int(f.d.get("more", {}).get("card_side", 0))
		var L: Dictionary = f.lists[n]
		var many := int(L["n"])
		var j := mini(i, many - 1) if list == 115 else int(load("res://scripts/first/first.gd").clock() * float(L["fps"])) % many
		return f.frame(int(L["at"][side][j]))


## HIS OLD PICTURES ARE NOT TAKEN IN ANY MORE (baked_hero.gd _init asks): whoever asks one of his old files for a picture, the portal he is drawn into, his echo, the daily floor's page, is given the new
## one of that name and moment. The old lists themselves are still read: the rules go by how long each was. null: this file is nobody's who is in.
static func in_place_of(group: String, cls_ := ""):
	# (what goes with him and is not he: the Cannoneer's kegs on the floor and his blasts; the head that bites in the Demon's Devour, the fire in his shape in Last Rites)
	if group.ends_with("-things") or group.ends_with("-shapes"):
		return null
	# (the Necromancer's dead and her old wheel of bone are files of hers, and not she: they stay the game's own)
	if group.begins_with("necromancer_anew_"):
		return null
	var look := cls_ if group.begins_with("cards-") or group.ends_with("cards") or group.ends_with("-card") else group.trim_prefix("aimed-").replace("_anew", "").replace("-anew", "").replace("_moves", "").replace("-moves", "")
	var who := look.get_slice("-", 0).get_slice("_", 0)
	return InPlace.new(who, look) if on(who) and not laid_as_six(who) else null


## THE GLADIATOR: his new pictures are laid out as the game keeps its six (tools/first/gladiator_lay.py), and the six's own reader (heroes/six_art.gd) has them from here: nothing of his is asked for in another's place.
static func laid_as_six(c: String) -> bool:
	return Ink.words_here("%s/%s/%s_anew.json" % [DIR, c, c])


## The folder a file of pictures called `group` is read from: a hero's drawn new and laid out so, here, whoever asks for it.
static func dir_for(dir: String, group: String) -> String:
	var c := group.get_slice("-", 0).get_slice("_", 0)
	return "%s/%s" % [DIR, c] if dir == "res://assets/heroes" and group.contains("_anew") and on(c) and laid_as_six(c) else dir


class InPlace extends RefCounted:
	var who := ""
	var look := ""
	var f = null

	func _init(who_: String, look_: String) -> void:
		who = who_
		look = look_

	func _held() -> void:
		if f == null:
			f = load("res://scripts/first/first.gd")._file(look)
		if f == null:
			f = load("res://scripts/first/first.gd")._file(who)

	## His new list called `what`, asked as a file of one list (portal.gd _list_of); null: he has none of that name.
	func list_named(what: String):
		_held()
		return OneList.new(f, what) if f.lists.has(what) else null

	func frame(a, side: int, list: int, i: int) -> Dictionary:
		var First = load("res://scripts/first/first.gd")
		_held()
		var what: String = First._name_of(a, list)
		while what != "" and not f.lists.has(what):
			what = what.get_slice("_walk", 0) if what.contains("_walk") and what != "town_walk" and what != "big_walk" else str(First.NEAR.get(what, ""))
		if what == "":
			First._told_missing(who, First._name_of(a, list), list)
			what = "stand"
		var L: Dictionary = f.lists[what]
		var n := int(L["n"])
		return f.frame(int(L["at"][side][clampi(int((i + 0.5) * n / maxf(1.0, a.count(side, list))), 0, n - 1)]))


class OneList extends RefCounted:
	var f
	var L: Dictionary

	func _init(f_, what: String) -> void:
		f = f_
		L = f_.lists[what]

	func count(_side: int, _list: int) -> int:
		return int(L["n"])

	func frame(side: int, _list: int, i: int) -> Dictionary:
		return f.frame(int(L["at"][side][clampi(i, 0, int(L["n"]) - 1)]))


## (for whoever tries him out: a move he was asked for and has no picture of, said once; he stands in it)
static var missing := {}


static func _told_missing(who: String, what: String, list: int) -> void:
	var k := "%s %s %d" % [who, what, list]
	if not missing.has(k):
		missing[k] = true
		print("FIRST MISSING: %s has no picture for '%s' (list %d)" % [who, what, list])


# --- one hero's ---

var h
var cls := ""
var arms := ""
var skin := ""
var file: File
var lists := {}
var taller := 0.0
## (his loose cloth, cloth.gd; null: he has none)
var cloth = null
## (what the world answers his blows, answers.gd: the one of the place he is in)
var answers = null
## What he is shown in: {name, i, side, L (the list)}; {} his old pictures.
var now := {}
## What lies over the picture he is shown in, at the same floor point ({} nothing): a unique weapon's look, a file of its own that holds only what differs (tools/first/ranger_bow.ts makes one).
var laid := {}


## What of his is in hand now, megabytes (for who tries him out).
func held() -> float:
	return file.held()


var _clock := 0.0
var _t := 0.0
var _walked := 0.0
var _names := {}


## What he holds, where that is his own sheets in other colours: put on them now. Called as he is drawn in play, and by the bag, which stands the game still (inventory.gd).
func as_worn() -> void:
	pass


## (his own) He is dressed in it.
func begun() -> void:
	pass


## The new picture for one of the old: list `list` of file `a`, picture `i`, from `side`; {} he has none for it.
func pic(a, side: int, list: int, i: int) -> Dictionary:
	_in_hand()
	var dt := clampf(h._clock - _clock, 0.0, 0.1)
	_clock = h._clock
	var what := name_of(a, list)
	if h.in_town and (what == "stand" or what == "run"):
		what = "town_" + what
	what = nearest(what)
	var was: String = now.get("name", "")
	# (his way home from a blow is his own: today's pictures may be over before it)
	if what in AT_REST and was != "" and not was in AT_REST and not was.ends_with("run") and int(now["i"]) < int(now["L"]["n"]) - 1:
		_t += dt
		return _shown(was, int(_t * float(now["L"]["fps"]) + 0.001), side)
	if what == "":
		_told_missing(cls, name_of(a, list), list)
		what = "stand"
	var L: Dictionary = lists[what]
	var n: int = L["n"]
	if what != was:
		_t = 0.0
		_walked = h.walked
	else:
		_t += dt
	var j := 0
	if what in AT_REST:
		j = int(_t * float(L["fps"])) % n
	elif L.has("stride"):
		# (his feet grip the floor: by how far he has gone)
		j = posmod(int((h.walked - _walked) / float(L["stride"]) * n), n)
	else:
		j = moment(a, side, list, i, what, L)
		_t = j / float(L["fps"])
	return _shown(what, j, side)


## What of his file he needs here, in hand (File `wear`), and of all of them what is not.
func _in_hand() -> void:
	if not h.in_town:
		file.wear()
	tidy()


## (which blow of his this is, counted)
var _blow := 0


func _shown(what: String, j: int, side: int) -> Dictionary:
	var L: Dictionary = lists[what]
	j = clampi(j, 0, int(L["n"]) - 1)
	if now.get("name", "") != what or j < int(now["i"]):
		_blow += 1
	now = {"name": what, "i": j, "side": side, "L": L}
	return file.frame(int(L["at"][side][j]))


## The list `what` or the nearest there is; "" none.
func nearest(what: String) -> String:
	while what != "" and not lists.has(what):
		# (he strikes as he walks: standing, till that is painted)
		what = what.get_slice("_walk", 0) if what.contains("_walk") and what != "town_walk" and what != "big_walk" else str(NEAR.get(what, ""))
	return what


## What the old list `list` of file `a` is called.
func name_of(a, list: int) -> String:
	var key: int = a.get_instance_id()
	if not _names.has(key):
		_names[key] = {}
	var by: Dictionary = _names[key]
	if not by.has(list):
		by[list] = _name_of(a, list)
	return by[list]


static func _name_of(a, list: int) -> String:
	# (the six: heroes/six_art.gd)
	if a.has_method("name_of"):
		return a.name_of(list)
	# (the painted moves: painted_moves.gd)
	for k in a._names:
		if int(a._names[k]) == list:
			return k
	return str((SWORD if a.moves else NUMBERS).get(list, ""))


## The same moment of the new list `L` as picture `i` of the old: its wind-up as long as the old one's, the blow with the blow, the way home at its own pace. A move without a blow
## is stretched over the whole of the old one.
func moment(a, side: int, list: int, i: int, what: String, L: Dictionary) -> int:
	var was := timed(a, list)
	var n: int = L["n"]
	if L.has("hit") and float(was[1]) >= 0.0:
		var hit := float(L["hit"])
		if i <= was[1]:
			return roundi(i * hit / maxf(1.0, was[1]))
		return int(hit + (i - float(was[1])) * float(L["fps"]) / float(was[0]))
	return int((i + 0.5) * n / maxf(1.0, a.count(side, list)))


## [pictures a second, the picture its blow lands on (-1 none)] of an old list.
func timed(a, list: int) -> Array:
	var fps := 30.0
	var hit = null
	if a.has_method("name_of"):
		var q: Dictionary = a.lists.get(a.name_of(list), {})
		fps = float(q.get("fps", 30.0))
		hit = q.get("hit")
	elif a.get("hit") is Dictionary and not (a.fps as Dictionary).is_empty():
		var what := name_of(a, list)
		fps = float(a.fps.get(what, 30.0))
		hit = a.hit.get(what, a.hit.get(what.get_slice("_", 0)))
	else:
		var C: Dictionary = h.kit.C["lists"] if h.kit != null else h._clips_gs
		var q = C.get(str(14 if a.moves and list == 20 else list))
		if q != null:
			fps = float(q.get("fps", 30.0))
			hit = q.get("hit")
	return [fps, -1.0 if hit == null else float(hit) * fps]


## (his own) Whether he spins, all of him: his loose cloth then winds itself round him (cloth.gd).
func winds() -> bool:
	return false


## Whether what he is shown in now is new.
func shows() -> bool:
	return not now.is_empty()


# --- his own room ---

## A place of his room now (tools/first/bake.ts `room`: "tip", "root", "knot"; "feet" and "trunk" are two), dots ahead of him, to his left, up; null where the list says nothing.
func room(key: String):
	if now.is_empty() or not now["L"].has("room") or not now["L"]["room"].has(key):
		return null
	var v = now["L"]["room"][key][int(now["i"])]
	if v[0] is Array:
		return [Vector3(v[0][0], v[0][1], v[0][2]), Vector3(v[1][0], v[1][1], v[1][2])]
	return Vector3(v[0], v[1], v[2])


## A place (or a way) of his room in the room of the floor, dots along x and y and up, as he is painted: turned to the side he is seen from.
static func turned(p: Vector3, side: int) -> Vector3:
	var a := deg_to_rad(SPIN[side])
	return Vector3(p.x * cos(a) - p.y * sin(a), -(p.x * sin(a) + p.y * cos(a)), p.z)


## That on the screen, from the floor point under him.
static func on_screen(p: Vector3, side: int) -> Vector2:
	var q := turned(p, side)
	return Vector2((q.x - q.y) * 32.0 / TILE, (q.x + q.y) * 16.0 / TILE - q.z)


## And on the floor, tiles from him.
static func on_floor(p: Vector3, side: int) -> Vector2:
	var q := turned(p, side)
	return Vector2(q.x, q.y) / TILE


# --- his blow ---

## How far his plain blow reaches (tiles; `was` the rules' own): as far as the blade is drawn.
func reach(was: float) -> float:
	return float(file.d.get("reach", was))


## How far another blow of his goes, as his weapon is drawn (his file's `more`): "whirl" round him, "spot" and "ahead" before him; `was`: the rules' own.
func drawn(what: String, was: float) -> float:
	return float(file.d.get("more", {}).get(what, was))


## Whether he is in a move that strikes, near its blow.
func strikes() -> bool:
	return not now.is_empty() and now["L"].has("hit") and absi(int(now["i"]) - int(now["L"]["hit"])) < 6


## Which way it goes as it lands, on the floor (a unit): as his list says, else as what he strikes with goes from the picture before the blow to the one after it; `or_`: where it says nothing.
func blow_way(or_: Vector2) -> Vector2:
	if now.is_empty():
		return or_
	var L: Dictionary = now["L"]
	var says = L.get("blow", {}).get("way")
	var v := Vector3.ZERO
	if says != null:
		v = Vector3(says[0], says[1], 0.0)
	elif L.has("room") and L["room"].has("tip") and L.has("hit"):
		var t: Array = L["room"]["tip"]
		var a: Array = t[maxi(0, int(L["hit"]) - 1)]
		var b: Array = t[mini(t.size() - 1, int(L["hit"]) + 1)]
		v = Vector3(b[0] - a[0], b[1] - a[1], 0.0)
	var on := on_floor(v, int(now["side"]))
	return on.normalized() if on.length() > 0.1 else or_


## Whether what he strikes with comes straight down just now, and drives down who it meets (a chop: `down` in his list's `blow`; horde.gd asks too).
func drives() -> bool:
	return strikes() and bool(now["L"].get("blow", {}).get("down", false))


## He has stopped and what is loose on him has not (cloth.gd): how hard it is carried on past him in this picture, dots a second, by his list's `blow` {slap: [from picture, to picture, how hard]};
## for a few pictures after it less than 0: blown back.
func slap() -> float:
	if now.is_empty():
		return 0.0
	var s: Array = now["L"].get("blow", {}).get("slap", [])
	if s.size() != 3 or int(now["i"]) < int(s[0]):
		return 0.0
	return float(s[2]) if int(now["i"]) < int(s[1]) else (-0.3 * float(s[2]) if int(now["i"]) < int(s[1]) + 8 else 0.0)


## (cloth.gd) How much of the air round him still moves what hangs loose on him: 1, and 0 when he lies dead.
func air() -> float:
	return 0.0 if now.get("name", "") == "fall" and int(now["i"]) > int(now["L"]["n"]) / 3 else 1.0


## (his own; answers.gd) How `m` is struck by something of his that is no blade near its picture (a ball, an arrow): {way (on the floor), quiet, and what a list's `blow` may say}; {} as any blow.
func how_met(_m, _i: int, _quiet: bool) -> Dictionary:
	return {}


## (each picture) Where what he strikes with goes through the floor, tiles: laid once a blow.
func _through_floor() -> void:
	if not strikes() or not now["L"].has("room") or not now["L"]["room"].has("tip") or int(now["i"]) < int(now["L"]["hit"]):
		return
	var t: Array = now["L"]["room"]["tip"]
	var way: Array = []
	for i in range(int(now["L"]["hit"]) - 1, mini(t.size(), int(now["L"]["hit"]) + 5)):
		if float(t[i][2]) < 2.5:
			way.append(h.world + on_floor(Vector3(t[i][0], t[i][1], 0.0), int(now["side"])))
		elif not way.is_empty():
			break
	if way.size() > 1:
		var a = Answers.of(h)
		if a != null:
			a.blade(_blow, way)


# --- with him ---

## (under him: the one dot of light round him and his cloth, and what of the cloth is behind him; over him: what is before him)
var _under: Node2D = null
var _light: Sprite2D = null
var _behind: Node2D = null
var _over: Node2D = null


## What flies over him in a blow (tools/first/bake.ts `over`): over whoever stands before him too, and over the edge drawn round him in a crowd (hero_edge.gd), for the two or three pictures it is seen.
var _stroke: Sprite2D = null


func _over_him(f: Dictionary) -> void:
	var n := -1
	var row := 0
	if f.has("first") and h._sprite.visible and not now.is_empty():
		var laid := false
		# (a blow struck as he walks is the same blow)
		var old := number_of(file, str(now["name"]).get_slice("_walk", 0))
		var sw = swipe() if old >= 0 else null
		if sw != null and sw.ON and str(cls) in sw.WHO:
			var w := _words()
			laid = bool(w[1]) and now["L"].has("path")
			row = int(w[2])
			sw.seen(h, old, int(now["side"]), int(now["i"]), not laid)
		if now["L"].has("over") and not laid:
			n = int(now["L"]["over"][now["side"]][now["i"]])
	if n < 0:
		if _stroke != null:
			_stroke.visible = false
		return
	if _stroke == null:
		_stroke = Sprite2D.new()
		_stroke.name = "FirstStroke"
		_stroke.centered = false
		_stroke.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_stroke.z_index = 55
		h.add_child(_stroke)
	var g := file.frame(n)
	if row > 0:
		_stroke.texture = g["tex"]
		_stroke.material = file.tinted(row, swipe().TONES[swipe().NAMES[row]])
	else:
		if _stroke.material != null and _stroke.material.has_meta(&"looks_up"):
			_stroke.material = null
		Ink.wear(_stroke, g["tex"])
	_stroke.visible = true
	_stroke.offset = g["offset"]
	_stroke.scale = h._sprite.scale
	_stroke.position = h._sprite.position
	_stroke.modulate = h._sprite.modulate


## WHAT A WORD DOES TO THE LOOK OF A BLOW, asked once a blow: [which blow, whether its own sheet is laid, the row of colours of the painted stroke (0 its own)]. A word made of something (fire, ice,
## venom, steel) lays its own sheet along the new blade's way (the list's `path`), and the painted stroke is left out; one that only colours a blow (power, wind) colours the painted stroke.
var _worded := [-1, false, 0]


func _words() -> Array:
	if int(_worded[0]) != _blow:
		var m := move_in(file, now["name"])
		var made: String = swipe().Kit.made_of(h, m)
		var plain := made == "" or made == "own" or made.begins_with("page_")
		_worded = [_blow, not plain, swipe().of(h).row_of(m) if plain else 0]
	return _worded


## The number the rest of the game knows a list of his by, -1 none; a file may name its own (`more.old`: {name: [the number, which of his three moves]}).
static func numbered(f) -> Dictionary:
	return f.d.get("more", {}).get("old", OLD)


static func number_of(f, what: String) -> int:
	var v = numbered(f).get(what, -1)
	return int(v[0] if v is Array else v)


static func move_in(f, what: String) -> int:
	var v = numbered(f).get(what)
	return int(v[1]) if v is Array else move_of(what)


## Which of his three moves a list belongs to: his blow, his hold, his big one.
static func move_of(what: String) -> int:
	return 0 if what.begins_with("tap") else 1 if what.begins_with("hold") else 2


## A light on him that leaves a short streak where he moves fast: his burning slit, an eye. A list's `eyes` says at which dot of each picture it is SEEN (tools/first/bake.ts `eye`): the streak begins
## there, on him, and where the picture does not show it there is none. Its tones are the file's `more.streak`, else a friend's cyan.
const STREAK := ["#5ce6ea", "#1fb0c6", "#0f6f8e"]
var _eyes: Node2D = null
var _was: Array = []
var _was_side := -1


func _streak(f: Dictionary, side: int) -> void:
	var e = null
	if f.has("first") and h.visible and h._sprite.visible and not now.is_empty() and now["L"].has("eyes"):
		var of_: Array = now["L"]["eyes"][side]
		e = of_[clampi(int(now["i"]), 0, of_.size() - 1)]
	if not e is Array:
		_was.clear()
		if _eyes != null:
			_eyes.visible = false
		return
	if _eyes == null:
		_eyes = Node2D.new()
		_eyes.name = "FirstEyes"
		_eyes.z_index = 51
		_eyes.draw.connect(_draw_streak)
		h.add_child(_eyes)
	if side != _was_side:
		_was.clear()
	_was_side = side
	_was.append([h.position + Vector2(0, -h._lift) + Vector2(e[0], e[1]) + Vector2(0.5, 0.5), h._clock])
	while not _was.is_empty() and (h._clock - float(_was[0][1]) > 0.12 or _was.size() > 12):
		_was.pop_front()
	_eyes.visible = _was.size() > 2
	_eyes.modulate = h._sprite.modulate
	_eyes.queue_redraw()


func _draw_streak() -> void:
	if _was.size() < 3:
		return
	var tones: Array = file.d.get("more", {}).get("streak", STREAK)
	var pts := PackedVector2Array()
	var far := 0.0
	for i in range(_was.size() - 1, -1, -1):
		var p: Vector2 = _was[i][0] - h.position
		if not pts.is_empty():
			far += pts[pts.size() - 1].distance_to(p)
		pts.append(p)
	# (standing and running it leaves none: a leap, a lunge, a blow does)
	if far < 9.0 or far / maxf(0.001, float(_was[_was.size() - 1][1]) - float(_was[0][1])) < 270.0:
		return
	var most := minf(far, 8.5)
	var gone_ := 0.0
	for i in range(1, pts.size()):
		var a := pts[i - 1]
		var b := pts[i]
		var l := a.distance_to(b)
		if l < 0.01:
			continue
		var k := gone_ / most
		if k >= 1.0:
			break
		# (no longer than that, however far he went in one picture)
		if gone_ + l > most:
			b = a + (b - a) * ((most - gone_) / l)
			l = most - gone_
		var n := (b - a).normalized().orthogonal()
		var w0 := 2.0 * (1.0 - k)
		var w1 := maxf(0.4, 2.0 * (1.0 - (gone_ + l) / most))
		_eyes.draw_colored_polygon(PackedVector2Array([a + n * w0, b + n * w1, b - n * w1, a - n * w0]), Color(tones[0 if k < 0.3 else 1 if k < 0.65 else 2]))
		gone_ += l


## (hero.gd _with, each time he is shown: `f` the picture he wears) His stroke, his loose cloth moved on, and the light under it all.
func with(f: Dictionary, side: int, dt: float) -> void:
	_through_floor()
	_over_him(f)
	_streak(f, side)
	if cloth == null:
		return
	if _under == null:
		_made()
	var seen: bool = f.has("first") and h._sprite.visible
	_under.visible = seen
	_over.visible = seen
	if not seen:
		cloth.forget()
		return
	cloth.step(dt, side)
	var sp: Sprite2D = h._sprite
	_light.texture = f["tex"]
	_light.offset = sp.offset
	_light.scale = sp.scale
	_light.position = sp.position
	for n in [_under, _over]:
		n.modulate = sp.modulate
	_behind.self_modulate = sp.self_modulate
	_over.self_modulate = sp.self_modulate
	_light.self_modulate.a = sp.self_modulate.a
	_under.queue_redraw()
	_behind.queue_redraw()
	_over.queue_redraw()


func _made() -> void:
	_under = Node2D.new()
	_under.name = "FirstUnder"
	_light = Sprite2D.new()
	_light.centered = false
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = Ink.PLAIN
	m.set_shader_parameter(&"ink_list", file.rim)
	m.set_meta(&"looks_up", true)
	_light.material = m
	_under.add_child(_light)
	_behind = Node2D.new()
	_under.add_child(_behind)
	_over = Node2D.new()
	_over.name = "FirstOver"
	_under.draw.connect(func(): cloth.draw_on(_under, Vector2(0, -h._lift), 0, true))
	_behind.draw.connect(func(): cloth.draw_on(_behind, Vector2(0, -h._lift), 0))
	_over.draw.connect(func(): cloth.draw_on(_over, Vector2(0, -h._lift), 1))
	h.add_child(_under)
	h.move_child(_under, h._tails_back.get_index())
	h.add_child(_over)
	h.move_child(_over, h._tails_front.get_index())


## (another hero, another weapon) Nothing of his is left.
func gone() -> void:
	for n in [_under, _over, _stroke, _eyes]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	_under = null
	_over = null
	_stroke = null
	_eyes = null
	# (the two hold each other)
	cloth = null


## His shade (shadows.gd): [[where on the floor from him (tiles), how far it reaches along x and along y (tiles), how dark], ...]: one soft one under all of him, as long as he stands,
## and a small dark one under each foot that bears him: what stands on the ground sits in it.
func shades() -> Array:
	var feet = room("feet")
	if feet == null:
		return [[Vector2.ZERO, 0.36 * (1.0 + taller / WAS), 0.7]]
	var side: int = now["side"]
	if plants() and now["name"] == "fall" and room("trunk") != null:
		# (falling: under where he is, and lying under all the length of him; his weapon in a small dark of its own)
		var l := lying()
		var far := [[on_floor(_floor_under(), side), 0.34 * (1.0 + taller / WAS), 0.62 * (1.0 - 0.5 * l)]]
		if l > 0.0:
			for p in room("trunk") + [(feet[0] + feet[1]) / 2.0]:
				far.append([on_floor(p, side), 0.42, 0.5 * l])
		if int(now["i"]) >= PLANTED:
			far.append([on_floor(_planted(), side), 0.24, 0.6])
		return far
	var a := on_floor(feet[0], side)
	var b := on_floor(feet[1], side)
	var mid := (a + b) / 2.0
	var out := [[mid * 0.7, 0.34 * (1.0 + taller / WAS) + 0.22 * a.distance_to(b), 0.62]]
	for q in [[a, feet[0].z], [b, feet[1].z]]:
		var on := clampf(1.0 - float(q[1]) / 9.0, 0.0, 1.0)
		if on > 0.05:
			out.append([q[0], 0.2, 0.75 * on])
	return out


# --- his fall ---
# He goes back before the blow and falls clear of his weapon, which stands where he drove it: what is laid on the floor from the point he stood on would lie beside him.

## (a picture of the fall in which the weapon is in the floor and both his hands are still on it)
const PLANTED := 16


## A place of his room in his picture, dots from the floor point under him (src/art/warrior_first.ts sideCam).
static func in_picture(p: Vector3, side: int) -> Vector2:
	var q := turned(p, side)
	return Vector2((q.x - q.y) * 0.70711, (q.x + q.y) * 0.35355 - q.z * 0.86603)


## (his own) Whether he falls so: his weapon left standing in the floor, and he beside it.
func plants() -> bool:
	return false


## How far he lies, 0 (on his feet) to 1.
func lying() -> float:
	return smoothstep(0.0, 1.0, clampf((30.0 - room("trunk")[1].z) / 18.0, 0.0, 1.0))


## The floor under him as he falls: between his feet, and lying under his hips.
func _floor_under() -> Vector3:
	var feet = room("feet")
	var mid: Vector3 = (feet[0] + feet[1]) / 2.0
	var on: Vector3 = (mid * smoothstep(0.0, 9.0, float(now["i"]))).lerp(room("trunk")[0], lying())
	return Vector3(on.x, on.y, 0.0)


func _planted() -> Vector3:
	var r = now["L"]["room"]["root"][PLANTED]
	return Vector3(r[0], r[1], 0.0)


## His long shadow as he falls (solid_place.gd _light_one: `two`, what he throws in water and on the floor; `laid`, how height and breadth lie on the floor in this light; `home`, from his
## picture's dots to the screen's from his foot): laid from where he is, and lying as broad as he is; his weapon's from its own foot.
func fallen(two: Array, laid: Transform2D, foot: Vector2, home: Transform2D) -> void:
	var he: Sprite2D = two[1]
	if not plants() or not he.visible or now.is_empty() or now["name"] != "fall" or room("trunk") == null:
		for k in range(2, two.size()):
			two[k].visible = false
		return
	while two.size() < 6:
		two.append(Sprite2D.new())
		he.add_sibling(two[-1])
	var side: int = now["side"]
	var l := lying()
	var all := Rect2(he.offset - (he.texture.get_size() / 2.0 if he.centered else Vector2.ZERO), he.texture.get_size())
	var nil := home.affine_inverse() * Vector2.ZERO
	var him := home * (nil + in_picture(_floor_under(), side))
	var its := nil + in_picture(_planted(), side)
	var b := 14.0 if h.arms() == "" else 24.0
	var low := its.y + (3.0 if h.arms() == "" else 9.0)
	var stands: float = smoothstep(12.0, 17.0, float(now["i"]))
	var parts := [Rect2(its.x - b, -4000, b * 2.0, 4000 + low), Rect2(-4000, -4000, 4000 + its.x - b, 8000), Rect2(its.x + b, -4000, 4000, 8000), Rect2(its.x - b, low, b * 2.0, 4000)]
	for k in 4:
		var s: Sprite2D = two[2 + k]
		var r := all.intersection(parts[k])
		s.visible = r.has_area()
		if not s.visible:
			continue
		var from := him.lerp(home * its, stands) if k == 0 else him
		var on := l if k > 0 else l * (1.0 - stands)
		s.texture = he.texture
		s.material = he.material
		s.self_modulate = he.self_modulate
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(r.position - all.position, r.size)
		s.offset = r.position
		s.transform = Transform2D(laid.x.lerp(Vector2(1, 0), on), laid.y.lerp(Vector2(0, 1), on), foot + from - laid.y * 7.0 * home.get_scale().y * on) * Transform2D(0.0, -from) * home
	he.visible = false
