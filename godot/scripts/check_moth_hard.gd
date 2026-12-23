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
		for hand in ["middling", "never"]:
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
	P.reach = 2.0 if cls in ["warrior", "brawler"] else 4.0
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
		"flasks": flasks, "worst": snappedf(worst, 0.001), "by": by, "began": began}))
