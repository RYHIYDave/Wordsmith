## THE MIST WOLF ON HIS FROZEN LAKE, IN THE RUNNING GAME (act1/wolf_hunt.gd; `--only=wolfseen --newfights=wolf --placesanew=9 --wolfice=1 --place=wolf_lake --shots=<dir> --phone=1266x585
## --touch=1`):
##   `--what=mist`    the mist on his lake, he before it and the hero before him, bare: for the still beside his drawn page
##   `--what=stills`  each of his moves, its sign at half its warning and its blow, and what comes of it (`--pose=a,b`: only these), bare
##   `--what=numbers` whole fights reckoned, nothing drawn (`--cls=a,b --hands=mid,never,far --n=12 --seed=`): WOLFNUM lines, one a fight, and one a hero
##   `--what=light`   he at four places of the lake, in the moon and under the ring's cloud, each with him and without: how far his lightness is from the floor's (tools/wolf_seen_light.py)
##   `--what=where`   on which places he is met: the pinewood's glade, his lake, and where the boss list leads (also with the new fights off, and out of a pack)
##   `--what=film`    one whole run for a film: he walks in, his arrival, the fight with a middling hand, his end (`--frames= --sounds=<file> --cls= --seed= --end=6`)
extends "res://scripts/check_wolf_anew.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	_season()
	if str(M._arg("what")) == "life":
		await _life()
		return
	if str(M._arg("what")) == "where":
		await _met_where()
		return
	M.go_to("wolf_lake", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "mistwolf":
			boss = m
	if boss == null or M.lake == null:
		print("WOLFSEEN WRONG: no wolf, or no lake")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match str(M._arg("what")):
		"mist":
			await _mist_still()
		"numbers":
			await _numbers()
		"strip":
			await _strip()
		"comes":
			await _comes()
		"stills":
			await _stills()
		"legs":
			await _legs()
		"light":
			await _light()
		"nooks":
			await _nooks()
		"sides":
			await _sides()
		"rolls":
			await _rolls()
		"cost":
			await _cost()
		"fall":
			await _fall()
		"film":
			await _film()


## `--what=where`: a line a place, OK or WRONG. With his new fight on: none in the glade, one on the lake, drawn from what is the lake's alone; without it: one in the glade, as today.
func _met_where() -> void:
	var Lake = load("res://scripts/snow/wolf_lake.gd")
	var Door = load("res://scripts/boss_door.gd")
	var on_: bool = Lake.WOLF_ICE
	var wrong := 0
	for q in [["floor9", 0 if on_ else 1], ["wolf_lake", 1 if on_ else -1]]:
		if q[1] < 0:
			continue
		await M.go_to(q[0], "start")
		await M._wait(1.2)
		var got: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind == "mistwolf")
		var others := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and (m.boss or m.kind in ["warchief", "stag"]):
				others[m.kind] = 1
		var drawn: Array = got.map(func(m): return "%s, of %d life" % [m.art.name, roundi(m.max_life)])
		var right: bool = got.size() == int(q[1]) and (q[0] != "wolf_lake" or got[0].art.name == "mistwolf_hunt")
		wrong += 0 if right else 1
		print("WOLFWHERE %s %s: %d of him%s; the other bosses there: %s" % ["OK" if right else "WRONG", q[0], got.size(), " (%s)" % drawn[0] if not drawn.is_empty() else "", ", ".join(others.keys())])
	var to: String = Door.place_of("mistwolf")
	var led: bool = to == ("wolf_lake" if on_ else "floor9")
	wrong += 0 if led else 1
	print("WOLFWHERE %s the boss list leads to him on %s" % ["OK" if led else "WRONG", to])
	print("WOLFWHERE done, his new fight %s: %d wrong" % ["on" if on_ else "off", wrong])


## `--what=life [--at=<place>]`: how much life he has against each hero, there (the flags of the lake off: as the live game has it).
func _life() -> void:
	for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler", "necromancer", "assassin", "cleric", "cannoneer", "gladiator", "spellslinger"]:
		M.set_class(cls, true)
		Save.restore_run(M, M.trial_run(cls, 9))
		M.loot.derive()
		M.go_to(M._arg("at") if M._arg("at") != "" else "wolf_lake", "down")
		await M._wait(0.8)
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "mistwolf":
				m.waits = false
				m.wake_up()
				await M._wait(0.2)
				print("WOLFLIFE %s %.0f" % [cls, m.max_life])


## He awake, his mist and his ice there; the hero of this class before him, unhurt.
func _on_the_ice(cls: String) -> void:
	await _as(cls)
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	M._speech = null
	h.world = M._free_near(M.lake.middle + Vector2(2.4, 1.4))
	h._place()
	boss.wake_up()
	await M._wait(0.4)
	home = boss.h2.ground.home
	# (nothing dropped over his end)
	boss.summoned = true
	boss.carries = []
	boss.xp = 0.0


## Held where he is said to be, his face this way, his picture that one.
func _held(at: Vector2, face: Vector2, list := "", i := 0) -> void:
	var W = boss.h2
	W.ph = "held"
	W.held = {"list": list, "i": i}
	boss.world = home + at
	boss.face = face.normalized()
	boss._place()


## `--what=rolls`: the hero stands still and is always as in the middle of a roll; then the same without it. None of his blows may find him in the first, nor move him, nor take his leg.
func _rolls() -> void:
	RenderingServer.render_loop_enabled = false
	for rolls in [true, false]:
		await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior")
		var W = boss.h2
		boss.life = boss.max_life * 0.45
		W.plan = ["pounce", "runby", "leg", "mist", "howl", "pounce", "ring", "leg", "runby"]
		W.to("hunt", 0.3)
		for k in W.tally:
			W.tally[k] = [0, 0]
		var t := 0.0
		var moved := 0.0
		var hauled := 0.0
		var had: float = h.life
		while t < 45.0:
			h.life = h.max_life
			h.auto_attack = false
			h.auto_dir = Vector2.ZERO
			if rolls:
				h._invuln = maxf(h._invuln, 0.2)
			var was: Vector2 = h.world
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			moved += h.world.distance_to(was)
			hauled += M.get_process_delta_time() if W.ph == "haul" else 0.0
			boss.life = boss.max_life * 0.45
			had = minf(had, h.life)
		var hits := {}
		for k in ["pounce", "runby", "leg", "mist", "ring", "ice", "after"]:
			hits[k] = W.tally[k]
		print("WOLFROLLS %s: did and hit %s; the hero moved %.1f tiles, by the leg %.1f s, his least life %d%%" % ["in a roll" if rolls else "standing", hits, moved, hauled, roundi(100.0 * had / h.max_life)])
	RenderingServer.render_loop_enabled = true


## `--what=sides --list=walk --i=0`: one of his pictures from all eight sides, and where his eyes are in it.
func _sides() -> void:
	await _on_the_ice("warrior")
	h.world = home + Vector2(3.0, 3.0)
	h._place()
	RenderingServer.render_loop_enabled = true
	for k in 8:
		for n in 12:
			boss.h2.ground.fresh()
			_held(Vector2.ZERO, Vector2.from_angle(PI / 4.0 + k * TAU / 8.0), str(M._arg("list")), int(M._arg("i")))
			for x in [2.0, 1.0, 0.0, -1.0, -2.0]:
				boss.h2.ground.part(boss.world + boss.face * x, 1.5, 1.0)
			await M.get_tree().process_frame
			_nothing_over()
		print("WOLFSIDE %d: his eyes %s" % [k, (boss._lit_f.get("lights", []) as Array).map(func(q): return "%d %d" % [q["dx"] * 2.0 * boss.look, q["dy"] * 2.0 * boss.look])])
		await _snap("side_%d" % k)


## As his drawn page's first picture has it: he comes on slowly through it, low, the hero before him.
func _mist_still() -> void:
	await _on_the_ice("warrior")
	var G = boss.h2.ground
	h.world = home + Vector2(2.0, -1.2)
	h._place()
	var keep := func() -> bool:
		h.look_want = Vector2(-104, -44)
		h.look_zoom_want = 1.0
		h._turn(Vector2(-1, 1))
		G.fresh()
		for q in [[0, Vector2(-1.4, -0.2)], [2, Vector2(1.9, 2.6)], [1, Vector2(-1.4, -4.7)]]:
			G.banks[q[0]].at = home + q[1]
			G.banks[q[0]].v = Vector2.ZERO
		for q in [[1.75, 0.55, 0.9], [1.05, 0.42, 0.7], [-1.0, 0.42, 0.7]]:
			G.part(boss.world + boss.face * q[0], q[1], q[2])
		_held(Vector2(-1.35, 0.25), Vector2(1, -1), "stalkR", int(M._arg("i")) if M._arg("i") != "" else 2)
		return false
	await _till(keep, 2.5)
	RenderingServer.render_loop_enabled = true
	for k in 3:
		keep.call()
		await M.get_tree().process_frame
		_nothing_over()
	await _snap("mist")
	# (`--n=8`: the same place so many times more, half a second apart: does it creep?)
	for i in int(M._arg("n")):
		for j in 15:
			keep.call()
			await M.get_tree().process_frame
			_nothing_over()
		await _snap("mist_%d" % (i + 1))
	print("WOLFSEEN mist: he %s, the hero %s, the eye %s" % [boss.position, h.position, h.position + h.look_up])


# --- every move, its sign and its blow ------------------------------------------------------------------------------------------------------------

## [name; what he does (plan); in his second half; where the wolf stands from the hero; what the hero does: "stand", "aside" (out of a leap's way), "seek" (goes to the true eyes), "strike";
## then the pictures: [its name, in which of his states, so many seconds into it]].
const STILLS := [
	["pounce", "pounce", false, Vector2(-3.3, -0.5), "stand", [["pounce_sign", "crouch", 0.36], ["pounce_blow", "pounce", 0.27]]],
	["skid", "pounce", false, Vector2(-3.4, 0.6), "aside", [["skid_1", "skid", 0.06], ["skid_2", "skid", 0.40], ["skid_3", "skid", 0.74], ["skid_4", "skid", 1.22]]],
	["skidround", "pounce", false, Vector2(1.0, 3.3), "aside", [["round_1", "skid", 0.10], ["round_2", "skid", 0.42], ["round_3", "skid", 0.80], ["round_4", "skid", 1.25]]],
	["runby", "runby", false, Vector2(2.4, -3.6), "stand", [["runby_round", "round", 0.6], ["runby_sign", "in", 0.16], ["runby_blow", "slash", 0.235], ["runby_after", "slash", 0.30]]],
	["mist", "mist", false, Vector2(-3.0, -1.6), "stand", [["mist_into", "into", -0.3], ["mist_sign", "bank", 0.6], ["mist_blow", "pounce", 0.13]]],
	["ring", "ring", false, Vector2(-3.0, -1.0), "stand", [["ring_shuts", "backs", 0.75], ["ring_sign", "ring", 1.35], ["ring_breath", "ring", 1.80], ["ring_fin", "ring", 2.72], ["ring_blow", "pounce", 0.15]]],
	["found", "ring", false, Vector2(-3.0, -1.0), "seek", [["found_1", "fall", 0.14], ["found_2", "fall", 0.62], ["found_3", "fall", 1.16]]],
	["howl", "howl", false, Vector2(-3.0, -2.0), "off", [["howl_1", "cry", 1.25], ["howl_cracks", "cry", 1.72], ["howl_shadow", "cry", 2.62], ["howl_strikes", "cry", 2.98], ["howl_down", "down", 0.38], ["howl_over", "over", 0.30], ["smash_sign", "crouch", 0.25], ["smash_blow", "pounce", 0.20]]],
	["leg", "leg", true, Vector2(-3.3, -0.4), "stand", [["leg_sign", "crouch", 0.36], ["leg_has", "haul", 0.34], ["leg_drags", "haul", 0.95]]],
	["second", "howl", true, Vector2(-3.0, -2.0), "off", [["second_howl", "cry", 1.5], ["second_ice", "cry", 2.9]]],
	["end", "pounce", false, Vector2(-3.3, -0.5), "kill", [["end_1", "stands", 0.55], ["end_2", "goes", 0.95], ["end_3", "goes", 1.50], ["end_4", "hangs", 0.40]]],
]


## `--what=stills --pose=pounce,ring`: each of STILLS staged, and pictured in the running game, bare.
func _stills() -> void:
	RenderingServer.render_loop_enabled = false
	await _on_the_ice(M._arg("cls") if M._arg("cls") != "" else "warrior")
	var W = boss.h2
	for q in STILLS:
		if M._arg("pose") != "" and not str(q[0]) in str(M._arg("pose")).split(","):
			continue
		seed(int(M._arg("luck")) if M._arg("luck") != "" else 7)
		_as_it_was(W, q[2])
		h.world = M._free_near(home + ({"skidround": Vector2(0.6, -0.6), "skid": Vector2(0.4, -1.5), "found": Vector2(-0.9, 1.7), "end": Vector2(0.2, 1.4), "ring": Vector2(0.0, 1.2)}.get(q[0], Vector2(1.2, 1.0))))
		h._place()
		if q[0] == "skid":
			W.skids.push_front("skidL")
		for i in 24:
			boss.world = h.world + q[3]
			boss.face = (h.world - boss.world).normalized()
			h._turn((boss.world - h.world).normalized())
			await M.get_tree().process_frame
		W.plan = [q[1]]
		boss.world = h.world + q[3]
		boss.face = (h.world - boss.world).normalized()
		W._next(boss, h)
		var i := 0
		var u := 0.0
		_way = -1.0 if q[0] == "skid" else 1.0
		while i < q[5].size() and u < 16.0:
			var p: Array = q[5][i]
			var at_: float = _still_at(W, str(p[1]))
			var due: bool = at_ >= absf(float(p[2])) - 0.02
			RenderingServer.render_loop_enabled = at_ >= absf(float(p[2])) - 0.09
			await M.get_tree().process_frame
			u += M.get_process_delta_time()
			_nothing_over()
			_does(str(q[4]), W)
			if M._arg("trace") == "2" and W.ph == "haul":
				print("WOLFTRACE %.2f haul %.2f he %s facing %s, drags %s, the hero %s, turn %d" % [u, W.pt, (boss.world - home).snapped(Vector2(0.01, 0.01)), boss.face.snapped(Vector2(0.01, 0.01)), W._drag.snapped(Vector2(0.01, 0.01)), (h.world - home).snapped(Vector2(0.01, 0.01)), int(W.turn)])
			if M._arg("trace") == "1" and not boss.dead and W.ph != _ph_was:
				_ph_was = W.ph
				print("WOLFTRACE %.2f %s (%s), he %s, the hero %s, used and hit %s" % [u, W.ph, W.now, (boss.world - home).snapped(Vector2(0.1, 0.1)), (h.world - home).snapped(Vector2(0.1, 0.1)), W.tally["leg"]])
			if due:
				await _snap(str(p[0]))
				var z: float = boss.get_global_transform_with_canvas().get_scale().x
				var he: Vector2 = boss.get_global_transform_with_canvas().origin
				var me: Vector2 = h.get_global_transform_with_canvas().origin
				print("WOLFSEEN still %s: %s %.2f, he %s, the hero %s" % [p[0], p[1], at_, (boss.world - home).snapped(Vector2(0.1, 0.1)), (h.world - home).snapped(Vector2(0.1, 0.1))])
				# (where they stand in the picture: tools/wolf_seen_pages.py)
				_where_at[p[0]] = [roundi(he.x), roundi(he.y - boss._lift * z), roundi(me.x), roundi(me.y), snappedf(z, 0.01)]
				i += 1
		RenderingServer.render_loop_enabled = false
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if i < q[5].size():
			print("WOLFSEEN WRONG: %s never came" % q[5][i][0])
	var f := FileAccess.open(dir + "/where.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(_where_at))
	f.close()
	print("WOLFSEEN stills done")


var _where_at := {}
var _ph_was := ""


## `--what=cost`: how long one picture of the lake takes to draw here, with all of it, without the mist, without the wolf: only what one is to the other counts (this machine has no
## graphics card).
func _cost() -> void:
	await _on_the_ice("warrior")
	var W = boss.h2
	var v: RID = M.get_viewport().get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(v, true)
	RenderingServer.render_loop_enabled = true
	h.world = M._free_near(home + Vector2(1.6, 0.6))
	h._place()
	for turn_ in 3:
		for what in ["all of it", "no mist", "no wolf"]:
			# (by the layer they are drawn on: the game says anew each frame whether they are visible)
			for b in W.ground.banks:
				for r in b.tongues:
					r[0].visibility_layer = 0 if what == "no mist" else 1
			boss.visibility_layer = 0 if what == "no wolf" else 1
			var sum := 0.0
			for i in 34:
				_held(Vector2(-1.35, 0.25), Vector2(1, -1), "stalkR", i % 16)
				_nothing_over()
				await RenderingServer.frame_post_draw
				if i >= 8:
					sum += RenderingServer.viewport_get_measured_render_time_gpu(v) + RenderingServer.viewport_get_measured_render_time_cpu(v)
			if turn_ == 0:
				await _snap("cost_" + what.replace(" ", "_"))
			print("WOLFCOST %s: %.1f ms a picture" % [what, sum / 26.0])
	boss.visibility_layer = 1


## `--what=fall --n=40`: he howls so often, the hero each time somewhere else and out from under what falls: over how many blocks does he come down, does the ice strike, and how long is he behind
## a piece that is still falling?
func _fall() -> void:
	await _on_the_ice(M._arg("cls") if M._arg("cls") != "" else "warrior")
	var W = boss.h2
	var over := [0, 0, 0]
	var behind := []
	var crouched := [0, 0, 0]
	var long := []
	var n: int = int(M._arg("n")) if M._arg("n") != "" else 40
	for k in n:
		seed(k * 7 + 1 + int(M._arg("luck")) * 1000)
		_as_it_was(W, k % 2 == 1)
		h.world = M._free_near(home + Vector2.from_angle(randf() * TAU) * randf_range(0.5, 5.0))
		h._place()
		boss.world = M._free_near(h.world + Vector2.from_angle(randf() * TAU) * 3.0)
		boss.face = (h.world - boss.world).normalized()
		W.broke = k % 2
		W.plan = ["howl"]
		var was: int = W.tally["over"][0]
		W._next(boss, h)
		var u := 0.0
		var hid := 0.0
		var cried := 0.0
		_way = 1.0 if k % 4 < 2 else -1.0
		while u < 14.0 and not W.ph in ["skid", "haul"]:
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			u += dt
			_does("off", W)
			if W.ph in ["cry", "down"]:
				cried += dt
				if _covered(W) >= 3:
					hid += dt
			elif W.ph == "crouch" and W.pt < dt * 0.5:
				var on: float = W._behind_ice(boss.world, h.world - boss.world)
				crouched[0 if on < 0.8 else 1 if on < 3.0 else 2] += 1
		h.auto_dir = Vector2.ZERO
		over[mini(2, W.tally["over"][0] - was)] += 1
		if M._arg("trace") != "":
			var up: float = Iso.to_screen(W.ground.rock.x, W.ground.rock.y).x
			print("WOLFWAY %d: %s; the hero %d" % [k, W._hops.map(func(q): return "%d" % roundi(Iso.to_screen(q[0].x, q[0].y).x - up)), roundi(h.position.x - up)])
		behind.append(snappedf(hid, 0.01))
		long.append(snappedf(cried, 0.01))
	print("WOLFFALL %d howls: over no block %d, over one %d, over two %d; behind a piece that falls %.2f s at most, %.3f as a rule; from his cry to the lake %.2f to %.2f s; the ice came down %d times and struck %d" % [n, over[0], over[1], over[2], behind.max(), behind.reduce(func(a, b): return a + b) / n, long.min(), long.max(), W.tally["ice"][0], W.tally["ice"][1]])
	print("WOLFFALL as he sinks for his leap the ice hides nothing of him %d times, a part %d, more than half %d; he goes through a block %d times of %d" % (crouched + [W.tally["blocks"][0], n]))
	print("WOLFFALL behind it: %s; how high the pieces' tops are: %s" % [behind, range(M.lake.land["ice"].size()).map(func(q): return W.ice.top_of(q))])


## How many of eight places on him lie behind a piece of ice that is still coming down.
func _covered(W) -> int:
	var most := 0
	var f: Vector2 = Iso.to_screen(boss.face.x, boss.face.y).normalized()
	for b in W.ice.blocks:
		if not is_instance_valid(b) or b.state != "comes" or b.pic.get_parent() != b or boss.z_index > b.z_index:
			continue
		var on := 0
		for k in [70.0, 42.0, 14.0, -18.0]:
			for y in [36.0, 58.0]:
				on += 1 if b.covers(boss.position + f * k - Vector2(0, y + W.lift_alive(boss)) - b.pic.position) else 0
		most = maxi(most, on)
	return most


## The lake as it was: no ice on it, his mist where it lies, he and the hero whole.
func _as_it_was(W, second: bool) -> void:
	for c in W.ice.get_children():
		if c.has_method("add") and c.has_method("begin"):
			c.queue_free()
	W.ice._score = null
	for b in W.ice.blocks:
		if is_instance_valid(b):
			b.queue_free()
	W.ice.blocks.clear()
	for f in W.ice.feet:
		if is_instance_valid(f):
			f.queue_free()
	W.ice.feet.clear()
	W._shut()
	W._let_go(boss, h)
	W.ground.let_go()
	M.lake.cloud(false)
	boss.life = boss.max_life * (0.45 if second else 1.0)
	h.life = h.max_life
	h.unhurt = true
	W.to("hunt", 99.0)
	W.now = "hunt"
	W.skids.clear()


## `--what=nooks`: set down on every place of the lake that a leap or a skid may leave him on (a quarter of a tile apart), and told to run: does he come away from each?
func _nooks() -> void:
	await _on_the_ice("warrior")
	var W = boss.h2
	var tried := 0
	var stuck := []
	for gy in range(-44, 45):
		for gx in range(-44, 45):
			var p: Vector2 = home + Vector2(gx, gy) * 0.25
			if not W.ok(boss, p, 0.4):
				continue
			tried += 1
			var worst := 0.0
			for k in 4:
				boss.world = p
				boss.face = Vector2.from_angle(k * PI / 2.0 + 0.4)
				W.turn = 1.0
				W._barred = 0.0
				W._out = Vector2.INF
				var on := 0.0
				for i in 45:
					# (as he runs round: a way he wants, turned to it, and on)
					var u: Vector2 = (home - boss.world).normalized().rotated(PI / 2.0 * (1.0 if k % 2 else -1.0))
					W._steer(boss, W._free_way(boss, u, 2.0), 5.4, 1.0 / 30.0)
					W._go(boss, 8.2, 1.0 / 30.0, 3.7)
					on = maxf(on, W._barred)
				worst = maxf(worst, on)
			if worst > 0.5:
				stuck.append([(p - home).snapped(Vector2(0.01, 0.01)), snappedf(worst, 0.01)])
	print("WOLFNOOKS of %d places %d hold him over half a second: %s" % [tried, stuck.size(), stuck.slice(0, 30)])


## `--what=light`: he stands there; the same picture without him (his shadow stays).
func _light() -> void:
	RenderingServer.render_loop_enabled = false
	await _on_the_ice("warrior")
	var W = boss.h2
	for dark in [false, true]:
		M.lake.cloud(dark)
		for q in [["middle", Vector2(-1.0, -0.5)], ["left", Vector2(-3.4, 1.2)], ["right", Vector2(2.6, -3.0)], ["near", Vector2(1.8, 1.6)]]:
			h.world = M._free_near(home + q[1] + Vector2(3.2, 1.0))
			h._place()
			for i in 45:
				_held(q[1], Vector2(1, 0), "stalkR", 4)
				h.look_want = Vector2(0, -44)
				h.look_zoom_want = 1.0
				await M.get_tree().process_frame
			RenderingServer.render_loop_enabled = true
			for i in 3:
				_held(q[1], Vector2(1, 0), "stalkR", 4)
				_nothing_over()
				await M.get_tree().process_frame
			# (all else stands still between the two)
			M.get_tree().paused = true
			for him in [true, false]:
				boss._sprite.visible = him
				await M.get_tree().process_frame
				await _snap("%s_%s_%s" % ["cloud" if dark else "moon", q[0], "with" if him else "without"])
			M.get_tree().paused = false
			RenderingServer.render_loop_enabled = false
			boss._sprite.visible = true
	M.lake.cloud(false)
	print("WOLFSEEN light done")


## `--what=legs`: he has the hero by the leg, seen from each of the eight sides, a moment after the bite and as he drags.
func _legs() -> void:
	RenderingServer.render_loop_enabled = false
	await _on_the_ice(M._arg("cls") if M._arg("cls") != "" else "warrior")
	var W = boss.h2
	for k in 8:
		var f := Vector2.from_angle(k * TAU / 8.0)
		W._let_go(boss, h)
		W.ground.let_go()
		h.unhurt = true
		boss.life = boss.max_life * 0.45
		h.world = M._free_near(home + Vector2(-0.3, -0.6) + f * 0.8)
		h._place()
		for i in 20:
			W.to("hunt", 99.0)
			boss.world = h.world - f * 2.4
			boss.face = f
			await M.get_tree().process_frame
		W.now = "leg"
		W.turn = 1.0
		boss.world = h.world - f * 2.3
		boss.face = f
		var had: bool = W._grab(boss, h)
		var u := 0.0
		for T in [0.13, 0.9]:
			while W.ph == "haul" and W.pt < T:
				RenderingServer.render_loop_enabled = W.pt > T - 0.12
				await M.get_tree().process_frame
				_nothing_over()
				u += M.get_process_delta_time()
			RenderingServer.render_loop_enabled = true
			await _snap("leg_%d_%s" % [k, "has" if T < 0.5 else "drags"])
			var J: Array = W._paws["jaws"][posmod(floori(W.gt * 20.0), 16)]
			var way := Vector2.from_angle(roundf(boss.face.angle() / (PI / 4.0)) * PI / 4.0)
			var at_: Vector2 = boss.world + way * float(J[0]) + W._left_of(way) * float(J[1])
			print("WOLFSEEN leg %d %s: %s, ph %s %.2f, the leg %.2f tiles from his jaws, side %s" % [k, T, had, W.ph, W.pt, h.world.distance_to(at_), boss.art.EIGHT_ORDER[boss.art.eight_side(boss.face.x, boss.face.y)]])
		RenderingServer.render_loop_enabled = false
	W._let_go(boss, h)


## How far into `what` he is; less than nothing: not in it.
func _still_at(W, what: String) -> float:
	if boss.dead:
		for n in W.ground.get_children():
			if n.has_method("_lands"):
				return n.since if n.at == what else -1.0
		return -1.0
	if what in ["round", "in", "slash"]:
		return (W._arc if what == "slash" else W._in_for if what == "in" else W.pt) if W.ph == "runby" and W._phase == what else -1.0
	if what == "into":
		return W._gone if W.ph == "into" else -1.0
	if what == "over":
		return W.pt if W.ph == "down" and W._hop == 1 else -1.0
	return W.pt if W.ph == what else -1.0


## What the hero does in a still.
func _does(how: String, W) -> void:
	var d: Vector2 = boss.world - h.world
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.life = h.max_life
	if boss.dead:
		return
	h._turn(d.normalized())
	match how:
		"aside":
			if W.ph == "crouch" and W.pt > W.POUNCE["sinks"] - 0.24 or W.ph == "pounce":
				_aside(d if W.ph == "crouch" else W.from - h.world)
		"seek":
			if W.ph == "ring" and W.pt > W.RING["tells"] + 0.25:
				var e: Vector2 = W._pair_at(0) - h.world
				h._turn(e.normalized())
				if e.length() > 1.9:
					_go(e)
				h.auto_attack = e.length() < 2.4
		"off":
			var b = _under(h.world)
			if b != null and b.t > 0.55:
				_go(h.world - b.world if h.world.distance_to(b.world) > 0.15 else Vector2(1, -1))
		"kill":
			if W.ph == "pounce" and W.pt > 0.15:
				boss.hurt(1e9)


# --- he walks in, and it comes -----------------------------------------------------------------------------------------------------------------

## The hero of this class sets out from the lake's near bank, and goes on till his arrival has begun; to the end of it.
func _walks_in(cls: String) -> void:
	await _as(cls)
	h.unhurt = true
	_alone()
	_taught()
	M._speech = null
	h.world = M._free_near(M.lake.middle + Vector2(5.6, 3.6))
	h._place()
	h.face = (boss.world - h.world).normalized()


func _till_it_fights() -> float:
	var w := 0.0
	while w < 20.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		if h.scene_on:
			h.auto_dir = Vector2.ZERO
		elif boss.cine == null:
			_go(M.lake.middle + Vector2(0.6, 1.2) - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	return w


## `--what=comes --every=0.2`: his arrival, a picture so often.
func _comes() -> void:
	RenderingServer.render_loop_enabled = false
	await _walks_in(M._arg("cls") if M._arg("cls") != "" else "warrior")
	await M._wait(0.8)
	_every = float(M._arg("every")) if M._arg("every") != "" else 0.2
	_next_at = float(M._arg("from")) if M._arg("from") != "" else 0.0
	_gone_by = 0.0
	var w := await _till_it_fights()
	print("WOLFSEEN his arrival: %.1f s, then he is at %s, %s, %.1f tiles from the hero" % [w, boss.world, boss.h2.ph, boss.world.distance_to(h.world)])
	var u := 0.0
	while u < 1.0:
		await _frame()
		u += M.get_process_delta_time()
	_every = 0.0
	RenderingServer.render_loop_enabled = true


## ONE WHOLE RUN FOR A FILM: he walks in, his arrival, the fight with a middling hand and his whole life, his end.
func _film() -> void:
	if M._arg("barefilm") == "1":
		var b := Bare.new()
		b.of = self
		M.add_child(b)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	RenderingServer.render_loop_enabled = DisplayServer.get_name() != "headless"
	# (`--musicto=<wav>`: the music alone, of the same run: a bus of its own behind the music's, as check_crier_fight.gd has it)
	var rec: AudioEffectRecord = null
	if M._arg("musicto") != "":
		rec = AudioEffectRecord.new()
		AudioServer.add_bus(1)
		AudioServer.set_bus_name(1, "MusicTap")
		AudioServer.set_bus_send(AudioServer.get_bus_index("Music"), "MusicTap")
		AudioServer.add_bus_effect(1, rec)
	await _walks_in(cls)
	await M._wait(3.0)
	M.sfx.heard.clear()
	M.lake.wished.clear()
	_film_from = Engine.get_process_frames()
	print("WOLFFILM FROM %d" % _film_from)
	if rec != null:
		rec.set_recording_active(true)
	var w := await _till_it_fights()
	home = M.lake.middle
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	_hand = M._arg("hands") if M._arg("hands") != "" else "mid"
	_plainly = true
	if M._arg("plan") != "":
		boss.h2.plan = Array(str(M._arg("plan")).split(","))
	# (no drops over its end: held back for the film)
	boss.summoned = true
	boss.carries = []
	boss.xp = 0.0
	print("WOLFFILM THE FIGHT FROM %.1f s, [%.2f]" % [w, (Engine.get_process_frames() - _film_from) / 30.0])
	await _one(float(M._arg("secs")) if M._arg("secs") != "" else 110.0, true)
	if rec != null:
		rec.set_recording_active(false)
		rec.get_recording().save_to_wav(M._arg("musicto"))
		print("WOLFFILM its music kept, the master's at %.2f dB" % AudioServer.get_bus_volume_db(0))
	if M._arg("sounds") != "":
		var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
		f.store_string("[\n" + ",\n".join(_list_of.map(func(q): return JSON.stringify(q))) + "\n]\n")
		f.close()


# --- a strip of a fight as it is played ---------------------------------------------------------------------------------------------------------

var _every := 0.0
var _next_at := 0.0
var _gone_by := 0.0
var _strip_n := 0


## `--what=strip --every=0.25 --secs=12 --plan=pounce,ring --cls= --hands=`: a picture so often, bare; `--from=`: only from then on.
func _strip() -> void:
	RenderingServer.render_loop_enabled = false
	await _begin(M._arg("cls") if M._arg("cls") != "" else "warrior")
	_hand = M._arg("hands") if M._arg("hands") != "" else "mid"
	_plainly = true
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	if M._arg("plan") != "":
		boss.h2.plan = Array(str(M._arg("plan")).split(","))
	boss.h2.to("hunt", float(M._arg("wait")) if M._arg("wait") != "" else 0.5)
	_every = float(M._arg("every")) if M._arg("every") != "" else 0.25
	_next_at = float(M._arg("from")) if M._arg("from") != "" else 0.0
	_gone_by = 0.0
	await _one(float(M._arg("secs")) if M._arg("secs") != "" else 12.0, true)
	_every = 0.0
	RenderingServer.render_loop_enabled = true


func _frame() -> void:
	if _every <= 0.0:
		await super._frame()
		return
	h.touch_aim.clear()
	var due: bool = _gone_by + 0.04 >= _next_at
	# (nothing drawn but what is kept; two pictures, for what is painted into a small one first)
	RenderingServer.render_loop_enabled = _gone_by + 0.075 >= _next_at
	await M.get_tree().process_frame
	_gone_by += M.get_process_delta_time()
	_nothing_over()
	if due:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/s_%03d.jpg" % [dir, _strip_n], 0.92)
		if is_instance_valid(boss):
			print("WOLFSTRIP %03d at %.2f: %s %.2f %s" % [_strip_n, _gone_by, boss.h2.ph, boss.h2.pt, boss.h2.shown(boss)])
		_strip_n += 1
		_next_at += _every


# --- the hands that play it ---------------------------------------------------------------------------------------------------------------------

var _way := 1.0
var _late_by := 0.0
var _find := 0
var _find_out := true
## (a film's first picture: the seconds in [ ] are the film's own, for the game stands still a moment at a hard blow and the film does not)
var _film_from := 0
## (how long the hero was within 4.5 tiles of him, within 6, further; how far he shoots)
var _offs := [0.0, 0.0, 0.0]
var _reach := 9.0
## (how long he and the hero are in the picture, he whole, of all the time he is to be seen; how long he is not: now, at most)
var _edge := [0.0, 0.0, 0.0, 0.0]
## (how long he goes round him at a stretch: now, at most)
var _rounds := 0.0
var _most_round := 0.0


## On the lake, the hero of this class before him, both whole, he awake and going round him.
func _begin(cls: String) -> void:
	h = M.hero
	if cls != h.cls or not is_instance_valid(boss) or boss.dead or boss.life < boss.max_life:
		M.set_class(cls, true)
		Save.restore_run(M, M.trial_run(cls, 9))
		M.loot.derive()
		M.go_to("wolf_lake", "down")
		await M._wait(0.6)
		h = M.hero
		boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "mistwolf":
				boss = m
	await _on_the_ice(cls)
	h.world = M._free_near(home + Vector2(1.0, 0.8))
	h._place()
	boss.world = M._free_near(h.world + Vector2(-3.8, -0.6))
	boss.life = boss.max_life
	boss.h2.to("hunt", 1.0)
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.auto_attack = false
	h.auto_whirl = false


## One fight, `secs` at most: how it went. `says`: each thing he does as it begins.
func _one(secs: float, says: bool) -> Dictionary:
	var t := 0.0
	var was := ""
	var cls: String = h.cls
	# (how near he stands to strike: as check_boss_profile.gd's players)
	_near = 1.5 if cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"] else 4.5
	if h.kit != null:
		_near = minf(_near, float(h.kit._def(0).get("range", _near)) - 0.3)
	_near = maxf(_near, 1.2)
	var far: bool = _near > 3.0
	_near = 1.7 if cls == "brawler" else _near + boss.r
	var has: float = h.life + h.barrier
	_most = 0.0
	_spins = 0
	_spun = 0.0
	_flasks = 0
	_least = 1.0
	_by = {}
	_long = {}
	_had = boss.life
	_offs = [0.0, 0.0, 0.0]
	_edge = [0.0, 0.0, 0.0, 0.0]
	_rounds = 0.0
	_most_round = 0.0
	_shares.clear()
	_reach = float(h.kit._def(0).get("range", 7.0)) if h.kit != null else 9.0
	var W = boss.h2
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _frame()
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		# (`--kill=pounce`: he falls in this)
		if M._arg("kill") == W.ph and W.pt > (0.16 if W.ph == "pounce" else 0.3):
			boss.hurt(1e9)
		var now: float = h.life + h.barrier
		_most = maxf(_most, (has - now) / (h.max_life + h.max_barrier))
		has = now
		_least = minf(_least, now / (h.max_life + h.max_barrier))
		_offs[0 if h.world.distance_to(boss.world) < 4.5 else 1 if h.world.distance_to(boss.world) < 6.0 else 2] += M.get_process_delta_time()
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			_flasks += 1
		var doing: String = W.ph + (" " + W._phase if W.ph == "runby" else "")
		if boss.life < _had:
			_by[W.ph] = float(_by.get(W.ph, 0.0)) + _had - boss.life
		_had = boss.life
		_long[W.ph] = float(_long.get(W.ph, 0.0)) + M.get_process_delta_time()
		if doing != was:
			was = doing
			# (he steps aside, or strikes it as it comes; as often as one time in four he sees it too late for either)
			if W.ph in ["crouch", "bank", "ring", "down"] or doing == "runby in":
				var luck := randf()
				_mind = "late" if luck < 0.23 else "aside" if luck < (0.86 if doing == "runby in" else 0.92) else "wait"
				if _plainly and W.now == "leg" and W.tally["leg"][1] == 0:
					_mind = "late"
				_way = 1.0 if randf() < 0.5 else -1.0
				_late_by = randf_range(0.16, 0.34)
				# (one time in two he sees at once which of them he is; else he takes another for it, and one time in two that is too late)
				_find = 0 if randf() < 0.5 else randi_range(1, 5)
				_find_out = randf() < 0.5
				if _plainly and W.ph == "ring":
					# (for a film: found the first time, not the second)
					_find = 0 if W.tally["found"][1] == 0 else 3
			if says:
				print("WOLFPLAY   %.1f s: %s (%s%s); [%.2f] %s; its life %d%%, the hero's %d%%" % [t, doing, W.now, " " + W.skid if W.ph == "skid" else "", (Engine.get_process_frames() - _film_from) / 30.0, _mind, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life)])
		if says and Engine.get_process_frames() % 15 == 0:
			_shares.append(_mist_share())
			if _shares[-1] >= _shares.max():
				_most_at = "%s %.1f" % [doing, W.pt]
		# (he, whole, and the hero in the picture: a box as long and as high as he is)
		if not W.gone():
			var X: Transform2D = boss.get_global_transform_with_canvas()
			var z: float = X.get_scale().x
			var see := Rect2(Vector2.ZERO, boss.get_viewport_rect().size)
			var box := Rect2(X.origin + Vector2(-92.0, -112.0 - boss._lift) * z, Vector2(184.0, 118.0) * z)
			var in_: bool = box.intersection(see).get_area() > 0.88 * box.get_area() and see.has_point(h.get_global_transform_with_canvas().origin)
			_edge[0] += M.get_process_delta_time() if in_ else 0.0
			_edge[1] += M.get_process_delta_time()
			_edge[2] = 0.0 if in_ else _edge[2] + M.get_process_delta_time()
			_edge[3] = maxf(_edge[3], _edge[2])
			if M._arg("trace") == "4" and Engine.get_process_frames() % 20 == 0:
				print("WOLFEDGE he at %s, size %.2f, the hero at %s, the picture %s: %s" % [X.origin.round(), z, h.get_global_transform_with_canvas().origin.round(), see.size, in_])
		# (goes round him too long without a strike: where they are)
		_rounds = _rounds + M.get_process_delta_time() if W.ph == "hunt" else 0.0
		_most_round = maxf(_most_round, _rounds)
		if _rounds > 3.0 and fmod(_rounds, 1.0) < 0.034:
			print("WOLFLONG %.1f s: %.1f s round him (%s), he %s facing %s, the hero %s, %.1f apart, turn %d, free %s" % [t, _rounds, W.now, (boss.world - home).snapped(Vector2(0.1, 0.1)), boss.face.snapped(Vector2(0.1, 0.1)), (h.world - home).snapped(Vector2(0.1, 0.1)), h.world.distance_to(boss.world), int(W.turn), W.ok(boss, boss.world + boss.face * 0.8, 0.5)])
		# (`--trace=3`: what cuts the bank he is in, tiles from its middle)
		if M._arg("trace") == "3" and W.ph == "bank" and Engine.get_process_frames() % 4 == 0:
			var G = W.ground
			var K: float = 45.25 * G.PX
			print("WOLFCUTS %.2f the hero %s; cuts %s; parted %s" % [W.pt, ((G.on(h.world) - G.on(W.bank.at)) / K).snapped(Vector2(0.1, 0.1)), G.cuts.map(func(c): return [((c[0] - G.on(W.bank.at)) / K).snapped(Vector2(0.1, 0.1)), ((c[1] - G.on(W.bank.at)) / K).snapped(Vector2(0.1, 0.1)), snappedf(c[2] / K, 0.1), snappedf(c[3], 0.1), snappedf(c[4], 0.1), c[6]]), G.parted.map(func(c): return [((c[0] - G.on(W.bank.at)) / K).snapped(Vector2(0.1, 0.1)), snappedf(c[1] / K, 0.1)]).filter(func(c): return c[0].length() < 5.0)])
		# (he comes on no more: where, and what bars him)
		if W._barred > 0.4 and fmod(W._barred, 0.5) < 0.034:
			print("WOLFBARRED %.1f s: %.1f s (%s, %s), he %s facing %s, turn %d, the hero %s; he has room %s, pace %.2f, free way %s, the nearest room %s; blocks %s" % [t, W._barred, doing, W.now, (boss.world - home).snapped(Vector2(0.01, 0.01)), boss.face.snapped(Vector2(0.01, 0.01)), int(W.turn), (h.world - home).snapped(Vector2(0.1, 0.1)), W.ok(boss, boss.world), boss.slow(), W._free_way(boss, boss.face).snapped(Vector2(0.01, 0.01)), (W._room(boss) - home).snapped(Vector2(0.01, 0.01)), W.ice.blocks.filter(func(b): return is_instance_valid(b)).map(func(b): return (b.world - home).snapped(Vector2(0.1, 0.1))) if W.ice != null else []])
		# (`--trace=1`: where both are, twice a second)
		if M._arg("trace") == "1" and Engine.get_process_frames() % 15 == 0:
			print("WOLFTRACE %.1f %s %.2f (%s), he %s, the hero %s, %.1f apart, turn %d, fast %s" % [t, doing, W.pt, W.now, (boss.world - home).snapped(Vector2(0.1, 0.1)), (h.world - home).snapped(Vector2(0.1, 0.1)), h.world.distance_to(boss.world), int(W.turn), W._fast])
		if _hand == "never":
			_think_never(t, far)
		elif far:
			_think_far(t)
		else:
			_think(t, false)
		if _plainly and h.auto_whirl:
			if _spins >= 2 or _spun > 3.0 or not W.ph in ["fall", "skid"]:
				h.auto_whirl = false
				h.auto_attack = true
			else:
				_spun += M.get_process_delta_time()
		if _plainly and not h.auto_whirl and _spun > 0.0:
			_spins += 1
			_spun = 0.0
		if h.cls == "tinkerer":
			h.auto_whirl = fmod(t, 5.0) < 0.1 and W.ph != "haul"
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var won: bool = not is_instance_valid(boss) or boss.dead
	if says:
		var S: Dictionary = W.secs
		print("WOLFPLAY its end at [%.2f]" % ((Engine.get_process_frames() - _film_from) / 30.0))
		print("WOLFPLAY %.1f s: %s; its life %d%%; the hero's %d%%; the hardest blow %d%%; flasks %d; used and hit %s" % [t, "DEAD" if won else ("the hero fell" if not h.alive else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), roundi(100.0 * _most), _flasks, W.tally])
		print("WOLFSECS of %.1f s: whole %d%%, hidden %d%% (%.1f s at most at a stretch), only his back %d%%, lying %d%%, skidding %d%%, open %d%%" % [S["all"], roundi(100.0 * S["seen"] / S["all"]), roundi(100.0 * S["hidden"] / S["all"]), S["most_hidden"], roundi(100.0 * S["part"] / S["all"]), roundi(100.0 * S["lies"] / S["all"]), roundi(100.0 * S["skids"] / S["all"]), roundi(100.0 * S["open"] / S["all"])])
		print("WOLFSECS both of them in the picture, he whole, %d%% of the time he is to be seen; not, %.1f s at most at a stretch" % [roundi(100.0 * _edge[0] / maxf(0.1, _edge[1])), _edge[3]])
		if not _shares.is_empty():
			print("WOLFMIST lies over %d%% of the picture as a rule, %d%% at most (%s)" % [roundi(100.0 * _shares.reduce(func(a, b): return a + b) / _shares.size()), roundi(100.0 * _shares.max()), _most_at])
		var u := 0.0
		var goes := ""
		while won and u < (float(M._arg("end")) if M._arg("end") != "" else 0.0):
			await _frame()
			u += M.get_process_delta_time()
			var e = W.ending if is_instance_valid(W) else null
			if e != null and is_instance_valid(e) and e.at != goes:
				goes = e.at
				print("WOLFEND %s at [%.2f]" % [goes, (Engine.get_process_frames() - _film_from) / 30.0])
	return {"t": t, "won": won, "fell": not h.alive, "left": 100.0 * h.life / h.max_life, "boss": 100.0 * maxf(0.0, boss.life) / boss.max_life, "most": 100.0 * _most, "least": 100.0 * _least, "flasks": _flasks, "tally": W.tally.duplicate(true), "secs": W.secs.duplicate()}


## HOW MUCH OF THE PICTURE HIS MIST LIES OVER now, 0 to 1: counted on squares of eight dots, by the banks' own heights (snow/wolf_mist.gd).
var _heights: Image = null
var _shares: Array = []
var _most_at := ""


func _mist_share() -> float:
	var G = boss.h2.ground
	if G == null or not is_instance_valid(G):
		return 0.0
	if _heights == null:
		_heights = (load(G.SHEET) as Texture2D).get_image()
		if _heights.is_compressed():
			_heights.decompress()
	var T: Transform2D = M._monsters.stands.get_global_transform_with_canvas()
	var see: Vector2 = h.get_viewport_rect().size
	var k: float = 8.0 * T.get_scale().x
	var on := {}
	# (how much of it there is before it is cut or parted round the hero: that comes off)
	var S: Dictionary = G.lake.land_mist["tongue"]
	for b in G.banks:
		for i in b.tongues.size():
			var q: Array = b.tongues[i]
			if not q[0].visible:
				continue
			var have: float = q[0].material.get_shader_parameter("have")
			var high: float = q[0].material.get_shader_parameter("high")
			var c: Vector2 = q[0].material.get_shader_parameter("cell")
			for y in range(4, int(S["h"]), 8):
				for x in range(4, int(S["w"]), 8):
					if _heights.get_pixel(int(c.x) + x, int(c.y) + y).r <= 1.0 - have:
						continue
					var up: float = (float(S["foot"]) - y) * (high if y < float(S["foot"]) else 1.0)
					var p: Vector2 = T * (q[0].position + Vector2(x - float(S["w"]) / 2.0, -up))
					if p.x >= 0.0 and p.y >= 0.0 and p.x < see.x and p.y < see.y:
						on[Vector2i((p / k).floor())] = true
	return on.size() * k * k / (see.x * see.y)


## One who has never learned it: goes at him wherever he is to be seen, and strikes.
func _think_never(_t: float, far: bool) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	h.auto_attack = false
	if W.gone() or W.ph in ["up", "cry", "down"] and not far:
		return
	h._turn(d.normalized())
	if d.length() > _near and W.ph != "haul":
		_go(d)
	h.auto_attack = d.length() < _near + 0.6 or W.ph == "haul"
	h.auto_whirl = h.auto_attack


## Across the way he comes, to the side where there is room.
func _aside(d: Vector2) -> void:
	for s in [_way, -_way]:
		var w: Vector2 = d.normalized().rotated(PI / 2.0 * s + 0.25 * s)
		if W_ok(h.world + w * 1.1) and W_ok(h.world + w * 0.5):
			_go(w)
			return
	_go(-d)


## Out of the way of one who runs by: to the side he is on already, away from the wolf's line; one time in five across it.
func _from_his_line(W) -> void:
	var l: Vector2 = W._left_of(boss.face)
	var s := 1.0 if (h.world - boss.world).dot(l) >= 0.0 else -1.0
	if _late_by > 0.315:
		s = -s
	for w in [l * s + boss.face * 0.2, l * s - boss.face * 0.5, -l * s]:
		if W_ok(h.world + w.normalized() * 1.1) and W_ok(h.world + w.normalized() * 0.5):
			_go(w)
			return


## Where to stand to strike him: as near as he strikes from, and before him as one sees it, not behind him, where the wolf would hide him.
func _beside(d: Vector2) -> Vector2:
	var f := -d.normalized()
	var us := Vector2(0.7071, 0.7071)
	if f.dot(us) < 0.15:
		f = f.rotated(clampf(f.angle_to(us), -1.0, 1.0)).normalized()
	for a in [0.0, 0.4, -0.4, 0.8, -0.8]:
		var p: Vector2 = boss.world + f.rotated(a) * (_near - 0.15)
		if W_ok(p):
			return p
	return boss.world + f * (_near - 0.15)


func W_ok(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y)) and M._monsters.clear(p.x, p.y, 0.4, false)


## Off to where it is free and he is far, not to the bank: to the lake's middle rather.
func _off(d: Vector2, want: float, room := 3.6) -> void:
	if d.length() >= want and h.world.distance_to(home) < room + 1.0:
		return
	var best := Vector2.ZERO
	var worth := -INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		var p: Vector2 = h.world + w * 1.1
		if not W_ok(p):
			continue
		var v := minf(want, p.distance_to(boss.world)) - 0.9 * maxf(0.0, p.distance_to(home) - room)
		for q in boss.h2.ground.stands_at:
			v -= 1.6 * maxf(0.0, 2.2 - p.distance_to(Vector2(q[0], q[1])))
		if v > worth:
			worth = v
			best = w
	_go(best)


## Is a piece of the fall coming down on `p`?
func _under(p: Vector2):
	for b in boss.h2.ice.blocks if boss.h2.ice != null else []:
		if is_instance_valid(b) and b.state == "comes" and b.world.distance_to(p) < 1.5:
			return b
	return null


## A middling hand up close.
func _think(_t: float, _far: bool) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	var off := d.length()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if _out_from_under(d):
		return
	h._turn(d.normalized())
	match W.ph:
		"hunt":
			if h.world.distance_to(home) > 2.4 and off > 2.6:
				# (back to the middle of the lake, where he has room: the wolf comes along)
				_go(home - h.world)
			elif off > _near:
				# (toward him, not after him round the lake)
				_go(d)
			h.auto_attack = off < _near + 0.5
		"crouch":
			if not _aside_of_leap(W, d):
				h.auto_attack = off < _near + 0.4
				if _mind == "wait" and off > _near and off < 2.6:
					_go(d)
		"pounce":
			if _mind == "aside":
				_aside(W.from - h.world)
			elif _mind == "wait":
				h.auto_attack = true
		"skid", "fall":
			var to: Vector2 = _beside(d) - h.world
			if to.length() > 0.35 and (off > _near or W.pt < 0.9):
				_go(to)
			h.auto_attack = off < _near + 0.6
			# (in a film only his everyday swing: the ring of his whirl would lie over the wolf, who lies there)
			h.auto_whirl = h.auto_attack and h.cls == "warrior" and W.ph == "fall" and not _plainly
		"runby":
			if W._phase == "in" or W._phase == "slash" and W._arc < 0.16:
				if _mind == "aside" and off < 3.8 + 6.0 * (0.34 - _late_by):
					_from_his_line(W)
				elif _mind == "wait":
					h.auto_attack = off < _near + 1.1
			elif W._phase == "slash":
				# (and strikes back at him as he goes by)
				h.auto_attack = off < _near + 0.6
			else:
				h.auto_attack = off < _near
				if h.world.distance_to(home) > 1.6:
					_go(home - h.world)
		"into":
			h.auto_attack = off < _near
			if W._gone < 0.4 and off < 4.0:
				_go(d)
		"bank":
			if _mind == "aside" and W.pt > W.MIST["most"] - 0.5 and off < W.MIST["from"] + 1.0:
				_aside(d)
			elif h.world.distance_to(home) > 2.2:
				_go(home - h.world)
		"ring":
			_in_ring(W, d, false)
		"run", "up", "cry":
			if h.world.distance_to(home + Vector2(1.4, 1.4)) > 1.4:
				_go(home + Vector2(1.4, 1.4) - h.world)
		"haul":
			h.auto_attack = W.pt > (1.0 if _plainly else 0.35 if _late_by < 0.27 else 0.9)


## Out from under what comes down: he sees its shadow as it grows.
func _out_from_under(d: Vector2) -> bool:
	var b = _under(h.world)
	if b == null or b.t <= (0.35 if _mind != "late" else 1.0):
		return false
	var w: Vector2 = h.world - b.world
	_go(w if w.length() > 0.15 else d.orthogonal() * _way)
	return true


## Out of the way of his leap, in good time or too late for it.
func _aside_of_leap(W, d: Vector2) -> bool:
	var left: float = W.POUNCE["sinks"] - W.pt
	if _mind == "aside" and left < _late_by + 0.12 or _mind == "late" and left < -0.1:
		_aside(d)
		return true
	return false


## The six pairs of eyes round him: he sees which of them breathes, or takes another for it first.
func _in_ring(W, d: Vector2, far: bool) -> void:
	if W.pt < W.RING["tells"] + 0.35:
		return
	if _find > 0 and W.pt > W.RING["fin"] + 0.45 and _find_out:
		_find = 0
	var e: Vector2 = W._pair_at(_find) - h.world
	if _mind == "late" and W.pt > W.RING["leaps"] - 0.3:
		_aside(d)
		return
	h._turn(e.normalized())
	if not far and e.length() > _near:
		_go(e)
	h.auto_attack = e.length() < _near + 0.5 or far


## HE WHO KEEPS AWAY: six to eight tiles off as long as he can; he shoots whenever the way is clear, runs when he comes near, goes out of the way of what comes at him, and never walks in
## to stand beside him.
func _think_far(t: float) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	var off := d.length()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if _out_from_under(d):
		return
	h._turn(d.normalized())
	var sees := _sees()
	var shoots: bool = off < _reach and sees
	# (something stands between them, or he has run into a corner of the lake: out into the middle, where he sees him)
	if W.ph in ["hunt", "run", "up", "cry", "into", "skid", "fall"] and (not sees and not W.ph in ["run", "up", "cry"] or h.world.distance_to(home) > 4.6):
		_go((home - h.world).normalized() + (d.orthogonal().normalized() * 0.6 * _way if not sees else Vector2.ZERO))
		return
	match W.ph:
		"crouch":
			if not _aside_of_leap(W, d):
				h.auto_attack = shoots
		"pounce":
			if _mind == "aside":
				_aside(W.from - h.world)
		"bank":
			if _mind == "aside" and W.pt > W.MIST["most"] - 0.5 and off < W.MIST["from"] + 1.0:
				_aside(d)
			else:
				_off(d, 8.0, 3.4)
		"ring":
			_in_ring(W, d, true)
		"haul":
			h.auto_attack = W.pt > (1.0 if _plainly else 0.35 if _late_by < 0.27 else 0.9)
		"runby":
			if W._phase in ["in", "slash"]:
				if _mind == "aside" and W._phase == "in" and off < 3.8 + 6.0 * (0.34 - _late_by) or _mind == "aside" and W._phase == "slash" and W._arc < 0.16:
					_from_his_line(W)
				else:
					h.auto_attack = shoots
			else:
				h.auto_attack = shoots
				if h.world.distance_to(home) > 3.0:
					h.auto_attack = false
					_go(home - h.world)
		_:
			# (nearer than six: off, and between two runs a shot; he lies or slides: a shot in any case)
			if off < 6.0 and fmod(t, 1.6) < (0.5 if W.ph in ["skid", "fall"] else 0.95):
				_off(d, 7.5, 3.4)
			else:
				h.auto_attack = shoots
	if h.auto_attack and not shoots and W.ph != "ring":
		h.auto_attack = false


## Nothing that stops a shot stands between the two of them.
func _sees() -> bool:
	var d: Vector2 = boss.world - h.world
	var n := ceili(d.length() / 0.5)
	for i in range(1, n):
		var p: Vector2 = h.world + d * (float(i) / n)
		if not M.map.walkable(floori(p.x), floori(p.y)):
			return false
	return true


func _numbers() -> void:
	RenderingServer.render_loop_enabled = false
	var n := int(M._arg("n")) if M._arg("n") != "" else 6
	for cls in str(M._arg("cls")).split(","):
		for hand in (str(M._arg("hands")).split(",") if M._arg("hands") != "" else ["mid", "never"]):
			_hand = hand
			_plainly = M._arg("plain") == "1"
			var ts: Array = []
			var fell := 0
			var late := 0
			var most := 0.0
			var fl := 0
			var left := 0.0
			var all := {}
			var S := {}
			for i in n:
				seed(1000 + i * 77 + int(M._arg("seed")))
				await _begin(cls)
				var q := await _one(float(M._arg("most")) if M._arg("most") != "" else 130.0, M._arg("says") == "1")
				if q["fell"]:
					fell += 1
				elif not q["won"]:
					late += 1
				if q["won"]:
					ts.append(q["t"])
					left += float(q["left"])
				most = maxf(most, q["most"])
				fl += int(q["flasks"])
				for k in q["tally"]:
					var a: Array = all.get(k, [0, 0])
					all[k] = [a[0] + q["tally"][k][0], a[1] + q["tally"][k][1]]
				for k in q["secs"]:
					S[k] = maxf(S.get(k, 0.0), q["secs"][k]) if k in ["most_hidden", "barred"] else float(S.get(k, 0.0)) + q["secs"][k]
				print("WOLFNUM   %s %s %d: %.1f s, %s, his life %d%%, his lowest %d%%, its %d%%, hardest %d%%, flasks %d; %s; its life lost in %s; seconds in %s" % [cls, hand, i, q["t"], "won" if q["won"] else ("FELL" if q["fell"] else "time"), roundi(q["left"]), roundi(q["least"]), roundi(q["boss"]), roundi(q["most"]), q["flasks"], "goes round him %.1f s at most; both in the picture %d%%, not at most %.1f s; reach %.1f, near him %d%%, 4.5 to 6 tiles off %d%%, further %d%%" % [_most_round, roundi(100.0 * _edge[0] / maxf(0.1, _edge[1])), _edge[3], _reach, roundi(100.0 * _offs[0] / q["t"]), roundi(100.0 * _offs[1] / q["t"]), roundi(100.0 * _offs[2] / q["t"])], _by.keys().map(func(k): return "%s %d%%" % [k, roundi(100.0 * _by[k] / boss.max_life)]), _long.keys().map(func(k): return "%s %.1f" % [k, _long[k]])])
				h.alive = true
			ts.sort()
			print("WOLFNUM %s %s: %d won, %d fell, %d not done; the middle one %.0f s (%.0f to %.0f); left %d%%; hardest %d%%; flasks %.1f; used and hit %s" % [cls, hand, ts.size(), fell, late, ts[ts.size() / 2] if not ts.is_empty() else -1.0, ts[0] if not ts.is_empty() else -1.0, ts[-1] if not ts.is_empty() else -1.0, roundi(left / maxi(1, ts.size())), roundi(most), fl / float(n), all])
			print("WOLFNUM %s %s SECONDS: whole %d%%, hidden %d%% (%.2f s at most at a stretch), only his back %d%%, lying %d%%, skidding %d%%, open %d%%; barred %.2f s at most" % [cls, hand, roundi(100.0 * S["seen"] / S["all"]), roundi(100.0 * S["hidden"] / S["all"]), S["most_hidden"], roundi(100.0 * S["part"] / S["all"]), roundi(100.0 * S["lies"] / S["all"]), roundi(100.0 * S["skids"] / S["all"]), roundi(100.0 * S["open"] / S["all"]), S["barred"]])
