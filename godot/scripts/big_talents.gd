## THE TALENTS WITH SWIPE AND HOLD ON (aimed.gd ON): one stone more in each tree that turns the big move (TWIGS), and every talent that spoke of an old swipe move
## speaks of, and does, something true of the roll or of the big move (WORDS). With it off none of this is there: the trees, the cards and what they do are as they were.
##   A stone's own rule stands with its move (heroes/big/<his>.gd turned()). What the ROLL does is here: rolled() as it begins, came_up() as it ends (roll.gd); a KILL:
##   killed() (hero.gd). What a talent did on a dodge that waited 4 or 5 s it does on the roll, which is ready every 1.5 s, no oftener than before: `every`.
##   NEW HEROES: their stones and words stand in their own trees.
extends RefCounted

const Aimed := preload("res://scripts/aimed.gd")
const FreeWords := preload("res://scripts/free_roll_words.gd")

const TWIGS := {
	"warrior": {"id": "bigskewer", "name": "Skewer", "path": "gsword", "from": "sweepingcut", "at": [2.8, 3.1],
		"text": "The first enemy your Lunge hits is carried on your sword to where you stop and slammed down: 150% more damage to it, and enemies within 1.5 tiles take 150% damage. Does not carry Bosses."},
	"ranger": {"id": "bigbarrage", "name": "Barrage", "path": "shaft", "from": "quickdraw", "at": [1.9, 2.85],
		"text": "Your Power Draw becomes Barrage: hold to loose 8 arrows per second for up to 2.5 seconds, in a narrow fan where you aim. Each arrow deals 60% damage."},
	"mage": {"id": "bigprism", "name": "Prism", "path": "lightning", "from": "forking", "at": [2.5, 2.85],
		"text": "Past the first enemy it hits, your Beam splits in 3."},
	"warlock": {"id": "bigmaw", "name": "The Maw", "path": "demon", "from": "hunger", "at": [0.35, 0.15],
		"text": "While you hold Hellgate, it drags enemies within 3 tiles to its middle. Does not affect Bosses."},
	"tinkerer": {"id": "bigcluster", "name": "Cluster Rockets", "path": "works", "from": "bombsaway", "at": [-2.85, 0.75],
		"text": "Each Salvo rocket breaks into 3 small rockets as it bursts. Each small rocket deals 50% of the damage."},
	"brawler": {"id": "bigkicks", "name": "Hundred Kicks", "path": "kick", "from": "vswitchkick", "at": [7.65, 3.4],
		"text": "Hundred Fists becomes Hundred Kicks: 5 kicks per second for 16% damage each, in a wider arc, that knock enemies back. It ends in a leaping axe kick for 150% damage within 1.5 tiles."},
}
const DEMON_TWIG := ["The Maw", "damnation", [1.95, 2.85], ["dmfan"], false, TWIGS["warlock"]["text"]]
const DEMON_RUNE := ["X.ooo.X", ".X.o.X.", "..X.X..", ".X.o.X.", "X.ooo.X"]

const NAMES := {
	"mage": {"flamewarp": "Flame Trail", "stormwarp": "Storm Step", "frostwarp": "Frost Step", "wardingwarp": "Warding Step"},
}
const WORDS := {
	"warrior": {
		"greatsword": "Weapon. Every weapon you find is a Greatsword. TAP: Strike. HOLD: Whirl, one spin around you. SWIPE AND HOLD: Lunge.",
		"battleaxe": "Weapon. Every weapon you find is a Battle Axe. TAP: Cleave. HOLD: Axe Throw; the axe returns to you. SWIPE AND HOLD: Leaping Chop.",
		"warhammer": "Weapon. Every weapon you find is a Warhammer. TAP: Smash. HOLD: Earthquake. SWIPE AND HOLD: Bull Rush.",
		"drilledleap": "Each enemy your Lunge hits makes it hit the next one 15% harder, up to 60%.",
		"footwork": "Each kill reduces Lunge's cooldown by 1 second.",
		"headlong": "Each kill reduces Leaping Chop's cooldown by 1 second.",
		"bulldozer": "Bull Rush stuns the enemies it carries for 0.8 seconds wherever you stop. 50% reduced duration on Elites. Does not affect Bosses.",
	},
	"ranger": {
		"windrunner": "On kill, your roll is ready again.",
		"lightstep": "Your roll leaves a Trap where it began. At most once every 3 seconds. A Trap bursts for 120% damage.",
		"minefield": "Your roll leaves 3 Traps in a fan.",
	},
	"mage": {
		"flamewarp": "Your roll leaves Burning Ground along its path for 3 seconds. At most once every 4 seconds. Burning Ground: Enemies within Burning Ground take 40% of attack damage as fire damage per second.",
		"stormwarp": "After a roll, lightning strikes up to 4 enemies within 3.5 tiles for 100% of attack damage as lightning damage, and applies Shock. At most once every 4 seconds.",
		"frostwarp": "Your roll Freezes enemies within 2.2 tiles of where it began. At most once every 4 seconds. Does not affect Bosses.",
		"wardingwarp": "Your roll restores 25% of your Barrier. At most once every 4 seconds.",
	},
	"warlock": {
		"phantomstep": "Your roll leaves a decoy where you stood for 2 seconds. At most once every 4 seconds. Enemies within 5 tiles attack the decoy instead of you.",
	},
	"tinkerer": {
		"bombsaway": "Each Salvo rocket sets off a second bomb where it bursts, for 50% of its damage.",
		"smokescreen": "Your roll leaves a smoke cloud for 3 seconds. At most once every 4 seconds. Inside the smoke cloud, at least 50% dodge chance.",
	},
	"brawler": {
		"vlightfeet": "Your roll is ready again 33% sooner.",
		"vfirestarter": "Your roll makes your next hit the third of a combo.",
		"vmomentum": "The last blow of Hundred Fists makes your next hit the third of a combo.",
		"vstoke": "The third hit of a combo reduces Hundred Fists' cooldown by 1 second when it lands.",
		"vhangtime": "You cannot be hurt at any time in your roll, nor in the air: Jumping Uppercut, Leaping Spinning Kick and Jumping Knee.",
		"vfullset": "Hundred Fists straight after the third hit of a combo: its last blow deals 200% more damage and throws enemies back 3 tiles.",
		"vlauncher": "The last blow of Hundred Fists throws every enemy it reaches into the air, as the Jumping Uppercut does. Hits on enemies in the air deal 100% more damage.",
		"vfirestance": "The third hit of a combo leaves the ground burning where it lands for 3 seconds. (Fire, Lightning or Poison Stance: only one.)",
		"vthunderknee": "The third kick of a combo arcs lightning to the 3 nearest enemies within 3.5 tiles of each enemy hit, for 50% damage, and Staggers them. With Lightning Stance, an enemy your lightning kills arcs the lightning on to the next enemy, up to 4 times.",
	},
	"demon": {
		"dmpursuit": "Each Burning enemy you roll through reduces Hellgate's cooldown by 1 second.",
	},
}
## (HER CLOCKWORK DRAGONS on, aimed.gd TINK_DRAGONS: no rocket is spoken of)
const DRAGON_WORDS := {"bombsaway": "Each clockwork dragon sets off a second bomb where it blows up, for 50% of its damage."}
const DRAGON_TWIG := {"name": "Cluster Dragons", "text": "Each clockwork dragon breaks into 3 small dragons as it blows up. Each small dragon deals 50% of the damage."}
## (her turrets, heroes/tinkerer_turrets.gd on: her cards there, but this one)
const TURRET_WORDS := {"bombsaway": "Salvo also sets down a turret where you stand."}
const N := {"every": 4.0, "trap": 3.0, "trap_dmg": 1.2, "kill": 1.0, "light": 0.67, "stoke": 1.0}


static func text(cls: String, id: String) -> String:
	if not Aimed.ON:
		return ""
	if cls == "tinkerer" and preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS:
		return str(TURRET_WORDS.get(id, ""))
	if cls == "tinkerer" and Aimed.dragons() and DRAGON_WORDS.has(id):
		return str(DRAGON_WORDS[id])
	return str(WORDS.get(cls, {}).get(id, ""))


## Laid over a tree as it is made (talents.gd): the stone, the words, the names.
static func lay(cls: String, t: Dictionary) -> void:
	if not Aimed.ON or t.get("big_laid") == cls:
		return
	t["big_laid"] = cls
	var by := {}
	for x in t["talents"]:
		by[x["id"]] = x
		var w := text(cls, x["id"])
		if w != "":
			x["text"] = w
		if NAMES.get(cls, {}).has(x["id"]):
			x["name"] = NAMES[cls][x["id"]]
	var d: Dictionary = TWIGS.get(cls, {})
	if cls == "tinkerer" and Aimed.dragons():
		d = d.merged(DRAGON_TWIG, true)
	if d.is_empty() or by.has(d["id"]) or not by.has(d["from"]):
		return
	(t["talents"] as Array).append({"id": d["id"], "name": d["name"], "text": d["text"], "word": null, "big": false, "path": d["path"], "at": (d["at"] as Array).duplicate(),
		"from": [d["from"]], "joined": [d["from"]], "mods": [], "remade": false, "pick": null, "works": true})
	by[d["from"]]["joined"].append(d["id"])


static func is_twig(cls: String, id: String) -> bool:
	# (the Demon's stone is DEMON_TWIG, laid in by his own tree: heroes/demon_tree.gd)
	return TWIGS.get(cls, {}).get("id", "") == id or (cls == "demon" and id == "bigmaw")


# --- what they do ---

## Whether what waits `secs` from use to use may be done again now; it is then used.
static func every(roll, id: String, secs: float) -> bool:
	var now: float = roll.h._clock
	if now - float(roll.used.get(id, -99.0)) < secs and now >= float(roll.used.get(id, -99.0)):
		return false
	roll.used[id] = now
	return true


## How long the roll waits, a share of its own.
static func roll_wait(h) -> float:
	return float(N["light"]) if Aimed.ON and h.has("vlightfeet") else 1.0


## A roll begun at `from`, the way `dir` (roll.gd _begin).
static func rolled(roll, from: Vector2, dir: Vector2) -> void:
	var h = roll.h
	if not Aimed.ON or h.kit == null:
		return
	var Talents = load("res://scripts/talents.gd")
	match h.cls:
		"ranger":
			if Talents.DEFENCE_TALENTS and h.has("evasive"):
				h.evasive_t = float(Talents.def("evasive")["secs"])
			if h.has("lightstep") and every(roll, "trap", float(N["trap"])):
				var k: float = float(N["trap_dmg"]) * float(h.loadout.r(2)["count_dmg"]) * Aimed.of_tap(h)
				h.kit._lay_trap(2, from, k)
				if h.has("minefield"):
					for a in [-0.7, 0.7]:
						var b: Vector2 = from - dir.rotated(a) * float(Talents.D["tune"]["minefield"]["spread"])
						if h._clear(b.x, b.y):
							h.kit._lay_trap(2, b, k)
		"warlock":
			if h.has("phantomstep") and h.kit.get("form") != "demon" and h.monsters != null and every(roll, "phantom", float(N["every"])):
				var P: Dictionary = h.kit._T()["phantom"]
				var d := {"x": from.x, "y": from.y, "t": float(P["secs"]), "r": float(P["reach"]), "size": h.RADIUS}
				h.monsters.decoys.append(d)
				h.kit._say({"t": "phantom", "x": from.x, "y": from.y, "secs": P["secs"]})
				h.kit._shadow_of(d)
		"brawler":
			if h.has("vhangtime"):
				roll.mv["safe"] = maxf(float(roll.mv["safe"]), float(roll.mv["dur"]))


## Each frame of it (Hot Pursuit): the burning ones he passes.
static func rolling(roll) -> void:
	var h = roll.h
	if not Aimed.ON or h.cls != "demon" or not h.has("dmpursuit") or h.monsters == null:
		return
	for m in h.monsters.list:
		if is_instance_valid(m) and not m.dead and m.burn_t > 0.0 and not (roll.mv["hit"] as Array).has(m) and m.world.distance_to(h.world) <= 0.9 + m.r:
			(roll.mv["hit"] as Array).append(m)
			Aimed.sooner(h, 1.0)
			h.kit._say({"t": "ember", "x": m.world.x, "y": m.world.y})


## He comes up out of it at `to`.
static func came_up(roll, from: Vector2, to: Vector2) -> void:
	var h = roll.h
	if not Aimed.ON or h.kit == null:
		return
	# (THE ROLL IS FREE: what the Mage's, the Brawler's do of it is free_roll.gd's; the Tinkerer's smoke is still a roll's)
	if FreeWords.on() and h.cls != "tinkerer":
		return
	match h.cls:
		"mage":
			if (h.has("flamewarp") or h.has("stormwarp") or h.has("frostwarp") or h.has("wardingwarp")) and every(roll, "warp", float(N["every"])):
				h.kit._talent_warp(from, to)
		"tinkerer":
			var Talents = load("res://scripts/talents.gd")
			if Talents.DEFENCE_TALENTS and h.has("smokescreen") and h.wakes != null and not h.kit.TK.TINK_TURRETS and every(roll, "smoke", float(N["every"])):
				var SS: Dictionary = Talents.def("smokescreen")
				h.wakes.add_patch(-1, "smoke", to, float(SS["r"]), float(SS["secs"]), 0.0, "phys")
		"brawler":
			if h.has("vfirestarter"):
				h.kit.r5_primed = true


## A kill of his (hero.gd killed).
static func killed(h) -> void:
	# (THE ROLL IS FREE: Windrunner is an arrow's: heroes/ranger.gd on_kill)
	if h.has("windrunner") and h.roll != null and not FreeWords.on():
		h.roll.cd = 0.0
	if (h.has("footwork") and Aimed.key_of(h) == "warrior") or (h.has("headlong") and Aimed.key_of(h) == "warrior_axe"):
		Aimed.sooner(h, float(N["kill"]))
