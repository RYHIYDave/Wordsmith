## THE GLADIATOR'S TREE (heroes/gladiator.gd; six_tree.gd lays it into the talents' own tables): nineteen talents, two to begin with (the first turns the roll)
## and three paths: SWORD AND SHIELD and TWO SWORDS, each four along to its biggest and a short way of two off its first, and between them THE CROWD, for either way: three along
## and two off its first. (It was ONE SWORD's till that way went, 24 Dec 2026: Long Reach went with it; the other five never needed the long blade.) What a card says is here; what it does, in the kit, under
## the same id. Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"glside": ["Sidestep", "root", [5, 0.05], [], false, "You keep facing the enemy as you roll, and your next hit wins 9 favour.",
		["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
	"glborn": ["Born for It", "root", [5, 1.15], [], false, "Your favour is full at 25 instead of 30.",
		["X..X..X", "XX.X.XX", "XXXXXXX", "XoXoXoX", "XXXXXXX"]],
	"glwall": ["Big Shield", "shield", [3.5, 1.45], ["glside"], false, "Your shield catches 50% of blows from the front instead of 33%.",
		["XXXXXXX", "X.ooo.X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"glanswer": ["Answer", "shield", [2.45, 2.15], ["glwall"], false, "After your shield catches a blow, your next Thrust deals 80% more damage.",
		[".....oX", "....XX.", "X..XX..", ".XXX...", "XX.X..."]],
	"glspikes": ["Spikes", "shield", [1.3, 2.95], ["glanswer"], false, "An enemy whose blow your shield catches takes 60% damage.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"gltower": ["Unmoved", "shield", [0.1, 3.85], ["glspikes"], true, "With sword and shield, you take 25% less damage while your favour is full.",
		["XX.XX.X", "XXXXXXX", ".XX.XX.", "XXXXXXX", "X.XX.XX"]],
	"glheal": ["For You", "shield", [2.6, 0.45], ["glwall"], false, "Showstopper heals you for 2% of your maximum life for each enemy hit.",
		[".XX.XX.", "XXXXXXX", "XXoooXX", ".XXXXX.", "...X..."]],
	"glring": ["Ring of Bronze", "shield", [1.1, 0.65], ["glheal"], true, "With sword and shield, Discus circles you for 2, 3 or 4 seconds instead, hitting each enemy on the way 2 times a second for 60% damage.",
		["..XXX..", ".X...X.", "X.....X", ".X...X.", "..XXX.."]],
	"glduel": ["Duel", "crowd", [5, 2.6], ["glside", "glborn"], false, "You deal 30% more damage while only one enemy is within 4m.",
		["X.....X", ".X...X.", "..XoX..", ".X...X.", "X.....X"]],
	"glthird": ["Third Time", "crowd", [5, 4.05], ["glduel"], false, "Every 3rd Thrust or Twin Cut deals 80% more damage.",
		["..o....", "..X.o..", "..X.X.o", "..X.X.X", ".XXXXXX"]],
	"glthumb": ["Thumbs Down", "crowd", [5, 5.5], ["glthird"], true, "Showstopper kills enemies below 20% life at once. Does not affect Bosses.",
		["XXXXXX.", "XXXXXX.", "..XX...", "..XX...", "...o..."]],
	"glshow": ["Showman", "crowd", [6.05, 3.25], ["glduel"], false, "Stylish hits deal 25% more damage.",
		["..XXX..", ".X...X.", "X..o..X", ".X...X.", "..XXX.."]],
	"glencore": ["Encore", "crowd", [6.5, 4.45], ["glshow"], true, "After a Showstopper with full favour, you keep 33% favour.",
		["X.o.o.X", "XX...XX", "XXX.XXX", "XXX.XXX", ".XX.XX."]],
	"glquick": ["Quick Wrists", "twin", [6.5, 1.45], ["glborn"], false, "Twin Cut is 15% faster.",
		["X..X...", ".X..X..", "..X..Xo", ".X..X..", "X..X..."]],
	"glcuts": ["Many Cuts", "twin", [7.55, 2.15], ["glquick"], false, "Twin Cut makes enemies bleed for 40% damage over 3 seconds.",
		["...X...", "..XXX..", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"glapplause": ["Applause", "twin", [8.7, 2.95], ["glcuts"], false, "Every Twin Cut that hits wins 1 more favour.",
		["X.o.o.X", "XX...XX", "XXX.XXX", "XXX.XXX", ".XX.XX."]],
	"glboth": ["Both Hands", "twin", [9.9, 3.85], ["glapplause"], true, "Every 3rd Twin Cut hits every enemy around you.",
		["..XXX..", ".X...X.", "X.....X", ".X...X.", "..XXX.."]],
	"glfeet": ["Light Feet", "twin", [7.4, 0.45], ["glquick"], false, "With two swords, you run 12% faster.",
		["XX.....", "XX.....", "XXX....", "XXXXXo.", "XXXXXX."]],
	"glblood": ["Blood Sport", "twin", [8.9, 0.65], ["glfeet"], true, "With two swords, each kill makes Twin Cut 5% faster for 4 seconds, up to 30%.",
		["XXXXXXX", "o.o.o.o", ".......", ".o.o.o.", "XXXXXXX"]],
}
## DRAWN NEW (first/first.gd, its switch): his tap has four blows, and ENCORE is the name of a move (six.gd FIRST): what that changes here.
const FIRST := {
	"glthird": {"text": "The 4th hit of each Thrust or Twin Cut combo deals 110% more damage."},
	"glencore": {"name": "Curtain Call", "text": "After you hit with a weapon from the crowd, you win 33% favour."},
	"gltower": {"text": "With sword and shield, you take 25% less damage while you carry a weapon from the crowd."},
	"glboth": {"text": "The 3rd hit of each Twin Cut combo hits every enemy around you."},
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "glside", "side": "below"}},
	{"id": "shield", "name": "SWORD AND SHIELD", "color": "#d8a860", "label": {"node": "glspikes", "side": "below"}},
	{"id": "crowd", "name": "THE CROWD", "color": "#e07060", "label": {"node": "glthird", "side": "right"}},
	{"id": "twin", "name": "TWO SWORDS", "color": "#7af8f0", "label": {"node": "glapplause", "side": "below"}},
]
const ROOM := [-0.25, -0.3, 10.25, 5.95]
const FIGURES := [
	{"kind": "outline", "path": "shield", "pts": [[3.37, 1.25], [2.26, 1.87], [1.1, 2.67], [-0.1, 3.58], [-0.26, 4.12], [0.3, 4.12], [1.5, 3.23], [2.64, 2.43], [3.63, 1.65]]},
	{"kind": "outline", "path": "crowd", "pts": [[4.76, 2.4], [4.66, 3.45], [4.66, 4.5], [4.66, 5.6], [5.0, 6.05], [5.34, 5.6], [5.34, 4.5], [5.34, 3.45], [5.24, 2.4]]},
	{"kind": "outline", "path": "twin", "pts": [[6.37, 1.65], [7.36, 2.43], [8.5, 3.23], [9.7, 4.12], [10.26, 4.12], [10.1, 3.58], [8.9, 2.67], [7.74, 1.87], [6.63, 1.25]]},
]
const SHAPE := "a crest"
