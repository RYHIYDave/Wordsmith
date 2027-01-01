## SWIPE AND HOLD, EVERY HERO'S ONE BIG MOVE (docs/audit/2026-12-24/swipe-hold/HOW.md: how to give a hero his). His words, 13 Dec 2026: “It really
## needs to be something that you would manually aim and has some sort of a charge or channeling effect.”; 23 Dec 2026: “I'd like swipe and hold to be
## in for all characters as well.  With the swipe being a generic roll”.
##   THE SWITCH: SWIPE_HOLD_ALL, off; `--swipeholdall=1` on for a run (main.gd), a row of its own on the test page. On: a swipe is the plain roll (roll.gd),
##     a swipe kept down the hero's big move, and the pause panel's TRY row is gone. `--aimed=1` with `--swipehold=1`: the same moves, the TRY row kept.
##   A swipe kept down begins the move at once, the way swiped; THE THUMB KEPT DOWN AIMS IT: slid from where it came to rest, the aim turns that way
##     (past AIM_DEAD), and for a move that is put somewhere the further it is slid the further off it lies (AIM_FULL: as far as it goes). Lifted, a charge goes and
##     a channel stops. A controller: A held, the right stick aims, A let go. The keys: Space held, the mouse aims. ONE HAND: a swipe, then a tap. AUTO
##     AIM: it begins on the enemy locked onto.
##   WHOSE: one file to a hero, heroes/big/<key>.gd (key_of), found by its name: nothing is listed anywhere. What all of them share: aimed_move.gd.
extends RefCounted

static var SWIPE_HOLD_ALL := false
## (THE ROLL IS FREE, with it: roll.gd FREE)
const FreeWords := preload("res://scripts/free_roll_words.gd")
## (the big moves in place of the old swipe moves: SWIPE_HOLD_ALL sets it, main.gd)
static var ON := false

## How far the thumb must be slid from where it rested before the aim follows it, and how far puts a move at its furthest (game pixels).
const AIM_DEAD := 5.0
const AIM_FULL := 45.0
## A charge's three steps (seconds held), and how long it may be held before it lets go by itself. (His words of the Lunge's first
## film, 13 Dec 2026: “I think it charges too fast”; asked how long a full charge should take, “2.4 seconds (Recommended)”.)
const STEPS := [0.8, 1.6, 2.4]
const LONGEST := 4.0
const CYAN := Color("#7af8f0")


## THE HOLD AS THE HANDS GIVE IT (hero.gd `aim_hold`): begun this frame; still held; the way it aims on the floor; from what. How far off it aims, for a
## move that is put somewhere: in tiles where the hand says it so (the mouse, AUTO AIM), else as a share of the move's reach; less than 0, not said.
class Hold:
	var began := false
	var held := false
	var dir := Vector2(1, 0)
	var src := ""
	var tiles := -1.0
	var share := -1.0

	func start(d: Vector2, from: String, off := -1.0) -> void:
		began = true
		held = true
		src = from
		tiles = off
		share = -1.0
		if d.length() > 0.001:
			dir = d.normalized()

	func aim(d: Vector2, k := -1.0, off := -1.0) -> void:
		if d.length() > 0.001:
			dir = d.normalized()
		if off >= 0.0:
			tiles = off
		elif k >= 0.0:
			tiles = -1.0
			share = k

	func let_go() -> void:
		held = false

	func clear() -> void:
		began = false
		held = false
		src = ""


## The hero's name among the big moves: his class; the Warrior's by the weapon his tree gave him.
static func key_of(h) -> String:
	if h.cls == "warrior":
		return {"battleaxe": "warrior_axe", "warhammer": "warrior_hammer"}.get(h.weapon, "warrior")
	# (the Gladiator's by what he holds)
	if h.cls == "gladiator" and h.kit != null and h.kit.has_method("arms") and h.kit.arms() == "two":
		return "gladiator_two"
	return h.cls


static var _scripts := {}

## THE TINKERER'S SALVO MADE ANEW, her clockwork dragons (heroes/big/tinkerer_dragons.gd): off; `--tinkdragons=1` on for a run (main.gd). Only with her painted moves (painted_moves.gd ON).
static var TINK_DRAGONS := false


static func dragons() -> bool:
	return TINK_DRAGONS and load("res://scripts/painted_moves.gd").ON


static func script_of(key: String):
	if key == "tinkerer" and dragons():
		key = "tinkerer_dragons"
	# (THE HEROES FIRST: the battle axe's is the Axe Cyclone: first/axe_cyclone.gd)
	if key == "warrior_axe" and load("res://scripts/first/first.gd").ON:
		if not _scripts.has("first"):
			_scripts["first"] = load("res://scripts/first/axe_cyclone.gd")
		return _scripts["first"]
	if not _scripts.has(key):
		var p := "res://scripts/heroes/big/%s.gd" % key
		_scripts[key] = load(p) if ResourceLoader.exists(p) else null
	return _scripts[key]


## Whether a hero has a big move (else his swipe+hold makes his old swipe move).
static func has_move(h) -> bool:
	return ON and script_of(key_of(h)) != null


## His big move, `had` if it is still his (hero.gd, each frame); null where he has none.
static func of(h, had):
	var key := key_of(h)
	if had != null and had.key == key and ON:
		return had
	if had != null:
		had.stop()
		had.free_fx()
	if not has_move(h):
		return null
	var m = script_of(key).new(h)
	m.key = key
	m.make_fx()
	if h.kit != null:
		h.kit.limit_changed()
	return m


## How many of a charge's steps `held` seconds have reached (0 to 3).
static func step_of(held: float, steps: Array = STEPS) -> int:
	var n := 0
	for s in steps:
		if held >= float(s) - 0.0001:
			n += 1
	return n


## What a share of his TAP is, as a share of his swipe move's blow (every big move's damage is given "of his tap"; struck with the swipe move's slot, whose
## words and blow they keep, hero.gd hit_monster): his tap's own blow over his swipe move's own.
static func of_tap(h) -> float:
	return weight(h.loadout.id(0)) / maxf(0.0001, weight(h.loadout.id(2)))


## How hard a move of the slots is before its words: its share of the weapon's hit, and what makes every class's quick attack as hard a second (words.gd EVEN).
static func weight(id: String) -> float:
	const Words := preload("res://scripts/words.gd")
	return float(Words.skill(id).get("dmg", 1.0)) * (float(Words.EVEN[id]) if Words.EVEN_BASE and Words.EVEN.has(id) else 1.0)


## A move's table: its file's MOVE, and, where a file is made from another hero's (big/warlock.gd from big/demon.gd), its own MOVE_OWN over that.
static func table(script: Script) -> Dictionary:
	var out := {}
	while script != null:
		var c := script.get_script_constant_map()
		for name in ["MOVE_OWN", "MOVE"]:
			if c.has(name):
				out.merge(c[name])
		script = script.get_base_script()
	return out


## What a hero's move says of itself (aimed_move.gd DEF): its name, its word in the guide's lesson ("SWIPE + HOLD to LUNGE"), its picture on its button;
## "" for a hero with none.
static func says(h, what: String) -> String:
	if not has_move(h):
		return ""
	return str(table(script_of(key_of(h))).get(what, ""))


static func verb(h) -> String:
	var v := says(h, "verb")
	return v if v != "" else says(h, "name")


## His big move's wait shortened by `secs`.
static func sooner(h, secs: float) -> void:
	if h.kit == null:
		if h._lunge_cd > 0.0:
			h._lunge_cd = maxf(0.01, h._lunge_cd - secs)
	elif h.kit.charges[2] < 1 and not (h.big != null and h.big.active()):
		h.kit.cd[2] = maxf(0.01, h.kit.cd[2] - secs)


## THE SWIPE'S SLOT CALLED AFTER THE BIG MOVE (main.gd, with SWIPE_HOLD_ALL on, as the game starts and as a hero is made): its name, its card, its picture, its wait and its
## hardest hit, so that the button, the bag, the bench and the moment it opens all say what it is. `installed`: {the slot's move: his key}.
static var installed := {}


static func install() -> void:
	const Words := preload("res://scripts/words.gd")
	var W: Dictionary = Words.data()
	var of := {"chop": "warrior_axe", "charge": "warrior_hammer", "demonstep": "warlock"}
	for cls in W["classes"]:
		var mv: Array = W["classes"][cls].get("moves", [])
		if mv.size() == 3:
			of[mv[2]] = cls
	for id in of:
		# (the six new heroes' stand in their own table already: heroes/six.gd)
		if W["skills"].get(id, {}).get("kind", "") == "sixbig":
			continue
		if installed.has(id) or not W["skills"].has(id) or script_of(of[id]) == null:
			continue
		var M := table(script_of(of[id]))
		var tap: String = {"chop": "cleave", "charge": "smash", "demonstep": "rake"}.get(id, "")
		if tap == "":
			tap = W["classes"][of[id]]["moves"][0]
		W["skills"][id].merge({"name": str(M["name"]).capitalize(), "verb": M.get("verb", M["name"]), "desc": M.get("text", ""), "icon": M["icon"],
			"cooldown": M.get("cooldown", 15.0), "dmg": float(M.get("hit", 1.0)) * weight(tap) / (float(Words.EVEN[id]) if Words.EVEN_BASE and Words.EVEN.has(id) else 1.0)}, true)
		installed[id] = of[id]
