## THE FINISHED BOSSES ANSWER ONE WHO KEEPS AWAY, behind ON, off; `--fromfar=1` for a run (docs/audit/2026-12-25/ranged-runs/table.md, section 4). Each out of his own
## trade, with the moves he has: whom he picks and when; no move's harm, look or time is touched. What each does is where he is: act1/warden_anew.gd (bars whenever he has
## walked too long), act1/unfinished_fight.gd (another block, the oldest falls to dust), act3/gking.gd (his charge at one who stands off), act1/stag.gd (one outside his
## clearing is charged to its edge and has the wolves on him).
## The Chained One (chained_fight.gd: his sweep within the first seconds, and he does not forget one who only steps in and out), the Carrion Queen (act1/queen_anew.gd: no place to stand
## nearer, so she drops on him at once), the Princess (act3/princess_fight.gd: the ghost horse within nine seconds); what is seen of their blows: boss_signs.gd.
##   LIFE: how much a boss has when one of these heroes comes, so that the whole fight from far is 50 to 75 seconds with a middling hand. Only the heroes who fight from
##     far have a row here; for the others who_comes.gd says it, as ever.
extends RefCounted

static var ON := false
## Who fights from far: for these alone the Chained One, the Queen and the Princess do otherwise; one who fights up close meets them as they were, also while he is still on his way to them.
const FAR := ["ranger", "mage", "warlock", "spellslinger", "cannoneer"]
static func one(hero) -> bool:
	return ON and hero != null and is_instance_valid(hero) and str(hero.cls) in FAR


const LIFE := {
	"warden": {"ranger": 0.69, "mage": 0.63, "spellslinger": 0.61},
	"headsman": {"ranger": 0.42, "mage": 0.85, "spellslinger": 0.72},
	"unfinished": {"ranger": 1.0, "mage": 1.25, "spellslinger": 0.92},
	"stag": {"ranger": 0.42, "mage": 0.8, "spellslinger": 0.61},
	"king": {"ranger": 1.9, "mage": 2.2, "spellslinger": 1.92},
	"amalgam": {"ranger": 0.88, "mage": 1.0, "spellslinger": 0.85},
	"chained": {"ranger": 0.9, "mage": 0.98, "spellslinger": 0.9},
	"chained_shore": {"ranger": 0.75, "mage": 1.18, "spellslinger": 0.75},
	"queen": {"ranger": 0.62, "mage": 0.84, "spellslinger": 0.9},
	"stoker": {"ranger": 0.79, "mage": 1.25, "spellslinger": 1.0},
	"ratking": {"ranger": 1.27, "mage": 1.4, "spellslinger": 1.42},
	"princess": {"ranger": 0.61, "mage": 1.05, "spellslinger": 0.85},
	"moth": {"ranger": 0.66, "mage": 1.03, "spellslinger": 0.9},
}


## (who_comes.gd of) His life's share for this hero, or `was`.
static func life(name: String, cls: String, was: float) -> float:
	return float(LIFE.get(name, {}).get(cls, was)) if ON else was
