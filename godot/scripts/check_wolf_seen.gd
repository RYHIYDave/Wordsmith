## THE MIST WOLF ON HIS FROZEN LAKE, IN THE RUNNING GAME (act1/wolf_hunt.gd; `--only=wolfseen --newfights=wolf --placesanew=9 --wolfice=1 --place=wolf_lake --shots=<dir> --phone=1266x585
## --touch=1`):
##   `--what=mist`    the mist on his lake, he before it and the hero before him, bare: for the still beside his drawn page
##   `--what=stills`  each of his moves, its sign at half its warning and its blow, and what comes of it (`--pose=a,b`: only these), bare
##   `--what=numbers` whole fights reckoned, nothing drawn (`--cls=a,b --hands=mid,never,far --n=12 --seed=`): WOLFNUM lines, one a fight, and one a hero
##   `--what=film`    one whole run for a film: he walks in, his arrival, the fight with a middling hand, his end (`--frames= --sounds=<file> --cls= --seed= --end=6`)
extends "res://scripts/check_wolf_anew.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	_season()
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
		"film":
			await _film()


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


## Held where he is said to be, his face this way, his picture that one.
func _held(at: Vector2, face: Vector2, list := "", i := 0) -> void:
	var W = boss.h2
	W.ph = "held"
	W.held = {"list": list, "i": i}
	boss.world = home + at
	boss.face = face.normalized()
	boss._place()


## As his drawn page's first picture has it: he comes on slowly through it, low, the hero before him.
func _mist_still() -> void:
	await _on_the_ice("warrior")
	var W = boss.h2
	var G = W.ground
	h.world = home + Vector2(1.9, 0.7)
	h._place()
	var keep := func() -> bool:
		h.look_want = Vector2(-92, -34)
		h.look_zoom_want = 1.0
		h._turn(Vector2(-1, 0))
		G.fresh()
		for q in [[0, Vector2(-2.6, -0.6)], [3, Vector2(2.4, 3.4)], [1, Vector2(-0.4, -4.6)]]:
			G.banks[q[0]].at = home + q[1]
			G.banks[q[0]].v = Vector2.ZERO
		for x in [1.05, 0.0, -1.0]:
			G.part(boss.world + boss.face * x, 0.5, 0.8)
		_held(Vector2(-1.5, 0.35), Vector2(1, 0), "stalkL", int(M._arg("i")) if M._arg("i") != "" else 3)
		return false
	await _till(keep, 2.5)
	RenderingServer.render_loop_enabled = true
	for k in 3:
		keep.call()
		await M.get_tree().process_frame
		_nothing_over()
	await _snap("mist")
	print("WOLFSEEN mist: he %s, the hero %s, the banks %s" % [boss.position, h.position, G.banks.map(func(b): return (b.at - home).snapped(Vector2(0.1, 0.1)))])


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
	print("WOLFFILM FROM %d" % Engine.get_process_frames())
	if rec != null:
		rec.set_recording_active(true)
	var w := await _till_it_fights()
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
	print("WOLFFILM THE FIGHT FROM %.1f s" % w)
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
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and _hand != "never":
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
				_mind = "late" if luck < 0.24 else "aside" if luck < (0.60 if doing == "runby in" else 0.92) else "wait"
				if _plainly and W.now == "leg" and W.tally["leg"][1] == 0:
					_mind = "late"
				_way = 1.0 if randf() < 0.5 else -1.0
				_late_by = randf_range(0.16, 0.34)
				_find = 0 if randf() < 0.62 else randi_range(1, 5)
				if _plainly and W.ph == "ring":
					# (for a film: found the first time, not the second)
					_find = 0 if W.tally["found"][1] == 0 else 3
			if says:
				print("WOLFPLAY   %.1f s: %s (%s%s); %s; its life %d%%, the hero's %d%%" % [t, doing, W.now, " " + W.skid if W.ph == "skid" else "", _mind, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life)])
		if _hand == "never":
			_think_never(t, far)
		else:
			_think(t, far)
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
		print("WOLFPLAY %.1f s: %s; its life %d%%; the hero's %d%%; the hardest blow %d%%; flasks %d; used and hit %s" % [t, "DEAD" if won else ("the hero fell" if not h.alive else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), roundi(100.0 * _most), _flasks, W.tally])
		print("WOLFSECS of %.1f s: whole %d%%, hidden %d%% (%.1f s at most at a stretch), only his back %d%%, lying %d%%, skidding %d%%, open %d%%" % [S["all"], roundi(100.0 * S["seen"] / S["all"]), roundi(100.0 * S["hidden"] / S["all"]), S["most_hidden"], roundi(100.0 * S["part"] / S["all"]), roundi(100.0 * S["lies"] / S["all"]), roundi(100.0 * S["skids"] / S["all"]), roundi(100.0 * S["open"] / S["all"])])
		var u := 0.0
		while won and u < (float(M._arg("end")) if M._arg("end") != "" else 0.0):
			await _frame()
			u += M.get_process_delta_time()
	return {"t": t, "won": won, "fell": not h.alive, "left": 100.0 * h.life / h.max_life, "boss": 100.0 * maxf(0.0, boss.life) / boss.max_life, "most": 100.0 * _most, "least": 100.0 * _least, "flasks": _flasks, "tally": W.tally.duplicate(true), "secs": W.secs.duplicate()}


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


func W_ok(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y)) and M._monsters.clear(p.x, p.y, 0.4, false)


## Off to where it is free and he is far, not to the bank: to the lake's middle rather.
func _off(d: Vector2, want: float) -> void:
	if d.length() >= want and h.world.distance_to(home) < 4.6:
		return
	var best := Vector2.ZERO
	var worth := -INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		var p: Vector2 = h.world + w * 1.1
		if not W_ok(p):
			continue
		var v := minf(want, p.distance_to(boss.world)) - 0.9 * maxf(0.0, p.distance_to(home) - 3.6)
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


func _think(t: float, far: bool) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	var off := d.length()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	# (out from under what comes down: he sees its shadow as it grows)
	var b = _under(h.world)
	if b != null and b.t > 0.35 and (_mind != "late" or b.t > 0.8):
		var w: Vector2 = h.world - b.world
		_go(w if w.length() > 0.15 else d.orthogonal() * _way)
		return
	match W.ph:
		"hunt":
			h._turn(d.normalized())
			if far:
				if off < _near - 1.4 and fmod(t, 1.5) < 0.9:
					_off(d, _near - 0.6)
				else:
					h.auto_attack = off < _near + 1.6
					if off > _near:
						_go(d)
			else:
				if off > _near:
					# (toward him, not after him round the lake)
					if h.world.distance_to(home) < 4.4 or d.dot(home - h.world) > 0.0:
						_go(d)
					elif h.world.distance_to(home) > 2.0:
						_go(home - h.world)
				h.auto_attack = off < _near + 0.5
		"crouch":
			h._turn(d.normalized())
			var left: float = W.POUNCE["sinks"] - W.pt
			if _mind == "aside" and left < _late_by + 0.12 or _mind == "late" and left < -0.1:
				_aside(d)
			else:
				h.auto_attack = off < _near + 0.4 or far
				if _mind == "wait" and not far and off > _near and off < 2.6:
					_go(d)
		"pounce":
			if _mind == "aside":
				_aside(W.from - h.world)
			elif _mind == "wait":
				h._turn(d.normalized())
				h.auto_attack = true
		"skid", "fall":
			h._turn(d.normalized())
			if off > _near - (0.0 if not far else 0.8):
				_go(d)
			h.auto_attack = off < _near + 0.6
			h.auto_whirl = h.auto_attack and h.cls == "warrior" and W.ph == "fall"
		"runby":
			h._turn(d.normalized())
			if W._phase == "in":
				if _mind == "aside" and off < 4.6:
					_aside(d)
				elif _mind == "wait":
					h.auto_attack = off < _near + 1.1 or far
			elif W._phase == "round":
				h.auto_attack = far and off < _near + 1.6 or off < _near
				if h.world.distance_to(home) > 2.6:
					_go(home - h.world)
		"into":
			h._turn(d.normalized())
			h.auto_attack = far or off < _near
			if not far and W._gone < 0.4 and off < 4.0:
				_go(d)
		"bank":
			h._turn(d.normalized())
			if _mind == "aside" and W.pt > W.MIST["most"] - 0.5 and off < W.MIST["from"] + 1.0:
				_aside(d)
			elif h.world.distance_to(home) > 2.2:
				_go(home - h.world)
		"ring":
			# (he sees which of them breathes, or takes another for it first)
			if W.pt < W.RING["tells"] + 0.35:
				return
			if _find > 0 and W.pt > W.RING["fin"] + 0.45 and _mind != "late":
				_find = 0
			var e: Vector2 = W._pair_at(_find) - h.world
			if _mind == "late" and W.pt > W.RING["leaps"] - 0.3:
				_aside(d)
				return
			h._turn(e.normalized())
			if not far and e.length() > _near:
				_go(e)
			h.auto_attack = e.length() < _near + 0.5 or far
		"run", "up", "cry":
			h._turn(d.normalized())
			h.auto_attack = far and off < _near + 2.0
			if h.world.distance_to(home + Vector2(1.4, 1.4)) > 1.4:
				_go(home + Vector2(1.4, 1.4) - h.world)
		"down":
			h._turn(d.normalized())
			h.auto_attack = far
		"haul":
			h.auto_attack = W.pt > (1.0 if _plainly else 0.35 if _late_by < 0.27 else 0.9)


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
					S[k] = maxf(S.get(k, 0.0), q["secs"][k]) if k == "most_hidden" else float(S.get(k, 0.0)) + q["secs"][k]
				print("WOLFNUM   %s %s %d: %.1f s, %s, his life %d%%, his lowest %d%%, its %d%%, hardest %d%%, flasks %d; its life lost in %s; seconds in %s" % [cls, hand, i, q["t"], "won" if q["won"] else ("FELL" if q["fell"] else "time"), roundi(q["left"]), roundi(q["least"]), roundi(q["boss"]), roundi(q["most"]), q["flasks"], _by.keys().map(func(k): return "%s %d%%" % [k, roundi(100.0 * _by[k] / boss.max_life)]), _long.keys().map(func(k): return "%s %.1f" % [k, _long[k]])])
				h.alive = true
			ts.sort()
			print("WOLFNUM %s %s: %d won, %d fell, %d not done; the middle one %.0f s (%.0f to %.0f); left %d%%; hardest %d%%; flasks %.1f; used and hit %s" % [cls, hand, ts.size(), fell, late, ts[ts.size() / 2] if not ts.is_empty() else -1.0, ts[0] if not ts.is_empty() else -1.0, ts[-1] if not ts.is_empty() else -1.0, roundi(left / maxi(1, ts.size())), roundi(most), fl / float(n), all])
			print("WOLFNUM %s %s SECONDS: whole %d%%, hidden %d%% (%.2f s at most at a stretch), only his back %d%%, lying %d%%, skidding %d%%, open %d%%" % [cls, hand, roundi(100.0 * S["seen"] / S["all"]), roundi(100.0 * S["hidden"] / S["all"]), S["most_hidden"], roundi(100.0 * S["part"] / S["all"]), roundi(100.0 * S["lies"] / S["all"]), roundi(100.0 * S["skids"] / S["all"]), roundi(100.0 * S["open"] / S["all"])])
