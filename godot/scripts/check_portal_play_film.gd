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
	if M._arg("whole") != "":
		await _whole()
	else:
		await _film()
	RenderingServer.frame_post_draw.disconnect(_keep)
	RenderingServer.render_loop_enabled = true
	print("PLAYFILM DONE")
	M.get_tree().quit()


## A WHOLE LEVEL IN ONE GO (`--whole=pinewood --lv=2 --cls=warrior`, tools/portal_whole.sh): from its first step to its light, by the same hand, the way's
## wounds and flasks carried into the boss's fight; the hero of that level with his first word and no more. One line, WHOLE.
func _whole() -> void:
	seed(int(M._arg("seed")))
	M._title_down()
	var n := int(M._arg("lv")) if M._arg("lv") != "" else 2
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	_run(n, {"ring": true, "asked": true, "quest": "", "body": true}, cls)
	var w: String = M.loot.first_word()
	h.loadout.put(0, "front", w)
	M.portal = {"level": n, "card": M._arg("whole"), "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M._build("town", "start")
	M._arrived()
	M.go_warp("floor%d" % PR.floor_of(M))
	await _go(0.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	over.t0 = over.clock
	over.secs = 900.0
	_most = INF
	await _play_whole(cls, n, w)


func _play_whole(cls: String, n: int, w: String) -> void:
	var at := {"boss": -1.0, "life": 0.0, "flasks": 0, "falls_way": 0, "fell": 0, "down": false, "by": []}
	# (who took how much of him on the way, in whole lives; the hardest blow)
	var took := {}
	var top := [0.0, ""]
	var seen := [0]
	var watch := func() -> void:
		if not is_instance_valid(M) or M.is_home(M.place):
			return
		while h.blow_log != null and seen[0] < h.blow_log.size():
			var q: Dictionary = h.blow_log[seen[0]]
			seen[0] += 1
			var k := (float(q.get("dmg", 0.0)) + float(q.get("barrier", 0.0))) / maxf(1.0, h.max_life + h.max_barrier)
			var by = q.get("by")
			var who: String = str(by.kind) if by != null and is_instance_valid(by) else str(h.struck_by)
			if at["boss"] < 0.0:
				took[who] = snappedf(float(took.get(who, 0.0)) + k, 0.01)
			if k > float(top[0]):
				top[0] = snappedf(k, 0.001)
				top[1] = who
		var b = _the_boss()
		if at["boss"] < 0.0 and b != null and not b.waits and b.state != "sleep" and b.world.distance_to(h.world) < 15.0:
			at["boss"] = over.clock - over.t0
			at["life"] = snappedf((h.life + h.barrier) / (h.max_life + h.max_barrier), 0.01)
			at["flasks"] = M.loot.potions
			at["falls_way"] = at["fell"]
		if not h.alive and not at["down"]:
			at["down"] = true
			at["fell"] += 1
			at["by"].append(M.OneLife.killed_line(h))
			if at["fell"] >= 2:
				enough = true
		elif h.alive:
			at["down"] = false
		if M.home_way != null and M.home_way.state != "":
			enough = true
	M.get_tree().process_frame.connect(watch)
	var got: Dictionary = await race(M, h)
	M.get_tree().process_frame.disconnect(watch)
	# (neither won nor fallen for good: he stood still somewhere; where, and what is about him)
	if at["fell"] < 2 and not (M.home_way != null and M.home_way.state != ""):
		print("WHOLE STOOD at %s; about him %s" % [h.world, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 10.0).map(func(m): return "%s %s %s%s" % [m.kind, m.world, m.state, "" if M._monsters.sees(h.world, m.world) else " (not seen)"])])
	print("WHOLE " + JSON.stringify({"card": M._arg("whole"), "n": n, "cls": cls, "word": w, "seed": M._arg("seed"), "won": M.home_way != null and M.home_way.state != "", "falls": at["fell"], "falls_way": at["falls_way"], "by": at["by"],
		"to_boss": roundi(at["boss"]), "life_there": at["life"], "flasks_there": at["flasks"], "secs": roundi(over.clock - over.t0), "low": snappedf(got["low"], 0.01), "drunk": got["flasks"], "took": took, "top": top}))


## What a hero of level `n` has: his level, his points, his gear.
func _kit(n: int, cls := "warrior") -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["trials"][cls][str(n)]


func _run(n: int, more: Dictionary, cls := "warrior") -> void:
	var k := _kit(n, cls)
	var r := {"cls": cls, "mode": "normal", "level": k["level"], "attrs": k["attrs"], "gear": k["gear"], "bag": [], "gold": 60, "xp": 0, "points": 0, "way": n, "cleared": n - 1, "depth": n, "oneLife": true, "caved": true}
	r.merge(more, true)
	M.set_class(cls, true)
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
	await _hear("talk")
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
	await _take_all()
	# HOME, what he is told after the first trip, AND THE WHEEL AGAIN
	_mark("home")
	await _go(8.0, func() -> bool: return M.town.way_out.settled() and h.visible)
	await _go(0.6)
	_tidy_up()
	await _hear("trip")
	_tidy_up()
	await _through_it("level3")
	await _go(3.5)
	_mark("cut3")
	_draw_on(false)
	# TWO LEVELS ON: before the fifth
	var said: Dictionary = M.portal["talk"].duplicate(true)
	_run(5, {"ring": true, "asked": true, "quest": "", "body": true, "words": {"poison": 1}})
	h.loadout.put(0, "front", "power")
	h.loadout.put(1, "front", "fire")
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


## Round the Day Stone, to the wordsmith; what he has to say, tapped through as fast as one reads.
func _hear(name: String) -> void:
	var smith: Vector2 = M.town.smith_at()
	for q in [Vector2(12.1, 10.4), Vector2(12.3, 13.4), Vector2(12.2, 15.0), smith + Vector2(1.4, 0.3)]:
		await _to(q, 0.3, 4.0)
	h._turn((smith - h.world).normalized())
	await _go(0.5)
	_mark(name)
	M.town._do(M.town.prompt[1])
	await M.get_tree().process_frame
	while M.talk_up():
		var line := str(M.talk.lines[M.talk.at])
		await _go(1.0 + line.length() * 0.026)
		M.talk.on()
		await M.get_tree().process_frame


## His boss down: what lies there, taken; then into the light.
func _take_all() -> void:
	await _go(6.0, func() -> bool: return M.home_way.open())
	var t := 0.0
	while t < 9.0:
		var best = null
		for d in M.loot._drops:
			var far: float = h.world.distance_to(d["at"])
			if far < 7.0 and far > 0.5 and (d["at"] as Vector2).distance_to(M.home_way.at) > 1.3 and (best == null or far < h.world.distance_to(best["at"])):
				best = d
		if best == null:
			break
		await _to(best["at"], 0.45, 1.6)
		await _go(0.1)
		_tidy_up()
		t += 0.8
	_mark("goes_in")
	var w = M.home_way
	var t1 := 0.0
	while t1 < 8.0 and is_instance_valid(w) and w.state == "open":
		_go_by([w.at], w.at)
		await M.get_tree().process_frame
		t1 += 1.0 / 30.0
		_tidy_up()
	h.auto_dir = Vector2.ZERO
	await _go(8.0, func() -> bool: return M.is_home(M.place))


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
			enough = true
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
