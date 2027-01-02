## THE PORTAL RUN, FILMED FROM ONE PLAYING (`--only=playfilm --portalrun=1`, tools/portal_play_film.py; `_film`): a new hero in town and his first talk; then the
## wheel, a level, its boss, home, and once more, played by the daily floor's own player (check_daily_walk.gd: he can be hurt and can fall) and, in a crowd, by
## the dancer; the line before a big boss, his stone, gone.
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
	var w := "his own"
	var real: Dictionary = M.trial_run(cls, n)
	if real.get("real") == true:
		# (WS_REAL: one who has played his way there, his own words and talents: check_real_hero.gd)
		M.set_class(cls, true)
		preload("res://scripts/save.gd").restore_run(M, real.merged({"caved": true, "quest": "", "body": true}, true))
		M.loot.taught = true
		h.walked = 1000.0
	else:
		_run(n, {"ring": true, "asked": true, "quest": "", "body": true}, cls)
		w = M.loot.first_word()
		h.loadout.put(0, "front", w)
	M.portal = {"level": n, "card": M._arg("whole"), "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M._build("town", "start")
	M._arrived()
	if n > 20:
		M.endless = n - 20
	if PR.floor_of(M) == PR.LAST_HALL:
		M.go_final()
	else:
		M.go_warp("floor%d" % PR.floor_of(M))
	await _go(0.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	over.t0 = over.clock
	over.secs = 900.0
	await _play_whole(cls, n, w)


func _play_whole(cls: String, n: int, w: String) -> void:
	var at := {"boss": -1.0, "life": 0.0, "flasks": 0, "falls_way": 0, "fell": 0, "down": false, "by": []}
	# (who took how much of him on the way, in whole lives; the hardest blow)
	var took := {}
	var top := [0.0, ""]
	var hits := {}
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
				hits[who] = int(hits.get(who, 0)) + 1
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
		"to_boss": roundi(at["boss"]), "life_there": at["life"], "flasks_there": at["flasks"], "secs": roundi(over.clock - over.t0), "low": snappedf(got["low"], 0.01), "drunk": got["flasks"], "took": took, "hits": hits, "used": M._monsters.used, "top": top}))


## What a hero of level `n` has: his level, his points, his gear.
func _kit(n: int, cls := "warrior") -> Dictionary:
	# (one of the six new ones, who has none of his own there: main.gd trial_run)
	var T: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["trials"]
	return T.get(cls, T.get(M.made_as(cls), T["warrior"]))[str(clampi(n, 2, 20))]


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


## HIS HAND IN A CROWD, for the film: never standing. It goes over what the player of the daily floor would do (before the hero's own step), while a crowd is
## about him and no boss is awake: through the thick of it and out at the other side, spinning while he has the mana, cutting while he has not, and a lunge
## into the next lot now and then.
class Dancer extends Node:
	const IsoD := preload("res://scripts/iso.gd")
	var film
	var on := false
	var goal := Vector2.INF
	var since := 0.0
	var lunged := 2.0
	func _init() -> void:
		process_priority = -1000
	func crowd(far: float) -> Array:
		var h = film.h
		return film.M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.waits and m.state != "sleep" and m.world.distance_to(h.world) < far)
	func _process(dt: float) -> void:
		var h = film.h
		lunged += dt
		since += dt
		if not on or not h.alive or film.over.in_scene():
			return
		var L := crowd(8.0)
		if L.size() < 3:
			goal = Vector2.INF
			return
		if goal == Vector2.INF or h.world.distance_to(goal) < 0.7 or since > 1.1:
			# (where most of them stand together, and two steps on)
			var best = L[0]
			var most := -1.0
			for m in L:
				var k := 0.0
				for q in L:
					k += clampf(2.6 - q.world.distance_to(m.world), 0.0, 1.0)
				k -= 0.25 * m.world.distance_to(h.world) + (1.5 if goal != Vector2.INF and m.world.distance_to(goal) < 2.0 else 0.0)
				if k > most:
					most = k
					best = m
			var way: Vector2 = (best.world - h.world)
			goal = best.world + (way.normalized() if way.length() > 0.2 else Vector2.RIGHT.rotated(randf() * TAU)) * 1.8
			for i in 8:
				if film.M._monsters.clear(goal.x, goal.y, 0.35):
					break
				goal = best.world + Vector2.RIGHT.rotated(randf() * TAU) * 1.5
			since = 0.0
		var to: Vector2 = goal - h.world
		h.auto_dir = IsoD.to_screen(to.x, to.y).normalized()
		var near = L.reduce(func(a, b): return a if a.world.distance_to(h.world) < b.world.distance_to(h.world) else b)
		var spins: bool = str(h._act).begins_with("whirl")
		h.auto_whirl = spins and h.mana > 3.0 or h.mana > h.max_mana * 0.45
		h.auto_attack = not h.auto_whirl and near.world.distance_to(h.world) < 2.2
		if h.auto_attack:
			h._turn((near.world - h.world).normalized())
		if lunged > 3.4 and not spins and h._lunge_cd <= 0.0:
			var far: Array = L.filter(func(m): return m.world.distance_to(h.world) > 2.6 and m.world.distance_to(h.world) < 5.2)
			if not far.is_empty():
				h.auto_lunge = far.pick_random().world
				lunged = 0.0


var dancer: Dancer
var _many := 0.0


## THE FILM: a new hero in town, the first talk; then, two levels on, through the wheel into the furnace, its boss, home; the greeting; through it again into
## the garden, its boss, home; the line before a big boss, the black stone, the hand; gone. All of a crowd and of a boss is drawn, what lies between is not.
func _film() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 3)
	dancer = Dancer.new()
	dancer.film = self
	M.add_child(dancer)
	_draw_on(false)
	h.walked = 0.0
	M.portal = {}
	M._title_picked("warrior", "normal", "town")
	_draw_on(true)
	_mark("town")
	await _go(4.0, func() -> bool: return M.talk_up())
	_mark("talk")
	if M.talk_up():
		M.talk.lines = ["meets", "random", "todo"].map(func(k): return TownTalk.list_of("wordsmith." + k)[0]["say"])
		for k in 3:
			await _go(1.05 + str(M.talk.lines[M.talk.at]).length() * 0.027)
			M.talk.on()
			await M.get_tree().process_frame
	_mark("walks")
	await _go(1.0)
	await _to(Vector2(M.town.portal.at.x - 0.4, M.town.portal.at.y + 4.0), 0.4, 3.0)
	_mark("cut1")
	_draw_on(false)
	# TWO LEVELS ON, before the wheel
	_run(3, {"ring": true, "asked": true, "quest": "", "body": true})
	for q in [[0, "front", "power"], [0, "behind", "fire"], [1, "front", "fire"], [1, "behind", "lightning"], [2, "front", "lightning"], [2, "behind", "frost"]]:
		h.loadout.put(q[0], q[1], q[2])
	M.portal = {"level": 3, "card": "furnace", "deck": ["garden", "keep", "canyon"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": 0}}
	# (which of his greetings)
	M.talk_said["wordsmith.home"] = TownTalk.list_of("wordsmith.home").map(func(e): return e["say"]).filter(func(l): return not str(l).begins_with("You're back! With both arms"))
	M._build("town", "start")
	M._arrived()
	h.walked = 1000.0
	h.world = M._free_near(Vector2(M.town.portal.at.x + 0.6, M.town.portal.at.y + 5.6))
	h._place()
	M.loot.msgs.clear()
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	M._speech.talk_line = {}
	await _go(0.6)
	_draw_on(true)
	_mark("wheel3_walk")
	await _through_it("level3")
	await _play_it("three")
	await _into_light()
	_mark("home3")
	await _go(8.0, func() -> bool: return M.town.way_out.settled() and h.visible)
	_tidy_up()
	await _go(1.6)
	await _nearer()
	_mark("wheel4")
	await _go(14.0, func() -> bool: return not M.is_home(M.place))
	_mark("level4")
	await _play_it("four")
	await _into_light()
	_mark("home4")
	(M.portal["talk"] as Dictionary).erase("won")
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	await _go(8.0, func() -> bool: return M.town.way_out.settled() and h.visible)
	_tidy_up()
	await _go(3.6)
	_mark("wheel5")
	await _nearer()
	await _go(14.0, func() -> bool: return not is_instance_valid(M.town) or M.town.portal.state == "gone")
	_mark("gone5")
	await _go(0.4)


## (he stands where the wheel threw him: a step nearer wakes it)
func _nearer() -> void:
	await _to(Vector2(M.town.portal.at.x - 0.1, M.town.portal.at.y + 1.8), 0.25, 2.0)
	h._turn(Vector2(0, -1))


func _into_light() -> void:
	await _go(6.0, func() -> bool: return M.home_way.open())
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
	# (out of the ring first)
	if h.world.distance_to(Vector2(P.at.x, P.at.y)) > 6.5 and h.world.x < 13.0:
		for q in [Vector2(12.2, 15.0), Vector2(12.2, 11.0)]:
			await _to(q, 0.4, 4.0)
	await _to(Vector2(P.at.x - 0.1, P.at.y + (2.7 if h.world.y > P.at.y + 4.0 else 1.9)), 0.3, 12.0)
	h._turn(Vector2(0, -1))
	_mark("wheel_" + name)
	preload("res://scripts/check_warp_hand.gd").plain(M)
	await _go(14.0, func() -> bool: return not M.is_home(M.place))
	_mark(name)


## The level played, by the daily floor's own player and, in a crowd, by the dancer: drawn as he comes in, while there is a crowd, and from his boss's waking on.
## Once a second what may be seen: PLAYFILM SEE <frame> <how many about him> <fallen> <his life> <what the boss does>.
## `--townonly=1`: the town's scenes alone, for a wheel painted again after the fights were filmed: nothing of a level drawn, its boss struck down by the check's
## hand; `--purse=1074:2,2501:3`: what he comes home with then, gold and spare words, so that both playings go together.
func _play_it(name: String) -> void:
	if M._arg("townonly") == "1":
		await _go(1.6)
		_draw_on(false)
		var C = load("res://scripts/check_one_run.gd").new()
		C.M = M
		C.h = h
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.xp = 0.0
		await C._beat_boss()
		if C._boss() != null and not C._boss().dead:
			await C._beat_boss()
		h.unhurt = true
		var q: PackedStringArray = M._arg("purse").split(",")[0 if name == "three" else 1].split(":")
		await _go(6.0, func() -> bool: return M.home_way != null and M.home_way.open())
		for d in M.loot._drops:
			if is_instance_valid(d.get("node")):
				d["node"].queue_free()
		M.loot._drops.clear()
		M.loot.gold = int(q[0])
		M.loot.words = {"power": int(q[1]) - 1, "frost": 1}
		M.loot.msgs.clear()
		M.loot.toast = {}
		h.life = h.max_life
		h.barrier = h.max_barrier
		_draw_on(true)
		return
	h.unhurt = false
	enough = false
	_seen_level = 0.0
	_boss_since = -1.0
	_fell = -1.0
	over.t0 = over.clock
	over.secs = 1e9
	dancer.on = true
	_many = 0.0
	var watch := func() -> void:
		if not is_instance_valid(M) or M.is_home(M.place) or M._monsters == null:
			return
		_seen_level += 1.0 / 30.0
		# (no level-up in the middle of it: nobody opens a page in a film)
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.xp = 0.0
		var b = _the_boss()
		var up: bool = b != null and not b.waits and b.state != "sleep" and b.world.distance_to(h.world) < 15.0
		var c = preload("res://scripts/boss_cine.gd")._on
		var scene: bool = c != null and is_instance_valid(c) and not c.waiting
		var way: bool = M.home_way != null and M.home_way.state != ""
		var n: int = dancer.crowd(6.5).size()
		_many = 2.5 if n >= 5 else _many - 1.0 / 30.0
		if (up or scene) and _boss_since < 0.0:
			_boss_since = _seen_level
			dancer.on = false
			_mark("boss_" + name)
		if way and _fell < 0.0:
			_fell = _seen_level
			_mark("light_" + name)
			enough = true
		var see: bool = _seen_level < 2.5 or _many > 0.0 or _boss_since >= 0.0
		if see != drawn:
			_draw_on(see)
			print("PLAYFILM %s %d" % ["on" if see else "off", Engine.get_process_frames()])
		if Engine.get_process_frames() % 15 == 0 and see:
			var act = b.get("act") if b != null and _boss_since >= 0.0 else null
			print("PLAYFILM SEE %d %d %d %.2f %s" % [Engine.get_process_frames(), n, M.loot.kills, h.life / h.max_life, "" if _boss_since < 0.0 else "boss %.2f %s" % [b.life / b.max_life if b != null else 0.0, str(b.state) if b != null else ""]])
		if not h.alive:
			_mark("fallen_%s" % R.state)
	M.get_tree().process_frame.connect(watch)
	var got: Dictionary = await race(M, h)
	M.get_tree().process_frame.disconnect(watch)
	dancer.on = false
	print("PLAYFILM RACE %s %s" % [name, got])
	_draw_on(true)
