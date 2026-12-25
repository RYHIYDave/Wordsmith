## THE PRINCE'S NEW FIGHT, IN THE RUNNING GAME (`--only=princefight --princeanew=1 --princefight=1 --placesanew=17 --shots=<dir> --phone=1266x585 --touch=1`): act3/prince_fight.gd.
##   `--what=poses`   each of his moves begun and pictured at its moments (`--pose=<name>`: only it)
##   `--what=six`     the six, at a phone's size at one times, and where he stands: for a stranger's eye (`--cut=n`: how many rents)
##   `--what=signs`   the two places on the floor he strikes, nobody drawn: each warning burning, and the floor without it, and the blow's own numbers (signs.json): tools/prince_signs.py says how
##                    much of what is struck the sign covers, and how much lies beside
##   `--what=sides`   he stands, seen from his eight sides, in the dark of his hall: side_0.png to side_7.png, 260 dots round him
##   `--what=fight`   whole fights, both lives real. `--heroes=warrior,mage,ranger --hands=middling,never --fights=2`; prints PF lines and the totals. `--film=1`: one, for a film: `--frames=<dir>`
##                    keeps every picture, `--soundlog=<json>` every sound; `--princeintro=1`: from his entrance on
##   `--what=ails`    burning, poisoned, chilled
##   `--what=light`   twelve moments of his fight, each stopped: as it is, without him, without the hero (`<n>_all.png`, `_his.png`, `_hero.png`): tools/prince_light.py measures
##                    how each stands out from the ground round him. `--moment=<name,...>`: only those. `--plain=1`: a hero with no word on his weapon (films too)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const PF := preload("res://scripts/act3/prince_fight.gd")

var M
var h
var boss
var dir := ""
var _room := Rect2(114, 24, 21, 18)
var _shot := 0
var _log = null


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	match M._arg("what"):
		"fight":
			await _fights()
		"six":
			await _meet("warrior")
			await _six()
		"ails":
			await _meet("warrior")
			await _ails()
		"light":
			await _meet("warrior")
			await _light()
		"sides":
			await _meet("warrior")
			await _sides()
		"signs":
			await _meet("warrior")
			await _signs()
		_:
			await _meet("warrior")
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _meet(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, int(M._arg("gear")) if M._arg("gear") != "" else 17))
	M.loot.derive()
	await M.go_to("floor17", "down")
	await M._wait(1.2)
	h = M.hero
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	_seasoned()
	h.loadout.front[0] = ["fire"]
	if h.loadout.front.size() > 1:
		h.loadout.front[1] = ["power"]
	if M._arg("plain") == "1" or M._arg("what") == "light":
		for q in h.loadout.front.size():
			h.loadout.front[q] = []
	M.loot.derive()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.list.erase(o)
			o.queue_free()
	if M.sight != null:
		M.sight.see_all()
	# (his opening line said, by today's way of meeting him; with his entrance on, the fight's own walk in: _fight)
	if M._arg("princeintro") != "1":
		h.unhurt = true
		h.world = Vector2(121.0, 34.0)
		h._place()
		var t := 0.0
		while boss.waits and t < 14.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		boss.waits = false


## As a player that far on: his walking lesson long done, his talent points spent (no lesson over the top, no NEW TALENT).
func _seasoned() -> void:
	h.walked = 50.0
	M.loot.meld_taught = true
	M.loot.points = 0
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


func _frame() -> float:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1
	return M.get_process_delta_time()


## Nothing over the picture but what is spoken: no bars, no buttons, no map, no runes over him (`--bare=1` for a film; always for `light` and `sides`).
func _bare() -> void:
	if M._hud != null:
		M._hud.visible = false
	if M.get("_mini") != null:
		M._mini.visible = false
	h.bar_off = true
	preload("res://scripts/boss_cine.gd").HERO_BAR_OFF = false
	preload("res://scripts/hud.gd").filmed = true
	if h.fx != null:
		h.fx.floaters.clear()
	if is_instance_valid(boss):
		boss.carries = []
		boss._bar = 0.0
		boss.title = "The Prince"


## (the last thing done before a picture is drawn: what a blow has just put up, its number, his bar, is gone before it is seen)
class Last extends Node:
	var does: Callable
	func _process(_dt: float) -> void:
		if does.is_valid():
			does.call()


func _quiet() -> void:
	if M._arg("bare") == "1" or M._arg("what") in ["light", "sides"]:
		_bare()
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


## He awake in the middle of his hall and doing nothing of his own.
func _calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 9.0
		boss.h2.clock_at = boss.h2.t + 9.0
		boss.h2.a1["dart"] = boss.h2.t + 9.0
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _set_up(at := Vector2(124.0, 33.0), off := Vector2(2.6, 1.2)) -> void:
	h.unhurt = true
	boss.waits = false
	if boss.state == "sleep":
		boss.state = "chase"
	boss.world = at
	h.world = at + off
	h._place()
	boss.face = off.normalized()
	await _calm(0.5)
	boss.world = at
	h.world = at + off
	boss.h2.act = null
	boss.h2.next = -1
	boss.state = "chase"
	_quiet()


func _shots(name: String, at: Array, clock: Callable, most := 9.0) -> void:
	var i := 0
	var t := 0.0
	while i < at.size() and t < most:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if boss.h2.act == null:
			boss._cd = 9.0
		var now: float = clock.call()
		if now >= float(at[i]):
			await _snap("%s_%d" % [name, i])
			i += 1
	print("PF %s: %d of %d" % [name, i, at.size()])


func _poses() -> void:
	var only: String = M._arg("pose")
	var R = boss.h2
	var by_act := func() -> float: return float(R.act["t"]) if R.act != null else -1.0
	await _set_up()
	await _calm(1.0)
	for off in ([Vector2(3.4, 1.0), Vector2(-3.4, 0.6), Vector2(0.8, 3.4), Vector2(-0.6, -3.4)] if only == "three" else [Vector2(3.6, -1.6)]):
		if only != "" and only != "three":
			break
		await _set_up(Vector2(124.0, 33.0), off)
		R.start_act(boss, PF.ACTS, PF.A["three"], h)
		await _shots("three%s" % ("" if only == "" else "_%d_%d" % [off.x, off.y]), [0.3, 0.41, 0.46, 0.75, 0.9, 1.0, 1.2, 1.45, 1.55, 1.62, 1.75], by_act)
		await _shots("bow", [0.5], func() -> float: return by_act.call() if R.doing() == "bow" else -1.0)
	if only in ["", "dance"]:
		for push in ([Vector2(1, 0)] if M._arg("guests") != "" else [Vector2.ZERO, Vector2(1, 0)]):
			await _set_up(Vector2(124.0, 33.0), Vector2(1.6, -0.6))
			R.start_act(boss, PF.ACTS, PF.A["ask"], h)
			await _shots("ask%d" % int(push.x), [0.3, 0.75], by_act)
			var side := func() -> float:
				if R.doing() == "hold" and M._arg("guests") != "":
					R._guests = deg_to_rad(float(M._arg("guests")))
				if R.doing() == "hold" and push != Vector2.ZERO:
					var w := Vector2.from_angle(R._guests + PI)
					h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
				return by_act.call() if R.doing() == "hold" else -1.0
			await _shots("hold%d" % int(push.x), [0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 2.0, 2.3, 2.6, 2.9, 3.15, 3.28] if M._arg("guests") != "" else [0.2, 0.7, 1.3, 2.0, 2.7, 3.15, 3.28, 3.4], side)
			h.auto_dir = Vector2.ZERO
			await _shots("after%d" % int(push.x), [0.1, 0.3, 0.5], func() -> float: return by_act.call() if R.doing() in ["stuck", "fling"] else -1.0)
			print("PF dance: %s" % R._told)
	if only in ["", "which"]:
		for right in [false, true]:
			await _set_up()
			R.start_act(boss, PF.ACTS, PF.A["whirl"], h)
			await _shots("ring%d" % int(right), [0.2, 0.5, 0.9], by_act)
			await _shots("choose%d" % int(right), [0.3, 1.0], func() -> float: return by_act.call() if R.doing() == "choose" else -1.0)
			if right:
				boss.hurt(5.0)
			else:
				R.doubles[0].hurt(5.0)
			await _shots("chosen%d" % int(right), [0.1, 0.4, 0.62, 0.72, 0.9], func() -> float: return by_act.call() if R.doing() in ["all", "down"] else -1.0)
			print("PF which: %s, %d left" % [R._told, R.doubles.size()])
			await _calm(1.0)
	if only in ["", "clock"]:
		for near in [true, false]:
			await _set_up(Vector2(122.0, 33.0), Vector2(3.0, 1.0) if near else Vector2(6.5, 2.0))
			R.great_end = -99.0
			R.clock_at = R.t
			R.strokes = 1
			await _shots("climb%d" % int(near), [0.4, 1.0, 1.4], func() -> float: return R.clock_t if R.clock == 1 else -1.0)
			await _shots("strike%d" % int(near), [0.1, 0.3, 0.55, 0.8, 0.93, 0.98, 1.1], func() -> float: return R.clock_t if R.clock == 2 else -1.0, 3.0)
			await _calm(0.6)
			await _snap("clock_after%d" % int(near))
	if only in ["", "mask"]:
		await _set_up(Vector2(122.0, 33.0), Vector2(3.0, 1.0))
		R.start_act(boss, PF.ACTS, PF.A["give"], h)
		await _shots("give", [0.3, 0.7, 0.96, 1.08], by_act)
		h.auto_dir = Vector2(-1, 0.1)
		await _shots("worn", [0.3, 0.9, 1.5, 2.2, 3.0, 4.0], func() -> float: return R.worn)
		h.auto_dir = Vector2.ZERO
		await _calm(1.0)
		await _snap("mask_back")
	if only in ["", "end"]:
		await _set_up()
		M._speech = null
		boss.life = 1.0
		boss.hurt(1e9)
		await _shots("end", [0.3, 0.7, 1.05, 1.5, 2.0, 2.5, 3.1, 4.2, 5.5], func() -> float: return boss._dead_for)
	print("PF POSES DONE")


func _six() -> void:
	var R = boss.h2
	for k in 6:
		await _set_up(Vector2(124.0, 33.0) + Vector2(k % 3 - 1, k / 3))
		R.rents = int(M._arg("cut")) if M._arg("cut") != "" else 3
		R.start_act(boss, PF.ACTS, PF.A["whirl"], h)
		while R.doing() != "choose":
			await M.get_tree().process_frame
		await _calm(0.5)
		await _snap("six_%d" % k)
		var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(boss.world.x, boss.world.y)
		var q: Vector2 = p - M.get_viewport().get_canvas_transform() * Iso.to_screen(h.world.x, h.world.y)
		print("PF SIX %d: he stands %d across, %d down of the hero" % [k, q.x, q.y])
		R._undouble(false)
		R.act = null


func _ails() -> void:
	await _set_up()
	for q in ["none", "burn_t", "poison_t", "chill_t"]:
		for k in ["burn_t", "poison_t", "chill_t"]:
			boss.set(k, 4.0 if k == q else 0.0)
		await _calm(0.5)
		await _snap("ails_%s" % q)
		# (his burning, twelve pictures a tenth of a second apart, close: do the flames move?)
		if q == "burn_t":
			for k in 12:
				boss.burn_t = 4.0
				await _calm(0.1)
				await RenderingServer.frame_post_draw
				var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(boss.world.x, boss.world.y)
				M.get_viewport().get_texture().get_image().get_region(Rect2i(int(p.x) - 130, int(p.y) - 175, 260, 230)).save_png("%s/burn_%02d.png" % [dir, k])
	print("PF AILS DONE")


# --- his light ---

## The twelve moments, and three of his end: [name, how many windows are out, how much of his life he has, where he stands, where the hero stands from him, which of his moves ("": he
## stands), its moment].
const LIGHT := [
	["stands", 0, 1.0, Vector2(126.0, 34.5), Vector2(2.4, 1.6), "", 0.6], ["walks", 1, 0.8, Vector2(120.5, 31.0), Vector2(5.6, 3.4), "", 0.7],
	["cut", 0, 0.95, Vector2(123.0, 33.0), Vector2(2.6, 0.6), "three", 0.42], ["turn", 1, 0.85, Vector2(125.0, 32.0), Vector2(-2.6, 1.2), "three", 0.9],
	["lunge", 1, 0.75, Vector2(127.0, 32.0), Vector2(-3.1, 3.0), "three", 1.59], ["bow", 2, 0.65, Vector2(125.5, 35.0), Vector2(-2.6, -0.4), "bow", 0.5],
	["dance", 1, 0.7, Vector2(124.0, 33.0), Vector2(1.6, -0.6), "ask", 1.9], ["six", 2, 0.6, Vector2(124.0, 33.0), Vector2(2.6, 1.2), "whirl", 0.7],
	["dart", 3, 0.5, Vector2(126.0, 36.0), Vector2(-3.4, -0.6), "dart", 0.4], ["clock", 3, 0.45, Vector2(121.0, 34.0), Vector2(3.0, 1.0), "clock", 0.5],
	["mask", 4, 0.3, Vector2(122.0, 33.0), Vector2(3.0, 1.0), "give", 0.9], ["last", 5, 0.1, Vector2(125.0, 34.0), Vector2(-2.9, 1.0), "three", 0.9],
	["end_1", 5, 0.0, Vector2(124.0, 34.0), Vector2(2.8, 0.6), "end", 1.0], ["end_2", 5, 0.0, Vector2(124.0, 34.0), Vector2(2.8, 0.6), "end", 2.2], ["end_3", 5, 0.0, Vector2(124.0, 34.0), Vector2(2.8, 0.6), "end", 4.6],
	# (the signs on the floor, half way through their warning: the lunge's lane, the round where all six points meet)
	["sign_lane", 1, 0.8, Vector2(127.0, 32.0), Vector2(-3.1, 3.0), "three", 1.30], ["sign_round", 2, 0.6, Vector2(124.0, 33.0), Vector2(2.6, 1.2), "all", 0.32],
	# (the same two as they swing in or lie dull, and as they burn)
	["sign_lane_a", 1, 0.8, Vector2(127.0, 32.0), Vector2(-3.1, 3.0), "three", 0.86], ["sign_lane_c", 1, 0.8, Vector2(127.0, 32.0), Vector2(-3.1, 3.0), "three", 1.52], ["sign_round_a", 2, 0.6, Vector2(124.0, 33.0), Vector2(2.6, 1.2), "all", 0.12], ["sign_round_c", 2, 0.6, Vector2(124.0, 33.0), Vector2(2.6, 1.2), "all", 0.56],
]


func _light() -> void:
	var only: PackedStringArray = M._arg("moment").split(",", false)
	var R = boss.h2
	_bare()
	await _set_up()
	for q in LIGHT:
		if not only.is_empty() and not only.has(q[0]):
			continue
		var what: String = q[5]
		var at: float = q[6]
		if not boss.dead:
			boss.life = boss.max_life * maxf(0.02, q[2])
			R.rents = clampi(int((1.0 - q[2]) * 7.0), 0, 6)
			R.bare = false
			while R.hall.out.size() > q[1]:
				R.hall.out.pop_back()
			while R.hall.out.size() < q[1]:
				R.hall.put_out()
			R.hall._tell_place(R.hall.out)
			await _set_up(q[3], q[4])
			await _calm(1.0)
			boss.world = q[3]
			h.world = q[3] + q[4]
			h._place()
		var clock := func() -> float: return float(R.act["t"]) if R.act != null else -1.0
		match what:
			"":
				var t0 := 0.0
				while t0 < at:
					boss._cd = 9.0
					await M.get_tree().process_frame
					t0 += M.get_process_delta_time()
				clock = func() -> float: return at
			"three", "bow", "dart":
				if what == "dart":
					R.a1["way"] = Vector2(-0.6, 0.8)
				R.start_act(boss, PF.ACTS, PF.A[what], h)
			"ask":
				R.start_act(boss, PF.ACTS, PF.A["ask"], h)
				clock = func() -> float:
					if R.doing() == "hold":
						R._guests = deg_to_rad(100.0)
						h.auto_dir = Iso.to_screen(cos(R._guests + PI), sin(R._guests + PI)).normalized()
					return float(R.act["t"]) if R.doing() == "hold" else -1.0
			"whirl":
				R.start_act(boss, PF.ACTS, PF.A["whirl"], h)
				clock = func() -> float: return float(R.act["t"]) if R.doing() == "choose" else -1.0
			"all":
				R.start_act(boss, PF.ACTS, PF.A["whirl"], h)
				clock = func() -> float:
					if R.doing() == "choose" and float(R.act["t"]) > 0.7 and R._told == "":
						R.doubles[0].hurt(5.0)
					return float(R.act["t"]) if R.doing() == "all" else -1.0
			"clock":
				R.great_end = -99.0
				R.clock_at = R.t
				R.strokes = 1
				clock = func() -> float: return R.clock_t if R.clock == 2 else -1.0
			"give":
				R.start_act(boss, PF.ACTS, PF.A["give"], h)
			"end":
				if not boss.dead:
					M._monsters.loot = null
					M._speech = null
					boss.life = 1.0
					boss.hurt(1e9)
				clock = func() -> float: return boss._dead_for
		var guard := 0
		while float(clock.call()) < at and guard < 400:
			guard += 1
			if boss.h2.act == null and not boss.dead:
				boss._cd = 9.0
			await M.get_tree().process_frame
			_quiet()
		await _stopped(q[0])
		h.auto_dir = Vector2.ZERO
		if not boss.dead:
			if not R.doubles.is_empty():
				R._undouble(false)
			R.act = null
			R.next = -1
			h.held = 0.0
			if R.worn < 0.0:
				R.hall.send_guests(true)
			if R.worn >= 0.0:
				R._mask_off(boss, h)
			if R.clock != 0:
				R.clock = 0
				R.hall.goes_on()
			await _calm(0.8)
	print("PF LIGHT DONE")


func _signs() -> void:
	_bare()
	var R = boss.h2
	await _set_up()
	var said := {}
	for q in [["lane_a", "three", Vector2(127.0, 32.0), Vector2(-3.1, 3.0)], ["lane_b", "three", Vector2(121.0, 35.0), Vector2(4.4, -1.6)], ["lane_c", "three", Vector2(125.0, 30.0), Vector2(0.4, 2.2)], ["six_a", "all", Vector2(124.0, 33.0), Vector2(2.6, 1.2)], ["six_b", "all", Vector2(128.0, 34.0), Vector2(-2.0, 1.0)]]:
		await _set_up(q[2], q[3])
		await _calm(0.6)
		boss.world = q[2]
		h.world = q[2] + q[3]
		h._place()
		R.start_act(boss, PF.ACTS, PF.A["three" if q[1] == "three" else "whirl"], h)
		var guard := 0
		while guard < 400:
			guard += 1
			if q[1] == "all" and R.doing() == "choose" and float(R.act["t"]) > 0.7 and R._told == "":
				R.doubles[0].hurt(5.0)
			if R.doing() == q[1] and float(R.act["t"]) > (1.52 if q[1] == "three" else 0.56):
				break
			await M.get_tree().process_frame
		Engine.time_scale = 0.0
		h._kick = 0.0
		M._monsters.stands.visible = false
		R.hall.place._cast.visible = false
		var cam: Transform2D = M.get_viewport().get_canvas_transform()
		await M.get_tree().process_frame
		h._kick = 0.0
		await M.get_tree().process_frame
		await _snap(q[0] + "_told")
		cam = M.get_viewport().get_canvas_transform()
		var was: Dictionary = R.hall._sign
		said[q[0]] = {"cam": [cam.origin.x, cam.origin.y, cam.x.x], "sign": {"a": [was["a"].x, was["a"].y], "b": [was["b"].x, was["b"].y]} if was.has("a") else {"at": [R._round.x, R._round.y]},
			"half": float(PF.REACH["half"]) + PF.HERO_R * 0.5, "r": 2.0, "from": [R._from.x, R._from.y], "to": [(R._spot + boss.face * float(PF.REACH["past"])).x, (R._spot + boss.face * float(PF.REACH["past"])).y]}
		R.hall._sign = {}
		R.hall._home = int(was.get("win", -1))
		R.hall._home_t = 0.0
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		await _snap(q[0] + "_bare")
		M._monsters.stands.visible = true
		R.hall.place._cast.visible = true
		Engine.time_scale = 1.0
		R._undouble(false)
		R.act = null
		R.next = -1
		await _calm(0.6)
	var f := FileAccess.open(dir + "/signs.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(said))
	f.close()
	print("PF SIGNS DONE")


func _sides() -> void:
	_bare()
	var R = boss.h2
	await _set_up()
	while R.hall.out.size() < 3:
		R.hall.put_out()
	await _set_up(Vector2(124.5, 35.0), Vector2(5.5, 3.0))
	await _calm(1.2)
	for k in 8:
		var f := Vector2.ZERO
		for a in 64:
			var v := Vector2.from_angle(TAU * a / 64.0)
			if boss.art.side_of(v.x, v.y)[0] == k:
				f += v
		var t := 0.0
		while t < 0.5:
			boss._cd = 9.0
			boss.face = f.normalized()
			R._looks = f.normalized()
			boss.world = Vector2(124.5, 35.0)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await RenderingServer.frame_post_draw
		var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(boss.world.x, boss.world.y)
		M.get_viewport().get_texture().get_image().get_region(Rect2i(int(p.x) - 130, int(p.y) - 175, 260, 260)).save_png("%s/side_%d.png" % [dir, k])
	print("PF SIDES DONE")


## This moment, time stopped: whole; without him; without the hero.
func _stopped(name: String) -> void:
	Engine.time_scale = 0.0
	# (nothing shakes, nobody flashes, no blow holds the picture: what is compared must stand still)
	h._shake = 0.0
	h._kick = 0.0
	h._flash = 0.0
	boss._flash = 0.0
	_bare()
	var bars: Array = []
	for m in [boss, h]:
		if m.get("_bar") != null:
			bars.append([m, m._bar])
			m._bar = 0.0
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	await _snap(name + "_all")
	for two in [[boss, "_his"], [h, "_hero"]]:
		var s: Sprite2D = two[0]._sprite
		s.visibility_layer = 0
		await M.get_tree().process_frame
		await _snap(name + two[1])
		s.visibility_layer = 1
	for b in bars:
		b[0]._bar = b[1]
	print("PF LIGHT %s: he %s, the hero %s" % [name, M.get_viewport().get_canvas_transform() * Iso.to_screen(boss.world.x, boss.world.y), M.get_viewport().get_canvas_transform() * Iso.to_screen(h.world.x, h.world.y)])
	Engine.time_scale = 1.0


# --- whole fights --------------------------------------------------------------------------------------------------------------------------------------------

func _fights() -> void:
	var heroes: Array = (M._arg("heroes") if M._arg("heroes") != "" else "warrior").split(",")
	var hands: Array = (M._arg("hands") if M._arg("hands") != "" else "middling").split(",")
	var n := int(M._arg("fights")) if M._arg("fights") != "" else 1
	for hand in hands:
		var falls := 0
		var all := 0
		var secs := 0.0
		for cls in heroes:
			for k in n:
				seed(1000 * k + 17 + (int(M._arg("seed")) if M._arg("seed") != "" else 0))
				await _meet(cls)
				var q: Dictionary = await _fight(cls, hand)
				falls += int(q["fell"])
				secs += q["t"]
				all += 1
		print("PF TOTAL %s: fell in %d of %d; %.0f s a fight" % [hand, falls, all, secs / maxf(1, all)])
	print("PF FIGHTS DONE")


var _hand := ""
var _late := 0.0
var _n := 0
var _p_told := ""
var _told_for := 0.0
var _flees := Vector2.ZERO
var _shoots := 0.0


func _fight(cls: String, hand: String) -> Dictionary:
	_hand = hand
	h.unhurt = false
	h.world = Vector2(118.5, 36.5)
	if boss.cine != null and M._arg("princeintro") == "1":
		h.world = Vector2(115.6, 30.0)
	else:
		boss.waits = false
		boss.world = Vector2(124.5, 32.0)
		if boss.state == "sleep":
			boss.state = "chase"
	h._place()
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.blow_log = []
	if M._arg("soundlog") != "":
		_log = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot if M._arg("frames") != "" else Engine.get_frames_drawn())
		_log.boss = boss
	var whole: float = h.max_life + h.max_barrier
	if M._arg("bare") == "1":
		var last := Last.new()
		last.does = _bare
		last.process_priority = 1000000
		M.add_child(last)
	print("PF FILM from picture %d" % Engine.get_frames_drawn())
	var t := 0.0
	var did := {}
	var time := {}
	var was := ""
	var worst := 0.0
	var by := {}
	var flasks := 0
	var fell := false
	var held := 0
	var said := 0
	var lost_mask := 0.0
	# (each thing he does, one by one: how far the hero was off before and after it, how far the hero went, whether it struck; the great ones by the clock)
	var each := {}
	var one := {}
	var great: Array = []
	var idle := 0.0
	var longest := 0.0
	var trod: Vector2 = h.world
	var unmasked := -9.0
	var off_sum := 0.0
	var off_far := 0.0
	while t < 200.0 and is_instance_valid(boss) and not boss.dead:
		var dt: float = await _frame()
		if M._arg("bare") == "1":
			_quiet()
		if boss.cine != null and boss.waits:
			continue
		# (for a film: what he drops and what is said of it held back, so that his end is seen)
		if M._arg("film") == "1" and boss.life < boss.max_life * 0.05:
			M._monsters.loot = null
			M._speech = null
		t += dt
		var R = boss.h2
		var d: String = R.doing()
		if R.clock > 0 and d == "":
			d = "clock"
		time[d] = float(time.get(d, 0.0)) + dt
		var off_by: float = h.world.distance_to(boss.world)
		if d != was:
			if not one.is_empty():
				one["to"] = off_by
				if not each.has(was):
					each[was] = []
				each[was].append(one)
			one = {"from": off_by, "ran": 0.0, "hit": false} if d != "" else {}
			if d in ["come", "ask", "dance", "hold", "stuck", "fling", "which", "choose", "all", "give", "caught", "down", "clock"]:
				great.append("%.0f %s" % [t, d])
		off_sum += off_by * dt
		off_far += dt if off_by >= 5.0 else 0.0
		if not one.is_empty():
			one["ran"] += h.world.distance_to(trod)
		trod = h.world
		unmasked = t if R.worn >= 0.0 else unmasked
		idle = idle + dt if d == "" and R.worn < 0.0 else 0.0
		longest = maxf(longest, idle)
		if d != was and d != "":
			did[d] = int(did.get(d, 0)) + 1
		was = d
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var x: float = (float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))) / whole
			worst = maxf(worst, x)
			# (the mask on the hero's face, and the ball that runs after it, are nothing of what he does meanwhile; nor is the clock's hand)
			var n: String = "hand" if R.clock == 2 else ("mask" if R.worn >= 0.0 or t - unmasked < 0.4 else R.doing())
			if not by.has(n):
				by[n] = []
			by[n].append(roundi(x * 100.0))
			if not one.is_empty() and n == R.doing():
				one["hit"] = true
		h.blow_log.clear()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			fell = true
			break
		_play(dt)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var R = boss.h2 if is_instance_valid(boss) else null
	var spread := {}
	for k in time:
		spread[k if k != "" else "walks"] = "%d%%" % roundi(100.0 * float(time[k]) / maxf(1.0, t))
	print("PF %s %s: %s at %.0f s; his life %d%%, the hero's %d%%; flasks %d; worst blow %d%%; blows %s; did %s; time %s; told %s; %.1f MB held" % [cls, hand, "THE HERO FELL" if fell else ("won" if boss.dead else "time"), t, roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), flasks, roundi(worst * 100.0), by, did, spread, R.made, held / 1e6])
	for k in each:
		var hits := 0
		var a0 := 0.0
		var a1 := 0.0
		var ran := 0.0
		var near := 0
		var moved := 0
		for q in each[k]:
			hits += int(q["hit"])
			a0 += q["from"]
			a1 += q["to"]
			ran += q["ran"]
			near += int(float(q["to"]) < float(q["from"]) - 0.7)
			moved += int(float(q["ran"]) > 1.0)
		var c: float = each[k].size()
		print("PF MOVE %s %s %s: %d times; struck %d; from %.1f to %.1f tiles off, nearer %d; the hero went %.1f tiles, moved %d" % [cls, hand, k, c, hits, a0 / c, a1 / c, near, ran / c, moved])
	print("PF OFF %s %s: he stood %.1f tiles off in the mean, five and more for %.0f of 100 seconds" % [cls, hand, off_sum / maxf(1.0, t), 100.0 * off_far / maxf(1.0, t)])
	print("PF GREAT %s %s: %s; longest with nothing %.1f s" % [cls, hand, ", ".join(great), longest])
	print("PF FILM his end at picture %d" % Engine.get_frames_drawn())
	var u := 0.0
	while boss.dead and u < (6.15 if M._arg("film") == "1" else 0.3):
		u += await _frame()
		if M._arg("film") == "1":
			_quiet()
		if M._arg("film") == "1":
			# (he steps back from him, and looks)
			var clear: Vector2 = h.world - boss.world
			h.auto_dir = Vector2.ZERO
			if u < 1.6 and clear.length() < 3.0 and R != null and R.hall.inside(h.world + clear.normalized(), 0.8):
				_go(clear if clear.length() > 0.3 else Vector2(1, 0.2))
			elif clear.length() > 0.5:
				h._turn(-clear.normalized())
	print("PF FILM to picture %d" % Engine.get_frames_drawn())
	if _log != null:
		_log.write(M._arg("soundlog"))
	if fell:
		h.revive(2.0)
	return {"fell": fell, "t": t}


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


func _roll(way: Vector2) -> void:
	h.auto_lunge = h.world + way.normalized() * 3.0


## THE TWO HANDS. Middling: he sees what comes a quarter of a second late, and one time in five not at all. Never: he walks at him and strikes, and dodges nothing.
func _play(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var R = boss.h2
	var p: Vector2 = h.world
	var to: Vector2 = boss.world - p
	# ("away": he keeps six to eight tiles off, shoots, and steps out of what comes, as well as the middling hand does)
	var good := _hand in ["middling", "away"]
	var off_ := _hand in ["far", "away"]
	var d: String = R.doing()
	var key: String = d + str(R.clock) + str(R._aimed)
	if key != _p_told:
		_p_told = key
		_told_for = 0.0
		_late = 9.0 if randf() < 0.2 else randf_range(0.18, 0.34)
		if M._arg("film") == "1":
			_late = 0.2 if randf() > 0.12 else 9.0
	_told_for += dt
	var sees: bool = good and _told_for >= _late
	if R.clock == 2:
		# (even who never dodges lets go when all colour goes; now and then not)
		if sees or not good and R.clock_t > 0.2 and R.strokes % 3 == 0:
			return
	if d == "hold":
		if sees:
			_go(Vector2.from_angle(R._guests + PI))
		return
	if R.worn >= 0.0:
		if good:
			# (through him, the ball behind; then out of it)
			if R.worn > 3.4:
				_roll(-to)
			else:
				_go(Vector2(to.y, -to.x).normalized() + to.normalized() * clampf(to.length() - 1.5, -1.0, 1.0))
			return
	if d == "choose":
		var aim = boss
		if not sees and (not good or _late > 5.0) and not R.doubles.is_empty():
			aim = R.doubles[0]
		if good and _told_for < 0.9:
			return
		var w: Vector2 = aim.world - p
		h._turn(w.normalized())
		# (who shoots goes a step toward him and shoots)
		if w.length() > (1.9 if off_ else 1.3):
			_go(w)
		h.auto_attack = w.length() < (2.1 if off_ else 1.6)
		return
	if sees:
		if d == "three" and R._aimed and float(R.act["t"]) < 1.62:
			var f: Vector2 = boss.face
			var off: float = (p - boss.world).cross(f)
			if absf(off) < 1.3 and (p - boss.world).dot(f) > -0.4:
				_go(Vector2(f.y, -f.x) * (1.0 if off >= 0.0 else -1.0))
				if absf(off) < 0.5 and float(R.act["t"]) > 1.3 and h._lunge_cd <= 0.0:
					_roll(Vector2(f.y, -f.x) * (1.0 if off >= 0.0 else -1.0))
				return
		# (every other time he comes for him, he stands and shoots till he is there, and is taken)
		if d == "come" and off_ and int(R.made.get("dance", 0)) % 2 == 1:
			_go(-to)
			return
		if d == "three" and not R._aimed and to.length() < 2.4:
			_go(-to)
			return
		if d == "dance" and to.length() < 3.2:
			# (half the time he takes the hand)
			if R.made.get("dance", 0) % 2 == 0:
				if off_ and h._lunge_cd <= 0.0:
					_roll(-to)
				_go(-to)
			return
		if d == "all" and float(R.act["t"]) < 0.26:
			return
		if d == "all" and float(R.act["t"]) < 0.65:
			_roll(Vector2.from_angle(R._turned + PI / 6.0))
			return
		if R.clock == 1:
			if to.length() > 3.2 and not off_:
				_go(to)
			return
	h._turn(to.normalized())
	if _hand == "away":
		# (away from him, to where in the hall he comes to stand furthest off, not into its corners; a roll where he is upon him; shots whenever he stands far enough)
		var d1 := to.length()
		var best := -to.normalized()
		var most := -INF
		for k in 16:
			var w := Vector2.from_angle(k * TAU / 16.0)
			var e: Vector2 = p + w * 3.0
			if R.hall == null or not R.hall.inside(e, 1.4) or not R.hall.inside(p + w * 1.2, 1.0):
				continue
			var worth: float = minf(e.distance_to(boss.world), 7.5) - 0.1 * e.distance_to(R.hall.middle()) + 0.9 * w.dot(_flees) + 0.5 * minf(0.0, (p + w).distance_to(boss.world) - 3.0)
			if worth > most:
				most = worth
				best = w
		if (d == "come" and int(R.made.get("dance", 0)) % 2 == 0) or (d == "dance" and int(R.made.get("dance", 0)) % 2 == 1):
			h.auto_attack = d == "come" and d1 > 3.0
			return
		if d1 < 4.2 and h._lunge_cd <= 0.0 and d != "":
			_flees = best
			_roll(best)
		elif d1 < 6.8 and not (_shoots > 0.0 and d1 > float(5.4)):
			_flees = best
			_go(best)
		elif d1 > 8.2:
			_go(to)
		# (he runs a second and shoots, runs and shoots again; and whenever the Prince bows, or lies there)
		_shoots = _shoots - dt if _shoots > -0.9 else 0.5
		h.auto_attack = d1 >= 6.8 or _shoots > 0.0 and d1 > 5.4
		return
	if _hand == "far":
		# (he keeps six tiles off and shoots, and steps out of nothing)
		var out_: Vector2 = -to.normalized() + (R.hall.middle() - p) * 0.12 if R.hall != null else -to.normalized()
		if to.length() < 5.5:
			_go(out_)
		elif to.length() > 7.0:
			_go(to)
		h.auto_attack = to.length() >= 5.5 or _told_for > 1.0
		return
	if to.length() > 1.45:
		_go(to)
		return
	h.auto_attack = true
