## THREE RINGS THAT CHANGE THE HOLD (docs/design/hold_rings.md; the queue card "Three unique rings from the final boss that change
## the hold"). His words, 3 Dec 2026: “I want two unique items that drop from the final boss.  They are rings.  One changes the
## player's hold to a move called RUNIC SLAM.  The other changes the player's hold to a move called RUNE BLAST.  Okay maybe three
## unique rings.  I figure slam scales with str, blast is a projectile so it scales with Dex and then we need one for int.  They only
## take one word, and the attack is augmented by that word.  It's crazy strong, and the word is sacrificed.  I guess we'd want to be
## able to stack words into it so you wouldn't have to go into your inventory every time you use it.  This is like late late late
## game stuff.  Where you can craft a bunch of the same meld and stick it into this really strong attack.”
##   THE RINGS       THE ANVIL SIGNET (RUNIC SLAM, Strength), THE ARROW SIGNET (RUNE BLAST, Dexterity), THE STORM SIGNET (RUNE STORM,
##                   Intelligence: the third, named for him to say yes to). Uniques of THE WARPED WORDSMITH, endless mode's final boss:
##                   a roll of their own on each of his kills, one in five, his class's own ring half the time (drop). Loot only.
##   THE STACK       a ring holds one kind of word, up to STACK_MOST, kept in the piece (`hold`: {w, n}); loaded on the gear screen's
##                   ATTACKS page (inventory.gd, THE RING line): one at a time, ALL, or EMPTY back to his words.
##   THE HOLD        while a ring he wears holds a word, a press of the hold is the ring's move, one use a press, and burns one word
##                   as the blow lands; empty, the hold is his own again (step). The word works on that blow in front and behind,
##                   its numbers three times as big (loadout.gd hold_ring, Words.resolve with the ring's attribute).
##   THE LOOKS       each blow told as the words' own looks tell a move (hero.gd _blast), and over it the rings' own: rune circles
##                   written on the floor in the friend's cyan, the word's colour in their heart, the word's name rising as it burns;
##                   the slam's stamp, the blast's flying rune, the storm's falling runes (_paint). The rings' pictures painted here.
## OFF until his yes to the pictures (PICTURES FIRST): `--holdrings=1` turns it on for a run. Off, none of it is made: no ring drops,
## the hold is his own whatever he wears, no line on the ATTACKS page, no change to the hold's plate. The check: check_hold_rings.gd,
## `--only=holdrings`.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Words := preload("res://scripts/words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
## (hero.gd LAND_LIST: the Warrior's landing, his slam's pose)
const LAND_LIST := 45

static var ON := false

## The rings: their names, their moves, what each grows with.
const RINGS := {
	"anvilsignet": {"name": "The Anvil Signet", "move": "runicslam", "attr": "str"},
	"arrowsignet": {"name": "The Arrow Signet", "move": "runeblast", "attr": "dex"},
	"stormsignet": {"name": "The Storm Signet", "move": "runestorm", "attr": "int"},
}
const ORDER := ["anvilsignet", "arrowsignet", "stormsignet"]
const ATTR_NAME := {"str": "Strength", "dex": "Dexterity", "int": "Intelligence"}

## THE MOVES, as the game's moves are written (words.json `skills`; Words.resolve reads them): `dmg` a share of his weapon's hit.
## RUNE BLAST: `dmg` along its line, `burst` where it bursts, `burstR` its reach. RUNE STORM: `runes` small runes of `runeDmg` within
## `runeR`, `every` apart, over a circle of `radius`; then the last, `dmg` within `lastR`.
const MOVES := {
	"runicslam": {"id": "runicslam", "name": "Runic Slam", "kind": "burst", "icon": "whirl", "dmg": 9.0, "cooldown": 1.2, "mana": 0,
		"range": 0, "radius": 3.2, "speed": 0, "sockets": false, "verb": "RUNIC SLAM", "windup": 0.3, "follow": 0.4,
		"desc": "Slam a rune into the ground. Enemies within 3.2m take 900% damage. Each use burns up one rune from the ring. The rune works in front and behind, 200% stronger."},
	"runeblast": {"id": "runeblast", "name": "Rune Blast", "kind": "wave", "icon": "wave", "dmg": 7.0, "cooldown": 1.2, "mana": 0,
		"range": 12, "radius": 0.55, "speed": 22, "sockets": false, "verb": "RUNE BLAST", "windup": 0.25, "follow": 0.3, "burst": 5.0, "burstR": 2.4,
		"desc": "Fire a rune up to 12m. The rune pierces every enemy on the way for 700% damage, then bursts, hitting enemies within 2.4m for 500% damage. Each use burns up one rune from the ring. The rune works in front and behind, 200% stronger."},
	"runestorm": {"id": "runestorm", "name": "Rune Storm", "kind": "volley", "icon": "volley", "dmg": 6.0, "cooldown": 1.2, "mana": 0,
		"range": 8, "radius": 2.6, "speed": 0, "sockets": false, "verb": "RUNE STORM", "windup": 0.35, "follow": 0.35,
		"runes": 6, "runeDmg": 2.0, "runeR": 1.4, "every": 0.2, "lastR": 2.8, "fall": 0.45,
		"desc": "Call a storm of runes up to 8m away. Six runes fall within 2.6m, each hitting enemies within 1.4m for 200% damage. The last rune hits enemies within 2.8m for 600% damage. Each use burns up one rune from the ring. The rune works in front and behind, 200% stronger."},
}

## The numbers of the rings: the word three times as strong; so many words to a ring; the wait between uses; the drop, one kill of
## the Warped Wordsmith in five, his class's own ring half the time.
const TUNE := {"boost": 3.0, "most": 50, "wait": 1.2, "drop": 0.2, "own": 0.5}

## (the friend's cyan, dark to white: the art rulebook's #22d0e0 edge and #28dcf0 glow)
const CYAN := [Color("#0c6a80"), Color("#22d0e0"), Color("#7af8f0"), Color("#b8fff8"), Color("#ffffff")]
const INK := Color("#0e0c24")
## THE RUNES the circles are written in: angular strokes, five game pixels wide and seven tall (the game's own, made for these).
const GLYPHS := [
	# (signs of the game's own, none of them a letter of any old script: a drop, a new moon, two waves, an hourglass, a spark, an eye, a shard, two chevrons)
	["..#..", "..#..", ".###.", ".###.", "#####", "#####", ".###."],
	["..##.", ".##..", "##...", "##...", "###.#", ".####", "..##."],
	[".....", ".#..#", "#.##.", ".....", ".#..#", "#.##.", "....."],
	["#####", ".###.", "..#..", "..#..", ".#.#.", "#...#", "#####"],
	["..#..", "#.#.#", ".....", "##.##", ".....", "#.#.#", "..#.."],
	[".....", ".###.", "#...#", "#.#.#", "#...#", ".###.", "....."],
	["...#.", "..##.", ".###.", ".###.", ".###.", ".##..", ".#..."],
	["#...#", "##.##", ".###.", "..#..", "#...#", "##.##", ".###."],
]

var main
var h  # hero.gd
var loot  # loot.gd
## (the moment the hold was last down, so that one press is one use)
var _was_down := false
## seconds till the ring's move is ready again
var wait := 0.0
## what is still to happen of a move: {t, fn}
var _later: Array = []
## the move being made: {move, w, at, t, wind}; {} when none
var making := {}
## the blast's runes in flight: {at, v, left, hit: [], w, move, age, trail: []}
var bolts: Array = []
## THE LOOKS: rune circles {x, y, r, t, dur, mode ("write", "flare", "mark"), col, n, spin}; falling runes {x, y, z, t, dur, g, col};
## the flying runes are `bolts`
var circles: Array = []
var falls: Array = []
## (what has happened, for the checks: {what, move, w, ...})
var told: Array = []
var uses := 0
var _layer: Node2D = null
var _fx = null
var _clock := 0.0


# =====================================================================================================================
# SETTING UP (loot.gd _ready, with the switch on)

## The rings among the uniques, their moves among the moves, their pictures on the sheet. Only with the switch on.
static func install(lt) -> void:
	if not ON or lt == null or lt._uniques.is_empty():
		return
	var D: Dictionary = Words.data()
	for id in MOVES:
		if not D["skills"].has(id):
			D["skills"][id] = (MOVES[id] as Dictionary).duplicate(true)
	var defs: Dictionary = lt._uniques["defs"]
	for id in ORDER:
		defs[id] = {"set": "holdring", "udef": null, "name": RINGS[id]["name"], "from": "holdring", "boss": ["wsboss"], "floor": null,
			"cls": null, "only": false, "bends": "hold", "powers": 1, "rolled": [], "slot": "ring", "weapon": null, "level": null}
	if not lt.pics.has("u:" + ORDER[0]) and lt.sheet != null:
		lt.sheet = with_icons(lt.sheet, func(id, r): lt.pics["u:" + id] = {"rect": r, "anchor": Vector2(16, 16)})


## The sheet with the three rings' pictures under it; `put` told each one's place.
static func with_icons(tex: Texture2D, put: Callable) -> Texture2D:
	var src: Image = tex.get_image()
	if src.is_compressed():
		src.decompress()
	src.convert(Image.FORMAT_RGBA8)
	var img := Image.create(maxi(src.get_width(), 3 * 33), src.get_height() + 1 + 32, false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
	var y0: int = src.get_height() + 1
	for k in ORDER.size():
		img.blit_rect(icon(ORDER[k]), Rect2i(0, 0, 32, 32), Vector2i(k * 33, y0))
		put.call(ORDER[k], Rect2(k * 33, y0, 32, 32))
	return ImageTexture.create_from_image(img)


## A piece of ring `id` as the Warped Wordsmith leaves it at depth `p`: its attribute and life as a ring of that depth, nothing
## in it yet.
static func make_piece(id: String, p: int) -> Dictionary:
	var R: Dictionary = RINGS[id]
	var a: String = R["attr"]
	var av := roundi(4.0 + 0.9 * p)
	var life := roundi(2.2 * p)
	var it := {"name": R["name"], "base": "Runed Signet", "kind": "Ring", "slot": "ring", "rarity": 3, "ilvl": p, "req": mini(p, 60), "icon": "u:" + id,
		"weapon": false, "hands": 0, "aps": 0, "value": 400 + 160 * p, "mods": [[a, av], ["maxLife", life]],
		"implicit": ["+%d %s" % [av, ATTR_NAME[a]], "+%d Max Life" % life], "lines": [], "affixes": 0, "has": [], "worth": [], "props": [],
		"imods": [[a, av], ["maxLife", life]], "vbase": 25.0, "unique": id, "uroll": {}, "does": [], "price": null, "ucls": null,
		"only": false, "wordIn": true, "powers": 1, "udef": null, "bare": false, "floor": p, "hold": {"w": "", "n": 0}}
	it["does"] = does_lines(it)
	return it


## What the ring says it does (its card, in the uniques' orange): its move, and what it holds.
static func does_lines(it: Dictionary) -> Array:
	var R: Dictionary = RINGS[str(it["unique"])]
	var mv: String = str(MOVES[R["move"]]["verb"])
	var out: Array = ["Your hold becomes %s while this ring holds a word. Scales with %s." % [mv, ATTR_NAME[R["attr"]]],
		"Load runes into the ring on the ATTACKS page. Each %s burns up one rune." % mv]
	var hd: Dictionary = it.get("hold", {})
	if int(hd.get("n", 0)) > 0:
		out.append("Holds: %s x%d." % [str(Words.word(str(hd["w"]))["name"]).to_upper(), int(hd["n"])])
	else:
		out.append("Holds no word.")
	return out


## THE DROP (loot.gd on_kill, THE WARPED WORDSMITH): one kill in five, one of the three, his class's own half the time; laid where
## he fell as a unique is. The ring, or null.
static func drop(lt, at: Vector2):
	if not ON or randf() >= float(TUNE["drop"]):
		return null
	var it := make_piece(pick_ring(lt.cls), lt.power())
	lt._drop("gear", lt._scatter(at), it["icon"], {"item": it})
	lt.sfx.play("rare", linear_to_db(0.9))
	return it


## Which ring: half the time his class's own attribute's (a class of two, either of its two), else any of the three.
static func pick_ring(cls: String) -> String:
	var C: Dictionary = Words.data()["classes"].get(cls, {})
	var own: Array = []
	if C.get("two") != null:
		own = C["two"]
	elif C.has("primary"):
		own = [C["primary"]]
	if not own.is_empty() and randf() < float(TUNE["own"]):
		var a: String = own.pick_random()
		for id in ORDER:
			if RINGS[id]["attr"] == a:
				return id
	return ORDER.pick_random()


static func is_ring(it) -> bool:
	return it is Dictionary and RINGS.has(str(it.get("unique", "")))


# =====================================================================================================================
# THE STACK

## The hold ring he wears that the hold goes to: the first of his two that holds a word, else the first; null if none.
func worn():
	if loot == null:
		return null
	var first = null
	for s in ["ring1", "ring2"]:
		var it = loot.gear.get(s)
		if is_ring(it):
			if int(it.get("hold", {}).get("n", 0)) > 0:
				return it
			if first == null:
				first = it
	return first


## Whether a press of the hold is the ring's: the switch on, a hold ring worn with a word in it, the hold open.
func armed() -> bool:
	if not ON or h == null:
		return false
	var it = worn()
	return it != null and int(it["hold"]["n"]) > 0 and h.move_open(1)


## The move a ring makes.
static func move_of(it) -> Dictionary:
	return MOVES[RINGS[str(it["unique"])]["move"]]


## Why word `w` cannot go into ring `it`, or "".
func load_problem(it, w: String) -> String:
	if it == null:
		return "No ring"
	if w == "" or int(loot.words.get(w, 0)) <= 0:
		return "You have no spare rune of this kind"
	if DoorWords.is_door(w):
		return DoorWords.only()
	var hd: Dictionary = it["hold"]
	if str(hd["w"]) == w and int(hd["n"]) >= int(TUNE["most"]):
		return "The ring is full"
	return ""


## `n` of word `w` into ring `it` (as many as he holds, to the most a ring takes); a different word already in it goes back to his
## words first. What it says.
func load_word(it, w: String, n := 1) -> String:
	var why := load_problem(it, w)
	if why != "":
		return why
	var hd: Dictionary = it["hold"]
	var back := ""
	if str(hd["w"]) != w and int(hd["n"]) > 0:
		back = "%s x%d back to your words. " % [str(Words.word(str(hd["w"]))["name"]).to_upper(), int(hd["n"])]
		empty(it)
	hd["w"] = w
	var k := mini(n, mini(int(loot.words[w]), int(TUNE["most"]) - int(hd["n"])))
	hd["n"] = int(hd["n"]) + k
	loot.words[w] = int(loot.words[w]) - k
	it["does"] = does_lines(it)
	told.append({"what": "load", "w": w, "n": k})
	return "%s%s x%d in the ring" % [back, str(Words.word(w)["name"]).to_upper(), int(hd["n"])]


## Every word in ring `it` back to his words. How many.
func empty(it) -> int:
	if it == null:
		return 0
	var hd: Dictionary = it["hold"]
	var n := int(hd["n"])
	if n > 0:
		loot.words[str(hd["w"])] = int(loot.words.get(str(hd["w"]), 0)) + n
	hd["w"] = ""
	hd["n"] = 0
	it["does"] = does_lines(it)
	return n


## (loot.gd sell) A ring sold gives its words back first.
static func on_sold(lt, it) -> void:
	if not ON or not is_ring(it):
		return
	var hd: Dictionary = it["hold"]
	if int(hd["n"]) > 0:
		lt.words[str(hd["w"])] = int(lt.words.get(str(hd["w"]), 0)) + int(hd["n"])
		hd["w"] = ""
		hd["n"] = 0
		it["does"] = does_lines(it)


## How soon the ring's move is ready, 0 to 1 (the HUD's hold).
func ready_k() -> float:
	return 1.0 - clampf(wait / float(TUNE["wait"]), 0.0, 1.0)


# =====================================================================================================================
# THE HOLD (hero.gd _process, before his own moves are asked for)

## A step: the ring's moves and looks go on; a press of the hold, with a word in his ring, is the ring's move. Sets h.ring_lock while
## the press is the ring's, so that his own hold does not begin under it.
func step(dt: float) -> void:
	_clock += dt
	wait = maxf(0.0, wait - dt)
	for i in range(_later.size() - 1, -1, -1):
		_later[i]["t"] = float(_later[i]["t"]) - dt
		if float(_later[i]["t"]) <= 0.0:
			var fn: Callable = _later[i]["fn"]
			_later.remove_at(i)
			fn.call()
	_fly(dt)
	_looks(dt)
	var down: bool = (Input.is_action_pressed("whirl") or h.auto_whirl) and h.scene_pace <= 0.0 and h.shut_i != 1
	if not down:
		h.ring_lock = false
	elif not _was_down and armed() and h.alive:
		h.ring_lock = true
		h.auto_whirl = false
		if wait <= 0.0 and making.is_empty():
			use()
	_was_down = down


## THE RING'S MOVE BEGUN: aimed, the hero in the pose of his hold (the Warrior his landing's for the slam, his strike's else), the
## runes gathering; it lands after its wind-up (_land).
func use(at = null) -> void:
	var it = worn()
	if it == null or int(it["hold"]["n"]) <= 0:
		return
	var mv: Dictionary = move_of(it)
	var id: String = mv["id"]
	var target: Vector2 = at if at is Vector2 else _aim(float(mv["range"]) if float(mv["range"]) > 0.0 else 3.0)
	if id == "runestorm" and target.distance_to(h.world) > float(mv["range"]):
		target = h.world + (target - h.world).normalized() * float(mv["range"])
	var to: Vector2 = target - h.world
	if to.length() > 0.01:
		h._turn(to.normalized())
	var wind: float = float(mv["windup"])
	wait = float(TUNE["wait"])
	making = {"move": id, "w": str(it["hold"]["w"]), "at": target, "t": 0.0, "wind": wind, "ring": it}
	h.sfx.voice(h.cls, "attack")
	h.sfx.play("rune_write", linear_to_db(0.8))
	if h.kit == null:
		h._start(LAND_LIST if id == "runicslam" else BakedHero.ATTACK, "ring")
	else:
		h.kit._face(target)
		h.kit.attack = {"skill": 1, "age": 0.0, "wind": wind, "t": wind + float(mv["follow"]), "second": false, "pace": 1.0}
		h.kit._anim_t = 0.0
	var col: Color = _word_col(making["w"])
	if id == "runicslam":
		circles.append({"x": h.world.x, "y": h.world.y, "r": float(mv["radius"]) * 0.55, "t": 0.0, "dur": wind, "mode": "write", "col": col, "n": 12, "spin": 1.6, "follow": true})
	elif id == "runestorm":
		circles.append({"x": target.x, "y": target.y, "r": float(mv["radius"]), "t": 0.0, "dur": wind + float(mv["every"]) * int(mv["runes"]) + float(mv["fall"]), "mode": "write", "col": col, "n": 14, "spin": 0.5})
	else:
		circles.append({"x": h.world.x, "y": h.world.y, "r": 0.9, "t": 0.0, "dur": wind, "mode": "write", "col": col, "n": 6, "spin": 3.0, "follow": true})
	told.append({"what": "begin", "move": id, "w": making["w"]})
	_after(wind, _land)


## THE WORD BURNED, THE BLOW MADE: one word out of the ring; then the move's own blow, the word on it in front and behind.
func _land() -> void:
	if making.is_empty():
		return
	var m := making
	making = {}
	# (broken off by a dodge, or fallen: nothing is burned)
	if not h.alive or (h.kit == null and h._act == "lunge"):
		_end_pose()
		return
	var it = m["ring"]
	var hd: Dictionary = it["hold"]
	if int(hd["n"]) <= 0 or str(hd["w"]) != str(m["w"]):
		_end_pose()
		return
	hd["n"] = int(hd["n"]) - 1
	if int(hd["n"]) <= 0:
		hd["w"] = ""
	it["does"] = does_lines(it)
	uses += 1
	var w: String = m["w"]
	var mv: Dictionary = MOVES[m["move"]]
	var id: String = m["move"]
	told.append({"what": "burn", "move": id, "w": w, "left": int(hd["n"])})
	_say_word(w, h.world)
	match id:
		"runicslam":
			_slam(w, mv)
		"runeblast":
			_shoot(w, mv, m["at"])
		"runestorm":
			_storm(w, mv, m["at"])
	_after(float(mv["follow"]), _end_pose)


func _end_pose() -> void:
	if h.kit == null and h._act == "ring":
		h._end_act()


## The blow of move `id` with word `w` on it (loadout.gd hold_ring for that moment): `fn` makes it.
func with_word(id: String, w: String, fn: Callable):
	var R: Dictionary = {}
	for rid in ORDER:
		if RINGS[rid]["move"] == id:
			R = RINGS[rid]
	h.loadout.hold_ring = {"id": id, "attr": R["attr"], "w": w, "boost": float(TUNE["boost"])}
	h.loadout._hold_ring_r = null
	var out = fn.call()
	h.loadout.hold_ring = null
	h.loadout._hold_ring_r = null
	return out


## RUNIC SLAM: the rune stamped into the ground round him: every enemy within its reach struck, the word's ground left.
func _slam(w: String, mv: Dictionary) -> void:
	var at: Vector2 = h.world
	var rad: float = float(mv["radius"])
	var n: int = with_word("runicslam", w, func(): return h._blast(1, at, rad, 1.0, "land", true, -2.0))
	told.append({"what": "slam", "w": w, "hits": n, "at": at})
	h.sfx.play("rune_drive", linear_to_db(1.0))
	h.sfx.play("slam", linear_to_db(0.9))
	var col := _word_col(w)
	circles.append({"x": at.x, "y": at.y, "r": rad, "t": 0.0, "dur": 0.7, "mode": "flare", "col": col, "n": 16, "spin": 0.0})
	circles.append({"x": at.x, "y": at.y, "r": rad * 0.6, "t": 0.0, "dur": 0.5, "mode": "flare", "col": col, "n": 10, "spin": 0.0})
	if _f() != null:
		_fx.kick(7.0)
		_fx.hold(0.1)
		_fx.glow(at.x, at.y, rad + 1.0, 0.6)
		_fx.ring(at.x, at.y, rad, 0.45, PackedColorArray([CYAN[4], CYAN[2], col]), false, {"heavy": true, "jag": true})
		_fx.ring(at.x, at.y, rad * 0.7, 0.35, PackedColorArray([col, CYAN[1]]), false, {"delay": 0.06, "jag": true})
		_fx.flash(at.x, at.y, 6.0, 2.4, 0.18, PackedColorArray([CYAN[4], CYAN[3], col]))
		_fx.spray(at.x, at.y, 26, PackedColorArray([CYAN[3], CYAN[2], col, CYAN[4]]), 6.0, 90.0)
		_fx.streaks(at.x, at.y, 22, PackedColorArray([CYAN[4], col]), 9.0, 5.0, {"r": rad * 0.5, "life": 0.3})


## RUNE BLAST: the rune fired toward where he aims; it flies on through all it meets (_fly), and bursts at its end.
func _shoot(w: String, mv: Dictionary, at: Vector2) -> void:
	var way: Vector2 = at - h.world
	way = way.normalized() if way.length() > 0.01 else h.face
	var from: Vector2 = h.world + way * 0.6
	bolts.append({"at": from, "v": way * float(mv["speed"]), "left": float(mv["range"]), "hit": [], "w": w, "age": 0.0, "trail": [], "g": randi() % GLYPHS.size()})
	told.append({"what": "shoot", "w": w, "from": from, "way": way})
	h.sfx.play("wave", linear_to_db(0.9))
	h.sfx.play("rune", linear_to_db(0.8))
	if _f() != null:
		_fx.streaks(from.x, from.y, 14, PackedColorArray([CYAN[4], CYAN[2], _word_col(w)]), 10.0, 6.0, {"dx": way.x, "dy": way.y, "spread": 0.35})
		_fx.kick(3.0)


func _fly(dt: float) -> void:
	for b in bolts.duplicate():
		var mv: Dictionary = MOVES["runeblast"]
		var step: Vector2 = b["v"] * dt
		var go := minf(step.length(), float(b["left"]))
		var was: Vector2 = b["at"]
		b["age"] = float(b["age"]) + dt
		var ended := false
		var n := maxi(1, ceili(go / 0.25))
		for k in n:
			var p: Vector2 = was + step.normalized() * go * float(k + 1) / float(n)
			if h.map != null and (not h.map.walkable(floori(p.x), floori(p.y)) or h.map.in_wall(p.x, p.y)):
				ended = true
				break
			b["at"] = p
			if h.monsters != null:
				for m in h.monsters.list:
					if not is_instance_valid(m) or m.dead or m.state == "rise" or (b["hit"] as Array).has(m) or h.monsters.shut_in(m):
						continue
					if m.world.distance_to(p) <= float(mv["radius"]) + m.r:
						(b["hit"] as Array).append(m)
						var quiet: bool = (b["hit"] as Array).size() > 3
						with_word("runeblast", b["w"], func(): h.hit_monster(m, 1, 1.0, quiet))
						if _f() != null:
							_fx.flash(m.world.x, m.world.y, 10.0, 1.0, 0.12, PackedColorArray([CYAN[4], _word_col(b["w"])]))
		b["left"] = float(b["left"]) - go
		(b["trail"] as Array).push_front(b["at"])
		if (b["trail"] as Array).size() > 9:
			(b["trail"] as Array).pop_back()
		if _f() != null and randf() < 0.8:
			_fx.mote(b["at"].x, b["at"].y, PackedColorArray([CYAN[3], _word_col(b["w"])]))
		if ended or float(b["left"]) <= 0.0:
			bolts.erase(b)
			_burst(b)


## Where the blast's rune ends: it bursts, the word's ground left there.
func _burst(b: Dictionary) -> void:
	var mv: Dictionary = MOVES["runeblast"]
	var at: Vector2 = b["at"]
	var rad: float = float(mv["burstR"])
	var frac: float = float(mv["burst"]) / float(mv["dmg"])
	if not (b["hit"] as Array).is_empty():
		with_word("runeblast", b["w"], func(): h._landed_on(1))
	var n: int = with_word("runeblast", b["w"], func(): return h._blast(1, at, rad, frac, "blast", true, -2.0))
	told.append({"what": "burst", "w": b["w"], "hits": n, "line": (b["hit"] as Array).size(), "at": at})
	h.sfx.play("explode", linear_to_db(0.9))
	var col := _word_col(b["w"])
	circles.append({"x": at.x, "y": at.y, "r": rad, "t": 0.0, "dur": 0.55, "mode": "flare", "col": col, "n": 12, "spin": 0.0})
	if _f() != null:
		_fx.kick(5.0)
		_fx.hold(0.08)
		_fx.glow(at.x, at.y, rad + 0.8, 0.5)
		_fx.flash(at.x, at.y, 8.0, 2.0, 0.16, PackedColorArray([CYAN[4], col]))
		_fx.ring(at.x, at.y, rad, 0.4, PackedColorArray([CYAN[4], CYAN[2], col]), false, {"jag": true})
		_fx.spray(at.x, at.y, 20, PackedColorArray([CYAN[3], col, CYAN[4]]), 6.0, 70.0)


## RUNE STORM: the circle written where he aims; the runes fall on it one after another, then the last and biggest in its middle.
func _storm(w: String, mv: Dictionary, at: Vector2) -> void:
	var n: int = int(mv["runes"])
	var every: float = float(mv["every"])
	var fall: float = float(mv["fall"])
	told.append({"what": "storm", "w": w, "at": at})
	h.sfx.play("thunder", linear_to_db(0.7))
	for k in n + 1:
		var last: bool = k == n
		var p: Vector2 = at if last else _open_near(at, float(mv["radius"]))
		var when: float = every * k + (every if last else 0.0)
		var g := randi() % GLYPHS.size()
		falls.append({"x": p.x, "y": p.y, "z": 150.0, "t": -when, "dur": fall, "g": g, "col": _word_col(w), "big": last})
		_after(when + fall, _rune_down.bind(w, p, last))


func _rune_down(w: String, p: Vector2, last: bool) -> void:
	var mv: Dictionary = MOVES["runestorm"]
	var rad: float = float(mv["lastR"]) if last else float(mv["runeR"])
	var frac: float = 1.0 if last else float(mv["runeDmg"]) / float(mv["dmg"])
	var n: int = with_word("runestorm", w, func(): return h._blast(1, p, rad, frac, "land" if last else "blast", last, -4.0 if last else -8.0))
	told.append({"what": "rune", "w": w, "hits": n, "last": last, "at": p})
	h.sfx.play("rune_drive" if last else "zap", linear_to_db(0.9 if last else 0.5))
	var col := _word_col(w)
	circles.append({"x": p.x, "y": p.y, "r": rad, "t": 0.0, "dur": 0.6 if last else 0.35, "mode": "flare", "col": col, "n": 14 if last else 6, "spin": 0.0})
	if _f() != null:
		_fx.kick(6.0 if last else 2.0)
		if last:
			_fx.hold(0.1)
		_fx.glow(p.x, p.y, rad + 0.6, 0.4)
		_fx.flash(p.x, p.y, 6.0, rad, 0.14, PackedColorArray([CYAN[4], col]))
		_fx.spray(p.x, p.y, 18 if last else 8, PackedColorArray([CYAN[3], col, CYAN[4]]), 5.0, 80.0)
		if last:
			_fx.ring(p.x, p.y, rad, 0.45, PackedColorArray([CYAN[4], CYAN[2], col]), false, {"heavy": true, "jag": true})


## The word burned, its name rising in its colour over the blow: the brightest thing on the screen for that moment.
func _say_word(w: String, at: Vector2) -> void:
	if _f() != null:
		_fx.float_text(at.x, at.y, str(Words.word(w)["name"]).to_upper(), _word_col(w).lightened(0.15), true, 34.0)


## Where he aims the ring's move: on a phone where the aim help or his thumb puts it; with a mouse pressed, the pointer; else the
## nearest enemy in reach; else before him.
var aim_at = null
func _aim(reach: float) -> Vector2:
	if aim_at is Vector2:
		return aim_at
	if h.touch_aim.has(1):
		return h.touch_aim[1]
	if h.touch_aim.has(0):
		return h.touch_aim[0]
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
		return Iso.to_world(h.get_global_mouse_position())
	if h.monsters != null:
		var m = h.monsters.nearest(h.world, reach)
		if m != null:
			return m.world
	return h.world + h.face * minf(reach, 4.0)


func _open_near(at: Vector2, r: float) -> Vector2:
	for k in 12:
		var p := at + Vector2.from_angle(randf() * TAU) * sqrt(randf()) * r
		if h.map == null or (h.map.walkable(floori(p.x), floori(p.y)) and not h.map.in_wall(p.x, p.y)):
			return p
	return at


func _after(t: float, fn: Callable) -> void:
	_later.append({"t": t, "fn": fn})


func _word_col(w: String) -> Color:
	if loot != null and loot._words.get("color", {}).has(w):
		return Color(loot._words["color"][w])
	return CYAN[2]


# =====================================================================================================================
# THE LOOKS: drawn in the game's pixels over the floor, in the friend's cyan, the word's colour in their heart

func _f():
	var f = h.fx if h != null else null
	if f == null or not is_instance_valid(f):
		_fx = null
		return null
	if f != _fx:
		_fx = f
		_layer = _Layer.new()
		_layer.o = self
		_layer.z_index = 41
		f.add_child(_layer)
	return _fx


func _looks(dt: float) -> void:
	for c in circles:
		c["t"] = float(c["t"]) + dt
		if c.get("follow", false):
			c["x"] = h.world.x
			c["y"] = h.world.y
	circles = circles.filter(func(c): return float(c["t"]) < float(c["dur"]))
	for f in falls:
		f["t"] = float(f["t"]) + dt
	falls = falls.filter(func(f): return float(f["t"]) < float(f["dur"]))
	if _f() != null and _layer != null:
		_layer.queue_redraw()


class _Layer extends Node2D:
	var o

	func _draw() -> void:
		o._paint(self)


func _sx(x: float, y: float) -> Vector2:
	return Vector2(_fx.gx(x, y), _fx.gy(x, y)) if _fx != null else Iso.to_screen(x, y) / 2.0


## A rune `g` at `p` (its foot's middle), `s` game pixels a stroke, in `col`, its seam of ink under and right of it.
func _glyph(c: CanvasItem, g: int, p: Vector2, s: float, col: Color, ink := true) -> void:
	var rows: Array = GLYPHS[g % GLYPHS.size()]
	var x0: float = roundf(p.x - 2.5 * s)
	var y0: float = roundf(p.y - 7.0 * s)
	if ink:
		for yy in rows.size():
			for xx in 5:
				if (rows[yy] as String)[xx] == "#":
					c.draw_rect(Rect2(x0 + xx * s + s * 0.5, y0 + yy * s + s * 0.5, s, s), Color(INK, col.a * 0.7))
	for yy in rows.size():
		for xx in 5:
			if (rows[yy] as String)[xx] == "#":
				c.draw_rect(Rect2(x0 + xx * s, y0 + yy * s, s, s), col)


func _paint(c: CanvasItem) -> void:
	# (in game pixels, each one two of the place's, as fx.gd draws: _paint_text)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	# THE CIRCLES: runes round an ellipse of the floor, broken strokes between them, a ring of ticks inside
	for ci in circles:
		var k: float = float(ci["t"]) / maxf(0.01, float(ci["dur"]))
		var mode: String = ci["mode"]
		var mid: Vector2 = _sx(ci["x"], ci["y"])
		var r: float = float(ci["r"])
		var n: int = ci["n"]
		var col: Color = ci["col"]
		var alpha := 1.0
		var grow := 1.0
		var shown := n
		var tone: Color = CYAN[2]
		if mode == "write":
			shown = clampi(ceili(k * n * 1.15), 1, n)
			alpha = 0.55 + 0.45 * k
			tone = CYAN[2] if fmod(_clock * 12.0, 2.0) < 1.0 else CYAN[3]
		elif mode == "flare":
			grow = 1.0 + 0.22 * k
			alpha = 1.0 - k * k
			tone = CYAN[4].lerp(CYAN[2], minf(1.0, k * 2.0))
		var rx := r * 16.0 * grow
		var ry := r * 8.0 * grow
		var spin: float = float(ci["spin"]) * float(ci["t"])
		var seed := int(ci["x"] * 13.0 + ci["y"] * 7.0)
		# (the broken strokes between the runes)
		var steps := maxi(24, int(rx * 0.9))
		for j in steps:
			var a := float(j) / steps * TAU + spin
			var slot := int(floorf(float(j) / steps * n))
			if slot >= shown:
				continue
			if (j + seed) % 5 == 0:
				continue
			var q := mid + Vector2(cos(a) * rx, sin(a) * ry)
			c.draw_rect(Rect2(roundf(q.x), roundf(q.y), 1, 1), Color(tone, alpha))
		# (the ticks inside, toward the middle, in the word's colour)
		for j in n * 2:
			if int(j * 0.5) >= shown:
				continue
			var a := float(j) / (n * 2) * TAU - spin * 0.6
			var q := mid + Vector2(cos(a) * rx * 0.62, sin(a) * ry * 0.62)
			var q2 := mid + Vector2(cos(a) * rx * 0.5, sin(a) * ry * 0.5)
			c.draw_line(q.round(), q2.round(), Color(col, alpha * 0.9), 1.0)
		# (the runes, upright, round the ring: white at their heart as it flares, cyan, then the word's colour as it fades)
		for i in shown:
			var a := float(i) / n * TAU + spin + 0.5 / n * TAU
			var q := mid + Vector2(cos(a) * rx, sin(a) * ry)
			var gc: Color = tone if mode != "flare" or k < 0.5 else CYAN[2].lerp(col, (k - 0.5) * 2.0)
			_glyph(c, (i + seed) % GLYPHS.size(), q + Vector2(0, 3), 1.0, Color(gc, alpha))
	# THE FALLING RUNES: big, out of the air, a streak above, their mark on the floor where they will land
	for f in falls:
		if float(f["t"]) < 0.0:
			continue
		var k: float = float(f["t"]) / float(f["dur"])
		var p: Vector2 = _sx(f["x"], f["y"])
		var z: float = float(f["z"]) * (1.0 - k * k)
		var s := 2.0 if f["big"] else 1.0
		# (its mark: a small ring of strokes, closing as it comes)
		var mr := (1.0 - k) * 10.0 * s + 4.0 * s
		for j in 12:
			var a := float(j) / 12.0 * TAU + k * 3.0
			c.draw_rect(Rect2(roundf(p.x + cos(a) * mr), roundf(p.y + sin(a) * mr * 0.5), 1, 1), Color(CYAN[2], 0.4 + 0.6 * k))
		# (the streak it leaves in the air)
		for j in 10:
			var yy := p.y - z - 7.0 * s - j * 4.0
			c.draw_rect(Rect2(roundf(p.x) - (1 if j < 4 else 0), roundf(yy), 2 if j < 4 else 1, 3), Color(CYAN[3] if j < 3 else CYAN[1], (1.0 - j / 10.0) * 0.8))
		_glyph(c, f["g"], p + Vector2(0, -z), s, Color(CYAN[4] if k > 0.75 else CYAN[3], 1.0))
		_glyph(c, f["g"], p + Vector2(s, -z + s), s, Color(f["col"], 0.55), false)
	# THE BLAST'S RUNES IN FLIGHT: a streak in the word's colour behind it, thick at its head and thinning back along the way it came,
	# a cyan heart down its middle; round its head a glow, and in it the rune itself, big and cyan, turning as it flies
	for b in bolts:
		var col: Color = _word_col(b["w"])
		var lift := Vector2(0, -10)
		var pts: Array = []
		for q in b["trail"]:
			pts.append(_sx(q.x, q.y) + lift)
		var head: Vector2 = _sx(b["at"].x, b["at"].y) + lift
		if pts.is_empty() or (pts[0] as Vector2).distance_to(head) > 0.5:
			pts.push_front(head)
		var last := maxi(1, pts.size() - 1)
		for j in pts.size() - 1:
			var k := float(j) / float(last)
			var wd := lerpf(7.0, 1.0, k)
			var p0: Vector2 = (pts[j] as Vector2).round()
			var p1: Vector2 = (pts[j + 1] as Vector2).round()
			c.draw_line(p0 + Vector2(1, 1), p1 + Vector2(1, 1), Color(INK, 0.45 * (1.0 - k)), wd + 1.0)
			c.draw_line(p0, p1, Color(col, 0.95 * (1.0 - k * 0.75)), wd)
			c.draw_line(p0, p1, Color(CYAN[3], 0.9 * (1.0 - k)), maxf(1.0, roundf(wd * 0.35)))
		# (sparks shed from the streak, in the word's colour)
		for j in 6:
			var t := fmod(float(b["age"]) * 9.0 + j * 0.37, 1.0)
			var at: Vector2 = head.lerp(pts[mini(pts.size() - 1, 2)], t) + Vector2(sin(j * 2.3 + float(b["age"]) * 30.0) * 5.0, cos(j * 1.7) * 3.0 + t * 4.0)
			c.draw_rect(Rect2(roundf(at.x), roundf(at.y), 1, 1), Color(col if j % 2 == 0 else CYAN[4], 1.0 - t))
		c.draw_circle(head, 11.0, Color(col, 0.22))
		c.draw_circle(head, 7.0, Color(CYAN[2], 0.35))
		var g := int(b["g"]) + int(float(b["age"]) * 12.0)
		_glyph(c, g, head + Vector2(0, 7), 2.0, CYAN[3])
		_glyph(c, g, head + Vector2(0, 6), 2.0, Color(CYAN[4], 0.6), false)
		c.draw_rect(Rect2(roundf(head.x) - 1, roundf(head.y) - 1, 2, 2), Color.WHITE)


# =====================================================================================================================
# THE RINGS' PICTURES (32 x 32 picture pixels, as the uniques' pictures are: the piece lit from the upper left, three tones to a
# material, a seam of ink round it and the uniques' orange round that)

const ORANGE := Color("#ff8a3a")


static func icon(id: String) -> Image:
	var img := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	var band: Array
	match id:
		"anvilsignet":
			band = [Color("#1e1a34"), Color("#3a3658"), Color("#6a6690"), Color("#a6a2c8"), Color("#d8d4ee")]
		"arrowsignet":
			band = [Color("#22323e"), Color("#4a6878"), Color("#86a6b8"), Color("#c8dce8"), Color("#ffffff")]
		_:
			band = [Color("#4a2408"), Color("#8a4e14"), Color("#d0902c"), Color("#f6cc5c"), Color("#fff4c0")]
	# THE BAND: an ellipse seen from a little above, its far side thinner, lit from the upper left
	var cx := 15.5
	var cy := 22.0
	for y in 32:
		for x in 32:
			var dx := (x - cx) / 10.0
			var dy := (y - cy) / 7.0
			var d := sqrt(dx * dx + dy * dy)
			var din := sqrt(pow((x - cx) / 5.6, 2.0) + pow((y - cy - 0.6) / 3.2, 2.0))
			if d <= 1.0 and din >= 1.0:
				# (the tube's face: up and left lit, down and right dark; the inner edge in shadow)
				var lit := -(dx * 0.55 + dy * 0.85)
				if din < 1.25:
					lit -= 0.55
				var tone := 2
				if lit > 0.55:
					tone = 4
				elif lit > 0.2:
					tone = 3
				elif lit < -0.45:
					tone = 0
				elif lit < -0.1:
					tone = 1
				img.set_pixel(x, y, band[tone])
	# THE BEZEL
	match id:
		"anvilsignet":
			_anvil(img)
		"arrowsignet":
			_arrowhead(img)
		_:
			_storm_icon(img)
	# THE SEAM AND THE UNIQUES' ORANGE ROUND IT
	var art := img.duplicate()
	var seam := {}
	for y in 32:
		for x in 32:
			if art.get_pixel(x, y).a > 0.0:
				continue
			for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var q: Vector2i = Vector2i(x, y) + o
				if q.x >= 0 and q.y >= 0 and q.x < 32 and q.y < 32 and art.get_pixel(q.x, q.y).a > 0.0:
					seam[Vector2i(x, y)] = true
					break
	for p in seam:
		img.set_pixelv(p, INK)
	# (the orange round the outside only: what shows through the band's hole is left clear, not ringed)
	var outside := {}
	var todo: Array = []
	for k in 32:
		for e in [Vector2i(k, 0), Vector2i(k, 31), Vector2i(0, k), Vector2i(31, k)]:
			if art.get_pixelv(e).a <= 0.0 and not outside.has(e):
				outside[e] = true
				todo.append(e)
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var q: Vector2i = c + o
			if q.x >= 0 and q.y >= 0 and q.x < 32 and q.y < 32 and not outside.has(q) and art.get_pixelv(q).a <= 0.0:
				outside[q] = true
				todo.append(q)
	for y in 32:
		for x in 32:
			if img.get_pixel(x, y).a > 0.0 or not outside.has(Vector2i(x, y)):
				continue
			for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var q: Vector2i = Vector2i(x, y) + o
				if seam.has(q):
					img.set_pixel(x, y, ORANGE)
					break
	return img


static func _put(img: Image, x: int, y: int, c: Color) -> void:
	if x >= 0 and y >= 0 and x < 32 and y < 32:
		img.set_pixel(x, y, c)


## A rune of the set in the friend's cyan on a face, its heart white, its glow round it.
static func _rune(img: Image, g: int, x0: int, y0: int) -> void:
	var rows: Array = GLYPHS[g]
	for yy in rows.size():
		for xx in 5:
			if (rows[yy] as String)[xx] == "#":
				for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					var q: Vector2i = Vector2i(x0 + xx, y0 + yy) + o
					var r2 = (q.y - y0) >= 0 and (q.y - y0) < rows.size() and (q.x - x0) >= 0 and (q.x - x0) < 5 and (rows[q.y - y0] as String)[q.x - x0] == "#"
					if not r2:
						_put(img, q.x, q.y, CYAN[0])
	for yy in rows.size():
		for xx in 5:
			if (rows[yy] as String)[xx] == "#":
				_put(img, x0 + xx, y0 + yy, CYAN[3] if yy < 3 else CYAN[2])
	_put(img, x0 + 2, y0 + 2, CYAN[4])


## THE ANVIL SIGNET: a block of dark iron, an anvil's face, its horn to the left, its waist and its foot; a rune on its face.
static func _anvil(img: Image) -> void:
	var iron := [Color("#1a1630"), Color("#34304e"), Color("#56527a"), Color("#8682a8"), Color("#c2bede")]
	var rows := [
		[4, 26, 3], [3, 27, 4], [4, 27, 5], [6, 25, 6], [6, 25, 7], [6, 25, 8], [6, 25, 9], [6, 25, 10],
		[9, 22, 11], [10, 21, 12], [10, 21, 13], [8, 23, 14], [7, 24, 15],
	]
	for r in rows:
		var y: int = r[2]
		for x in range(r[0], r[1] + 1):
			var tone := 2
			if y == 3 or (y == 4 and x < 20):
				tone = 4
			elif y == 4 or x == r[0]:
				tone = 3
			elif x >= r[1] - 1 or y >= 14:
				tone = 1
			if y == 15:
				tone = 0
			_put(img, x, y, iron[tone])
	# (the horn, to the left, tapering)
	for x in range(0, 4):
		var t := 4 - x
		for y in range(4, 4 + mini(2, t)):
			_put(img, x + 1, y, iron[3] if y == 4 else iron[2])
	_rune(img, 4, 13, 5)


## THE ARROW SIGNET: an arrowhead of bright steel standing up out of the band, its edges catching the light; a rune down its blade.
static func _arrowhead(img: Image) -> void:
	var steel := [Color("#22323e"), Color("#4a6878"), Color("#86a6b8"), Color("#c8dce8"), Color("#ffffff")]
	for y in range(1, 17):
		var half := 0
		if y < 12:
			half = int((y - 1) * 0.75) + 1
		else:
			half = 2 + int(float(16 - y) / 3.0)
		for x in range(16 - half, 16 + half):
			var left := x < 16
			var tone := 3 if left else 1
			if x == 16 - half:
				tone = 4
			elif x == 16 + half - 1:
				tone = 0
			elif not left and x - 16 < 2:
				tone = 2
			_put(img, x, y, steel[tone])
	# (its barbs swept back over the band)
	for k in 4:
		_put(img, 8 + k, 10 + k, steel[3])
		_put(img, 23 - k, 10 + k, steel[1])
	_rune(img, 0, 13, 4)


## THE STORM SIGNET: three gold prongs holding a storm-dark stone, a rune of the storm lit in it.
static func _storm_icon(img: Image) -> void:
	var gold := [Color("#4a2408"), Color("#8a4e14"), Color("#d0902c"), Color("#f6cc5c"), Color("#fff4c0")]
	var stone := [Color("#1c1440"), Color("#34286e"), Color("#5444a8"), Color("#8a78e0")]
	# (the stone: cut with facets, broader at its girdle, coming to a point below)
	var shape := [[12, 19, 2], [10, 21, 3], [9, 22, 4], [8, 23, 5], [8, 23, 6], [8, 23, 7], [8, 23, 8], [8, 23, 9], [9, 22, 10], [10, 21, 11],
		[11, 20, 12], [12, 19, 13], [13, 18, 14]]
	for r in shape:
		var y: int = r[2]
		for x in range(r[0], r[1] + 1):
			var t := 2
			if y <= 4 and x < 17:
				t = 3
			elif x > 18 or y >= 11:
				t = 1
			if x == r[1] or y >= 13:
				t = 0
			_put(img, x, y, stone[t])
	# (the prongs: up the stone's sides and over its shoulders)
	for y in range(5, 15):
		_put(img, 7, y, gold[3])
		_put(img, 24, y, gold[1])
	for x in range(7, 11):
		_put(img, x, 4, gold[4])
	for x in range(21, 25):
		_put(img, x, 4, gold[2])
	for y in range(0, 3):
		_put(img, 15, y, gold[4] if y == 0 else gold[3])
		_put(img, 16, y, gold[2])
	_rune(img, 6, 13, 4)
