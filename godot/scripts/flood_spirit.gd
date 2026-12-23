## THE FLOOD SPIRIT, the slot canyon's boss (the desert's second floor). Behind FLOOD, off: `--desert=1 --place=canyon --flood=1`.
##   HOW IT IS DRAWN: not from painted pictures but alive, in a small scene of its own: a camera that looks down exactly as the game does
##     draws it at the pictures' own grain (one dot a dot), and that drawing is laid into the game (LAY, flood_water.gd). So it turns to
##     any side, every joint is a joint, and its water never comes round again. The scene is made with it and gone with it.
##   ITS WATER: tubes, sheets and jets bent and coloured by shaders; the script only says where their points are.
##   ITS SOLIDS (src/art/flood_solids.ts): two drowned trees for forearms, two for upper arms, a skull, a wheel, a lamp, a rail.
##   ITS MOVES: `ACTS`, named poses at their times; `play(name)`; `struck` tells the frame a blow lands. Measures: tiles. The room it
##     thinks in: x right on the screen, y up, z toward the eye; its own: x its left hand's side as it faces us, z the way it faces.
##   IN FRONT OF THE HERO: what of it is nearer than he is is drawn again over him, in a small window round him (`_near`).
extends Node2D

## PICTURES FIRST: off until the yes.
static var FLOOD := false

const Iso := preload("res://scripts/iso.gd")
const W := preload("res://scripts/flood_water.gd")
const Packed := preload("res://scripts/packed.gd")
const DIR := "res://assets/flood/"
const TILE := 45.254834
const UP := 39.191836
const DOWN := 22.627417
## the drawing's size, and where the middle of its foot lies in it
const SIZE := Vector2i(1120, 800)
const FOOT := Vector2i(560, 560)
const WIN := 224
const DROPS := 1400
const PAST := 32
const HALL := 8.2

signal struck(what: String, where: Vector2)

## HOW IT STANDS: every pose is this with something changed.
const STAND := {
	"waist": Vector3(0.1, 2.5, 0.0), "waist_r": 1.15, "foot_r": 3.7, "chest": Vector3(0.0, 5.3, 0.1), "chest_r": 2.0, "turn": 0.0, "bow": 0.12, "tilt": 0.0, "twist": 0.0,
	"head": Vector3(0.0, 2.15, 1.0), "nod": 0.12, "look": 0.0, "cock": 0.08,
	"a": Vector3(3.9, -2.0, 2.6), "a_pole": Vector3(1.0, 0.5, -0.7), "a_grip": Vector3(-0.3, -0.75, 0.6), "a_curl": 0.25, "a_wide": 0.0,
	"b": Vector3(-4.0, -1.7, 2.3), "b_pole": Vector3(-1.0, 0.6, -0.7), "b_grip": Vector3(0.3, -0.75, 0.6), "b_curl": 0.3, "b_wide": 0.0,
	"rise": 1.0, "arm_r": 1.0, "spin": 1.0, "sheet": 0.8, "pool": 1.0, "lamp": 1.0, "ride": 0.0, "body": 1.0, "breath": 1.0, "froth": 0.0,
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
	# STRUCK: reeling
	"reel": {"waist": Vector3(-0.3, 2.5, -0.5), "chest": Vector3(-0.8, 5.2, -1.4), "bow": -0.45, "tilt": 0.3, "twist": -0.35, "head": Vector3(-0.3, 2.0, 0.8), "nod": 0.6, "cock": 0.45, "a": Vector3(4.8, 0.6, 0.4), "a_curl": -0.3, "a_wide": 0.5, "b": Vector3(-4.6, 1.2, 0.4), "b_curl": -0.3, "b_wide": 0.5, "rise": 1.6, "sheet": 1.0, "froth": 0.25},
	# ITS LAST: stretched up, everything in it loose; then nothing holds
	"last": {"waist": Vector3(0.2, 3.1, 0.0), "waist_r": 0.8, "foot_r": 3.0, "chest": Vector3(0.1, 6.7, -0.4), "chest_r": 1.8, "bow": -0.35, "head": Vector3(0.0, 2.0, 1.0), "nod": 0.75, "cock": -0.25, "a": Vector3(4.4, 3.2, 1.0), "a_pole": Vector3(1.0, -0.2, 0.0), "a_grip": Vector3(0.0, 0.3, 1.0), "a_curl": -0.4, "a_wide": 0.6, "b": Vector3(-4.4, 2.9, 1.0), "b_pole": Vector3(-1.0, -0.2, 0.0), "b_grip": Vector3(0.0, 0.3, 1.0), "b_curl": -0.4, "b_wide": 0.6,
		"spin": 0.5, "rise": 1.9, "sheet": 1.0, "froth": 0.35},
	"gone": {"waist": Vector3(0.1, 0.35, 0.0), "waist_r": 1.7, "foot_r": 4.6, "chest": Vector3(0.1, 0.5, 0.1), "chest_r": 0.4, "bow": 0.0, "head": Vector3(0.0, 0.2, 0.0), "spin": 0.1, "rise": 0.0, "arm_r": 0.0, "sheet": 0.0, "pool": 0.7, "body": 0.0, "breath": 0.0, "froth": 0.4},
}
## THE MOVES: [when (s), pose, how it gets there (io eased both ways, in gathering speed, out losing it, lin)]; `hit` when it lands.
const ACTS := {
	"slam": {"long": 2.9, "hit": 1.4, "keys": [[0.0, "stand", "io"], [0.85, "over", "io"], [1.2667, "over_b", "io"], [1.3333, "over_mid", "lin"], [1.4, "down", "lin"], [1.6, "sunk", "out"], [2.05, "sunk", "io"], [2.9, "stand", "io"]]},
	"sweep": {"long": 3.2, "hit": 1.3, "keys": [[0.0, "stand", "io"], [0.95, "coil", "io"], [1.1667, "coil", "io"], [1.3, "reap", "lin"], [2.1, "reaped", "out"], [3.2, "round", "io"]]},
	"throw": {"long": 2.9, "hit": 1.6333, "keys": [[0.0, "stand", "io"], [0.5, "pluck", "io"], [0.72, "pluck", "io"], [1.2, "heave", "io"], [1.5333, "heave", "io"], [1.6333, "hurl", "lin"], [1.8, "hurled", "out"], [2.1, "hurled", "io"], [2.9, "stand", "io"]]},
	"hurt": {"long": 0.95, "hit": 0.0, "keys": [[0.0, "stand", "io"], [0.09, "reel", "out"], [0.3, "reel", "io"], [0.95, "stand", "io"]]},
	"wave": {"long": 6.6, "hit": 3.0, "keys": [[0.0, "stand", "io"], [1.3, "drawn", "io"], [2.05, "drawn", "io"], [2.5, "fallen", "in"], [4.95, "fallen", "lin"], [5.0, "fallen", "lin"], [5.9, "spent", "out"], [6.6, "spent", "io"]]},
	"rest": {"long": 3.6, "hit": 0.0, "keys": [[0.0, "spent", "io"], [2.4, "spent", "io"], [3.6, "stand", "io"]]},
	"death": {"long": 12.0, "hit": 0.0, "keys": [[0.0, "stand", "io"], [0.12, "reel", "out"], [0.9, "last", "io"], [1.5, "last", "io"], [2.15, "gone", "in"], [12.0, "gone", "io"]]},
}

var canyon = null
var hero = null
var act := ""
var t := 0.0
var yaw := 0.0
## (a pose held, for its pictures; "" while it lives)
var held := ""
## (it turns itself to face him, slowly, between its moves and as it winds up)
var tracks := false
var now := 0.0
## (a move stopped at a moment of it, for its pictures: < 0 never)
var stop := -1.0
var P := {}
var bones := {}
var _mesh := {}
var _part := {}
var _mats: Array = []
var _view: SubViewport
var _near: SubViewport
var _near_cam: Camera3D
var _lay: Sprite2D
var _near_lay: Sprite2D
var _floor: Polygon2D
var _drops: MultiMesh
var _next := 0
var _past: ImageTexture
var _hist: Array = []
var _spin := 0.0
var _turn := 0.0
var _run := 0.0
var _drag := Vector3.ZERO
var _head_was := Vector3.INF
var _done_hit := false
var _wound := Vector4.ZERO
var _flash := 0.0
var _blow := Vector3.ZERO
var _from := {}
var _fro := 1.0
var _rng := RandomNumberGenerator.new()
## the wave: where its front is, how high, how much it curls; its gaps (where, half how wide), what stands in each
var wave := {"on": false, "z": -6.6, "h": 0.0, "curl": 1.0}
var gaps: Array = [Vector2(-4.3, 0.85), Vector2(4.3, 0.85)]
var film := 0.0
var dry := 0.0
var _loose: Array = []
var _shot := {}


# ------------------------------------------------------------------------------------------------------------------ the scene, made once

func _init() -> void:
	_rng.seed = 7
	P = STAND.duplicate()


func set_up(D, h) -> void:
	canyon = D
	hero = h
	position = Iso.to_screen(D.land["hall"]["x"], D.land["hall"]["y"]).round()
	_view = SubViewport.new()
	_view.size = SIZE
	_view.transparent_bg = true
	_view.own_world_3d = true
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_view.msaa_3d = Viewport.MSAA_DISABLED
	_view.positional_shadow_atlas_size = 0
	add_child(_view)
	_cam(_view, Vector2(SIZE) / 2.0 - Vector2(FOOT), SIZE.y)
	_near = SubViewport.new()
	_near.size = Vector2i(WIN, WIN)
	_near.transparent_bg = true
	_near.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_near.positional_shadow_atlas_size = 0
	add_child(_near)
	_near.world_3d = _view.find_world_3d()
	_near_cam = _cam(_near, Vector2.ZERO, WIN)
	var data: Dictionary = JSON.parse_string(Packed.text(DIR + "solids.json"))
	for k in data["parts"]:
		_mesh[k] = _solid(data["parts"][k])
	var ramps := W.ramps()
	var grain: Texture2D = load(DIR + "grain.png")
	set_meta("tex", [ramps, grain])
	# (first what is solid, and the far wall of its body; then its water over them)
	for k in ["tree_a:tree", "tree_b:tree", "bough_a:bough", "bough_b:bough", "skull:skull", "wheel:wheel", "lamp:lamp", "rail:rail", "log1:log", "log2:log", "log3:log", "wagon:wagon", "rock:rock", "rock2:rock", "bone1:bone", "bone2:bone", "barrel:barrel"]:
		var two: PackedStringArray = k.split(":")
		_add(two[0], _mesh[two[1]], W.SOLID, 0)
	_add("inside", _tube_mesh(72, 48), W.tube(true), 0)
	_add("trunk", _tube_mesh(110, 84), W.tube(false), 2)
	_add("sleeve_a", _tube_mesh(36, 40), W.tube(false), 1)
	_add("sleeve_b", _tube_mesh(36, 40), W.tube(false), 1)
	_add("crown", _crown_mesh(), W.CROWN, 1)
	_add("sheet_a", _grid(26, 44), W.SHEET, 3)
	_add("sheet_b", _grid(26, 44), W.SHEET, 3)
	_add("wave", _grid(190, 40), W.WAVE, 1)
	for k in [["eye_a", 0.0, 0.46], ["eye_b", 0.0, 0.46], ["fire", 1.0, 0.62]]:
		var q := QuadMesh.new()
		q.size = Vector2(k[2] * 0.72, k[2])
		q.center_offset = Vector3(0, 0.1, 0)
		_add(k[0], q, W.FIRE, 0)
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
	_drops = MultiMesh.new()
	_drops.transform_format = MultiMesh.TRANSFORM_3D
	var q := QuadMesh.new()
	q.size = Vector2.ONE
	_drops.mesh = q
	_drops.instance_count = DROPS
	for i in DROPS:
		_drops.set_instance_transform(i, Transform3D(Basis(Vector3.ZERO, Vector3(-99, 0.1, 0.0), Vector3.ZERO), Vector3.ZERO))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = _drops
	mi.material_override = _mat(W.DROPS, 4)
	mi.custom_aabb = AABB(Vector3(-20, -5, -20), Vector3(40, 30, 40))
	_view.add_child(mi)
	_part["drops"] = mi
	# laid into the game: it under him, what is nearer than he is over him; the floor's water flat under all
	_lay = _layer(_view, 1.0)
	_near_lay = _layer(_near, 0.0)
	_floor = Polygon2D.new()
	var r := Vector2(10.5 * TILE, 10.5 * DOWN)
	_floor.polygon = PackedVector2Array([-r, Vector2(r.x, -r.y), r, Vector2(-r.x, r.y)])
	_floor.position = position
	var fm := ShaderMaterial.new()
	fm.shader = Shader.new()
	fm.shader.code = W.FLOOR
	fm.set_shader_parameter("ramps", ramps)
	fm.set_shader_parameter("grain", grain)
	_floor.material = fm
	D.flats.add_child(_floor)
	_halo = Polygon2D.new()
	_halo.polygon = PackedVector2Array([Vector2(-84, -68), Vector2(84, -68), Vector2(84, 68), Vector2(-84, 68)])
	var hm := ShaderMaterial.new()
	var hs := Shader.new()
	hs.code = W.HALO
	hm.shader = hs
	_halo.material = hm
	_halo.visible = false
	_halo.z_index = 2
	add_child(_halo)
	D.stands.add_child(_lay)
	D.stands.add_child(_near_lay)
	for k in ["log1", "log2", "log3", "wagon", "rock", "rock2", "bone1", "bone2", "barrel", "wave"]:
		_part[k].visible = false
	fx = D.get_parent().get_parent().get("fx")
	sfx = h.sfx
	_solve(0.0)


func _exit_tree() -> void:
	for n in [_lay, _near_lay, _floor]:
		if n != null and is_instance_valid(n):
			n.queue_free()


func _layer(v: SubViewport, edge: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = v.get_texture()
	s.centered = false
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = W.LAY
	m.set_shader_parameter("edge", edge)
	s.material = m
	return s


## A camera that looks as the game does: a tile to the right TILE dots, a tile up UP, a tile nearer DOWN down.
func _cam(v: SubViewport, off: Vector2, tall: int) -> Camera3D:
	var c := Camera3D.new()
	c.projection = Camera3D.PROJECTION_ORTHOGONAL
	c.size = tall / TILE
	c.near = 0.1
	c.far = 120.0
	v.add_child(c)
	c.transform = _aim(off)
	c.current = true
	return c


func _aim(off: Vector2) -> Transform3D:
	var x := Vector3(1, 0, 0)
	var u := Vector3(0, 0.8660254, -0.5)
	var b := Vector3(0, 0.5, 0.8660254)
	return Transform3D(Basis(x, u, b), x * off.x / TILE - u * off.y / TILE + b * 60.0)


func _mat(code: String, order: int) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	m.render_priority = order
	m.set_shader_parameter("ramps", get_meta("tex")[0])
	m.set_shader_parameter("grain", get_meta("tex")[1])
	_mats.append(m)
	return m


func _add(k: String, mesh: Mesh, code: String, order: int) -> void:
	var n := MeshInstance3D.new()
	n.mesh = mesh
	n.material_override = _mat(code, order)
	if code != W.SOLID and code != W.FIRE:
		n.custom_aabb = AABB(Vector3(-20, -5, -20), Vector3(40, 30, 40))
	else:
		n.extra_cull_margin = 4.0
	_view.add_child(n)
	_part[k] = n


func _solid(d: Dictionary) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = _v3(d["pos"])
	a[Mesh.ARRAY_NORMAL] = _v3(d["nor"])
	a[Mesh.ARRAY_COLOR] = Marshalls.base64_to_raw(d["col"]).to_color_array()
	a[Mesh.ARRAY_INDEX] = Marshalls.base64_to_raw(d["idx"]).to_int32_array()
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


func _v3(s: String) -> PackedVector3Array:
	return Marshalls.base64_to_raw(s).to_vector3_array()


## `nu` by `nv` squares; round = a tube, its last edge its first.
func _grid(nu: int, nv: int, uv2 := Vector2.ZERO, into = null) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var v := PackedVector3Array()
	var u := PackedVector2Array()
	var w := PackedVector2Array()
	var x := PackedInt32Array()
	for j in nv + 1:
		for i in nu + 1:
			v.append(Vector3.ZERO)
			u.append(Vector2(float(i) / nu, float(j) / nv))
			w.append(uv2)
	for j in nv:
		for i in nu:
			var o := j * (nu + 1) + i
			x.append_array([o, o + 1, o + nu + 1, o + 1, o + nu + 2, o + nu + 1])
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = v
	a[Mesh.ARRAY_TEX_UV] = u
	a[Mesh.ARRAY_TEX_UV2] = w
	a[Mesh.ARRAY_INDEX] = x
	var m: ArrayMesh = into if into != null else ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m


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
	if name == "wave":
		wave = {"on": false, "z": -6.6, "h": 0.0, "curl": 1.0}
	_shot = {}


## Struck by him at `at` (a place in its own room): it splashes apart there and closes again.
func hit_at(at: Vector3, big := false) -> void:
	_wound = Vector4(at.x, at.y, at.z, 1.35 if big else 1.0)
	_flash = 1.0
	_blow = at
	var c := Vector3(0, at.y, 0)
	var out := (at - c).normalized()
	for i in 90 if big else 60:
		var v := out * _rng.randf_range(2.0, 8.5) + Vector3(_rng.randfn() * 2.6, _rng.randf_range(0.5, 6.0), _rng.randfn() * 2.6)
		drop(at + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.4, v, _rng.randf_range(0.6, 1.4), _rng.randf_range(0.05, 0.16))


func drop(at: Vector3, v: Vector3, life: float, size: float) -> void:
	_drops.set_instance_transform(_next, Transform3D(Basis(v, Vector3(now, life, size), Vector3.ZERO), at))
	_next = (_next + 1) % DROPS


## A crown of water thrown up all round a place on the floor.
func splash(at: Vector3, n: int, wide: float, high: float) -> void:
	for i in n:
		var a := _rng.randf() * TAU
		var k := _rng.randf()
		drop(at + Vector3(cos(a), 0, sin(a)) * 0.5, Vector3(cos(a) * wide * (0.4 + k), high * (1.15 - 0.8 * k) * _rng.randf_range(0.6, 1.1), sin(a) * wide * (0.4 + k)), _rng.randf_range(0.8, 1.7), _rng.randf_range(0.05, 0.19))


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
	if tracks and hero != null and act != "death" and act != "wave" and (act == "" or t < float(ACTS[act]["hit"]) - 0.35):
		var to := room(hero.world)
		yaw += clampf(wrapf(atan2(to.x, maxf(to.z, 0.5)) * 0.8 - yaw, -PI, PI), -1.1 * dt, 1.1 * dt)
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
		if act != "" and t >= ACTS[act]["long"]:
			var was := act
			act = ""
			if was == "wave":
				play("rest")
			elif was == "death":
				act = "death"
	if act == "" or held != "":
		_solve(dt)
	_shard_fly(dt)
	if not _loose.is_empty():
		_fall(dt)
	if ring.w > 0.0:
		ring.z = lerpf(ring.z, _ring_to, minf(1.0, dt * 7.0))
		ring.w = maxf(0.0, ring.w - dt * 1.7)


func turned() -> float:
	return yaw + float(P["turn"])


## Its own way (x its side, z the way it faces) laid into the room.
func _out(v: Vector3, y: float) -> Vector3:
	return Vector3(v.x * cos(y) + v.z * sin(y), v.y, -v.x * sin(y) + v.z * cos(y))


## WHERE EVERYTHING IS, from the pose: the trunk's line, the arms' true joints (their lengths never change), what hangs in it.
static func skeleton(p: Dictionary, y0: float, now_: float) -> Dictionary:
	var br: float = p["breath"]
	var y: float = y0 + p["turn"] + 0.06 * sin(now_ * 0.9) * br
	var side := Vector3(cos(y), 0, -sin(y))
	var fore := Vector3(sin(y), 0, cos(y))
	var put := func(v: Vector3) -> Vector3: return side * v.x + Vector3(0, v.y, 0) + fore * v.z
	var sway := Vector3(0.24 * sin(now_ * 1.15), 0.16 * sin(now_ * 2.1), 0.17 * cos(now_ * 1.15)) * br
	var chest: Vector3 = put.call(p["chest"] + sway)
	var waist: Vector3 = put.call(p["waist"] + Vector3(-0.13 * sin(now_ * 1.15 + 0.6), 0, 0.1 * cos(now_ * 1.3)) * br)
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
	var b := skeleton(P, yaw, now)
	bones = b
	_flash = maxf(0.0, _flash - dt * 7.0)
	_wound.w = maxf(0.0, _wound.w - dt * (1.6 if _wound.w < 0.9 else 3.0))
	_spin = fposmod(_spin + dt * P["spin"] * 0.42, 64.0)
	_run = fposmod(_run + dt * (0.33 + 0.12 * absf(P["spin"])), 64.0)
	_turn = fposmod(_turn + dt * P["spin"] * 0.5, 64.0)
	var body: float = P["body"]
	var ride: float = P["ride"]
	# (what rides in the wave: its skull in the crest's middle, its hands clawing over at either side of it)
	var wz: float = wave["z"]
	var wh: float = wave["h"]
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
		var bob := 0.25 * sin(now * 5.0)
		skull = skull.interpolate_with(Transform3D(Basis(Vector3.RIGHT, 0.12 + 0.12 * sin(now * 6.0)) * Basis(Vector3.BACK, 0.12 * sin(now * 3.7)), Vector3(0.0, maxf(wh * 0.86 + bob, 1.3), minf(wz + 2.9, 7.6))), ride)
		for s in ["a", "b"]:
			var sg := 1.0 if s == "a" else -1.0
			var claw := 0.55 + 0.25 * sin(now * 4.6 + sg)
			var y := Vector3(0.12 * sg, 0.42 - claw * 0.3, 0.85).normalized()
			var z := (Vector3(0, -1, 0.35) - y * Vector3(0, -1, 0.35).dot(y)).normalized()
			arms[s][0] = (arms[s][0] as Transform3D).interpolate_with(Transform3D(Basis(y.cross(z), y, z), Vector3(1.9 * sg, maxf(wh * 0.18, 0.5) + 0.2 * sin(now * 4.1 + sg * 2.0), minf(wz + 0.6, 5.6))), ride)
			arms[s][1].origin.y -= 6.0 * ride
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
		lamp_at = lamp_at.lerp(Vector3(0.25, wh * 0.36, wz + 1.0), ride)
	if not free:
		_part["wheel"].transform = Transform3D(cb * Basis(Vector3.UP, -0.75) * Basis(Vector3.RIGHT, -0.3) * Basis(Vector3.BACK, now * 0.35 * signf(P["spin"])), chest + cb * Vector3(-1.75 * cr, 0.1, 1.15 * cr))
		_part["wheel"].visible = body > 0.3
		_part["rail"].transform = Transform3D(cb * Basis(Vector3.BACK, -1.05 + 0.08 * sin(now)) * Basis(Vector3.RIGHT, 0.45), chest + cb * Vector3(1.0 * cr, 0.15, 1.4 * cr))
		_part["rail"].visible = body > 0.3
		_part["lamp"].transform = Transform3D(Basis(Vector3.UP, 0.7 + 0.5 * sin(now * 0.6)) * Basis(Vector3.BACK, 0.42 + 0.22 * sin(now * 1.45)) * Basis(Vector3.RIGHT, -0.25 + 0.15 * sin(now * 1.1)), lamp_at - Vector3(0, 0.55, 0))
	var lt: Transform3D = _part["lamp"].transform
	var fire_at := lt * Vector3(0, 0.32, 0)
	_part["fire"].transform = Transform3D(Basis(), fire_at)
	_part["fire"].material_override.set_shader_parameter("k", P["lamp"] * _burn)
	_part["fire"].visible = _burn > 0.02
	var st: Transform3D = _part["skull"].transform
	for e in ["eye_a", "eye_b"]:
		var sg := 1.0 if e == "eye_a" else -1.0
		_part[e].transform = Transform3D(Basis(), st * Vector3(0.6 * sg, -0.14, 0.36))
		var seen := smoothstep(-0.12, 0.22, (st.basis * Vector3(0.55 * sg, 0.0, 0.83)).dot(Vector3(0, 0.5, 0.866)))
		_part[e].material_override.set_shader_parameter("k", seen * _alive)
		_part[e].visible = seen * _alive > 0.05
	_water(b, body)
	_sheets(dt)
	_spray(dt)
	var L := Vector4(fire_at.x, fire_at.y, fire_at.z, P["lamp"] * _burn * (0.92 + 0.08 * sin(now * 13.0)))
	for m in _mats:
		m.set_shader_parameter("now", now)
		m.set_shader_parameter("lamp", L)
		m.set_shader_parameter("flash", _flash)
		m.set_shader_parameter("blow", _blow)
	_wave_parts()
	_lay_in(L)


var _burn := 1.0
var _alive := 1.0
var _drained := 0.0
var _halo: Polygon2D


func _water(b: Dictionary, body: float) -> void:
	var chest: Vector3 = b["chest"]
	var waist: Vector3 = b["waist"]
	var cb: Basis = b["chest_b"]
	var fr: float = P["foot_r"]
	var wr: float = P["waist_r"]
	var cr: float = P["chest_r"]
	var foot := Vector3.ZERO
	var neck: Vector3 = chest + cb * Vector3(0, 1.35, 0.1)
	var top: Vector3 = (b["head"] as Vector3) + (b["head_b"] as Basis) * Vector3(0, 0.35, -0.75)
	var cp := PackedVector4Array()
	var add := func(v: Vector3, r: float) -> void: cp.append(Vector4(v.x, v.y, v.z, r * body))
	add.call(foot, fr)
	add.call(foot.lerp(waist, 0.12) * Vector3(0.4, 1, 0.4), lerpf(wr, fr, 0.56))
	add.call(foot.lerp(waist, 0.36) * Vector3(0.7, 1, 0.7), lerpf(wr, fr, 0.2))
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
		var sh: Vector3 = A["shoulder"]
		var el: Vector3 = A["elbow"]
		var ha: Vector3 = A["hand"]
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
			var b := skeleton(pose_at(act, t - back), yaw, now - back)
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
		drop(Vector3(cos(a) * r, 0.3, sin(a) * r), Vector3(-sin(a) * 2.4 * P["spin"], _rng.randf_range(0.8, 2.6), cos(a) * 2.4 * P["spin"]), _rng.randf_range(0.4, 0.8), _rng.randf_range(0.04, 0.1))
	if _hist.size() > 1 and body > 0.3:
		for i in [2, 3, 4, 7, 8, 9]:
			var v: Vector3 = _hist[0]["v"][i]
			for n in mini(10, _many((7.0 + 7.0 * v.length()) * P["sheet"] * dt)):
				drop((_hist[0]["p"][i] as Vector3) - v * dt * _rng.randf() + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.35, v * _rng.randf_range(0.15, 0.6) + Vector3(_rng.randfn(), _rng.randfn(), _rng.randfn()) * 0.7, _rng.randf_range(0.6, 1.3), _rng.randf_range(0.04, 0.1))
	if wave["h"] > 0.6:
		# (off its lip, thrown on ahead; and torn off the sides of its gaps)
		var k := minf(1.0, wave["h"] / 3.0) * dt
		for i in _many(620.0 * k):
			var x := _rng.randf_range(-10.0, 8.2)
			if _parted(x, 0.8):
				continue
			drop(Vector3(x, wave["h"] * _rng.randf_range(0.85, 1.15), wave["z"] + _rng.randf_range(0.0, 1.3)), Vector3(_rng.randfn(), _rng.randf_range(1.5, 6.5), _rng.randf_range(0.0, 8.0)), _rng.randf_range(0.6, 1.2), _rng.randf_range(0.05, 0.14))
		for q in gaps:
			for sg in [-1.0, 1.0]:
				for i in _many(110.0 * k):
					drop(Vector3(q.x + sg * (q.y + 0.75), wave["h"] * _rng.randf_range(0.0, 0.9), wave["z"] + _rng.randf_range(-0.5, 1.2)), Vector3(-sg * _rng.randf_range(0.0, 2.2), _rng.randf_range(1.0, 4.5), _rng.randf_range(-1.0, 4.0)), _rng.randf_range(0.4, 0.8), _rng.randf_range(0.05, 0.12))


func _many(x: float) -> int:
	return int(x) + (1 if _rng.randf() < x - int(x) else 0)


func _parted(x: float, more := 0.0) -> bool:
	for g in gaps:
		if absf(x - g.x) < g.y + more:
			return true
	return false


# --------------------------------------------------------------------------------------------------------------------- the wave

func _wave_parts() -> void:
	var on: bool = wave["h"] > 0.05
	var m: ShaderMaterial = _part["wave"].material_override
	_part["wave"].visible = on
	var g := PackedVector4Array()
	for i in 3:
		g.append(Vector4(gaps[i].x, gaps[i].y, 0, 0) if i < gaps.size() else Vector4.ZERO)
	if on:
		m.set_shader_parameter("front", wave["z"])
		m.set_shader_parameter("high", wave["h"])
		m.set_shader_parameter("curl", wave["curl"])
		m.set_shader_parameter("run", _run * 2.4)
		m.set_shader_parameter("gaps", g)
	# WHAT IT CARRIES, at the side of each gap: a wagon on its end; three logs jammed crosswise
	if _loose.is_empty():
		for k in ["log1", "log2", "log3", "wagon"]:
			_part[k].visible = on
		if on:
			var z: float = wave["z"]
			var up: float = minf(1.0, wave["h"] / 4.0)
			var rock := 0.09 * sin(now * 5.2)
			var a: Vector2 = gaps[0]
			_part["wagon"].transform = Transform3D(Basis(Vector3.BACK, 1.12 + rock) * Basis(Vector3.RIGHT, 0.35) * Basis(Vector3.UP, -0.25), Vector3(a.x - a.y - 0.05, 2.0 * up - 3.4 * (1.0 - up), z + 1.35))
			var b: Vector2 = gaps[1] if gaps.size() > 1 else gaps[0]
			var x := b.x + b.y + 0.35
			_part["log1"].transform = Transform3D(Basis(Vector3.BACK, 0.28 + rock) * Basis(Vector3.RIGHT, 0.25), Vector3(x + 0.1, 2.35 * up - 3.0 * (1.0 - up), z + 1.3))
			_part["log2"].transform = Transform3D(Basis(Vector3.BACK, -0.62 - rock) * Basis(Vector3.RIGHT, 0.4) * Basis(Vector3.UP, 2.0), Vector3(x + 0.5, 1.75 * up - 3.0 * (1.0 - up), z + 1.75))
			_part["log3"].transform = Transform3D(Basis(Vector3.BACK, 1.3 + rock) * Basis(Vector3.RIGHT, 0.2) * Basis(Vector3.UP, 4.0), Vector3(x + 0.35, 1.25 * up - 3.0 * (1.0 - up), z + 1.0))


func _lay_in(L: Vector4) -> void:
	_lay.material.set_shader_parameter("edge", _alive)
	_lay.position = position + Vector2(0, -900)
	_lay.offset = -Vector2(FOOT) + Vector2(0, 900)
	var fm: ShaderMaterial = _floor.material
	fm.set_shader_parameter("now", fmod(now, 256.0))
	fm.set_shader_parameter("turn", _turn)
	fm.set_shader_parameter("pool", float(P["pool"]) * (1.0 - _drained))
	fm.set_shader_parameter("film", film)
	fm.set_shader_parameter("front", wave["z"] if wave["h"] > 0.05 else 99.0)
	fm.set_shader_parameter("glow", L.w)
	fm.set_shader_parameter("ring", ring)
	fm.set_shader_parameter("edge", 9.0)
	var g := PackedVector4Array()
	for i in 3:
		g.append(Vector4(gaps[i].x, gaps[i].y * (1.0 - dry), 0, 0) if i < gaps.size() and dry < 0.98 else Vector4.ZERO)
	fm.set_shader_parameter("gaps", g)
	if canyon != null:
		var c := Vector2(canyon.land["hall"]["x"], canyon.land["hall"]["y"])
		canyon.lamp = Vector3(c.x + (L.x + L.z) / sqrt(2.0), c.y + (L.z - L.x) / sqrt(2.0), L.w * (0.8 if _loose.is_empty() else 1.5))
	_halo.visible = not _loose.is_empty() and L.w > 0.02
	if _halo.visible:
		_halo.position = Vector2(L.x * TILE, L.z * DOWN - L.y * UP).round()
		_halo.material.set_shader_parameter("bright", L.w * smoothstep(2.2, 4.0, t))
	# (over him, only what is nearer the eye than he is)
	if hero == null or not is_instance_valid(hero):
		return
	var at := room(hero.world)
	var on := absf(at.x) < 12.0 and absf(at.z) < 12.0
	_near.render_target_update_mode = SubViewport.UPDATE_ALWAYS if on else SubViewport.UPDATE_DISABLED
	_near_lay.visible = on
	if not on:
		return
	var o := (Vector2(at.x * TILE, at.z * DOWN) - Vector2(0, 40)).round()
	_near_cam.transform = _aim(o)
	_near_cam.far = 60.0 - at.z * 0.8660254 - 0.95 * 0.5
	_near_lay.position = position + Vector2(0, 900)
	_near_lay.offset = o - Vector2(WIN, WIN) / 2.0 - Vector2(0, 900)


## A place on the game's floor in its own room, and back.
func room(w: Vector2) -> Vector3:
	var d := w - Vector2(canyon.land["hall"]["x"], canyon.land["hall"]["y"])
	return Vector3((d.x - d.y) / sqrt(2.0), 0, (d.x + d.y) / sqrt(2.0))


func world_of(p: Vector3) -> Vector2:
	return Vector2(canyon.land["hall"]["x"], canyon.land["hall"]["y"]) + Vector2(p.x + p.z, p.z - p.x) / sqrt(2.0)


# ------------------------------------------------------------------------------------------------- what happens in a move, and when

## The throw's rock flies so long; the wave rises, stands, and runs.
const FLIGHT := 0.5
const RISE := [2.2, 2.95]
const RUN_ := [3.25, 5.0]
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
			if _at(1.28, "c"): _say("colossus_lunge", 0.0)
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
		"wave":
			_flood(dt)
		"hurt":
			if _at(0.0, "a"): _say("colossus_tentacle", 0.0)
		"rest":
			film = maxf(0.0, film - dt * 0.35)
			dry = minf(1.0, dry + dt * 0.8)
		"death":
			_die(dt)
	if act != "wave" and act != "rest" and act != "death":
		film = maxf(0.0, film - dt * 0.5)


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
	if hero != null and is_instance_valid(hero):
		var d: Vector3 = room(hero.world) - at
		var out := room(hero.world).length()
		if d.length() < 2.3 or (what == "sweep" and out > 2.0 and out < 8.6):
			# (the sweep throws him out from it, the way the arm goes)
			if what == "sweep":
				d = room(hero.world).normalized() + Vector3(room(hero.world).z, 0, -room(hero.world).x).normalized() * -0.5
			var way := Vector2(d.x + d.z, d.z - d.x).normalized()
			hero.knock(way if way != Vector2.ZERO else Vector2(-0.7, 0.7), 2.4)
			hero.hurt(hero.max_life * 0.12, true)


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
		_shot = {"from": hold, "to": room(hero.world) if hero != null else Vector3(-4, 0, 4)}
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


## THE WAVE: everything drawn out of the hall and up the far wall, quiet; it goes over backward into it; the wall of it stands, and runs.
func _flood(dt: float) -> void:
	if _at(0.0, "a"): _say("colossus_slide", 0.0)
	if _at(0.7, "a2"): _say("colossus_pour", -6.0)
	if _at(2.15, "b"): _say("colossus_burst", 0.0)
	if _at(2.4, "c"): _say("colossus_wave", 2.0)
	if _at(2.9, "d"): _say("colossus_roar", 2.0)
	if _at(3.3, "e"): _say("surge_wave", 3.0)
	if canyon != null:
		canyon.flow = move_toward(canyon.flow, -2.2 if t < 2.2 else 1.6, dt * 5.0)
		canyon.climb = move_toward(canyon.climb, 0.25 if t < 2.0 else 1.0, dt * (0.6 if t < 2.0 else 0.8))
	var up := smoothstep(RISE[0], RISE[1], t)
	var go: float = clampf((t - RUN_[0]) / (RUN_[1] - RUN_[0]), 0.0, 1.0)
	wave["z"] = -4.7 - 0.5 * sin(up * PI) + 13.7 * pow(go, 1.35)
	wave["h"] = 5.0 * up * (1.0 - smoothstep(6.6, 9.0, wave["z"]))
	wave["curl"] = lerpf(0.35, 1.0, smoothstep(0.0, 0.25, go))
	wave["on"] = true
	if t > 2.9 and t < 5.0:
		film = 1.0
		dry = 0.0
		if fx != null and fmod(t, 0.1) < dt:
			fx.kick(1.6 + 1.4 * go)
	if t >= 5.1:
		film = maxf(0.0, film - dt * 0.35)
		dry = minf(1.0, dry + dt * 0.6)
	if hero != null and go > 0.0 and go < 1.0 and not _said.has("hero"):
		var h := room(hero.world)
		if absf(h.z - wave["z"] - 1.2) < 0.8:
			_said["hero"] = true
			var wet := not _parted(h.x)
			struck.emit("wave" if wet else "dry", hero.world)
			if wet:
				if fx != null: fx.hold_for(0.1)
				hero.knock(Vector2(0.7071, 0.7071), 3.0)
				hero.hurt(hero.max_life * 0.25, true)
	if _at(4.72, "f"):
		_say("colossus_wave_crash", 3.0)
		if fx != null: fx.kick(5.0)
		for i in 26:
			var x := _rng.randf_range(-6.0, 6.0)
			splash(Vector3(x, 0, 7.4 - x * x * 0.06), 7, 2.2, 8.0)
	if _at(5.1, "g"): _say("colossus_slide", -3.0)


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
			splash(Vector3(_rng.randfn() * 1.2, _rng.randf_range(0.5, 6.0), _rng.randfn() * 1.2), 22, 3.4, 3.0)
	if _at(2.3, "c2"):
		_say("colossus_water_slam", 2.0)
		splash(Vector3.ZERO, 200, 6.5, 6.0)
		ring = Vector4(0, 0, 0.6, 1.0)
		_ring_to = 8.0
	_drained = smoothstep(2.6, 5.2, t)
	if t > 1.9:
		film = smoothstep(1.9, 2.6, t) * (1.0 - smoothstep(4.0, 7.4, t))
		dry = 1.0
	if canyon != null:
		canyon.climb = move_toward(canyon.climb, 0.0 if t > 2.4 else 1.0, dt * 0.3)
		var sun := smoothstep(4.2, 6.6, t)
		canyon.out = 1.0 - sun * (1.0 - 9.35 / (canyon.beams.size() + 1.0))
		canyon.dark = 1.0 - 0.5 * sun
	_burn = 1.0 if t < LAMP_OUT - 0.9 else (0.0 if t > LAMP_OUT else (0.35 + 0.65 * _rng.randf()) * (1.0 - smoothstep(LAMP_OUT - 0.9, LAMP_OUT, t) * 0.6))
	if _at(LAMP_OUT, "z"): _say("bell_muffled", -8.0)


## what each thing rests on (its own measures: where, how thick there), and how it is flung as the water lets it go
const RESTS := {
	"tree": [[0, -1.6, 0, 0.3], [0, 3.6, 0, 0.5], [1.5, 4.6, 0.5, 0.1], [-1.5, 4.6, 0.5, 0.1], [0, 5.5, 0.3, 0.12], [0.6, -2.1, 0.2, 0.08]],
	"bough": [[0, -0.6, 0, 0.38], [0, 2.6, 0, 0.42], [0.5, 1.7, -0.3, 0.08], [0, 1.0, 0.1, 0.36]],
	"log": [[0, -2.2, 0, 0.46], [0, 2.2, 0, 0.36], [0.9, 1.45, 0.2, 0.08], [-0.75, 0.0, 0.38, 0.08]],
	"skull": [[2.2, 1.3, 0.3, 0.06], [-1.75, 0.5, 0.1, 0.1], [0, -1.75, 1.05, 0.2], [0, 0.5, -0.5, 0.1], [0, 0.2, 0.62, 0.1]],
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
			o.append(w - ((e[2] as Vector3) + axis.cross(w - x * mid)) / 60.0)
		_loose.append({"n": _part[e[0]], "k": e[1], "rest": rest, "p": p, "o": o, "mid": mid, "sc": x.basis.get_scale().x, "still": 0.0, "hit": false})
	_part["fire"].visible = true


## They fall as what they are: each a few points that keep their distances, dropped on the rock.
func _fall(dt: float) -> void:
	var steps := maxi(1, roundi(dt * 60.0))
	for b in _loose:
		if b["still"] > 1.0:
			continue
		var p: Array = b["p"]
		var o: Array = b["o"]
		var rest: Array = b["rest"]
		var fr: Array = RESTS[b["k"]]
		var moved := 0.0
		for s in steps:
			for i in p.size():
				var v: Vector3 = (p[i] - o[i]) * 0.997
				moved = maxf(moved, v.length())
				o[i] = p[i]
				p[i] += v - Vector3(0, 13.0 / 3600.0, 0)
			for q in 6:
				for i in p.size():
					for j in range(i + 1, p.size()):
						var d: Vector3 = p[j] - p[i]
						var l := d.length()
						var want: float = (rest[j] - rest[i]).length() * b["sc"]
						d *= 0.5 * (l - want) / maxf(l, 0.0001)
						p[i] += d
						p[j] -= d
				for i in p.size():
					var r: float = fr[i][3] * b["sc"]
					if p[i].y < r:
						if not b["hit"] and o[i].y - p[i].y > 0.05:
							b["hit"] = true
							splash(Vector3(p[i].x, 0, p[i].z), 34, 2.6, 3.4)
							_say({"skull": "break_bone", "bone": "break_bone", "rock": "golem_boulder", "wheel": "break_wood", "lamp": "step_water"}.get(b["k"], "f4_cart" if b["k"] == "barrel" else "colossus_snap"), -4.0)
						p[i].y = r
						o[i] = Vector3(lerpf(o[i].x, p[i].x, 0.12), minf(o[i].y, r + (p[i].y - o[i].y) * -0.18) if o[i].y > r else r, lerpf(o[i].z, p[i].z, 0.12))
		b["still"] = b["still"] + dt if moved < 0.0044 else 0.0
		# (its place read back from its points)
		var c := Vector3.ZERO
		for v in p:
			c += v
		c /= p.size()
		var a := _frame(rest[1] - rest[0], rest[2] - rest[0])
		var w := _frame(p[1] - p[0], p[2] - p[0])
		var B := w * a.inverse()
		b["n"].transform = Transform3D(B.scaled_local(Vector3.ONE * b["sc"]), c - B * (b["mid"] * b["sc"]))


static func _frame(u: Vector3, v: Vector3) -> Basis:
	var x := u.normalized()
	var z := x.cross(v).normalized()
	return Basis(x, z.cross(x), z)
