## THE CANNONEER'S TREE (heroes/cannoneer.gd; six_tree.gd lays it into the talents' own tables): twenty talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. STRONG BACK (one barrel more) leads into POWDER, KICKBACK (his shot into the floor) into SHOT: his words, 26 Dec 2026: “The starting nodes
## need to be switched.” Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"cnfour": ["Strong Back", "root", [9.9, 1.7], [], false, "You carry 1 more powder barrel.",
		[".XXXXX.", "XoooooX", "XXXXXXX", "XoooooX", ".XXXXX."]],
	"cnkick": ["Kickback", "root", [9.9, 3.9], [], false, "Your roll becomes a shot into the floor: it throws you 4 tiles, and hits enemies within 1.6 tiles of where you stood for 80% damage.",
		["XX.....", "XX.....", "XXX....", "XXXXXo.", "XXXXXX."]],
	"cnbigger": ["Double Filled", "powder", [8.1, 0.9], ["cnfour"], false, "Barrels explode within 2.2 tiles instead of 1.6.",
		["....oX.", "...X...", ".XXXX..", "XXoXXX.", ".XXXX.."]],
	"cnchain": ["Chain", "powder", [5.9, 0.7], ["cnbigger"], false, "A barrel set off by another barrel deals 40% more damage.",
		["XXX....", "X.XXX..", "XXX.XXX", "..XXX.X", "....XXX"]],
	"cnnails": ["Nails", "powder", [3.6, 0.7], ["cnchain"], false, "Barrels make enemies bleed for 60% damage over 3 seconds.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"cntrip": ["Trip Wire", "powder", [1.1, 0.7], ["cnnails"], true, "Barrels explode when an enemy touches them, for 30% more damage.",
		["XXXXXXX", "o.o.o.o", ".......", ".o.o.o.", "XXXXXXX"]],
	"cnshort": ["Short Fuse", "powder", [7.0, 1.75], ["cnbigger"], false, "Barrels explode after 1.5 seconds.",
		["..XXX..", ".X.o.X.", "X..oo.X", ".X...X.", "..XXX.."]],
	"cnleave": ["Leave One", "powder", [4.7, 1.75], ["cnshort"], true, "Your roll leaves a powder barrel where it began.",
		[".XXXXX.", "XoooooX", "XXXXXXX", "XoooooX", ".XXXXX."]],
	"cnbutt": ["The Butt", "iron", [8.3, 2.8], ["cnfour", "cnkick"], false, "An enemy within 1.8 tiles is hit with the gun itself for 160% damage and knocked back 1.5 tiles.",
		[".XXXXX.", "XoXoXoX", "XXXXXXX", "XXXXXX.", ".XXXX.."]],
	"cnwide": ["Wide Swing", "iron", [6.0, 3.0], ["cnbutt"], false, "The Butt hits every enemy in front of you.",
		[".XXXXX.", "X.....X", "...o...", "...X...", "..XXX.."]],
	"cnbelly": ["Iron Belly", "iron", [3.5, 3.0], ["cnwide"], false, "You take 12% less damage.",
		["XXXXXXX", "X.ooo.X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"cnland": ["Heavy Landing", "iron", [0.3, 3.0], ["cnbelly"], true, "When The Big One throws you back, you land for 150% damage within 2 tiles.",
		[".XXoXX.", "XXXXXXX", "X.XXX.X", "..X.X..", ".XX.XX."]],
	"cnfirm": ["Rooted", "iron", [7.1, 3.85], ["cnbutt"], false, "Nothing can push you back or break your charge.",
		["...o...", "..XXX..", "...X...", "X..X..X", ".XXXXX."]],
	"cnbell": ["Bell Ringer", "iron", [4.6, 3.85], ["cnfirm"], true, "The Butt stuns for 0.8 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
		["o..X..o", "..XXX..", ".XXoXX.", "..XXX..", "o..X..o"]],
	"cngrape": ["Grapeshot", "shot", [8.1, 4.7], ["cnkick"], false, "Every 3rd shot also fires 4 small balls for 40% damage each.",
		["o..o..o", ".......", "o..o..o", ".......", "o..o..o"]],
	"cnhot": ["Hot Shot", "shot", [5.9, 5.2], ["cngrape"], false, "Cannon Shot sets enemies on fire for 30% damage over 3 seconds.",
		["...X...", "..XX.X.", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"cnlong": ["Long Barrel", "shot", [3.6, 5.2], ["cnhot"], false, "Cannon Shot flies 3 tiles further.",
		[".......", "X......", "XXXXXXo", "X......", "......."]],
	"cnbroad": ["Broadside", "shot", [1.1, 5.2], ["cnlong"], true, "The Big One lands 3 times in a line, each for half its damage.",
		["..o....", "..X.o..", "..X.X.o", "..X.X.X", ".XXXXXX"]],
	"cnchainshot": ["Chain Shot", "shot", [7.0, 5.95], ["cngrape"], false, "Cannon Shot makes enemies 25% slower for 2 seconds.",
		["XXX....", "X.XXX..", "XXX.XXX", "..XXX.X", "....XXX"]],
	"cnbring": ["Fresh Powder", "shot", [4.7, 5.95], ["cnchainshot"], true, "Each kill brings your next powder barrel back 1 second sooner.",
		["...o...", "..XXX..", ".X.X.X.", "...X...", "XXXXXXX"]],
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "cnfour", "side": "below"}},
	{"id": "powder", "name": "POWDER", "color": "#ff9a3c", "label": {"node": "cnnails", "side": "above"}},
	{"id": "iron", "name": "IRON", "color": "#a9b0e4", "label": {"node": "cnbelly", "side": "above"}},
	{"id": "shot", "name": "SHOT", "color": "#7af8f0", "label": {"node": "cnlong", "side": "above"}},
]
const ROOM := [-0.05, 0.35, 10.25, 6.3]
const FIGURES := [
	{"kind": "outline", "path": "powder", "pts": [[8.12, 0.66], [5.92, 0.36], [3.6, 0.36], [1.1, 0.36], [0.65, 0.7], [1.1, 1.04], [3.6, 1.04], [5.88, 1.04], [8.08, 1.14]]},
	{"kind": "outline", "path": "iron", "pts": [[8.28, 2.56], [5.99, 2.66], [3.5, 2.66], [0.3, 2.66], [-0.15, 3.0], [0.3, 3.34], [3.5, 3.34], [6.01, 3.34], [8.32, 3.04]]},
	{"kind": "outline", "path": "shot", "pts": [[8.05, 4.47], [5.86, 4.86], [3.6, 4.86], [1.1, 4.86], [0.65, 5.2], [1.1, 5.54], [3.6, 5.54], [5.94, 5.54], [8.15, 4.93]]},
]
const SHAPE := "three guns"
