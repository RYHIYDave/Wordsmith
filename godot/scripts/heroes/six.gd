## THE SIX NEW HEROES (HEROES6, off; `--heroes6=1` for a run, then `--cls=<id>`): the Necromancer, the Assassin, the Cannoneer, the Gladiator, the
## Cleric and the Spellslinger. Who each is stands in one table here (OF); what he does in heroes/<id>.gd on the frame they share (six_kit.gd);
## his stand-in look in heroes/<id>_look.gd; his weapon in six_arms.gd; his talents in six_tree.gd; his own pictures, as soon as they are baked, in
## six_art.gd. Off, nothing of them is anywhere: not in the classes, the moves, the finds, the cards or the shop.
##   FIVE GESTURES, the same for all: TAP, HOLD, SWIPE a plain roll (roll.gd), SWIPE AND HOLD the hero's one BIG move, a charge in three steps
##   or a channel (heroes/big/<id>.gd, on the frame every hero's shares:
##     aimed_move.gd). So HEROES6 on turns SWIPE_HOLD_ALL on with it (main.gd).
##   EVERY NUMBER A FIRST NUMBER: percents of attack damage. `even` (words.gd resolve) is what makes a hero's blows as hard as the others' at
##   the speed he strikes at, as words.gd EVEN is for theirs: the one number to turn when one of them is too strong or too weak.
extends RefCounted

const Words := preload("res://scripts/words.gd")

static var HEROES6 := false
## (the test page: none of them is for sale, all are there to be tried)
static var OPEN := false

const IDS := ["necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
## (whose seat is SHUT: he is on no card and in no list till his right figure is in; a save of his is kept in the file and is his again when the seat opens; `--sixshut=0`: nobody's)
static var SHUT := []


## Those of them who can be picked.
static func seats() -> Array:
	return IDS.filter(func(c): return not c in SHUT)


## body: whose pictures and clips stand in for his till his own are baked: [group, dungeon key, town key, clips.json name, card's hero]
const OF := {
	"necromancer": {
		"class": {"name": "Necromancer", "blurb": "Raises the dead. The dead do the work.", "primary": "int", "two": null, "attrs": {"str": 6, "dex": 8, "int": 14}, "starts": "staff"},
		"body": ["mage", "dungeon", "town", "mage", "mage"],
		"lines": {"arrival": ["So many dead. How generous.", "Lie still. I will call you.", "Nobody here is wasted."],
			"quips": ["Up.", "You will do.", "Again.", "Better dead than idle."]},
		"skills": [
			{"id": "ncreap", "name": "Reap", "kind": "melee", "icon": "reap", "dmg": 0.9, "even": 1.35, "range": 2.4, "verb": "REAP", "windup": 0.3, "follow": 0.32, "arc": true, "arcCos": 0.1,
				"desc": "Reap every enemy in a wide arc in front of you for 90% damage. What you kill rises as your skeleton for 6 seconds, up to 5. Each skeleton strikes when you strike, for 50% of your damage."},
			{"id": "ncburst", "name": "Boneburst", "kind": "sixspot", "icon": "boneburst", "dmg": 0.9, "even": 1.35, "cooldown": 5, "mana": 14, "range": 6.5, "radius": 1.6, "speed": 12, "verb": "SEND YOUR DEAD", "windup": 0.3, "follow": 0.4,
				"desc": "Your skeletons charge to a spot up to 6.5m away and burst, each for 90% damage within 1.6m. With no skeletons, one rises beside you instead."},
			{"id": "ncharvest", "name": "Harvest", "kind": "sixbig", "icon": "harvest", "dmg": 1, "even": 1.35, "cooldown": 15, "mana": 14, "range": 9, "radius": 2, "verb": "THROW THE SCYTHE",
				"desc": "Hold to charge, 3 steps. Your skeletons climb the blade. Let go: the scythe flies 5m, 7m or 9m and back, for 150%, 250% or 400% damage on the way out and 50% as much on the way back. Each skeleton on the blade adds 10%."}]},
	"assassin": {
		"class": {"name": "Assassin", "blurb": "Mark enemies with quick cuts. Then cash in.", "primary": "dex", "two": null, "attrs": {"str": 8, "dex": 14, "int": 6}, "starts": "wraps"},
		"body": ["brawler", "dungeon", "town", "brawler", "brawler"],
		"lines": {"arrival": ["Shh. They have not seen me.", "Who wants to go first?", "I count better than they do."],
			"quips": ["Behind you.", "Eight.", "Hold still.", "Too slow."]},
		"skills": [
			{"id": "asstab", "name": "Stab", "kind": "melee", "icon": "stab", "dmg": 1, "even": 1.2, "range": 2.5, "verb": "STAB", "windup": 0.1, "follow": 0.24,
				"desc": "Stab one enemy in front of you for 100% damage. Each hit leaves a mark for 4 seconds, up to 8 marks. When an enemy dies, the enemy's marks jump to the nearest enemy."},
			{"id": "aslast", "name": "Deathblow", "kind": "sixfoe", "icon": "lastone", "dmg": 0.6, "even": 1.2, "range": 5, "verb": "FINISH", "windup": 0.1, "follow": 0.3,
				"desc": "Step behind a marked enemy up to 5m away and use up the marks, for 60% damage each. If the enemy dies with marks to spare, step on to the next enemy. With no marks, step behind the nearest enemy and stab for 100% damage."},
			{"id": "asjuggle", "name": "Dagger Storm", "kind": "sixbig", "icon": "juggle", "dmg": 1, "even": 1.2, "cooldown": 15, "mana": 14, "range": 8, "radius": 0.3, "verb": "THROW THE KNIVES",
				"desc": "Hold to charge, 3 steps. Let go: 3, 6 or 9 knives fly 8m in a fan, for 60% damage and a mark each. Then the knives tear loose and fly back to you, for 60% damage to everything between."}]},
	"cannoneer": {
		"class": {"name": "Cannoneer", "blurb": "A ship's gun and too much gunpowder.", "primary": "str", "two": null, "attrs": {"str": 14, "dex": 8, "int": 6}, "starts": "greatsword"},
		"body": ["warrior", "dungeon", "town", "warrior", "warrior"],
		"lines": {"arrival": ["Mind your ears!", "Who left all this standing?", "Smells like work."],
			"quips": ["Fire in the hole!", "That one was a warning.", "Stand closer together!", "Ha!"]},
		"skills": [
			{"id": "cnshot", "name": "Cannonball", "kind": "projectile", "icon": "cshot", "dmg": 0.9, "even": 1.75, "range": 8, "radius": 0.35, "speed": 12, "verb": "FIRE", "windup": 0.33, "follow": 0.4,
				"desc": "Fire a cannonball for 90% damage. The cannonball bursts on hit, for 54% damage to enemies within 1.6m."},
			{"id": "cnkeg", "name": "Barrel", "kind": "sixspot", "icon": "keg", "dmg": 1, "even": 1.75, "cooldown": 4, "mana": 16, "range": 2.5, "radius": 2.5, "verb": "SET DOWN A BARREL", "windup": 0.24, "follow": 0.36,
				"desc": "Set down a barrel of powder at your feet. The barrel explodes after 3 seconds, or when your cannonball explodes near the barrel, for 100% damage within 2.5m. Holds 3 charges."},
			{"id": "cnbig", "name": "Broadside", "kind": "sixbig", "icon": "cbig", "dmg": 1, "even": 1.75, "cooldown": 15, "mana": 14, "range": 9, "radius": 4, "verb": "FIRE A BROADSIDE",
				"desc": "Hold to load, 3 steps, and aim a ring up to 9m away. You load while you walk, and stop to fire. Let go: 200%, 330% or 520% damage within 2m, 3m or 4m. Barrels in the ring explode too. The shot throws you back."}]},
	"gladiator": {
		"class": {"name": "Gladiator", "blurb": "Fight in style. The crowd pays you back.", "primary": "str", "two": ["str", "dex"], "attrs": {"str": 11, "dex": 11, "int": 6}, "starts": "greatsword"},
		"body": ["warrior", "dungeon", "town", "warrior", "warrior"],
		"lines": {"arrival": ["Are you watching?", "A small arena. It will do.", "Make some noise!"],
			"quips": ["For you!", "Did you see that?", "Louder!", "Next!"]},
		"skills": [
			{"id": "glthrust", "name": "Thrust", "kind": "melee", "icon": "thrust", "dmg": 1, "even": 1.35, "range": 2.1, "verb": "STRIKE", "windup": 0.2, "follow": 0.3, "arc": true, "arcCos": 0.707,
				"desc": "Hit every enemy straight in front of you for 100% damage. Each hit wins favour. Stylish hits win 3 times the favour: right after a roll, on an enemy about to strike, on two or more enemies at once, or a kill."},
			{"id": "glfinish", "name": "Showstopper", "kind": "sixround", "icon": "finish", "dmg": 1, "even": 1.35, "range": 0, "radius": 2.2, "verb": "FINISH", "windup": 0.3, "follow": 0.45,
				"desc": "Use your favour to throw every enemy near you into the air: 90% damage from 33% favour, 150% damage from 67%, 240% damage at full favour. With less, you salute, and your next hit is stylish."},
			{"id": "gldiscus", "name": "Discus", "kind": "sixbig", "icon": "discus", "dmg": 1, "even": 1.35, "cooldown": 15, "mana": 14, "range": 10, "radius": 0.5, "verb": "THROW YOUR SHIELD",
				"desc": "Hold to charge, 3 steps. Let go: your shield leaps between enemies, 3, 5 or 8 hits for 120%, 170% or 240% damage each, and comes back with 5 favour."}]},
	"cleric": {
		"class": {"name": "Cleric", "blurb": "Iron on a chain and a wall of light.", "primary": "str", "two": ["str", "int"], "attrs": {"str": 11, "dex": 6, "int": 11}, "starts": "greatsword"},
		"body": ["warrior-hammer", "hammer", "hammerTown", "warrior:hammer", "warrior"],
		"lines": {"arrival": ["I am here now. You may start praying.", "Stand behind me.", "There is work here."],
			"quips": ["Kneel.", "Not one step.", "Enough.", "Be judged."]},
		"skills": [
			{"id": "clswing", "name": "Flail", "kind": "melee", "icon": "flail", "dmg": 1, "even": 1.6, "range": 2.6, "verb": "FLAIL", "windup": 0.36, "follow": 0.34, "arc": true, "arcCos": -0.2,
				"desc": "Three blows in turn: the flail in a wide arc for 110% damage, your shield for 90% that slows enemies by 30%, then the flail straight ahead up to 3.4m for 170%. Nothing can push you out of a blow."},
			{"id": "clward", "name": "Ward", "kind": "sixward", "icon": "ward", "dmg": 0.6, "even": 1.6, "cooldown": 5, "mana": 16, "range": 3, "radius": 3, "channel": 4.0, "tick": 0.25, "verb": "RAISE THE WARD", "windup": 0.1, "follow": 0.35,
				"desc": "Hold up to 4 seconds: a wall of light stops every blow from the front. Let go: the ward bursts up to 3m ahead for 60% damage plus 50% of the stopped damage. The ward breaks after stopping 33% of your life; any damage beyond comes through."},
			{"id": "cljudge", "name": "Judgement", "kind": "sixbig", "icon": "judge", "dmg": 1, "even": 1.6, "cooldown": 15, "mana": 14, "range": 6, "radius": 1.8, "verb": "BRING IT DOWN",
				"desc": "Hold to charge, 3 steps: the flail circles 1.5m, 2.5m or 3.5m around you for 25% damage 4 times a second. Let go: the flail comes down 3m, 4.5m or 6m ahead for 200%, 320% or 500% damage, and a wave rolls on for 4m for 60% damage."}]},
	"spellslinger": {
		"class": {"name": "Spellslinger", "blurb": "Six spells, two wands, one dance.", "primary": "dex", "two": ["dex", "int"], "attrs": {"str": 6, "dex": 11, "int": 11}, "starts": "bow"},
		"body": ["ranger", "dungeon", "town", "ranger", "ranger"],
		"lines": {"arrival": ["Evening, folks.", "Let us keep this short.", "Hold my hat. No, do not."],
			"quips": ["Six.", "Easy now.", "You dance?", "Reloading."]},
		"skills": [
			{"id": "ssshot", "name": "Quickdraw", "kind": "projectile", "icon": "wandshot", "dmg": 1, "even": 1.65, "range": 11, "radius": 0.25, "speed": 22, "verb": "SHOOT", "windup": 0.16, "follow": 0.3,
				"desc": "Shoot one enemy for 100% damage. After 6 shots you reload for 1.5 seconds, then a ring bursts within 2.5m for 90% damage."},
			{"id": "ssfan", "name": "Scattershot", "kind": "sixfan", "icon": "wandfan", "dmg": 0.7, "even": 1.65, "cooldown": 5, "mana": 14, "range": 8, "radius": 0.25, "speed": 22, "verb": "FAN THE WANDS", "windup": 0.2, "follow": 0.4,
				"desc": "Fire every shot you have left, one after another, for 70% damage each. Then you reload."},
			{"id": "ssdance", "name": "Dance", "kind": "sixbig", "icon": "dance", "dmg": 0.45, "even": 1.65, "cooldown": 15, "mana": 14, "range": 6, "radius": 0.25, "speed": 16, "verb": "DANCE",
				"desc": "Hold up to 3 seconds: you spin where your thumb leads and fire 8 shots a second at enemies within 6m, for 45% damage each. Nothing can grab or push you. You end reloaded."}]},
}
## (what every move has unless it says otherwise)
const PLAIN := {"cooldown": 0, "mana": 0, "range": 0, "radius": 0, "speed": 0, "sockets": true, "windup": 0, "follow": 0}


static func on() -> bool:
	return HEROES6


static func is_six(c: String) -> bool:
	return OF.has(c) and HEROES6


static func moves(c: String) -> Array:
	return OF[c]["skills"].map(func(s): return s["id"])


## Their classes and moves laid into the game's own tables, once, with the switch on.
static func install() -> void:
	var D: Dictionary = Words.data()
	if not HEROES6 or D["classes"].has(IDS[0]):
		return
	for c in IDS:
		var k: Dictionary = OF[c]["class"].duplicate(true)
		k["moves"] = moves(c)
		D["classes"][c] = k
		for s in OF[c]["skills"]:
			var d := PLAIN.duplicate()
			d.merge(s.duplicate(true), true)
			# (THE HEROES FIRST: a move that is another with the hero drawn new: first/texts.gd)
			d.merge(load("res://scripts/first/texts.gd").skill(c, str(s["id"])), true)
			D["skills"][d["id"]] = d


## His three moves as the bar and the cards show them (hud.json skillsOf).
static func hud_skills(c: String) -> Array:
	var out: Array = []
	for i in 3:
		var d: Dictionary = Words.data()["skills"][moves(c)[i]]
		out.append({"id": d["id"], "name": d["name"], "icon": d["icon"], "cooldown": d["cooldown"], "channel": d.get("channel", 0), "key": "LEFT CLICK" if i == 0 else "RIGHT CLICK"})
	return out


## THE CARDS TELL THE TRUTH (cards_true.gd, its switch on: 100% is his attack damage as the gear page shows it): each "X% damage" of a card, and
## each of a row of them ("150%, 250% or 400% damage"), with what `even` makes of his blows in it. A share of anything else is a share still.
static var _rx: RegEx = null
static func true_card(c: String, was: String) -> String:
	if _rx == null:
		_rx = RegEx.create_from_string("(?:\\d+%(?:, | or )?)+(?= damage)")
	var k: float = float(OF[c]["skills"][0]["even"])
	var out := was
	var found := _rx.search_all(was)
	found.reverse()
	var one := RegEx.create_from_string("\\d+")
	# ("40% damage instead of 25%": both of them)
	var inst := RegEx.create_from_string("% damage instead of (\\d+)%").search(was)
	if inst != null:
		out = was.substr(0, inst.get_start(1)) + str(roundi(float(inst.get_string(1)) * k)) + was.substr(inst.get_end(1))
	for m in found:
		var said := m.get_string()
		var nums := one.search_all(said)
		nums.reverse()
		for q in nums:
			said = said.substr(0, q.get_start()) + str(roundi(float(q.get_string()) * k)) + said.substr(q.get_end())
		out = out.substr(0, m.get_start()) + said + out.substr(m.get_end())
	return out


static func whose(id: String) -> String:
	for c in IDS:
		if OF[c]["skills"].any(func(s): return s["id"] == id):
			return c
	return ""


## What a move strikes with, the least and the most of its own share (cards_true.gd span; the gear page's HIT).
const SPAN := {"asjuggle": [0.6, 0.6], "ncharvest": [1.5, 4.0], "cnbig": [2.0, 5.2], "glfinish": [0.9, 2.4], "gldiscus": [1.2, 2.4], "clswing": [0.9, 1.7], "cljudge": [2.0, 5.0], "cnshot": [0.6, 1.0]}
## (with the crowd's weapons: first/gladiator_kit.gd A, the net the least, the trident the most)
const SPAN_NEW := {"gladiator": {"glfinish": [0.8, 4.0]}}


## His pictures, in a dungeon and in town: his own where they are baked, else his stand-in's (hero.gd arts).
static func arts(c: String, way_ := "") -> Dictionary:
	var A = load("res://scripts/heroes/six_art.gd")
	if way_ != "" and A.is_here(c + "_" + way_):
		c += "_" + way_
	if A.is_here(c):
		return {"dungeon": A.of(c, "dungeon"), "town": A.of(c, "town")}
	var B = load("res://scripts/baked_hero.gd")
	var b: Array = OF[c]["body"]
	var g: String = load("res://scripts/hero.gd").group_of(b[0])
	return {"dungeon": B.new("res://assets/heroes", g, b[1]), "town": B.new("res://assets/heroes", g, b[2])}


## A HERO WITH TWO WAYS (the Gladiator, by what is in his off hand): "" the first, "two" two swords.
static func way(c: String, off) -> String:
	return "two" if c == "gladiator" and load("res://scripts/heroes/six_arms.gd").way_of(off) == "two" else ""


## What his moves are called, say and look like in his other way, and the few numbers of it that the frame reads.
const WAYS := {"gladiator": {"two": {
	"glthrust": {"name": "Twin Cut", "icon": "twincut", "verb": "CUT",
		"desc": "Cut every enemy straight in front of you for 70% damage, 100% faster than with sword and shield. Each hit wins favour. Stylish hits win 3 times the favour: right after a roll, on an enemy about to strike, on two or more enemies at once, or a kill."},
	"glfinish": {"icon": "twinfinish", "follow": 1.05,
		"desc": "Use your favour: throw a sword up and turn under the sword 3 times, then catch the sword and throw every enemy near you into the air. In all 90% damage from 33% favour, 150% damage from 67%, 240% damage at full favour. With less, you salute, and your next hit is stylish."},
	"gldiscus": {"name": "Somersault", "icon": "heads", "verb": "LEAP FROM HEAD TO HEAD",
		"desc": "Hold to charge, 3 steps. Let go: you leap from enemy to enemy, 3, 5 or 8 hits for 120%, 170% or 240% damage each, and land with 5 favour. Nothing can hurt you in the air."}}}}


## THE HEROES FIRST (first/first.gd, its switch): what the new drawing changes of them.
const CROWD_FAVOUR := "Each hit wins favour. Stylish hits win 3 times the favour: with another attack than your last one, right after a roll, on an enemy about to strike, on two or more enemies at once, or a kill. At full favour the crowd throws you a net, a trident or a spiked chain."
## (THE CROWD ARMS HIM: first/gladiator_kit.gd A has the same numbers)
const CROWD_HOLD := {"icon": "finish", "verb": "USE THE CROWD'S WEAPON", "windup": 0.42, "follow": 0.45, "range": 9,
	"desc": "Use the weapon the crowd threw you. Net: 80% damage within 2.5m, up to 6m away; enemies under the net are held for 2.5 seconds and take 50% more damage from you. Trident: 400% damage to every enemy in line, up to 9m. Spiked chain: 200% damage to every enemy in front of you within 5m, and pulls the enemies to your feet. Bosses are slowed, not held or pulled. Without a weapon you salute, and your next hit wins 33% favour, once per weapon."}
const FIRST := {"gladiator": {"": {
	"glthrust": {"desc": "Hit every enemy straight in front of you for 100% damage. " + CROWD_FAVOUR},
	"glfinish": CROWD_HOLD}, "two": {
	"glthrust": {"desc": "Cut every enemy straight in front of you for 70% damage, 100% faster than with sword and shield. " + CROWD_FAVOUR},
	"glfinish": CROWD_HOLD,
	"gldiscus": {"name": "Encore", "icon": "encore", "verb": "DASH FROM ENEMY TO ENEMY",
		"desc": "Hold to charge, 3 steps. Let go: you dash from enemy to enemy, 3, 5 or 8 hits for 120%, 170% or 240% damage each, and win 5 favour at the end. Nothing can hurt you until you stop."}}}}


static func named_for(c: String, way_: String) -> void:
	if not WAYS.has(c) or not Words.data()["skills"].has(moves(c)[0]):
		return
	for s in OF[c]["skills"]:
		var d: Dictionary = Words.data()["skills"][s["id"]]
		for o in WAYS[c].values() + FIRST.get(c, {}).values():
			for k in o.get(s["id"], {}):
				d[k] = s.get(k, PLAIN.get(k))
		d.merge(WAYS[c].get(way_, {}).get(s["id"], {}), true)
		if load("res://scripts/first/first.gd").on(c):
			d.merge(FIRST.get(c, {}).get(way_, {}).get(s["id"], {}), true)


## THE SHOP: three heroes are free, every other is bought once (shop.gd): with the switch on these six are for sale as the others are.
static func for_sale() -> Array:
	return IDS if HEROES6 and not OPEN else []


## What they say, over their heads, as text alone (speech.gd).
static func lines_in(V: Dictionary) -> void:
	if not HEROES6:
		return
	for c in IDS:
		V["arrival"][c] = OF[c]["lines"]["arrival"]
		V["quips"]["cls"][c] = OF[c]["lines"]["quips"]


## A saved run of one of them read with the switch off, or his seat shut: there is no such hero (save.gd: kept among the others, not opened).
static func not_here(c: String) -> bool:
	return OF.has(c) and (not HEROES6 or c in SHUT)
