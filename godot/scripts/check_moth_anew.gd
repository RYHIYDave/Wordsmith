## THE MOTH PAINTED ANEW, IN THE RUNNING GAME (`--only=mothanew --mothanew=1 --shots=<dir> --phone=1266x585 --touch=1`): the top of the Quiet Tower.
##   `--what=look`   she from eight sides with the hero by her (with `--mothanew=0` for today's); `--flat=1` in one flat colour; `--burn=1` burning,
##                   poisoned, chilled
##   `--what=poses`  each of her moves begun and pictured at the seconds POSES says; then her death (`--pose=<name>`: one of them)
##   `--what=fight`  a real fight, the hero played by `_play`: `--secs=70`, `--life=0.6` of hers; with `--mothintro=1 --bossintros=1` from her entrance on.
##                   Prints MOTHFIGHT lines; `--sound` by Godot's --write-movie. `--jumps=1`: her life let down to the next phase in time (a film)
##   `--what=force`  the points of her two greatest blows, for tools/force_card.mjs
##   `--what=cost`   what she holds, and how long a frame takes
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const MO := preload("res://scripts/act3/moth.gd")
const MP := preload("res://scripts/act3/moth_paint.gd")
const Anew := preload("res://scripts/act3/moth_anew.gd")
## [name, her act, seconds into it (past its end: seconds after it lands counted on), where the hero stands from her]
const POSES := [["ghost", "moth:buffet", [0.8, 0.97, 1.03, 1.2, 1.45], Vector2(4.6, 0.6)], ["hush", "moth:dust", [0.62, 0.97, 1.4, 2.2], Vector2(4.4, 0.4)],
	["eclipse", "moth:eyes", [0.7, 1.1, 1.18, 1.4], Vector2(4.6, 1.4)], ["phantoms", "moth:swarm", [0.95, 1.2, 1.5, 1.95], Vector2(5.6, 1.6)],
	["down", "moth:land", [0.5, 1.0, 1.25, 1.42], Vector2(4.2, 2.6)], ["unwriting", "moth:beat", [0.9, 1.07, 1.25, 1.6], Vector2(4.6, 2.4)]]

var M
var h
var boss
var top := Vector2.ZERO
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 20))
	M.loot.derive()
	M.go_to("floor20", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("MOTHANEW WRONG: no boss")
		return
	var T: Dictionary = M.map.land["tower"]["top"]
	top = Vector2(float(T["cx"]), float(T["cy"]))
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	for m in M._monsters.list.duplicate():
		if m != boss:
			M._monsters.list.erase(m)
			m.queue_free()
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		"force":
			_force()
		"cost":
			await _cost()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _calm(at = null, way = null) -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0
	boss.h2.a1["shed"] = 99.0
	if at != null:
		boss.world = at
	if way != null:
		boss.face = way


func _wait_calm(secs: float, at = null, way = null) -> void:
	var t := 0.0
	while t < secs:
		_calm(at, way)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _wake(d: Vector2) -> void:
	h.unhurt = true
	boss.world = top + Vector2(-2.2, -2.2)
	h.world = boss.world + d
	h._place()
	boss.waits = false
	await _wait_calm(1.0)
	while boss.h2.act != null:
		await _wait_calm(0.1)


func _look() -> void:
	await _wake(Vector2(3.4, 0.6))
	for k in 8:
		var f := Vector2.from_angle(k * PI / 4.0)
		h.world = top + Vector2(2.6, 2.6)
		h._place()
		if M._arg("burn") != "":
			boss.burn_t = 5.0 if k % 3 == 0 else 0.0
			boss.poison_t = 5.0 if k % 3 == 1 else 0.0
			boss.chill_t = 5.0 if k % 3 == 2 else 0.0
		await _wait_calm(0.8, top + Vector2(-1.6, -1.6), f)
		while boss.h2.beat() > 0.2:
			await _wait_calm(0.01, top + Vector2(-1.6, -1.6), f)
		await _snap("look%d" % k)
	print("MOTHANEW LOOK done")


func _poses() -> void:
	await _wake(Vector2(3.4, 0.6))
	var home := top + Vector2(-2.0, -2.0)
	var ids: Array = boss.h2.acts().map(func(a): return str(a["id"]))
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		if q[1] == "moth:land" or q[1] == "moth:beat":
			var B := MO.book_of(M.map)
			home = B["at"]
			boss.face = B["f"]
			if int(boss.h2.a1.get("bookDown", 0)) == 0:
				boss.life = boss.max_life * 0.3
				boss.h2.a1["toLand"] = 1
				while boss.h2.act == null:
					boss.world = B["at"]
					h.world = home + q[3]
					h._place()
					await M.get_tree().process_frame
				if q[1] == "moth:beat":
					while boss.h2.act != null:
						await _wait_calm(0.05)
		else:
			boss.face = q[3].normalized()
		h.world = home + q[3]
		h._place()
		h.life = h.max_life
		if boss.h2.act == null:
			await _wait_calm(0.8, home, boss.face)
			while boss.h2.beat() > 0.05:
				await _wait_calm(0.01, home)
			boss.h2.start_act(boss, boss.h2.acts(), ids.find(q[1]), h)
		var i := 0
		var t := 0.0
		while i < q[2].size() and t < 9.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if (float(boss.h2.act["t"]) if boss.h2.act != null else t) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		while boss.h2.act != null:
			await _wait_calm(0.02)
		M._monsters.perils.list = M._monsters.perils.list.filter(func(r): return str(r.get("a1", "")) == "moth:book")
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	h.world = boss.world + Vector2(3.6, 2.6)
	h._place()
	await _wait_calm(0.6)
	M._speech = null
	boss.h2.a1["perched"] = 1
	boss.life = 0.5
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.6, 1.2, 2.2, 2.9, 3.4, 4.0, 4.3, 5.2]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("MOTHANEW POSES done")


func _fight() -> void:
	pass


func _force() -> void:
	pass


func _cost() -> void:
	pass
