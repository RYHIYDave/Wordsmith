## THE WORM OF THE SALT FLAT FOUGHT (`--only=saltfight`, or `--only=boss --floor=25`; `--phone=1266x585 --touch=1`): salt_boss.gd against the
## level select's test hero of floor 20 (assets/loot/trials.json), LEVELS levels on, by one of two players:
##   good      walks out of what is told REACT seconds after it is told, by the shortest way that ends in nothing else told; runs across
##             the wake; makes for the salt when it is near and he is down; strikes at whatever of him stands in reach
##   film      as good, and rolls out of the way of his beam
##   careless  goes to him and strikes, and steps out of nothing
## `--cls=warrior` (or several, by commas), `--player=good`, `--secs=60` at most, `--deathless=1` (a hero who falls is whole again, counted).
## Prints SALTFIGHT lines: how long, what was done to whom and by what, the longest that nothing was coming.
## `--walkin=1`: the hero walks in from the side (his entrance, `--saltintro=1`), and only then plays; `--stills=1.9,3.2`: a picture of the
## scene at each of those seconds of it (<shots>/scene_<n>.png), and no fight.
## A film: `--frames=<dir>` keeps every frame as the phone shows it, the sound from `--write-movie`.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const Ink := preload("res://scripts/salt_ink.gd")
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
var _ways: Array = []
var now := false
var _rolled := -9.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = M._arg("frames")
	var classes: PackedStringArray = (M._arg("cls") if M._arg("cls") != "" else "warrior").split(",")
	var players: PackedStringArray = (M._arg("player") if M._arg("player") != "" else "good").split(",")
	# (from the desert's door he is fought to his end, or the hero's: check_desert.gd)
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else (200.0 if M._arg("only") == "desert" else 60.0)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 11)
	for c in classes:
		for p in players:
			await _fight(c, p, secs)
			if M._arg("blows") != "":
				await _blows()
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
	h.world = Vector2(62.0, 62.0) if M._arg("walkin") == "" else Worm.off(Vector2(65, 65), -13.0 if M._arg("walkin") != "2" else 13.0, 1.0)
	h.home = h.world
	h._place()
	M.loot.derive()
	h.unhurt = false
	# (from the desert's door the whole way is asked after, to his end and home: a fall there only knocks the wind out of the hero)
	h.practice = M._arg("only") == "desert"
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "saltworm":
			boss = m
	if boss == null:
		print("SALTFIGHT WRONG: no worm on the flat")
		return
	print("SALTFIGHT %s: %s, %s: the hero level %d, life %d, barrier %d, armour cut %.2f; his life %d, blows %d to %d" % [boss.title, cls, player, int(R["level"]), h.max_life, h.max_barrier, h.armour_cut(), boss.max_life, boss.dmg_min, boss.dmg_max])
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
	var most := 0
	var ph := 1
	var slow_at := 0.0
	var young_hits := 0
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	# (`--ways=back,again,on`: how his beam turns, in this order; `--from=300 --till=420 --every=4`: those frames kept as pictures in <shots>)
	if M._arg("ways") != "":
		_ways = Array(M._arg("ways").split(","))
	print("SALTFIGHT FROM %d" % Engine.get_process_frames())
	if M._arg("walkin") != "":
		await _walk_in()
		if M._arg("stills") != "":
			return
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		var took := (Time.get_ticks_usec() - a) / 1000.0
		if film == "" and took > slow:
			slow = took
			slow_at = t
		most = maxi(most, Ink.held())
		# (`--now=2`: straight to his breath, in that phase of his; `--nowat=4`: only then, his name gone from the picture)
		if M._arg("now") != "" and boss.h2._begun and not now and t >= float(M._arg("nowat")):
			now = true
			boss.h2._later.clear()
			W.clear()
			S.untell()
			boss.h2.phase = int(M._arg("now"))
			boss.h2._drew = true
			boss.h2._ways = _ways.duplicate()
			boss.h2._breath()
		if not _ways.is_empty():
			boss.h2._ways = _ways.duplicate()
			if boss.h2.made.size() > 0 and str(boss.h2.made[-1][1]) == _ways[0]:
				_ways.pop_front()
				print("SALTFIGHT   he breathes, %s, at frame %d" % [boss.h2.made[-1][1], n])
		if boss.h2.phase != ph:
			ph = boss.h2.phase
			print("SALTFIGHT   phase %d at %.1f s; the hero's life %d; pictures of him held %.1f MB" % [ph, t, h.life, Ink.held() / 1e6])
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
	print("SALTFIGHT   %s %s: %.1f s, %s; his life %d%% left (%.0f a second); up %.0f%% of it, in reach %.0f%%; moves %s; struck him %s (besides %s), the hardest %s of a whole hero; %d flasks; nothing coming at the longest %.2f s (besides %.1f s felled on the salt); the longest frame %.0f ms at %.1f s; pictures of him held at the most %.1f MB" % [
		cls, player, t, "HE IS DEAD" if boss.dead else ("the hero fell" if falls > 0 else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), (life0 - boss.life) / maxf(t, 0.1),
		100.0 * up_t / t, 100.0 * reach_t / t, " ".join(boss.h2.made.map(func(q): return str(q[1]))), by, aside, told, flasks, worst, fell_t, slow, slow_at, most / 1e6])
	if boss.dead or M._arg("after") != "":
		var u := 0.0
		while u < 10.0:
			var a2 := Time.get_ticks_usec()
			await _frame()
			slow = maxf(slow if u > 0.0 else 0.0, (Time.get_ticks_usec() - a2) / 1000.0)
			u += 1.0 / 30.0
		print("SALTFIGHT   his death: the longest frame %.0f ms; pictures of him held %.1f MB; the horde left %d" % [slow, Ink.held() / 1e6, M._monsters.list.filter(func(q): return is_instance_valid(q) and not q.dead).size()])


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


const Cine := preload("res://scripts/boss_cine.gd")

func _walk_in() -> void:
	var u := 0.0
	var way := Vector2(1, 0) if M._arg("walkin") != "2" else Vector2(-1, 0)
	while u < 8.0 and not (Cine._on != null and is_instance_valid(Cine._on) and Cine._on.m == boss):
		h.auto_dir = way
		await _frame()
		u += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	print("SALTFIGHT met after %.1f s, %.1f tiles from him; the scene %s" % [u, h.world.distance_to(boss.world), Cine._on != null])
	var at: Array = Array(M._arg("stills").split(",", false)).map(func(q): return float(q))
	var n0 := 0
	var life: float = h.life
	var most := 0.0
	var sec := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var tex := 0.0
	while Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._out:
		await _frame()
		# (his pictures held, those read and not yet shown with them; and the textures the scene put on the card)
		var held := float(Ink.held())
		for k in Ink._coming:
			var im = Ink._coming[k]["img"]
			held += im.get_width() * im.get_height() if im != null else 0
		most = maxf(most, held)
		if int(Cine._on.t if is_instance_valid(Cine._on) else 0.0) != sec:
			sec += 1
			print("SALTFIGHT   %d s: %.1f MB of him, %.1f MB on the card" % [sec, held / 1e6, (Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) - tex0) / 1e6])
		tex = maxf(tex, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) - tex0)
		if n0 < at.size() and is_instance_valid(Cine._on) and Cine._on.t >= at[n0]:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/scene_%d.png" % [dir, n0])
			n0 += 1
		if at.size() > 0 and n0 >= at.size():
			return
	print("SALTFIGHT the scene over; the hero's life %d of %d; at most %.1f MB of his pictures held in it, %.1f MB more on the card than before it; its open hand let go of as it ended: %s" % [h.life, life, most / 1e6, tex / 1e6, not Ink._kept.has("worm_maw")])


func _frame() -> void:
	await M.get_tree().process_frame
	if film != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [film, n], 0.94)
	if M._arg("till") != "" and n >= int(M._arg("from")) and n <= int(M._arg("till")) and n % int(M._arg("every")) == 0:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/b_%04d.png" % [dir, n])
	n += 1


## One frame of the player's hands. True: he struck, with him in reach.
func _play(player: String, _t: float) -> bool:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	var good := player != "careless"
	if good:
		# (on the salt, and he is about to come over: stay, and be gone only when he falls)
		if S.salt_at(p) != null:
			if _seen().any(func(q): return q["r"] < 2.5 and _in(q, p) and q["to"] != Vector2.INF):
				pass
			elif not S.wake.is_empty() or W.moves.is_empty() or W.moves.any(func(q): return q["kind"] == "over" and q["t"] < Worm.BULGE + Worm.RISEN + Worm.PART * 0.6) and _safe(p, true):
				return false
		var way := _out(p)
		if way != Vector2.ZERO:
			if player == "film" and _t > _rolled + 1.6 and W.rays(0.35).any(func(q): return Geometry2D.get_closest_point_to_segment(p, q[0], q[1]).distance_to(p) < 1.3):
				_rolled = _t
				h.auto_lunge = p + way * 4.0
			_go(way)
			return false
	var up: bool = not W.body().is_empty()
	var melee: bool = h.cls in ["warrior", "brawler"]
	var reach := 1.2 if melee else 4.5
	var to: Vector2 = boss.world - p
	# (his young in reach, before him)
	var small = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.has_meta("young") and o.world.distance_to(p) < reach + 1.0 and (small == null or o.world.distance_to(p) < small.world.distance_to(p)):
			small = o
	if small != null and (not up or to.length() > reach + boss.r + 0.6):
		h._turn((small.world - p).normalized())
		h.auto_attack = true
		return false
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


## What he keeps out of: the places told; the beams, where they are and where they will be; open water.
func _seen() -> Array:
	var out: Array = S.tells.filter(func(q): return q["t"] >= REACT and q["t"] < q["secs"])
	for q in W.rays() + (W.rays(0.4) if not W.rays().is_empty() else []):
		out.append({"at": q[0], "to": q[1], "r": 1.0})
	# (and what still glows of where it was)
	for t in ([-0.25, -0.5, -0.75] if not W.rays().is_empty() else []):
		for q in W.rays(t):
			out.append({"at": q[0], "to": q[1], "r": 0.9})
	for b in S.broken:
		if S.open_of(b) > 0.3:
			out.append({"at": b["at"], "to": Vector2.INF, "r": S.open_of(b)})
	return out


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


## `--blows=1`, after a fight of no seconds: each blow of his in turn, brought down on the hero where he stands: whether it lands, and how hard.
func _blows() -> void:
	var F = boss.h2
	while not F._begun:
		await _frame()
	F._begun = false
	h.auto_dir = Vector2.ZERO
	var hold := func(secs: float, stand: Vector2) -> void:
		var u := 0.0
		while u < secs:
			F._later.clear()
			h.stats["dodge"] = 0.0
			h.stats["block_chance"] = 0.0
			h._invuln = 0.0
			if stand != Vector2.INF and F.log.is_empty():
				h.world = stand
			await _frame()
			u += 1.0 / 30.0
	await hold.call(5.0, Vector2.INF)
	for s in S.salts.duplicate():
		S.unsalt(s)
	for k in ["burst", "slab", "fall", "gate_up", "gate_in", "crush", "beam", "crack"]:
		var at := Vector2(65, 65)
		h.world = at
		W.clear()
		S.mend_all(0.1)
		await hold.call(0.6, at)
		h.life = h.max_life
		h.barrier = h.max_barrier
		F.log.clear()
		F._begun = k in ["beam", "crack"]
		F.phase = 1
		match k:
			"burst":
				W.burst(at)
			"slab":
				W.heave(W.off(at, 4.0, 0.0), at, 1.15)
			"fall":
				W.over(at, 1)
			"gate_up":
				W.gates(at, 1, -1)
			"gate_in", "crush":
				W.gates(W.off(at, 5.9 if k == "gate_in" else 2.95, 0.5 if k == "gate_in" else -0.6), 1, -1)
			"beam":
				W.breath(W.off(at, 0.0, -8.0), -30.0, 30.0, 0.4)
			"crack":
				S.keep = true
				S.heal(S.shatter(at, 6.4), 1.0)
		await hold.call(6.0 if k == "beam" else 4.6, at)
		var r: Array = F.log.filter(func(q): return q[1] == k)
		print("SALTFIGHT BLOW %s: %s" % [k, "NOT LANDED" if r.is_empty() else "struck %d time(s), %d harm, %.0f%% of a whole hero (life and barrier)" % [r.size(), r[0][2], 100.0 * float(r[0][2]) / (h.max_life + h.max_barrier)]])
		F._begun = false
	# (words that stun, freeze, throw or stagger do to him what they do to any boss: nothing; a chill slows him, burning burns him)
	S.keep = false
	W.clear()
	W.stand(Vector2(65, 60), 6.0)
	await hold.call(1.6, Vector2(65, 65))
	boss.stun_for(3.0, "", true)
	boss.freeze_now()
	boss.throw_from(h.world, 4.0)
	boss.stagger_from(h.world)
	var there: Vector2 = boss.world
	var free: bool = boss.stun_t <= 0.0 and boss.frozen_t <= 0.0 and boss.stagger_t <= 0.0 and boss.thrown.is_empty()
	boss.chill_by(0.4)
	var l0: float = boss.life
	boss.set_alight(200.0, 3.0)
	await hold.call(1.0, Vector2(65, 65))
	print("SALTFIGHT WORDS on him: stun, freeze, throw, stagger take no hold %s; chilled, his time runs at %.2f; burning took %d; he stands where he stood %s; the words he carries %s" % [free, S.pace, l0 - boss.life, boss.world.distance_to(there) < 0.01, boss.words])
