## THE WORM OF THE SALT FLAT FOUGHT (`--only=saltfight`, or `--only=boss --floor=25`; `--phone=1266x585 --touch=1`): salt_boss.gd against the
## level select's test hero of floor 20 (assets/loot/trials.json), LEVELS levels on, by one of two players:
##   good      walks out of what is told REACT seconds after it is told, by the shortest way that ends in nothing else told; runs across
##             the wake; makes for the salt when it is near and he is down; strikes at whatever of him stands in reach
##   careless  goes to him and strikes, and steps out of nothing
## `--cls=warrior` (or several, by commas), `--player=good`, `--secs=60` at most, `--deathless=1` (a hero who falls is whole again, counted).
## Prints SALTFIGHT lines: how long, what was done to whom and by what, the longest that nothing was coming.
## A film: `--frames=<dir>` keeps every frame as the phone shows it, the sound from `--write-movie`.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const Worm := preload("res://scripts/salt_worm.gd")
const REACT := 0.25
const PACE := 4.6
## (five levels more than floor 20's hero: 5 points a level into his first attribute; his gear is floor 20's)
const LEVELS := 5

var M
var h
var S
var W
var boss
var dir := ""
var film := ""
var n := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = M._arg("frames")
	var classes: PackedStringArray = (M._arg("cls") if M._arg("cls") != "" else "warrior").split(",")
	var players: PackedStringArray = (M._arg("player") if M._arg("player") != "" else "good").split(",")
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 60.0
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 11)
	for c in classes:
		for p in players:
			await _fight(c, p, secs)
	print("SALTFIGHT DONE")


func _fight(cls: String, player: String, secs: float) -> void:
	M.set_class(cls, true)
	var R: Dictionary = M.trial_run(cls, 20)
	R["level"] = int(R["level"]) + LEVELS
	var best := ""
	for k in R["attrs"]:
		if best == "" or float(R["attrs"][k]) > float(R["attrs"][best]):
			best = k
	R["attrs"] = (R["attrs"] as Dictionary).duplicate()
	R["attrs"][best] = float(R["attrs"][best]) + 5.0 * LEVELS
	Save.restore_run(M, R)
	M.loot.derive()
	await M.go_to("salt", "start")
	h = M.hero
	S = M.salt
	W = S.worm
	_seasoned()
	h.walked = 9999.0
	# (the touch screen's own stick, with no finger on it, would hold him still)
	if M._touch != null:
		M._touch.set_process(false)
	h.world = Vector2(62.0, 62.0)
	h.home = h.world
	h._place()
	M.loot.derive()
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "saltworm":
			boss = m
	if boss == null:
		print("SALTFIGHT WRONG: no worm on the flat")
		return
	print("SALTFIGHT %s, %s: the hero level %d, life %d, barrier %d, armour cut %.2f; his life %d, blows %d to %d" % [cls, player, int(R["level"]), h.max_life, h.max_barrier, h.armour_cut(), boss.max_life, boss.dmg_min, boss.dmg_max])
	var t := 0.0
	var quiet := 0.0
	var worst := 0.0
	var flasks := 0
	var falls := 0
	var up_t := 0.0
	var reach_t := 0.0
	var life0: float = boss.life
	var slow := 0.0
	var fell_t := 0.0
	print("SALTFIGHT FROM %d" % Engine.get_process_frames())
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0) if film == "" else slow
		var dt := 1.0 / 30.0
		t += dt
		# (felled on the salt he is the hero's: that quiet is the prize, and counted apart)
		var felled: bool = W.moves.any(func(q): return q["kind"] == "over" and q.get("salt") != null and not q.has("broke"))
		fell_t += dt if felled else 0.0
		if boss.h2._begun and S.tells.is_empty() and S.wake.is_empty() and not felled:
			quiet += dt
			worst = maxf(worst, quiet)
		else:
			quiet = 0.0
		if not W.body().is_empty():
			up_t += dt
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive or h.life <= 0.0:
			falls += 1
			print("SALTFIGHT   he fell at %.1f s" % t)
			break
		reach_t += dt if _play(player, t) else 0.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var by := {}
	var told := {}
	var aside: Array = []
	for q in boss.h2.log if is_instance_valid(boss) else []:
		if str(q[3]) != "":
			aside.append("%s %s" % [q[1], q[3]])
			continue
		by[q[1]] = int(by.get(q[1], 0)) + 1
		told[q[1]] = maxf(float(told.get(q[1], 0.0)), float(q[2]) / (h.max_life + h.max_barrier))
	print("SALTFIGHT   %s %s: %.1f s, %s; his life %d%% left (%.0f a second); up %.0f%% of it, in reach %.0f%%; moves %s; struck him %s (besides %s), the hardest %s of a whole hero; %d flasks; nothing coming at the longest %.2f s (besides %.1f s felled on the salt); the longest frame %.0f ms" % [
		cls, player, t, "HE IS DEAD" if boss.dead else ("the hero fell" if falls > 0 else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), (life0 - boss.life) / maxf(t, 0.1),
		100.0 * up_t / t, 100.0 * reach_t / t, " ".join(boss.h2.made.map(func(q): return str(q[1]))), by, aside, told, flasks, worst, fell_t, slow])
	if boss.dead or M._arg("after") != "":
		var u := 0.0
		while u < 9.0:
			await _frame()
			u += 1.0 / 30.0


## As a player that far on: his lessons done, his talent points spent (check_foreman.gd); no word waiting for a place.
func _seasoned() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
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


func _frame() -> void:
	await M.get_tree().process_frame
	if film != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [film, n], 0.94)
	n += 1


## One frame of the player's hands. True: he struck, with him in reach.
func _play(player: String, _t: float) -> bool:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	var good := player == "good"
	if good:
		# (on the salt, and he is about to come over: stay, and be gone only when he falls)
		if S.salt_at(p) != null:
			if not S.wake.is_empty() or W.moves.is_empty() or W.moves.any(func(q): return q["kind"] == "over" and q["t"] < Worm.BULGE + Worm.RISEN + Worm.PART * 0.6) and _safe(p, true):
				return false
		var way := _out(p)
		if way != Vector2.ZERO:
			_go(way)
			return false
	var up: bool = not W.body().is_empty()
	var melee: bool = h.cls in ["warrior", "brawler"]
	var reach := 1.2 if melee else 4.5
	var to: Vector2 = boss.world - p
	if up and to.length() < 14.0:
		h._turn(to.normalized())
		if to.length() > reach + boss.r:
			if not good or _safe(p + to.normalized() * 0.7):
				_go(to)
			return false
		h.auto_attack = true
		return true
	# (he is down: to the salt, if there is some near, and wait on it)
	if good:
		var best = null
		for s in S.salts:
			if s["k"] >= 1.0 and s["at"].distance_to(p) < 9.0 and (best == null or s["at"].distance_to(p) < best["at"].distance_to(p)):
				best = s
		if best != null and best["at"].distance_to(p) > 0.8 and _safe(p + (best["at"] - p).normalized() * 0.7):
			_go(best["at"] - p)
	return false


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized()


func _in(q: Dictionary, p: Vector2, more := 0.15) -> bool:
	var c: Vector2 = q["at"] if q["to"] == Vector2.INF else Geometry2D.get_closest_point_to_segment(p, q["at"], q["to"])
	return p.distance_to(c) < float(q["r"]) + more


func _seen() -> Array:
	return S.tells.filter(func(q): return q["t"] >= REACT and q["t"] < q["secs"])


## (`but_him`: his fall left out of it)
func _safe(p: Vector2, but_him := false) -> bool:
	return not _seen().any(func(q): return _in(q, p) and not (but_him and q["r"] > 2.5))


## The way out of what is told where he stands, or across the wake; ZERO, he is well where he is.
func _out(p: Vector2) -> Vector2:
	var seen := _seen()
	if seen.any(func(q): return _in(q, p)):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 24:
			var w := Vector2.from_angle(i * TAU / 24.0)
			for k in range(1, 20):
				var q := p + w * 0.25 * k
				if W.body().any(func(b): return b[0].distance_to(q) < b[1] + 0.2):
					break
				if not seen.any(func(s): return _in(s, q)):
					if 0.25 * k < best_d:
						best_d = 0.25 * k
						best = w
					break
		return best
	if not S.wake.is_empty():
		var d: Vector2 = p - S.wake["tip"]
		if d.length() < 5.0:
			var side: Vector2 = (S.wake["dir"] as Vector2).orthogonal()
			return side if side.dot(d) >= 0.0 else -side
	return Vector2.ZERO
