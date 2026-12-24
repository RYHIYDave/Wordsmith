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


## AND HOW MUCH MORE LIFE EACH NEW FIGHT HAS THAN IT WAS MADE WITH, so that it lasts as long as THE MEASURE says: one number a fight (anew.gd FIGHTS' names), laid
## on with the row above. Nothing else of a fight is touched by it. 1.0: as it was made. For a run, to try others: WS_LIFE="queen:2.5,stag:2".
const FIGHT := {
	"warden": 1.0, "headsman": 1.0, "turnkey": 9.0, "chained": 1.0, "stoker": 1.45, "amalgam": 1.8, "fleshmancer": 1.0, "queen": 3.0, "cantor": 1.0, "stag": 2.4,
	"crier": 1.0, "pair": 0.9, "physician": 1.0, "censor": 0.85, "princess": 1.0, "prince": 0.9, "king": 1.9, "moth": 0.85, "wolf": 1.0, "wordsmith": 1.0,
}
static var _tried = null


static func fight_k(name: String) -> float:
	if _tried == null:
		_tried = {}
		for q in OS.get_environment("WS_LIFE").split(",", false):
			_tried[q.get_slice(":", 0)] = float(q.get_slice(":", 1))
	return float(_tried.get(name, FIGHT.get(name, 1.0)))


static func of(hero) -> float:
	return float(WHO.get(str(hero.cls), 1.0)) if ON and hero != null and is_instance_valid(hero) else 1.0


static func lay_on(m, name: String) -> void:
	if not ON:
		return
	var k := of(m.mgr.hero if m.mgr != null else null) * fight_k(name)
	if k != 1.0:
		m.max_life = maxf(1.0, roundf(m.max_life * k))
		m.life = m.max_life
