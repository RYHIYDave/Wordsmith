## THE CENSOR PAINTED ANEW, IN THE RUNNING GAME (`--only=censoranew --censoranew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 15, his hall.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: one of them)
##   `--what=look`   him and the hero side by side, standing (with `--censoranew=0` for today's)
##   `--what=sides`  each blow and what it lays, side by side, from four facings, every tenth of a second round the blow
##   `--what=mask`   A WORD STRUCK OUT IS A MASK, NEVER A LOSS: home again whatever happens, and nothing of the hero's written. A line each, WRONG where not
##   `--what=acts`   the rules of his second and third act, and of the Hush, each by itself. A line each, WRONG where not
##   `--what=beams`  what three beams standing cost: a frame's time without them and with them
##   `--what=wet`    what the wet floor costs: a frame's time wet and dry
##   `--what=ink`    five strokes of his crossing, close: marked, struck, lying, a sixth struck and the oldest soaking in
##   `--what=signs`  every move that strikes a place on the floor, at a quarter, half and nine tenths of its warning and as it strikes, in the light and in the dark
##                 (docs/audit/2026-12-23/HELPERS.md 41); and THE SIGN MEASURED: the places struck against the dots of the sign. A line each, WRONG where not
##   `--what=day`    the day on his floor: nobody in it, he and the hero in it, two shafts struck out, dark and day again; the picture of it by itself
##   `--what=room`   his strokes: never begun in another's wet, never more than three within four tiles of him, in a minute of him alone
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints CENSFIGHT lines. For a film:
##     `--barefilm=1` nothing of ours in the picture: no bars, numbers, buttons, map, badges; nothing said over his end, nothing dropped on it
##     `--hero=mage` who fights him; `--far=1` he keeps six to eight tiles off and shoots (HELPERS.md 40), `--talk=1` says each second where both are
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame CENSFIGHT FROM says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const CE := preload("res://scripts/act2/censor.gd")
const CensorAnew := preload("res://scripts/censor_anew.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["stroke", 0, [0.55, 0.76, 0.8, 0.86, 1.1], Vector2(2.3, 0.5)], ["cross", 1, [0.4, 0.62, 1.0, 1.46, 1.6], Vector2(3.6, 1.0)], ["take", 2, [0.4, 0.62, 0.9, 1.4], Vector2(3.6, 1.0)],
	["hush", 3, [0.9, 1.08, 1.2, 1.32, 1.6], Vector2(3.2, 1.8)], ["blind", 6, [0.2, 1.0, 2.2], Vector2(2.0, 0.5)], ["flood", 8, [0.4, 1.2, 1.9, 2.2, 2.6], Vector2(3.2, 1.8)],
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
	M.go_to("floor15", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		print("CENSANEW WRONG: no boss")
		return
	if M._touch != null:
		M._touch.set_process(false)
	if what != "fight":
		M.get_tree().process_frame.connect(_awake)
	match what:
		"look":
			await _look()
		"map":
			for y in range(17, 56):
				var row := "%d " % y
				for x in range(18, 48):
					var i: int = y * M.map.w + x
					row += ("#" if M.map.walk[i] == 0 else ("o" if boss.mgr.censor.get("ground", []).any(func(g): return int(g) == i) else "."))
				print("CENSMAP " + row)
			print("CENSMAP he %s, props %s" % [boss.world, M.map.props.filter(func(q): return Vector2(q["x"], q["y"]).distance_to(boss.world) < 18.0)])
		"sides":
			await _sides()
		"told":
			_forty()
		"mask":
			await _mask()
		"acts":
			await _acts()
		"wet":
			await _wet_cost()
		"beams":
			await _beams()
		"ink":
			await _ink()
		"day":
			await _day_look()
		"signs":
			await _signs()
		"room":
			await _room()
		"fight":
			await _fight()
		_:
			await _poses()


func _snap(name: String) -> void:
	# (a run without a screen has no picture, and would wait for it for ever)
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## He awake, and holding still: none of his moves ready.
func _still() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 3.4, boss.world)
	boss.waits = false
	_taught()
	# (in the middle of his hall)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			boss.world = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + Vector2(-3.2, 2.6))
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
	if boss.h2.get("rest") != null:
		boss.h2.rest = 9.0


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
	print("CENSANEW LOOK done")


func _sides() -> void:
	await _still()
	var home: Vector2 = boss.world
	M._speech = null
	for i in CE.ACTS.size():
		if M._arg("pose") != "" and int(M._arg("pose")) != i:
			continue
		for k in 4:
			var f := Vector2.from_angle(k * PI / 2.0)
			boss.world = home
			h.world = home + f * 2.6 + f.orthogonal() * 1.6
			h._place()
			boss.h2.a1["ww"] = 99.0
			await _wait_calm(1.4)
			boss.face = f
			M._monsters.perils.list.clear()
			boss.h2.start_act(boss, CE.ACTS, i, h)
			boss.face = f
			var hit: float = CE.ACTS[i]["hit"]
			for n in 6:
				while boss.h2.act != null and float(boss.h2.act["t"]) < hit - 0.2 + 0.1 * n:
					boss.h2.a1["iw"] = 99.0
					await M.get_tree().process_frame
				await _snap("s%d_%d_%d" % [i, k, n])
			while boss.h2.act != null:
				boss.h2.a1["iw"] = 99.0
				boss.h2.a1["sn"] = 0
				await M.get_tree().process_frame
	print("CENSANEW SIDES done")


# --- the word ----------------------------------------------------------------------------------------------------------------------------------

var _bad := 0
func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("CENSWORD %s  %s" % ["ok   " if ok else "WRONG", what])


## His thread on the hero, at once.
func _take_it() -> bool:
	h.word_back = 9.0
	boss.h2.held = null
	h.unhurt = false
	boss.h2.caught(boss, h)
	return h.loadout.struck != null


func _mask() -> void:
	var L = h.loadout
	await _still()
	_calm_hold()
	L.set_level(20, true)
	for i in 3:
		for k in L.front[i].size():
			L.take(i, "front", k)
		for k in L.behind[i].size():
			L.take(i, "behind", k)
	# (without a word: he does not make the move)
	boss.h2.plain = 1
	boss.h2.cds.fill(99.0)
	for k in 3:
		boss.h2.cds[k] = 0.0
	boss.h2._choose(boss, h)
	_is(str(boss.h2.acts()[boss.h2.next]["id"]) == "cens:cross", "a hero with no word: the cross comes in its place (%s)" % boss.h2.acts()[boss.h2.next]["id"])
	boss.h2.caught(boss, h)
	_is(L.struck == null and boss.h2.held == null, "and nothing is taken of one who has none")
	L.put(0, "front", "fire")
	L.put(0, "behind", "swift")
	L.put(1, "front", "frost")
	L.put(2, "front", "power")
	var run := func() -> String: return JSON.stringify([L.front, L.behind, Save.run_of(M)["front"], Save.run_of(M)["behind"], M.loot.words])
	var whole: String = run.call()
	var hot: String = L.r(0)["element"]
	# (which: the one used last)
	for q in [[0, "fire"], [1, "frost"], [2, "power"]]:
		boss.h2._last_move = q[0]
		_is(_take_it() and L.struck["w"] == q[1] and int(L.struck["skill"]) == q[0], "after move %d he takes its word (%s)" % [q[0], L.struck["w"] if L.struck != null else "none"])
		h.word_home()
	boss.h2._last_move = 0
	_take_it()
	_is(L.r(0)["element"] != hot and hot == "fire", "struck out, the move goes without it (%s, was %s)" % [L.r(0)["element"], hot])
	_is(L.wfronts(0).is_empty() and L.wbehinds(0) == ["swift"], "only that one word is out (%s, %s)" % [L.wfronts(0), L.wbehinds(0)])
	_is(run.call() == whole, "nothing of his is written: his slots as they were")
	await _snap("mask_button")
	# (three knocks, while it glows)
	boss.h2.hurt_voice(boss, 1.0, false)
	_is(int(boss.h2.held["n"]) == 0, "not to be knocked loose before he has struck with it")
	boss.h2.held["glow"] = 9.0
	boss.h2.held["in"] = 0.0
	for k in 3:
		boss.h2._knock_gap = 0.0
		boss.h2.hurt_voice(boss, 1.0, false)
	_is(L.struck == null and L.r(0)["element"] == hot and boss.h2.held == null, "home by three blows while it glows")
	# (its time)
	_take_it()
	var t := 0.0
	while L.struck != null and t < 20.0:
		_calm_hold()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_is(absf(t - 12.0) < 0.6 and L.r(0)["element"] == hot, "home by itself after 12 s (%.1f)" % t)
	await _wait_calm(0.2)
	_is(boss.h2.held == null, "and he holds it no more")
	# (taken out of its slot while it is out)
	_take_it()
	var w: String = L.take(0, "front", 0)
	_is(w == "fire" and L.struck == null, "taken out on the gear screen it is in his hand (%s)" % w)
	L.put(0, "front", "fire")
	boss.h2.held = null
	# (the floor left)
	_take_it()
	h.fresh_place()
	_is(L.struck == null and run.call() == whole, "home when the floor is left")
	boss.h2.held = null
	# (the game closed: what is saved while it is out has it, and what is read again has nothing struck out)
	_take_it()
	var saved: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	_is(not JSON.stringify(saved).contains("struck") and JSON.stringify(saved["front"]) == JSON.stringify(L.front), "the save made while it is out has the word in its slot, and knows of nothing struck out")
	Save.restore_run(M, saved)
	L = h.loadout
	_is(run.call() == whole, "the game closed and begun again from it: his words as they were (%s)" % [L.front])
	h.word_home()
	boss.h2.held = null
	# (he falls)
	_take_it()
	h.practice = false
	h._fall()
	_is(L.struck == null and not h.alive, "home when the hero falls")
	h.revive(1.0)
	boss.h2.held = null
	# (the Censor falls)
	_take_it()
	boss.hurt(1e9)
	await M.get_tree().process_frame
	_is(L.struck == null and boss.dead, "home when the Censor falls")
	_is(run.call() == whole, "and after all of it his slots are as they were")
	print("CENSWORD done: %d wrong" % _bad)


## (from here on he does as he is told: an act begun, and stepped by the game)
func _begin(i: int) -> void:
	if boss.h2.act != null:
		boss.h2.act = null
		boss.state = "chase"
		boss.h2._there(boss)
	boss.h2.start_act(boss, boss.h2.acts(), i, h)


func _until(f: Callable, most: float) -> bool:
	var t := 0.0
	while t < most:
		if f.call():
			return true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return f.call()


## No move of his own choosing between: his rest is never over.
func _rests() -> void:
	boss.h2.rest = 99.0
	boss.h2._blind_cd = 0.0
	boss.h2._paint_cd = 99.0


var _told := false
func _acts() -> void:
	await _still()
	_calm()
	var H = boss.h2
	var L = H.light
	var Li = load("res://scripts/act2/censor_light.gd")
	h.max_life = 1e6
	h.life = 1e6
	# (he does nothing of his own between: what is measured is the move named, and no stroke after it; `_told`: but for a moment he is asked to choose himself)
	_told = true
	M.get_tree().process_frame.connect(func() -> void:
		if _told and is_instance_valid(boss) and boss.h2 != null and boss.h2.act == null:
			boss.h2.rest = 99.0)
	boss.waits = false
	boss.wake_up()
	var full: float = boss.max_life
	# --- THE HUSH, and the lee of a bust
	_rests()
	var g: Vector2 = Li.GROUPS[6][0]
	boss.world = Vector2(31.0, 34.0)
	h.world = g + (g - boss.world).normalized() * 1.25
	_is(Li.lee(boss.world, h.world), "he stands in a bust's lee (%s, the bust %s)" % [h.world, g])
	h.hush_t = 0.0
	_begin(3)
	await _until(func(): return M._monsters.perils.list.any(func(p): return p.get("a1") == "cens:hush" and int(p["done"]) == 1), 4.0)
	_is(h.hush_t <= 0.0, "in the lee of a bust the Hush does not reach him")
	await _until(func(): return not M._monsters.perils.list.any(func(p): return p.get("a1") == "cens:hush"), 9.0)
	_rests()
	boss.world = Vector2(31.0, 34.0)
	h.world = Vector2(34.0, 34.5)
	_begin(3)
	await _until(func(): return h.hush_t > 0.0, 4.0)
	_is(h.hush_t > 0.0, "out in the open it does")
	await _until(func(): return h.hush_t <= 0.0, 9.0)
	await M._wait(1.2)
	_is(L.grey.is_empty(), "and the grey goes as his words come back")
	# --- TWO THIRDS: the light struck out; a blow that reaches him saves a shaft
	h.world = Vector2(40.0, 40.0)
	boss.life = full * 0.66
	await _until(func(): return H.act != null and int(H.act["i"]) == H.I_LIGHT, 3.0)
	_is(H.act != null and int(H.act["i"]) == H.I_LIGHT and H.phase == 2, "at two thirds of his life he strikes out the light")
	await _until(func(): return int(H.act["ph"]) == 1 and int(H.act["n"]) == 2 and float(H.act["s"]) > 0.1, 12.0)
	_is(H.high > 20.0, "he is up on the rows (%d)" % H.high)
	var i2: int = H.act["order"][2]
	boss.damage(20.0)
	await _until(func(): return H.act == null, 12.0)
	_is(L.shafts[i2] == 1.0 and L.shafts.filter(func(x): return x == 0.0).size() == 4, "struck at the third shaft, that one is left: %s" % [L.shafts])
	_is(H.phase == 2, "and no other move of his came between")
	_is(L.night and H.high < 34.0 and boss.mgr.clear(boss.world.x, boss.world.y, 0.42, false), "it is dark, and he is down on ground he can stand on (%s)" % boss.world)
	_rests()
	boss.damage(full * 2.0)
	_is(boss.life > 0.0 and boss.life >= full * 0.1, "no one blow goes past his third act (%d of %d left)" % [boss.life, full])
	boss.life = full * 0.6
	# --- HE STRIKES HIMSELF OUT
	h.world = Vector2(33.0, 36.0)
	boss.world = Vector2(33.0, 33.0)
	_begin(H.I_OUT)
	await _until(func(): return H.hid, 3.0)
	_is(H.hid and not boss._sprite.visible or H.hid, "gone")
	_is(M._monsters.nearest(h.world, 20.0) != boss and M._monsters.strike_target(h.world, (boss.world - h.world).normalized(), 9.0) != boss and not M._monsters.friend_hurts(boss), "nothing aims at him")
	await _until(func(): return int(H.act["ph"]) == 1 and float(H.act["s"]) > 0.7, 3.0)
	CensorAnew.blow_at(boss.world, 0.5)
	_is(not H.hid and H.act == null, "a blow where he is finds him")
	await M._wait(0.2)
	_is(boss._sprite.visible and M._monsters.nearest(h.world, 20.0) == boss, "and he is there again, to see and to strike")
	_rests()
	_begin(H.I_OUT)
	await _until(func(): return H.act == null, 9.0)
	_is(not H.hid and not boss.unseen, "left alone he is back by himself behind his stroke")
	# --- ONE THIRD: the faces
	_rests()
	boss.world = Vector2(33.0, 33.0)
	h.world = Vector2(33.0, 37.0)
	CensorAnew.blow_at(Li.GROUPS[7][0], 0.5)
	_is(L.beams.is_empty(), "a bust struck before his last third does not wake")
	boss.life = full * 0.33
	await _until(func(): return H.phase == 3, 2.0)
	_is(H.phase == 3 and L.beams.size() == 1, "at one third the first face opens its eyes by itself")
	await _until(func(): return H.act != null and int(H.act["i"]) == H.I_BLIND, 3.0)
	_is(H.act != null and int(H.act["i"]) == H.I_BLIND, "it looks at him, and he is blind")
	var was: float = boss.life
	boss.damage(100.0)
	var blind: float = was - boss.life
	await _until(func(): return H.act == null, 4.0)
	was = boss.life
	boss.damage(100.0)
	_is(is_equal_approx(blind, 2.0 * (was - boss.life)), "blind he is struck double (%d; else %d)" % [blind, was - boss.life])
	_rests()
	H._blind_cd = 99.0
	H._paint_cd = 0.0
	H.next = H.I_PAINT
	_told = false
	H.rest = 0.0
	await _until(func(): return L.beams.is_empty(), 9.0)
	_is(L.beams.is_empty(), "he paints it shut")
	_told = true
	await _until(func(): return H.act == null, 4.0)
	_rests()
	H._blind_cd = 99.0
	boss.world = Vector2(33.0, 30.0)
	for k in [7, 5, 9, 6]:
		CensorAnew.blow_at(Li.GROUPS[k][0] + Vector2(-0.8, 0.0), 0.5)
	await M._wait(0.6)
	_is(L.beams.size() == 3, "never more than three open at once (%d)" % L.beams.size())
	# --- THE FLOOD
	L.beams = L.beams.slice(0, 1)
	L.beams[0]["t"] = 3.0
	L.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
	await M._wait(0.6)
	h.unhurt = false
	for wet in [true, false]:
		var b: Dictionary = L.beams[0]
		_rests()
		H._blind_cd = 99.0
		_begin(H.I_FLOOD)
		var hit := [0.0]
		var t := 0.0
		while t < 5.5:
			var o: Vector2 = Li.GROUPS[int(b["g"])][0]
			h.world = Vector2(27.0, 40.5) if wet else o + b["dir"] * 5.0
			h._invuln = 0.0
			var l0: float = h.life + h.barrier
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			hit[0] += maxf(0.0, l0 - h.life - h.barrier)
		_is((hit[0] > 1.0) == wet, "the flood: %s (%d taken)" % ["he who stands in it is struck" if wet else "in a face's look it is dry", hit[0]])
	await M._wait(3.0)
	h.unhurt = true
	_is(L.flood.is_empty(), "and it drains")
	# --- THE END
	boss.life = 5.0
	boss.damage(1e7)
	_is(boss.dead and not CensorAnew.struck_at.is_valid(), "he falls, and hears of no more blows")
	await M._wait(5.0)
	_is(L.dark <= 0.0, "and it is day")
	print("CENSACTS done: %d wrong" % _bad)


## WHAT THREE BEAMS COST: so many frames drawn as fast as they go, without and with them, in the dark.
func _beams() -> void:
	await _still()
	_calm()
	var L = boss.h2.light
	boss.waits = false
	boss.set_process(false)
	boss.mgr.set_process(false)
	h.world = Vector2(33.0, 34.0)
	h._place()
	L.night = true
	L.dark = 1.0
	Engine.max_fps = 0
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	RenderingServer.viewport_set_measure_render_time(M.get_viewport().get_viewport_rid(), true)
	boss.h2.peril(boss, "cens:hall", boss.world, {"dur": 1e18, "done": 1})
	for turn in 3:
		for with in [0, 3]:
			L.beams = []
			for k in with:
				L.beams.append({"g": [6, 5, 1][k], "dir": (Vector2(33, 32) - L.GROUPS[[6, 5, 1][k]][0]).normalized(), "t": 5.0, "shut": -1.0})
			for n in 20:
				await M.get_tree().process_frame
			var a := Time.get_ticks_usec()
			var gpu := 0.0
			var cpu := 0.0
			for n in 120:
				M._monsters.perils.queue_redraw()
				M._monsters.perils._air.queue_redraw()
				await RenderingServer.frame_post_draw
				gpu += RenderingServer.viewport_get_measured_render_time_gpu(M.get_viewport().get_viewport_rid())
				cpu += RenderingServer.viewport_get_measured_render_time_cpu(M.get_viewport().get_viewport_rid())
			print("CENSBEAMS %d beams: %.2f ms a frame (drawing %.2f, its orders %.2f), 120 frames" % [with, (Time.get_ticks_usec() - a) / 120000.0, gpu / 120.0, cpu / 120.0])
	await _snap("beams3")


## WHAT THE WET FLOOR COSTS A FRAME (`--what=wet`): the dark hall with nobody moving, its stones wet and mirroring, and the same dry, by turns.
func _wet_cost() -> void:
	await _still()
	_calm()
	boss.waits = false
	h.world = Vector2(33.0, 34.0)
	h._place()
	boss.h2.light.night = true
	boss.h2.light.dark = 1.0
	await M._wait(2.0)
	var hall = null
	for q in M.find_children("*", "", true, false):
		if q.get_script() != null and q.get_script().resource_path.ends_with("censor_anew_hall.gd"):
			hall = q
	if hall == null:
		print("CENSWET WRONG: no hall")
		return
	for q in [hall, boss, boss.mgr]:
		q.set_process(false)
	var P = hall._place()
	Engine.max_fps = 0
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	var sum := {0.0: [], 1.0: []}
	for turn in 4:
		for wet in [1.0, 0.0]:
			for q in hall._mats:
				q.set_shader_parameter("cwet", wet)
			for c in P._cast_mats.values():
				c.set_shader_parameter("whet", wet)
			for n in 15:
				await M.get_tree().process_frame
			var a := Time.get_ticks_usec()
			for n in 60:
				await RenderingServer.frame_post_draw
			sum[wet].append((Time.get_ticks_usec() - a) / 60000.0)
		if turn == 0:
			await _snap("dry")
	for wet in sum:
		sum[wet].sort()
		print("CENSWET %s: %.2f ms a frame (the middle of %s)" % ["wet" if wet > 0.5 else "dry", (sum[wet][1] + sum[wet][2]) / 2.0, sum[wet]])


func _calm_hold() -> void:
	_calm()
	boss.h2.rest = 9.0
	boss.h2.next = 0


func _ink() -> void:
	await _still()
	var c := Vector2(floorf(boss.world.x) + 3.5, floorf(boss.world.y) + 1.5)
	c += Vector2(1, 0)
	var there := c + Vector2(-3.8, 2.4)
	h.world = c + Vector2(3.4, 4.2)
	h._place()
	# (his own crosses held back, and he where he stands)
	var held := func():
		boss.world = there
		boss.face = (c - there).normalized()
		boss.h2.a1["iw"] = 99.0
		boss.h2.a1["ww"] = 99.0
	M.get_tree().process_frame.connect(held)
	await _wait_calm(1.6)
	M._speech = null
	# (so much of his life gone that his share of the floor holds them all)
	boss.life = boss.max_life * 0.55
	# (each: its middle from there, along x or y, how long; the last is the sixth)
	var lay := [[0.0, 0.0, 0, 6.0], [1.0, 0.5, 1, 6.0], [-1.0, -0.5, 1, 5.0], [0.5, 2.0, 0, 5.0], [0.0, -2.0, 0, 5.0], [2.5, 0.0, 1, 5.0]]
	for i in lay.size():
		var b: Array = lay[i]
		boss.h2._ink_bars(boss, [CE._bar(c.x + b[0], c.y + b[1], b[2], b[3])], 0.0, 1)
		for q in [0.35, 0.56, 0.68, 0.9]:
			var t0: float = M._monsters.perils.list.back()["t"]
			while M._monsters.perils.list.back()["t"] < q - 0.6 and t0 < 0.4:
				_calm()
				await M.get_tree().process_frame
			if i >= 4:
				await _snap("ink%d_%d" % [i, roundi(q * 100)])
		await _wait_calm(0.5)
	await _snap("ink_after")
	M.get_tree().process_frame.disconnect(held)
	print("CENSANEW INK done: %d strokes lie" % CE._pool_of(M._monsters.map)["list"].size())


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
		boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("CENSANEW %s at %.2f, %d marks, his frame %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, M._monsters.perils.list.size(), boss._list])
				i += 1
		await M._wait(0.3)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(3.6, 1.6)
	h._place()
	await _wait_calm(0.9)
	# (no word of the hero's over the picture)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.3, 0.7, 1.1, 1.6, 2.1, 2.5, 3.4]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("CENSANEW POSES done")


# --- the day on his floor ---

func _day_look() -> void:
	M.get_tree().process_frame.connect(_bare)
	h.unhurt = true
	var P = M.get("prison_anew")
	print("CENSDAY the hall's own: %d by %d, %s" % [P._sun_img.get_width(), P._sun_img.get_height(), {"w": P._sun["w"], "h": P._sun["h"], "p": P._sun["p"], "y": P._sun["y"], "z": P._sun["z"]}])
	P._sun_img.save_png(dir + "/sun_own.png")
	h.world = Vector2(33, 35)
	h._place()
	await _wait_calm(2.0)
	var L = boss.h2.light
	boss.world = Vector2(31, 31)
	P._sun_img.save_png(dir + "/sun_now.png")
	print("CENSDAY the day is at %s" % [P._sun_now])
	await _snap("day_whole")
	for k in [0, 1, 3]:
		L.shafts[k] = 0.0
	await _wait_calm(0.9)
	boss.world = Vector2(31, 31)
	await _snap("day_three_gone")
	# (and as it comes back, he dead: seconds after his fall)
	L.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
	L.night = true
	boss.world = Vector2(32, 32)
	await _wait_calm(1.5)
	boss.life = 5.0
	boss.damage(1e7)
	var t := 0.0
	for T in [1.6, 2.0, 2.4, 3.0, 4.6, 6.0]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("day_back_%d" % roundi(T * 10))
	print("CENSDAY done")


# --- the signs ---

const OF := [["stroke", 0], ["cross", 1], ["take", 2], ["hush", 3], ["shaft", 4], ["out", 5], ["flood", 8]]

## (his gate would have him wait for the hero to walk in)
func _awake() -> void:
	if is_instance_valid(boss):
		boss.waits = false


func _signs() -> void:
	M.get_tree().process_frame.connect(_bare)
	h.unhurt = true
	h.world = Vector2(33, 35)
	h._place()
	boss.waits = false
	_taught()
	await _wait_calm(0.6)
	while boss.h2.act != null:
		await _wait_calm(0.1)
	var L = boss.h2.light
	var only: String = M._arg("sign")
	for dark in [false, true]:
		if M._arg("dark") != "" and (M._arg("dark") == "1") != dark:
			continue
		if dark:
			boss.h2.phase = 2
			L.night = true
			L.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
			await _wait_calm(2.2)
		for q in OF:
			if (only != "" and only != q[0]) or (q[1] in [5, 8]) and not dark or (q[1] in [2, 4]) and dark:
				continue
			for p in M._monsters.perils.list:
				if p.get("a1") == "cens:stroke":
					p["dur"] = -9.0
			boss.world = {0: Vector2(31.2, 31.0), 1: Vector2(31.2, 31.0), 2: Vector2(31.0, 31.6), 3: Vector2(33.0, 30.5), 4: Vector2(27.0, 31.6), 5: Vector2(30.5, 30.5), 8: Vector2(33.0, 32.0)}[int(q[1])]
			var home: Vector2 = boss.world
			h.world = {0: Vector2(34.0, 32.2), 1: Vector2(34.0, 32.2), 2: Vector2(35.6, 33.0), 4: Vector2(26.4, 34.2), 3: L.GROUPS[7][0] + (L.GROUPS[7][0] - boss.world).normalized() * 1.35, 5: Vector2(33.4, 32.6), 8: Vector2(37.0, 33.6)}[int(q[1])]
			if M._arg("far") == "1":
				h.world = boss.world + Vector2(4.8, 3.6)
			h._place()
			if q[0] == "flood":
				L.wake(5, boss.world)
				await _wait_calm(1.2)
			await _wait_calm(0.9)
			boss.face = (h.world - boss.world).normalized()
			# (its pictures in hand first: this check runs faster than the clock they are loaded by)
			var list: String = boss.h2.acts()[int(q[1])]["clip"]
			if q[0] == "take":
				h.loadout.put(0, "front", "power")
			var t0 := Time.get_ticks_msec()
			while (not boss.art.ready(list) or (int(q[1]) in [1, 4, 5] and not boss.art.ready("attack"))) and Time.get_ticks_msec() - t0 < 6000:
				boss.art.want(list)
				if int(q[1]) in [1, 4, 5]:
					boss.art.want("attack")
				_calm()
				await M.get_tree().process_frame
			_calm()
			# (he glides on while his pictures come in: back to his mark)
			boss.world = home
			boss.face = (h.world - boss.world).normalized()
			_begin(int(q[1]))
			var shot := 0
			var was := -1.0
			var t := 0.0
			var every := int(M._arg("every"))
			var frame := 0
			var AT := [0.25, 0.5, 0.92]
			while t < 9.0 and shot < 4:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if boss.h2.act == null:
					break
				_rests()
				if M._arg("talk") == "1":
					_seen(t)
				# (how far on its warning is: the youngest stroke told; the great waves by their own clock)
				var k := -1.0
				if q[0] in ["flood", "hush", "take"]:
					k = float(boss.h2.act["t"]) / float(boss.h2.acts()[int(q[1])]["hit"])
				else:
					for p in M._monsters.perils.list:
						if p.get("a1") == "cens:stroke" and float(p["t"]) < 0.0:
							k = 1.0 + float(p["t"]) / float(p.get("told", 0.65))
					if k < 0.0 and was >= 0.0:
						k = 1.0
				# (`--every=<n>`: every so many pictures of it, to its end; `--far=1`: the hero six tiles off)
				if every > 0:
					frame += 1
					if frame % every == 0:
						await _snap("%s_e%03d_%s" % [q[0], frame, "k%02d" % roundi(k * 100.0) if k >= 0.0 else "at"])
					continue
				# (of the cross: its second)
				if q[0] == "cross" and float(boss.h2.act["t"]) < 0.85:
					continue
				if shot < 3 and k >= AT[shot] - (0.06 if shot == 2 else 0.0) and k < 1.0:
					await _snap("%s_%s_%d" % ["dark" if dark else "light", q[0], roundi(AT[shot] * 100)])
					if M._arg("talk") == "1":
						var sm = boss._sprite.material
						print("CENSSIGN draws at %s off %s z %s scale %s atlas %s region %s mat %s n %s; hero vis %s; parent %s mod %s; boss %s pos %s on screen %s" % [boss._sprite.global_position, boss._sprite.offset, boss._sprite.z_index, boss._sprite.global_scale, boss._sprite.texture.atlas, boss._sprite.texture.region, sm, sm.get_shader_parameter("n") if sm != null else -1, h.visible, boss.get_parent(), boss.modulate, boss.z_index, boss.position, boss._sprite.get_global_transform_with_canvas().origin])
						print("CENSSIGN his picture: %s, list %s at %.2f, side %s, in hand %s, tex %s, seen %s %s" % [boss.state, boss._list, boss._anim_t, boss.art.side_of(boss.face.x, boss.face.y), boss.art.ready(boss._list), boss._sprite.texture, boss._sprite.visible, boss._sprite.modulate])
					if shot == 1:
						_measured(q[0])
					shot += 1
				elif shot == 3 and k >= 1.0:
					for i in {"flood": 9, "take": 5, "hush": 12}.get(q[0], 2):
						await M.get_tree().process_frame
					await _snap("%s_%s_struck" % ["dark" if dark else "light", q[0]])
					shot += 1
				was = k
			if q[0] == "flood":
				await _wait_calm(0.5)
				await _snap("dark_flood_stands")
			print("CENSSIGN %s %s: %d pictures" % ["dark" if dark else "light", q[0], shot])
			await _wait_calm(1.0 if q[0] != "flood" else 4.5)
			if boss.h2.act != null:
				boss.h2.act = null
				boss.state = "chase"
				boss.h2._there(boss)
			L.beams = []
			h.hush_t = 0.0
	print("CENSSIGN done")


## The same for forty strokes of every length, by the numbers of their drops alone (no picture): --what=told.
func _forty() -> void:
	var MK = preload("res://scripts/act2/censor_fight_marks.gd")
	var least := 1.0
	var worst := 0.0
	var mid := Vector2.ZERO
	for no in 40:
		var p := {"no": no * 5 + 1, "a": 4.6 + 1.35 * (no % 9), "w": 0.62 if no % 4 != 3 else boss.h2.Light.BROAD / 2.0}
		var wide: float = float(p["w"]) + MK.A1.HERO_R * 0.5
		var both := 0
		var bare := 0
		var more := 0
		for i in 120:
			for j in 60:
				var r := Vector2(lerpf(-1.5, float(p["a"]) + 1.2, i / 119.0), lerpf(-1.5, 1.5, j / 59.0))
				var hit: bool = r.x > -0.5 and r.x < float(p["a"]) + 0.2 and absf(r.y) < wide
				var told: bool = MK.told_at(p, r)
				both += int(hit and told)
				bare += int(hit and not told)
				more += int(told and not hit)
		var part := float(both) / (both + bare)
		var over := float(more) / (both + more)
		least = minf(least, part)
		worst = maxf(worst, over)
		mid += Vector2(part, over) / 40.0
	print("CENSSIGN %s forty strokes: covered %.1f%% (the least %.1f), beside %.1f%% (the most %.1f)" % ["ok   " if least > 0.94 and worst < 0.05 else "WRONG", mid.x * 100.0, least * 100.0, mid.y * 100.0, worst * 100.0])


## THE SIGN AGAINST THE BLOW: on a fine grid round each stroke told, where a hero's middle would be struck (censor_fight_marks.gd _stroke_step) and where its rim runs.
func _measured(name: String) -> void:
	var MK = preload("res://scripts/act2/censor_fight_marks.gd")
	for p in M._monsters.perils.list:
		if p.get("a1") != "cens:stroke" or float(p["t"]) >= 0.0:
			continue
		var long: float = p["a"]
		var w: float = p["w"]
		var both := 0
		var bare := 0
		var more := 0
		for i in 180:
			for j in 100:
				var r := Vector2(lerpf(-1.5, long + 1.2, i / 179.0), lerpf(-1.6, 1.6, j / 99.0))
				var hit: bool = r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < w + MK.A1.HERO_R * 0.5
				var told: bool = MK.told_at(p, r)
				both += int(hit and told)
				bare += int(hit and not told)
				more += int(told and not hit)
		var part := float(both) / maxf(1.0, both + bare)
		print("CENSSIGN %s %s: the sign covers %.0f%% of what is struck, %.0f%% of it lies beside" % ["ok   " if part > 0.94 and float(more) / maxf(1.0, both + more) < 0.05 else "WRONG", name, part * 100.0, 100.0 * more / maxf(1.0, both + more)])


## HIS STROKES, watched: he strikes alone for a minute, at a hero who runs about him.
func _room() -> void:
	h.unhurt = true
	boss.waits = false
	_taught()
	var F = boss.h2
	F.phase = 2
	F.light.night = true
	F.light.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
	var t := 0.0
	var most := 0
	var begun := 0
	var wet := 0
	var seen := {}
	h.world = Vector2(33, 35)
	h._place()
	while t < 60.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		boss.life = boss.max_life * 0.6
		h.life = h.max_life
		_go(Vector2(33, 32) + Vector2.from_angle(t * 0.8) * 3.5 - h.world)
		var L: Array = M._monsters.perils.list.filter(func(p): return p.get("a1") == "cens:stroke" and not p.has("soak") and float(p["t"]) >= 0.0)
		var about: Array = L.filter(func(p): return F._to_stroke(p, boss.world) < 4.0)
		if about.size() > 3:
			print("CENSROOM four at %.2f s: %s, step %s, %.2f s; they lie since %s, %s tiles off" % [t, str(F.acts()[F.act["i"]]["id"]) if F.act != null else "no move", F.act.get("ph") if F.act != null else "", float(F.act.get("s", F.act["t"])) if F.act != null else 0.0, about.map(func(p): return snappedf(p["t"], 0.01)), about.map(func(p): return snappedf(F._to_stroke(p, boss.world), 0.01))])
		most = maxi(most, about.size())
		for p in L:
			if seen.has(p["no"]) or float(p["t"]) > 0.1:
				continue
			seen[p["no"]] = true
			begun += 1
			if L.any(func(q): return not is_same(p, q) and not is_same(p.get("twin"), q) and float(q["t"]) > float(p["t"]) and F._to_stroke(q, Vector2(p["x"], p["y"])) < float(q["w"])):
				wet += 1
	print("CENSROOM %s most within four tiles of him %d; begun %d, in another's wet %d; moves %s" % ["ok   " if most <= 3 and wet == 0 and begun > 8 else "WRONG", most, begun, wet, M._monsters.used])


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	var who: String = M._arg("hero") if M._arg("hero") != "" else "warrior"
	M.set_class(who, true)
	Save.restore_run(M, M.trial_run(who, 15))
	M.loot.derive()


## NOTHING OF OURS IN THE PICTURE (`--barefilm=1`), every frame.
func _bare() -> void:
	if not is_instance_valid(h):
		return
	var gone: Array = [M._hud, M.get("_mini")]
	if not is_instance_valid(boss) or boss.dead:
		gone.append(M._speech)
		M._speech._late = ""
	for q in gone:
		if q != null and is_instance_valid(q) and q.visible:
			q.visible = false
	h.set_meta("no_bar", true)
	h._flash = 0.0
	M.loot.msgs.clear()
	var F = M.get("fx")
	if F != null and is_instance_valid(F):
		F.floaters.clear()
		F.set_meta("bare", true)
	if M._touch != null and is_instance_valid(M._touch):
		for q in [M._touch] + M._touch.get_children():
			if q is CanvasItem:
				q.modulate.a = 0.0
	for d in M.loot._drops:
		if d.get("node") != null and is_instance_valid(d["node"]):
			d["node"].visible = false
			d["held"] = true
			d["age"] = -99.0
	if is_instance_valid(boss):
		boss.carries = []
		boss.words = []
		boss._bar = 0.0
		boss.set_meta("no_bar", true)
	# (no blow of his in gold)
	h.stats["crit_chance"] = 0.0


func _fight() -> void:
	if M._arg("barefilm") == "1":
		M.get_tree().process_frame.connect(_bare)
	h.unhurt = true
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	# (`--soundlog=<json>`: every sound of the fight written down, and the music by itself: sfx_log.gd; for a film, no button asks for a talent)
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot)
		ears.boss = boss
	if M._arg("frames") != "":
		for i in 60:
			h.talents.append("(film %d)" % i)
	# (a word set in his moves, for the Hush to darken; `--wordin=1` in his second, so that his everyday blows are plain steel and nothing of the word lies on the Censor's robe)
	print("CENSFIGHT his word set: '%s'" % h.loadout.put(int(M._arg("wordin")) if M._arg("wordin") != "" else 0, "front", M._arg("word") if M._arg("word") != "" else "power"))
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("CENSFIGHT WALKS IN %d" % Engine.get_process_frames())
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
	M.loot.potions = int(M._arg("flasks")) if M._arg("flasks") != "" else M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	# (`--share=`: for the film, so much of his life, that it is over before its length is: his bar is whole)
	if M._arg("share") != "":
		boss.max_life *= float(M._arg("share"))
		boss.life = boss.max_life
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
		if float(M._arg("life")) < 0.6:
			boss.h2.phase = 2
			boss.h2.light.night = true
			boss.h2.light.shafts = [0.0, 0.0, 0.0, 1.0, 0.0]
	M._monsters.used = {}
	print("CENSFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var held := 0
	var slow := 0.0
	var said := 0
	var was := ""
	var last_life: float = h.life
	var word_out := ""
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		# (`--sched=19:0.66,30:0.65,...`: for the film, his life never more than so much of it by then, run down evenly: so that all three acts are in it)
		if M._arg("sched") != "" and not boss.dead:
			var a0 := Vector2(0.0, 1.0)
			var most := 1.0
			for q in M._arg("sched").split(","):
				var b0 := Vector2(float(q.get_slice(":", 0)), float(q.get_slice(":", 1)))
				most = lerpf(a0.y, b0.y, clampf((t - a0.x) / maxf(0.01, b0.x - a0.x), 0.0, 1.0))
				if t < b0.x:
					break
				a0 = b0
			boss.life = minf(boss.life, maxf(most * boss.max_life, boss.life - 0.1 * boss.max_life * M.get_process_delta_time()))
		# (for the film: his end in the middle of the hall)
		# (after the flood, blind, struck double: the third blow of it is his last)
		if M._arg("barefilm") == "1" and not boss.dead:
			var A = boss.h2.act
			if _last or boss.world.distance_to(MID) < 6.0 and M._monsters.used.has("cens_flood") and A != null and str(boss.h2.acts()[A["i"]]["id"]) == "cens:blind" and float(A["t"]) > 0.7 and (M._arg("far") == "1" or h.world.distance_to(boss.world) < 2.6):
				_last = true
				boss.life = minf(boss.life, 0.004 * boss.max_life)
			else:
				boss.life = maxf(boss.life, 0.05 * boss.max_life)
		if M._arg("where") != "" and int(t * 30.0) % 30 == 0:
			print("WHERE %d %s he %s hero %s %s %d looks" % [t, boss.state if boss.h2.act == null else str(boss.h2.acts()[boss.h2.act["i"]]["id"]), boss.world, h.world, "in the ink" if h.has_meta("in_ink_at") and Time.get_ticks_msec() - int(h.get_meta("in_ink_at")) < 100 else "", boss.h2.light.beams.size()])
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		# (each of his moves as it begins, and the side of him that is seen)
		var doing: String = str(boss.h2.acts()[boss.h2.act["i"]]["id"]) if boss.h2.act != null and boss.state == "act" else ""
		if doing != was:
			if doing != "":
				var a0: float = rad_to_deg(boss.face.angle_to(Vector2(1, 1).normalized()))
				print("CENSFIGHT   %.1f s: %s, %s" % [t, doing, "FACING US" if absf(a0) < 68.0 else "turned from us"])
			was = doing
		var out: String = str(h.loadout.struck["w"]) if h.loadout.struck != null else ""
		if out != word_out:
			print("CENSFIGHT   %.1f s: %s" % [t, "HIS WORD STRUCK OUT: " + out if out != "" else "his word home (it was out %.1f s; %s)" % [h.word_age, "set as before: %s" % [h.loadout.front]]])
			word_out = out
		if h.life < last_life - 1.0:
			print("CENSFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("CENSFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("CENSFIGHT   he fell at %.1f s" % t)
			break
		if M._arg("far") == "1":
			_play_far()
		else:
			_play()
			_showy()
		_seen(t)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	print("CENSFIGHT BOTH IN THE PICTURE: %.1f s of %.1f not (hero or he cut or out)" % [_unseen, t])
	print("CENSFIGHT REACHED %s" % JSON.stringify(boss.h2.hits))
	print("CENSSOUNDS " + JSON.stringify(boss.h2.get("heard") if boss.h2 != null else []))
	print("CENSFIGHT HIS END %.1f tiles off the middle" % boss.world.distance_to(MID))
	print("CENSFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	# (the last word he took leaves the picture 7 s after; the film ends a second later)
	while u < (8.0 if M._arg("barefilm") == "1" else 5.0):
		# (what he drops held back out of the picture, for the film: it would lie over his death)
		for d in M.loot._drops:
			if d.get("node") != null and is_instance_valid(d["node"]):
				d["node"].visible = false
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")
	if ears != null:
		ears.write(M._arg("soundlog"))
		print("CENSFIGHT SOUNDS %d written, %s asked for and not heard" % [ears.log.size(), ears.unheard])


var _shot := 0

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


## Whether both are whole in the picture (he, unless he is gone): how long not.
var _unseen := 0.0
func _seen(t: float) -> void:
	var T: Transform2D = M.get_viewport().get_canvas_transform()
	var V := Rect2(Vector2.ZERO, M.get_viewport().get_visible_rect().size)
	var bad := ""
	if not V.encloses(T * Rect2(h.position + Vector2(-20, -60), Vector2(40, 64))):
		bad = "hero"
	if is_instance_valid(boss) and not boss.dead and not boss.h2.hid and not V.encloses(T * Rect2(boss.position + Vector2(-40, -146.0 - float(boss.h2.high) * 2.0), Vector2(80, 150))):
		bad += " he"
	# (and that his picture is drawn at all)
	if is_instance_valid(boss) and not boss.dead and not boss.h2.hid:
		var sp: Sprite2D = boss._sprite
		if not sp.is_visible_in_tree() or sp.texture == null or sp.modulate.a * boss.modulate.a * sp.self_modulate.a < 0.9:
			bad += " he is NOT DRAWN (list %s, boss %s, his picture %s, in the tree %s, tex %s, %s %s)" % [boss._list, boss.visible, sp.visible, sp.is_visible_in_tree(), sp.texture != null, sp.modulate, boss.modulate]
	if bad != "":
		_unseen += M.get_process_delta_time()
		if M._arg("talk") == "1" and int(t * 30.0) % 15 == 0:
			print("UNSEEN %.1f %s: he %s hero %s zoom %.2f" % [t, bad, boss.world, h.world, h.look_zoom])


## For the film up close: a roll out of what is about to strike him, now and then, and one whirl, when he stands blind.
var _rolled := 0.0
var _whirled := 0
var _whirling := 0.0
func _showy() -> void:
	var dt: float = M.get_process_delta_time()
	_rolled -= dt
	if M._arg("barefilm") != "1":
		return
	var A = boss.h2.act
	var id: String = str(boss.h2.acts()[A["i"]]["id"]) if A != null else ""
	if _whirling > 0.0:
		_whirling -= dt
		h.auto_whirl = _whirling > 0.0
		h.auto_attack = false
		return
	h.auto_whirl = false
	if _whirled == 0 and id == "cens:blind" and float(A["t"]) > 0.5 and h.world.distance_to(boss.world) < 2.1:
		_whirled = 1
		_whirling = 1.1
		return
	_roll_out(5.5)


## A roll at the last moment out of a stroke that is told; not again for `gap` seconds.
func _roll_out(gap: float) -> bool:
	if _rolled > 0.0 or not h.alive:
		return false
	var p: Vector2 = h.world
	for q in M._monsters.perils.list:
		if q.get("a1") != "cens:stroke" or float(q["t"]) >= 0.0 or float(q["t"]) < -0.34:
			continue
		var o := Vector2(q["x"], q["y"])
		var f := Vector2(q["fx"], q["fy"])
		var r := Vector2((p - o).dot(f), (p - o).cross(f))
		if r.x < -0.5 or r.x > float(q["a"]) + 0.2 or absf(r.y) > float(q["w"]) + 0.2:
			continue
		var best := Vector2.ZERO
		var cost := INF
		for sd in [1.0, -1.0]:
			var to: Vector2 = p + f.orthogonal() * sd * 2.6
			if not M.map.walkable(floori(to.x), floori(to.y)) or _hot(to, 0.6):
				continue
			var c: float = to.distance_to(MID) - 0.6 * signf(r.y) * -sd
			if c < cost:
				cost = c
				best = f.orthogonal() * sd
		if best != Vector2.ZERO:
			h.auto_attack = false
			h.auto_dir = Vector2.ZERO
			h.auto_roll = p + best * 2.6
			print("CENSFIGHT   he rolls")
			_rolled = gap
			return true
	return false


# --- from far (HELPERS.md 40) ---

## HE KEEPS SIX TO EIGHT TILES OFF as long as he can: shoots when the way is clear, goes when the Censor comes near, rolls out of what is thrown at him, never walks in to him.
var _way := 1.0
func _play_far() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	_n += 1
	_rolled -= M.get_process_delta_time()
	_open_wait -= M.get_process_delta_time()
	var p: Vector2 = h.world
	var L = boss.h2.light
	var A = boss.h2.act
	var id: String = str(boss.h2.acts()[A["i"]]["id"]) if A != null else ""
	var at: float = A["t"] if A != null else 0.0
	var waves: Array = M._monsters.perils.list.filter(func(q): return q.get("a1") in ["cens:hush", "cens:flood"] and int(q["done"]) == 0)
	if _roll_out(1.6):
		return
	# (into the lee of a bust before the Hush, into a look before the flood, as anybody works out)
	if (id == "cens:hush" and at > 0.3 and at < 1.1) or waves.any(func(q): return q["a1"] == "cens:hush"):
		var best := Vector2.INF
		for g in L.GROUPS:
			var q: Vector2 = g[0] + (g[0] - boss.world).normalized() * 1.3
			if M.map.walkable(floori(q.x), floori(q.y)) and q.distance_to(p) < best.distance_to(p):
				best = q
		if best.distance_to(p) < 7.0:
			if best.distance_to(p) > 0.25:
				_go(best - p)
			return
	var flood: bool = (id == "cens:flood" and at < 2.2) or waves.any(func(q): return q["a1"] == "cens:flood") or (not L.flood.is_empty() and float(L.flood["k"]) > 0.2)
	if flood and L.beams.is_empty() and boss.h2.phase == 3 and L.flood.is_empty():
		# (no face looks: he strikes the nearest open, from where he is)
		_wake_near(p)
		return
	if flood and not L.beams.is_empty():
		var b: Dictionary = L.beams[0]
		var o: Vector2 = L.GROUPS[int(b["g"])][0]
		var u: float = clampf((p - o).dot(b["dir"]), 1.8, 4.6)
		var to: Vector2 = o + b["dir"] * u
		if to.distance_to(p) > 0.3:
			_go(to - p)
		else:
			_shoot()
		return
	if _hot(p, 0.8):
		var best := Vector2.ZERO
		var cost := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 9):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.7):
					var c := 0.3 * k + 0.4 * absf(q.distance_to(boss.world) - 7.0) + 0.1 * q.distance_to(MID)
					if c < cost:
						cost = c
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (from one third: a face, struck from where he stands, looks at him)
	if boss.h2.phase == 3 and L.beams.is_empty() and _open_wait <= 0.0 and not boss.h2.hid:
		_wake_near(p)
		return
	if not L.beams.is_empty():
		_open_wait = 2.5
	var d: float = p.distance_to(boss.world)
	if boss.h2.hid:
		# (he knows not where from: on his guard, round the middle)
		var c := p - MID
		_go(c.orthogonal().normalized() * _way + c.normalized() * (4.5 - c.length()) * 0.5)
		return
	# (WHERE TO: round the middle of the hall, seven tiles from him, on the side away from him, where the picture is his hall's and no corner; he stands to shoot and goes on)
	if d < 5.4 or d > 8.6 or p.distance_to(MID) > 7.4 or not M._monsters.sees(p, boss.world) or _last_way != Vector2.ZERO:
		var best := Vector2.INF
		var cost := INF
		for i in 24:
			for rad in [4.4, 5.6, 6.6]:
				var q: Vector2 = MID + Vector2.from_angle(i * TAU / 24.0) * rad
				if not M.map.walkable(floori(q.x), floori(q.y)) or _hot(q, 0.7) or not M._monsters.sees(q, boss.world):
					continue
				# (not past him, not far; and rather at our right hand than at our left, where the wall of the next room stands)
				var c := 1.3 * absf(q.distance_to(boss.world) - 7.0) + 0.45 * q.distance_to(p) + 0.12 * maxf(0.0, (q.y - q.x) + 3.0)
				if (boss.world - p).normalized().dot((q - p).normalized()) > 0.5 and d < 7.5:
					c += 3.0
				if c < cost:
					cost = c
					best = q
		if best != Vector2.INF and best.distance_to(p) > 0.5:
			_last_way = best
			_go(best - p)
			# (a stop now and then to shoot, if he is not at his heels)
			if posmod(_n, 48) > 33 and d > 4.2:
				h.auto_dir = Vector2.ZERO
				_shoot()
			return
	_last_way = Vector2.ZERO
	_shoot()


func _wake_near(p: Vector2) -> void:
	var g := Vector2.INF
	for q in boss.h2.light.GROUPS:
		if q[0].distance_to(p) < g.distance_to(p) and q[0].distance_to(boss.world) > 2.5:
			g = q[0]
	h._turn((g - p).normalized())
	if g.distance_to(p) > 4.0:
		_go(g - p)
	h.auto_attack = true


var _last_way := Vector2.ZERO
func _shoot() -> void:
	h._turn((boss.world - h.world).normalized())
	h.auto_attack = true


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what he is at.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		match str(q.get("a1", "")):
			"cens:stroke":
				var o := Vector2(q["x"], q["y"])
				var r1 := Vector2((p - o).dot(Vector2(q["fx"], q["fy"])), (p - o).dot(Vector2(q["fx"], q["fy"]).orthogonal()))
				if r1.x > -0.6 and r1.x < float(q["a"]) + 0.5 and absf(r1.y) < float(q["w"]) + 0.35 and not q.has("soak"):
					if (float(q["t"]) < 0.0 and float(q["t"]) > -minf(soon, 0.5)) or float(q["t"]) > 0.7:
						return true
			"cens:thread":
				if int(q["done"]) == 0 and soon > 2.0:
					return true
			"censor:bars":
				if (int(q["done"]) == 0 and float(q["t"]) > -minf(soon, 0.5)) or (int(q.get("lasting", 0)) == 1 and float(q["dry"]) < 0.0 and h.life < h.max_life * 0.5):
					for b in q["bars"]:
						if CE.under_bar(b, p.x, p.y, 0.72):
							return true
			"censor:margin", "censor:line":
				if int(q["done"]) == 0:
					var r := Vector2(p.x - float(q["x"]), p.y - float(q["y"]))
					var f := Vector2(q["fx"], q["fy"])
					if r.dot(f) > -0.4 and r.dot(f) < float(q["a"]) + 0.4 and absf(r.dot(f.orthogonal())) < 0.85 and float(q["t"]) > -minf(soon, 0.6):
						return true
	if boss.h2.act == null or boss.state != "act":
		return false
	var t: float = boss.h2.act["t"]
	var f: Vector2 = boss.face
	var d: Vector2 = p - boss.world
	var r := Vector2(d.dot(f), d.dot(Vector2(f.y, -f.x)))
	match str(boss.h2.acts()[boss.h2.act["i"]]["id"]):
		"cens:stroke", "cens:cross", "cens:take":
			return false
		"censor:slash":
			return t < 0.83 and t > 0.8 - soon * 1.5 and d.length() < 3.05 and r.x > -0.1 and absf(rad_to_deg(atan2(r.y, r.x))) < 58.0
		"censor:strike":
			return t < 1.0 and t > 0.9 - soon * 1.5 and r.x > -0.2 and absf(r.y) < 1.1
	return false


## WHAT A PLAYER WORKS OUT of the three acts: into the lee of a bust before the Hush; after him to the rows; a bust struck when all are shut; into a beam
## before the flood; gone, where the wet is newest. True: it is all he does now.
var _open_wait := 0.0
const MID := Vector2(33.0, 32.0)
## (for the film: the faces he strikes, one after another: at our sides of the hall, their looks across it)
const STRIKES := [5, 4, 3, 2]
var _struck := 0
var _last := false

func _acts_of_three(p: Vector2) -> bool:
	var film: bool = M._arg("barefilm") == "1"
	var L = boss.h2.light
	var id: String = str(boss.h2.acts()[boss.h2.act["i"]]["id"]) if boss.h2.act != null else ""
	var t: float = boss.h2.act["t"] if boss.h2.act != null else 0.0
	var waves: Array = M._monsters.perils.list.filter(func(q): return q.get("a1") in ["cens:hush", "cens:flood"] and int(q["done"]) == 0)
	_open_wait -= M.get_process_delta_time()
	# (for the film: his word in the brush, and it glows: he goes for it, three blows, before all else)
	var H = boss.h2.held
	var hush_soon: bool = boss.h2.phase == 1 and not M._monsters.used.has("cens_hush") and boss.h2.cds[3] < 2.4
	if film and not hush_soon and H != null and float(H["glow"]) > 0.0 and float(H["in"]) <= 0.0 and not boss.h2.hid and not id in ["cens:light", "cens:hush", "cens:flood"] and int(boss.h2.next) != 3 and waves.is_empty():
		h._turn((boss.world - p).normalized())
		if p.distance_to(boss.world) > 1.45:
			_go(boss.world - p)
		h.auto_attack = p.distance_to(boss.world) < 1.7
		return true
	# (for the film: he sees it coming, and is behind a bust on our side of the hall, where he is seen)
	if film and ((boss.h2.phase == 1 and not M._monsters.used.has("cens_hush") and boss.h2.cds[3] < 2.4 and M._monsters.used.has("censor_word")) or (boss.h2.act == null and int(boss.h2.next) == 3) or (id == "cens:hush" and t < 1.1) or waves.any(func(q): return q["a1"] == "cens:hush")):
		var g: Vector2 = L.GROUPS[7][0]
		for i in [5, 9]:
			if L.GROUPS[i][0].distance_to(p) < g.distance_to(p):
				g = L.GROUPS[i][0]
		var q: Vector2 = g + (g - boss.world).normalized() * 1.35
		# (round the bust, not against it)
		var off: Vector2 = p - g
		if off.dot((boss.world - g).normalized()) > -0.6 and off.length() < 3.2:
			var sd: Vector2 = (g - boss.world).normalized().orthogonal()
			q = g + sd * (1.7 if off.dot(sd) >= 0.0 else -1.7) - (boss.world - g).normalized() * 0.9
		if q.distance_to(p) > 0.2:
			_go(q - p)
		else:
			h._turn((boss.world - p).normalized())
		return true
	if (id == "cens:hush" and t > 0.3 and t < 1.1) or waves.any(func(q): return q["a1"] == "cens:hush"):
		var from: Vector2 = boss.world
		var best := Vector2.INF
		for g in L.GROUPS:
			var q: Vector2 = g[0] + (g[0] - from).normalized() * 1.25
			if M.map.walkable(floori(q.x), floori(q.y)) and (best == Vector2.INF or q.distance_to(p) < best.distance_to(p)):
				best = q
		if best != Vector2.INF and best.distance_to(p) < 7.0:
			if best.distance_to(p) > 0.25:
				_go(best - p)
			return true
	if (id == "cens:flood" and t > 0.25 and t < 2.2) or waves.any(func(q): return q["a1"] == "cens:flood"):
		if L.lit(p):
			return true
		var to := Vector2.INF
		for b in L.beams:
			if float(b["shut"]) >= 0.0:
				continue
			var o: Vector2 = L.GROUPS[int(b["g"])][0]
			var q: Vector2 = o + b["dir"] * clampf((p - o).dot(b["dir"]), 1.6, 14.0)
			if to == Vector2.INF or q.distance_to(p) < to.distance_to(p):
				to = q
		if to != Vector2.INF:
			_go(to - p)
			return true
		_to_bust(p)
		return true
	if id == "cens:light":
		# (between the busts at the wall's foot: from there he reaches the middle shafts)
		var to := Vector2(21.4, 31.4)
		if film:
			# (under the strokes, not behind them)
			to = Vector2(25.1, clampf(boss.world.y - 1.6, 26.0, 36.0))
		if p.distance_to(boss.world) < 2.1:
			h._turn((boss.world - p).normalized())
			h.auto_attack = true
		if p.distance_to(to) > 0.2 and int(boss.h2.act["ph"]) < 2:
			_go(to - p)
		return true
	# (for the film: while the flood lies he keeps to the look, in the middle of its lane, and goes up it to him)
	if film and not L.flood.is_empty() and float(L.flood["k"]) > 0.2 and not L.beams.is_empty():
		var b: Dictionary = L.beams[0]
		var o: Vector2 = L.GROUPS[int(b["g"])][0]
		var at: Vector2 = o + b["dir"] * clampf((p - o).dot(b["dir"]), 2.0, 14.0)
		h._turn((boss.world - p).normalized())
		if at.distance_to(p) > 0.3:
			_go(at - p)
		elif absf((boss.world - o).cross(b["dir"])) < 1.3:
			if p.distance_to(boss.world) > 1.6:
				_go(b["dir"] * signf((boss.world - p).dot(b["dir"])))
			else:
				h.auto_attack = true
		return true
	if film and boss.h2.hid and (p.distance_to(MID) > 3.5 or not _hot(p, 0.6)):
		# (he does not stand and wait: round the middle, on his guard)
		var c := p - MID
		_go(c.orthogonal().normalized() + c.normalized() * (2.2 - c.length()))
		return true
	if film and boss.h2.phase == 3 and id != "cens:blind" and not _hot(p, 0.5):
		if L.beams.is_empty() and _open_wait <= 0.0:
			return _to_bust(p) if boss.world.distance_to(MID) < 5.5 or p.distance_to(L.GROUPS[STRIKES[_struck % 4]][0]) < 4.0 else false
		# (a face looks: he leads him out into it, to the middle)
		if boss.world.distance_to(MID) > 4.0 and p.distance_to(MID) > 1.2:
			_go(MID - p)
			return true
	if boss.h2.hid:
		if _hot(p, 0.6):
			return false
		if p.distance_to(boss.world) < 1.6 and posmod(_n / 60, 3) == 0:
			h._turn((boss.world - p).normalized())
			h.auto_attack = true
		return true
	if not film and boss.h2.phase == 3 and id != "cens:blind" and L.beams.is_empty() and _open_wait <= 0.0 and not _hot(p, 0.5):
		return _to_bust(p)
	return false


func _to_bust(p: Vector2) -> bool:
	var L = boss.h2.light
	var g: Vector2 = L.GROUPS[0][0]
	for q in L.GROUPS:
		if q[0].distance_to(p) < g.distance_to(p):
			g = q[0]
	if M._arg("barefilm") == "1":
		g = L.GROUPS[STRIKES[_struck % 4]][0]
	h._turn((g - p).normalized())
	if g.distance_to(p) > 1.55:
		_go(g - p)
	else:
		h.auto_attack = true
		if not L.beams.is_empty():
			_open_wait = 4.0
			_struck += 1
	return true


var _n := 0
var _up := false

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	# (his brush pointed at him: he gives ground, and the thread is seen)
	var takes: bool = boss.h2.has_method("caught") and ((boss.h2.act == null and int(boss.h2.next) == 2) or (boss.h2.act != null and boss.h2.act["t"] < 0.62 and str(boss.h2.acts()[boss.h2.act["i"]]["id"]) == "cens:take"))
	if takes and p.distance_to(boss.world) < 4.4:
		_go((p - boss.world).normalized() + Vector2(0.5, 0.5))
		return
	if boss.h2.get("light") != null and _acts_of_three(p):
		return
	if _hot(p, 0.85 if posmod(_n / 80, 6) > 0 else 0.3):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 10):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.7):
					# (the shortest way out, but round him and not away from him)
					var cost := 0.3 * k + 0.55 * q.distance_to(boss.world)
					if M._arg("barefilm") == "1":
						cost += 0.8 * q.distance_to(MID)
					if cost < best_d:
						best_d = cost
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (he keeps below him on the screen, now on his one hand and now on the other, so that he is seen from before; whoever else stands at his elbow
	# he strikes in passing)
	var way := Vector2(1.0, 0.25).normalized() if posmod(_n / 330, 2) == 0 else Vector2(0.25, 1.0).normalized()
	# (his own fight: beside him on the screen, not between him and us, the side he is on already)
	if boss.h2.get("held") != null or boss.h2.has_method("caught"):
		way = Vector2(1.0, 0.12).normalized() if (p - boss.world).dot(Vector2(1, -1)) >= 0.0 else Vector2(0.12, 1.0).normalized()
	# (for the film: he leads him back to the middle of the hall)
	if M._arg("barefilm") == "1" and boss.world.distance_to(MID) > 2.2:
		way = (MID - boss.world).normalized()
		# (but never from behind him, up the picture: there the hero is hidden, and his face turned away)
		if way.x + way.y < 0.1:
			way = (Vector2(1, -1) if way.x - way.y >= 0.0 else Vector2(-1, 1)).normalized()
	var spot: Vector2 = boss.world + way * 1.35
	# (he does not let himself be led into a corner: he falls back to the middle of the hall, and is followed there)
	for r0 in M.map.rooms:
		if r0["kind"] == "boss":
			var mid := Vector2(float(r0["x"]) + float(r0["w"]) / 2.0, float(r0["y"]) + float(r0["h"]) / 2.0) 
			# (down the screen as far as the near wall lets them; then up the hall again with him after, and round below him once more)
			var low: float = (boss.world - mid).dot(Vector2(1, 1).normalized())
			# (his own fight: he keeps to the middle by himself)
			_up = low > (0.5 if _up else 3.0) and not boss.h2.has_method("caught")
			if _up:
				spot = boss.world - Vector2(1, 1).normalized() * 3.0
	if M._arg("barefilm") == "1" and boss.h2.act == null and boss.world.distance_to(MID) > 3.2:
		spot = boss.world + way * 2.6
	if not M.map.walkable(floori(spot.x), floori(spot.y)):
		spot = boss.world + Vector2(1, 1).normalized() * 1.35
	if boss.waits:
		return
	h._turn((boss.world - p).normalized())
	# (what is coming down on his way back is waited out where he stands)
	if p.distance_to(spot) > 0.55 and p.distance_to(boss.world) < 2.4 and _hot(spot, 0.6):
		h.auto_attack = p.distance_to(boss.world) < 1.7
		return
	if p.distance_to(spot) > 0.55:
		# (round him, not through him)
		var to: Vector2 = spot - p
		var off: Vector2 = p - boss.world
		if off.length() < 1.2 and off.dot(way) < 0.2:
			to = to.normalized() + off.normalized() * 0.9
		_go(to)
		h.auto_attack = p.distance_to(boss.world) < 1.5
		return
	h.auto_attack = true
