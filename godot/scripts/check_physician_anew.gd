## THE PHYSICIAN PAINTED ANEW, IN THE RUNNING GAME (`--only=physiciananew --physiciananew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 14, his theatre.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: one of them)
##   `--what=look`   him and the hero side by side, standing (with `--physiciananew=0` for today's)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints PHYSFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame PHYSFIGHT FROM says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const PH := preload("res://scripts/act2/physician.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["rap", 0, [0.55, 0.84, 0.94, 1.02], Vector2(2.6, 0.3)], ["draw", 1, [0.8, 1.07, 1.12, 1.4, 2.5], Vector2(3.0, 0.6)], ["rounds", 4, [0.8, 0.96, 1.1, 2.3], Vector2(3.4, 1.6)],
	["diagnose", 2, [1.0, 1.6], Vector2(4.2, 1.2)], ["operate", 3, [0.5, 1.1, 1.36, 1.41, 1.5, 1.9], Vector2(4.2, 1.2)],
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
	M.go_to("floor14", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("PHYSANEW WRONG: no boss")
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
	boss.waits = false
	_taught()
	# (in the middle of his hall)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + Vector2(-3.2, 2.6))
	h.world = boss.world + Vector2(3, 0.5)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(3.0)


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
		boss.face = [Vector2(1, 0), Vector2(1, 0), Vector2(0, 1)][k]
		h.world = boss.world + [Vector2(2.0, 0.0), Vector2(2.0, -1.1), Vector2(0.0, 2.1)][k]
		h._place()
		if M._arg("burn") != "":
			# (`--burn=1`: burning, poisoned, chilled: the tint lies on him and not on a box round him)
			boss.burn_t = 5.0 if k == 0 else 0.0
			boss.poison_t = 5.0 if k == 1 else 0.0
			boss.chill_t = 5.0 if k == 2 else 0.0
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("PHYSANEW LOOK done")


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
		await _wait_calm(0.4)
		boss.face = q[3].normalized()
		if int(q[1]) == PH.I_OP:
			boss.h2.act = {"i": PH.I_DIAG, "t": 0.8, "hand": 1, "x": h.world.x, "y": h.world.y, "b": 0}
			boss.state = "act"
			boss.h2._operate(boss, h)
		else:
			boss.h2.start_act(boss, PH.ACTS, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("PHYSANEW %s at %.2f, %d marks, his frame %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.3)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(3.6, 1.6)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.3, 0.6, 1.0, 1.5, 2.2, 3.0]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("PHYSANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 14))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	# (a word set in his moves, for the Draw to take)
	print("PHYSFIGHT his word set: '%s'" % h.loadout.put(0, "front", "power"))
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("PHYSFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		# (walked up to him; from then on the scene walks the hero)
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("PHYSFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var held := 0
	var slow := 0.0
	var said := 0
	var was := ""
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
		# (each of his moves as it begins, and the side of him that is seen)
		var doing: String = str(PH.ACTS[boss.h2.act["i"]]["id"]) if boss.h2.act != null and boss.state == "act" else ""
		if doing != was:
			if doing != "":
				var a0: float = rad_to_deg(boss.face.angle_to(Vector2(1, 1).normalized()))
				print("PHYSFIGHT   %.1f s: %s, %s" % [t, doing, "FACING US" if absf(a0) < 68.0 else "turned from us"])
			was = doing
		if h.life < last_life - 1.0:
			print("PHYSFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("PHYSFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("PHYSFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("PHYSFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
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


## Whether (`p`) will be struck within `soon` seconds by what he is at.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		if q.get("a1", "") == "physician:op" and int(q["done"]) == 0 and p.distance_to(Vector2(q["x"], q["y"])) < float(q.get("fr", PH.FIELD["r"])) + 0.3:
			return true
	if boss.h2.act == null or boss.state != "act":
		return false
	var t: float = boss.h2.act["t"]
	var r: Vector2 = boss.h2.rel(boss, h)
	var f: Vector2 = boss.face
	var d: Vector2 = p - boss.world
	r = Vector2(d.dot(f), d.dot(Vector2(f.y, -f.x)) * int(boss.h2.act["hand"]))
	match str(PH.ACTS[boss.h2.act["i"]]["id"]):
		"physician:rap":
			return t < PH.RAP9_HIT + 0.03 and t > PH.RAP9_HIT - soon * 1.7 and PH.rap_strikes(r.x, r.y, 1.75)
		"physician:draw":
			return t < PH.DRAW9_HIT + 0.03 and t > PH.DRAW9_HIT - soon * 1.7 and PH.draw_strikes(r.x, r.y, 4.0, 0.95)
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
	# (while he looks through his lens: back into its light, as one who does not know it yet)
	if boss.h2.act != null and int(boss.h2.act["i"]) == PH.I_DIAG and not M._monsters.used.has("operated"):
		var q: Vector2 = boss.world + boss.face * 3.2
		if p.distance_to(q) > 0.4:
			_go(q - p)
		return
	# (he keeps below him on the screen, now on his one hand and now on the other, so that he is seen from before; whoever else stands at his elbow
	# he strikes in passing)
	var way := Vector2(1.0, 0.25).normalized() if posmod(_n / 330, 2) == 0 else Vector2(0.25, 1.0).normalized()
	var spot: Vector2 = boss.world + way * 1.35
	if not M.map.walkable(floori(spot.x), floori(spot.y)):
		spot = boss.world + Vector2(1, 1).normalized() * 1.35
	if boss.waits:
		return
	h._turn((boss.world - p).normalized())
	if p.distance_to(spot) > 0.55 and not _hot(spot, 0.35):
		# (round him, not through him)
		var to: Vector2 = spot - p
		var off: Vector2 = p - boss.world
		if off.length() < 1.2 and off.dot(way) < 0.2:
			to = to.normalized() + off.normalized() * 0.9
		_go(to)
		h.auto_attack = p.distance_to(boss.world) < 1.5
		return
	h.auto_attack = true
