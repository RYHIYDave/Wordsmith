## THE DROWNED EYE PAINTED AGAIN (act1/eye_anew.gd): `--only=eyeanew --eyeanew=1 --shots=<dir> --phone=1266x585 --touch=1`: his moves each at its
## greatest moment, pictured in the running game, brought about one by one: `--what=` some of the names below, or all.
##   `--what=film --eyeintro=1` (with `--write-movie`): one run: his entrance, his whole fight, every move of his, his death; the hero played (the profile
##   run's good player: check_boss_profile.gd), walking in on his own feet. Prints FILM FROM and FILM TO, the frames to cut it at.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Art := preload("res://scripts/act1/colossus_art.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
## name: [phase, what is begun, seconds after it, where the hero stands (tiles of the stone)]
const SHOTS := {
	"p1": [1, "", 0.4, Vector2(6.0, 6.0)], "p1warn": [1, "slam", 0.7, Vector2(7.5, 6.0)], "p1slam": [1, "slam", 1.12, Vector2(7.5, 6.0)],
	"p1lie": [1, "slam", 1.6, Vector2(7.5, 6.0)],
	"p2": [2, "", 0.4, Vector2(8.5, 5.0)], "left": [2, "", 0.5, Vector2(1.5, 5.0)], "right": [2, "", 0.5, Vector2(15.5, 5.0)],
	"slam": [2, "slam", 1.12, Vector2(8.0, 6.0)], "smash": [2, "smash", 1.05, Vector2(8.0, 7.0)], "wave": [2, "smash", 2.0, Vector2(12.5, 7.0)],
	"bile": [2, "bile", 0.9, Vector2(8.5, 6.0)], "gaze2warn": [2, "gaze", 0.7, Vector2(6.5, 6.5)], "gaze2": [2, "gaze", 1.45, Vector2(6.5, 6.5)],
	"shovel": [2, "shovel", 4.0, Vector2(9.0, 5.5)], "snap": [2, "snap", 0.34, Vector2(3.6, 5.5)], "enter": [1, "change", 2.2, Vector2(8.5, 7.0)],
	"roar": [1, "change", 4.4, Vector2(8.5, 7.0)], "slide": [2, "change", 2.8, Vector2(8.5, 7.0)],
	"sw1": [3, "swallow", 2.6, Vector2(6.0, 6.0)], "sw2": [3, "swallow", 3.9, Vector2(6.0, 6.0)], "sw3": [3, "swallow", 5.05, Vector2(6.0, 6.0)], "sw4": [3, "swallow", 5.3, Vector2(6.0, 6.0)],
	"in1": [3, "belly", 1.4, Vector2(8.0, 6.5)], "in2": [3, "belly", 3.6, Vector2(5.0, 6.5)], "in3": [3, "in:aim", 0.6, Vector2(4.0, 7.5)], "in4": [3, "in:stuck", 0.35, Vector2(4.0, 7.5)],
	"in5": [3, "in:slap", 1.12, Vector2(13.9, 7.3)], "in6": [3, "in:thrown", 0.3, Vector2(13.9, 7.3)], "in7": [3, "in:high", 1.2, Vector2(8.3, 2.1)],
	"re1": [3, "retch", 0.8, Vector2(8.0, 6.5)], "re2": [3, "retch", 1.35, Vector2(8.0, 6.5)], "re3": [3, "retch", 1.9, Vector2(8.0, 6.5)], "last": [3, "last", 1.5, Vector2(5.5, 5.0)], "lasts": [3, "lasts", 0.9, Vector2(5.5, 5.0)],
	"p3": [3, "", 0.4, Vector2(11.0, 5.5)], "eyewarn": [3, "eyeslam", 0.7, Vector2(8.0, 4.0)], "eyeslam": [3, "eyeslam", 1.34, Vector2(9.8, 5.2)],
	"gaze3": [3, "gaze", 1.45, Vector2(6.0, 6.0)], "death1": [3, "die", 1.0, Vector2(8.5, 7.0)], "death2": [3, "die", 1.45, Vector2(8.5, 7.0)],
	"death3": [3, "die", 4.6, Vector2(8.5, 7.0)], "death4": [3, "die", 6.6, Vector2(8.5, 7.0)],
}
var M
var h
var b
var f
var S: Vector2
var died := 0.0
var _at := Vector2.ZERO


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	if M._arg("what") == "film":
		await _film()
		return
	seed(77)
	load("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.go_to("floor10", "down")
	await M._wait(1.5)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss:
			b = m
		else:
			M._monsters.list.erase(m)
			m.queue_free()
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	h.max_life = 100000.0
	h.life = h.max_life
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	h.world = Vector2(float(M.map.landing["x"]), float(M.map.landing["y"]))
	for i in 90:
		await M.get_tree().process_frame
	h.world = F.stone_to_world(S, 8.5, 6.5)
	await M._wait(0.3)
	f = b.h2.a1.get("fight")
	if M._arg("what") == "hall":
		await _hall()
		return
	var what: Array = SHOTS.keys() if M._arg("what") == "" else Array(M._arg("what").split(","))
	var wrong := 0
	for w in what:
		var q: Array = SHOTS[w]
		h.world = F.stone_to_world(S, q[3].x, q[3].y)
		h._place()
		# (his death's: all of one death)
		if q[1] == "die" and b.dead:
			await _secs(float(q[2]) - died)
			died = float(q[2])
		else:
			_at = q[3]
			await _begin(int(q[0]), str(q[1]))
			await _secs(float(q[2]))
			if q[1] == "die":
				died = float(q[2])
		var all := true
		for g in Art.held:
			for i in Art.held[g]["sheets"].size():
				if Art.held[g].has("raw") and Art.held[g]["job"] != -1 and Art.held[g]["used"] == Art._clock:
					all = false
		if not all:
			wrong += 1
		await M._snap(dir + "/" + w + ".png")
		var held := 0.0
		for g in Art.held:
			for t in Art.held[g]["sheets"]:
				if t != null:
					held += t.get_width() * t.get_height() * (1 if Anew.EYE_ANEW else 4) / 1048576.0
		print("EYE ANEW %s: %.1f MB held in %d groups%s" % [w, held, Art.held.size(), "" if all else "  PICTURES STILL COMING"])
	print("EYE ANEW %d pictures, %d with pictures still coming" % [what.size(), wrong])


func _secs(s: float) -> void:
	var t := 0.0
	while t < s - 0.001:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _begin(ph: int, what: String) -> void:
	var ev: Array = []
	f.wake_t = -1.0
	f.last = false
	f.belly = null
	f.carry = []
	f.waves = []
	f.pools = []
	f.crash = {}
	f.shovel = null
	f.eye = null
	f.rains = []
	f.arms = []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	f.between_t = 0.0
	if what == "change":
		f.ph = ph
		f.mode = "between"
		await _secs(1.0)
		f.body = 2.9
		while f.mode != "change":
			await M.get_tree().process_frame
		return
	f._start_phase(ph, ev)
	b.h2._handle(b, S, ev)
	f.siege = false
	f.water_in = INF
	f.shovel_in = INF
	f.body2_in = INF
	f.eye_in = INF
	f.slam_rounds = -99
	f.body = 0.0
	# (his pictures come behind the game: a second and more for them, as a player's own first moments of a phase give them)
	await _secs(2.6)
	ev = []
	var at: Vector2 = F.world_to_stone(S, h.world.x, h.world.y)
	match what:
		"slam":
			f._begin_slam(f.arms[0], at, ev)
		"smash":
			f._begin_smash(f.arms[0], false, ev)
		"bile", "gaze":
			if ph == 2:
				f.body2_next = what
				f.body2_in = 0.0
				while f.body2 == null:
					await M.get_tree().process_frame
			else:
				f.eye_next = "gaze"
				f.eye_in = 0.0
				while f.eye == null:
					await M.get_tree().process_frame
		"eyeslam":
			f.eye_next = "slam"
			f.eye_in = 0.0
			while f.eye == null:
				await M.get_tree().process_frame
		"shovel", "snap":
			f._begin_shovel(ev)
			f.shovel.end = "l"
			if what == "snap":
				await _secs(3.4)
				var n := 0
				while not f.shovel.snapping and n < 200:
					h.world = F.stone_to_world(S, 1.6, 5.5)
					n += 1
					await M.get_tree().process_frame
		"swallow":
			ev = f.begin_swallow(at)
		"belly", "retch", "in:aim", "in:stuck", "in:slap", "in:thrown", "in:high", "last", "lasts":
			b.h2._handle(b, S, f.begin_swallow(at))
			while f.mode != "belly":
				await M.get_tree().process_frame
			await _secs(0.4)
			h.world = F.stone_to_world(S, _at.x, _at.y)
			if what == "in:high":
				f.belly.step_n = 4
				f.belly.level = 18.0
				for q in 3:
					f.belly.step_n = 3
					f.belly.swell = 1.25
					await _secs(0.12)
					f.belly.swell = -1.0
				f.belly.eye_in = 0.0
			elif what in ["in:aim", "in:stuck"]:
				f.belly.step_n = 2
				f.belly.level = 9.0
				f.belly.eye_in = 0.0
				while f.belly.eye != what.substr(3):
					h.world = F.stone_to_world(S, _at.x, _at.y)
					await M.get_tree().process_frame
			elif what in ["in:slap", "in:thrown"]:
				f.belly.slap_in = 0.0
				if what == "in:thrown":
					while f.belly.fly.is_empty():
						h.world = F.stone_to_world(S, _at.x, _at.y)
						await M.get_tree().process_frame
			elif what in ["retch", "last", "lasts"]:
				await _secs(1.0)
				ev = f.begin_retch()
				if what != "retch":
					b.h2._handle(b, S, ev)
					ev = []
					while f.mode != "fight":
						await M.get_tree().process_frame
					if what == "lasts":
						while f.eye == null:
							await M.get_tree().process_frame
		"die":
			_out()
			await _secs(0.2)
			b.hurt(1e9)
	b.h2._handle(b, S, ev)


## `--what=hall`: HIS BELLY IS LAID OVER THE HALL AND TAKEN AWAY AGAIN: what the hall is made of is the same after it to the last tile, however it ends: he
## throws the hero up, or the fight is begun anew while the hero is in him.
func _hall() -> void:
	var Inside = load("res://scripts/act1/eye_belly_draw.gd")
	var of := func() -> Array:
		var out: Array = []
		for k in ["tiles", "walk", "shut", "pier", "cut", "step", "nav", "height"]:
			out.append(hash(M.map.get(k)))
		out.append(M.map.fence)
		out.append(M.look.stands.get_children().filter(func(c): return c is CanvasItem and c.visible and not c.has_meta("mon")).size() > 20)
		return out
	var ok := func(yes: bool, what: String) -> void: print("EYE HALL %s  %s" % ["ok   " if yes else "WRONG", what])
	var was: Array = of.call()
	_at = Vector2(8.0, 6.5)
	await _begin(3, "belly")
	await _secs(0.5)
	ok.call(not Inside.now.is_empty() and of.call() != was, "swallowed: his belly is laid over the hall")
	ok.call(M.map.fits(h.world.x, h.world.y, 0.3), "the hero stands in it")
	var out: Vector2 = F.stone_to_world(S, 8.5 + 15.0, 5.5)
	ok.call(not M.map.fits(out.x, out.y, 0.3), "and cannot walk out of it")
	var far: Vector2 = F.stone_to_world(S, F.Belly.to_stone(Vector2(-240, 90)).x, F.Belly.to_stone(Vector2(-240, 90)).y)
	ok.call(M.map.fits(far.x, far.y, 0.3), "all of its floor is ground, where the water was")
	b.h2._handle(b, S, f.begin_retch())
	while f.mode != "fight":
		await M.get_tree().process_frame
	await _secs(0.2)
	ok.call(Inside.now.is_empty() and of.call() == was, "thrown up: the hall is as it was")
	ok.call(F.on_stone(F.world_to_stone(S, h.world.x, h.world.y)) and absf(h.ride_lift) < 0.01, "the hero stands on the stone")
	await _begin(3, "belly")
	await _secs(0.5)
	ok.call(not Inside.now.is_empty(), "swallowed again")
	b.h2.a1["fight"] = F.new()
	await _secs(0.3)
	ok.call(Inside.now.is_empty() and of.call() == was, "the fight begun anew from within: the hall is as it was")
	ok.call(absf(h.ride_lift) < 0.01, "the hero's feet on the ground")
	print("EYE HALL DONE")


# --- THE FILM ---

func _film() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 41)
	load("res://scripts/boss_cine.gd").BOSS_INTROS = true
	var P = load("res://scripts/check_boss_profile.gd").new()
	P.M = M
	P.h = h
	P.kind = "eye"
	P.REACT = 0.28
	await P._trial("warrior", 10)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss:
			b = m
		else:
			M._monsters.list.erase(m)
			m.queue_free()
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	P._boss = b
	P._plain()
	h.practice = true
	h.walked = 9999.0
	M.loot.taught = true
	# (as a player that far on: no talent point waiting, no button for one over the picture)
	var T = load("res://scripts/talents.gd")
	var more := true
	while more and T.spent(h.cls, h.talents) < T.points(M.loot.talent_level()):
		more = false
		for tl in T.tree(h.cls)["talents"]:
			if T.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and T.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				h.talents.append(tl["id"])
				h.talents_changed()
				more = true
				break
	# (over his causeway to the stone's jetty, on his own feet: act1/stone.gd)
	var G = M.map.f10gate
	h.world = G.at(G.len - 3.0)
	h._place()
	var t := 0.0
	while not M.stone.on_stone() and t < 9.0:
		var on: Vector2 = G.at(G.len + 1.0) - h.world
		_go(on)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_go(Vector2.ZERO)
	while M.stone._going:
		await M.get_tree().process_frame
	await _secs(1.2)
	print("FILM FROM %d" % Engine.get_frames_drawn())
	# (its pictures as the phone has them, each by its number; its sound is the recording's)
	var at: String = M._arg("shots") + "/frames"
	DirAccess.make_dir_recursive_absolute(at)
	RenderingServer.frame_post_draw.connect(func() -> void:
		M.get_viewport().get_texture().get_image().save_jpg("%s/%05d.jpg" % [at, Engine.get_frames_drawn()], 0.95))
	var frame: SceneTree = M.get_tree()
	t = 0.0
	# (from the jetty onto the stone)
	while b.cine == null and t < 6.0:
		var way: Vector2 = F.stone_to_world(S, 8.5, 7.0) - h.world
		_go(way)
		await frame.process_frame
		t += M.get_process_delta_time()
	_go(Vector2.ZERO)
	while b.cine != null and is_instance_valid(b.cine):
		await frame.process_frame
	f = null
	while f == null:
		await frame.process_frame
		f = b.h2.a1.get("fight")
	print("FILM FIGHT %d" % Engine.get_frames_drawn())
	var heard = null
	if M._arg("soundlog") != "":
		heard = load("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_frames_drawn())
		heard.boss = b
	var dangers: Array = []
	var warned: Array = []
	var last := -9.0
	var done := {}
	var in_ph := 0.0
	var was := ""
	t = 0.0
	while not b.dead and t < 120.0:
		await frame.process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var now := "%d %s" % [f.ph, f.mode]
		if now != was:
			print("FILM %d %s" % [Engine.get_frames_drawn(), now])
			was = now
			in_ph = 0.0
		in_ph += dt
		_direct(in_ph, done)
		P._eye_dangers(b, t, dangers, warned)
		dangers = dangers.filter(func(x): return t < float(x["until"]))
		var tg: Dictionary = P._target(b)
		if f.mode == "belly" and done.has("two") and not done.has("thrown"):
			tg = {"at": F.stone_to_world(S, F.Belly.to_stone(F.Belly.CART).x, F.Belly.to_stone(F.Belly.CART).y), "r": -1.5, "real": false}
		elif f.mode == "belly" and f.belly.eye in ["down", "look", "aim"] and not done.has("one"):
			# (the first time he stands in the open, beside a soldier)
			tg = {"at": F.stone_to_world(S, 4.2, 7.4), "r": -1.2, "real": false}
		var to: Vector2 = Vector2(tg["at"]) - h.world
		var esc: Dictionary = P._escape(b, dangers, t)
		if not esc.is_empty() and not (f.mode == "belly" and done.has("two") and not done.has("thrown")):
			h.auto_attack = false
			h.auto_whirl = false
			var way: Vector2 = esc["way"]
			if float(esc["dist"]) / P.PACE + 0.1 > float(esc["left"]) and t - last > 1.4:
				h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
				last = t
			_go(way)
			continue
		var near: bool = to.length() <= 1.8 + float(tg["r"])
		_go(Vector2.ZERO if near else to)
		if to.length() > 0.01:
			h._turn(to.normalized())
		h.auto_attack = near and bool(tg.get("real", true))
		h.auto_whirl = false
	h.auto_attack = false
	_go(Vector2.ZERO)
	print("FILM DIES %d" % Engine.get_frames_drawn())
	await _secs(8.0)
	if heard != null:
		heard.write(M._arg("soundlog"))
	print("FILM TO %d; his moves %s" % [Engine.get_frames_drawn(), str(M._monsters.used)])


## He walks `way` (tiles), by the thumb's stick, as on a phone; nothing: he stands.
func _go(way: Vector2) -> void:
	var T = M._touch
	var d: Vector2 = load("res://scripts/iso.gd").to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
	if T == null or not T.on:
		h.auto_dir = d
	elif d == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
	else:
		var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
		T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": d.x * 0.9, "dy": d.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


## (the cult's obelisks put out, as the quest has them put out: while one burns he cannot be struck: act1/pillars.gd)
func _out() -> void:
	var q6 = M.get("quest610")
	var Q = q6.get("pillars") if q6 != null else null
	if Q != null and is_instance_valid(Q):
		for p in Q.pillars:
			p["lit"] = false


## What he does and when, so that all of his moves are in a minute of it: each begun by his own rules, only sooner; his tentacles worn down by the
## hero's blows, the last blow of each phase left to him.
func _direct(t: float, done: Dictionary) -> void:
	var low := func(share: float) -> void:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and m.life > m.max_life * share:
				m.life = m.max_life * share
	# (no level gained in the middle of it, no button for one over the picture; his drops held back)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.xp = 0.0
			m.summoned = true
			m.carries = []
	if f.mode == "between" and f.between_t >= 1.0:
		f.body = F.BODY["stand"] - 0.01
	if f.mode == "belly":
		# (his eye comes; it strikes once in the open; the bile rises two steps; a slap from outside throws the hero from the cart; it comes again)
		var Q = f.belly
		if not done.has("in"):
			done["in"] = true
			Q.eye_in = 0.5
			Q.slap_in = INF
		if done.has("thrown") and Q.eye == "look" and not done.has("sooner"):
			done["sooner"] = true
			Q.eye_t = 2.2
		if Q.struck == 1 and Q.eye == "stuck" and not done.has("one"):
			done["one"] = true
			Q.struck = 3
		if Q.eye == "away" and done.has("one") and not done.has("two"):
			done["two"] = true
			Q.step_n = 1
			Q.eye_in = 3.1
		if done.has("two") and not done.has("slap") and F.Belly.on_cart(F.Belly.to_px(F.world_to_stone(S, h.world.x, h.world.y))):
			done["slap"] = true
			Q.slap_in = 0.0
		if done.has("slap") and (not Q.fly.is_empty() or Q.slap > float(F.Belly.SLAP["warn"]) + 0.2):
			done["thrown"] = true
		if done.has("thrown") and Q.struck >= 1 and Q.eye == "stuck" and Q.eye_t > 1.1:
			b.life = minf(b.life, b.max_life * (F.Belly.GIVES + 0.01))
		else:
			b.life = maxf(b.life, b.max_life * (F.Belly.GIVES + 0.06))
		return
	if f.mode != "fight":
		return
	if f.ph == 1:
		if t > 2.0:
			low.call(0.02)
	elif f.ph == 2:
		# (a slap, his mouthful, both water slams and their crash, his gaze, then up at the stone's end)
		if not done.has("p2"):
			done["p2"] = true
			f.body2_in = 0.3
			f.body2_next = "bile"
			f.water_in = 0.0
			f.water_next = "both"
			f.shovel_in = INF
		if done.has("p2") and f.body2 != null and f.body2.kind == "bile" and not done.has("gaze"):
			done["gaze"] = true
		if done.has("gaze") and f.body2 == null and not done.has("gaze2"):
			done["gaze2"] = true
			f.body2_next = "gaze"
			f.body2_in = 0.1
		if done.has("gaze2") and f.body2 != null and f.body2.kind == "gaze":
			done["looked"] = true
		if done.has("looked") and f.body2 == null:
			f.body2_in = INF
			low.call(0.02)
			# (the first struck down by him; the others with it, or he walks after each of them)
			if not done.has("since"):
				done["since"] = t
			var down := 0
			for a in f.arms:
				if a.state == "dying" or a.state == "dead":
					down += 1
			if down > 0 or t - float(done["since"]) > 1.2:
				for m in M._monsters.list.duplicate():
					if is_instance_valid(m) and not m.dead and not m.boss:
						m.hurt(m.life + 1.0)
	elif f.ph == 3:
		if not done.has("p3"):
			done["p3"] = true
			f.eye_in = 0.4 if f.last else INF
		_out()
		if not f.last:
			# (his shovel comes once more, at once)
			if t > 0.2:
				b.life = minf(b.life, b.max_life * F.Belly.TAKES)
			return
		if not done.has("last"):
			done["last"] = t
		if t - float(done["last"]) > 3.0 and b.life > b.max_life * 0.02:
			b.life = b.max_life * 0.02
