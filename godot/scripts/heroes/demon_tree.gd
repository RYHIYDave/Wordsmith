## THE DEMON'S TREE (heroes/demon.gd, DEMON_HERO): twenty talents, laid out as a claw as the Warlock's is: two in the palm, then three
## talons, each four along to its biggest and a short claw of two off its first, ending in another big one. The ring of fire is the
## heart of every one of them.
##   THE BEAST      he runs through them, each fire makes him faster, each kill lights the next
##   THE DAMNATION  builds the Burn up, then blows it up
##   THE BONFIRE    stands in the middle and lets them come
## What a card says is `text`; what it does is N, here, and demon.gd (HIS TREE). Measured in play: check_demon_hero.gd --part=cards.
## The ids begin with "dm" so that none is taken for another hero's talent of the same name.
extends RefCounted

## THE NUMBERS. (a share of damage: of attack damage, as his moves' own; a share of the Blaze: of the way from its least to its most)
static var N := {
	"feast": 0.02,
	"pursuit": 1.0,
	"lust": {"each": 0.04, "most": 0.4},
	"wave": {"every": 3, "far": 5.0, "speed": 11.0, "width": 0.9, "dmg": 0.6},
	"souls": {"reach": 6.0, "speed": 8.0, "dmg": 0.6, "most": 24},
	"pounce": {"run": 5.0, "more": 1.0, "far": 2.0},
	"devour": {"below": 0.15, "heal": 0.03, "boss": 0.5},
	"fan": {"each": 0.1, "most": 0.4},
	"drag": {"far": 2.0, "secs": 0.35},
	"pyre": {"r": 1.6, "dmg": 1.0},
	"earth": 3.0,
	"twice": {"after": 1.0, "share": 0.35},
	"rites": {"below": 0.35, "again": 30.0},
	"hide": 0.1,
	"dread": 0.25,
	"ward": {"fill": 0.05, "over": 1.5, "own": 0.2},
	"unquench": {"least": 0.3, "dmg": 0.6, "again": 3.0},
	"closer": 1.0,
	"roar": {"stun": 1.0, "again": 20.0},
}

## id: [name, path, at, from, big, its words]
const NODES := {
	"dmpursuit": ["Hot Pursuit", "palm", [0.15, 1.45], [], false, "Each Burning enemy you pass through with Smoke Step reduces Smoke Step's cooldown by 1 second."],
	"dmfeast": ["Feast", "palm", [0.15, 2.95], [], false, "On death, Burning enemies heal you for 2% of your maximum life."],
	"dmfours": ["On All Fours", "beast", [1.35, 1.2], ["dmpursuit"], false, "You run through enemies. Enemies you run through Burn."],
	"dmlust": ["Bloodlust", "beast", [2.6, 0.95], ["dmfours"], false, "4% increased attack speed for each Burning enemy in your Blaze, up to 40%."],
	"dmwave": ["Hellwave", "beast", [3.85, 0.8], ["dmlust"], false, "Every 3rd Claw Rake sends a wave of fire 5m ahead, through all enemies, for 60% damage. The wave applies Burn."],
	"dmsouls": ["Damned Souls", "beast", [5.15, 0.8], ["dmwave"], true, "Each kill raises a burning soul that flies at the nearest enemy within 6m for 60% damage and applies Burn."],
	"dmpounce": ["Pounce", "beast", [1.75, 0.4], ["dmfours"], false, "After you run 5m, your next Claw Rake deals 100% more damage and knocks enemies back 2m. Does not knock back Bosses."],
	"dmdevour": ["Devour", "beast", [3.0, 0.1], ["dmpounce"], true, "Claw Rake kills Burning enemies below 15% life at once and heals you for 3% of your maximum life. Bosses take 50% more damage instead."],
	"dmfan": ["Fan the Flames", "damnation", [1.6, 2.2], ["dmpursuit", "dmfeast"], false, "Each Claw Rake on a Burning enemy makes the Burn 10% stronger, up to 40%."],
	"dmdrag": ["Drag to Hell", "damnation", [2.8, 2.3], ["dmfan"], false, "Damnation first drags every enemy within 2m of your Blaze into your Blaze and applies Burn. Does not affect Bosses."],
	"dmpyre": ["Pyre", "damnation", [4.0, 2.35], ["dmdrag"], false, "Enemies killed by Damnation explode within 1.6m for 100% damage and apply Burn."],
	"dmearth": ["Hell on Earth", "damnation", [5.3, 2.35], ["dmpyre"], true, "Damnation burns your whole Blaze out for up to 3 times the damage: the larger your Blaze, the more damage. Afterwards your Blaze starts again at the smallest size."],
	"dmtwice": ["Twice Damned", "damnation", [2.3, 1.68], ["dmfan"], false, "Damnation strikes the same ground again after 1 second for 35% of the damage. The second strike knocks back, not the first."],
	"dmrites": ["Last Rites", "damnation", [3.5, 1.6], ["dmtwice"], true, "When you fall below 35% life, Damnation goes off at once, as wide as your Blaze can be. 30 second cooldown."],
	"dmhide": ["Hellhide", "bonfire", [1.35, 3.2], ["dmfeast"], false, "You cannot be knocked back. Each hit you take widens your Blaze by 10%."],
	"dmdread": ["Dread", "bonfire", [2.6, 3.45], ["dmhide"], false, "Enemies in your Blaze have 25% reduced movement and action speed. Does not affect Bosses."],
	"dmward": ["Soul Ward", "bonfire", [3.85, 3.6], ["dmdread"], false, "Each Burning enemy that dies in your Blaze restores 5% of your Barrier, up to 150% of your Barrier. Without a Barrier, gain one of 20% of your maximum life."],
	"dmunquench": ["Unquenchable", "bonfire", [5.15, 3.6], ["dmward"], true, "Your Blaze never shrinks below 30%. Enemies that step into your Blaze take 60% damage and Burn."],
	"dmcloser": ["Come Closer", "bonfire", [1.75, 4.0], ["dmhide"], false, "Claw Rake drags enemies 1m toward you. Does not affect Bosses."],
	"dmroar": ["Terrible Roar", "bonfire", [3.0, 4.3], ["dmcloser"], true, "When your Blaze reaches full size, you roar: enemies in your Blaze are stunned for 1 second. You cannot be hurt while you roar. 50% reduced duration on Elites. Does not affect Bosses. 20 second cooldown."],
}

const PATHS := [
	{"id": "palm", "name": "", "color": "#b8fff8", "label": {"node": "dmfeast", "side": "below"}},
	{"id": "beast", "name": "THE BEAST", "color": "#22d0e0", "label": {"node": "dmwave", "side": "above"}},
	{"id": "damnation", "name": "THE DAMNATION", "color": "#7af8f0", "label": {"node": "dmpyre", "side": "above"}},
	{"id": "bonfire", "name": "THE BONFIRE", "color": "#5ab4ff", "label": {"node": "dmward", "side": "below"}},
]
const ROOM := [-0.1, -0.1, 5.75, 4.5]
const FIGURES := [
	{"kind": "fill", "path": "palm", "ids": ["dmpursuit", "dmfours", "dmfan", "dmhide", "dmfeast"]},
	{"kind": "talon", "path": "beast", "ids": ["dmfours", "dmpounce", "dmdevour"], "width": 3, "hook": 0.5},
	{"kind": "talon", "path": "damnation", "ids": ["dmfan", "dmtwice", "dmrites"], "width": 3, "hook": 0.5},
	{"kind": "talon", "path": "bonfire", "ids": ["dmhide", "dmcloser", "dmroar"], "width": 3, "hook": -0.5},
	{"kind": "talon", "path": "beast", "ids": ["dmfours", "dmlust", "dmwave", "dmsouls"], "width": 6, "hook": 0.9},
	{"kind": "talon", "path": "damnation", "ids": ["dmfan", "dmdrag", "dmpyre", "dmearth"], "width": 6, "hook": 0.9},
	{"kind": "talon", "path": "bonfire", "ids": ["dmhide", "dmdread", "dmward", "dmunquench"], "width": 6, "hook": -0.9},
]

## A RUNE OF ITS OWN FOR EACH STONE (talents_page.gd: 'X' the path's colour, 'o' white)
const RUNES := {
	"dmpursuit": ["X...X..", ".X...X.", "..X.ooo", ".X...X.", "X...X.."],
	"dmfeast": [".XX.XX.", "XXXXXXX", "XXoooXX", ".XXXXX.", "...X..."],
	"dmfours": ["X......", "XXXXXo.", ".XXXXXX", ".X..X..", "X..X..."],
	"dmlust": ["X..X..X", "X..X..X", "oX.oX.o", ".X..X..", "..X..X."],
	"dmwave": ["X..X...", ".X..X.o", "..X..Xo", ".X..X.o", "X..X..."],
	"dmsouls": [".XXXXX.", "XooXooX", "XXXXXXX", ".XoXoX.", ".X.X.X."],
	"dmpounce": ["....X.X", "..X.X.X", ".X.XXXo", "X...XX.", "XX....."],
	"dmdevour": ["XXXXXXX", "o.o.o.o", ".......", ".o.o.o.", "XXXXXXX"],
	"dmfan": ["..X.X..", ".XX.XX.", ".XoXoX.", "XXoooXX", ".XXXXX."],
	"dmdrag": ["X..X..X", ".X.X.X.", "..ooo..", ".ooooo.", "..ooo.."],
	"dmpyre": ["X..X..X", "...o...", ".XoooX.", "XXXXXXX", "X.X.X.X"],
	"dmearth": ["...X...", "..XXo..", "..Xoo..", "XX...XX", "XXX.XXX"],
	"dmtwice": ["..o.o..", ".Xo.oX.", ".Xo.oX.", "..o.o..", "XXXXXXX"],
	"dmrites": ["..XXX..", ".XX.XX.", ".X.XXX.", ".XX.XX.", "XXXXXXX"],
	"dmhide": ["XXXXXXX", "XoX.XoX", "XXXXXXX", ".XXXXX.", "..XXX.."],
	"dmdread": ["..XXX..", ".X...X.", "X..o..X", ".X...X.", "..XXX.."],
	"dmward": ["XXXXXXX", "X.ooo.X", "X.ooo.X", ".X.o.X.", "..XXX.."],
	"dmunquench": ["o..o..o", "Xo.o.oX", "XX.X.XX", "X.....X", ".XXXXX."],
	"dmcloser": ["X.....X", "XX...XX", "XXXoXXX", "XX...XX", "X.....X"],
	"dmroar": ["XX...X.", "XXX.X.X", "XooX..X", "XXX.X.X", "XX...X."],
}


## Laid into the talents' own tables (talents.gd tree), once.
static func make(like: Dictionary) -> Dictionary:
	var out := {}
	for k in like:
		var v = like[k]
		out[k] = [] if v is Array else ({} if v is Dictionary else v)
	var all: Array = []
	var by := {}
	# (SWIPE AND HOLD, aimed.gd ON: The Maw, his big move's stone: big_talents.gd)
	const Big := preload("res://scripts/big_talents.gd")
	var nodes := NODES
	if Big.Aimed.ON:
		nodes = NODES.duplicate()
		nodes["bigmaw"] = Big.DEMON_TWIG
	for id in nodes:
		var n: Array = nodes[id]
		var t := {"id": id, "name": n[0], "path": n[1], "at": (n[2] as Array).duplicate(), "from": (n[3] as Array).duplicate(), "joined": (n[3] as Array).duplicate(),
			"big": n[4], "text": n[5], "word": null, "mods": [], "remade": false, "pick": null, "works": true, "rows": RUNES.get(id, Big.DEMON_RUNE)}
		all.append(t)
		by[id] = t
	for t in all:
		for f in t["from"]:
			by[f]["joined"].append(t["id"])
	out.merge({"talents": all, "paths": PATHS.duplicate(true), "figures": FIGURES.duplicate(true), "root": null, "room": ROOM.duplicate(), "square": false,
		"shape": "a demon’s claw", "draft": false}, true)
	return out
