## THE TINKERER A TURRET HERO FROM HER FIRST LEVEL (heroes/tinkerer.gd, tinkerer_look.gd, hero.gd swap). WITH IT ON:
##   TAP: a turret (her Contraption, no talent needed) thrown where she aims. It lands with a clank, unfolds in under a second and
##     lobs little bombs at what is near. Three stand. A fourth tap is never refused: THE OLDEST BLOWS UP where it stands, and the new
##     one lands. The oldest of three shows it: its fuse spits and the ring of its blast is on the floor round it. One whose time is
##     up blows too, if there is anything by it to hit; else it falls apart.
##   HOLD: the Golem planted where she aims, her one big turret. He never walks: he drops there (or rocket-jumps there from where he
##     stood), slams down, fires his small shots at what comes near and, every BIG_EVERY seconds, his big shot at the thickest of
##     them. Hold again and he goes to the new place.
##   Words on her tap and her hold work on them as they do on the Contraption and the Golem's shots.
## OFF: `--tinkturrets=1` on for a run. Checked, measured and filmed: check_tinkturrets.gd.
extends RefCounted

static var TINK_TURRETS := false

## Over her Contraption's own numbers (golem.json tune.contraption): set up sooner, since every tap past the third ends one.
const CON := {"set": 0.65, "first": 0.0, "every": 1.2, "bombFlight": 0.4, "bombFuse": 0.12}
## Her turret's little bombs, a share of the Contraption's; its blast as it goes: a share of the same hit, how wide, how far it throws.
const SHOT := 0.48
## The Golem's hits, a share of what they were: he fires his big shot by himself now, and slams down.
const GOLEM := 0.8
## Coming down, it strikes what is under it: a share of the same hit, how wide.
const LAND := {"share": 0.5, "r": 1.3}
const BLOW := {"share": 1.25, "r": 2.3, "throw": 0.5, "look": 1.2}
## A turret or the Golem aimed at an enemy comes down this far short of it, on her side: ahead of it, not inside it.
const SHORT := 0.9
## (and, for one coming at her, as far again as it runs in this many seconds: set up just as they reach it)
const AHEAD := 0.3
## The Golem: how far she plants him; past `leap` from where he stands he is dropped there anew; his landing, a share of his slam;
## and how far it throws them (little: they are to stay by the turrets); his big shot, how long after he lands and how often after that; how long he falls, and from how high (picture pixels).
const PLANT := {"range": 6.0, "leap": 11.0, "slam": 0.5, "throw": 0.4, "first": 0.4, "every": 6.0, "fall": 0.34, "high": 150.0}
## Heard and felt less, the farther off it is: none of the kick past this many tiles.
const FAR := 11.0
## How big she sees them: a turret this many times her Contraption's picture; the little bombs' blasts, so that the oldest's is THE one.
const SEEN := 1.5
const LITTLE := 0.55

const SKILL := {
	"contraption": {"name": "Turret", "verb": "THROW A TURRET",
		"desc": "Throw a turret up to 6 tiles. The turret throws bombs at nearby enemies. Up to 3 at once: throw another and the oldest blows up, hitting enemies within 2.3 tiles."},
	"golem": {"range": 6.0, "verb": "PLANT THE GOLEM",
		"desc": "Plant your Golem up to 6 tiles away. The Golem slams down, then stands and shoots at enemies, with a big shot every 6 seconds. HOLD again to plant the Golem somewhere else."},
}


## Her moves' words as the switch has them (`S`: words.json's skills).
static func words(S: Dictionary) -> void:
	if not TINK_TURRETS:
		return
	for id in SKILL:
		for k in SKILL[id]:
			S[id][k] = SKILL[id][k]
