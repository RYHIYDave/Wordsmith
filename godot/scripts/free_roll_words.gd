## THE CARDS OF THE FREE ROLL (free_roll.gd; roll.gd FREE): the words are his, of 26 Dec 2026 (“Yes, build it (Recommended)” to the page with them); not one of them changes
## without his word. What each does: free_roll.gd, and the heroes' own scripts. Those under MINE are not his yet: what his table says only in passing.
extends RefCounted

## (roll.gd FREE is this)
static var ON := false

const TEXT := {
	"warrior": {
		"rollthrust": "Your roll becomes a lunge: 3.5 tiles, blade first, straight through the first enemy for 120% damage. 4 second cooldown.",
	},
	"ranger": {
		"lightstep": "Your roll leaves a Trap where it began. It bursts for 120% damage. 3 second cooldown.",
		"minefield": "Your Trap Roll leaves 3 Traps, in a fan.",
		"rolltumble": "You come up out of your roll shooting: a free arrow at the nearest enemy. 4 second cooldown.",
		"windrunner": "An arrow that kills lets you shoot the next one at once.",
		"evasive": "While you run, at least 40% dodge chance.",
	},
	"mage": {
		"flamewarp": "Your roll becomes a Warp: you're gone, and out again up to 6 tiles away. The ground burns along the way for 3 seconds. 5 second cooldown.",
		"stormwarp": "Your roll becomes a Warp. Lightning strikes up to 4 enemies where you come out, and applies Shock.",
		"frostwarp": "Your roll becomes a Warp. Enemies near where you left Freeze. Does not affect Bosses.",
		"wardingwarp": "Your Warp restores 25% of your Barrier.",
		"rollblink": "You can Warp twice in a row.",
	},
	"tinkerer": {
		"rollbomb": "Your roll becomes a Rocket Jump: a clockwork dragon blows up under your feet, blasts everyone around you and throws you up to 6 tiles. 5 second cooldown.",
	},
	"demon": {
		"dmpursuit": "Your roll becomes a Shadow Step: you tear up to 6 tiles straight through your enemies. They take 60% damage and Burn, and nothing can hurt you. 4 second cooldown, 1 second less for each one that was Burning already.",
	},
	"brawler": {
		"vlightfeet": "Your roll becomes a Jump: up to 5 tiles, over everything. Nothing can hurt you in the air, and you land for 100% damage. 4 second cooldown.",
		"vfirestarter": "Your first hit after a Jump is the third of a combo.",
		"vhangtime": "Nothing can hurt you in your Jumping Uppercut, Leaping Spinning Kick or Jumping Knee either.",
		"rollshoulder": "You bowl enemies over: everyone you roll through is knocked aside. Elites and Bosses stand firm.",
	},
	"necromancer": {"ncswap": "Your roll swaps you with a skeleton near where you roll to. Nothing can hurt you on the way."},
	"assassin": {
		"asthrough": "Your roll becomes a dash: 5 tiles straight through your enemies, and a mark on every one of them. 4 second cooldown.",
		"asshadow": "Roll through a hit, and enemies can't see you for 1.5 seconds.",
		"asfirst": "Stabbing an enemy that can't see you leaves 3 marks.",
		"asvanish": "Killing with The Last One makes you vanish: enemies can't see you for 2 seconds. Once every 5 seconds.",
	},
	"cannoneer": {
		"cnkick": "Your roll becomes a Cannonball: you jump 4 tiles and land belly first. Everyone near you takes 80% damage and staggers. 5 second cooldown.",
		"cnleave": "Your roll leaves one of your powder barrels where it began.",
	},
	"gladiator": {"glside": "Your roll becomes a sidestep: you never turn your back, and each hit you sidestep wins 9 favour."},
	"cleric": {"clpush": "Your roll becomes a rush behind your ward: 4 tiles, and everyone in your way takes 60% damage and is thrown aside. 4 second cooldown."},
	"spellslinger": {"ssload": "Your roll reloads all your shots."},
}
## (his table: “the same with his Curse in place of the Burn; PHANTOM STEP by itself gives it too and leaves the decoy”: these two cards wait for his yes)
const MINE := {
	"warlock": {
		"rollshadow": "Your roll becomes a Shadow Step: you tear up to 6 tiles straight through your enemies. They take 60% damage and are Cursed, and nothing can hurt you. 4 second cooldown, 1 second less for each one that was Cursed already.",
		"phantomstep": "Your roll becomes a Shadow Step and leaves a decoy where you stood for 2 seconds. Enemies within 5 tiles attack the decoy instead of you.",
	},
}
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
	if not on():
		return ""
	return str(TEXT.get(cls, {}).get(id, MINE.get(cls, {}).get(id, "")))


static func name(cls: String, id: String) -> String:
	return str(NAMES.get(cls, {}).get(id, "")) if on() else ""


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
