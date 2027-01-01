## HOW MANY BLOWS A HERO'S TAP HAS BEFORE IT BEGINS AGAIN: the one place it is said. FINISHER in front of a tap asks it (class_words.gd cast): the last of them lands again.
##   TODAY   every hero's taps go round in three (six_kit.gd `blow`, the Brawler's ROW, the Warrior's three cuts); the Tinkerer has no combo: every third use of hers counts.
##   NEW     his own number, once his new blows are in the game: whoever brings them in says so with their switch: Combos.IN["gladiator"] = true.
extends RefCounted

const TODAY := 3
const NEW := {"spellslinger": 6, "brawler": 4, "gladiator": 4, "assassin": 4, "warrior": 3, "mage": 3, "ranger": 3, "cleric": 3, "necromancer": 3, "demon": 3, "cannoneer": 2}
## (whose new blows are in)
static var IN := {}
## (so long without a blow after the last could have been followed, and the next is the first again: six_kit.gd COMBO)
const PAUSE := 0.7


## How many blows; 0 for one who has no combo.
static func of(cls: String) -> int:
	if cls == "tinkerer":
		return 0
	return int(NEW.get(cls, TODAY)) if IN.get(cls, false) else TODAY
