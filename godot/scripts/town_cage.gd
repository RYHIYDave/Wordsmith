## THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR (the Art agent's, 29 Nov 2026; behind town.gd CAGE_RISES, on at his yes, 29 Nov 2026, by 15:37).
## His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from the
## fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the character rides up and steps out.
## until that time, i dont want a cage in the main town.”
##
## On the shaft's own tile in the hall's near corner (the layout's `shaft`), in place of the look's shaft head (look.gd _cage_out):
##   BEFORE (`show_before`): no cage, and nothing standing or hanging there: a hatch in the hall's floor (a low stone kerb, two
##     leaves of old oak bound with iron, shut, a bolt shot across where they meet).
##   THE FILM (`play(hero)`, 120 frames at 30 a second, 4.1 s with its landing's hold, his step out within it): two knocks
##     under the leaves; the bolt shoots back and the leaves whip apart and strike their stops; the cage comes up the shaft with
##     him in it, driven up its guides from below, fast and slowing, overshoots, the catches are thrown in and it drops onto them
##     (the screen kicked, everything held a tenth of a second: his rulebook, Movement 7), bounces, settles; its gate rattles back;
##     he walks out of it onto the hall's edge row (+y, STEP_OUT tiles, at STEP_PACE of his pace) and turns to look up the hall.
##   AFTER (`show_after`): the cage standing over the open hatch, its gate open.
##   NO CABLE, before, in the film or after (his word on the first pictures, 29 Nov 2026, by 14:18, asked what should change: “No
##   cable before the ride”): the first had the hoist's cable hanging through the shut hatch; now nothing of a hoist is overhead.
## THE PICTURES are the game's own painters' (src/art/town_trap.ts; floor 5's cage to the pixel, art/shaft.ts paintCage), brought
## by tools/godot_town_trap.ts: assets/town/cage/stills.* (before and after; always held, 512 x 114) and film.* (every frame,
## 2048 x 1137; fetched as the film begins and let go as it ends). Each frame in three layers: `flat` in the floor (under every
## figure), `back` and `front` among the figures, behind and in front of one standing in the cage.
## HE RIDES (hero.gd ride): lifted with the cage's floor (the film's `lift`), what of him is under the hall's floor not drawn but
## for what is seen down the hatch's mouth; his hands off him while it plays (scene_pace, as the eyrie's scene: act1/quest610.gd).
## WHAT IT TELLS: `jolt(what, hard)` at each of the film's jolts (for sound: none is played here), `gate_open` as he may step out,
## `done` when he stands in the hall and the cage is as `show_after` has it.
extends Node2D

signal jolt(what: String, hard: float)
signal gate_open
signal done

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/town/cage"
## (the landing's hold, seconds: Movement 7; how hard the hardest jolt kicks the screen, hero.gd kick; none under KICK_FROM)
const FREEZE := 0.1
const KICK := 12.0
const KICK_FROM := 0.35
## (he walks out of the gate: how far, in tiles toward +y; at what share of his pace; then he looks up the hall)
const STEP_OUT := 1.05
const STEP_PACE := 0.5
const FACE_IN_CAGE := Vector2(0, 1)
const FACE_OUT := Vector2(-0.7071, -0.7071)
## (how far the cage's front sorts before its middle, in tiles: he walks out through it, and is over it once he is clear of it)
const FRONT := 0.3
const BACK := 0.002
## (the soft shadow under what stands: the look's own picture, looks/town_pics.json)
const SHADOW_SHEET := "res://assets/looks/town.png"
const SHADOW_PICS := "res://assets/looks/town_pics.json"

## (THE TOWN PAINTED ANEW, town_anew.gd: it shows the hatch and the cage in place of the pictures here, by this same clock; or null)
var anew = null
var stands: Node2D           # the depth-sorted layer
var flats: Node2D            # what lies on the floor
var at := Vector2(20.5, 18.5)
## ("": not laid yet; "before", "rising", "after")
var state := ""
var hero = null
var frame := 0
## (the film's own: its length in frames, the frame he may step out on, its lift this frame)
var frames := 0
var lift := 0.0

var _stills := {}
var _stills_tex: Texture2D
var _film := {}
var _film_tex: Texture2D = null
var _flat: Sprite2D
var _shadow: Sprite2D
var _back: Sprite2D
var _front: Sprite2D
var _t := 0.0
var _wait := 0.0
var _hold := 0.0
var _told := -1
var _stepping := false
var _stepped := false
var _hatch := {}


func _ready() -> void:
	_stills = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/stills.json"))
	_stills_tex = load(DIR + "/stills.png")
	_hatch = _stills["hatch"]
	var top := Iso.to_screen(at.x, at.y)
	var d := at.x + at.y
	_shadow = _sprite(flats, top, top.y)
	_flat = _sprite(flats, top, top.y)
	_back = _sprite(stands, top, (d - BACK) * Iso.HH)
	_front = _sprite(stands, top, (d + FRONT) * Iso.HH)
	var sp = JSON.parse_string(FileAccess.get_file_as_string(SHADOW_PICS)).get("soft shadow")
	if sp != null:
		_shadow.texture = load(SHADOW_SHEET) if anew == null else null
		_shadow.region_rect = Rect2(sp[0], sp[1], sp[2], sp[3])
		_shadow.offset = -Vector2(sp[4], sp[5])
	_shadow.visible = false
	if state == "before":
		show_before()
	else:
		show_after()


## A sprite of ours at the shaft's middle, sorted at screen height `y` (its picture hung from the floor's point all the same).
func _sprite(layer: Node2D, top: Vector2, y: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.position = Vector2(top.x, y)
	s.set_meta("dy", top.y - y)
	s.visible = false
	layer.add_child(s)
	return s


func _pic(s: Sprite2D, tex: Texture2D, pics: Array, i: int) -> void:
	if i < 0:
		s.visible = false
		return
	var p: Array = pics[i]
	s.texture = tex
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = Vector2(float(p[4]), float(p[5]) + float(s.get_meta("dy")))
	s.visible = true


func _still(which: String) -> void:
	if anew != null:
		anew.show_cage(0.0 if which == "before" else 1.0, null if which == "before" else 0.0, 1.0)
		return
	var w: Dictionary = _stills[which]
	_pic(_flat, _stills_tex, _stills["pics"], int(w["flat"]))
	_pic(_back, _stills_tex, _stills["pics"], int(w["back"]))
	_pic(_front, _stills_tex, _stills["pics"], int(w["front"]))


## The corner before the ride: the hatch shut, no cage.
func show_before() -> void:
	_let_go()
	state = "before"
	_still("before")
	_shadow.visible = false


## The corner after it: the cage standing over the open hatch.
func show_after() -> void:
	_let_go()
	state = "after"
	_still("after")
	_shadow.visible = _shadow.texture != null and anew == null
	_shadow.modulate.a = 1.0


## THE FILM: `h` comes up in the cage and steps out. `wait`: seconds on the shut hatch first (a curtain lifting).
func play(h, wait := 0.0) -> void:
	_let_go()
	_film = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/film.json"))
	_film_tex = load(DIR + "/film.png")
	frames = int(_film["frames"])
	hero = h
	state = "rising"
	_t = 0.0
	_wait = wait
	_hold = 0.0
	_told = -1
	_stepping = false
	_stepped = false
	frame = 0
	if hero != null:
		hero.world = at
		hero.face = FACE_IN_CAGE
		hero.scene_pace = 0.0001
	_show_frame()


## The film broken off or over: the hero his own again, its sheet let go of.
func _let_go() -> void:
	if hero != null and is_instance_valid(hero):
		hero.ride_end()
		hero.scene_pace = 0.0
	hero = null
	_film = {}
	_film_tex = null


func _process(dt: float) -> void:
	if state != "rising":
		return
	if _wait > 0.0:
		_wait -= dt
		_show_frame()
		return
	if _hold > 0.0:
		_hold -= dt
	else:
		_t += dt
	var fps := float(_film["fps"])
	var f := mini(frames - 1, int(_t * fps + 0.001))
	# (its jolts, each told once, as its frame comes; the landing held)
	for j in _film["jolts"]:
		var jf := int(j[0])
		if jf > _told and jf <= f:
			frame = jf
			jolt.emit(str(j[1]), float(j[2]))
			if hero != null and float(j[2]) >= KICK_FROM:
				hero.kick(KICK * float(j[2]))
			if jf == int(_film["beats"]["lands"]):
				_hold = FREEZE
				f = jf
				_t = (float(jf) + 0.5) / fps
	_told = maxi(_told, f)
	frame = f
	_show_frame()
	if hero == null:
		if frame >= frames - 1:
			_finish()
		return
	# HE STEPS OUT as the gate stands open, and turns to look up the hall
	if not _stepping and not _stepped and frame >= int(_film["beats"]["steps"]):
		_stepping = true
		gate_open.emit()
	if _stepping:
		hero.scene_pace = STEP_PACE
		hero.ride_way = Vector2(0, 1)
		if hero.world.y >= at.y + STEP_OUT:
			_stepping = false
			_stepped = true
			hero.ride_way = Vector2.ZERO
			hero.scene_pace = 0.0001
			hero.face = FACE_OUT
	if _stepped and frame >= frames - 1:
		_finish()


func _finish() -> void:
	show_after()
	done.emit()


func _show_frame() -> void:
	var pics: Array = _film["pics"]
	lift = float(_film["lift"][frame])
	if anew != null:
		var B: Dictionary = _film["beats"]
		anew.show_cage(clampf(float(_film["open"][frame]) / 23.0, 0.0, 1.0), lift, clampf((frame - float(B["gateFrom"])) / (float(B["gateTo"]) - float(B["gateFrom"])), 0.0, 1.0))
	else:
		_pic(_flat, _film_tex, pics, int(_film["flat"][frame]))
		_pic(_back, _film_tex, pics, int(_film["back"][frame]))
		_pic(_front, _film_tex, pics, int(_film["front"][frame]))
	# (its shadow comes with it, out of the shaft)
	_shadow.visible = _shadow.texture != null and lift > -40.0 and anew == null
	_shadow.modulate.a = clampf(1.0 + lift / 40.0, 0.0, 1.0)
	if hero != null and not _stepping and not _stepped:
		hero.world = at
		hero.ride(lift, _under(lift))


## What of him is not drawn while the cage's floor is under the hall's: everything below the floor where he stands, but for what
## is seen down the hatch's mouth (its near half, a diamond's lower half on the screen). Three blocks of six corners, clockwise
## (hide_clip.gd), picture pixels.
func _under(lift_now: float) -> PackedVector2Array:
	if lift_now >= 0.0:
		return PackedVector2Array()
	var c := Iso.to_screen(at.x, at.y)
	var pit := float(_hatch["pit"])
	var hw := pit * 1.6
	var hh := pit * 0.8
	var far := 600.0
	return PackedVector2Array([
		# under the mouth's near corner, all of it
		Vector2(c.x - far, c.y + hh), Vector2(c.x, c.y + hh), Vector2(c.x + far, c.y + hh), Vector2(c.x + far, c.y + far), Vector2(c.x, c.y + far), Vector2(c.x - far, c.y + far),
		# left of the mouth's near left edge
		Vector2(c.x - far, c.y), Vector2(c.x - hw, c.y), Vector2(c.x - hw, c.y), Vector2(c.x, c.y + hh), Vector2(c.x - far, c.y + hh), Vector2(c.x - far, c.y + hh),
		# right of its near right edge
		Vector2(c.x + hw, c.y), Vector2(c.x + far, c.y), Vector2(c.x + far, c.y + hh), Vector2(c.x, c.y + hh), Vector2(c.x, c.y + hh), Vector2(c.x + hw, c.y),
	])
