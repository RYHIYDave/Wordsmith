## THE NECROMANCER'S TREE (heroes/necromancer.gd; six_tree.gd lays it into the talents' own tables): twenty talents, two to begin with (the first turns the roll)
## and three paths, each four along to its biggest and a short way of two off its first. What a card says is here; what it does, in the kit, under
## the same id. Each measured in play: check_heroes6.gd --part=talents.
extends RefCounted

## id: [name, path, at, from, big, its words, its rune]
const NODES := {
	"ncswap": ["Change Places", "root", [5, 5.6], [], false, "Your roll swaps you with a skeleton near where you roll to. Nothing can hurt you on the way.",
		["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
	"nclonger": ["Stay a While", "root", [5, 4.5], [], false, "Your skeletons stay 3 seconds longer.",
		["XXXXXXX", ".XoooX.", "..XoX..", ".XoooX.", "XXXXXXX"]],
	"ncmore": ["Full Grave", "bones", [3.5, 4.2], ["ncswap"], false, "You can have 2 more skeletons.",
		["..X.X..", ".XXoXX.", ".X.o.X.", ".X...X.", "XXXXXXX"]],
	"nckeen": ["Sharp Bones", "bones", [2.45, 3.5], ["ncmore"], false, "Your skeletons strike for 75% of your damage instead of 50%.",
		[".XXXXX.", "XooXooX", "XXXXXXX", ".XoXoX.", ".X.X.X."]],
	"ncshards": ["Splinters", "bones", [1.3, 2.7], ["nckeen"], false, "A skeleton whose time runs out bursts for 40% damage within 1.6 tiles.",
		["X..X..X", ".X.o.X.", "..ooo..", ".X.o.X.", "X..X..X"]],
	"ncopen": ["Open Graves", "bones", [0.1, 1.8], ["ncshards"], true, "Every 4th Reap raises a skeleton, even if nothing died.",
		["...o...", "..XXX..", ".X.X.X.", "...X...", "XXXXXXX"]],
	"ncwall": ["Bone Wall", "bones", [2.6, 5.2], ["ncmore"], false, "You take 5% less damage for each skeleton standing, up to 25%.",
		["XX.XX.X", "XXXXXXX", ".XX.XX.", "XXXXXXX", "X.XX.XX"]],
	"ncdouble": ["Second Harvest", "bones", [1.1, 5.0], ["ncwall"], true, "The Harvest throws two scythes side by side, each for 70% of its damage.",
		[".XXX...", "X...XXX", "X.o.o.X", "XXX...X", "...XXX."]],
	"ncgiant": ["Stitched Together", "flesh", [5, 3.25], ["ncswap", "nclonger"], false, "Your skeletons grow together into one giant. It strikes and bursts with the strength of all of them.",
		[".XXoXX.", "XXXXXXX", "X.XXX.X", "..X.X..", ".XX.XX."]],
	"ncheavy": ["Heavy Hand", "flesh", [5, 2.2], ["ncgiant"], false, "Your skeletons' strikes hit every enemy within 1.5 tiles of their target.",
		[".XXXXX.", "XoXoXoX", "XXXXXXX", "XXXXXX.", ".XXXX.."]],
	"nctake": ["Cold Flesh", "flesh", [5, 1.15], ["ncheavy"], false, "25% of blows hit a skeleton instead of you. That skeleton loses 2 seconds.",
		["XXXXXXX", "X.ooo.X", "X.ooo.X", ".X.o.X.", "..XXX.."]],
	"ncfeed": ["Feast", "flesh", [5, 0.05], ["nctake"], true, "Each kill heals you for 2% of your maximum life.",
		[".XX.XX.", "XXXXXXX", "XXoooXX", ".XXXXX.", "...X..."]],
	"ncstun": ["Buried", "flesh", [6.05, 2.55], ["ncgiant"], false, "Bone Burst stuns enemies for 0.6 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
		["o..X..o", "..XXX..", ".XXoXX.", "..XXX..", "o..X..o"]],
	"nccorpse": ["Corpse Bomb", "flesh", [6.5, 1.2], ["ncstun"], true, "Enemies killed by Bone Burst explode within 1.6 tiles for 60% damage.",
		["....oX.", "...X...", ".XXXX..", "XXoXXX.", ".XXXX.."]],
	"ncsoul": ["Soul Edge", "souls", [6.5, 4.2], ["nclonger"], false, "Reap deals 8% more damage for each skeleton standing.",
		[".....oX", "....XX.", "X..XX..", ".XXX...", "XX.X..."]],
	"nclong": ["Long Blade", "souls", [7.55, 3.5], ["ncsoul"], false, "Reap reaches 0.6 tiles further.",
		[".......", "X......", "XXXXXXo", "X......", "......."]],
	"ncdrain": ["Drain", "souls", [8.7, 2.7], ["nclong"], false, "Each Reap that hits heals you for 1% of your maximum life.",
		["...X...", "..XXX..", ".XXoXX.", ".XoooX.", "..XXX.."]],
	"nclast": ["Last Breath", "souls", [9.9, 1.8], ["ncdrain"], true, "Reap kills enemies below 12% life at once. Does not affect Bosses.",
		["XXXXXXX", "o.o.o.o", ".......", ".o.o.o.", "XXXXXXX"]],
	"nchook": ["The Hook", "souls", [7.4, 5.2], ["ncsoul"], false, "Every 3rd Reap drags enemies 1 tile toward you. Does not affect Bosses.",
		["...XXXX", "......X", "......X", "o....X.", ".XXXX.."]],
	"nccool": ["Never Empty", "souls", [8.9, 5.0], ["nchook"], true, "Each enemy The Harvest kills reduces its cooldown by 1 second.",
		["..XXX..", ".X.o.X.", "X..oo.X", ".X...X.", "..XXX.."]],
}
const PATHS := [
	{"id": "root", "name": "", "color": "#ffffff", "label": {"node": "ncswap", "side": "below"}},
	{"id": "bones", "name": "BONES", "color": "#e4dabc", "label": {"node": "ncshards", "side": "above"}},
	{"id": "flesh", "name": "FLESH", "color": "#e07890", "label": {"node": "nctake", "side": "right"}},
	{"id": "souls", "name": "SOULS", "color": "#7af8f0", "label": {"node": "ncdrain", "side": "above"}},
]
const ROOM := [-0.25, -0.3, 10.25, 5.95]
const FIGURES := [
	{"kind": "outline", "path": "bones", "pts": [[3.63, 4.0], [2.64, 3.22], [1.5, 2.42], [0.3, 1.53], [-0.26, 1.53], [-0.1, 2.07], [1.1, 2.98], [2.26, 3.78], [3.37, 4.4]]},
	{"kind": "outline", "path": "flesh", "pts": [[5.24, 3.25], [5.34, 2.2], [5.34, 1.15], [5.34, 0.05], [5.0, -0.4], [4.66, 0.05], [4.66, 1.15], [4.66, 2.2], [4.76, 3.25]]},
	{"kind": "outline", "path": "souls", "pts": [[6.63, 4.4], [7.74, 3.78], [8.9, 2.98], [10.1, 2.07], [10.26, 1.53], [9.7, 1.53], [8.5, 2.42], [7.36, 3.22], [6.37, 4.0]]},
]
const SHAPE := "a fan of bones"
