## THE HEADSMAN PAINTED ANEW, IN THE RUNNING GAME (`--only=headsmananew --headsmananew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 2, his yard.
##   `--what=look`   him and the hero side by side, standing (with `--headsmananew=0` for today's)
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: only that)
##   `--what=scene`  his entrance, pictured at the seconds SCENE says
##   `--what=fight`  (his entrance, and then) a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints HEADSFIGHT lines
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const HM := preload("res://scripts/headsman.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")

## [name, act, seconds into it as drawn, where the hero stands from him (tiles)]
const POSES := [
	["lunge", 0, [0.5, 0.57, 0.63, 0.7, 0.8], Vector2(0.4, 2.6)], ["dash", 1, [0.12, 0.2, 0.3, 0.4], Vector2(1.6, 2.8)],
	["flurry", 3, [0.6, 0.66, 1.1, 1.5, 1.57, 1.66], Vector2(0.3, 4.6)], ["wheel", 4, [0.9, 1.1, 1.3], Vector2(0.2, 3.6)],
	["vault", 5, [0.6, 0.8, 0.95, 1.15, 1.4, 1.47, 1.55, 1.75, 2.1], Vector2(0.2, 6.0)],
]
const SCENE := [0.1, 0.8, 1.5, 2.4, 3.8, 4.35, 4.75, 5.0, 5.1, 5.3]

var M
var h
var boss
var dir := ""
var _from := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 2))
	M.loot.derive()
	M.go_to("floor2", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("HEADSMANANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	# (`--film=1`: every frame kept at the phone's own size, f<number>.jpg from the first here; the sound from Godot's --write-movie beside it)
	if M._arg("film") == "1":
		_from = Engine.get_process_frames()
		print("HEADSMANANEW FILM FROM %d" % _from)
		RenderingServer.frame_post_draw.connect(_keep)
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		"scene":
			await _scene(true)
		_:
			await _poses()
	if RenderingServer.frame_post_draw.is_connected(_keep):
		RenderingServer.frame_post_draw.disconnect(_keep)  # (or it is called once more as the game closes, and the engine aborts)


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [dir, Engine.get_process_frames() - _from], 0.96)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## The gate of his yard, and the way in from it (as check_boss_intro.gd comes in): the hero walked in till the entrance takes him.
func _scene(pics: bool) -> void:
	h.unhurt = true
	_taught()
	var room = null
	for r in M.map.rooms:
		if r["kind"] == "boss":
			room = r
	var look = M.look
	var gate := Vector2.INF
	for it in look.data.get("items", []):
		var fr = it.get("frames")
		if fr is Array and not (fr as Array).is_empty() and str(fr[0]).begins_with("boss gate arch"):
			gate = Vector2((float(it["x"]) / 16.0 + float(it["y"]) / 8.0) / 2.0, (float(it["y"]) / 8.0 - float(it["x"]) / 16.0) / 2.0)
	for o in M._monsters.list:
		if is_instance_valid(o) and o != boss:
			o.world = Vector2(-50, -50)
	h.world = gate + Vector2(0, -2.2)
	h._place()
	await M._wait(0.8)
	var t := 0.0
	while boss._list in ["idle", "whet"] and t < 12.0:
		_go(gate + Vector2(0, 3.0) - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	print("HEADSMANANEW the entrance begun after %.1f s: %s" % [t, (Cine._on != null)])
	t = 0.0
	var i := 0
	while (Cine._on != null) and t < 30.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if pics and fposmod(t, 0.25) < M.get_process_delta_time():
			await _snap("scene_%02d" % i)
			i += 1
	print("HEADSMANANEW the entrance over at %.1f s" % t)
	boss.waits = false


## He awake, and holding still: none of his moves ready.
func _still() -> void:
	Cine.BOSS_INTROS = false
	h.unhurt = true
	h.world = M._spot_near(boss.world, 3.4, boss.world)
	h._place()
	var t := 0.0
	while boss.waits and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	_taught()
	for o in M._monsters.list:
		if is_instance_valid(o) and o != boss and o.world.distance_to(boss.world) < 14.0:
			o.world = Vector2(-50, -50)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0 + 3.7, float(r["y"]) + float(r["h"]) / 2.0 - 3.2))
	h.world = boss.world + Vector2(0.5, 3)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(4.0)


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		for k in boss.h2.cds.size():
			boss.h2.cds[k] = 99.0
		boss.h2._last_call = boss.h2._clock
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _look() -> void:
	await _still()
	# (on open floor before his scaffold, nothing of the yard before him)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0 + 0.4, float(r["y"]) + float(r["h"]) / 2.0 + 3.6))
	for k in 3:
		h.world = boss.world + [Vector2(1.9, 0.5), Vector2(1.5, 1.5), Vector2(0.4, 1.9)][k]
		h._place()
		if M._arg("burn") != "":
			# (`--burn=1`: burning, poisoned, chilled: the tint lies on him, not on a box round him)
			boss.burn_t = 5.0 if k == 0 else 0.0
			boss.poison_t = 5.0 if k == 1 else 0.0
			boss.chill_t = 5.0 if k == 2 else 0.0
		await _wait_calm(0.7)
		await _snap("look%d" % k)
	print("HEADSMANANEW LOOK done")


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
		boss.world = home
		h.world = home + q[3]
		h._place()
		boss.h2._start(boss, int(q[1]), h, false)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		print("HEADSMANANEW %s: %d pictures" % [q[0], i])
		await _wait_calm(2.0)
	if M._arg("pose") == "" or M._arg("pose") == "reel":
		boss.world = home
		h.world = home + Vector2(1.5, 1.0)
		h._place()
		await _wait_calm(0.9)
		boss.damage(1.0)
		for i in 3:
			await M._wait(0.06)
			await _snap("reel_%d" % i)
		await _wait_calm(2.0)
		boss.damage(1.0, "phys", false, true)
		for i in 5:
			await M._wait(0.1)
			await _snap("heavy_%d" % i)
		await _wait_calm(0.6)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(1.2, 3.4)
	h._place()
	await _wait_calm(0.9)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.4, 0.62, 0.9, 1.15, 1.35, 1.6, 1.85, 2.15, 2.45, 3.0]:
		while t < T:
			# (what the game drops for him, his gold, his life orb, is no part of him: not in the pictures of his death)
			for d in M.loot._drops:
				if is_instance_valid(d.get("node")):
					d["node"].queue_free()
			M.loot._drops.clear()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("HEADSMANANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _fight() -> void:
	if Cine.BOSS_INTROS:
		await _scene(false)
	else:
		h.unhurt = true
		h.world = M._spot_near(boss.world, 5.0, boss.world)
		h._place()
		_taught()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("HEADSFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var held := 0
	var slow := 0.0
	var said := 0
	var flasks := 0
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await M.get_tree().process_frame
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height() * (1 if s.get_image().get_format() == Image.FORMAT_L8 else 4) if said < 0 else s.get_width() * s.get_height()
		held = maxi(held, now)
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("HEADSFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("HEADSFIGHT   the hero fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("HEADSFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f million dots; his pictures waited for %d times, %.0f ms at most; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, BakedFigure.at_once, BakedFigure.at_once_ms, slow])
	# (the hero steps back from him as he dies)
	var u := 0.0
	var dead_at: Vector2 = boss.world if is_instance_valid(boss) else h.world
	while u < 5.0:
		var away: Vector2 = h.world - dead_at
		h.auto_dir = Vector2.ZERO
		if u < 0.9 and away.length() < 2.6:
			for turn in [0.0, 0.7, -0.7, 1.4, -1.4]:
				var w: Vector2 = (away.normalized() if away.length() > 0.05 else Vector2(0, 1)).rotated(turn)
				if M.map.walkable(floori(h.world.x + w.x), floori(h.world.y + w.y)):
					_go(w)
					break
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
	await _snap("after")


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) lies where what he has begun will strike.
func _hot(p: Vector2) -> bool:
	var act = boss.h2.act
	if act == null:
		return false
	var a: Dictionary = HM.ACTS[int(act["i"])]
	var t: float = act["t"]
	match a["id"]:
		"vault":
			return t < 1.46 and p.distance_to(Vector2(act["x"], act["y"])) < 2.9
		"lunge":
			return t < 0.66 and p.distance_to(boss.world) < 4.0
		"wheel":
			var c: Vector2 = boss.world + boss.face * (0.97 + 2.5 * clampf((t - 0.6) / 1.1, 0.0, 1.0))
			return t < 1.8 and p.distance_to(c) < 2.1
		"flurry":
			for c in HM.FLURRY["cuts"]:
				if t < float(c[0]) + 0.04 and t > float(c[0]) - 0.6 and p.distance_to(HM.beside(boss.world, boss.face, act["hand"], c[1], c[2])) < 1.7:
					return true
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: one time in four he sees it too late)
	_n += 1
	if posmod(_n / 90, 4) > 0 and _hot(p):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 14):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var to: Vector2 = boss.world - p
	h._turn(to.normalized())
	# (he strikes for a while, then falls back out of reach and waits for an opening: nobody stands under that axe all through a fight)
	if posmod(_n, 200) > 125:
		if to.length() < 4.2:
			var off := -to.normalized()
			for turn in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]:
				var w: Vector2 = off.rotated(turn)
				if M.map.walkable(floori(p.x + w.x), floori(p.y + w.y)) and M.map.walkable(floori(p.x + w.x * 2.0), floori(p.y + w.y * 2.0)) and not _hot(p + w * 0.6):
					_go(w)
					return
		return
	if to.length() > 1.3:
		if not _hot(p + to.normalized() * 0.5):
			_go(to)
		return
	h.auto_attack = true
