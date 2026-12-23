## THE CHAINED ONE PAINTED ANEW, IN THE RUNNING GAME (`--only=chainedanew --chainedanew=1 --bossintros=0 --shots=<dir> --phone=1266x585 --touch=1`): floor 3, his hall.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, as free as it says, the hero before him; then his death (`--pose=<name>` one of them)
##   `--what=look`   him and the hero side by side, standing and walking, in each of his three states (with `--chainedanew=0` for today's)
##   `--what=shadows` him in his hall (with `--prisonanew=1` in the solid one) in each state, in the throw, the hook, the whirl, burning, chilled, poisoned, and lying dead: his
##                   shadow has his shape, and no colour lies on a box round him
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`, `--ahead=8` (the hero's gear of floor 8), `--wait=24` (pictures he stands off before he goes in), `--opens=ball,hook` (his first moves), `--entrance=1 --bossintros=1` (his entrance before it). Prints CHAINFIGHT lines. For a film: --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const CO := preload("res://scripts/chained.gd")
const Anew := preload("res://scripts/chained_anew.gd")
const Talents := preload("res://scripts/talents.gd")

## [name, act, how free, seconds of its own clock, where the hero stands from him (tiles)]
const POSES := [
	["lash", 0, 0, [0.70, 0.80, 0.88, 1.60, 1.74, 2.72, 2.95, 3.1], Vector2(3.0, -0.4)], ["lash2", 0, 2, [0.88, 2.72, 2.95], Vector2(3.0, 0.6)],
	["whirl", 1, 0, [0.9, 1.35, 1.6, 2.62, 2.83, 2.95], Vector2(2.6, 0.6)], ["whirl2", 1, 2, [1.4, 2.83], Vector2(2.6, 0.6)],
	["hook", 2, 0, [1.45, 1.70, 1.82, 2.1, 2.4, 2.95, 3.08, 3.2], Vector2(5.0, -0.6)], ["hook2", 2, 2, [2.95, 3.08], Vector2(4.4, 0.6)],
	["ball", 3, 1, [0.62, 1.12, 1.85, 2.4, 2.5, 2.62, 3.1, 3.4], Vector2(4.5, 0.3)],
	["breakL", 4, 0, [1.0, 1.38, 1.52, 1.72, 2.2], Vector2(3.4, 0.8)], ["breakBall", 5, 1, [1.0, 1.38, 1.52, 1.8, 2.6], Vector2(3.4, 0.8)],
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
	M.set_class("warrior", true)
	var him: Dictionary = M.trial_run("warrior", 3)
	# (`--ahead=<floor>`: the hero as he would be come that far, so that the fight can go to its end)
	if M._arg("ahead") != "":
		var far: Dictionary = M.trial_run("warrior", int(M._arg("ahead")))
		for k in ["level", "attrs", "gear"]:
			him[k] = far[k]
	Save.restore_run(M, him)
	M.loot.derive()
	M.go_to("floor3", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null or not (boss.h2 is CO):
		print("CHAINEDANEW WRONG: no boss")
		return
	if M._touch != null and what != "fight":
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		"shadows":
			await _shadows()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
	# (where on the screen he stands, for the sheet)
	if is_instance_valid(boss):
		var at: Vector2 = boss.get_global_transform_with_canvas().origin
		var f := FileAccess.open("%s/%s.txt" % [dir, name], FileAccess.WRITE)
		f.store_string("%d %d" % [at.x, at.y])


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	h.walked = 9999.0


func _calm() -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _still() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 3.4, boss.world)
	var t := 0.0
	while boss.waits and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	if boss.state == "sleep":
		boss.state = "chase"
	_taught()
	# (on the bare floor of his pit, off the great grate)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + Vector2(5.5, -2.5))
	h.world = boss.world + Vector2(1.9, 0.5)
	h._place()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	await _wait_calm(3.0)


## As free as `k`, at once.
func _free(k: int) -> void:
	if int(boss.h2.form) == k:
		return
	boss.h2.form = k
	boss.life = boss.max_life * [1.0, 0.6, 0.3][k]
	boss.h2._become(boss, "chained" if k == 0 else "chained%d" % k)
	boss._set_list("idle", true)


func _look() -> void:
	await _still()
	var home: Vector2 = boss.world
	for f in 3:
		_free(f)
		for k in 3:
			boss.world = home
			h.world = home + [Vector2(2.0, 0.2), Vector2(1.45, 1.45), Vector2(0.2, 2.0)][k]
			h._place()
			await _wait_calm(0.8)
			await _snap("look%d%d" % [f, k])
	print("CHAINEDANEW LOOK done")


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and not q[0] in M._arg("pose").split(","):
			continue
		boss.world = home
		_free(int(q[2]))
		h.held = 0.0
		h.world = home + q[4]
		h._place()
		h.life = h.max_life
		await _wait_calm(1.0)
		boss.world = home
		# (no line of his over the picture)
		boss.h2._last_call = boss.h2._clock
		boss.h2._start(boss, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[3].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[3][i]):
				await _snap("%s_%d" % [q[0], i])
				if h.has_node("CoView"):
					var v = h.get_node("CoView")
					print("CHAINEDANEW   the camera at %.2f s: %.2f of the way, its size %.3f, the ball he holds up %d px from the top (his name and its bar end at 40)" % [float(boss.h2.act["t"]) if boss.h2.act != null else -1.0, v.k, h._cam.zoom.x, v.top])
				i += 1
		while boss.h2.act != null:
			await M.get_tree().process_frame
		_calm()
		print("CHAINEDANEW %s: %d of %d pictured, he is %s now" % [q[0], i, q[3].size(), boss.art.name])
		await _wait_calm(1.4)
	if M._arg("pose") != "" and not "die" in M._arg("pose").split(","):
		return
	boss.world = home
	_free(2)
	h.world = home + Vector2(0.6, 3.4)
	boss.face = Vector2(1, 0.15).normalized()
	h._place()
	await _wait_calm(1.0)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.4, 0.8, 1.1, 1.42, 1.75, 1.9, 2.3, 2.7, 4.0]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("CHAINEDANEW POSES done")


# --- his shadow, and the colours laid on him ---

## The spot of his hall with the most light on it and round it, where there is a solid place to ask (its floor's own light).
func _lit_spot(near: Vector2) -> Vector2:
	var P = M.get("prison_anew")
	if P == null or not P.has_method("at_floor"):
		return near
	var best := near
	var most := -1.0
	for r in M.map.rooms:
		if r["kind"] != "boss":
			continue
		for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
			for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
				var w := Vector2(x + 0.5, y + 0.5)
				var k := 0.0
				# (floor 3's: two tiles or three from a basket on a wall, whose light throws his shadow; not on a grate)
				if P.get("_lamps") != null:
					if P.grate_at(w) >= 0 or P.at_floor(w).r <= 0.5:
						continue
					for l in P._lamps:
						var d2: float = l[0].distance_to(w)
						if float(l[2]) >= 1.0 and d2 < 3.2:
							k = maxf(k, 60.0 - 10.0 * absf(d2 - 2.6))
				for a in 12:
					for d in [0.0, 1.2, 2.4, 3.6]:
						var q: Vector2 = w + Vector2.from_angle(a * TAU / 12.0) * float(d)
						k += (P.at_floor(q).r if M.map.fits(q.x, q.y, 0.5) else -1.0)
				if k > most:
					most = k
					best = w
	print("CHAINEDANEW the lightest spot %s: %.2f of the light" % [best, most / 48.0])
	return best


func _shadows() -> void:
	await _still()
	var home: Vector2 = _lit_spot(boss.world)
	boss.world = home
	for f in 3:
		_free(f)
		h.world = home + Vector2(3.2, 0.6)
		h._place()
		boss.world = home
		await _wait_calm(1.0)
		await _snap("s_stand%d" % f)
		# (and seen from his other side)
		h.world = home + Vector2(-3.0, 0.8)
		h._place()
		boss.world = home
		await _wait_calm(1.0)
		await _snap("s_other%d" % f)
	for q in [["whirl", 1, 0, [1.35, 2.62]], ["hook", 2, 0, [1.7, 2.95]], ["ball", 3, 1, [1.12, 1.95, 2.42]], ["lash", 0, 2, [2.72, 2.95]]]:
		boss.world = home
		_free(int(q[2]))
		h.held = 0.0
		h.life = h.max_life
		h.world = home + (Vector2(4.6, 0.3) if q[0] != "lash" else Vector2(3.0, 0.4))
		h._place()
		await _wait_calm(1.0)
		boss.h2._last_call = boss.h2._clock
		boss.h2._start(boss, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[3].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[3][i]):
				await _snap("s_%s%d" % [q[0], i])
				i += 1
		while boss.h2.act != null:
			await M.get_tree().process_frame
		await _wait_calm(1.0)
	# (on a grate, lit from beneath, his shadow up the wall)
	var P2 = M.get("prison_anew")
	if P2 != null and P2.get("_grates") != null and not P2._grates.is_empty():
		for g in P2._grates:
			var on: Vector2 = (g[0] as Rect2).get_center()
			if on.distance_to(home) < 14.0:
				_free(2)
				boss.world = on
				h.world = on + Vector2(2.2, 2.2)
				h._place()
				await _wait_calm(1.0)
				await _snap("s_grate")
				break
	_free(1)
	h.world = home + Vector2(3.2, 0.6)
	h._place()
	boss.world = home
	for k in ["burning", "poisoned", "chilled"]:
		boss.life = boss.max_life * 0.6
		boss.burn_t = 5.0 if k == "burning" else 0.0
		boss.burn_dps = 0.1
		boss.poison_t = 5.0 if k == "poisoned" else 0.0
		boss.poison_dps = 0.1
		boss.poison_n = 3 if k == "poisoned" else 0
		boss.chill_t = 5.0 if k == "chilled" else 0.0
		boss.chill = 0.5 if k == "chilled" else 0.0
		await _wait_calm(0.8)
		await _snap("s_" + k)
	boss.burn_t = 0.0
	boss.chill_t = 0.0
	_free(2)
	h.world = home + Vector2(0.6, 3.4)
	h._place()
	await _wait_calm(0.8)
	M._speech = null
	boss.hurt(1e9)
	await M._wait(1.0)
	await _snap("s_dying")
	await M._wait(2.0)
	await _snap("s_dead")
	print("CHAINEDANEW SHADOWS done, on %s" % M.look.place if M.get("look") != null else "CHAINEDANEW SHADOWS done")


# --- a real fight -------------------------------------------------------------------------------------------------------------------------------------------

func _fight() -> void:
	h.unhurt = true
	# (`--entrance=1` with `--bossintros=1`: the hero set down outside his gate, to walk in on his own feet and meet his entrance first)
	var way_in := {}
	guide = preload("res://scripts/check_boss_intro.gd").new()
	guide.M = M
	guide.h = h
	if M._arg("entrance") == "1":
		guide._fire_out()
		# (where his hall is painted anew the dying of its fire is a scene of its own, and holds the hero: over before he is set down)
		if M._arg("prisonanew") == "1":
			await M._wait(9.0)
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.boss:
				M._monsters.take_off(o)
		if M.sight != null:
			M.sight.see_all()
		way_in = guide._way_in(boss)
		h.world = way_in["from"]
	else:
		h.world = M._spot_near(boss.world, 6.0, boss.world)
	h._place()
	_taught()
	# (as a player that far on: his talent points spent)
	for g in 40:
		var free := ""
		for tl in Talents.tree(h.cls)["talents"]:
			if free == "" and Talents.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				free = tl["id"]
		if free == "" or Talents.spent(h.cls, h.talents) >= Talents.points(M.loot.talent_level()):
			break
		h.talents.append(free)
	h.talents_changed()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	M._monsters.used = {}
	# (`--film=1`: every picture of it kept as the phone shows it, <shots>/film/f<frame>.png)
	if M._arg("film") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/film")
		RenderingServer.frame_post_draw.connect(func():
			M.get_viewport().get_texture().get_image().save_png("%s/film/f%06d.png" % [dir, Engine.get_frames_drawn()]))
	if not way_in.is_empty():
		if M.sight != null:
			M.sight.see_all()
		await M._wait(0.9)
		var tries := 0
		while not await guide._walk(way_in["to"], 12.0, func() -> bool: return guide._begun(way_in)) and tries < 6:
			tries += 1
		var w := 0.0
		while (boss.waits or boss.state == "sleep") and w < 20.0:
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
		print("CHAINFIGHT MET %d: his entrance over, %.1f s after the gate fell; %.1f tiles between them" % [Engine.get_frames_drawn(), w, h.world.distance_to(boss.world)])
	# (`--opens=ball,hook`: his first moves, the hero standing off for them; the others his own to choose from then on)
	opens = Array(M._arg("opens").split(",", false))
	print("CHAINFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var held := 0
	var said := 0
	var late0: int = preload("res://scripts/baked_figure.gd").at_once
	var late_was := late0
	var seen := {}
	var last_life: float = h.life
	while t < secs and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not opens.is_empty() and not boss.waits:
			if M._monsters.used.has(opens[0]):
				if boss.h2.act == null or opens.size() > 1:
					opens.pop_front()
			elif t > 18.0:
				opens.clear()
			for k in boss.h2.cds.size():
				if not opens.is_empty():
					boss.h2.cds[k] = 0.0 if CO.ACTS[k]["id"] == opens[0] else 2.0
		var now := 0
		var figs := [boss.art]
		if boss.h2._next != null:
			figs.append(boss.h2._next)
		for a in figs:
			for s in a.sheets:
				if s != null:
					now += s.get_width() * s.get_height() * (1 if Anew.is_his(a.name) else 4)
		if now > held and now > 20_000_000:
			var what := []
			for a in figs:
				for i in a.sheets.size():
					if a.sheets[i] != null:
						what.append("%s-%d %.1f" % [str(a.name).right(1), i, a.sheets[i].get_width() * a.sheets[i].get_height() / 1e6])
			print("CHAINFIGHT   %.1f s, he %s: %.1f MB held: %s" % [t, boss._list, now / 1e6, what])
		held = maxi(held, now)
		var late1: int = preload("res://scripts/baked_figure.gd").at_once
		if late1 != late_was:
			late_was = late1
			print("CHAINFIGHT   %.1f s: a sheet waited for, he %s, %s" % [t, boss._list, boss.art.name])
		if not seen.has(boss.art.name):
			seen[boss.art.name] = snappedf(t, 0.1)
		if boss._sprite.texture == null:
			print("CHAINFIGHT WRONG: no picture of him at %.1f s" % t)
		if h.life < last_life - 1.0:
			print("CHAINFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("CHAINFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("CHAINFIGHT   he fell at %.1f s" % t)
			break
		_steer = Vector2.ZERO
		_play()
		guide._stick(_steer)
	guide._stick(Vector2.ZERO)
	h.auto_attack = false
	print("CHAINFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; each of his three first seen at %s; the most of his pictures held %.1f MB; sheets waited for %d" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, seen, held / 1e6, preload("res://scripts/baked_figure.gd").at_once - late0])
	var u := 0.0
	# (`--holddrops=1`: what he leaves held back three seconds more, so that nothing lies over him; the hero steps back from him)
	if boss.dead and M._arg("holddrops") == "1":
		for d in M.loot._drops:
			d["held"] = true
			d["age"] = float(d["age"]) - 3.2
			d["node"].visible = false
	while u < (6.6 if M._arg("holddrops") == "1" else 4.6):
		if M._arg("holddrops") == "1":
			_steer = Vector2.ZERO
			if is_instance_valid(boss) and h.world.distance_to(boss.world) < 3.2 and u < 1.6:
				_go(_away(h.world))
			guide._stick(_steer)
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
	await _snap("after")


func _go(way: Vector2) -> void:
	_steer = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## (his thumb on the stick, as a player's: the touch screen has the last word on where he walks: check_boss_intro.gd _stick)
var guide
var _steer := Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what he is doing.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		var at := Vector2(q.get("x", 0.0), q.get("y", 0.0))
		if q["kind"] == "mark" and p.distance_to(at) < float(q.get("r", 1.0)) + 0.35:
			return true
		if q["kind"] == "co_crack" and float(q["t"]) < 0.2 and float(q["t"]) > -soon * 1.6:
			var d := p - at
			if d.dot(q["way"]) > 0.0 and d.dot(q["way"]) < 6.8 and absf(d.cross(q["way"])) < 1.15:
				return true
	if boss.h2.act != null:
		var a: Dictionary = boss.h2.act
		var id: String = CO.ACTS[int(a["i"])]["id"]
		var t: float = a["t"]
		if id == "whirl" and t > 0.5 and t < 2.3 and p.distance_to(boss.world) < 4.0:
			return true
		# (the hook, seen coming: out of its line)
		if id == "hook" and t > 0.9 and t < 1.95:
			var hk := CO.from_figure(boss.world, boss.face, a["hand"], p)
			if hk.x > 1.2 and absf(hk.y) < 1.3:
				return true
		if id == "lash":
			for H in [CO.LASH_HITS[0], CO.LASH_HITS[1]]:
				if t < H + 0.05 and t > H - soon * 1.45:
					var r := CO.from_figure(boss.world, boss.face, a["hand"], p)
					if r.x > -0.4 and r.x < 4.5 and absf(r.y) < 1.2:
						return true
	return false


## THE HERO PLAYED AS ONE WHO KNOWS HIM: he stands off at five tiles while the ball and the hook fly, steps out of what is marked, and runs in at him when he has
## thrown them and hauls them home, or stands between two moves; out again as his chains begin to go round.
func _play() -> void:
	h.auto_attack = false
	var p: Vector2 = h.world
	var to: Vector2 = boss.world - p
	var far := to.length()
	var act = boss.h2.act
	var id: String = CO.ACTS[int(act["i"])]["id"] if act != null else ""
	var at: float = float(act["t"]) if act != null else 0.0
	h._turn(to.normalized())
	_idle = _idle + 1 if act == null else 0
	# (his chances: once what was thrown has landed, the wheel has come down, the great blow is spent, or he only stands there; he goes in then and stays for a few blows)
	var chance := false
	match id:
		"ball":
			chance = at > CO.BALL_LAND + 0.1
		"hook":
			chance = at > 1.95
		"lash":
			chance = at > CO.LASH_HITS[2] + 0.12
		"whirl":
			chance = at > CO.WHIRL_HIT + 0.15
		"":
			chance = _idle > int(M._arg("wait") if M._arg("wait") != "" else "24")
	if chance and _took != str(id, M._monsters.used):
		_took = str(id, M._monsters.used)
		_press = int(M._arg("press") if M._arg("press") != "" else "80")
	if not opens.is_empty() or id.begins_with("break"):
		_press = 0
	# (out of what will strike where he stands)
	if _hot(p, 0.5):
		var out := _way_out(p)
		if out != Vector2.ZERO:
			_go(out)
			return
	var go_in: bool = _press > 0 and h.held <= 0.0
	_press = maxi(0, _press - 1)
	if M._arg("trace") == "1" and Engine.get_process_frames() % 6 == 0:
		print("TRACE %s %.2f far %.1f press %d in %s held %.2f away %s pace %.1f" % [id, at, far, _press, go_in, h.held, _was_way, boss.speed])
	if go_in:
		if far > 1.45:
			_go(to)
		else:
			h.auto_attack = true
	elif far < 5.0:
		_go(_away(p))


var _idle := 0
var _press := 0
var _took := ""
## The first moves still asked of him.
var opens: Array = []


func _way_out(p: Vector2) -> Vector2:
	var best := Vector2.ZERO
	var best_d := INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		for k in range(1, 14):
			var q := p + w * 0.3 * k
			if not h._clear(q.x, q.y):
				break
			if not _hot(q, 0.6):
				# (of two as near, the one farther from him)
				var d := 0.3 * k - 0.12 * q.distance_to(boss.world)
				if d < best_d:
					best_d = d
					best = w
				break
	return best


## The way with the most open floor away from him; one that has not moved him for a sixth of a second is left for another.
func _away(p: Vector2) -> Vector2:
	if p.distance_to(_was_at) > 0.12:
		_was_at = p
		_stood = 0
	else:
		_stood += 1
		if _stood > 5 and _was_way != Vector2.ZERO:
			_shut.append(_was_way)
			_was_way = Vector2.ZERO
			_stood = 0
	if _shut.size() > 12 or p.distance_to(_shut_at) > 1.0:
		_shut.clear()
		_shut_at = p
	var best := Vector2.ZERO
	var most := -INF
	for i in 24:
		var w := Vector2.from_angle(i * TAU / 24.0)
		if _shut.any(func(o): return o.dot(w) > 0.98):
			continue
		var q := p
		for k in range(1, 25):
			var q3 := p + w * 0.25 * k
			if not h._clear(q3.x, q3.y) or (q3.distance_to(boss.world) < 1.3 and q3.distance_to(boss.world) < p.distance_to(boss.world)):
				break
			q = q3
		var s := minf(q.distance_to(boss.world), 6.5) + 0.6 * w.dot(_was_way)
		if q != p and s > most:
			most = s
			best = w
	_was_way = best
	return best


var _was_at := Vector2.ZERO
var _stood := 0
var _shut: Array = []
var _shut_at := Vector2.ZERO
var _was_way := Vector2.ZERO
