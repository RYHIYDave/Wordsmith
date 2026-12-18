## THE SPELLSLINGER (the first of the six new heroes, Dexterity and Intelligence; his picks, docs/design/heroes6_briefs.md on the
## branch rules/hero-bodies: Nature, "Drawling outlaw sage"; known by "The twin bone wands"; fighting, "Six spell-shots, then
## reload": TAP a quick spell-bullet from alternating wands, six shots, then a flashy reload that sparks a nova; HOLD fan the
## hammer, a burst at everything in front; SWIPE a quick-draw roll). His kit is heroes/spellslinger.gd, his look
## heroes/spellslinger_look.gd.
##
## OFF until he has seen him (pictures first). OFF, nothing of him is anywhere: not in the game's classes nor its moves (so not on the
## title's class cards, not in the shop, not in a save: main.gd set_class makes a class it does not know the Warrior). `--spellslinger=1`
## turns him on for a run (main.gd), and `--cls=spellslinger` plays him. His body is the Ranger's pictures, a stand-in that never goes
## live (BODY); his talent tree, his place in the shop, his word and his weapons are not made yet.
##
## Every number is taken from the nearest move there is (the dispatcher's word, 18 Dec 2026: "take each from the nearest existing
## move"); where it came from is written by it.
extends RefCounted

static var on := false

## (a stand-in: the Ranger's pictures, his roll's among them; it never goes live)
const BODY := "ranger"

## THE CLASS (words.json classes): Dexterity his own, Intelligence beside it, his first attributes the Tinkerer's (the other hero of
## Dexterity and Intelligence); the Ranger's bow in his hand till his own weapons are made (the stand-in body holds a bow).
const CLASS := {"name": "Spellslinger", "blurb": "Twin bone wands. Six shots, then a nova.", "primary": "dex", "two": ["dex", "int"],
	"attrs": {"str": 6, "dex": 11, "int": 11}, "starts": "bow", "moves": ["spellshot", "fanhammer", "drawroll"]}

## HIS THREE MOVES (words.json skills):
##   SPELL-SHOT (tap): the Ranger's Shot's numbers (dmg 1, range 11, radius 0.25, speed 16, wind-up 0.333, follow 0.32), from his two
##     wands in turn.
##   FAN THE HAMMER (hold): the Ranger's Volley's cost and timing (dmg 0.7, cooldown 5, mana 14, wind-up 0.4, follow 0.36); its reach
##     the Mage's Wave's (6); six bullets, each striking on its own (up close most strike the one in front, further off they spread).
##   QUICK-DRAW ROLL (swipe): the Ranger's Trap's roll (range 3.4, cooldown 3, two charges, nothing reaching him while he rolls, dmg
##     1.2 for what it fires); at its end one spell-bullet at the nearest enemy, as far as the Spell-Shot reaches.
const SKILLS := {
	"spellshot": {"id": "spellshot", "name": "Spell-Shot", "kind": "projectile", "icon": "shot", "dmg": 1, "cooldown": 0, "mana": 0, "range": 11,
		"radius": 0.25, "speed": 16, "sockets": true, "verb": "SHOOT", "windup": 0.333, "follow": 0.32,
		"desc": "Fire a spell-bullet from each wand in turn for 100% damage. After six, a reload that bursts in a nova round you for 60% damage."},
	"fanhammer": {"id": "fanhammer", "name": "Fan the Hammer", "kind": "fan", "icon": "volley", "dmg": 0.7, "cooldown": 5, "mana": 14, "range": 6,
		"radius": 0.25, "speed": 16, "sockets": true, "verb": "FAN THE HAMMER", "windup": 0.4, "follow": 0.36,
		"desc": "Six spell-bullets in a fan before you, each for 70% damage. Up close, most of them strike the enemy in front."},
	"drawroll": {"id": "drawroll", "name": "Quick-Draw Roll", "kind": "roll", "icon": "trap", "dmg": 1.2, "cooldown": 3, "mana": 0, "range": 3.4,
		"radius": 0.25, "speed": 0, "sockets": true, "verb": "ROLL AND DRAW", "windup": 0, "follow": 0,
		"desc": "Roll up to 3.4 tiles. You cannot be hurt while rolling. As you come up, a spell-bullet at the nearest enemy for 120% damage. Holds 2 charges."},
}

## THE CYLINDER AND THE NOVA (his kit's own numbers):
##   six shots (his pick's own number); the reload 1.5 s (the Snipe's draw to full, clips.json swap.snipe.full: the nearest wait
##   that readies a shot); the nova 2.2 tiles round him for 60% of the Spell-Shot (the Mage's Orb, whose wave is a nova: words.json
##   orb, radius 2.2, dmg 0.6). THE FAN: six bullets, 0.16 radians apart (the Ranger's Twin pair's spread, ranger.gd).
const TUNE := {"shots": 6, "reload": 1.5, "novaR": 2.2, "novaDmg": 0.6, "fanN": 6, "fanStep": 0.16, "wandSide": 0.18}


## His class and moves put in the game's data (words.gd data), while he is on; nothing while he is off. Done once.
static func add_to(d: Dictionary) -> void:
	if not on or d.is_empty() or (d["classes"] as Dictionary).has("spellslinger"):
		return
	d["classes"]["spellslinger"] = CLASS.duplicate(true)
	for k in SKILLS:
		d["skills"][k] = (SKILLS[k] as Dictionary).duplicate(true)


## The class whose pictures and first weapon he borrows: his stand-in's, the Ranger's; any other hero's own.
static func body(c: String) -> String:
	return BODY if c == "spellslinger" else c
