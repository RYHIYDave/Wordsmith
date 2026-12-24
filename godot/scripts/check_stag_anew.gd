## THE HOLLOW STAG PAINTED ANEW, IN THE RUNNING GAME (`--only=staganew --staganew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 9, his clearing.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: one of them)
##   `--what=look`   him and the hero side by side, standing (with `--staganew=0` for today's; `--burn=1`: burning, poisoned, chilled)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`, `--life=0.6`. Prints STAGFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame STAGFIGHT FROM says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const SG := preload("res://scripts/act1/stag.gd")
const Anew := preload("res://scripts/stag_anew.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["gore", 0, [0.62, 0.85, 0.89, 0.93, 1.2], Vector2(2.4, 0.4)], ["charge", 2, [0.8, 1.03, 1.2, 1.35, 1.57, 1.75], Vector2(4.6, 0.8)], ["close", 4, [0.9, 1.25, 1.38, 1.42, 1.55, 2.0], Vector2(2.6, 1.6)],
	["bellow", 3, [0.6, 1.0, 1.5], Vector2(3.6, 0.6)], ["stare", 1, [0.05, 0.2, 0.7, 1.3], Vector2(0.4, 3.4)],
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
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("STAGANEW WRONG: no boss")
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
	# (in the middle of his clearing)
	boss.h2.own(boss)
	boss.world = M._free_near(Vector2(boss.h2.a1["cx"], boss.h2.a1["cy"]))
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
	# (he bounds nowhere)
	boss.h2.mode = "stand"
	boss.h2.gt = 0.0
	boss.state = "idle" if boss.state == "chase" else boss.state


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
	print("STAGANEW LOOK done")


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
		if q[0] == "close":
			boss.life = boss.max_life * 0.74
		boss.h2.start_act(boss, SG.ACTS, int(q[1]), h)
		var i := 0
		var t := 0.0
		while i < q[2].size() and t < 9.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if (float(boss.h2.act["t"]) if boss.h2.act != null else t) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		while boss.h2.act != null:
			await M.get_tree().process_frame
		await _wait_calm(0.5)
		boss.life = boss.max_life
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(3.6, 1.6)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	if not boss.dead:
		boss.life = 0.5
		boss.hurt(1e9)
	var t := 0.0
	for T in [0.15, 0.5, 0.9, 1.35, 1.8, 2.2, 2.6, 3.4]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("STAGANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 9))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	if M._arg("soundlog") != "":
		_heard_all = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot)
		_heard_all.boss = boss
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("STAGFIGHT WALKS IN %d" % Engine.get_process_frames())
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
	# (`--flasks=5`, `--hand=good` who never sees a blow late: so many on him, for a film that must come to its end)
	M.loot.potions = int(M._arg("flasks")) if M._arg("flasks") != "" else M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("STAGFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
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
		for q in boss.art.sheets:
			if q != null:
				now += q.get_width() * q.get_height() * (1 if Anew.STAG_ANEW else 4)
		held = maxi(held, now)
		if h.life < last_life - 1.0:
			if last_life - h.life > 12.0:
				print("STAGFIGHT   %.1f s: the hero struck for %d, %d left (%s)" % [t, last_life - h.life, h.life, boss._list])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("STAGFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.5 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("STAGFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("STAGFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var P: Dictionary = M._monsters.sfx.played
	print("STAGFIGHT HEARD, from the start of the run: his bellow %d, his cry of pain %d, his old death %d; creaks %d, wood %d, wet %d" % [P.get("stag_roar", 0), P.get("stag_hurt", 0), P.get("stag_death", 0), P.get("f2_gibbet", 0), P.get("break_wood", 0), P.get("bog_step", 0)])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 7.0:
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")
	if _heard_all != null:
		_heard_all.write(M._arg("soundlog"))
		print("STAGFIGHT SOUNDS %d written, %s asked for and not heard" % [_heard_all.log.size(), _heard_all.unheard])


var _shot := 0
## (`--soundlog=<json>`: every sound of the fight written down: sfx_log.gd)
var _heard_all = null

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
	if boss.h2.act == null or boss.state != "act":
		return false
	var t: float = boss.h2.act["t"]
	var id := str(SG.ACTS[boss.h2.act["i"]]["id"])
	var r: Vector2 = p - boss.world
	if id == "stag:gore" and t < 0.95 and t > 0.9 - soon * 1.7:
		return r.length() < 3.5 and absf(angle_difference(r.angle(), boss.face.angle())) < 1.55
	if id == "stag:charge" and t < 1.56 and t > 1.0 - soon * 2.0:
		var on: Vector2 = p - Vector2(boss.h2.act["x"], boss.h2.act["y"])
		return absf(on.cross(boss.face)) < 1.35 and on.dot(boss.face) > -0.6
	if id == "stag:close" and t < 1.45:
		var A: Dictionary = boss.h2.a1
		return SG.out_of(p.x - float(A["cx"]), p.y - float(A["cy"]), SG.CLOSE["stages"][mini(3, int(A["stage"]) + 1)]) > 0.8
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	if _hot(p, 0.52 if posmod(_n / 80, 6) > 0 or M._arg("hand") == "good" else 0.12):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 16):
				var q := p + w * 0.3 * k
				if not M.map.fits(q.x, q.y, 0.4):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (now and then he gives ground, and the stag has room to run at him)
	if posmod(_n, 330) > (250 if h.life > h.max_life * 0.4 else 130) and boss.h2.act == null and p.distance_to(boss.world) < 5.0:
		var mid := Vector2(boss.h2.a1.get("cx", p.x), boss.h2.a1.get("cy", p.y))
		var off: Vector2 = (p - boss.world).normalized() + (mid - p) * 0.12
		if M.map.fits(p.x + off.normalized().x * 0.6, p.y + off.normalized().y * 0.6, 0.4):
			_go(off)
			return
	var foe = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.visible and (o == boss or o.state != "rise"):
			var d: float = o.world.distance_to(p) - (1.6 if o == boss else 0.0)
			if d < 9.0 and (foe == null or d < foe.world.distance_to(p) - (1.6 if foe == boss else 0.0)):
				foe = o
	if foe == null:
		foe = boss
	if foe == boss and boss.waits:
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
