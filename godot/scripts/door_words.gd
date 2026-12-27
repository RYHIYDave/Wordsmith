## THE DOOR WORDS: CHAINS, SIEGE, TOLL AND CROWN (his idea, 24 Nov 2026: “We have words for the 4 different encounters in levels
## (chained rare, strongholds, muffled bells, and cards).  If you put those words in the endless door, you get more encounters of
## that type.”; asked whether the words we have or new ones, his pick: “Four new door-only words”, “Like Greed: Chains, Siege, Toll
## and Crown. Each is only for the door: no monster carries it and it only brings more of its encounter.”). Each goes only into the
## Rim's door (no move, no piece of gear, no stronghold's altar takes it; it never melds), drops only on an endless level (the four
## sharing one rune's share of what drops there, loot.gd drops_at), and burned into the door, no monster of that level carries it
## and it drops no more often for it (loot.gd DOOR_WORDS), and that level holds more of its encounter:
##   CHAINS, the chained rares: twice as many (chained_rare.gd ENDLESS_N, 2 to 3, made 4 to 6).
##   SIEGE, the strongholds: twice as many: four of the cult's gates where there would be two; on floors 6 to 10, whose own
##     strongholds stay as they are, up to two gates beside them (act1/altar_rooms.gd, act1/quest610.gd).
##   TOLL, the Muffled Bells: on the level for sure (not one level in three, act2/bells_any.gd), and every bell rung calls its tough
##     ones twice over (act2/bells.gd _tough); on the city's floors, where the Bells ring for sure already, the tough ones twice.
##   CROWN, the royals' packs: on the level for sure (not one level in two) and twice as many of its packs touched by a royal (half,
##     not a quarter: main.gd royal_packs); on the High City's floors, whose own royals stay, a quarter more of its packs touched.
## ON: pictures first (their stones, docs/mockups/door_words/, https://claude.ai/artifact/QxnGXdmQm1j11rGyFaGCYe); ON at his pick,
## “Switch them on (Recommended)”, 24 Nov 2026.
## DOOR_ROLL (words.gd; docs/gameplay/seven_small_rule_changes.md, part 6), his words, 29 Nov 2026: “Make them a roll.  100-200%
## more”, and asked how, “Roll when the door opens (Recommended)”: every rune of a word the same (it reads the range); as the door opens
## each door word burned in rolls a whole number from 100 to 200, every one as likely (main.gd _burn_plan, door_rolls), and brings
## 1 + that many hundredths times its encounter (more), rounded to whole ones (a half up): Chains of the level's 2 or 3, Siege of 2
## (6 at most; on floors 6 to 10, 2 x the roll's hundredths beside the floor's own), Toll a third tough one at the last bells rung,
## as many as the roll's share over 100 of the bells that call one, Crown a chance for each pack (25% x (1 + roll); on the High
## City's floors, 25% x the roll's hundredths of the other packs).
extends RefCounted

const Words := preload("res://scripts/words.gd")

const IDS := ["chains", "siege", "toll", "crown"]
static var ON := true
## (how many times as many chained rares, strongholds, royals' packs; the tough ones at each bell)
const MORE := 2
## (Crown on the High City's floors, their own royals kept: the share of the packs left that a royal touches)
const CROWN_OWN := 0.25
## (Siege on floors 6 to 10, their own strongholds kept: the cult's gates beside them, as many as the edges hold)
const SIEGE_OWN := 2


static func is_door(w) -> bool:
	return w != null and IDS.has(str(w))


## Whether he can come to the Rim's door (portal_run.gd HOME: his home is one town for good, the first).
static func reach() -> bool:
	return load("res://scripts/portal_run.gd").home_name() in ["", "rim"]


## Why nothing else takes one. (Out of reach, no text speaks of the Rim: a hero may still hold one.)
static func only() -> String:
	return "Only for the Rim's door" if reach() else "No use for now"


## The door words that can do anything now: Siege only while the cult's gates are laid (act1/altar_rooms.gd ON, pictures first):
## until then it neither drops nor is listed among the words to find, so none is found that does nothing.
## (And none where the Rim's door is out of his reach.)
static func live() -> Array:
	if not reach():
		return []
	var rooms_on: bool = bool(load("res://scripts/act1/altar_rooms.gd").ON)
	return IDS.filter(func(w): return w != "siege" or rooms_on)


## How many times `w` is burned into the level he is on (main.gd dungeon_words): 0 or 1, as the door takes a word only once.
static func burned(main, w: String) -> int:
	if main == null or not bool(main.get("in_endless")):
		return 0
	var n := 0
	for o in main.dungeon_words:
		if str(o) == w:
			n += 1
	return n


## How many times as much of its encounter `w` brings, burned into the level he is on: MORE (twice), or with DOOR_ROLL its roll,
## 1 + roll / 100 (2 to 3; 2 with no roll kept).
static func more(main, w: String) -> float:
	if not Words.DOOR_ROLL or main == null:
		return float(MORE)
	var rolls = main.get("door_rolls")
	if not (rolls is Dictionary) or not rolls.has(w):
		return float(MORE)
	return 1.0 + float(rolls[w]) / 100.0


## `n` of an encounter, `w` burned in: twice, or with DOOR_ROLL n x (1 + roll / 100), rounded (a half up). Chains' chained rares.
static func times(main, w: String, n: int) -> int:
	if Words.DOOR_ROLL:
		return roundi(n * more(main, w))
	return n * MORE


## Toll burned in: how many tough ones the `k`-th bell rung calls, of the `callers` bells that call one: two; with DOOR_ROLL a third
## at as many of them as the roll's share over 100 says, rounded, the last bells he rings first.
static func toll_reps(main, k: int, callers: int) -> int:
	if not Words.DOOR_ROLL:
		return MORE
	var thirds: int = roundi(callers * (more(main, "toll") - 2.0))
	return 3 if k > callers - thirds else 2


## Crown burned in: the share of the packs a royal touches: half (`base` x 2), or on the High City's floors (`own`) CROWN_OWN; with
## DOOR_ROLL `base` x (1 + roll / 100), and on the High City's floors CROWN_OWN x the roll's hundredths.
static func crown_share(main, own: bool, base: float) -> float:
	if not Words.DOOR_ROLL:
		return CROWN_OWN if own else base * MORE
	return CROWN_OWN * (more(main, "crown") - 1.0) if own else base * more(main, "crown")


## Siege burned in on floors 6 to 10, beside their own: SIEGE_OWN, or with DOOR_ROLL SIEGE_OWN x the roll's hundredths, rounded.
static func siege_own(main) -> int:
	if not Words.DOOR_ROLL:
		return SIEGE_OWN
	return roundi(SIEGE_OWN * (more(main, "siege") - 1.0))


## A roll as the door opens (DOOR_ROLL): a whole number from 100 to 200, every one as likely.
static func roll(rng: RandomNumberGenerator = null) -> int:
	return rng.randi_range(Words.DOOR_ROLL_FROM, Words.DOOR_ROLL_TO) if rng != null else randi_range(Words.DOOR_ROLL_FROM, Words.DOOR_ROLL_TO)


## (DOOR_ROLL) The word with its roll, as the door opens and while he is on that level: “Chains: 147% more Chained Rares”.
static func rolled(w: String, n: int) -> String:
	match w:
		"chains":
			return "Chains: %d%% more Chained Rares" % n
		"siege":
			return "Siege: %d%% more Strongholds" % n
		"toll":
			return "Toll: %d%% more tough monsters at the Muffled Bells" % n
		"crown":
			return "Crown: %d%% more Royal Packs" % n
	return w


## What it does burned in, as the Rim's door says it (inventory.gd, the gate's lines): `short` its line under its name there.
## DOOR_ROLL: the range, the same on every rune.
static func line(w: String, short := false) -> String:
	# (the short line under the roll, the Story chat's text for the rune, docs/story/word_wording.md, less its "Rim's door only.")
	if Words.DOOR_ROLL:
		match w:
			"chains":
				return "100% to 200% more Chained Rares." if short else "100% to 200% more chained rares on the level, rolled as the door opens"
			"siege":
				return "100% to 200% more Strongholds." if short else "100% to 200% more strongholds on the level, rolled as the door opens"
			"toll":
				return "Muffled Bells always appear. Muffled Bells call 100% to 200% more tough enemies." if short else "The Muffled Bells for sure, and 100% to 200% more tough monsters at the bells, rolled as the door opens"
			"crown":
				return "Royal Packs always appear. 100% to 200% more Royal Packs." if short else "Royal packs for sure, and 100% to 200% more royal packs, rolled as the door opens"
	match w:
		"chains":
			return "100% more chained rares." if short else "100% more chained rares on the level"
		"siege":
			return "100% more strongholds." if short else "100% more strongholds on the level"
		"toll":
			return "The Muffled Bells for sure, 100% more tough monsters." if short else "The Muffled Bells for sure, and 100% more tough monsters at each bell"
		"crown":
			return "Royal packs for sure, 100% more." if short else "Royal packs for sure, and 100% more royal packs"
	return ""
