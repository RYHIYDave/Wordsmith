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
## THE SWITCH: CITY_MOMENTS_GATE, ON at his yes to the pictures (5 Dec 2026: “Yes, that's it (Recommended)”; `--citymomentsgate=1`
## on for a run while it was off). Off, the camp's gate is
## the look's own, as it was. The flags are kept whether it is on or off, so a hero who comes in before it goes on never sees a
## film late. Checked: check_city_gate.gd (`--only=citygate`).
extends Node2D

## PICTURES FIRST: ON at his yes to the pictures (5 Dec 2026).
const CITY_MOMENTS_GATE := true
static var arg := false
## (the checks' own: the camp's gate as it was in a run whatever CITY_MOMENTS_GATE says, to set it beside the moments)
static var off := false

const DIR := "res://assets/camp_gate"
const HH := 16.0
## (where the camp's gate stands, its layout's piece: the look's item is found by it)
const GATE_AT := Vector2(11.4, 22.5)
## (MOMENT 1: where he is set down in the arch's mouth, and how far in he walks before it drops; his pace walking in)
const WALK_FROM := 12.35
const WALK_TO := 15.0
const WALK_PACE := 0.55
## (the portcullis's own sound has its slam this far in; the screen's kick as it lands; the landing's hold)
const SLAM_LEAD := 0.5
const KICK := 13.0
const FREEZE := 0.1
## (MOMENT 3: seen within this many tiles of the gate, and not before he has been home this long)
const FALL_SEEN := 9.0
const FALL_AFTER := 1.0
## (THE EYE ON IT, as a film: while a moment plays the buttons go, black bars come across the top and the bottom of the screen
## (the eyrie's film's, act1/quest610.gd), and the view leans (hero.gd `lean`) and draws in (its camera's zoom) so that the gate's
## foot stands at `at` of the screen (a share of its size: near its middle, a little left of it and low, the gate's towers
## clear of the top bar, him in sight to its right); eased in and back out, and set at once while the curtain is drawn)
const FRAME := {
	"walk": {"zoom": 1.3, "at": Vector2(0.45, 0.74)},
	"drop": {"zoom": 1.3, "at": Vector2(0.45, 0.74)},
	"fall": {"zoom": 1.15, "at": Vector2(0.42, 0.67)},
}
const FRAME_EASE := 2.5
const BARS := 0.11
## (THE GATE KEPT IN SIGHT: the houses' bits in front of it seen through, the walls' own oval window (look.gd spot_window), over
## its arch and the ground before it, while a moment plays and whenever he is this near it; its middle above the gate's foot, its
## size, picture pixels)
const SPOT_UP := 70.0
const SPOT_R := Vector2(250, 190)
const SPOT_NEAR := 7.0
const DROP_LINE := "The gate falls shut behind you. The camp is yours now."
const FALL_LINE := "The Order's banner is down. The city of Vellum flies Vellum's colours again."
const LINE_COLOR := Color("#f0e8ff")

signal done(what: String)

var main
## (THE CAMP PAINTED ANEW, camp_anew.gd: it shows the gate and what hangs on it, told here what; or null)
var anew = null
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
var _k := 0.0
var _fr := {}
var _framing := false
var _snap := 0.0
var _hud_was := [true, true]
var _bars: CanvasLayer
var _bar_rects: Array = []


static func on() -> bool:
	return not off and (CITY_MOMENTS_GATE or arg)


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
	if anew != null:
		_at = preload("res://scripts/iso.gd").to_screen(GATE_AT.x, GATE_AT.y)
		_d = GATE_AT.x + GATE_AT.y
		_glow = anew.shard_glow()
		add_child(_glow)
		_show_still()
		return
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
	if anew != null:
		anew.gate_stands(port, banner)
		_glow_a = 1.0 if banner == "order" else 0.0
		_show_glow()
		return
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
	_frame(dt)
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


## What is to be framed now: the film playing, or the banner's fall waiting to be seen as he comes home; "" nothing.
func _framed() -> String:
	if FRAME.has(film):
		return film
	if film == "" and fall_due and hero.alive and hero.world.distance_to(GATE_AT) <= FALL_SEEN:
		return "fall"
	return ""


## The film's frame on the screen: the view drawn in on the gate, the buttons gone and the bars across; the houses in front of the
## gate seen through. All of it let go as it eases back.
func _frame(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	var on := _framed()
	if on != "":
		_fr = FRAME[on]
	var want := 1.0 if on != "" else 0.0
	if want > 0.0 and _snap > 0.0:
		_k = 1.0
	else:
		_k = lerpf(_k, want, 1.0 - exp(-dt * FRAME_EASE))
		if want == 0.0 and _k < 0.01:
			_k = 0.0
	_snap = maxf(0.0, _snap - dt)
	if look != null and is_instance_valid(look):
		var near: bool = on != "" or _k > 0.0 or hero.world.distance_to(GATE_AT) <= SPOT_NEAR
		look.spot_window = {"mid": _at - Vector2(10, SPOT_UP), "r": SPOT_R, "d": _d, "on": near}
	if _k <= 0.0:
		_unframe()
		return
	var cam: Camera2D = hero._cam
	if cam == null:
		return
	if not _framing:
		_framing = true
		_hud_was = [main._hud.visible if main != null and main._hud != null else true, main._mini.visible if main != null and main._mini != null else true]
	var V: Vector2 = get_viewport().get_visible_rect().size
	var z := lerpf(1.0, float(_fr["zoom"]), _k)
	cam.zoom = Vector2(z, z)
	# (the camera's middle for the gate's foot to stand at its place: (foot - middle) * zoom + half the screen = the place)
	var mid: Vector2 = _at - (V * (_fr["at"] as Vector2) - V / 2.0) / z
	hero.lean = (mid - hero.position - Vector2(0, -24)) * _k
	if main != null:
		var showing := want == 0.0
		if main._hud != null:
			main._hud.visible = showing and bool(_hud_was[0])
		if main._mini != null:
			main._mini.visible = showing and bool(_hud_was[1])
	_bars_at(roundf(V.y * BARS * _k), V)


func _bars_at(h: float, V: Vector2) -> void:
	if _bars == null:
		_bars = CanvasLayer.new()
		_bars.layer = 20
		add_child(_bars)
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_bars.add_child(r)
			_bar_rects.append(r)
	for i in 2:
		var r: ColorRect = _bar_rects[i]
		r.visible = h > 0.0
		r.position = Vector2(0, 0 if i == 0 else V.y - h)
		r.size = Vector2(V.x, h)


## The film's frame let go: his view as it was, the buttons back, no bars.
func _unframe() -> void:
	if not _framing:
		return
	_framing = false
	if hero != null and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		if hero._cam != null:
			hero._cam.zoom = Vector2.ONE
	if main != null:
		if main._hud != null:
			main._hud.visible = bool(_hud_was[0])
		if main._mini != null:
			main._mini.visible = bool(_hud_was[1])
	if _bars != null:
		_bars_at(0.0, Vector2.ZERO)


func _exit_tree() -> void:
	_unframe()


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
	if anew != null:
		anew.gate_film(film, frame, F)
		if film == "fall":
			_glow_a = float(F["glow"][frame])
			_show_glow()
		return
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
	if anew != null:
		anew.gate_jolt(what)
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
		if anew != null:
			_show_still()
		else:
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
	g._snap = m.CURTAIN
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
