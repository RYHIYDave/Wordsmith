## THE PRINCESS'S FIGHT ANEW (`--only=princessfight --princessanew=1 --princessfight=1 --shots=<dir> --phone=1266x585 --touch=1`), over the harness of check_princess_anew.gd:
##   `--what=moves`  each move begun and pictured at the seconds MOVES says (`--pose=<name>`: only it), and her end
##   `--what=fight`  a real fight, both lives real, the hero played by `_play2`: `--secs=85`; `--frames=<dir>` keeps every picture
##   `--what=swan`   a bird struck down by each hero's blows: how many it took; up again after how long
extends "res://scripts/check_princess_anew.gd"

const PF := preload("res://scripts/act3/princess_fight.gd")
## [name, act, [seconds into it], where the hero stands from her (tiles)]
const MOVES := [
	["ring", -1, [0.6, 1.7], Vector2(3.6, 1.6)], ["spear", 0, [0.28, 0.5, 0.75, 1.1, 1.5], Vector2(4.6, 0.6)], ["burst", 2, [0.6, 1.0, 1.15, 1.5, 2.6], Vector2(3.4, 1.8)],
	["arrow", 3, [0.9, 1.5, 3.6, 4.1, 4.5, 4.9, 5.4], Vector2(4.4, 0.4)], ["lash", 1, [0.7, 0.8, 0.95], Vector2(5.6, 0.6)], ["carry", 4, [0.7, 1.2, 2.0, 2.5, 3.6, 4.4], Vector2(3.6, -1.0)],
	["down", 8, [0.1, 1.2, 2.5], Vector2(2.0, 0.6)], ["hush", 5, [0.8, 1.15, 1.9, 2.7, 3.0, 3.3], Vector2(3.4, 1.6)], ["ride", 9, [0.7, 1.35, 1.9, 2.1, 2.9], Vector2(3.4, 1.0)],
]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	_season()
	M.go_to("floor16", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null or not PF.on():
		print("PRINCESSFIGHT WRONG: no boss, or the switch is off")
		return
	if M._touch != null:
		M._touch.set_process(false)
	# (`--harm=1.3`: his blows count for so much more on her, for a film's length without another word on his arms)
	if M._arg("harm") != "":
		boss.max_life /= float(M._arg("harm"))
		boss.life = boss.max_life
	# (`--clean=1`: for the owner's film: a Princess of no words and no other name, no INVENTORY button, no lines at the left)
	if M._arg("clean") == "1":
		boss.words = []
		boss.half = []
		boss.carries = []
		boss.title = "The Princess"
		load("res://scripts/hud.gd").FILM_CLEAR = true
		M.get_tree().process_frame.connect(func() -> void: M.loot.msgs.clear())
	match M._arg("what"):
		"moves":
			await _moves()
		"fight":
			var ears = null
			var f0 := Engine.get_process_frames()
			if M._arg("soundlog") != "":
				ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
				ears.boss = boss
			await _fight()
			if ears != null:
				ears.write(M._arg("soundlog"))
				print("PRINCESSFIGHT SOUNDS %d, from frame %d on; asked for and not heard %s" % [ears.log.size(), f0, ears.unheard])
			print("PRINCESSFIGHT made %s struck %s" % [boss.h2.made if is_instance_valid(boss) else "", boss.h2.struck if is_instance_valid(boss) else ""])


## Whether (`p`) will be struck within `soon` seconds by what she and her birds are at.
func _hot(p: Vector2, soon: float) -> bool:
	var B = boss.h2
	var c: Vector2 = boss.world
	for s in B.birds():
		if s.h2.doing == "spear" and not s.h2.o.has("turned"):
			var to: Vector2 = s.h2.o["to"]
			var q := Geometry2D.get_closest_point_to_segment(p, s.world, to)
			if q.distance_to(p) < 1.15 and q.distance_to(s.world) / 11.0 < soon + 0.1:
				return true
		if s.h2.doing in ["rear", "rush"] and B.plan == "burst" and B.plan_t > 1.0 - soon * 1.6:
			var w: Vector2 = (s.world - c).normalized()
			if Geometry2D.get_closest_point_to_segment(p, s.world, s.world + w * 4.2).distance_to(p) < 0.98:
				return true
	if B.plan == "arrow" and not B._arrow.is_empty() and B.plan_t - float(B._arrow["t"]) < 2.3:
		var v := absf((p - (B._arrow["o"] as Vector2)).dot((B._arrow["way"] as Vector2).orthogonal()))
		if v > 0.5 and v < 7.3:
			return true
	if B.plan == "carry" and B._carry.has("to") and not B._carry["hit"]:
		var a: Vector2 = c
		if Geometry2D.get_closest_point_to_segment(p, a, B._carry["to"]).distance_to(p) < 1.15 and p.distance_to(a) / 5.5 < soon + 0.15:
			return true
	if B.spot != Vector2.INF and B._id() in ["princess:gone", "princess:rise"] and p.distance_to(B.spot) < 2.35 and (B._id() == "princess:gone" and B.spot_t > 0.85 - soon * 1.5 or B._id() == "princess:rise" and B.act["t"] < 0.14):
		return true
	var a = B.act
	if a != null:
		var T: float = a["t"]
		if B._id() == "princess:lash" and T < 0.8 and T > 0.8 - soon * 1.4 and PR.in_lash(c, boss.face, 1, p, 0.5):
			return true
		if B._id() == "princess:leap" and T > 0.27 and T < 0.87 and p.distance_to(PR.hoof_at(boss.face, Vector2(a.get("x", 0.0), a.get("y", 0.0)))) < 2.3:
			return true
	return false


func _calm() -> void:
	boss._cd = 99.0
	boss.h2.a1["hv"] = 9.0
	boss.h2.a1["gk"] = 0
	h.life = h.max_life
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _moves() -> void:
	await _still()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss and o.kind != "pswan":
			M._monsters.take_off(o)
	var home: Vector2 = boss.world
	# (`--at=2,-3`: so many tiles from the middle of her ground)
	if M._arg("at") != "":
		home += Vector2(float(M._arg("at").split(",")[0]), float(M._arg("at").split(",")[1]))
	for q in MOVES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		boss.world = home
		h.world = home + (q[3] as Vector2)
		h._place()
		h.unhurt = true
		await _wait_calm(1.6)
		if int(q[1]) >= 0:
			boss.face = (h.world - boss.world).normalized()
			boss.h2.start_act(boss, PF.ACTS2, int(q[1]), h)
		var t := 0.0
		var i := 0
		while i < (q[2] as Array).size() and t < 9.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			for k in boss.h2.cds.size():
				boss.h2.cds[k] = 99.0
			if t >= float(q[2][i]) - 0.001:
				await _snap("%s_%d" % [q[0], i])
				i += 1
		print("PRINCESSFIGHT %s: plan %s, her list %s, birds %s" % [q[0], boss.h2.plan, boss._list, str(boss.h2.birds().map(func(s): return s.h2.doing))])
		var u := 0.0
		while (boss.h2.plan != "ring" or boss.h2.act != null) and u < 12.0:
			if boss.h2.riding():
				boss.h2.a1["rn"] = 99
			await M.get_tree().process_frame
			u += M.get_process_delta_time()
			for k in boss.h2.cds.size():
				boss.h2.cds[k] = 99.0
		if boss.h2.plan != "ring":
			print("PRINCESSFIGHT WRONG: %s never came back to the ring (%s)" % [q[0], boss.h2.plan])
		if q[0] == "hush":
			boss.h2.fx.dark = false
	if M._arg("pose") in ["", "end"]:
		boss.world = home
		h.world = home + Vector2(3.2, 1.6)
		h._place()
		await _wait_calm(1.0)
		M._speech = null
		boss.h2.fx.dark = true
		await _wait_calm(1.0)
		boss.hurt(1e9)
		var t := 0.0
		for T in [0.6, 1.3, 2.2, 3.2, 4.4, 5.8, 6.6]:
			while t < T:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await _snap("end_%d" % roundi(T * 10))
	print("PRINCESSFIGHT MOVES done")


## (`--runes=1`: Flame on his tap and Power on his hold, as the check of how hard she is has it: check_princess_deadly.gd)
func _season() -> void:
	super._season()
	# (`--gear=20`: a hero with the gear of a deeper floor)
	if M._arg("gear") != "":
		Save.restore_run(M, M.trial_run("warrior", int(M._arg("gear"))))
		M.loot.derive()
	if M._arg("runes") != "":
		h.loadout.front[0] = ["fire"] if M._arg("runes") == "1" else Array(M._arg("runes").split(","))
		h.loadout.front[1] = ["power"] if M._arg("runes") == "1" else []
		M.loot.derive()


## (his talent points spent as well: no NEW TALENT over the picture)
func _taught() -> void:
	super._taught()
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


## He plays it as one who has understood it, at the picture's left or right of her: the bird that comes round to his blade while they are closed round her, and she
## herself while they are away.
func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var p: Vector2 = h.world
	var B = boss.h2
	_n += 1
	if _hot(p, 0.42 if posmod(_n / 80, 4) > 0 else 0.1):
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
	var side := Vector2(1.0, -1.0).normalized() if p.x - p.y > boss.world.x - boss.world.y else Vector2(-1.0, 1.0).normalized()
	var to: Vector2 = boss.world - p
	# (a bird between him and her?)
	var bird = null
	for s in B.birds():
		if s.h2.in_ring() and Geometry2D.get_closest_point_to_segment(s.world, p, boss.world).distance_to(s.world) < 0.8 and (bird == null or s.world.distance_to(p) < bird.world.distance_to(p)):
			bird = s
	var closed: bool = B.plan == "ring" and bird != null
	if not B.reachable(boss):
		h._turn(to.normalized())
		var off: Vector2 = boss.world + side * 3.4 - p
		_go(off if off.length() > 0.5 else Vector2.ZERO)
		return
	var goal: Vector2 = boss.world + side * (3.45 if closed else 1.35)
	var foe = bird if closed else boss
	var d: Vector2 = foe.world - p
	h._turn(d.normalized())
	if (goal - p).length() > (0.35 if closed else 0.3) and not (d.length() < 1.5 and not closed):
		if not _hot(p + (goal - p).normalized() * 0.6, 0.35):
			_go(goal - p)
	if d.length() < (1.55 if closed else 1.6):
		_go(Vector2.ZERO)
		h.auto_attack = true
		# (his whirl is for her, when she stands open: `--whirl=1`)
		h.auto_whirl = not closed and not B.riding() and M._arg("whirl") == "1"
