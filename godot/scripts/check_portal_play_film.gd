## THE PORTAL RUN, FILMED FROM ONE PLAYING (`--only=playfilm --portalrun=1`, tools/portal_play_film.py): thrown home from level 1, the first talk, the
## word, through the wheel into level 2, played to its boss's fall by the daily floor's own player (check_daily_walk.gd: he can be hurt and can fall),
## home, the wheel again for the next; then, two levels on, before the fifth: the line, the black stone, the big boss's place, his fight begun.
## Nobody is helped: no life taken off a boss, nothing kept from hurting him. Between, the hero is given what a hero of that level has (trials.json).
## WHAT IS NOT SHOWN IS NOT DRAWN (`_draw_on`): the way between the level's beginning and its boss; so every picture is named by the frame of the
## game's own clock, which its sound keeps too (Engine.get_process_frames).
extends "res://scripts/check_play_film.gd"

const PR := preload("res://scripts/portal_run.gd")
const TownTalk := preload("res://scripts/town_talk.gd")
var drawn := true
var _seen_level := 0.0
var _boss_since := -1.0
var _fell := -1.0
var _most := INF


## (its clock: drawn or not)
class Till extends RefCounted:
	var film
	var secs := 1e9
	var t0 := 0.0
	var clock: float:
		get: return Engine.get_process_frames() / 30.0
	var done: bool:
		get: return film.M.is_home(film.M.place) or clock - t0 > secs or film.enough
	func in_scene() -> bool:
		var c = preload("res://scripts/boss_cine.gd")._on
		return film.h.scene_pace > 0.0 or (c != null and is_instance_valid(c) and not c.waiting and not c._out)
	func fell_at() -> String:
		return "on the level"


var enough := false


func _mark(what: String) -> void:
	if what != last_said:
		last_said = what
		print("PLAYFILM %s %d" % [what, Engine.get_process_frames()])


func _keep() -> void:
	if rec and drawn and is_instance_valid(M):
		M.get_viewport().get_texture().get_image().save_jpg("%s/fr_%06d.jpg" % [dir2, Engine.get_process_frames()], 0.9)


func _draw_on(yes: bool) -> void:
	drawn = yes
	if rec:
		RenderingServer.render_loop_enabled = yes


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir2 = d
	R = M._revive
	over = Till.new()
	over.film = self
	RenderingServer.frame_post_draw.connect(_keep)
	rec = DisplayServer.get_name() != "headless"
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	await _film()
	RenderingServer.frame_post_draw.disconnect(_keep)
	RenderingServer.render_loop_enabled = true
	print("PLAYFILM DONE")
	M.get_tree().quit()


## What a hero of level `n` has: his level, his points, his gear.
func _kit(n: int) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["trials"]["warrior"][str(n)]


func _run(n: int, more: Dictionary) -> void:
	var k := _kit(n)
	var r := {"cls": "warrior", "mode": "normal", "level": k["level"], "attrs": k["attrs"], "gear": k["gear"], "bag": [], "gold": 60, "xp": 0, "points": 0, "way": n, "cleared": n - 1, "depth": n, "oneLife": true, "caved": true}
	r.merge(more, true)
	M.set_class("warrior", true)
	preload("res://scripts/save.gd").restore_run(M, r)
	M.loot.taught = true
	h.walked = 1000.0


## His thumb: straight there, round what stands in the way.
func _to(at: Vector2, near := 0.35, most := 8.0) -> void:
	await _walk_there(at, near, most)


func _free_of_words() -> bool:
	return M._speech.talk_line.is_empty()


func _film() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 3)
	M._title_down()
	_draw_on(false)
	# THE FIRST VISIT: level 1 behind him, its stone in his hand; the wheel throws him home
	_run(2, {"ring": false, "quest": "heart", "body": true, "asked": false})
	M.portal = PR.fresh()
	M.portal["deck"] = ["pinewood", "furnace", "garden"] + (M.portal["deck"] as Array).filter(func(c): return not c in ["pinewood", "furnace", "garden"])
	PR.home(M, 1)
	TownTalk.won(M, 1, "prison")
	M._build("floor1", "way")
	await _go(0.5)
	M._hud.floor_card = {}
	M.loot.msgs.clear()
	M._into_light()
	_draw_on(true)
	_mark("first_home")
	h.unhurt = false
	await _go(8.0, func() -> bool: return M.town.way_out.settled() and h.visible)
	await _go(0.5)
	var smith: Vector2 = M.town.smith_at()
	for q in [Vector2(12.1, 10.4), Vector2(12.3, 13.4), Vector2(12.2, 15.0), smith + Vector2(1.4, 0.3)]:
		await _to(q, 0.3, 4.0)
		print("PLAYFILM    he at %s, bound for %s" % [h.world, q])
	h._turn((smith - h.world).normalized())
	await _go(0.5)
	_mark("talk")
	print("PLAYFILM    he at %s, asked for %s, paused %s, open \"%s\", pace %s, alive %s" % [h.world, M.town.prompt, M.get_tree().paused, M._mini.open, h.scene_pace, h.alive])
	M.town._do(M.town.prompt[1])
	await M.get_tree().process_frame
	while M.talk_up():
		var line := str(M.talk.lines[M.talk.at])
		await _go(1.0 + line.length() * 0.026)
		M.talk.on()
		await M.get_tree().process_frame
	_mark("ring")
	await _go(7.0, func() -> bool: return M._inv.visible)
	_mark("word")
	await _go(1.3)
	var w: String = M.loot.offered if M.loot.offered != "" else M.loot.first_word()
	h.loadout.put(0, "front", w)
	M.loot.words[w] = maxi(0, int(M.loot.words.get(w, 0)) - 1)
	h.loadout._r[0] = null
	M.sfx.play("rune_write")
	await _go(1.0)
	if M._inv.visible:
		M._inv.toggle()
	await _go(0.2)
	_mark("to_wheel")
	await _through_it("level2")
	await _play_it(20.0, 1e9, "two")
	# HOME, AND THE WHEEL AGAIN
	_mark("home")
	await _go(8.0, func() -> bool: return M.town.way_out.settled() and h.visible)
	await _go(1.0, func() -> bool: return not _free_of_words())
	await _go(4.2)
	_tidy_up()
	await _through_it("level3")
	await _go(3.5)
	_mark("cut3")
	_draw_on(false)
	# TWO LEVELS ON: before the fifth
	var said: Dictionary = M.portal["talk"].duplicate(true)
	_run(5, {"ring": true, "asked": true, "quest": "", "body": true, "words": _kit(5)["words"]})
	for q in [[0, "front"], [1, "front"]]:
		for x in _kit(5)["words"]:
			if h.loadout.problem(q[0], q[1], x) == "" and h.loadout.put(q[0], q[1], x) == "":
				break
	said.merge({"met": true, "trip": true, "wheel": true}, true)
	M.portal = {"level": 5, "card": "lair", "deck": ["garden", "keep", "canyon"], "last": "furnace", "talk": said}
	M._build("town", "start")
	M._arrived()
	h.world = M._free_near(Vector2(M.town.portal.at.x + 1.6, M.town.portal.at.y + 8.0))
	h._place()
	M.loot.msgs.clear()
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	await _go(0.4)
	_draw_on(true)
	_mark("fifth")
	await _go(0.6)
	await _to(Vector2(M.town.portal.at.x + 1.0, M.town.portal.at.y + 5.4), 0.4)
	await _go(4.4)
	await _through_it("level5")
	_most = 16.0
	await _play_it(4.0, 400.0, "five")
	_mark("end")
	await _go(0.5)


func _tidy_up() -> void:
	M.loot.offer = ""
	if M._inv.visible:
		M._inv.toggle()


## Up to the wheel, and through.
func _through_it(name: String) -> void:
	var P = M.town.portal
	# (out of the ring, and round the Day Stone)
	if h.world.distance_to(Vector2(P.at.x, P.at.y)) > 6.5 and h.world.x < 13.0:
		for q in [Vector2(12.2, 15.0), Vector2(12.2, 11.0)]:
			await _to(q, 0.4, 4.0)
	await _to(Vector2(P.at.x - 0.1, P.at.y + (2.7 if h.world.y > P.at.y + 4.0 else 1.9)), 0.3, 12.0)
	h._turn(Vector2(0, -1))
	_mark("wheel_" + name)
	await _go(14.0, func() -> bool: return not M.is_home(M.place))
	_mark(name)


## The level played: `first` seconds of it drawn, then nothing till its boss is awake; `_most`: so many seconds of his fight, and enough.
func _play_it(first: float, most: float, name: String) -> void:
	h.unhurt = false
	enough = false
	_seen_level = 0.0
	_boss_since = -1.0
	_fell = -1.0
	over.t0 = over.clock
	over.secs = most
	var watch := func() -> void:
		if not is_instance_valid(M) or M.is_home(M.place) or M._monsters == null:
			return
		_seen_level += 1.0 / 30.0
		var b = _the_boss()
		var up: bool = b != null and not b.waits and b.state != "sleep" and b.world.distance_to(h.world) < 15.0
		var c = preload("res://scripts/boss_cine.gd")._on
		var scene: bool = c != null and is_instance_valid(c) and not c.waiting
		var way: bool = M.home_way != null and M.home_way.state != ""
		if (up or scene) and _boss_since < 0.0:
			_boss_since = _seen_level
			_mark("boss_" + name)
		if way and _fell < 0.0:
			_fell = _seen_level
			_mark("light_" + name)
		if _seen_level > first and _boss_since < 0.0 and drawn:
			_mark("dark_" + name)
			_draw_on(false)
		if _boss_since >= 0.0 and not drawn:
			_draw_on(true)
		if not h.alive:
			_mark("fallen_%s" % R.state)
		if _boss_since >= 0.0 and _seen_level - _boss_since > _most:
			enough = true
	M.get_tree().process_frame.connect(watch)
	var got: Dictionary = await race(M, h)
	M.get_tree().process_frame.disconnect(watch)
	print("PLAYFILM RACE %s %s" % [name, got])
	_draw_on(true)
