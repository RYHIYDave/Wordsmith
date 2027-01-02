## THE FIRST BURN, SHOWN AT THE ARMOURER (27 Dec 2026: “The crafting quest was very abrupt and wasn't very easy to follow”; 10 Dec 2026: “I don’t want to force the player to burn
## the word they get for completing the task, but I do want the game to show the player that you can burn a word onto an item.”). `--only=burntut` (check_burn_tut.gd).
##   HE ASKS FIRST (`ask`): the armourer, used with the mark over his head (loot.gd burn_tut_offered), says what burning is good for, on the talk's panel: SHOW ME or NOT NOW.
##     NOT NOW opens his shop; he asks again once another level is won, three times at the most (main.gd talk_said "burn_no", the player's).
##   SHOW ME: a plain weapon and a rune are handed over, once a save (loot.gd burn_rune), seen to fly into the backpack: the rune the damage word his hero got from the
##     wordsmith (`pick`), so that what is burned makes an attack of his hit harder. No rune of his own is needed, and none is touched. It goes on ONE THING AT A TIME, all dark but that thing (lesson_light.gd, as the potion's):
##     1 the backpack   2 the rune   3 the plain weapon   4 on the card, what can come of it, and NEXT   5 BURN RUNE and KEEP RUNE   6 what came of it, and DONE.
##   Nobody has to burn: KEEP RUNE is as good an end. What it shares with the other lessons: lesson.gd.
##   The gear screen is the game's own, its presses made by this (inventory.gd _press); the game is held all the while.
##   THE APP CLOSED IN THE MIDDLE: nothing is burned but on BURN RUNE, and then it is over; before that the armourer has his mark again and asks again (`burn_tut` "due": the weapon
##   and the rune are his already, no others are given).
extends "res://scripts/lesson.gd"

## (seconds: the rune's way into the weapon)
const GOES_IN := 0.75
## (main.gd talk_said: whoever plays has had it, shown or skipped. A key of its own: "burned", the lesson before this one, holds nobody back)
const DONE := "burnLesson"
const NO := "burn_no"
## (the damage words, and what each is called on gear)
const DAMAGE := {"power": "Physical Damage", "poison": "Poison Damage", "frost": "Frost Damage", "fire": "Fire Damage", "lightning": "Lightning Damage"}
## (his numbers, each called what it is)
const NAMES := {"speed": "Attacks per second", "crit": "Critical chance", "life": "Maximum life", "barrier": "Maximum barrier", "dodge": "Dodge chance",
	"cdr": "Cooldown recovery", "mana": "Maximum mana"}

var kept := false
## (the last step: the weapon as it was, his numbers with it before and after: [[name, before, after]])
var _was := {}
var _nums: Array = []
var _new: Array = []
var _burned := false
## (the plain weapon of this time: one of an older lesson may lie in the bag, a rune in it)
var _mine := {}


func _init() -> void:
	who = "armourer"
	no_key = NO
	seq = ["pack", "rune", "weapon", "next", "burn", "done"]


# --- he asks ---

## The rune he gives: the damage word this hero got from the wordsmith (loot.gd FIRST_WORDS), if it is still on an attack; else another damage word that is on one (an older
## save began with Power); none at all, the wordsmith's. The one given already, if it has been.
static func pick(loot, hero) -> String:
	if loot.burn_rune != "":
		return loot.burn_rune
	var first: String = loot.first_word()
	if attack(hero, first) >= 0:
		return first
	for side in [hero.loadout.front, hero.loadout.behind]:
		for i in 3:
			for w in side[i]:
				if w != null and DAMAGE.has(_plain(str(w))):
					return _plain(str(w))
	return first


## The attack that has the word `w` (a level 2 rune of it, too), one with the word in front before one with it behind; -1 none.
static func attack(hero, w: String) -> int:
	for side in [hero.loadout.front, hero.loadout.behind]:
		for i in 3:
			if (side[i] as Array).any(func(x): return x != null and _plain(str(x)) == w):
				return i
	return -1


static func _plain(w: String) -> String:
	return str(Words.parts_of(w)[0]) if Words.is_rank(w) else w


## The plain weapon he gave, its place in the bag; -1 not there (or something has been burned into it since).
static func weapon(loot) -> int:
	for i in loot.bag.size():
		if loot.bag[i] is Dictionary and loot.bag[i].get("tutor", false) and loot.bag[i].get("imbues", []).is_empty():
			return i
	return -1


## (loot.gd burn_tut_offered) Both were given, and one of them is no longer in his bag: there is nothing to show it with, and nothing is given twice.
static func spent(loot) -> bool:
	return loot.burn_rune != "" and (weapon(loot) < 0 or int(loot.words.get(loot.burn_rune, 0)) <= 0)


## (loot.gd burn_tut_offered) Whether NOT NOW still holds.
static func not_now(main_) -> bool:
	return refused(main_, NO)


## The armourer used, his mark over him: he asks.
func ask() -> void:
	var loot = main.loot
	var name_: String = _weapon_name()
	if weapon(loot) < 0 and loot.bag.size() >= loot.BAG:
		_talk(["Your bag is full. Sell a piece of gear first, then I can hand you a plain %s." % name_], ["OPEN SHOP"], func(_w): _shop())
		return
	word = pick(loot, main.hero)
	_look(loot.bag[weapon(loot)] if weapon(loot) >= 0 else _piece["it"])
	var why := ""
	if _at >= 0 and _more.has(true):
		why = " Your %s already has %s: a weapon imbued with %s %s %s hit even harder." % [_attack(), rune_name(), rune_name(), "makes" if not _more.has(false) else "can make", _attack()]
	_talk(["The energy in a rune is not only for attacks. Burn a rune into a weapon or a piece of armor, and the rune's energy imbues the gear for good.%s Take this %s rune and this plain %s to practice."
		% [why, rune_name(), name_]], ["SHOW ME", "NOT NOW"], func(what): start() if what == "SHOW ME" else later())


## What burning `word` into `it` would do for him: `_at` the attack that has the word (-1 none), `_more` for each modifier it can add, whether that attack's hit (his first's, if none
## has it) is harder with the weapon in his hand. Each tried at its least.
var _at := -1
var _more: Array = []
func _look(it: Dictionary) -> void:
	_at = attack(main.hero, word)
	_more = []
	var I = main._inv
	var i := maxi(0, _at)
	var plain: Array = _with(it, func(): return I.hit_range(i, true))
	for o in main.loot.burn_options(word, it):
		var with := it.duplicate(true)
		with["mods"] = with["mods"] + o["rolls"][0][1]
		var now: Array = _with(with, func(): return I.hit_range(i, true))
		_more.append(float(now[1]) > float(plain[1]) + 0.0001)


## The attack that has the word, by its plain name.
func _attack() -> String:
	return str(Words.skill(main.hero.loadout.id(maxi(0, _at)))["name"]).to_upper()


## (the weapon he will hand over, by its name: made once, so that what he names is what he gives)
var _piece := {}
func _weapon_name() -> String:
	var i := weapon(main.loot)
	if i >= 0:
		return str(main.loot.bag[i]["name"])
	if _piece.is_empty() or str(_piece.get("for", "")) != str(main.hero.cls):
		_piece = {"for": str(main.hero.cls), "it": main.loot.burn_tut_piece()}
	return str(_piece["it"].get("name", "weapon"))


func later() -> void:
	super()
	_shop()


func _shop() -> void:
	main._inv.open_shop("armourer")


## SHOW ME: the weapon and the rune handed over, and the first step.
func start() -> void:
	var loot = main.loot
	if weapon(loot) < 0:
		_weapon_name()
		loot.burn_tut_give(_piece["it"])
		_piece = {}
	loot.burn_tut = "due"
	_mine = loot.bag[weapon(loot)] if weapon(loot) >= 0 else {}
	if _mine.is_empty():
		loot.burn_tut_end()
		return
	word = pick(loot, main.hero)
	if loot.burn_rune == "":
		loot.burn_rune = word
		loot.words[word] = int(loot.words.get(word, 0)) + 1
	_look(_mine)
	kept = false
	_burned = false
	_lift = 0.0
	_hold()


# --- its steps ---

func _moves(dt: float) -> void:
	_lift = move_toward(_lift, _lift_to(), dt * 600.0)


func _goes_on() -> bool:
	if kept or _burned:
		return false
	if t >= GOES_IN:
		_burn()
	return true


func _back() -> String:
	return "keep" if what() == "burn" else super()


# (the rune and the weapon answer as the gear screen has them answer: in hand, chosen)
func _at_once(it: String) -> void:
	if it == "rune":
		main._inv._press("word", word)
	main.loot.sfx.play("click")


func _skipped() -> void:
	main.loot.burn_tut_end()


func _then(it: String) -> void:
	var I = main._inv
	match it:
		"pack":
			I.toggle()
			I._page = "gear"
			I._lex = false
			_go(2)
		"rune":
			_go(3)
		"weapon":
			I._press("bag", weapon(main.loot))
			_go(4)
		"next":
			_go(5)
		"burn", "keep":
			kept = it == "keep"
			if kept:
				I._press("no", null)
				I._word = ""
				main.loot.burn_tut_end()
				main.save_now()
			else:
				I._pending = {}
				I._word = ""
			_go(6)
		"done":
			_over()


## The rune goes into the weapon: burned as the gear screen burns, and his numbers with this weapon in his hand, before and after.
func _burn() -> void:
	var I = main._inv
	var loot = main.loot
	var i := weapon(loot)
	var it: Dictionary = loot.bag[i]
	_was = it.duplicate(true)
	var why: String = loot.burn(word, i)
	I._pending = {}
	I._word = ""
	I._result = {}
	if why != "":
		kept = true
	else:
		loot.burned = {}
		_burned = true
		_new = loot.lines_of(it["imbues"][-1])
		_nums = _numbers(_was, it)
	loot.burn_tut_end()
	main.save_now()
	t = 0.0
	_since = 0.0


## His numbers with `a` in his hand and with `b`: [[name, before, after]], at most two: the hit of the attack that has the word (his first, if none has it), by the attack's whole
## name, then what else differs; nothing does, what he now has of the word's damage. Never the same number twice: as many places as it takes, two at the most.
func _numbers(a: Dictionary, b: Dictionary) -> Array:
	var I = main._inv
	var L = main.hero.loadout
	var i := maxi(0, _at)
	var read := func() -> Dictionary:
		var d: Dictionary = I._lv_read()
		d["hit"] = I.hit_range(i, true)
		return d
	var was: Dictionary = _with(a, read)
	var now: Dictionary = _with(b, read)
	var out: Array = []
	for k in ["hit", "speed", "crit", "life", "barrier", "dodge", "cdr", "mana"]:
		if not was.has(k) or not now.has(k):
			continue
		if k == "hit":
			var fine := _places(was[k], now[k])
			if fine >= 0:
				out.append([Words.skill_name(L.id(i), L.fronts(i), L.behinds(i)) + ": damage per hit", I._lv_fmt(k, was[k], fine), I._lv_fmt(k, now[k], fine)])
		elif absf(float(now[k]) - float(was[k])) > 0.0001:
			var fine: bool = I._lv_fmt(k, was[k]) == I._lv_fmt(k, now[k])
			out.append([NAMES[k], I._lv_fmt(k, was[k], fine), I._lv_fmt(k, now[k], fine)])
	if out.is_empty():
		# (no attack of his has the word: what he now has of its damage)
		var key: String = {"power": "phys", "lightning": "light"}.get(word, word)
		var stats := func() -> Array: return ["_pct", "_min", "_max"].map(func(q): return float(main.hero.stats.get(key + q, 0.0)))
		var s0: Array = _with(a, stats)
		var s1: Array = _with(b, stats)
		if s1[0] != s0[0]:
			out.append([DAMAGE[word], _n(s0[0]) + "%", _n(s1[0]) + "%"])
		if s1[2] != s0[2]:
			out.append(["Added " + DAMAGE[word], "0" if s0[2] <= 0.0 else "%s-%s" % [_n(s0[1]), _n(s0[2])], "%s-%s" % [_n(s1[1]), _n(s1[2])]])
	return out.slice(0, 2)


## `read` with `it` in his hand for that moment (as loot.gd attr_preview tries an attribute).
func _with(it: Dictionary, read: Callable):
	var loot = main.loot
	var h = main.hero
	var keep := [h.life, h.barrier, h.mana, loot.gear["mainhand"], loot.gear["offhand"]]
	loot.gear["mainhand"] = it
	if not loot._fits_offhand(it, keep[4]):
		loot.gear["offhand"] = null
	loot.derive()
	var out = read.call()
	loot.gear["mainhand"] = keep[3]
	loot.gear["offhand"] = keep[4]
	loot.derive()
	h.life = keep[0]
	h.barrier = keep[1]
	h.mana = keep[2]
	return out


# --- where things are ---

func thing() -> Rect2:
	var I = main._inv
	match what():
		"pack":
			return main._hud._anew.pack_at()
		"rune":
			for c in I._pouch:
				if c["w"] == word:
					return _of(c["r"])
			return Rect2()
		"weapon":
			var r = I._cell_rect(weapon(main.loot))
			return _of(r) if r != null else Rect2()
	return super()


func parts() -> Array:
	return [["burn", _button("yes")], ["keep", _button("no")]] if what() == "burn" else []


func _button(action: String) -> Rect2:
	for b in main._inv._card_buttons:
		if b[1] == action:
			return _of(b[0])
	return Rect2()


func holes() -> Array:
	if what() == "next":
		var r: Rect2 = main._inv._bt_could
		return [_of(r).grow_individual(7.0, 4.0, 7.0, 0.0)] if r.has_area() else []
	return super()


func sides() -> Array:
	return {"pack": ["right", "under"], "rune": ["left", "over", "under"], "weapon": ["left", "over"], "next": ["over", "right"], "burn": ["under", "right"]}.get(what(), [])


func _by(side: String, lit: Rect2, room: Rect2) -> Array:
	if not what() in ["next", "burn"] or side == "right" or not main._inv._bt_card.has_area():
		return super(side, lit, room)
	# (over or under the whole card, on the game's half; else beside the lit lines or the buttons, over the dark of the other half)
	if not main._inv._tall():
		room.size.x = size.x / 2.0 - 16.0
	return [_of(main._inv._bt_card), 8.0, room]


## How much is kept free under the card (inventory_anew.gd card): the line stands under its buttons, where the screen is high enough for both under SKIP.
var _lift := 0.0
func under() -> float:
	return _lift


func _lift_to() -> float:
	if step != 5 or not main._inv._bt_card.has_area():
		return 0.0
	var need: float = (_sized(size.x / 2.0 - 16.0)["size"] as Vector2).y + 10.0
	return need if main._inv._bt_card.size.y + need + 24.0 + S.TALL + 12.0 <= size.y else 0.0


func _it() -> Dictionary:
	return main.loot.bag[weapon(main.loot)] if weapon(main.loot) >= 0 else {}


## What the weapon is, in one word: its own kind ("greatsword", "staff").
func _kind() -> String:
	return str(_it().get("kind", "weapon")).to_lower()


func line() -> String:
	match step:
		1:
			return "OPEN YOUR INVENTORY"
		2:
			return "TAP THE %s RUNE" % rune_name()
		3:
			return "NOW TAP THE %s" % str(_it().get("name", "weapon")).to_upper()
		4:
			return "THE %s RUNE ADDS %s" % [rune_name(), "ONE OF THESE MODIFIERS" if main.loot.burn_options(word, _it()).size() > 1 else "THIS MODIFIER"]
		5:
			return "BURN THE %s RUNE, OR KEEP THE RUNE FOR LATER" % rune_name()
	return ""


func tells() -> String:
	match step:
		2:
			return "The energy inside the rune will go into your %s." % (_kind() if _kind() in ["staff", "wand"] else "weapon")
		3:
			return "The %s will take in the energy of the %s rune." % [_kind(), rune_name()]
		4:
			return _gives()
		5:
			return "Burning imbues the %s with the rune's energy for good." % _kind()
	return ""


## What the modifiers do for his attacks, only what is so (_look).
func _gives() -> String:
	var all: bool = not _more.has(false)
	var each := "Each of these modifiers makes" if _more.size() > 1 else "This modifier makes"
	if word == "power":
		return each + " your attacks hit harder." if all else "Physical Damage makes every physical attack hit harder."
	if _at >= 0 and all:
		return "%s %s hit harder, because %s has %s." % [each, _attack(), _attack(), rune_name()]
	return "%s makes every attack with %s hit harder." % [DAMAGE.get(word, ""), rune_name()]


# --- what is seen ---

func _flies(at: Vector2, big: float, k: float) -> void:
	_thing(_it(), at - Vector2(28.0 * big * (1.0 - k), 0), big)
	S.stone(self, at + Vector2(28.0 * big * (1.0 - k), 0), word, 30.0 * big)


## The weapon large, the rune seen to go into it, its new line lit, his numbers before and after; or the rune he keeps.
func _end(_all: Rect2) -> void:
	var rows: Array = []
	var it := _mine
	var name_ := str(it.get("name", "")).to_upper()
	if kept:
		_headed(rows, rune_name() + " RUNE", main.loot.word_color(word))
		_wrapped(rows, "The %s rune stays in your bag, with all of the rune's energy inside." % rune_name(), S.TEXT)
		rows.append([])
		_wrapped(rows, "To imbue a weapon or armor later, tap a rune, then tap the gear.", S.TEXT)
	else:
		_headed(rows, name_, S.RARITY[int(it.get("rarity", 0))] if _burned else S.RARITY[0])
		if _burned:
			for q in _new:
				_wrapped(rows, "New modifier: " + str(q), S.CYAN, true)
			rows.append([])
			if not _nums.is_empty():
				_wrapped(rows, "WITH THE %s IN YOUR HAND" % name_, S.DIM)
			for q in _nums:
				_number(rows, q)
			rows.append([])
			_wrapped(rows, "The %s rune burned up. The rune's energy now lives in the %s." % [rune_name(), str(it.get("name", ""))], S.TEXT)
	var pic := func(f: Rect2) -> void:
		var large := f.size.x > 150.0
		if kept:
			S.stone(self, f.get_center(), word, 144.0 if large else 60.0)
			return
		_thing(it, f.get_center(), 3.0 if large else 2.0)
		if _burned:
			_comes(f)
			return
		# (the rune comes down into it)
		var k := smoothstep(0.0, 1.0, t / GOES_IN)
		S.stone(self, f.get_center() - Vector2(0, (f.size.x * 0.5 + 60.0) * (1.0 - k)), word, 60.0, Color(1, 1, 1, 1.0 if k < 0.9 else (1.0 - k) / 0.1))
	_panel(rows, S.RARITY[int(it.get("rarity", 0))] if not kept else S.RIM, pic, kept or _burned, 54.0 + 7.0 * S.HEAD + 9.0 + 7.0 * (S.CAP + 9.0) if not kept and not _burned else 0.0)
