## THE TINKERER A TURRET HERO FROM HER FIRST LEVEL (heroes/tinkerer.gd, tinkerer_look.gd, hero.gd swap). WITH IT ON:
##   TAP: a turret (her Contraption, no talent needed) thrown where she aims. It lands with a clank, unfolds in under a second and
##     lobs little bombs at what is near. Three stand. A fourth tap is never refused: THE OLDEST BLOWS UP where it stands, and the new
##     one lands. The oldest of three shows it: its fuse spits and the ring of its blast is on the floor round it. One whose time is
##     up blows too, if there is anything by it to hit; else it falls apart.
##     The blast is for where it counts: an oldest with no enemy by it folds up, and, if the new one is thrown at enemies, hands its bomb
##     on: the blast is where the new one lands.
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
## What the words BEHIND her tap leave, they leave where a turret lands, once, as hard as her Bomb Toss left it (its hit over the turret's).
const LEAVES := 2.35
## The Golem's hits, a share of what they were: he fires his big shot by himself now, and slams down.
const GOLEM := 0.8
## Coming down, it strikes what is under it: a share of the same hit, how wide.
## All within `reel` of where it lands stagger for `secs` (an Elite half as long, a boss not at all, none again within 1.5 s: monster.gd).
const LAND := {"share": 0.5, "r": 1.3, "reel": 1.0, "secs": 0.5}
const BLOW := {"share": 1.25, "r": 2.3, "throw": 0.5, "look": 1.2}
## A turret or the Golem aimed at an enemy comes down this far short of it, on her side: ahead of it, not inside it.
const SHORT := 0.9
## (and, for one coming at her, as far again as it runs in this many seconds: set up just as they reach it)
const AHEAD := 0.3
## The Golem: how far she plants him; past `leap` from where he stands he is dropped there anew; his landing, a share of his slam;
## and how far it throws them (little: they are to stay by the turrets); asked no farther than `stay` from where he stands, he keeps his ground
## and fires his big shot at once; his big shot, how long after he lands and how often after that; how long he falls, and from how high (picture pixels).
const PLANT := {"range": 6.0, "leap": 11.0, "slam": 0.5, "stay": 1.8, "throw": 0.4, "first": 0.4, "every": 6.0, "fall": 0.34, "high": 150.0}
## Heard and felt less, the farther off it is: none of the kick past this many tiles.
const FAR := 11.0
## How big she sees them: a turret this many times her Contraption's picture; the little bombs' blasts, so that the oldest's is THE one.
const SEEN := 1.5
const LITTLE := 0.55
## Its tripod stretched, so that its barrel stands over the heads of a crowd: how much taller (picture pixels, before SEEN), and where
## its legs begin over its foot (its picture's own pixels).
const TALL := 18.0
const LEGS := 9.0

## HER TREE (talents.gd _turrets): the same stones by the same ids in the same places, so that a talent bought before is the one in its
## place now, and no point is lost. Their names and cards.
const NAMES := {"bombsaway": "Drop In", "contraptions": "Energy Turrets", "cointoss": "Jackpot"}
const TEXT := {
	"bombsaway": "Landing from Blast Jump sets down a turret where you land.",
	"clustervials": "Your turrets' bombs burst into 3 small bombs that bounce up to 1.5 tiles and burst for 35% damage each.",
	"tar": "Your turrets' bombs leave Tar for 3 seconds. Tar: Enemies within Tar are slowed by 80%.",
	"madmixture": "Your turrets' bombs also apply Burn, Chill or Poison, at random.",
	"contraptions": "Your turrets shoot Energy Bolts instead of bombs. Turrets grow with Intelligence.",
	"teslafence": "Every 0.5 seconds, lightning strikes enemies on the line between 2 turrets up to 7 tiles apart, for 50% damage.",
	"cointoss": "A turret that blows up throws 8 gold coins in all directions, for 45% damage each. Each blast costs 5 gold. With less than 5 gold, no coins are thrown and no gold is spent.",
	"alchemy": "Enemies killed by a turret blowing up always drop gold.",
	"thebigone": "Every 3rd turret that blows up has a 100% wider blast, and stuns enemies for 1.2 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"gunarm": "The Golem's cannon becomes a Tesla Coil that zaps the nearest enemy. The Golem's big shot becomes a beam.",
	"markii": "You can plant 2 Golems at once.",
	"overdrive": "Planting your Golem gives the Golem and your turrets 100% increased attack speed for 5 seconds.",
	"growthserum": "A turret that blows up beside your Golem makes the Golem 100% bigger, and deal 100% more damage, for 5 seconds.",
	"smokescreen": "A turret that blows up leaves a smoke cloud for 3 seconds. Inside the smoke cloud, at least 50% dodge chance.",
	"rollbomb": "Your roll leaves a turret where it began.",
}
const PATH := {"vials": "TURRETS"}
const JACKPOT := {"n": 8, "share": 0.45, "gold": 5}
const BIG := {"every": 3, "wide": 2.0}
## Her uniques' cards (inventory.gd does_of).
const DOES := {
	"stickywrench": ["Your turrets' bombs stick to what they hit and burst a moment later, 100% wider."],
	"foremanswrench": ["When you throw a turret, each of your Golems throws a bomb at the same spot."],
	"companyscrip": ["Planting your Golem and Blast Jump have no cooldown."],
}

const SKILL := {
	"contraption": {"name": "Turret", "verb": "THROW A TURRET",
		"desc": "Throw a turret up to 6 tiles. The turret throws bombs at nearby enemies. Where it lands, enemies stagger. Up to 3 at once: throw another and the oldest blows up, hitting and staggering enemies within 2.3 tiles."},
	"golem": {"range": 6.0, "verb": "PLANT THE GOLEM",
		"desc": "Plant your Golem up to 6 tiles away. The Golem slams down, then stands and shoots at enemies, with a big shot every 6 seconds. HOLD again to plant the Golem somewhere else, or near the Golem to fire the big shot at once."},
}


## Her moves' words as the switch has them (`S`: words.json's skills).
static func words(S: Dictionary) -> void:
	if not TINK_TURRETS:
		return
	for id in SKILL:
		for k in SKILL[id]:
			S[id][k] = SKILL[id][k]
