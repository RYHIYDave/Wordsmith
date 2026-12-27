## THE SPELLSLINGER'S TREE (heroes/spellslinger.gd; six_tree.gd lays it into the talents' own tables): twenty talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"ssload": ["Load on the Roll", "root", [10.0, 2.9], [], false, "Your roll reloads all your shots.",
		["..XXX..", ".X.o.X.", "X..oo.X", ".X...X.", "..XXX.."]],
	"ssseven": ["Seventh Shot", "root", [8.02, 2.9], [], false, "You have 1 more shot before you reload.",
		["..XXX..", "..XXX..", "..ooo..", "XXXXXXX", "......."]],
	"ssjump": ["Ricochet", "rico", [7.48, 2.03], ["ssload"], false, "Quickdraw leaps to another enemy within 4 tiles for 50% of its damage.",
		["X....oX", ".X..X..", "..XX...", ".......", "XXXXXXX"]],
	"sstwice": ["Twice", "rico", [6.22, 1.42], ["ssjump"], false, "Ricochet leaps one more time.",
		[".XXX...", "X...XXX", "X.o.o.X", "XXX...X", "...XXX."]],
	"sswall": ["Off the Wall", "rico", [4.77, 0.75], ["sstwice"], false, "Quickdraw bounces off walls once.",
		["XX.XX.X", "XXXXXXX", ".XX.XX.", "XXXXXXX", "X.XX.XX"]],
	"ssstorm": ["Bullet Storm", "rico", [3.15, 0.06], ["sswall"], true, "The ring after you reload also fires 8 shots for 60% damage each.",
		["o.....o", ".X...X.", "..XXX..", ".X...X.", "o.....o"]],
	"ssboth": ["Both Hands", "rico", [9.28, 1.51], ["ssjump"], false, "Scattershot fires 2 more shots.",
		["X.X.X..", "X.X.X.X", "XXXXX.X", "XXXXXXX", ".XXXX.."]],
	"ssring": ["Dance of Rings", "rico", [8.92, 0.64], ["ssboth"], true, "Dance fires 8 shots in every direction twice a second instead, for 60% damage each.",
		["o..o..o", ".......", "o..o..o", ".......", "o..o..o"]],
	"ssaim": ["Take Aim", "dead", [5.77, 2.9], ["ssload", "ssseven"], false, "Stand still for 0.6 seconds: Quickdraw deals 60% more damage.",
		["...X...", ".X.X.X.", "XXXoXXX", ".X.X.X.", "...X..."]],
	"sssixth": ["Save the Last", "dead", [3.87, 2.9], ["ssaim"], false, "Your last shot before you reload deals 100% more damage.",
		["..XXX..", ".XooXX.", ".XoXXX.", ".XXXXX.", "..XXX.."]],
	"ssfar": ["Far and Fine", "dead", [1.98, 2.9], ["sssixth"], false, "Quickdraw deals 40% more damage beyond 6 tiles.",
		[".......", "X......", "XXXXXXo", "X......", "......."]],
	"ssheart": ["Heartshot", "dead", [0.0, 2.9], ["ssfar"], true, "Your last shot before you reload goes through every enemy in its path.",
		[".XX.XX.", "XXXXXXX", "XXoooXX", ".XXXXX.", "...X..."]],
	"ssfast": ["Quick Fingers", "dead", [4.5, 3.51], ["ssaim"], false, "You reload in 1 second instead of 1.5.",
		["X..X...", ".X..X..", "..X..Xo", ".X..X..", "X..X..."]],
	"sscold": ["Cold Blood", "dead", [2.07, 3.77], ["ssfast"], true, "Killing with your last shot reloads you at once.",
		[".XXXXX.", "XooXooX", "XXXXXXX", ".XoXoX.", ".X.X.X."]],
	"ssflame": ["Flame Hex", "hexes", [7.48, 3.77], ["ssseven"], false, "Your 1st and 4th shots set enemies on fire for 40% damage over 3 seconds.",
		["...X...", "..XX.X.", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"ssfrost": ["Frost Hex", "hexes", [6.22, 4.38], ["ssflame"], false, "Your 2nd and 5th shots make enemies 30% slower for 2 seconds.",
		["X..X..X", ".X.X.X.", "XXXoXXX", ".X.X.X.", "X..X..X"]],
	"ssbolt": ["Storm Hex", "hexes", [4.77, 5.05], ["ssfrost"], false, "Your 3rd and 6th shots throw lightning at 2 more enemies for 30% damage.",
		["...XXX.", "..XXX..", ".XXooX.", "...XX..", "..XX..."]],
	"sscurse": ["Curse of Six", "hexes", [3.15, 5.74], ["ssbolt"], true, "Each Quickdraw that hits makes that enemy take 4% more damage from you for 4 seconds, up to 24%.",
		["..XXX..", ".X...X.", "X..o..X", ".X...X.", "..XXX.."]],
	"sswide": ["Wide Ring", "hexes", [9.28, 4.29], ["ssflame"], false, "The ring after you reload reaches 3.2 tiles instead of 2.5.",
		["..XXX..", ".X...X.", "X.....X", ".X...X.", "..XXX.."]],
	"ssfull": ["Full Cylinder", "hexes", [8.92, 5.16], ["sswide"], true, "The ring after you reload deals 160% damage instead of 90%.",
		["..XXX..", "..XXX..", "..ooo..", "XXXXXXX", "......."]],
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "ssload", "side": "below"}},
	{"id": "rico", "name": "RICOCHET", "color": "#7af8f0", "label": {"node": "sswall", "side": "above"}},
	{"id": "dead", "name": "DEADEYE", "color": "#e07060", "label": {"node": "ssfar", "side": "above"}},
	{"id": "hexes", "name": "HEXES", "color": "#c89cff", "label": {"node": "ssbolt", "side": "below"}},
]
const ROOM := [-0.35, -0.29, 10.35, 6.09]
const FIGURES := [
	{"kind": "outline", "path": "rico", "pts": [[7.58, 1.82], [6.37, 1.11], [4.91, 0.44], [3.28, -0.25], [2.74, -0.12], [3.02, 0.37], [4.63, 1.06], [6.07, 1.73], [7.38, 2.24]]},
	{"kind": "outline", "path": "dead", "pts": [[5.77, 2.66], [3.87, 2.56], [1.98, 2.56], [0.0, 2.56], [-0.45, 2.9], [0.0, 3.24], [1.98, 3.24], [3.87, 3.24], [5.77, 3.14]]},
	{"kind": "outline", "path": "hexes", "pts": [[7.38, 3.56], [6.07, 4.07], [4.63, 4.74], [3.02, 5.43], [2.74, 5.92], [3.28, 6.05], [4.91, 5.36], [6.37, 4.69], [7.58, 3.98]]},
]
const SHAPE := "a hat's brim and three shots"
