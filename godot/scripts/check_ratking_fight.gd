## THE RAT KING'S NEW FIGHT (act2/ratking_fight.gd), played: `--only=ratkingfight --ratkingfight=1 --placesanew=12 --what=<..> --shots=<ABS dir> --phone=1266x585 --touch=1`.
##   `--what=moves`  each move begun and pictured at the seconds MOVES says (`--pose=string`: one of them; `--size=1`: at half)
##   `--what=play`   a fight played by the hand below: `--hand=good|middling|never|far`, `--secs=70`, `--cls=`, `--seed=`, `--life=0.6`; `--order=string,tower,...` his moves one after
##                   the other; `--quick=2` the hero's blows count so many times; `--fell=60` he falls then; `--gates=1,3` these sluices till the first has had him (`wait` in the order: he waits for it); `--bare=1` nothing on the glass; `--tail=9` so long after his fall; `--frames=<dir>`; `--sounds=<file>`; `--musicto=<wav>`; `--ratkingintro=1` from his entrance on
##   `--what=hard`   six heroes, two hands (tools/ratking_hard.sh): `--cls=`, `--hand=`, `--fights=`
extends "res://scripts/check_boss_profile.gd"

const Talents := preload("res://scripts/talents.gd")
const MOVES := {
	"rest": ["", [0.3, 1.2, 2.2], Vector2(3.4, 0.6)], "walk": ["walk", [0.4, 0.9, 1.4, 1.9], Vector2(9.5, 0.0)],
	"string": ["string", [0.35, 0.65, 0.85, 1.0, 1.1, 1.2, 1.35, 1.5, 1.8], Vector2(3.6, 0.4)], "flood": ["", [8.6, 9.2, 9.55, 9.75, 9.95, 10.15, 10.4, 11.2, 13.0, 14.2, 15.2], Vector2(4.2, 1.0)], "shake": ["shake", [0.3, 0.6, 0.9, 1.1, 1.5, 2.2], Vector2(7.0, 0.5)],
	"roll": ["roll", [0.3, 0.8, 1.15, 1.4, 1.8, 2.2, 2.8, 3.6], Vector2(5.0, 0.6)], "tower": ["tower", [0.3, 0.8, 1.2, 1.6, 1.8, 1.96, 2.2], Vector2(5.0, 0.2)],
	"star": ["star", [0.15, 0.4, 1.0, 2.0, 2.8, 3.05, 3.3], Vector2(3.2, 1.4)], "river": ["river", [0.4, 0.9, 1.6, 2.6, 3.6, 4.6, 5.4], Vector2(4.4, 0.0)],
	"dart": ["dart", [0.15, 0.4, 0.7, 1.2], Vector2(3.6, 0.0)],
	"end": ["end", [0.2, 0.5, 0.85, 1.05, 1.3, 1.7, 2.2, 2.8, 3.4, 4.2, 5.0, 6.0, 7.0, 8.0, 8.8, 9.4, 10.2, 11.6], Vector2(3.8, 1.4)],
}

var boss
var F
var hand := "good"
var reach := 2.6
var _id := ""
var _saw := true
var _late := 0.0
var centre := Vector2.ZERO
var _sounds: Array = []
var _voice := -1
var _flank := 1.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "ratking"
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	match M._arg("what"):
		"hard":
			await _hard()
		"water":
			await _begin(cls)
			await _water_shots()
		"moves":
			await _begin(cls)
			await _moves()
		_:
			await _begin(cls, M._arg("ratkingintro") == "1")
			await _film()


func _begin(cls: String, intro := false) -> void:
	await _trial(cls, 12)
	h = M.hero
	if M.sight != null:
		M.sight.see_all()
	boss = _boss_of()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != boss:
			M._monsters.take_off(m)
	await M._wait(0.2)
	_plain()
	_seasoned()
	h.stats.erase("dodge")
	print("RKF intro %s" % load("res://scripts/boss_cines/ratking.gd").get("PLAYS"))
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	F = boss.h2
	reach = 2.9 if cls in ["warrior", "brawler"] else 5.0
	var mid: Vector2 = boss.world
	for r in M.map.rooms:
		if r["kind"] == "boss":
			mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			if M._arg("tiles") == "1":
				for y in range(int(r["y"]) - 2, int(r["y"]) + int(r["h"]) + 2):
					var line := ""
					for x in range(int(r["x"]) - 2, int(r["x"]) + int(r["w"]) + 2):
						line += "%d" % M.map.tile(x, y) if not (M.map.tile(x, y) == 1 and not M._monsters.clear(x + 0.5, y + 0.5, 0.3)) else "x"
					print("MAPROW %d %s" % [y, line])
			print("RKF his hall %s, he at %s" % [r, boss.world])
	if M._arg("frames") != "" or M._arg("bare") == "1":
		# (a film of him alone: no quest's line, none of the pieces that lie about)
		preload("res://scripts/quest_guard.gd").QUEST_PIECE_GUARD = false
		# (his plain name; no INVENTORY button, nothing said)
		load("res://scripts/hud.gd").filmed = true
		boss.words = []
		boss.carries = []
		boss.title = "The Rat King"
		M.loot.taught = true
		if M._speech != null:
			M._speech.hide()
		for q in [M.quest1115, M.quest1620]:
			q._jar = null
			if q._jar_name != null and is_instance_valid(q._jar_name):
				q._jar_name.hide()
	centre = mid
	if intro:
		# (he comes in by the hall's own door: the first open floor outside it)
		for r in M.map.rooms:
			if r["kind"] == "boss":
				var doors: Array = []
				for x in range(int(r["x"]) - 3, int(r["x"]) + int(r["w"]) + 3):
					for y in range(int(r["y"]) - 3, int(r["y"]) + int(r["h"]) + 3):
						var outside: bool = x < int(r["x"]) - 1 or y < int(r["y"]) - 1 or x > int(r["x"] + r["w"]) or y > int(r["y"] + r["h"])
						if outside and M._monsters.clear(x + 0.5, y + 0.5, 0.6):
							doors.append(Vector2(x + 0.5, y + 0.5))
				print("RKF doors %s" % [doors])
				if not doors.is_empty():
					h.world = doors[doors.size() / 2]
					h._place()
		return
	boss.waits = false
	boss.world = M._free_near(mid)
	h.world = boss.world + (Vector2(4.5, 1.5) if not M._arg("order").begins_with("walk") else Vector2(8.5, -1.5))
	h._place()
	boss.wake_up()
	var w := 0.0
	while (boss.waits or w < 0.6) and w < 12.0:
		h.life = h.max_life
		h.barrier = h.max_barrier
		await M.get_tree().process_frame
		w += M.get_process_delta_time()


## (as a player that far on: every point spent, no word waiting)
func _seasoned() -> void:
	h.walked = 50.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _moves() -> void:
	h.unhurt = true
	var home: Vector2 = boss.world
	for id in MOVES:
		if M._arg("pose") != "" and not id in M._arg("pose").split(","):
			continue
		var Q: Array = MOVES[id]
		F.go(boss, "")
		F.heap.become("pile")
		F.rest = 99.0
		boss.world = home
		boss.life = boss.max_life * ([1.0, 0.6, 0.3][int(M._arg("size"))] if M._arg("size") != "" else 1.0)
		var way := Vector2(1, -1).normalized() if M._arg("way") == "" else Vector2.from_angle(deg_to_rad(float(M._arg("way"))))
		h.world = home + way * Q[2].x + way.orthogonal() * Q[2].y
		h.life = h.max_life
		h._place()
		h._turn((home - h.world).normalized())
		boss.face = way
		var w := 0.0
		while w < 1.6:
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
			F.rest = 99.0
			boss.world = home
			F.heap.become("pile")
		var t0: float = F.clock
		if id == "end":
			boss.hurt(1e9)
		elif Q[0] != "" and Q[0] != "walk":
			F.go(boss, Q[0])
		var i := 0
		var u := 0.0
		while i < Q[1].size() and u < 17.0:
			await M.get_tree().process_frame
			u += M.get_process_delta_time()
			F.rest = 99.0
			if u >= float(Q[1][i]):
				if id == "roll":
					print("RKF roll %.2f: leg %s go %s gone %s form %s move %s at %s" % [F.t, F.K.get("leg"), F.K.get("go"), F.K.get("gone"), F.heap.form, F.move, boss.world])
				await _snap("%s_%d" % [id, i])
				i += 1
		if M._arg("seats") == "1":
			var H = F.heap
			for r in H.rats:
				var q: Dictionary = H.seat(r.slot, H.rats.size())
				var g: Vector3 = H._to_world(q["p"])
				print("SEAT %d slot %d a %.2f z %.2f out %s off %.2f pose %s name %s f %s role %s" % [r.i, r.slot, q["a"], q["p"].z, q["out"], g.distance_to(r.pos), r.pose, H._name(r), r.f, r.role])
		print("RKF pose %s: %.2f to %.2f, told %s" % [id, t0, F.clock, F.told])
	print("RKF MOVES done")


## `--what=water --gates=1,3 --at=115.5,84.5 --hero=119,86 --look=112,84 --near=1.0 --times=0.9,1.8,2.2,...`: the sluices alone, he and the hero set down where they are wanted
## (times: seconds of the sluices' own clock; the water breaks out at 2.0). `--name=a`: the pictures' first letters. `--bare=1`: nothing on the glass.
func _water_shots() -> void:
	h.unhurt = true
	var v := func(arg: String, or_: Vector2) -> Vector2:
		return or_ if M._arg(arg) == "" else Vector2(float(M._arg(arg).get_slice(",", 0)), float(M._arg(arg).get_slice(",", 1)))
	var there: Vector2 = v.call("at", Vector2(115.5, 84.5))
	var mine: Vector2 = v.call("hero", Vector2(119.0, 86.0))
	var look: Vector2 = v.call("look", there)
	F.go(boss, "")
	F.heap.become("pile")
	if M._arg("size") != "":
		boss.life = boss.max_life * [1.0, 0.6, 0.3][int(M._arg("size"))]
	F.only = Array(M._arg("gates").split(",")).map(func(q): return int(q)) if M._arg("gates") != "" else []
	var times: Array = Array(M._arg("times").split(",")).map(func(q): return float(q))
	F.a1["fight"] = float(F.SLUICES["first"]) - 1.6
	var i := 0
	var u := 0.0
	var most := 0.0
	while i < times.size() and u < 24.0:
		F.rest = 99.0
		if M._arg("nostar") == "1":
			F.since["star"] = F.clock
		if F.water.t > 0.0 and fmod(u, 0.1) < 0.034:
			# (how much of his floor the harm lies on)
			var wet := 0
			for x in 88:
				for y in 104:
					wet += 1 if F.river_over(x / 4.0 + 0.125, y / 4.0 + 0.125 - 13.0, F.water.t) >= 0 else 0
			most = maxf(most, wet / (88.0 * 104.0))
		if F.move == "":
			boss.world = there
		h.world = mine
		h._place()
		h._turn((there - mine).normalized())
		if M._arg("bare") == "1":
			for c in M.get_children():
				if c is CanvasLayer:
					c.visible = false
			h.bar_off = true
			M._touch.lock = null
		h._cam.offset = Iso.to_screen(look.x, look.y) - h.position
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
		if F.water.t >= float(times[i]):
			await _snap("%s%02d" % [M._arg("name") if M._arg("name") != "" else "w", i])
			i += 1
	print("RKF WATER done, at most %.0f%% of the hall under it, %d pictures, rats left %d" % [100.0 * most, i, F.heap.rats.filter(func(r): return not r.gone).size()])


func _film() -> void:
	if M._arg("bare") == "1":
		# (after all others, so that it is so when they are drawn)
		var last := Last.new()
		last.do = _strip
		last.process_priority = 100000
		M.add_child(last)
	hand = M._arg("hand") if M._arg("hand") != "" else "good"
	if hand == "far":
		reach = 6.0
	var rec: AudioEffectRecord = null
	if M._arg("musicto") != "":
		rec = AudioEffectRecord.new()
		AudioServer.add_bus(1)
		AudioServer.set_bus_name(1, "MusicTap")
		AudioServer.set_bus_send(AudioServer.get_bus_index("Music"), "MusicTap")
		AudioServer.add_bus_effect(1, rec)
		rec.set_recording_active(true)
		print("RKMUSIC from %d, the master's %.2f dB" % [Engine.get_process_frames(), AudioServer.get_bus_volume_db(0)])
	print("RKF WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 30.0 and (boss.waits or boss.cine != null):
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		if M._arg("ratkingintro") == "1":
			await _frame()
			_hear(0.0)
		else:
			await M.get_tree().process_frame
		w += M.get_process_delta_time()
	_go(Vector2.ZERO)
	if M._arg("ratkingintro") != "1":
		# (a film begins when his name has gone from the glass)
		w = 0.0 if M._arg("frames") != "" else 4.2
		var there: Vector2 = M._free_near(centre)
		var mine: Vector2 = there + Vector2(4.5, 1.5)
		if M._arg("order").begins_with("walk"):
			there = M._free_near(centre + Vector2(-1.0, -6.0))
			mine = M._free_near(centre + Vector2(1.0, 5.0))
		while w < 4.2:
			boss.world = there
			h.world = mine
			F.rest = 1.0
			F.a1["fight"] = -float(M._arg("dry")) if M._arg("dry") != "" else 0.0
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
	h.life = h.max_life
	h.barrier = h.max_barrier
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	F.only = Array(M._arg("gates").split(",")).map(func(q): return int(q)) if M._arg("gates") != "" else []
	var order: Array = Array(M._arg("order").split(",")) if M._arg("order") != "" else []
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 90.0
	var full: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var t := 0.0
	var worst := 0.0
	var was := ""
	var was_life: float = boss.life
	var draws := 0.0
	var slow := 0.0
	print("RKF FROM %d: his life %d, the hero's %d" % [Engine.get_process_frames(), boss.life, full])
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _frame()
		var dt: float = M.get_process_delta_time()
		t += dt
		_hear(t)
		draws = maxf(draws, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		slow = maxf(slow, Performance.get_monitor(Performance.TIME_PROCESS))
		if not order.is_empty() and order[0] == "walk":
			# (he comes over the floor to one who waits)
			F.rest = maxf(F.rest, 0.3)
			if h.world.distance_to(boss.world) < 3.7:
				order.pop_front()
			h._turn((boss.world - h.world).normalized())
			if fmod(t, 0.3) < dt:
				print("RKF   walks %.2f: %.2f apart, %s, %s" % [t, h.world.distance_to(boss.world), F.mode, boss.world])
			last = h.life + h.barrier
			continue
		if not F.only.is_empty() and F.diary.any(func(x): return x[1] == "washed"):
			F.only = []
		if not order.is_empty() and order[0] == "wait":
			# (he walks till the water has had him)
			if F.diary.any(func(x): return x[1] == "washed"):
				order.pop_front()
			elif F.move == "":
				F.rest = maxf(F.rest, 0.3)
		elif not order.is_empty() and F.move == "" and F.rest <= 0.05:
			F.go(boss, order.pop_front())
		if M._arg("quick") != "" and boss.life < was_life:
			boss.life = maxf(1.0, was_life - (was_life - boss.life) * float(M._arg("quick")))
		if M._arg("fell") != "":
			boss.life = minf(boss.life, 1.0) if t > float(M._arg("fell")) else maxf(boss.life, boss.max_life * 0.05)
		was_life = boss.life
		if F.move != was:
			was = F.move
			print("RKF   %.2f (%d): %s; his life %d%%, the hero's %d%%, %.1f apart, size %d" % [t, Engine.get_process_frames(), was, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * (h.life + h.barrier) / full), h.world.distance_to(boss.world), F.size])
		var now: float = h.life + h.barrier
		if now < last - 1.0:
			worst = maxf(worst, (last - now) / full)
			print("RKF   %.2f: struck in %s: %.1f%%" % [t, F.move, 100.0 * (last - now) / full])
		last = now
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
		_play(dt)
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("RKF END %d: %.1f s, %s, worst blow %.1f%%, told %s, %d draw calls at most, slowest step %.1f ms; diary %s" % [Engine.get_process_frames(), t, "HE IS DEAD" if not is_instance_valid(boss) or boss.dead else ("THE HERO FELL" if not h.alive else "his life %d%%" % roundi(100.0 * boss.life / boss.max_life)), 100.0 * worst, F.told, draws, slow * 1000.0, F.diary])
	var u := 0.0
	while u < ((float(M._arg("tail")) if M._arg("tail") != "" else 6.0) if not is_instance_valid(boss) or boss.dead else 0.3):
		if M._arg("frames") != "":
			# (what he leaves, and what is written of it, not in the film)
			M.loot.msgs.clear()
			# (the hero steps aside to the left and looks: the crown and the little king lie free)
			var by: Vector2 = F.heap.at + Vector2(-2.6, 2.6) - h.world if u > 0.5 and u < 3.0 else Vector2.ZERO
			_go(by if by.length() > 0.4 else Vector2.ZERO)
			if u >= 3.0 or by.length() <= 0.4 and u > 0.5:
				h._turn(Vector2(1, -0.2).normalized())
			for d in M.loot._drops:
				if d.get("node") != null and is_instance_valid(d["node"]):
					d["node"].hide()
		await _frame()
		u += M.get_process_delta_time()
		_hear(t + u)
	if rec != null:
		rec.set_recording_active(false)
		rec.get_recording().save_to_wav(M._arg("musicto"))
	if M._arg("sounds") != "":
		var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
		f.store_string(JSON.stringify(_sounds, " "))
		f.close()


func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.93)


class Last extends Node:
	var do: Callable

	func _process(_dt: float) -> void:
		if do.is_valid():
			do.call()


## NOTHING ON THE GLASS (`--bare=1`): no names, no bars, no numbers, no buttons, no map; an entrance's black bars alone.
func _strip() -> void:
	var bars = boss.cine._bars if is_instance_valid(boss) and boss.cine != null and is_instance_valid(boss.cine) else null
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = n == bars
	h.bar_off = true
	h.fx._text.visible = false
	if is_instance_valid(boss):
		boss._over.visible = false
		boss._bar = 0.0
	if M._touch != null:
		M._touch.lock = null


## Every sound begun since the last picture, and whose it is.
func _hear(t: float) -> void:
	var sfx = h.sfx
	if _voice < 0:
		_voice = sfx._next
	while _voice != sfx._next:
		var p: AudioStreamPlayer = sfx._voices[_voice]
		_voice = (_voice + 1) % sfx.VOICES
		if p.stream == null:
			continue
		_sounds.append({"t": snappedf(t, 0.01), "frame": Engine.get_process_frames(), "name": p.stream.resource_path.get_file().get_basename(), "file": p.stream.resource_path.trim_prefix("res://"), "pitch": snappedf(p.pitch_scale, 0.001), "db": snappedf(p.volume_db, 0.1), "who": "his" if "rkf_" in p.stream.resource_path or "ratking" in p.stream.resource_path else "other", "move": F.move if F != null else ""})


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
	if M._touch != null and M._touch.on:
		var st: Dictionary = M._touch.stick
		st["active"] = way.length() > 0.01
		st["ox"] = -400.0
		st["dx"] = h.auto_dir.x
		st["dy"] = h.auto_dir.y


# --- THE HAND THAT PLAYS HIM ---
# good: sees all in time, and plays the clever answers. middling: sees four blows in seven, and those a third of a second after they begin; never: only fights;
# far: keeps six tiles off, shoots, and steps out of what he sees as the middling one does.

func _play(dt: float) -> void:
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var p: Vector2 = h.world
	if F.move != _id:
		_id = F.move
		_saw = randf() < 0.57
		_late = 0.0
		_flank = 1.0 if randf() < 0.5 else -1.0
	_late += dt
	# (as far as a blow of the game's own reaches him: his body counts)
	var reach: float = maxf(self.reach, boss.r + 0.9)
	var sees := hand == "good" or (hand in ["middling", "far"] and _saw and _late > 0.3)
	var to: Vector2 = boss.world - p
	var d := to.length()
	if h.held > 0.0:
		h._turn(to.normalized())
		h.auto_attack = d < reach
		return
	if sees and F.move == "string":
		# (over it as it comes, towards him)
		var s: float = F.string_in(boss, p)
		if M._arg("frames") != "":
			# (a film: the plain roll, or on foot)
			if s < 0.2 and h.roll != null and h.roll.cd <= 0.0:
				h.auto_roll = p + (to.normalized() + to.normalized().orthogonal() * float(F.K["s"]) * -1.2).normalized() * 3.0
				return
		elif s < 0.17 and h._lunge_cd <= 0.0:
			h.auto_lunge = p + (to.normalized() * 1.2 + to.normalized().orthogonal() * float(F.K["s"]) * -1.6)
			return
	elif sees and F.move == "river" and F.heap.P.has("c") and not F.K.has("down") and F.t > 0.5:
		var kp: Vector2 = Vector2(F.heap.king.pos.x, F.heap.king.pos.y)
		if hand == "good" and F.t > 1.6:
			var tk: Vector2 = kp - p
			if tk.length() > reach - 1.1:
				_go(tk)
			h._turn(tk.normalized())
			h.auto_attack = tk.length() < reach
			return
		var g := Vector2.from_angle(float(F.heap.P["gap"]) + float(F.K["w"]) * 0.2)
		var spot: Vector2 = F.heap.P["c"] + g * (float(F.heap.P["R"]) + (0.2 if F.t > 3.2 else -1.4))
		if p.distance_to(spot) > 0.3:
			_go(spot - p)
		h._turn((kp - p).normalized())
		h.auto_attack = kp.distance_to(p) < reach
		return
	elif sees and F.danger(boss, p, 0.8 if hand == "good" else 0.6):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 18):
				var q := p + w * 0.35 * k
				if not M._monsters.clear(q.x, q.y, 0.3):
					break
				if not F.danger(boss, q, 1.0):
					var c: float = 0.35 * k
					if c < best_d:
						best_d = c
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			if M._arg("frames") != "":
				if best_d > 1.0 and h.roll != null and h.roll.cd <= 0.0:
					h.auto_roll = p + best * 3.0
			elif best_d > 1.4 and h._lunge_cd <= 0.0:
				h.auto_lunge = p + best * 3.0
			return
	if hand == "far" or self.reach > 3.0:
		var want := reach
		if d > want + 0.7:
			_go(to)
		elif d < want - 0.9 and M._monsters.clear(p.x - to.x / d * 0.8, p.y - to.y / d * 0.8, 0.3):
			_go(-to)
		h._turn(to.normalized())
		h.auto_attack = d < want + 1.6
		h.auto_whirl = h.auto_attack and M._arg("frames") == ""
		return
	# (near; in a film beside him, never between him and the camera; where he is thin, there)
	var spot: Vector2 = boss.world - to.normalized() * 2.4
	if hand == "good":
		if F._weak == "thin":
			spot = boss.world + Vector2.from_angle(F.heap.thin_a) * 2.4
		elif M._arg("frames") != "":
			var a := Vector2(1, -1).normalized()
			spot = boss.world + (a if to.dot(a) < 0.0 else -a).rotated(0.25) * 2.4
			if boss.world.distance_to(centre) > 3.5:
				spot = boss.world + (a if (centre - boss.world).dot(a) > 0.0 else -a).rotated(0.25) * 2.4
	var off: Vector2 = p - boss.world
	var turn := off.angle_to(spot - boss.world)
	if absf(turn) > 0.35 and d < 4.5:
		_go(off.normalized().rotated(signf(turn) * PI / 2.0) + off.normalized() * clampf(2.5 - d, -0.6, 0.8))
	elif p.distance_to(spot) > 0.45:
		_go(spot - p)
	if p.distance_to(spot) <= 0.9 or d < 2.5:
		h._turn(to.normalized())
	h.auto_attack = d < reach
	h.auto_whirl = d < 2.4 and M._arg("frames") == ""


# --- how hard ---

func _hard() -> void:
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	var fights := int(M._arg("fights")) if M._arg("fights") != "" else 1
	for cls in (M._arg("cls") if M._arg("cls") != "" else ",".join(all)).split(","):
		for q in (M._arg("hand") if M._arg("hand") != "" else "middling,never").split(","):
			for n in fights:
				seed(7000 + 31 * all.find(cls) + 1000 * n + (5 if q == "middling" else 0))
				await _one(cls, q, n)
	print("RKHARD DONE")


func _one(cls: String, q: String, n: int) -> void:
	hand = q
	await _begin(cls)
	if q == "far":
		reach = 6.0
	h.practice = true
	M.loot.potions = M.loot.POTIONS
	if M._touch != null:
		M._touch.on = false
	var whole: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var t := 0.0
	var worst := 0.0
	var flasks := 0
	var fell := false
	var drank := false
	var was: float = h.life
	var by := {}
	while t < 200.0 and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var now: float = h.life + h.barrier
		if now < last - 1.0:
			worst = maxf(worst, (last - now) / whole)
			by[F.move] = snappedf(float(by.get(F.move, 0.0)) + (last - now) / whole, 0.01)
		last = now
		if not h.alive or h.life >= h.max_life - 0.5 and was < h.max_life * 0.5 and not drank:
			fell = true
			break
		drank = false
		was = h.life
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
			drank = true
		_play(dt)
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("RKHARD " + JSON.stringify({"cls": cls, "hand": q, "n": n, "won": not is_instance_valid(boss) or boss.dead, "fell": fell, "t": roundi(t), "left": roundi(100.0 * boss.life / boss.max_life) if is_instance_valid(boss) else 0, "flasks": flasks, "worst": worst, "by": by, "told": F.told, "max": roundi(boss.max_life) if is_instance_valid(boss) else 0, "washed": F.diary.filter(func(x): return x[1] == "washed").size()}))
