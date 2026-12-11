## THE TINKERER'S BUILDS (asked after the Warlock's, 27 Nov 2026: whether to start on the Tinkerer, his “Yes, the Tinkerer next”). To
## the plan (Tesla Fence and Coin Toss): “I need the tinkerer to get vial changed to Bomb.  Her description at the selection screen
## has bomb in it yet she deploys no bombs”; asked whether the bombs first, then the plan: “Bombs, then the plan (Recommended)”.
##
## WITH IT ON:
##   HER BOMBS: her Vial Toss is a Bomb Toss: the same throw, the same burst where it lands, but a lit bomb tumbling through the
##     air (her Contraption's little bomb) and a bomb's blast where it lands (her Contraption's), its sound a blast's; Mad Mixture's
##     brews still in their colours over it, Cluster's little ones little blasts. Every word of hers that said vial says bomb: the
##     move, her tree (the VIALS path BOMBS, Cluster Vials Cluster Bombs, Tar, Mad Mixture, Alchemy, The Big One, Growth Serum,
##     Contraption), her Contraption's card, her two uniques' (the Tarwrench, the Foreman's Wrench).
##   TESLA FENCE (off Contraption): lightning arcs between every two of her Contraptions set up within FENCE span of each other,
##     every FENCE every seconds, striking every enemy across the line between them for FENCE share of a shot of theirs.
##   COIN TOSS (off Fortune): her tap throws a fan of COIN n gold coins in place of a bomb, each costing COIN cost gold, each striking
##     the first it meets for COIN share of the toss, harder the more gold she carries (each COIN per gold more, up to COIN most
##     times over); with too little gold, a bomb as ever. It changes her tap as Contraption does: one or the other.
## OFF (`--tbuilds=0`): as she was. Checked and pictured: check_tbuilds.gd, `--only=tbuilds`.
extends RefCounted

## Switched on at his word, 27 Nov 2026, by 14:25, asked after the film and the cards: “Yes, switch them on (Recommended)”.
static var on := true

## Her tree's words (talents.gd _tbuilds): names, cards, and the path's name.
const NAMES := {"clustervials": "Cluster Bombs"}
const TEXT := {
	"clustervials": "Bombs burst into 3 small bombs that bounce up to 1.5 tiles and burst for 35% damage each.",
	"tar": "Bombs leave Tar for 3 seconds. Tar: Enemies within Tar are slowed by 80%.",
	"madmixture": "Each bomb also applies Burn, Chill or Poison, at random.",
	"contraptions": "TAP becomes Contraption: set down a mortar that throws bombs at nearby enemies for 55% damage. Up to 3 at once. Pick one: Bombs (grows with Dexterity) or Energy Bolts (grows with Intelligence). Contraption or Coin Toss: only one.",
	"alchemy": "Enemies killed by your bombs always drop gold.",
	"thebigone": "Every 5th bomb is 200% wider, knocks enemies back 0.8 tiles and stuns them for 1.2 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"growthserum": "A bomb bursting beside your Golem makes the Golem 100% bigger, and deal 100% more damage, for 5 seconds.",
}
const PATH := {"vials": "BOMBS"}
## Her move's words (words.json skills).
const SKILL := {
	"vialtoss": {"name": "Bomb Toss", "desc": "Throw a bomb up to 6.5 tiles. The bomb explodes where it lands, hitting enemies within 1.1 tiles for 75% damage.", "verb": "TOSS A BOMB"},
	"contraption": {"desc": "Set down a mortar up to 6 tiles away that throws bombs at nearby enemies for 55% damage. Up to 3 at once."},
}
## Her uniques' words (inventory.gd does_of; the Story chat's texts, set by him: docs/story/unique_texts.md, unique_texts.gd).
const DOES := {
	"stickywrench": ["Bombs stick to what they hit and burst a moment later, 100% wider."],
	"foremanswrench": ["When you toss a bomb, each of your Golems throws one too."],
}
## (Tesla Fence) how far apart two Contraptions may stand to be fenced, tiles; how often it strikes; how near the line strikes; its
## share of a shot of theirs
const FENCE := {"span": 7.0, "every": 0.5, "near": 0.6, "share": 0.5}
## (Coin Toss) coins a toss, the fan's spread (radians), each one's gold, its share of the toss, its flight (tiles, tiles a second),
## and how much harder with gold: 1 more for each `per` gold, `most` times in all at most
const COIN := {"n": 5, "spread": 0.5, "cost": 1, "share": 0.45, "range": 7.0, "speed": 14.0, "per": 1000.0, "most": 3.0}
## The new stones (talents.gd _tbuilds), and the two that change her tap: only one of them.
const NODES := {
	"teslafence": {"name": "Tesla Fence", "path": "vials", "from": ["contraptions"], "at": [-0.55, -1.15], "big": false,
		"text": "Every 0.5 seconds, lightning strikes enemies on the line between 2 Contraptions up to 7 tiles apart, for 50% damage."},
	"cointoss": {"name": "Coin Toss", "path": "gold", "from": ["fortune"], "at": [0.0, 1.0], "big": false,
		"text": "TAP throws 5 gold coins in a fan instead of a bomb, for 45% damage each. Each coin costs 1 gold. Coins deal 100% more damage for every 1,000 gold you carry, up to 200% more. Contraption or Coin Toss: only one."},
}
const ONE_TAP := ["contraptions", "cointoss"]

## (the VIALS path's rune: a bomb, its fuse lit)
const BOMB_RUNE := ["....o..", "...X...", "..XXX..", ".XXoXX.", "..XXX.."]
## (a bomb's blast, the size of her Contraption's, for each of hers: Cluster's little ones smaller, The Big One's bigger)
const BLAST := {"little": 0.6, "plain": 1.0, "big": 1.8}


## Her moves' words as the switch has them (her kit, as it is made: `S` words.json's skills).
static func words(S: Dictionary) -> void:
	if not on:
		return
	for id in SKILL:
		for k in SKILL[id]:
			S[id][k] = SKILL[id][k]
