## HOW MANY BLOWS A HERO'S TAP HAS BEFORE IT BEGINS AGAIN: the one place it is said. FINISHER on a tap asks it (class_words.gd cast): the last of them lands again.
##   NEW     his own number, for a hero drawn new (first/first.gd `on`: who is in). Every other hero is as he was: every third use of the tap counts, whatever lies between.
extends RefCounted

const TODAY := 3
const NEW := {"spellslinger": 6, "brawler": 4, "gladiator": 4, "assassin": 4, "warrior": 3, "mage": 3, "ranger": 3, "cleric": 3, "necromancer": 3, "demon": 3, "cannoneer": 2}
## (so long without a blow after the last could have been followed, and the next is the first again: six_kit.gd COMBO)
const PAUSE := 0.7
## How the last of them is called on his card, by the move (the moves a talent puts in their place have no combo of their own: every third use)
const SAID := {"clswing": ["cleric", "the last hit of your combo"], "cnshot": ["cannoneer", "the last shot of your combo"], "shot": ["ranger", "the last shot of your combo"], "ssshot": ["spellslinger", "the last shot before you reload"], "vpunch": ["brawler", "the last hit of your combo"], "vkick": ["brawler", "the last hit of your combo"], "asstab": ["assassin", "the last hit of your combo"], "ncreap": ["necromancer", "the last hit of your combo"], "wave": ["mage", "every 3rd Wave of a combo"],
	"strike": ["warrior", "the last hit of your combo"], "cleave": ["warrior", "the last hit of your combo"], "smash": ["warrior", "the last hit of your combo"]}


static func is_new(cls: String) -> bool:
	return NEW.has(cls) and load("res://scripts/first/first.gd").on(cls)


static func of(cls: String) -> int:
	return int(NEW[cls]) if is_new(cls) else TODAY


static func said(id: String) -> String:
	return SAID[id][1] if SAID.has(id) and is_new(SAID[id][0]) else ""
