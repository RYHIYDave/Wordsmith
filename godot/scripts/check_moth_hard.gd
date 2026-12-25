## HOW HARD THE MOTH'S NEW FIGHT IS: `--only=mothanew --mothanew=1 --what=hard` (tools/moth_hard.sh: six heroes, two hands). The level select's hero of each
## class for floor 20 (check_boss_profile.gd), three flasks, played by check_moth_fight.gd's hand: `middling` sees four blows in seven, a third of a second
## after they begin; `never` only fights. A line a fight. `--cls=warrior,mage`, `--fights=1`, `--cap=260`.
extends "res://scripts/check_boss_profile.gd"


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "moth"
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	var fights := int(M._arg("fights")) if M._arg("fights") != "" else 1
	var cap := float(M._arg("cap")) if M._arg("cap") != "" else 260.0
	for cls in (M._arg("cls") if M._arg("cls") != "" else ",".join(all)).split(","):
		for hand in (["middling", "never"] if M._arg("hand") != "good" else ["good"]):
			if M._arg("hand") != "" and M._arg("hand") != hand:
				continue
			for n in fights:
				seed(7000 + 31 * all.find(cls) + 1000 * n + (5 if hand == "middling" else 0))
				await one(cls, hand, n, cap)
	print("MOTHHARD DONE")


func one(cls: String, hand: String, n: int, cap: float) -> void:
	await _trial(cls, 20)
	h = M.hero
	if M.sight != null:
		M.sight.see_all()
	# (the floor may still be being laid)
	while M.map == null or not M.map.land is Dictionary or not M.map.land.has("tower") or _boss_of() == null:
		await M.get_tree().process_frame
	h = M.hero
	var boss = _boss_of()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	await M._wait(0.2)
	_plain()
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.practice = true
	M.loot.potions = M.loot.POTIONS
	if M._touch != null:
		M._touch.on = false
	var T: Dictionary = M.map.land["tower"]["top"]
	var top := Vector2(float(T["cx"]), float(T["cy"]))
	boss.world = top + Vector2(-1.5, -1.5)
	h.world = top + Vector2(3.5, 2.5)
	h._place()
	boss.wake_up()
	var P = load("res://scripts/check_moth_fight.gd").new()
	P.M = M
	P.h = h
	P.boss = boss
	P.F = boss.h2
	P.top = top
	P.hand = hand
	if M._arg("sides") != "":
		await _sides(boss, boss.h2, top)
		return
	P.reach = 2.0 if cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"] else 4.0
	P.far = float(M._arg("far")) if M._arg("far") != "" else 0.0
	var whole: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var t := 0.0
	var flasks := 0
	var worst := 0.0
	var by := {}
	var fell := false
	var drank := false
	var was_life: float = h.life
	var acts := [0.0, 0.0, 0.0, 0.0]
	var began := {}
	var was := ""
	var spent := 0
	# (per move: how often begun, in how many of those something of it landed; and where her life went)
	var used := {}
	var hit := {}
	var open_now := {}
	var last_got := {}
	var lost := {}
	var secs := {}
	var her: float = boss.life
	var gap := 0.0
	var gap_n := 0
	var machine := [0, 0, 0]
	# (the Tinkerer's vials: come down on her, beside her, and while she cannot be hurt; how far beside)
	var vials := [0, 0, 0]
	var beside := 0.0
	var frames := 0
	while t < cap and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		if boss.waits:
			continue
		t += dt
		frames += 1
		acts[P.F.stage] += dt
		if P.F.move != was:
			was = P.F.move
			began[was] = int(began.get(was, 0)) + 1
			var mv: String = {"gstab": "stab", "cling": "clap", "coil": "tongue", "burstout": "out"}.get(was, was)
			if mv in ["stab", "pass", "legs", "clap", "rush", "tumble", "tongue", "out", "swarm", "eyes"]:
				used[mv] = int(used.get(mv, 0)) + 1
				open_now[mv] = true
			if was == "reel" and open_now.get("tongue", false) or was == "dive" and open_now.get("eyes", false):
				var held: String = "tongue" if was == "reel" else "eyes"
				hit[held] = int(hit.get(held, 0)) + 1
				open_now[held] = false
		for k in P.F.landed:
			var of: String = "?"
			for name in P.F.HITS:
				if is_equal_approx(P.F.HITS[name], k):
					of = {"river": "swarm", "fire": "tumble", "bite": "bite", "dive": "dive"}.get(name, name)
			last_got[of] = int(last_got.get(of, 0)) + 1
			if open_now.get(of, false):
				open_now[of] = false
				hit[of] = int(hit.get(of, 0)) + 1
		P.F.landed.clear()
		if is_instance_valid(boss) and h.kit != null and "vials" in h.kit:
			for v in h.kit.vials:
				if v.get("little", false) or v.has("seen") or float(v["t"]) + dt < float(v["flight"]):
					continue
				v["seen"] = true
				var rad: float = float(h.kit._def(0)["radius"]) * float(h.loadout.r(0)["size"]) + boss.r
				var wide: float = boss.world.distance_to(Vector2(v["x1"], v["y1"]))
				if P.F.gone() or P.F.invulnerable(boss):
					vials[2] += 1
				elif wide <= rad:
					vials[0] += 1
				else:
					vials[1] += 1
					beside += wide - rad
		if is_instance_valid(boss):
			var g: String = "gone" if P.F.gone() else ("shut" if P.F.invulnerable(boss) else "open")
			secs[g] = snappedf(float(secs.get(g, 0.0)) + dt, 0.001)
			secs[was] = snappedf(float(secs.get(was, 0.0)) + dt, 0.001)
			lost[was] = snappedf(float(lost.get(was, 0.0)) + 100.0 * (her - boss.life) / boss.max_life, 0.01)
			her = boss.life
			if g == "open":
				gap += h.world.distance_to(P.F.pos)
				gap_n += 1
				if h.kit != null and "golems" in h.kit and not h.kit.golems.is_empty():
					var gm: Dictionary = h.kit.golems[0]
					var at := Vector2(gm["x"], gm["y"])
					machine[0] += 1
					if M._monsters.friend_sees(at, boss):
						machine[1] += 1
					if boss.world.distance_to(h.world) <= float(h.kit.GT["leash"]):
						machine[2] += 1
		var now: float = h.life + h.barrier
		if now < last - 1.0:
			worst = maxf(worst, (last - now) / whole)
			by[was] = snappedf(float(by.get(was, 0.0)) + (last - now) / whole, 0.01)
		last = now
		# (fallen: in practice he is up again, whole, from nearly nothing)
		if not h.alive or h.life >= h.max_life - 0.5 and was_life < h.max_life * 0.5 and not drank:
			fell = true
			break
		drank = false
		was_life = h.life
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
			drank = true
		P._play(dt)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	print("MOTHHARD " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": boss.dead if is_instance_valid(boss) else true, "fell": fell, "t": roundi(t), "acts": acts.slice(1).map(func(a): return roundi(a)), "left": roundi(100.0 * boss.life / boss.max_life) if is_instance_valid(boss) else 0,
		"flasks": flasks, "worst": snappedf(worst, 0.001), "used": used, "hit": hit, "landed": last_got, "secs": secs, "lost": lost, "gap": snappedf(gap / maxi(1, gap_n), 0.1), "machine": machine, "uses": h.uses, "vials": vials, "beside": snappedf(beside / maxi(1, vials[1]), 0.1), "by": by, "began": began}))


# --- LEFT AND RIGHT (`--sides=1 --cls=warrior --hand=never`): six legs, the tongue, the clap: where each is drawn is where it counts, on both sides ---

## Whether anything of hers lands on him who stands still at `at` from `when` on, in a move begun afresh; and `each`, called every picture.
func _tried(boss, F, top: Vector2, move: String, more: Dictionary, stands: Vector2, when: float, at: Callable, long: float, each: Callable) -> bool:
	F.stage = 1 if move != "coil" else 2
	F.lamp_t = 99.0
	F.pos = more.get("pos", top + Vector2(-2.0, -2.0))
	F.vel = Vector2.ZERO
	F.up = 0.0
	F.trail = []
	F.fx.fires.clear()
	h.world = stands
	h._place()
	boss.face = (stands - F.pos).normalized()
	if F.stage == 2:
		F._plant(boss)
	F.go(boss, "hover")
	F.rest = 9.0
	for i in 12:
		h.world = stands
		await M.get_tree().process_frame
	F.pos = more.get("pos", top + Vector2(-2.0, -2.0))
	var K: Dictionary = more.duplicate()
	K.erase("pos")
	F.landed.clear()
	F.go(boss, move, K)
	var spot := stands
	var got := false
	while F.move == move and F.t < long:
		if F.t >= when and at.is_valid():
			spot = at.call()
			at = Callable()
		h.world = spot
		h.life = h.max_life
		h.barrier = h.max_barrier
		h.auto_dir = Vector2.ZERO
		h._invuln = 0.0
		h.stats["dodge"] = 0.0
		await M.get_tree().process_frame
		each.call()
		if not F.landed.is_empty():
			got = true
	if F.move == "reel":
		got = true
		F.tongue = []
		h.root_t = 0.0
	return got


func _sides(boss, F, top: Vector2) -> void:
	var none := func(): pass
	F.stabs = 0
	h.unhurt = false
	while boss.waits or F.fx == null:
		await M.get_tree().process_frame
	await M._wait(1.0)
	# THE CLAP: he stands `ahead` tiles before her and `aside` off her middle, to her left and to her right
	var wrong := 0
	var her: Vector2 = top + Vector2.from_angle(-PI * 0.75) * (F.top_r - 0.35)
	var f: Vector2 = (top - her).normalized()
	var n := Vector2(-f.y, f.x)
	var ext := [0.0, 0.0]
	var grab := func():
		if F.move == "cling" and F.t > 0.95 and F.t < 1.22:
			var rig = boss.get_meta("moth_rig")
			for q in F.low_points(boss, rig, true).values():
				var x: float = (q - F.pos).dot(n)
				ext[0] = minf(ext[0], x)
				ext[1] = maxf(ext[1], x)
	# (how far apart her two wings' low edges are as they are shut, by how far before her)
	var near := {}
	var gapped := func():
		if F.move == "cling" and F.t > 1.16 and F.t < 1.30:
			var rig = boss.get_meta("moth_rig")
			for q in F.low_points(boss, rig, true).values():
				var y := floori((q - F.pos).dot(f))
				var x: float = (q - F.pos).dot(n)
				var e: Array = near.get(y, [-9.0, 9.0])
				near[y] = [maxf(e[0], x) if x < 0.0 else e[0], minf(e[1], x) if x >= 0.0 else e[1]]
	await _tried(boss, F, top, "cling", {"pos": her, "at": her}, top, 9.0, Callable(), 2.3, gapped)
	var ys := near.keys()
	ys.sort()
	print("MOTHSIDES clap: the innermost low of her, left and right, by tiles before her: %s" % ", ".join(ys.map(func(y): return "%d: %.1f %.1f" % [y, near[y][0], near[y][1]])))
	for ahead in [0.8, 1.4, 2.0, 3.5, 5.0, 6.5, 8.0]:
		var row := ""
		for aside in [0.0, 0.8, 2.0, 3.2, 4.4]:
			var L: bool = await _tried(boss, F, top, "cling", {"pos": her, "at": her}, top, 0.62, func(): return her + f * ahead - n * aside, 2.3, grab)
			var R: bool = await _tried(boss, F, top, "cling", {"pos": her, "at": her}, top, 0.62, func(): return her + f * ahead + n * aside, 2.3, grab)
			row += "  %s%s" % ["x" if L else ".", "x" if R else "."]
			if L != R:
				wrong += 1
		print("MOTHSIDES clap, %.1f tiles before her, 0 0.8 2.0 3.2 4.4 aside, left and right:%s" % [ahead, row])
	print("MOTHSIDES his chance to dodge a blow in these: %.2f" % h.dodge_chance())
	print("MOTHSIDES clap: %d of 35 places unlike left and right; what is low of her as they shut reaches %.1f left, %.1f right" % [wrong, -ext[0], ext[1]])
	# SIX LEGS: he stands where each leg is at home; how far the drawn foot is from the place that counts, as it comes down
	for leg in 6:
		var s := -1.0 if leg < 3 else 1.0
		var home: Vector2 = [Vector2(4.2, 1.2), Vector2(1.0, 3.2), Vector2(-2.2, 2.6)][leg % 3]
		var off := [99.0]
		var foot := func():
			if F.move == "stab" and F.t >= 0.55 and F.t < 0.66 and F.K.has("to"):
				var rig = boss.get_meta("moth_rig")
				var B: Transform3D = rig.bone(F.Rig.B_LEG + leg * 3 + 2)
				var tip: Vector3 = B * Vector3(50.0, 0, 0)
				off[0] = minf(off[0], (rig.get_meta("at") + Vector2(tip.x, tip.z) * F.grow / F.TILE).distance_to(F.K["to"]))
		var at0 := top + Vector2(-1.0, -1.0)
		var g := Vector2(1, 0)
		var spot: Vector2 = at0 + g * home.x + Vector2(-g.y, g.x) * home.y * s
		var got: bool = await _tried(boss, F, top, "stab", {"pos": at0, "leg": leg}, spot, 9.0, Callable(), 0.95, foot)
		print("MOTHSIDES leg %d (%s): it lands on him: %s; its drawn foot %.2f tiles from the place that counts" % [leg, "left" if s < 0.0 else "right", got, off[0]])
	# THE TONGUE: round him the one way and the other; he stands at a place in its curl
	wrong = 0
	for ahead in [-2.2, -1.2, 0.0, 1.0]:
		var row := ""
		for aside in [-2.4, -1.35, 0.0, 1.35, 2.4]:
			var both := []
			for s in [-1.0, 1.0]:
				both.append(await _tried(boss, F, top, "coil", {"s": s}, top + Vector2(1.0, 1.0), 0.45, func():
					var c: Vector2 = F.K["c"]
					var d: Vector2 = (c - F._mouth(boss)[0]).normalized()
					return c + d * ahead + Vector2(-d.y, d.x) * s * aside, 1.4, none))
			row += "  %s%s" % ["x" if both[0] else ".", "x" if both[1] else "."]
			if both[0] != both[1]:
				wrong += 1
		print("MOTHSIDES tongue, %.1f beyond him, -2.4 -1.35 0 1.35 2.4 toward the side it goes round, left and right about:%s" % [ahead, row])
	print("MOTHSIDES tongue: %d of 20 places unlike the one way about and the other" % wrong)
