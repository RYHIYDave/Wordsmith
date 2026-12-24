## HOW MUCH LIFE A BOSS OF THE NEW FIGHTS HAS, BY WHO COMES: one table for all of them, a hero class a row; no fight keeps numbers of its own for it. Some
## heroes deal two to three times what others do: with one life for all, the same fight is 40 s for one and 150 s for another. Laid on after a fight's own
## life, once, as he is made (monster.gd setup). Only the new fights read it (anew.gd FIGHTS); with their switches off nothing here is ever asked.
## THE MEASURE is how long a middling hand needs: 45 to 70 s for a side boss, 60 to 110 s for a floor's boss, 90 to 150 s for the four big ones
## (the Fleshmancer 5, the Drowned Eye 10, the Censor 15, the Moth 20). The row began as the Headsman's, measured on floor 2. 1.0: not measured
## (there is no Guardian in the game: a name it does not know is a Warrior).
extends RefCounted

static var ON := true
const WHO := {
	"warrior": 1.32, "mage": 1.07, "warlock": 0.94, "ranger": 0.45, "tinkerer": 0.47, "brawler": 1.35,
	"necromancer": 1.0, "assassin": 1.0, "cannoneer": 1.0, "gladiator": 1.0, "cleric": 1.0, "spellslinger": 1.0,
}


static func of(hero) -> float:
	return float(WHO.get(str(hero.cls), 1.0)) if ON and hero != null and is_instance_valid(hero) else 1.0


static func lay_on(m) -> void:
	var k := of(m.mgr.hero if m.mgr != null else null)
	if k != 1.0:
		m.max_life = maxf(1.0, roundf(m.max_life * k))
		m.life = m.max_life
