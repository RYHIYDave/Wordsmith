## THE QUEEN OF GLASS PAINTED ANEW, IN THE RUNNING GAME (`--only=gqueenanew --gqueenanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 18, her hall.
##   `--what=poses`  each of her moves begun and pictured at the seconds POSES says, the hero before her; then her death (`--pose=<name>`: one)
##   `--what=look`   her and the hero side by side, standing (with `--gqueenanew=0` for today's)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints GQFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame GQFIGHT FROM says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const QN := preload("res://scripts/act3/gqueen.gd")

## [name, act, seconds into it (her move's own clock), where the hero stands from her (tiles)]
const POSES := [
	["comb", 0, [0.3, 0.52, 0.62, 0.72, 0.8, 0.9, 1.1], Vector2(2.6, 0.3)], ["glass", 1, [0.62, 0.9, 1.05], Vector2(3.0, 1.4)], ["out", 5, [0.58, 0.64, 0.68, 0.74], Vector2(2.8, 0.4)], ["reflect", 2, [0.85, 1.0], Vector2(3.2, 1.0)],
	["shatter", 3, [0.6, 1.0, 1.2, 1.4, 1.56, 1.8], Vector2(3.0, 1.6)], 
]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	_season()
	M.go_to("floor18", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("GQANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## He awake, and holding still: none of his moves ready.
func _still() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 3.4, boss.world)
	var t := 0.0
	while boss.waits and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	_taught()
	# (in the middle of her hall)
	var F := QN.hall_frame(M)
	boss.world = Vector2(F["x"], F["y"]) + Vector2(-2.0, 0.5)
	h.world = boss.world + Vector2(3, 0.5)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(4.5)


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	# (he has walked before: no first lesson over the picture)
	h.walked = 9999.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _calm() -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _look() -> void:
	await _still()
	for k in 3:
		h.world = boss.world + [Vector2(2.0, 0.4), Vector2(1.5, 1.5), Vector2(0.3, 2.1)][k]
		h._place()
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("GQANEW LOOK done")


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		boss.world = home
		h.world = home + q[3]
		h._place()
		h.life = h.max_life
		await _wait_calm(0.9)
		boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("GQANEW %s at %.2f, %d marks, his frame %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.7)
	if M._arg("pose") == "ring":
		# (the ring of mirrors: as it rises, and she in it)
		boss.h2.start_act(boss, boss.h2.acts(), 4, h)
		for T in [1.2, 2.4, 1.4]:
			await M._wait(T)
			await _snap("ring_%d" % roundi(T * 10))
		return
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(2.6, -2.2)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.3, 0.7, 1.3, 1.7, 2.0, 2.3, 2.7, 3.6]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("GQANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 18))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	if M._arg("entrance") == "1":
		# (THE WHOLE OF IT IN ONE: he walks into her hall as in the game, her entrance plays, and the fight goes on from it)
		var way: Dictionary = load("res://scripts/boss_cines/gqueen.gd").door(boss)
		_taught()
		# (a floor cleared: none of its own monsters left but her)
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.boss:
				M._monsters.take_off(o)
		h.world = way["from"]
		h._place()
		await M._wait(0.8)
		print("GQFILM FROM %d" % Engine.get_process_frames())
		var w := 0.0
		while w < 30.0 and (boss.cine == null or boss.cine.waiting):
			_go(way["to"] - h.world)
			await _frame()
			w += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
		while w < 45.0 and (boss.cine != null or boss.waits):
			await _frame()
			w += M.get_process_delta_time()
		print("GQFILM ENTRANCE done after %.1f s" % w)
	else:
		h.world = M._spot_near(boss.world, 6.0, boss.world)
		h._place()
	M.loot.derive()
	_taught()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("GQFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var held := 0
	var slow := 0.0
	var said := 0
	var last_life: float = h.life
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		if h.life < last_life - 1.0:
			print("GQFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("GQFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("GQFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("GQFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 5.0:
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")


var _shot := 0

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what she is at.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "gqueen:cloud" and p.distance_to(Vector2(q["x"], q["y"])) < 1.7:
			return true
	if boss.h2.act == null:
		return false
	var id: String = boss.h2._id()
	var t: float = boss.h2.act["t"]
	var d: Vector2 = p - boss.world
	var a: float = absf(boss.face.angle_to(d)) if d.length() > 0.01 else 0.0
	match id:
		"gqueen:comb":
			return t < 0.85 and t > 0.8 - soon * 1.6 and d.length() < 3.9 and a < 1.5
		"gqueen:out":
			return t < 0.72 and t > 0.67 - soon * 1.6 and d.length() < 5.5 and a < 1.6
		"gqueen:shatter":
			var F := QN.hall_frame(M)
			return t < 1.7 and t > 1.5 - soon * 2.6 and QN.in_lane(F, p, 1.5)
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	if _hot(p, 0.42 if posmod(_n / 80, 3) > 0 else 0.12):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 10):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var foe = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.visible and (o == boss or o.state != "rise"):
			var d: float = o.world.distance_to(p) - (1.6 if o == boss else 0.0)
			if d < 9.0 and (foe == null or d < foe.world.distance_to(p) - (1.6 if foe == boss else 0.0)):
				foe = o
	if foe == null:
		foe = boss
	# (in the ring of mirrors: at the one she is truly in, if he has looked closely; else at the nearest)
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "gqueen:ring" and int(q["c"]) == 0:
			var spots: Array = QN.ring_spots(M.map, q)
			var i: int = int(q["a"]) if float(q["t"]) > 3.2 else posmod(int(q["a"]) + 1, spots.size())
			if int(q["b"]) & (1 << i):
				i = int(q["a"])
			var w: Vector2 = spots[i] - p
			h._turn(w.normalized())
			if w.length() > 1.2:
				_go(w)
			else:
				h.auto_attack = true
			return
	if not boss.h2.reachable(boss):
		return
	# (he keeps the fight in the middle of her hall, off its walls)
	var F := QN.hall_frame(M)
	var off := Vector2(F["x"], F["y"]) - p
	if absf(off.y) > 4.0 or absf(off.x) > 6.0:
		_go(off)
		return
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	# (not on top of him: a blade's length off, and rather below him on the screen or beside him than before his face)
	if foe == boss and to.length() < 1.0:
		_go(-to if to.length() > 0.1 else Vector2(1, 0.2))
		h.auto_attack = true
		return
	if to.length() > 1.45:
		if not _hot(p + to.normalized() * 0.6, 0.35):
			var side := Vector2(1.0, -0.25) if p.x - p.y > foe.world.x - foe.world.y else Vector2(-0.25, 1.0)
			_go(foe.world + side * 1.3 - p if foe == boss and to.length() < 5.0 else to)
		return
	h.auto_attack = true
