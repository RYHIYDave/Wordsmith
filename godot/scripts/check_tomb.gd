## THE PYRAMID'S FIVE IN THEIR FLOOR: THEIR CHECKS AND THEIR FILM (`--only=tomb --desert=1 --place=pyramid --trial=24 --cls=warrior|mage
## --shots=<dir> --phone=1266x585 --touch=1`; WS_LAYING=pyramid_floor, _n1, _n2: which laying), by `--tomb=`:
##   rules   who is there; the rows of kings; the breaches; three hang on him and a swing frees him; the priest's raised; the guardian up,
##           a statue again, dead a statue
##   king    the guardian up, a statue again, dead a statue
##   alone   he stands before a swarm, then before two cobras: that they strike him, and how hard
##   duel    he and the guardian, nobody else: how long, by his own hand (he keeps off marks if --good=1)
##   hard    he stands in one pack after another: the greatest share of a whole hero one blow takes, the least time between two of one pack
##   cost    what their pictures hold; the frames a second with a crowd awake (the machine's own)
##   film    he walks the floor and fights it (with --write-movie): `--from=`, `--to=` (tiles along his way), `--secs=`
extends "res://scripts/check_pyramid_floor.gd"

const Mummy := preload("res://scripts/tombfolk/mummy.gd")


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("TOMB %s %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	await M._wait(1.0)
	P = M.desert
	if P == null or P._tomb == null:
		print("TOMB WRONG: not on (--desert=1 --place=pyramid)")
		return
	print("TOMB laid: %s, a %s of %d life" % [P.DIR.get_base_dir().get_file(), M._arg("cls"), int(h.max_life)])
	match M._arg("tomb"):
		"hard": await _hard()
		"cost": await _cost_of()
		"king": await _king()
		"alone": await _alone_with()
		"duel": await _duel()
		"slant": await _slant()
		"film": await _walk()
		"look": await _look()
		_: await _all()
	print("TOMB DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func _live(kind: String) -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind == kind)


func _clear_all(but := []) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m in but and not m.dead and not (m.kind == "tomb_guardian" and m.h2.a1["sit"]):
			M._monsters.take_off(m)


func _out(m, at: Vector2) -> void:
	m.world = M._free_near(at)
	m.held_in = false
	m.set_meta("row_hidden", false)
	m.state = "chase"
	m._cd = 0.0


func _all() -> void:
	h.unhurt = true
	var n := {}
	for m in M._monsters.list:
		n[m.kind] = int(n.get(m.kind, 0)) + 1
	_is(not n.has("skeleton") and not n.has("rubbling") and not n.has("scorpion") and not n.has("priest") and not n.has("qgolem"), "who is there: %s, %d in all" % [n, M._monsters.list.size()])
	var S := _flood(M.map.start, true)
	var bad := 0
	for m in M._monsters.list:
		if not m.kind in ["tomb_guardian", "pharaoh2"] and (not S.has(Vector2i(m.world.floor())) or not M._monsters.clear(m.world.x, m.world.y, minf(m.r, 0.42))):
			bad += 1
			print("TOMB   %s at %s" % [m.kind, m.world])
	_is(bad == 0, "%d of them in a wall or a seat" % bad)
	var T = P._tomb
	_is(not T.row.is_empty() and not T.pillar.is_empty(), "the guardian sits in %s at %s; his pillar at %s" % [T.row.get("q", {}).get("name"), T.row.get("at"), T.pillar.get("at")])
	# (every tile that was reached is reached with the kings in their seats)
	var S2 := _flood(M.map.start, false)
	var lost := 0
	for c in S:
		if not S2.has(c) and M.map.passable(c.x, c.y) and c.y > int(P.land["front"]["y"]):
			lost += 1
	_is(lost == 0, "%d tiles shut off by the kings" % lost)
	# a wall gives them up
	var W = null
	for id in P._packs:
		if P._packs[id]["how"] == "rank":
			W = P._packs[id]
	var many: int = W["all"].size()
	await _at(_past_rank(), 0.6)
	var t := 0.0
	while W.has("coming") and t < 8.0:
		await M._wait(0.2)
		t += 0.2
	var holes: Array = P._people.get_parent().get_children().filter(func(s): return s is Sprite2D and s.material != null and s.region_enabled and s.has_meta("low"))
	var painted: int = W["figs"].filter(func(i): return not P._fig[int(i)]["gone"] and not holes.any(func(s): return absf((s.offset.x + s.region_rect.size.x / 2.0) - P._fig[int(i)]["px"].x) < 22.0)).size()
	_is(int(P.told.get("stepped out", 0)) == many and holes.size() == many, "%d of %d out of the wall in %.1f s, %d breaches, %d of the painted still whole" % [int(P.told.get("stepped out", 0)), many, t, holes.size(), painted])
	await _snap("rank")
	# three at most hang on him, and a swing frees him
	_clear_all(_live("tomb_mummy").slice(0, 9) + _live("tomb_priest").filter(func(m): return m.held_in and m.world.distance_to(h.world) > 20.0).slice(0, 1))
	h.unhurt = true
	var L := _live("tomb_mummy")
	for i in L.size():
		_out(L[i], h.world + Vector2.from_angle(i * TAU / L.size()) * 2.2)
		L[i].max_life = 1e7
		L[i].life = 1e7
	var most := 0
	var slow := 1.0
	for i in 60:
		await M._wait(0.1)
		most = maxi(most, Mummy.on_him(M._monsters).size())
		slow = minf(slow, h.nettle_k)
		if most == 3 and Mummy.on_him(M._monsters).size() == 3:
			break
	_is(most >= 2 and most <= 3 and slow < 0.6, "nine about him who does nothing: %d at most hang on him, his pace %d%%" % [most, int(slow * 100)])
	await _snap("held")
	var was: int = M._monsters.used.get("tomb_free", 0)
	var held := 0.0
	var longest := 0.0
	var on_most := 0
	for i in 100:
		h.auto_attack = true
		await M._wait(0.1)
		var on: int = Mummy.on_him(M._monsters).size()
		on_most = maxi(on_most, on)
		held = held + 0.1 if on > 0 else 0.0
		longest = maxf(longest, held)
		if i == 4:
			await _snap("free")
	h.auto_attack = false
	_is(int(M._monsters.used.get("tomb_free", 0)) > was and on_most <= 3, "he does nothing but swing, ten seconds: torn free %d times, held %.1f s at the longest" % [int(M._monsters.used.get("tomb_free", 0)) - was, longest])
	await M._wait(0.4)
	# the priest
	_clear_all(_live("tomb_priest").slice(0, 1) + _live("tomb_mummy").slice(0, 3))
	h.unhurt = true
	var pr = _live("tomb_priest")[0]
	_out(pr, h.world + Vector2(4.5, 0.6))
	pr.h2.a1["raise"] = 0.0
	for m in _live("tomb_mummy"):
		m.world = M._free_near(pr.world + Vector2(randf() * 2.0 - 1.0, 1.5))
		m.hurt(1e9)
	var seen := 0
	for i in 80:
		await M._wait(0.1)
		seen = maxi(seen, _live("tomb_mummy").size())
		if i == 45:
			await _snap("raised")
	_is(seen == 3, "the priest raised %d of the 3 that lay there" % seen)
	pr.hurt(1e9)
	await M._wait(2.4)
	_is(_live("tomb_mummy").is_empty(), "he falls, and %d of his raised still stand" % _live("tomb_mummy").size())


## The one who is no statue.
func _king() -> void:
	h.unhurt = true
	var T = P._tomb
	# (one of his hall left standing, so that he is not the last of it; the rest away)
	var one = null
	for q in P._packs.values():
		if str(q["name"]).begins_with("hall3") and one == null:
			one = q["all"][0]
	_clear_all([one])
	one.world = M.map.start
	one.held_in = true
	var g = T.row["m"]
	var o: Vector2 = T.row["out"]
	await _at(T.row["at"] + o * 7.0, 0.8)
	_is(g.h2.a1["sit"] and g.held_in, "he comes near: a statue")
	await _snap("row")
	for i in 12:
		h.world = M._free_near(h.world + Vector2(o.y, o.x))
		await M._wait(0.15)
		if float(g.h2.a1["wake"]) >= 0.0:
			break
	_is(float(g.h2.a1["wake"]) >= 0.0, "he goes on: it gets up behind him")
	await M._wait(2.6)
	await _snap("wakes")
	await M._wait(2.6)
	_is(not g.held_in and M._monsters.clear(g.world.x, g.world.y, 0.42), "up, and out on the floor at %s" % g.world)
	var acts := {}
	for i in 300:
		if g.h2.act != null:
			var a: String = g.h2.ACTS[g.h2.act["i"]]["clip"]
			if not acts.has(a) and float(g.h2.act["t"]) > (1.6 if a == "attack" else 2.0):
				acts[a] = true
				await _snap("guardian_" + a)
		# (round him at four and a half tiles, on his pillar's other side)
		if not acts.has("drum"):
			var to: Vector2 = T.pillar["at"] + (T.pillar["at"] - g.world).normalized().rotated(1.3) * 5.0
			h.world = M._free_near(to) if h.world.distance_to(to) > 2.0 else h.world
		await M._wait(0.1)
		if acts.size() == 2 and i > 80:
			break
		if acts.has("drum"):
			h.world = h.world if h.world.distance_to(g.world) < 3.4 else M._free_near(g.world + Vector2(2.6, 0.5))
	_is(acts.size() == 2, "what he did: %s; the pillar has its drum: %s" % [acts.keys(), not T.pillar["taken"]])
	h.world = M.map.start
	await M._wait(0.6)
	_is(g.h2.a1["sit"] and g.held_in and g.world == T.row["at"], "he got away: a statue again, in its own seat")
	await _at(T.row["at"] + o * 2.3, 5.4)
	_is(not g.held_in, "he stands at its feet: up again")
	# he is stone: what a blow does to him as he stands, on his knees, and while his hand is still down
	var felt := func(n: float) -> float:
		var w: float = g.life
		g.hurt(n)
		return (w - g.life) / n
	var n: float = g.max_life * 0.02
	while g.h2.act != null:
		await M._wait(0.05)
	var stone: float = felt.call(n)
	var open := 0.0
	for i in 200:
		await M._wait(0.05)
		if g.h2.open_now():
			open = felt.call(n)
			break
	g.life = g.max_life * 0.5
	g.hurt(n * 6.0)
	await M._wait(1.6)
	_is(float(g.h2.a1["down"]) > 0.0, "half its life gone: on its knees")
	await _snap("knees")
	var knees: float = felt.call(n * 5.0)
	g.hurt(1e9)
	_is(not g.dead and stone < 0.3 and knees < 0.1 and open > 0.95, "of a blow it feels %d%% standing, %d%% on its knees, %d%% while its hand is down; and it does not fall there" % [roundi(stone * 100), roundi(knees * 100), roundi(open * 100)])
	await M._wait(6.6)
	_is(g.h2.a1["half"] and float(g.h2.a1["down"]) < 0.0, "up a second time, half its face gone")
	await _snap("second")
	for i in 40:
		if g.dead:
			break
		g.hurt(1e9)
		await M._wait(0.1)
	await M._wait(4.4)
	await _snap("guardian_dead")
	_is(g.dead and is_instance_valid(g), "dead, a statue")
	M.go_to("pyramid_floor", "start")
	await M._wait(1.5)
	_is(h.nettle_k == 1.0, "the floor left: nothing holds him")


## HE STANDS IN A PACK of each sort and does nothing: what one blow takes of a whole hero, and how near two of one pack fall.
func _hard() -> void:
	var worst := {}
	var gap := 99.0
	var blows := 0
	var last := {}
	var tried := 0
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 9.0
	h.blow_log = []
	# (mixed packs first: those where several kinds are)
	var L: Array = P._packs.values().filter(func(q): return q["how"] in ["stand", "under"])
	L.sort_custom(func(a, b): return _kinds(a) > _kinds(b))
	var part := int(M._arg("part"))
	var todo: Array = L.slice(part * 2, part * 2 + 2)
	if part == 3:
		todo = P._packs.values().filter(func(q): return q["how"] == "guard")
	for q in todo:
		tried += 1
		for o in P._packs.values():
			if o != q:
				for m in o["all"]:
					if is_instance_valid(m) and not m.dead and not m.held_in:
						m.held_in = true
						m.state = "sleep"
		h.unhurt = false
		h.world = M._free_near(q["at"] + (Vector2(2.0, 2.0) if q["how"] != "guard" else P._tomb.row["out"] * 4.4))
		h.home = h.world
		P._stream(true)
		if q["how"] == "guard":
			P._tomb.gets_up(q)
			q["out"] = true
		var t := 0.0
		while t < (secs if q["how"] != "guard" else secs + 12.0):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
			h.alive = true
			for lb in h.blow_log:
				if float(lb["dmg"]) + float(lb.get("soaked", 0.0)) + float(lb.get("barrier", 0.0)) + float(lb.get("ward", 0.0)) <= 0.0 or lb.get("dodged", false) or lb.get("blocked", false):
					continue
				var who = lb["by"]
				var k: String = who.kind if who != null and is_instance_valid(who) else "?"
				var share: float = (float(lb["dmg"]) + float(lb.get("soaked", 0.0)) + float(lb.get("barrier", 0.0)) + float(lb.get("ward", 0.0))) / h.max_life
				# (as it would have been at the top of its roll)
				if who != null and is_instance_valid(who) and float(who.last_roll) > 0.0:
					share *= maxf(1.0, float(who.dmg_max) / float(who.last_roll))
				worst[k] = maxf(float(worst.get(k, 0.0)), share)
				blows += 1
				var id: int = who.pack_id if who != null and is_instance_valid(who) else -9
				var now: float = M._monsters.perils._clock
				if last.has(id) and id >= 0:
					var d: float = now - float(last[id][0])
					if d < gap:
						gap = d
					if d < 0.4:
						print("TOMB   %.2f s apart in pack %d: %s, %s" % [d, id, last[id][1], k])
				last[id] = [now, k]
			h.blow_log.clear()
	h.unhurt = true
	var top := 0.0
	var said := []
	for k in worst:
		said.append("%s %d%%" % [k, roundi(worst[k] * 100)])
		top = maxf(top, worst[k])
	_is(top <= 0.45, "a %s in %d packs, %d blows; the greatest share of a whole hero one took: %s" % [M._arg("cls"), tried, blows, ", ".join(said)])
	_is(gap >= 0.4, "the least time between two blows of one pack: %.2f s" % gap)


func _alone_with() -> void:
	for kind in ["tomb_scarab", "tomb_cobra"]:
		var one: Array = []
		for q in P._packs.values():
			var of: Array = q["all"].filter(func(m): return is_instance_valid(m) and not m.dead and m.kind == kind)
			if of.size() > one.size() and q["how"] in ["stand", "under"]:
				one = of
				h.world = M._free_near(q["at"])
		if kind == "tomb_scarab":
			one = one[0].h2.mind.M
		else:
			one = one.slice(0, 2)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m in one and not m.dead and m.world.distance_to(h.world) < 30.0 and m.kind != "tomb_guardian":
				M._monsters.take_off(m)
		h.home = h.world
		h.unhurt = false
		h.blow_log = []
		if kind == "tomb_scarab":
			one[0].h2.mind.rise()
		for m in one:
			m.held_in = false
			m.set_meta("row_hidden", false)
			m.wake_up()
		var n := 0
		var top := 0.0
		var t := 0.0
		var shot := false
		var off := 0
		while t < 14.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
			for lb in h.blow_log:
				# (what his shield took of it counted with the rest)
				var all := float(lb["dmg"]) + float(lb.get("soaked", 0.0)) + float(lb.get("barrier", 0.0)) + float(lb.get("ward", 0.0))
				off += 1 if lb.get("dodged", false) or lb.get("blocked", false) else 0
				if all > 0.0 and lb["by"] != null:
					n += 1
					top = maxf(top, all / h.max_life * float(lb["by"].dmg_max) / maxf(1.0, float(lb["by"].last_roll)))
					if not shot:
						shot = true
						await _snap(kind)
			h.blow_log.clear()
		_is(n >= 2 and top <= 0.45, "%s, %d of them: %d blows in 14 s (%d turned aside), the hardest %d%% of him" % [kind, one.size(), n, off, roundi(top * 100)])


func _kinds(q: Dictionary) -> int:
	var n := {}
	for m in q["all"]:
		if is_instance_valid(m):
			n[m.kind] = true
	return n.size() * 100 + q["all"].size()


func _cost_of() -> void:
	h.unhurt = true
	var mem := 0
	for n in ["mummy_bare", "mummy_gilded", "mummy_onearm", "mummy_dragger", "mummy_shroud", "cobra", "priest", "guardian", "brother1", "brother2", "brother3", "throne", "pillar", "drum", "floor", "dust", "sign", "hole", "venom", "scarab"]:
		for i in 4:
			var f := "res://assets/tombfolk/%s%s.png" % [n, "" if n == "scarab" else "-%d" % i]
			if (n != "scarab" or i == 0) and ResourceLoader.exists(f):
				mem += (load(f) as Texture2D).get_image().get_data_size()
	_is(mem < 70 * 1048576, "their pictures, all of them at once: %.1f MB" % (mem / 1048576.0))
	var disk := 0
	for f in DirAccess.get_files_at("res://assets/tombfolk"):
		if not f.ends_with(".import"):
			disk += FileAccess.get_file_as_bytes("res://assets/tombfolk/" + f).size()
	_is(disk < 8 * 1048576, "on disk: %.2f MB" % (disk / 1048576.0))
	# (the time the five's own steps take, a crowd of a rank and two packs awake)
	await _at(_past_rank(), 3.5)
	for id in P._packs:
		var q: Dictionary = P._packs[id]
		if q["how"] == "stand" and q["at"].distance_to(h.world) < 26.0:
			for m in q["all"]:
				_out(m, h.world + Vector2(randf_range(-6, 6), randf_range(1, 6)))
	await M._wait(1.0)
	var awake: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.held_in).size()
	var own := 0
	var each := {}
	for i in 30:
		await M.get_tree().process_frame
		var t0 := Time.get_ticks_usec()
		P._tomb.step(0.0001)
		own += Time.get_ticks_usec() - t0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.held_in:
				t0 = Time.get_ticks_usec()
				m.step(0.0001, h)
				var e: Array = each.get(m.kind, [0, 0])
				each[m.kind] = [e[0] + Time.get_ticks_usec() - t0, e[1] + 1]
	var said := []
	for k in each:
		said.append("%s %.3f" % [k, each[k][0] / 1000.0 / each[k][1]])
	print("TOMB   %d awake: the floor's part of it %.2f ms a frame; one monster's step, ms: %s" % [awake, own / 30000.0, ", ".join(said)])


## (pictures of one place: `--at=x,y --secs=`)
func _look() -> void:
	h.unhurt = true
	var q: PackedStringArray = M._arg("at").split(",")
	await _at(Vector2(float(q[0]), float(q[1])), 0.3)
	var n := int(M._arg("secs")) if M._arg("secs") != "" else 4
	for i in n:
		await M._wait(1.0)
		await _snap("look%d" % i)


## HE WALKS HIS WAY and fights what comes, nothing arranged: his own thumb on the stick, his own blows.
func _walk() -> void:
	var s := float(M._arg("from")) if M._arg("from") != "" else 1.0
	var to := float(M._arg("to")) if M._arg("to") != "" else 400.0
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 30.0
	h.world = M._free_near(_way(s))
	h.home = h.world
	P._stream(true)
	await M._wait(0.8)
	print("TOMB film from frame %d" % Engine.get_process_frames())
	h.unhurt = false
	var t := 0.0
	var pots := 0
	var mage: bool = M._arg("cls") == "mage"
	while t < secs:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if h.life < h.max_life * 0.3:
			h.life = h.max_life
			pots += 1
		var p := _way(s)
		while s < to and p.distance_to(h.world) < 1.6:
			s += 0.4
			p = _way(s)
		_go(p, dt, 9.0 if mage else 7.0, true)
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("TOMB film to frame %d: at %s, %d tiles on; flasks %d; torn free %d; raised %d; told %s" % [Engine.get_process_frames(), h.world, int(s), pots, int(M._monsters.used.get("tomb_free", 0)), int(M._monsters.used.get("tomb_raised", 0)), P.told])


## FIVE MUMMIES ON A SLANT, nobody else: how their feet stand (`--planted=0`: as before).
func _slant() -> void:
	h.unhurt = true
	Mummy.PLANTED = M._arg("planted") != "0"
	var L := _live("tomb_mummy").slice(0, 5)
	_clear_all(L)
	await _at(Vector2(28.0, 58.0), 0.2)
	for i in L.size():
		_out(L[i], h.world + Vector2(-5.0, -3.6) + Vector2(i * 0.5 - 1.0, i * -1.1 + 2.0))
	print("TOMB film from frame %d" % Engine.get_process_frames())
	await M._wait(3.0)


## HE AND THE GUARDIAN. With --good=1 he steps off what is marked and goes in when it has landed; else he only goes at him.
func _duel() -> void:
	var T = P._tomb
	var g = T.row["m"]
	_clear_all([g])
	var o: Vector2 = T.row["out"]
	h.world = M._free_near(T.row["at"] + o * 6.0)
	h.home = h.world
	P._stream(true)
	T.gets_up(T.row["P"])
	T.row["P"]["out"] = true
	await M._wait(4.6)
	h.unhurt = false
	var good: bool = M._arg("good") == "1"
	var mage: bool = M._arg("cls") == "mage"
	var t := 0.0
	var pots := 0
	var was := 0
	print("TOMB film from frame %d" % Engine.get_process_frames())
	while t < 150.0 and not g.dead:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if h.life < h.max_life * 0.3:
			h.life = h.max_life
			pots += 1
		var off := _off_marks(1.0) if good else Vector2.ZERO
		if off != Vector2.ZERO:
			h.auto_attack = false
			h.auto_whirl = false
			_push(off)
		else:
			_go(g.world, dt, 9.0 if mage else 30.0, true)
		if int(t / 10.0) != was:
			was = int(t / 10.0)
			print("TOMB   %d s: %d%% of his life left, half %s" % [int(t), int(100.0 * g.life / g.max_life), g.h2.a1["half"]])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	await M._wait(4.6)
	print("TOMB film to frame %d" % Engine.get_process_frames())
	_is(g.dead, "a %s%s and the guardian (%d life): %.0f s, %d flasks" % [M._arg("cls"), " who keeps off his marks" if good else "", int(g.max_life), t, pots])
