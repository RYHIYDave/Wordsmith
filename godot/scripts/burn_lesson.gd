## THE FIRST BURN, SHOWN AT THE ARMOURER (27 Dec 2026: “The crafting quest was very abrupt and wasn't very easy to follow”; 10 Dec 2026: “I don’t want to force the player to burn
## the word they get for completing the task, but I do want the game to show the player that you can burn a word onto an item.”). `--only=burntut` (check_burn_tut.gd).
##   HE ASKS FIRST (`ask`): the armourer, used with the mark over his head (loot.gd burn_tut_offered), says what burning is good for, on the talk's panel: SHOW ME or NOT NOW.
##     NOT NOW opens his shop; he asks again once another level is won, three times at the most (main.gd talk_said "burn_no", the player's).
##   SHOW ME: a plain weapon and a rune are handed over, once a save (loot.gd burn_rune), seen to fly into the backpack: the rune the damage word his hero got from the
##     wordsmith (`pick`), so that what is burned makes an attack of his hit harder. No rune of his own is needed, and none is touched. It goes on ONE THING AT A TIME, all dark but that thing (lesson_light.gd, as the potion's):
##     1 the backpack   2 the rune   3 the plain weapon   4 on the card, what can come of it, and NEXT   5 BURN RUNE and KEEP RUNE   6 what came of it, and DONE.
##   Each line stands on a small plate right beside its thing, with how far one is. What is touched answers first (ANSWER), then a breath (BREATH), then the next ring. A touch
##   anywhere else only makes the ring flare. SKIP, always in the same place, ends it. Nobody has to burn: KEEP RUNE is as good an end.
##   The gear screen is the game's own, its presses made by this (inventory.gd _press); the game is held all the while.
##   THE APP CLOSED IN THE MIDDLE: nothing is burned but on BURN RUNE, and then it is over; before that the armourer has his mark again and asks again (`burn_tut` "due": the weapon
##   and the rune are his already, no others are given).
extends Control

const S := preload("res://scripts/slate.gd")
const Light := preload("res://scripts/lesson_light.gd")
const Words := preload("res://scripts/words.gd")
const Iso := preload("res://scripts/iso.gd")
const Items := preload("res://scripts/items_anew.gd")

const STEPS := 6
## (between a plate's letters and the button on it, dots: the ring goes round that)
const GAP := 34.0
## (seconds: the weapon's flight to the backpack; what is touched answers; the breath between two steps; the rune's way into the weapon)
const FLIES := 0.8
const ANSWER := 0.38
const BREATH := 0.34
const GOES_IN := 0.75
## (main.gd talk_said: whoever plays has had it, shown or skipped. A key of its own: "burned", the lesson before this one, holds nobody back)
const DONE := "burnLesson"
## (the damage words, and what each is called on gear)
const DAMAGE := {"power": "Physical Damage", "poison": "Poison Damage", "frost": "Frost Damage", "fire": "Fire Damage", "lightning": "Lightning Damage"}
## (he asks so often, no oftener)
const ASKS := 3
## (his numbers, each called what it is)
const NAMES := {"speed": "Attacks per second", "crit": "Critical chance", "life": "Maximum life", "barrier": "Maximum barrier", "dodge": "Dodge chance",
	"cdr": "Cooldown recovery", "mana": "Maximum mana"}

var main
## 0 nothing; 1 to 6 the step; `phase`: "give" the weapon on its way, "in" the breath before it, "ask" it is waited for, "answer" it has been touched
var step := 0
var phase := ""
var t := 0.0
var ring_t := 0.0
## (for the pictures: its clocks stand)
var still := false
var word := ""
var kept := false
var _flare := 0.0
var _dark := 0.0
var _hit := ""
var _from := Vector2.ZERO
var _offered := ""
## (the last step: the weapon as it was, his numbers with it before and after: [[name, before, after]])
var _was := {}
var _nums: Array = []
var _new: Array = []
var _burned := false
## (the plain weapon of this time: one of an older lesson may lie in the bag, a rune in it)
var _mine := {}
var _since := 9.0
## (where the things are as last drawn, this screen's dots: for the presses and the checks)
var plate := Rect2()
var skip_r := Rect2()
var next_r := Rect2()
var done_r := Rect2()
var panel_r := Rect2()


func up() -> bool:
	return step > 0


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	process_priority = 1000
	visible = false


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


## (loot.gd burn_tut_offered) Both were given, and one of them is no longer in his bag: there is nothing to show it with, and nothing is given twice.
static func spent(loot) -> bool:
	return loot.burn_rune != "" and (weapon(loot) < 0 or int(loot.words.get(loot.burn_rune, 0)) <= 0)


## The plain weapon he gave, its place in the bag; -1 not there (or something has been burned into it since).
static func weapon(loot) -> int:
	for i in loot.bag.size():
		if loot.bag[i] is Dictionary and loot.bag[i].get("tutor", false) and loot.bag[i].get("imbues", []).is_empty():
			return i
	return -1


## (loot.gd burn_tut_offered) Whether NOT NOW still holds: said on this level, or three times.
static func not_now(main_) -> bool:
	var no: Array = main_.talk_said.get("burn_no", [])
	if no.is_empty():
		return false
	return int(no[0]) >= ASKS or (str(no[1]) == str(main_.run_seed) and int(main_.loot.cleared) <= int(no[2]))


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


func _talk(lines: Array, buttons: Array, then: Callable) -> void:
	var p = preload("res://scripts/talk_panel.gd").open(main, main.town, "armourer", lines, Callable())
	p.choices = buttons
	p.chosen = then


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
	var no: Array = main.talk_said.get("burn_no", [])
	main.talk_said["burn_no"] = [(int(no[0]) if not no.is_empty() else 0) + 1, str(main.run_seed), int(main.loot.cleared)]
	main.save_now()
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
	main.save_now()
	loot.sfx.play("rare")
	_offered = loot.offered
	loot.offered = ""
	kept = false
	_burned = false
	_lift = 0.0
	_from = _his_hand()
	get_tree().paused = true
	main._drop_held_clicks()
	if main._touch != null:
		main._touch.drop_all()
	if main._pad != null:
		main._pad._let_go(main.hero)
	main.hero.hands_off()
	main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	_dark = 0.0
	visible = true
	_go(1, "give")


func _his_hand() -> Vector2:
	var at = main._speech._where(main.town, "armourer") if main._speech != null else null
	var cam := get_viewport().get_camera_2d()
	if at == null or cam == null:
		return get_viewport_rect().size / 2.0 - position
	return Iso.to_screen(at.x, at.y) - Vector2(0, 50) - (cam.get_screen_center_position() - get_viewport_rect().size / 2.0) - position


# --- its steps ---

func _go(n: int, how := "in") -> void:
	step = n
	phase = how
	t = 0.0
	ring_t = 0.0
	_flare = 0.0
	_hit = ""


func _process(dt: float) -> void:
	if step == 0 or main == null:
		return
	dt = 0.0 if still else minf(dt / maxf(0.01, Engine.time_scale), 0.1)
	t += dt
	_since += dt
	_flare = maxf(0.0, _flare - dt)
	_dark = minf(1.0, _dark + dt / Light.COMES)
	_lift = move_toward(_lift, _lift_to(), dt * 600.0)
	match phase:
		"give":
			if t >= FLIES:
				main.loot.sfx.play("equip", -4.0)
				_go(1)
		"in":
			if step == 6 and not kept and not _burned:
				if t >= GOES_IN:
					_burn()
			elif t >= BREATH:
				phase = "ask"
				t = 0.0
				main.loot.sfx.play_new("tut_step", -2.0)
		"ask":
			ring_t += dt
			if main.pad_live and main._pad != null:
				if main._pad.pressed("A"):
					touch(_first())
				elif main._pad.pressed("B"):
					touch(_back())
			elif t > 0.1:
				if Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept"):
					touch(_first())
				elif Input.is_action_just_pressed("pause"):
					touch(_back())
		"answer":
			if t >= ANSWER:
				_on()
	queue_redraw()


## What the step waits for; what stands back from it.
func _first() -> String:
	return ["", "pack", "rune", "weapon", "next", "burn", "done"][step]


func _back() -> String:
	return "keep" if step == 5 else ("done" if step == 6 else "skip")


## `what` touched: "pack", "rune", "weapon", "next", "burn", "keep", "done", "skip"; anything else, the ring flares.
func touch(what: String) -> void:
	if phase == "answer" or phase == "give":
		return
	if what == "skip" and step < 6:
		main.loot.sfx.play("click")
		main.loot.burn_tut_end()
		_over()
		return
	if phase != "ask":
		return
	if what != _first() and not (step == 5 and what == "keep"):
		_flare = Light.FLARE
		return
	_hit = what
	phase = "answer"
	t = 0.0
	var I = main._inv
	match what:
		# (the rune and the weapon answer as the gear screen has them answer: in hand, chosen)
		"rune":
			I._press("word", word)
			main.loot.sfx.play("click")
		"weapon":
			main.loot.sfx.play("click")
		_:
			main.loot.sfx.play("click")


## What was touched has answered: what it does, and the next step.
func _on() -> void:
	var I = main._inv
	match _hit:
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
			kept = _hit == "keep"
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


## How many places a hit is shown with, before and after: the fewest that tell both its least and its most apart (one that stands still but for the other); -1 it is the same.
static func _places(a: Array, b: Array) -> int:
	var moved := [0, 1].filter(func(e): return absf(float(a[e]) - float(b[e])) > 0.0001)
	if moved.is_empty():
		return -1
	for p in 2:
		if moved.all(func(e): return "%.*f" % [p, a[e]] != "%.*f" % [p, b[e]]):
			return p
	return 2


static func _n(x) -> String:
	return "%d" % roundi(x) if absf(float(x) - roundf(x)) < 0.05 else "%.1f" % float(x)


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


## Over: he is where he was, in town, nothing open.
func _over() -> void:
	step = 0
	phase = ""
	visible = false
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	if main._inv.visible:
		main._inv.toggle()
	main.loot.offered = _offered
	get_tree().paused = false
	main._drop_held_clicks()
	main.save_now()


# --- the finger ---

func _input(e: InputEvent) -> void:
	if step == 0 or main == null:
		return
	if e is InputEventScreenTouch:
		if e.pressed:
			main._touch.on = true
			_press(e.position - position)
	elif e is InputEventMouseButton:
		if e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			_press(e.position - position)
	elif not (e is InputEventMouseMotion or e is InputEventScreenDrag):
		return
	get_viewport().set_input_as_handled()


func _press(p: Vector2) -> void:
	if S.spot(skip_r).has_point(p):
		touch("skip")
		return
	if step == 5:
		# (two beside one another: each its own, what lies between them shared)
		var two: Array = S.apart([_button("yes"), _button("no")])
		touch("burn" if two[0].has_point(p) else ("keep" if two[1].has_point(p) else "-"))
		return
	var r := thing()
	touch(_first() if r.has_area() and r.grow(roundf(S.THUMB / 2.0) if step < 4 else 12.0).has_point(p) else "-")


# --- where things are ---

## The one thing to touch, this screen's dots.
func thing() -> Rect2:
	var I = main._inv
	match step:
		1:
			return main._hud._anew.pack_at()
		2:
			for c in I._pouch:
				if c["w"] == word:
					return _of(c["r"])
		3:
			var r = I._cell_rect(weapon(main.loot))
			return _of(r) if r != null else Rect2()
		4:
			return next_r
		5:
			return _button("yes")
		6:
			return done_r
	return Rect2()


func _of(r: Rect2) -> Rect2:
	return Rect2(main._inv._to_screen(r.position), r.size)


func _button(action: String) -> Rect2:
	for b in main._inv._card_buttons:
		if b[1] == action:
			return _of(b[0])
	return Rect2()


## What is lit.
func holes() -> Array:
	match step:
		4:
			var r: Rect2 = main._inv._bt_could
			return [_of(r).grow_individual(7.0, 4.0, 7.0, 0.0)] if r.has_area() else []
		5:
			return [_button("yes").grow(4.0), _button("no").grow(4.0)]
		6:
			return []
	return [thing().grow(3.0)]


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


## What to do, large. EVERY LINE NAMES THE THING AND SAYS WHAT HAPPENS TO IT, whose energy goes where (27 Dec 2026: “don’t just say “these” say modifiers.  Describe what is
## happening.”): ENERGY is what is inside a rune ("power" would be read for the rune POWER), MODIFIER what gear carries, IMBUE what a rune does to it.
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


## What happens then, small under it.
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


func rune_name() -> String:
	return str(Words.word(word)["name"]).to_upper()


# --- what is seen ---

func _draw() -> void:
	if step == 0:
		return
	var all := Rect2(-position, get_viewport_rect().size)
	S.fit_to(all.size.y)
	next_r = Rect2()
	done_r = Rect2()
	plate = Rect2()
	if phase == "give":
		Light.dark(self, all, [], _dark)
		_flight()
		return
	if step == 6:
		skip_r = Rect2()
		Light.dark(self, all, [], _dark)
		_end(all)
		return
	# (the thing lies open to the light: before it is asked for not yet, once it has answered still a moment)
	var open := 1.0
	if phase == "in":
		open = smoothstep(BREATH * 0.45, BREATH, t)
	elif phase == "answer":
		open = 1.0 - smoothstep(ANSWER * 0.75, ANSWER, t)
	var hs := holes()
	Light.dark(self, all, hs, _dark)
	for h in hs:
		Light.dark(self, h, [], (1.0 - open) * _dark)
	if phase != "in":
		_plate(hs, all)
	_skip()
	var r := thing()
	if not r.has_area():
		return
	if phase == "answer":
		_answers(r if _hit != "keep" else _button("no"))
		return
	if phase == "ask":
		var q := Light.round_at(ring_t)
		# (NEXT is on the plate itself: the ring over it, from no farther than its letters)
		if step != 4:
			Light.ring(self, r, q)
			Light.flare(self, r, _flare)
			# (the plate over the ring where it is widest: its letters stay whole)
			_plate(hs, all)
		else:
			Light.ring(self, r, q, 1.0, 26.0)
			Light.flare(self, r, _flare)
		if Light.fingers(main):
			Light.finger(self, main._hud, r, q)


## What was touched: lit up, and a bright line going out from it.
func _answers(r: Rect2) -> void:
	var k := clampf(t / ANSWER, 0.0, 1.0)
	S.cut(self, r, Color(1, 1, 1, 0.55 * (1.0 - smoothstep(0.0, 0.5, k))), 4.0)
	Light.round_it(self, r, 4.0 + 18.0 * smoothstep(0.0, 1.0, k), 5.0, Color(S.CYAN, 1.0 - k))


## SKIP: at the top, left of the middle, on every step the same.
func _skip() -> void:
	var w := S.u(110.0)
	skip_r = Rect2(roundf(size.x / 2.0) - 14.0 - w, 12.0, w, S.TALL)
	S.button(self, skip_r, "SKIP")


## The step's lines as they go into `free` dots: {large: rows, small: rows, size: the plate's}. The letters are always the same; what does not fit takes another row.
func _sized(free: float) -> Dictionary:
	var go: float = S.width("NEXT", S.LINE) + 44.0 if step == 4 else 0.0
	var wide: float = free - 32.0 - (go + GAP if go > 0.0 else 0.0)
	var large: Array = S.wrap_even(line(), wide, S.HEAD)
	var w := 0.0
	for l in large:
		w = maxf(w, S.width(l, S.HEAD))
	var small: Array = S.wrap_even(tells(), minf(wide, maxf(w, 330.0 if S.LINE == 2 else 480.0)), S.LINE) if tells() != "" else []
	for l in small:
		w = maxf(w, S.width(l, S.LINE))
	var h := 13.0 + large.size() * (7.0 * S.HEAD + 6.0) + (small.size() * (S.CAP + 6.0) + 3.0 if not small.is_empty() else 0.0) + 4.0 + 7.0 * S.LOW + 12.0
	return {"large": large, "small": small, "go": go, "size": Vector2(w + 32.0 + (go + GAP if go > 0.0 else 0.0), h).ceil(), "fits": w <= wide + 0.5}


## The lines, and how far one is, on a plate right beside what is lit: to its left, to its right, over it or under it, wherever it goes in whole and lies on nothing lit.
func _plate(hs: Array, _all: Rect2) -> void:
	var lit: Rect2 = hs[0]
	for h in hs:
		lit = lit.merge(h)
	# (all the room there is, inside the phone's safe part)
	var room := Rect2(8.0, 8.0, size.x - 16.0, size.y - 16.0)
	var sides: Array = {1: ["right", "under"], 2: ["left", "over", "under"], 3: ["left", "over"], 4: ["over", "right"], 5: ["under", "right"]}[step]
	var best: Dictionary = {}
	for side in sides:
		var by := lit
		var out := 30.0
		var here := room
		if step in [4, 5] and side != "right" and main._inv._bt_card.has_area():
			# (over or under the whole card, on the game's half; else beside the lit lines or the buttons, over the dark of the other half)
			by = _of(main._inv._bt_card)
			out = 8.0
			if not main._inv._tall():
				here.size.x = size.x / 2.0 - 16.0
		var free: float = {"left": by.position.x - out - here.position.x, "right": here.end.x - by.end.x - out}.get(side, here.size.x)
		if free < 200.0:
			continue
		var q := _sized(free)
		var z: Vector2 = q["size"]
		var p := by.get_center() - z / 2.0
		match side:
			"left":
				p.x = by.position.x - out - z.x
			"right":
				p.x = by.end.x + out
			"over":
				p.y = by.position.y - out - z.y
			"under":
				p.y = by.end.y + out
		if side in ["left", "right"]:
			p.y = clampf(p.y, here.position.y, here.end.y - z.y)
		else:
			p.x = clampf(p.x, here.position.x, here.end.x - z.x)
		var r := Rect2(p.round(), z)
		if q["fits"] and here.grow(1.0).encloses(r) and not r.intersects(skip_r.grow(5.0)) and not hs.any(func(h): return r.intersects(h)):
			best = q
			plate = r
			break
	if best.is_empty():
		return
	S.panel(self, plate, false, S.DEEP)
	var x := plate.position.x + 16.0
	var y := plate.position.y + 13.0
	for l in best["large"]:
		S.text(self, Vector2(x, y), l, S.TEXT, S.HEAD)
		y += 7.0 * S.HEAD + 6.0
	if not (best["small"] as Array).is_empty():
		y += 3.0
		for l in best["small"]:
			S.text(self, Vector2(x, y), l, S.DIM, S.LINE)
			y += S.CAP + 6.0
	S.text(self, Vector2(x, y + 4.0), _count(), S.CYAN, S.LOW)
	if step == 4:
		next_r = Rect2(plate.end.x - 18.0 - best["go"], plate.position.y + roundf((plate.size.y - S.TALL) / 2.0), best["go"], S.TALL)
		S.button(self, next_r, "NEXT", false, "pink")


func _count() -> String:
	return "%d OF %d" % [step, STEPS]


## The plain weapon and the rune on their way from his hand to the backpack.
func _flight() -> void:
	var i := weapon(main.loot)
	if i < 0:
		return
	var to: Vector2 = main._hud._anew.pack_at().get_center()
	var k := smoothstep(0.12, 1.0, t / FLIES)
	var at := _from.lerp(to, k) - Vector2(0, 90.0 * sin(k * PI))
	var big := 2.0 if k < 0.7 else lerpf(2.0, 1.0, (k - 0.7) / 0.3)
	_thing(main.loot.bag[i], at - Vector2(28.0 * big * (1.0 - k), 0), big)
	S.stone(self, at + Vector2(28.0 * big * (1.0 - k), 0), word, 30.0 * big)


## A thing's picture `k` times as large, its middle at `mid`.
func _thing(it: Dictionary, mid: Vector2, k: float, mod := Color.WHITE) -> void:
	if it.is_empty():
		return
	var big: Array = Items.large(str(it["icon"]))
	var tex: Texture2D
	var src: Rect2
	if not big.is_empty():
		tex = big[0]
		src = big[1]
	else:
		var p: Dictionary = main.loot.pics.get(str(it["icon"]), {})
		if p.is_empty():
			return
		tex = main.loot.sheet
		src = p["rect"]
		k *= 54.0 / maxf(src.size.x, src.size.y)
	var z := src.size * k
	draw_texture_rect_region(tex, Rect2((mid - z / 2.0).round(), z), src, mod)


## WHAT CAME OF IT: the weapon large, the rune seen to go into it, its new line lit, his numbers before and after; or the rune he keeps.
func _end(all: Rect2) -> void:
	var w := minf(size.x - 24.0, 720.0 if S.LINE == 2 else 960.0)
	var pic := 190.0 if size.x >= 700.0 else 130.0
	var tx := pic + 34.0
	var room := w - tx - 22.0
	var rows: Array = []
	var it := _mine
	var name_ := str(it.get("name", "")).to_upper()
	if kept:
		rows.append([rune_name() + " RUNE", main.loot.word_color(word), S.fit(rune_name() + " RUNE", room, [S.HEAD, S.LINE])])
		for l in S.wrap("The %s rune stays in your bag, with all of the rune's energy inside." % rune_name(), room):
			rows.append([l, S.TEXT, S.LINE])
		rows.append([])
		for l in S.wrap("To imbue a weapon or armor later, tap a rune, then tap the gear.", room):
			rows.append([l, S.TEXT, S.LINE])
	else:
		rows.append([name_, S.RARITY[int(it.get("rarity", 0))] if _burned else S.RARITY[0], S.fit(name_, room, [S.HEAD, S.LINE])])
		if _burned:
			for q in _new:
				for l in S.wrap("New modifier: " + str(q), room):
					rows.append([l, S.CYAN, S.LINE, "new"])
			rows.append([])
			if not _nums.is_empty():
				for l in S.wrap("WITH THE %s IN YOUR HAND" % name_, room):
					rows.append([l, S.DIM, S.LINE])
			for q in _nums:
				# (its name and its numbers on one row, or, where they are too long for one, the numbers on the next)
				var nums: float = S.width(str(q[1]), S.LINE) + S.width(str(q[2]), S.LINE) + 30.0
				if S.width(str(q[0]), S.LINE) + 14.0 + nums <= room:
					rows.append(["nums", q])
				else:
					for l in S.wrap(str(q[0]), room):
						rows.append([l, S.DIM, S.LINE])
					rows.append(["nums", ["", q[1], q[2]]])
			rows.append([])
			for l in S.wrap("The %s rune burned up. The rune's energy now lives in the %s." % [rune_name(), str(it.get("name", ""))], room):
				rows.append([l, S.TEXT, S.LINE])
	var h := 0.0
	for q in rows:
		h += 10.0 if q.is_empty() else (S.CAP + 9.0 if str(q[0]) == "nums" else 7.0 * int(q[2]) + 9.0)
	var foot := S.TALL + 28.0
	var full := maxf(pic + 28.0, h + 34.0)
	# (as high from the first as it will be with all its lines, so that it does not jump as they come)
	if not kept and not _burned:
		full = maxf(full, 34.0 + 7.0 * S.HEAD + 9.0 + 7.0 * (S.CAP + 9.0) + 20.0)
	panel_r = Rect2(roundf((size.x - w) / 2.0), roundf((size.y - full - foot) / 2.0), w, full + foot)
	S.panel(self, panel_r, false)
	var f := Rect2(panel_r.position + Vector2(16, 16), Vector2(pic, pic))
	S.slot(self, f, S.RARITY[int(it.get("rarity", 0))] if not kept else S.RIM)
	var mid := f.get_center()
	if kept:
		S.stone(self, mid, word, 144.0 if pic > 150.0 else 60.0)
	else:
		_thing(it, mid, 3.0 if pic > 150.0 else 2.0)
		if not _burned:
			# (the rune comes down into it)
			var k := smoothstep(0.0, 1.0, t / GOES_IN)
			S.stone(self, mid - Vector2(0, (pic * 0.5 + 60.0) * (1.0 - k)), word, 60.0, Color(1, 1, 1, 1.0 if k < 0.9 else (1.0 - k) / 0.1))
		elif _since < 0.7:
			# (and is taken up: the weapon white hot, a ring of its colour going out)
			var k := _since / 0.7
			S.cut(self, f.grow(-2.0), Color(1, 1, 1, 0.75 * (1.0 - smoothstep(0.0, 0.5, k))), 3.0)
			Light.round_it(self, Rect2(mid - Vector2(20, 20), Vector2(40, 40)), 90.0 * smoothstep(0.0, 1.0, k), 6.0, Color(main.loot.word_color(word), 1.0 - k))
	var x := panel_r.position.x + 16.0 + tx - 12.0
	var y := panel_r.position.y + 20.0
	for q in rows:
		if q.is_empty():
			y += 10.0
			continue
		if str(q[0]) == "nums":
			var n: Array = q[1]
			var at := x + (S.text(self, Vector2(x, y), str(n[0]), S.DIM, S.LINE) + 14.0 if str(n[0]) != "" else 0.0)
			at += S.text(self, Vector2(at, y), str(n[1]), S.TEXT, S.LINE) + 10.0
			# (an arrow of the menus' own dots)
			for i in 5:
				draw_rect(Rect2(at + i * 2.0, y + 2.0 + i, 2.0, 10.0 - 2.0 * i), S.CYAN)
			S.text(self, Vector2(at + 20.0, y), str(n[2]), S.CYAN, S.LINE)
			y += S.CAP + 9.0
			continue
		if q.size() > 3:
			# (its new line lit)
			S.cut(self, Rect2(x - 7.0, y - 5.0, S.width(str(q[0]), int(q[2])) + 14.0, 7.0 * int(q[2]) + 10.0), Color(S.SUNK, 0.75 + 0.25 * sin(t * 5.0)), 3.0)
		S.text(self, Vector2(x, y), str(q[0]), q[1], int(q[2]))
		y += 7.0 * int(q[2]) + 9.0
	S.text(self, Vector2(panel_r.position.x + 18.0, panel_r.end.y - 14.0 - S.TALL + roundf((S.TALL - 7.0 * S.LOW) / 2.0)), _count(), S.CYAN, S.LOW)
	if not kept and not _burned:
		return
	var bw := S.u(190.0)
	done_r = Rect2(panel_r.end.x - 16.0 - bw, panel_r.end.y - 14.0 - S.TALL, bw, S.TALL)
	S.button(self, done_r, "DONE", false, "pink")
	if phase == "ask":
		var q := Light.round_at(ring_t)
		Light.ring(self, done_r, q)
		Light.flare(self, done_r, _flare)
		if Light.fingers(main):
			Light.finger(self, main._hud, done_r, q)
	elif phase == "answer":
		_answers(done_r)
