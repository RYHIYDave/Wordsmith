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
		"arrive":
			await fight("warrior")
			await _arrives()
		"filmarrive":
			await fight("warrior")
			await _film_arrives()
		"burn":
			await fight("warrior")
			h.unhurt = true
			W.monsters.wake(B)
			set_down(110, 60, -40, 0)
			for i in 120:
				await frame()
			B.set_alight(1.0, 60.0)
			B.chill = 0.3
			await shoot("burn", 60, [20, 50])
			B.burn_t = 0.0
			B.chill_t = 9.0
			await shoot("chill", 40, [30])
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


# ------------------------------------------------------------------------------------------------ A HAND

const RANGED := ["mage", "ranger", "warlock", "tinkerer"]
## (how long after a mark shows the good one moves; how far off its edge he stands)
var react := 0.5
var _seen := {}
var _flee := Vector2.INF


## What will strike at `w` of what is shown, this long shown already.
func danger(w: Vector2, seen_for: float) -> bool:
	for q in W.marks.list:
		if q["gone"] < 0.0 and q["t"] >= seen_for and near_mark(q, w):
			return true
	for T in W.trees:
		if (T["s"] == "shade" or T["s"] == "falls") and not T.get("away", false) and T["t"] >= seen_for and W._under(T, w, 0.35):
			return true
	return false


## (inside a mark, or so near its edge that one would not stand there)
func near_mark(q: Dictionary, w: Vector2) -> bool:
	if Marks.inside(q, w):
		return true
	for k in 8:
		if Marks.inside(q, w + Vector2.from_angle(k * TAU / 8.0) * 0.32):
			return true
	return false


func can_stand(w: Vector2) -> bool:
	return W.monsters.clear(w.x, w.y, 0.3) and W.keep_off(w, 0.24).distance_to(w) < 0.05 and w.distance_to(B.world) > (1.1 if B.life > 0.0 else 0.0)


## The nearest place out of it all.
func way_out() -> Vector2:
	var best := Vector2.INF
	var b := INF
	for r in [0.6, 1.0, 1.5, 2.0, 2.6, 3.2, 4.0, 5.0, 6.2, 7.6]:
		for k in 20:
			var w: Vector2 = h.world + Vector2.from_angle(k * TAU / 20.0) * r
			if not can_stand(w) or danger(w, 0.0):
				continue
			var half: Vector2 = h.world.lerp(w, 0.5)
			var c: float = r + (1.5 if not can_stand(half) else 0.0)
			if c < b:
				b = c
				best = w
		if best != Vector2.INF:
			break
	return best


## What he strikes: the creepers' end while two pull; else the Foreman; one of his men who stands at him first.
func target():
	if not F.taut.is_empty() and F.act == "taut":
		var R = F.taut.get("root")
		if R != null and is_instance_valid(R) and not R.dead and good:
			return R
	var best = B
	var b: float = h.world.distance_to(B.world) - 1.2
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != B and m.kind != "camp_root" and m.world.distance_to(h.world) < minf(b, 2.6) and F.open_t <= 0.0:
			best = m
			b = m.world.distance_to(h.world)
	return best


func hand2(_dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if B == null or not is_instance_valid(B) or B.dead:
		return
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()
	if good:
		if _flee != Vector2.INF and (h.world.distance_to(_flee) < 0.25 or danger(_flee, 0.0)):
			_flee = Vector2.INF
		if _flee == Vector2.INF and danger(h.world, react):
			_flee = way_out()
		if _flee != Vector2.INF:
			go_to(_flee)
			return
		# (his men's blows, as in the camp's check)
		_dodge -= _dt
		if _aside():
			return
	var g = target()
	var v: Vector2 = g.world - h.world
	var d := v.length()
	var far: float = (4.4 if h.cls in RANGED else 1.2) + (g.r as float)
	h.face = v.normalized()
	if d > far:
		var step: Vector2 = W.round_about(h.world, g.world, 0.26)
		if not good or not danger(h.world + step * 0.5, 0.0):
			h.auto_dir = scr(step)
		return
	h.auto_whirl = true
	h.auto_attack = true


func go_to(w: Vector2) -> void:
	h.auto_dir = scr(W.round_about(h.world, w, 0.26))


func _hands2() -> void:
	var fights := int(M._arg("fights")) if M._arg("fights") != "" else 2
	for cls in M._arg("cls").split(","):
		for who in (["good", "careless"] if M._arg("hand") == "" else [M._arg("hand")]):
			for k in fights:
				seed(hash("%s %s %d" % [cls, who, k]) + int(rng.seed))
				await fight(cls)
				good = who == "good"
				h.loadout.front[0] = ["fire"]
				h.loadout.front[1] = ["power"]
				M.loot.derive()
				h.practice = true
				h.stats.erase("dodge")
				h.life = h.max_life
				h.barrier = h.max_barrier
				M.loot.potions = M.loot.POTIONS
				h.world = spot(90, 150)
				W.monsters.wake(B)
				_flee = Vector2.INF
				var t := 0.0
				var falls := 0
				var was: float = h.life
				var pots: int = M.loot.potions
				while t < 240.0 and not B.dead:
					hand2(1.0 / 30.0)
					var p0: int = M.loot.potions
					await M.get_tree().process_frame
					t += 1.0 / 30.0
					if h.life > was + h.max_life * 0.4 and p0 == M.loot.potions and was < h.max_life * 0.45:
						falls += 1
					was = h.life
				var by := {}
				var top := 0.0
				for q in F.log:
					by[q[1]] = int(by.get(q[1], 0)) + 1
					top = maxf(top, q[2])
				var did := {}
				for q in F.made:
					did[q[1]] = int(did.get(q[1], 0)) + 1
				print("HAND " + JSON.stringify({"cls": cls, "hand": who, "k": k, "t": roundi(t), "won": B.dead, "falls": falls, "flasks": pots - M.loot.potions, "top": snappedf(top, 0.01), "left": snappedf(B.life / B.max_life, 0.01), "struck": by, "made": did, "whole": roundi(h.max_life + h.max_barrier)}))


# ------------------------------------------------------------------------------------------------ THE FILM

## ONE WHOLE FIGHT, played by the good hand, from a few tiles off to his end and a while after. What he drops is held back (it would lie across his end). `EVENT` lines say
## in which picture of the film what begins.
func _film2() -> void:
	good = true
	# (`--react=`: how many seconds before a blow lands he starts to step out of it)
	react = float(M._arg("react")) if M._arg("react") != "" else 0.42
	h.loadout.front[0] = ["fire"]
	h.loadout.front[1] = ["power"]
	M.loot.derive()
	h.stats.erase("dodge")
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.world = spot(150, 190)
	h.practice = true
	for i in 60:
		B.state = "sleep"
		B.world = spot(-120, -60)
		await M.get_tree().process_frame
	_shot = 0
	print("EVENT %d begin" % _shot)
	W.monsters.wake(B)
	var n := 0
	var fell := 0
	var end := 0.0
	while end < 20.5:
		if not B.dead:
			hand2(1.0 / 30.0)
			# (at the first cut he only taps at him: the tree is to be seen to fall; at the next he strikes with all he has, and the blade binds)
			if F.act == "saw" and W.cut_down == 0:
				h.auto_whirl = false
		else:
			end += 1.0 / 30.0
			for d in M.loot._drops:
				if is_instance_valid(d["node"]):
					d["node"].modulate.a = 0.0
			# (he steps back a little and looks on)
			h.auto_attack = false
			h.auto_whirl = false
			var look: Vector2 = W.trees[W.KEPT]["at"] + Vector2(20, 210)
			var to: Vector2 = Iso.to_world(look) - h.world
			h.auto_dir = scr(to) if to.length() > 0.4 and end < 5.0 else Vector2.ZERO
			if to.length() <= 0.4:
				h.face = (B.world - h.world).normalized()
		await count()
		if W.cut_down != fell:
			fell = W.cut_down
			print("EVENT %d A TREE IS DOWN" % _shot)
		while n < F.made.size():
			print("EVENT %d %s life %.2f him %.2f" % [_shot, F.made[n][1], B.life / B.max_life, h.life / h.max_life])
			n += 1
		if n == F.made.size() and B.dead:
			n += 1
			print("EVENT %d DEAD" % _shot)
	print("EVENT %d over" % _shot)
	for q in F.log:
		print("EVENT struck by %s %.2f at %.1f" % [q[1], q[2], q[0]])



## (a picture of the film, counted whether it is kept or not)
func count() -> void:
	if M._arg("frames") != "":
		await frame()
		return
	await M.get_tree().process_frame
	_shot += 1


## HIS ENTRANCE by itself, a picture every so often (`--foremanintro=1`): the hero comes in on foot.
func _arrives() -> void:
	h.unhurt = true
	h.world = spot(330, 40)
	var n := 0
	var c0 := -1
	while n < 600:
		if B.cine == null and c0 < 0:
			h.auto_dir = scr(Iso.to_world(W.big["at"]) - h.world)
		else:
			if B.cine == null:
				h.auto_dir = Vector2.ZERO
			c0 = maxi(c0, 0)
		await frame()
		if c0 >= 0:
			if c0 % 12 == 0 and c0 < 380:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/a_%03d.png" % [dir, c0])
			c0 += 1
			if c0 > 380:
				return
		n += 1


## HIS ENTRANCE, AND ON INTO THE FIGHT (`--foremanintro=1`): the hero comes in on foot from the lower right; the whole scene; a quarter of a minute of the fight.
func _film_arrives() -> void:
	good = true
	react = 0.42
	h.loadout.front[0] = ["power"]
	h.loadout.front[1] = ["power"]
	M.loot.derive()
	h.practice = true
	h.world = spot(250, 200)
	for i in 60:
		await M.get_tree().process_frame
	_shot = 0
	print("EVENT 0 begin")
	var seen := false
	var after := 0.0
	while after < 17.0:
		if B.cine == null and not seen:
			h.auto_dir = scr(W.round_about(h.world, Iso.to_world(W.big["at"] + Vector2(-40, 0)), 0.26))
		elif B.cine != null:
			if not seen:
				print("EVENT %d scene" % _shot)
			seen = true
		else:
			if after == 0.0:
				h.auto_dir = Vector2.ZERO
				print("EVENT %d fight" % _shot)
			after += 1.0 / 30.0
			# (he draws him out into the open first)
			if after < 5.0 and h.world.distance_to(spot(-60, 20)) > 0.4:
				h.auto_dir = scr(W.round_about(h.world, spot(-60, 20), 0.26))
			elif M._arg("trace") != "" and after < 12.0:
				# (`--trace=1`: he only stands there: does the Foreman come out from behind his stump?)
				h.auto_dir = Vector2.ZERO
			else:
				hand2(1.0 / 30.0)
		await count()
		if after > 0.0 and _shot % 15 == 0 and M._arg("trace") != "":
			var q: Vector2 = Iso.to_screen(B.world.x, B.world.y) - W.mid()
			print("TRACE %d him (%d, %d) %s, the hero %.1f tiles off" % [_shot, q.x, q.y, F.act, B.world.distance_to(h.world)])
	print("EVENT %d over" % _shot)
