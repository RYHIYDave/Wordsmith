## THE WORDS THE PAID HEROES UNLOCK (docs/design/class_words.md). His words, 11 Dec 2026: “I think what I would like to do is up the
## price of each character to $2.99 and tack on a word that the class unlocks as well.  Hexing probably for the warlock.” His picks:
## what buying does with the word, “Give it, and drop from floor 1 (Recommended)”; the Brawler's word, “Charging”; the Tinkerer's,
## “Smoking”. And, of a later Necromancer: “Obv the necromancer is going to use reaping so I'd like keep the current pool as strong as
## possible”: a word already in the game stays in everyone's pool exactly as it is; owning its hero only adds the one copy and lets it
## drop from floor 1. Only the brand-new words (Smoking, Charging) are owners' alone.
##   OWNERS ALONE, HEXING TOO (14 Dec 2026, in place of his pick of 11 Dec for Hexing): his words, “No we’re removing hexing and
##     giving it to the warlock, same as the other two classes”. Hexing comes out of the words everyone finds and is the Warlock's
##     own, as Smoking is the Tinkerer's and Charging the Brawler's (class_words.json `ownersOnly`; OWNERS_ONLY, below owned_words):
##     for a player who does not own the Warlock, Hexing, its Rank II and its melds are never among what a level gives (another word
##     the level gives in its place: as many words as before), and the bench refuses them; an owner as before (the one copy, Hexing
##     from floor 1, its melds at the bench). What a save already holds is kept and works. Reaping, for a later Necromancer, is not
##     named there and stays in everyone's pool.
##   THE TABLE (assets/words/class_words.json `of`): a hero -> the word it unlocks. One line each (a Necromancer -> Reaping later).
##   A WORD IS NEVER HANDED OVER, ONLY ADDED TO THE POOL (the owner, 28 Dec 2026: “From now on, I don't want any characters to start with any words in their inventory. If you have a new
##     character, there shouldn't be any words in your inventory. All it does is it takes that word and adds it to the pool.”): unlocking a hero, every hero of that player can find the word and
##     buy it at the wordsmith's, from level 6 on (loot.gd DAMAGE_ONLY_TO). The first word a hero has is the wordsmith's, home from level 1. check_no_words.gd.
##   FROM LEVEL 6 (loot.gd tilt_word, roll_word_stock): for a player who owns the hero, the word is one more among the words a level
##     gives (dropped, carried by monsters, on the wordsmith's shelf), wherever it is not among them already. A non-owner's game is
##     exactly as before: no roll is made for him that was not made before (save that Hexing is no longer among his words: OWNERS ALONE).
##   NO SHOP (a computer build, the checks without `--shop=fake`): nothing is locked, but nothing has been BOUGHT either, so no word
##     is given and none drops: the game is exactly as before. Only a store's purchase (or the stand-in's) unlocks a word. EXCEPT
##     on the iPhone and the Windows copy (an exported app, not the editor), where every paid hero counts bought until the iPhone
##     shop goes on: his word, 13 Dec 2026 (FREE_WITHOUT_SHOP, below sync()); on Android as well while every hero is open.
##   SMOKING (Dexterity), the Tinkerer's. In front: what it hits is Smoked 3 s: it loses sight of him beyond 2 tiles and misses 40%
##     of its blows (a boss half as often, and it never loses him). Behind: a Smoke Cloud 4 s where the attack lands; while he
##     stands in it, enemies outside it cannot target him. On a monster: its blows blind him, a dark vignette 1.5 s.
##   CHARGING (Strength), the Brawler's. In front: the attack first lunges him up to 3 tiles at what he aims at (or the nearest
##     enemy); after a lunge of 2 tiles or more it hits 25% harder. He never lunges into a pit or through a wall: the lunge goes only
##     as far as his body may stand. Not on a dodge or a jump: those move him already. Behind (his pick, 12 Dec 2026, Momentum being
##     Swift's Speed Burst again): OF THE UNSTOPPABLE, on use 2 s in which he cannot be knocked back, slowed or stopped (rooted,
##     held, frozen: hero.gd unstoppable), and takes 20% less damage. On a monster: it lunges at him before its blow.
##   MELDS: neither melds (words.gd NO_MELD): owners' words alone, a meld of one would be a word for everyone.
##   THE SWITCH: CLASS_WORDS, ON at his yes to the pictures (docs/mockups/class_words/); `--classwords=0` (or 1) for a run. Off,
##     nothing here is read: the words' tables, the drops, the cards and the save are exactly as before.
extends RefCounted

const Words := preload("res://scripts/words.gd")
## (THE SHOPS' VERSION, release.gd: a hero's word is in the pool only for whoever bought the hero; class_words.json `release` lays over the table)
const Release := preload("res://scripts/release.gd")
const FILE := "res://assets/words/class_words.json"

## (ON at his yes to the cards and the three films, 11 Dec 2026: “Yes, in tomorrow's update (Recommended)”)
static var CLASS_WORDS := true
static var _on = null
static var _t := {}
## (the heroes BOUGHT, class -> true, as the shop has them: sync(); none where there is no shop)
static var bought := {}
## (THE DAILY FLOOR, daily/daily_run.gd: what counts as bought while the day is played, the same for everyone; null: the shop's)
static var forced = null


## The switch, as this run has it (`--classwords=1` or `0` over CLASS_WORDS).
static func on() -> bool:
	if _on == null:
		_on = CLASS_WORDS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--classwords="):
				_on = a.split("=", true, 1)[1] == "1"
	return bool(_on)


static func T() -> Dictionary:
	if _t.is_empty():
		_t = JSON.parse_string(FileAccess.get_file_as_string(FILE))
		# (FINISHER, the Brawler's word with his combos on (heroes/brawler5.gd): given on buying him in Charging's place, Charging held
		# back (held_back); off, Finisher is nowhere in the game: its entries taken out as the file is read)
		if B5.on():
			_t["of"]["brawler"] = "finisher"
		else:
			for k in ["words", "page", "imbueLike", "color", "ramp", "glyph", "hud", "quips"]:
				(_t[k] as Dictionary).erase("finisher")
		if Release.on():
			(_t["of"] as Dictionary).merge(_t["release"]["of"], true)
		# (THE SIX WORDS OF THE HEROES' OWN and all their melds, with their own switch: hero_words.gd HERO_WORDS; off, in a test alone, they are nowhere in the game)
		if not load("res://scripts/hero_words.gd").switched():
			for c in (_t["of"] as Dictionary).keys():
				if _t["six"].has(_t["of"][c]):
					_t["of"].erase(c)
			for k in ["words", "page", "imbueLike", "color", "ramp", "hud", "quips"]:
				for w in _t["six"]:
					(_t[k] as Dictionary).erase(w)
		_smoke_texts()
	return _t


## (SMOKE CARD BOSS) Smoking's own texts as the table is read (the word's own card, the Lexicon, the first word's lesson): with the
## switch on, its frontText and behindText each told what a boss does; off, as in class_words.json (the file itself unchanged).
static func _smoke_texts() -> void:
	if not _t.has("words") or not (_t["words"] as Dictionary).has("smoking"):
		return
	var w: Dictionary = _t["words"]["smoking"]
	if not w.has("_frontText"):
		w["_frontText"] = str(w["frontText"])
		w["_behindText"] = str(w["behindText"])
	var on := smoke_card_boss_on()
	w["frontText"] = str(w["_frontText"]) + (" A boss always strikes you, and misses 20% of attacks." if on else "")
	w["behindText"] = str(w["_behindText"]) + (" A boss always strikes you." if on else "")


## (THE BRAWLER'S COMBOS: Finisher's switch)
const B5 := preload("res://scripts/heroes/brawler5.gd")
## (FINISHER's numbers)
static func FIN() -> Dictionary:
	return T()["finish"]


## The hero -> word table.
static func table() -> Dictionary:
	return T()["of"]


## The word a hero unlocks, or "".
static func word_of(cls: String) -> String:
	return str(table().get(cls, "")) if on() else ""


## One of the brand-new words (Smoking, Charging): owners' alone.
static func is_new(w) -> bool:
	return on() and w is String and T()["words"].has(w)


## The new words, in order (for his pouch: loot.gd held).
static func order() -> Array:
	return T()["words"].keys() if on() else []


## What the shop has bought, kept here (main.gd: as the shop starts and whenever it changes). No shop open: nothing bought; but on
## the iPhone and the Windows copy, an app with no shop, every hero counted bought (FREE_WITHOUT_SHOP, below).
static func sync(shop) -> void:
	bought = {}
	if forced != null:
		return
	if all_free(shop):
		for c in table():
			bought[str(c)] = true
		return
	if shop == null or not (bool(shop.get("on")) or Release.on()):
		return
	for c in shop.owned:
		bought[str(c)] = true


## THE IPHONE COUNTS EVERY PAID HERO BOUGHT UNTIL ITS SHOP GOES ON. His word, 13 Dec 2026, asked by pop-up: "The audit found that on
## your iPhone the game counts no hero as bought (its shop is still off), so Hexing's gift, Smoking, Charging and tonight's 53 class
## melds can't be had there at all. Until the iPhone shop is switched on, should the iPhone count all three paid heroes as bought, so
## you can play with their words and melds?" His pick: “Yes, in tonight's update (Recommended)”, as offered: "On the iPhone (and
## the Windows copy) every paid hero counts as bought until the iPhone shop goes on. ... Android is unchanged: there they still have
## to be bought."
##   So: in an EXPORTED app (not the editor: every check and film is as before) on iOS or Windows, with no shop open, every hero of
## the table counts bought (its word dropping from level 6, its melds at the bench). On Android too while every hero is open (28 Dec 2026, all_free); the heroes sold, the Play shop
## decides there, and one that failed to start hands nothing out. With the iPhone shop switched on (shop.gd IOS_SHOP, `--iosshop=1`)
## the shop decides again, as built, even if the App Store did not answer. `--shop=fake`: the stand-in shop is open, so as before.
##   For a check from the editor: `--asapp=iOS` (or Windows, Android) plays this run as an exported app on that system;
## `--freeowners=0` (or 1) for a run over the switch.
static var FREE_WITHOUT_SHOP := true
static var _free = null
static var _as_app = null


## The switch, as this run has it.
static func free_on() -> bool:
	if _free == null:
		_free = FREE_WITHOUT_SHOP
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--freeowners="):
				_free = a.split("=", true, 1)[1] == "1"
	return bool(_free)


## The system this run is an exported app on ("" in the editor), or the one `--asapp=` plays.
static func app_os() -> String:
	if _as_app == null:
		_as_app = OS.get_name() if OS.has_feature("template") else ""
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--asapp="):
				_as_app = a.split("=", true, 1)[1]
	return str(_as_app)


## Whether every hero's word is in the pool here: an exported app while every hero is open (shop.gd ALL_HEROES_OPEN), on iOS, Android and Windows alike (28 Dec 2026). The heroes sold again: on iOS
## and Windows as long as there is no shop there, on Android what is bought.
static func all_free(shop) -> bool:
	if not free_on() or not on() or Release.on():
		return false
	if load("res://scripts/shop.gd").ALL_HEROES_OPEN:
		return app_os() in ["iOS", "Android", "Windows"]
	if not app_os() in ["iOS", "Windows"]:
		return false
	if shop != null and (bool(shop.get("on")) or bool(shop.get("ios"))):
		return false
	return true


## HEXING THE WARLOCK'S ALONE (see the header: OWNERS ALONE). His words, 14 Dec 2026: “No we’re removing hexing and giving it to the
## warlock, same as the other two classes”. The words of the game's own that the table makes owners' alone, class_words.json
## `ownersOnly` (Hexing; a word of the table not named there, Reaping for a later Necromancer, stays in everyone's pool as before).
## For a player who does not own its hero, such a word, its Rank II and every meld made with it are never among what a level gives
## (loot.gd may_drop, drops_at, drop_ok: another the level gives in its place, so as many are given; the shelf, the jar's reward),
## and the bench and its hollows refuse them (words.gd meld_problem, inventory.gd _ws_problem). What his save already holds is his
## and works as before. OWNERS_ONLY, ON; `--ownersonly=0` (or 1) for a run. Off: Hexing in everyone's pool, as on 11 Dec.
static var OWNERS_ONLY := true
static var _owners_only = null
static var _melds52 = null


## The switch, as this run has it.
static func owners_only_on() -> bool:
	if _owners_only == null:
		_owners_only = OWNERS_ONLY
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--ownersonly="):
				_owners_only = a.split("=", true, 1)[1] == "1"
	return bool(_owners_only)


## (the checks: the switch thrown while the game runs)
static func set_owners_only(v: bool) -> void:
	_owners_only = v


## The game's own words this player may not be given: an owners'-only word whose hero he has not bought.
static func held_back() -> Array:
	var out: Array = []
	if not on():
		return out
	# (CHARGING HELD BACK with the Brawler's combos on: his words, 15 Dec 2026, “Hold onto it, maybe we’ll add it in later.  Maybe it
	# makes sense on one of the other new characters”: nobody is given it and nobody finds it; all of it stays in the game)
	if B5.on():
		out.append("charging")
	if not owners_only_on():
		return out
	var only: Array = T().get("ownersOnly", [])
	for c in table():
		var w := str(table()[c])
		# (THE SHOPS' VERSION: every word of the table, one line a hero, whoever adds it)
		if (only.has(w) or Release.on()) and not bought.has(c):
			out.append(w)
	return out


static var _wh := {}
static var _wh_of = null


## Is `w` (a word, its Rank II, or a meld with it) one of the words held back from this player?
static func withheld(w) -> bool:
	if not w is String:
		return false
	if Release.on():
		# (asked of every word of every foe as a floor is laid: kept for as long as the same heroes are bought)
		var who := str(bought.keys())
		if _wh_of != who:
			_wh_of = who
			_wh = {}
		if not _wh.has(w):
			_wh[w] = held_back().any(func(b): return _made_with(str(w), str(b)))
		return _wh[w]
	var back := held_back()
	if back.is_empty():
		return false
	for b in back:
		if _made_with(str(w), str(b)):
			return true
	return false


## Is `w` the word `b`, its Rank II, or a meld one of whose two words is `b`?
static func _made_with(w: String, b: String) -> bool:
	if w == b:
		return true
	if _melds52 == null:
		_melds52 = load("res://scripts/melds52.gd")
	var M: Dictionary = _melds52.T()
	var rk = M.get("rankOf", {}).get(w)
	if rk is Dictionary and str(rk.get("word", "")) == b:
		return true
	var of = M.get("of", {}).get(w)
	if of is Array and of.has(b):
		return true
	var of2 = Words.data().get("melds", {}).get("of", {}).get(w)
	return of2 is Array and of2.has(b)


## Why `w` may not go into the wordsmith's hollows for this player, in the game's own words; "" if it may.
static func lays_refused(w: String) -> String:
	if not withheld(w):
		return ""
	# (CHARGING HELD BACK with the Brawler's combos on: no new Charging melded, by an owner either; what is made already is kept.
	# The words are a placeholder for his yes: heroes/brawler5.gd BENCH)
	if B5.on() and _made_with(w, "charging"):
		return B5.BENCH
	for c in table():
		var b := str(table()[c])
		if held_back().has(b) and _made_with(w, b):
			if Release.on() and not load("res://scripts/shop.gd").heroes_for_sale().has(str(c)):
				return "%s does not meld" % str(Words.word(b)["name"])
			return "Only an owner of the %s melds %s" % [str(Words.data()["classes"].get(c, {}).get("name", c.capitalize())), str(Words.word(b)["name"])]
	return ""


## Why two words may not be melded by this player (one of them held back from him), or "".
static func meld_refused(a: String, b: String) -> String:
	var why := lays_refused(a)
	return why if why != "" else lays_refused(b)


## THE LEXICON'S OWN WORDS (the launch audit's `lexicon-hexing`; docs/audit/2026-12-15/lexicon-own-words/): each paid hero's word, as
## this table has it (`of`; a hero's word changed there, the Lexicon follows; lex_hidden, below): not in the Lexicon to a player who has neither bought the hero nor found the word; else as any word. OFF: the Lexicon as before.
## ON since 16 Dec 2026: shown the town's Lexicon today and after (no hero bought; the Warlock bought; all three bought, its CONTROL
## and STRIKE pages) and asked on 15 Dec whether it should go into the next update, his pick: “Yes, put it in (Recommended)”.
## `--lexiconownwords=0` (or `1`) turns it for a run (test_switches).
static var LEXICON_OWN_WORDS := true
static var _lex_own = null


static func lexicon_own_on() -> bool:
	if _lex_own == null:
		_lex_own = LEXICON_OWN_WORDS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--lexiconownwords="):
				_lex_own = a.split("=", true, 1)[1] == "1"
	return bool(_lex_own) and on()


## (the checks: the switch thrown while the game runs)
static func set_lexicon_own(v: bool) -> void:
	_lex_own = v


## Every paid hero's word, in the table's order, whether he owns the hero or not (the Lexicon: lex_hidden).
static func all_words() -> Array:
	var out: Array = []
	if not on():
		return out
	for c in table():
		var w := str(table()[c])
		if Words.data()["words"].has(w) and not out.has(w):
			out.append(w)
	return out


## The hero whose word `w` is ("" none).
static func hero_of(w: String) -> String:
	for c in table():
		if str(table()[c]) == w:
			return str(c)
	return ""


## The hero's name, as the game's classes have it ("Warlock").
static func hero_name(c: String) -> String:
	return str(Words.data()["classes"].get(c, {}).get("name", c.capitalize()))


## THE LEXICON'S OWN WORDS, one code for both Lexicons (the town's, inventory.gd; the start screen's, title.gd). His word: "The lexicon
## only shows words that you have found. So if you have words that you haven't bought and are not in the pool, you will have never found
## them. Therefore, you will never see them. Therefore, they don't need to be in the lexicon." So, the switch on: a paid hero's word
## (this table's) whose hero he has not bought, and that he has not found, is not in the Lexicon at all: no "?" for it, not counted.
## Bought, or found all the same (an old save's Hexing): on its page, as any word.
## `found` says whether he has found a word (each Lexicon its own test).
static func lex_hidden(w: String, found: Callable) -> bool:
	if not lexicon_own_on() or not all_words().has(w):
		return false
	return not bought.has(hero_of(w)) and not bool(found.call(w))


## (LEXICON_OWN_WORDS) The page a paid hero's word stands on when the game's pages have it nowhere, by the hero (so a word changed in
## the table, the Brawler's Finisher, stands where his word stood). Proposed, by what each word does (his yes awaited):
##   the Tinkerer's Smoking on CONTROL: it lays Smoke on the foe, who loses sight of you and misses, as Binding and Hexing rule the foe;
##   the Brawler's Charging on STRIKE: it changes how the blow lands, a lunge then a harder hit, as Heavy and Piercing do.
## (The Warlock's Hexing is on CONTROL in the game's own pages already.)
const LEX_PAGE := {"tinkerer": "CONTROL", "brawler": "STRIKE", "assassin": "STRIKE", "gladiator": "STRIKE", "spellslinger": "STRIKE", "cannoneer": "STRIKE", "cleric": "SPOILS", "demon": "SPOILS"}


## The hero whose word `w` was in class_words.json's own table, as the file has it (before the Brawler's combos put Finisher in
## Charging's place), or "".
static var _file_of := {}
static func _file_hero_of(w: String) -> String:
	if _file_of.is_empty():
		var raw = JSON.parse_string(FileAccess.get_file_as_string(FILE))
		_file_of = raw.get("of", {}) if raw is Dictionary else {}
	for c in _file_of:
		if str(_file_of[c]) == w:
			return str(c)
	return ""


## The Lexicon's pages: the game's, with each paid hero's word they lack laid on its page (LEX_PAGE), less the words hidden
## (lex_hidden). Off: the game's.
static func lex_pages(found: Callable) -> Array:
	var pages: Array = Words.data()["lexPages"]
	if not lexicon_own_on():
		return pages
	var on_pages: Array = []
	for p in pages:
		on_pages.append_array(p["words"])
	var laid := {}
	for c in LEX_PAGE:
		if not table().has(c):
			continue
		var w := str(table()[c])
		if Words.data()["words"].has(w) and not on_pages.has(w):
			if not laid.has(LEX_PAGE[c]):
				laid[LEX_PAGE[c]] = []
			laid[LEX_PAGE[c]].append(w)
	# (a word held back, no hero's now (Charging, with the Brawler's combos on): in the Lexicon only once this save has found it, an
	# old save's copy, on the page of the hero whose word the file first made it; never counted while not found)
	for w in held_back():
		if all_words().has(w) or on_pages.has(w) or not Words.data()["words"].has(w) or not bool(found.call(w)):
			continue
		var pg := str(LEX_PAGE.get(_file_hero_of(w), ""))
		if pg == "":
			continue
		if not laid.has(pg):
			laid[pg] = []
		if not (laid[pg] as Array).has(w):
			laid[pg].append(w)
	var out: Array = []
	for p in pages:
		var ws: Array = (p["words"] as Array) + laid.get(str(p["name"]), [])
		out.append({"name": p["name"], "words": ws.filter(func(x): return not lex_hidden(x, found))})
	return out


## The words to find ("N of M found"): the game's count; switch on, the words on its pages as lex_pages lays them.
static func lex_total(found: Callable) -> int:
	if not lexicon_own_on():
		return int(Words.data()["allWords"])
	var n := 0
	for p in lex_pages(found):
		n += (p["words"] as Array).size()
	return n


## The words found, as counted beside it: those on the pages that `found` says he has.
static func lex_found_count(found: Callable) -> int:
	var n := 0
	for p in lex_pages(found):
		for w in p["words"]:
			if found.call(w):
				n += 1
	return n


## The words this player owns a hero for (switch on), in the table's order.
static func owned_words() -> Array:
	var out: Array = []
	if not on():
		return out
	for c in table():
		if bought.has(c):
			out.append(str(table()[c]))
	return out


# --- into the game's tables, the switch on ---

## Into the words' tables (words.json, Words.data): each new word, its attribute, its page; and their numbers (`classWords`).
static func add_to(D: Dictionary) -> void:
	if not on():
		return
	var t := T()
	for id in t["words"]:
		D["words"][id] = t["words"][id]
		D["melds"]["attr"][id] = t["words"][id]["attr"]
		if D.has("page"):
			D["page"][id] = t["page"][id]
	D["classWords"] = {"smoke": t["smoke"], "charge": t["charge"], "finish": t["finish"]}


## Into the HUD's tables (hud.json): each one's colour, its names on a move, what it grows with.
static func add_hud(H: Dictionary) -> void:
	if not on():
		return
	for id in T()["words"]:
		H["word_color"][id] = T()["color"][id]
		H["words"][id] = T()["hud"][id]


## Into the loot's tables: each one's colour (loot.gd _words.color).
static func add_loot(words_tab: Dictionary) -> void:
	if not on():
		return
	for id in T()["words"]:
		words_tab["color"][id] = T()["color"][id]


## The gear a new word gives at the bench, as another word's (imbue.json `of`): Smoking as Fleeting's, Charging as Frenzied's.
static func imbue_as(w: String) -> String:
	return str(T()["imbueLike"].get(w, w)) if is_new(w) else w


# --- the words a level gives, the switch on ---

## (loot.gd) The words this owner may find here that the level does not give already: [] for anyone else.
static func extra_here(loot, here: Array) -> Array:
	var out: Array = []
	for w in owned_words():
		if not here.has(w):
			out.append(w)
	return out


## A word about to drop here (loot.gd tilt_word): for an owner, now and then one of his heroes' words in its place, so that each is as
## likely as any other word the level gives (one more among them). No roll for anyone else.
static func tilt(loot, w: String, rng: RandomNumberGenerator = null) -> String:
	if not on() or bought.is_empty():
		return w
	var here: Array = loot.drops_at(loot.power())
	# (none of them on the portal's levels 1 to 5: loot.gd early_level)
	var add := [] if loot.early_level() else extra_here(loot, here)
	if add.is_empty():
		return w
	var n := maxi(1, here.size())
	var roll: float = rng.randf() if rng != null else randf()
	if roll >= float(add.size()) / float(n + add.size()):
		return w
	return str(add[(rng.randi() if rng != null else randi()) % add.size()])


## (loot.gd roll_word_stock) The wordsmith's shelf's pool: for an owner, his heroes' words among it.
static func stock_pool(loot, pool: Array) -> Array:
	if not on() or bought.is_empty():
		return pool
	for w in extra_here(loot, pool):
		pool.append(w)
	return pool


# --- buying ---

## (main.gd _ready) A HERO SAVED BEFORE 28 DEC 2026, level 1 not done, with the words he was handed at his beginning: those in his pouch are taken back. One he has set in an attack or burned
## stays his, and so does every one of a hero past level 1. Nothing else could have given him a word: the ring is dark.
static func take_back(main) -> void:
	var loot = main.loot
	if on() and int(loot.cleared) <= 0 and not loot.ring_lit:
		for c in table():
			loot.words.erase(str(table()[c]))


## The line on a paid hero's card (class_cards.gd): "Adds HEXING to the words you can find"; "" for a hero with none, the switch off.
static func card_line(cls: String) -> String:
	var w := word_of(cls)
	if w == "":
		return ""
	return "Adds %s to the words you can find" % str(Words.word(w)["name"]).to_upper()


## (THE SHOPS' VERSION) What comes with a locked hero, in one line with the names; a hero without a word of his own says nothing of one. `line`: a save of his
## that waits for him ("Floor 7").
static func comes_with(cls: String, line := "") -> String:
	var nm: String = str(Words.data()["classes"].get(cls, {}).get("name", cls.capitalize()))
	if line != "":
		return "Your %s (%s) is safe. Buy the %s to play on." % [nm, line, nm]
	var w := word_of(cls)
	if w == "" or not Words.data()["words"].has(w):
		return "Buy the %s once, yours for good." % nm
	return "Buy the %s once, and all your heroes can find the word %s." % [nm, str(Words.word(w)["name"]).to_upper()]


## The colour of a word, for the cards.
static func color_of(w: String) -> Color:
	if T()["color"].has(w):
		# (its lettering a step lighter than its stone, to read on the card's blue)
		return Color(str(T()["color"][w])).lightened(0.3)
	# (a word of the game's own: its colour as the game has it, items.json)
	var C = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))["words"]["color"]
	return Color(str(C.get(w, "#7af8f0")))


# --- a move's numbers (words.gd resolve: `has` and `grows_by` its own) ---

## Smoking's and Charging's lines and numbers on a move: r.smoke (how often what it smokes misses), r.smoke_cloud (the cloud's
## seconds), r.charge (how much harder after a long lunge), r.unstoppable (its seconds).
static func resolve(r: Dictionary, front: Array, behind: Array, lines: Array, has: Callable, grows_by: Callable, ends := "") -> void:
	if not on():
		return
	var S: Dictionary = T()["smoke"]
	var C: Dictionary = T()["charge"]
	if has.call(front, "smoking"):
		r["smoke"] = minf(float(S["missMost"]), float(S["miss"]) + 0.001 * grows_by.call(front, "smoking"))
		lines.append("Smoking: every enemy hit is Smoked for %s s: a Smoked enemy strikes the nearest enemy instead of you, for %s of the hit, loses sight of you beyond %sm and misses %s of attacks." % [_n(S["secs"]), _p(S["turn"]), _n(S["sight"]), _p(r["smoke"])])
	if has.call(front, "charging"):
		r["charge"] = minf(float(C["moreMost"]), float(C["more"]) + 0.001 * grows_by.call(front, "charging"))
		lines.append("Charging: lunges you up to %sm at the enemy first; after a lunge of %sm or more, the attack deals %s more damage." % [_n(C["far"]), _n(C["min"]), _p(r["charge"])])
	if has.call(behind, "smoking"):
		r["smoke_cloud"] = minf(float(S["cloudMost"]), float(S["cloud"]) + float(S["cloudGrow"]) * grows_by.call(behind, "smoking"))
		lines.append("of Smoke: leaves a Smoke Cloud for %s s: enemies inside strike the nearest enemy instead of you, for %s of the hit. While you stand inside, enemies outside cannot target you." % [_n(snappedf(r["smoke_cloud"], 0.1)), _p(S["turn"])])
	# (FINISHER, with the Brawler's combos on: in front, every third use lands again; behind, every third use the harder)
	if B5.on() and has.call(front, "finisher"):
		var Fn: Dictionary = T()["finish"]
		var part: float = 1.0 if load("res://scripts/words.gd").meld_with(front, "finisher") == null else 0.75
		r["finisher"] = minf(float(Fn["againMost"]), float(Fn["again"]) * part + float(Fn["againGrow"]) * grows_by.call(front, "finisher"))
		lines.append("Finisher: %s lands again at once, for %s damage." % [ends if ends != "" else "every third use", _p(r["finisher"])])
	if B5.on() and has.call(behind, "finisher"):
		r["finishing"] = (1.0 if load("res://scripts/words.gd").meld_with(behind, "finisher") == null else 0.75) * float(T()["finish"]["more"])
		lines.append("of Finishing: %s deals %s more damage." % [ends if ends != "" else "every third use", _p(r["finishing"])])
	if has.call(behind, "charging"):
		r["unstoppable"] = float(C["unstoppable"])
		lines.append("of the Unstoppable: each use makes you Unstoppable for %s s: you cannot be knocked back, slowed or stopped, and take %s less damage." % [_n(C["unstoppable"]), _p(C["less"])])


static func _n(v) -> String:
	var f := float(v)
	return str(int(f)) if is_equal_approx(f, roundf(f)) else str(snappedf(f, 0.1))


static func _p(k) -> String:
	return "%d%%" % roundi(float(k) * 100.0)


# =====================================================================================================================
# IN HIS MOVES (hero.gd `cw`): the rules' own state, read by their looks (fx_class_words.gd)

var hero
var clock := 0.0
## (what his Smoking has smoked: instance id -> {m, t, k (its miss)})
var smoked := {}
## (his Smoke Clouds: {x, y, r, t, dur})
var clouds: Array = []
## (THE UNSTOPPABLE: its seconds left; and when it last shrugged something off, for its look)
var unstop_t := 0.0
var _shrug_again := 0.0
## (the last lunge: {from, to, t}; and the move whose blow is the harder for it, till when)
var lunge := {}
var charged := {}
## (FINISHER: each move's uses counted, whether its third's hits are Finisher's, and a hit landing again now (not again on itself);
## a monster's blows counted)
var fin_n := {}
var fin_live := {}
## (the repeats that have landed, all told: the checks')
var fin_landed := 0
## (the use whose FINISHER was last told: told once a use, not once a monster)
var fin_said := ""
## (a hit whose Finisher was settled when it was made, not as it lands: the Golem's blows, heroes/tinkerer.gd; null: the use's)
var fin_force = null
var _fin_busy := false
## (a monster's Smoking on him: the vignette's time)
var blind_t := 0.0
var _blind_again := 0.0
## THE CLASS MELDS AT WORK (class_melds_rules.gd), with their switch on (class_melds.gd); null off
var cm = null


func _init(h) -> void:
	hero = h
	if load("res://scripts/class_melds.gd").on():
		cm = load("res://scripts/class_melds_rules.gd").new(self)


func fresh_place() -> void:
	smoked = {}
	clouds = []
	lunge = {}
	charged = {}
	blind_t = 0.0
	if cm != null:
		cm.fresh()


func step(dt: float) -> void:
	clock += dt
	for id in smoked.keys():
		var s: Dictionary = smoked[id]
		s["t"] = float(s["t"]) - dt
		if s["t"] <= 0.0 or not is_instance_valid(s["m"]) or s["m"].dead:
			smoked.erase(id)
	for k in range(clouds.size() - 1, -1, -1):
		clouds[k]["t"] = float(clouds[k]["t"]) + dt
		if float(clouds[k]["t"]) >= float(clouds[k]["dur"]):
			clouds.remove_at(k)
	unstop_t = maxf(0.0, unstop_t - dt)
	_shrug_again = maxf(0.0, _shrug_again - dt)
	blind_t = maxf(0.0, blind_t - dt)
	_blind_again = maxf(0.0, _blind_again - dt)
	if not lunge.is_empty():
		lunge["t"] = float(lunge["t"]) + dt
		if float(lunge["t"]) > 0.6:
			lunge = {}
	if cm != null:
		cm.step(dt)


## Whether anything of these words is at work now (their looks drawn only then).
func busy() -> bool:
	return not (smoked.is_empty() and clouds.is_empty() and lunge.is_empty()) or unstop_t > 0.0 or blind_t > 0.0 or (cm != null and cm.busy())


static func S() -> Dictionary:
	return T()["smoke"]


static func C() -> Dictionary:
	return T()["charge"]


## THE UNSTOPPABLE (hero.gd): whether he is now; how much of a blow reaches him (20% less while he is); and what he shrugged off,
## shown (cwShrug, a cyan ripple at his feet), no oftener than every 0.3 s.
func unstoppable() -> bool:
	return unstop_t > 0.0


func hurt_k() -> float:
	return (1.0 - float(C()["less"])) * (cm.hurt_k() if cm != null else 1.0) if unstop_t > 0.0 else 1.0


func shrug() -> void:
	if _shrug_again > 0.0:
		return
	_shrug_again = 0.3
	hero._tell({"t": "cwShrug", "x": hero.world.x, "y": hero.world.y})
	# (THE CLASS MELDS: Floe's frost as it is shrugged off)
	if cm != null:
		cm.shrugged()


## (hero.gd hit_monster) How much harder a hit of move `i` is: the move just lunged 2 tiles or more.
func hit_k(i: int) -> float:
	var k := 1.0
	# (FINISHER behind: the third use's hits the harder)
	if _live(i) and not _fin_busy:
		k *= 1.0 + float(hero.loadout.r(i).get("finishing", 0.0))
	if charged.has(i) and clock <= float(charged[i]["until"]):
		return k * (1.0 + float(charged[i]["k"]))
	return k


## (hero.gd hit_monster) FINISHER in front: a hit of a move's third use lands again a moment after, for its share (not itself again).
func fin_again(m, i: int, frac: float, quiet: bool) -> void:
	if _fin_busy or not _live(i):
		return
	var again := float(hero.loadout.r(i).get("finisher", 0.0))
	if again <= 0.0:
		return
	# (the use this hit is of: its move's count of uses, and of the Golem's blows and the traps gone off; its word told once a use)
	var use := "%d:%d:%d:%d" % [i, int(fin_n.get(i, 0)), int(fin_n.get("golem%d" % i, 0)), int(fin_n.get("trap%d" % i, 0))]
	hero._after(float(T()["finish"]["after"]), func() -> void:
		if not is_instance_valid(m) or m.dead:
			return
		_fin_busy = true
		hero.hit_monster(m, i, frac * again, quiet)
		_fin_busy = false
		fin_landed += 1
		# (THE RISING WORDS: once a use, over the first monster its repeat lands on, at its own place)
		if fin_said != use:
			fin_said = use
			hero._tell({"t": "text", "x": m.world.x, "y": m.world.y, "text": "FINISHER", "color": "#9ff6ff"}))


## (hero.gd hit_monster) THE CLASS MELDS: how much harder a hit of move `i` on `m` is, of their twists (1 with them off).
func hit_m(m, i: int) -> float:
	return cm.hit_k(m, i) if cm != null else 1.0


## (hero.gd hit_monster) THE CLASS MELDS: whether a hit of move `i` on `m` is a certain critical, of their twists.
func sure(m, i: int) -> bool:
	return cm != null and cm.sure(m, i)


## (hero.gd hit_monster) A hit of move `i` landed on `m` (alive after it): Smoking smokes it.
func struck(m, i: int, r: Dictionary) -> void:
	var was: bool = smoked.has(m.get_instance_id())
	if float(r.get("smoke", 0.0)) > 0.0:
		var k: float = float(r["smoke"]) * (float(S()["boss"]) if smoke_boss(m) else 1.0)
		var fresh: bool = not smoked.has(m.get_instance_id())
		# (fresh in it, it lays about itself at once: turns)
		if fresh and turns(m) < 0 and not smoke_boss(m):
			m._cd = minf(m._cd, 0.1)
		smoked[m.get_instance_id()] = {"m": m, "t": float(S()["secs"]) * float(r.get("last", 1.0)), "k": k, "i": i}
		# (THE CLASS MELDS: which move Smoked it, and when, for their twists)
		if cm != null:
			smoked[m.get_instance_id()]["born"] = cm.clock
		hero._tell({"t": "cwSmoke", "m": m, "x": m.world.x, "y": m.world.y, "fresh": fresh})
		# (THE NEW SOUND BATCH, sfx.gd NEW_SOUNDS: its puff, as it is first smoked)
		if fresh:
			hero.sfx.play_new_gap("smoke_puff", 0.15, -4.0)
	if cm != null:
		cm.struck(m, i, r, was)


## (hero.gd _wake) What move `i` leaves where it lands, `rad` its reach: Smoking behind, a Smoke Cloud.
func wake(i: int, at: Vector2, rad: float) -> void:
	var r: Dictionary = hero.loadout.r(i)
	if float(r.get("smoke_cloud", 0.0)) <= 0.0:
		return
	var R := clampf(rad, float(S()["cloudR"]), float(S()["cloudRMost"]))
	for c in clouds:
		if Vector2(c["x"], c["y"]).distance_to(at) < 0.6:
			c["t"] = 0.0
			c["dur"] = float(r["smoke_cloud"]) * float(r.get("last", 1.0))
			c["i"] = i
			if cm != null:
				cm.laid(i, c, false)
			return
	clouds.append({"x": at.x, "y": at.y, "r": R, "t": 0.0, "dur": float(r["smoke_cloud"]) * float(r.get("last", 1.0)), "i": i})
	if cm != null:
		cm.laid(i, clouds[-1], true)
	hero._tell({"t": "cwCloud", "x": at.x, "y": at.y, "r": R})
	hero.sfx.play_new_gap("smoke_cloud", 0.3, -3.0)


## (hero.gd _cast, before its hits land) FINISHER: the uses of each move counted, his own (not echoes); the third's hits Finisher's,
## till the next use (not the Brawler's: his row is his own, heroes/brawler5.gd).
func cast(i: int) -> void:
	var r: Dictionary = hero.loadout.r(i)
	if hero.cls != "brawler" and (float(r.get("finisher", 0.0)) > 0.0 or float(r.get("finishing", 0.0)) > 0.0):
		fin_n[i] = int(fin_n.get(i, 0)) + 1
		# (THE HEROES FIRST: with a hero drawn new a tap's is the last hit of his combo, however long that is: heroes/combos.gd; every other use and hero, every third)
		var ends = _ends_combo() if i == 0 and Combos.is_new(hero.cls) else null
		fin_live[i] = bool(ends) if ends != null else int(fin_n[i]) % (3 - int(hero.hw.melds.count("shorter", i, 0.0)) if hero.hw != null else 3) == 0
	else:
		fin_live[i] = false


## (FINISHER on the tap of a hero drawn new) Whether this tap is the last of his combo. His kit says it where it counts its blows itself (`combo_ends`: null, this move of his has no combo); else it is
## counted here: a pause, and the next is the first again.
const Combos := preload("res://scripts/heroes/combos.gd")
var fin_row := {"n": 0, "t": -99.0}
func _ends_combo():
	if hero.kit != null and hero.kit.has_method("combo_ends") and not (hero.hw != null and hero.hw.melds.count("shorter", 0, 0.0) > 0.0):
		return hero.kit.combo_ends()
	var long: int = Combos.of(hero.cls)
	# (THE MELDS: ABRUPT, a hit shorter; NONSTOP, a longer pause: hero_melds_rules.gd)
	var pause: float = Combos.PAUSE
	if hero.hw != null:
		long = maxi(2, long - int(hero.hw.melds.count("shorter", 0, 0.0)))
		pause = hero.hw.melds.count("pause", 0, pause)
	if clock - float(fin_row["t"]) > 1.0 / (maxf(0.3, float(hero.loadout.r(0)["rate"])) * hero.attack_pace()) + pause or int(fin_n[0]) == 1:
		fin_row["n"] = 0
	fin_row["n"] = int(fin_row["n"]) % long + 1
	fin_row["t"] = clock
	return int(fin_row["n"]) == long


## (FINISHER) Whether a hit of move `i` now is a third's: as settled when it was made (fin_force), else its use's.
func _live(i: int) -> bool:
	return bool(fin_force) if fin_force != null else bool(fin_live.get(i, false))


## (heroes/tinkerer.gd, heroes/ranger.gd) FINISHER on what strikes after the use that made it: the Golem's own blows, counted each as
## it is made (not her whistles); the Ranger's traps, each as it goes off: whether this one is a third's, its hits landing again.
func blow(i: int, what := "golem") -> bool:
	var r: Dictionary = hero.loadout.r(i)
	if float(r.get("finisher", 0.0)) <= 0.0 and float(r.get("finishing", 0.0)) <= 0.0:
		return false
	var key := "%s%d" % [what, i]
	fin_n[key] = int(fin_n.get(key, 0)) + 1
	return int(fin_n[key]) % 3 == 0


## (hero.gd _boons) A use of move `i`: Charging behind, the Unstoppable: 2 s of it (its sound the batch's `momentum_on`: a
## rising whoosh over one heavy heartbeat, a bull bracing).
func used(i: int) -> void:
	var r: Dictionary = hero.loadout.r(i)
	if cm != null:
		cm.used(i, float(r.get("unstoppable", 0.0)) > 0.0)
	if float(r.get("unstoppable", 0.0)) <= 0.0:
		return
	var fresh := unstop_t <= 0.0
	unstop_t = maxf(unstop_t, float(r["unstoppable"]) * float(r.get("last", 1.0)))
	hero._tell({"t": "cwUnstoppable", "x": hero.world.x, "y": hero.world.y, "secs": unstop_t})
	if fresh:
		hero._tell({"t": "text", "x": hero.world.x, "y": hero.world.y, "text": "Unstoppable", "color": "#9ff6ff"})
	hero.sfx.play_new_gap("momentum_on", 0.6, -5.0)


## (hero.gd, heroes/kit.gd, heroes/brawler.gd: as an attack of move `i` begins, aimed at `at`) Charging in front: the lunge, up to
## CHARGE.far tiles at the enemy nearest where he aims (or the nearest to him, CHARGE.seek), stopping short of it, and only as far as
## his body may stand on the way: never into a pit, never through a wall. Where he lunged 2 tiles or more, the blow is the harder.
func begin(i: int, at: Vector2) -> void:
	if i < 0 or i > 1:
		return
	var r: Dictionary = hero.loadout.r(i)
	if float(r.get("charge", 0.0)) <= 0.0 or hero.monsters == null or hero.map == null:
		return
	# (THE CLASS MELDS: Headlong's lunge at the weakest; how far each lunges: class_melds_rules.gd)
	var foe = cm.lunge_target(i) if cm != null else null
	if foe == null:
		foe = _target(at, cm.lunge_seek(i, float(C()["seek"])) if cm != null else float(C()["seek"]))
	if foe == null:
		return
	var lost_before: bool = cm != null and cm.lost(foe)
	var to: Vector2 = foe.world - hero.world
	var room: float = to.length() - float(foe.r) - float(hero.RADIUS) - 0.25
	var want := minf(cm.lunge_far(i, foe, float(C()["far"])) if cm != null else float(C()["far"]), room)
	if want < 0.3:
		return
	var dir := to / to.length()
	var from: Vector2 = hero.world
	var went := 0.0
	var stepk := 0.1
	while went + stepk <= want + 1e-6:
		var p: Vector2 = from + dir * (went + stepk)
		if not hero._clear(p.x, p.y):
			break
		went += stepk
	if went < 0.3:
		return
	hero.world = from + dir * went
	hero._turn(dir)
	lunge = {"from": from, "to": hero.world, "t": 0.0, "far": went}
	if went >= float(C()["min"]) - 1e-6:
		charged[i] = {"until": clock + float(C()["keep"]), "k": float(r["charge"])}
	else:
		charged.erase(i)
	hero._tell({"t": "cwLunge", "x0": from.x, "y0": from.y, "x1": hero.world.x, "y1": hero.world.y, "far": went})
	if cm != null:
		cm.lunged(i, foe, from, hero.world, went, lost_before)
	# (the dodge's whoosh till the new sound batch, sfx.gd NEW_SOUNDS: his own charging strides)
	hero.sfx.play_new("lunge_charge", -3.0, "dodge", -6.0)


func _target(at: Vector2, seek := -1.0):
	var best = null
	var bd := INF
	for o in hero.monsters.list:
		if not is_instance_valid(o) or o.dead or o.state == "rise" or hero.monsters.shut_in(o):
			continue
		var d: float = o.world.distance_to(at)
		if d < 1.5 and d < bd:
			bd = d
			best = o
	if best != null:
		return best
	var near = hero.monsters.nearest(hero.world, float(C()["seek"]) if seek < 0.0 else seek)
	return near


## SMOKE FAIR (the launch audit's ten worst, 1; docs/audit/2026-12-15/smoke/): the card's rule asked by EVERY kind in the same place,
## monster.gd sees_hero, the one question each kind asks whenever it picks or keeps him as its target or aims at him (the old kinds'
## step, act1.gd's step and pick, every own-rules kind's own sight of him, the bosses' and their minions' scripts); and a monster
## that has lost him to smoke does not stand still: it goes to where it last saw him (monster.gd lost_way), and once inside his
## cloud it sees him, as the card says ("enemies outside it"). OFF: today's (only the old kinds ask, and stand still); `--smokefair=1`.
## ON, with the breather (`look` in class_words.json, smoke) at 2.5 s, at his yes of 20 Dec 2026, asked "Should the fair version go
## in? (Not tonight: it touches every monster, so it gets its own checks and goes out tomorrow.)": “Yes, fair version (Recommended)”.
static var SMOKE_FAIR := true

## SMOKE'S BOSSES: named fights that are not bosses in the floor files (elites there, and they stay so: their loot, bars, names, music
## and checks as they are), counted as bosses for Smoking's losing alone (hidden_from): they never lose him to his smoke. Asked on
## 20 Dec 2026, "Smoking's card says a boss never loses you in the smoke. Five named fights are not bosses in the game's code, so with
## the fair version they could lose her: the Troll Chieftain, the Mist Wolf, the two Keybearers and the Stoker. Should they count as
## bosses for Smoking, and never lose her?", his answer: “Yes”. And Smoked, they miss half as often, as a boss does (struck): asked the
## same day, "One more for Smoking. In her smoke a monster misses 40% of its attacks; a boss misses half as often, 20%. You said the
## Troll Chieftain, the Mist Wolf, the two Keybearers and the Stoker never lose her, like bosses. Should they also miss only 20%, like
## bosses?", he typed: “Yes”. (The class melds' own "not on bosses" are not part of this.)
const SMOKE_BOSSES := {
	"warchief": "the Troll Chieftain (floor 9)",
	"mistwolf": "the Mist Wolf (floor 9)",
	"keyblade": "the Keybearer of the Knife (floor 5)",
	"keyflame": "the Keybearer of the Flame (floor 5)",
	"stoker": "the Stoker (floor 3)",
}


## (SMOKE_BOSSES) Whether `m` counts as a boss for Smoking: a boss, or one of the five. Never loses him (hidden_from, the class melds'
## lost), and Smoked misses half as often (struck, the class melds' smoke).
static func smoke_boss(m) -> bool:
	return m != null and (bool(m.boss) or SMOKE_BOSSES.has(str(m.kind)))
static var _smoke_fair = null


static func smoke_fair_on() -> bool:
	if _smoke_fair == null:
		_smoke_fair = SMOKE_FAIR
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--smokefair="):
				_smoke_fair = a.split("=", true, 1)[1] == "1"
	return bool(_smoke_fair)


## (the checks: the switch thrown while the game runs)
static func set_smoke_fair(v: bool) -> void:
	_smoke_fair = v


## SMOKE CARD BOSS: Smoking's own texts (class_words.json frontText and behindText, as the table is read: _smoke_texts; the word's own
## card, the Lexicon, the first word's lesson) told what a boss does: in front, "A boss never loses sight of you and misses 20% of its
## attacks." (hidden_from: a boss never loses him; struck: its miss halved, smoke.boss: 0.4 x 0.5 under plain Smoke; the words in
## percent as cards speak since 20 Dec 2026, at his word of 21 Dec 2026); behind, "A boss can still target you."
## (hidden_from answers "not lost" for a boss before it looks at his clouds: monster.gd sees_hero and step go through it). The attack's
## card (resolve) as it was: there the front sentence found no room. ON since 21 Dec 2026, at his yes to its picture (off: the texts
## as they were). `--smokecardboss=0` (or `1`) for a run.
static var SMOKE_CARD_BOSS := true
static var _smoke_card_boss = null


static func smoke_card_boss_on() -> bool:
	if _smoke_card_boss == null:
		_smoke_card_boss = SMOKE_CARD_BOSS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--smokecardboss="):
				_smoke_card_boss = a.split("=", true, 1)[1] == "1"
	return bool(_smoke_card_boss)


static func set_smoke_card_boss(v: bool) -> void:
	_smoke_card_boss = v
	_smoke_texts()


## THE ONE QUESTION (SMOKE FAIR): may `m` not target him just now, for his Smoking (smoked and beyond its sight, or he in a Smoke
## Cloud and it outside)? A boss never loses him.
static func cannot_target(m, hero) -> bool:
	return hero != null and hero.get("_cw") != null and hero._cw.hidden_from(m)


## (monster.gd: whether `m` sees him to attack) Smoked, it has lost him beyond SMOKE.sight tiles; he in a Smoke Cloud, it outside
## it cannot target him. A boss never loses him to either.
func hidden_from(m) -> bool:
	# (a boss never loses him, to either: its fight is not to be stood out of; nor do the named fights of SMOKE_BOSSES)
	if smoke_boss(m):
		return false
	if smoked.has(m.get_instance_id()) and m.world.distance_to(hero.world) > float(S()["sight"]):
		return true
	for c in clouds:
		var mid := Vector2(c["x"], c["y"])
		if hero.world.distance_to(mid) <= float(c["r"]) and m.world.distance_to(mid) > float(c["r"]):
			return true
	return false


## SMOKE TURNS THEM ON EACH OTHER: which of his moves' smoke `m` stands in (Smoked by it, or inside a Smoke Cloud of his), or -1:
## in it, it strikes the enemy nearest to it, if its blow reaches one, in place of him (monster.gd _turned). A boss never, nor the
## named fights of SMOKE_BOSSES.
func turns(m) -> int:
	if (smoked.is_empty() and clouds.is_empty()) or smoke_boss(m):
		return -1
	if smoked.has(m.get_instance_id()):
		return int(smoked[m.get_instance_id()].get("i", 0))
	for c in clouds:
		if m.world.distance_to(Vector2(c["x"], c["y"])) <= float(c["r"]):
			return int(c.get("i", 0))
	return -1


## Whom it turns on: the enemy nearest to `m`, and how far that one's edge is, if no farther than `near` (it walks up to it), else null.
func beside(m, blow: float) -> Variant:
	var best = null
	var d := maxf(blow + 0.2, float(S()["near"]))
	for o in m.mgr.list:
		if o == m or not is_instance_valid(o) or o.dead or o.state == "rise" or o.waits or m.mgr.shut_in(o):
			continue
		var far: float = o.world.distance_to(m.world) - o.r
		if far < d:
			d = far
			best = o
	return null if best == null else [best, d]


## What one of its blows does to another: `turn` of HIS hit with the move the smoke is of, not its own blow's (that is made for a
## hero's life, and would be nothing to a monster's). It is his harm: his kill, his drops.
func turned_blow(m, o, i: int) -> void:
	o.damage(hero.side(o, hero.avg_hit(i, 1.0) * float(S()["turn"]), i), "phys", false, false, [], false, true, i)
	hero._tell({"t": "smokeTurned", "x": o.world.x, "y": o.world.y, "by": m})


## (hero.gd _hurt_by) A blow of `src`, Smoked: whether it misses (its share of the time). No roll for a blow of one not smoked.
func misses(src) -> bool:
	if src == null or not is_instance_valid(src) or not smoked.has(src.get_instance_id()):
		return false
	var s: Dictionary = smoked[src.get_instance_id()]
	# (THE CLASS MELDS: Wisp's sharp first second, Blackout's the lower his life; what a miss gives: class_melds_rules.gd)
	var miss: bool = randf() < (cm.miss_k(src, s) if cm != null else float(s["k"]))
	if miss and cm != null:
		cm.missed(src, s)
	# (SULLEN: what missed him in Smoke is owed in part: hero_melds_rules.gd)
	if miss and hero.hw != null:
		hero.hw.melds.run("miss", -1, {"m": src, "at": src.world, "dmg": (float(src.dmg_min) + float(src.dmg_max)) / 2.0})
	return miss


## (hero.gd: a monster's blow that struck him, `k` each word's share of it) Smoking on a monster blinds him a moment.
func on_blow(k: Callable, src = null, dmg := 0.0) -> void:
	if not on():
		return
	# (FINISHER on a monster: every third blow it lands, lands again)
	if B5.on() and k.call("finisher") > 0.0 and src != null and is_instance_valid(src) and not _fin_busy:
		var nb := int(src.get_meta("fin_n", 0)) + 1
		src.set_meta("fin_n", nb)
		if nb % 3 == 0 and dmg > 0.0:
			hero._after(float(T()["finish"]["after"]), func() -> void:
				if not hero.alive:
					return
				_fin_busy = true
				hero.hurt(dmg)
				_fin_busy = false)
	var now := false
	if k.call("smoking") > 0.0:
		if blind_t <= 0.0 and _blind_again <= 0.0:
			hero._tell({"t": "text", "x": hero.world.x, "y": hero.world.y, "text": "Blinded", "color": "#ff8a80"})
			hero.sfx.play_new("blinded", -3.0)
			now = true
		blind_t = float(S()["blind"])
		_blind_again = float(S()["blindAgain"])
	# (THE CLASS MELDS: his Unstoppable's twists on a blow, and a monster's: class_melds_rules.gd)
	if cm != null:
		cm.on_blow(k, src, dmg, now)


## (hero.gd _hurt_by) THE CLASS MELDS: how much harder a monster's blow is, of their twists (1 with them off).
func foe_k(k: Callable, src) -> float:
	return cm.foe_k(k, src) if cm != null else 1.0


## (hero.gd dodge_chance) THE CLASS MELDS: Slipstream's dodge in his cloud.
func dodge_more() -> float:
	return cm.dodge_more() if cm != null else 0.0


## THE CLASS MELDS: the game's moments handed on (last_words.gd killed, cast, dodge_surge; city_words.gd _copy_hit; monster.gd die).
func killed(m, i: int) -> void:
	if cm != null:
		cm.killed(m, i)


func surged(i: int) -> void:
	if cm != null:
		cm.surged(i)
	if hero.hw != null:
		hero.hw.melds.waved(i, hero.world)


func dodged(at: Vector2) -> void:
	if cm != null:
		cm.dodged(at)
	if hero.hw != null:
		for i in 3:
			if float(hero.loadout.r(i)["dodge_surge"]) > 0.0:
				hero.hw.melds.waved(i, at)


func copy_hit(o, i: int, kind: String) -> void:
	if cm != null:
		cm.copy_hit(o, i, kind)
	if hero.hw != null:
		hero.hw.melds.copied(o, i)


func died(m) -> void:
	if cm != null:
		cm.foe_died(m)
	if hero.hw != null:
		hero.hw.melds.died(m)


# --- a monster's Charging (monster.gd) ---

## (monster.gd, chasing him) A monster with Charging, `dist` from him and seeing him, within CHARGE.monsterSeek but out of its reach,
## lunges at him: up to CHARGE.monsterFar tiles, at CHARGE.monsterSpeed, stopping short of him and at whatever it may not stand on;
## not again for CHARGE.monsterAgain. Whether it is lunging (its step taken here).
static func monster_lunge(m, dt: float, dist: float, reach: float, los: bool) -> bool:
	if not on():
		return false
	var L: Dictionary = m.cw_lunge
	if not L.is_empty():
		var left: float = float(L["left"])
		var go := minf(left, float(C()["monsterSpeed"]) * dt)
		var p: Vector2 = m.world + Vector2(L["dx"], L["dy"]) * go
		if go <= 0.0 or not m.mgr.clear(p.x, p.y, minf(m.r, 0.42)):
			m.cw_lunge = {}
			_foe_end(m)
			return false
		m.world = p
		L["left"] = left - go
		if float(L["left"]) <= 0.01:
			m.cw_lunge = {}
			_foe_end(m)
		return true
	if m.cw_again > 0.0 or not los or m.word_share("charging") <= 0.0 or m.def.get("ranged", false):
		return false
	var hero = m.mgr.hero
	# (THE CLASS MELDS on a monster: how far it lunges from, how far, how soon again, and what its lunge does: class_melds_rules.gd)
	var CMR = hero._cw.cm if hero != null and hero.get("_cw") != null else null
	var seek: float = CMR.foe_seek(m, float(C()["monsterSeek"])) if CMR != null else float(C()["monsterSeek"])
	if dist > seek or dist <= reach + 0.6:
		return false
	var to: Vector2 = hero.world - m.world
	var far := minf((CMR.foe_far(m, float(C()["monsterFar"])) if CMR != null else float(C()["monsterFar"])) * m.word_share("charging"), dist - reach * 0.8 + (1.6 if CMR != null and m.word_share("runthrough") > 0.0 else 0.0))
	if far < 0.5:
		return false
	m.cw_lunge = {"dx": to.x / dist, "dy": to.y / dist, "left": far}
	m.cw_again = CMR.foe_again(m, float(C()["monsterAgain"])) if CMR != null else float(C()["monsterAgain"])
	if CMR != null:
		CMR.foe_lunge(m, m.world, m.world + Vector2(to.x / dist, to.y / dist) * far)
	m._tell({"t": "cwFoeLunge", "x0": m.world.x, "y0": m.world.y, "x1": m.world.x + to.x / dist * far, "y1": m.world.y + to.y / dist * far})
	m.mgr.sfx.play_new_gap("foe_lunge", 0.2, -4.0)
	return true


## (THE CLASS MELDS on a monster: its lunge ended, what it does where it ends: class_melds_rules.gd)
static func _foe_end(m) -> void:
	var hero = m.mgr.hero
	if hero != null and hero.get("_cw") != null and hero._cw.cm != null:
		hero._cw.cm.foe_lunge_end(m, m.world)
