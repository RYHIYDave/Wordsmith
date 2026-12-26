## (checks) THE DROWNED EYE, HE EATS THE FLOOR (act1/eye_feast.gd): `--only=eyefeast --eyefight=1`.
##   `--what=film --secs=30 --plan=arm@8.5@7,...`   his fight played by a hand, for a film (`--write-movie`); sounds.json beside it; `--intro=1` his entrance first, `--bare=1` no writing
##   `--what=stills --at=bite:1.3,arm:0.9 --stand=4,4`   that move at that second, a picture each
##   `--what=deadly --secs=170 --heroes=warrior,mage --hands=middling,never`  how long, how often struck, by what (printed)
##   `--what=rules`   the stone taken and put back, and what may stand where
extends "res://scripts/check_boss_profile.gd"

const F := CF
const Feast := preload("res://scripts/act1/eye_feast.gd")
const Show := preload("res://scripts/act1/eye_feast_draw.gd")

var b
var S: Vector2
## (where the hand waits; in a film, told move by move: `--plan=spit@4@8.6,...`: from the end of the move before it)
var _rest := Vector2(8.5, 6.4)
var _told := false
## (the hand that keeps its distance: `--hands=far`: six tiles from him whenever it can be, and shoots from there)
var _far := false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	load("res://scripts/boss_cine.gd").BOSS_INTROS = false
	var what: String = M._arg("what")
	kind = "eye"
	match what:
		"stills":
			await _stills()
		"rules":
			await _rules()
		"deadly":
			await _deadly()
		"quest":
			await _quest()
		_:
			await _film()


func _set_up() -> void:
	M.go_to("floor10", "down")
	await M._wait(1.2)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss:
			b = m
		else:
			M._monsters.list.erase(m)
			m.queue_free()
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	h.walked = 9999.0
	M.loot.taught = true
	print("FEAST boss rules: ", b.h2.get_script().resource_path)


func _to_stone(u := 8.5, v := 9.4) -> void:
	h.world = Vector2(float(M.map.landing["x"]), float(M.map.landing["y"]))
	await M._wait(0.4)
	h.world = F.stone_to_world(S, u, v)
	b.state = "chase"
	for i in 12:
		await M.get_tree().process_frame


func fight():
	return b.h2.a1.get("fight") if is_instance_valid(b) and b.h2 != null else null


func at() -> Vector2:
	return F.world_to_stone(S, h.world.x, h.world.y)


func _shot(name: String) -> void:
	# (`--bare=1`: no buttons, no map, no words: the picture alone)
	if M._arg("bare") == "1":
		_bare()
		for q in [M._hud, M.get("_mini"), M._speech]:
			if q != null and is_instance_valid(q):
				if q is CanvasItem or q is CanvasLayer:
					q.visible = false
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## `--at=move:seconds[/seconds...]` one after another; `--bites=0,3`, `--wrecks=wagon@8@6`: what was before.
func _stills() -> void:
	await _set_up()
	h.max_life = 1e6
	h.life = 1e6
	h.unhurt = true
	if M._arg("clean") == "1":
		# (as a film shows him: his plain name, no banner, no button)
		_plain()
		h.practice = true
		M.practice = true
		load("res://scripts/hud.gd").filmed = true
		b.words = []
		b.title = "The Drowned Eye"
		M.stone.met = true
		b.summoned = true
		h.max_life = 441.0
		h.life = 441.0
	await _to_stone()
	var f = fight()
	while f == null or f.mode == "idle":
		await M.get_tree().process_frame
		f = fight()
	var stand := Vector2(8.5, 7.0)
	if M._arg("stand") != "":
		var q: PackedStringArray = M._arg("stand").split(",")
		stand = Vector2(float(q[0]), float(q[1]))
	for i in M._arg("bites").split(",", false):
		f.bites.append(int(i))
	b.h2._tiles(S, f)
	for w in M._arg("wrecks").split(",", false):
		var q: PackedStringArray = w.split("@")
		f.wrecks.append({"k": q[0], "at": Vector2(float(q[1]), float(q[2])), "t": 5.0, "id": 90 + f.wrecks.size(), "from": 8.5})
	if M._arg("ph") != "":
		f.ph = int(M._arg("ph"))
	for a in M._arg("at").split(",", false):
		var q: PackedStringArray = a.split(":")
		if q[0] != "die":
			h.world = F.stone_to_world(S, stand.x, stand.y)
		f.last_great = {}
		if M._arg("light") != "":
			f.light = Feast._from_round(float(M._arg("light")))
		var ev: Array = []
		if q[0] == "belly":
			if f.mode == "fight":
				f.turn_over("close", stand, ev)
				b.h2._handle(b, S, ev)
				ev = []
			while f.mode != "belly":
				await M.get_tree().process_frame
		elif q[0] == "die":
			while b.h2.a1["fight"].body_struck().is_empty():
				await M.get_tree().process_frame
			b.hurt(1e9)
		elif q[0] in ["drink", "close"]:
			f.turn_over(q[0], stand, ev)
		elif q[0] != "none":
			f.start(q[0], stand, ev)
			if q[0] == "arm" and M._arg("sweep") == "1":
				f.mv["end"] = 3.1
				f.mv["sweeps"] = true
		else:
			f.mv = {}
			f.rest = 99.0
			if M._arg("light") != "":
				f.to = f.light
		b.h2._handle(b, S, ev)
		var t := 0.0
		var took: Array = []
		for w in q[1].split("/"):
			while t < float(w):
				var from := Time.get_ticks_usec()
				await M.get_tree().process_frame
				took.append(Time.get_ticks_usec() - from)
				_cpu.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
				_draws = Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
				t += 1.0 / 30.0
				h.world = F.stone_to_world(S, stand.x, stand.y) if M._arg("hold") == "1" else h.world
				if q[0] == "none" and M._arg("light") != "":
					f.light = Feast._from_round(float(M._arg("light")))
			await _shot("%s_%s" % [q[0], w])
			print("FEAST still %s %s, %.1f MB held, hero %s" % [q[0], w, Show.bytes() / 1048576.0, at()])
		took.sort()
		_cpu.sort()
		print("FEAST cpu %s: %.1f ms, %d draws, %d objects" % [q[0], _cpu[_cpu.size() / 2], _draws, Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)])
		_cpu.clear()
		print("FEAST speed %s: %.1f ms a frame, the middle one of %d" % [q[0], took[took.size() / 2] / 1000.0, took.size()])
		var n := 0
		while not f.mv.is_empty() and n < 400 and f.mode == "fight":
			await M.get_tree().process_frame
			n += 1


# --- his fight read as a player reads it ---

## (how far out of his teeth he steps, in half widths of the piece: in a film further, so that one sees him get out)
var _clear := 0.22

func _eye_dangers(boss, t: float, dangers: Array, warned: Array) -> Array:
	var f = boss.h2.a1.get("fight")
	if f == null or f.mode == "idle":
		return []
	var begun: Array = []
	if f.mode == "belly":
		begun = super(boss, t, dangers, warned)
	var St: Vector2 = Colossus.stone_of(boss)
	var st := func(p: Vector2) -> Vector2: return CF.world_to_stone(St, p.x, p.y)
	var p0: Vector2 = st.call(h.world)
	var put := func(key: String, label: String, left: float, fn: Callable) -> void:
		var d = _eye_seen.get(key)
		if d == null:
			begun.append(label)
			d = {"shape": "fn", "fn": fn, "len": maxf(0.0, left), "until": t + 0.15, "label": label}
			_eye_seen[key] = d
			_born(boss, d, t, dangers, warned)
		else:
			d["fn"] = fn
			d["strike"] = t + maxf(0.0, left)
			d["until"] = t + 0.15
			if not dangers.any(func(x): return is_same(x, d)):
				dangers.append(d)
	if f.mode == "belly":
		# (his laser in there: away from where it burns)
		var Q = f.belly
		if Q.eye == "burn" or Q.eye == "load" and float(Q.eye_t) > float(CF.Belly.LASER["load"]) - 0.5:
			put.call("burn%d_%d" % [Q.visits, Q.struck], "laser", maxf(0.0, float(CF.Belly.LASER["load"]) - float(Q.eye_t)) if Q.eye == "load" else 0.0, func(p): return CF.Belly.to_px(st.call(p)).distance_to(Q.spot) < (float(CF.Belly.LASER["r"]) + 1.6) * CF.Belly.TILE)
		return begun
	for w in f.wrecks:
		if w["t"] < Feast.SPIT["fly"]:
			put.call("wreck%d" % w["id"], "wreck", float(Feast.SPIT["fly"]) - float(w["t"]), func(p): return Feast._off_wreck(w, st.call(p)) < 1.4)
	for s in f.surges:
		if not s["hit"]:
			var d: float = p0.distance_to(s["at"])
			if d < Feast.BITE["run"]:
				put.call("surge%.1f" % (f.time - s["t"]), "surge", (d - 2.6) / Feast.BITE["fast"] - float(s["t"]), func(p): return st.call(p).distance_to(s["at"]) < Feast.BITE["run"])
	var M2: Dictionary = f.mv
	if not M2.has("k"):
		return begun
	var tt: float = M2["t"]
	var key := "%s@%.1f" % [M2["k"], f.time - tt]
	match M2["k"]:
		"arm":
			if tt > 0.12 and not M2.get("landed", false):
				put.call(key, "arm", float(Feast.ARM["hit"]) - tt, func(p): return f._under(st.call(p), 1.05))
			elif M2["sweeps"] and M2.has("turn") and not M2["swept_hit"] and float(M2["swept"]) * float(M2["turn"]) < Feast.ARM["turn"] - 0.02:
				var from: float = float(M2["way"]) + float(M2["swept"])
				var to: float = float(M2["way"]) + float(M2["turn"]) * float(Feast.ARM["turn"])
				var in_it := func(p) -> bool:
					var q: Vector2 = st.call(p) - (M2["root"] as Vector2)
					var a := angle_difference(from, q.angle()) * float(M2["turn"])
					return a > -0.03 and a < absf(to - from) + 0.12 and q.length() < Feast.ARM["long"]
				var gap := angle_difference(from, (p0 - (M2["root"] as Vector2)).angle()) * float(M2["turn"])
				put.call(key + "s", "sweep", maxf(0.0, gap / Feast.ARM["turn"]) * float(Feast.ARM["sweep"]), in_it)
		"bite":
			var B: Dictionary = Feast.bite_at(M2["site"])
			if M2.has("jam") and not M2.get("hit", false):
				put.call(key, "bite", float(Feast.BITE["warn"]) + float(Feast.BITE["hit"]) - tt, func(p):
					var q: Vector2 = st.call(p)
					return Feast.out_of(B, q.x, q.y) < _clear)
		"jam":
			var B: Dictionary = Feast.bite_at(M2["site"])
			if M2.get("cracks", false) and not M2.get("shut", false):
				put.call(key, "jaws", float(Feast.JAM["come"]) + float(Feast.JAM["stay"]) - tt, func(p):
					var q: Vector2 = st.call(p)
					return Feast.out_of(B, q.x, q.y) < 0.1)
		"eye":
			if M2.get("aims", false) and not M2.get("landed", false):
				var sp: Vector2 = M2["spot"]
				put.call(key, "eye", float(M2["hit"]) - tt, func(p): return st.call(p).distance_to(sp) < float(Feast.EYE["r"]) + (0.45 if _clear < 0.3 else 1.1))
		"laser":
			if tt > float(M2["fires"]) - 0.5 and tt < float(M2["ends"]):
				var at_: Vector2 = M2["spot"]
				put.call(key, "laser", maxf(0.0, float(M2["fires"]) - tt), func(p): return st.call(p).distance_to(at_) < float(Feast.LASER["r"]) + 1.6)
		"rake":
			for i in 2:
				var u: float = f.rake_front(i)
				var mine: bool = p0.y < 6.3 if i == 0 else p0.y > 4.9
				if u != INF and mine and not M2.has("raked%d" % i):
					var off: float = (u - p0.x) if f.side < 0 else (p0.x - u)
					if off > -0.8:
						put.call(key + str(i), "rake", (off - 0.75) / 10.0, func(_p): return true)
		"drink":
			for n in 2:
				if M2.get("told2" if n else "told", false) and not M2.get("hit%d" % n, false):
					var left: float = float(Feast.DRINK["back"]) + n * float(Feast.DRINK["gap"]) + (p0.y + 6.8) / 22.0 * float(Feast.DRINK["cross"]) - tt
					if left > -0.2:
						put.call(key + str(n), "wave" if n else "wavelow", left, func(p): return not f.wrecks.any(func(w): return Feast._off_wreck(w, st.call(p)) < 0.48))
	return begun


func _target(boss) -> Dictionary:
	var f = boss.h2.a1.get("fight")
	if f != null and f.mode == "belly" and M._arg("waits") != "" and f.belly.open().is_empty():
		# (`--waits=11@8.2,5@4`: where the film's hero waits in his belly for each of his eye's blows, one after another)
		var all_: PackedStringArray = M._arg("waits").split(",", false)
		var w_: PackedStringArray = all_[mini(int(M._monsters.used.get("eye_eyeHit", 0)), all_.size() - 1)].split("@")
		return {"at": CF.stone_to_world(Colossus.stone_of(boss), float(w_[0]), float(w_[1])), "r": -1.2, "real": false}
	if f != null and f.mode == "belly" and M._arg("waits") != "" and (f.belly.spent and f.belly.eye == "stuck" or f.belly.eye == "falls"):
		# (in a film he strikes the spent eye from where one sees him)
		var by_: Vector2 = CF.Belly.to_stone(f.belly.spot + Vector2(-30.0, 30.0))
		var to_: Vector2 = CF.Belly.to_stone(f.belly.spot)
		return {"at": CF.stone_to_world(Colossus.stone_of(boss), by_.x, by_.y), "r": -0.9, "real": f.belly.spent, "face": CF.stone_to_world(Colossus.stone_of(boss), to_.x, to_.y)}
	if f == null or f.mode == "belly":
		return super(boss) if f != null else {"at": boss.world, "r": 0.0, "real": false}
	var St: Vector2 = Colossus.stone_of(boss)
	var bs: Dictionary = f.body_struck()
	if f.shielded and not f.bare():
		var P = Colossus._quest_pillars(boss)
		for q in (P.pillars if P != null else []):
			if q["lit"]:
				return {"at": Vector2(q["x"], q["y"]), "r": 0.5, "real": true}
	if not bs.is_empty():
		return {"at": boss.world, "r": float(boss.r) + (1.8 if _far else 0.0), "real": true}
	if _far:
		var off: Vector2 = f.whole(Vector2(3.0 if f.light.x > 8.5 else 14.0, 6.2), 0.8)
		return {"at": CF.stone_to_world(St, off.x, off.y), "r": -1.2, "real": false}
	# (else he waits where the last thing left him, as one does; in a film, where he is told)
	var rest: Vector2 = f.whole(_rest if _told else CF.world_to_stone(St, h.world.x, h.world.y), 0.8)
	return {"at": CF.stone_to_world(St, rest.x, rest.y), "r": -1.2 if _told else 0.0, "real": false}


## `--heroes=a,b --hands=middling,never --fights=2 --secs=170`
func _deadly() -> void:
	var cap := float(M._arg("secs")) if M._arg("secs") != "" else 170.0
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	for cls in (M._arg("heroes") if M._arg("heroes") != "" else ",".join(all)).split(",", false):
		for hand in (M._arg("hands") if M._arg("hands") != "" else "middling,never").split(",", false):
			for n in int(M._arg("fights")) if M._arg("fights") != "" else 2:
				seed(9000 + 31 * all.find(cls) + 1000 * n + (5 if hand == "middling" else 0) + int(M._arg("seed")))
				REACT = 9.0 if hand == "never" else 0.6
				_far = hand == "far"
				M._monsters.used.clear()
				# (`--who=1`: his life by who comes, as who_comes.gd on feat/fights-join lays it on; `--life_k=` another number of his)
				load("res://scripts/act1/eye_feast_boss.gd").tried = (float({"warrior": 1.32, "mage": 1.07, "warlock": 0.94, "ranger": 0.45, "tinkerer": 0.47, "brawler": 1.35}[cls]) if M._arg("who") == "1" else 1.0) \
					* (float(M._arg("life_k")) / float(load("res://scripts/act1/eye_feast_boss.gd").LIFE_K) if M._arg("life_k") != "" else 1.0)
				var r: Dictionary = await _fight(cls, 10, "careless" if hand == "never" else "good", cap)
				var u: Dictionary = M._monsters.used
				var got := {}
				for k in u:
					if str(k).begins_with("eye_"):
						got[str(k).trim_prefix("eye_")] = u[k]
				var f = _boss.h2.a1.get("fight") if is_instance_valid(_boss) and _boss.h2 != null else null
				print("FEASTDEADLY " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "falls": r["falls"], "flasks": r["flasks"], "life": snappedf(_boss.life / _boss.max_life, 0.01) if is_instance_valid(_boss) else 0.0,
					"act": f.ph if f != null else 9, "bites": f.bites.size() if f != null else -1, "top": snappedf(r["blows"].reduce(func(a, x): return maxf(a, float(x["share"])), 0.0), 0.01), "used": got}))
	print("FEASTDEADLY done")


## A film of him, his fight played by a hand that sees and steps out: `--plan=arm,bite,...` his moves, `--secs`, `--hero`, `--life=0.8` where his life begins,
## `--quick=1.4` so many times as fast worn down, `--soundlog=<file>`, `--ends=2.0` how long on after his end. FILM FROM and FILM TO its first and last pictures.
func _film() -> void:
	var cls: String = M._arg("hero") if M._arg("hero") != "" else "warrior"
	REACT = float(M._arg("react")) if M._arg("react") != "" else 0.3
	_clear = 0.55
	await _trial(cls, 10)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss:
			b = m
		else:
			M._monsters.list.erase(m)
			m.queue_free()
	_boss = b
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	_plain()
	h.practice = true
	M.practice = M._arg("quest") != "1"
	h.walked = 9999.0
	M.loot.taught = true
	load("res://scripts/hud.gd").filmed = true
	_grown()
	b.words = []
	b.title = "The Drowned Eye"
	# (his ground met already: his name and his line are his entrance's)
	M.stone.met = true
	# (`--intro=1`: his entrance played before it, in the same run)
	var intro: bool = M._arg("intro") == "1"
	load("res://scripts/boss_cine.gd").BOSS_INTROS = intro
	# (`--bare=1`: the picture alone: no buttons, flask, map, badges, names, no word; his weapon without words on it: no fire, no POWER)
	if M._arg("bare") == "1":
		for i in 3:
			h.loadout.front[i] = []
			h.loadout.behind[i] = []
		M.loot.derive()
		M.get_tree().process_frame.connect(_bare)
	# (no drops, no level, no page of a new word over his end: held back for the film)
	b.xp = 0.0
	b.summoned = true
	b.carries = []
	var G = M.map.f10gate
	h.world = G.at(G.len - 2.0)
	h._place()
	var tree: SceneTree = M.get_tree()
	var t := 0.0
	if intro:
		_record()
	while not M.stone.on_stone() and t < 9.0:
		_go(G.at(G.len + 1.0) - h.world)
		await tree.process_frame
		t += M.get_process_delta_time()
	_go(Vector2.ZERO)
	while M.stone._going:
		await tree.process_frame
	# (nothing said over it in words)
	if M._speech != null:
		M._speech.visible = false
	Feast.plan = []
	_told = true
	var spots: Array = []
	for q in M._arg("plan").split(",", false):
		var w: PackedStringArray = q.split("@")
		Feast.plan.append(w[0])
		spots.append(Vector2(float(w[1]), float(w[2])) if w.size() > 2 else Vector2(8.5, 6.4))
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 30.0
	if M._arg("life") != "":
		b.life = b.max_life * float(M._arg("life"))
	for i in 20:
		await tree.process_frame
	print("FILM FROM %d" % Engine.get_frames_drawn())
	if not intro:
		_record()
	if intro and b.cine != null:
		print("FILM ENTRANCE %d" % Engine.get_frames_drawn())
	while is_instance_valid(b) and b.cine != null:
		await tree.process_frame
	print("FILM ENTERED %d" % Engine.get_frames_drawn())
	var f = null
	t = 0.0
	while (f == null or f.mode == "idle") and t < 6.0:
		_go(F.stone_to_world(S, 8.5, 7.0) - h.world)
		await tree.process_frame
		t += M.get_process_delta_time()
		f = fight()
	print("FILM FIGHT %d" % Engine.get_frames_drawn())
	# (`--lies=wagon@3@2.2,ram@14@9`: what he spat before the film begins, and where it lies)
	for w in M._arg("lies").split(",", false):
		var q: PackedStringArray = w.split("@")
		f.wrecks.append({"k": q[0], "at": Vector2(float(q[1]), float(q[2])), "t": 5.0, "id": 90 + f.wrecks.size(), "from": 8.5, "skids": 0.0, "hit": true})
	# (`--closes=1`: his third act at once: the stone breaks up, he swallows the hero, and so on to his end)
	if M._arg("closes") == "1":
		for i in 24:
			_go(F.stone_to_world(S, _rest_at("closeat", Vector2(9.4, 6.0)).x, _rest_at("closeat", Vector2(9.4, 6.0)).y) - h.world)
			await tree.process_frame
		f.ph = 2
		f.ph_t = 9.0
		f.mv = {}
		b.life = b.max_life * Feast.CLOSES
	var dangers: Array = []
	var warned: Array = []
	var last := -9.0
	var was := ""
	var most := 0
	var quick := float(M._arg("quick")) if M._arg("quick") != "" else 1.0
	var life_was: float = b.life
	t = 0.0
	# (`--ways=0.47,0.75`: where his arms come up, one after another, a share of the way round the stone; without it anywhere, as he does)
	Feast.ways = Array(M._arg("ways").split(",", false)).map(func(q): return float(q))
	# (`--drags=3`: which arms of the film, counted from 1, drag on across the stone after they have fallen, as they do from his second act on)
	var drags: PackedStringArray = M._arg("drags").split(",", false)
	var arms := 0
	var had_arm := false
	var was_idle := true
	while is_instance_valid(b) and not b.dead and t < secs:
		await tree.process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var is_arm: bool = f.mode == "fight" and f.mv.get("k", "") == "arm"
		if is_arm and not had_arm:
			arms += 1
			f.mv["sweeps"] = str(arms) in drags
			f.mv["end"] = float(Feast.ARM["hit"]) + float(Feast.ARM["lie"]) + (float(Feast.ARM["sweep"]) if f.mv["sweeps"] else 0.0)
		had_arm = is_arm
		# (`--rests=1.6`: so long between two of his moves, that the film's hero gets to where he is told)
		var idle: bool = f.mode == "fight" and f.mv.is_empty()
		if idle and not was_idle and M._arg("rests") != "":
			f.rest = float(M._arg("rests"))
		was_idle = idle
		if quick != 1.0 and f.mode == "belly" and b.life < life_was:
			b.life = maxf(1.0, b.life - (life_was - b.life) * (quick - 1.0))
		# (his acts end where the plan says so: "half", "close"; till then his life stands over their marks)
		if not spots.is_empty() and f.mode == "fight":
			var next: String = Feast.plan.front() if not Feast.plan.is_empty() else ""
			# (`--side=left`: behind which end he comes up to rake)
			if next == "rake" and f.mv.is_empty() and M._arg("side") != "":
				f.light = Vector2(-2.6 if M._arg("side") == "left" else 19.6, 1.0)
				f.to = f.light
			if f.mv.is_empty() or f.mv["k"] == "close":
				_rest = spots[spots.size() - Feast.plan.size()] if not Feast.plan.is_empty() else Vector2(8.5, 6.4)
			if next in ["half", "close"] and f.mv.is_empty() and f.ph_t > 4.0:
				Feast.plan.pop_front()
				b.life = b.max_life * (Feast.HALF if next == "half" else Feast.CLOSES)
			elif Feast.plan.has("half") and f.ph == 1:
				b.life = maxf(b.life, b.max_life * (Feast.HALF + 0.04))
			elif Feast.plan.has("close") and f.ph == 2:
				b.life = maxf(b.life, b.max_life * (Feast.CLOSES + 0.04))
		life_was = b.life
		most = maxi(most, Show.bytes())
		h.life = maxf(h.life, h.max_life * 0.3)
		var now := "%d %s %s" % [f.ph, f.mode, f.mv.get("k", "-") if f.mode == "fight" else ""]
		if now != was:
			print("FILM %d %s, life %.2f, held %.1f MB" % [Engine.get_frames_drawn(), now, b.life / b.max_life, Show.bytes() / 1048576.0])
			was = now
		_eye_dangers(b, t, dangers, warned)
		dangers = dangers.filter(func(x): return t < float(x["until"]))
		var tg: Dictionary = _target(b)
		if f.mode == "fight" and f.mv.get("k", "") == "jam" and bool(tg.get("real", false)):
			# (he stands before his eye, not behind it, where one sees him strike)
			var e_: Vector2 = f.jam_eye()
			tg["face"] = F.stone_to_world(S, e_.x, e_.y)
			# (on the side away from his jaws: his tongue comes from there)
			tg["at"] = F.stone_to_world(S, e_.x + 0.75 * signf(e_.x - float(Feast.bite_at(f.mv["site"])["u"])), e_.y + 1.15)
			tg["r"] = -1.45
		if f.mode == "fight" and f.mv.get("k", "") == "laser" and float(f.mv["t"]) > float(f.mv["fires"]) - 0.5 and float(f.mv["t"]) < float(f.mv["ends"]) + 0.1:
			# (HIS LASER: he runs, round the stone, never stopping; `--stands=2.4@0.8`: but there, so long, where he stands still)
			h.auto_attack = false
			var still: PackedStringArray = M._arg("stands").split("@", false)
			var on_: float = float(f.mv["t"]) - float(f.mv["fires"])
			if still.size() > 1 and on_ > float(still[0]) and on_ < float(still[0]) + float(still[1]):
				_go(Vector2.ZERO)
				continue
			var on_to := _runs(f)
			_go(F.stone_to_world(S, on_to.x, on_to.y) - h.world)
			continue
		if f.mode == "belly" and f.belly != null and (f.belly.eye == "burn" or f.belly.eye == "load" and float(f.belly.eye_t) > float(CF.Belly.LASER["load"]) - 0.35):
			# (and round his stomach before it, as on the stone)
			h.auto_attack = false
			var px_: Vector2 = CF.Belly.to_px(at())
			var a_ := (px_ / Vector2(205.0, 118.0)).angle()
			var from_: Vector2 = px_ - f.belly.spot
			if not has_meta("round"):
				set_meta("round", float(M._arg("circles")) if M._arg("circles") != "" else 1.0 if Vector2(-sin(a_) * 205.0, cos(a_) * 118.0).dot(from_) >= 0.0 else -1.0)
			var on_ := CF.Belly.to_stone(Vector2.from_angle(a_ + 0.5 * float(get_meta("round"))) * Vector2(205.0, 118.0))
			_go(F.stone_to_world(S, on_.x, on_.y) - h.world)
			continue
		elif has_meta("round"):
			remove_meta("round")
		var to: Vector2 = Vector2(tg["at"]) - h.world
		var esc: Dictionary = _escape(b, dangers, t)
		if not esc.is_empty():
			h.auto_attack = false
			h.auto_whirl = false
			var way: Vector2 = esc["way"]
			if float(esc["dist"]) / PACE + 0.08 > float(esc["left"]) and float(esc["left"]) < 0.3 and t - last > 1.2:
				h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
				last = t
			_go(way)
			continue
		var near: bool = to.length() <= 1.7 + float(tg["r"])
		_go(Vector2.ZERO if near else to)
		if near and tg.has("face"):
			h._turn((Vector2(tg["face"]) - h.world).normalized())
		elif to.length() > 0.01:
			h._turn(to.normalized())
		h.auto_attack = near and bool(tg.get("real", true))
	h.auto_attack = false
	_go(Vector2.ZERO)
	if not is_instance_valid(b) or b.dead:
		print("FILM DIES %d" % Engine.get_frames_drawn())
		t = 0.0
		while t < (float(M._arg("ends")) if M._arg("ends") != "" else 8.0):
			await tree.process_frame
			t += M.get_process_delta_time()
			# (no word of the quest's over his end)
			M.loot.msgs.clear()
	if _heard != null:
		_heard.write(M._arg("soundlog"))
	print("FILM TO %d; most held %.1f MB; %s" % [Engine.get_frames_drawn(), most / 1048576.0, str(M._monsters.used)])


## Where one runs to who is hunted over the stone: round it from place to place, by the bollards at its near edge; the next one on from the nearest, once that is reached.
const ROUND_ := [Vector2(4.2, 7.6), Vector2(6.8, 6.5), Vector2(11.2, 6.6), Vector2(13.6, 8.0), Vector2(14.2, 5.0), Vector2(11.6, 3.2), Vector2(8.6, 3.6), Vector2(5.4, 3.4), Vector2(3.4, 5.0)]
var _next := -1
func _runs(f) -> Vector2:
	var p: Vector2 = F.world_to_stone(S, h.world.x, h.world.y)
	if _next < 0:
		_next = range(ROUND_.size()).reduce(func(a, i): return i if p.distance_to(ROUND_[i]) < p.distance_to(ROUND_[a]) else a, 0) + 1
	if p.distance_to(ROUND_[_next % ROUND_.size()]) < 0.9:
		_next += 1
	return f.whole(ROUND_[_next % ROUND_.size()], 0.6)


func _rest_at(flag: String, plain: Vector2) -> Vector2:
	var q: PackedStringArray = M._arg(flag).split("@", false)
	return Vector2(float(q[0]), float(q[1])) if q.size() > 1 else plain


var _heard = null
func _record() -> void:
	# (its pictures as the phone has them, each by its number; its sound is the recording's)
	if M._arg("frames") != "":
		DirAccess.make_dir_recursive_absolute(M._arg("frames"))
		var jobs: Array = []
		RenderingServer.frame_post_draw.connect(func() -> void:
			var im: Image = M.get_viewport().get_texture().get_image()
			var n := Engine.get_frames_drawn()
			jobs.append(WorkerThreadPool.add_task(func(): im.save_jpg("%s/%05d.jpg" % [M._arg("frames"), n], 0.93)))
			# (a job not waited for keeps its picture)
			while not jobs.is_empty() and (jobs.size() > 8 or WorkerThreadPool.is_task_completed(jobs[0])):
				WorkerThreadPool.wait_for_task_completion(jobs.pop_front()))
	if M._arg("tells") != "":
		_tells()
	if M._arg("soundlog") != "":
		_heard = load("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_frames_drawn())
		_heard.boss = b


## (`--tells=<file>`) WHERE ALL OF HIM IS in every picture of the film, one line a picture: his layers, his eye, his limbs' joints, what floats, the lifted water, the camera:
## tools/eye6/meets.py measures from it that nothing of him is in the stone, that water is seen between, and that every part of him is cut off at the water.
func _tells() -> void:
	var out := FileAccess.open(M._arg("tells"), FileAccess.WRITE)
	RenderingServer.frame_post_draw.connect(func() -> void:
		var G: Dictionary = Show.G
		if G.is_empty() or out == null:
			return
		var v3 := func(p) -> Array: return [snappedf(p.x, 0.01), snappedf(p.y, 0.01), snappedf(p.z, 0.01)]
		var line := {"n": Engine.get_frames_drawn(), "t": float(G["f"].mv.get("t", -1.0)), "mode": G["f"].mode, "k": str(G["f"].mv.get("k", "")), "clock": G["t"], "mid": [G["mid"].x, G["mid"].y + float(G["tip"])], "him_g": G.get("him_g", ""), "pics": {}, "limbs": {}}
		var hill = G.get("hill", Vector4.ZERO)
		line["eye"] = v3.call(G.get("eye", Vector3.ZERO))
		line["hero"] = [snappedf(G["hero"].x, 0.01), snappedf(G["hero"].y, 0.01)]
		var fg = fight()
		if fg != null:
			line["light"] = [snappedf(fg.light.x, 0.01), snappedf(fg.light.y, 0.01)]
			if fg.mv.get("k", "") == "arm":
				line["root"] = [snappedf(fg.mv["root"].x, 0.01), snappedf(fg.mv["root"].y, 0.01)]
			if fg.mv.has("spot"):
				line["spot"] = [snappedf(fg.mv["spot"].x, 0.01), snappedf(fg.mv["spot"].y, 0.01)]
		line["hill"] = [hill.x, hill.y, hill.z, G.get("hill_r", 1.0)]
		# (what is out of the stone in this picture, tiles)
		line["cuts"] = Array(G.get("out", [])).map(func(c): return [snappedf(c.x, 0.001), snappedf(c.y, 0.001), snappedf(c.z, 0.001), snappedf(c.w, 0.001)])
		if Feast.Stone.there != null:
			line["laid"] = [Feast.Stone.laid.x, Feast.Stone.laid.y]
		var T: Transform2D = M.get_viewport().canvas_transform
		var size: Vector2 = M.get_viewport().get_visible_rect().size
		line["cam"] = [T.x.x, T.origin.x, T.origin.y, size.x, size.y]
		# (how far what is thrown up reaches on the picture, dots: from, to; the crumbs too)
		var wide := Rect2()
		for q in G["fly"] + G.get("crumbs", []):
			var p_: Vector2 = Show.on(q["p"])
			wide = Rect2(p_, Vector2.ZERO) if wide.size == Vector2.ZERO and wide.position == Vector2.ZERO else wide.expand(p_)
		if fg != null and fg.mode == "belly" and fg.belly != null:
			var B_ = CF.Belly
			line["belly"] = {"eye": fg.belly.eye, "t": snappedf(fg.belly.eye_t, 0.001), "spot": [snappedf(fg.belly.spot.x, 0.1), snappedf(fg.belly.spot.y, 0.1)], "floor": snappedf(B_.ground(fg.belly.spot), 0.1), "in": G.get("dent", {}).get("in", ""), "level": snappedf(fg.belly.level, 0.1)}
			for q in G.get("gobs", []):
				var p_: Vector2 = Show.on((q["p"] as Vector3) * (Show.UNIT / B_.TILE))
				wide = Rect2(p_, Vector2.ZERO) if wide.size == Vector2.ZERO and wide.position == Vector2.ZERO else wide.expand(p_)
		line["flown"] = [snappedf(wide.position.x, 0.1), snappedf(wide.position.y, 0.1), snappedf(wide.end.x, 0.1), snappedf(wide.end.y, 0.1)]
		for k in G["pics"]:
			var n = G["pics"][k]
			if is_instance_valid(n) and n.visible and n is Show.Pic:
				var q := {"pos": [n.position.x, n.position.y], "at": [n.at.x, n.at.y], "src": [n.src.position.x, n.src.position.y, n.src.size.x, n.src.size.y]}
				if n.own != null:
					q["place"] = v3.call(n.own.get_shader_parameter("at"))
					q["sway"] = snappedf(float(n.own.get_shader_parameter("sway")), 0.0001)
				line["pics"][k] = q
		for k in G["limbs"]:
			var L = G["limbs"][k]
			if L.used == G["frame"]:
				line["limbs"][k] = {"J": Array(L.J).map(func(j): return [snappedf(j.x, 0.1), snappedf(j.y, 0.1), snappedf(j.z, 0.1), snappedf(j.w, 0.1)]), "D": Array(L.mat.get_shader_parameter("D")).map(func(j): return [snappedf(j.x, 0.001), snappedf(j.y, 0.001), snappedf(j.z, 0.001)]), "flips": L.flips.map(func(r): return [r.visible, r.is_visible_in_tree(), r.global_position.x, r.global_position.y, r.material == L.flip, L.flip.get_shader_parameter("flip")])}
		out.store_line(JSON.stringify(line))
		out.flush())


func _bare() -> void:
	for q in [M._hud, M.get("_mini"), M._speech]:
		if q != null and is_instance_valid(q) and q.visible:
			q.visible = false
	if is_instance_valid(b):
		b._said_t = 0.0
	# (no life over anybody, no numbers)
	h.set_meta("no_bar", true)
	for q in M._monsters.list:
		if is_instance_valid(q) and q.get("_bar") != null:
			q._bar = 0.0
	var fx_ = M.get("fx")
	if fx_ != null and is_instance_valid(fx_):
		fx_.floaters.clear()
		if fx_.get("_text") != null:
			fx_._text.visible = false
	var T = M._touch
	if T != null and is_instance_valid(T):
		for q in [T] + T.get_children():
			if q is CanvasItem:
				q.modulate.a = 0.0


## (as a player that far on: no talent point waiting, no button for one over the picture)
func _grown() -> void:
	var T = load("res://scripts/talents.gd")
	var more := true
	while more and T.spent(h.cls, h.talents) < T.points(M.loot.talent_level()):
		more = false
		for tl in T.tree(h.cls)["talents"]:
			if T.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and T.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				h.talents.append(tl["id"])
				h.talents_changed()
				more = true
				break


## He walks `way` (tiles), by the thumb's stick, as on a phone; nothing: he stands.
func _go(way: Vector2) -> void:
	var T = M._touch
	var d: Vector2 = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
	if T == null or not T.on:
		h.auto_dir = d
	elif d == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
	else:
		var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
		T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": d.x * 0.9, "dy": d.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


## The stone taken and put back: FEASTRULES lines, "N checks, M wrong" at the end.
var _cpu: Array = []
var _draws := 0.0
var _n := 0
var _wrong := 0
func _is(ok: bool, what: String) -> void:
	_n += 1
	_wrong += 0 if ok else 1
	print("FEASTRULES %s: %s" % ["ok" if ok else "WRONG", what])


func _rules() -> void:
	await _set_up()
	var map = M.map
	var was := {"tiles": map.tiles.duplicate(), "walk": map.walk.duplicate(), "nav": map.nav.duplicate(), "fence": map.fence}
	h.max_life = 1e6
	h.life = 1e6
	await _to_stone()
	var f = fight()
	while f == null or f.mode == "idle":
		await M.get_tree().process_frame
		f = fight()
	var fits := func(u: float, v: float) -> bool:
		var w: Vector2 = CF.stone_to_world(S, u, v)
		return map.fits(w.x, w.y, 0.3)
	_is(fits.call(3.0, 1.6) and fits.call(8.5, 6.0) and fits.call(3.0, 9.0), "the whole stone walked before a bite")
	# (every place of it, a little in from its edge, wherever the fight itself says that one stands)
	var shut_: Array = []
	for j in range(2, 43):
		for i in range(3, 65):
			var p_ := Vector2(i * 0.25, j * 0.25)
			if f.holds(p_, 0.3) and not fits.call(p_.x, p_.y):
				shut_.append(p_)
	_is(shut_.is_empty(), "no place of the whole stone is shut (%d, first %s)" % [shut_.size(), str(shut_.slice(0, 3))])
	# (three bites, the hero under each)
	for i in [0, 3, 4]:
		var q: Dictionary = Feast.bite_at(i)
		f.mv = {}
		h.world = CF.stone_to_world(S, clampf(float(q["u"]), 0.8, 16.2), clampf(float(q["v"]), 0.8, 10.2))
		h._invuln = 0.0
		f.last_great = {}
		Feast.plan = ["bite"]
		f.rest = 0.0
		var t := 0
		while f.bites.size() < [0, 3, 4].find(i) + 1 and t < 200:
			await M.get_tree().process_frame
			t += 1
		for k in 30:
			await M.get_tree().process_frame
		_is(f.bites.has(i) and not fits.call(clampf(float(q["u"]), 0.5, 16.5), clampf(float(q["v"]), 0.5, 10.5)), "bite %d taken where he stood, nothing stands in the hole" % i)
		_is(f.holds(at(), 0.3) and M.map.fits(h.world.x, h.world.y, 0.25), "he is on whole stone after it (%s)" % at())
		var w: Vector2 = CF.stone_to_world(S, float(q["u"]), float(q["v"]))
		_is(map.walk[floori(w.y) * map.w + floori(w.x)] == 0, "the tile in its middle is water")
	# (what is left is one piece)
	var seen := {}
	var open_: Array = [Vector2i(17, 12)]
	var all := 0
	for i in 34:
		for j in 22:
			if f.holds(Vector2(i * 0.5 + 0.25, j * 0.5 + 0.25), 0.3):
				all += 1
	while not open_.is_empty():
		var c: Vector2i = open_.pop_back()
		if seen.has(c) or c.x < 0 or c.y < 0 or c.x > 33 or c.y > 21 or not f.holds(Vector2(c.x * 0.5 + 0.25, c.y * 0.5 + 0.25), 0.3):
			continue
		seen[c] = true
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			open_.append(c + d)
	_is(seen.size() == all, "what is left hangs together: %d of %d places reached" % [seen.size(), all])
	var worst := 9
	for a in 5:
		for c in range(a + 1, 5):
			for e in range(c + 1, 5):
				var g = Feast.new()
				g.bites = [a, c, e]
				var row := 0
				for i in 30:
					if g.holds(Vector2(1.0 + i * 0.517, 6.0), 0.3):
						row += 1
				worst = mini(worst, row - 30)
	_is(worst == 0, "whichever three he takes, the way along the middle stays")
	f.mv = {}
	f._choose(at(), [])
	_is(f.mv.get("k", "") != "bite" and f._site(at()) == -1, "no fourth bite")
	f.mv = {}
	# (he is met again: the fight as it was, the floor whole)
	b.h2.a1.erase("fight")
	for i in 6:
		await M.get_tree().process_frame
	load("res://scripts/act1/eye_feast_boss.gd").put_back()
	Show.close()
	_is(map.tiles == was["tiles"] and map.walk == was["walk"] and map.nav == was["nav"] and map.fence == was["fence"], "the floor put back: its tiles, its walk, its monsters' ways, its fence")
	_is(Show.held.is_empty(), "his pictures let go")
	print("FEASTRULES %d checks, %d wrong" % [_n, _wrong])


## The cult's obelisks in his second act, his ward, his end, and the way off the stone after it (the story's floor, no practice).
func _quest() -> void:
	M.loot.cleared = 9
	await _set_up()
	h.max_life = 1e6
	h.life = 1e6
	h.unhurt = true
	if M._arg("clean") == "1":
		# (as a film shows him: his plain name, no banner, no button)
		_plain()
		h.practice = true
		M.practice = true
		load("res://scripts/hud.gd").filmed = true
		b.words = []
		b.title = "The Drowned Eye"
		M.stone.met = true
		b.summoned = true
		h.max_life = 441.0
		h.life = 441.0
	await _to_stone()
	var f = fight()
	while f == null or f.mode == "idle":
		await M.get_tree().process_frame
		f = fight()
	var P = Colossus._quest_pillars(b)
	var way0 := range(0, 13).map(func(i):
		var q: Vector2 = CF.stone_to_world(S, 8.0, 6.0 + i * 0.6)
		return M.map.fits(q.x, q.y, 0.3))
	_is(P != null and P.pillars.is_empty(), "the obelisks stand unlit in his first act")
	f.ph = 2
	f.ph_t = 0.0
	b.life = b.max_life * 0.6
	f.mv = {}
	f.rest = 99.0
	for i in 6:
		await M.get_tree().process_frame
	if P == null:
		return
	_is(P.pillars.size() == 3 and P.burning() == 3 and f.shielded and b.h2.ward_up(b), "in his second act the three burn, and he is warded")
	f.mv = {"k": "jam", "t": 1.0, "site": 0, "w": "ram"}
	_is(not b.h2.ward_up(b) and b.h2.reachable(b), "his jammed mouth is not")
	f.mv = {}
	for i in 3:
		var foot: Vector2 = F.EYE3["pillars"][i]
		var from := Vector2(8.5, -2.0)
		f.mv = {"k": "arm", "t": Feast.ARM["hit"] - 0.02, "root": from, "way": (foot - from).angle(), "end": 2.3, "sweeps": false}
		for k in 4:
			await M.get_tree().process_frame
		f.mv = {}
		f.rest = 99.0
	_is(P.burning() == 0, "an arm of his across each put them out")
	for i in 3:
		await M.get_tree().process_frame
	_is(not f.shielded, "his ward is down")
	f.turn_over("close", at(), [])
	var n := 0
	while f.mode != "belly" and n < 400:
		await M.get_tree().process_frame
		n += 1
	_is(f.mode == "belly" and f.belly != null, "he closes over the hero, who is in his stomach")
	n = 0
	while f.body_struck().is_empty() and n < 900:
		await M.get_tree().process_frame
		n += 1
	b.hurt(1e9)
	_is(b.dead, "struck in the eye, he is dead")
	await M._wait(9.5)
	var w := func(u: float, v: float) -> bool:
		var q: Vector2 = CF.stone_to_world(S, u, v)
		return M.map.fits(q.x, q.y, 0.3)
	var way := range(0, 13).map(func(i): return w.call(8.0, 6.0 + i * 0.6))
	_is(load("res://scripts/act1/eye_belly_draw.gd").now.is_empty() and way == way0, "the stone is up again, and the way from its middle to its jetty as it was (%s, before %s)" % [way.count(true), way0.count(true)])
	var far := 0
	var drops := 0
	for d in M.loot._drops:
		if str(d["kind"]) in ["gold", "orb"]:
			continue
		drops += 1
		var q := CF.world_to_stone(S, d["at"].x, d["at"].y)
		if not f.holds(q, 0.1) or q.x < 0.0 or q.x > 17.0 or q.y < 0.0 or q.y > 11.0:
			far += 1
	_is(far == 0, "what he left lies on whole stone (%d of %d not)" % [far, drops])
	h.world = CF.stone_to_world(S, 8.5, 14.6)
	await M._wait(3.0)
	_is(not M.stone.on_stone(), "the jetty's end carries him home")
	print("FEASTRULES %d checks, %d wrong" % [_n, _wrong])
