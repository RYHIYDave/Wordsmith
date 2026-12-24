## THE CLERIC'S TREE (heroes/cleric.gd; six_tree.gd lays it into the talents' own tables): twenty talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"clpush": ["Push Through", "root", [0.0, 2.9], [], false, "You roll behind your ward: enemies you pass take 60% damage and are thrown 1.2 tiles aside. Bosses are only hit.",
		["XXXXXXX", "X..o..X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"clchain": ["Longer Chain", "root", [1.98, 2.9], [], false, "Censer Swing reaches 0.5 tiles further.",
		["XXX....", "X.XXX..", "XXX.XXX", "..XXX.X", "....XXX"]],
	"clember": ["Embers", "ember", [2.52, 2.03], ["clpush"], false, "Censer Swing sets enemies on fire for 30% damage over 3 seconds.",
		["...X...", "..XX.X.", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"clhot": ["White Hot", "ember", [3.78, 1.42], ["clember"], false, "You deal 20% more damage while your coals are at their brightest.",
		["..XXX..", ".XXoXX.", ".XoooX.", ".XXoXX.", "..XXX.."]],
	"clblaze": ["Burning Ward", "ember", [5.23, 0.75], ["clhot"], false, "The Ward's burst sets enemies on fire for 60% damage over 3 seconds.",
		["XX.XX.X", "XXXXXXX", ".XX.XX.", "XXXXXXX", "X.XX.XX"]],
	"clashes": ["Ashes", "ember", [6.85, 0.06], ["clblaze"], true, "Judgement leaves burning ground for 4 seconds, for 40% damage a second within 1.8 tiles.",
		["o..o..o", ".......", "o..o..o", ".......", "o..o..o"]],
	"clwarm": ["Warm Hands", "ember", [0.72, 1.51], ["clember"], false, "Enemies that die on fire heal you for 2% of your maximum life.",
		[".XX.XX.", "XXXXXXX", "XXoooXX", ".XXXXX.", "...X..."]],
	"clmartyr": ["Martyr", "ember", [1.08, 0.64], ["clwarm"], true, "Below 35% life, you deal 30% more damage.",
		[".XXXXX.", "XooXooX", "XXXXXXX", ".XoXoX.", ".X.X.X."]],
	"clcold": ["Cold Iron", "frost", [4.23, 2.9], ["clpush", "clchain"], false, "Every 3rd swing chills enemies by 30%. An enemy already chilled freezes.",
		["X..X..X", ".X.X.X.", "XXXoXXX", ".X.X.X.", "X..X..X"]],
	"clnumb": ["Numbing", "frost", [6.13, 2.9], ["clcold"], false, "The low swing makes enemies 50% slower instead of 30%.",
		["...o...", "..XXX..", "...X...", "X..X..X", ".XXXXX."]],
	"clthick": ["Thick Ice", "frost", [8.02, 2.9], ["clnumb"], false, "The Ward breaks after taking half of your life instead of a third.",
		["XXXXXXX", "X..o..X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"clshatter": ["Shatter", "frost", [10.0, 2.9], ["clthick"], true, "You deal 25% more damage to slowed, chilled or frozen enemies.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"clwalk": ["Walk On", "frost", [5.5, 3.51], ["clcold"], false, "Holding the Ward does not slow you.",
		["XX.....", "XX.....", "XXX....", "XXXXXo.", "XXXXXX."]],
	"cldeep": ["Deep Cold", "frost", [7.93, 3.77], ["clwalk"], true, "The Ward's burst freezes enemies. Does not affect Bosses.",
		["o..X..o", "..XXX..", ".XXoXX.", "..XXX..", "o..X..o"]],
	"clstatic": ["Static", "storm", [2.52, 3.77], ["clchain"], false, "Every 3rd swing throws lightning at up to 3 enemies within 5 tiles for 40% damage.",
		["...XXX.", "..XXX..", ".XXooX.", "...XX..", "..XX..."]],
	"clquick": ["Strong Wrists", "storm", [3.78, 4.38], ["clstatic"], false, "Censer Swing is 12% faster.",
		["X..X...", ".X..X..", "..X..Xo", ".X..X..", "X..X..."]],
	"clanswer": ["Answer From Above", "storm", [5.23, 5.05], ["clquick"], false, "Each blow the Ward stops throws lightning at the nearest enemy for 50% damage.",
		["...o...", "..XXX..", ".X.X.X.", "...X...", "XXXXXXX"]],
	"clthree": ["Three Strokes", "storm", [6.85, 5.74], ["clanswer"], true, "Judgement comes down 3 times, one behind the other, each for half its damage.",
		["..o....", "..X.o..", "..X.X.o", "..X.X.X", ".XXXXXX"]],
	"clwaves": ["Three Waves", "storm", [0.72, 4.29], ["clstatic"], false, "Judgement sends out 3 waves instead of 1.",
		[".......", ".XX..XX", "XooXXoo", "X..XX..", "......."]],
	"clcircle": ["The Long Circle", "storm", [1.08, 5.16], ["clwaves"], true, "The circling censer deals 40% damage instead of 25%.",
		["..XXX..", ".X...X.", "X.....X", ".X...X.", "..XXX.."]],
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "clpush", "side": "below"}},
	{"id": "ember", "name": "EMBER", "color": "#ff9a3c", "label": {"node": "clblaze", "side": "above"}},
	{"id": "frost", "name": "FROST", "color": "#8ad0ff", "label": {"node": "clthick", "side": "above"}},
	{"id": "storm", "name": "STORM", "color": "#f8e060", "label": {"node": "clanswer", "side": "below"}},
]
const ROOM := [-0.35, -0.29, 10.35, 6.09]
const FIGURES := [
	{"kind": "outline", "path": "ember", "pts": [[2.62, 2.24], [3.93, 1.73], [5.37, 1.06], [6.98, 0.37], [7.26, -0.12], [6.72, -0.25], [5.09, 0.44], [3.63, 1.11], [2.42, 1.82]]},
	{"kind": "outline", "path": "frost", "pts": [[4.23, 3.14], [6.13, 3.24], [8.02, 3.24], [10.0, 3.24], [10.45, 2.9], [10.0, 2.56], [8.02, 2.56], [6.13, 2.56], [4.23, 2.66]]},
	{"kind": "outline", "path": "storm", "pts": [[2.42, 3.98], [3.63, 4.69], [5.09, 5.36], [6.72, 6.05], [7.26, 5.92], [6.98, 5.43], [5.37, 4.74], [3.93, 4.07], [2.62, 3.56]]},
]
const SHAPE := "a censer and its smoke"
