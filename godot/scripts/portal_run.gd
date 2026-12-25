## THE PORTAL RUN: the new way to play in its next shape (one_run.gd RUN: town, one level, town). Who goes through the portal comes out
## at a place he has not chosen. Behind its switch, off; `--portalrun=1` for a run, and it turns RUN on with it.
##   LEVEL N. A hero goes 1, 2, 3 ... One level is one run: portal, horde, boss, the way home, town. The number never goes back; a new hero
##     begins at 1. It is his own deepest too: main.gd way_depth and loot.gd cleared count levels while the switch is on, `endless` those past 20.
##   LEVEL 1 is the prison's first floor, with its lesson. EVERY FIFTH is a big boss's place (BIG), round and round: 5 the Fleshmancer, 10 the
##     Drowned Eye, 15 the Censor, 20 the Moth, 25 the last hall (`final`), 30 the Fleshmancer again ...
##   ALL OTHERS ARE DEALT, out of the sixteen ordinary places (PLACES), like cards: `deck`, the hero's own, shuffled, kept in his save. None
##     comes back before all have been seen (level 1 is the first of them, so the first deck is the other fifteen, just enough to level 19);
##     a new shuffle never begins with the place he was in last. A place too hard for a beginner waits for level LATE_FROM (LATE).
##   DEALT AS HE COMES HOME (`home`), not as he walks up: an app closed and opened again does not deal anew.
##   AS STRONG AS ITS NUMBER, not as the floor it is laid as: `power`, `strength`, `suit`, and who asks loot.gd power(). Past 20 it is RUN's own:
##     10% harder a level, 3% past the twentieth step (main.gd endless_tough).
##   main.portal: {level: the one he goes to next, or is on; floor: the place it is (LAST_HALL the last hall); deck: the places still to
##     come, the next first; last: the ordinary place he was in last}. {} with the switch off: nothing of it is then asked, made or saved.
##   A SAVE from before it (`restore`): the level his floor was, and a deck of the places he has not been to. A floor left halfway he goes on on.
##     Switched off again he stands on the floor of his level, as RUN would have him; a level left halfway in another place is not opened then
##     (floor_keep.gd `level`), for the floor would be as strong as itself again: he is in his town.
## Its check: check_portal_run.gd. How hard the places are at levels 2 to 4: check_portal_fair.gd, tools/portal_fair.sh.
extends RefCounted

static var PORTAL_RUN := false

const PLACES := [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19]
const LAST_HALL := 21
const BIG := [5, 10, 15, 20, LAST_HALL]
## (in the deck only from level LATE_FROM on)
const LATE: Array = []
const LATE_FROM := 6
## (as deep as the game's tables go: past it, RUN's own)
const DEEPEST := 20

## (the level he is on, or was on last: main.gd last_floor)
static var played := 1
## (the checks: the decks dealt by this number; less, by luck)
static var dice := -1
static var _rng: RandomNumberGenerator = null
## (the checks, WS_LEVEL=3: whatever floor is built, and the test hero made for it, as level 3: check_portal_fair.gd)
static var as_level := 0


## (main.gd _ready, before one_run.gd begin)
static func begin(main) -> void:
	if main._arg("portalrun") != "":
		PORTAL_RUN = main._arg("portalrun") == "1"
	if PORTAL_RUN:
		load("res://scripts/one_run.gd").RUN = true
	as_level = int(preload("res://scripts/test_switches.gd").env("WS_LEVEL"))


static func on() -> bool:
	return PORTAL_RUN


## Whether what floor he is on, and leads to, goes by his level: a hero of the run's own, not yet past 20 (then `endless` counts).
static func counts(main) -> bool:
	return PORTAL_RUN and int(main.endless) <= 0 and int(main.trial) <= 0 and main.daily == null and not main.practice


# --- the deal ---

static func is_big(level: int) -> bool:
	return level % 5 == 0


## The big boss's place at level `level` (a fifth).
static func big_at(level: int) -> int:
	return BIG[(level / 5 - 1) % BIG.size()]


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
	return {"level": 1, "floor": 1, "deck": _shuffled(PLACES.filter(func(f): return f != 1)), "last": 1}


## The hero's own, made if he has none yet (a new hero, a test hero).
static func of(main) -> Dictionary:
	if main.portal.is_empty():
		main.portal = fresh()
	return main.portal


## Level `level` dealt into `p`: a fifth its big boss's place, any other the next of his deck.
static func deal(p: Dictionary, level: int) -> void:
	p["level"] = level
	if level == 1:
		p["floor"] = 1
		p["last"] = 1
		p["deck"] = (p["deck"] as Array).filter(func(f): return f != 1)
		return
	if is_big(level):
		p["floor"] = big_at(level)
		return
	var deck: Array = p["deck"]
	if deck.is_empty():
		deck = _shuffled(PLACES)
		# (never first the place he was in last)
		if int(deck[0]) == int(p["last"]):
			deck.append(deck.pop_front())
	var k := 0
	if level < LATE_FROM:
		while k < deck.size() - 1 and LATE.has(int(deck[k])):
			k += 1
	p["floor"] = int(deck.pop_at(k))
	p["last"] = int(p["floor"])
	p["deck"] = deck


## Home, level `level` won: the next one dealt.
static func home(main, level: int) -> void:
	var p := of(main)
	if int(p["level"]) == level:
		deal(p, level + 1)


# --- asked ---

static func level(main) -> int:
	return int(of(main)["level"])


## The place his next level is, or the level he is on; LAST_HALL the last hall.
static func floor_of(main) -> int:
	return int(of(main)["floor"])


static func last_hall(main) -> bool:
	return floor_of(main) == LAST_HALL


## What the portal leads to: {level, floor, name, big, boss}. (The painted portal, portal.gd begin(pick), shows it.)
static func next(main) -> Dictionary:
	var p := of(main)
	var n := int(p["level"])
	var f := int(p["floor"])
	var T: Dictionary = title_of(f)
	return {"level": n, "floor": f, "name": str(T.get("name", "")).to_upper(), "big": is_big(n), "boss": BIG_BOSS[f] if is_big(n) else ""}


const BIG_BOSS := {5: "THE FLESHMANCER", 10: "THE DROWNED EYE", 15: "THE CENSOR", 20: "THE MOTH", LAST_HALL: "THE WARPED WORDSMITH"}
static var _titles := {}


## A place's own card (its files' `title`).
static func title_of(f: int) -> Dictionary:
	if not _titles.has(f):
		var dir := "res://assets/final" if f == LAST_HALL else "res://assets/floor%d" % f
		var d = JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/layout.json"))
		_titles[f] = d.get("title", {}) if d is Dictionary and d.get("title") is Dictionary else {}
	return _titles[f]


## Floor `f`'s place is behind him: he has been there and will not be again before he is past 20 (one_run.gd lost: a quest left undone there).
static func past(main, f: int) -> bool:
	var p := of(main)
	if int(p["level"]) > DEEPEST:
		return true
	if int(p["floor"]) == f:
		return false
	if f % 5 == 0:
		return int(p["level"]) > f
	return not (p["deck"] as Array).has(f)


# --- as strong as its number ---

## The level the floor he is on is as strong as: 0, as the floor itself is (no floor of a portal's; past 20, which RUN reckons; its number its own).
static func other_level(main, floor_n: int) -> int:
	var n := as_level
	if n <= 0:
		if not counts(main) or main.in_endless:
			return 0
		n = level(main)
	return n if n != floor_n and n <= DEEPEST and floor_n >= 1 and floor_n <= DEEPEST else 0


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
	var e := ease_of(f, n)
	S["life"] *= float(e[0])
	S["dmg"] *= float(e[1])
	S["boss"] *= float(e[2])
	S["boss_dmg"] = float(S["dmg"]) / float(e[1]) * float(e[3])
	return S


## WHAT THE RULE ALONE DOES NOT MAKE FAIR, by place, measured at levels 2 to 4 (tools/portal_fair.sh): [its foes' life, their blows, its boss's
## life, his blows], times what the rule gives. Whole up to level EASE_TO, and less and less from there to the place's own number, where it is
## nothing (a place above its number has none).
const EASE_TO := 4
const EASE := {}


static func ease_of(f: int, n: int) -> Array:
	var e: Array = EASE.get(f, [1.0, 1.0, 1.0, 1.0])
	if n >= f:
		return [1.0, 1.0, 1.0, 1.0]
	var k := clampf(float(f - n) / maxf(1.0, float(f - EASE_TO)), 0.0, 1.0)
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
		main.portal = {"level": int(p["level"]), "floor": int(p["floor"]), "deck": (p["deck"] as Array).map(func(f): return int(f)), "last": int(p.get("last", 0))}
		if int(p["level"]) < at and kept != int(p["floor"]):
			home(main, at - 1)
	else:
		# (the places he has not been to: past 20, all)
		var deck: Array = PLACES.duplicate() if past20 else PLACES.filter(func(f): return f >= at)
		var q := {"level": at, "floor": 1, "deck": _shuffled(deck), "last": int(main.endless_floor) if past20 else at - 1}
		if kept >= 1 and kept <= DEEPEST and (past20 or kept in [at, at - 1]):
			# (he goes on on it, and it is this level)
			if not past20:
				q["level"] = kept
			q["floor"] = kept
			q["deck"] = (q["deck"] as Array).filter(func(f): return f != kept)
			if PLACES.has(kept):
				q["last"] = kept
		else:
			deal(q, at)
		main.portal = q
	if past20:
		main.endless_floor = floor_of(main)


static func _whole(p: Dictionary) -> bool:
	var num := func(v) -> bool: return v is float or v is int
	if not num.call(p.get("level")) or not num.call(p.get("floor")) or not (p.get("deck") is Array):
		return false
	var f := int(p["floor"])
	return (PLACES.has(f) or BIG.has(f)) and (p["deck"] as Array).all(func(v): return num.call(v) and PLACES.has(int(v)))
