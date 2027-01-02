## WARPS: SOME FLOORS GET A RULE OF THEIR OWN (`--warp=chains` forces one on every floor he goes to). A warp changes the FLOOR AND ITS
## ENEMIES, never the hero, his attacks or his potion; the floor's laying, its boss and the boss's fight stay.
##   WHEN: none on floors 1 to 5 (FROM); from there one floor in ONE_IN offers one; past floor 20 every floor. None in the last hall, nor on the Broken Tusk (UNFIT). A warp of a mechanic (`meet`)
##     is offered only to a player who has met that mechanic once (`met`, `knows`: kept with the player, main.gd talk_said), and never the same one twice running.
##   ROLLED AS HE COMES HOME, with the card itself (portal_run.gd deal), and kept with it: main.portal["warp"] = {id, level, took}: closing the app deals nothing new.
##   CHOSEN AT THE PORTAL, each time he goes through to that floor (warp_choice.gd): `took` true, the warped floor; false, the plain one.
##   ON THE FLOOR: `here`, its id, "" on every other; set as the floor is laid (main.gd _build: `enter`), so that a floor brought back is the same floor.
##   Its name on arrival (portal_run.gd arrive) and the map page say the warp again, in its one line (`line`).
## TEXTS: each names the thing and says what happens to it, with its number.
extends RefCounted

static var force := ""
static var here := ""
## (ONE WORD: which, while that warp is `here`)
static var word := ""
## (the checks: a dice of their own)
static var dice: RandomNumberGenerator = null
const Lay := preload("res://scripts/warps_lay.gd")
const Folk := preload("res://scripts/warps_folk.gd")
## (FEUD: the two kinds, while that warp is `here`; BOUNTY: its marked ones)
static var kinds: Array = []
static var _bounty = null
const FROM := 6
## (SIEGE: strongholds on the floor, its own among them)
const HOLDS := 3
const ONE_IN := 3
const ALWAYS_PAST := 20

## `meet`: the mechanic he must have met; `does`, `gives`: the choice at the portal; `line`: under the floor's name; `not_on`: cards it cannot be laid on.
## (the Broken Tusk fills itself with folk of its own once a floor is laid, and is one stair: no warp finds what it changes there)
const UNFIT := ["tusk"]
const ALL := {
	"chains": {"name": "CHAINS", "meet": "chained", "not_on": ["mooring"],
		"does": "Every rare and champion enemy on the floor is a Chained Foe. A Chained Foe has 100% more life and stands still until you break the chains.",
		"gives": "Up to 8 packs carry 1 rune. Such a pack leaves the rune once you free and defeat every Chained Foe in the pack.",
		"line": "Every rare and champion enemy is a Chained Foe"},
	"toll": {"name": "TOLL", "meet": "bells",
		"does": "The Muffled Bell stands near your arrival and 8 bells stand beside the way to the boss. Strike the Muffled Bell, then strike all 8 bells in time. Enemies rise out of the grey mist until then.",
		"gives": "The last bell leaves 8 pieces of gear and 9 runedust.",
		"line": "Strike the Muffled Bell, then all 8 bells in time"},
	"siege": {"name": "SIEGE", "meet": "holds", "not_on": ["millrace"],
		"does": "The floor holds 3 strongholds. Burn 1 to 3 runes on a stronghold's altar to open the door, then defeat 5 waves of enemies.",
		"gives": "Each stronghold leaves 3 runedust for 1 rune burned, 6 for 2 runes, 9 for 3 runes.",
		"line": "The floor holds 3 strongholds"},
	"crown": {"name": "CROWN", "meet": "cards", "not_on": ["tower"],
		"does": "16 groups of enemies on the floor serve the royals and wear a royal crest.",
		"gives": "The last enemy of each of the 16 groups leaves a royal card.",
		"line": "16 groups of enemies carry a royal card"},
	# (not in the garden: with a rift open there a frame costs half as much again as on the fullest plain floor; check_warps.gd cost)
	"tears": {"name": "BREACH", "meet": "tears", "not_on": ["tower", "gate", "mooring", "garden"],
		"does": "Up to 5 rifts to another land open on the floor, one after another. The next rift opens 5 seconds after the last rift closes.",
		"gives": "Each rift's guardian, once defeated, leaves a chest with 1 rare item.",
		"line": "Up to 5 rifts open, one after another"},
	"champions": {"name": "CHAMPIONS",
		"does": "The floor has no crowds. 30 more packs of enemies stand on the way to the boss. Every ordinary enemy is a champion with 900% more life and the power of 1 rune, and deals 30% less damage.",
		"gives": "Each of these champions leaves gear 2 times as often as an ordinary enemy.",
		"line": "No crowds, and every ordinary enemy is a champion with 900% more life"},
	# (not where twice as many would stand thicker than on the fullest plain floor, the garden, 102 within 14m: there 125 to 200; check_warps.gd count, `near`)
	"swarm": {"name": "SWARM", "not_on": ["garden", "millrace", "pinewood", "quarry", "ledge", "keep"],
		"does": "The floor has 2 times as many ordinary enemies. Each ordinary enemy has 50% less life and deals 30% less damage.",
		"gives": "Each ordinary enemy drops gold, gear and runes as often as on the plain floor, so the floor drops 2 times as much.",
		"line": "2 times as many ordinary enemies, each with 50% less life"},
	"oneword": {"name": "ONE WORD",
		"does": "Every enemy on the floor fights with the power of the %s rune. Only the boss and the crowds do not.",
		"gives": "An ordinary enemy leaves a rune 6 times as often, and every rune is %s.",
		"line": "Every enemy but the boss and the crowds fights with the power of %s"},
	"runaways": {"name": "RUNAWAYS", "not_on": ["fen", "mooring"],
		"does": "8 enemies on the floor are Runaways. A Runaway carries a sack of loot and never attacks. A Runaway runs from you for 4 seconds, then stands still for 2 seconds. A Runaway has 200% more life.",
		"gives": "Each Runaway you defeat leaves 2 pieces of gear and some gold.",
		"line": "8 Runaways carry sacks of loot and run from you"},
	"bounty": {"name": "BOUNTY",
		"does": "3 enemies beside the way to the boss have a bounty. Each enemy with a bounty has at least 100% more life.",
		"gives": "Defeat all 3 enemies with a bounty and a chest appears. The chest holds 3 rare items and 9 runedust.",
		"line": "3 enemies beside the way to the boss have a bounty"},
	"feud": {"name": "FEUD", "not_on": ["fen", "tower"],
		"does": "Two kinds of enemies on the floor fight each other. An enemy you hit fights you for 5 seconds. Each enemy of the two kinds has 50% more life. The crowds fight only you.",
		"gives": "Each enemy of the two kinds leaves gear 3 times as often, even when another enemy defeats that enemy.",
		"line": "Two kinds of enemies fight each other"},
}


## (main.gd _ready)
static func begin(main) -> void:
	force = str(main._arg("warp"))
	if not ALL.has(force):
		force = ""


# --- the roll ---

## (portal_run.gd deal) Floor `p["level"]` dealt: whether it offers a warp, and which.
static func roll(main, p: Dictionary) -> void:
	if main == null:
		return
	p.erase("warp")
	var rng := dice
	if rng == null:
		rng = RandomNumberGenerator.new()
		rng.randomize()
	var n := int(p["level"])
	if n < FROM or str(p["card"]) == "last" or (n <= ALWAYS_PAST and rng.randi_range(1, ONE_IN) != 1):
		return
	var can: Array = ALL.keys().filter(func(w): return fits(w, str(p["card"])) and knows(main, w))
	if can.size() > 1:
		can.erase(str(p.get("warped", "")))
	if can.is_empty():
		return
	var id: String = can[rng.randi_range(0, can.size() - 1)]
	p["warp"] = {"id": id, "level": n, "took": false}
	if id == "oneword":
		p["warp"]["word"] = draw_word(main, rng)
	p["warped"] = id


## (ONE WORD) A word a foe can fight with that may drop on his next floor.
static func draw_word(main, rng: RandomNumberGenerator) -> String:
	var L: Array = preload("res://scripts/foe_runes.gd").pool(main.loot)
	return str(L[rng.randi_range(0, L.size() - 1)])


## A line of warp `id`'s, its word in it.
static func text(id: String, key: String, w := "") -> String:
	var s := str(ALL[id][key])
	return s % str(preload("res://scripts/words.gd").word(w)["name"]).to_upper() if s.contains("%s") else s


static func fits(w: String, card: String) -> bool:
	return not UNFIT.has(card) and not (ALL[w].get("not_on", []) as Array).has(card)


## What the floor he goes to next offers, "" nothing.
static func offered(main) -> String:
	if not main.PortalRun._his(main):
		return ""
	var p: Dictionary = main.PortalRun.of(main)
	if force != "":
		p["warp"] = {"id": force, "level": int(p["level"]), "took": false, "word": main._arg("warpword") if main._arg("warpword") != "" else "fire"}
	return _of(p)


static func _of(p: Dictionary) -> String:
	var w = p.get("warp")
	return str(w["id"]) if w is Dictionary and ALL.has(str(w.get("id", ""))) and int(w.get("level", -1)) == int(p.get("level", 0)) else ""


## (warp_choice.gd) He has chosen.
static func take(main, yes: bool) -> void:
	var w = main.portal.get("warp")
	if w is Dictionary:
		w["took"] = yes


## (portal_run.gd restore) What was saved of it, as far as it is good.
static func restore(p: Dictionary, was: Dictionary) -> void:
	if was.has("warped"):
		p["warped"] = str(was["warped"])
	var w = was.get("warp")
	if w is Dictionary and _of(was) != "" and int(was["level"]) == int(p["level"]):
		p["warp"] = {"id": str(w["id"]), "level": int(w["level"]), "took": w.get("took", false) == true}
		if w["id"] == "oneword":
			if not preload("res://scripts/words.gd").data()["words"].has(str(w.get("word", ""))):
				p.erase("warp")
			else:
				p["warp"]["word"] = str(w["word"])


# --- what he has met ---

const KEY := "met %s"


## He has met mechanic `what` ("chained", "bells", "holds", "cards", "tears"): kept with the player.
static func met(main, what: String) -> void:
	if main != null and not main.talk_said.has(KEY % what):
		main.talk_said[KEY % what] = [1]


static func knows(main, w: String) -> bool:
	var what := str(ALL[w].get("meet", ""))
	if what == "" or main.talk_said.has(KEY % what):
		return true
	# (met before there were warps)
	match what:
		"chained":
			return main.loot.chained_told or not main.loot.chained_beaten.is_empty()
		"cards":
			return main.talk_said.has(preload("res://scripts/royal_lesson.gd").CARD)
		"tears":
			return main.loot.rift_told
		"bells":
			return main.quest1115 != null and str(main.quest1115.clapper) != ""
		"holds":
			return main.quest610 != null and (int(main.quest610.roll_pages) > 0 or main.quest610.roll_taught)
	return false


# --- on the floor ---

## (portal_run.gd _rank: a blow is a share of the hero there, whatever the enemy's own numbers say) How much of its blow `m` strikes on a floor of SWARM or CHAMPIONS.
static func blow_k(m) -> float:
	if here == "champions" and str(m.rarity) == Lay.WARPED:
		return Lay.CHAMP_BLOW
	if here == "swarm" and not m.elite and not m.champion and m.get("rabble") != true and int(m.pack_id) >= 0:
		return float(Lay.SWARM["dmg"])
	return 1.0


## (main.gd _build, before anything of the floor is laid) Which warp this place is under.
static func enter(main, where: String) -> void:
	here = ""
	kinds = []
	_bounty = null
	if not where.begins_with("floor") or not (main.PortalRun.active(main) or force != ""):
		return
	if force != "":
		here = force
		word = main._arg("warpword") if main._arg("warpword") != "" else "fire"
		return
	var w = main.portal.get("warp")
	if _of(main.portal) != "" and w.get("took", false) == true:
		here = str(w["id"])
		word = str(w.get("word", ""))


static func line() -> String:
	if here == "feud" and kinds.size() == 2:
		return "FEUD: Every %s and every %s fight each other" % kinds.map(func(k): return str(preload("res://scripts/who_lives.gd").kinds().get(k, {}).get("def", {}).get("name", k)).trim_prefix("The ").trim_prefix("Your "))
	return "%s: %s" % [ALL[here]["name"], text(here, "line", word)] if here != "" else ""


## (main.gd _build) The floor's foes dealt and grown, nobody carrying yet what falls here (foe_runes.gd settle comes next).
static func dealt(main, mdata: Dictionary) -> void:
	match here:
		"swarm":
			Lay.swarm(main, mdata)
		"crown":
			Lay.crown(main, mdata)
		"champions":
			Lay.champions(main, mdata)
		"chains":
			var packs := {}
			for m in mdata["monsters"]:
				if not _rare(m):
					continue
				# (TWICE THE LIFE, as the chained rare has)
				for k in ["life", "maxLife"]:
					m[k] = roundf(float(m[k]) * CHAINED_LIFE)
				packs.get_or_add(int(m["packId"]) if int(m.get("packId", -1)) >= 0 else -1000 - int(m["id"]), []).append(m)
			# (RUNE_PACKS of their packs carry one rune each, shown over every Chained Foe of the pack: pack_done; those with a rune already first)
			var ids: Array = packs.keys()
			var has := func(k): return packs[k].any(func(m): return not (m.get("carries", []) as Array).is_empty())
			ids.sort_custom(func(a, b): return has.call(a) and not has.call(b) or has.call(a) == has.call(b) and hash([main.visit_seed, a]) < hash([main.visit_seed, b]))
			var n := 0
			for k in ids:
				var w := []
				for m in packs[k]:
					w.append_array(m.get("carries", []))
				if w.is_empty():
					for m in packs[k]:
						w.append_array(m.get("words", []))
				if n >= RUNE_PACKS:
					w = []
				n += 1 if not w.is_empty() else 0
				for m in packs[k]:
					m["carries"] = w.slice(0, 1)


const CHAINED_LIFE := 2.0
const RUNE_PACKS := 8


## (loot.gd on_kill) Whether `m` leaves what it carries: on a floor of CHAINS a Chained Foe only as the last of its pack's.
static func pack_done(main, m) -> bool:
	if here != "chains" or m.boss or not (m.elite or m.champion) or int(m.pack_id) < 0:
		return true
	return not main._monsters.list.any(func(o): return is_instance_valid(o) and o != m and not o.dead and int(o.pack_id) == int(m.pack_id) and (o.elite or o.champion) and not o.boss)


## On a floor of CHAINS, one of a pack's Chained Foes, held or freed: the pack has one name and one rune over it, its leader's.
static func packed(m) -> bool:
	return here == "chains" and not m.boss and (m.elite or m.champion) and int(m.pack_id) >= 0


static var _led_at := -1
static var _led := {}


## Whether `m` is who leads its pack's Chained Foes, or is none of such a pack: the yellow leader, else the one with the most life to begin with; he fallen, the next.
static func leads(m) -> bool:
	if not packed(m):
		return true
	var f := Engine.get_process_frames()
	if _led_at != f:
		_led_at = f
		_led = {}
		for o in m.mgr.list:
			if is_instance_valid(o) and not o.dead and packed(o):
				var was = _led.get(o.pack_id)
				if was == null or _before(o, was):
					_led[o.pack_id] = o
	return _led.get(m.pack_id) == m


static func _before(a, b) -> bool:
	if (a.rarity == "leader") != (b.rarity == "leader"):
		return a.rarity == "leader"
	return a.max_life > b.max_life or a.max_life == b.max_life and int(a.id) < int(b.id)


## (main.gd _build, who lives there settled, before the floor's foes stand)
static func settled(main, mdata: Dictionary, files: String) -> void:
	if here == "feud":
		kinds = Folk.feud(main, mdata, files)


## (main.gd _build, the packs and the crowds laid)
static func laid(main, monsters, mdata: Dictionary) -> void:
	match here:
		"champions":
			Lay.more_champions(main, monsters, mdata)
		"runaways":
			Folk.runaways(main, monsters)
		"bounty":
			_bounty = Folk.bounty(main, monsters)
			main._place.add_child(_bounty)
		"feud":
			main._place.add_child(Folk.sides(main, monsters, kinds))


## (floor_keep.gd) Where the chest of BOUNTY stands, INF: nowhere yet; and the chest put back.
static func bounty_at(_main) -> Vector2:
	return _bounty.at if here == "bounty" and _bounty != null and is_instance_valid(_bounty) else Vector2.INF


static func bounty_back(at) -> void:
	if here == "bounty" and _bounty != null and is_instance_valid(_bounty):
		_bounty.count()
		if at is Array:
			_bounty.lay_chest(Vector2(float(at[0]), float(at[1])))


## One of a floor's rares or champions (never its boss).
static func _rare(m: Dictionary) -> bool:
	return not bool(m.get("boss", false)) and (bool(m.get("elite", false)) or bool(m.get("champion", false)))


## (main.gd _build, the other encounters laid) Each of them in chains where he stands (chained_rare.gd take).
static func chain_all(main) -> void:
	var CR = load("res://scripts/chained_rare.gd")
	var n := 0
	# (one rune a pack: what each carries has been settled for itself since it was dealt, foe_runes.gd settle)
	var rune := {}
	for m in main._monsters.list:
		if is_instance_valid(m) and not m.boss and m.pack_id >= 0 and m.chained == 0 and (m.elite or m.champion) and not m.carries.is_empty():
			rune.get_or_add(m.pack_id, m.carries.slice(0, 1))
			m.carries = rune[m.pack_id].duplicate()
	for m in main._monsters.list.duplicate():
		if not is_instance_valid(m) or m.dead or m.boss or m.chained != 0 or not (m.elite or m.champion):
			continue
		var cr = CR.new()
		cr.main = main
		cr.monsters = main._monsters
		cr.map = main.map
		cr.hero = main.hero
		cr.loot = main.loot
		cr.sfx = main.sfx
		main._place.add_child(cr)
		n += 1
		if cr.take(m, hash("chains %d %d" % [main.visit_seed, n])):
			main.chained_rares.append(cr)
		else:
			cr.queue_free()
	if main.chained_rare == null and not main.chained_rares.is_empty():
		main.chained_rare = main.chained_rares[0]
