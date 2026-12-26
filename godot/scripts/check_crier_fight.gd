## THE CRIER'S NEW FIGHT (act2/crier_fight.gd), played: `--only=crierfight --crieranew=1 --crierfight=1 --what=<..> --shots=<ABS dir> --phone=1266x585 --touch=1`.
##   `--what=moves`   each of his moves begun and pictured at the seconds MOVES says (`--pose=toll`: one of them)
##                    (`--way=45`: which way he faces, degrees: 45 toward us, -45 to the right, 225 away; `--bent=1`)
##   `--what=play`    a fight played by the hand below: `--hand=good|middling|never|far` (`far`: he keeps six tiles off and shoots), `--secs=70`, `--cls=`, `--seed=`, `--life=0.7`;
##                    `--order=shout,heave` his great moves one after the other; `--dents=2,3`, `--caught=1`, `--quick=2`: see _play and _film; `--jumps=30,55` his life at two thirds and at one by then; `--fell=66` his end by then;
##                    `--frames=<dir>` every picture; `--sounds=<file>` what is heard; `--crierintro=1 --bossintros=1` from his entrance on
##   `--what=horn`    A SHORT FILM (tools/clean_film.sh crier-horn): he shouts, the hero is round behind him and strikes his bell, the rain runs out of his horn, and he goes on with a toll: `--ways=45,-45` seen from
##                    one side after another; `--at=94.5,56` where
##   `--what=hard`    six heroes, two hands (tools/crier_hard.sh): `--cls=`, `--hand=`, `--fights=`
##   `--what=sides`   LEFT AND RIGHT: his toll's club and his bent wedge from eight facings, the picture's side against the rules'
##   `--what=marks [--pose=bell,shout]`  each of his signs at a quarter, a half and its last moment; `_room`: the same moment without him and the hero, `_none`: without the sign too, `_in.json`: the
##                   places that will be struck (tools/sign_covers.py reads them)
##   `--what=signs [--tries=30]`  the ground each move marks against the ground it strikes: the hero set down at random about the mark's edge, held there, the move played (--headless is quicker)
##   `--hand=film`   the clever answers of `good`, and the eyes of `middling`: he sees four blows in seven, late; with `--barefilm=1` (tools/clean_film.sh): his words off, the Crier's too
extends "res://scripts/check_boss_profile.gd"

const Bare := preload("res://scripts/bare_film.gd")
const BakedOf := preload("res://scripts/baked_figure.gd")
const Talents := preload("res://scripts/talents.gd")
const MOVES := {
	"toll": ["toll", [0.45, 0.7, 0.8, 0.95, 1.2, 1.5, 1.62], Vector2(2.0, 0.4)], "boots": ["toll", [0.8, 1.45, 1.6, 1.75, 1.95, 2.3], Vector2(-1.1, 0.2)], "shout": ["shout", [0.5, 0.86, 1.0, 1.6, 2.6, 2.95, 3.08, 3.3], Vector2(5.0, 0.6)],
	"torn": ["shout", [1.2, 1.5, 1.62, 1.8, 2.4, 3.6], Vector2(-1.5, 0.1)], "heave": ["heave", [0.4, 0.8, 1.1, 1.35, 1.5, 2.2, 3.4, 4.02, 4.1, 5.0, 5.6], Vector2(4.4, 0.4)], "carpet": ["lines", [0.3, 0.6, 1.0, 1.4, 1.9, 2.6], Vector2(4.0, 0.2)],
	"pull": ["kick", [1.5, 1.6, 1.66, 1.72, 1.78, 1.84, 1.92, 2.0, 2.1, 2.3, 2.7, 4.4], Vector2(5.4, 0.0)], "dent": ["shout", [0.75, 1.3, 2.0], Vector2(2.0, 0.0)],
	"horn": ["ears", [0.05, 0.2, 0.4, 0.55, 0.8, 1.0, 1.25, 1.4, 1.5, 1.7, 1.8, 1.92, 2.04, 2.15, 2.3, 2.4, 3.0, 4.0], Vector2(-0.6, 3.4)],
	"end": ["end", [0.3, 0.7, 1.2, 1.7, 2.1, 2.6, 3.2, 3.7, 4.4, 5.0], Vector2(3.6, 0.8)],
}

var boss
var F
var hand := "good"
var reach := 2.0
var _slip := 0.0
var _id := ""
var _saw := true
var _late := 0.0
var _shouts := 0
var _in_shout := false
var _turns := 0.0
var _heaves := 0
var _in_heave := false
var _sounds: Array = []
var _voice := -1


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "crier"
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	match M._arg("what"):
		"hard":
			await _hard()
		"moves":
			await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _moves()
		"horn":
			await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _horn_film()
		"marks":
			await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _marks()
		"sides":
			await _begin("warrior")
			await _sides()
		"signs":
			await _begin("warrior")
			await _signs()
		_:
			await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior", M._arg("crierintro") == "1")
			await _film()


func _begin(cls: String, intro := false) -> void:
	await _trial(cls, 11)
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
	M.loot.derive()
	if Bare.ON:
		# (the Warrior as he would be that far on: one plain word before his move, no look of its own)
		if h.cls == "warrior":
			Bare.plain(h, ["power"], true)
		else:
			Bare.plain(h)
		Bare.wordless(M)
	h.life = h.max_life
	h.barrier = h.max_barrier
	F = boss.h2
	reach = 1.9 if cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"] else 4.6
	if intro:
		# (at the edge of his square: he walks in from there)
		for r in M.map.rooms:
			if r["kind"] == "boss":
				var mid := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
				h.world = M._free_near(mid + (mid - boss.world).limit_length(6.0))
				print("CRF his square %s, he waits at %s, the hero from %s" % [r, boss.world, h.world])
		h._place()
		return
	boss.waits = false
	# (in the middle of his square, the houses behind him)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + Vector2(-3.0, -5.5))
	h.world = boss.world + Vector2(4.5, 1.5)
	h._place()
	boss.wake_up()
	# (the game holds him still a moment as the hero comes in, his line said: doors.gd)
	var w := 0.0
	while (boss.waits or w < 0.6) and w < 12.0:
		h.life = h.max_life
		h.barrier = h.max_barrier
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	print("CRF he is let go after %.1f s, waits %s" % [w, boss.waits])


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


## name: [his act, which sign, where the hero stands, how far on it is]
const MARKS := {"club": ["toll", "club", Vector2(2.0, 0.4), [0.25, 0.5, 0.92]], "toll": ["toll", "toll", Vector2(4.4, 0.4), [0.25, 0.5, 0.95]], "breath": ["shout", "shout", Vector2(5.0, 0.6), [0.25, 0.5, 0.95]],
	"stands": ["shout", "shout", Vector2(5.0, 0.6), [0.45, 0.7, 0.93]], "carpet": ["lines", "carpet", Vector2(4.0, 0.2), [0.46, 0.7, 0.95]], "bell": ["heave", "bell", Vector2(4.4, 0.4), [0.25, 0.5, 0.9]]}


func _marks() -> void:
	h.unhurt = true
	var home: Vector2 = boss.world
	var way := Vector2(1, -1).normalized() if M._arg("way") == "" else Vector2.from_angle(deg_to_rad(float(M._arg("way"))))
	for id in MARKS:
		if M._arg("pose") != "" and not id in M._arg("pose").split(","):
			continue
		var Q: Array = MARKS[id]
		F.tolls.clear()
		F.go(boss, "")
		F.bell = null
		F.shut = false
		F.bent = 0
		F.hole = false
		F.rest = 99.0
		boss.world = home
		boss.life = boss.max_life
		h.world = home + way * Q[2].x + way.orthogonal() * Q[2].y
		h._place()
		h._turn((home - h.world).normalized())
		await M._wait(0.9)
		boss.face = way
		F.go(boss, Q[0])
		var i := 0
		var spins := 0
		while i < Q[3].size() and spins < 400:
			spins += 1
			await M.get_tree().process_frame
			F.rest = 99.0
			for q in F.signs():
				if q["key"] != Q[1] or float(q["k"]) < float(Q[3][i]) or id == "stands" and F.t < float(F.SILENCE["breath"]):
					continue
				M.get_tree().paused = true
				var name := "%s_%02d" % [id, i]
				await _snap(name)
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
				await M.get_tree().process_frame
				await _snap(name + "_room")
				await _covers(name, q["out"])
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
				M.get_tree().paused = false
				print("CRF MARK %s at %.2f of it" % [name, q["k"]])
				i += 1
				break
	print("CRF MARKS done")


## The same moment without the sign, and which places on the picture lie where it will strike.
func _covers(name: String, on: PackedVector2Array) -> void:
	var T: Transform2D = M.get_viewport().get_canvas_transform()
	var box := Rect2(on[0], Vector2.ZERO)
	for p in on:
		box = box.expand(p)
	var pts: Array = []
	for y in range(int(box.size.y / 0.17) + 1):
		for x in range(int(box.size.x / 0.17) + 1):
			var p := box.position + Vector2(x, y) * 0.17
			if Geometry2D.is_point_in_polygon(p, on) and M.map.walkable(floori(p.x), floori(p.y)):
				var q: Vector2 = T * Iso.to_screen(p.x, p.y)
				pts.append([roundi(q.x), roundi(q.y)])
	F.fx.bare_of_signs(true)
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	await _snap(name + "_none")
	F.fx.bare_of_signs(false)
	var f := FileAccess.open("%s/%s_in.json" % [dir, name], FileAccess.WRITE)
	f.store_string(JSON.stringify(pts))


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# --- each move by itself ---

func _moves() -> void:
	h.unhurt = true
	var home: Vector2 = boss.world
	for id in MOVES:
		if M._arg("pose") != "" and not id in M._arg("pose").split(","):
			continue
		var Q: Array = MOVES[id]
		print("CRF POSE %s" % id)
		F.tolls.clear()
		F.go(boss, "")
		F.bell = null
		F.shut = false
		F.bent = 1 if id == "carpet" else (int(M._arg("bent")) if M._arg("bent") != "" else 0)
		F.hole = id == "carpet"
		F.rest = 99.0
		F._tossed_at = -99.0
		boss.world = home
		boss.life = boss.max_life
		var way := Vector2(1, -1).normalized() if M._arg("way") == "" else Vector2.from_angle(deg_to_rad(float(M._arg("way"))))
		h.world = home + way * Q[2].x + way.orthogonal() * Q[2].y
		h.life = h.max_life
		h._place()
		h._turn((home - h.world).normalized())
		await M._wait(0.7)
		boss.face = way
		var at0: float = F.clock
		if id == "end":
			F.windows = 5
			M._speech = null
			boss.hurt(1e9)
			print("CRF END dead %s life %s state %s waits %s" % [boss.dead, boss.life, boss.state, boss.waits])
		else:
			F.go(boss, Q[0])
		var i := 0
		var spins := 0
		while i < Q[1].size() and spins < 300:
			spins += 1
			await M.get_tree().process_frame
			F.rest = 99.0
			var u: float = F.clock - at0 if id != "end" else boss._dead_for
			if id == "pull" and F.move == "stride" and not F.K.has("fold"):
				h.world = F.K["from"] - boss.face * 0.5 + boss.face.orthogonal() * 0.5
				h._turn(boss.face)
			if id == "torn" and u > 1.0 and u < 1.1:
				h.world = boss.world - boss.face * 1.5
				h._turn(boss.face)
			if id == "torn" and u > 1.45 and F.move == "shout" or id == "dent" and u > 0.55 and u < 0.9 or id == "pull" and F.move == "stride" and F.K.has("from") and boss.world.distance_to(F.K["from"]) > 2.3:
				h.auto_attack = true
			# (`--ail=burn`, poison, chill: it lies on him and on his great bell, not on a box round him)
			if M._arg("ail") != "":
				boss.set(M._arg("ail") + "_t", 4.0)
			if u >= float(Q[1][i]):
				await _snap("%s_%d" % [id, i])
				print("CRF %s at %.2f: %s %s %d" % [id, u, F.move, F._list, F._i])
				i += 1
	print("CRF MOVES done")


## The shout that fails, and what he does about it, from one side after another.
func _horn_film() -> void:
	h.unhurt = true
	hand = "good"
	var home: Vector2 = _mid()
	Bare.hears(M, boss)
	var first := true
	var offs: PackedFloat64Array = (M._arg("offs") if M._arg("offs") != "" else "31,-31").split_floats(",")
	for w in (M._arg("ways") if M._arg("ways") != "" else "45,-45").split(","):
		var way := Vector2.from_angle(deg_to_rad(float(w)))
		# (he takes aim at the hero, who stands before him till then, and turns a little after him as he runs round him: `--offs=` how far short of it he begins, degrees)
		F.tolls.clear()
		F.go(boss, "")
		F.rest = 99.0
		F.tolls_since = 9
		boss.world = home
		boss.life = boss.max_life
		var off := deg_to_rad(offs[0 if first else 1])
		boss.face = way.rotated(off)
		h.world = home + boss.face * 2.0
		h.life = h.max_life
		h._place()
		h._turn((home - h.world).normalized())
		# (his name off the glass first)
		for i in 150 if first else 2:
			boss.face = way.rotated(off)
			await _frame()
		if first:
			Bare.mark("begin")
			Bare.mark("fight")
		first = false
		F.go(boss, "shout")
		var t := 0.0
		var past := 0.0
		var was := ""
		while t < 12.0 and past < 2.5:
			await _frame()
			var dt: float = M.get_process_delta_time()
			t += dt
			for g in ["shout", "heave"]:
				F.since[g] = F.clock
			if F.move != was:
				was = F.move
				print("CRF HORN %.2f %s: %d, he faces %.0f" % [t, was, Engine.get_frames_drawn(), rad_to_deg(boss.face.angle())])
			_go(Vector2.ZERO)
			h.auto_attack = false
			if F.move == "shout":
				if F.t > 0.42:
					_round(-boss.face, 1.35, F.t > 1.0)
				else:
					_turns = 0.0
			elif F.move == "ears":
				# (a blow or two while it lasts, then he looks on, at his left, where the horn is not)
				_round((boss.face.rotated(-PI / 2.0) - boss.face * 0.8).normalized(), 1.7, F.t > 0.5 and F.t < 1.4)
				F.rest = 0.1
			else:
				past += dt
				if F.move == "toll":
					F.rest = 99.0
				if F.move == "toll" and F.t > 0.3:
					_round(-boss.face, 1.7, false)
	_go(Vector2.ZERO)
	Bare.mark("falls")
	Bare.mark("end")
	Bare.heard(dir)


# --- a fight ---

func _film() -> void:
	hand = M._arg("hand") if M._arg("hand") != "" else "good"
	if hand == "far":
		reach = 6.0
	# (`--musicto=<wav>`: the music alone, of the same run, from here on)
	var rec: AudioEffectRecord = null
	if M._arg("musicto") != "" and not Bare.ON:
		rec = AudioEffectRecord.new()
		# (a bus of its own behind the music's, and before it in the row, as a bus may only send that way: his silence puts an effect on the music's
		# and takes it off, and a recorder there loses its thread)
		var tap := 1
		AudioServer.add_bus(tap)
		AudioServer.set_bus_name(tap, "MusicTap")
		AudioServer.set_bus_send(AudioServer.get_bus_index("Music"), "MusicTap")
		AudioServer.add_bus_effect(tap, rec)
		rec.set_recording_active(true)
		print("CRMUSIC from %d, its bus at %.2f dB, the master's %.2f" % [Engine.get_process_frames(), 0.0, AudioServer.get_bus_volume_db(0)])
	print("CRF WALKS IN %d" % Engine.get_process_frames())
	if Bare.ON:
		Bare.hears(M, boss)
	Bare.mark("begin")
	var w := 0.0
	while w < 30.0 and (boss.waits or boss.cine != null):
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
		if M._arg("walkshots") != "" and int(w * 2.0) != int((w - M.get_process_delta_time()) * 2.0):
			await _snap("walk_%02d" % int(w * 2.0))
		if M._arg("why") != "" and int(w) != int(w - M.get_process_delta_time()):
			print("CRWHY walks in %.1f: %.1f apart, waits %s, scene %s waiting %s, state %s, at %s his %s, way %s" % [w, h.world.distance_to(boss.world), boss.waits, boss.cine, boss.cine.waiting if boss.cine != null else "", boss.state, h.world, boss.world, h.auto_dir])
	_go(Vector2.ZERO)
	h.life = h.max_life
	h.barrier = h.max_barrier
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	order = Array(M._arg("order").split(",")) if M._arg("order") != "" else []
	var jumps: Array = Array(M._arg("jumps").split(",")) if M._arg("jumps") != "" else []
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 90.0
	var full: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var t := 0.0
	var worst := 0.0
	var was := ""
	var flasks := 0
	var was_life: float = boss.life
	var tex := 0.0
	var held := 0.0
	var draws := 0.0
	Bare.mark("fight")
	print("CRF AT he %s, the hero %s, the middle %s" % [boss.world, h.world, M.map.area("boss") if M.map.has_method("area") else ""])
	print("CRF FROM %d: his life %d, the hero's %d, his words %s" % [Engine.get_process_frames(), boss.life, full, boss.words])
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _frame()
		var dt: float = M.get_process_delta_time()
		t += dt
		preload("res://scripts/pair_signs_log.gd").one(boss, h)
		_hear(t)
		tex = maxf(tex, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED))
		var kept := 0.0
		for sh in boss.art.sheets:
			if sh != null:
				kept += sh.get_width() * sh.get_height() / 1e6
		held = maxf(held, kept)
		draws = maxf(draws, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		# (a film: his great moves in an order, his life where the story wants it)
		if not order.is_empty() and F.move == "":
			for g in ["shout", "heave"]:
				F.since[g] = F.clock
			# (first to the middle of the square, then his great moves)
			if F.tolls_since >= 1 and F.rest <= 0.05 and (not Bare.ON or boss.world.distance_to(_mid()) < 3.0 or F.tolls_since > int(M._arg("waits") if M._arg("waits") != "" else "1")):
				var g: String = order.pop_front()
				F.tolls_since = 0
				F.go(boss, g)
		if not jumps.is_empty() and t > float(jumps[0]):
			jumps.pop_front()
			boss.life = minf(boss.life, boss.max_life * (0.66 if F.laid == 0 else 0.32))
		# (`--quick=2`: a film's hand strikes only with his first move: his blows count so many times, or the film would be two minutes)
		if M._arg("quick") != "" and boss.life < was_life:
			boss.life = maxf(1.0, was_life - (was_life - boss.life) * float(M._arg("quick")))
		was_life = boss.life
		if M._arg("fell") != "":
			if t > float(M._arg("fell")):
				boss.life = minf(boss.life, 1.0)
			else:
				boss.life = maxf(boss.life, boss.max_life * 0.06)
		# (`--calls=1`: the draw calls of the picture, then with one of the things that draw left out, picture after picture, over and over)
		if M._arg("calls") != "":
			await _calls()
		if F.move != was:
			was = F.move
			print("CRF   %.2f: %s; his life %d%%, the hero's %d%%, %.1f apart, bent %d%s" % [t, was, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * (h.life + h.barrier) / full), h.world.distance_to(boss.world), F.bent, ", holed" if F.hole else ""])
		var now: float = h.life + h.barrier
		if now < last - 1.0:
			worst = maxf(worst, (last - now) / full)
			print("CRF   %.2f: struck in %s: %.1f%%" % [t, F.move, 100.0 * (last - now) / full])
		last = now
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
		_play(dt)
		if M._arg("why") != "" and int(t * 10.0) != int((t - dt) * 10.0):
			print("CRWHY %.2f %s %.2f: %.1f off, %d deg from his face, held %.2f, act %s, attack %s casts %d lunge %.1f go %s at %s" % [t, F.move, F.t, h.world.distance_to(boss.world), roundi(rad_to_deg(boss.face.angle_to(h.world - boss.world))), h.held, h._act, h.auto_attack, h.casts, h._lunge_cd, h.auto_dir, h.world])
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	if M._arg("calls") != "":
		for k in _parts:
			print("CRCALLS OF %s: %.0f on average, %d at most (%d pictures)" % [k, float(_parts[k][0]) / _parts[k][2], _parts[k][1], _parts[k][2]])
	Bare.mark("falls")
	print("CRF END %d: %.1f s, %s; the hero's life %d%%; worst blow %.1f%%; flasks %d; told %s" % [Engine.get_process_frames(), t, "HE IS DEAD" if boss.dead else ("THE HERO FELL" if not h.alive else "his life %d%%" % roundi(100.0 * boss.life / boss.max_life)), roundi(100.0 * (h.life + h.barrier) / full), 100.0 * worst, flasks, F.told])
	var C: Array = F.Fx.cost
	print("CRF COST: what lies and flies %.2f ms a frame; pictures %.1f MB at most, his own %.1f, %d waited for (%.0f ms at most); %d draw calls at most; diary %s" % [C[0] / 1000.0 / maxf(1.0, C[1]), tex / 1e6, held, BakedOf.at_once, BakedOf.at_once_ms, draws, F.diary])
	var u := 0.0
	while u < (6.5 if boss.dead else 0.3):
		await _frame()
		u += M.get_process_delta_time()
		_hear(t + u)
		# (he steps back, beside him, and sees it)
		if boss.dead:
			var beside: Vector2 = boss.world + Vector2(1, -1).normalized() * 3.4 * (1.0 if (h.world - boss.world).dot(Vector2(1, -1)) >= 0.0 else -1.0)
			if u < 2.5 and h.world.distance_to(beside) > 0.3:
				_go(beside - h.world)
			else:
				_go(Vector2.ZERO)
				h._turn((boss.world - h.world).normalized())
	Bare.mark("end")
	if Bare.ON:
		Bare.heard(dir)
	if rec != null:
		rec.set_recording_active(false)
		rec.get_recording().save_to_wav(M._arg("musicto"))
	if M._arg("sounds") != "" and not Bare.ON:
		var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
		f.store_string(JSON.stringify(_sounds, " "))
		f.close()


var order: Array = []
var _parts := {}
var _calls_at := 0
var _called := 0

## What each thing that draws costs: one picture whole, one without it.
func _calls() -> void:
	if F.fx == null or F.move == "" or Engine.get_process_frames() - _called < 7:
		return
	var X = F.fx
	var hud: Array = M.get_children().filter(func(c): return c is CanvasLayer and c.visible)
	var P := {"his fight on the floor (toll, carpet, stones, shadow)": [X], "his rain, drops, birds, beads": [X._air], "the grey world": [X._grey], "the windows' light": [X._wet], "he himself": [boss], "the hero": [h], "what is on the glass (bars, buttons, map)": hud, "all that stands": [M._monsters.stands]}
	var ward = M.get("prison_anew")
	if ward != null:
		P["the new floor's glow, shine, rain, glass"] = [ward._glow, ward._shine, ward._rain, ward._over, ward._shafts]
	var k: String = P.keys()[_calls_at % P.size()]
	_calls_at += 1
	get_tree_paused(true)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var all := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	var was: Array = P[k].map(func(n): return n.self_modulate if n is CanvasItem else null)
	for n in P[k]:
		if n is CanvasLayer:
			n.visible = false
		elif k in ["he himself", "the hero", "all that stands"]:
			n.modulate.a = 0.0
			n.visible = false
		else:
			RenderingServer.canvas_item_set_visible(n.get_canvas_item(), false) if n != X else RenderingServer.canvas_item_clear(n.get_canvas_item())
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var less := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
	for n in P[k]:
		if n is CanvasLayer:
			n.visible = true
		elif k in ["he himself", "the hero", "all that stands"]:
			n.modulate.a = 1.0
			n.visible = true
		else:
			RenderingServer.canvas_item_set_visible(n.get_canvas_item(), true)
	get_tree_paused(false)
	_called = Engine.get_process_frames()
	var q: Array = _parts.get(k, [0, 0, 0])
	_parts[k] = [q[0] + all - less, maxi(q[1], all - less), q[2] + 1]
	print("CRCALLS %d whole, %d without %s, in %s at %.1f, %d stones, %d rings, %d waves" % [all, less, k, F.move, F.t, X._stones.size(), X._rings.size(), X._waves.size()])


func get_tree_paused(on: bool) -> void:
	M.get_tree().paused = on


func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.93)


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
		var his: Array = p.get_meta("his", [-9, ""])
		var mine: bool = int(his[0]) >= Engine.get_process_frames() - 1
		_sounds.append({"t": snappedf(t, 0.01), "frame": Engine.get_frames_drawn(), "name": his[1] if mine else p.stream.resource_path.get_file().get_basename().rstrip("0123456789").trim_suffix("_"), "file": p.stream.resource_path.get_file(), "pitch": snappedf(p.pitch_scale, 0.01), "db": snappedf(p.volume_db, 0.1), "who": "the Crier" if mine else "the hero and the rest"})


func _filmed() -> bool:
	return M._arg("frames") != "" or M._arg("asfilm") != "" or Bare.ON


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
	# (with the phone's controls on it is the stick that walks him: touch.gd writes its way over `auto_dir` every picture)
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
	var id: String = F.move + str(F.tolls.size())
	if id != _id:
		_id = id
		_saw = randf() < 0.57
		_late = 0.0
	_late += dt
	var clever := hand in ["good", "film"]
	var sees := hand == "good" or (hand in ["middling", "far", "film"] and _saw and _late > 0.3)
	var to: Vector2 = boss.world - p
	var d := to.length()
	# (in the bell: one spot, and again)
	if F.shut:
		if F.spot != null:
			h._turn(F.spot)
		h.auto_attack = true
		return
	if h.held > 0.0:
		h._turn(to.normalized())
		h.auto_attack = d < reach + 0.8
		return
	# (the clever answers)
	if clever:
		if F.move == "shout" and F.t < 0.05 and _late < 0.1:
			_shouts += 0 if _in_shout else 1
			_in_shout = true
		elif F.move != "shout":
			_in_shout = false
		# (`--dents=2,3`: at which of his shouts the hand strikes the trumpet as he breathes in; else it goes round behind him)
		# (a film: the next is a shout he means to answer so: he waits for it where the trumpet comes up)
		if Bare.ON and F.move in ["", "toll"] and F.tolls_since >= 1 and not order.is_empty() and order[0] == "shout" and str(_shouts + 1) in M._arg("dents").split(",") and (F.move == "" or F.t > 0.95):
			_round(boss.face, 1.6, false)
			return
		if F.move == "shout" and F.t < 0.9 and str(_shouts) in M._arg("dents").split(","):
			_round(boss.face, 1.6, F.t > 0.24)
			return
		if F.move == "shout" and F.t <= 0.4 and d > 1.9:
			_go(to)
			return
		if F.move == "toll" and F.t < 0.86 and d < 3.2:
			_round(-boss.face, 1.3, F.t < 0.25)
			return
		if F.move == "shout" and F.t < 2.8 and d < 4.0:
			_round(-boss.face, 1.35, true)
			return
		# (`--caught=1`: the bells he does not run from)
		if F.move == "heave":
			if F.t < 0.05 and _late < 0.1 and not _in_heave:
				_heaves += 1
			_in_heave = true
			if str(_heaves) in M._arg("caught").split(","):
				h._turn(to.normalized())
				h.auto_attack = d < 2.3
				return
		else:
			_in_heave = false
		if F.move == "stride" and F.K.has("end"):
			var A: Vector2 = F.K["from"]
			if p.distance_to(A) < 4.0:
				# (round him, and the end he has stepped off from pulled away under him)
				if p.distance_to(A) > 1.1:
					_go(A - p)
				h._turn((boss.world - p).normalized())
				h.auto_attack = p.distance_to(A) < 1.3 and boss.world.distance_to(A) > 1.9
				return
			var E: Vector2 = F.K["end"]
			var f: Vector2 = (E - F.K["from"]).normalized()
			var spot: Vector2 = E + f.orthogonal() * 1.3 * (1.0 if (p - E).dot(f.orthogonal()) > 0.0 else -1.0)
			if p.distance_to(E) < 1.75:
				h._turn((E - p).normalized())
				h.auto_attack = boss.world.distance_to(E) < 5.5
				return
			_go(spot - p)
			if p.distance_to(spot) > 3.0 and h._lunge_cd <= 0.0:
				_leap(spot)
			return
	if sees and F.danger(boss, p, 0.75 if hand == "good" else 0.6):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 18):
				var q := p + w * 0.35 * k
				if not M._monsters.clear(q.x, q.y, 0.3):
					break
				if not F.danger(boss, q, 1.0):
					var c: float = 0.35 * k + (0.5 if q.distance_to(boss.world) > reach + 1.5 else 0.0)
					if c < best_d:
						best_d = c
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			if best_d > 1.6 and h._lunge_cd <= 0.0:
				_leap(p + best * 3.0)
			return
	if hand == "far" or reach > 3.0:
		if d > reach + 0.7:
			_go(to)
		elif d < reach - 0.9 and M._monsters.clear(p.x - to.x / d * 0.8, p.y - to.y / d * 0.8, 0.3):
			_go(-to)
		h._turn(to.normalized())
		h.auto_attack = d < reach + 1.6
		h.auto_whirl = h.auto_attack and not _filmed() and (not h.cls in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24)
		return
	# (a film: the fight is led to the middle of the square, free paving on all sides of him: the hero draws him after)
	if Bare.ON and F.move in ["", "toll"] and boss.world.distance_to(_mid()) > (1.5 if _leading else 2.8):
		_leading = true
		var on: Vector2 = (_mid() - boss.world).normalized()
		# (three strides before him, no more: farther off he stands and tolls)
		var there: Vector2 = boss.world + on * 2.9
		_go(there - p if p.distance_to(there) > 0.3 else Vector2.ZERO)
		h.auto_attack = d < 2.3 and fmod(F.clock, 4.0) > float(M._arg("breath") if M._arg("breath") != "" else "0")
		return
	_leading = false
	# (near: beside him, in a film never between him and the camera)
	if clever and _filmed() and F.move in ["", "ears", "tossed", "onback", "beat", "still"]:
		var a := Vector2(1, -1).normalized()
		# (no greedy hand: now and then he only looks, `--breath=0.8` of each four seconds)
		_round(a if to.dot(a) < 0.0 else -a, 1.5, fmod(F.clock, 4.0) > float(M._arg("breath") if M._arg("breath") != "" else "0"))
		return
	if d > 1.75:
		_go(to)
	else:
		h._turn(to.normalized())
	h.auto_attack = d < 2.3
	h.auto_whirl = d < 2.0 and not _filmed() and (not h.cls in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24)


## (the drain in the middle of his square, and a little nearer to us)
var _leading := false

func _mid() -> Vector2:
	var q: PackedStringArray = str(M._arg("mid")).split(",")
	return Vector2(float(q[0]), float(q[1])) if q.size() == 2 else boss.world


## Out of it at a leap: her swipe as it is today; in a film a plain roll.
func _leap(to: Vector2) -> void:
	if Bare.ON and h.roll != null:
		h.auto_roll = to
	else:
		h.auto_lunge = to


## To the side `way` of him, `far` off, round him and not through him; and there he strikes.
func _round(way: Vector2, far: float, hit: bool) -> void:
	var p: Vector2 = h.world
	var off: Vector2 = p - boss.world
	var spot: Vector2 = boss.world + way * far
	if p.distance_to(spot) > 0.4:
		var a := off.angle_to(way)
		if absf(a) > 0.7:
			# (one way round, and he keeps to it)
			if absf(a) < 2.5 or _turns == 0.0:
				_turns = signf(a)
			var side: Vector2 = off.normalized().rotated(_turns * PI / 2.0)
			_go(side + off.normalized() * clampf(1.6 - off.length(), -0.6, 1.0))
		else:
			_go(spot - p)
	h._turn(-off.normalized()) if p.distance_to(spot) <= 0.4 else null
	h.auto_attack = hit and off.length() < 2.2 and absf(off.angle_to(way)) < 0.9


# --- how hard ---

func _hard() -> void:
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	var fights := int(M._arg("fights")) if M._arg("fights") != "" else 1
	for cls in (M._arg("cls") if M._arg("cls") != "" else ",".join(all)).split(","):
		for q in (M._arg("hand") if M._arg("hand") != "" else "middling,never").split(","):
			for n in fights:
				seed(7000 + 31 * all.find(cls) + 1000 * n + (5 if q == "middling" else 0))
				await _one(cls, q, n)
	print("CRHARD DONE")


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
		# (fallen: in practice he is up again, whole, from nearly nothing)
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
		if M._arg("why") != "" and int(t * 2.0) != int((t - dt) * 2.0):
			print("CRWHY %.1f %s act %s invuln %.2f held %.2f shut %s apart %.1f life %d+%d" % [t, F.move, h._act, h._invuln, h.held, F.shut, h.world.distance_to(boss.world), h.life, h.barrier])
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	if M._arg("why") != "":
		print("CRDIARY %s" % [F.diary])
	print("CRHARD " + JSON.stringify({"cls": cls, "hand": q, "n": n, "won": not is_instance_valid(boss) or boss.dead, "fell": fell, "t": roundi(t), "left": roundi(100.0 * boss.life / boss.max_life) if is_instance_valid(boss) else 0, "flasks": flasks, "worst": snappedf(worst, 0.001), "by": by, "told": F.told, "windows": F.windows, "hole": F.hole}))


# --- the marks ---

func _signs() -> void:
	var home: Vector2 = _mid()
	var R := RandomNumberGenerator.new()
	R.seed = 4
	h.practice = true
	# (its name; his move; when the mark is fixed; when it strikes, a little before and after; how far off the hero is set)
	for q in [["club", "toll", 0.46, 0.8, 2.6], ["toll", "toll", 0.84, 1.5, 6.0], ["toll on", "toll", 1.54, 2.2, 7.0], ["shout", "shout", 0.5, 3.12, 7.0], ["bell", "heave", 1.02, 1.45, 5.0], ["carpet", "kick", 0.1, 3.0, 5.0]]:
		var n := {"in_hit": 0, "in_missed": 0, "out_hit": 0, "out_missed": 0}
		for i in int(M._arg("tries")) if M._arg("tries") != "" else 30:
			F.tolls.clear()
			F.go(boss, "")
			F.bell = null
			F._let_out()
			F.fx.bell_up()
			F.bent = 0
			F._tossed_at = F.clock
			F.rest = 99.0
			h.stats["dodge"] = 0.0
			h.stats["block_chance"] = 0.0
			h.life = h.max_life
			h.barrier = h.max_barrier
			boss.life = boss.max_life
			boss.world = home
			boss.state = "chase"
			var aim: Vector2 = home + Vector2.from_angle(R.randf() * TAU) * R.randf_range(1.4 if q[0] != "toll on" else 5.4, float(q[4]))
			h.world = aim
			h._place()
			boss.face = (aim - home).normalized()
			await M.get_tree().process_frame
			F.rest = 99.0
			F.go(boss, q[1])
			var from := Vector2.INF
			var inside := false
			var struck := false
			var w := 0.0
			while w < float(q[3]) + 0.12:
				if q[0] == "toll on" and w >= 0.84 and w < 0.9 and aim.distance_to(home) < 7.1:
					# (out of the first one's way)
					aim = home + (aim - home).rotated(0.5).normalized() * 7.2
				if w >= float(q[2]) and from == Vector2.INF:
					# (about the mark's own edge)
					var O := PackedVector2Array()
					for s in F.signs():
						if s["key"] == q[0]:
							O = s["out"]
					if O.is_empty():
						break
					var k := R.randi() % O.size()
					from = O[k].lerp(O[(k + 1) % O.size()], R.randf()) + Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.03, 0.6)
				h.world = aim if from == Vector2.INF else from
				h._invuln = 0.0
				h._knock_t = 0.0
				h.life = h.max_life
				F.rest = 99.0
				if from != Vector2.INF:
					for s in F.signs():
						if s["key"] == q[0] and (float(s["hurts"]) < 0.1 if q[0] != "shout" else F.t > F._silence_ends()):
							inside = inside or Geometry2D.is_point_in_polygon(from, s["out"])
				h.blow_log = []
				await M.get_tree().process_frame
				w += M.get_process_delta_time()
				if from != Vector2.INF and w > float(q[3]) - 0.12 - (2.5 if q[0] == "carpet" else 0.0) and (q[0] != "bell" or F.shut) and not h.blow_log.is_empty():
					struck = true
			if from == Vector2.INF:
				continue
			n[("in_" if inside else "out_") + ("hit" if struck else "missed")] += 1
			if inside != struck:
				print("SIGNS   %s: %s though %s it, he %s from him, his face %s" % [q[0], "struck" if struck else "not struck", "in" if inside else "out of", (from - boss.world).snapped(Vector2(0.01, 0.01)), boss.face])
		print("SIGNS crier %-7s stood in the mark: struck %d, not %d; stood out of it: struck %d, not %d" % [q[0], n["in_hit"], n["in_missed"], n["out_hit"], n["out_missed"]])
	print("SIGNS done")


# --- left and right ---

func _sides() -> void:
	var A = load("res://scripts/act1/act1.gd")
	var At = load("res://scripts/act2/crier_fight_at.gd")
	var bad := 0
	for k in 8:
		var f := Vector2.from_angle(k * PI / 4.0)
		boss.face = f
		var hd: int = A.hand_of(true, f, boss.art)
		# (his handbell is in his left hand: at the stroke its mouth is before him, a little to his left; his wedge bends to his left)
		var q: Vector3 = At.HAND["toll"][16]
		var mouth: Vector2 = A.beside(Vector2.ZERO, f, hd, q.x, q.y)
		F.bent = 1
		var out: Vector2 = F.out_way(boss)
		var left: Vector2 = A.beside(Vector2.ZERO, f, hd, 0.0, 1.0)
		var ok: bool = mouth.normalized().dot(f) > 0.75 and out.dot(left) > 0.3 and hd == 1
		bad += 0 if ok else 1
		print("CRSIDES %d: hand %d, the club lands %.2f before him %.2f to his left, the bent wedge %.0f degrees to his left: %s" % [k * 45, hd, q.x, q.y, rad_to_deg(out.angle_to(f)), "OK" if ok else "WRONG"])
	F.bent = 0
	print("CRSIDES done, %d WRONG" % bad)
