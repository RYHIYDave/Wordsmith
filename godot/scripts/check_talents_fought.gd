## THE FIVE TALENTS, SMOKE AND THE RANGER WITHOUT ANIMALS, EACH DONE ONCE (`--only=talentsfought --cls=<hero> --builds=<builds.json> [--part=<scene>]`): does it what its card says? A line a question, OK or WRONG.
## On a screen (xvfb-run) each scene is also pictured as it happens: <shots>/<scene>_<nn>.png.
extends "res://scripts/check_builds_fight.gd"

const SCENES := {"ranger": ["scatter", "runstart", "traps", "save"], "mage": ["hearth", "ball"], "tinkerer": ["gunarm"], "demon": ["earth"], "cleric": ["answer"], "warrior": ["smoke", "kinds"]}
const BUILD_OF := {"ranger": 2, "mage": 0, "tinkerer": 1, "demon": 1, "cleric": 0, "warrior": 0}
const TC_ := preload("res://scripts/tree_change.gd")
const Talents_ := preload("res://scripts/talents.gd")
var shots_n := 0
var scene := ""
var seen_ := false
var wrong := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	spy = Spy.new()
	spy.M = M
	Ground.live = spy
	seen_ = DisplayServer.get_name() != "headless"
	var c := str(M._arg("cls"))
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("builds")))
	B = (all[c][BUILD_OF[c]] as Dictionary).duplicate(true)
	B["words"] = {}
	B["uniques"] = {}
	await _set_up(c, 50)
	if seen_:
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
	for s in (str(M._arg("part")).split(",") if M._arg("part") != "" else SCENES[c]):
		scene = s
		shots_n = 0
		_clear()
		await M._wait(0.8)
		await call("_" + s + "_scene")
	Ground.live = null
	print("FOUGHT DONE %s: %d wrong" % [c, wrong])


func _line(ok: bool, what: String) -> void:
	wrong += 0 if ok else 1
	print("%s %s: %s" % ["OK   " if ok else "WRONG", scene, what])


func _clear() -> void:
	for m in M._monsters.list.duplicate():
		M._monsters.take_off(m)
	if h.wakes != null:
		h.wakes.list.clear()
	h.world = home
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if h.kit != null:
		h.kit.hold_auto = false
		h.kit.shots.clear()
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0
	spy.by = {}
	spy.hits = 0
	spy.on = true


func _stand(kind: String, off: Vector2, still := true):
	var m = M._monsters.call_up(kind, h.world + off, 900, -off.normalized())
	if m == null:
		return null
	m.world = h.world + off
	m.max_life = 1.0e7
	m.life = 1.0e7
	m.xp = 0
	m.seen = true
	if still:
		m.speed = 0.0
		m.state = "recover"
		m._t = 1e9
	else:
		m.state = "chase"
	return m


func _go(secs: float, pics := 0, every := 1) -> void:
	var t := 0.0
	var k := 0
	# (drawn only from the first picture wanted on: it needs --fixed-fps; whoever gives the game GPU particles takes this out)
	RenderingServer.render_loop_enabled = seen_ and shots_n < pics
	while t < secs:
		await M.get_tree().process_frame
		if M.get_tree().paused:
			M.get_tree().paused = false
		t += M.get_process_delta_time()
		if seen_ and k % every == 0 and shots_n < pics:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_png("%s/%s_%02d.png" % [dir, scene, shots_n])
			shots_n += 1
		k += 1


func _lost(m) -> float:
	return 1.0e7 - m.life


func _give(ids: Array, without: Array = []) -> void:
	h.talents = h.talents.filter(func(x): return not x in ids and not x in without) + ids
	h.talents_changed()
	h.loadout.refresh()


func _aim_at(m) -> void:
	h._turn((m.world - h.world).normalized())
	h.touch_aim = {0: m.world, 1: m.world}


# --- the Ranger ---

func _scatter_scene() -> void:
	_give(["scattershot"])
	_line(h.loadout.id(1) == "scattershot", "his hold is %s" % h.loadout.id(1))
	h.loadout.refresh()
	var m = _stand(K_["one"], Vector2(1, 0.0) * 1.7)
	var gap: float = h.world.distance_to(m.world) - m.r
	_aim_at(m)
	var n := 0
	h.auto_whirl = true
	var used := false
	for k in 60:
		await _go(0.001, 14 if not h.kit.attack.is_empty() else 0)
		if not h.kit.shots.is_empty() and not used:
			used = true
			n = h.kit.shots.size()
			h.auto_whirl = false
	_line(n == 9, "%d arrows leave at once" % n)
	_line(spy.hits >= 5, "%d of the nine hit one large enemy %.1f m before the bow (r %.2f); harm %.1f of his hit" % [spy.hits, gap, m.r, _lost(m) / h.avg_hit(1, 1.0)])
	for far in [4.5, 7.0]:
		_clear()
		var o = _stand(K_["one"], Vector2(1, 0) * far)
		_aim_at(o)
		h.auto_whirl = true
		await _go(0.3)
		h.auto_whirl = false
		await _go(1.0)
		_line((spy.hits > 0) == (far < 5.5), "%d hit one at %.1f m" % [spy.hits, far])


func _runstart_scene() -> void:
	_give(["runstart"], ["scattershot"])
	for far in [3.5, 6.0]:
		_clear()
		h.kit.ran_m = 0.0
		var out: float = far if far > 5.0 else 3.5
		var gone := 0.0
		var was: Vector2 = h.world
		var way := Vector2(1, 0)
		while gone < out:
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
			await _go(0.001)
			gone += h.world.distance_to(was)
			was = h.world
			if h.world.distance_to(home) > 2.5:
				way = (home - h.world).normalized()
		h.auto_dir = Vector2.ZERO
		shots_n = 0 if far > 5.0 else 99
		var m = _stand(K_["one"], Vector2(1, 0.2) * 3.6)
		_aim_at(m)
		var n := 0
		h.auto_attack = true
		for k in 30:
			await _go(0.001, 14 if not h.kit.attack.is_empty() else 0)
			if not h.kit.shots.is_empty() and n == 0:
				n = h.kit.shots.size()
				h.auto_attack = false
		_line(n == (3 if far > 5.0 else 1), "after %.1f m: %d arrows; %d hit the one enemy 3.7 m off" % [gone, n, spy.hits])
		if far > 5.0:
			_line(spy.hits == 3, "all three strike one enemy alone")


func _traps_scene() -> void:
	_give(["poisontraps"], ["minefield"])
	var m = _stand(K_["one"], Vector2(0.9, 0.0))
	h.auto_roll = h.world + Vector2(-3.5, 0)
	var zones := 0
	var burst := -1.0
	for k in 200:
		await _go(0.001)
		if k % 15 == 0 and M._arg("say") == "1":
			print("  traps ", h.kit.traps.map(func(q): return [snappedf(q["arm"], 0.1), snappedf(Vector2(q["x"], q["y"]).distance_to(m.world), 0.1)]), " has ", h.has("poisontraps"), " zones ", h.wakes.list.map(func(z): return z["kind"]), " lost ", _lost(m), " to ", h.world.distance_to(m.world))
		var v: Array = h.wakes.list.filter(func(z): return z["kind"] == "venom")
		if not v.is_empty() and zones == 0:
			zones = v.size()
			burst = _lost(m)
			print("  cloud: r %.1f, %.1f s, %.0f a second" % [v[0]["r"], v[0]["dur"], v[0]["dmg"]])
		if zones > 0:
			await _go(0.001, 12, 2)
	_line(zones > 0, "%d cloud(s) where his trap burst; the burst %.0f, in all %.0f" % [zones, burst, _lost(m)])


func _save_scene() -> void:
	var TC = preload("res://scripts/tree_change.gd")
	h.talents = ["fleet", "windrunner", "keeneye"]
	h.talents_changed()
	var run: Dictionary = SaveT.run_of(M)
	run["talents"] = ["fleet", "windrunner", "wildcompanion", "rally", "keeneye", "venom", "huntcompanion"]
	run["trees"] = []
	run["bag"] = [{"unique": "packcollar", "slot": "amulet", "name": "The Pack Collar", "ilvl": 14, "mods": []}]
	run["gear"]["amulet"] = {"unique": "packcollar", "slot": "amulet", "name": "The Pack Collar", "ilvl": 14, "mods": []}
	M.slot_note = []
	SaveT.restore_run(M, run)
	if M.has_method("restore_talents"):
		M.restore_talents(run)
	TC.mend_save(M, run)
	print("  ", h.talents, " ", M.slot_note)
	_line(not h.talents.any(func(x): return x in ["wildcompanion", "rally", "huntcompanion"]) and h.talents.has("venom"), "the three are gone, the rest kept")
	_line((M.slot_note as Array).any(func(x): return "3 talent points are back" in str(x)), "told once: %s" % [M.slot_note])
	var all: Array = M.loot.gear.values() + M.loot.bag
	_line(not all.any(func(x): return x is Dictionary and x.get("unique") == "packcollar"), "no Pack Collar left")
	_line(all.filter(func(x): return x is Dictionary and x.get("unique") == "hairtrigger").size() >= 2, "another unique in place of each: %s" % [all.filter(func(x): return x is Dictionary and x.get("unique") != null).map(func(x): return "%s %s" % [x["name"], x.get("ilvl")])])
	var again: Dictionary = SaveT.run_of(M)
	M.slot_note = []
	_line(not TC.mend_save(M, again), "saved and read again: nothing more is said")


## `--part=oldsave --out=<file>`: a Ranger saved by the game as it was (check_all_heroes.gd --part=write in the last release), read as the game reads him: his Collar in the bag, then worn with gloves on,
## then worn with a full bag and gloves on, then in the stash.
func _oldsave_scene() -> void:
	var was: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("out")))["ranger"]
	var collar: Dictionary = (was["bag"] as Array).filter(func(x): return x is Dictionary and x.get("unique") == "packcollar")[0]
	var gloves: String = was["gear"]["gloves"]["name"]
	for how in ["in his bag", "worn", "worn, his bag full"]:
		var run: Dictionary = was.duplicate(true)
		if how != "in his bag":
			run["bag"] = []
			run["gear"]["amulet"] = collar.duplicate(true)
		if how == "worn, his bag full":
			for i in M.loot.BAG:
				run["bag"].append(was["gear"]["belt"].duplicate(true))
		run["oneLife"] = true
		M.slot_note = []
		# (as the game starts: nothing in hand yet)
		M.loot.bag = []
		SaveT.restore_run(M, run)
		M._restored = run
		M.set_class("ranger", false)
		M.restore_talents(run)
		TC_.mend_save(M, run)
		var bag: Array = M.loot.bag.filter(func(x): return x is Dictionary)
		var worn: Dictionary = M.loot.gear
		var all: Array = worn.values().filter(func(x): return x is Dictionary) + bag
		var got: Array = all.filter(func(x): return x.get("unique") == "hairtrigger")
		print("  ", how, ": ", h.talents, " ", M.slot_note, "; amulet ", worn.get("amulet")["name"] if worn.get("amulet") is Dictionary else "none", ", gloves ", worn["gloves"]["name"], ", bag ", bag.size())
		_line(h.talents == ["fleet", "windrunner", "keeneye", "venom"] and Talents_.points(M.loot.talent_level()) - Talents_.spent("ranger", h.talents) >= 3, "%s: the three gone, %d points to spend" % [how, Talents_.points(M.loot.talent_level()) - Talents_.spent("ranger", h.talents)])
		var at := "kept" if how == "in his bag" else ("empty" if not worn.get("amulet") is Dictionary else "holding it")
		_line(at == {"in his bag": "kept", "worn": "empty", "worn, his bag full": "holding it"}[how] and got.size() == 1 and not all.any(func(x): return x.get("unique") == "packcollar") and worn["gloves"]["name"] == gloves, "%s: no Collar, one %s of level %s, his gloves still on, his amulet's place %s" % [how, got[0]["name"] if not got.is_empty() else "-", got[0]["ilvl"] if not got.is_empty() else "-", at])
	var chest: Array = [collar.duplicate(true), null, was["gear"]["belt"]]
	preload("res://scripts/tree_change.gd").no_collar(M.loot, chest)
	_line(chest[0]["unique"] == "hairtrigger" and chest[1] == null and chest[2]["name"] == was["gear"]["belt"]["name"], "in the stash: %s, the rest as it was" % chest[0]["name"])


# --- the Mage ---

func _hearth_scene() -> void:
	_give(["fuel"], ["kindling", "aura", "ball"])
	var got := {}
	for inside in [false, true]:
		_clear()
		var m = _stand(K_["one"], Vector2(2.2, 0.6))
		if inside:
			h.wakes.add_patch(0, "burn", h.world + Vector2(0.3, 0.1), 1.8, 9.0, 1.0, "fire")
		var s := 0.0
		for k in 200:
			m.burn_t = 3.0
			s += W.burn_more(h)
		got[inside] = s / 200.0
		m.set_alight(1.0, 9.0)
		_aim_at(m)
		if inside:
			await _go(0.9, 6, 4)
	_line(got[true] >= got[false] * 1.5, "her fire does %d%% more to a burning enemy outside her burning ground, %d%% within it" % [roundi(got[false] * 100.0), roundi(got[true] * 100.0)])


func _ball_scene() -> void:
	h.picks = h.picks.duplicate()
	h.picks["@tap"] = "ball"
	_give(["ball"], ["kindling", "aura", "searing", "fuel"])
	_line(h.loadout.id(0) == "ball", "her tap is %s" % h.loadout.id(0))
	for lit in [0, 2, 6]:
		_clear()
		shots_n = 0 if lit == 6 else 99
		var them: Array = []
		for i in 6:
			them.append(_stand(K_["near"][0], Vector2(3.4, 0.0) + (Vector2.from_angle(i * TAU / 5.0) * 1.0 if i > 0 else Vector2.ZERO)))
		for i in lit:
			them[i].set_alight(0.001, 30.0)
		_aim_at(them[0])
		h.auto_attack = true
		var at_ := -1
		for k in 60:
			await _go(0.001, 16 if spy.hits > 0 or not h.kit.shots.is_empty() else 0)
			if h.kit.attack.size() > 0:
				h.auto_attack = false
		var total := 0.0
		for m in them:
			total += _lost(m)
		print("  lit %d: %d hits, %.2f of her hit in all" % [lit, spy.hits, total / h.avg_hit(0, 1.0)])
		got_[lit] = spy.hits
	_line(got_[2] > got_[0] and got_[6] > got_[2], "more bursts for more that burn: %s hits" % [got_])


var got_ := {}


# --- the Tinkerer, the Demon, the Cleric ---

func _gunarm_scene() -> void:
	_give(["gunarm"], ["markii"])
	h.auto_whirl = true
	await _go(0.4)
	h.auto_whirl = false
	await _go(2.0)
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	_line(h.kit.golems.size() > 0, "%d golem(s)" % h.kit.golems.size())
	var g: Dictionary = h.kit.golems[0]
	var near = _stand(K_["one"], Vector2(g["x"], g["y"]) - h.world + Vector2(0.9, 0.0))
	var far = _stand(K_["near"][0], near.world - h.world + Vector2(3.2, 0.6))
	var far2 = _stand(K_["near"][1], far.world - h.world + Vector2(0.9, 0.9))
	_aim_at(near)
	h.auto_whirl = true
	await _go(0.4)
	h.auto_whirl = false
	var sent := 0
	for k in 110:
		var was: float = _lost(far)
		await _go(0.001, 26 if shots_n > 0 else 0)
		if _lost(far) > was and shots_n == 0:
			await _go(0.001, 1)
			sent = k
	var sp := 0.0
	var fi := 0.0
	for q in spy.by:
		if "tesla" in q:
			sp += spy.by[q]
		else:
			fi += spy.by[q]
	_line(_lost(far) > 0.0 and _lost(far2) > 0.0, "sparks at who is out of reach: %.0f and %.0f" % [_lost(far), _lost(far2)])
	_line(fi > sp, "his fists %.0f, his sparks %.0f" % [fi, sp])


func _earth_scene() -> void:
	var got := {}
	for with_ in [false, true]:
		if with_:
			_give(["dmearth"], ["dmtwice", "dmrites", "dmdrag"])
		else:
			_give([], ["dmearth", "dmtwice", "dmrites", "dmdrag"])
		_clear()
		await _go(0.3)
		h.kit.blaze = 1.0
		var m = _stand(K_["one"], Vector2(1.6, 0.3))
		_aim_at(m)
		m.set_alight(0.001, 30.0)
		h.auto_whirl = true
		var most := 0.0
		for k in 50:
			var a: float = _lost(m)
			await _go(0.001, 14 if with_ else 0, 2)
			most = maxf(most, _lost(m) - a)
			if h.kit.blaze < 0.5:
				h.auto_whirl = false
				break
		await _go(0.25, 14 if with_ else 0)
		got[with_] = [most / h.avg_hit(1, 1.0), h.kit.blaze, h.kit.least()]
	_line(got[true][0] > got[false][0] * 2.2, "Damnation %.2f of his hit without it, %.2f with" % [got[false][0], got[true][0]])
	_line(absf(got[true][1] - got[true][2]) < 0.35, "after it the Blaze is %.2f, its smallest %.2f" % [got[true][1], got[true][2]])


func _answer_scene() -> void:
	_give(["clanswer"], ["clthree"])
	var a = _stand(K_["near"][0], Vector2(1.1, 0.0))
	var b = _stand(K_["far"], Vector2(4.5, 1.5))
	_aim_at(b)
	h.unhurt = false
	h.kit.hold_auto = true
	h.auto_whirl = true
	await _go(0.6)
	h.hurt_by(10.0, "phys", [], {}, b, b.world)
	await _go(0.5, 12)
	_line(_lost(b) > 0.0 and _lost(a) <= 0.0, "the one who struck her, %.1f m off, takes %.2f of her hit; the nearest %.0f" % [h.world.distance_to(b.world), _lost(b) / h.avg_hit(0, 1.0), _lost(a)])
	var n: int = spy.hits
	for k in 90:
		h.hurt_by(0.1, "phys", [], {}, a if k % 2 == 0 else b, a.world)
		await _go(0.001)
	_line(spy.hits - n >= 2 and spy.hits - n <= 4, "struck 90 times in 3 seconds: %d answers" % (spy.hits - n))
	h.kit.hold_auto = false
	h.auto_whirl = false


# --- Smoke ---

func _smoke_scene() -> void:
	_lay_words(50)
	print("  ", h.loadout.put(0, "front", "smoking"))
	h.loadout.refresh()
	h.unhurt = true
	var a = _stand(K_["near"][0], Vector2(1.3, -0.5), false)
	var b = _stand(K_["near"][1], Vector2(1.9, 0.9), false)
	h.cw.smoked[a.get_instance_id()] = {"m": a, "t": 30.0, "k": 0.4, "i": 0, "born": 0.0}
	h.cw.smoked[b.get_instance_id()] = {"m": b, "t": 30.0, "k": 0.4, "i": 0, "born": 0.0}
	h._tell({"t": "cwSmoke", "m": a, "x": a.world.x, "y": a.world.y, "fresh": true})
	h._tell({"t": "cwSmoke", "m": b, "x": b.world.x, "y": b.world.y, "fresh": true})
	if M._arg("say") == "1":
		for k in 10:
			await _go(0.2)
			print("  ", a.state, " ", b.state, " turns ", h.cw.turns(a), h.cw.turns(b), " apart ", a.world.distance_to(b.world), " reach ", a._reach(), " ", b._reach(), " seen ", a.seen, " cd ", a._cd, " ", a._turn_on, " ", h.cw.smoked.size())
	await _go(3.0, 30, 3)
	_line(_lost(a) > 0.0 and _lost(b) > 0.0, "two in smoke strike each other: %.1f and %.1f of his hit in 3 seconds" % [_lost(a) / h.avg_hit(0, 1.0), _lost(b) / h.avg_hit(0, 1.0)])
	_clear()
	var k1 = _stand(K_["near"][0], Vector2(1.2, 0.0), false)
	var boss_ = _stand(K_["one"], Vector2(1.6, 1.2), false)
	boss_.boss = true
	h.cw.smoked[boss_.get_instance_id()] = {"m": boss_, "t": 30.0, "k": 0.4, "i": 0, "born": 0.0}
	await _go(3.0)
	_line(_lost(k1) <= 0.0, "a boss in smoke strikes nobody else: %.0f" % _lost(k1))
	_clear()
	var v = _stand(K_["near"][0], Vector2(1.4, 0.0), false)
	var w = _stand(K_["near"][1], Vector2(1.9, 0.9), false)
	v.life = h.avg_hit(0, 0.5)
	h.cw.smoked[w.get_instance_id()] = {"m": w, "t": 30.0, "k": 0.4, "i": 0, "born": 0.0}
	await _go(3.0)
	_line(v.dead, "one killed by another is dead by his hand (last move %d)" % v.last_skill)
	h.unhurt = false


## Two of every common kind in smoke beside each other: each must strike the other.
func _kinds_scene() -> void:
	h.unhurt = true
	var bad: Array = []
	var left: Array = []
	var tried: Array = []
	var n := 0
	for f in (str(M._arg("floors")).split(",") if M._arg("floors") != "" else ["6", "15"]):
		await M.go_to("floor" + f, "down")
		await M._wait(0.5)
		_ground()
		h.unhurt = true
		for k in M._monsters._plain.keys():
			_clear()
			var a = _stand(k, Vector2(2.2, -0.5), false)
			if a == null:
				left.append(k + " not called")
				continue
			var b = _stand(k, Vector2(2.2, 0.9), false)
			if a.boss or a.waits or a.h2 != null and not a.h2.has_method("_smoke_turned") or b == null:
				left.append("%s%s" % [k, " boss" if a.boss else ""])
				continue
			for m in [a, b]:
				h.cw.smoked[m.get_instance_id()] = {"m": m, "t": 30.0, "k": 0.4, "i": 0, "born": 0.0}
			await _go(12.0 if k in ["crawler", "drowned"] else 5.0)
			if M._arg("say") == "1" and _lost(a) + _lost(b) <= 0.0:
				print("  ", k, " ", a.state, " ", a.h2.mode if a.h2 != null else "", " a1 ", a.h2.a1 if a.h2 != null else {}, " apart ", a.world.distance_to(b.world), " turns ", h.cw.turns(a), " cd ", a._cd, " act ", a.h2.act if a.h2 != null else null, " ", h.cw.beside(a, 1.4) != null)
			n += 1
			tried.append(k)
			if not is_instance_valid(a) or not is_instance_valid(b) or _lost(a) + _lost(b) <= 0.0:
				bad.append(k)
	print("  left out: ", ", ".join(left))
	_line(bad.is_empty(), "%d kinds tried two by two in smoke (%s); not one blow from: %s" % [n, ", ".join(tried), bad])
	h.unhurt = false


# --- THE STILLS (`--part=pics`): each new thing at the moment it happens ---

## Pictured from now on, a picture a step, `n` of them, as soon as `when` says so.
func _snaps(name: String, n: int, when: Callable, most := 6.0, every := 1) -> void:
	scene = name
	shots_n = 0
	var t := 0.0
	# (the pictures of the floor and of whoever stands on it are drawn a few times before the first is kept)
	RenderingServer.render_loop_enabled = true
	while t < most and not when.call():
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	await _go(n * every / 30.0 + 0.2, n, every)
	print("  %s: %d pictures after %.1f s" % [name, shots_n, t])


func _crowd(kinds: Array, at: Array, still := true) -> Array:
	var out: Array = []
	for i in at.size():
		out.append(_stand(kinds[i % kinds.size()], at[i], still))
	return out


func _pics_scene() -> void:
	var near: Array = K_["near"]
	match str(M._arg("cls")):
		"ranger":
			_give(["scattershot", "poisontraps"], ["minefield"])
			var them: Array = _crowd(near, [Vector2(2.4, 0.0), Vector2(3.0, 1.1), Vector2(3.2, -1.0), Vector2(4.0, 0.4)])
			_aim_at(them[0])
			h.auto_whirl = true
			await _snaps("still_point_blank", 12, func(): return not h.kit.shots.is_empty() or (not h.kit.attack.is_empty() and h.kit.attack["age"] > h.kit.attack["wind"] * 0.8))
			h.auto_whirl = false
			_clear()
			_give(["runstart"], ["scattershot"])
			them = _crowd(near, [Vector2(3.4, 0.0), Vector2(3.6, 0.9), Vector2(3.6, -0.9)])
			h.kit.ran_m = 9.0
			_aim_at(them[0])
			h.auto_attack = true
			await _snaps("still_running_start", 10, func(): return not h.kit.shots.is_empty() or (not h.kit.attack.is_empty() and h.kit.attack["age"] > h.kit.attack["wind"] * 0.7))
			h.auto_attack = false
			_clear()
			var lone = _stand(near[0], Vector2(4.6, 0.3))
			h.kit.ran_m = 9.0
			_aim_at(lone)
			h.auto_attack = true
			await _snaps("still_running_start_one", 12, func(): return not h.kit.shots.is_empty() or (not h.kit.attack.is_empty() and h.kit.attack["age"] > h.kit.attack["wind"] * 0.7))
			h.auto_attack = false
			_clear()
			them = _crowd(near, [Vector2(0.9, 0.0), Vector2(1.4, 0.9), Vector2(1.5, -0.8)])
			h.auto_roll = h.world + Vector2(-3.0, 0.5)
			await _snaps("still_poison_traps", 12, func(): return h.wakes.list.any(func(z): return z["kind"] == "venom"), 6.0, 3)
		"mage":
			_give(["fuel"], ["kindling", "aura", "ball"])
			_lay_words(50)
			h.loadout.put(0, "behind", "fire")
			h.loadout.put(0, "front", "fire")
			h.loadout.refresh()
			var them: Array = _crowd(near, [Vector2(1.6, 0.3), Vector2(2.2, -0.7), Vector2(2.2, 1.0)])
			h._wake(0, h.world + Vector2(0.35, 0.2), 1.6, 1.0)
			_aim_at(them[0])
			await _go(0.5)
			h.auto_attack = true
			await _snaps("still_hearth", 12, func(): return not h.kit.attack.is_empty(), 6.0, 2)
			h.auto_attack = false
			_clear()
			h.picks["@tap"] = "ball"
			_give(["ball"], ["fuel"])
			them = _crowd(near, [Vector2(3.2, 0.0), Vector2(3.9, 0.8), Vector2(3.9, -0.8), Vector2(4.4, 0.1)])
			for m in them:
				m.set_alight(0.001, 30.0)
			_aim_at(them[0])
			h.auto_attack = true
			await _snaps("still_ball", 16, func(): return not h.kit.shots.is_empty())
			h.auto_attack = false
		"tinkerer":
			_give(["gunarm"], ["markii"])
			h.auto_whirl = true
			await _go(0.4)
			h.auto_whirl = false
			await _go(2.2)
			var g: Dictionary = h.kit.golems[0]
			var from: Vector2 = Vector2(g["x"], g["y"]) - h.world
			var n0 = _stand(K_["one"], from + Vector2(0.9, 0.0))
			var far = _stand(near[0], from + Vector2(3.6, 0.6))
			_stand(near[1], from + Vector2(4.3, 1.5))
			h.kit.charges[1] = 1
			h.kit.cd[1] = 0.0
			_aim_at(n0)
			h.auto_whirl = true
			await _snaps("still_gun_arm", 10, func(): return _lost(far) > 0.0)
			h.auto_whirl = false
		"demon":
			_give(["dmearth"], ["dmtwice", "dmrites", "dmdrag"])
			var them: Array = _crowd(near, [Vector2(1.5, 0.3), Vector2(1.2, -1.2), Vector2(-1.5, 0.6), Vector2(2.2, 1.2)])
			for m in them:
				m.set_alight(0.001, 30.0)
			h.kit.blaze = 1.0
			await _go(0.5)
			h.kit.blaze = 1.0
			_aim_at(them[0])
			h.auto_whirl = true
			await _snaps("still_hell_on_earth", 14, func(): return not h.kit.attack.is_empty(), 6.0, 2)
			h.auto_whirl = false
		"cleric":
			_give(["clanswer"], ["clthree"])
			var b = _stand(near[0], Vector2(2.4, 0.6))
			_aim_at(b)
			h.auto_whirl = true
			h.kit.hold_auto = true
			await _go(0.8)
			RenderingServer.render_loop_enabled = true
			await M._wait(0.2)
			h.hurt_by(10.0, "phys", [], {}, b, b.world)
			await _snaps("still_answer", 10, func(): return true)
			h.kit.hold_auto = false
			h.auto_whirl = false
		"warrior":
			_lay_words(50)
			h.loadout.put(0, "front", "smoking")
			h.loadout.refresh()
			h.unhurt = true
			var them: Array = _crowd([near[0], near[1]], [Vector2(1.6, -0.6), Vector2(1.9, 0.6), Vector2(2.9, 0.0)], false)
			for m in them:
				h.cw.struck(m, 0, h.loadout.r(0))
				h.cw.smoked[m.get_instance_id()]["t"] = 30.0
			await _snaps("still_smoke", 16, func(): return them.any(func(m): return _lost(m) > 1.0 or (m.h2 != null and m.h2._smoke_blow != null)), 8.0, 2)
			h.unhurt = false
