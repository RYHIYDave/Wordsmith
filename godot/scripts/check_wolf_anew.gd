## THE MIST WOLF PAINTED ANEW, IN THE RUNNING GAME (`--only=wolfanew --wolfanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 9, its glade.
##   `--what=poses`  each of its moves begun and pictured at the seconds POSES says, the hero before it; then its death (`--pose=<name>`: one of them)
##   `--what=look`   it and the hero side by side, from all sides (with `--wolfanew=0` for today's); `--burn=1`: burning, poisoned, chilled
##   `--what=hall`   the glade with nobody in it, for its drawn fight (tools/mist_wolf_fight_hall.py)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints WOLFFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame WOLFFIGHT WALKS IN says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const MW := preload("res://scripts/act1/mistwolf.gd")
const F9 := preload("res://scripts/act1/f9_boss.gd")
const Arrival := preload("res://scripts/arrival.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["bite", 0, [0.3, 0.5, 0.61, 0.667, 0.78, 1.1], Vector2(2.0, 0.0)], ["claw", 1, [0.4, 0.55, 0.6, 0.64, 0.68, 0.72, 0.78, 0.82, 0.86, 0.93, 1.0, 1.1], Vector2(2.0, 0.0)], ["lunge", 2, [0.35, 0.6, 0.74, 0.78, 0.84, 1.0, 1.2], Vector2(2.8, 0.0)],
	["cloud", 3, [0.35, 0.6, 0.7, 0.97, 1.37, 2.0, 2.7], Vector2(2.2, 0.3)], ["howl", 4, [0.6, 0.95, 1.12, 1.25, 1.6, 2.0], Vector2(0.4, 3.4)],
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
	M.go_to("floor9", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "mistwolf":
			boss = m
	if boss == null:
		print("WOLFANEW WRONG: no wolf")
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


## It awake, and holding still: none of its moves ready. The glade cleared of all others.
func _still() -> void:
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	# (away from the glade's own chests)
	home = M._free_near(boss.world + Vector2(-2.4, -1.6))
	boss.world = home
	h.world = home + Vector2(3, 0.5)
	h._place()
	boss.wake_up()
	boss.state = "chase"
	await _wait_calm(4.2)
	boss.world = home


var home := Vector2.ZERO


func _alone() -> void:
	# (its chests out of the clearing: nothing to open, nothing lying under it)
	for p in M.map.props:
		if p["kind"] == "chest" and Vector2(p["x"], p["y"]).distance_to(boss.world) < 14.0:
			p["state"] = 1
			var c := Iso.to_screen(p["x"], p["y"])
			for node in M.look.stands.get_children():
				if node is Sprite2D and node.texture != null and node.visible:
					var sz: Vector2 = (node.region_rect.size if node.region_enabled else node.texture.get_size()) * node.scale
					var r := Rect2(node.position + node.offset * node.scale - (sz / 2.0 if node.centered else Vector2.ZERO), sz)
					if sz.x < 90.0 and sz.y < 90.0 and r.get_center().distance_to(c - Vector2(0, 12)) < 26.0:
						node.visible = false
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss and not (o.boss and o.kind != "mistwolf"):
			M._monsters.list.erase(o)
			o.queue_free()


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


## Its glade empty, as the phone shows it, from two places: for drawings (tools/mist_wolf_fight_drawn.py).
func _hall() -> void:
	await _still()
	M._monsters.list.erase(boss)
	boss.queue_free()
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	for q in [["mid", Vector2.ZERO], ["north", Vector2(-3.6, -3.6)]]:
		h.world = home + q[1]
		h._place()
		await M._wait(1.2)
		h.visible = false
		print("WOLFANEW HALL %s: the eye at %s" % [q[0], Iso.to_screen(h.world.x, h.world.y) - Iso.to_screen(home.x, home.y)])
		await _snap("hall_" + q[0])


func _look() -> void:
	await _still()
	for k in 8:
		var f := Vector2.from_angle(k * TAU / 8.0)
		boss.face = f
		boss.world = home
		h.world = home + f.rotated(deg_to_rad(38.0)) * 2.3
		h._place()
		if M._arg("burn") != "":
			boss.burn_t = 5.0 if k % 3 == 0 else 0.0
			boss.poison_t = 5.0 if k % 3 == 1 else 0.0
			boss.chill_t = 5.0 if k % 3 == 2 else 0.0
		for i in 5:
			_calm()
			boss.face = f
			boss.world = home
			await M.get_tree().process_frame
		await _snap("look%d" % k)
	print("WOLFANEW LOOK done")


func _poses() -> void:
	await _still()
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		var way: Vector2 = q[3]
		if M._arg("way") == "left":
			way = Vector2(way.y, way.x)
		elif M._arg("way") == "away":
			way = -way
		elif M._arg("way") == "up":
			way = Vector2(way.y, -way.x)
		boss.world = home
		h.world = home + way
		h._place()
		h.life = h.max_life
		await _wait_calm(0.4)
		boss.world = home
		h.world = home + way
		boss.face = way.normalized()
		boss.h2.start_act(boss, MW.ACTS, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("WOLFANEW %s at %.2f, its list %s, top %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, boss._list, boss._sprite.get_meta("top", 0)])
				i += 1
		while boss.h2.act != null:
			await M.get_tree().process_frame
		_alone()
		await _wait_calm(0.3)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(2.6, 0.6)
	h._place()
	await _wait_calm(0.9)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.15, 0.7, 1.1, 1.8, 2.2, 2.6]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("WOLFANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 9))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	_alone()
	home = boss.world + Vector2(0.0, -1.0)
	h.world = M._spot_near(boss.world, 11.0, boss.world)
	h._place()
	h.face = (home - h.world).normalized()
	M.loot.derive()
	_taught()
	# (as a player that far on: no talent waiting, no button for one over the picture)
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
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("WOLFFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null or (w < 9.0 and boss.world.distance_to(h.world) > 5.0)):
		h.unhurt = true
		# (walked up to him; from then on the scene walks the hero)
		if h.scene_on:
			h.auto_dir = Vector2.ZERO
		elif boss.cine == null:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	# (`--long=2.5`: so many times its life, for a film that shows every move)
	if M._arg("long") != "":
		boss.max_life *= float(M._arg("long"))
		boss.life = boss.max_life
		# (and as many more flasks)
		M.loot.potions = 6
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("WOLFFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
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
		var doing: String = str(MW.ACTS[boss.h2.act["i"]]["id"]) if boss.h2.act != null and boss.state == "act" else ""
		if doing != was:
			if doing != "":
				var a0: float = rad_to_deg(boss.face.angle_to(Vector2(1, 1).normalized()))
				print("WOLFFIGHT   %.1f s: %s, %s" % [t, doing, "FACING US" if absf(a0) < 68.0 else "turned from us"])
			was = doing
		if h.life < last_life - 1.0:
			print("WOLFFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("WOLFFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("WOLFFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("WOLFFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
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


## Whether (`p`) will be struck within `soon` seconds by what it is at.
func _hot(p: Vector2, soon: float) -> bool:
	if boss.h2.act == null or boss.state != "act":
		return false
	var A: Dictionary = MW.ACTS[boss.h2.act["i"]]
	var rate := float(boss.h2.act.get("rate", 1.0))
	var t: float = boss.h2.act["t"]
	var m: Dictionary = boss.h2.act_peril()
	if m.is_empty():
		return false
	var r := preload("res://scripts/stoker.gd").in_frame(int(m["a"]), Vector2(m["x"], m["y"]), p) * F9.TILE3 / MW.WK
	var near := soon * rate
	match F9.move_of(A["id"]):
		"bite":
			return t < 0.68 and t > 0.66 - near and (Vector2(r.x - 74.0, r.y).length() < 48.0 or (r.x > 0.0 and r.x < 74.0 and absf(r.y) < 34.0))
		"claw":
			return t < 1.02 and t > 0.68 - near and r.length() < 122.0 and r.x > -6.0
		"lunge":
			return t < 0.92 and t > 0.7 - near and r.x > -14.0 and r.x < 245.0 and absf(r.y) < 34.0
		"cloud":
			return t < 2.2 and t > 0.95 - near * 1.6 and Vector2(r.x - 20.0, r.y).length() < 130.0
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	# (gone into its cloud it cannot be struck: he goes out of it and stands off)
	if boss.h2.act != null and boss.state == "act" and str(MW.ACTS[boss.h2.act["i"]]["id"]) == "mistwolf:cloud" and float(boss.h2.act["t"]) > 0.3 and float(boss.h2.act["t"]) < 2.5 and posmod(_n / 200, 4) > 0:
		var off: Vector2 = p - boss.world
		if off.length() < 3.9:
			var best := off.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]:
				var w := off.normalized().rotated(a)
				var q := p + w * 1.6
				if M.map.walkable(floori(q.x), floori(q.y)):
					best = w
					break
			_go(best)
		else:
			h._turn(-off.normalized())
		return
	if _hot(p, 0.5 if posmod(_n / 80, 4) > 0 else 0.15):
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
	# (he keeps below him on the screen, now on his one hand and now on the other, so that he is seen from before; whoever else stands at his elbow
	# he strikes in passing)
	var way := Vector2(1.0, 0.25).normalized() if posmod(_n / 330, 2) == 0 else Vector2(0.25, 1.0).normalized()
	# (gone to the glade's edge it is drawn back into the middle of it: he keeps on that side of it)
	if boss.world.distance_to(home) > 2.6:
		way = (home - boss.world).normalized()
	var spot: Vector2 = boss.world + way * 1.7
	if not M.map.walkable(floori(spot.x), floori(spot.y)):
		spot = boss.world + Vector2(1, 1).normalized() * 1.7
	if boss.waits:
		return
	h._turn((boss.world - p).normalized())
	if p.distance_to(spot) > 0.55 and not _hot(spot, 0.35):
		# (round him, not through him)
		var to: Vector2 = spot - p
		var off: Vector2 = p - boss.world
		if off.length() < 1.4 and off.dot(way) < 0.2:
			to = to.normalized() + off.normalized() * 0.9
		_go(to)
		h.auto_attack = p.distance_to(boss.world) < 2.0
		return
	h.auto_attack = true
