## THE TALENTS DO WHAT THEIR CARDS SAY: the places where not the card but the game was at fault (found by check_cards_true.gd), mended:
##   DAMNED SOULS: the soul hits what it reaches, for 150% of a Claw Rake, and its Curse and Burn are that hit's (heroes/warlock.gd).
##   PYRE: 100% of a hit, as a man and as the demon; the Curse it leaves as it was (heroes/warlock.gd).
##   THE MAGE'S SEVEN (Charged, Storm Warp, Stormcaller, Overload, Aura, Kindling, Flame Warp): shares of attack damage, her
##     Intelligence and all her attack's words in them, not of her weapon alone (`mage_hit` below).
##   SHOULDER CHARGE: each enemy once; where he stops it strikes only whom it has not (heroes/warrior_arms.gd).
##   DRILLED LUNGE: the same (hero.gd).
##   THUNDER KNEE with LIGHTNING STANCE: the lightning goes on 4 times, not 5 (heroes/brawler.gd).
## BEHIND ITS SWITCH, OFF: `--talentstrue=1` for a run. Checked: check_talents_true.gd, `--only=talentstrue`.
extends RefCounted

static var TALENTS_TRUE := false

## (OVERLOAD, its bolts of attack damage now, a fifth of it and not half: they leap from death to death, and made the most of what these
## mends gave her against a crowd: docs/audit/2026-12-23/cards_true/STRENGTH.md)
static var OVERLOAD := 0.2

## The cards with the switch and CARDS_TRUE both on (cards_true.gd asks here first): where the game now does what the first card
## said, that card, with what else the true ones tell. With CARDS_TRUE off the cards are the first ones, which these mends make true.
const MOVES := {
	"charge": "Charge at a spot up to 6 tiles away, hitting every enemy in your way and right in front of you where you stop, each once, for 60% damage. You cannot be hurt while charging.",
}
const TALENTS := {
	"mage": {
		"kindling": "Fire hits leave Burning Ground for 2 seconds. Burning Ground: Enemies within Burning Ground take 30% of attack damage as fire damage per second, until 3 seconds after they leave.",
		"flamewarp": "Warp leaves Burning Ground along its path for 3 seconds. Burning Ground: Enemies within Burning Ground take 40% of attack damage as fire damage per second, until 3 seconds after they leave.",
		"charged": "Moving builds a charge, full after 6 tiles. When full, your next hit releases a bolt for 120% of attack damage as lightning damage that arcs between up to 5 enemies within 3.5 tiles, and applies Shock.",
		"stormwarp": "After a Warp, lightning strikes up to 4 enemies within 3.5 tiles for 100% of attack damage as lightning damage, and applies Shock.",
		"overload": "On death, Shocked enemies pass their Shock to the 3 nearest enemies within 4 tiles, and deal 20% of attack damage as lightning damage to them.",
		"stormcaller": "Every 2 seconds, lightning strikes the nearest enemy within 5 tiles for 80% of attack damage as lightning damage, and applies Shock.",
		"aura": "TAP yourself: an Aura within 3.2 tiles for 6 seconds. 10 second cooldown. Pick one. Fire: enemies take 30% of attack damage as fire damage per second. Lightning: every 0.8 seconds, a bolt hits each enemy for 45% of attack damage. Frost: gain a Barrier of 25% of your maximum life; enemies are slowed by 50%.",
	},
	"warlock": {
		"damnedsouls": "In Demon Form, each kill raises a burning soul that flies at the nearest enemy within 6 tiles for 150% of Claw Rake's damage, and Curses and Burns that enemy.",
		"pyre": "On death, Cursed enemies explode within 1.6 tiles for 100% damage.",
	},
}


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--talentstrue="):
			TALENTS_TRUE = a == "--talentstrue=1"


## A share of a Mage's attack damage as `el`: of attack `i`, the one that did it; where none did (-1), of her TAP. With the switch
## off as it was: of her weapon alone (hero.gd talent_hit, `was` the move it was given).
static func mage_hit(h, el: String, share: float, i := -1, was := -1) -> float:
	if not TALENTS_TRUE:
		return h.talent_hit(el, share, was)
	return maxf(1.0, roundf(h.avg_hit(i if i in [0, 1, 2] else 0, share, el)))
