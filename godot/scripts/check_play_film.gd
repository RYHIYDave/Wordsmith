## THE NEW WAY TO PLAY, FILMED FROM ONE PLAYING (tools/play_film.py): the hero cards, town, floor 2 played to its end by the daily floor's own
## player (check_daily_walk.gd: he can be hurt and can fall), home, what he brought, the Day Stone, some of today's floor. Nobody is helped:
## no life taken off a boss, nothing kept from hurting him, no one set down anywhere. EVERY picture of it is kept as the phone shows it
## (fr_<n>.jpg), n the picture of Godot's own film, whose sound goes with it; PLAYFILM <what> <n> marks what happens, for the cutting.
extends "res://scripts/daily/check_daily_walk.gd"

static var stage := 0
static var rec := false
static var last_said := ""
var dir2 := ""
var R


## (what the player asks of a day's try, for his own floor)
class Until extends RefCounted:
	var film
	var secs := 1e9
	var t0 := 0.0
	var clock: float:
		get: return film.M.daily.clock if film.M.daily != null else Engine.get_frames_drawn() / 30.0
	var done: bool:
		get: return (film.M.daily.done if film.M.daily != null else film.M.is_home(film.M.place)) or Engine.get_frames_drawn() / 30.0 - t0 > secs
	func in_scene() -> bool:
		if film.M.daily != null:
			return film.M.daily.in_scene()
		var c = preload("res://scripts/boss_cine.gd")._on
		return film.h.scene_pace > 0.0 or (c != null and is_instance_valid(c) and not c.waiting and not c._out)
	func fell_at() -> String:
		return "on the floor"


func _mark(what: String) -> void:
	if what != last_said:
		last_said = what
		print("PLAYFILM %s %d" % [what, Engine.get_frames_drawn()])


func _keep() -> void:
	if rec and is_instance_valid(M):
		M.get_viewport().get_texture().get_image().save_jpg("%s/fr_%06d.jpg" % [dir2, Engine.get_frames_drawn()], 0.9)
		_watch()


## (what is to be seen just now)
func _watch() -> void:
	if M._title != null or M._monsters == null or not is_instance_valid(h):
		return
	if M.is_home(M.place):
		return
	var b = _the_boss()
	var w = M.home_way
	if not h.alive:
		_mark("fallen_%s" % R.state)
	elif over != null and over.in_scene():
		_mark("scene")
	elif w != null and is_instance_valid(w) and w.state != "" and (b == null or w.open()):
		_mark("way_%s" % w.state)
	elif b != null and not b.waits and b.state != "sleep" and b.world.distance_to(h.world) < 14.0:
		_mark("boss_low" if b.life < b.max_life * 0.25 else "boss")
	else:
		var near := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 5.0:
				near += 1
		_mark("fight%d" % mini(near, 6))


func _go(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if until.is_valid() and until.call():
			return true
	return false


func _walk_there(at: Vector2, near: float, most: float) -> void:
	var t := 0.0
	while t < most and h.world.distance_to(at) > near and not M._going:
		_go_by(_route(at, t), at)
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir2 = d
	R = M._revive
	over = Until.new()
	over.film = self
	RenderingServer.frame_post_draw.connect(_keep)
	rec = DisplayServer.get_name() != "headless"
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	await call("_stage%d" % stage)
	RenderingServer.frame_post_draw.disconnect(_keep)


func _stage0() -> void:
	M.loot.taught = true
	h.walked = 1000.0
	var ts = M._title.get_child(0)
	_mark("title")
	await _go(2.0)
	M.sfx.play("click")
	ts.open_cards()
	_mark("cards")
	await _go(1.6)
	for c in ["demon", "tinkerer", "warrior"]:
		ts.cards.chosen = c
		M.sfx.play("click")
		_mark("card_" + c)
		await _go(4.0 if c != "warrior" else 1.6)
	M.sfx.play("click")
	M._resume()
	_mark("town")
	await _go(2.0)
	_mark("town_walk")
	await _walk_there(M._way.at, 0.3, 14.0)
	_mark("town_way")
	await _go(1.8)
	M._way.warp()
	await _go(5.0, func() -> bool: return M.place.begins_with("floor") and not M._going)
	_mark("floor")
	h.unhurt = false
	over.t0 = Engine.get_frames_drawn() / 30.0
	var got: Dictionary = await race(M, h)
	print("PLAYFILM RACE %s" % got)
	if not rec and M._arg("whole") != "1":
		M.get_tree().quit()
		return
	await _go(6.0, func() -> bool: return M.is_home(M.place) and not M._going and h.scene_pace == 0.0)
	_mark("home")
	await _go(2.5)
	M._inv.toggle()
	_mark("brought")
	await _go(4.0)
	M._inv.toggle()
	_mark("home2")
	var st: Vector2 = Vector2.INF
	for s in M.town.data["stations"]:
		if str(s["kind"]) == "daystone":
			st = Vector2(float(s["x"]), float(s["y"]))
	if st == Vector2.INF:
		st = M.town.day_stone.at if M.town.get("day_stone") != null else M._way.at
	await _walk_there(M._free_near(st + Vector2(0.15, 1.4)), 0.3, 14.0)
	_mark("stone")
	h._turn(Vector2(-0.3, -1).normalized())
	await _go(1.5)
	M.town._do("daystone")
	M.get_node("DailyPanel").get_child(0).do("play")
	_mark("panel")
	await _go(4.0)
	stage = 1
	for q in M.get_tree().root.find_children("*", "Control", true, false):
		if q.get_script() == preload("res://scripts/daily/daily_panel.gd"):
			q.do("go")
	await M.tree_exited


func _stage1() -> void:
	_mark("today")
	await _go(1.2)
	h.unhurt = false
	over.t0 = Engine.get_frames_drawn() / 30.0
	over.secs = 75.0
	await race(M, h)
	_mark("end")
	rec = false
	M.get_tree().quit()
