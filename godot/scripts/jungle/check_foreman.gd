## THE FOREMAN, SHOWN AND COUNTED (`--only=campforeman --camp=1 --foreman=1 --place=foremanground`): `--do=moves` each move by itself, a row of pictures; `--do=stills` the great
## moments; `--do=film` one whole fight, played; `--do=hands` by a good hand and by one that never dodges (`--cls=`, `--fights=`, `--hand=good|careless`), which prints
## HAND lines; `--frames=<dir>`: every picture.
extends "res://scripts/jungle/check_camp.gd"

const Gear := preload("res://scripts/jungle/foreman_gear.gd")
const Marks := preload("res://scripts/jungle/foreman_marks.gd")
const Talents := preload("res://scripts/talents.gd")
const Mon := preload("res://scripts/monster.gd")
var F = null
var B = null
var rng := RandomNumberGenerator.new()


func run(main, _hero, to: String) -> void:
	M = main
	dir = to
	rng.seed = int(M._arg("seed")) if M._arg("seed") != "" else 5
	seed(rng.seed)
	match M._arg("do"):
		"moves":
			await fight(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _moves()
		"film":
			await fight(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _film2()
		"hands":
			await _hands2()
		_:
			await fight(M._arg("cls") if M._arg("cls") != "" else "warrior")
			await _stills2()
	print("FOREMAN DONE")


## The clearing laid anew, him in it.
func fight(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, int(M.Jungle.PLACES["foremanground"]["hero"])))
	M.loot.derive()
	await M.go_to("foremanground", "start")
	h = M.hero
	W = M.louse
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	_spend()
	M.loot.derive()
	h.life = h.max_life
	h.walked = 9999.0
	h.unhurt = false
	if M._touch != null:
		M._touch.set_process(false)
	F = W.boss
	for m in M._monsters.list:
		if m.kind == "camp_foreman":
			B = m


## (his talents taken, as a player that far on: no NEW TALENT on the screen)
func _spend() -> void:
	for g in 40:
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func spot(x: float, y: float) -> Vector2:
	return Iso.to_world(W.mid() + Vector2(x, y))


func frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") == "" or _shot < 0:
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.93)
	if _shot == 0:
		print("FRAMES from %d" % Engine.get_process_frames())
	_shot += 1


## So many frames with him doing `each`; a picture at each of `at` (frames), named.
func shoot(name: String, n: int, at: Array, each := Callable()) -> void:
	for i in n:
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if each.is_valid():
			each.call(i / 30.0)
		await frame()
		if at.has(i):
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, name, i])


func set_down(x: float, y: float, bx: float, by: float) -> void:
	h.world = spot(x, y)
	B.world = spot(bx, by)
	F.act = ""
	F.rest = 99.0
	F.turn = F.to_hero().angle()
	B.state = "chase"


func _moves() -> void:
	h.unhurt = true
	W.monsters.wake(B)
	set_down(120, 60, -60, 0)
	await shoot("a_stand", 40, [5, 38])
	var want: String = M._arg("move")
	if want == "" or want == "swing":
		set_down(150, 60, -60, 0)
		F._swing_go()
		await shoot("b_swing", 90, [12, 30, 39, 41, 42, 43, 44, 46, 49, 52, 55, 58, 62, 70])
	if want == "" or want == "whip":
		set_down(200, 40, -60, 0)
		F._whip_go()
		await shoot("c_whip", 110, [10, 26, 38, 41, 42, 43, 45, 50, 60, 66, 69, 72, 76, 82])
	if want == "" or want == "push":
		set_down(200, 90, -60, 0)
		F._push_go()
		await shoot("d_push", 130, [14, 27, 31, 33, 35, 45, 52, 54, 56, 70])
	if want == "" or want == "cut":
		set_down(60, 60, 150, -100)
		F._cut_go()
		F.rest = 99.0
		await shoot("e_cut", 330, [20, 60, 90, 110, 130, 150, 170, 200, 215, 230, 240, 250, 262, 268, 272, 290, 320])
	if want == "" or want == "bind":
		set_down(60, 60, 150, -100)
		F._cut_go()
		await shoot("f_bind", 160, [100, 108, 116, 150], func(t):
			if t > 2.5 and F.act == "saw":
				F.struck_sum = 1e9)
	if want == "" or want == "clang":
		set_down(150, 60, -60, 0)
		F._cut_go()
		var T: Dictionary = W.trees[3]
		T["way"] = 2
		T["s"] = "falls"
		T["t"] = 2.68
		T["f"] = int(W.G["moments"]) - 1
		W._go(T)
		for i in 10:
			await frame()
		set_down(150, 60, -60, 0)
		F._swing_go()
		await shoot("g_clang", 90, [20, 38, 41, 43, 45, 47, 50, 54, 60, 70])
	if want == "" or want == "taut":
		set_down(150, 100, -60, 0)
		B.life = B.max_life * 0.45
		F._taut_go(false)
		await shoot("h_taut", 330, [30, 44, 50, 56, 62, 70, 80, 100, 110, 116, 122, 128, 134, 160, 200, 204, 210, 216, 222])
		var R = F.taut.get("root")
		if R != null and is_instance_valid(R):
			R.damage(1e9)
		await shoot("i_over", 150, [1, 3, 6, 9, 14, 40, 110, 120, 135])
	if want == "" or want == "rip":
		set_down(150, 100, -60, 0)
		B.life = B.max_life * 0.15
		F._taut_go(true)
		await shoot("j_rip", 170, [40, 60, 90, 100, 110, 118, 120, 124, 130, 150])
	if want == "" or want == "end":
		set_down(100, 40, -60, 60)
		F.rest = 99.0
		await shoot("k_pre", 3, [])
		B.damage(1e9)
		await shoot("l_end", 640, [10, 60, 110, 130, 145, 155, 165, 180, 215, 230, 240, 265, 280, 290, 300, 320, 335, 350, 365, 380, 400, 420, 440, 470, 520, 600])


## The great moments: each made and stopped where it is broadest.
func _stills2() -> void:
	h.unhurt = true
	h._invuln = 999.0
	W.monsters.wake(B)
	for i in 170:
		F.rest = 99.0
		await frame()
	var only: String = M._arg("still")
	if only in ["", "1"]:
		set_down(140, 60, -70, -40)
		F.turn = 0.7
		await shoot("1_clearing", 40, [39], func(_t): F.turn = 0.7)
	if only in ["", "2"]:
		set_down(30, 30, 110, -150)
		F._cut_go()
		F.tree = [W.trees[3], 1]
		await until("2_saw", func(): return F.act == "saw" and F.clip == "saw" and F.ct > 1.0, func(): h.world = spot(150, -70))
		await until("2_shade", func(): return F.clip == "tear" and F.ct > 0.75, func(): h.world = spot(90, -80))
		await until("2_falls", func(): return W.trees[3]["s"] == "falls" and W.trees[3]["f"] >= 4, func(): h.world = spot(90, 0))
	if only in ["", "3"]:
		set_down(130, 40, -70, -20)
		F._swing_go()
		await until("3_wound", func(): return F.at > 1.2, func(): pass)
		await until("3_swing", func(): return F.clip == "swing" and F.ct > 0.12, func(): pass)
		for i in 60:
			F.rest = 99.0
			await frame()
		set_down(150, 60, -110, -40)
		F._whip_go()
		await until("4_hoop", func(): return F.at > 1.2, func(): pass)
		await until("4_whip", func(): return F.clip == "lash" and F.ct > 0.13, func(): pass)
	if only in ["", "4"]:
		set_down(150, 90, -110, -20)
		F._push_go()
		await until("5_set", func(): return F.at > 0.9, func(): pass)
		await until("5_push", func(): return F.clip == "out" and F.ct > 0.2, func(): pass)
		await until("5_home", func(): return F.clip == "home" and F.ct > 0.1, func(): pass)
	if only in ["", "5"]:
		set_down(40, 110, -130, -20)
		B.life = B.max_life * 0.45
		F.called = 1
		F._taut_go(false)
		await until("6_brace", func(): return F.act == "taut" and F.taut["s"] == "brace" and F.at > 0.8, func(): pass)
		await until("6_taut", func(): return F.act == "taut" and F.taut["s"] == "sweep" and F.at > 0.25, func(): pass)
	if only in ["", "6"]:
		set_down(80, 10, -60, -60)
		B.damage(1e9)
		await until("7_hauls", func(): return F.ended["s"] == "hauls" and F.ended["t"] > 2.3, func(): pass)
		await until("7_end", func(): return F.ended["s"] == "taken" and F.ended["t"] > 1.4, func(): pass)
		await until("7_gone", func(): return F.ended["s"] == "gone" and F.ended["t"] > 0.35, func(): pass)
		await until("7_rings", func(): return F.ended["s"] == "rings" and F.ended["t"] > 1.0, func(): pass)
	if only in ["", "7"]:
		# (the four small things)
		h.world = spot(-60, 130)
		for q in [["8_front", "stand", 0.3, 2], ["8_back", "stand", 0.3, 6], ["8_side", "stand", 0.3, 1], ["8_lands", "swing", 0.14, 1], ["8_whip", "lash", 0.17, 1]]:
			B.world = spot(-30, 40)
			F.turn = q[3] * PI / 4.0
			F.clip = q[1]
			F.posed = [q[1], q[2]]
			F.held_still_ = true
			for i in 40:
				await frame()
			await snap(q[0])


## On till `when`, and its picture.
func until(name: String, when: Callable, each: Callable) -> void:
	for i in 500:
		h.auto_dir = Vector2.ZERO
		each.call()
		if when.call():
			break
		await frame()
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _film2() -> void:
	pass


func _hands2() -> void:
	pass
