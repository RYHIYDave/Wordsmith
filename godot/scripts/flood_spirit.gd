## THE FLOOD SPIRIT, the slot canyon's boss (the desert's second floor). Behind FLOOD, off: `--desert=1 --place=canyon --flood=1`.
##   HOW IT IS DRAWN: not from painted pictures but alive, in a small scene of its own: a camera that looks down exactly as the game does
##     draws it at the pictures' own grain (one dot a dot), and that drawing is laid into the game (LAY, flood_water.gd). So it turns to
##     any side, every joint is a joint, and its water never comes round again. The scene is made with it and gone with it.
##   ITS WATER: tubes, sheets and jets bent and coloured by shaders; the script only says where their points are.
##   ITS SOLIDS (src/art/flood_solids.ts): two drowned trees for forearms, two for upper arms, a skull, a wheel, a lamp, a rail.
##   ITS MOVES: `ACTS`, named poses at their times; `play(name)`; `struck` tells the frame a blow lands. Measures: tiles. The room it
##     thinks in: x right on the screen, y up, z toward the eye; its own: x its left hand's side as it faces us, z the way it faces.
##   IN FRONT OF THE HERO: what of it is nearer than he is is drawn again over him, in a small window round him (`_near`).
extends "res://scripts/drawn_alive.gd"

## PICTURES FIRST: off until the yes.
static var FLOOD := false

const W := preload("res://scripts/flood_water.gd")
const Wrack := preload("res://scripts/flood_wrack.gd")
const Packed := preload("res://scripts/packed.gd")
const DIR := "res://assets/flood/"
## the drawing's size, and where the middle of its foot lies in it
const SIZE := Vector2i(1760, 800)
const FOOT := Vector2i(1000, 560)
const DROPS_MOST := 1400
const PAST := 32
const HALL := 8.2

signal struck(what: String, where: Vector2)

## HOW IT STANDS: every pose is this with something changed.
const STAND := {
	"waist": Vector3(0.1, 2.5, 0.0), "waist_r": 1.15, "foot_r": 3.7, "chest": Vector3(0.0, 5.3, 0.1), "chest_r": 2.0, "turn": 0.0, "bow": 0.12, "tilt": 0.0, "twist": 0.0,
	"head": Vector3(0.0, 2.15, 1.0), "nod": 0.12, "look": 0.0, "cock": 0.08,
	"a": Vector3(3.9, -2.0, 2.6), "a_pole": Vector3(1.0, 0.5, -0.7), "a_grip": Vector3(-0.3, -0.75, 0.6), "a_curl": 0.25, "a_wide": 0.0,
	"b": Vector3(-4.0, -1.7, 2.3), "b_pole": Vector3(-1.0, 0.6, -0.7), "b_grip": Vector3(0.3, -0.75, 0.6), "b_curl": 0.3, "b_wide": 0.0,
	"rise": 1.0, "arm_r": 1.0, "spin": 1.0, "sheet": 0.8, "pool": 1.0, "lamp": 1.0, "ride": 0.0, "body": 1.0, "breath": 1.0, "froth": 0.0, "there": 1.0,
}
const POSES := {
	"stand": {},
	# (and come right round to it)
	"round": {"turn": -TAU},
	# THE WATER DRAWN BACK: tall and thin, leaning away from him, its arms hauled in behind it
	"drawn": {"waist": Vector3(0.0, 3.4, -0.9), "waist_r": 0.6, "foot_r": 1.7, "chest": Vector3(0.0, 6.6, -3.0), "chest_r": 1.25, "bow": -0.42, "head": Vector3(0.0, 1.9, 0.95), "nod": 0.5,
		"a": Vector3(3.0, 3.6, -1.6), "a_pole": Vector3(1.0, 0.2, -0.2), "a_grip": Vector3(-0.4, -0.2, 1.0), "a_curl": 0.6, "b": Vector3(-2.7, -3.5, -2.2), "b_pole": Vector3(-1.0, 0.3, -0.4), "b_grip": Vector3(0.5, 0.1, 0.8), "b_curl": 0.8,
		"rise": 0.45, "arm_r": 0.62, "sheet": 0.25, "pool": 0.34, "spin": -0.8, "breath": 0.5},
	# gone over backward into its own flood
	"fallen": {"waist": Vector3(0.0, 1.6, -3.4), "waist_r": 0.7, "foot_r": 0.8, "chest": Vector3(0.0, 3.0, -6.0), "chest_r": 1.0, "bow": -0.3, "rise": 0.0, "arm_r": 0.5, "sheet": 0.0, "pool": 0.0, "ride": 1.0, "body": 0.0, "breath": 0.0,
		"a": Vector3(4.4, 1.0, 1.0), "b": Vector3(-4.4, 1.0, 1.0)},
	# THE TREE FLUNG UP: wound right over behind its head, roots spread
	"over": {"waist": Vector3(-0.3, 2.9, -0.6), "waist_r": 1.05, "chest": Vector3(-0.5, 6.3, -1.5), "chest_r": 2.05, "bow": -0.5, "tilt": 0.2, "twist": -0.75, "head": Vector3(-0.1, 1.9, 1.15), "nod": 0.35, "look": 0.55,
		"a": Vector3(4.7, 4.0, -2.4), "a_pole": Vector3(1.0, 0.0, 0.5), "a_grip": Vector3(0.0, 0.5, 1.0), "a_curl": -0.35, "a_wide": 0.35,
		"b": Vector3(-3.6, -2.6, 3.0), "b_curl": 0.1, "rise": 1.45, "arm_r": 1.12, "spin": 1.6, "sheet": 1.0},
	"over_b": {"waist": Vector3(-0.35, 2.95, -0.75), "chest": Vector3(-0.6, 6.0, -1.85), "bow": -0.6, "tilt": 0.24, "twist": -0.95, "head": Vector3(-0.1, 1.9, 1.15), "nod": 0.45, "look": 0.75, "chest_r": 2.15, "waist_r": 1.0,
		"a": Vector3(4.9, 3.9, -2.9), "a_pole": Vector3(1.0, 0.0, 0.5), "a_grip": Vector3(0.0, 0.5, 1.0), "a_curl": -0.45, "a_wide": 0.45, "b": Vector3(-3.5, -2.4, 3.4), "b_curl": 0.0, "rise": 1.7, "arm_r": 1.15, "spin": 2.0, "sheet": 1.0},
	"over_mid": {"waist": Vector3(0.1, 2.5, 0.5), "chest": Vector3(0.3, 5.6, 1.4), "bow": 0.45, "tilt": -0.12, "twist": 0.1, "head": Vector3(0.0, 1.8, 1.4), "nod": 0.1, "a": Vector3(1.5, 3.4, 4.5), "a_pole": Vector3(1.0, 0.6, 0.0), "a_grip": Vector3(0.0, -0.7, 0.6), "a_curl": 0.0, "a_wide": 0.4,
		"b": Vector3(-4.2, -0.6, -1.0), "rise": 1.0, "arm_r": 1.15, "spin": 2.0, "sheet": 1.0},
	"down": {"waist": Vector3(0.2, 2.0, 1.0), "waist_r": 1.35, "foot_r": 4.1, "chest": Vector3(0.4, 3.75, 2.9), "chest_r": 2.1, "bow": 1.0, "tilt": -0.18, "twist": 0.45, "head": Vector3(0.0, 1.5, 1.6), "nod": 0.25, "look": -0.3,
		"a": Vector3(-1.3, -3.05, 4.3), "a_pole": Vector3(1.0, 1.0, 0.0), "a_grip": Vector3(0.0, -1.0, 0.2), "a_curl": 0.35, "a_wide": 0.5,
		"b": Vector3(-4.6, 0.9, -2.2), "b_pole": Vector3(-1.0, 0.5, 0.0), "b_grip": Vector3(0.0, -0.6, 1.0), "b_curl": 0.5, "rise": 0.5, "arm_r": 1.2, "spin": 2.4, "sheet": 1.0, "froth": 0.25},
	"sunk": {"waist": Vector3(0.2, 1.8, 1.1), "waist_r": 1.45, "foot_r": 4.3, "chest": Vector3(0.4, 3.35, 3.0), "chest_r": 2.15, "bow": 1.12, "tilt": -0.2, "twist": 0.5, "head": Vector3(0.0, 1.45, 1.6), "nod": 0.2, "look": -0.2,
		"a": Vector3(-1.3, -2.65, 4.25), "a_pole": Vector3(1.0, 1.2, 0.0), "a_grip": Vector3(0.0, -1.0, 0.2), "a_curl": 0.7, "a_wide": 0.3, "b": Vector3(-4.4, -0.7, -0.4), "b_curl": 0.4, "rise": 0.55, "arm_r": 1.1, "spin": 1.2, "sheet": 0.9},
	# BOTH ARMS, LOW AND WIDE: coiled right round, then the whole whirl let go
	"coil": {"waist": Vector3(0.6, 2.5, -0.2), "chest": Vector3(1.6, 6.1, -0.4), "chest_r": 1.95, "bow": -0.1, "tilt": 0.22, "twist": 0.35, "turn": 1.35, "head": Vector3(-0.2, 2.0, 1.1), "look": -1.35, "nod": 0.0,
		"a": Vector3(5.2, 1.6, -2.4), "a_pole": Vector3(0.3, -0.6, 1.0), "b": Vector3(-5.2, -2.2, 2.0), "b_pole": Vector3(-0.4, 1.0, -0.4), "a_curl": -0.2, "a_wide": 0.5, "b_curl": 0.1, "b_wide": 0.5, "a_grip": Vector3(-0.2, -0.3, 1.0), "b_grip": Vector3(0.0, -0.3, -1.0),
		"spin": -1.4, "rise": 1.45, "sheet": 1.0, "arm_r": 1.08},
	"reap": {"waist": Vector3(1.1, 1.9, 0.2), "waist_r": 1.4, "foot_r": 4.3, "chest": Vector3(2.2, 3.55, 0.45), "chest_r": 2.15, "bow": 0.4, "tilt": -0.3, "twist": -0.15, "turn": -1.5, "head": Vector3(0.3, 1.75, 1.3), "look": 1.25, "nod": 0.05,
		"a": Vector3(5.9, -2.2, 1.0), "a_pole": Vector3(0.2, 0.7, -0.8), "b": Vector3(-6.0, -0.4, -1.2), "b_pole": Vector3(-0.2, 0.7, 0.8), "a_curl": 0.15, "a_wide": 0.5, "b_curl": 0.1, "b_wide": 0.5, "a_grip": Vector3(-0.2, -0.3, 1.0), "b_grip": Vector3(0.0, -0.3, -1.0),
		"spin": -4.0, "rise": 0.9, "sheet": 1.0, "arm_r": 1.15, "froth": 0.3},
	"reaped": {"waist": Vector3(-0.3, 1.9, -0.3), "waist_r": 1.4, "foot_r": 4.3, "chest": Vector3(-0.7, 3.9, -0.6), "chest_r": 2.1, "bow": 0.35, "tilt": -0.15, "twist": -0.35, "turn": -4.0, "head": Vector3(0.0, 1.85, 1.3), "look": -0.5, "nod": 0.0,
		"a": Vector3(5.6, -1.9, 0.6), "a_pole": Vector3(0.2, 0.8, -0.6), "b": Vector3(-5.7, -1.0, -0.6), "b_pole": Vector3(-0.2, 0.8, 0.6), "a_curl": 0.25, "a_wide": 0.5, "b_curl": 0.2, "b_wide": 0.5, "a_grip": Vector3(-0.2, -0.3, 1.0), "b_grip": Vector3(0.0, -0.3, -1.0),
		"spin": -2.6, "rise": 0.9, "sheet": 1.0, "arm_r": 1.1},
	# SPENT: low and thin, its skull all but on the rock, its trees lying where they fell
	"spent": {"waist": Vector3(-0.2, 0.95, 0.5), "waist_r": 1.05, "foot_r": 2.6, "chest": Vector3(0.1, 1.75, 1.9), "chest_r": 1.25, "bow": 0.95, "tilt": 0.12, "head": Vector3(0.0, 0.75, 1.7), "nod": 0.45, "look": 0.15, "cock": 0.42,
		"a": Vector3(5.7, -1.2, 1.7), "a_pole": Vector3(0.7, -0.5, -1.0), "a_grip": Vector3(0.0, -1.0, 0.1), "a_curl": 0.35, "a_wide": 0.2, "b": Vector3(-5.8, -1.2, 1.2), "b_pole": Vector3(-0.7, -0.5, -1.0), "b_grip": Vector3(0.0, -1.0, 0.1), "b_curl": 0.35, "b_wide": 0.2,
		"rise": 0.12, "arm_r": 0.5, "spin": 0.35, "sheet": 0.3, "pool": 0.6, "breath": 1.6, "lamp": 0.75},
	# THE THROW: a hand into its own breast; hauled out and back; hurled
	"pluck": {"waist": Vector3(0.0, 2.4, 0.2), "chest": Vector3(0.0, 5.0, 0.5), "bow": 0.4, "twist": 0.25, "head": Vector3(-0.2, 2.0, 1.2), "nod": -0.55, "a": Vector3(1.5, -1.0, 2.15), "a_pole": Vector3(1.0, 0.7, 0.2), "a_grip": Vector3(-0.5, 0.0, -1.0), "a_curl": 0.7, "a_wide": 0.2, "b": Vector3(-4.2, -0.2, 1.6), "froth": 0.2},
	"heave": {"waist": Vector3(-0.3, 2.8, -0.6), "chest": Vector3(-0.4, 6.0, -1.5), "bow": -0.45, "tilt": 0.18, "twist": -1.1, "head": Vector3(0.0, 1.9, 1.1), "nod": 0.2, "look": 0.95, "a": Vector3(3.9, 3.1, -3.0), "a_pole": Vector3(1.0, -0.5, 0.4), "a_grip": Vector3(0.0, 0.7, 1.0), "a_curl": 0.65, "a_wide": 0.1,
		"b": Vector3(-3.2, 0.6, 4.3), "b_curl": -0.2, "b_wide": 0.4, "rise": 1.5, "arm_r": 1.1, "spin": 1.7, "sheet": 1.0},
	"hurl": {"waist": Vector3(0.2, 2.2, 0.8), "chest": Vector3(0.3, 4.9, 2.1), "bow": 0.7, "tilt": -0.12, "twist": 0.75, "head": Vector3(0.0, 1.7, 1.5), "nod": 0.1, "look": -0.6, "a": Vector3(0.6, 2.5, 4.9), "a_pole": Vector3(1.0, 0.6, 0.0), "a_grip": Vector3(0.0, -1.0, 0.4), "a_curl": -0.3, "a_wide": 0.5,
		"b": Vector3(-4.2, -0.5, -2.2), "rise": 0.8, "arm_r": 1.15, "spin": 2.2, "sheet": 1.0},
	"hurled": {"waist": Vector3(0.2, 2.1, 0.9), "chest": Vector3(0.3, 4.4, 2.4), "bow": 0.85, "tilt": -0.15, "twist": 1.0, "head": Vector3(0.0, 1.7, 1.5), "nod": 0.0, "look": -0.8, "a": Vector3(-1.6, -2.6, 4.7), "a_pole": Vector3(1.0, 1.0, 0.0), "a_grip": Vector3(0.0, -1.0, -0.3), "a_curl": 0.2, "a_wide": 0.2,
		"b": Vector3(-4.3, 0.2, -2.0), "rise": 0.8, "sheet": 1.0, "arm_r": 1.05, "spin": 1.6},
	# BOTH TREES AT ONCE
	"over2": {"waist": Vector3(0.0, 2.95, -0.8), "waist_r": 1.0, "chest": Vector3(0.0, 6.1, -1.9), "chest_r": 2.15, "bow": -0.62, "head": Vector3(0.0, 1.9, 1.15), "nod": 0.45,
		"a": Vector3(3.9, 4.4, -2.2), "a_pole": Vector3(1.0, 0.0, 0.5), "a_grip": Vector3(0.0, 0.5, 1.0), "a_curl": -0.45, "a_wide": 0.45, "b": Vector3(-3.9, 4.4, -2.2), "b_pole": Vector3(-1.0, 0.0, 0.5), "b_grip": Vector3(0.0, 0.5, 1.0), "b_curl": -0.45, "b_wide": 0.45,
		"rise": 1.8, "arm_r": 1.15, "spin": 2.4, "sheet": 1.0},
	"mid2": {"waist": Vector3(0.0, 2.5, 0.5), "chest": Vector3(0.0, 5.6, 1.4), "bow": 0.45, "nod": 0.1, "a": Vector3(1.9, 3.4, 4.4), "a_pole": Vector3(1.0, 0.6, 0.0), "a_grip": Vector3(0.0, -0.7, 0.6), "a_wide": 0.4, "b": Vector3(-1.9, 3.4, 4.4), "b_pole": Vector3(-1.0, 0.6, 0.0), "b_grip": Vector3(0.0, -0.7, 0.6), "b_wide": 0.4, "arm_r": 1.15, "spin": 2.4, "sheet": 1.0},
	"down2": {"waist": Vector3(0.0, 2.0, 1.0), "waist_r": 1.35, "foot_r": 4.1, "chest": Vector3(0.0, 3.7, 2.9), "chest_r": 2.1, "bow": 1.0, "head": Vector3(0.0, 1.5, 1.6), "nod": 0.25, "a": Vector3(1.7, -3.05, 4.3), "a_pole": Vector3(1.0, 1.0, 0.0), "a_grip": Vector3(0.0, -1.0, 0.2), "a_curl": 0.35, "a_wide": 0.5, "b": Vector3(-1.7, -3.05, 4.3), "b_pole": Vector3(-1.0, 1.0, 0.0), "b_grip": Vector3(0.0, -1.0, 0.2), "b_curl": 0.35, "b_wide": 0.5,
		"rise": 0.5, "arm_r": 1.2, "spin": 2.6, "sheet": 1.0, "froth": 0.25},
	# SUNK into its own whirl: only the whirl's eye turning
	"under": {"waist": Vector3(0.0, 0.3, 0.0), "waist_r": 1.4, "foot_r": 3.4, "chest": Vector3(0.0, -4.2, 0.0), "chest_r": 0.8, "head": Vector3(0.0, 1.2, 0.6), "a": Vector3(2.2, -1.5, 1.0), "b": Vector3(-2.2, -1.5, 1.0), "rise": 0.0, "arm_r": 0.5, "sheet": 0.0, "spin": 3.0, "breath": 0.0, "froth": 0.3, "lamp": 0.6},
	# NOT YET COME: the hall as it was, its stones, and nothing else
	"none": {"waist": Vector3(0.0, 0.3, 0.0), "chest": Vector3(0.0, -4.2, 0.0), "body": 0.0, "pool": 0.0, "lamp": 0.0, "rise": 0.0, "sheet": 0.0, "arm_r": 0.0, "breath": 0.0, "there": 0.0},
	# A FINGER OF WATER: the runnel that has found the lamp, stood up under it (its entrance)
	"finger": {"waist": Vector3(0.0, 0.7, 0.0), "waist_r": 0.34, "foot_r": 1.5, "chest": Vector3(0.05, 1.35, 0.1), "chest_r": 0.36, "bow": 0.0, "head": Vector3(0.0, 0.8, 0.8), "a": Vector3(1.0, -1.5, 0.5), "b": Vector3(-1.0, -1.5, 0.5),
		"rise": 0.0, "arm_r": 0.0, "sheet": 0.0, "pool": 0.3, "spin": 1.6, "breath": 0.4},
	# STRUCK: reeling
	"reel": {"waist": Vector3(-0.3, 2.5, -0.5), "chest": Vector3(-0.8, 5.2, -1.4), "bow": -0.45, "tilt": 0.3, "twist": -0.35, "head": Vector3(-0.3, 2.0, 0.8), "nod": 0.6, "cock": 0.45, "a": Vector3(4.8, 0.6, 0.4), "a_curl": -0.3, "a_wide": 0.5, "b": Vector3(-4.6, 1.2, 0.4), "b_curl": -0.3, "b_wide": 0.5, "rise": 1.6, "sheet": 1.0, "froth": 0.25},
	# ITS LAST: stretched up, everything in it loose; then nothing holds
	"last": {"waist": Vector3(0.2, 3.1, 0.0), "waist_r": 0.8, "foot_r": 3.0, "chest": Vector3(0.1, 6.7, -0.4), "chest_r": 1.8, "bow": -0.35, "head": Vector3(0.0, 2.0, 1.0), "nod": 0.75, "cock": -0.25, "a": Vector3(4.4, 3.2, 1.0), "a_pole": Vector3(1.0, -0.2, 0.0), "a_grip": Vector3(0.0, 0.3, 1.0), "a_curl": -0.4, "a_wide": 0.6, "b": Vector3(-4.4, 2.9, 1.0), "b_pole": Vector3(-1.0, -0.2, 0.0), "b_grip": Vector3(0.0, 0.3, 1.0), "b_curl": -0.4, "b_wide": 0.6,
		"spin": 0.5, "rise": 1.9, "sheet": 1.0, "froth": 0.35},
	"gone": {"waist": Vector3(0.1, 0.35, 0.0), "waist_r": 1.7, "foot_r": 4.6, "chest": Vector3(0.1, 0.5, 0.1), "chest_r": 0.4, "bow": 0.0, "head": Vector3(0.0, 0.2, 0.0), "spin": 0.1, "rise": 0.0, "arm_r": 0.0, "sheet": 0.0, "pool": 0.7, "body": 0.0, "breath": 0.0, "froth": 0.4},
}
## THE MOVES: [when (s), pose, how it gets there (io eased both ways, in gathering speed, out losing it, lin)]; `hit` when it lands.
const ACTS := {
	"slam": {"long": 3.2, "hit": 1.6, "keys": [[0.0, "stand", "io"], [0.95, "over", "io"], [1.4667, "over_b", "io"], [1.5333, "over_mid", "lin"], [1.6, "down", "lin"], [1.8, "sunk", "out"], [2.3, "sunk", "io"], [3.2, "stand", "io"]]},
	"sweep": {"long": 3.2, "hit": 1.3, "keys": [[0.0, "stand", "io"], [0.95, "coil", "io"], [1.1667, "coil", "io"], [1.3, "reap", "lin"], [2.1, "reaped", "out"], [3.2, "round", "io"]]},
	"throw": {"long": 2.9, "hit": 1.6333, "keys": [[0.0, "stand", "io"], [0.5, "pluck", "io"], [0.72, "pluck", "io"], [1.2, "heave", "io"], [1.5333, "heave", "io"], [1.6333, "hurl", "lin"], [1.8, "hurled", "out"], [2.1, "hurled", "io"], [2.9, "stand", "io"]]},
	"hurt": {"long": 0.95, "hit": 0.0, "keys": [[0.0, "stand", "io"], [0.09, "reel", "out"], [0.3, "reel", "io"], [0.95, "stand", "io"]]},
	"both": {"long": 3.2, "hit": 1.6, "keys": [[0.0, "stand", "io"], [1.05, "over2", "io"], [1.4667, "over2", "io"], [1.5333, "mid2", "lin"], [1.6, "down2", "lin"], [2.3, "down2", "io"], [3.2, "stand", "io"]]},
	"up": {"long": 1.3, "hit": 0.35, "keys": [[0.0, "under", "io"], [0.35, "last", "out"], [0.6, "last", "io"], [1.3, "stand", "io"]]},
	"come": {"long": 9.0, "hit": 0.0, "keys": [[0.0, "none", "io"], [1.3, "none", "io"], [2.6, "under", "io"], [9.0, "under", "io"]]},
	# (its entrance: boss_cines/flood.gd has the times)
	"lamp": {"long": 9.4, "hit": 7.0, "keys": [[0.0, "none", "io"], [4.1, "none", "io"], [4.8, "none", "io"], [6.3, "finger", "io"], [6.62, "finger", "io"], [6.95, "last", "out"], [7.6, "last", "io"], [8.6, "stand", "io"], [9.4, "stand", "io"]]},
	# SPENT NO MORE: struck down to its mark it rears up at once
	"rear": {"long": 1.55, "hit": 0.16, "keys": [[0.0, "spent", "io"], [0.16, "last", "out"], [0.7, "last", "io"], [1.55, "stand", "io"]]},
	"sink": {"long": 0.75, "hit": 0.0, "keys": [[0.0, "stand", "io"], [0.2, "reel", "out"], [0.75, "under", "in"]]},
	"pour": {"long": 99.0, "hit": 0.0, "keys": [[0.0, "stand", "io"], [1.2, "drawn", "io"], [2.0, "drawn", "io"], [2.45, "fallen", "in"], [99.0, "fallen", "lin"]]},
	"spent": {"long": 5.6, "hit": 0.0, "keys": [[0.0, "fallen", "io"], [1.15, "spent", "io"], [4.5, "spent", "io"], [5.6, "stand", "io"]]},
	"death": {"long": 12.0, "hit": 0.0, "keys": [[0.0, "stand", "io"], [0.12, "reel", "out"], [0.9, "last", "io"], [1.5, "last", "io"], [2.15, "gone", "in"], [12.0, "gone", "io"]]},
}

var canyon = null
var act := ""
var t := 0.0
var yaw := 0.0
## (a pose held, for its pictures; "" while it lives)
var held := ""
## (it turns itself to face him, slowly, between its moves and as it winds up)
var tracks := false
## WHERE IT STANDS in the hall (its room); how much quicker its whirl goes, how bright its lamp (flood_fight.gd)
var base := Vector3.ZERO
var quick := 1.0
var bright := 1.0
## what the fight has on the floor: where a blow will land (x, z, how wide, how near), the small whirls (x, z, how strong)
var marks: Array = []
var eddies: Array = []
## the fight it is in, told of every blow as it lands; null: a film, or a picture
var foe = null
## (a move stopped at a moment of it, for its pictures: < 0 never)
var stop := -1.0
var P := {}
var bones := {}
var _mesh := {}
var _floor: Polygon2D
var _wrack: Array = []
var _past: ImageTexture
var _hist: Array = []
var _spin := 0.0
var _turn := 0.0
var _run := 0.0
var _drag := Vector3.ZERO
## how far its water is from the bones it hangs on (it comes late, runs past them, and swings back): [where, how fast] for each
var _late := {}
var _head_was := Vector3.INF
var _done_hit := false
var _wound := Vector4.ZERO
var _flash := 0.0
var _blow := Vector3.ZERO
var _from := {}
var _fro := 1.0
## THE FLOOD: where its front is (x), how high and how long it runs; THE STONES that stand in the hall (where, how thick, how it is turned)
var flood := {"on": false, "x": -14.0, "h": 0.0, "long": 7.0}
var stones: Array = [{"at": Vector2(-5.0, -1.7), "r": 0.95, "a": 0.0, "up": true}, {"at": Vector2(-2.7, 3.7), "r": 1.05, "a": 0.4, "up": true}, {"at": Vector2(3.9, 4.1), "r": 0.95, "a": 2.4, "up": true}, {"at": Vector2(2.7, -4.7), "r": 1.05, "a": 1.9, "up": true}]
var film := 0.0
## (the finger of water the floor keeps: its second phase)
var film_rest := 0.0
var dry := 0.0
var _shot := {}
## (where a throw is meant: marked before it is let go)
var aim := Vector3.INF


# ------------------------------------------------------------------------------------------------------------------ the scene, made once

func _init() -> void:
	_rng.seed = 7
	# (after the entrance's stage and the hero, so that its camera has the last word)
	process_priority = 10
	P = STAND.duplicate()


func set_up(D, h) -> void:
	canyon = D
	canyon.stormer = self
	hero = h
	position = Iso.to_screen(D.land["hall"]["x"], D.land["hall"]["y"]).round()
	home = Vector2(D.land["hall"]["x"], D.land["hall"]["y"])
	make_scene(SIZE, FOOT, D.stands, ramps_of(W.RAMPS), load(DIR + "grain.png"))
	var data: Dictionary = JSON.parse_string(Packed.text(DIR + "solids.json"))
	for k in data["parts"]:
		_mesh[k] = _solid(data["parts"][k])
	# (first what is solid, and the far wall of its body; then its water over them)
	for k in ["tree_a:tree", "tree_b:tree", "bough_a:bough", "bough_b:bough", "skull:skull", "wheel:wheel", "lamp:lamp", "rail:rail", "log1:log", "log2:log", "log3:log", "wagon:wagon", "rock:rock", "rock2:rock", "bone1:bone", "bone2:bone", "barrel:barrel", "stone_0:stone1", "stone_1:stone2", "stone_2:stone1", "stone_3:stone2"]:
		var two: PackedStringArray = k.split(":")
		_add(two[0], _mesh[two[1]], SOLID, 0)
	_add("inside", _tube_mesh(72, 48), W.tube(true), 0)
	_add("trunk", _tube_mesh(110, 84), W.tube(false), 2)
	_add("sleeve_a", _tube_mesh(36, 40), W.tube(false), 1)
	_add("sleeve_b", _tube_mesh(36, 40), W.tube(false), 1)
	_add("crown", _crown_mesh(), W.CROWN, 1)
	_add("sheet_a", _grid(26, 44), W.SHEET, 3)
	_add("sheet_b", _grid(26, 44), W.SHEET, 3)
	_add("flood", _grid(150, 150), W.FLOOD, 1)
	_wrack = Wrack.make(_view, _mat)
	_lanes = _lanes_of(load(DIR + "floor.png").get_image())
	for k in [["eye_a", 0.0, 0.46], ["eye_b", 0.0, 0.46], ["fire", 1.0, 0.62]]:
		var q := QuadMesh.new()
		q.size = Vector2(k[2] * 0.72, k[2])
		q.center_offset = Vector3(0, 0.1, 0)
		_add(k[0], q, FIRE, 0)
		_part[k[0]].material_override.set_shader_parameter("kind", k[1])
		_part[k[0]].material_override.set_shader_parameter("seed", _rng.randf() * 9.0)
	var tr: ShaderMaterial = _part["trunk"].material_override
	for m in [tr, _part["inside"].material_override]:
		m.set_shader_parameter("whirl", 1.0)
		m.set_shader_parameter("wraps", 3.0)
		m.set_shader_parameter("tall", 8.0)
		m.set_shader_parameter("rough", 0.34)
		m.set_shader_parameter("twist", 0.42)
	_part["inside"].material_override.set_shader_parameter("within", 0.74)
	for s in ["a", "b"]:
		var m: ShaderMaterial = _part["sleeve_" + s].material_override
		m.set_shader_parameter("wraps", 2.0)
		m.set_shader_parameter("tall", 5.0)
		m.set_shader_parameter("rough", 0.5)
		m.set_shader_parameter("twist", 0.12)
		m.set_shader_parameter("solid", 0.72)
		m.set_shader_parameter("thin", 0.45)
		_part["sheet_" + s].material_override.set_shader_parameter("side", 0.0 if s == "a" else 1.0)
	_past = ImageTexture.create_from_image(Image.create_empty(20, PAST, false, Image.FORMAT_RGBAF))
	for s in ["a", "b"]:
		_part["sheet_" + s].material_override.set_shader_parameter("past", _past)
	make_drops(DROPS_MOST, 4)
	_floor = Polygon2D.new()
	var r := Rect2(-22.5 * TILE, -10.0 * DOWN, 38.0 * TILE, 20.0 * DOWN)
	_floor.polygon = PackedVector2Array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	_floor.position = position
	var fm := ShaderMaterial.new()
	fm.shader = Shader.new()
	fm.shader.code = W.FLOOR
	fm.set_shader_parameter("ramps", _ramps)
	fm.set_shader_parameter("grain", _grain)
	_floor.material = fm
	for m in _mats + [fm]:
		m.set_shader_parameter("ground", load(DIR + "floor.png"))
		m.set_shader_parameter("lanes", _lanes)
	D.flats.add_child(_floor)
	_halo = Polygon2D.new()
	_halo.polygon = PackedVector2Array([Vector2(-84, -68), Vector2(84, -68), Vector2(84, 68), Vector2(-84, 68)])
	var hm := ShaderMaterial.new()
	var hs := Shader.new()
	hs.code = HALO
	hm.shader = hs
	_halo.material = hm
	_halo.visible = false
	_halo.z_index = 2
	add_child(_halo)
	for k in ["log1", "log2", "log3", "wagon", "rock", "rock2", "bone1", "bone2", "barrel", "flood"]:
		_part[k].visible = false
	fx = D.get_parent().get_parent().get("fx")
	sfx = h.sfx
	_solve(0.0)


## At each half tile from the way in to the cleft: the middle of the floor there, and half its width (floor.png read across).
var _lanes: ImageTexture
var _lane: Array = []


func _lanes_of(im: Image) -> ImageTexture:
	if im.is_compressed():
		im.decompress()
	var o := Image.create_empty(80, 1, false, Image.FORMAT_RGH)
	for i in 80:
		var lo := 99.0
		var hi := -99.0
		for j in 200:
			if im.get_pixel(i * 5 + 2, j).r > 0.51:
				lo = minf(lo, j / 10.0 - 10.0)
				hi = maxf(hi, j / 10.0 - 9.9)
		_lane.append(Vector2((lo + hi) / 2.0, (hi - lo) / 2.0) if hi > lo else Vector2(0, 0.1))
		o.set_pixel(i, 0, Color(_lane[i].x, _lane[i].y, 0))
	return ImageTexture.create_from_image(o)


func lane_at(x: float) -> Vector2:
	var f := clampf((x + 24.0) * 2.0 - 0.5, 0.0, 78.99)
	return (_lane[int(f)] as Vector2).lerp(_lane[int(f) + 1], f - int(f))


## Borne along at x: a place `z` across the hall's middle, drawn in as the floor narrows.
func borne(x: float, z: float) -> float:
	var l := lane_at(x)
	var k := 1.0 - smoothstep(3.6, 6.6, l.y)
	return lerpf(z, l.x + z / 8.2 * l.y, k)


func _exit_tree() -> void:
	super()
	if _floor != null and is_instance_valid(_floor):
		_floor.queue_free()


func _tube_mesh(nu: int, nv: int) -> ArrayMesh:
	return _grid(nu, nv)


func _crown_mesh() -> ArrayMesh:
	var a := ArrayMesh.new()
	for n in 9:
		_grid(12, 14, Vector2(n, 0), a)
	return a


# ------------------------------------------------------------------------------------------------------------------------ the moves

func play(name: String) -> void:
	_from = P.duplicate()
	_from["turn"] = wrapf(P["turn"], -PI, PI)
	_fro = 0.0
	act = name
	t = 0.0
	held = ""
	_done_hit = false
	_shot = {}


## Struck by him at `at` (a place in its own room): it splashes apart there and closes again.
func hit_at(at: Vector3, big := false) -> void:
	_wound = Vector4(at.x, at.y, at.z, 1.35 if big else 1.0)
	_flash = 1.0
	_blow = at
	var c := base + Vector3(0, at.y, 0)
	var out := (at - c).normalized()
	for i in 90 if big else 60:
		var v := out * _rng.randf_range(2.0, 8.5) + Vector3(_rng.randfn() * 2.6, _rng.randf_range(0.5, 6.0), _rng.randfn() * 2.6)
		drop(at + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.4, v, _rng.randf_range(0.6, 1.4), _rng.randf_range(0.05, 0.16))


static func _pose(name: String) -> Dictionary:
	var d := STAND.duplicate()
	d.merge(POSES[name], true)
	return d


static func _ease(k: float, how: String) -> float:
	match how:
		"io":
			return k * k * (3.0 - 2.0 * k)
		"in":
			return k * k
		"out":
			return 1.0 - (1.0 - k) * (1.0 - k)
	return k


## Between two poses: its hands go round their shoulders, never straight through it.
static func between(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	if k <= 0.0:
		return a
	if k >= 1.0:
		return b
	var o := {}
	for q in a:
		if q == "a" or q == "b":
			var s := Vector3(1.75 if q == "a" else -1.75, 0.45, 0.0)
			var u: Vector3 = a[q] - s
			var v: Vector3 = b[q] - s
			var d := u.normalized().dot(v.normalized())
			if d > -0.98 and d < 0.9999:
				o[q] = s + u.normalized().slerp(v.normalized(), k) * lerpf(u.length(), v.length(), k)
			else:
				o[q] = a[q].lerp(b[q], k)
		else:
			o[q] = lerp(a[q], b[q], k)
	return o


static func pose_at(name: String, at: float) -> Dictionary:
	var keys: Array = ACTS[name]["keys"]
	var i := 0
	while i < keys.size() - 2 and at >= keys[i + 1][0]:
		i += 1
	var k := clampf((at - keys[i][0]) / maxf(keys[i + 1][0] - keys[i][0], 0.0001), 0.0, 1.0)
	return between(_pose(keys[i][1]), _pose(keys[i + 1][1]), _ease(k, keys[i + 1][2]))


func _process(dt: float) -> void:
	if _view == null:
		return
	if stop >= 0.0 and act != "" and t >= stop:
		return
	now += dt
	if tracks and hero != null and act != "death" and act != "pour" and act != "lamp" and (act == "" or t < float(ACTS[act]["hit"]) - 0.35):
		var to := room(hero.world) - base
		yaw += clampf(wrapf(atan2(to.x, to.z) - yaw, -PI, PI), -1.1 * dt, 1.1 * dt)
	if held != "":
		P = _pose(held)
	elif act == "":
		P = _pose("stand")
	else:
		t += dt
		P = pose_at(act, t)
		_fro = minf(1.0, _fro + dt / 0.25)
		if _fro < 1.0 and act != "hurt":
			P = between(_from, P, _ease(_fro, "io"))
		elif act == "hurt" and _fro < 1.0:
			P = between(_from, P, minf(1.0, _fro * 3.0))
		_solve(dt)
		_moment(dt)
		if act == "lamp":
			_lamp_scene(dt)
		if act != "" and t >= ACTS[act]["long"]:
			var was := act
			act = ""
			if was == "death":
				act = "death"
	if act == "" or held != "":
		_solve(dt)
	for m in marks.duplicate():
		m["t"] += dt
		if m["t"] > m["of"] + 0.08:
			marks.erase(m)
	for e in eddies.duplicate():
		e["t"] += dt
		e["left"] -= dt
		if e["left"] <= 0.0:
			eddies.erase(e)
	_pour_on(dt)
	_reach_on(dt)
	_storm(dt)
	_look(dt)
	_shard_fly(dt)
	if not _loose.is_empty():
		_fall(dt)
		_give(dt)
	if ring.w > 0.0:
		ring.z = lerpf(ring.z, _ring_to, minf(1.0, dt * 7.0))
		ring.w = maxf(0.0, ring.w - dt * 1.7)


func turned() -> float:
	return yaw + float(P["turn"])


## Its own way (x its side, z the way it faces) laid into the room.
func _out(v: Vector3, y: float) -> Vector3:
	return Vector3(v.x * cos(y) + v.z * sin(y), v.y, -v.x * sin(y) + v.z * cos(y))


## WHERE EVERYTHING IS, from the pose: the trunk's line, the arms' true joints (their lengths never change), what hangs in it.
static func skeleton(p: Dictionary, y0: float, now_: float, base := Vector3.ZERO) -> Dictionary:
	var br: float = p["breath"]
	var y: float = y0 + p["turn"] + 0.06 * sin(now_ * 0.9) * br
	var side := Vector3(cos(y), 0, -sin(y))
	var fore := Vector3(sin(y), 0, cos(y))
	var put := func(v: Vector3) -> Vector3: return side * v.x + Vector3(0, v.y, 0) + fore * v.z
	var sway := Vector3(0.24 * sin(now_ * 1.15), 0.16 * sin(now_ * 2.1), 0.17 * cos(now_ * 1.15)) * br
	var chest: Vector3 = base + put.call(p["chest"] + sway)
	var waist: Vector3 = base + put.call(p["waist"] + Vector3(-0.13 * sin(now_ * 1.15 + 0.6), 0, 0.1 * cos(now_ * 1.3)) * br)
	var tw: float = p["twist"] + 0.07 * sin(now_ * 1.15 + 1.0) * br
	var cb := Basis(Vector3.UP, y + tw) * Basis(Vector3.RIGHT, p["bow"] + 0.04 * sin(now_ * 2.1) * br) * Basis(Vector3.BACK, p["tilt"])
	var o := {"side": side, "fore": fore, "chest": chest, "waist": waist, "chest_b": cb, "yaw": y}
	for s in ["a", "b"]:
		var sg := 1.0 if s == "a" else -1.0
		var sh: Vector3 = chest + cb * Vector3(1.75 * sg, 0.45, 0.0)
		var hw: Vector3 = p[s] + Vector3(0.18 * sin(now_ * 1.3 + sg), 0.24 * sin(now_ * 1.7 + sg * 1.4), 0.2 * cos(now_ * 1.1 + sg)) * br
		var hand: Vector3 = chest + put.call(hw)
		var ua := 2.5
		var fa := 3.7
		var d := hand - sh
		var l := clampf(d.length(), 1.35, ua + fa - 0.05)
		d = d.normalized()
		hand = sh + d * l
		var pole: Vector3 = put.call(p[s + "_pole"])
		pole = (pole - d * pole.dot(d)).normalized()
		var c := (ua * ua + l * l - fa * fa) / (2.0 * l)
		var elbow: Vector3 = sh + d * c + pole * sqrt(maxf(ua * ua - c * c, 0.0))
		var way := (hand - elbow).normalized()
		var grip: Vector3 = put.call(p[s + "_grip"])
		grip = (grip - way * grip.dot(way)).normalized()
		o[s] = {"shoulder": sh, "elbow": elbow, "hand": hand, "way": way, "grip": grip}
	var hd: Vector3 = chest + cb * p["head"]
	var hb := Basis(Vector3.UP, y + tw * 0.4 + p["look"] + 0.09 * sin(now_ * 0.7) * br) * Basis(Vector3.RIGHT, -float(p["nod"]) + p["bow"] * 0.35 + 0.05 * sin(now_ * 1.6) * br) * Basis(Vector3.BACK, p["cock"] + 0.06 * sin(now_ * 1.15) * br)
	o["head"] = hd
	o["head_b"] = hb
	return o


func _solve(dt: float) -> void:
	var b := skeleton(P, yaw, now, base)
	bones = b
	_flash = maxf(0.0, _flash - dt * 7.0)
	_wound.w = maxf(0.0, _wound.w - dt * (1.6 if _wound.w < 0.9 else 3.0))
	_spin = fposmod(_spin + dt * P["spin"] * quick * 0.42, 64.0)
	_run = fposmod(_run + dt * (0.33 + 0.12 * absf(P["spin"])), 64.0)
	_turn = fposmod(_turn + dt * P["spin"] * quick * 0.5, 64.0)
	var body: float = P["body"]
	var ride: float = P["ride"]
	# (what rides in the flood: its skull and its lamp in the middle, half sunk, its trees hauled along behind)
	var fx_: float = flood["x"]
	if not series.is_empty() and int(series["i"]) == int(series["n"]) - 1:
		fx_ = minf(fx_, 5.5) if series["run"] else -40.0
	elif series.is_empty() and ride > 0.0:
		fx_ = 5.5
	var fh: float = flood["h"]
	# (going over, it goes down into its own whirl first, everything in it; it comes again in the flood)
	var under := act == "pour" and ride < 0.999
	var skull := Transform3D((b["head_b"] as Basis), b["head"])
	var arms := {}
	for s in ["a", "b"]:
		var A: Dictionary = b[s]
		var x: Vector3 = (A["way"] as Vector3).cross(A["grip"])
		arms[s] = [Transform3D(Basis(x, A["way"], A["grip"]), A["elbow"]), null]
		var up: Vector3 = (A["elbow"] - A["shoulder"]).normalized()
		var ux := up.cross(A["grip"]).normalized()
		arms[s][1] = Transform3D(Basis(ux, up, ux.cross(up)), A["shoulder"])
	if ride > 0.0:
		var bob := 0.16 * sin(now * 3.1)
		skull = skull.interpolate_with(Transform3D((Basis(Vector3.UP, 0.3 + 0.14 * sin(now * 1.7)) * Basis(Vector3.RIGHT, -0.28 + 0.13 * sin(now * 2.6)) * Basis(Vector3.BACK, 0.17 * sin(now * 2.1))).scaled(Vector3.ONE * 1.12), Vector3(fx_ - 1.7, 1.15 * fh + bob + 0.55, borne(fx_ - 1.7, 0.5)) if not under else base + Vector3(-1.0, -4.5, -2.0)), ride)
		for s in ["a", "b"]:
			var sg := 1.0 if s == "a" else -1.0
			var y := Vector3(0.93, 0.2 + 0.1 * sin(now * 2.4 + sg), 0.24 * sg).normalized()
			var z := (Vector3(0.3, -1, 0.0) - y * Vector3(0.3, -1, 0.0).dot(y)).normalized()
			arms[s][0] = (arms[s][0] as Transform3D).interpolate_with(Transform3D(Basis(y.cross(z), y, z), Vector3(0, 0.42 * fh + 0.12 * sin(now * 2.9 + sg * 2.0), 0) + Vector3(1, 0, 1) * _round(Vector3(fx_ - 6.4, 0, borne(fx_ - 6.4, 0.6 + 2.3 * sg)), 1.0) if not under else base + Vector3(-1.0 + sg, -5.5, -2.0)), ride)
			arms[s][1].origin.y -= 6.0 * ride
	if not _reach.is_empty():
		arms["a"][0] = _reach_at(_reach["t"], _reach["at"], _reach["side"])
	bones["skull"] = skull
	bones["trees"] = [arms["a"][0], arms["b"][0]]
	var free := not _loose.is_empty()
	if not free:
		_part["skull"].transform = skull
		for s in ["a", "b"]:
			_part["tree_" + s].transform = arms[s][0]
			_part["bough_" + s].transform = arms[s][1]
			_part["bough_" + s].visible = ride < 0.98
	for s in ["a", "b"]:
		var m: ShaderMaterial = _part["tree_" + s].material_override
		m.set_shader_parameter("grip", P[s + "_curl"] + 0.07 * sin(now * 1.9 + (0.0 if s == "a" else 2.0)) * P["breath"])
		m.set_shader_parameter("spread", P[s + "_wide"])
	# THE WHEEL jammed in its far shoulder, turning slowly in the current; THE LAMP deep in its breast, swaying, half turned away
	var cb: Basis = b["chest_b"]
	var chest: Vector3 = b["chest"]
	var cr: float = P["chest_r"] / 2.0
	var lamp_at: Vector3 = chest.lerp(b["waist"], 0.42) + cb * Vector3(0.28, 0.0, 0.35 * cr) + Vector3(0.14 * sin(now * 1.3), 0.12 * sin(now * 1.9), 0.0)
	if ride > 0.0:
		lamp_at = lamp_at.lerp(Vector3(fx_ - 4.9, 0.95 * fh + 0.45 + 0.1 * sin(now * 3.3), borne(fx_ - 4.9, 1.5)) if not under else base + Vector3(-0.5, -4.0, -1.5), ride)
	if alone > 0.0:
		lamp_at = lamp_at.lerp(_lone, alone)
	if not free:
		_part["wheel"].transform = Transform3D(cb * Basis(Vector3.UP, -0.75) * Basis(Vector3.RIGHT, -0.3) * Basis(Vector3.BACK, now * 0.35 * signf(P["spin"])), chest + cb * Vector3(-1.75 * cr, 0.1, 1.15 * cr))
		_part["wheel"].visible = body > 0.3
		_part["rail"].transform = Transform3D(cb * Basis(Vector3.BACK, -1.05 + 0.08 * sin(now)) * Basis(Vector3.RIGHT, 0.45), chest + cb * Vector3(1.0 * cr, 0.15, 1.4 * cr))
		_part["rail"].visible = body > 0.3
		# (alone on the rock it stands straight)
		var sw := 1.0 - alone * (1.0 - clampf(_lone.y - 0.56, 0.0, 1.0) * 0.5)
		_part["lamp"].transform = Transform3D(Basis(Vector3.UP, 0.5 + (0.2 + 0.5 * sin(now * 0.6)) * sw) * Basis(Vector3.BACK, (0.42 + 0.22 * sin(now * 1.45)) * sw) * Basis(Vector3.RIGHT, (-0.25 + 0.15 * sin(now * 1.1)) * sw), lamp_at - Vector3(0, 0.55, 0))
	var lt: Transform3D = _part["lamp"].transform
	var fire_at := lt * Vector3(0, 0.32, 0)
	_part["fire"].transform = Transform3D(Basis(), fire_at)
	_part["fire"].material_override.set_shader_parameter("k", maxf(P["lamp"], alone) * _burn)
	_part["fire"].visible = _burn > 0.02
	# (what is out of the hall, or under its floor, is not drawn: leaving, it is borne down under the rock)
	if not free:
		if ride > 0.0:
			for k in ["skull", "tree_a", "tree_b", "lamp"]:
				if k != "tree_a" or _reach.is_empty():
					(_part[k] as Node3D).position.y -= 1.3 * maxf(0.0, (_part[k] as Node3D).position.x - (11.0 if k.begins_with("tree") else 14.0))
		for k in ["skull", "tree_a", "tree_b", "lamp"]:
			_part[k].visible = (_part[k] as Node3D).position.x < 16.0 and (_part[k] as Node3D).position.x > -20.0 and (_part[k] as Node3D).position.y > -2.6 and P["there"] > 0.5
		if alone > 0.0:
			for k in ["skull", "tree_a", "tree_b", "bough_a", "bough_b", "wheel", "rail"]:
				_part[k].visible = _part[k].visible and act == "lamp" and t > 6.6
			_part["lamp"].visible = true
	else:
		for k in ["skull", "tree_a", "tree_b", "lamp"]:
			_part[k].visible = true
	_part["fire"].visible = _burn > 0.02 and _part["lamp"].visible and fire_at.y > 0.0
	var st: Transform3D = _part["skull"].transform
	for e in ["eye_a", "eye_b"]:
		var sg := 1.0 if e == "eye_a" else -1.0
		_part[e].transform = Transform3D(Basis(), st * Vector3(0.6 * sg, -0.14, 0.36))
		var seen := smoothstep(-0.12, 0.22, (st.basis * Vector3(0.55 * sg, 0.0, 0.83)).dot(Vector3(0, 0.5, 0.866)))
		_part[e].material_override.set_shader_parameter("k", seen * _alive)
		_part[e].visible = seen * _alive > 0.05 and _part["skull"].visible and _part[e].position.y > 0.0
	_water(b, body, dt)
	_sheets(dt)
	_spray(dt)
	var L := Vector4(fire_at.x, fire_at.y, fire_at.z, maxf(P["lamp"], alone * 0.8) * bright * _burn * (0.92 + 0.08 * sin(now * 13.0)))
	for m in _mats:
		m.set_shader_parameter("now", now)
		m.set_shader_parameter("lamp", L)
		m.set_shader_parameter("bolt", canyon.bolt if canyon != null else 0.0)
		m.set_shader_parameter("flash", _flash)
		m.set_shader_parameter("blow", _blow)
	_wave_parts()
	_lay_in(L)


var _burn := 1.0
var _alive := 1.0
var _drained := 0.0
var _halo: Polygon2D


## Where the water of a place is, that place being at `at` now: on a spring, so that it starts late, overshoots and settles.
func _slow(k: String, at: Vector3, dt: float, stiff: float, most: float) -> Vector3:
	if not _late.has(k) or float(P["body"]) < 0.15:
		_late[k] = [at, Vector3.ZERO]
	var l: Array = _late[k]
	var left := minf(dt, 0.1)
	while left > 0.0:
		var h := minf(left, 1.0 / 120.0)
		left -= h
		l[1] += ((at - l[0]) * stiff - l[1] * 0.5 * sqrt(stiff)) * h
		l[0] += l[1] * h
	var off: Vector3 = (l[0] - at).limit_length(most)
	l[0] = at + off
	return l[0]


func _water(b: Dictionary, body: float, dt: float) -> void:
	var chest: Vector3 = _slow("chest", b["chest"], dt, 210.0, 0.75)
	var waist: Vector3 = _slow("waist", b["waist"], dt, 75.0, 1.1)
	var cb: Basis = b["chest_b"]
	var fr: float = P["foot_r"]
	var wr: float = P["waist_r"]
	var cr: float = P["chest_r"]
	var foot := base
	var neck: Vector3 = chest + cb * Vector3(0, 1.35, 0.1)
	var top: Vector3 = (b["head"] as Vector3) + (b["head_b"] as Basis) * Vector3(0, 0.35, -0.75)
	var cp := PackedVector4Array()
	var add := func(v: Vector3, r: float) -> void: cp.append(Vector4(v.x, v.y, v.z, r * body))
	add.call(foot, fr)
	var up_ := waist - base
	add.call(base + up_ * Vector3(0.05, 0.12, 0.05), lerpf(wr, fr, 0.56))
	add.call(base + up_ * Vector3(0.25, 0.36, 0.25), lerpf(wr, fr, 0.2))
	add.call(waist, wr)
	add.call(waist.lerp(chest, 0.5) + cb * Vector3(0, 0, -0.1), lerpf(wr, cr, 0.45))
	add.call(chest, cr)
	add.call(neck, cr * 0.72)
	add.call(neck.lerp(top, 0.7), cr * 0.42)
	add.call(top + (cb * Vector3(0, 0.55, -0.1)), 0.0)
	cp.append(cp[8])
	var right := cb * Vector3.RIGHT
	for k in ["trunk", "inside"]:
		var m: ShaderMaterial = _part[k].material_override
		m.set_shader_parameter("cp", cp)
		m.set_shader_parameter("ref", (b["fore"] as Vector3))
		m.set_shader_parameter("broad", Vector4(right.x, right.y, right.z, 0.42))
		m.set_shader_parameter("spin", _spin)
		m.set_shader_parameter("run", _run * 0.35)
		m.set_shader_parameter("froth", P["froth"])
		m.set_shader_parameter("wound", _wound)
		_part[k].visible = body > 0.12
	for s in ["a", "b"]:
		var A: Dictionary = b[s]
		var sh: Vector3 = _slow("sh" + s, A["shoulder"], dt, 260.0, 0.45)
		var el: Vector3 = _slow("el" + s, A["elbow"], dt, 170.0, 0.6)
		var ha: Vector3 = _slow("ha" + s, A["hand"], dt, 230.0, 0.35)
		var r: float = P["arm_r"] * body
		var q := PackedVector4Array()
		var root := chest.lerp(sh, 0.45)
		for e in [[root, 0.55], [root.lerp(sh, 0.6), 1.0], [sh, 1.12], [sh.lerp(el, 0.45), 0.92], [sh.lerp(el, 0.85), 0.82], [el.lerp(ha, 0.1), 0.78], [el.lerp(ha, 0.35), 0.56], [el.lerp(ha, 0.6), 0.34], [el.lerp(ha, 0.78), 0.0]]:
			q.append(Vector4(e[0].x, e[0].y, e[0].z, e[1] * r))
		q.append(q[8])
		var m: ShaderMaterial = _part["sleeve_" + s].material_override
		m.set_shader_parameter("cp", q)
		m.set_shader_parameter("ref", ((A["way"] as Vector3).cross(sh - el)).normalized() if (A["way"] as Vector3).cross(sh - el).length() > 0.05 else Vector3(0.1, 0.2, 1.0).normalized())
		m.set_shader_parameter("run", _run * 1.6)
		m.set_shader_parameter("froth", 0.22 + P["froth"])
		m.set_shader_parameter("wound", _wound)
		_part["sleeve_" + s].visible = r > 0.2
	var c: ShaderMaterial = _part["crown"].material_override
	var hb: Basis = cb.slerp(b["head_b"], 0.35)
	c.set_shader_parameter("root", neck.lerp(top, 0.55))
	c.set_shader_parameter("rx", hb.x)
	c.set_shader_parameter("ru", hb.y)
	c.set_shader_parameter("rf", hb.z)
	c.set_shader_parameter("rise", P["rise"] * body)
	c.set_shader_parameter("drag", _drag)
	_part["crown"].visible = P["rise"] * body > 0.05


## Where the arms have been: what falls off them now left them there.
func _sheets(dt: float) -> void:
	var row := []
	for s in ["a", "b"]:
		var A: Dictionary = bones[s]
		for e in [A["shoulder"], A["shoulder"].lerp(A["elbow"], 0.55), A["elbow"], A["elbow"].lerp(A["hand"], 0.5), A["hand"]]:
			row.append(e)
	var v := []
	for i in 10:
		v.append((row[i] - _hist[0]["p"][i]) / dt if dt > 0.0 and not _hist.is_empty() else Vector3.ZERO)
	# (in a blow the arms cross half the hall between two pictures: where they were between is asked of the move itself)
	var far := 0.0
	for i in 10:
		far = maxf(far, (v[i] as Vector3).length() * dt)
	if far > 0.8 and act != "" and held == "" and t > dt and _fro >= 1.0:
		for q in 3:
			var back := dt * (3 - q) / 4.0
			var b := skeleton(pose_at(act, t - back), yaw, now - back, base)
			var mid := []
			for s in ["a", "b"]:
				var A: Dictionary = b[s]
				for e in [A["shoulder"], A["shoulder"].lerp(A["elbow"], 0.55), A["elbow"], A["elbow"].lerp(A["hand"], 0.5), A["hand"]]:
					mid.append(e)
			_hist.push_front({"p": mid, "v": v, "t": now - back})
	_hist.push_front({"p": row, "v": v, "t": now})
	if far <= 0.8 and _hist.size() > 2 and _hist[0]["t"] - _hist[2]["t"] < 0.026:
		_hist.remove_at(1)
	while _hist.size() > PAST:
		_hist.pop_back()
	var f := PackedFloat32Array()
	f.resize(20 * PAST * 4)
	for j in PAST:
		var h: Dictionary = _hist[mini(j, _hist.size() - 1)]
		for i in 10:
			var a := (j * 20 + i + (5 if i >= 5 else 0)) * 4
			var p: Vector3 = h["p"][i]
			var w: Vector3 = h["v"][i]
			f[a] = p.x; f[a + 1] = p.y; f[a + 2] = p.z; f[a + 3] = now - h["t"]
			f[a + 20] = w.x; f[a + 21] = w.y; f[a + 22] = w.z; f[a + 23] = fmod(h["t"], 300.0)
	_past.update(Image.create_from_data(20, PAST, false, Image.FORMAT_RGBAF, f.to_byte_array()))
	for s in ["a", "b"]:
		_part["sheet_" + s].material_override.set_shader_parameter("much", P["sheet"])
		_part["sheet_" + s].visible = P["sheet"] > 0.05 and P["body"] > 0.6


## DROPS off everything that moves: the crown's heads, the hands as they swing, the whirl's rim, the wave's lip.
func _spray(dt: float) -> void:
	if dt <= 0.0:
		return
	var top: Vector3 = bones["head"]
	if _head_was != Vector3.INF:
		_drag = _drag.lerp(((_head_was - top) / dt * 0.22).limit_length(2.6), minf(1.0, dt * 9.0))
	_head_was = top
	var body: float = P["body"]
	for i in _many(46.0 * P["rise"] * body * dt):
		var a := _rng.randf_range(-1.0, 1.0)
		drop(top + (bones["chest_b"] as Basis) * Vector3(a * 2.4, 1.2 + 1.6 * _rng.randf() * P["rise"], -0.9), Vector3(a * 2.2 + _rng.randfn() * 0.5, _rng.randf_range(0.5, 3.2), _rng.randfn()) + _drag, _rng.randf_range(0.7, 1.5), _rng.randf_range(0.04, 0.11))
	for i in _many(70.0 * body * absf(P["spin"]) * dt):
		var a := _rng.randf() * TAU
		var r: float = P["foot_r"] * _rng.randf_range(0.75, 1.0)
		drop(base + Vector3(cos(a) * r, 0.3, sin(a) * r), Vector3(-sin(a) * 2.4 * P["spin"], _rng.randf_range(0.8, 2.6), cos(a) * 2.4 * P["spin"]), _rng.randf_range(0.4, 0.8), _rng.randf_range(0.04, 0.1))
	# (and now and then the whirl's rim slaps the rock and throws a handful up)
	if body > 0.5 and _rng.randf() < 1.9 * absf(P["spin"]) * dt:
		var a := _rng.randf_range(-0.3, PI + 0.3)
		var r: float = P["foot_r"] * 1.02
		for i in 16:
			drop(base + Vector3(cos(a) * r, 0.2, sin(a) * r) + Vector3(_rng.randfn(), 0, _rng.randfn()) * 0.18, Vector3(cos(a) * _rng.randf_range(0.4, 2.6) - sin(a) * 1.8, _rng.randf_range(2.0, 5.2), sin(a) * _rng.randf_range(0.4, 2.6) + cos(a) * 1.8), 1.3, _rng.randf_range(0.05, 0.13))
	if _hist.size() > 1 and body > 0.3:
		for i in [2, 3, 4, 7, 8, 9]:
			var v: Vector3 = _hist[0]["v"][i]
			for n in mini(10, _many((7.0 + 7.0 * v.length()) * P["sheet"] * dt)):
				drop((_hist[0]["p"][i] as Vector3) - v * dt * _rng.randf() + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.35, v * _rng.randf_range(0.15, 0.6) + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.7, _rng.randf_range(0.6, 1.3), _rng.randf_range(0.04, 0.1))
	if flood["h"] > 0.3:
		var k: float = flood["h"] * dt
		for i in _many(260.0 * k):
			# (off its lip, on ahead of it)
			var z := _rng.randf_range(-7.5, 7.5)
			var x: float = flood["x"] - 0.02 * z * z + _rng.randf_range(-1.2, 0.5)
			if absf(borne(x, z) - lane_at(x).x) < lane_at(x).y:
				drop(Vector3(x, _rng.randf_range(0.5, 1.1), borne(x, z)), Vector3(_rng.randf_range(4.0, 10.0), _rng.randf_range(0.8, 4.2), _rng.randfn() * 1.2), _rng.randf_range(0.4, 0.9), _rng.randf_range(0.04, 0.1), 10.0)
		for s in stones:
			# (and up off every stone it strikes)
			if s["up"] and s["at"].x < flood["x"] and s["at"].x > flood["x"] - flood["long"] * 0.8:
				for i in _many(130.0 * k):
					var a := _rng.randf_range(PI * 0.55, PI * 1.45)
					drop(Vector3(s["at"].x + cos(a) * s["r"] * 1.1, _rng.randf_range(0.8, 1.7), s["at"].y + sin(a) * s["r"] * 1.1), Vector3(_rng.randf_range(-1.5, 3.0), _rng.randf_range(1.5, 5.5), sin(a) * _rng.randf_range(0.5, 3.0)), _rng.randf_range(0.5, 1.0), _rng.randf_range(0.04, 0.13), 10.0)


## Dry there, a flood running: in the lee of a stone.
func _dry(p: Vector3) -> bool:
	for s in stones:
		var d: Vector2 = Vector2(p.x, p.z) - s["at"]
		if s["up"] and d.x > -0.2 and d.x < 3.3 and absf(d.y) < s["r"] * 1.32 * (1.0 - smoothstep(0.35, 1.0, maxf(d.x, 0.0) / 4.0)) + 0.25:
			return true
	return false


# --------------------------------------------------------------------------------------------------------------------- the wave

func _wave_parts() -> void:
	for i in 4:
		var s: Dictionary = stones[i]
		if s["up"]:
			var shake := 0.05 * sin(now * 61.0) if i == 0 and not series.is_empty() and int(series["i"]) == 0 and not series["stands"] else 0.0
			_part["stone_%d" % i].transform = Transform3D(Basis(Vector3.BACK, shake), Vector3(s["at"].x, 0, s["at"].y))
		elif s.has("gone") and float(s["gone"]) < 4.0:
			var x: float = maxf(s["at"].x, flood["x"] - 1.6) if flood["h"] > 0.0 else 40.0
			s["gone"] = 9.0 if x > 20.0 else 0.1
			_part["stone_%d" % i].transform = Transform3D(Basis(Vector3.BACK, -(x - s["at"].x) * 0.8), Vector3(x, 0.8, borne(x, s["at"].y - 0.09 * (x - s["at"].x)))) * Transform3D(Basis(), Vector3(0, -1.2, 0))
		else:
			_part["stone_%d" % i].visible = false
	_part["wagon"].visible = false
	var on: bool = flood["h"] > 0.03
	_part["flood"].visible = on
	for n in _wrack:
		n.visible = on
	if on:
		for n in _wrack:
			var w: ShaderMaterial = n.material_override
			w.set_shader_parameter("front", flood["x"])
			w.set_shader_parameter("high", flood["h"])
			w.set_shader_parameter("stone", _stone_list())
		var m: ShaderMaterial = _part["flood"].material_override
		m.set_shader_parameter("front", flood["x"])
		m.set_shader_parameter("high", flood["h"])
		m.set_shader_parameter("long_", flood["long"])
		m.set_shader_parameter("run", flood["x"] * 0.82 + 60.0)
		m.set_shader_parameter("face", (_part["skull"] as Node3D).position)
		m.set_shader_parameter("stone", _stone_list())
	# WHAT IT CARRIES, each turning over as it goes: three logs, the wagon's wheel, a barrel, a bone
	if _loose.is_empty():
		if stones[2].has("log") and not on:
			_part["log1"].visible = true
		for e in [["log1", 1.6, -3.4, 0.0], ["log2", 1.5, 3.6, 2.0], ["log3", 1.7, -3.2, 4.0], ["barrel", 3.3, 2.9, 1.0], ["bone1", 2.7, -4.9, 3.0]]:
			var n: Node3D = _part[e[0]]
			n.visible = on
			if e[0] == "log1" and stones[2].has("log"):
				# (jammed: across the third stone's face, one end on the rock)
				n.visible = true
				n.transform = Transform3D(Basis(Vector3.UP, 0.25) * Basis(Vector3.RIGHT, 1.42), Vector3(stones[2]["at"].x - 1.25, 0.75, stones[2]["at"].y - 0.5))
				continue
			if not on:
				continue
			var w: float = now * 1.6 + e[3]
			# (two trunks ride on what is pushed, across it, heaving)
			var rides: bool = e[0] == "log2" or e[0] == "log3"
			var open := smoothstep(2.6, 6.0, lane_at(flood["x"] - e[1]).y)
			var way := Basis(Vector3.UP, open * (1.05 if e[0] == "log2" else -0.85) + 0.25 * sin(now * 1.1 + e[3])) * Basis(Vector3.BACK, PI / 2.0 + 0.2 * sin(w * 1.7)) if rides else Basis(Vector3.UP, 0.5 * sin(now * 0.6 + e[3])) * Basis(Vector3.BACK, PI / 2.0 + 0.16 * sin(w)) if e[0].begins_with("log") else Basis(Vector3(0.3, 0.4, 0.9).normalized(), w)
			var at := Vector3(flood["x"] - e[1], (1.0 if rides else 0.72) * flood["h"] + 0.14 * sin(w * 1.3), borne(flood["x"] - e[1], e[2]))
			at = _round(at, 1.0)
			n.visible = at.x < 16.0 and at.x > -21.0
			n.transform = Transform3D(way * Basis(Vector3.UP, w * 0.7), at)
		if on:
			# (a wagon's wheel, rolling and leaping before it all)
			var at := _round(Vector3(flood["x"] - 0.55, 1.0 + 0.45 * absf(sin(now * 3.3)), borne(flood["x"] - 0.55, 5.4)), 1.0)
			_part["wheel"].visible = at.x < 16.0 and at.x > -21.0
			_part["wheel"].transform = Transform3D(Basis(Vector3.UP, 0.45 + 0.2 * sin(now * 1.3)) * Basis(Vector3.RIGHT, 0.25 * sin(now * 2.3)) * Basis(Vector3.BACK, -now * 6.0), at)


## A floating thing's place, borne round the stones and their lees, never through them.
func _round(at: Vector3, wide: float) -> Vector3:
	for s in stones:
		var d: Vector2 = Vector2(at.x, at.z) - s["at"]
		var far: float = s["r"] * 1.3 + wide
		if s["up"] and d.x > -3.0 and d.x < 5.0 and absf(d.y) < far:
			var k := smoothstep(-3.0, -1.0, d.x) * (1.0 - smoothstep(2.6, 5.0, d.x))
			at.z = s["at"].y + (1.0 if d.y >= 0.0 else -1.0) * lerpf(absf(d.y), far, k)
	return at


func _stone_list(told := false) -> PackedVector4Array:
	var l := PackedVector4Array()
	for i in 6:
		if i < stones.size():
			l.append(Vector4(stones[i]["at"].x, stones[i]["at"].y, stones[i]["r"], 1.0 if stones[i]["up"] and not (told and i == 0 and not series.is_empty() and int(series["i"]) == 0 and not series["stands"]) else 0.0))
		else:
			l.append(Vector4.ZERO)
	return l


func _lay_in(L: Vector4) -> void:
	_lay.material.set_shader_parameter("edge", _alive * (0.0 if flood["h"] > 0.0 and float(P["ride"]) > 0.5 else 1.0) * (1.0 - alone))
	var fm: ShaderMaterial = _floor.material
	fm.set_shader_parameter("now", fmod(now, 256.0))
	fm.set_shader_parameter("turn", _turn)
	fm.set_shader_parameter("pool", float(P["pool"]) * (1.0 - _drained))
	fm.set_shader_parameter("film", film)
	fm.set_shader_parameter("front", flood["x"] - 4.0 if flood["h"] > 0.03 else 99.0)
	fm.set_shader_parameter("glow", L.w)
	fm.set_shader_parameter("ring", ring)
	fm.set_shader_parameter("mid", Vector2(base.x, base.z))
	fm.set_shader_parameter("stone", _stone_list(true))
	var tell: float = 0.0
	if not series.is_empty() and not series["run"]:
		tell = clampf(1.6 - (float(series["t"]) + LEAD) * (0.55 if int(series["i"]) == 0 else 0.3), 0.0, 1.0)
	elif not series.is_empty() and flood["x"] < 6.0:
		tell = 1.0
	fm.set_shader_parameter("tell", tell)
	var ml := PackedVector4Array()
	for i in 3:
		ml.append(Vector4(marks[i]["x"], marks[i]["z"], marks[i]["r"], clampf(marks[i]["t"] / marks[i]["of"], 0.02, 1.0)) if i < marks.size() else Vector4.ZERO)
	fm.set_shader_parameter("mark", ml)
	var el := PackedVector4Array()
	for i in 2:
		el.append(Vector4(eddies[i]["x"], eddies[i]["z"], minf(1.0, minf(eddies[i]["t"] * 2.0, eddies[i]["left"] * 1.5)), 0.0) if i < eddies.size() else Vector4.ZERO)
	fm.set_shader_parameter("eddy", el)
	fm.set_shader_parameter("edge", 9.0)
	# (the way it comes runs wet before it, and drains after)
	var wet := 1.0 if not series.is_empty() or flood["h"] > 0.0 else (0.4 if canyon != null and canyon.climb > 0.5 else 0.0)
	_brook = move_toward(_brook, wet, get_process_delta_time() * (1.1 if wet > _brook else 0.22))
	fm.set_shader_parameter("brook", _brook)
	fm.set_shader_parameter("bolt", canyon.bolt if canyon != null else 0.0)
	if canyon != null:
		var c := Vector2(canyon.land["hall"]["x"], canyon.land["hall"]["y"])
		# (gone again as the sun comes back)
		canyon.grey = clampf(canyon.dark * 2.0 - 1.0, 0.0, 1.0)
		# (the hall draws this next picture: what is drawn here goes by what it was told last, so that all are lit in the same two)
		canyon.bolt = 1.0 if _bolt > 0.0 else 0.0
		canyon.lamp = Vector3(c.x + (L.x + L.z) / sqrt(2.0), c.y + (L.z - L.x) / sqrt(2.0), L.w * (0.8 if _loose.is_empty() and alone <= 0.0 else 1.5))
	_halo.visible = (not _loose.is_empty() or alone > 0.0) and L.w > 0.02
	if _halo.visible:
		_halo.position = Vector2(L.x * TILE, L.z * DOWN - L.y * UP).round()
		_halo.material.set_shader_parameter("bright", L.w * (smoothstep(2.2, 4.0, t) if alone <= 0.0 else alone * (0.35 + 0.65 * (canyon.dark if canyon != null else 0.0))))
	lay_in()


# ------------------------------------------------------------------------------------------------- what happens in a move, and when

## The throw's rock flies so long; the wave rises, stands, and runs.
const FLIGHT := 0.5
const RISE := [2.2, 2.85]
const RUN_ := [3.95, 5.7]
const LET_GO := 1.7
const LAMP_OUT := 8.7
var fx = null
var sfx = null
var ring := Vector4(0, 0, 0, 0)
var _said := {}
var _shards: Array = []
var _hand_was := Vector3.ZERO


func _say(name: String, db := 0.0) -> void:
	if sfx != null:
		sfx.play(name, db)


## Once in a move, as `t` passes `at`.
func _at(at: float, key: String) -> bool:
	if t >= at and not _said.has(key):
		_said[key] = true
		return true
	return false


func _moment(dt: float) -> void:
	if t <= dt * 1.5:
		_said = {}
	match act:
		"slam":
			if _at(0.05, "a"): _say("colossus_growl", -3.0)
			if _at(0.45, "b"): _say("colossus_rise", -4.0)
			if _at(1.46, "c"): _say("colossus_lunge", 0.0)
			if _at(ACTS["slam"]["hit"], "hit"):
				_say("colossus_water_slam", 3.0)
				_say("colossus_smash", 0.0)
				_land("slam", _floor_under(bones["trees"][0] * Vector3(0, 4.4, 0.3)), 5.0, 150, 6.5)
		"sweep":
			if _at(0.05, "a"): _say("colossus_growl", -3.0)
			if _at(0.5, "b"): _say("surge_warn", 0.0)
			if _at(1.18, "c"): _say("colossus_wave", 0.0)
			if _at(ACTS["sweep"]["hit"], "hit"):
				_say("colossus_tentacle_slam", 2.0)
				_land("sweep", _floor_under(bones["trees"][0] * Vector3(0, 4.4, 0.0)), 5.0, 110, 5.8)
		"throw":
			_throw(dt)
		"hurt":
			if _at(0.0, "a"): _say("colossus_tentacle", 0.0)
		"both":
			if _at(0.05, "a"): _say("colossus_roar", -2.0)
			if _at(1.46, "c"): _say("colossus_lunge", 0.0)
			if _at(ACTS["both"]["hit"], "hit"):
				_say("colossus_water_slam", 3.0)
				_say("colossus_smash", 2.0)
				_land("both", _floor_under(bones["trees"][1] * Vector3(0, 4.4, 0.3)), 5.0, 90, 5.6)
				_land("both", _floor_under(bones["trees"][0] * Vector3(0, 4.4, 0.3)), 5.0, 90, 5.6)
		"sink":
			if _at(0.0, "a"): _say("colossus_retch", 0.0)
		"up":
			if _at(0.02, "a"):
				_say("colossus_rise", 2.0)
				_land("up", base, 3.6, 170, 5.5)
		"pour":
			if _at(0.0, "a"): _say("colossus_slide", 0.0)
			if _at(0.7, "a2"): _say("colossus_pour", -6.0)
			if _at(2.2, "b"): _say("colossus_burst", 0.0)
		"spent":
			if _at(0.05, "a"): _say("colossus_slide", -3.0)
		"rear":
			if _at(0.0, "a"):
				_say("colossus_roar", 2.0)
				_say("colossus_rise", 2.0)
				bolt()
			if _at(0.1, "b"):
				_say("colossus_water_slam", 2.0)
				splash(base, 170, 6.0, 7.0)
				ring = Vector4(base.x, base.z, 0.6, 1.0)
				_ring_to = 7.0
				if fx != null:
					fx.hold_for(0.1)
					fx.kick(5.0)
		"death":
			_die(dt)
	if act != "death" and series.is_empty():
		film = move_toward(film, film_rest, dt * 0.4)


func _floor_under(p: Vector3) -> Vector3:
	return Vector3(p.x, 0.0, p.z)


## A blow come down: the crown of water, the ring running out over the floor, the game's own answer (the hold, the kick, the throw).
func _land(what: String, at: Vector3, kick: float, drops: int, wide: float) -> void:
	splash(at, drops, 4.2, 7.0)
	ring = Vector4(at.x, at.z, 0.4, 1.0)
	_ring_to = wide
	if fx != null:
		fx.hold_for(0.1)
		fx.kick(kick)
	struck.emit(what, world_of(at))
	if foe != null:
		foe.landed(what, at)


var _ring_to := 6.0


## The rock out of its own breast: seized, hauled back, hurled; it bursts where it lands.
func _throw(dt: float) -> void:
	var k: Node3D = _part["rock"]
	var hold: Vector3 = bones["trees"][0] * Vector3(0, 4.75, 0.85) if bones.has("trees") else Vector3.ZERO
	var go: float = ACTS["throw"]["hit"]
	if _at(0.1, "a"): _say("colossus_growl", -3.0)
	if _at(0.62, "b"):
		_say("colossus_retch", 0.0)
		splash(hold, 60, 2.0, 2.4)
		k.visible = true
	if _at(1.55, "c"): _say("colossus_lunge", 0.0)
	if t < go:
		k.transform = Transform3D(Basis(Vector3.UP, 0.7) * Basis(Vector3.RIGHT, t * 0.6), hold)
		k.scale = Vector3.ONE * (1.05 * smoothstep(0.5, 0.75, t))
		return
	if _at(go, "go"):
		_shot = {"from": hold, "to": aim if aim != Vector3.INF else (room(hero.world) if hero != null else Vector3(-4, 0, 4))}
		splash(hold, 40, 2.0, 2.0)
		if fx != null: fx.kick(2.2)
	var q := (t - go) / FLIGHT
	if q < 1.0:
		var at: Vector3 = _shot["from"].lerp(_shot["to"] + Vector3(0, 0.7, 0), q) + Vector3(0, 1.2 * sin(q * PI), 0)
		k.transform = Transform3D(Basis(Vector3(0.6, 0.3, -0.7).normalized(), t * 13.0), at)
		k.scale = Vector3.ONE * 1.05
		for i in _many(120.0 * dt):
			drop(at + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.4, Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()), 0.8, _rng.randf_range(0.05, 0.12))
	elif _at(go + FLIGHT, "land"):
		k.visible = false
		_say("golem_boulder", 3.0)
		_say("colossus_smash", -2.0)
		_land("rock", _shot["to"], 5.0, 90, 5.2)
		for i in 9:
			var n := MeshInstance3D.new()
			n.mesh = _mesh["rock"]
			n.material_override = k.material_override
			_view.add_child(n)
			var a := i * TAU / 9.0 + _rng.randf()
			_shards.append({"n": n, "p": _shot["to"] + Vector3(cos(a), 1.2, sin(a)) * 0.4, "v": Vector3(cos(a) * _rng.randf_range(1.5, 5.0), _rng.randf_range(2.5, 6.5), sin(a) * _rng.randf_range(1.5, 5.0)), "r": _rng.randf_range(0.16, 0.42), "a": Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()).normalized(), "w": _rng.randf_range(4, 14), "t": 0.0})


func _shard_fly(dt: float) -> void:
	for s in _shards.duplicate():
		s["t"] += dt
		s["v"].y -= 13.0 * dt
		s["p"] += s["v"] * dt
		if s["p"].y < s["r"] * 0.8:
			s["p"].y = s["r"] * 0.8
			s["v"] = Vector3(s["v"].x * 0.55, absf(s["v"].y) * 0.35, s["v"].z * 0.55)
			s["w"] *= 0.5
		var k := s["r"] * (1.0 - smoothstep(1.6, 2.2, s["t"])) as float
		s["n"].transform = Transform3D(Basis(s["a"], s["w"] * s["t"]).scaled(Vector3.ONE * maxf(k, 0.001)), s["p"])
		if s["t"] > 2.2:
			s["n"].queue_free()
			_shards.erase(s)


## THE FLOODS: `n` of them, one after another, each from the narrow end to the wide; `stands`: one across while it still fights; `arm`:
## out of the last a tree comes up and down on him. Told first: everything is drawn out of the hall, the runnels run round the stones and
## leave their lees bare, and it goes over backward into the water that is coming.
const FLOOD_PACE := 10.5
const FROM := -24.0
const PAST_X := 18.0
## (how much sooner than the hall's edge it is seen in the passage: its waits are that much shorter)
const LEAD := 0.8
var series := {}


func pour(n: int, stands := false, arm := false) -> void:
	series = {"n": n, "i": 0, "t": 0.9 if stands else 1.8, "run": false, "stands": stands, "arm": arm, "told": false}
	if not stands:
		play("pour")
	_say("surge_warn", 2.0)


## (whether he can stand dry there now, or while the next one goes by)
func dry_at(p: Vector3) -> bool:
	return _dry(p)


func _pour_on(dt: float) -> void:
	if canyon != null:
		canyon.flow = move_toward(canyon.flow, -2.2 if not series.is_empty() and not series["run"] and int(series["i"]) == 0 and not series["stands"] else 1.0, dt * 5.0)
	if series.is_empty():
		return
	if not series["run"]:
		series["t"] -= dt
		# (lightning, before every flood)
		if series["t"] <= 0.12 and not series.has("lit"):
			series["lit"] = true
			bolt()
		if series["t"] <= 0.0:
			series["run"] = true
			flood["x"] = FROM
			flood["on"] = true
			flood["long"] = LONG_ARM if _reach_due() else 8.5
			_say("surge_wave", 3.0)
			_say("colossus_wave", 1.0)
		elif series["t"] < 0.9 and fx != null and fmod(series["t"], 0.1) < dt:
			# (the ground shakes with it before it is seen)
			fx.kick(1.2)
		return
	var i: int = series["i"]
	flood["x"] += FLOOD_PACE * dt
	flood["h"] = 1.0
	# (it hisses, and what it rolls knocks: on the rock, on the stones, one thing on another)
	if _rng.randf() < 7.0 * dt:
		_say(["break_wood", "colossus_snap", "step_stone", "break_wood", "step_wood"][_rng.randi() % 5], _rng.randf_range(-12.0, -5.0))
	film = maxf(film, 0.75 * smoothstep(-4.0, 6.0, flood["x"]))
	if fx != null and fmod(now, 0.1) < dt:
		fx.kick(1.8)
	# (the first tears a stone loose, and takes it with it; the second jams a log across two)
	var s: Dictionary = stones[0]
	if i == 0 and not series["stands"] and s["up"] and flood["x"] > s["at"].x - 1.0:
		s["up"] = false
		s["gone"] = 0.0
		_say("colossus_pillar_topple", 2.0)
		splash(Vector3(s["at"].x, 0, s["at"].y), 60, 4.0, 5.0)
	if i == 1 and not series["stands"] and flood["x"] > stones[2]["at"].x and not stones[2].has("log"):
		stones[2]["log"] = true
		stones[2]["r"] *= 1.3
		_say("colossus_snap", 2.0)
	if foe != null:
		foe.flooded(flood["x"])
	if series["arm"] and i == int(series["n"]) - 1 and not series["told"] and hero != null and flood["x"] > room(hero.world).x + 2.5:
		series["told"] = true
		var at := room(hero.world)
		_reach = {"t": 0.0, "at": at, "side": -1.0 if at.z > 0.0 else 1.0}
		marks.append({"what": "reach", "x": _reach["at"].x, "z": _reach["at"].z, "r": 1.7, "t": 0.0, "of": REACH_HIT})
	if flood["x"] > (PAST_X + 6.0 if _reach_due() else PAST_X):
		series["i"] = i + 1
		series["run"] = false
		series.erase("lit")
		series["t"] = 1.25
		if series["i"] >= int(series["n"]):
			var over: bool = series["stands"]
			series = {}
			if not over:
				play("spent")


## (what is left of a flood goes on out by the cleft while the next is waited for)
func _ebb(dt: float) -> void:
	if flood["h"] <= 0.0 or flood.has("stay") or (not series.is_empty() and series["run"]):
		return
	flood["x"] += FLOOD_PACE * dt
	if flood["x"] > 17.0 + flood["long"]:
		flood["h"] = 0.0


## The last flood of the second time has the tree in it.
func _reach_due() -> bool:
	return not series.is_empty() and bool(series["arm"]) and int(series["i"]) == int(series["n"]) - 1


# ------------------------------------------------------------------------------------------------------------------- the storm's light

var _bolt := 0.0
var _bolt_in := 6.0
var _brook := 0.0


## Lightning: the whole hall lit for two pictures.
func bolt() -> void:
	_bolt = 0.0601
	_bolt_in = _rng.randf_range(6.0, 11.0)
	_say("thunder", -3.0)


func _storm(dt: float) -> void:
	_ebb(dt)
	_bolt -= dt
	if canyon == null or canyon.dark < 0.9 or act in ["death", "lamp"]:
		return
	_bolt_in -= dt
	if _bolt_in <= 0.0 and series.is_empty():
		bolt()


# ------------------------------------------------------------------------------------------------------------------------ its entrance

## THE LAMP ALONE (1: it stands on the bare rock, or hangs in the finger of water; 0: it is in its breast), and where it is then.
var alone := 0.0
var _lone := Vector3(0.0, 0.56, 0.0)
var _cine = null
var entered := false


func enter(c) -> void:
	_cine = c
	entered = true
	held = ""
	alone = 1.0
	play("lamp")


## Its clock is `t`: the shafts out one after another, the drop, the rain, the runnel, up; then the body round it.
func _lamp_scene(dt: float) -> void:
	var E = load("res://scripts/boss_cines/flood.gd")
	if canyon != null:
		canyon.out = lerpf(0.72, 1.0, clampf((t - 0.5) / 2.3, 0.0, 1.0)) if t > 0.5 else 0.72 * t / 0.5
		canyon.dark = 0.28 * smoothstep(1.4, 2.9, t) + 0.72 * smoothstep(E.DROP + 0.35, 4.9, t)
		canyon.climb = smoothstep(E.DROP + 0.2, 6.6, t)
	var top := _lone + Vector3(0.0, 0.5, 0.0)
	if t < E.DROP and t > E.DROP - 0.6 and not _said.has("fall"):
		_said["fall"] = true
		# (one drop, straight down on it, a big one)
		drop(top + Vector3(0, 4.6 * 0.6 * 0.6 + 0.0, 0), Vector3.ZERO, 0.6, 0.11)
	if t >= E.DROP and not _said.has("hiss"):
		_said["hiss"] = true
		for i in 9:
			drop(top, Vector3(_rng.randfn() * 0.9, _rng.randf_range(0.8, 2.2), _rng.randfn() * 0.9), 0.5, 0.05)
		if fx != null:
			var w := world_of(Vector3.ZERO)
			fx.smoke(w.x, w.y, 0.5, 5)
	_burn = 1.0 - 0.55 * exp(-(t - E.DROP) * 5.0) if t >= E.DROP else 1.0
	# (lifted: off the rock, turning, up past his head)
	var k := smoothstep(E.LIFTS, 6.3, t)
	_lone = Vector3(0.16 * sin(t * 2.1) * k, 0.56 + 2.75 * k, 0.5 * k)
	alone = 1.0 - smoothstep(E.RISES + 0.05, E.RISES + 0.45, t)
	if t >= E.FINDS and t < E.LIFTS + 1.4:
		for i in _many(60.0 * dt):
			var a := _rng.randf() * TAU
			drop(Vector3(cos(a) * 0.9, 0.1, sin(a) * 0.9), Vector3(-sin(a) * 1.6, _rng.randf_range(0.8, 2.6), cos(a) * 1.6), 0.6, _rng.randf_range(0.04, 0.09))
	if t >= E.BOLT and not _said.has("bolt"):
		_said["bolt"] = true
		bolt()
	if t >= E.RISES + 0.1 and not _said.has("up"):
		_said["up"] = true
		splash(base, 190, 5.5, 8.0)
		ring = Vector4(base.x, base.z, 0.6, 1.0)
		_ring_to = 7.0
	if _cine != null and is_instance_valid(_cine):
		_cine.spec["up"] = 30.0 + 34.0 * (_lone.y - 0.56) if t < E.RISES else 120.0 + 80.0 * smoothstep(E.RISES, E.RISES + 0.5, t)
		_cine._zoom = 1.25 if t < E.RISES else FAR


## THE TREE IN THE LAST FLOOD: it lies in it like the others, crown first, and comes down past the stone he stands behind; there it
## catches, its crown swings away and right round, and comes in on him.
const LONG_ARM := 18.0
const REACH_HIT := 32.0 / 30.0
var _reach := {}


## Where it is, `k` seconds after he is told: its elbow where it turns, its crown (its roots, broad) out along `way`.
static func _reach_at(k: float, at: Vector3, side: float) -> Transform3D:
	# (caught, its crown swings right away from him; then it comes round, all of it, and jams there, on him and in the stone's back, till
	# the water drags it off)
	var turn := -1.8 * smoothstep(0.38, 0.76, k) + (PI / 2.0 + 1.8) * pow(clampf((k - REACH_HIT) * 7.5 + 1.0, 0.0, 1.0), 1.5)
	turn -= 1.45 * smoothstep(REACH_HIT + 0.45, REACH_HIT + 1.0, k)
	var off := maxf(0.0, k - REACH_HIT - 0.45)
	var x := at.x - 0.55 - 12.0 * maxf(0.0, 0.62 - k) - 0.8 * (1.0 - smoothstep(0.62, 0.8, k)) + 9.0 * off * smoothstep(0.0, 0.4, off)
	# (its crown heaves up out of the water as it is wound back, and comes down with the turn)
	var heave := 0.3 * smoothstep(0.42, 0.76, k) * (1.0 - smoothstep(REACH_HIT - 0.12, REACH_HIT, k))
	var way := Vector3(cos(turn), 0.03 + heave, -side * sin(turn)).normalized()
	var z := (Vector3(0, -1, 0) - way * Vector3(0, -1, 0).dot(way)).normalized()
	return Transform3D(Basis(way.cross(z), way, z), Vector3(x, 0.55 + 0.1 * sin(k * 9.0), at.z + side * 4.75))


func _reach_on(dt: float) -> void:
	if _reach.is_empty():
		return
	var was: float = _reach["t"]
	_reach["t"] += dt
	var k: float = _reach["t"]
	if was < 0.74 and k >= 0.74:
		_say("colossus_lunge", 0.0)
	if was < REACH_HIT and k >= REACH_HIT:
		_say("colossus_water_slam", 3.0)
		_say("colossus_smash", 0.0)
		_land("reach", _reach["at"], 5.0, 150, 5.6)
	if k > 2.7:
		_reach = {}


## ITS END: struck once too often; it stands up to its height, everything in it loose; the whirl lets go, and all it ever took falls
## out of it; the water runs off; the sun finds the hall again; the lamp stands on the wet rock, burning, and goes out.
func _die(dt: float) -> void:
	if _at(0.0, "a"): _say("colossus_death_seize", 2.0)
	if _at(0.9, "b"): _say("colossus_death", 0.0)
	_alive = 1.0 - smoothstep(1.5, 1.95, t)
	if _at(LET_GO, "c"):
		_say("colossus_death_burst", 3.0)
		_say("colossus_pour", 2.0)
		_let_loose()
		if fx != null:
			fx.hold_for(0.1)
			fx.kick(5.0)
		for i in 14:
			splash(base + Vector3(_rng.randfn() * 1.2, _rng.randf_range(0.5, 6.0), _rng.randfn() * 1.2), 22, 3.4, 3.0)
	if _at(2.3, "c2"):
		_say("colossus_water_slam", 2.0)
		splash(base, 200, 6.5, 6.0)
		ring = Vector4(base.x, base.z, 0.6, 1.0)
		_ring_to = 8.0
	_drained = smoothstep(2.6, 5.2, t)
	if t > 1.9:
		film = smoothstep(1.9, 2.6, t) * (1.0 - smoothstep(4.0, 7.4, t))
		dry = 1.0
	if canyon != null:
		canyon.climb = move_toward(canyon.climb, 0.0 if t > 2.4 else 1.0, dt * 0.3)
		var sun := smoothstep(4.2, 6.6, t)
		canyon.out = 1.0 - sun * (1.0 - 9.35 / (canyon.SHAFTS + 1.0))
		canyon.dark = 1.0 - 0.5 * sun
	_burn = 1.0 if t < LAMP_OUT - 0.9 else (0.0 if t > LAMP_OUT else (0.35 + 0.65 * _rng.randf()) * (1.0 - smoothstep(LAMP_OUT - 0.9, LAMP_OUT, t) * 0.6))
	if _at(LAMP_OUT, "z"): _say("bell_muffled", -8.0)


## what each thing rests on (its own measures: where, how thick there), and how it is flung as the water lets it go
const RESTS := {
	"tree": [[0, -1.6, 0, 0.3], [0, 3.6, 0, 0.5], [0.05, -0.5, 0, 0.3], [0, 0.6, 0.05, 0.3], [0.05, 1.7, 0, 0.32], [0, 2.7, 0.05, 0.34], [1.5, 4.6, 0.5, 0.1], [-1.5, 4.6, 0.5, 0.1], [0, 5.5, 0.3, 0.12], [0.6, -2.1, 0.2, 0.08]],
	"bough": [[0, -0.6, 0, 0.38], [0, 2.6, 0, 0.42], [0.5, 1.7, -0.3, 0.08], [0, 1.0, 0.1, 0.36], [0.36, -0.75, 0, 0.05], [-0.36, -0.75, 0, 0.05], [0, -0.75, 0.36, 0.05], [0, -0.75, -0.36, 0.05]],
	"log": [[0, -2.2, 0, 0.46], [0, 2.2, 0, 0.36], [0.9, 1.45, 0.2, 0.08], [-0.75, 0.0, 0.38, 0.08]],
	"skull": [[2.2, 1.3, 0.3, 0.06], [-1.75, 0.5, 0.1, 0.1], [0, -1.75, 1.05, 0.2], [0, 0.3, -0.55, 0.1], [0, 0.2, 0.62, 0.1], [0.72, 0.1, 0.05, 0.1], [-0.72, 0.1, 0.05, 0.1], [0.32, -1.5, 0.95, 0.1], [-0.32, -1.5, 0.95, 0.1]],
	"wheel": [[1.1, 0, 0, 0.1], [-0.55, 0.95, 0, 0.1], [-0.55, -0.95, 0, 0.1], [0.55, 0.95, 0, 0.1], [0.55, -0.95, 0, 0.1], [0, 0, 0.18, 0.06], [0, 0, -0.18, 0.06], [-1.1, 0, 0, 0.1]],
	"rail": [[0, -1.2, 0, 0.09], [0, 1.2, 0, 0.09], [0.1, 0, 0, 0.09], [0, 0, 0.08, 0.05]],
	"bone": [[0, -0.66, 0, 0.12], [0, 0.66, 0, 0.12], [0.12, 0, 0, 0.05], [0, 0, 0.1, 0.05]],
	"barrel": [[0.4, 0.6, 0, 0.04], [-0.4, 0.6, 0, 0.04], [0, -0.6, 0.4, 0.04], [0, -0.6, -0.4, 0.04], [0, 0, 0.46, 0.03], [0, 0, -0.46, 0.03]],
	"rock": [[0.85, 0, 0, 0.1], [-0.85, 0, 0, 0.1], [0, 0.75, 0, 0.1], [0, -0.75, 0, 0.1], [0, 0, 0.8, 0.1], [0, 0, -0.8, 0.1]],
	"lamp": [[0.27, 0.0, 0, 0.03], [-0.27, 0.0, 0, 0.03], [0, 0.0, 0.27, 0.03], [0, 0.0, -0.27, 0.03]],
}


func _let_loose() -> void:
	var c: Vector3 = bones["chest"]
	var side: Vector3 = bones["side"]
	var fore: Vector3 = bones["fore"]
	# (what it kept hidden in its trunk comes out with the rest)
	for e in [["log1", 3.2, -1.2], ["barrel", 1.9, 1.0], ["bone1", 4.4, 0.7], ["bone2", 2.6, -0.8], ["rock2", 1.2, -1.6]]:
		_part[e[0]].visible = true
		_part[e[0]].transform = Transform3D(Basis(Vector3(0.3, 0.5, 0.8).normalized(), e[1] * 2.0), Vector3(e[2] * 0.6, e[1], -0.9))
	_stand = []
	_within = HALL - 0.55
	for q in stones:
		if q["up"]:
			_stand.append(Vector4(q["at"].x, q["at"].y, minf(q["r"], 1.05) * 0.86, 2.3))
	# (it falls toward the hall's middle, wherever it stood)
	var home_ := Vector3(-base.x, 0, -base.z) * 0.7
	for e in [["tree_a", "tree", Vector3(3.2, 0, -0.4), 2.2], ["tree_b", "tree", Vector3(-3.4, 0, -0.8), 2.2], ["bough_a", "bough", Vector3(2.4, 0, -2.6), 2.6], ["bough_b", "bough", Vector3(-1.6, 0, -3.2), 2.6],
			["skull", "skull", Vector3(-3.0, 1.4, 1.2), 0.7], ["wheel", "wheel", Vector3(-4.6, 1.0, 0.2), 1.0], ["rail", "rail", Vector3(3.0, 0, 1.6), 3.0], ["lamp", "lamp", Vector3(0.35, 0.8, 3.4), 0.0],
			["log1", "log", Vector3(1.0, 0, -4.4), 1.4], ["barrel", "barrel", Vector3(3.6, 2, 0.2), 3.0], ["bone1", "bone", Vector3(-2.6, 2, 2.4), 5.0], ["bone2", "bone", Vector3(2.9, 2, 2.0), -4.0], ["rock2", "rock", Vector3(-5.0, 0, -4.6), 1.0]]:
		var x: Transform3D = _part[e[0]].transform
		if e[0] == "rock2":
			x.basis = x.basis.scaled(Vector3.ONE * 0.8)
		if e[0] == "lamp":
			x.basis = Basis(Vector3.UP, 0.5)
		var rest := []
		var p := []
		var o := []
		var mid := Vector3.ZERO
		for r in RESTS[e[1]]:
			rest.append(Vector3(r[0], r[1], r[2]))
			mid += Vector3(r[0], r[1], r[2])
		mid /= rest.size()
		var axis := (e[2] as Vector3).cross(Vector3.UP).normalized() * -float(e[3])
		if e[0] == "lamp":
			axis = Vector3.ZERO
		for r in rest:
			var w: Vector3 = x * r
			p.append(w)
			o.append(w - ((e[2] as Vector3) + home_ + axis.cross(w - x * mid)) / 60.0)
		_loose.append({"n": _part[e[0]], "k": e[1], "on": RESTS[e[1]], "rest": rest, "p": p, "o": o, "mid": mid, "sc": x.basis.get_scale().x, "still": 0.0, "hit": false})
	_part["fire"].visible = true


func _landed(b: Dictionary, at: Vector3) -> void:
	splash(at, 34, 2.6, 3.4)
	_say({"skull": "break_bone", "bone": "break_bone", "rock": "golem_boulder", "wheel": "break_wood", "lamp": "step_water"}.get(b["k"], "f4_cart" if b["k"] == "barrel" else "colossus_snap"), -4.0)


## WHAT IT LEAVES FOR HIM (flood_fight.gd keep_drops): held till a second after the last thing has fallen (it lies still; no
## later than 8 s in), then laid round the lamp's own place where nothing lies and he can walk.
var gives: Array = []
var fallen_at := -1.0
## (for the check: when in its death the last of it had fallen, when what it leaves was laid)
var gave: Array = []


func _give(dt: float) -> void:
	if gives.is_empty() or _loose.is_empty():
		return
	if fallen_at < 0.0:
		if t > 8.0 or _loose.all(func(b): return b["still"] > 0.1 or float(b.get("down", 0.0)) > 0.12):
			fallen_at = 0.0
			gave = [t, -1.0]
		return
	fallen_at += dt
	if fallen_at < 1.0:
		return
	var L = foe._m().mgr.loot if foe != null and foe._m() != null else hero.get_parent().get_parent().get("loot")
	var put: Array = []
	for d in gives:
		var p := clear_near(Vector3(base.x, 0, base.z + 2.4), put, L.map)
		put.append(p)
		d["at"] = world_of(p)
		d["node"].position = Iso.to_screen(d["at"].x, d["at"].y)
		d["age"] = 0.0
	gave[1] = t
	gives = []


## The nearest place to `at` a tile and more from all that lies there and from what is laid already.
func clear_near(at: Vector3, put: Array, map) -> Vector3:
	for i in 220:
		var a := i * 2.39996
		var p := at + Vector3(cos(a), 0, sin(a)) * 0.33 * sqrt(float(i))
		if Vector2(p.x, p.z).length() > 7.4:
			continue
		var free := true
		for q in put:
			free = free and p.distance_to(q) > 1.5
		for s in stones:
			free = free and (not s["up"] or Vector2(p.x, p.z).distance_to(s["at"]) > float(s["r"]) + 0.6)
			# (nor behind one, where it would be hidden)
			free = free and not (s["up"] and absf(p.x - s["at"].x) < float(s["r"]) + 0.5 and p.z < s["at"].y and p.z > s["at"].y - 3.8)
		for b in _loose:
			var n: Array = b["p"]
			for j in n.size():
				var u := Vector3(n[j].x, 0, n[j].z)
				var v := Vector3(n[(j + 1) % n.size()].x, 0, n[(j + 1) % n.size()].z)
				free = free and Geometry3D.get_closest_point_to_segment(p, u, v).distance_to(p) > 1.15
		if free and map != null:
			var w := world_of(p)
			free = map.walkable(floori(w.x), floori(w.y))
		if free:
			return p
	return at


## THE CAMERA of its fight: drawn back as for every great boss (act1/stone.gd), holding the hall, leaning a third of the way after him.
const FAR := 270.0 / 330.0
var _cam_was := Vector3.INF
var _eye: Array = []


func _look(dt: float) -> void:
	if foe == null or hero == null or not is_instance_valid(hero) or hero._cam == null:
		return
	# (its entrance has the camera; as it lets go, the fight's own view goes on from where that left it)
	if foe.staged():
		hero.bar_off = true
		_eye = [hero.lean, hero._cam.zoom.x]
		if _cam_was == Vector3.INF:
			_cam_was = Vector3(1.0, 0.0, 0.0)
		return
	if _cine != null:
		hero.bar_off = false
		_cine = null
	if foe.t <= 0.0:
		return
	if _eye.is_empty():
		_eye = [hero.lean, hero._cam.zoom.x]
	if _cam_was == Vector3.INF:
		_cam_was = Vector3(hero._cam.zoom.x, hero.lean.x, hero.lean.y)
	var p := room(hero.world)
	var here := Vector2(p.x * TILE, p.z * DOWN)
	var low := smoothstep(2.0, 5.0, t) if act == "death" else 0.0
	var over := smoothstep(13.0, 15.0, t) if act == "death" else 0.0
	var want := (Vector2(here.x * 0.3 - 20.0, -108.0 + 36.0 * low + here.y * 0.25) - here).lerp(Vector2(_cam_was.y, _cam_was.z), over)
	_eye[0] = (_eye[0] as Vector2).lerp(want, 1.0 - exp(-dt * 5.0))
	hero.lean = _eye[0]
	var z: float = lerpf(FAR * _cam_was.x, _cam_was.x, over)
	_eye[1] = lerpf(_eye[1], z, 1.0 - exp(-dt * 2.2))
	hero._cam.zoom = Vector2(_eye[1], _eye[1])
