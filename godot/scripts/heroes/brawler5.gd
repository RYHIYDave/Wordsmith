## THE BRAWLER'S COMBOS, THE BASE (his idea, 15 Dec 2026: “Okay, here's what I want for the brawler. We're going to get rid of this
## like 3 globe combo system, and we're just going to add the brawler's ability is going to be, he has 3-hit combos. So you have your
## 3-hit punch combo, you have your 3-hit kick combo, and those are just his base. They just happen as you tap or tap and hold in a
## row, right? Or if you tap and hold and then just kind of hold down, he just does 3 kicks in a row, that sort of thing.” And of
## his word: “But basically, if you do the 3-hit combo, the last final hit will repeat. So if you're doing jab, cross, hook, it'll go
## jab, cross, hook, hook, jab, cross, hook, hook, if finisher is connected to the word.” The draft: docs/design/brawler_combos.md;
## his pick of when, “Build it now (Recommended)”).
##
## WITH IT ON (heroes/brawler.gd, on the Brawler remade, brawler2.gd; the globe combo, brawler4.gd, then not):
##   NO GLOBES: none over him (brawler_look.gd), none lit or spent.
##   THE ROW: a TAP is one punch, a HOLD one kick, each by its PLACE in a row of ROW (3): the jab, the cross, the hook; the round
##     kick, the push kick, the spinning kick; a mix by place (tap, tap, hold: jab, cross, the spinning kick); a punch straight
##     after a kick the spinning elbow, unless it is the row's last (hold, tap, tap: round kick, elbow, hook; his pick, 15 Dec 2026). After its last the row
##     begins again; nothing pressed for GAP seconds, it begins again too. A finger kept down on either repeats it, one after another
##     as each is played (brawler.gd's presses, as the remake has them): held, three kicks in a row.
##   THE JUMP (the swipe): after a punch the flying hammerfist, after a kick the flying knee, at what it aims at, as the globes gave
##     them; none thrown yet in the row, the hop. It spends his jump as ever, and the row goes on after it.
##   FINISHER (class_words.gd, its word, given on buying him in Charging's place): in front of his punch (or kick), the row's last
##     hit is thrown again at once, for its share (`again`, 70%): jab, cross, hook, hook; behind, the row's last hit the harder
##     (`more`, 40%). Charging is held back: nobody is given it, nobody finds it; all of it stays in the game, untouched.
##   THE TALENTS (the draft's third-hit stones, Uppercut, Flurry, Leaping Kick, Jumping Knee, and the cards' new words) are not built
##     here: they wait for his reading of the draft. With this on, his talents do as the remake's did where they still can.
## ON since 15 Dec 2026 (the switch, below). OFF (`--brawlercombos=0` for a run, test_switches): he is exactly as he was before it
## (the globe combo).
extends RefCounted

## THE SWITCH. ON since 15 Dec 2026: shown the draft, his pick “Yes, build it as drafted (Recommended)”; shown the base frame by
## frame, then his talent page without globes and the new cards, and asked when it should go live, “Tonight, hold the update”;
## of the words a player reads, with "combo" in them, “Yes, use them (Recommended)”. `--brawlercombos=0` turns it off for a run.
const BRAWLER_COMBOS := true
static var _on = null


## The switch, as this run has it (`--brawlercombos=1` or `0` over BRAWLER_COMBOS).
static func on() -> bool:
	if _on == null:
		_on = BRAWLER_COMBOS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--brawlercombos="):
				_on = a.split("=", true, 1)[1] == "1"
	return bool(_on)


## (the checks: the switch thrown while the game runs)
static func set_on(v: bool) -> void:
	_on = v


## (the punch and the kick by their place in the row; a punch straight after a kick the spinning elbow, not the row's last)
const PUNCH := ["jab", "cross", "hook"]
const KICK := ["roundkick", "push", "spinkick"]
## (hits to a row)
const ROW := 3
## (nothing pressed this long, seconds, and the row begins again: as the globe combo's part-filled globe waited)
const GAP := 1.0
## (his presses waiting their turn, at most)
const WAITING := 4
## (Quick Hands: the share of a punch's wind-up skipped, "your punches wind up 30% faster")
const QUICK := 0.3

## THE TREE (talents.gd _brawler2, with this on): the four stones of the third hit, in pairs, only one of each pair his: Uppercut and
## Flurry (the third punch), Leaping Kick and Jumping Knee (the third kick). Flurry is the builds' stone (brawler3.gd), its card new.
const NODES := {
	"vuppercut": {"name": "Uppercut", "path": "punch", "from": ["vstiffjab"], "at": [1.1, 4.25], "big": true,
		"text": "Your third punch is the Jumping Uppercut: the punch throws the enemy into the air. (Uppercut or Flurry, not both.)"},
	"vleapkick": {"name": "Leaping Kick", "path": "kick", "from": ["vswitchkick"], "at": [5.5, 4.25], "big": true,
		"text": "Your third kick is the Leaping Spinning Kick: you fly at the enemy and land on the enemy. (Leaping Kick or Jumping Knee, not both.)"},
	"vjumpknee": {"name": "Jumping Knee", "path": "kick", "from": ["vswitchkick"], "at": [7.7, 4.25], "big": true,
		"text": "Your third kick is the Jumping Knee, the heaviest kick you have. (Leaping Kick or Jumping Knee, not both.)"},
}
## (only one of each)
const PAIRS := [["vuppercut", "vflurry"], ["vleapkick", "vjumpknee"]]
## (what each third-hit stone makes the row's last hit)
const THIRD := {"vuppercut": "uppercut", "vleapkick": "spinkickClose", "vjumpknee": "knee"}

## His talents' names with this on (his pick, 15 Dec 2026: “Staggering Blow”; its id stays vknockdown).
const TALENT_NAMES := {"vknockdown": "Staggering Blow"}

## (the TALENTS page's heading, "TALENTS: THREE GLOBES" today)
const SHAPE := "punch, jump, kick"

## His talents' cards with this on: "globe" taken out of their words (the draft's (c)).
const TEXT := {
	"vquickhands": "Your punches wind up 30% faster. (Quick Hands or Heavy Hands, not both.)",
	"vflurry": "Your third punch is three very fast blows, each for 60% damage. (Uppercut or Flurry, not both.)",
	"vknockdown": "Your third punch staggers enemies: the enemy's attack is broken off and the enemy is held for 0.5 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"vlauncher": "Flying Hammerfist throws the enemies where you land into the air, as the Jumping Uppercut does. Hits on enemies in the air deal 100% more damage.",
	"vfirestarter": "Landing from a dodging jump makes your next hit the third of a combo.",
	"vmomentum": "A flying blow that lands makes your next hit the third of a combo.",
	"vfullset": "A jump straight after the third hit of a combo: your flying blow deals 200% more damage and throws enemies back 3 tiles.",
	"vhangtime": "You cannot be hurt in the air: every jump, every flying blow, and the Jumping Uppercut, Leaping Spinning Kick and Jumping Knee.",
	"vswitchkick": "HOLD right after a punch: the kick has a 50% shorter wind-up.",
	"vcannonkick": "Your push kick (the second kick of a combo) sends the enemy flying like a cannonball: every enemy on the way takes 60% damage and is knocked aside.",
}

## (what the bench says to a meld with Charging, held back: placeholder words for his yes)
const BENCH := "Charging rests for now and does not meld"

## (the line he is told once in town, his save mended: placeholder words for the story lane)
const MENDED := "Your Brawler has learned a new way to fight. Spend your talent points again."


## A SAVED BRAWLER (his pick, 15 Dec 2026: “Yes, build it as drafted (Recommended)”; the draft's Q5 and Q6), once, as his save is
## read back with this on (save.gd `b5Mended` not yet written): his talent points handed back (his tree as a new Brawler's: the
## points come back with it, talents.gd points); and each plain Charging he holds, spare or set, a Finisher in its place (set where it
## was set, else among his words: nothing lost in number). Whether anything was handed back.
static func mend_save(main, s: Dictionary) -> bool:
	var h = main.hero
	if not on() or h.cls != "brawler" or s.get("b5Mended") == true:
		return false
	var Talents = preload("res://scripts/talents.gd")
	var had: int = (h.talents as Array).size()
	h.talents = Talents.starting("brawler")
	h.picks = {}
	h.talents_changed()
	var loot = main.loot
	# (his pick A, 15 Dec 2026, through the dispatcher: nothing lost in number: each plain Charging one Finisher, set where it was set,
	# else among his words)
	var spare: int = int(loot.words.get("charging", 0))
	loot.words.erase("charging")
	if spare > 0:
		loot.words["finisher"] = int(loot.words.get("finisher", 0)) + spare
	for side in ["front", "behind"]:
		var into: Array = h.loadout.front if side == "front" else h.loadout.behind
		for i in into.size():
			var g: Array = into[i]
			for k in g.size():
				if g[k] == "charging":
					g[k] = "finisher"
			h.loadout._r[i] = null
	if had > (Talents.starting("brawler") as Array).size():
		main.slot_note = (main.slot_note as Array) + [MENDED]
	return true

## THE PIECES' CARDS with this on (inventory.gd does_of). The Fourth Globe's name is still his to pick (proposed: NAMES).
const CARDS := {
	"fourthglobe": "Finisher works 100% better: with Finisher in front of an attack, the last hit of every combo lands 3 times; with of Finishing behind the attack, the last hit deals 100% more extra damage. On an attack without Finisher, nothing.",
	"lastround": "SWIPE straight after the last hit of a combo: your flying blow spends no jump.",
}
## (three names for the Fourth Globe, for him to pick: its picture a wrapped fist with four bright beads over the knuckles; named as
## the Last Round, Hot Streak and Taped Knuckles are, the fight's own words)
const NAMES := ["The Encore", "The Hat Trick", "Counting Beads"]

## THE FOURTH GLOBE'S NAME: Hat Trick with this on (till 27 Dec 2026 The Hat Trick); its id stays
## `fourthglobe`. Put on the game's own pieces as items.json is read (loot.gd _ready), and on any piece a save holds as it is read
## back (save.gd restore_run, restore_meta), wherever in it.
const PIECE_NAME := "Hat Trick"
const PIECE_OLD := ["The Fourth Globe", "The Hat Trick"]


static func rename_pieces(x) -> void:
	if not on():
		return
	if x is Dictionary:
		if x.get("unique") == "fourthglobe" and str(x.get("name", "")) in PIECE_OLD:
			x["name"] = PIECE_NAME
		for k in x:
			if x[k] is Dictionary or x[k] is Array:
				rename_pieces(x[k])
	elif x is Array:
		for v in x:
			if v is Dictionary or v is Array:
				rename_pieces(v)
