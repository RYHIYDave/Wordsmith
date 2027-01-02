## THE CANNONEER'S TREE (heroes/cannoneer.gd; six_tree.gd lays it into the talents' own tables): twenty-one talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. STRONG BACK (one barrel more) leads into POWDER, KICKBACK (his shot into the floor) into SHOT: his words, 26 Dec 2026: “The starting nodes
## need to be switched.” Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"cnfour": ["Strong Back", "root", [9.9, 1.7], [], false, "You carry 1 more Barrel.",
		[".XXXXX.", "XoooooX", "XXXXXXX", "XoooooX", ".XXXXX."]],
	"cnkick": ["Kickback", "root", [9.9, 3.9], [], false, "Your roll becomes a shot into the ground: the shot throws you 4m, and hits enemies within 1.6m of where you stood for 80% damage.",
		["XX.....", "XX.....", "XXX....", "XXXXXo.", "XXXXXX."]],
	"cnbigger": ["Double Filled", "powder", [8.1, 0.9], ["cnfour"], false, "Barrels explode within 3.5m instead of 2.5m.",
		["....oX.", "...X...", ".XXXX..", "XXoXXX.", ".XXXX.."]],
	"cnboot": ["Hard Boot", "powder", [8.55, 1.8], ["cnfour"], false, "You kick the Barrel to where you aim, up to 4m away. The sliding Barrel hits every enemy on the way for 50% damage.",
		["XX.ooo.", "XX.oXoo", "XX.oooo", "XXXXooo", "XXXXX.."]],
	"cnchain": ["Chain", "powder", [5.9, 0.7], ["cnbigger"], false, "A Barrel set off by another Barrel deals 40% more damage.",
		["XXX....", "X.XXX..", "XXX.XXX", "..XXX.X", "....XXX"]],
	"cnnails": ["Nails", "powder", [3.6, 0.7], ["cnchain"], false, "Barrels make enemies bleed for 60% damage over 3 seconds.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"cntrip": ["Trip Wire", "powder", [1.1, 0.7], ["cnnails"], true, "Barrels explode on an enemy's touch, for 30% more damage.",
		["XXXXXXX", "o.o.o.o", ".......", ".o.o.o.", "XXXXXXX"]],
	"cnshort": ["Short Fuse", "powder", [7.0, 1.75], ["cnbigger"], false, "Barrels explode after 1.5 seconds.",
		["..XXX..", ".X.o.X.", "X..oo.X", ".X...X.", "..XXX.."]],
	"cnleave": ["Leave One", "powder", [4.7, 1.75], ["cnshort"], true, "Your roll leaves a Barrel at the start.",
		[".XXXXX.", "XoooooX", "XXXXXXX", "XoooooX", ".XXXXX."]],
	"cnbutt": ["Gun Butt", "iron", [8.3, 2.8], ["cnfour", "cnkick"], false, "Any enemy within 1.8m is hit with the gun barrel for 160% damage and knocked back 1.5m.",
		[".XXXXX.", "XoXoXoX", "XXXXXXX", "XXXXXX.", ".XXXX.."]],
	"cnwide": ["Wide Swing", "iron", [6.0, 3.0], ["cnbutt"], false, "Gun Butt hits every enemy in front of you.",
		[".XXXXX.", "X.....X", "...o...", "...X...", "..XXX.."]],
	"cnbelly": ["Iron Belly", "iron", [3.5, 3.0], ["cnwide"], false, "You take 12% less damage.",
		["XXXXXXX", "X.ooo.X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"cnland": ["Heavy Landing", "iron", [0.3, 3.0], ["cnbelly"], true, "When your Broadside throws you back, you land for 150% damage within 2m.",
		[".XXoXX.", "XXXXXXX", "X.XXX.X", "..X.X..", ".XX.XX."]],
	"cnfirm": ["Rooted", "iron", [7.1, 3.85], ["cnbutt"], false, "Nothing can push you back or break your charge.",
		["...o...", "..XXX..", "...X...", "X..X..X", ".XXXXX."]],
	"cnbell": ["Bell Ringer", "iron", [4.6, 3.85], ["cnfirm"], true, "Gun Butt stuns for 0.8 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
		["o..X..o", "..XXX..", ".XXoXX.", "..XXX..", "o..X..o"]],
	"cngrape": ["Grapeshot", "shot", [8.1, 4.7], ["cnkick"], false, "Every 3rd shot also fires 4 small balls for 40% damage each.",
		["o..o..o", ".......", "o..o..o", ".......", "o..o..o"]],
	"cnhot": ["Hot Shot", "shot", [5.9, 5.2], ["cngrape"], false, "Cannonball sets enemies on fire for 30% damage over 3 seconds.",
		["...X...", "..XX.X.", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"cnlong": ["Long Barrel", "shot", [3.6, 5.2], ["cnhot"], false, "Cannonball flies 3m further.",
		[".......", "X......", "XXXXXXo", "X......", "......."]],
	"cnbroad": ["Three in a Row", "shot", [1.1, 5.2], ["cnlong"], true, "Broadside lands 3 times in a line, each for 50% of the damage.",
		["..o....", "..X.o..", "..X.X.o", "..X.X.X", ".XXXXXX"]],
	"cnchainshot": ["Chain Shot", "shot", [7.0, 5.95], ["cngrape"], false, "Cannonball makes enemies 25% slower for 2 seconds.",
		["XXX....", "X.XXX..", "XXX.XXX", "..XXX.X", "....XXX"]],
	"cnbring": ["Fresh Powder", "shot", [4.7, 5.95], ["cnchainshot"], true, "Each kill brings your next Barrel back 1 second sooner.",
		["...o...", "..XXX..", ".X.X.X.", "...X...", "XXXXXXX"]],
}
## THE HEROES FIRST (first/first.gd, its switch; six_tree.gd): he slides back on his heels now, he does not fly.
const FIRST := {"cnland": {"text": "Your Broadside throws you back: where you stop, you hit enemies within 2m for 150% damage."}}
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
