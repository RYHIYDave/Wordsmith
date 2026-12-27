## THE FIRST HAND, SHOWN AT THE STRANGER (27 Dec 2026: “The Royal cards don't trigger any quest to bring them back to the gambler when you interact with them for the first time”; the way of the
## crafting lesson). `--only=handlesson --royallesson=1` (check_hand_lesson.gd). What it shares with the other lessons: lesson.gd; the first card itself, large: royal_lesson.gd.
##   THE STRANGER SAYS NOTHING: on the talk's panel stand the game's words, SHOW ME or NOT NOW. NOT NOW opens his page on the cards; his mark comes back once another level is won.
##   SHOW ME: who holds no pair yet is given a second card of the highest royal he holds, ONCE A PLAYER (GIVEN); who holds a pair or better plays with the best hand he has. His page opens on the
##     cards by itself: 1 the cards of the hand, and NEXT; 2 the hand, what it wins (royal_cards.gd hand_pays); 3 TRADE or KEEP COLLECTING; 4 the gear won with its modifiers, or the cards kept.
##   ONCE FOR EVERY PLAYER (DONE); a hand traded without it is as good (inventory.gd cd_in).
extends "res://scripts/lesson.gd"

const RoyalCards := preload("res://scripts/act3/royal_cards.gd")
const RoyalLesson := preload("res://scripts/royal_lesson.gd")
const DONE := "handLesson"
const GIVEN := "handCard"
const NO := "hand_no"
const COUNT := ["no", "one", "two", "three", "four", "five"]
## (what one holds, by the kind of hand: large; and small, what else wins)
const HOLDS := {
	"pair": "Two equal cards are a pair. Three or four equal cards, two pairs and a full house win more gear.",
	"three": "Three equal cards win gear. Four equal cards and a full house win more gear.",
	"four": "Four equal cards are the best hand there is.",
	"twopair": "Two pairs win gear. A full house, three equal cards and a pair, wins more gear.",
	"fullhouse": "Three equal cards and a pair are a full house. Only four equal cards win more gear.",
}

var hand := {}
var kept := false
## (the card given for the lesson, "" none; the gear won, the best first)
var gift := ""
var won: Array = []


func _init() -> void:
	who = "stranger"
	no_key = NO
	seq = ["next", "hand", "trade", "done"]


# --- he waits ---

static func teaches(m) -> bool:
	return RoyalLesson._his(m) and not m.talk_said.has(DONE) and not never(m, NO)


## The stranger has something to show: a hand to play, or a card he can add one to. (Who else waits: `due` in royal_lesson.gd; the first meld's lesson waits for this one: meld_lesson.gd.)
static func waits(m) -> bool:
	return teaches(m) and not refused(m, NO) and RoyalLesson.holds(m) and (not m.loot.hands().is_empty() or not m.talk_said.has(GIVEN))


# --- he asks ---

func ask() -> void:
	RoyalLesson.seen(main)
	var loot = main.loot
	var best: Dictionary = loot.hands()[0] if not loot.hands().is_empty() else {"kind": "pair", "main": _highest()}
	var n: int = RoyalCards.hand_pays(best)["n"]
	if loot.BAG - loot.bag.size() < n:
		_talk(["The stranger trades royal cards for gear. Your bag needs room for %s of gear: sell some gear first." % _pieces(n)], ["OK"], func(_q): _page())
		return
	_talk(["The stranger trades royal cards for gear. %s" % ("Here is a second %s'S CARD, so that you hold a pair." % _one(_highest()).to_upper() if loot.hands().is_empty() else "You hold %s already." % _called(best))],
		["SHOW ME", "NOT NOW"], func(q): start() if q == "SHOW ME" else later())


func _highest() -> String:
	var out := ""
	for r in RoyalCards.ROYALS:
		if RoyalCards.held(main.loot.cards, r) > 0:
			out = r
	return out


func later() -> void:
	super()
	_page()


## His page, open on the cards.
func _page() -> void:
	main._inv.open_service("stranger")
	main._inv.gm_cards = true


func start() -> void:
	var loot = main.loot
	gift = ""
	if loot.hands().is_empty():
		gift = _highest()
		loot.cards[gift] = int(loot.cards.get(gift, 0)) + 1
		main.talk_said[GIVEN] = [1]
	hand = loot.hands()[0]
	kept = false
	won = []
	if gift == "":
		_page()
	_hold("give" if gift != "" else "in")


# --- its steps ---

func _given() -> void:
	_page()


func _back() -> String:
	return "keep" if what() == "trade" else super()


func _skipped() -> void:
	main.talk_said[DONE] = [1]


func _then(it: String) -> void:
	match it:
		"next":
			_go(2)
		"hand":
			main._inv._svc_press("cd_hand", RoyalCards.key_of(hand))
			_go(3)
		"trade", "keep":
			var loot = main.loot
			kept = it == "keep" or loot.hand_in(hand) != ""
			main._inv.cd_pick = ""
			if not kept:
				won = loot.won_hand.map(func(i): return loot.bag[int(i)])
				won.sort_custom(func(a, b): return float(a.get("value", 0)) > float(b.get("value", 0)))
			main.talk_said[DONE] = [1]
			main.save_now()
			_since = 0.0
			_go(4)
		"done":
			_over()


## Whether his page shows KEEP COLLECTING beside TRADE (services_anew.gd _cards).
func chooses() -> bool:
	return up() and what() == "trade"


# --- where things are ---

func thing() -> Rect2:
	if what() == "hand":
		var r: Rect2 = main._inv._sv().hand_r.get(RoyalCards.key_of(hand), Rect2())
		return _of(r) if r.has_area() else Rect2()
	return super()


func parts() -> Array:
	return [["trade", _of(main._inv._sv().trade_r)], ["keep", _of(main._inv._sv().keep_r)]] if what() == "trade" else []


func holes() -> Array:
	if what() != "next":
		return super()
	var out: Array = []
	for r in [hand["main"], hand.get("kicker", "")]:
		if r != "":
			out.append(_of(main._inv._sv().card_r[r]).grow(4.0))
	return out


func sides() -> Array:
	return {"next": ["right", "under"], "hand": ["right", "under", "over"], "trade": ["right", "over"]}.get(what(), [])


# --- what it says ---

func _one(r: String) -> String:
	return str(main.loot.royal["names"][r]["one"])


func _many(r: String) -> String:
	return str(main.loot.royal["names"][r]["many"])


static func _pieces(n: int, rarity := "") -> String:
	return "%s %s%s" % [COUNT[clampi(n, 0, 5)], rarity + " " if rarity != "" else "", "piece" if n == 1 else "pieces"]


## The hand in a sentence: "a pair of Queens", "three Kings", "two pairs", "a full house".
func _called(q: Dictionary) -> String:
	match str(q["kind"]):
		"pair":
			return "a pair of %s" % _many(q["main"])
		"three", "four":
			return "%s %s" % [q["kind"], _many(q["main"])]
		"twopair":
			return "two pairs"
	return "a full house"


## The same with "the".
func _the() -> String:
	return "the " + _called(hand).trim_prefix("a ")


## What a hand wins (royal_cards.gd hand_pays): "one rare piece of gear, made for level 6".
func wins(q: Dictionary) -> String:
	var p: Dictionary = RoyalCards.hand_pays(q)
	return "%s of gear, made for level %d" % [_pieces(p["n"], "rare" if int(p["rarity"]) == 2 else "magic"), main.loot.hand_level(q)]


## How many cards the hand takes, as the stranger keeps them: "both cards", "all three cards".
func _all_cards(of := "") -> String:
	var n: int = RoyalCards.hand_cards(hand).size()
	return "%s %scards" % ["both" if n == 2 else "all " + COUNT[n], of]


func line() -> String:
	match what():
		"next":
			match str(hand["kind"]):
				"twopair":
					return "YOU HOLD TWO PAIRS"
				"fullhouse":
					return "YOU HOLD A FULL HOUSE"
			return "YOU HOLD %s %s'S CARDS" % [COUNT[RoyalCards.hand_cards(hand).size()].to_upper(), _one(hand["main"]).to_upper()]
		"hand":
			return "TAP " + _the().to_upper()
		"trade":
			return "TRADE %s, OR KEEP COLLECTING" % _the().to_upper()
	return ""


func tells() -> String:
	match what():
		"next":
			return HOLDS[hand["kind"]]
		"hand":
			return "%s win%s %s." % [_the().left(1).to_upper() + _the().substr(1), "s" if hand["kind"] in ["pair", "fullhouse"] else "", wins(hand)]
		"trade":
			return "The stranger keeps %s.%s" % [_all_cards(), _more()]
	return ""


## What one card more would win.
func _more() -> String:
	var m: String = hand["main"]
	var up_: Dictionary = {"pair": {"kind": "three", "main": m}, "three": {"kind": "four", "main": m}, "fullhouse": {"kind": "four", "main": m}, "twopair": {"kind": "fullhouse", "main": m, "kicker": hand.get("kicker", "")}}.get(hand["kind"], {})
	if up_.is_empty():
		return " No other hand wins more gear."
	var p: Dictionary = RoyalCards.hand_pays(up_)
	return " With one more %s's card, the hand wins %s of gear." % [_one(m), _pieces(p["n"], "rare" if int(p["rarity"]) == 2 else "magic")]


# --- what is seen ---

func _flies(at: Vector2, big: float, _k: float) -> void:
	_thing({"icon": "card:" + gift}, at, big / 2.0)


## The gear won, large, with its modifiers; or the cards kept.
func _end(_all: Rect2) -> void:
	var rows: Array = []
	var cards: Array = RoyalCards.hand_cards(hand)
	if kept:
		_headed(rows, _called(hand).to_upper(), S.TEXT)
		_wrapped(rows, "%s stay with you." % _whose(), S.TEXT)
		rows.append([])
		_wrapped(rows, "The stranger trades a hand at any time.", S.TEXT)
	else:
		var loot = main.loot
		var it: Dictionary = won[0]
		_headed(rows, str(it["name"]).to_upper(), S.RARITY[clampi(int(it["rarity"]), 0, 3)])
		for l in loot.lines_of(it, "implicit"):
			_wrapped(rows, str(l), S.TEXT)
		for l in loot.lines_of(it):
			_wrapped(rows, str(l), S.CYAN)
		rows.append([])
		if won.size() > 1:
			for q in won.slice(1):
				_wrapped(rows, str(q["name"]).to_upper(), S.RARITY[clampi(int(q["rarity"]), 0, 3)])
			rows.append([])
		_wrapped(rows, "%s in your bag. The stranger keeps %s." % ["The %s is" % it["name"] if won.size() == 1 else "All %s pieces of gear are" % COUNT[won.size()], _all_cards()], S.DIM)
	_panel(rows, S.RARITY[clampi(int(won[0]["rarity"]), 0, 3)] if not kept else S.RIM, func(f: Rect2) -> void:
		var large := f.size.x > 150.0
		if not kept:
			_thing(won[0], f.get_center(), 3.0 if large else 2.0)
			_flash(f, S.RARITY[clampi(int(won[0]["rarity"]), 0, 3)])
			return
		# (the cards of the hand, two a row)
		var k := 2.0 if large else 1.0
		for i in cards.size():
			var row := i / 2
			var in_row := mini(2, cards.size() - row * 2)
			_thing({"icon": "card:" + cards[i]}, f.get_center() + Vector2((i % 2 - (in_row - 1) / 2.0) * 38.0 * k, (row - (ceili(cards.size() / 2.0) - 1) / 2.0) * 28.0 * k), k))


## "Both Queen's cards", "All four cards".
func _whose() -> String:
	var s: String = _all_cards(_one(hand["main"]) + "'s " if not hand.has("kicker") else "")
	return s.left(1).to_upper() + s.substr(1)
