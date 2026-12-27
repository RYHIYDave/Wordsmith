## HOW MUCH LIFE A BOSS OF THE NEW FIGHTS HAS, BY WHO COMES: one table for all of them, a hero class a row; no fight keeps numbers of its own for it. Some
## heroes deal two to three times what others do: with one life for all, the same fight is 40 s for one and 150 s for another. Laid on after a fight's own
## life, once, as he is made (monster.gd setup). Only the new fights read it (anew.gd FIGHTS); with their switches off nothing here is ever asked.
## THE MEASURE is how long a middling hand needs, the mean over the six heroes: about a minute (50 to 70 s); up to two minutes for the four big ones (the
## Fleshmancer 5, the Drowned Eye 10, the Censor 15, the Moth 20: 95 to 120 s); the Warped Wordsmith about 80. WHO: so that no hero needs much longer than
## another, 45 to 80 s in the mean over all the new fights: measured on them.
extends RefCounted

const FromFar := preload("res://scripts/from_far.gd")

static var ON := true
const WHO := {
	"warrior": 0.97, "mage": 1.13, "warlock": 0.88, "ranger": 0.69, "tinkerer": 0.58, "brawler": 0.96,
	# (the six new ones: reckoned from docs/audit/2026-12-24/heroes6/seats/STRONG.md, THE BOSS, and measured in the great join, one fight a boss: they hold,
	# but at the Censor; the Necromancer, the Cleric and the Gladiator to be measured once more when their new bodies are in)
	"necromancer": 0.75, "assassin": 0.92, "cannoneer": 0.73, "gladiator": 0.81, "cleric": 0.81, "spellslinger": 0.88,
}

## (MEASURED ANEW WITH REAL HEROES, who have played their way to a boss (check_real_hero.gd), 27 Dec 2026: the Mage's fights were 78 seconds where the Warrior's and the Cleric's were 55, and so
## she had half as many blows again to take: on every row of hers)
const REAL := {"mage": 0.75}
## (where the common row does not fit one fight, its own number for that hero; `wolf_lake`: the Mist Wolf on his frozen lake: act1/wolf_hunt.gd life_row)
## (THE CHAINED ONE ON HIS SHORE, off, shore/ship_shore.gd: his great moves come up close there too, so it is another length than in the prison; laid on by its own name)
const ON_SHORE := {"warrior": 1.01, "mage": 1.1, "warlock": 0.75, "ranger": 0.47, "tinkerer": 0.58, "brawler": 0.94}
const SHORE_LIFE := 1.9

## (where the common row does not fit one fight, its own number for that hero)
const HIS_OWN := {
	"headsman": {"warrior": 0.92, "mage": 0.95, "warlock": 1.1, "ranger": 0.75, "tinkerer": 0.52, "brawler": 0.85, "gladiator": 1.05},
	"censor": {"assassin": 0.45, "gladiator": 0.36},
	"unfinished": {"warrior": 0.93, "brawler": 1.2, "mage": 0.98, "warlock": 0.98, "ranger": 0.58, "tinkerer": 0.54},
	"eye": {"warrior": 1.6, "mage": 1.33, "warlock": 0.53, "ranger": 0.95, "tinkerer": 0.45, "brawler": 0.8},
	"princess": {"tinkerer": 0.36},
	"prince": {"ranger": 0.5, "mage": 0.78},
	"ratking": {"warrior": 1.32, "warlock": 0.94, "brawler": 1.35, "ranger": 1.2, "tinkerer": 1.15, "mage": 1.35},
	"wordsmith": {"warrior": 1.05, "brawler": 0.76, "assassin": 1.04, "gladiator": 0.63, "cleric": 0.94, "ranger": 1.43, "mage": 1.28, "warlock": 0.86, "tinkerer": 0.64, "necromancer": 0.3, "cannoneer": 0.65, "spellslinger": 0.79},
	"pair": {"warrior": 0.92, "ranger": 0.6, "mage": 0.98, "brawler": 0.8},
	"cantor": {"warrior": 1.15, "ranger": 0.72, "tinkerer": 0.52, "warlock": 1.25, "spellslinger": 0.8, "brawler": 0.82},
	"chieftain_hall": {"warrior": 1.1, "brawler": 0.8, "gladiator": 0.7, "assassin": 1.13, "necromancer": 0.71, "cleric": 0.87, "ranger": 0.42, "mage": 0.81, "warlock": 0.53, "tinkerer": 0.4, "cannoneer": 0.44, "spellslinger": 0.42},
	"wolf_lake": {"warrior": 0.49, "ranger": 0.39, "mage": 0.6, "warlock": 0.72, "tinkerer": 0.37, "brawler": 0.85, "necromancer": 0.51, "assassin": 0.52, "cleric": 0.81, "cannoneer": 0.55, "gladiator": 0.55, "spellslinger": 0.62},
}


## HOW LONG THEY LAST: one number of life a fight (anew.gd FIGHTS' names), laid on with the row above, over the life its maker gave it; and where a fight made for
## half a minute would then fell a middling hand, the strength of his blows, only downwards, never under 0.6. Nothing else of a fight is touched. Part of the new
## fights: with them off nothing here is ever asked. `--bosslife=0`, for measuring: the life its maker gave it.
## [life, blows]. For a run, to try others: WS_LIFE="queen:2.5:0.7,stag:2".
static var LIFE_FOR_LENGTH := true
const FIGHT := {
	"warden": [0.95, 1.0], "headsman": [1.05, 1.0], "turnkey": [11.0, 1.0], "chained": [0.68, 1.0], "stoker": [1.7, 1.0], "amalgam": [1.7, 1.0],
	"fleshmancer": [0.67, 1.0], "queen": [3.1, 0.6], "cantor": [0.5, 1.0], "stag": [2.3, 0.6], "wolf": [4.5, 1.0], "chieftain": [1.5, 1.0],
	"eye": [0.92, 1.0], "crier": [0.78, 1.0], "pair": [1.35, 1.0], "physician": [0.78, 1.0], "censor": [0.88, 1.0], "princess": [0.58, 1.0],
	"prince": [0.68, 0.8], "gqueen": [0.71, 1.0], "king": [1.4, 1.0], "moth": [0.72, 1.0], "wordsmith": [1.36, 1.0], "ratking": [1.55, 0.9],
	"chieftain_hall": [0.82, 1.0], "wolf_lake": [4.4, 1.0],
}
## (floor 13's two: whoever is left goes wild; so that it is now he, now she who falls first: he lies in everybody's way, she is up and away half the time)
const OF_TWO := {"scraper": 1.12, "quill": 0.74}
static var _tried = null


static func fight_k(name: String) -> Array:
	if _tried == null:
		_tried = {}
		for q in OS.get_environment("WS_LIFE").split(",", false):
			_tried[q.get_slice(":", 0)] = [float(q.get_slice(":", 1)), float(q.get_slice(":", 2)) if q.get_slice_count(":") > 2 else 1.0]
	if name == "chained_shore" and not _tried.has(name):
		return [SHORE_LIFE if LIFE_FOR_LENGTH else 1.0, 1.0]
	return _tried.get(name, FIGHT.get(name, [1.0, 1.0]) if LIFE_FOR_LENGTH else [1.0, 1.0])


static func of(hero, name := "") -> float:
	if name == "chained_shore":
		return FromFar.life(name, str(hero.cls), float(ON_SHORE.get(str(hero.cls), WHO.get(str(hero.cls), 1.0)))) if ON and hero != null and is_instance_valid(hero) else 1.0
	# (nor before one who keeps the numbers of his own fights yet: portal_run.gd KEEPS)
	return (1.0 if preload("res://scripts/portal_run.gd").KEEPS.has(name) else float(REAL.get(str(hero.cls), 1.0))) * FromFar.life(name, str(hero.cls), float(HIS_OWN.get(name, {}).get(str(hero.cls), WHO.get(str(hero.cls), 1.0)))) if ON and hero != null and is_instance_valid(hero) else 1.0


static func lay_on(m, name: String) -> void:
	# (one fight of his in one place, another in another: each its own row)
	var row: String = m.h2.life_row() if m.h2 != null and m.h2.has_method("life_row") else name
	if name == "chieftain" and preload("res://scripts/jungle/troll_city.gd").ON:
		row = "chieftain_hall"
	if name == "chained" and load("res://scripts/shore/ship_shore.gd").on():
		row = "chained_shore"
	var F := fight_k(row)
	var k := of(m.mgr.hero if m.mgr != null else null, row) * float(F[0]) * float(OF_TWO.get(m.kind, 1.0) if name == "pair" else 1.0)
	if k != 1.0:
		m.max_life = maxf(1.0, roundf(m.max_life * k))
		m.life = m.max_life
	if float(F[1]) != 1.0:
		m.dmg_min *= maxf(0.6, float(F[1]))
		m.dmg_max *= maxf(0.6, float(F[1]))
