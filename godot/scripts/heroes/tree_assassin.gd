## THE ASSASSIN'S TREE (heroes/assassin.gd; six_tree.gd lays it into the talents' own tables): twenty talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"asthrough": ["Straight Through", "root", [0.1, 1.7], [], false, "Your roll leaves a mark on every enemy you pass through.",
		["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
	"aslong": ["Long Memory", "root", [0.1, 3.9], [], false, "Marks last 3 seconds longer.",
		["XXXXXXX", ".XoooX.", "..XoX..", ".XoooX.", "XXXXXXX"]],
	"asvenom": ["Venom", "venom", [1.9, 0.9], ["asthrough"], false, "Stab poisons for 40% damage over 4 seconds. Stacks up to 8 times.",
		["..XXX..", "...X...", "..X.X..", ".XoooX.", ".XXXXX."]],
	"asnumb": ["Numb", "venom", [4.1, 0.7], ["asvenom"], false, "Enemies you poison with Stab are 20% slower for 4 seconds.",
		["X..X..X", ".X.X.X.", "XXXoXXX", ".X.X.X.", "X..X..X"]],
	"asspread": ["Catching", "venom", [6.4, 0.7], ["asnumb"], false, "When a poisoned enemy dies, its poison spreads to enemies within 2.5 tiles.",
		["o.....o", ".X...X.", "..XXX..", ".X...X.", "o.....o"]],
	"asblack": ["Black Vial", "venom", [8.9, 0.7], ["asspread"], true, "The Last One deals all the poison left on the enemy at once.",
		["...X...", "..XXX..", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"asthick": ["Open Wounds", "venom", [3.0, 1.75], ["asvenom"], false, "Enemies take 2% more damage from you for each mark on them.",
		["..XXX..", ".X...X.", "X..o..X", ".X...X.", "..XXX.."]],
	"asburst": ["Parting Cut", "venom", [5.3, 1.75], ["asthick"], true, "Using up 8 or more marks also hits every other enemy within 2.5 tiles for 150% damage.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"asshadow": ["Gone", "shadow", [1.7, 2.8], ["asthrough", "aslong"], false, "After a roll, nothing can hurt you for 0.5 seconds.",
		["XXXXXXX", "XoX.XoX", "XXXXXXX", ".X...X.", "..XXX.."]],
	"asbehind": ["Behind You", "shadow", [4.0, 3.0], ["asshadow"], false, "After The Last One, your next 3 Stabs deal 40% more damage.",
		[".....oX", "....XX.", "X..XX..", ".XXX...", "XX.X..."]],
	"asfirst": ["First Cut", "shadow", [6.5, 3.0], ["asbehind"], false, "Your first stab after a roll leaves 3 marks.",
		["X.....X", ".X...X.", "..XoX..", ".X...X.", "X.....X"]],
	"asvanish": ["Vanish", "shadow", [9.7, 3.0], ["asfirst"], true, "Killing with The Last One readies your roll, and nothing can hurt you for 1 second. Once every 5 seconds.",
		["..XXX..", ".X...X.", "X.....X", ".X...X.", "..XXX.."]],
	"asslip": ["Slippery", "shadow", [2.9, 3.85], ["asshadow"], false, "12% of blows miss you.",
		[".......", ".XX..XX", "XooXXoo", "X..XX..", "......."]],
	"asagain": ["Once More", "shadow", [5.4, 3.85], ["asslip"], true, "An enemy that survives The Last One keeps 3 marks.",
		[".XXX...", "X...XXX", "X.o.o.X", "XXX...X", "...XXX."]],
	"asthrow": ["Thrown Dagger", "knives", [1.9, 4.7], ["aslong"], false, "Every 3rd Stab also throws a dagger 6 tiles for 60% damage.",
		[".......", "X......", "XXXXXXo", "X......", "......."]],
	"assleeves": ["Full Sleeves", "knives", [4.1, 5.2], ["asthrow"], false, "Juggling throws 2 more knives.",
		["o..o..o", "X..X..X", "X..X..X", "XX.X.XX", ".XXXXX."]],
	"ashome": ["Homeward", "knives", [6.4, 5.2], ["assleeves"], false, "Knives that fly back leave marks too.",
		["..X....", ".XX....", "XXXXXXo", ".XX....", "..X...."]],
	"asround": ["All Around", "knives", [8.9, 5.2], ["ashome"], true, "Juggling throws twice as many knives, in every direction.",
		["o..o..o", ".......", "o..o..o", ".......", "o..o..o"]],
	"asquick": ["Quick Hands", "knives", [3.0, 5.95], ["asthrow"], false, "Stab is 15% faster.",
		["X..X...", ".X..X..", "..X..Xo", ".X..X..", "X..X..."]],
	"asten": ["Ten", "knives", [5.3, 5.95], ["asquick"], true, "An enemy can carry 10 marks.",
		["..o....", "..X.o..", "..X.X.o", "..X.X.X", ".XXXXXX"]],
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "asthrough", "side": "below"}},
	{"id": "venom", "name": "VENOM", "color": "#b4cc24", "label": {"node": "asspread", "side": "above"}},
	{"id": "shadow", "name": "SHADOW", "color": "#a890f0", "label": {"node": "asfirst", "side": "above"}},
	{"id": "knives", "name": "KNIVES", "color": "#7af8f0", "label": {"node": "ashome", "side": "above"}},
]
const ROOM := [-0.25, 0.35, 10.05, 6.3]
const FIGURES := [
	{"kind": "outline", "path": "venom", "pts": [[1.92, 1.14], [4.12, 1.04], [6.4, 1.04], [8.9, 1.04], [9.35, 0.7], [8.9, 0.36], [6.4, 0.36], [4.08, 0.36], [1.88, 0.66]]},
	{"kind": "outline", "path": "shadow", "pts": [[1.68, 3.04], [3.99, 3.34], [6.5, 3.34], [9.7, 3.34], [10.15, 3.0], [9.7, 2.66], [6.5, 2.66], [4.01, 2.66], [1.72, 2.56]]},
	{"kind": "outline", "path": "knives", "pts": [[1.85, 4.93], [4.06, 5.54], [6.4, 5.54], [8.9, 5.54], [9.35, 5.2], [8.9, 4.86], [6.4, 4.86], [4.14, 4.86], [1.95, 4.47]]},
]
const SHAPE := "three blades"
