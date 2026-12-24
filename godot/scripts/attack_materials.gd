## WHAT THE ATTACKS ARE MADE OF (docs/audit/2026-12-23/attacks/KIT.md and MATERIALS.md): one row to a material, and nothing of a material anywhere else. attack_pile.gd lays
## the parts, swipe_true.gd the sheet, each by what the row says. PICTURES ONLY.
extends RefCounted

const PATH := "res://assets/attacks/"

## WHAT A ROW SAYS
##   atlas, map     its painted parts (<atlas>.png and .json) and its sheet's burn map; `past` how far past the blade's tip the map goes; `rim` whether a rent's edge glows
##   rows           which rows of colours (swipe_true.gd TONES): its sheet's, its pictures', what it leaves on the floor, the floor's own broken pieces
##   hang, thin     how long its sheet hangs behind the blade (seconds), and never thinner than so many dots
##   sheet          how the sheet moves as it ages: `rise` up, `on` the way the blade went, `curl` and `turn` each piece its own way, `back` and `lift` its outer edge; `top` how
##                  far out it is laid; `inner` where its inner edge begins and how far out it goes; `sheds` what falls off it: how often a place, how fast at least and at most, between which ways (radians)
##                  `band`: not from root to tip but only along the outermost path, so many dots inside it and outside (the map is the band's own, `past` 1); thin at both ends
##   combo          how large it is in his three cuts and in the Whirl (`band`, `breaks`); 1 without
##   breaks         how many break off it where the cut ends and fly on along the blow, how fast at least and at most
##   flies, shed    how many of ten of what flies off the blade as it goes; and of what a blow that lands throws
##   drops          what flies off is a drop: it falls in an arc, and where it lands `spot` stands for a moment
##   ring, trails   how many stand where the Whirl went round; how long between two behind his lunge (seconds)
##   marked         for how many seconds that lies there
##   mark           the picture that lies flat on the floor where it struck, in place of the torn patch (`leaves`)
##   rime           it creeps up whoever it holds, over his own picture (rime.gdshader), in place of `body`
##   spark          what flies off: `tones` as it ages, `drag`, `grav`, `up` its own way up, `dur`, `broad`, `long` (dots to a dot a second), `most` and `least` long
##   light          its light on the floor: what the stones are multiplied by in the dark, how pale ones, what is added, the lit edges of the stones, and by day; {} none
##   figure         its light on one side of a figure: its edge, and further in
##   leaves, torn   what is left on the floor: the first tone of its `floor` row, and how jagged its edge is (0 round lumps, 1 a star)
##   shines         whether it is a light: then it lights a side of the figures, and by day they throw a shadow away from it
##   lands          how big its burst is where a blow lands that has no blast of its own (0: only what flies off)
##   stands         the picture that stands on the floor (how many kinds, how many frames, how many a second; `whole` its frames are its whole life, not a loop), and whether it is thrown off the blade's end too (`licks`)
##   bursts, column pictures played once where a blow lands; where the ground breaks
##   cools          how much further on in its colours the sheet goes with its age (1 fire: from white to soot; 0 a thing that stays as it is till it is gone)
##   flick          between which ages the sheet is not there: it is seen, it is gone, it is seen once more; [2, 2] never
##   lamp           how much of the dark it opens round it (0 none)
##   shot           how it flies (attack_pile.gd _draw_shot): flame, shard, jag, drop, puff
##   body           what is seen on whoever it holds: the same picture, `size` for one of 66 dots, `rate`
## (his first cut, his second, his third; the Whirl: by the list he is shown in)
const COMBO := {14: 0.8, 19: 0.95, 20: 1.2, 44: 1.25, 41: 1.0}

const LIT := {
	"fire": {
		"atlas": "fire", "map": "sail.png", "past": 1.4, "rim": true, "cools": 1.0, "flick": Vector2(2, 2), "lamp": 1.0,
		"shot": "flame",
		"rows": {"sheet": "sail", "pics": "blaze", "floor": "light", "stone": "stone"},
		"hang": 0.42, "thin": 46.0,
		"sheet": {"rise": 17.0, "on": 9.0, "curl": 10.0, "turn": 0.34, "back": 15.0, "lift": 10.0, "top": 1.42, "inner": [0.1, 0.4], "sheds": [0.035, 30.0, 120.0, -2.4, -0.7]},
		"spark": {"tones": [0, 2, 3, 4], "drag": 2.6, "grav": 150.0, "up": [-60.0, -10.0], "dur": [0.28, 0.6], "broad": [1.0, 2.2], "long": 0.045, "least": 4.0, "most": 15.0},
		"light": {"dark": Vector3(2.5, 1.35, 0.62), "pale": Vector3(1.22, 0.86, 0.5), "add": Vector3(0.07, 0.025, 0.0), "edge": Vector3(1.0, 0.66, 0.24), "day": Vector3(1.22, 0.9, 0.58)},
		"figure": [Color(1.0, 0.91, 0.54, 1.0), Color(1.0, 0.54, 0.12, 0.82)],
		"leaves": 4, "lands": 0.0, "torn": 0.0, "shines": true,
		"stands": {"pic": "flame", "kinds": 5, "frames": 12, "rate": 16.0, "whole": false}, "licks": true,
		"bursts": ["blast0", "blast1"], "column": "column",
		"body": {"pic": "flame", "size": 0.62, "rate": 16.0},
	},
	"ice": {
		"atlas": "ice", "map": "hoar.png", "past": 1.0, "rim": false, "cools": 0.1, "flick": Vector2(2, 2), "lamp": 0.35,
		"shot": "shard",
		"rows": {"sheet": "ice", "pics": "ice", "floor": "rime", "stone": "icestone"},
		"hang": 0.2, "thin": 0.0, "combo": COMBO, "breaks": [9, 320.0, 600.0], "flies": 0.12, "shed": 0.35, "ring": 7, "trails": 0.09,
		"sheet": {"band": [21.0, 5.0], "rise": 0.0, "on": 0.0, "curl": 0.0, "turn": 0.0, "back": 0.0, "lift": 0.0, "top": 1.03, "inner": [0.0, 0.0], "sheds": [0.0, 0.0, 0.0, 0.0, 0.0]},
		"spark": {"tones": [2, 0, 0, 3, 3], "drag": 1.4, "grav": 160.0, "up": [-30.0, 10.0], "dur": [0.2, 0.32], "broad": [1.3, 2.1], "long": 0.055, "least": 11.0, "most": 25.0},
		"light": {"dark": Vector3(0.95, 1.12, 1.4), "pale": Vector3(0.95, 1.02, 1.12), "add": Vector3(0.0, 0.006, 0.016), "edge": Vector3(0.26, 0.38, 0.56), "day": Vector3(0.86, 1.0, 1.16)},
		"figure": [Color(0.93, 0.99, 1.0, 1.0), Color(0.5, 0.77, 0.98, 0.8)],
		"leaves": 4, "lands": 0.0, "torn": 0.7, "shines": false, "mark": "star", "marked": 0.45, "rime": true, "bursts_at": 1.0,
		"stands": {"pic": "spike", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.42}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "burst0",
		"body": {},
	},
	"lightning": {
		"atlas": "lightning", "map": "forks.png", "past": 1.4, "rim": false, "cools": 0.55, "flick": Vector2(0.34, 0.52), "lamp": 1.2,
		"shot": "jag",
		"rows": {"sheet": "volt", "pics": "volt", "floor": "scorch", "stone": "voltstone"},
		"hang": 0.2, "thin": 40.0,
		"sheet": {"rise": 0.0, "on": 4.0, "curl": 6.0, "turn": 0.2, "back": 0.0, "lift": 0.0, "top": 1.42, "inner": [0.0, 0.0], "sheds": [0.03, 160.0, 420.0, -3.1, 3.1]},
		"spark": {"tones": [0, 1, 3, 5], "drag": 5.0, "grav": 60.0, "up": [-40.0, 40.0], "dur": [0.1, 0.24], "broad": [0.8, 1.5], "long": 0.055, "least": 5.0, "most": 24.0},
		"light": {"dark": Vector3(1.6, 1.55, 2.2), "pale": Vector3(1.1, 1.08, 1.25), "add": Vector3(0.03, 0.03, 0.06), "edge": Vector3(0.7, 0.68, 0.86), "day": Vector3(1.06, 1.05, 1.16)},
		"figure": [Color(1.0, 1.0, 0.86, 1.0), Color(0.72, 0.66, 1.0, 0.85)],
		"leaves": 5, "lands": 0.0, "torn": 1.0, "shines": true, "mark": "ground", "marked": 1.5,
		"stands": {"pic": "arc", "kinds": 5, "frames": 12, "rate": 26.0, "whole": false}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "column",
		"body": {"pic": "arc", "kinds": 5, "frames": 12, "size": 0.75, "rate": 22.0},
	},
	"venom": {
		"atlas": "venom", "map": "whip.png", "past": 1.0, "rim": false, "cools": 0.0, "flick": Vector2(2, 2), "lamp": 0.0,
		"shot": "drop",
		"rows": {"sheet": "venomskin", "pics": "venom", "floor": "slick", "stone": "venomstone"},
		"hang": 0.24, "thin": 0.0, "combo": COMBO, "breaks": [6, 260.0, 520.0], "flies": 0.1, "shed": 0.4, "drops": true, "ring": 5, "trails": 0.1,
		"sheet": {"band": [13.0, 9.0], "rise": -26.0, "on": 8.0, "curl": 6.0, "turn": 0.0, "back": 0.0, "lift": 0.0, "top": 1.03, "inner": [0.0, 0.0], "sheds": [0.03, 0.0, 40.0, 1.0, 2.1]},
		"spark": {"tones": [4, 4, 4, 4, 4], "drag": 0.8, "grav": 1700.0, "up": [-110.0, 40.0], "dur": [0.9, 0.9], "broad": [1.1, 1.6], "long": 0.03, "least": 4.0, "most": 13.0},
		"light": {}, "figure": [Color(0.96, 1.0, 0.77, 0.9), Color(0.63, 0.81, 0.16, 0.7)],
		"leaves": 4, "lands": 0.8, "torn": 0.0, "shines": false, "mark": "", "bursts_at": 0.8,
		"stands": {"pic": "spot", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.32}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "burst0",
		"body": {"pic": "drip", "kinds": 5, "frames": 12, "size": 0.9, "rate": 11.0},
	},
	# HELLFIRE: the Warlock's and the Demon's own, cyan by design: fire's pictures, other colours (attack_kit.gd made_of)
	"hell": {
		"atlas": "fire", "map": "sail.png", "past": 1.4, "rim": true, "cools": 1.0, "flick": Vector2(2, 2), "lamp": 1.0, "shot": "flame",
		"rows": {"sheet": "hellsail", "pics": "hellblaze", "floor": "helllight", "stone": "hellstone"},
		"hang": 0.42, "thin": 46.0,
		"sheet": {"rise": 17.0, "on": 9.0, "curl": 10.0, "turn": 0.34, "back": 15.0, "lift": 10.0, "top": 1.42, "inner": [0.1, 0.4], "sheds": [0.035, 30.0, 120.0, -2.4, -0.7]},
		"spark": {"tones": [0, 2, 3, 4], "drag": 2.6, "grav": 150.0, "up": [-60.0, -10.0], "dur": [0.28, 0.6], "broad": [1.0, 2.2], "long": 0.045, "least": 4.0, "most": 15.0},
		"light": {"dark": Vector3(0.7, 1.7, 1.95), "pale": Vector3(0.7, 1.02, 1.08), "add": Vector3(0.0, 0.03, 0.04), "edge": Vector3(0.3, 0.86, 0.95), "day": Vector3(0.75, 1.06, 1.12)},
		"figure": [Color(0.91, 1.0, 1.0, 1.0), Color(0.13, 0.82, 0.88, 0.8)],
		"leaves": 4, "lands": 0.0, "torn": 0.0, "shines": true,
		"stands": {"pic": "flame", "kinds": 5, "frames": 12, "rate": 16.0, "whole": false}, "licks": true,
		"bursts": ["blast0", "blast1"], "column": "column",
		"body": {"pic": "flame", "size": 0.62, "rate": 16.0},
	},
	# WHERE TWO MEET (MEET, below)
	"steam": {
		"atlas": "steam", "map": "vapour.png", "past": 1.0, "rim": false, "cools": 0.1, "flick": Vector2(2, 2), "lamp": 0.6,
		"shot": "puff",
		"rows": {"sheet": "steam", "pics": "steam", "floor": "wet", "stone": "stone"},
		"hang": 0.3, "thin": 0.0, "combo": COMBO, "breaks": [4, 200.0, 400.0], "flies": 0.12, "shed": 0.4, "ring": 5, "trails": 0.12,
		"sheet": {"band": [10.0, 4.0], "rise": 22.0, "on": 6.0, "curl": 6.0, "turn": 0.0, "back": 0.0, "lift": 0.0, "top": 1.03, "inner": [0.0, 0.0], "sheds": [0.0, 0.0, 0.0, 0.0, 0.0]},
		"spark": {"tones": [0, 1, 6, 6, 3], "drag": 1.8, "grav": 420.0, "up": [-90.0, -30.0], "dur": [0.2, 0.34], "broad": [1.0, 1.8], "long": 0.03, "least": 5.0, "most": 13.0},
		"light": {"dark": Vector3(1.9, 1.35, 1.0), "pale": Vector3(1.08, 1.0, 0.95), "add": Vector3(0.04, 0.02, 0.01), "edge": Vector3(1.0, 0.85, 0.66), "day": Vector3(0.94, 0.98, 1.05)},
		"figure": [Color(1.0, 0.98, 0.92, 1.0), Color(1.0, 0.7, 0.4, 0.7)],
		"leaves": 5, "lands": 0.0, "torn": 0.0, "shines": false, "bursts_at": 0.85,
		"stands": {"pic": "puff", "kinds": 4, "frames": 13, "rate": 0.0, "whole": true, "secs": 0.6}, "licks": false,
		"bursts": ["burst0", "burst1"], "column": "burst0",
		"body": {"pic": "puff", "kinds": 4, "frames": 13, "size": 0.75, "rate": 14.0, "one": true},
	},
}
## WHAT THE WORDS ARE MADE OF (tools/words_paint.py): dry things, that give no light. A row says only what is other than this.
const DRY := {
	"past": 1.0, "rim": false, "cools": 0.0, "flick": Vector2(2, 2), "lamp": 0.0, "shot": "shard", "hang": 0.22, "thin": 0.0, "combo": COMBO, "breaks": [7, 260.0, 520.0], "flies": 0.1, "shed": 0.4,
	"ring": 6, "trails": 0.1, "light": {}, "figure": [], "leaves": 4, "lands": 0.0, "torn": 0.0, "shines": false, "mark": "", "bursts_at": 1.0, "licks": false,
	"bursts": ["burst0", "burst1"], "column": "burst0", "body": {},
	"sheet": {"band": [20.0, 5.0], "rise": 0.0, "on": 4.0, "curl": 0.0, "turn": 0.0, "back": 0.0, "lift": 0.0, "top": 1.03, "inner": [0.0, 0.0], "sheds": [0.0, 0.0, 0.0, 0.0, 0.0]},
	"spark": {"tones": [1, 2, 3, 3], "drag": 1.6, "grav": 260.0, "up": [-60.0, 0.0], "dur": [0.22, 0.36], "broad": [1.2, 2.0], "long": 0.04, "least": 6.0, "most": 16.0},
}
const WORDS := {
	# one broad plate of the floor's own stone, broken, its slabs tipped (attack_pile.gd broken); dust; no legs
	"stone": {
		"atlas": "stone", "map": "rubble.png", "rows": {"sheet": "gravel", "pics": "grit", "floor": "grit", "stone": "gritstone"}, "mark": "plate", "marked": 1.5, "column": "burst0",
		"sheet": {"band": [19.0, 6.0], "rise": -14.0, "on": 6.0}, "breaks": [8, 200.0, 420.0],
		"spark": {"tones": [1, 1, 2, 2], "drag": 1.2, "grav": 720.0, "up": [-190.0, -60.0], "dur": [0.3, 0.45], "broad": [1.8, 3.0], "long": 0.012, "least": 5.0, "most": 7.0},
		"stands": {"pic": "slab", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.55},
	},
	"wind": {
		"atlas": "wind", "map": "gust.png", "shot": "puff", "rows": {"sheet": "gust", "pics": "gust", "floor": "gust", "stone": "gritstone"}, "hang": 0.17, "cools": 0.15, "wake": 0.8,
		"sheet": {"band": [26.0, 4.0], "on": 22.0},
		"spark": {"tones": [0, 1, 2, 4], "drag": 2.0, "grav": 0.0, "up": [-20.0, 10.0], "dur": [0.14, 0.24], "broad": [0.9, 1.4], "long": 0.09, "least": 14.0, "most": 38.0},
		"stands": {"pic": "eddy", "kinds": 4, "frames": 9, "rate": 0.0, "whole": true, "secs": 0.34},
	},
	"glass": {
		"atlas": "glass", "map": "panes.png", "rows": {"sheet": "pane", "pics": "pane", "floor": "pane", "stone": "gritstone"}, "hang": 0.24,
		"sheet": {"band": [13.0, 4.0]}, "breaks": [6, 160.0, 380.0], "bursts_at": 0.6, "ring": 3, "trails": 0.24,
		"spark": {"tones": [0, 1, 0, 3], "drag": 1.2, "grav": 620.0, "up": [-120.0, -20.0], "dur": [0.24, 0.4], "broad": [1.4, 2.4], "long": 0.02, "least": 7.0, "most": 11.0},
		"stands": {"pic": "pane", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.5},
	},
	"steel": {
		"atlas": "steel", "map": "keen.png", "rows": {"sheet": "keen", "pics": "keen", "floor": "keen", "stone": "gritstone"}, "hang": 0.15, "wake": 0.35,
		"sheet": {"band": [9.0, 4.0]}, "breaks": [4, 420.0, 700.0], "shed": 0.3,
		"spark": {"tones": [0, 0, 1, 2], "drag": 2.4, "grav": 260.0, "up": [-50.0, 20.0], "dur": [0.12, 0.2], "broad": [0.8, 1.2], "long": 0.05, "least": 7.0, "most": 24.0},
		"stands": {"pic": "pin", "kinds": 3, "frames": 8, "rate": 0.0, "whole": true, "secs": 0.3},
	},
	"blood": {
		"atlas": "blood", "map": "gore.png", "shot": "drop", "rows": {"sheet": "gore", "pics": "gore", "floor": "gore", "stone": "gritstone"}, "drops": true,
		"sheet": {"band": [14.0, 4.0], "rise": -22.0, "on": 8.0}, "breaks": [6, 260.0, 520.0],
		"spark": {"tones": [3, 3, 3, 3], "drag": 0.8, "grav": 1700.0, "up": [-130.0, 20.0], "dur": [0.9, 0.9], "broad": [1.0, 1.5], "long": 0.03, "least": 4.0, "most": 12.0},
		"stands": {"pic": "spot", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.9},
	},
	"shadow": {
		"atlas": "shadow", "map": "rags.png", "shot": "cloth", "rows": {"sheet": "gloom", "pics": "gloom", "floor": "gloom", "stone": "gritstone"}, "hang": 0.25,
		"sheet": {"band": [24.0, 4.0], "curl": 5.0, "on": 6.0}, "breaks": [3, 180.0, 340.0], "bursts_at": 0.9, "ring": 4, "trails": 0.16,
		"spark": {"tones": [5, 5, 4, 2], "drag": 2.4, "grav": -40.0, "up": [-30.0, 10.0], "dur": [0.18, 0.3], "broad": [1.0, 1.7], "long": 0.06, "least": 8.0, "most": 20.0},
		"stands": {"pic": "rag", "kinds": 4, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.5},
	},
	"smoke": {
		"atlas": "smoke", "map": "reek.png", "shot": "puff", "rows": {"sheet": "reek", "pics": "reek", "floor": "reek", "stone": "gritstone"}, "hang": 0.34,
		"sheet": {"band": [22.0, 5.0], "rise": 14.0, "on": 6.0, "curl": 5.0}, "breaks": [], "bursts_at": 0.85, "flies": 0.0,
		"spark": {"tones": [2, 3, 4, 4], "drag": 3.0, "grav": -60.0, "up": [-40.0, -10.0], "dur": [0.2, 0.34], "broad": [1.5, 2.4], "long": 0.02, "least": 5.0, "most": 8.0},
		"stands": {"pic": "puff", "kinds": 4, "frames": 13, "rate": 0.0, "whole": true, "secs": 0.75},
	},
	"light": {
		"atlas": "light", "map": "dashes.png", "rows": {"sheet": "ward", "pics": "ward", "floor": "ward", "stone": "gritstone"}, "hang": 0.2,
		"sheet": {"band": [12.0, 5.0]}, "breaks": [5, 180.0, 380.0],
		"spark": {"tones": [0, 1, 2, 3], "drag": 3.2, "grav": 0.0, "up": [-60.0, -10.0], "dur": [0.16, 0.28], "broad": [0.9, 1.5], "long": 0.045, "least": 6.0, "most": 16.0},
		"bursts": ["chips0", "chips1"], "column": "chips0",
		"stands": {"pic": "ward", "kinds": 3, "frames": 10, "rate": 0.0, "whole": true, "secs": 0.55},
	},
	# (a word that says only how: his blade's own light, in chips)
	"own": {
		"atlas": "light", "map": "dashes.png", "rows": {"sheet": "cyan", "pics": "ward", "floor": "ward", "stone": "gritstone"}, "plain": true, "bursts": ["chips0", "chips1"], "column": "chips0", "few": true,
		"breaks": [4, 200.0, 420.0],
		"spark": {"tones": [0, 1, 2, 3], "drag": 3.2, "grav": 0.0, "up": [-60.0, -10.0], "dur": [0.16, 0.28], "broad": [0.9, 1.5], "long": 0.045, "least": 6.0, "most": 16.0},
		"stands": {"pic": "nick", "kinds": 3, "frames": 8, "rate": 0.0, "whole": true, "secs": 0.35},
	},
}

## WHERE TWO OF THE FOUR MEET (tools/meets_paint.py): of `like`'s ways, with pictures, colours and a sheet of its own.
const MEETS := {
	"fire+lightning": {"like": "lightning", "atlas": "emberfork", "rows": {"sheet": "emberfork", "pics": "emberfork", "floor": "light", "stone": "stone"}, "hang": 0.3, "cools": 1.15, "rim": true, "flick": Vector2(2, 2), "lamp": 0.8, "thin": 22.0, "less": 0.72, "fork": 0.55,
		"bursts": ["burst0", "burst1"], "column": "burst1", "stands": {"pic": "arc", "kinds": 4, "frames": 13, "rate": 0.0, "whole": true, "secs": 0.6}, "bursts_at": 0.66, "ring": 4, "trails": 0.12, "shed": 0.35,
		"body": {"pic": "arc", "kinds": 4, "frames": 13, "size": 0.6, "rate": 13.0, "one": true},
		"spark": {"tones": [0, 2, 3, 5], "drag": 3.6, "grav": 220.0, "up": [-70.0, 10.0], "dur": [0.18, 0.4], "broad": [0.9, 1.6], "long": 0.05, "least": 4.0, "most": 18.0}, "light": "fire", "figure": "fire"},
	"fire+venom": {"like": "venom", "atlas": "greenfire", "map": "creeping.png", "shot": "flame", "rows": {"sheet": "greenfire", "pics": "greenfire", "floor": "slick", "stone": "venomstone"}, "hang": 0.36, "cools": 0.7, "lamp": 0.5, "drops": null,
		"sheet": {"band": [20.0, 6.0], "rise": 10.0}, "less": 1.0, "trails": 0.06, "ring": 8, "bursts": ["burst0", "burst1"], "column": "burst0", "bursts_at": 1.0, "lands": 0.0, "shed": 0.5,
		"stands": {"pic": "flame", "kinds": 4, "frames": 13, "rate": 0.0, "whole": true, "secs": 0.65}, "body": {"pic": "flame", "kinds": 4, "frames": 13, "size": 0.75, "rate": 12.0},
		"spark": {"tones": [1, 2, 3, 4], "drag": 2.2, "grav": 260.0, "up": [-90.0, -20.0], "dur": [0.22, 0.42], "broad": [1.0, 1.9], "long": 0.03, "least": 4.0, "most": 11.0},
		"light": {"dark": Vector3(1.5, 1.7, 0.7), "pale": Vector3(1.05, 1.02, 0.7), "add": Vector3(0.03, 0.035, 0.0), "edge": Vector3(0.6, 0.66, 0.24), "day": Vector3(1.05, 1.04, 0.78)}, "shines": true},
	"ice+lightning": {"like": "ice", "atlas": "ringice", "map": "ringing.png", "rows": {"sheet": "ringice", "pics": "ringice", "floor": "rime", "stone": "icestone"}, "hang": 0.26, "mark": "", "lamp": 0.7, "bursts_at": 1.0, "shed": 0.45,
		"spark": {"tones": [6, 0, 6, 1, 3], "drag": 2.4, "grav": 160.0, "up": [-40.0, 10.0], "dur": [0.18, 0.3], "broad": [1.1, 1.9], "long": 0.055, "least": 9.0, "most": 24.0}, "light": "lightning", "figure": "lightning", "shines": true},
	"ice+venom": {"like": "ice", "atlas": "sickice", "map": "sick.png", "rows": {"sheet": "sickice", "pics": "sickice", "floor": "slick", "stone": "venomstone"}, "hang": 0.26, "mark": "", "bursts_at": 1.0,
		"spark": {"tones": [1, 7, 2, 7, 4], "drag": 1.4, "grav": 420.0, "up": [-60.0, 0.0], "dur": [0.22, 0.36], "broad": [1.3, 2.1], "long": 0.045, "least": 8.0, "most": 19.0}},
	"lightning+venom": {"like": "venom", "atlas": "spitfork", "map": "spits.png", "rows": {"sheet": "spitfork", "pics": "spitfork", "floor": "slick", "stone": "venomstone"}, "hang": 0.28, "lamp": 0.6, "drops": null, "bursts_at": 1.0, "lands": 0.0, "fork": 0.55,
		"sheet": {"band": [20.0, 6.0], "rise": -14.0}, "stands": {"pic": "bead", "kinds": 4, "frames": 12, "rate": 0.0, "whole": true, "secs": 0.45}, "body": {"pic": "bead", "kinds": 4, "frames": 12, "size": 0.6, "rate": 13.0, "one": true},
		"spark": {"tones": [6, 2, 3, 3], "drag": 1.6, "grav": 900.0, "up": [-150.0, 20.0], "dur": [0.2, 0.36], "broad": [1.1, 1.8], "long": 0.025, "least": 4.0, "most": 12.0}, "light": "lightning", "figure": "lightning", "shines": true},
}

## THE OTHER SIXTY MEETINGS (MATERIALS.md 2): one body, one motion, one row of colours, so that it is one thing: whose pictures (`body`), whose sheet and whose way of flying (`moves`); the colours are the
## body's own, from light to dark, in the other's hue (mixed). Two of the same: the first of the two is the body, the other lends only its colour and its light.
const PAIRS := {
	"blood+fire": ["blood", "blood"], "blood+glass": ["glass", "blood"], "blood+ice": ["ice", "ice"], "blood+light": ["blood", "light"], "blood+lightning": ["blood", "lightning"], "blood+shadow": ["shadow", "blood"],
	"blood+smoke": ["smoke", "smoke"], "blood+steel": ["blood", "steel"], "blood+stone": ["stone", "blood"], "blood+venom": ["blood", "venom"], "blood+wind": ["blood", "wind"],
	"fire+glass": ["glass", "glass"], "fire+light": ["fire", "light"], "fire+shadow": ["shadow", "shadow"], "fire+smoke": ["smoke", "smoke"], "fire+steel": ["steel", "steel"], "fire+stone": ["stone", "stone"], "fire+wind": ["fire", "wind"],
	"glass+ice": ["glass", "ice"], "glass+light": ["glass", "light"], "glass+lightning": ["glass", "lightning"], "glass+shadow": ["glass", "shadow"], "glass+smoke": ["smoke", "smoke"], "glass+steel": ["glass", "steel"],
	"glass+stone": ["stone", "glass"], "glass+venom": ["venom", "venom"], "glass+wind": ["glass", "wind"],
	"ice+light": ["ice", "light"], "ice+shadow": ["ice", "ice"], "ice+smoke": ["smoke", "smoke"], "ice+steel": ["steel", "ice"], "ice+stone": ["stone", "ice"], "ice+wind": ["ice", "wind"],
	"light+lightning": ["light", "lightning"], "light+shadow": ["light", "shadow"], "light+smoke": ["smoke", "light"], "light+steel": ["light", "steel"], "light+stone": ["stone", "light"], "light+venom": ["light", "venom"], "light+wind": ["wind", "light"],
	"lightning+shadow": ["shadow", "shadow"], "lightning+smoke": ["smoke", "smoke"], "lightning+steel": ["steel", "lightning"], "lightning+stone": ["stone", "stone"], "lightning+wind": ["wind", "lightning"],
	"shadow+smoke": ["smoke", "shadow"], "shadow+steel": ["steel", "shadow"], "shadow+stone": ["stone", "shadow"], "shadow+venom": ["shadow", "shadow"], "shadow+wind": ["shadow", "wind"],
	"smoke+steel": ["smoke", "steel"], "smoke+stone": ["smoke", "stone"], "smoke+venom": ["smoke", "smoke"], "smoke+wind": ["smoke", "wind"],
	"steel+stone": ["stone", "steel"], "steel+venom": ["steel", "venom"], "steel+wind": ["steel", "wind"], "stone+venom": ["stone", "venom"], "stone+wind": ["stone", "wind"], "venom+wind": ["venom", "wind"],
}
## (colours that no mixing gives: a vein of red; black rags with a rim that is lit)
const RAMPS := {
	"fire+shadow": ["#ffe98a", "#ffb04a", "#e8641e", "#7a2a1c", "#2c1a22", "#17111c", "#0c0a14", "#06050c"],
	"blood+lightning": ["#f0b0a4", "#d2564e", "#a82e34", "#7e1c2a", "#581422", "#380e1a", "#20080f", "#d2564e"],
	"lightning+shadow": ["#fffcd0", "#e4dcff", "#c0b2f4", "#6e62a8", "#282236", "#16121f", "#0c0a14", "#06050c"],
}
## (what one of them has otherwise. Smoke with poison in it is a fog that lies along the floor; Thunder is of the floor's own stone and nothing yellow is left of it)
const MORE := {
	"smoke+venom": {"map": "fog.png", "bursts": ["fog0", "fog1"], "column": "fog0", "stands": {"pic": "mist", "kinds": 4, "frames": 13, "rate": 0.0, "whole": true, "secs": 0.9}, "body": {"pic": "mist", "kinds": 4, "frames": 13, "size": 0.6, "rate": 9.0, "one": true}, "bursts_at": 1.0},
	"lightning+stone": {"rows": {"sheet": "gravel", "pics": "lightning+stone", "floor": "grit", "stone": "gritstone"}, "cools": 0.0, "lamp": 0.6, "bursts": ["dust0", "dust1"], "column": "dust0"},
	# (its dust lies flat and is dust: the yellow heads of it read as popcorn)
	"fire+stone": {"bursts": ["dust0", "dust1"], "column": "dust0"},
	# (Spearwall and its like: strokes across the way, open, not steel's one line drawn round him)
	"light+steel": {"map": "dashes.png", "hang": 0.2},
}
## (what of a row is its sheet's: it goes with whoever `moves`)
const MOVES := ["map", "past", "rim", "cools", "flick", "hang", "thin", "sheet", "combo", "wake", "less", "breaks", "flies", "trails", "ring"]


## The colours of a meeting: the body's own steps from light to dark, each in the hue the other has at that step; what is see-through stays so. Stone keeps its slabs and is filled with the other in its
## joints; what meets shadow goes dark but for its lightest step, its edge.
static func mixed(both: String) -> Array:
	if RAMPS.has(both):
		return RAMPS[both].map(func(c): return Color(c))
	var S = load("res://scripts/swipe_true.gd")
	var two := both.split("+")
	var body: String = PAIRS[both][0]
	var other: String = two[1] if two[0] == body else two[0]
	var own: Array = S.TONES[TABLE[body]["rows"]["pics"]]
	var its: Array = S.TONES[TABLE[other]["rows"]["pics"]].slice(0, 7)
	if other == "stone":
		its = S.TONES["gravel"].slice(0, 7)
	var out := []
	for i in 8:
		var c := Color(own[i])
		if both == "lightning+stone":
			# (the floor's own stone, white where it broke; the lightning is in its joints while it breaks, tone 8, and no longer)
			out.append(Color("#ece8e4") if i == 1 else (Color("#e6dcff") if i == 7 else (Color("#0a0612d8") if i == 6 else c)))
			continue
		if both == "fire+stone" and i in [0, 2]:
			out.append(c.lerp(Color("#b06a3c"), 0.3))
			continue
		if body == "stone" and i == 7:
			out.append(out[6])
			continue
		if body == "stone" and i in [1, 6]:
			# (its joints aglow, wet, frosted, black; its lit edges with a breath of it)
			var into := Color(its[{"shadow": 6, "blood": 3, "venom": 3, "steel": 0, "wind": 4, "smoke": 5, "ice": 1}.get(other, 2)])
			out.append(Color(into, 1.0) if i == 6 else c.lerp(Color(its[1]), 0.22))
			continue
		var l := c.get_luminance()
		if body == "smoke":
			# (it stays smoke: a breath of the other's hue, and only its lightest places are lit by what is in it)
			# (what burns in it shows only through its gaps: tone 8, tools/words_paint.py veils)
			var gap := {"fire": "#d8712e", "lightning": "#cfc4f0", "light": "#5fc4cc"}
			var hue := {"fire": "#5a3c38", "lightning": "#4e4a66", "light": "#4c7482", "ice": "#8ea6b8", "venom": "#74745c", "blood": "#5e343c", "stone": "#a89c90"}
			if i == 7:
				out.append(Color(gap.get(other, "#00000000")))
			else:
				out.append(c.lerp(Color(hue[other]) * (0.55 + 0.9 * c.get_luminance()), 0.45) if other in hue else (c.darkened(0.5) if other == "shadow" else c))
				out[-1].a = 1.0
			continue
		if other == "blood":
			l *= 0.62
		if other == "shadow":
			out.append(Color(c.darkened(0.12 if i == 0 else 0.72).lerp(Color(its[mini(i, 6)]), 0.35), c.a))
			continue
		# (the other's colour of the same light)
		var best := Color(its[0])
		for k in 6:
			var a := Color(its[k])
			var b := Color(its[k + 1])
			var la := a.get_luminance()
			var lb := b.get_luminance()
			if (l <= la and l >= lb) or (k == 5 and l < lb):
				best = a.lerp(b, clampf((la - l) / maxf(0.001, la - lb), 0.0, 1.0))
				break
		var k := 0.45 if other in ["wind", "steel", "glass", "smoke", "stone"] or (body == "shadow" and other == "venom") else (0.3 if other == "light" else 0.82)
		out.append(Color(c.lerp(best, k), c.a))
		# (Avalanche: broken pale ice, not blue petals; its undersides keep some dark)
		if both == "ice+stone":
			out[-1] = Color((out[-1] as Color).lerp(Color("#d4e6ee"), 0.55 if i < 5 else 0.3), c.a)
	return out


## All of them, by name.
static var TABLE := _all()


static func _all() -> Dictionary:
	var out := LIT.duplicate()
	for k in WORDS:
		var row: Dictionary = DRY.duplicate()
		row.merge(WORDS[k], true)
		row["sheet"] = (DRY["sheet"] as Dictionary).merged(WORDS[k].get("sheet", {}), true)
		out[k] = row
	for k in MEETS:
		var like: Dictionary = out[MEETS[k]["like"]]
		var row: Dictionary = like.duplicate()
		row.merge(MEETS[k], true)
		row["sheet"] = (like["sheet"] as Dictionary).merged(MEETS[k].get("sheet", {}), true)
		# (lit as one of the two)
		for q in ["light", "figure"]:
			if row[q] is String:
				row[q] = out[row[q]][q]
		for q in row.keys():
			if row[q] == null:
				row.erase(q)
		if row["sheet"].get("band") == null:
			row["sheet"].erase("band")
		out[k] = row
	for k in PAIRS:
		var row: Dictionary = out[PAIRS[k][0]].duplicate()
		var moves: Dictionary = out[PAIRS[k][1]]
		for q in MOVES:
			if moves.has(q):
				row[q] = moves[q]
			elif PAIRS[k][1] != PAIRS[k][0]:
				row.erase(q)
		# (it flies as the other flies, in its own colours; what is a drop stays one)
		if not row.has("drops") and not moves.has("drops"):
			row["spark"] = (moves["spark"] as Dictionary).merged({"tones": row["spark"]["tones"]}, true)
		# (stone's pictures are light and shade over the floor: its sheet is the other's, or its own rubble)
		row["rows"] = (row["rows"] as Dictionary).merged({"sheet": k if PAIRS[k][0] != "stone" else moves["rows"]["sheet"], "pics": k}, true)
		for of in k.split("+"):
			if LIT.has(of):
				row["rows"]["stone"] = out[of]["rows"]["stone"]
				# (its own rubble, broken off the floor: hot, cold or eaten as the other makes it)
				if PAIRS[k] == ["stone", "stone"]:
					row["rows"]["sheet"] = out[of]["rows"]["stone"]
					row["cools"] = 0.8
		if PAIRS[k][0] == "lightning":
			row["fork"] = 0.6
			row["bursts_at"] = 0.7
		for of in k.split("+"):
			if out[of]["shines"]:
				for q in ["light", "figure", "shines"]:
					row[q] = out[of][q]
				row["lamp"] = 0.6
		if row.get("mark", "") != "plate":
			row["mark"] = ""
		row.erase("rime")
		if (row["body"] as Dictionary).is_empty() and (row["stands"] as Dictionary)["pic"] in ["puff", "rag"]:
			row["body"] = {"pic": row["stands"]["pic"], "kinds": 4, "frames": row["stands"]["frames"], "size": 0.6, "rate": 9.0, "one": true}
		row.merge(MORE.get(k, {}), true)
		out[k] = row
	# (THE LIGHT OF THE PAGES, page_light.gd: his own light with pictures of its own, and the floor lit cyan by it as hellfire lights it)
	for k in ["page_mage", "page_ranger", "page_brawler"]:
		out[k] = (out["own"] as Dictionary).merged({"atlas": k, "rows": {"sheet": "cyan", "pics": k, "floor": "ward", "stone": "gritstone"}, "light": out["hell"]["light"], "figure": out["hell"]["figure"]}, true)
	out["page_own"] = (out["page_brawler"] as Dictionary).merged({"atlas": "page_own"}, true)
	out["page_tinkerer"] = (out["fire"] as Dictionary).merged({"atlas": "page_tinkerer", "stands": out["own"]["stands"], "bursts": ["burst"], "column": "burst", "body": {}, "mark": "", "licks": false}, true)
	return out


## TWO THAT MEET make a third (MATERIALS.md says of every two what); where it is not made yet, the first of the two is seen.
const MEET := {"fire+ice": "steam"}
## Which material a kind of damage is.
const OF := {"fire": "fire", "frost": "ice", "lightning": "lightning", "poison": "venom"}

static var _mats := {}
static var _pics := {}


static func has(el) -> bool:
	return OF.has(str(el))


## Of these materials (none, one, two) the row they make: where two meet that make no third thing yet, the first; "" none.
static func made(of: Array) -> String:
	if of.is_empty():
		return ""
	var both := "+".join(of)
	return str(of[0]) if of.size() == 1 else str(MEET.get(both, both if TABLE.has(both) else of[0]))


static func row(name: String) -> float:
	var S = load("res://scripts/swipe_true.gd")
	return (S.row_named(name) + 0.5) / S.ROWS


## Its pictures: {pics: {name: {w, h, ax, ay, fps, at}}, size}.
static func pics(name: String) -> Dictionary:
	if not _pics.has(name):
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(PATH + TABLE[name]["atlas"] + ".json"))
		_pics[name] = {"pics": d["pics"], "size": Vector2(d["size"][0], d["size"][1])}
	return _pics[name]


static func forget(name: String) -> void:
	_mats.erase(name)
	_pics.erase(name)


## The shader that draws its sheet and its pictures.
static func material(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var S = load("res://scripts/swipe_true.gd")
		S.ready_up()
		var T: Dictionary = TABLE[name]
		var m := ShaderMaterial.new()
		m.shader = load("res://scripts/sheet.gdshader")
		m.set_shader_parameter("burn", load(PATH + T["map"]))
		m.set_shader_parameter("tones", S._tones)
		m.set_shader_parameter("pics", load(PATH + T["atlas"] + ".png"))
		m.set_shader_parameter("past", T["past"])
		for k in ["rim", "cools", "flick"]:
			m.set_shader_parameter(k, T[k])
		_mats[name] = m
	return _mats[name]
