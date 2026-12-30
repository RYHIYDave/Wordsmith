## THE FIRST MELD, SHOWN AT THE WORDSMITH (27 Dec 2026: “Make sure the wordsmith quest after level 1 and the melding quest works the same as the crafting quest”).
## `--only=smithlessons --lesson=meld` (check_smith_lessons.gd). What it shares with the other lessons: lesson.gd.
##   HOME WITH THE MELDSTONE and runedust enough for a meld a mark stands over him; used, one of his lines for it stands on the talk's panel, SHOW ME or NOT NOW (`ask_first`). Then the stone is
##     given him and comes to rest over his slab (town.gd), either way, and after SHOW ME the steps begin. Without the runedust he takes the stone and does not ask; the mark stands over him
##     once there is enough. NOT NOW: it is there again once another level is won.
##   SHOW ME hands over the two words of his hero (loot.gd FIRST_MELDS), once a save (`meld_gave`), so that nobody lacks two that meld; who has had two before keeps those, and the lesson
##     takes two he holds that meld (`held_pair`); his page opens on MELD by itself: 1 the first
##     rune, 2 the second, 3 what the two meld into, and NEXT, 4 MELD or TAKE BOTH BACK, 5 the meld's own scene, then what came of it, and DONE.
##   ONCE FOR EVERY PLAYER (DONE). Whoever has it behind him, or has said NOT NOW for good, gets the two words with the stone as ever.
extends "res://scripts/lesson.gd"

const TownTalk := preload("res://scripts/town_talk.gd")
const LessonWords := preload("res://scripts/lesson_words.gd")
const HandLesson := preload("res://scripts/hand_lesson.gd")
const WordLesson := preload("res://scripts/word_lesson.gd")
const DONE := "meldLesson"
const NO := "meld_no"
## (how long the new rune stands named on the stone before what came of it is told, seconds)
const STANDS := 0.45

var pair: Array = ["", ""]
var kept := false
var _made := false
## (what the meld does on each side of his first attack, said short, reckoned once)
var _says := {}


func _init() -> void:
	no_key = NO
	seq = ["first", "second", "next", "meld", "done"]


# --- he asks ---

static func teaches(main_) -> bool:
	if main_ == null or not main_.PortalRun.on() or not main_.PortalRun._his(main_) or main_.talk_said.has(DONE) or never(main_, NO):
		return false
	return int(main_.get("trial")) <= 0 and main_.get("practice") != true and main_.get("in_endless") != true


## Is it to be had at the wordsmith now? ONE AT A TIME: a talk of his, the first word's lesson, the armourer's and the stranger's come first.
static func due(main_) -> bool:
	return main_.loot.meld == "open" and _ready_for(main_)


## The same but for the stone itself.
static func _ready_for(main_) -> bool:
	return _could(main_) and not main_.loot.burn_tut_offered() and not HandLesson.waits(main_)


## THE ARMOURER'S LESSON PUT OFF (NOT NOW) does not hold this one up: its turn comes while the stone is carried, or the lesson is to be had, and the armourer's mark waits so long
## (loot.gd burn_tut_offered). Never two marks at once.
static func goes_first(main_) -> bool:
	return teaches(main_) and main_.loot.ring_lit and (main_.loot.meld == "stone" or main_.loot.meld == "open" and _could(main_))


## The stone carried, and another's lesson before this one: no mark over him for it yet (act1/quest610.gd givers).
static func waits(main_) -> bool:
	return teaches(main_) and (main_.loot.burn_tut_offered() or HandLesson.waits(main_))


static func _could(main_) -> bool:
	var loot = main_.loot
	if not teaches(main_) or refused(main_, NO) or not loot.ring_lit or loot.dust() < loot.meld_cost() or loot.gold < loot.meld_gold():
		return false
	if main_.town == null or not is_instance_valid(main_.town) or main_.town.talker == null or main_.town.talker.due() != "":
		return false
	if loot.first_word_waits() or WordLesson.due(main_):
		return false
	# (given already, and no two that meld in his bag any more: nothing is given twice)
	return loot.meld_gave != "given" or not held_pair(loot).is_empty()


## Two different runes in his bag that meld, [] if there are none: his hero's own pair; else two whose meld the lesson can say short (lesson_words.gd), his first word before others; else any.
static func held_pair(loot) -> Array:
	var own: Array = loot.meldstone_words()
	if own.all(func(w): return int(loot.words.get(w, 0)) > 0):
		return own
	var held: Array = loot.held()
	if held.has(loot.first_word()):
		held.erase(loot.first_word())
		held.push_front(loot.first_word())
	var any: Array = []
	for i in held.size():
		for j in range(i + 1, held.size()):
			var m: String = Words.meld_of(held[i], held[j])
			if m == "" or Words.meld_problem(held[i], held[j]) != "":
				continue
			if LessonWords.SAYS.has(m + " front"):
				return [held[i], held[j]]
			if any.is_empty():
				any = [held[i], held[j]]
	return any


## The stone still in the hero's hands, and he may show what it does: he asks before he takes it.
func asks_first() -> bool:
	return main.loot.meld == "stone" and _ready_for(main)


func ask_first() -> void:
	_talk([TownTalk.pick(main, "wordsmith.meld")], ["SHOW ME", "NOT NOW"], func(q):
		yes = q == "SHOW ME"
		if not yes:
			later()
		main.town.take_stone())


func ask() -> void:
	_talk([TownTalk.pick(main, "wordsmith.meld")], ["SHOW ME", "NOT NOW"], func(q): start() if q == "SHOW ME" else later())


## NOT NOW for good: the two words are his all the same, if he never had them.
func later() -> void:
	super()
	if never(main, NO) and main.loot.meld_gave == "":
		main.loot.meld_words_given()
		main.save_now()


func start() -> void:
	var loot = main.loot
	pair = held_pair(loot) if loot.meld_gave != "" else []
	var gives := pair.is_empty()
	if gives:
		pair = loot.meldstone_words()
	word = Words.meld_of(pair[0], pair[1])
	kept = false
	_made = false
	_says = {}
	for side in ["front", "behind"]:
		_says[side] = LessonWords.says(main, word, side, true)
	if gives:
		loot.meld_gave = "given"
		for w in pair:
			loot.words[w] = int(loot.words.get(w, 0)) + 1
	_hold()


# --- its steps ---

## The runes in the backpack: his page opens on MELD.
func _given() -> void:
	var I = main._inv
	I.open_wordsmith()
	I.wsmith = "meld"
	I._rb.show_word(pair[0])


func _at_once(it: String) -> void:
	match it:
		"first", "second":
			main._inv._ms_lay(pair[0] if it == "first" else pair[1])
			main.loot.sfx.play("word")
		_:
			main.loot.sfx.play("click")


func _skipped() -> void:
	main.talk_said[DONE] = [1]
	main._inv.meld_in = [null, null]


func _then(it: String) -> void:
	var I = main._inv
	match it:
		"first":
			I._rb.show_word(pair[1])
			_go(2)
		"second":
			_go(3)
		"next":
			_go(4)
		"meld":
			I._ws_press("ws_meld", null)
			kept = I._ms.anim.is_empty()
			_ended()
		"back":
			I.meld_in = [null, null]
			kept = true
			_ended()
		"done":
			_over()


func _ended() -> void:
	main.talk_said[DONE] = [1]
	main.save_now()
	_go(5)


## The meld's own scene plays to its end first.
func _goes_on() -> bool:
	if kept or _made:
		return false
	var ms = main._inv._ms
	if ms.waiting() != "" and float(ms.anim["t"]) >= ms.M_NAME + STANDS:
		ms.finish_now()
		_made = true
		t = 0.0
		_since = 0.0
	return true


## Whether the stone shows TAKE BOTH BACK beside MELD (services_anew.gd meld_words).
func chooses() -> bool:
	return up() and what() == "meld"


# --- where things are ---

func thing() -> Rect2:
	match what():
		"first":
			return _tile(pair[0])
		"second":
			return _tile(pair[1])
	return super()


func _tile(w: String) -> Rect2:
	var r: Rect2 = main._inv._rb.tile_rect(w)
	return _of(r) if r.has_area() else Rect2()


func parts() -> Array:
	return [["meld", _of(main._inv._sv().meld_r)], ["back", _of(main._inv._sv().back_r)]] if what() == "meld" else []


func holes() -> Array:
	if what() == "next":
		return [_of(main._inv._ms.middle())]
	return super()


func sides() -> Array:
	return {"first": ["right", "under", "over", "left"], "second": ["right", "under", "over", "left"], "next": ["right", "under"], "meld": ["right", "over"]}.get(what(), [])


# --- what it says ---

func line() -> String:
	match what():
		"first":
			return "TAP THE %s RUNE" % rune_name(pair[0])
		"second":
			return "NOW TAP THE %s RUNE" % rune_name(pair[1])
		"next":
			return "%s AND %s MELD INTO %s" % [rune_name(pair[0]), rune_name(pair[1]), rune_name()]
		"meld":
			return "MELD THE TWO RUNES, OR TAKE BOTH BACK"
	return ""


func tells() -> String:
	match what():
		"first":
			return "The %s rune goes into the Meldstone." % rune_name(pair[0])
		"second":
			return "The Meldstone can join %s and %s into a single word." % [rune_name(pair[0]), rune_name(pair[1])]
		"next":
			return LessonWords.with(word, "front", _says["front"])
		"meld":
			return "The Meldstone melts the two runes into one %s rune. The meld costs %d runedust%s." % [rune_name(), main.loot.meld_cost(), " and %d gold" % main.loot.meld_gold() if main.loot.meld_gold() > 0 else ""]
	return ""


# --- what is seen ---

func _flies(at: Vector2, big: float, k: float) -> void:
	for i in 2:
		S.stone(self, at + Vector2((-20.0 if i == 0 else 20.0) * big * (1.0 - k), 0), pair[i], 30.0 * big)


func _last(all: Rect2) -> void:
	if not kept and not _made:
		# (the stone's half open to the light: its scene; the stone is on the left)
		var half := _stone_half(all)
		Light.dark(self, all, [half], _dark, Light.CALM)
		Light.dark(self, half, [], 1.0 - smoothstep(0.0, Light.SOFT, t), Light.CALM)
		return
	super(all)


func _stone_half(all: Rect2) -> Rect2:
	return Rect2(all.position, Vector2(size.x / 2.0 - all.position.x if not main._inv._tall() else all.size.x, all.size.y))


## The new rune large, what it does in front of an attack and behind one, with the names it makes there; or both runes his again.
func _end(_all: Rect2) -> void:
	var rows: Array = []
	if kept:
		_headed(rows, "%s AND %s" % [rune_name(pair[0]), rune_name(pair[1])], S.TEXT)
		_wrapped(rows, "The %s rune and the %s rune are back in your bag." % [rune_name(pair[0]), rune_name(pair[1])], S.TEXT)
		rows.append([])
		_wrapped(rows, "To meld two words later, tap MELD at the wordsmith.", S.TEXT)
	else:
		var id: String = main.hero.loadout.id(0)
		_headed(rows, rune_name() + " RUNE", main.loot.word_color(word))
		for q in [[[word], [], "front"], [[], [word], "behind"]]:
			_wrapped(rows, Words.skill_name(id, q[0], q[1]).to_upper(), main.loot.word_color(word))
			_wrapped(rows, _says[q[2]], S.CYAN, true)
			rows.append([])
		_wrapped(rows, "To use %s, set the rune on an attack, on the ATTACKS page." % rune_name(), S.TEXT)
	_panel(rows, S.RIM, func(f: Rect2) -> void:
		var large := f.size.x > 150.0
		if kept:
			for i in 2:
				S.stone(self, f.get_center() + Vector2(-0.23 if i == 0 else 0.23, 0) * f.size.x, pair[i], 60.0 if large else 48.0)
			return
		S.stone(self, f.get_center(), word, 144.0 if large else 60.0)
		_comes(f))
