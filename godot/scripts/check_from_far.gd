## A BOSS FOUGHT FROM FAR (the owner's word of 25 Dec 2026: every boss once up close, once with one who keeps his distance), in the running game:
##   `--only=fromfar --boss=scraper|cantor|crier --cls=ranger|mage|spellslinger|cannoneer --shots=<ABS dir> --phone=1266x585 --touch=1 --newfights=1 --placesanew=all`
##   `--what=measure [--fights=2] [--react=0.6]`  whole fights, both sides' lives and harm the game's own: for each move how often begun, how often it came to where he was, how often it struck,
##        how much nearer it brought the boss; how long he was walked after in vain, stood about, was out of the picture; falls, flasks, the worst blow. One line FROMFAR {json} a fight, and a table.
##        `--near=1`: the same with one who fights up close, for the two side by side (then `--cls=warrior`)
##   `--what=film`  one fight from the entrance to two seconds after the end (tools/clean_film.sh <boss>-far)
##   `--hold=0.45`  (the Scraper) his life stays at so much of it: what he does only then, often enough to count
##   `--pulls=1`    (the Crier) so many of his carpets are pulled from under him; without it every other one, by chance
##   `--alone=scraper|quill`  (floor 13) the other one falls at once and this one's life stays at half: its wild end, minutes of it
##   `--signs=1`    besides: a picture of every move that strikes a place, at half its warning (<shots>/sign_<move>.png, the first of each)
## THE HERO WHO KEEPS AWAY (`_away`): six to eight tiles from whoever is nearest; he stands and shoots while there is room, goes when they come, round the hall and not into its corners; what is
## marked he leaves as check_boss_profile.gd's good player does (he sees it `--react` seconds after it shows), at a walk or with his roll.
extends "res://scripts/check_boss_profile.gd"

const Bare := preload("res://scripts/bare_film.gd")

## (how far to either side of the middle of their ground he goes)
var HALF := 7.4
var far := true
var _acts_on := {}
var _table_of := {}
var _born_now: Array = []
var _vain := {}
var _vains: Array = []
var _idle := {}
var _idle_why := {}
var _idles: Array = []
var _frames := 0
var _seen := {"both": 0, "hero": 0, "gone": 0.0, "gone_most": 0.0, "cut": 0}
var _dists: Array = []
var _hero_was := Vector2.INF
var _was := {}
var _signs := {}
var _on := false
var _clock := 0.0
var _way_now := Vector2.ZERO
var _go_until := 0.0
var _fled := 0
var _leapt := -9.0
var _pace: Array = []
## (so far from the middle of the hall he stands still and shoots, and no farther)
var INNER := 8.5
var _slipped := {}
var _shots := 0
var _uses := -1
var _harm := 0.0
var _life_was := 0.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = M._arg("boss") if M._arg("boss") != "" else "scraper"
	far = M._arg("near") != "1"
	var f: int = FLOOR_OF[kind]
	HeroS.BOSS_HIT_HARDER = false
	REACT = float(M._arg("react")) if M._arg("react") != "" else (0.35 if M._arg("what") == "film" else 0.6)
	KEEP = 7.0 if far else 0.0
	# (floor 13's two painted anew: `--late=1`, he goes out of a shadow's way only once it stands still)
	load("res://scripts/act2/pair/duet.gd").LATE = M._arg("late") == "1"
	M.get_tree().process_frame.connect(_watch)
	if far:
		steer = _away
		SECONDS = true
	if M._arg("what") == "film":
		await _film(f)
		return
	var sum := {}
	for cls in (M._arg("cls") if M._arg("cls") != "" else "ranger,mage").split(","):
		for n in (int(M._arg("fights")) if M._arg("fights") != "" else 2):
			_range_of(cls)
			seed(9000 + 1000 * n + 31 * cls.length() + int(M._arg("seed") if M._arg("seed") != "" else "0"))
			_fresh()
			_on = true
			var r: Dictionary = await _fight(cls, f, "good", float(M._arg("secs")) if M._arg("secs") != "" else 200.0)
			_on = false
			_say(cls, n, r)
			for k in _table_of:
				var a: Array = sum.get_or_add(k, [0, 0, 0, 0.0, 0.0])
				for i in 5:
					a[i] += _table_of[k][i]
	print("FROMFAR MOVES, all fights together: move | begun | came to where he was | struck him | the boss nearer by (mean, tiles) | he went (mean, tiles)")
	for k in sum:
		var a: Array = sum[k]
		print("FROMFAR   %-22s %3d | %3d | %3d | %5.1f | %4.1f" % [k, a[0], a[1], a[2], a[3] / maxi(1, a[0]), a[4] / maxi(1, a[0])])
	print("FROMFAR done")


## (whose shot carries eight tiles only keeps a little nearer)
func _range_of(cls: String) -> void:
	if far:
		KEEP = 6.0 if cls == "cannoneer" else 5.0 if cls == "mage" else 7.0


func _fresh() -> void:
	_acts_on = {}
	_table_of = {}
	_born_now = []
	_dares = {}
	_pulled = {}
	_vain = {}
	_mixed = {}
	_vains = []
	_idle = {}
	_idles = []
	_frames = 0
	_seen = {"both": 0, "hero": 0, "gone": 0.0, "gone_most": 0.0, "cut": 0, "out": 0, "out_most": 0.0}
	_dists = []
	_was = {}
	_hero_was = Vector2.INF
	_clock = 0.0
	_leapt = -9.0
	_slipped = {}
	_pace = []
	_fled = 0
	_shots = 0
	_uses = -1
	_harm = 0.0
	_life_was = 0.0


func _say(cls: String, n: int, r: Dictionary) -> void:
	if kind == "crier" and is_instance_valid(_boss) and _boss.h2 != null and _boss.h2.get("diary") != null:
		print("FROMFAR   meanwhile, his diary: %s" % [_boss.h2.diary])
	if kind == "cantor":
		var CF = load("res://scripts/act1/cantor_fight.gd")
		print("FROMFAR   meanwhile, his diary: %s; open %.1f of %.1f s (%d of 100)" % [" ".join(CF.diary.map(func(q): return "%.1f %s" % q)), CF.open_for[0], CF.open_for[1], roundi(100.0 * CF.open_for[0] / maxf(1.0, CF.open_for[1]))])
	_dists.sort()
	var worst := 0.0
	var all: Array = r.get("blows", []) + (r["mate"]["blows"] if r.has("mate") and r["mate"].has("blows") else [])
	for b in all:
		worst = maxf(worst, float(b["share"]))
		if int(b["idx"]) == 1:
			(_table_of.get_or_add(str(b["mv"]), [0, 0, 0, 0.0, 0.0]) as Array)[2] += 1
	_pace.sort()
	if not _pace.is_empty():
		print("FROMFAR   as he runs he makes %.1f tiles a second (the slowest tenth %.1f); he runs %d of 100 pictures; nobody nearer than 5.5 tiles in %d of 100" % [_pace[_pace.size() / 2], _pace[_pace.size() / 10], 100 * _pace.size() / maxi(1, _frames), 100 * _dists.filter(func(x): return x > 5.5).size() / maxi(1, _dists.size())])
	_vains.sort()
	_idles.sort()
	print("FROMFAR %s" % JSON.stringify({"cls": cls, "n": n, "far": far, "won": r.get("won"), "secs": roundi(float(r.get("t", 0))), "falls": r.get("falls"), "flasks": r.get("flasks"), "rolls": r.get("evades"),
		"blows": all.size(), "worst": snappedf(worst, 0.01), "off_mid": snappedf(_dists[_dists.size() / 2], 0.1) if not _dists.is_empty() else 0, "off_low": snappedf(_dists[_dists.size() / 10], 0.1) if not _dists.is_empty() else 0,
		"walked_after_most": _vains.slice(-3), "stood_most": _idles.slice(-3), "both_seen": snappedf(float(_seen["both"]) / maxi(1, _frames), 0.01), "hero_seen": snappedf(float(_seen["hero"]) / maxi(1, _frames), 0.01),
		"shots": _shots, "harm_a_second": roundi(_harm / maxf(1.0, float(r.get("t", 1)))), "out_of_it_most": snappedf(float(_seen["gone_most"]), 0.1), "off_the_middle": [snappedf(float(_seen["out"]) / maxi(1, _frames), 0.01), snappedf(float(_seen["out_most"]), 0.1)], "one_over_the_other": _mixed.keys().map(func(k): return "%s %d%%" % [k, roundi(100.0 * _mixed[k][1] / maxf(1.0, _mixed[k][0]))]), "moves": _table_of}))
	var by := {}
	for b in all:
		by[b["mv"]] = int(by.get(b["mv"], 0)) + 1
	print("FROMFAR   struck by %s; reached him and slipped off him by his own luck %s" % [by, _slipped])
	if is_instance_valid(_boss) and _boss.h2 != null and _boss.h2.get("duet") != null or is_instance_valid(_partner) and _partner.h2 != null and _partner.h2.get("duet") != null:
		var D = _boss.h2.duet if is_instance_valid(_boss) else _partner.h2.duet
		var told := {}
		for x in D.told:
			var k := str(x)
			for cut in [" after ", ", "]:
				k = k.get_slice(cut, 0)
			told[k] = int(told.get(k, 0)) + 1
		print("FROMFAR   told %s" % told)
		if D.get("took") != null:
			print("FROMFAR   his harm went to %s" % [D.took])


func _them() -> Array:
	return [_boss, _partner].filter(func(m): return m != null and is_instance_valid(m) and not m.dead)


## Each move of theirs, from its beginning to its end; how the two stand to one another; what the picture shows.
func _watch() -> void:
	if M._arg("hold") != "":
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind in ["scraper", "quill"]:
				m.life = m.max_life * (float(M._arg("hold")) if m.kind == "scraper" else 1.0)
	if not _on or _boss == null or h == null:
		return
	var dt: float = M.get_process_delta_time()
	_clock += dt
	var them := _them()
	# (a word that fell with the first of two is not pressed on him in the middle of the fight: the page with his gear would stop everything)
	M.loot.offer = ""
	if them.is_empty() or h.scene_on:
		return
	# (`--alone=scraper|quill`: the other of floor 13's two falls at once, and this one's life stays at half: its wild end, minutes of it)
	if M._arg("alone") != "" and _clock > 1.5:
		for m in them:
			if m.kind == M._arg("alone"):
				m.life = m.max_life * 0.5
			elif m.h2 != null and m.h2.life_floor(m) <= 0.0:
				m.life = 1.0
				m.hurt(9999.0)
	_stands_still(them, dt)
	# (what reached him and slipped off him by his own luck: his dodge, his block)
	for lb in (h.blow_log if h.blow_log != null else []):
		var by = lb.get("by")
		if (lb.get("dodged", false) or lb.get("blocked", false)) and by != null and is_instance_valid(by) and by.get("h2") != null:
			var k := _id_of(by, _act(by)) if _act(by) != null else "?"
			_slipped[k] = int(_slipped.get(k, 0)) + 1
	var now := 0.0
	for m in them:
		now += m.life
	if _life_was > now:
		_harm += _life_was - now if _life_was - now < 9000.0 else 0.0
	_life_was = now
	if M._arg("trace") == "harm" and int(_clock / 5.0) != int((_clock - dt) / 5.0):
		var b0 = them[0]
		print("HARM %.0f s: his life %d%%, shots %d, nearest %.1f, singers up %s, struck_n %s, he at %s, hero at %s, kit range %s" % [_clock, roundi(100.0 * b0.life / b0.max_life), _shots, h.world.distance_to(b0.world), b0.h2.singers.filter(func(o): return is_instance_valid(o) and not o.dead).map(func(o): return roundi(100.0 * o.life / o.max_life)) if b0.h2 != null and "singers" in b0.h2 else "", b0.get_meta("struck_n", 0), (b0.world - _hall()).snapped(Vector2(0.1, 0.1)), (h.world - _hall()).snapped(Vector2(0.1, 0.1)), h._act])
	if M._arg("trace") == "pair" and int(_clock / 1.5) != int((_clock - dt) / 1.5) and them[0].h2.get("duet") != null:
		var D = them[0].h2.duet
		print("PAIR %.0f %s; at '%s' '%s', keeps off %s; %.1f off, runs %s, stands %s, shots %d; %s held %.1f goes %s at %s" % [_clock, " ".join(them.map(func(m): return "%s %d%%" % [m.kind[0], roundi(100.0 * m.life / m.max_life)])), D.at, D.ph, D.keeps_off(), _near_of(them), RUNS, h.auto_dir == Vector2.ZERO, _shots, h._act, h.held, (_to - _hall()).snapped(Vector2(0.1, 0.1)), (h.world - _hall()).snapped(Vector2(0.1, 0.1))])
	var u: int = int(h.uses[0]) + int(h.uses[1])
	_shots += maxi(0, u - _uses) if _uses >= 0 else 0
	_uses = u
	if them[0].h2 != null and them[0].h2.get("duet") != null:
		preload("res://scripts/pair_signs_log.gd").step(them[0].h2.duet, h)
	else:
		preload("res://scripts/pair_signs_log.gd").one(them[0], h)
	# (`--trace=claw`: the wind and the claw, six times a second: where he stands before the lobster)
	if M._arg("trace") == "claw" and them[0].h2.get("duet") != null and them[0].h2.duet.at in ["wind", "claw"] and int(_clock * 6.0) != int((_clock - dt) * 6.0) and them[0].h2.duet.up(them[0].h2.duet.sa):
		var D = them[0].h2.duet
		var to: Vector2 = h.world - D.sa.world
		print("CLAW %.2f %s %s %.2f: he is %.1f before him, %.1f aside; %.1f from her; the lobster %.1f from where it lurks; act '%s' rolls %s" % [_clock, D.at, D.ph, D.pt, to.dot(D.sa.face), to.dot(D.left(D.sa.face)), h.world.distance_to(D.ql.world) if D.up(D.ql) else -1.0, D.sa.world.distance_to(D._lair), h._act, h.roll != null and h.roll.active()])
	_frames += 1
	# (floor 13's two: how much of the time they lie one over the other in the picture: in all, while she strikes, while he does)
	if them.size() == 2 and them[0].h2.get("duet") != null and them[0].h2.duet.up(them[0]) and them[0].h2.duet.up(them[1]):
		var D = them[0].h2.duet
		if not D.ql.h2.gone and not D.sa.h2.gone and D.ql.h2.high < 60.0:
			var over: bool = D.mixed(D.ql.world - Vector2(D.ql.h2.high, D.ql.h2.high) / 32.0, D.sa.world, D.sa.face, D.ql.h2.pic[0] in D.WIDE) > 0.25
			for k in ["all"] + (["hers"] if D.at in ["dive", "stabs", "wind"] else ["his"] if D.at in ["snap", "smash", "shot"] else []):
				var a: Array = _mixed.get_or_add(k, [0, 0])
				a[0] += 1
				a[1] += 1 if over else 0
	# (how much of the fight he is more than eight tiles from the middle of the hall, and how far at most)
	var off: float = h.world.distance_to(_hall())
	if off < 40.0:
		_seen["out"] += 1 if off > 8.0 else 0
		_seen["out_most"] = maxf(float(_seen["out_most"]), off)
	var near := INF
	for m in them:
		near = minf(near, h.world.distance_to(m.world))
		_step_of(m, dt)
	_dists.append(near)
	for b in _born_now:
		if not b["in"] and _clock >= float(b["from"]) and _inside(b["d"].get("b", _boss) if is_instance_valid(b["d"].get("b", _boss)) else them[0], b["d"], h.world):
			b["in"] = true
			var r = b["rec"]
			if r != null:
				r["came"] = true
	_born_now = _born_now.filter(func(b): return _clock < float(b["till"]))
	if M._arg("trace") == "way" and int(_clock * 2.0) != int((_clock - dt) * 2.0):
		print("WAY %.1f near %.1f him %s %s to %s runs %s | %s" % [_clock, near, (h.world - _hall()).snapped(Vector2(0.1, 0.1)), h._act, (_to - _hall()).snapped(Vector2(0.1, 0.1)) if h.auto_dir != Vector2.ZERO else "stands", RUNS, " ".join(them.map(func(m): return "%s %s %s" % [m.kind[0], (m.world - _hall()).snapped(Vector2(0.1, 0.1)), _id_of(m, _act(m)).get_slice(":", 1) if _act(m) != null else ("goes" if m.h2.has_method("going") and m.h2.going() else m.h2.mode)]))])
	_glass(them, dt)
	if _hero_was != Vector2.INF and h.auto_dir != Vector2.ZERO and h._act != "lunge":
		_pace.append(h.world.distance_to(_hero_was) / maxf(dt, 0.001))
	_hero_was = h.world


## A fight that stands still: nothing new told for so long: said once, with all that could hold it.
var _told_n := 0
var _told_t := 0.0
var _mixed := {}
func _stands_still(them: Array, dt: float) -> void:
	var D = them[0].h2.get("duet") if them[0].h2 != null else null
	if D == null:
		return
	if D.told.size() != _told_n:
		_told_n = D.told.size()
		_told_t = 0.0
	var was := _told_t
	_told_t += dt
	if was < 14.0 and _told_t >= 14.0:
		print("FROMFAR STANDS STILL since %.1f s: at '%s' '%s' %.2f (t %.2f, quiet %.2f, alone %s); the hero at %s, alive %s, life %.0f of %.0f, scene %s; %s" % [_clock - 14.0, D.at, D.ph, D.pt, D.t, D.quiet, D.alone, (h.world - _hall()).snapped(Vector2(0.1, 0.1)), h.alive, h.life, h.max_life, h.scene_on,
			"stopped by a page: %s; " % M.get_tree().paused + "; ".join(them.map(func(m): return "%s at %s state %s life %.0f waits %s frozen %.1f stun %.1f reel %.1f bound %.1f high %.0f gone %s sees %s" % [m.kind, (m.world - _hall()).snapped(Vector2(0.1, 0.1)), m.state, m.life, m.waits, m.frozen_t, m.stun_t, m.stagger_t, m.bind_t, m.h2.high, m.h2.gone, m.mgr.sees(m.world, h.world)]))])


func _near_of(them: Array) -> float:
	return them.map(func(m): return h.world.distance_to(m.world)).min()


func _step_of(m, dt: float) -> void:
	var id: int = m.get_instance_id()
	var a = _act(m)
	var o = _acts_on.get(id)
	if o != null and not is_same(o["act"], a):
		_close(o, m)
		_acts_on.erase(id)
		o = null
	if a != null and o == null:
		o = {"act": a, "name": _id_of(m, a), "d0": h.world.distance_to(m.world), "at": h.world, "came": false, "life": h.life + h.barrier, "from": _clock}
		_acts_on[id] = o
	var went: float = (m.world - (_was.get(id, m.world) as Vector2)).length() / maxf(dt, 0.001)
	_was[id] = m.world
	var d: float = h.world.distance_to(m.world)
	# (walked after him: it goes, does nothing, and he is out of its reach)
	if a == null and went > 0.8 and went < 4.2 and d > 4.4:
		_vain[id] = float(_vain.get(id, 0.0)) + dt
	elif float(_vain.get(id, 0.0)) > 0.0 and (a != null or d < 3.6 or went >= 4.2):
		_vains.append(snappedf(_vain[id], 0.1))
		_vain[id] = 0.0
	if M._arg("trace") != "" and a == null and went < 0.3 and int(_clock * 2.0) != int((_clock - dt) * 2.0) and float(_idle.get(id, 0.0)) > 1.0:
		print("FROMFAR trace %s %.1f at %s clear %s mode %s" % [m.kind, _clock, m.world, m.mgr.clear(m.world.x, m.world.y, 0.42), m.h2.mode])
	if a == null and went < 0.3 and m.stun_t <= 0.0 and m.frozen_t <= 0.0:
		_idle[id] = float(_idle.get(id, 0.0)) + dt
		var Q = m.h2.get("duet") if m.h2 != null else null
		var now := "%s/%s/%s" % ["" if Q == null else Q.at, m.h2.mode if m.h2 != null and "mode" in m.h2 else "", "goes" if m.h2 != null and m.h2.has_method("going") and m.h2.going() else "cd" if m._cd > 0.0 else "sees" if m.mgr.sees(m.world, h.world) else "blind"]
		var L: Dictionary = _idle_why.get_or_add(id, {})
		L[now] = float(L.get(now, 0.0)) + dt
	elif float(_idle.get(id, 0.0)) > 0.0:
		_idles.append(snappedf(_idle[id], 0.1))
		if float(_idle[id]) > 2.5:
			var D = m.h2.get("duet") if m.h2 != null else null
			print("FROMFAR   the %s stood %.1f s till %.1f s, %.1f from him%s" % [m.kind, _idle[id], _clock, h.world.distance_to(m.world), "" if D == null else "; at '%s' '%s', alone %s, it at %s from the middle, %s, sees him %s, reel %.1f" % [D.at, D.ph, D.alone, m.world - D.mid, m.state, m.mgr.sees(m.world, h.world), m.stagger_t]])
			var W: Dictionary = _idle_why.get(id)
			print("FROMFAR      meanwhile %s" % ", ".join(W.keys().filter(func(k): return W[k] > 0.3).map(func(k): return "%s %.1f" % [k, W[k]])))
		_idle_why.erase(id)
		_idle[id] = 0.0
	if M._arg("signs") == "1" and a != null:
		var A := _acts(m)
		var hit := float(A[int(a["i"])].get("hit", 0.0))
		var name: String = str(o["name"]).replace(":", "_")
		if hit > 0.1 and not _signs.has(name) and float(a["t"]) >= hit * 0.5 and float(a["t"]) < hit * 0.8:
			_signs[name] = true
			_picture("sign_" + name)


func _picture(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _close(o: Dictionary, m) -> void:
	var r: Array = _table_of.get_or_add(o["name"], [0, 0, 0, 0.0, 0.0])
	r[0] += 1
	r[1] += 1 if o["came"] else 0
	r[3] += float(o["d0"]) - h.world.distance_to(m.world)
	r[4] += h.world.distance_to(o["at"])


## (whose move it is that strikes him: read as the blow lands)
func _born(boss, d: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	super(boss, d, t, dangers, warned)
	if not d.has("len"):
		return
	var m = d.get("b", boss)
	_born_now.append({"d": d, "from": _clock + float(d.get("show", 0.0)), "till": _clock + maxf(float(d["until"]) - t, 0.1), "in": false, "rec": _acts_on.get(m.get_instance_id()) if is_instance_valid(m) else null})


## BOTH IN THE PICTURE: all of the hero, and of him or of the nearer of them (feet to head, and as broad as it is).
func _glass(them: Array, dt: float) -> void:
	var T: Transform2D = M.get_viewport().get_canvas_transform()
	var glass: Rect2 = Rect2(Vector2.ZERO, h.get_viewport_rect().size)
	var hr := T * Rect2(h.position - Vector2(24, 78), Vector2(48, 84))
	var one := false
	var whole := true
	for m in them:
		var br := T * Rect2(m.position - Vector2(80, 104), Vector2(160, 118))
		if glass.encloses(br):
			one = true
		else:
			whole = false
	if glass.encloses(hr):
		_seen["hero"] += 1
	if one and glass.encloses(hr):
		_seen["both"] += 1
		_seen["gone"] = 0.0
	else:
		_seen["gone"] = float(_seen["gone"]) + dt
		_seen["gone_most"] = maxf(float(_seen["gone_most"]), float(_seen["gone"]))


# --- HE KEEPS AWAY ---

## (floor 13's lobster and crane: at the one who lies open, stuck or on his back; from far his thumb puts the aim there)
func _target(boss) -> Dictionary:
	h.touch_aim.erase(0)
	# (the glass, with nobody's finger on it, lets go of all he does as soon as an aim is set: it rests meanwhile)
	if M._touch != null:
		M._touch.set_process(false)
	for m in _them():
		var D = m.h2.get("duet") if m.h2 != null else null
		if D != null and D.open_k(m) > 1.0 and h.world.distance_to(m.world) < 9.5:
			if far:
				h.touch_aim[0] = m.world
			return {"at": m.world, "r": float(m.r), "real": true}
	# (`--focus=quill`: he keeps at that one of the two while it is at hand and can be reached, as a player does; else, and without it, at the nearer: nobody runs after her across the yard)
	for m in _them():
		if m.kind == M._arg("focus") and h.world.distance_to(m.world) < 4.0 and (m.h2 == null or not m.h2.has_method("reachable") or m.h2.reachable(m)):
			return {"at": m.world, "r": float(m.r), "real": true}
	return super(boss)


func _hall() -> Vector2:
	if is_instance_valid(_boss) and _boss.h2 != null and _boss.h2.get("duet") != null:
		return _boss.h2.duet.mid
	if is_instance_valid(_partner) and _partner.h2 != null and _partner.h2.get("duet") != null:
		return _partner.h2.duet.mid
	var a = M.map.area("boss")
	if a != null and a.has("blob"):
		return Vector2(float(a["blob"]["x"]), float(a["blob"]["y"]))
	for r in M.map.rooms:
		if r["kind"] == "boss":
			return Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	return h.world


## (every other time the carpet lies he thinks of its end; a film: `--pulls=1`, the first time)
var _pulled := {}
func _pulls(who) -> bool:
	var n: int = who.h2.laid
	if not _pulled.has(n):
		_pulled[n] = n <= int(M._arg("pulls")) if M._arg("pulls") != "" else randf() < 0.5
	return _pulled[n]


## (every second time he shouts he stands his ground before the trumpet, and shoots into its mouth; and has only then to go)
var _dares := {}
func _dare(boss) -> bool:
	if kind != "crier" or not far or boss.h2 == null or boss.h2.get("move") != "shout" or float(boss.h2.t) > float(boss.h2.SILENCE["breath"]) - 0.04 or boss.h2.K.has("dented") or boss.h2.bent >= 3 or h.world.distance_to(boss.world) < 4.6:
		return false
	var n: int = boss.h2.told["shout"][0]
	if not _dares.has(n):
		_dares[n] = randf() < 0.5
	return _dares[n]


func _escape(boss, dangers: Array, t: float) -> Dictionary:
	if _dare(boss):
		return {}
	return super(boss, dangers, t)


## Which way he goes now (INF: he stands and shoots; ZERO: he is left to the good player's own ways).
func _away(lead) -> Vector2:
	var them := _them()
	if them.is_empty():
		return Vector2.INF
	var p: Vector2 = h.world
	var near := INF
	var who = lead
	for m in them:
		if p.distance_to(m.world) < near:
			near = p.distance_to(m.world)
			who = m
	if _dare(who):
		return Vector2.INF
	var sees: bool = lead.mgr.sees(p, who.world)
	# (the Cantor about to shout: he goes and stands before a wall of the gorge, off to one side of him; and it comes back in his face)
	if kind == "cantor" and who.h2 != null and "cds" in who.h2 and who.h2.cds.size() > 2:
		var w := _before_a_wall(who)
		if w != Vector2.ZERO:
			return w
	RUNS = false
	# (the Crier's carpet lies: to its end, beside it, and pulled from under him)
	if kind == "crier" and who.h2 != null and who.h2.get("move") in ["kick", "stride"] and who.h2.K.has("end") and not who.h2.K.has("fold") and not who.h2.K.has("trod") and _pulls(who):
		var end: Vector2 = who.h2.K["end"]
		var n: Vector2 = (end - (who.h2.K["from"] as Vector2)).normalized().orthogonal() * 1.7
		var at := INF
		var to := Vector2.INF
		for s in [n, -n]:
			if who.mgr.clear(end.x + s.x, end.y + s.y, 0.3) and p.distance_to(end + s) < at:
				at = p.distance_to(end + s)
				to = end + s
		if to != Vector2.INF and at < 9.0 and who.world.distance_to(end) > 2.2:
			return to - p if at > 0.3 else Vector2.INF
	# (he has spent himself: a player turns and shoots now, near as he is, and does not run)
	# (his bell lies four tiles before him: from as near as that he goes on, shooting as he goes)
	var room := 4.9 if kind == "cantor" and who.h2 != null and who.h2.act != null and int(who.h2.act["i"]) == 0 else 1.8
	if near > room and sees and them.any(func(m): return _open(m)):
		_go_until = 0.0
		return Vector2.INF
	# (near: he runs till there is room again, and only then turns and shoots)
	if near < KEEP - 1.8:
		_go_until = maxf(_go_until, _clock + 2.2)
	elif near > minf(6.6, KEEP) and sees:
		_go_until = 0.0
	if _clock >= _go_until and sees and near < KEEP + 1.4 and p.distance_to(_hall()) < INNER:
		_way_now = Vector2.ZERO
		return Vector2.INF
	# (a way chosen is kept for a moment; what is marked is left by _escape, before this is asked)
	var leaps: bool = near < 3.0 and _clock - _leapt > EVADE_EVERY + 1.0 and h.held <= 0.0
	if leaps or _clock >= _plan_next or p.distance_to(_to) < 0.4 or not lead.mgr.clear(p.x + _way_now.x * 0.6, p.y + _way_now.y * 0.6, 0.3):
		_to = _where_to(p, them, who, lead)
		_plan_next = _clock + 0.4
	if p.distance_to(_to) < 0.3:
		return Vector2.INF
	_way_now = (_to - p).normalized()
	# (shooting on the run he makes half his pace: first the room, then the shot)
	RUNS = near < 4.4
	if leaps:
		_leapt = _clock
		if Bare.ON and h.roll != null:
			h.auto_roll = p + _way_now * 4.0
		else:
			h.auto_lunge = p + _way_now * 4.0
	return _way_now


## Whether one of them stands open just now: he hauls at what he threw, hangs there empty, lies, is stuck or tied up.
const OPEN := {"cantor:toll": 0.95, "cantor:empty": 0.0, "cantor:down": 0.2, "scraper:tied": 0.2, "quill:tied": 0.2, "scraper:stuck": 0.0, "scraper:rip": 9.0, "quill:blind": 0.2, "quill:sew": 0.0, "quill:darn": 0.3, "quill:dizzy": 0.0, "quill:stuck": 0.0,
	"scraper:fetch": 0.0}

func _open(m) -> bool:
	if m.h2 == null:
		return false
	if m.h2.get("bare") == true:
		return true
	if m.h2.has_method("stands_open"):
		return m.h2.stands_open()
	var a = _act(m)
	return a != null and OPEN.has(_id_of(m, a)) and float(a["t"]) >= float(OPEN[_id_of(m, a)])


var _wall := Vector2.INF
func _before_a_wall(b) -> Vector2:
	var R = b.h2
	var due: bool = R.act == null and float(R.cds[2]) < 1.6 or R.act != null and int(R.act["i"]) != 2 and float(R.cds[2]) < 0.6
	var aims_now: bool = R.act != null and int(R.act["i"]) == 2 and float(R.act["t"]) < 0.72
	if not due and not aims_now or h.world.distance_to(b.world) < 4.6:
		_wall = Vector2.INF
		return Vector2.ZERO
	if _wall == Vector2.INF and due:
		var F = load("res://scripts/act1/cantor_fight_fx.gd").of(b)
		var best := INF
		for i in 32:
			var f := Vector2.from_angle(TAU * i / 32.0)
			var gives: float = F.wall_from(b.world + f * 0.7, f, 9.5)
			if gives == INF or gives < 4.6:
				continue
			var at: Vector2 = b.world + f * (gives - 0.3)
			if not b.mgr.clear(at.x, at.y, 0.35) or not b.mgr.sees(at, b.world) or not b.mgr.sees(at, h.world):
				continue
			var cost: float = at.distance_to(h.world) + 1.5 * (1.0 - absf(f.x - f.y) / 1.4143)
			if cost < best and cost < 5.5:
				best = cost
				_wall = at
	if _wall == Vector2.INF:
		return Vector2.ZERO
	return _wall - h.world if h.world.distance_to(_wall) > 0.35 else Vector2.INF


var _to := Vector2.INF
var _plan_next := 0.0

## The place of their ground he runs to: every place he can go straight to is tried, they coming after him meanwhile at a walk; the one that keeps them farthest from him on the way, and leaves
## him six to eight tiles off at its end, in sight of the one he shoots at.
func _where_to(p: Vector2, them: Array, who, lead) -> Vector2:
	var mid := _hall()
	var best := p
	var most := -INF
	for y in range(-6, 7):
		for x in range(-6, 7):
			var q: Vector2 = mid + Vector2(x, y) * (HALF / 6.0)
			var way := q - p
			var long := way.length()
			if long < 1.2 or not lead.mgr.clear(q.x, q.y, 0.35):
				continue
			var n := maxi(2, ceili(long / 0.6))
			var ok := true
			var least := INF
			var at: Array = them.map(func(m): return m.world)
			for i in range(1, n + 1):
				var c := p + way * (float(i) / n)
				if not lead.mgr.clear(c.x, c.y, 0.32):
					ok = false
					break
				for j in at.size():
					at[j] = (at[j] as Vector2).move_toward(c, 3.2 * long / n / 4.7)
					# (one he is running away from already is no nearer for it)
					least = minf(least, (at[j] as Vector2).distance_to(c))
			if not ok:
				continue
			var end := INF
			for a in at:
				end = minf(end, (a as Vector2).distance_to(q))
			var good := 1.6 * minf(end, KEEP + 0.4) + 2.2 * minf(least, 3.6) - 0.12 * long
			good += 0.8 * way.normalized().dot(_way_now)
			good += 1.2 if lead.mgr.sees(q, who.world) else 0.0
			# (seen from the side, he and it, rather than one above the other; off the near rim, and on the open middle)
			var off: Vector2 = q - who.world
			good += 0.7 * absf(off.x - off.y) / maxf(1.0, off.length()) - 0.3 * maxf(0.0, (q - mid).x + (q - mid).y - 3.0) - 0.5 * maxf(0.0, q.distance_to(mid) - (HALF - 0.9))
			if good > most:
				most = good
				best = q
	_fled += 1
	return best


# --- THE FILM ---

func _film(f: int) -> void:
	WHIRLS = int(M._arg("whirls")) if M._arg("whirls") != "" else -1
	HALF = float(M._arg("half")) if M._arg("half") != "" else 6.4
	# (`--half=5`: and no farther from the middle than a step more does he stand and shoot: a film in the middle of the hall)
	if M._arg("half") != "":
		INNER = HALF + 1.2
	lay = M._arg("lay")
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "ranger"
	before_fight = func():
		M.loot.taught = true
		M.loot.meld_taught = true
		M.loot.points = 0
		h.walked = 9999.0
		if Bare.ON:
			# (`--words=bare`: none at all: about as hard as the measuring hand's own hero strikes)
			Bare.plain(h, [] if M._arg("words") == "bare" else Array(M._arg("words").split(",")) if M._arg("words") != "" else ["power"], [], [] if M._arg("behind") == "none" or M._arg("words") == "bare" else ["power"])
			Bare.wordless(M)
		_lives()
	walk_in = _walks_in
	_fresh()
	_range_of(cls)
	if M._touch != null:
		var off := func(): M._touch.on = false
		M.get_tree().process_frame.connect(off)
		var late := _Late.new()
		late.touch = M._touch
		late.process_priority = 100000
		M.add_child(late)
	M.get_tree().process_frame.connect(func(): M.loot.points = 0)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 8)
	var rec: Dictionary = await _fight(cls, f, "good", float(M._arg("secs")) if M._arg("secs") != "" else 130.0)
	_on = false
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	var w := 0.0
	var long := float(M._arg("after")) if M._arg("after") != "" else 5.4
	while w < long and rec.get("won"):
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	Bare.mark("end")
	if Bare.ON:
		Bare.heard(dir)
	_say(cls, 0, rec)
	print("FROMFAR FILM over, won %s" % rec.get("won"))


## (`--life=0.6 --hislife=0.7`: they begin with so much of it, for a film)
func _lives() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.has_meta("filmed"):
			m.set_meta("filmed", true)
			var k: String = M._arg("life")
			if m.kind == "scraper" and M._arg("hislife") != "":
				k = M._arg("hislife")
			if k != "":
				m.life = m.max_life * float(k)


func _walks_in(b) -> void:
	var from: Vector2 = M._spot_near(b.world, 8.2, b.world)
	var area = M.map.area("boss")
	if kind != "scraper" and area != null and area.has("blob"):
		var mid := Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
		from = M._free_near(mid + (mid - b.world).limit_length(6.0))
	h.world = from
	h._place()
	if kind != "scraper":
		await M._wait(1.2)
	if Bare.ON:
		Bare.hears(M, b)
	Bare.mark("begin")
	var w := 0.0
	while w < 40.0 and (b.waits or b.cine != null):
		h.auto_dir = Vector2.ZERO
		h.unhurt = true
		if b.cine == null or b.cine.waiting:
			var way: Vector2 = b.world - h.world
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	_on = true
	M.get_tree().process_frame.connect(_marks_falls)
	Bare.mark("fight")


var _down := 0
func _marks_falls() -> void:
	var down: int = [_boss, _partner if _partner != null or kind != "scraper" else null].filter(func(m): return not is_instance_valid(m) or m.dead).size() - (0 if kind == "scraper" else 1)
	if down > _down:
		_down = down
		Bare.mark("falls" if kind != "scraper" or down == 2 else "first falls")


class _Late extends Node:
	var touch
	func _process(_dt: float) -> void:
		touch.on = true
