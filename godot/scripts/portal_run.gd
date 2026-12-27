## THE PORTAL RUN: the new way to play in its next shape (one_run.gd RUN: town, one level, town). Who goes through the portal comes out
## at a place he has not chosen. Behind its switch, off; `--portalrun=1` for a run, and it turns RUN on with it.
##   LEVEL N. A hero goes 1, 2, 3 ... One level is one run: portal, horde, boss, the way home, town. The number never goes back; a new hero
##     begins at 1. It is his own deepest too: main.gd way_depth and loot.gd cleared count levels while the switch is on, `endless` those past 20.
##   LEVEL 1 is the prison's first floor, with its lesson. EVERY FIFTH is a big boss's place (BIG), round and round: 5 the Fleshmancer, 10 the
##     Drowned Eye, 15 the Censor, 20 the Moth, 25 the last hall, 30 the Fleshmancer again ...
##   ALL OTHERS ARE DEALT, like cards. A CARD IS ONE LINE IN CARDS: a floor to lay, one of its layings if only one will do, its boss, its name.
##     (A new land: its floor's files, and one line.) `deck` is the hero's own, shuffled, kept in his save. No card comes back before all have
##     been seen (level 1 is the first of them); a new shuffle never begins with the one he had last. A card too hard for a beginner waits for
##     level LATE_FROM (`late`).
##   DEALT AS HE COMES HOME (`home`), not as he walks up: an app closed and opened again does not deal anew.
##   ONE LEVEL HAS ONE BOSS (`one_boss`), the card's: the others who fought beside him on the way (SIDE) are not there, and nothing waits for
##     them: the Pinewood's hunt is none (its glade and its camp hold a crowd each: CROWDS), floor 2's gate and vault stand open (cell_row.gd), floor
##     5's temple too. A card whose boss was one of them (THE GREAT FURNACE, the Stoker) makes him the floor's: its own boss is not there, and his
##     fire bars the way to that hall till he falls (furnace.gd). Past 20 as well.
##   AS STRONG AS ITS NUMBER, not as the floor it is laid as: `power`, `strength`, `suit`, and who asks loot.gd power(). Past 20 it is RUN's own:
##     10% harder a level, 3% past the twentieth step (main.gd endless_tough).
##   NO QUESTS (QUESTS; `--portalquests=1` has the one-floor quests back, told on arrival: quests_one_floor.gd): no line, no log, no mark, no thing
##     of theirs on a floor, and nobody in town who asks or takes. A stronghold gives its runedust, the bells and the royals' cards what they gave.
##     The two stones stay, for the wordsmith's words and his melding: the Master Rune-stone (level 1), the Meldstone (level 5).
##     WHAT THEY GAVE, A LEVEL'S BOSS LEAVES: portal_gifts.gd.
##   ON ARRIVAL one thing is said, once: the boss's name, under the level's (`arrive`).
##   main.portal: {level: the one he goes to next, or is on; card: which; deck: the cards still to come, the next first; last: the ordinary card
##     he had last}. {} with the switch off: nothing of it is then asked, made or saved.
##   A SAVE from before it (`restore`): the level his floor was, and a deck of the places he has not been to. A floor left halfway he goes on on.
##     Switched off again he stands on the floor of his level, as RUN would have him; a level left halfway in another place is not opened then
##     (floor_keep.gd `level`), for the floor would be as strong as itself again: he is in his town.
## Its check: check_portal_run.gd. How hard the places are at levels 2 to 4: check_portal_fair.gd, tools/portal_fair.sh.
extends RefCounted

const Furnace := preload("res://scripts/portal_furnace.gd")

static var PORTAL_RUN := false
## (the one-floor quests: the muster roll, the feather, the Crier's jar, the city seals, the songbird, the knight-captain)
static var QUESTS := false

## THE DECK. `laying`: "", any of the floor's (new_floor.gd). `boss`: his kind. `name`: "", the floor's own. `late`: not before LATE_FROM.
const CARDS := {
	"prison": {"floor": 1, "laying": "", "boss": "warden", "name": ""},
	"yard": {"floor": 2, "laying": "", "boss": "headsman", "name": ""},
	"furnace": {"floor": 3, "laying": "", "boss": "stoker", "name": "The Great Furnace"},
	"ossuary": {"floor": 4, "laying": "", "boss": "amalgam", "name": ""},
	"quarry": {"floor": 6, "laying": "", "boss": "unfinished", "name": ""},
	"ledge": {"floor": 7, "laying": "", "boss": "queen", "name": ""},
	"canyon": {"floor": 8, "laying": "", "boss": "cantor", "name": ""},
	"pinewood": {"floor": 9, "laying": "", "boss": "stag", "name": ""},
	# (its own files on the same floor: main.gd _files_today; SHUT till its place's switch is on)
	"tusk": {"floor": 9, "laying": "", "boss": "warchief", "name": "The Broken Tusk"},
	"gate": {"floor": 11, "laying": "", "boss": "crier", "name": ""},
	"sewers": {"floor": 12, "laying": "", "boss": "ratking", "name": ""},
	"millrace": {"floor": 13, "laying": "", "boss": "scraper", "name": "", "late": true},
	"ward": {"floor": 14, "laying": "", "boss": "physician", "name": ""},
	"garden": {"floor": 16, "laying": "", "boss": "princess", "name": ""},
	"masque": {"floor": 17, "laying": "", "boss": "prince", "name": "", "late": true},
	"gallery": {"floor": 18, "laying": "", "boss": "gqueen", "name": ""},
	"keep": {"floor": 19, "laying": "", "boss": "gking", "name": ""},
	# (a graveyard of ships at low tide, the Chained One in the last of it: shore/ship_shore.gd; `off`: not dealt while its own switch is off, `--chainedshore=1`)
	"mooring": {"floor": 3, "laying": "mooring", "boss": "chained", "name": "The Last Mooring", "late": true, "off": true},
}
## EVERY FIFTH LEVEL, in turn. (LAST_HALL: the last hall is no floor of the twenty: assets/final, main.gd go_final)
const LAST_HALL := 25
const BIG := {
	"lair": {"floor": 5, "laying": "", "boss": "fleshmancer", "name": ""},
	"fen": {"floor": 10, "laying": "", "boss": "eye", "name": ""},
	"archive": {"floor": 15, "laying": "", "boss": "censor", "name": ""},
	"tower": {"floor": 20, "laying": "", "boss": "moth", "name": ""},
	"last": {"floor": LAST_HALL, "laying": "", "boss": "wsboss", "name": ""},
}
## A CARD WHOSE PLACE IS BEHIND A SWITCH OF ITS OWN is dealt to nobody while that is off (main.gd `--chiefjungle=1` opens the trolls' jungle).
static var shut := {"tusk": true}
const LATE_FROM := 6
## A HERO BEGINS IN TOWN, always (portal_town.gd, town_talk.gd: the first talk opens by itself, then the wheel, then level 1); true: on level 1, and he
## meets the wordsmith right after it (main.gd begins_below).
const BEGINS_ON_ONE := false
## HOME IS ALWAYS ONE TOWN, at every level, past 20 too: 1 the first (the castle hall), 2 the camp in the city, 3 the Shaft's Rim, which stay in the game out of
## reach (`--hometown=1|2|3` for us; 0: he moves on after levels 10 and 20, as he did). A hero saved in another wakes in this one, his chest and gold with him.
## WHAT STANDS ONLY ON THE RIM and does more than look good is its gate: the words laid there are burned into his next level past 20. Without it nobody finds the
## four words that are good for nothing else (door_words.gd `live`); what he had laid there is still burned into the next one he goes to.
const HOME := 1
const HOMES := {1: "town", 2: "camp", 3: "rim"}
static var home_town := HOME
## (as deep as the game's tables go: past it, RUN's own)
const DEEPEST := 20
## (who was fought beside a floor's boss, on the way to him; floor 2's Turnkey is a champion skeleton by his kind: `row`)
const SIDE := ["stoker", "warchief", "mistwolf", "keyblade", "keyflame"]

## (the level he is on, or was on last: main.gd last_floor)
static var played := 1
## NO BLOW OF ANYBODY'S, the big bosses' too, takes more than MOST of a hero whole, his life and his barrier (hero.gd _hurt_by); `most`: that, on a
## level of the portal's, else 0.
const MOST := 0.3
static var most := 0.0
## (the checks: the decks dealt by this number; less, by luck)
static var dice := -1
static var _rng: RandomNumberGenerator = null
## (the checks, WS_LEVEL=3, WS_CARD=furnace: whatever floor is built, and the test hero made for it, as level 3 of this card, or of the
## floor's own: check_portal_fair.gd)
static var as_level := 0
static var as_card := ""


## (main.gd _ready, before one_run.gd begin)
static func begin(main) -> void:
	if main._arg("portalrun") != "":
		PORTAL_RUN = main._arg("portalrun") == "1"
	if main._arg("portalquests") != "":
		QUESTS = main._arg("portalquests") == "1"
	if main._arg("hometown") != "":
		home_town = int(main._arg("hometown"))
	if PORTAL_RUN:
		load("res://scripts/one_run.gd").RUN = true
	_main = main
	# (NO LEVEL WITHOUT MUSIC: music.gd LENT)
	Music.LEND = main._arg("musiclent") == "1" if main._arg("musiclent") != "" else PORTAL_RUN
	as_level = int(preload("res://scripts/test_switches.gd").env("WS_LEVEL"))
	as_card = preload("res://scripts/test_switches.gd").env("WS_CARD")


static func on() -> bool:
	return PORTAL_RUN


## The cards that are dealt.
static func cards() -> Array:
	return CARDS.keys().filter(_is_open)


## (one whose place has a switch of its own is dealt only with it)
static func _is_open(c: String) -> bool:
	return not shut.has(c) and (not CARDS[c].get("off", false) or load("res://scripts/shore/ship_shore.gd").SHORE)


static func _is_card(c: String) -> bool:
	return (CARDS.has(c) and _is_open(c)) or BIG.has(c)


## Two cards may lie on one floor, each with its own files (9: the Pinewood, the trolls' jungle): whether the level he goes to, or is on, is
## another card than `id`. No level of the portal's: no.
static var _main = null
static func another(id: String) -> bool:
	return _main != null and is_instance_valid(_main) and active(_main) and here(_main) != card(id)


## The one town that is home, by its place's name; "" with the run off, or he moves.
static func home_name() -> String:
	return str(HOMES.get(home_town, "")) if PORTAL_RUN else ""


## A line of the game's that says floor: with the portal on a floor is a level.
static func named_level(s: String) -> String:
	return s.replace("FLOOR", "LEVEL").replace("floor", "level") if PORTAL_RUN else s


## Whether what floor he is on, and leads to, goes by his level: a hero of the run's own, not yet past 20 (then `endless` counts).
static func counts(main) -> bool:
	return PORTAL_RUN and int(main.endless) <= 0 and _his(main)


## Whether the floor he is on is a level of the portal's, past 20 too.
static func active(main) -> bool:
	return (PORTAL_RUN and _his(main)) or as_level > 0


static func _his(main) -> bool:
	return int(main.trial) <= 0 and main.daily == null and not main.practice


## Whether a floor's own quest is not told, laid or won here: the one switch, QUESTS.
static func mute(main) -> bool:
	return not QUESTS and active(main)


## The same in town too: nobody asks, nobody takes, no log.
static func quiet(main) -> bool:
	return not QUESTS and (on() or active(main))


## The cards that are dealt today.
static func in_deck() -> Array:
	return cards()


static func card(id: String) -> Dictionary:
	return CARDS[id] if CARDS.has(id) else BIG[id]


## The card of the floor he is on.
static func here(main) -> Dictionary:
	if as_level > 0:
		if as_card != "":
			return card(as_card)
		var f := int(main.map.depth) if main.map != null else 1
		for D in [CARDS, BIG]:
			for id in D:
				if int(D[id]["floor"]) == f:
					return D[id]
	return card(str(of(main)["card"]))


# --- the deal ---

static func is_big(lv: int) -> bool:
	return lv % 5 == 0


## The big boss's card at level `lv` (a fifth).
static func big_at(lv: int) -> String:
	return BIG.keys()[(lv / 5 - 1) % BIG.size()]


static func _shuffled(from: Array) -> Array:
	# (dice of its own: a floor's laying seeds the game's own by its visit's number)
	if _rng == null:
		_rng = RandomNumberGenerator.new()
		if dice >= 0:
			_rng.seed = dice
		else:
			_rng.randomize()
	var d := from.duplicate()
	for i in range(d.size() - 1, 0, -1):
		var j := _rng.randi_range(0, i)
		var t = d[i]
		d[i] = d[j]
		d[j] = t
	return d


## A new hero's: level 1.
static func fresh() -> Dictionary:
	return {"level": 1, "card": "prison", "deck": _shuffled(cards().filter(func(c): return c != "prison")), "last": "prison"}


## The hero's own, made if he has none yet (a new hero, a test hero).
static func of(main) -> Dictionary:
	if main.portal.is_empty():
		main.portal = fresh()
		# (whether one fell before him: the wordsmith's first words to him, town_talk.gd)
		main.portal["talk"] = {"after": int(main.deaths) > 0}
	return main.portal


## Level `lv` dealt into `p`: a fifth its big boss's card, any other the next of his deck.
static func deal(p: Dictionary, lv: int) -> void:
	p["level"] = lv
	if lv == 1:
		p["card"] = "prison"
		p["last"] = "prison"
		p["deck"] = (p["deck"] as Array).filter(func(c): return c != "prison")
		return
	if is_big(lv):
		p["card"] = big_at(lv)
		return
	var deck: Array = p["deck"]
	if deck.is_empty():
		deck = _shuffled(cards())
		# (never first the one he had last; nor one whose song is the one he has just heard)
		while str(deck[0]) == str(p["last"]) or "f%d" % int(CARDS[deck[0]]["floor"]) == str(p.get("sung", {}).get("song", "")):
			deck.append(deck.pop_front())
	var k := 0
	if lv < LATE_FROM:
		while k < deck.size() - 1 and CARDS[deck[k]].get("late", false):
			k += 1
	p["card"] = str(deck.pop_at(k))
	p["last"] = p["card"]
	p["deck"] = deck


# --- the runedust ---

## The strongholds pay runedust, and stand only on the floors 6 to 10: of the places dealt from level 6 on few have one. So the boss of a level from here on
## that has none leaves as much as the Fleshmancer (loot.gd on_kill; words.json melds.tune.fleshmancerDust).
const DUST_FROM := 6


static func leaves_dust(main) -> bool:
	if not PORTAL_RUN or not _his(main) or level(main) < DUST_FROM or main.is_home(main.place):
		return false
	var h = main.holds
	return h == null or not is_instance_valid(h) or "st" in h and (h.st as Array).is_empty()


# --- the songs ---

const Music := preload("res://scripts/music.gd")


## The song of `place` as he comes there (music.gd's keys). On a level of his: its own, or one lent that neither the level before played nor the next one has
## of its own, so that none is heard twice running; kept with the run ("sung"), so that a level opened again has the same.
static func song(main, place: String) -> String:
	if not Music.LEND or not place in ["final"] and not place.substr(1).is_valid_int() or place == "f0" or not _his(main):
		return main.music.song_of(place)
	var p := of(main)
	var was: Dictionary = p.get("sung", {})
	if str(was.get("place", "")) == place and int(p["level"]) - int(was.get("level", 0)) <= 1:
		return str(was["song"])
	var s: String = main.music.song_of(place, [str(was.get("song", "")), next_song(p)])
	p["sung"] = {"level": int(p["level"]), "place": place, "song": s}
	return s


## The next level's own song, as the deck lies; "" where nobody knows it yet.
static func next_song(p: Dictionary) -> String:
	var lv := int(p["level"]) + 1
	if is_big(lv):
		return "f%d" % int(BIG[big_at(lv)]["floor"])
	var deck: Array = p["deck"]
	if lv < LATE_FROM:
		for c in deck:
			if not CARDS[c].get("late", false):
				return "f%d" % int(CARDS[c]["floor"])
	return "" if deck.is_empty() else "f%d" % int(CARDS[deck[0]]["floor"])


## Home, level `lv` won: the next one dealt.
static func home(main, lv: int) -> void:
	var p := of(main)
	if int(p["level"]) == lv:
		deal(p, lv + 1)


# --- asked ---

static func level(main) -> int:
	return int(of(main)["level"])


## The floor his next level is laid as, or the level he is on; LAST_HALL the last hall.
static func floor_of(main) -> int:
	return int(card(str(of(main)["card"]))["floor"])


static func last_hall(main) -> bool:
	return floor_of(main) == LAST_HALL


## What the portal leads to: {level, floor, name, big, boss}. (The painted portal, portal.gd begin(pick), shows it.)
static func next(main) -> Dictionary:
	if not _his(main):
		# (a test hero, who has no deck: the floor his way leads to)
		var f: int = main.way_down()
		var own := own_card(f)
		return {"level": f, "floor": f, "name": name_of(own).to_upper(), "big": is_big(f), "boss": BIG_BOSS.get(own, "")}
	var p := of(main)
	var n := int(p["level"])
	var c := str(p["card"])
	return {"level": n, "floor": int(card(c)["floor"]), "name": name_of(c).to_upper(), "big": is_big(n), "boss": BIG_BOSS[c] if BIG.has(c) else ""}


const BIG_BOSS := {"lair": "THE FLESHMANCER", "fen": "THE DROWNED EYE", "archive": "THE CENSOR", "tower": "THE MOTH", "last": "THE WARPED WORDSMITH"}
static var _titles := {}


## A card's name: its own, or its floor's (its files' `title`).
static func name_of(id: String) -> String:
	var c := card(id)
	if str(c["name"]) != "":
		return str(c["name"])
	var f := int(c["floor"])
	if not _titles.has(f):
		var d = JSON.parse_string(preload("res://scripts/packed.gd").text(("res://assets/final" if f == LAST_HALL else "res://assets/floor%d" % f) + "/layout.json"))
		_titles[f] = str(d["title"].get("name", "")) if d is Dictionary and d.get("title") is Dictionary else ""
	return _titles[f]


## THE NAMES. Everywhere a floor is named, on it: "Level 7, the Hollow Wood"; in town the level alone: where it leads the wheel says. His own level,
## where the two could stand side by side: "Hero level 12". (By `main`: the level he is on. By a run as saved: the start screen, his card.)
static func name_here(main) -> String:
	return named(level_here(main), name_of(as_card) if as_level > 0 and as_card != "" else name_of(str(of(main)["card"])))


static func level_here(main) -> int:
	return as_level if as_level > 0 else level(main)


static func named(n: int, place: String) -> String:
	return "Level %d%s" % [n, ", " + preload("res://scripts/phone_words.gd").running(place) if place != "" else ""]


static func name_in(s: Dictionary) -> String:
	var e := int(s.get("endless", 0))
	var n: int = DEEPEST + e if e > 0 else clampi(maxi(int(s.get("way", 1)), int(s.get("cleared", 0)) + 1), 1, DEEPEST)
	var k = s.get("keep")
	var p = s.get("portal")
	if p is Dictionary and p.has("level"):
		n = int(p["level"])
	var place := ""
	if k is Dictionary and str(k.get("place", "")).begins_with("floor"):
		var f := int(str(k["place"]).trim_prefix("floor"))
		if not (p is Dictionary and p.has("level")):
			n = DEEPEST + e if e > 0 else f
		var c := str(p.get("card", "")) if p is Dictionary else ""
		if (CARDS.has(c) or BIG.has(c)) and int(card(c)["floor"]) == f:
			place = name_of(c)
		else:
			for D in [CARDS, BIG]:
				for id in D:
					if int(D[id]["floor"]) == f and not D[id].get("off", false):
						place = name_of(id)
	elif s.get("atBottom", false) == true:
		place = name_of("last")
	return named(n, place)


## Floor `f` is behind him: no card of it is still to come (one_run.gd lost: a quest left undone there).
static func past(main, f: int) -> bool:
	var p := of(main)
	if int(p["level"]) > DEEPEST:
		return true
	if floor_of(main) == f:
		return false
	if f % 5 == 0:
		return int(p["level"]) > f
	return not (p["deck"] as Array).any(func(c): return int(CARDS[c]["floor"]) == f)


# --- the floor laid as the card has it ---

## (main.gd _build, the map read) Its name on the way in; which of its layings, if the card says (asked by new_floor.gd too).
static func on_map(main, map) -> void:
	if active(main) and str(here(main)["name"]) != "":
		map.title = map.title.duplicate()
		map.title["name"] = str(here(main)["name"])
	Furnace.fire = {}
	Furnace.turned = false
	Furnace.chill = null
	if active(main) and str(here(main)["boss"]) == "stoker":
		Furnace.lay(map)


static func laying(main) -> String:
	return str(here(main)["laying"]) if active(main) else ""


## THE CROWDS in place of a floor's other bosses, where each stood: by the boss's kind, [the kind, how many beside their leader]. Yellow
## packs, so that the horde leaves them whole (horde.gd TURNED).
const CROWDS := {"warchief": [["brute", 6]], "mistwolf": [["wolf", 10], ["wolf", 8]]}
## (the glade has its chests; the camp has none: one where he stood, camp_chest.gd)
const CHEST := ["warchief"]
static var chest_at := Vector2.INF
## (the floor's gate is another boss's hall's, not his: doors.gd leaves it, and him, alone)
static var gateless := false


## ONE BOSS: `data` (the floor's monsters.json as read) with nobody of SIDE and no Turnkey in it, a crowd where the Pinewood's two stood; the
## card's own boss the floor's boss, if he was one of them.
static func one_boss(main, data: Dictionary, map) -> void:
	var boss := str(here(main)["boss"])
	var own = null
	var out: Array = []
	var stood: Array = []
	for m in data["monsters"]:
		if str(m["kind"]) == boss and not bool(m["boss"]):
			own = m
		elif SIDE.has(str(m["kind"])) or str(m.get("row", "")) == "turnkey":
			stood.append(m)
			continue
		if Furnace.cleared(map, int(m["packId"])):
			continue
		out.append(m)
	if own != null:
		out = out.filter(func(m): return not bool(m["boss"]))
		own["boss"] = true
		own["elite"] = false
		own["champion"] = false
		own["packId"] = -2
		# (two words of his own, and one he gives up, as every floor's boss: made his by `suit`)
		own["words"] = ["power", "swift"]
		own["carries"] = ["power"]
		var W := preload("res://scripts/words.gd")
		var SV := preload("res://scripts/shuffle_visit.gd")
		own["name"] = "The %s %s %s" % [W.word("power")["front"], W.word("swift")["front"], str(own["name"]).trim_prefix("The ")]
		for k in ["life", "maxLife"]:
			own[k] = roundf(float(own[k]) * (1.0 + SV.POWER_LIFE))
		for k in ["dmgMin", "dmgMax"]:
			own[k] = float(own[k]) * (1.0 + SV.POWER_DMG)
		own["speed"] = float(own["speed"]) * (1.0 + SV.SWIFT_PACE)
	data["monsters"] = out
	gateless = own != null and not map.doors.any(func(d): return str(d["kind"]) == "bossgate" and map.in_room(map.room(int(d["room"])), Vector2(float(own["x"]), float(own["y"]))))
	chest_at = Vector2.INF
	for m in stood:
		if CHEST.has(str(m["kind"])):
			chest_at = Vector2(floorf(float(m["x"])) + 0.5, floorf(float(m["y"])) + 0.5)
		for c in CROWDS.get(str(m["kind"]), []):
			_crowd(data, map, str(c[0]), int(c[1]), Vector2(float(m["x"]), float(m["y"])))


## A yellow pack of the floor's own `kind` at `at`: a leader and `n` with him, as strong as this floor's (game.ts spawn).
static func _crowd(data: Dictionary, map, kind: String, n: int, at: Vector2) -> void:
	var D: Dictionary = data["defs"].get(kind, {})
	var like = null
	var top := 0
	var pack: int = map.packs.size()
	for m in data["monsters"]:
		top = maxi(top, int(m["id"]))
		pack = maxi(pack, int(m["packId"]) + 1)
		# (one of its own for his looks and what else a record holds; a plain one before any other)
		if str(m["kind"]) == kind and (like == null or bool(like["champion"]) or bool(like["elite"])):
			like = m
	if D.is_empty() or like == null:
		return
	var SV := preload("res://scripts/shuffle_visit.gd")
	var deep := float(map.depth) - 1.0
	var taken: Array = data["monsters"].map(func(m): return Vector2(float(m["x"]), float(m["y"])))
	if chest_at != Vector2.INF:
		taken.append(chest_at)
	for i in n + 1:
		var lead := i == 0
		var d: Dictionary = like.duplicate(true)
		var p := _place(map, at, taken)
		taken.append(p)
		var life := roundf(float(D["life"]) * (1.0 + SV.DEPTH_LIFE * deep) * (SV.LEADER_LIFE if lead else 1.0))
		var blow := (1.0 + SV.DEPTH_DMG * deep) * (1.4 if lead else 1.0)
		d.merge({"id": top + 1 + i, "x": p.x, "y": p.y, "packId": pack, "name": str(D["name"]), "champion": false, "elite": lead, "rarity": "leader" if lead else "minion",
			"r": float(D["radius"]) * (1.12 if lead else 1.0), "life": life, "maxLife": life, "dmgMin": float(D["dmgMin"]) * blow, "dmgMax": float(D["dmgMax"]) * blow,
			"speed": float(D["speed"]), "shield": 0, "xp": roundf(float(D["xp"]) * (1.0 + 0.25 * deep) * (4.0 if lead else 1.0)), "words": [], "half": [], "carries": [],
			"seed": fposmod(float(like.get("seed", 0.5)) + 0.137 * i, 1.0), "animT": 0.31 * i}, true)
		# (two words, as a leader has them this deep: swapped for the level's own by `suit`)
		_reword(d, ["swift", "frenzied"], SV)
		if not lead:
			d["half"] = d["words"].duplicate()
		data["monsters"].append(d)


static func _place(map, at: Vector2, taken: Array) -> Vector2:
	for r in range(0, 9):
		for a in maxi(1, r * 6):
			var p := at + Vector2.from_angle(TAU * a / maxf(1.0, r * 6.0) + r * 0.7) * r * 0.95
			if map.fits(p.x, p.y, 0.55) and taken.all(func(q): return q.distance_to(p) > 0.95):
				return p
	return at


# --- as strong as its number ---

## The level the floor he is on is as strong as: 0, as the floor itself is (no floor of a portal's; past 20, which RUN reckons; its number its own).
static func other_level(main, floor_n: int) -> int:
	var n := as_level
	if n <= 0:
		if not counts(main) or main.in_endless:
			return 0
		n = level(main)
	if n > DEEPEST or floor_n < 1 or floor_n > DEEPEST:
		return 0
	# (its own number: only what is eased there too: EASE)
	return n if n != floor_n or (floor_n <= EASE_TO and (BEGINNER.has(n) or not _easing(str(here(main)["boss"])).is_empty())) else 0


## (loot.gd power) What is found on the floor he is on, and what the town sells after it, goes by; 0: as without the portal.
static func power(main, floor_n: int) -> int:
	return other_level(main, floor_n)


## How many words those of floor `f` have at level `n` (game.ts spawn): a leader, a guardian.
static func leader_words(n: int) -> int:
	return 2 if n >= 6 else 1


static func guard_words(n: int) -> int:
	return 3 if n >= 10 else (2 if n >= 3 else 1)


## Floor `f`'s foes as they are at level `n`, against its own files (monsters.gd strength): main.gd endless_strength, downward too.
static func strength(main, f: int, n: int) -> Dictionary:
	var S: Dictionary = main.strength_at(f, float(n), 1.0, float(n))
	S["words"] = main.loot.words_found_at(n)
	S["portal"] = n
	var e := ease_of(here(main), f, n)
	S["boss_dmg"] = float(S["dmg"]) * float(e[3])
	S["life"] *= float(e[0])
	S["dmg"] *= float(e[1])
	S["boss"] *= float(e[2])
	var b: float = BEGINNER.get(n, 1.0)
	S["dmg"] *= b
	S["boss_dmg"] *= b
	# (whole up to level EASE_TO, gone by EASED)
	var k := clampf(float(EASED - n) / float(EASED - EASE_TO), 0.0, 1.0)
	if k > 0.0:
		S["soft"] = {}
		for kind in SOFT:
			S["soft"][kind] = pow(float(SOFT[kind]), k)
	return S


## WHAT THE RULE ALONE DOES NOT MAKE FAIR, by its boss, measured at levels 2 to 4 (tools/portal_fair.sh): [its foes' life, their blows, its
## boss's life, his blows], times what the rule gives. Whole up to level EASE_TO, and less and less from there to the place's own number, where
## it is nothing (a place above its number has none).
const EASE_TO := 4
const EASED := 8
const EASE := {
	"headsman": [1.0, 1.0, 0.85, 0.9], "chained": [1.0, 1.0, 0.6, 1.0],
	"stoker": [1.0, 1.0, 0.65, 0.5], "unfinished": [1.0, 1.0, 0.65, 0.3], "queen": [1.0, 1.0, 0.6, 0.34], "cantor": [1.0, 1.0, 1.0, 0.35], "stag": [1.0, 1.0, 0.52, 0.31],
	"warchief": [1.0, 1.0, 0.42, 0.4], "crier": [1.0, 1.0, 0.85, 0.27], "ratking": [1.0, 1.0, 0.8, 0.2], "scraper": [1.0, 1.0, 0.9, 0.22], "physician": [1.0, 1.0, 0.9, 0.48], "princess": [1.0, 1.0, 0.36, 0.6],
	"prince": [1.0, 1.0, 0.9, 0.22], "gqueen": [1.0, 0.75, 0.68, 0.235], "gking": [1.0, 0.55, 0.3, 0.38],
}
## A LEVEL IN ONE GO IS MORE THAN ITS WAY AND ITS BOSS APART: a beginner, who has one word and three flasks, comes to the boss with what the way has left him
## (tools/portal_whole.sh). So at the first three levels of the deck every blow, foes', crowds' and boss's, is that much softer.
const BEGINNER := {2: 0.8, 3: 0.87, 4: 0.94}
## THE FOES A BEGINNER CANNOT ANSWER YET, their blows times that at levels 2 to 4 (wherever they stand; `soft`: monster.gd): the Firepot Throwers, who come six
## at a time and whose fires lie over each other on the floor for five seconds.
const SOFT := {"firepot": 0.5}
## (as he fights today, where his new fight's switch is off and its numbers do not do)
const EASE_TODAY := {"headsman": [1.0, 1.0, 1.0, 0.8], "amalgam": [1.0, 1.0, 1.0, 0.6], "unfinished": [1.0, 1.0, 0.65, 0.24], "stag": [1.0, 1.0, 0.52, 0.25], "princess": [1.0, 1.0, 0.36, 0.38]}
## (and at every level, his own too: his blows times that; ALWAYS_TODAY: as he fights where his new fight's switch is off)
const ALWAYS := {"censor": 1.15}
const ALWAYS_TODAY := {"censor": 0.7}
## (and at the level that is his floor's own number, where nothing is reckoned and he was harder than on the levels before it and after it: measured, twelve fights a hand)
const OWN_NUMBER := {"warchief": 0.85}


## (main.gd, the floor's monsters about to be laid) Its boss's blows eased where they are at every level.
static func always(main, monsters) -> void:
	var k := 1.0
	if active(main):
		var c := here(main)
		k = float(ALWAYS.get(str(c["boss"]), 1.0))
		if ALWAYS_TODAY.has(str(c["boss"])) and not load("res://scripts/anew.gd").new_fight({"kind": c["boss"]}):
			k = float(ALWAYS_TODAY[str(c["boss"])])
		if (as_level if as_level > 0 else level(main)) == int(c["floor"]):
			k *= float(OWN_NUMBER.get(str(c["boss"]), 1.0))
	if k == 1.0:
		return
	if monsters.strength.is_empty():
		monsters.strength = {"life": 1.0, "boss": 1.0, "dmg": 1.0, "xp": 1.0, "words": []}
	monsters.strength["boss_dmg"] = float(monsters.strength.get("boss_dmg", monsters.strength["dmg"])) * k


static func _easing(boss: String) -> Array:
	if EASE_TODAY.has(boss) and not load("res://scripts/anew.gd").new_fight({"kind": boss}):
		return EASE_TODAY[boss]
	return EASE.get(boss, [])


static func ease_of(c: Dictionary, f: int, n: int) -> Array:
	var e := _easing(str(c["boss"]))
	if e.is_empty() or n >= f and f > EASE_TO:
		return [1.0, 1.0, 1.0, 1.0]
	# (a floor no deeper than that: gone by level EASED)
	var to := f if f > EASE_TO else EASED
	var k := clampf(float(to - n) / maxf(1.0, float(to - EASE_TO)), 0.0, 1.0)
	return e.map(func(v): return pow(float(v), k))


## A floor's own list of foes (`data`, its monsters.json as read) made level `n`'s before anything is dealt from it, by the visit's number: the
## packs as big as level `n`'s (5% bigger a level: main.gd PACK_GROWTH), only ever fewer here (more: main.gd grow_packs); their words as many as
## level `n` gives, and of those found by then.
static func suit(main, data: Dictionary, f: int, n: int, seed: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("portal %d %d %d" % [seed, f, n])
	var packs := {}
	var order: Array = []
	for m in data["monsters"]:
		var id := int(m.get("packId", -1))
		var key := "p%d" % id if id >= 0 else "m%d" % int(m.get("id", 0))
		if not packs.has(key):
			packs[key] = []
			order.append(key)
		packs[key].append(m)
	var k: float = main.pack_growth(n) / main.pack_growth(f)
	var gone := {}
	var pool: Array = main.loot.words_found_at(n)
	for key in order:
		var L: Array = packs[key]
		if k < 1.0 and key.begins_with("p") and not L.any(func(m): return bool(m["boss"])):
			_fewer(L, maxi(1, roundi(L.size() * k)), gone)
		_reword_pack(L.filter(func(m): return not gone.has(int(m["id"]))), n, pool, rng)
	if not gone.is_empty():
		data["monsters"] = (data["monsters"] as Array).filter(func(m): return not gone.has(int(m["id"])))


## Pack `L` brought down to `n`: the furthest from its middle gone first; its leader, and who carries something, stay; one who has a partner
## (the masque's dancers) goes with it.
static func _fewer(L: Array, n: int, gone: Dictionary) -> void:
	var mid := Vector2.ZERO
	for m in L:
		mid += Vector2(float(m["x"]), float(m["y"]))
	mid /= L.size()
	var may: Array = L.filter(func(m): return str(m.get("rarity", "")) != "leader" and (m.get("carries", []) as Array).is_empty())
	may.sort_custom(func(a, b): return Vector2(float(a["x"]), float(a["y"])).distance_squared_to(mid) > Vector2(float(b["x"]), float(b["y"])).distance_squared_to(mid))
	var left := L.size()
	for m in may:
		if left <= n:
			return
		if gone.has(int(m["id"])):
			continue
		var a1 = m.get("a1")
		var mate := int(a1["partner"]) if a1 is Dictionary and a1.get("partner") != null else -1
		if mate >= 0:
			if left - 2 < maxi(1, n - 1):
				continue
			gone[mate] = true
			left -= 1
		gone[int(m["id"])] = true
		left -= 1


## One pack's words (or one's of no pack): as many as level `n` gives its rank, those of its own that are found by then kept.
static func _reword_pack(L: Array, n: int, pool: Array, rng: RandomNumberGenerator) -> void:
	var SV := preload("res://scripts/shuffle_visit.gd")
	var made := {}
	for m in L:
		var ws: Array = m.get("words", [])
		if ws.is_empty():
			continue
		var want := ws.size()
		if not bool(m["boss"]):
			if bool(m.get("champion", false)):
				want = guard_words(n)
			elif str(m.get("rarity", "")) in ["leader", "minion"]:
				want = leader_words(n)
		var key := "%s/%d" % [str(ws), want]
		if not made.has(key):
			var now: Array = ws.filter(func(w): return pool.has(w)).slice(0, want)
			var more: Array = SV.draw_words(pool.filter(func(w): return not now.has(w) and not (SV.ELEMENTS.has(w) and now.any(func(o): return SV.ELEMENTS.has(o)))), want - now.size(), rng)
			made[key] = now + more
		_reword(m, made[key], SV)


## `m` with the words `ws` in place of his own, and what they make of him (shuffle_visit.gd reworded, from his own numbers).
static func _reword(m: Dictionary, ws: Array, SV) -> void:
	if str(m["words"]) == str(ws):
		return
	var p0: float = SV.share(m, "power")
	var s0: float = SV.share(m, "swift")
	var name: String = SV.named(m, ws) if not bool(m["boss"]) and not bool(m.get("champion", false)) else _named(m, ws)
	m["name"] = name
	m["words"] = ws.duplicate()
	if not (m.get("half", []) as Array).is_empty():
		m["half"] = ws.duplicate()
	var p1: float = SV.share(m, "power")
	var s1: float = SV.share(m, "swift")
	var life := floorf(float(m["maxLife"]) / (1.0 + SV.POWER_LIFE * p0) * (1.0 + SV.POWER_LIFE * p1) + 0.5)
	m["life"] = life
	m["maxLife"] = life
	for k in ["dmgMin", "dmgMax"]:
		m[k] = float(m[k]) / (1.0 + SV.POWER_DMG * p0) * (1.0 + SV.POWER_DMG * p1)
	m["speed"] = float(m["speed"]) / (1.0 + SV.SWIFT_PACE * s0) * (1.0 + SV.SWIFT_PACE * s1)
	m["shield"] = floorf(life * SV.GUARD_SHIELD * SV.share(m, "guarding") + 0.5)
	if not (m.get("carries", []) as Array).is_empty():
		m["carries"] = (m["carries"] as Array).map(func(w): return w if ws.has(w) else ws[0])


## (a boss's or a guardian's name: the fronts of his words before his own)
static func _named(m: Dictionary, ws: Array) -> String:
	var W := preload("res://scripts/words.gd")
	var name := str(m.get("name", ""))
	var the := "The " if name.begins_with("The ") else ""
	var rest := name.substr(the.length())
	for w in m["words"]:
		var front := str(W.word(str(w))["front"]) + " "
		if rest.begins_with(front):
			rest = rest.substr(front.length())
	return the + " ".join(PackedStringArray(ws.map(func(w): return str(W.word(str(w))["front"])) + [rest]))


# --- the save ---

# --- said on arrival ---

const RINGS_BAKED := ["ledge_anew", "chapel_anew", "house_anew"]
## THE RINGS OF BEFORE, the waypoint's light let into a place's ground where he comes in and where the way went on: gone, the portal's light stands there
## (home_light.gd). Each place painted anew draws its own.
static func no_rings(main) -> void:
	var place = main.look.anew if main.look != null else null
	if place == null:
		return
	var L: Array = [place.get("_way"), place.get("_dais"), place.get("_dais_at")]
	if place.get("_ways") is Array:
		L.append_array(place.get("_ways"))
	for q in L:
		if q is Node2D and is_instance_valid(q):
			q.modulate.a = 0.0
	# (three have it baked into their ground, in a colour nothing else of theirs has (CYAN: src/art/ledge_kit.ts, bone_chapel.ts, quiet_house_kit.ts): there it
	# is a groove in the stone, no light)
	if RINGS_BAKED.any(func(d): return str(place.dir).contains(d)) and place._tones is ImageTexture:
		var i: Image = place._tones.get_image()
		if i != null and not i.is_empty():
			for y in 2:
				for x in i.get_width():
					var c := i.get_pixel(x, y)
					if c.h > 0.46 and c.h < 0.56 and c.s > 0.5 and c.v > 0.35:
						var g := c.get_luminance() * 0.42
						i.set_pixel(x, y, Color(g * 0.96, g * 0.93, g * 1.14))
			place._tones.update(i)


## (main.gd _build, the floor's name card up) The level's number, its name, and its boss's.
static func arrive(main, fc: Dictionary) -> void:
	if int(main.endless) <= 0:
		fc["level"] = "Level %d" % (as_level if as_level > 0 else level(main))
	if main.map != null and main.map.title.has("name") and str(here(main)["name"]) != "":
		fc["name"] = str(main.map.title["name"])
	var who: Array = []
	for m in main._monsters.list if main._monsters != null else []:
		if is_instance_valid(m) and m.boss and not m.dead:
			# (his own name, without the words he carries)
			var its := str(main._monsters._defs.get(str(m.kind), {}).get("name", m.title))
			who.append(its if its.to_lower().begins_with("the ") else "The " + its)
	if not who.is_empty():
		fc["aim"] = " and ".join(PackedStringArray(who))


# --- kept ---

static func save(main, run: Dictionary) -> void:
	if on() and not main.portal.is_empty():
		run["portal"] = main.portal.duplicate(true)


## (save.gd restore_run) His own; or, saved before there was a portal (or by the old way since), made for where he is.
static func restore(main, s: Dictionary) -> void:
	main.portal = {}
	if not on():
		return
	var past20 := int(main.endless) > 0
	var at: int = DEEPEST + int(main.endless) if past20 else clampi(maxi(int(main.way_depth), int(main.loot.cleared) + 1), 1, DEEPEST)
	# (the floor he was left on halfway; its boss down and he not yet home, the next is his already: way_depth, cleared)
	var k = s.get("keep")
	var kept := 0
	if k is Dictionary and str(k.get("place", "")).begins_with("floor") and (k.get("endless", false) == true) == past20:
		kept = int(str(k["place"]).trim_prefix("floor"))
	var p = s.get("portal")
	if p is Dictionary and _whole(p) and int(p["level"]) in [at, at - 1]:
		main.portal = {"level": int(p["level"]), "card": str(p["card"]), "deck": (p["deck"] as Array).map(func(c): return str(c)), "last": str(p.get("last", ""))}
		if int(p["level"]) < at and kept != floor_of(main):
			home(main, at - 1)
	else:
		# (the places he has not been to: past 20, all)
		var q := {"level": at, "card": "prison", "deck": _shuffled(cards().filter(func(c): return past20 or int(CARDS[c]["floor"]) >= at)), "last": ""}
		if not past20 and at > 1:
			q["last"] = own_card(at - 1)
		elif past20:
			q["last"] = own_card(int(main.endless_floor))
		if kept >= 1 and kept <= DEEPEST and (past20 or kept in [at, at - 1]):
			# (he goes on on it, and it is this level: the floor's own card)
			if not past20:
				q["level"] = kept
			q["card"] = own_card(kept)
			q["deck"] = (q["deck"] as Array).filter(func(c): return c != q["card"])
			if CARDS.has(q["card"]):
				q["last"] = q["card"]
		else:
			deal(q, at)
		main.portal = q
	# (what he has been told in town: town_talk.gd)
	if p is Dictionary and p.get("talk") is Dictionary:
		main.portal["talk"] = p["talk"].duplicate(true)
	if past20:
		main.endless_floor = floor_of(main)
	if not QUESTS and s.get("oneFloorQuests") != true:
		main.portal["old_quests"] = true


## The card of floor `f` with its own boss.
static func own_card(f: int) -> String:
	for D in [CARDS, BIG]:
		for id in D:
			if int(D[id]["floor"]) == f:
				return id
	return ""


static func _whole(p: Dictionary) -> bool:
	var num := func(v) -> bool: return v is float or v is int
	if not num.call(p.get("level")) or not (p.get("deck") is Array):
		return false
	var c := str(p.get("card", ""))
	var dealt := cards()
	return _is_card(c) and BIG.has(c) == is_big(int(p["level"])) and (p["deck"] as Array).all(func(v): return dealt.has(str(v)))
