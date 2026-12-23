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
## WHAT A CARD'S PERCENT MEANS: 100% damage is what Strike's own 100% does in the game (words.gd: Strike's 1 made WARRIOR_MORE, 1.5). Her tap's move
## is 0.55 of the weapon, her hold's 1.6; so P% on a card is P / 100 * 1.5 / 0.55 here (TAP), and `--only=tinkcards` measures each in play.
const TAP := 1.5 / 0.55
const SHOT := 0.18 * TAP
const BOLT := 0.17 * TAP / 1.2
## (and it leaps on to the next enemy within so many tiles, for a share of that)
const LEAP := {"r": 2.5, "share": 0.5}
const FENCE := 0.20 * TAP / 1.2
## What the words BEHIND her tap leave, they leave where a turret lands, once, as hard as her Bomb Toss left it (its hit over the turret's).
const LEAVES := 2.35
## The Golem's hits, a share of what they were: he fires his big shot by himself now, and slams down.
const GOLEM := 0.78125
## Coming down, it strikes what is under it: a share of the same hit, how wide.
## All within `reel` of where it lands stagger for `secs` (an Elite half as long, a boss not at all, none again within 1.5 s: monster.gd).
const LAND := {"share": 0.18 * TAP, "r": 1.3, "reel": 1.0, "secs": 0.0}
## A turret coming down draws eyes: whoever stands within `r` of it goes at it, not at her, for `secs` (a boss never), and looks at no other
## for `again` seconds; its blows do it no harm.
static var EYES_ON := true
const EYES := {"r": 2.0, "secs": 1.0, "again": 8.0, "size": 0.35}
## The Tarwrench with Energy Turrets: a bolt leaves a drop of tar on what it strikes, that goes where it goes.
const DROP := {"r": 0.55, "secs": 2.0, "crawl": 0.5}
const BLOW := {"share": 0.45 * TAP, "r": 2.3, "throw": 0.5, "look": 1.2}
## A turret or the Golem aimed at an enemy comes down this far short of it, on her side: ahead of it, not inside it.
const SHORT := 0.9
## (and, for one coming at her, as far again as it runs in this many seconds: set up just as they reach it)
const AHEAD := 0.3
## The Golem: how far she plants him; past `leap` from where he stands he is dropped there anew; his landing, a share of his slam;
## and how far it throws them (little: they are to stay by the turrets); asked no farther than `stay` from where he stands, he keeps his ground
## and fires his big shot at once; his big shot, how long after he lands and how often after that; how long he falls, and from how high (picture pixels).
const PLANT := {"range": 6.0, "leap": 11.0, "slam": 0.48, "stay": 1.8, "throw": 0.4, "first": 0.4, "every": 6.0, "fall": 0.34, "high": 150.0}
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
const NAMES := {"bombsaway": "Drop In", "contraptions": "Energy Turrets"}
## FIVE OF HERS GO (four about gold, one about smoke), and five new ones stand in their places, joined as the old ones were
## (talents.gd _turrets); their rules: tinkerer_rigs.gd; their looks: tinkerer_rigs_look.gd.
const NODES := {
	"cointoss": {"id": "totem", "name": "Totem", "big": true, "path": "vials",
		"text": "A turret thrown onto another turret is bolted on top of it, up to 3 high. Each turret on top makes the totem shoot 1 tile farther and hit 20% harder. A 4th blows up the lowest for 30% less damage."},
	"fortune": {"id": "assemblyline", "name": "Assembly Line", "big": true, "path": "vials",
		"text": "You can have 5 turrets at once. Each does 10% less damage."},
	"alchemy": {"id": "crossfire", "name": "Crossfire", "big": false, "path": "vials",
		"text": "An enemy shot at by 2 or more of your turrets takes 10% more damage for each of them, up to 30%."},
	"prospector": {"id": "saddleguns", "name": "Saddle Guns", "big": true, "path": "golem",
		"text": "A turret thrown onto your Golem rides on the Golem's shoulder and shoots from there, up to 2. Turrets on the Golem deal 10% more damage, and blow up 30% wider."},
	"smokescreen": {"id": "onthemarch", "name": "On the March", "big": true, "path": "vials",
		"text": "Your turrets get up and follow you when you are more than 4 tiles away, and shoot as they go. Turrets deal 10% more damage."},
}
const IDS := ["totem", "assemblyline", "crossfire", "saddleguns", "onthemarch"]
## (thrown within `snap` tiles of a turret, it lands on that one; `high` at most; what each one on top adds; what is left of the blast of one blown up from under others)
const TOTEM := {"snap": 2.0, "high": 3, "far": 1.0, "hit": 0.2, "blast": 0.7}
const ASSEMBLY := {"most": 5, "share": 0.9}
## (`secs`: how long after its shot a turret still counts as shooting at that one)
const CROSS := {"each": 0.1, "most": 0.3, "secs": 1.5}
const SADDLE := {"snap": 1.5, "most": 2, "shake": 0.9, "hit": 0.1, "wide": 1.3}
## (up and off when she is `from` tiles away; settled again within `to` of the place it goes to, `back` tiles behind her; how much
## faster than she runs; stuck this many seconds, it hops to her)
const MARCH := {"from": 4.0, "to": 0.45, "back": 1.7, "pace": 1.25, "stuck": 2.0, "hit": 0.1}
## FLAMES, one of Energy Turrets' three: how far, how often (4 a second at her wrench's own pace), each one's share, how wide to either side (radians), and its Burn, a share of what a brew of
## that hit would leave.
const PICK := {"ids": ["energy", "flames", "bombs"], "names": ["BOLTS", "FLAMES", "BOMBS"]}
const FLAME := {"reach": 3.0, "every": 0.332, "share": 0.08 * TAP, "wide": 0.24, "burn": 0.5}
const TOLD := "The Tinkerer has new talents: Totem and four more."


## A saved Tinkerer who had any of the five that went: true (the save is then written at once), and what she is told, once, as she comes
## in. (main.gd, after her talents are put back: talents.gd clean let go of the five, and of what could only be reached through one.)
static func mend_save(main, s: Dictionary) -> bool:
	if not TINK_TURRETS or main.hero.cls != "tinkerer" or not s.get("talents") is Array:
		return false
	var had: Array = s["talents"]
	if not NODES.keys().any(func(id): return had.has(id)):
		return false
	var back: int = had.size() - (main.hero.talents as Array).size()
	main.slot_note = (main.slot_note as Array) + [TOLD, "%d talent point%s back. Spend %s on the TALENTS page." % [back, " is" if back == 1 else "s are", "it" if back == 1 else "them"]]
	return true


const TEXT := {
	"bombsaway": "Landing from Blast Jump sets down a turret where you land.",
	"clustervials": "Your turrets' bombs burst into 3 small bombs that bounce up to 1.5 tiles and burst for 35% of the bomb's damage each.",
	"tar": "Your turrets' bombs leave Tar for 3 seconds. Tar: Enemies within Tar are slowed by 80%.",
	"madmixture": "Your turrets' bombs also apply Burn, Chill or Poison, at random.",
	"contraptions": "Turrets grow with Intelligence. Pick one. Bolts: your turrets shoot Energy Bolts for 17% damage, and each bolt leaps to 1 more enemy for 50% of that. Flames: your turrets breathe fire up to 3 tiles for 8% damage 4 times a second and apply Burn. Bombs: your turrets keep their bombs.",
	"teslafence": "Every 0.5 seconds, lightning strikes enemies on the line between 2 turrets up to 7 tiles apart, for 20% damage.",
	"thebigone": "Every 3rd turret that blows up has a 100% wider blast, and stuns enemies for 1.2 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"gunarm": "The Golem's cannon becomes a Tesla Coil that zaps the nearest enemy every second for 30% damage, and 2 more enemies near that one. The Golem's big shot becomes a beam for 150% damage.",
	"shrapnel": "The Golem's shots explode within 1.4 tiles for 60% of the shot's damage.",
	"markii": "You can plant 2 Golems at once.",
	"overdrive": "Planting your Golem gives the Golem and your turrets 100% increased attack speed for 5 seconds.",
	"growthserum": "A turret that blows up beside your Golem makes the Golem 100% bigger, and deal 100% more damage, for 5 seconds.",
	"rollbomb": "Your roll leaves a turret where it began.",
}
const PATH := {"vials": "TURRETS"}
## Each stone's rune (talents_page.gd _rune_of: 'X' its path's colour, 'o' the glow), what it does.
const RUNES := {
	"bombsaway": ["...X...", "...X...", ".XXXXX.", "..XXX..", "o..X..o"],
	"clustervials": ["..oXX..", "..XXX..", ".......", "XXo.oXX", "XXX.XXX"],
	"tar": ["...X...", "..XXX..", "..XoX..", ".......", "XXXXXXX"],
	"madmixture": ["..XXX..", "...X...", "..XoX..", ".XoooX.", ".XXXXX."],
	"contraptions": ["....XX.", "...XX..", ".XXoXX.", "..XX...", ".XX...."],
	"teslafence": ["X.....X", "X.o...X", "Xo.o.oX", "X...o.X", "X.....X"],
	"thebigone": ["....Xo.", ".XXXX..", "XXoXXX.", "XXXXXX.", ".XXXX.."],
	"lightningrod": ["o..X..o", ".o.X.o.", "...X...", "...X...", "..XXX.."],
	"shrapnel": ["X..X..X", ".X...X.", "X..o..X", ".X...X.", "X..X..X"],
	"gunarm": ["o.XXX.o", "...X...", "..XXX..", "...X...", ".XXXXX."],
	"markii": [".X.X.X.", "XXXXXXX", ".XXoXX.", "XXXXXXX", ".X.X.X."],
	"overdrive": ["X..X...", ".X..X..", "..X..Xo", ".X..X..", "X..X..."],
	"growthserum": ["...X...", "..XXX..", ".XXXXX.", "...o...", "..ooo.."],
	"totem": ["..XoX..", "...X...", "..XoX..", "...X...", "..XoX..", ".X...X."],
	"assemblyline": ["o.o.o.o", "X.X.X.X", ".......", "XXXXXXX", ".X.X.X."],
	"crossfire": ["X.....X", ".o...o.", "..o.o..", "...X...", "..XXX.."],
	"saddleguns": ["Xo...oX", "XX...XX", ".XXXXX.", ".X.o.X.", ".XXXXX."],
	"onthemarch": ["..XXo..", "..XX...", ".X.XX..", "X...X.X", "X....X."],
	"bodyguard": ["XXXXXXX", "X..o..X", "X.ooo.X", ".X.o.X.", "..XXX.."],
}
const BIG := {"every": 3, "wide": 2.0}
## Her uniques' cards (inventory.gd does_of).
const DOES := {
	"stickywrench": ["Your turrets' bombs stick to what they hit and burst a moment later, 100% wider. Your turrets' Energy Bolts and Flames leave tar on an enemy, slowing the enemy by 50% for 2 seconds."],
	"foremanswrench": ["When you throw a turret, each of your Golems throws a bomb at the same spot."],
	"companyscrip": ["Planting your Golem and Blast Jump have no cooldown. Each use costs gold."],
}

const BLURB := "Turrets, a Golem. Stand back."

const SKILL := {
	"contraption": {"name": "Turret", "verb": "THROW A TURRET",
		"desc": "Throw a turret up to 6 tiles, for 18% damage where it lands. Enemies near it attack the turret for 1 second. The turret throws bombs at enemies within 7 tiles for 18% damage. Up to 3 at once: throw another and the oldest blows up, hitting enemies within 2.3 tiles for 45% damage."},
	"golem": {"range": 6.0, "verb": "PLANT THE GOLEM",
		"desc": "Plant your Golem up to 6 tiles away, for 40% damage where the Golem lands. The Golem shoots enemies within 8 tiles for 75% damage, with a big shot every 6 seconds for 200% damage. HOLD again to plant the Golem somewhere else, or near the Golem to fire the big shot at once."},
}


## Her moves' words as the switch has them (`S`: words.json's skills).
static func words(S: Dictionary) -> void:
	if not TINK_TURRETS:
		return
	for id in SKILL:
		for k in SKILL[id]:
			S[id][k] = SKILL[id][k]
