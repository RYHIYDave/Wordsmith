## THE FLESHMANCER PAINTED ANEW, IN THE RUNNING GAME (`--only=fleshanew --fleshanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 5, his hall.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death
##   `--what=look`   him and the hero side by side, standing (with `--fleshanew=0` for today's)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints FLESHFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame FLESHFIGHT FROM says, the sound from --write-movie
##   `--what=hall`   his empty hall, for his drawn fight (tools/flesh_fight_drawn.py): nobody in it, no buttons, from the middle and four more places
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const FM := preload("res://scripts/fleshmancer.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["shards1", 0, [0.72, 0.90, 1.02], Vector2(3.4, 0.2)], ["rings", 1, [0.55, 0.95, 1.24, 1.42], Vector2(1.9, 1.9)], ["fire", 2, [0.95, 1.14, 1.3, 1.7], Vector2(3.2, 1.2)],
	["raise", 3, [0.4, 1.25, 1.44], Vector2(3.0, 0.4)], ["blink", 4, [0.5, 0.63], Vector2(2.4, 0.8)], ["rise", 5, [0.4, 0.7, 0.84], Vector2(3.4, 1.4)],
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
	M.go_to("floor5", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("FLESHANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		"hall":
			await _hall()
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
	# (in the middle of his hall)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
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
	boss.h2._crowd = 0.0
	boss.h2._blink_in = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _look() -> void:
	await _still()
	for k in 3:
		h.world = boss.world + [Vector2(2.0, 0.4), Vector2(1.5, 1.5), Vector2(0.3, 2.1)][k]
		h._place()
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("FLESHANEW LOOK done")


func _hall() -> void:
	await _still()
	var home: Vector2 = boss.world
	boss.set_process(false)
	M._monsters.set_process(false)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.position = Vector2(-9000, -9000)
			m.world = Vector2(-90, -90)
	h.modulate.a = 0.0
	h.visible = false
	M._monsters.perils.list.clear()
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	for k in 5:
		h.world = home + [Vector2.ZERO, Vector2(-5, -5), Vector2(5, -5), Vector2(-5, 5), Vector2(5, 5)][k]
		h._place()
		await M._wait(1.2)
		await _snap("hall%d" % k)
	print("FLESHANEW HALL done, his place %s" % home)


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
		boss.h2._start(boss, int(q[1]), h)
		if q[0] == "rise":
			M._monsters.perils.fm_rise(boss.world, FM.FM2["up"], 1.0, boss)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("FLESHANEW %s at %.2f, %d marks, his frame %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.7)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	# (`--from=<degrees>`: where the hero stands as he strikes him down; -135, up the screen: he dies with his back to the eye)
	h.world = home + (Vector2.from_angle(deg_to_rad(float(M._arg("from")))) * 3.2 if M._arg("from") != "" else Vector2(3.6, 1.6))
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.02, 0.05, 0.08, 0.13, 0.4, 0.62, 1.02, 1.45, 1.8, 2.15, 2.9, 4.2]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("FLESHANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 5))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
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
	print("FLESHFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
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
			print("FLESHFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("FLESHFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("FLESHFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("FLESHFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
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


## Whether (`p`) will be struck within `soon` seconds by what he has out.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		var t: float = q["t"]
		if q.get("dead", false):
			continue
		var at := Vector2(q.get("x", 0.0), q.get("y", 0.0))
		match q["kind"]:
			"fm_shards":
				for fan in 2:
					var aim: float = q["aim"] if fan == 0 else q["aim2"]
					if is_nan(aim) or t > float(FM.SHARD_HITS[fan]) + 0.6 or t < float(FM.SHARD_HITS[fan]) - soon * 1.4:
						continue
					var d := p - at
					if d.length() > 10.2:
						continue
					for j in int(FM.SHARDS["fan"][fan]):
						var a: float = aim + (j - (int(FM.SHARDS["fan"][fan]) - 1) / 2.0) * float(FM.SHARDS["apart"]) * PI / 180.0
						var u := Vector2(cos(a), sin(a))
						if d.dot(u) > 0.5 and absf(d.cross(u)) < 0.44:
							return true
			"fm_rings":
				for i in 5:
					var b := FM.ring_burst(i)
					if t > b + 0.32 or t < b - soon * 1.6:
						continue
					if FM.ring_strikes(i, p - at, q["aim"]):
						return true
			"fm_fire":
				var rel := FM.from_figure(at, q["face"], q["hand"], p)
				for s in [0.0, soon * 0.5, soon]:
					if FM.fire_strikes(t + s, rel.x, rel.y, q["mini"]):
						return true
			"fm_rise":
				if t < 0.1 and p.distance_to(at) < float(FM.RISE_MARK["r"]) + 0.25:
					return true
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
	if foe == boss and boss.h2.has_method("lit") and not boss.h2.lit(boss):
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
