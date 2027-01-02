## THE SKILL TREES (game/talents.ts; tools/godot_talents.ts -> assets/talents.json): each class's tree of talents, a point to
## spend on one every TALENT_EVERY levels (5), TALENT_MAX (10) in all. A talent is open where the tree begins (none before it), or
## once one JOINED TO IT BY A LINE is his, the one before it or one after it (BOTH_WAYS, his “Every tree, both ways
## (Recommended)”). THE WARRIOR'S THREE WEAPONS (WARRIOR_TREE2): his first point picks the greatsword, the battle axe or the
## warhammer, only one, each with its own three moves; a weapon's own path is that weapon's alone; IRON opens once one is his.
## Undone in town only, for gold (unlearnPerLevel a level), and only when nothing taken hangs on it alone.
## THE WARRIOR'S WEAPON, A PRE-POINT (his words of 22 Nov 2026: “The warrior has an issue where he starts with the greatsword but
## would have to pay a talent point to select greatsword.  So maybe he can swap to axe or hammer at level 1.”; and the morning
## after, “No I mean I don't like the trees starting with a weapon swap.  I want the swap to be available but not be part of the
## talent tree pathing.  Like it's a pre-point, something that can be allocated in the talent tree area but before you get into an
## actual branch”): his weapon is no talent of the tree: picked on the TALENTS page in a row of its own under the tree, before any
## branch (talents_page.gd), the greatsword his as he starts (`starting`), another in its place at any level, anywhere, for nothing,
## so long as nothing more on the old one's path is taken (`swap_out`). It costs no point (`spent`): his ten go on the tree's own,
## the first at level 5, as every hero's; each weapon's path begins at its own first talents, open once it is his weapon.
## IN THIS PORT: a talent whose rules are not brought over yet (PORTED) is shown, read and marked so, and cannot be taken.
extends RefCounted

const PATH := "res://assets/talents.json"
static var D := {}

## The talents whose rules this port has (by class): the rest are shown and read, marked NOT IN THE PORT YET, and cannot be
## taken. (The greatsword is the Warrior's weapon as he starts. His hold is WHIRL, one spin, and the WHIRLWIND talent makes it the
## Whirlwind, more spins, each for less: his word of 22 Nov 2026, “The warrior should start with WHIRL which 1 spin and does more
## damage in an AoE around him than a single strike.  Whirlwind should then be the talent point that decreases the damage but
## adds the channel effect for more spins.”: hero.gd arm. The battle axe and the warhammer bring their own three moves and
## pictures: hero.gd arm, heroes/warrior_arms.gd.)
const PORTED := {
	"warrior": ["greatsword", "gswhirlwind", "sweepingcut", "drilledleap", "footwork", "thickskin", "shieldwall", "secondwind", "bulwark",
		"honededge", "giantslayer", "resolute", "executioner", "mastertop", "unbreakable",
		"battleaxe", "twinaxes", "rend", "redmist", "headlong", "warhammer", "tremors", "heavyhead", "bulldozer", "wideswing"],
	"ranger": ["evasive", "countershot", "fleet", "windrunner", "keeneye", "steadyaim", "quickdraw", "longshot", "lightstep", "huntersmark", "widetraps",
		"minefield", "splitshot", "hail", "piercing", "farsight", "venom", "snare", "snipe", "scattershot",
		"poisontraps", "runstart"],
	"mage": ["iceshell", "wardingwarp", "kindling", "searing", "flamewarp", "fuel", "inferno", "charged", "forking", "stormwarp", "overload", "stormcaller",
		"bittercold", "deepfreeze", "frostwarp", "rime", "shatter", "aura", "lasting", "ball", "nova", "spear"],
	"warlock": ["soulward", "hellhide", "hunger", "feast", "bloodlust", "branded", "hexchain", "phantomstep", "withering", "pyre", "blazingarm", "souldebt",
		"lastrites", "terribleroar", "hellwave", "damnedsouls", "bounddemon"],
	"tinkerer": ["bodyguard", "smokescreen", "bombsaway", "fortune", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "lightningrod", "shrapnel",
		"prospector", "overdrive", "markii", "growthserum", "gunarm", "contraptions"],
	"brawler": ["vstiffjab", "vviperjab", "vguardup", "vknockdown", "vlauncher", "vlightfeet", "vfirestarter", "vstoke", "vhangtime",
		"vfullset", "vswitchkick", "vlonglegs", "vwallslam", "vaftershock", "vthunderknee"],
}


static func ready_up() -> void:
	if D.is_empty():
		D = JSON.parse_string(FileAccess.get_file_as_string(PATH))
		_own_words()
		_twigs()
		_godot_tune()
		_defence()
		_wbuilds()
		_tbuilds()
		_rolls()
		_turrets()
		for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer"]:
			BigTalents.lay(cls, D["trees"][cls])
			FreeWords.lay(cls, D["trees"][cls])


## (THE ROLL IS FREE, roll.gd FREE: its cards and their names, his words of 26 Dec 2026: free_roll_words.gd)
const FreeWords := preload("res://scripts/free_roll_words.gd")


## THE TINKERER A TURRET HERO (heroes/tinkerer_turrets.gd, off): her tree's stones the same, by the same ids in the same places, their
## names, cards and path its own; five of them gone and five new in their places (TK.NODES), a saved hero's points for those back (tree_change.gd).
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
static func _turrets() -> void:
	if not TK.TINK_TURRETS or not D["trees"].has("tinkerer"):
		return
	var tree: Dictionary = D["trees"]["tinkerer"]
	for t in tree["talents"]:
		t["name"] = TK.NAMES.get(t["id"], t["name"])
		t["text"] = TK.TEXT.get(t["id"], t["text"])
		if t["id"] == "contraptions":
			t["pick"] = TK.PICK.duplicate(true)
		# (five new ones in five old ones' places)
		for k in ["from", "joined"]:
			t[k] = (t[k] as Array).map(func(x): return TK.NODES[x]["id"] if TK.NODES.has(x) else x)
		if TK.NODES.has(t["id"]):
			t.merge(TK.NODES[t["id"]], true)
	# (THE ROLLER, her Golem made again: what the stones that name him say: heroes/tinkerer_roller.gd)
	var Ro = load("res://scripts/heroes/tinkerer_roller.gd")
	if Ro.now():
		for t in tree["talents"]:
			t["text"] = Ro.TEXT.get(t["id"], t["text"])
	for f in tree["figures"]:
		if f.has("ring"):
			f["ring"] = (f["ring"] as Array).map(func(x): return TK.NODES[x]["id"] if TK.NODES.has(x) else x)
		if f.has("hub") and TK.NODES.has(f["hub"]):
			f["hub"] = TK.NODES[f["hub"]]["id"]
	for p in tree["paths"]:
		p["name"] = TK.PATH.get(p["id"], p["name"])


## DEFENCE IN EVERY TREE (his ask, 27 Nov 2026, 10:02: “Can you look at the classes we have, find the ones that don’t have any
## defensive options in their talent tree and put some in.  And then look at our new defenses and make the classes defensive options
## include these new systems”; the plan shown him, his pick: “Build it as written (Recommended)”). The Ranger, the Mage, the Warlock
## and the Tinkerer had none: two each, a short twig off one of their paths, each something new (his rule: never only a number),
## each on one of THE THREE DEFENCES (loot.gd DEFENCE_LAYERS): the Ranger's dodge, the Mage's and the Warlock's barrier (and the
## demon's armour), the Tinkerer's Golem and dodge. The Warrior's Iron and the Brawler's Guard Up made to work on them too: Thick
## Skin and Bulwark on his armour, Shieldwall's words its barrier's (as its rule already is), Guard Up's dodged blows answered.
## Their rules: hero.gd (dodge_floor, armour_cut, _through_barrier, the blow's way), heroes/ranger.gd, mage.gd, warlock.gd,
## tinkerer.gd, brawler.gd; wakes.gd and fx_wakes.gd (the smoke). OFF until he has seen them (pictures first): `--deftal=1` on.
## Their cards in game words, numbers as numbers: his words, 27 Nov 2026, asked whether to switch them on: “Can you use more
## gamified language in the descriptions?  1 in every two is 50%, that sort of thing”.
## Switched on at his word, 27 Nov 2026, by 10:56, asked after the cards were reworded: “Yes, switch them on (Recommended)”.
static var DEFENCE_TALENTS := true
const DEFENCE := {
	"ranger": [
		{"id": "evasive", "name": "Evasive", "path": "wind", "from": "windrunner", "at": [1.55, 1.25],
			"text": "After a roll, at least 50% dodge chance for 2 seconds."},
		{"id": "countershot", "name": "Counter Shot", "path": "wind", "from": "evasive", "at": [2.3, 1.25],
			"text": "After you dodge a hit, your next arrow is a critical hit and knocks the enemy back 1.4m."},
	],
	"mage": [
		{"id": "iceshell", "name": "Ice Shell", "path": "frost", "from": "frostwarp", "at": [3.6, 4.75],
			"text": "Gain a Barrier of 20% of your maximum life. When your Barrier breaks, enemies within 2.2m are Frozen for 2 seconds. 50% reduced duration on Elites. Does not affect Bosses."},
		{"id": "wardingwarp", "name": "Warding Warp", "path": "frost", "from": "iceshell", "at": [2.85, 4.75],
			"text": "Warp restores 25% of your Barrier."},
	],
	"warlock": [
		{"id": "soulward", "name": "Soul Ward", "path": "pact", "from": "souldebt", "at": [4.0, 1.45],
			"text": "Each Cursed enemy that dies restores 10% of your Barrier, up to 150% of your Barrier."},
		{"id": "hellhide", "name": "Hellhide", "path": "demon", "from": "feast", "at": [2.6, 0.1],
			"text": "In Demon Form, 100% more armour, and you cannot be knocked back."},
	],
	"tinkerer": [
		{"id": "bodyguard", "name": "Bodyguard", "path": "golem", "from": "overdrive", "at": [1.15, 0.6],
			"text": "While your Golem is within 3m, the Golem takes 50% of the damage you would take."},
		{"id": "smokescreen", "name": "Smoke Screen", "path": "works", "from": "growthserum", "at": [1.15, -0.6],
			"text": "Blast Jump leaves a smoke cloud for 3 seconds. Inside the smoke cloud, at least 50% dodge chance."},
	],
}
## (the Warrior's and the Brawler's defence, on the three defences: their cards' words)
const DEFENCE_WORDS := {
	"warrior": {
		"thickskin": "Below 50% life, 100% more armour.",
		"bulwark": "20% increased armour for each enemy within 1.2m, up to 100%.",
		"shieldwall": "When your Barrier breaks, enemies within 2.4m are knocked back 1.6m and stunned for 1 second. 50% reduced duration on Elites. Does not affect Bosses.",
	},
	"brawler": {
		"vguardup": "Between punches, take 50% less damage from the front. After you dodge a hit, your next punch deals 100% more damage.",
	},
}
## (their numbers)
const DEF_TUNE := {
	"evasive": {"secs": 2.0, "floor": 0.5},
	"countershot": {"far": 1.4},
	"iceshell": {"life": 0.2, "r": 2.2, "secs": 2.0},
	"wardingwarp": 0.25,
	"soulward": {"fill": 0.1, "over": 1.5},
	"hellhide": 2.0,
	"bodyguard": {"near": 3.0, "share": 0.5},
	"smokescreen": {"r": 1.8, "secs": 3.0, "floor": 0.5},
	"thickskin": 2.0,
	"bulwark": {"each": 0.2, "most": 2.0},
	"guardup": 2.0,
}


## A defence talent's numbers (DEF_TUNE).
static func def(id: String):
	return DEF_TUNE[id]


## DEFENCE IN EVERY TREE: its talents laid in, each a twig off its own path (as the attacks changed are: _twigs), and the
## Warrior's and the Brawler's cards worded for the three defences; while DEFENCE_TALENTS is on.
## THE TINKERER'S BUILDS (heroes/tinkerer_builds.gd, on): her vials her bombs, in her tree's words.
const TB := preload("res://scripts/heroes/tinkerer_builds.gd")
static func _tbuilds() -> void:
	if not TB.on or not D["trees"].has("tinkerer"):
		return
	var tree: Dictionary = D["trees"]["tinkerer"]
	for t in tree["talents"]:
		if TB.NAMES.has(t["id"]):
			t["name"] = TB.NAMES[t["id"]]
		if TB.TEXT.has(t["id"]):
			t["text"] = TB.TEXT[t["id"]]
	for p in tree["paths"]:
		if TB.PATH.has(p["id"]):
			p["name"] = TB.PATH[p["id"]]
	var by := {}
	for t in tree["talents"]:
		by[t["id"]] = t
	for id in TB.NODES:
		var N: Dictionary = TB.NODES[id]
		if by.has(id):
			continue
		var t := {"id": id, "name": N["name"], "text": N["text"], "word": null, "big": N["big"], "path": N["path"],
			"at": (N["at"] as Array).duplicate(), "from": (N["from"] as Array).duplicate(), "joined": (N["from"] as Array).duplicate(),
			"mods": [], "remade": false, "pick": null, "works": true}
		(tree["talents"] as Array).append(t)
		by[id] = t
		for f in N["from"]:
			by[f]["joined"].append(id)


## THE WARLOCK'S BUILDS (heroes/warlock_builds.gd, on): Embrace, Devour and Soul Link in his tree, and his tree laid out as a claw.
const WB := preload("res://scripts/heroes/warlock_builds.gd")
static func _wbuilds() -> void:
	if not WB.on or not D["trees"].has("warlock"):
		return
	var tree: Dictionary = D["trees"]["warlock"]
	var all: Array = tree["talents"]
	var by := {}
	for t in all:
		by[t["id"]] = t
	for id in WB.NODES:
		var N: Dictionary = WB.NODES[id]
		if by.has(id):
			continue
		var t := {"id": id, "name": N["name"], "text": N["text"], "word": null, "big": N["big"], "path": N["path"],
			"at": (WB.AT[id] as Array).duplicate(), "from": (N["from"] as Array).duplicate(), "joined": (N["from"] as Array).duplicate(),
			"mods": [], "remade": false, "pick": null, "works": true}
		all.append(t)
		by[id] = t
		for f in N["from"]:
			by[f]["joined"].append(id)
	for id in WB.AT:
		if by.has(id):
			by[id]["at"] = (WB.AT[id] as Array).duplicate()
	tree["room"] = WB.ROOM.duplicate()
	tree["figures"] = WB.FIGURES.duplicate(true)


static func _defence() -> void:
	if not DEFENCE_TALENTS:
		return
	for cls in DEFENCE:
		if not D["trees"].has(cls):
			continue
		var all: Array = D["trees"][cls]["talents"]
		var by := {}
		for t in all:
			by[t["id"]] = t
		for d in DEFENCE[cls]:
			if by.has(d["id"]) or not by.has(d["from"]):
				continue
			var t := {"id": d["id"], "name": d["name"], "text": d["text"], "word": null, "big": false, "path": d["path"],
				"at": (d["at"] as Array).duplicate(), "from": [d["from"]], "joined": [d["from"]], "mods": [], "remade": false,
				"pick": null, "works": true}
			all.append(t)
			by[d["id"]] = t
			by[d["from"]]["joined"].append(d["id"])
	for cls in DEFENCE_WORDS:
		if not D["trees"].has(cls):
			continue
		for t in D["trees"][cls]["talents"]:
			if DEFENCE_WORDS[cls].has(t["id"]):
				t["text"] = DEFENCE_WORDS[cls][t["id"]]


## SWIPE+HOLD, THE ROLL TURNED (swipe_hold.gd, its switch; roll.gd, their rules; docs/design/swipe_hold.md): with it on, a swipe is a
## plain roll for every class from level 1, and one talent in each tree turns the roll into another move. Each is a small stone on a
## short twig off the first talent of one of its paths, leading nowhere (as THE ATTACKS CHANGED are, below: his word of 22 Nov 2026),
## so it can be taken with a tree's first point at level 5 or left. His words, 3 Dec 2026: “Taken point to turn the roll into lunge,
## that sort of thing.” Off with the switch: not in the trees.
const SwipeHold := preload("res://scripts/swipe_hold.gd")
## (SWIPE AND HOLD FOR EVERY HERO, aimed.gd ON: a stone more in each tree, and the talents that spoke of the old swipe moves: big_talents.gd)
const BigTalents := preload("res://scripts/big_talents.gd")
const ROLL_TWIGS := {
	"warrior": {"id": "rollthrust", "name": "Running Thrust", "path": "iron", "from": "thickskin", "at": [6.8, 3.85],
		"text": "Your roll becomes a lunge: spring 3.5m blade first, and run the first enemy in your way through for 120% of your TAP's damage."},
	"ranger": {"id": "rolltumble", "name": "Tumble Shot", "path": "wind", "from": "fleet", "at": [0.0, -0.4],
		"text": "Coming up out of your roll, you loose a TAP arrow at the nearest enemy within 8m."},
	"mage": {"id": "rollblink", "name": "Blink", "path": "lightning", "from": "charged", "at": [1.5, 2.95],
		"text": "Your roll becomes a Blink: vanish and appear 3.5m away at once. Nothing can hurt you for 0.3 seconds after."},
	"warlock": {"id": "rollshadow", "name": "Shadow Roll", "path": "man", "from": "branded", "at": [0.4, 4.05],
		"text": "Every enemy you roll through is Cursed."},
	"tinkerer": {"id": "rollbomb", "name": "Parting Gift", "path": "works", "from": "bombsaway", "at": [-3.0, 0.0],
		"text": "Your roll leaves a bomb at the start. The bomb bursts 0.7 seconds later within 1.6m for 100% of your TAP's damage."},
	"brawler": {"id": "rollshoulder", "name": "Shoulder Roll", "path": "jump", "from": "vlightfeet", "at": [4.2, 3.7],
		"text": "Every enemy you roll through takes 40% of your TAP's damage, is knocked 1.2m aside and Staggered. Bosses are only hit."},
}


## (HIS TRY SWITCH turned off with a stone taken, main.gd set_swipehold): the stone SLEEPS: kept in his list, not in the tree, doing
## nothing (the roll it turns is gone with the switch), its point not counted, free to spend meanwhile; on again it is back if a point
## is free for it (clean, which takes it last), else it goes. No point is ever lost.
static func asleep(cls: String, id: String) -> bool:
	return (not SwipeHold.on and ROLL_TWIGS.has(cls) and ROLL_TWIGS[cls]["id"] == id) or (not BigTalents.Aimed.ON and BigTalents.is_twig(cls, id))


static func _rolls() -> void:
	if not SwipeHold.on:
		return
	for cls in ROLL_TWIGS:
		if not D["trees"].has(cls):
			continue
		var d: Dictionary = ROLL_TWIGS[cls]
		var all: Array = D["trees"][cls]["talents"]
		var by := {}
		for t in all:
			by[t["id"]] = t
		if by.has(d["id"]) or not by.has(d["from"]):
			continue
		all.append({"id": d["id"], "name": d["name"], "text": d["text"], "word": null, "big": false, "path": d["path"],
			"at": (d["at"] as Array).duplicate(), "from": [d["from"]], "joined": [d["from"]], "mods": [], "remade": false,
			"pick": null, "works": true})
		by[d["from"]]["joined"].append(d["id"])


## THE ATTACKS CHANGED, A TWIG EACH (his word of 22 Nov 2026: “the different weapon attacks are choices not mandatory in the
## tree.  So swapping from whirl to whirlwind should be a small beach off the main tree.  Etc”; and, asked whether the other
## classes' should be so, “Yes other tree options of attack swapping should all be their own branch off the main paths”): every
## talent that swaps one attack for another is a small stone on a short twig off its own path, reached from it and leading
## nowhere, to take or leave; no path runs through it. THE WARRIOR: Whirlwind (Whirl made the Whirlwind) off Sweeping Cut, Twin
## Axes off Rend, Tremors off Heavy Head. THE RANGER: Snare (for Shot) off Wide Traps, Snipe (for Volley) off Split Shot, Scattershot
## (for Volley) off Running Start. THE MAGE: Ball, Nova and Spear off the first talents of fire, lightning and frost. THE
## TINKERER: Contraption (for the Vial Toss) off Cluster Vials, the first of her vials; Gun Arm (the Golem's cannon for the tesla
## coil) off Lightning Rod, the first of her Golem's; the Contraption no longer a way from Fortune to Mad Mixture, and MARK II
## (which hung off Gun Arm) in Gun Arm's place on the Golem's ring (RELINK).
const TWIGS := {
	"warrior": {
		"gswhirlwind": {"from": "sweepingcut", "at": [2.62, 2.95]},
		"twinaxes": {"from": "rend", "at": [0.62, 2.95]},
		"tremors": {"from": "heavyhead", "at": [4.62, 2.95]},
	},
	"ranger": {
		"snare": {"from": "widetraps", "at": [6.55, -0.05]},
		"snipe": {"from": "splitshot", "at": [6.55, 4.05]},
		"scattershot": {"from": "runstart", "at": [2.25, 0.3]},
	},
	"mage": {
		"ball": {"from": "kindling", "at": [1.35, -0.6]},
		"nova": {"from": "charged", "at": [1.35, 1.4]},
		"spear": {"from": "bittercold", "at": [1.35, 4.6]},
	},
	"tinkerer": {
		"contraptions": {"from": "clustervials", "at": [-1.15, -0.6]},
		"gunarm": {"from": "lightningrod", "at": [-1.15, 0.6]},
	},
}
const RELINK := {
	"tinkerer": {
		"markii": {"at": [0, 2], "from": ["shrapnel"], "joined": ["shrapnel", "prospector"]},
		"shrapnel": {"joined": ["lightningrod", "markii"]},
		"prospector": {"from": ["markii"], "joined": ["markii", "overdrive"]},
	},
}


static func _twigs() -> void:
	for cls in TWIGS:
		if not D["trees"].has(cls) or (cls == "warrior" and not D["switches"]["warriorTree2"]):
			continue
		var all: Array = D["trees"][cls]["talents"]
		var by := {}
		for t in all:
			by[t["id"]] = t
		for id in TWIGS[cls]:
			if not by.has(id):
				continue
			var main: String = TWIGS[cls][id]["from"]
			for o in all:
				if o["id"] != id:
					(o["from"] as Array).erase(id)
					(o["joined"] as Array).erase(id)
			var t: Dictionary = by[id]
			t["from"] = [main]
			t["joined"] = [main]
			t["at"] = TWIGS[cls][id]["at"]
			t["big"] = false
			by[main]["joined"].append(id)
		for id in RELINK.get(cls, {}):
			for k in RELINK[cls][id]:
				by[id][k] = (RELINK[cls][id][k] as Array).duplicate()


## THE WARLOCK'S PACKS (the damage check, 22 Nov 2026: a Warlock of level 50 clearing a tough pack in 0.9 s, the Warrior in 5.2,
## his Hex Chain, Blazing Arm, his hellfire and burning's own on it each on the rest in a knot; his “Yes” to halving the two): Hex
## Chain's leaps and Blazing Arm's burst each half what they were (70% to 35%, 50% to 25%), curses spreading still his way with a pack.
const WARLOCK_TUNE := {"hexChain": 0.35, "blazing": 0.25}


static func _godot_tune() -> void:
	var W: Dictionary = D.get("warlockTalents", {})
	# (the damage check, WS_WARLOCK_TUNE="hexChain,blazing": other shares tried)
	var tune := WARLOCK_TUNE.duplicate()
	if preload("res://scripts/test_switches.gd").has_env("WS_WARLOCK_TUNE"):
		var t := preload("res://scripts/test_switches.gd").env("WS_WARLOCK_TUNE").split(",")
		tune = {"hexChain": float(t[0]), "blazing": float(t[1])}
	for k in tune:
		if W.has(k):
			W[k]["share"] = tune[k]


## THE CARDS THIS PORT WORDS ITS OWN WAY (his word of 21 Nov 2026: the Tinkerer's Golem only shoots, small shots, its big shot on
## her whistle in place of its ground pound; the Gun Arm swaps its cannon for the tesla coil, no pick: “we can keep the tesla coil
## for now, but i feel like it will need to be changed in the future”).
const OWN_WORDS := {
	# (WHAT IS A CLASS'S OWN IN ITS TREE, words.gd POISON_TREE: the Ranger's Venom, his poison eight doses deep)
	"ranger": {
		"venom": "Poison stacks up to 8 times. On death, Poisoned enemies release a cloud within 1.6m for 3 seconds. Enemies within the cloud are Poisoned.",
	},
	# (Hearth: burning's own hers alone, words.gd BURN_HEARTH; in place of her mana back the faster, which this port has not)
	"mage": {
		"fuel": "While you stand in your own Burning Ground, Burning enemies take 100% more damage from your fire hits, and you are not Burned.",
	},
	"tinkerer": {
		# (his words, 29 Nov 2026: “the description for gun arm is awful.  change it to "Her Golem's cannon becomes a tesla coil, zapping
		# the nearest enemy.  HOLD to charge a beam."”)
		# (the hold named as the attack bar and the ATTACKS page name it with a finger, HOLD (hud.gd, inventory.gd): his “put whatever
		# we use in there”)
		# (in the Story chat's new style since 10 Dec 2026, his words above kept in it: docs/story/talent_texts.md)
		"gunarm": "The Golem's cannon becomes a Tesla Coil that zaps the nearest enemy. HOLD to charge a beam.",
		"lightningrod": "After the Golem's big shot, enemies within 4m of the Golem attack the Golem instead of you for 3 seconds.",
		"shrapnel": "The Golem's shots explode within 1.4m for 60% damage.",
		"prospector": "The Golem's big shot digs up 4 piles of gold where the shot lands.",
	},
}


static func _own_words() -> void:
	for cls in OWN_WORDS:
		for t in D["trees"][cls]["talents"]:
			if OWN_WORDS[cls].has(t["id"]):
				t["text"] = OWN_WORDS[cls][t["id"]]
				if t["id"] == "gunarm":
					t["pick"] = null


const DT := preload("res://scripts/heroes/demon_tree.gd")
const SixT := preload("res://scripts/heroes/six_tree.gd")


static func tree(cls: String) -> Dictionary:
	ready_up()
	if cls == "brawler" and B2.on:
		return _brawler2()
	# (THE DEMON: his twenty: heroes/demon_tree.gd)
	# (THE SIX NEW HEROES: heroes/six_tree.gd)
	if SixT.TREES.has(cls) and not D["trees"].has(cls):
		D["trees"][cls] = SixT.make(cls, D["trees"]["warlock"])
		FreeWords.lay(cls, D["trees"][cls])
	if cls == "demon" and not D["trees"].has(cls):
		D["trees"][cls] = DT.make(D["trees"]["warlock"])
		BigTalents.lay(cls, D["trees"][cls])
		FreeWords.lay(cls, D["trees"][cls])
	# (THE TREES SHAPED LIKE THEIR HEROES: the Warrior's without his shield: tree_shapes.gd)
	if (cls == "warrior" or not D["trees"].has(cls)) and Shapes.now():
		if _w3.is_empty() or not is_same(_w3[0], D["trees"]["warrior"]):
			_w3 = [D["trees"]["warrior"], Shapes.warrior(D["trees"]["warrior"])]
		return _w3[1]
	return D["trees"].get(cls, D["trees"]["warrior"])


const Shapes := preload("res://scripts/tree_shapes.gd")
static var _w3 := []


## THE BRAWLER REMADE (heroes/brawler2.gd, its switch on): his tree with the fork, Quick Hands and Heavy Hands, a stone each side of
## Stiff Jab, and his talents' cards bent to fit; made once.
const B2 := preload("res://scripts/heroes/brawler2.gd")
static var _b2_tree := {}
static var _b2_b5 = null
## (MUAY THAI, heroes/brawler6.gd: with his new figure his cards say what he does now)
const B6 := preload("res://scripts/heroes/brawler6.gd")
static var _b2_b6 = null
static func _brawler2() -> Dictionary:
	# (THE BRAWLER'S COMBOS: made again when its switch is thrown)
	if not _b2_tree.is_empty() and _b2_b5 == B5.on() and _b2_b6 == B6.on():
		return _b2_tree
	_b2_b5 = B5.on()
	_b2_b6 = B6.on()
	var t: Dictionary = (D["trees"]["brawler"] as Dictionary).duplicate(true)
	var by := {}
	for x in t["talents"]:
		by[x["id"]] = x
	for id in B2.TEXT:
		if by.has(id):
			by[id]["text"] = B2.TEXT[id]
	for id in B2.FORK:
		var n: Dictionary = (by["vstiffjab"] as Dictionary).duplicate(true)
		n.merge({"id": id, "name": B2.FORK[id]["name"], "text": B2.FORK[id]["text"], "at": B2.FORK[id]["at"], "from": ["vstiffjab"],
			"joined": ["vstiffjab"], "big": false}, true)
		(t["talents"] as Array).append(n)
		(by["vstiffjab"]["joined"] as Array).append(id)
	# (THE BRAWLER'S BUILDS, heroes/brawler3.gd on: Flurry, Stepping Stones and the Cannon Kick under the globes, a stance in each)
	if B3.on:
		for id in B3.TEXT:
			if by.has(id):
				by[id]["text"] = B3.TEXT[id]
		for id in B3.NODES:
			var N: Dictionary = B3.NODES[id]
			var from: Array = N["from"]
			var n: Dictionary = (by[from[0]] as Dictionary).duplicate(true)
			n.merge({"id": id, "name": N["name"], "text": N["text"], "path": N["path"], "at": N["at"], "from": from.duplicate(),
				"joined": from.duplicate(), "big": N["big"], "word": null, "pick": null, "remade": false, "works": true}, true)
			if N.has("rune"):
				n["rune"] = N["rune"]
			(t["talents"] as Array).append(n)
			for f in from:
				(by[f]["joined"] as Array).append(id)
		for p in t["paths"]:
			if B3.LABELS.has(p["id"]):
				p["label"] = {"node": B3.LABELS[p["id"]], "side": "below"}
		var room: Array = (t["room"] as Array).duplicate()
		room[3] = maxf(float(room[3]), B3.ROOM_FOOT)
		t["room"] = room
	# (THE BRAWLER'S COMBOS, heroes/brawler5.gd on: the third hit's four stones, in pairs, and his cards without globes)
	if B5.on():
		for id in B5.NODES:
			var N: Dictionary = B5.NODES[id]
			var from: Array = N["from"]
			var n: Dictionary = (by[from[0]] as Dictionary).duplicate(true)
			n.merge({"id": id, "name": N["name"], "text": N["text"], "path": N["path"], "at": N["at"], "from": from.duplicate(),
				"joined": from.duplicate(), "big": N["big"], "word": null, "pick": null, "remade": false, "works": true}, true)
			n.erase("rune")
			(t["talents"] as Array).append(n)
			for f in from:
				(by[f]["joined"] as Array).append(id)
		for x in t["talents"]:
			if B5.TEXT.has(x["id"]):
				x["text"] = B5.TEXT[x["id"]]
			if B5.TALENT_NAMES.has(x["id"]):
				x["name"] = B5.TALENT_NAMES[x["id"]]
		# (the page's heading: no globes)
		t["shape"] = B5.SHAPE
	# (THE GLOBE COMBO, heroes/brawler4.gd on: his cards as the globes fill now)
	elif B4.on:
		for x in t["talents"]:
			if B4.TEXT.has(x["id"]):
				x["text"] = B4.TEXT[x["id"]]
	BigTalents.lay("brawler", t)
	FreeWords.lay("brawler", t)
	B6.lay(t)
	_b2_tree = t
	return t


## THE BRAWLER'S BUILDS (heroes/brawler3.gd)
const B3 := preload("res://scripts/heroes/brawler3.gd")
## THE GLOBE COMBO (heroes/brawler4.gd)
const B4 := preload("res://scripts/heroes/brawler4.gd")
## THE BRAWLER'S COMBOS (heroes/brawler5.gd)
const B5 := preload("res://scripts/heroes/brawler5.gd")


## (THE BRAWLER REMADE) Whether the other side of his fork is taken: only one of Quick Hands and Heavy Hands.
static func _fork_other(cls: String, id: String, taken: Array) -> bool:
	# (THE TINKERER'S BUILDS: Contraption or Coin Toss, her tap's, only one)
	if cls == "tinkerer" and TB.on and TB.ONE_TAP.has(id) and not TK.TINK_TURRETS:
		for o in TB.ONE_TAP:
			if o != id and taken.has(o):
				return true
		return false
	if cls != "brawler" or not B2.on:
		return false
	# (THE BRAWLER'S BUILDS: his stances, only one of the three)
	var group: Array = B2.FORK.keys() if B2.FORK.has(id) else (B3.STANCES if B3.on and B3.STANCES.has(id) else [])
	# (THE BRAWLER'S COMBOS: the third hit's pairs, only one of each)
	if B5.on():
		for p in B5.PAIRS:
			if p.has(id):
				group = p
	for o in group:
		if o != id and taken.has(o):
			return true
	return false


static func of(cls: String, id: String) -> Dictionary:
	for t in tree(cls)["talents"]:
		if t["id"] == id:
			return t
	return {}


static func ported(cls: String, id: String) -> bool:
	if SwipeHold.on and ROLL_TWIGS.has(cls) and ROLL_TWIGS[cls]["id"] == id:
		return true
	if BigTalents.Aimed.ON and BigTalents.is_twig(cls, id):
		return true
	return (PORTED.get(cls, []) as Array).has(id) or (cls == "brawler" and B2.on and (B2.FORK.has(id) or (B3.on and B3.NODES.has(id)) or (B5.on() and B5.NODES.has(id)))) \
		or (cls == "demon" and DT.NODES.has(id)) or SixT.has_node(cls, id) or (cls == "warlock" and WB.on and WB.NODES.has(id)) or (cls == "tinkerer" and TB.on and TB.NODES.has(id)) \
		or (cls == "tinkerer" and TK.TINK_TURRETS and TK.IDS.has(id))


## How many points a hero of `level` has had in all (talentPoints).
static func points(level: int) -> int:
	ready_up()
	return mini(int(D["max"]), floori(level / float(D["every"])))


## The level his next point comes at, or -1 when all are his (nextTalentLevel).
static func next_level(level: int) -> int:
	var n := points(level)
	return -1 if n >= int(D["max"]) else (n + 1) * int(D["every"])


static func _way_open(t: Dictionary, taken: Array) -> bool:
	if (t["from"] as Array).is_empty():
		return true
	for f in t["joined"]:
		if taken.has(f):
			return true
	return false


static func _weapons() -> Array:
	return D["weapons"]["picks"]


## Whether `id` is one of the Warrior's three weapons (WARRIOR_TREE2 on).
static func is_weapon(cls: String, id: String) -> bool:
	ready_up()
	return cls == "warrior" and D["switches"]["warriorTree2"] and _weapons().has(id)


## The points spent: his weapon none of them (a pre-point, not a talent).
static func spent(cls: String, taken: Array) -> int:
	return taken.filter(func(x): return not is_weapon(cls, str(x)) and not asleep(cls, str(x))).size()


## Whether `cls`'s tree has its weapons picked apart from it (the Warrior's, WARRIOR_TREE2 on).
static func pre_point(cls: String) -> bool:
	ready_up()
	return cls == "warrior" and D["switches"]["warriorTree2"]


## The level his next point to spend comes at, his points spent so far counted (the Warrior's weapon among them), or -1 when all
## are his.
static func next_point(cls: String, level: int, taken: Array) -> int:
	ready_up()
	var most: int = int(D["max"]) * int(D["every"])
	for l in range(level + 1, most + 1):
		if points(l) > spent(cls, taken):
			return l
	return -1


## A new hero's talents: the Warrior's greatsword his already (and, in the checks written for his Whirlwind before his Whirl was
## his again, its talent too: `checks_whirlwind`, main.gd, `--whirl1` for the one spin).
static var checks_whirlwind := false
static func starting(cls: String) -> Array:
	ready_up()
	if cls != "warrior" or not D["switches"]["warriorTree2"]:
		return []
	return ["greatsword", "gswhirlwind"] if checks_whirlwind else ["greatsword"]


## The weapon taking weapon `id` lets go of ("" if none), or why it cannot yet ("!" and the reason): nothing more on its path.
static func swap_out(cls: String, taken: Array, id: String) -> String:
	if not is_weapon(cls, id):
		return ""
	for w in _weapons():
		if w == id or not taken.has(w):
			continue
		var path := ""
		for p in D["weapons"]["paths"]:
			if D["weapons"]["paths"][p] == w:
				path = p
		for x in taken:
			var t := of(cls, str(x))
			if str(x) != w and not t.is_empty() and t["path"] == path:
				return "!Undo the %s's talents first" % str(of(cls, w).get("name", w)).to_lower()
		return w
	return ""


static func _not_his_weapon(cls: String, t: Dictionary, taken: Array) -> bool:
	var w = D["weapons"]["paths"].get(t["path"])
	return cls == "warrior" and D["switches"]["warriorTree2"] and w != null and t["id"] != w and not taken.has(w)


static func _other_weapon(cls: String, id: String, taken: Array) -> bool:
	if cls != "warrior" or not D["switches"]["warriorTree2"] or not _weapons().has(id):
		return false
	for w in _weapons():
		if w != id and taken.has(w):
			return true
	return false


static func _waits_for_weapon(cls: String, t: Dictionary, taken: Array) -> bool:
	if cls != "warrior" or not D["switches"]["warriorTree2"] or t["path"] != "iron" or not (t["from"] as Array).is_empty():
		return false
	for w in _weapons():
		if taken.has(w):
			return false
	return true


## Why this talent cannot be taken now, or "" if it can (takeProblem; and here, one not in the port yet).
static func take_problem(cls: String, level: int, taken: Array, id: String) -> String:
	var t := of(cls, id)
	if t.is_empty():
		return "No such talent"
	if taken.has(id):
		return "Taken"
	if not is_weapon(cls, id) and spent(cls, taken) >= points(level):
		var nx := next_point(cls, level, taken)
		return "No points left" if nx < 0 else "Next point at level %d" % nx
	if not _way_open(t, taken):
		return "Take a joined talent first"
	if _fork_other(cls, id, taken):
		if B5.on():
			for p in B5.PAIRS:
				if p.has(id):
					return "%s or %s: you can learn only one of the two talents" % [of(cls, p[0])["name"], of(cls, p[1])["name"]]
		return "One stance only" if B3.STANCES.has(id) else ("Contraption or Coin Toss: you can learn only one of the two talents" if TB.ONE_TAP.has(id) else "Quick Hands or Heavy Hands: you can learn only one of the two talents")
	var out := swap_out(cls, taken, id)
	if out.begins_with("!"):
		return out.substr(1)
	if out == "" and _other_weapon(cls, id, taken):
		return "One weapon only"
	if _not_his_weapon(cls, t, taken):
		return "Not your weapon"
	if _waits_for_weapon(cls, t, taken):
		return "Pick your weapon first"
	if not ported(cls, id):
		return "Not in the port yet"
	return ""


## Whether it could be taken were there a point to spend (talentOpen).
static func open(cls: String, taken: Array, id: String) -> bool:
	var t := of(cls, id)
	var swap_ok := is_weapon(cls, id) and not swap_out(cls, taken, id).begins_with("!")
	return not t.is_empty() and not taken.has(id) and _way_open(t, taken) and not _fork_other(cls, id, taken) and (swap_ok or not _other_weapon(cls, id, taken)) \
		and not _not_his_weapon(cls, t, taken) and not _waits_for_weapon(cls, t, taken)


## Why a taken talent cannot be undone (nothing else may hang on it alone), or "" (unlearnProblem).
static func unlearn_problem(cls: String, taken: Array, id: String) -> String:
	if not taken.has(id):
		return "Not taken"
	if is_weapon(cls, id):
		return "Take another to swap"
	# (a stone asleep, the try switch off, hangs on nothing while it sleeps: asleep)
	var rest := taken.filter(func(x): return x != id and not asleep(cls, str(x)))
	var reach := []
	for n in rest.size() + 1:
		for x in rest:
			var d := of(cls, x)
			if not d.is_empty() and not reach.has(x) and _way_open(d, reach) and not _not_his_weapon(cls, d, rest):
				reach.append(x)
	return "" if reach.size() == rest.size() else "Undo the later talents first"


## What the taken talents add to his numbers (talentMods: only those that are numbers alone, none remade).
static func mods(cls: String, taken: Array) -> Array:
	var out := []
	for id in taken:
		var t := of(cls, id)
		if not t.is_empty():
			out.append_array(t["mods"])
	return out


## A taken list made safe (an old save, a damaged one): only this class's, each once, in an order that could be taken, no more
## than the level gives (cleanTalents).
static func clean(cls: String, level: int, list) -> Array:
	var out := []
	if not list is Array:
		return starting(cls)
	# (his weapon first, free; the greatsword if none was his)
	for id in list:
		if id is String and is_weapon(cls, id) and out.is_empty():
			out.append(id)
	if out.is_empty():
		out = starting(cls)
	# (pass after pass, as undoing one allows (unlearn_problem: the rest reachable in any order): one pass in the saved order
	# dropped a talent whose way in came later in the list, and an undo in town then lost most of his tree on reload; the bug
	# hunt's fourth round, 25 Nov 2026)
	# (THE ROLL'S STONE, swipe+hold's, taken last: with the try switch on it is his only if a point is free for it once the rest are
	# his; off, it sleeps, kept as it was: asleep)
	var stone: String = ROLL_TWIGS[cls]["id"] if ROLL_TWIGS.has(cls) else ""
	for n in list.size() + 1:
		var more := false
		for id in list:
			if id is String and id != stone and not out.has(id) and take_problem(cls, level, out, id) == "":
				out.append(id)
				more = true
		if not more:
			break
	if stone != "" and list.has(stone) and (asleep(cls, stone) or take_problem(cls, level, out, stone) == ""):
		out.append(stone)
	return out


## The price of undoing one now (unlearnPrice).
static func unlearn_price(level: int) -> int:
	ready_up()
	return int(D["unlearnPerLevel"]) * level


## His weapon by his tree (warriorWeapon): the greatsword till one is picked.
static func warrior_weapon(taken: Array) -> String:
	ready_up()
	for w in _weapons():
		if taken.has(w):
			return w
	return "greatsword"
