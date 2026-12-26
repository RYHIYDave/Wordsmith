## THE PHYSICIAN'S NEW FIGHT, LOOKED AT AND PLAYED (`--only=physicianfight --physicianfight=1 --shots=<ABS dir> --phone=1266x585 --touch=1`; physician_fight.gd):
##   `--what=poses`  each move from a chosen side, a picture at its moments (`--pose=rap` one alone; `--face=1,0`)
##   `--what=fight`  a whole fight, the Warrior of floor 14's test hero, by a player who finds each clever answer once (`--secs=`, `--life=` his life's share as
##                 it begins, `--seed=`, `--soundlog=<json>`: sfx_log.gd); filmed with --write-movie (tools/physician_fight_film.sh)
##                 `--hand=far --cls=mage`: by one who keeps six to eight tiles off and shoots, runs when he comes, rolls out of what comes at him (`_far`); a line
##                 for each move at the end: how often made, how often it struck, how much nearer it brought him, how long he went after the hero in vain
##   `--what=hall`   his theatre with nobody in it, by the lamp's light, in his dark, and once the lamp is out
##   `--what=page`   the moments of his drawn page (docs/audit/2026-12-23/physician-fight/fight_drawn.png), staged as they stand there, nothing on the glass
##                 (`--barefilm=1`): <shots>/<moment>.png, and every blow's sign, begun and at its last, <shots>/sign_<move>.png, sign_<move>2.png (`--masks=1`: and
##                 _bare, with neither of them in it; `--signs=1` those alone); `--pose=look,rap` some alone
##   `--what=alone`  his own pictures by themselves, clear round them, in the colours of the game's list (tools/physician_line_up.py)
##   `--what=burn`   burning, poisoned, chilled
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const F := preload("res://scripts/act2/ph_fight.gd")
const Bare := preload("res://scripts/bare_film.gd")
var M
var h
var dir := ""
var boss = null
const POSES := [["rap", 0, [0.13, 0.7, 0.95, 1.02, 1.2], Vector2(2.0, -1.0)], ["club", 1, [0.5, 0.72, 0.78, 1.0], Vector2(1.5, -1.2)], ["needle", 2, [0.6, 1.2, 1.7], Vector2(1.8, -1.6)],
	["lens", 3, [0.6, 1.4, 2.4], Vector2(4.0, -2.0)], ["leeches", 4, [0.5, 0.7, 1.1], Vector2(3.4, -2.0)], ["bed", 5, [], Vector2(4.0, -3.0)]]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	if M._arg("what") == "fight":
		var who: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
		M.set_class(who, true)
		Save.restore_run(M, M.trial_run(who, 14))
		M.loot.derive()
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	if M._arg("cls") != "" and M._arg("what") != "fight":
		M.set_class(M._arg("cls"), true)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 4)
	await M.go_to("floor14", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "physician":
			boss = m
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	if M._arg("asfilm") == "1":
		await _film()
		print("PHFIGHT done")
		return
	h.world = boss.world + Vector2(3, 1)
	h._place()
	boss.waits = false
	boss.wake_up()
	# (his opening waited out: till then he stands and looks)
	var w := 0.0
	while w < 12.0 and (boss.waits or w < 0.6):
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	print("PHFIGHT waited %.1f s" % w)
	print("PHFIGHT his figure %s, his rules %s" % [boss.art.name, boss.h2.get_script().resource_path])
	match M._arg("what"):
		"fight":
			await _fight()
		"burn":
			await _burn()
		"alone":
			await _alone()
		"hall":
			await _empty()
		"beds":
			await _beds_left()
		"rises":
			await _rises()
		"solids":
			await _solids()
		"page":
			await _page()
		_:
			await _poses()
	print("PHFIGHT done")


func _snap(name: String) -> void:
	# (`--masks=1`: the world stands still while its pictures are taken, so that they are all of one moment)
	M.get_tree().paused = M._arg("masks") == "1"
	await _shot(name)
	M.get_tree().paused = false


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
	# (`--masks=1`: the same moment without him, and without the hero: tools/physician_stand_out.py asks how each stands out from what is round him)
	if M._arg("masks") == "1":
		var T: Transform2D = M.get_viewport().get_canvas_transform()
		print("PAGE %s him %s hero %s zoom %.2f" % [name, T * boss.position if is_instance_valid(boss) else Vector2.ZERO, T * h.position, T.get_scale().x])
		# (a sign: with neither of them in the picture; and how much of what will be struck lies under boards that are at it)
		if name.begins_with("sign_"):
			var off: Array = [boss._sprite, h._sprite, h.get("_tails_back"), h.get("_tails_front")].filter(func(c): return c != null)
			for c in off:
				c.visibility_layer = 0
			await RenderingServer.frame_post_draw
			_share(name)
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_bare.png" % [dir, name])
			for c in off:
				c.visibility_layer = 1
			return
		for q in [[boss, "him"], [h, "hero"]]:
			if not is_instance_valid(q[0]):
				continue
			q[0]._sprite.visibility_layer = 0
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, name, q[1]])
			q[0]._sprite.visibility_layer = 1
		# (the operation: the bed's own shape too: tools/physician_three_shapes.py)
		if name.begins_with("op"):
			var bed: Node2D = boss.h2.hall.beds[3]["n"]
			bed.visibility_layer = 0
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_bed.png" % [dir, name])
			bed.visibility_layer = 1


## How much of what the rule strikes is under the boards his sign has got hold of, this moment.
func _share(name: String) -> void:
	var r = boss.h2
	print("SIGN %s: %d draw calls in the picture" % [name, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
	for S in r.hall._boards.now:
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var struck: Callable
		match str(S["id"]):
			"rap":
				struck = func(p: Vector2) -> bool: return F.rap_strikes((p - at).dot(f), (p - at).dot(f.orthogonal()))
			"club":
				var o: Vector2 = r.beside(at, f, 1, float(F.CLUB["at"]), -0.15)
				struck = func(p: Vector2) -> bool: return p.distance_to(o) <= float(F.CLUB["r"])
			"dart":
				var way: Vector2 = r.dart_way(boss, h)
				var far: float = r.dart_far(boss, h) + 0.35
				struck = func(p: Vector2) -> bool: return absf((p - at).dot(way.orthogonal())) < float(F.DART["r"]) and (p - at).dot(way) > 0.2 and (p - at).dot(way) < far
			"bed":
				var from: Vector2 = at + f * float(F.BED["off"])
				var long: float = (S["box"] as Rect2).size.length()
				struck = func(p: Vector2) -> bool: return absf((p - from).dot(f.orthogonal())) < float(F.BED["half"]) and (p - from).dot(f) > 0.9 and (p - from).dot(f) < long - 1.6
			_:
				continue
		print("SIGN %s %s k %.2f boards %d covers %.0f %%" % [name, S["id"], S["k"], r.hall._boards.boards(S).size(), 100.0 * r.hall._boards.covered(S, struck)])


func _quiet() -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _alone() -> void:
	const All := preload("res://scripts/anew.gd")
	_quiet()
	for q in [["idle", 0], ["rap", 14], ["clubhit", 15]]:
		boss.h2.act = null
		boss.waits = true
		var f: Dictionary = {}
		for i in 200:
			f = boss.art.frame(1.0, 0.0, q[0], q[1], true)
			if f.get("tex") != null and boss.art.whole():
				break
			boss.art.want(q[0], boss.art.side_of(1.0, 0.0)[0])
			await M.get_tree().process_frame
		var s := Sprite2D.new()
		s.texture = f["tex"]
		s.material = preload("res://scripts/physician_anew.gd").ink(preload("res://scripts/physician_fight.gd").ink("red" if q[0] == "clubhit" else ""))
		All.picture(s).save_png("%s/alone_%s.png" % [dir, q[0]])
		s.free()


func _empty() -> void:
	_quiet()
	boss.world = boss.h2.hall.home
	h.world = boss.world + Vector2(1.0, 0.6)
	h._place()
	boss.h2.hall.lamp.visible = true
	await M._wait(0.6)
	var hall = boss.h2.hall
	for q in ["light", "dark", "out"]:
		if q == "dark":
			hall.darken()
		if q == "out":
			hall.lamp.lit = false
			hall.lamp.swings = false
		await M._wait(1.6)
		boss.visible = false
		h.visible = false
		await _snap("hall_" + q)
		boss.visible = true
		h.visible = true


## Each ail on him, standing, in a move and on all fours: a picture of each, and that it shows on him and hurts him.
func _burn() -> void:
	for q in [["fire", "burning"], ["poison", "poisoned"], ["ice", "chilled"]]:
		for how in ["stand", "rap", "green"]:
			boss.h2.act = null
			boss.h2.dose = "green" if how == "green" else ""
			boss.h2.dose_t = 0.0
			h.world = boss.world + Vector2(2.2, -1.0)
			h._place()
			_quiet()
			boss.life = boss.max_life
			boss.shield = 0.0
			boss.burn_t = 0.0
			boss.poison_t = 0.0
			boss.chill_t = 0.0
			match q[0]:
				"fire":
					boss.set_alight(60.0)
				"poison":
					boss.dose(60.0)
				"ice":
					boss.chill_by(0.3)
			if how == "rap":
				boss.h2.start_act(boss, F.ACTS, 0, h)
			for i in 26:
				_quiet()
				await M.get_tree().process_frame
			var l0: float = boss.life
			await _snap("ail_%s_%s" % [q[1], how])
			for i in 30:
				_quiet()
				await M.get_tree().process_frame
			print("PHFIGHT AIL %s, %s: burn %.0f for %.1f s, poison %.0f for %.1f s, pace %.2f; a second takes %d of his life" % [q[1], how, boss.burn_dps, boss.burn_t, boss.poison_dps, boss.poison_t, boss.chill_pace(), l0 - boss.life])
	boss.h2.dose = ""


func _poses() -> void:
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		boss.world = home
		var off: Vector2 = q[3]
		if M._arg("face") != "":
			var g: PackedFloat64Array = M._arg("face").split_floats(",")
			off = Vector2(g[0], g[1]).normalized() * off.length()
		h.world = home + off
		h._place()
		h.held = 0.0
		h.life = h.max_life
		for i in 12:
			_quiet()
			await M.get_tree().process_frame
		boss.h2.act = null
		boss.h2.dose = "red" if q[0] == "club" else ""
		boss.h2.start_act(boss, F.ACTS, q[1], h)
		if q[0] == "bed":
			boss.h2.half = true
			boss.h2.hall.darken()
			var last := ""
			var k := 0
			var t := 0.0
			while boss.h2.act != null and t < 9.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if boss.h2.act == null:
					break
				var ph: String = boss.h2.act["ph"]
				var pt: float = boss.h2.act["pt"]
				if ph != last:
					last = ph
					k = 0
				if pt > [0.3, 0.8, 1.4][k]:
					await _snap("bed_%s%d" % [ph, k])
					k = mini(2, k + 1)
					if k == 2 and ph != "op":
						k = 2
			continue
		var i := 0
		var tt := 0.0
		while boss.h2.act != null and i < q[2].size() and tt < 6.0:
			await M.get_tree().process_frame
			tt += M.get_process_delta_time()
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		await M._wait(0.4)
		if q[0] == "needle":
			for n in 3:
				await M._wait(0.45)
				await _snap("needle_after%d" % n)
			boss.h2.dose_t = 99.0
			await M._wait(2.8)
		if q[0] == "leeches":
			for n in 4:
				await M._wait(0.8)
				await _snap("leeches_after%d" % n)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	h.world = boss.world + Vector2(2.4, 1.0)
	h._place()
	_quiet()
	M._speech = null
	await M._wait(0.4)
	boss.hurt(1e9)
	var t2 := 0.0
	for T in [0.5, 1.2, 2.0, 2.4, 3.0, 4.2, 5.2]:
		while t2 < T:
			await M.get_tree().process_frame
			t2 += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 10))


# --- his page, moment by moment ---------------------------------------------------------------------------------------------------------------

## So many seconds of the game: the hero where he is put, looking at him; nothing of his begins by itself.
func _still(secs: float, off := Vector2.INF) -> void:
	var t := 0.0
	var here: Vector2 = boss.world
	while t < secs:
		if off != Vector2.INF:
			boss.world = here
			h.world = boss.world + off
			h._place()
			h._turn((boss.world - h.world).normalized())
		_quiet()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## His move `i` begun with the hero at `off`, a picture at each of `at` ([seconds into it, name]); left when it is over.
func _staged(i: int, off: Vector2, at: Array, strikes := []) -> void:
	# (`--signs=1`: the signs alone)
	if M._arg("signs") == "1":
		at = at.filter(func(q): return str(q[1]).begins_with("sign_"))
	h.world = boss.world + off
	h._place()
	h.held = 0.0
	h.life = h.max_life
	boss.face = off.normalized()
	boss.h2.act = null
	boss.h2.start_act(boss, F.ACTS, i, h)
	var n := 0
	var t := 0.0
	while boss.h2.act != null and n < at.size() and t < 7.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		boss._cd = 99.0
		# (he steps out of what comes down, at the last moment)
		if i <= 1 and boss.h2.act != null and float(boss.h2.act["t"]) > float(F.ACTS[i]["hit"]) - 0.12:
			h.world = boss.world + off.normalized() * 4.7
			h._place()
		h._turn((boss.world - h.world).normalized())
		if not strikes.is_empty() and t > float(strikes[0]):
			h.auto_attack = true
		if boss.h2.act != null and float(boss.h2.act["t"]) >= float(at[n][0]):
			await _snap(at[n][1])
			n += 1
	h.auto_attack = false


func _dosed(c: String) -> void:
	boss.h2.act = null
	boss.h2.dose = c
	boss.h2.juice = c
	boss.h2.dose_t = 0.0
	boss.h2._dart = {}
	boss.h2._still = 0.0


func _fresh() -> void:
	boss.h2.act = null
	boss.h2.dose = ""
	boss.h2.juice = ""
	boss.h2._dart = {}
	boss.life = boss.max_life
	boss.world = boss.h2.hall.home
	boss.h2.hall.needle_at = Vector2.INF
	h.held = 0.0
	boss._set_list("idle", true)


func _page() -> void:
	var R := Vector2(1, -1).normalized()
	var hall = boss.h2.hall
	var one: PackedStringArray = M._arg("pose").split(",", false)
	var asked := func(k: String) -> bool: return one.is_empty() or k in one
	h.unhurt = true
	for i in 3:
		h.loadout.front[i] = []
	M.loot.derive()
	if M._touch != null:
		M._touch.set_process(false)
	_fresh()
	await _still(2.4, R * 2.5)
	# (`--dark=1`: the same in the ward's dark, under his lamp)
	if M._arg("dark") == "1":
		boss.h2.half = true
		hall.darken()
		await _still(1.9, R * 2.5)
	if asked.call("look"):
		await _snap("look")
		boss.face = R
	if asked.call("holes"):
		# (what his blows leave: each break, two by two; and the oldest closing as a third is made)
		_fresh()
		var B = hall._broke
		for kind in ["arm", "rap"]:
			for two in 2:
				B.holes = []
				for k in 2:
					B._last = -1
					while B._last != two * 2 + k:
						B.holes = B.holes.filter(func(q): return q["i"] != two * 2 + k)
						B.open_at(hall.home + [Vector2(0.4, 1.3), Vector2(2.3, -0.7)][k], kind, 11 + 13 * k + 31 * two + randi() % 400)
						if B._last != two * 2 + k:
							B.holes.pop_back()
				await _still(0.35, -R * 2.2 - Vector2(0.6, 0.6))
				await _snap("holes_%s%d" % [kind, two])
		B.holes = []
		B.open_at(hall.home + Vector2(0.2, 1.6), "arm", 101)
		await _still(0.3, -R * 2.2)
		B.open_at(hall.home + Vector2(2.4, -0.4), "arm", 205)
		await _still(0.3, -R * 2.2)
		B.open_at(hall.home + Vector2(2.2, 1.7), "arm", 318)
		for z in 4:
			await _still(0.14, -R * 2.2)
			await _snap("holes_shut%d" % z)
	if asked.call("rap"):
		_fresh()
		await _still(0.4, R * 3.5)
		await _staged(0, R * 3.5, [[0.4, "sign_rap"], [0.7, "rap_up"], [0.85, "sign_rap2"], [1.0, "rap_hit"], [1.06, "rap_down"], [1.2, "rap_down2"]])
	if asked.call("lens"):
		# (the hero to his left, the ward's row behind the hero)
		_fresh()
		var off := Vector2(-4.4, 0.35)
		await _still(1.2, off)
		await _staged(3, off, [[1.0, "sign_lens"], [1.7, "lens"], [2.3, "lens2"]])
		await _still(0.6, Vector2(37.5, 177.5) + Vector2(1.6, 1.0) - boss.world)
		await _snap("lens_heart")
	if asked.call("red"):
		_fresh()
		hall.lens_off(99.0)
		boss.h2.last_colour = "green"
		if M._arg("signs") != "1":
			await _still(0.6, -R * 2.6)
			await _staged(2, -R * 2.6, [[0.95, "red_fills"], [1.5, "red"]])
		_dosed("red")
		await _still(0.9, R * 3.3)
		await _staged(1, R * 3.3, [[0.3, "sign_club"], [0.5, "club_up"], [0.62, "sign_club2"], [0.79, "club_down"], [0.95, "club_down2"]])
	if asked.call("green"):
		_fresh()
		_dosed("green")
		await _still(0.05, R * 4.2)
		var got := 0
		var early := false
		var t := 0.0
		while got < (1 if M._arg("signs") == "1" else 2) and t < 4.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var r = boss.h2
			r.dose_t = 0.1
			if got == 0:
				h.world = boss.world + R * 4.2
				h._place()
			if got == 0 and r._dart.is_empty() and r._still > float(F.DART["crouch"]) * 0.4 and not early:
				early = true
				await _snap("sign_dart")
			if got == 0 and r._dart.is_empty() and r._still > float(F.DART["crouch"]) * 0.88:
				await _snap("sign_dart2")
				got = 1
			elif got == 1 and not r._dart.is_empty() and float(r._dart["gone"]) > 2.2:
				await _snap("green")
				got = 2
	if asked.call("blue"):
		_fresh()
		_dosed("blue")
		boss.face = -R
		await _still(0.9, -R * 1.6)
		var t2 := 0.0
		while t2 < 0.62:
			boss.h2.dose_t = 0.5
			h.auto_attack = true
			await M.get_tree().process_frame
			t2 += M.get_process_delta_time()
			if t2 > 0.3 and t2 < 0.34:
				await _snap("blue")
		await _snap("blue2")
		h.auto_attack = false
	if asked.call("leeches") or asked.call("bed") or asked.call("end"):
		_fresh()
		boss.h2.half = true
		hall.darken()
		await _still(1.9, R * 3.4)
	if asked.call("leeches"):
		# (thrown at one who keeps his distance: where that one stands)
		await _still(0.6, R * 6.4)
		await _staged(4, R * 6.4, [[0.95, "sign_leeches"]])
		await _still(0.12)
		await _snap("sign_leeches2")
		for q in hall._leeches:
			q["n"].queue_free()
		hall._leeches = []
		if M._arg("signs") == "1":
			return
		_fresh()
		await _still(0.9, R * 3.4)
		await _staged(4, R * 3.4, [[0.6, "jar"], [0.92, "leeches_fly"]])
		await _still(0.6, R * 4.9)
		# (they have drunk, and are let go one after another, as they are in the fight: full, all on the way to him)
		var full: Array = hall._leeches.duplicate()
		for q in full:
			q["do"] = "waits"
		for n in full.size():
			var q: Dictionary = full[n]
			var side: float = [0.0, -0.75, 0.7, -0.3, 0.35][n % 5]
			q["at"] = h.world - R * 0.75 + R.orthogonal() * side
			q["got"] = 40.0
			q["way"] = [h.world - R * 0.3, q["at"]]
			q["t"] = 0.0
			q["do"] = "home"
			await _still(0.62, R * 4.9)
		await _still(0.3, R * 4.9)
		await _snap("leeches")
		h.unhurt = true
		for q in hall._leeches:
			q["n"].queue_free()
		hall._leeches = []
	if asked.call("bed"):
		_fresh()
		var off2 := R * 5.0
		h.world = boss.world + off2
		h._place()
		boss.h2.start_act(boss, F.ACTS, 5, h)
		var said := ""
		var t4 := 0.0
		while boss.h2.act != null and t4 < 12.0 and not (M._arg("signs") == "1" and said.contains("sign_bed2")):
			await M.get_tree().process_frame
			t4 += M.get_process_delta_time()
			boss._cd = 99.0
			if boss.h2.act == null:
				break
			var ph: String = boss.h2.act["ph"]
			var pt: float = boss.h2.act["pt"]
			for q in [["aim", 0.32, "sign_bed"], ["aim", 0.7, "sign_bed2"], ["run", 0.22, "bed_run"], ["carry", 0.7, "bed_carry"], ["op", 0.6, "op_up"], ["op", 0.95, "op_down"], ["op", 1.36, "op"], ["op", 1.96, "op2"]]:
				if ph == q[0] and pt >= float(q[1]) and not said.contains(q[2] + ";"):
					said += q[2] + ";"
					await _snap(q[2])
					if q[2] == "bed_carry":
						# (off in time: he works on over an empty bed)
						h.auto_roll = h.world + R
			if ph == "op":
				var b: Vector2 = hall.beds[3]["at"]
				h.world = boss.world - boss.face * 1.85 + Vector2(0.35, 0.35)
				h._place()
				h._turn((boss.world - h.world).normalized())
				h.auto_attack = pt > 0.9
				if b == Vector2.INF:
					break
		h.auto_attack = false
	if asked.call("end"):
		_fresh()
		await _still(0.6, -R * 2.6 + Vector2(0.5, 0.5))
		M._speech = null
		boss.h2._freed = 2
		boss.hurt(1e9)
		var t5 := 0.0
		for q in [[0.75, "end_held"], [1.4, "end_held2"], [2.1, "end_pulled"], [3.3, "end_bed"], [4.3, "end_sheet"], [6.2, "end_day"], [8.0, "end_day2"]]:
			while t5 < float(q[0]):
				await M.get_tree().process_frame
				t5 += M.get_process_delta_time()
			await _snap(q[1])


# --- a whole fight ---------------------------------------------------------------------------------------------------------------------------

var _frame_n := 0
var _raps := 0
var _needles := 0
var _beds := 0
var _was_act = null
var _heard = null
var _side := 1.0
var _roll_in := 0.0
var _buttons := 0


func _go(way: Vector2) -> void:
	# (away from him, but not out to the wall)
	if boss != null and boss.h2 != null and boss.h2.hall != null and way.length() > 0.02:
		var back: Vector2 = boss.h2.hall.home - h.world
		if back.length() > 3.2:
			way = way.normalized() + back.normalized() * 0.9
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.02 else Vector2.ZERO


func _to(at: Vector2, near := 0.12) -> bool:
	var d: Vector2 = at - h.world
	if d.length() <= near:
		return true
	# (round him, not through him)
	var off: Vector2 = h.world - boss.world
	if off.length() < 1.15 and d.normalized().dot(-off.normalized()) > 0.35:
		d = d.normalized() + off.normalized().rotated(1.2 * _side) * 1.1
	# (and round what stands there)
	for k in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]:
		var q: Vector2 = h.world + d.normalized().rotated(k) * 0.6
		if boss.mgr.clear(q.x, q.y, 0.3):
			d = d.rotated(k)
			break
	_go(d)
	return false


func _hit_him() -> void:
	h._turn((boss.world - h.world).normalized())
	h.auto_attack = true


func _play(_dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var r = boss.h2
	var hall = r.hall
	var a = r.act
	if hall == null or not h.alive:
		return
	if a != null and not is_same(a, _was_act):
		match str(F.ACTS[a["i"]]["id"]):
			"physician:rap":
				_raps += 1
			"physician:needle":
				_needles += 1
			"physician:bed":
				_beds += 1
		_was_act = a
	var id: String = str(F.ACTS[a["i"]]["id"]).trim_prefix("physician:") if a != null else ""
	var t: float = float(a["t"]) if a != null else 0.0
	var off: Vector2 = h.world - boss.world
	# (in the bed: a swipe, before the lamp)
	if hall.carried:
		if str(a["ph"]) == "carry" and float(a["pt"]) > 1.25 and _beds != 2:
			h.auto_roll = h.world + Vector2(1, 1)
		return
	# (the full ones, before they are home)
	var best = null
	for q in hall._leeches:
		if q["do"] == "home" and (best == null or h.world.distance_to(q["at"]) < h.world.distance_to(best["at"])):
			best = q
	if best != null and id != "bed" and h.world.distance_to(best["at"]) < 4.0:
		_to(Vector2(best["at"]), 0.05)
		return
	# (the second time he knows what the glass is: round him, to his hand)
	if id == "needle" and _needles == 2 and t < 1.6:
		var hand: Vector2 = boss.world + boss.face * 1.5
		if h.world.distance_to(hand) < 0.7 or off.normalized().dot(boss.face) > 0.75:
			_hit_him()
		else:
			var turn := signf(off.cross(boss.face)) if absf(off.cross(boss.face)) > 0.05 else 1.0
			_go(off.normalized().rotated(1.35 * turn) + off.normalized() * (1.6 - off.length()))
		return
	# (whose heart glows: to his bed, and the straps cut)
	if hall._wake > 0.0 and hall._alive_bed >= 0 and id != "rap" and r.dose == "":
		var b: Vector2 = hall.beds[hall._alive_bed]["at"]
		if h.world.distance_to(b) > 1.25:
			_to(b, 1.2)
		else:
			h._turn((b - h.world).normalized())
			h.auto_attack = true
		return
	if r.dose == "blue":
		if off.length() > 1.5:
			_to(boss.world + off.normalized() * 1.35)
		else:
			_hit_him()
		return
	if r.dose == "green":
		if not r._dart.is_empty():
			var w: Vector2 = r._dart["way"]
			_go(w.orthogonal() * signf(w.orthogonal().dot(off) + 0.01))
			if off.length() < 2.4 and _roll_in <= 0.0:
				h.auto_roll = h.world + w.orthogonal() * signf(w.orthogonal().dot(off) + 0.01) * 2.0
				_roll_in = 2.0
		elif off.length() < 1.7:
			_hit_him()
		else:
			_go(-off)
		return
	match id:
		"rap":
			# (one in three he runs in under it at the last moment, one in three he rolls aside, one in three he is too busy striking)
			if _raps % 3 == 0 and t > 0.66 and t < 1.05:
				_to(boss.world + boss.face * 0.6, 0.1)
				return
			if _raps % 3 == 1 and t > 0.74:
				if _roll_in <= 0.0 and t < 0.95:
					h.auto_roll = h.world + boss.face.orthogonal() * (1.0 if boss.face.orthogonal().dot(off) >= 0.0 else -1.0) * 2.2
					_roll_in = 1.6
				if t < 1.05:
					return
			# (no stroke begun that he could not leave in time)
			if _raps % 3 != 2 and t > 0.3 and t < 1.0:
				return
		"club":
			# (under the arm with a roll, round behind him; and at his back while it is still down)
			var back: Vector2 = boss.world - boss.face * 1.25 + boss.face.orthogonal() * 0.5 * _side
			if t < 0.8 and t > 0.34 and _roll_in <= 0.0:
				h.auto_roll = h.world + (back - h.world).normalized() * 2.6
				_roll_in = 1.5
				return
			if t < 0.34:
				return
			if off.normalized().dot(boss.face) < 0.2 or t >= 0.8:
				if off.length() < 1.6 or _to(back, 0.4):
					_hit_him()
				return
			_to(back, 0.3)
			return
		"lens":
			if t < 1.5 or off.length() < 1.7:
				if off.length() > 3.0:
					_go(-off)
				elif off.length() < 2.2:
					_go(off)
				return
			_go(off.orthogonal() * _side)
			return
		"needle":
			if _needles == 2 and t < 1.6:
				# (round him to his hand)
				if _to(boss.world + boss.face * 1.55, 0.5):
					_hit_him()
				return
			if off.length() < 1.6:
				_hit_him()
				return
		"bed":
			var ph: String = a["ph"]
			if ph in ["fetch", "back"]:
				# (what is he about with that bed?)
				h._turn(-off.normalized())
				return
			if ph == "aim" or ph == "run":
				if _beds == 1:
					# (he does not know it yet)
					h._turn(-off.normalized())
					return
				var o: Vector2 = boss.face.orthogonal()
				_go(o * (1.0 if o.dot(off) >= 0.0 else -1.0))
				return
			if ph == "op" or ph == "miss":
				if _to(boss.world - boss.face * 1.1 + boss.face.orthogonal() * 0.5 * _side, 0.35):
					_hit_him()
				return
	# (beside him on the screen, not before him: on whichever hand he is nearer)
	var across := Vector2(1, -1).normalized()
	if off.dot(across) * _side < -0.4:
		_side = -_side
	# (and never out to the wall: far from the middle of the ward, on the hand that is nearer it, so that he comes back in)
	var mid: Vector2 = hall.home - boss.world
	if mid.length() > 1.8 and absf(mid.dot(across)) > 0.8:
		_side = signf(mid.dot(across))
	var spot: Vector2 = boss.world + across * _side * 1.4 + Vector2(1, 1).normalized() * 0.15
	if not boss.mgr.clear(spot.x, spot.y, 0.3):
		_side = -_side
		spot = boss.world + across * _side * 1.4
	if _to(spot, 0.4) or off.length() < 1.55:
		_hit_him()


# --- the one who keeps his distance ---

var _tell := {}
var _tell_t := 0.0
var _vain := 0.0
var _vain_most := 0.0
var _near0 := {}
var _brought := {}
var _out_pic := 0.0
var _way := Vector2.ZERO
var _way_t := 0.0
var _shoot_t := 0.0
var _dists: Array = []

## Whether he can get from `a` the way `w` for `far` tiles.
func _goes(a: Vector2, w: Vector2, far: float) -> float:
	var d := 0.4
	while d <= far and boss.mgr.clear(a.x + w.x * d, a.y + w.y * d, 0.32):
		d += 0.4
	return d - 0.4


## Whether `a` is in the theatre with him (from outside its door nothing reaches him: monsters.gd shut_in).
func _inside(a: Vector2) -> bool:
	for e in boss.mgr._shut_doors():
		if not (e[1] as Dictionary).is_empty() and preload("res://scripts/floor_map.gd").in_room(e[1], boss.world) and not preload("res://scripts/floor_map.gd").in_room(e[1], a):
			return false
	return true


## Whether what he lets fly at `a` gets to the boss: no table and no stand between.
func _line(a: Vector2) -> bool:
	if not _inside(a):
		return false
	var n := int(a.distance_to(boss.world) / 0.25)
	for i in range(1, n - 1):
		var p := a.lerp(boss.world, float(i) / n)
		if not h.shot_clear(p.x, p.y):
			return false
	return true


## Six to eight tiles from him: he stands and shoots while there is room, goes as he comes, round the hall and never into a corner; what is marked he leaves a third of a second
## after it shows, at a run or with his roll; he never walks in.
func _far(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var r = boss.h2
	var hall = r.hall
	if hall == null or not h.alive:
		return
	var off: Vector2 = h.world - boss.world
	var d := off.length()
	var id: String = str(r.ACTS[r.act["i"]]["id"]).trim_prefix("physician:") + str(r.act.get("ph", "")) if r.act != null else ("dart" + str(not r._dart.is_empty()) if r.dose == "green" else r.dose)
	if id != str(_tell.get("id", "")):
		if not _tell.is_empty():
			var k: String = _tell["id"]
			_brought[k] = float(_brought.get(k, 0.0)) + float(_tell["d"]) - d
		_tell = {"id": id, "d": d}
		_tell_t = 0.0
	_tell_t += dt
	_dists.append(d)
	# (walked after, and nothing comes of it)
	if r.act == null and r.dose != "green" and d > 3.0:
		_vain += dt
		_vain_most = maxf(_vain_most, _vain)
	else:
		_vain = 0.0
	var on: Vector2 = M.get_viewport().get_canvas_transform() * boss.position
	if not Rect2(0, 0, 1266, 585).grow(-20).has_point(on):
		_out_pic += dt
	if hall.carried:
		if str(r.act["ph"]) == "carry" and float(r.act["pt"]) > 0.9:
			h.auto_roll = h.world + Vector2(1, 1)
		return
	var best = null
	for q in hall._leeches:
		if q["do"] == "home" and d > 3.4 and (best == null or h.world.distance_to(q["at"]) < h.world.distance_to(best["at"])):
			best = q
	if best != null and h.world.distance_to(best["at"]) < 3.0 and Vector2(best["at"]).distance_to(boss.world) > 2.6:
		_to(Vector2(best["at"]), 0.05)
		return
	# (out of what is marked)
	var seen := _tell_t > 0.35
	var side := Vector2.ZERO
	if seen and (id in ["bedaim", "bedrun"] or id.begins_with("dart")):
		var lane: Vector2 = boss.face if not id.begins_with("dart") else (r._dart["way"] if not r._dart.is_empty() else r.dart_way(boss, h))
		if absf(off.cross(lane)) < 1.3 and off.dot(lane) > -0.5:
			side = lane.orthogonal() * (1.0 if lane.orthogonal().dot(off) >= 0.0 else -1.0)
			if _goes(h.world, side, 2.0) < 1.6:
				side = -side
			if (id == "bedrun" or id == "darttrue") and _roll_in <= 0.0 and d < 4.5:
				h.auto_roll = h.world + side * 2.2
				_roll_in = 1.4
	elif seen and id == "lens" and float(r.act["t"]) < 2.4:
		side = off.orthogonal().normalized() * _side
	if side != Vector2.ZERO:
		# (and further off, if he is nearer than he likes)
		if d < 6.4 and id == "lens":
			side = (side + off.normalized() * 0.8).normalized()
		if _goes(h.world, side, 1.2) < 0.8:
			side = -side if id != "lens" else (-off.orthogonal().normalized() * _side)
		h.auto_dir = Iso.to_screen(side.x, side.y).normalized()
		return
	_way_t -= dt
	# (once he stands he shoots, three or four in a row; he does not begin one to run from it)
	_shoot_t -= dt
	var open := _line(h.world)
	if _shoot_t > 0.0 and d > 5.6 and open:
		_hit_him()
		return
	# (on all fours he is where the hero stood, and gone again: out of his lane there is time for an arrow)
	if r.dose == "green" and open and d > 1.3 and r._dart.is_empty() and r._still < float(F.DART["crouch"]) * 0.7:
		_hit_him()
		return
	if d < 6.2 or not open or (_way_t > 0.0 and d < 7.7):
		if _way_t <= 0.0:
			var most := -INF
			for k in 16:
				var w := Vector2.from_angle(k * TAU / 16.0)
				var to_: Vector2 = h.world + w * 2.5
				var good := _goes(h.world, w, 3.0) * 1.2 + minf(2.0, to_.distance_to(boss.world) - d) * (2.2 if d < 7.4 else -0.4) - 0.35 * maxf(0.0, to_.distance_to(hall.home) - 7.5) + (2.2 if _line(to_) else 0.0)
				if good > most:
					most = good
					_way = w
			_way_t = 0.6
		h.auto_dir = Iso.to_screen(_way.x, _way.y).normalized()
		if d < 2.4 and _roll_in <= 0.0:
			h.auto_roll = h.world + _way * 2.4
			_roll_in = 1.6
		return
	if d > 8.2:
		_to(boss.world + off.normalized() * 7.2, 0.3)
		return
	_shoot_t = 1.1
	_hit_him()


## THE WHOLE OF IT ON FILM (`--what=fight --asfilm=1 --barefilm=1 --bossintros=1`; tools/physician_clean_film.sh): in at his door, his entrance, the fight from
## where the two then stand, his end, and a second of quiet. `--words=power,power`: what the film's hero has on both his blows (bare_film.gd plain).
func _film() -> void:
	M.loot.taught = true
	Bare.plain(h, Array(M._arg("words").split(",", false)), [], Array(M._arg("behind").split(",", false)))
	Bare.wordless(M)
	# (and without what a word of the floor's had already laid round him: its shield)
	print("PHFIGHT a shield of %d taken off him" % boss.shield)
	boss.shield = 0.0
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
	for far in [7.6, 6.8, 6.0, 5.2]:
		h.world = M._free_near(boss.world + Vector2(1, -1).normalized() * far + Vector2(1, 1).normalized() * 1.2)
		if _inside(h.world):
			break
	h._place()
	h._turn((boss.world - h.world).normalized())
	await M._wait(1.2)
	Bare.hears(M, boss)
	Bare.mark("begin")
	var shown: Array = []
	var w := 0.0
	while w < 40.0 and (boss.waits or boss.cine != null):
		M.loot.points = 0
		h.auto_dir = Vector2.ZERO
		if boss.cine == null or boss.cine.waiting:
			var way: Vector2 = boss.world - h.world
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
		# (`--pose=intro`: his entrance alone, a picture at each of these moments of it)
		if M._arg("pose") == "intro" and shown.size() < 7 and ((boss.cine != null and not boss.cine.waiting and float(boss.cine.t) >= float([0.3, 2.4, 4.9, 5.5, 6.1, 7.6, 9.0][shown.size()]))):
			shown.append("intro%d" % shown.size())
			await _snap(shown[-1])
	if M._arg("pose") == "intro":
		return
	h.auto_dir = Vector2.ZERO
	Bare.mark("fight")
	print("PHFIGHT his entrance %.1f s; his figure %s, his rules %s" % [w, boss.art.name, boss.h2.get_script().resource_path])
	await _fight()
	Bare.mark("end")
	Bare.heard(dir)


func _fight() -> void:
	if M._arg("asfilm") != "1":
		boss.world = boss.h2.hall.home if boss.h2.hall != null else boss.world
		h.world = M._free_near(boss.world + Vector2(1, -1).normalized() * 5.6)
		h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	# (no word on his moves: fire on the Physician, or the black cracks Power leaves in the floor, would be taken for his own)
	if M._arg("asfilm") != "1":
		h.loadout.front[0] = []
		h.loadout.front[1] = []
	M.loot.derive()
	# (the thumb's stick, untouched, would hold him still: this player's hands are the check's; the buttons stay on the glass)
	if M._touch != null:
		M._touch.set_process(false)
	# (nothing left to learn, no point left to spend: no button for it over the picture; the names stand for talents that do nothing)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	for i in 40:
		h.talents.append("filmed%d" % i)
	if M._arg("first") != "":
		# (`--first=red`: which colour his first needle has)
		boss.h2.last_colour = "green" if M._arg("first") == "red" else "red"
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	if M._arg("hits") != "":
		# (a hero who has done less so far, or more: his life as it would then be)
		boss.max_life *= float(M._arg("hits"))
		boss.life *= float(M._arg("hits"))
	if M._arg("soundlog") != "":
		_heard = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
		_heard.boss = boss
	print("PHFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 110.0
	var t := 0.0
	var said := ""
	var held := 0
	var slow := 0.0
	var flasks := 0
	var low: float = 1.0
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a0 := Time.get_ticks_usec()
		await M.get_tree().process_frame
		slow = maxf(slow, (Time.get_ticks_usec() - a0) / 1000.0)
		var dt: float = M.get_process_delta_time()
		t += dt
		# (whoever got out of his bed as the Physician's: how far he has come from it, 4 s after)
		for o in M._monsters.list:
			if is_instance_valid(o) and o.kind == "patient" and o.h2 != null and o.h2.a1.has("tx") and not o.has_meta("told"):
				o.set_meta("up", float(o.get_meta("up", 0.0)) + dt)
				if float(o.get_meta("up")) >= 4.0 or o.dead:
					o.set_meta("told", true)
					print("PHFIGHT PATIENT %.1f s after he woke%s: %.2f tiles from his bed, the hero %.1f from it" % [o.get_meta("up"), ", struck down" if o.dead else "",
						o.world.distance_to(Vector2(o.h2.a1["lx"], o.h2.a1["ly"])), h.world.distance_to(Vector2(o.h2.a1["lx"], o.h2.a1["ly"]))])
		_roll_in -= dt
		if M._hud != null and (M._hud._talent_button.size.x > 0.0 or M._hud._level_button.size.x > 0.0):
			_buttons += 1
		M.loot.points = 0
		var now := 0
		for x in boss.art.sheets:
			if x != null:
				now += x.get_width() * x.get_height()
		held = maxi(held, now)
		low = minf(low, (h.life + h.barrier) / (h.max_life + h.max_barrier))
		var doing: String = (str(F.ACTS[boss.h2.act["i"]]["id"]) + " " + str(boss.h2.act.get("ph", ""))) if boss.h2.act != null else str(boss.h2.dose)
		if doing != said:
			said = doing
			if doing != "":
				print("PHFIGHT T %6.1f %s   his %d%% the hero's %d%%" % [t, doing, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life)])
		if h.life < h.max_life * 0.45 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("PHFIGHT he fell at %.1f" % t)
			break
		if M._arg("hand") == "far":
			_far(dt)
		else:
			_play(dt)
		if M._arg("trace") != "" and int(t * 30.0) % 20 == 0:
			print("PHFIGHT trace %.1f: at %s in %s, %.2f off, act '%s', attack %s, dir %s, uses %s, his life %d, waits %s" % [t, h.world, _inside(h.world), h.world.distance_to(boss.world), h._act, h.auto_attack, h.auto_dir, h.uses, boss.life, boss.waits])
	print("PHFIGHT T %6.1f END %s; tally %s; flasks %d; least %d%%; his pictures held at most %.1f MB; longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", JSON.stringify(boss.h2.tally), flasks, roundi(100 * low), held / 1e6, slow])
	print("PHFIGHT FRAMES WITH A BUTTON FOR A POINT: %d" % _buttons)
	print("PHFIGHT DEAD AT %d; the hero's moves %s" % [Engine.get_process_frames(), h.uses])
	if M._arg("hand") == "far":
		_dists.sort()
		if not _dists.is_empty():
			print("PHFIGHT FAR: tiles off, a tenth of the time under %.1f, half under %.1f, nine tenths under %.1f" % [_dists[_dists.size() / 10], _dists[_dists.size() / 2], _dists[_dists.size() * 9 / 10]])
		print("PHFIGHT FAR: longest after the hero in vain %.1f s; out of the picture %.1f s; nearer by each (tiles, all together) %s" % [_vain_most, _out_pic, JSON.stringify(_brought)])
	h.auto_attack = false
	h.auto_whirl = false
	if M._arg("asfilm") == "1":
		Bare.mark("falls")
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < (float(M._arg("after")) if M._arg("after") != "" else 7.0):
		M.loot.points = 0
		# (he steps back, to the side he is on, and looks on)
		var off: Vector2 = h.world - fell
		h.auto_dir = Vector2.ZERO
		if u < 1.3 and off.length() < 3.2:
			_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)).normalized() + Vector2(1, 1) * 0.25)
		else:
			h._turn((fell - h.world).normalized())
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
	if _heard != null:
		_heard.write(M._arg("soundlog"))
	print("PHFIGHT TO %d" % Engine.get_process_frames())


# --- out of their beds ---

## `--what=beds`: DOES EVERYBODY COME OFF HIS BED? Every bed of his ward, those who wake as the Physician's and those cut loose, `--times=20` each, the hero and the Physician at
## chance places of the hall (the hero 3.5 tiles from the bed or more, else he may well be reached beside it): how far from his bed each is 4 s after, whether he stood on free
## floor as he had risen, and how long that took. The fourth, on wheels, has nobody in it ever; tried all the same.
func _beds_left() -> void:
	var hall = boss.h2.hall
	var map = M._monsters.map
	var times := int(M._arg("times")) if M._arg("times") != "" else 20
	h.unhurt = true
	for i in 4:
		var b0: Dictionary = hall.beds[i]
		var rows: Array[String] = []
		for y in range(-3, 4):
			var line := ""
			for x in range(-3, 7):
				var p: Vector2 = Vector2(b0["at"]) + Vector2(x, y) * 0.5
				line += "B" if x == 0 and y == 0 else ("." if map.fits(p.x, p.y, 0.3) else "#")
			rows.append(line)
		print("PHBED %d at %.2f, %.2f, its head to %.2f, %.2f; the floor round it by half tiles: %s" % [i, b0["at"].x, b0["at"].y, b0["f"].x, b0["f"].y, " / ".join(rows)])
	var places: Array = []
	for y in range(-12, 13):
		for x in range(-12, 13):
			var p: Vector2 = hall.home + Vector2(x, y)
			if map.fits(p.x, p.y, 0.4) and (M._monsters.flow_dir(p) != Vector2.ZERO):
				places.append(p)
	print("PHBED %d chance places" % places.size())
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var all := 0
	var off := 0
	for i in 4:
		for kind in ["wakes", "is cut loose"]:
			var far: Array = []
			var up: Array = []
			var free := 0
			var bad: Array[String] = []
			for n in times:
				var b: Dictionary = hall.beds[i]
				var bed: Vector2 = b["at"]
				var hp: Vector2 = places[rng.randi() % places.size()]
				while hp.distance_to(bed) < 3.5:
					hp = places[rng.randi() % places.size()]
				var bp: Vector2 = places[rng.randi() % places.size()]
				while bp.distance_to(hp) < 2.0:
					bp = places[rng.randi() % places.size()]
				boss.h2.act = null
				h.world = hp
				h._place()
				boss.world = bp
				# (the ways to the hero from every tile are worked out four times a second or so: he has jumped, so at once)
				M._monsters._make_flow()
				for k in 4:
					boss.h2.act = null
					await M.get_tree().process_frame
				b["who"] = true
				hall._alive_bed = i
				var who = null
				var run: Dictionary = {}
				if kind == "wakes":
					var before: int = M._monsters.list.size()
					hall._woken()
					who = M._monsters.list[-1] if M._monsters.list.size() > before else null
				else:
					hall.free_one(i)
					run = hall._runners[-1]
				var t := 0.0
				var stood := -1.0
				var at: Vector2 = bed
				while t < 4.0:
					boss.h2.act = null
					boss.world = bp
					h.world = hp
					h.life = h.max_life
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					if kind == "wakes":
						if who == null or not is_instance_valid(who):
							break
						at = who.world
						if stood < 0.0 and int(who.h2.a1.get("bed", 0)) == 0:
							stood = t
							free += 1 if map.fits(at.x, at.y, 0.3) else 0
					elif is_instance_valid(run["n"]) and run["n"].is_inside_tree() and hall._runners.has(run):
						at = run["at"]
						if stood < 0.0 and run["do"] == "run":
							stood = t
							free += 1 if map.fits(at.x, at.y, 0.25) else 0
				all += 1
				far.append(at.distance_to(bed))
				up.append(stood)
				if at.distance_to(bed) > 2.0:
					off += 1
				else:
					bad.append("hero %.1f, %.1f he %.1f, %.1f patient at %.2f, %.2f" % [hp.x, hp.y, bp.x, bp.y, at.x, at.y])
				if who != null and is_instance_valid(who):
					M._monsters.list.erase(who)
					who.queue_free()
			far.sort()
			up.sort()
			print("PHBED bed %d, one who %s: %d of %d more than two tiles off after 4 s (nearest %.2f, middle %.2f); on his feet after %.2f to %.2f s, on free floor %d of %d" % [i, kind, far.filter(func(d): return d > 2.0).size(), times, far[0], far[times / 2], up[0], up[-1], free, times])
			for q in bad.slice(0, 5):
				print("PHBED    not: %s" % q)
	print("PHBED ALL %d of %d" % [off, all])


## `--what=rises`: HOW ONE GETS OUT OF HIS BED, eight pictures each: `up` the Physician's, the hero before his bed; `far` the same, the hero on the bed's other side; `cut` the
## one cut loose (tools/physician_rises_strip.py). `--bed=1`: which; `--pose=up` one alone.
func _rises() -> void:
	var hall = boss.h2.hall
	var one: PackedStringArray = M._arg("pose").split(",", false)
	var i := int(M._arg("bed")) if M._arg("bed") != "" else 1
	h.unhurt = true
	if M._touch != null:
		M._touch.set_process(false)
	var b: Dictionary = hall.beds[i]
	var bed: Vector2 = b["at"]
	var side: Vector2 = Vector2(b["f"]).orthogonal()
	side = side if side.x + side.y > 0.0 else -side
	for q in [["up", side * 2.2 - Vector2(b["f"]) * 4.2], ["far", -side * 2.6 - Vector2(b["f"]) * 4.2], ["cut", side * 0.9 - Vector2(b["f"]) * 1.6]]:
		if not one.is_empty() and not q[0] in one:
			continue
		_fresh()
		h.world = M._free_near(bed + q[1])
		h._place()
		h._turn((bed - h.world).normalized())
		boss.world = M._free_near(bed - Vector2(b["f"]) * 6.4 - side * 1.5)
		var there: Vector2 = boss.world
		b["who"] = true
		b["pic"] = "bed_lies"
		hall._bed_shown(b)
		hall._alive_bed = i
		hall._wake = 9.0
		var t := -1.4
		var k := 0
		var at: Array = [-0.1, 0.1, 0.24, 0.4, 0.58, 0.8, 1.04, 2.5] if q[0] != "cut" else [-0.1, 0.07, 0.18, 0.3, 0.44, 0.6, 0.8, 1.3]
		while k < 8:
			_quiet()
			boss.h2.act = null
			boss.world = there
			await M.get_tree().process_frame
			var was := t
			t += M.get_process_delta_time()
			if was < 0.0 and t >= 0.0:
				if q[0] == "cut":
					hall.free_one(i)
				else:
					hall._woken()
			while k < 8 and t >= float(at[k]):
				await _snap("%s%d" % [q[0], k])
				var on: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(bed.x, bed.y)
				print("PAGE %s%d bed %d %d" % [q[0], k, on.x, on.y])
				k += 1
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and m != boss:
				M._monsters.list.erase(m)
				m.queue_free()
		await M._wait(2.0)


## `--what=solids`: OTHER PLACES WHERE ONE CALLED UP BESIDE A THING MAY STAND IN IT: the ward beds of floor 14 (his old fight's rounds, the floor's own patients and THE CROWDS put
## theirs there), the Glass Queen's pier glasses on floor 18 (her reflections step out before them). How many are free, how many not; only looked at.
func _solids() -> void:
	var MM = M._monsters
	var lie := 0
	var up := 0
	var both := 0
	var worst: Array[String] = []
	for b in MM.beds:
		var p := Vector2(b["x"], b["y"])
		var u := p + Vector2(b["fx"], b["fy"]) * 0.36
		var a: bool = MM.map.fits(p.x, p.y, 0.25)
		var c: bool = MM.map.fits(u.x, u.y, 0.3)
		lie += 1 if a else 0
		up += 1 if c else 0
		if not c:
			both += 1
			if worst.size() < 6:
				worst.append("%.1f, %.1f" % [p.x, p.y])
	print("PHSOLID floor 14: %d ward beds; where one lies a body fits at %d, where he stands once risen at %d; not at %d (%s)" % [MM.beds.size(), lie, up, both, "; ".join(worst)])
	# (those the floor lays in its beds itself)
	var laid: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor14/monsters.json"))
	var own := 0
	var well := 0
	for q in laid["monsters"]:
		if q.get("a1") is Dictionary and int(q["a1"].get("bed", 0)) == 1:
			own += 1
			well += 1 if MM.map.fits(float(q["a1"]["lx"]) + float(q["a1"]["bfx"]) * 0.36, float(q["a1"]["ly"]) + float(q["a1"]["bfy"]) * 0.36, 0.3) else 0
	print("PHSOLID floor 14: %d patients laid in its beds by the floor itself, free where they stand once risen: %d" % [own, well])
	# (THE CROWDS, `--hordes=1`: one of them out of every ward bed: has it come away 5 s after?)
	if MM.horde != null and not MM.horde.crowds.is_empty():
		h.unhurt = true
		var c: Dictionary = MM.horde.crowds[0]
		var came := 0
		var asked := 0
		var stay: Array[String] = []
		for b in MM.beds:
			var p := Vector2(b["x"], b["y"])
			h.world = M._free_near(p + Vector2(b["fx"], b["fy"]) * 5.0)
			h._place()
			MM._make_flow()
			await M.get_tree().process_frame
			# (would the game send one out of a bed here?)
			if not MM.horde._spot("beds", h.world, (p - h.world).angle(), 3.6, 11.0).is_empty():
				asked += 1
			var o = MM.horde.one(c["kind"], p, c, {"how": "beds", "from": p, "out": p, "face": Vector2(b["fx"], b["fy"])})
			if o == null:
				continue
			var t := 0.0
			var far := 0.0
			while t < 5.0 and is_instance_valid(o) and not o.dead:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				far = maxf(far, o.world.distance_to(p))
			if far > 1.5:
				came += 1
			elif stay.size() < 8:
				stay.append("%.1f, %.1f (%.2f)" % [p.x, p.y, far])
			if is_instance_valid(o):
				MM.list.erase(o)
				o.queue_free()
		print("PHSOLID floor 14, the crowds: out of %d of %d ward beds one had come away after 5 s; the game would send one out of a bed at %d of these places; not: %s" % [came, MM.beds.size(), asked, "; ".join(stay)])
		return
	for f in [5, 9, 11, 18]:
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.0)
		MM = M._monsters
		var n := 0
		var bad: Array[String] = []
		for m in MM.list:
			if is_instance_valid(m):
				n += 1
				if not MM.map.fits(m.world.x, m.world.y, minf(0.25, m.r)):
					bad.append("%s %.1f, %.1f" % [m.kind, m.world.x, m.world.y])
		print("PHSOLID floor %d: %d laid, in a solid: %d %s" % [f, n, bad.size(), "; ".join(bad.slice(0, 8))])
		if f == 18:
			const GQ := preload("res://scripts/act3/gqueen.gd")
			var F: Dictionary = GQ.hall_frame(M)
			for i in GQ.HALL_MIRRORS.size():
				var g: Array = GQ.pier_glass(F, i)
				var p: Vector2 = g[0] + g[1] * 0.85
				print("PHSOLID pier glass %d: before it %.2f, %.2f a body %s" % [i, p.x, p.y, "fits" if MM.map.fits(p.x, p.y, 0.3) else "DOES NOT FIT"])
