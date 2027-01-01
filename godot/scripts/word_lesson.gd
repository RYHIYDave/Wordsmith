## THE FIRST WORD, SHOWN AT THE WORDSMITH (27 Dec 2026: “Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest”).
## `--only=smithlessons --lesson=word` (check_smith_lessons.gd). What it shares with the other lessons: lesson.gd.
##   HOME FROM LEVEL 1 a mark stands over him; used, his talk (town_talk.gd "trip") ends on his line for the word, SHOW ME or NOT NOW (`ask_first`). Then the ring is lit and the word comes (town.gd
##     _word_due), the hero's either way (`comes`). NOT NOW: the mark is there again once another level is won. Closed before he has answered, or while the ring gathers its light: the mark, and
##     he asks again.
##   SHOW ME, the rune seen to fly into the backpack: 1 the backpack; the page's button, only where the inventory opens on another page; the rune; the open slots of the TAP attack, beside
##     each what comes of it (said short: lesson_words.gd); what came of it, and DONE.
##   ONCE FOR EVERY PLAYER (DONE). Whoever has it behind him gets the word as ever (loot.gd give_word). An older hero who never had this one is asked as soon as the rune of his first word
##     lies in his bag and the TAP attack has a slot open for it.
extends "res://scripts/lesson.gd"

const HudAnew := preload("res://scripts/hud_anew.gd")
const TownTalk := preload("res://scripts/town_talk.gd")
const LessonWords := preload("res://scripts/lesson_words.gd")
const DONE := "wordLesson"
const NO := "word_no"

## (the last step: the attack's whole name before and after, what the word does there, its hit before and after)
var _names: Array = ["", ""]
var _effect := ""
var _hit_now: Array = []
var _side := "front"
## (what the word does on each side, reckoned once: {side: line})
var _says := {}
## (the boxes beside the slots as last drawn: for the checks)
var boxes: Array = []


func _init() -> void:
	no_key = NO


# --- he asks ---

## May this player still be taught it (never one who has had it, who said NOT NOW for good, a test hero, in the practice room or on an endless level)?
static func teaches(main_) -> bool:
	if main_ == null or not main_.PortalRun.on() or not main_.PortalRun._his(main_) or main_.talk_said.has(DONE) or never(main_, NO):
		return false
	return int(main_.get("trial")) <= 0 and main_.get("practice") != true and main_.get("in_endless") != true


## The slots of the TAP attack his word may go into now, the first open one of each side: {side: which}.
static func open_slots(main_) -> Dictionary:
	var L = main_.hero.loadout
	var out := {}
	for side in ["front", "behind"]:
		var k: int = L.slots(0, side).find(null)
		if k >= 0 and L.problem(0, side, main_.loot.first_word()) == "":
			out[side] = k
	return out


## Is it to be had at the wordsmith now?
static func due(main_) -> bool:
	var loot = main_.loot
	if not teaches(main_) or refused(main_, NO) or not loot.ring_lit or int(loot.words.get(loot.first_word(), 0)) <= 0:
		return false
	if main_.town == null or not is_instance_valid(main_.town) or main_.town.talker == null or main_.town.talker.due() != "":
		return false
	return not open_slots(main_).is_empty()


## The first word still to be given, and he may show it: he asks before he lights the ring.
func asks_first() -> bool:
	return teaches(main) and not refused(main, NO) and (main.loot.quest == "heart" or main.loot.ring_due())


## `before` what he says first; `then` as it is answered, before the ring is lit.
func ask_first(before := [], then := Callable()) -> void:
	word = main.loot.first_word()
	_talk(before + [TownTalk.pick(main, "wordsmith.word")], ["SHOW ME", "NOT NOW"], func(q):
		yes = q == "SHOW ME"
		if then.is_valid():
			then.call()
		if not yes:
			later()
		main.town.light_ring())


## (loot.gd give_word) The word has come, and he had asked: shown now, or his till the mark is there again. False: nobody asked, it is given as ever.
func comes() -> bool:
	if not teaches(main):
		return false
	main.save_now()
	if yes and due(main):
		start()
	yes = false
	return true


func ask() -> void:
	word = main.loot.first_word()
	_talk([TownTalk.pick(main, "wordsmith.word")], ["SHOW ME", "NOT NOW"], func(q): start() if q == "SHOW ME" else later())


func start() -> void:
	word = main.loot.first_word()
	# (the inventory opens on ATTACKS by itself while his first word waits: inventory.gd toggle)
	seq = ["pack", "rune", "slot", "done"] if main.loot.first_word_waits() else ["pack", "tab", "rune", "slot", "done"]
	_says = {}
	_hold()


# --- its steps ---

func _at_once(it: String) -> void:
	if it == "rune":
		main._inv._press("word", word)
	if not it in ["front", "behind"]:
		main.loot.sfx.play("click")


func _skipped() -> void:
	main.talk_said[DONE] = [1]


func _then(it: String) -> void:
	var I = main._inv
	match it:
		"pack":
			I.toggle()
			I._lex = false
			_go(2)
		"tab":
			I._page = "attacks"
			_go(step + 1)
		"rune":
			_go(step + 1)
		"front", "behind":
			_set_in(it)
		"done":
			_over()


## The rune set, as the ATTACKS page sets it.
func _set_in(side: String) -> void:
	var I = main._inv
	var L = main.hero.loadout
	var name_ := func() -> String: return Words.skill_name(L.id(0), L.fronts(0), L.behinds(0)).to_upper()
	_side = side
	_names[0] = name_.call()
	var was: Array = I.hit_range(0, true)
	_effect = _does(side)
	var why: String = I.place(0, side, int(open_slots(main).get(side, 0)), word)
	I._word = ""
	main.talk_said[DONE] = [1]
	if why != "":
		_over()
		return
	_names[1] = name_.call()
	_hit_now = _hits(was, I.hit_range(0, true))
	_since = 0.0
	main.save_now()
	_go(step + 1)


# --- where things are ---

func thing() -> Rect2:
	var I = main._inv
	match what():
		"pack":
			return main._hud._anew.pack_at()
		"tab":
			for q in I._tabs:
				if q["page"] == "attacks":
					return _of(q["r"])
		"rune":
			for c in I._pouch:
				if c["w"] == word:
					return _of(c["r"])
	return super()


func parts() -> Array:
	if what() != "slot":
		return []
	var open := open_slots(main)
	var out: Array = []
	for side in open:
		for c in main._inv._slots:
			if c["i"] == 0 and c["side"] == side and c["k"] == open[side]:
				out.append([side, _of(c["r"])])
	return out


func sides() -> Array:
	return {"pack": ["right", "under"], "tab": ["left", "under"], "rune": ["left", "over", "under"], "slot": ["left", "under", "foot"] if open_slots(main).size() < 2 else ["under", "left", "foot"]}.get(what(), [])


func _by(side: String, lit: Rect2, room: Rect2) -> Array:
	if what() != "slot" or side == "foot":
		return super(side, lit, room)
	# (under what stands beside the slot in front, on the game's half)
	if not main._inv._tall():
		room.size.x = size.x / 2.0 - 16.0
	for b in boxes:
		if b[0] == "front" and side == "under":
			return [b[1], 8.0, room]
	return [lit, 30.0, room]


func _kept_clear() -> Array:
	return boxes.map(func(b): return b[1]) if what() == "slot" else []


# --- what it says ---

func _attack() -> String:
	return str(Words.skill(main.hero.loadout.id(0))["name"]).to_upper()


## What the word does there.
func _does(side: String) -> String:
	if not _says.has(side):
		_says[side] = LessonWords.says(main, word, side)
	return _says[side]


## The same while the word is not set yet: who does it.
func _would(side: String) -> String:
	return LessonWords.with(word, side, _does(side))


## The attack's name with the word there.
func _named(side: String) -> String:
	var L = main.hero.loadout
	var f: Array = L.fronts(0) + ([word] if side == "front" else [])
	var b: Array = L.behinds(0) + ([word] if side == "behind" else [])
	return Words.skill_name(L.id(0), f, b).to_upper()


func line() -> String:
	match what():
		"pack":
			return "OPEN YOUR INVENTORY"
		"tab":
			return "TAP ATTACKS"
		"rune":
			return "TAP THE %s RUNE" % rune_name()
		"slot":
			var open := open_slots(main)
			if open.size() > 1:
				return "SET %s IN FRONT OF %s, OR BEHIND %s" % [rune_name(), _attack(), _attack()]
			return "TAP THE SLOT %s %s" % ["IN FRONT OF" if open.has("front") else "BEHIND", _attack()]
	return ""


func tells() -> String:
	match what():
		"pack":
			return "Your inventory holds your attacks and your words."
		"tab":
			return "On the ATTACKS page you set words on your attacks."
		"rune":
			return "The word %s is carved into the rune." % rune_name()
		"slot":
			var open := open_slots(main)
			if open.size() > 1:
				return ""
			var other := "behind" if open.has("front") else "front"
			var says := "behind %s" % _attack() if other == "behind" else "in front of %s" % _attack()
			if main.hero.loadout.slots(0, other).is_empty():
				return "%s\nThe slot %s opens at level %d." % [_would(open.keys()[0]), says, int(Words.slot_opens()[other][0])]
			return "%s\nAnother word sits %s." % [_would(open.keys()[0]), says]
	return ""


# --- what is seen ---

func _draw() -> void:
	boxes = []
	super()


func _flies(at: Vector2, big: float, _k: float) -> void:
	S.stone(self, at, word, 30.0 * big)


## Both slots open: beside each, the attack's name with the word there and what the word does there: left of the slot in front, under the slot behind.
func _more_seen(_hs: Array) -> void:
	if what() != "slot":
		return
	boxes = []
	if parts().size() < 2:
		return
	for q in parts():
		var r: Rect2 = q[1]
		var front: bool = q[0] == "front"
		var half := size.x / 2.0
		var most := (r.position.x - 30.0 - 8.0) if front else (size.x - 8.0 - half - 8.0)
		var name_: Array = S.wrap(_named(q[0]), most - 28.0)
		var does: Array = S.wrap(_would(q[0]), most - 28.0)
		var w := 0.0
		for l in name_ + does:
			w = maxf(w, S.width(l))
		var h := 22.0 + (name_.size() + does.size()) * (S.CAP + 6.0)
		var box := Rect2(r.position.x - 30.0 - w - 28.0, clampf(r.get_center().y - h / 2.0, skip_r.end.y + 8.0 if skip_r.has_area() else 20.0 + S.TALL, INF), w + 28.0, h) if front \
			else Rect2(clampf(r.get_center().x - w / 2.0 - 14.0, half + 8.0, size.x - 8.0 - w - 28.0), r.end.y + 30.0, w + 28.0, h)
		box.position = box.position.round()
		boxes.append([q[0], box])
		S.panel(self, box, false, S.DEEP)
		var y := box.position.y + 13.0
		for l in name_:
			S.text(self, Vector2(box.position.x + 14.0, y), l, main.loot.word_color(word), S.LINE)
			y += S.CAP + 6.0
		for l in does:
			S.text(self, Vector2(box.position.x + 14.0, y), l, S.TEXT, S.LINE)
			y += S.CAP + 6.0


## The attack large with its new name lit, what the word does there, its hit before and after.
func _end(_all: Rect2) -> void:
	var rows: Array = []
	_headed(rows, _names[0] + " IS NOW", S.TEXT)
	_headed(rows, _names[1], main.loot.word_color(word))
	rows.append([])
	_wrapped(rows, _effect, S.CYAN, true)
	if not _hit_now.is_empty():
		_number(rows, ["Damage per hit"] + _hit_now)
	rows.append([])
	_wrapped(rows, "To move %s to another attack later, open the ATTACKS page and drag the rune out of the slot." % rune_name(), S.TEXT)
	_panel(rows, S.CYAN, func(f: Rect2) -> void:
		# (the attack's sign, and the rune on the side it was set)
		var I = main._inv
		var k := 2.0 if f.size.x > 150.0 else 1.0
		draw_set_transform(f.get_center() - Vector2(0, f.size.y * 0.13), 0.0, Vector2(k, k))
		HudAnew.ability(self, str(Words.skill(main.hero.loadout.id(0))["icon"]), Vector2.ZERO, I._hud["pics"], I._hud_tex, true)
		draw_set_transform(Vector2.ZERO)
		var z := 60.0 if k > 1.0 else 48.0
		S.stone(self, Vector2(f.position.x + 12.0 + z / 2.0 if _side == "front" else f.end.x - 12.0 - z / 2.0, f.end.y - 12.0 - z / 2.0), word, z)
		_comes(f))
