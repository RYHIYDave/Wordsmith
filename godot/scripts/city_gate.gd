## THE CITY TOWN'S MOMENTS, THE GATEHOUSE'S TWO (the Art and Build lane's, 5 Dec 2026). His words, 3 Dec 2026: “I'd like to get
## some ideas for the city town and, like the prison town, have moments that interact with the town to move the story and the
## levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it for the city
## town.” The ideas: docs/gameplay/city_town_moments.md (design/city-town-moments); his pick, 4 Dec 2026: “Our 4 picks
## (Recommended)”. These are its moments 1 and 3, made as the prison town's are (town_stairs.gd, town_cage.gd, town_cage_ride.gd):
## before and after pictures over the camp's recorded look, a film the first time only, one flag each in the save, one line.
##
##   MOMENT 1, THE GATE DROPS BEHIND HIM (`loot.gate_dropped`, saved `gateDropped`): his first time into the camp from floor 10 the
##     portcullis stands raised in the wall over the arch. He walks in from the arch's mouth, his hands off him (about a second);
##     it judders, drops in a flash, smashes its spikes into the ground (the screen kicked, everything held a tenth of a second:
##     his rulebook, Movement 7), bounces and settles, dust bursting out through the arch, grit falling from its crown; he turns to
##     look back; the bar is run out of the left jamb and drops home. One line: "The gate falls shut behind you. The camp is yours
##     now." From then on it stands down and barred. The gate's tiles were shut already: nothing is opened or shut by it.
##   MOMENT 3, THE ORDER'S BANNER COMES DOWN (`loot.banner`, saved `banner`: "" the Order's up, "due" the Crier beaten (ways.gd, as
##     floor 11's boss falls), "down"): until then the gatehouse flies the Silent Order's black banner, the city's arms inked over,
##     a shard of the dome glowing pink in the right tower (floor 11's own gate); after, the city's slate-blue banner with its
##     cream book, the arms clean, no shard, no light. The first time he is home after, as he comes within FALL_SEEN tiles of the
##     gate: the shard's light gutters and dies, the dead glass drops and breaks at the tower's foot, the black banner is torn down
##     and folds up on the ground, the city's own is let down from its rod (3 s; his hands his own). One line: "The Order's banner
##     is down. Vellum flies its own colours." What fell lies there until he leaves.
## THE PICTURES are the game's own (art/city_gate_moments.ts, the gate of art/floor11.ts cityGate told otherwise), brought by
## tools/godot_city_gate.ts: assets/camp_gate/gate.png + gate.json, the gate in layers over one base: the base laid in place of the
## look's own picture of the gate (`lay`, as the look is laid), the banner's layer and the portcullis's layer stood just in front
## of it, the shard's light added over the dusk.
## THE SWITCH: CITY_MOMENTS_GATE, off until his yes to the pictures (`--citymomentsgate=1` on for a run). Off, the camp's gate is
## the look's own, as it was. The flags are kept whether it is on or off, so a hero who comes in before it goes on never sees a
## film late. Checked: check_city_gate.gd (`--only=citygate`).
extends Node2D

## PICTURES FIRST: off until his yes.
const CITY_MOMENTS_GATE := false
static var arg := false

const DIR := "res://assets/camp_gate"
const HH := 16.0
## (where the camp's gate stands, its layout's piece: the look's item is found by it)
const GATE_AT := Vector2(11.4, 22.5)
## (MOMENT 1: where he is set down in the arch's mouth, and how far in he walks before it drops; his pace walking in)
const WALK_FROM := 12.35
const WALK_TO := 15.8
const WALK_PACE := 0.55
## (the portcullis's own sound has its slam this far in; the screen's kick as it lands; the landing's hold)
const SLAM_LEAD := 0.5
const KICK := 13.0
const FREEZE := 0.1
## (MOMENT 3: seen within this many tiles of the gate, and not before he has been home this long)
const FALL_SEEN := 9.0
const FALL_AFTER := 1.0
## (THE EYE ON IT: while a moment plays the view leans (hero.gd `lean`, the eyrie's) so that what moves stands at a set place on
## the screen, clear of the line at the top: LEAN_AT, from the gate's anchor, is what it looks at; LEAN_SCREEN, from the view's
## middle, where that stands, in the view's pixels; at most LEAN_MOST, eased in and back out. The walk in is framed already under the
## curtain; the fall from his coming home)
const LEAN_AT := {"walk": Vector2(0, -75), "drop": Vector2(0, -75), "fall": Vector2(-10, -75)}
const LEAN_SCREEN := {"walk": Vector2(-200, -40), "drop": Vector2(-200, -40), "fall": Vector2(-120, -30)}
const LEAN_MOST := 400.0
const LEAN_EASE := 2.5
const DROP_LINE := "The gate falls shut behind you. The camp is yours now."
const FALL_LINE := "The Order's banner is down. Vellum flies its own colours."
const LINE_COLOR := Color("#f0e8ff")

signal done(what: String)

var main
var look
var hero
var sfx
var J := {}
var _tex: Texture2D
var _gate: Sprite2D
var _at := Vector2.ZERO
var _d := 0.0
var _banner: Sprite2D
var _port: Sprite2D
var _glow: Sprite2D
## ("order" or "city"; "raised" or "shut"; the film playing: "", "walk", "drop", "fall")
var banner := "order"
var port := "shut"
var film := ""
var frame := 0
var fall_due := false
## (for the checks: the jolts told [film, frame, what], the lines said)
var told: Array = []
var said: Array = []
var _t := 0.0
var _ft := 0.0
var _wait := 0.0
var _hold := 0.0
var _told := -1
var _glow_a := 1.0
var _leaning := false


static func on() -> bool:
	return CITY_MOMENTS_GATE or arg


## The camp's look `lk` (look.gd, format 2, its pictures read and nothing laid yet): its own picture of the city gate swapped for
## the base, the layers' pictures put among its own (`cg_<n>`). The look's item is marked for `city_gate.gd` to find (its meta).
static func lay(lk) -> bool:
	if not FileAccess.file_exists(DIR + "/gate.json"):
		return false
	var G: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/gate.json"))
	var tex: Texture2D = load(DIR + "/gate.png")
	var sx := (GATE_AT.x - GATE_AT.y) * 16.0
	var sy := (GATE_AT.x + GATE_AT.y) * 8.0
	var items: Array = lk.data["items"]
	for i in items.size():
		var it: Dictionary = items[i]
		if it.has("g") or absf(float(it["x"]) - sx) > 2.0 or absf(float(it["y"]) - sy) > 2.0:
			continue
		var f: Array = it["f"]
		if f.size() != 1 or not lk._pics.has(str(f[0])) or (lk._pics[str(f[0])]["rect"] as Rect2).size != Vector2(290, 380):
			continue
		var pics: Array = G["pics"]
		for n in pics.size():
			var p: Array = pics[n]
			lk._pics["cg_%d" % n] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(-float(p[4]), -float(p[5])), "sheet": tex}
		it["f"] = ["cg_%d" % int(G["base"])]
		lk.set_meta("city_gate_item", i)
		return true
	return false


func _ready() -> void:
	J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/gate.json"))
	_tex = load(DIR + "/gate.png")
	var i: int = look.get_meta("city_gate_item")
	_gate = look._s_node[i]
	var it: Dictionary = look.data["items"][i]
	_at = Vector2(float(it["x"]), float(it["y"])) * 2.0
	_d = float(it["d"])
	_banner = _layer(0.001)
	_port = _layer(0.002)
	# the shard's light, added over the dusk as the look's own glows are
	_glow = Sprite2D.new()
	var g: Dictionary = J["glow"]
	var gp: Array = J["pics"][int(g["pic"])]
	_glow.texture = _tex
	_glow.region_enabled = true
	_glow.region_rect = Rect2(gp[0], gp[1], gp[2], gp[3])
	_glow.material = look._add
	_glow.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_glow.position = _at + Vector2(float(g["x"]), float(g["y"]))
	_glow.scale = Vector2.ONE * float(g["size"]) / float(gp[2])
	if look._glow_root != null and is_instance_valid(look._glow_root):
		look._glow_root.add_child(_glow)
	else:
		_glow.z_index = 51
		add_child(_glow)
	_show_still()


## A sprite standing just in front of the gate (`dd` of depth past it), as the look stands its own things.
func _layer(dd: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture = _tex
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.position = Vector2(_at.x, (_d + dd) * HH)
	s.set_meta("dy", _at.y - (_d + dd) * HH)
	look._stand(s)
	return s


func _pic(s: Sprite2D, i: int) -> void:
	if i < 0:
		s.visible = false
		return
	var p: Array = J["pics"][i]
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = Vector2(float(p[4]), float(p[5]) + float(s.get_meta("dy")))
	s.visible = true


func _show_still() -> void:
	_pic(_banner, int(J["banner"][banner]))
	_pic(_port, int(J["port"][port]))
	_glow_a = 1.0 if banner == "order" else 0.0
	_show_glow()


func _show_glow() -> void:
	_glow.modulate.a = clampf(float(J["glow"]["a"]) * _glow_a, 0.0, 1.0)
	_glow.visible = _glow_a > 0.0


## MOMENT 1: `h` walks in from the arch's mouth (after `wait`, the curtain lifting), and the gate drops behind him.
func play_drop(h, wait := 0.0) -> void:
	hero = h
	port = "raised"
	_show_still()
	film = "walk"
	_wait = wait
	_t = 0.0
	if hero != null:
		hero.world = Vector2(WALK_FROM, GATE_AT.y)
		hero.position = preload("res://scripts/iso.gd").to_screen(hero.world.x, hero.world.y)
		hero.face = Vector2(1, 0)
		hero.scene_pace = 0.0001


func _process(dt: float) -> void:
	_lean(dt)
	match film:
		"walk":
			_walk(dt)
		"drop", "fall":
			_film(dt)
		"":
			if fall_due and hero != null and is_instance_valid(hero) and hero.alive:
				_t += dt
				if _t >= FALL_AFTER and hero.world.distance_to(GATE_AT) <= FALL_SEEN:
					_begin("fall")


## The view leant toward the film playing, and back to him after (only while it is ours to lean).
func _lean(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	var to := Vector2.ZERO
	var on := film
	if on == "" and fall_due and hero.alive and hero.world.distance_to(GATE_AT) <= FALL_SEEN:
		on = "fall"
	if LEAN_AT.has(on):
		to = ((_at + LEAN_AT[on]) - hero.position - LEAN_SCREEN[on]).limit_length(LEAN_MOST)
		_leaning = true
	if not _leaning:
		return
	# (under the curtain it is framed at once: nothing seen to swing)
	if on == "walk" and _wait > 0.0:
		hero.lean = to
	else:
		hero.lean = hero.lean.lerp(to, 1.0 - exp(-dt * LEAN_EASE))
	if to == Vector2.ZERO and hero.lean.length() < 0.5:
		hero.lean = Vector2.ZERO
		_leaning = false


func _walk(dt: float) -> void:
	if _wait > 0.0:
		_wait -= dt
		return
	_t += dt
	hero.scene_pace = WALK_PACE
	hero.auto_dir = Vector2(16, 8).normalized()
	if hero.world.x >= WALK_TO or _t > 3.0:
		hero.auto_dir = Vector2.ZERO
		hero.scene_pace = 0.0001
		# (the portcullis's sound begun ahead: its chain, then its slam on the landing's frame)
		var lands := float(J["drop"]["beats"]["lands"]) / float(J["drop"]["fps"])
		_play("portcullis", 0.9)
		_begin("drop", maxf(0.0, SLAM_LEAD - lands))


func _begin(which: String, wait := 0.0) -> void:
	film = which
	frame = 0
	_ft = 0.0
	_wait = wait
	_hold = 0.0
	_told = -1
	_show_frame()


func _film(dt: float) -> void:
	if _wait > 0.0:
		_wait -= dt
		return
	var F: Dictionary = J[film]
	if _hold > 0.0:
		_hold -= dt
	else:
		_ft += dt
	var n: int = (F["frames"] as Array).size()
	var f := mini(n - 1, int(_ft * float(F["fps"]) + 0.001))
	for j in F["jolts"]:
		var jf := int(j[0])
		if jf > _told and jf <= f:
			_jolt(str(j[1]), float(j[2]), jf)
			if film == "drop" and jf == int(F["beats"]["lands"]):
				_hold = FREEZE
				f = jf
				_ft = (float(jf) + 0.5) / float(F["fps"])
	_told = maxi(_told, f)
	frame = f
	_show_frame()
	if film == "drop" and hero != null and f == int(F["beats"]["lands"]) + 4:
		# (he turns to look back at it)
		hero.face = Vector2(-1, 0)
	# (its line at its end, not over the gate as it moves)
	if film == "fall" and f == int(F["beats"]["cityDown"]) and not said.has(FALL_LINE):
		_say(FALL_LINE)
	if f >= n - 1:
		_end()


func _show_frame() -> void:
	var F: Dictionary = J[film]
	var i: int = int(F["frames"][frame])
	if film == "drop":
		_pic(_port, i)
	else:
		_pic(_banner, i)
		_glow_a = float(F["glow"][frame])
		_show_glow()


## A jolt of a film: its sound, and the screen kicked on the hard ones.
func _jolt(what: String, hard: float, f: int) -> void:
	told.append([film, f, what])
	if hero != null and hard >= 0.35:
		hero.kick(KICK * hard)
	match what:
		"its bounce lands":
			_play("slam", 0.35)
		"the bar drops home":
			_play("slam", 0.7)
		"the shard breaks on the stones":
			_play("break_glass", 0.45)
		"the first tie cut":
			_play("gust", 0.35)


func _play(what: String, vol: float) -> void:
	if sfx != null:
		sfx.play(what, linear_to_db(vol))


func _say(line: String) -> void:
	said.append(line)
	if main != null and main.loot != null:
		main.loot.say(line, LINE_COLOR)


func _end() -> void:
	var what := film
	film = ""
	if what == "drop":
		_say(DROP_LINE)
		port = "shut"
		_pic(_port, int(J["port"]["shut"]))
		if hero != null and is_instance_valid(hero):
			hero.scene_pace = 0.0
			hero.auto_dir = Vector2.ZERO
	else:
		# (what fell lies there until he leaves: the film's last picture kept; the city's banner up, no light)
		banner = "city"
		fall_due = false
		_glow_a = 0.0
		_show_glow()
	done.emit(what)
	if main != null:
		main.save_now()


## He has come into the camp (main.gd go_to, the camp laid, the curtain still drawn): the flags as they now are, kept whether the
## switch is on or not; with it on, the first time through the gate from floor 10, the drop; the Crier beaten, the banner's fall
## waiting to be seen.
static func arrive(m, how: String) -> void:
	var loot = m.loot
	var first: bool = how == "in_gate" and not loot.gate_dropped
	loot.gate_dropped = true
	var due := banner_due(m)
	if due:
		loot.banner = "down"
	var g = m.town.city_gate if m.town != null else null
	if not on() or g == null:
		return
	g.main = m
	g.sfx = m.sfx
	g.hero = m.hero
	if first:
		g.play_drop(m.hero, m.CURTAIN)
	elif g.port != "shut":
		# (come in any other way the first time: it is down)
		g.port = "shut"
		g._show_still()
	if due:
		g.fall_due = true


## Whether the Order's banner is yet to be seen coming down: the Crier beaten (ways.gd), or a hero past him from before the flag.
static func banner_due(m) -> bool:
	var b: String = m.loot.banner
	return b == "due" or (b == "" and (int(m.loot.cleared) >= 11 or int(m.way_depth) >= 12))
