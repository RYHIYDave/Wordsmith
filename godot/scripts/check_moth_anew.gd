## THE MOTH PAINTED ANEW, IN THE RUNNING GAME (`--only=mothanew --mothanew=1 --shots=<dir> --phone=1266x585 --touch=1`): the top of the Quiet Tower.
##   `--what=look`   she from eight sides with the hero by her (with `--mothanew=0` for today's); `--flat=1` in one flat colour; `--burn=1` burning,
##                   poisoned, chilled
##   `--what=poses`  each of her moves begun and pictured at the seconds POSES says; then her death (`--pose=<name>`: one of them)
##   `--what=fight`  a real fight, the hero played by `_play`: `--secs=70`, `--life=0.6` of hers; with `--mothintro=1 --bossintros=1` from her entrance on.
##                   Prints MOTHFIGHT lines; `--sound` by Godot's --write-movie. `--jumps=1`: her life let down to the next phase in time (a film)
##   `--what=force`  the points of her two greatest blows, for tools/force_card.mjs
##   `--what=sides`  her eight sides by themselves: at the top of a beat, at its foot, as the ghost wing lands; and each in one flat colour
##   `--what=bake`   her small sheet of phantoms and her pictures for her entrance, from her live body: godot/assets/act3/moth_anew/
##   `--what=cost`   what she holds, and how long a frame takes
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const MO := preload("res://scripts/act3/moth.gd")
const MP := preload("res://scripts/act3/moth_paint.gd")
const Anew := preload("res://scripts/act3/moth_anew.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const Mv := preload("res://scripts/act3/moth_anew_moves.gd")
const Fx := preload("res://scripts/act3/moth_anew_fx.gd")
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
	if what == "bake":
		await _bake()
		return
	if what == "sides":
		await _sides()
		return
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
		"hard":
			await load("res://scripts/check_moth_hard.gd").new().go(M, h, dir)
		"new":
			await load("res://scripts/check_moth_fight.gd").new().run(M, h, boss, top, dir)
		"hands":
			await _hands()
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
	await _wake(Vector2(2.6, 1.0))
	await _wait_calm(3.5)
	for k in 8:
		var f := Vector2.from_angle(k * PI / 4.0)
		h.world = top + Vector2(0.7, 0.3)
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


## (`--what=hands`: her wings' blow from four sides, ten pictures a second round the blow; `--face=1` one of them. And, of her Swarm, whether the
## ground that is marked is the ground her phantoms strike, as they were laid in the game: from each side, a grid of places)
func _hands() -> void:
	await _wake(Vector2(3.4, 0.6))
	var home := top + Vector2(-0.5, -0.5)
	var ids: Array = boss.h2.acts().map(func(a): return str(a["id"]))
	for k in 4:
		if M._arg("face") != "" and int(M._arg("face")) != k:
			continue
		var f := Vector2.from_angle(PI / 4.0 + k * PI / 2.0)
		h.world = home + f * 4.0
		h._place()
		await _wait_calm(0.6, home, f)
		boss.h2.start_act(boss, boss.h2.acts(), ids.find("moth:swarm"), h)
		var got := {}
		while boss.h2.act != null and got.is_empty():
			await M.get_tree().process_frame
			for q in M._monsters.perils.list:
				if str(q.get("a1", "")) == "moth:phantoms":
					got = q
		var PH: Dictionary = MO.D()["phantoms"]
		var half := float(got.get("ph", PH["half"]))
		var at := Vector2(got["x"], got["y"])
		var way := Vector2(got["fx"], got["fy"])
		var both := 0
		var bare := 0
		var idle := 0
		for gx in range(-28, 29):
			for gy in range(-28, 29):
				var p := at + Vector2(gx, gy) * 0.25
				var hit := false
				var marked := false
				for i in int(PH["n"]):
					var w := MP.phantom_way(way.x, way.y, i)
					marked = marked or Geometry2D.is_point_in_polygon(p, PackedVector2Array(Fx.strip_of(at, Vector2(w[0], w[1]), PH["start"], PH["long"], -half, half)))
					for u in 80:
						hit = hit or MP.phantom_over(at.x, at.y, way.x, way.y, i, u / 40.0, p.x, p.y, half)
				both += int(hit and marked)
				bare += int(hit and not marked)
				idle += int(marked and not hit)
		print("MOTHHANDS swarm, side %d: aim %s, places struck and marked %d, struck but not marked %d, marked but not struck %d" % [k, way, both, bare, idle])
		while boss.h2.act != null:
			await _wait_calm(0.05)
		M._monsters.perils.list = M._monsters.perils.list.filter(func(r): return str(r.get("a1", "")) == "moth:book")
		h.life = h.max_life
		h.world = home + f * 4.6
		h._place()
		await _wait_calm(0.8, home, f)
		while boss.h2.beat() > 0.05:
			await _wait_calm(0.01, home, f)
		boss.h2.start_act(boss, boss.h2.acts(), ids.find("moth:buffet"), h)
		for j in 9:
			while boss.h2.act != null and float(boss.h2.act["t"]) < 0.7 + 0.1 * j:
				await M.get_tree().process_frame
			await _snap("hand%d_%d" % [k, j])
		while boss.h2.act != null:
			await _wait_calm(0.05)
	print("MOTHHANDS DONE")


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
	if not boss.h2.perched():
		boss.life = boss.max_life * 0.3
		while not boss.h2.perched():
			h.world = MO.book_of(M.map)["at"] + Vector2(3.6, 2.6)
			h._place()
			await _wait_calm(0.03)
	h.world = boss.world + Vector2(3.6, 2.6)
	h._place()
	await _wait_calm(4.5)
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


# --- a real fight -----------------------------------------------------------------------------------------------------------------------------

func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## (`--frames=<dir>`: every picture as the phone shows it, by its number; the film's sound is Godot's --write-movie: tools/moth_anew_film.sh)
func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.93)


func _fight() -> void:
	h.unhurt = true
	boss.world = top + Vector2(-1.5, -1.5)
	var up: Dictionary = M.map.land["tower"]["top"]["arrive"] if M.map.land["tower"]["top"].has("arrive") else {"x": top.x + 4.0, "y": top.y + 4.0}
	h.world = Vector2(up["x"], up["y"]) if boss.cine != null or load("res://scripts/boss_cines/moth.gd").MOTH_INTRO else top + Vector2(5.0, 1.5)
	h._place()
	M._speech = null
	print("MOTHFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 26.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		if boss.cine == null or boss.cine.waiting:
			_go(top - h.world)
		await _frame()
		w += M.get_process_delta_time()
	_go(Vector2.ZERO)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	var jumps: bool = M._arg("jumps") == "1"
	print("MOTHFIGHT FROM %d: her life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var last_life: float = h.life
	var did := {}
	var was = null
	while t < secs and is_instance_valid(boss) and not boss.dead:
		await _frame()
		t += M.get_process_delta_time()
		_head_seen(t)
		if boss.h2.act != null and not is_same(boss.h2.act, was):
			was = boss.h2.act
			var id := str(boss.h2.acts()[was["i"]]["id"])
			did[id] = int(did.get(id, 0)) + 1
			print("MOTHFIGHT   %.1f s: %s; her life %d%%, his %d%%, %.1f apart" % [t, id, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life), h.world.distance_to(boss.world)])
		if h.life < last_life - 1.0:
			print("MOTHFIGHT   %.1f s: he is struck, %d left" % [t, h.life])
		last_life = h.life
		if jumps:
			# (a film: her next phase comes in time; the blow that brings it is his own)
			if t > 25.0 and boss.life > boss.max_life * 0.40:
				boss.life = boss.max_life * 0.40
			if t > 42.0 and int(did.get("moth:beat", 0)) >= 3 and boss.life > boss.max_life * 0.05 and boss.h2.perched():
				boss.life = boss.max_life * 0.05
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("MOTHFIGHT   he fell at %.1f s" % t)
			break
		_play(t)
	_go(Vector2.ZERO)
	h.auto_attack = false
	print("MOTHHEAD her brow and both eyes in the free part of the picture in %.1f of 100 frames (%d); the longest away %.2f s: %s" % [100.0 * _seen / maxi(1, _of), _of, _worst, "OK" if _seen >= 0.95 * _of and _worst <= 0.34 else "WRONG"])
	print("MOTHFIGHT END %d: %.1f s: %s; moves %s; flasks %d; script time all told" % [Engine.get_process_frames(), t, "SHE IS DEAD" if boss.dead else "time", did, flasks])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 6.4:
		var off: Vector2 = h.world - fell
		_go((Vector2(1, 1) if off.length() < 4.4 and u < 1.6 else Vector2.ZERO))
		if h.auto_dir == Vector2.ZERO:
			h._turn((fell - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")


## HER FACE IS IN THE PICTURE: brow and both eyes below the bar of her name, over the words of his hands, right of the buttons, left of the map.
var _seen := 0
var _of := 0
var _away := 0.0
var _worst := 0.0


func _head_seen(t: float) -> void:
	var rig = Anew.rig_of(boss)
	if rig == null or boss.dead:
		return
	var C: Transform2D = M.get_viewport().get_canvas_transform()
	var F := Anew.face_on(boss, rig)
	var R := Rect2(C * F.position, Vector2.ZERO).expand(C * F.end)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	_of += 1
	if Rect2(205, 40, V.x - 205 - 146, V.y - 40 - 62).encloses(R):
		_seen += 1
		_away = 0.0
	else:
		if _away == 0.0:
			print("MOTHHEAD   away at %.1f s: %s, %s" % [t, R, str(boss._list)])
		_away += M.get_process_delta_time()
		_worst = maxf(_worst, _away)


## Whether (`p`) will be struck within `soon` seconds.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		var at := Vector2(float(q.get("x", 0.0)), float(q.get("y", 0.0)))
		match str(q.get("a1", "")):
			"moth:dust", "moth:shed":
				if float(q["t"]) > 0.7 - soon and float(q["t"]) < 5.6 and p.distance_to(at) < 3.8:
					return true
			"moth:phantoms":
				for i in 3:
					for k in 5:
						if MP.phantom_over(at.x, at.y, q["fx"], q["fy"], i, float(q["t"]) + soon * k / 4.0, p.x, p.y, 2.7):
							return true
			"moth:wave":
				var d := p.distance_to(at)
				for k in 4:
					if absf(d - MO.wave_at(float(q["t"]) + 0.16 * k / 3.0)) < 1.0 and float(q["t"]) < 0.75:
						return true
	if boss.h2.act == null or boss.state != "act":
		return false
	var a: Dictionary = boss.h2.act
	var id := str(boss.h2.acts()[a["i"]]["id"])
	var hit: float = boss.h2.acts()[a["i"]]["hit"]
	var left: float = hit - float(a["t"])
	var a1: Dictionary = boss.h2.a1
	if left < 0.0 or left > soon:
		return false
	match id:
		"moth:buffet":
			return MO.in_gust(boss.world, Vector2(a1["wx"], a1["wy"]), p, 170.0, 10.5)
		"moth:eyes":
			return MP.in_eclipse(boss.world.x, boss.world.y, a1["ax"], a1["ay"], p.x, p.y, 1.28)
		"moth:swarm":
			return absf((p - boss.world).dot(Vector2(-float(a1["ay"]), float(a1["ax"])))) < 2.8
	return false


## (her phantoms go only at one who stands off: he steps back for them, as one does who has seen them once)
func _phantoms_due() -> bool:
	if boss.h2.perched() or int(boss.h2.a1.get("toLand", 0)) != 0:
		return false
	var A: Array = boss.h2.acts()
	for i in A.size():
		if str(A[i]["id"]) == "moth:swarm":
			return float(boss.h2.cds[i]) < 1.8
	return false


var _n := 0

func _play(_t: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	_n += 1
	var wits: float = 1.0 if posmod(_n / 100, 3) > 0 else 0.3
	# (the ring of the Unwriting: through it, on his swipe)
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "moth:wave" and int(q.get("done", 0)) == 0 and float(q["t"]) < 0.7:
			var at := Vector2(float(q["x"]), float(q["y"]))
			var gap: float = p.distance_to(at) - MO.wave_at(float(q["t"]))
			if gap > 0.4 and gap < 2.6 and h._lunge_cd <= 0.0:
				h.auto_lunge = at + (at - p).normalized() * 0.5
				return
	if _hot(p, wits):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 18):
				var q := p + w * 0.35 * k
				if q.distance_to(top) > 6.6 or not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 1.0):
					if 0.35 * k < best_d:
						best_d = 0.35 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			if best_d > 1.6 and h._lunge_cd <= 0.0 and boss.h2.act != null:
				h.auto_lunge = p + best * 3.0
			return
	var to: Vector2 = boss.world - p
	h._turn(to.normalized())
	# (before her or beside her, on the side toward the eye, a blade's reach from her and not under her: both are in the picture)
	var spot: Vector2 = boss.world + (Vector2(1.0, 0.1) if p.x - p.y > boss.world.x - boss.world.y else Vector2(0.1, 1.0)) * (4.6 if _phantoms_due() else 2.5)
	if _phantoms_due() and to.length() < 3.4 and not _hot(p - to.normalized() * 0.7, 0.4):
		_go(-to)
		return
	if spot.distance_to(top) > 6.4:
		spot = top + (spot - top).normalized() * 6.4
	if to.length() > (5.2 if _phantoms_due() else 2.9) or to.length() < 1.7 or p.x + p.y < boss.world.x + boss.world.y:
		if p.distance_to(spot) > 0.35 and not _hot(p + (spot - p).normalized() * 0.7, 0.4):
			_go(spot - p)
			h.auto_attack = to.length() < 2.9
			return
	h._turn(to.normalized())
	h.auto_attack = true


## Her two greatest blows' points, seen as from her side (docs/art/ATTACK_STANDARD.md): the tip of her fore wing nearer the eye is the weapon.
func _force() -> void:
	var rig := Rig.new()
	M.add_child(rig)
	var pic := func(q: Vector3) -> Array:
		var d := Rig.dot_of(q)
		return [snappedf(d.x, 0.01), snappedf(d.y, 0.01)]
	for one in [["ghost_wing", "attack", 0.0, 1.0, 1.45, "her wings beaten down before her with all of her behind them"], ["unwriting", "beat", 0.0, 1.067, 1.5, "her wings slammed down on the stones"]]:
		var weapon := []
		rig.lead = Mv.LEADS[one[1]]
		var chest := []
		var n0 := roundi(one[2] * 30.0)
		var hit := roundi(one[3] * 30.0)
		var n1 := roundi(one[4] * 30.0)
		var target := []
		for i in range(n0, n1 + 1):
			rig.pose(func(u: float) -> Dictionary: return Mv.at(one[1], u), i / 30.0, -PI / 4.0)
			weapon.append(pic.call(rig.on_wing(2, 0.98, 0.04)))
			chest.append(pic.call(rig.bone(Rig.B_TRUNK).origin))
			if i == hit:
				target = weapon.back()
		rig.pose(func(u: float) -> Dictionary: return Mv.at("idle", 0.0), 0.0, -PI / 4.0)
		var tall: float = Rig.AY - Rig.dot_of(rig.bone(Rig.B_HEAD).origin).y + 40.0
		var f := FileAccess.open("%s/%s.json" % [dir, one[0]], FileAccess.WRITE)
		f.store_string(JSON.stringify({"move": one[5], "class": "BOSS", "made": "mend", "replaces": {}, "view": "facing the right of the screen", "points": "from her live bones: check_moth_anew.gd --what=force",
			"H": tall, "struckH": 58, "gameHitFrame": hit - n0, "beats": {"start": 0, "contact": hit - n0, "end": n1 - n0}, "endsOn": "buried", "target": target, "weapon": weapon, "chest": chest}))
		f.close()
	print("MOTHANEW FORCE written")


## Thirty seconds near her: what is held, how many are drawn, how long her own frame's work takes.
func _cost() -> void:
	await _wake(Vector2(4.2, 0.6))
	h.max_life = 1e6
	h.life = 1e6
	var most := 0.0
	var calls := 0
	var work := 0.0
	var n := 0
	var t := 0.0
	var rig0 = Anew.rig_of(boss)
	var eyes_ms := 0.0
	var sun_ms := 0.0
	var drawn := 0
	if rig0 != null:
		for v in [rig0.view, rig0._sun]:
			RenderingServer.viewport_set_measure_render_time(v.get_viewport_rid(), true)
	var was_t := -1.0
	while t < 20.0:
		if rig0 != null and rig0.clock != was_t:
			was_t = rig0.clock
			drawn += 1
			eyes_ms += RenderingServer.viewport_get_measured_render_time_cpu(rig0.view.get_viewport_rid()) + RenderingServer.viewport_get_measured_render_time_gpu(rig0.view.get_viewport_rid())
			sun_ms += RenderingServer.viewport_get_measured_render_time_cpu(rig0._sun.get_viewport_rid()) + RenderingServer.viewport_get_measured_render_time_gpu(rig0._sun.get_viewport_rid())
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		n += 1
		most = maxf(most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)
		calls = maxi(calls, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))
	var rig = Anew.rig_of(boss)
	if rig != null:
		var t0 := Time.get_ticks_usec()
		for i in 200:
			rig.pose(func(u: float) -> Dictionary: return Mv.at("attack", u), 1.0, 0.3)
		work = (Time.get_ticks_usec() - t0) / 200000.0
		print("MOTHANEW COST her solid %d triangles; her picture %d x %d, her light's %d x %d; drawn %.1f times a second; a drawing %.2f ms and %.2f ms for her light's (both processors, this machine without a card)" % [Rig.mesh().surface_get_array_len(0) / 3, Rig.W, Rig.H, rig._sun.size.x, rig._sun.size.y, drawn / t, eyes_ms / maxi(1, drawn), sun_ms / maxi(1, drawn)])
	var held := 0.0
	for k in M._monsters._figures:
		if str(k).begins_with("moth"):
			for s in M._monsters._figures[k].sheets:
				if s != null:
					held += s.get_width() * s.get_height() * 4 / 1e6
	print("MOTHANEW COST switch %s: sheets held %.1f MB; all textures %.0f MB; draw calls at most %d; her bones %.2f ms a frame" % [Anew.MOTH_ANEW, held, most, calls, work])


## One picture of her body as her sprite shows it: `P` the pose (a Callable), at `t`, `yaw`.
func _taken(rig, sv: SubViewport, at: Callable, t: float, yaw: float) -> Image:
	rig.clock = t
	rig.look_to = Vector3(cos(yaw), 0, sin(yaw)) * 240.0
	rig.pose(at, t, yaw)
	rig.draw()
	for i in 2:
		await RenderingServer.frame_post_draw
	var im := sv.get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	return im


## [her body, the picture her sprite shows of it]
func _stage() -> Array:
	var rig := Rig.new()
	M.add_child(rig)
	var sv := SubViewport.new()
	sv.size = Vector2i(Rig.W, Rig.H)
	sv.transparent_bg = true
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	M.add_child(sv)
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.texture = rig.view.get_texture()
	s.material = preload("res://scripts/anew.gd").ink(Rig.inks(), Rig.LOOK)
	sv.add_child(s)
	return [rig, sv, s]


func _sides() -> void:
	var S := _stage()
	var rig = S[0]
	rig.warm = 1.0
	rig.flame = Vector3(70, 24, 70)
	for q in [["top", "idle", 0.0], ["foot", "idle", 1.2], ["blow", "attack", 1.0]]:
		rig.lead = Mv.LEADS.get(q[1], Rig.LEAD)
		for k in 8:
			var im: Image = await _taken(rig, S[1], func(u: float) -> Dictionary: return Mv.at(q[1], u), q[2], k * PI / 4.0)
			im.save_png("%s/%s_%d.png" % [dir, q[0], k])
	print("MOTHANEW SIDES done")


func _bake() -> void:
	var S := _stage()
	var rig = S[0]
	var sv: SubViewport = S[1]
	var s: Sprite2D = S[2]
	s.material.set_shader_parameter("edge", Color(0.74, 0.22, 0.42, 0.0))
	var out := "res://assets/act3/moth_anew/"
	# --- the phantoms: eight sides, four pictures of a beat, she level and gliding; what is loose in her already gone
	const FX := preload("res://scripts/act3/moth_anew_fx.gd")
	var cell := Vector2i(FX.CELL)
	var sheet := Image.create_empty(cell.x * 8, cell.y * 4, false, Image.FORMAT_LA8)
	var glide := func(u: float) -> Dictionary:
		var P: Dictionary = Mv.REST.duplicate()
		var c := cos(TAU * u / 0.5)
		P.merge({"wing": 8.0 + 44.0 * c, "pitch": 12.0, "z": 150.0 - 12.0 * c, "curl": 4.0, "twist": 16.0 * sin(TAU * u / 0.5), "reach": 0.0, "sweep": 6.0}, true)
		return P
	for k in 8:
		for i in 4:
			rig.wind = -Vector3(cos(k * PI / 4.0), 0, sin(k * PI / 4.0)) * 26.0
			var im: Image = await _taken(rig, sv, glide, 0.5 * i / 4.0, k * PI / 4.0)
			im.resize(roundi(Rig.W * 0.36), roundi(Rig.H * 0.36), Image.INTERPOLATE_LANCZOS)
			var foot := Vector2(Rig.AX, Rig.AY) * 0.36
			var from := Vector2i((foot - FX.FOOT).round())
			for y in cell.y:
				for x in cell.x:
					var q := Vector2i(x, y) + from
					if q.x < 0 or q.y < 0 or q.x >= im.get_width() or q.y >= im.get_height():
						continue
					var c := im.get_pixelv(q)
					if c.a < 0.35:
						continue
					# (loose scales: little slates, three by two, set like bricks; a third of them gone, more toward her edges)
					var row := y / 3
					var brick := Vector2i((x + (row % 2) * 2) / 4, row)
					var h := fmod(absf(sin(brick.x * 12.9898 + brick.y * 78.233 + k * 3.1) * 43758.5453), 1.0)
					if h < 0.15 or (y % 3 == 2 and (x + (row % 2) * 2) % 4 == 3):
						continue
					var l := clampf((c.get_luminance() - 0.10) * 1.7 + 0.12 * (h - 0.5), 0.0, 1.0)
					l = roundf(l * 6.0) / 6.0
					sheet.set_pixel(k * cell.x + x, i * cell.y + y, Color(0.20 + 0.80 * l, 0.20 + 0.80 * l, 0.20 + 0.80 * l, 1.0))
	sheet.save_png(out + "phantoms.png")
	print("MOTHANEW BAKED phantoms %s" % sheet.get_size())
	# --- behind her own wings, before they open: her body alone, from in front, as large as the entrance has it
	s.material.set_shader_parameter("edge", Color("#c3cad9"))
	rig.wings = false
	rig.wind = Vector3(0, -8, 0)
	var im: Image = await _taken(rig, sv, func(_u: float) -> Dictionary: return Mv._with(Mv.REST, {"pitch": 20.0, "z": 260.0, "reach": 0.4, "curl": 40.0, "head": -10.0}), 0.0, PI / 4.0)
	var c := Rig.dot_of(rig.bone(Rig.B_TRUNK).origin).round()
	im = im.get_region(Rect2i(int(c.x) - 260, int(c.y) - 253, 520, 452))
	im.resize(806, 700, Image.INTERPOLATE_NEAREST)
	im.save_png(out + "peep.png")
	print("MOTHANEW BAKED peep")
