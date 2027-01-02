## THE CARDS OF THE FREE ROLL (free_roll.gd; roll.gd FREE): the words are his, of 26 Dec 2026 (“Yes, build it (Recommended)” to the page with them); not one of them changes
## without his word. What each does: free_roll.gd, and the heroes' own scripts. Those under MINE, ITEMS_MINE and BEHIND are not his yet: what his table says only in passing, two
## more items, and the words behind a move that spoke of his dodge.
extends RefCounted

## (roll.gd FREE is this)
static var ON := false

const TEXT := {
	"warrior": {
		"rollthrust": "Your roll becomes a lunge: 3.5m, blade first, straight through the first enemy for 120% damage. 4 second cooldown.",
	},
	"ranger": {
		"lightstep": "Your roll leaves a Trap at the start. The Trap bursts for 120% damage. 3 second cooldown.",
		"minefield": "Your Trap Roll leaves 3 Traps, in a fan.",
		"rolltumble": "You come up out of your roll shooting: a free arrow at the nearest enemy. 4 second cooldown.",
		"windrunner": "An arrow that kills lets you shoot the next arrow at once.",
		"evasive": "While you run, at least 40% dodge chance.",
	},
	"mage": {
		"flamewarp": "Your roll becomes a Warp: you vanish and reappear up to 6m away. The ground burns along the way for 3 seconds. 5 second cooldown.",
		"stormwarp": "Your roll becomes a Warp. Lightning strikes up to 4 enemies where you come out, and applies Shock.",
		"frostwarp": "Your roll becomes a Warp. Enemies near where you left Freeze. Does not affect Bosses.",
		"wardingwarp": "Your Warp restores 25% of your Barrier.",
		"rollblink": "You can Warp 2 times in a row.",
	},
	"tinkerer": {
		"rollbomb": "Your roll becomes a Rocket Jump: a clockwork dragon blows up under your feet, blasts everyone around you and throws you up to 6m. 5 second cooldown.",
	},
	"demon": {
		"dmpursuit": "Your roll becomes a Shadow Step: you tear up to 6m straight through your enemies. Enemies on the way take 60% damage and Burn, and nothing can hurt you. 4 second cooldown, 1 second less for each enemy already Burning.",
	},
	"brawler": {
		"vlightfeet": "Your roll becomes a Jump: up to 5m, over everything. Nothing can hurt you in the air, and you land for 100% damage. 4 second cooldown.",
		"vfirestarter": "Your first hit after a Jump is the third of a combo.",
		"vhangtime": "Nothing can hurt you in your Jumping Uppercut, Leaping Spinning Kick or Jumping Knee either.",
		"rollshoulder": "You bowl enemies over: everyone you roll through is knocked aside. Elites and Bosses stand firm.",
	},
	"necromancer": {"ncswap": "Your roll swaps you with a skeleton near where you roll to. Nothing can hurt you on the way."},
	"assassin": {
		"asthrough": "Your roll becomes a dash: 5m straight through your enemies, leaving a mark on every enemy on the way. 4 second cooldown.",
		"asshadow": "Roll through a hit, and enemies can't see you for 1.5 seconds.",
		"asfirst": "Stabbing an enemy that cannot see you leaves 3 marks.",
		"asvanish": "Killing with Deathblow makes you vanish: enemies can't see you for 2 seconds. Once every 5 seconds.",
	},
	"cannoneer": {
		"cnkick": "Your roll becomes a Belly Flop: you jump 4m and land belly first. Everyone near you takes 80% damage and staggers. 5 second cooldown.",
		"cnleave": "Your roll leaves one of your Barrels at the start.",
	},
	"gladiator": {"glside": "Your roll becomes a sidestep: you never turn your back, and each hit you sidestep wins 9 favour."},
	"cleric": {"clpush": "Your roll becomes a rush behind your ward: 4m, and everyone in your way takes 60% damage and is thrown aside. 4 second cooldown."},
	"spellslinger": {"ssload": "Your roll reloads all your shots."},
}
## (his table: “the same with his Curse in place of the Burn; PHANTOM STEP by itself gives it too and leaves the decoy”: these two cards wait for his yes)
const MINE := {
	"warlock": {
		"rollshadow": "Your roll becomes a Shadow Step: you tear up to 6m straight through your enemies. Enemies on the way take 60% damage and are Cursed, and nothing can hurt you. 4 second cooldown, 1 second less for each enemy already Cursed.",
		"phantomstep": "Your roll becomes a Shadow Step and leaves a decoy where you stood for 2 seconds. Enemies within 5m attack the decoy instead of you.",
	},
}
## THE ITEMS THAT SPOKE OF THE OLD SWIPE (inventory.gd does_of; each number the piece's own: unique_texts.gd). The rule: an item is never dead for lack of a talent; where it
## speaks of a bigger roll it gives that roll itself. The words of these nine are his, of 26 Dec 2026 (“Yes, all nine”).
const ITEMS := {
	"brokenshackles": ["Whatever your roll turns into has no cooldown. But nothing protects you during the roll."],
	"hollowcrown": ["Your roll leaves a Snare at the start. 3 second cooldown."],
	"ghostwriter": ["Your swipe and hold also carries every word on your TAP attack."],
	"shortway": ["Your roll becomes a Warp, up to 6m. Warp again within {shortWay.secs|s} seconds and you're back where you started. 5 second cooldown."],
	"clovenboots": ["In Demon Form, your roll is a Shadow Step with no cooldown."],
	"towline": ["Your roll becomes a Rocket Jump, and your Golem jumps with you: the Golem lands with a ground pound. 5 second cooldown."],
	"companyscrip": ["Whistle and Rocket Jump have no cooldown."],
	"sprungheels": ["Your roll becomes a Jump, and you can jump again in the air. 4 second cooldown."],
	"lastround": ["Jump straight after the last hit of a combo, and that Jump has no cooldown."],
}
## (these two wait for his yes: a trap to set off where he has none; a leap that is his swipe and hold)
const ITEMS_MINE := {
	"hairtrigger": ["Your roll leaves a Trap at the start. 3 second cooldown.", "Your arrows set off traps on the way at once, for {trigger.mult|x%} more damage."],
	"widowfall": ["Axefall lands with a Cleave all around you, and every enemy hit Bleeds.", "With Headlong, each kill brings your next leap 1 second closer."],
}
## THE WORDS BEHIND THAT SPOKE OF HIS DODGE: Surging, and its melds. What each phrase becomes, the first that fits first; the rest of each sentence as it is.
const BEHIND := [
	["On dodge, ", "On swipe and hold, "],
	["Where your dodge lands", "Where your swipe and hold ends"],
	["Your dodge leaves a ward circle where you land: you take less damage inside, and your landing throws", "Your swipe and hold leaves a ward circle where the swipe ends: you take less damage inside, and the end of the swipe throws"],
	["The Surge comes again where you land.", "The Surge comes again where your swipe and hold ends."],
	["Your dodge goes 100% farther and releases a Surge at both ends.", "Your swipe and hold releases a Surge at both ends."],
	["the way you dodged", "the way you aimed"],
	["you dodged from", "your swipe and hold began"],
	["each dodge releases", "each swipe and hold releases"],
	["our dodge", "our swipe and hold"],
]
const NAMES := {
	"ranger": {"lightstep": "Trap Roll"},
	"mage": {"flamewarp": "Flame Warp", "stormwarp": "Storm Warp", "frostwarp": "Frost Warp", "wardingwarp": "Warding Warp"},
	"tinkerer": {"rollbomb": "Rocket Jump"},
	"demon": {"dmpursuit": "Shadow Step"},
	"warlock": {"rollshadow": "Shadow Step"},
	"cannoneer": {"cnkick": "Cannonball"},
}
## (what hangs from what, where it is not as it was: Blink behind Storm Warp, so that she has a Warp. {class: {id: [from, at or null]}}; Minefield is behind Trap Roll already:
## every way to it goes through that stone)
const HANGS := {
	"mage": {"rollblink": ["stormwarp", [4.5, 2.85]]},
}


static func on() -> bool:
	return ON


## A talent's card with the free roll, or "" for as it is.
static func text(cls: String, id: String) -> String:
	# (THE HEROES FIRST: the Assassin's dash goes through his shadow)
	if cls == "assassin" and id == "asthrough" and on() and load("res://scripts/first/first.gd").on("assassin"):
		return "Your roll becomes a dash through your shadow: 5m straight through your enemies, leaving a mark on every enemy on the way. 4 second cooldown."
	# (THE HEROES FIRST: the Cannoneer's flop is a low dive, no leap)
	if cls == "cannoneer" and id == "cnkick" and load("res://scripts/first/first.gd").on("cannoneer"):
		return "Your roll becomes a Belly Flop: you dive 4m and land on your belly. Enemies within 1.6m take 80% damage and stagger. 5 second cooldown."
	if not on():
		return ""
	return str(TEXT.get(cls, {}).get(id, MINE.get(cls, {}).get(id, "")))


static func name(cls: String, id: String) -> String:
	return str(NAMES.get(cls, {}).get(id, "")) if on() else ""


## What a unique does, its card's lines as they are written with the free roll ({source|format}: unique_texts.gd fill); [] for as it is.
static func item(id: String) -> Array:
	# (THE HEROES FIRST: first/texts.gd)
	var new_: Array = load("res://scripts/first/texts.gd").unique(id)
	if not new_.is_empty():
		return new_
	if not on():
		return []
	return ITEMS.get(id, ITEMS_MINE.get(id, []))


## Whether a unique of `owner`'s is a hero's own: the Cloven Boots are the Demon's too, who came in the Warlock's place (uniques.gd set_gear, loot.gd make_pool_unique).
static func his(id: String, owner, cls: String) -> bool:
	return owner == null or owner == cls or (on() and id == "clovenboots" and cls == "demon")


## A piece's price, where its own line says it already.
static func price_told(id: String) -> bool:
	return on() and id == "brokenshackles"


## What a word behind says.
static func behind(s: String) -> String:
	for q in BEHIND:
		s = s.replace(q[0], q[1])
	return s


## The table of the words (words.gd data()["words"]) as they read with the free roll, or as they were.
static func lay_words(words: Dictionary) -> void:
	for id in words:
		var w: Dictionary = words[id]
		if not w.has("behindText"):
			continue
		if w.has("dodge_said"):
			if w["behindText"] == behind(w["dodge_said"]):
				w["behindText"] = w["dodge_said"]
			w.erase("dodge_said")
		if on() and behind(str(w["behindText"])) != str(w["behindText"]):
			w["dodge_said"] = str(w["behindText"])
			w["behindText"] = behind(w["dodge_said"])


## Laid over a tree as it is made (talents.gd ready_up, brawler, demon and the six: their own make).
static func lay(cls: String, t: Dictionary) -> void:
	if not on() or t.get("free_laid") == cls:
		return
	t["free_laid"] = cls
	var by := {}
	for x in t["talents"]:
		by[x["id"]] = x
		var w := text(cls, x["id"])
		if w != "":
			x["text"] = w
		if name(cls, x["id"]) != "":
			x["name"] = name(cls, x["id"])
	for id in HANGS.get(cls, {}):
		if not by.has(id) or not by.has(HANGS[cls][id][0]):
			continue
		var x: Dictionary = by[id]
		for f in x["from"]:
			if by.has(f):
				(by[f]["joined"] as Array).erase(id)
				(x["joined"] as Array).erase(f)
		x["from"] = [HANGS[cls][id][0]]
		x["joined"].append(HANGS[cls][id][0])
		by[HANGS[cls][id][0]]["joined"].append(id)
		if HANGS[cls][id][1] != null:
			x["at"] = (HANGS[cls][id][1] as Array).duplicate()
