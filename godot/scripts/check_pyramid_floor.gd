## THE PYRAMID'S FLOOR: ITS CHECKS AND PICTURES (`--only=pyramidfloor --desert=1 --place=pyramid_floor --shots=<dir> --phone=1266x585
## --touch=1`), by `--pyramid=`:
##   stills  (or none given) pictures along the way
##   rules   everything reached; nobody in a wall; the mirrors, the beam, the door both ways; the traps; the packs in the walls
##   play    `--trial=13`: a hero as the level select makes him walks and fights it to the throne: how long, how many awake at once
##           `--cls=mage|ranger` keeps off them and strikes from afar; `--careful=1`: every mark stepped off, not every other
##   (WS_LAYING=pyramid_floor, pyramid_floor_n1, pyramid_floor_n2: which of its three layings)
##   mirrors half a minute of the mirrors catching, one after the other, to the door (with --write-movie)
##           `--curious=1`: he strikes a lit mirror he comes by until it has caught
##   film    (the first laying) about a minute: the heads, the rank, a mirror struck, a trap used on a pack, the gold door (with --write-movie)
##   tempt   ten seconds of the first mirror, restless till it is struck (with --write-movie)
##   pit     (the second laying) some thrown into the pit (with --write-movie)
##   statues the rows' places, statues stood in each for the picture: `--seated=<folder>` with <who>_y.png, <who>_x.png and at.json
##   walls   every painting with him before it, and the wall half way to the next
##   heads   (the first laying) past the pharaoh's wall and the boat's, nobody else there (with --write-movie)
##   places  eight places of the first laying, always the same
##   walk    (the first laying) the floor in a minute, and some seconds of the salt flat (with --write-movie)
##   again   he falls to the pharaoh, wakes outside, and goes in again: the king and his hall whole (twice over)
##   cost    the worst screens' draw calls and pictures held
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h
var P
var dir := ""
var _bad := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("PYRAMID %s %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.5)
		M.go_to("pyramid_floor", "start")
		await M._wait(1.5)
	P = M.pyramid
	if P == null or not P.has_method("struck"):
		print("PYRAMID WRONG: the switch is off (--desert=1 --place=pyramid_floor)")
		return
	print("PYRAMID laid: %s" % P.DIR.get_base_dir().get_file())
	match M._arg("pyramid"):
		"rules": await _rules()
		"play": await _play()
		"film": await _film()
		"mirrors": await _mirrors_film()
		"cost": await _cost()
		"tempt": await _tempt_film()
		"walls": await _walls()
		"heads": await _heads_film()
		"statues": await _statues()
		"pit": await _pit_film()
		"places": await _places()
		"again": await _again()
		"walk": await _walk_film()
		_: await _stills()
	print("PYRAMID DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


## His thumb on the stick, the way `w` (tiles) lies on the screen; none, let go.
func _push(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x
		t.stick["dy"] = d.y
	h.auto_dir = d


func _at(p: Vector2, secs := 1.0) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	P._stream(true)
	await M._wait(secs)


func _snap(name: String) -> void:
	h.life = h.max_life
	await M._snap_plain(dir + "/" + name + ".png")


func _aim(k: int) -> void:
	var G: Dictionary = P._mirrors[k]
	for n in 5:
		if int(G["i"]) == int(G["right"]):
			break
		P.struck(G["at"], 0.5)
		await M._wait(0.7)


func _pack(name: String) -> Dictionary:
	for id in P._packs:
		if P._packs[id]["name"] == name:
			return P._packs[id]
	return {}


## Where he stands to have a rank all behind him, near its last.
func _past_rank() -> Vector2:
	var R: Dictionary = _pack("rank")
	var ends: Array = R["figs"].map(func(i): return P._fig[int(i)]["along"])
	var f: Dictionary = P._fig[int(R["figs"][0])]
	var a: float = (ends.max() + 1.2) if f["dir"] > 0 else (ends.min() + 0.6)
	return Vector2(a, f["at"] + 2.5)


func _stills() -> void:
	h.unhurt = true
	await M._wait(5.0)
	await _snap("1_way_in")
	await _at(_past_rank(), 1.0)
	await _snap("2_rank")
	for k in P._mirrors.size():
		if P._mirrors[k]["turns"]:
			await _at(P._mirrors[k]["at"] + Vector2(2.4, 2.4), 0.9)
			await _snap("3_mirror%d_a" % k)
			await _aim(k)
			await M._wait(0.6)
			await _snap("3_mirror%d_b" % k)
	for q in P.land["pits"]:
		await _at(Vector2(float(q["x"]) + float(q["w"]) + 1.6, float(q["y"]) + float(q["h"]) + 1.6), 0.8)
		await _snap("4_pit")
	await _at(_pack("store")["at"], 0.8)
	await _snap("5_store")
	await _at(_pack("tomb")["at"], 0.8)
	await _snap("6_tomb")
	await _at(Vector2(P.land["blades"][0]["x"] + 2.0, P.land["blades"][0]["y"]), 0.8)
	await _snap("7_blade")
	var g := Vector2(P.land["gold"][0], P.land["gold"][1])
	await _at(g + Vector2(3.6, 5.6), 0.9)
	await _snap("8_gold")


## Eight places of the first laying, the same ones each time, its folk about him: to lay beside another day's.
func _places() -> void:
	h.unhurt = true
	await M._wait(3.0)
	var n := 0
	for q in [[Vector2(25.5, 18.5), 1.2, -1], [Vector2(48.5, 33.0), 1.0, -1], [Vector2(35.0, 34.6), 1.6, -1], [Vector2(20.5, 42.0), 2.6, -1], [Vector2(26.5, 58.0), 1.6, 0], [Vector2(47.0, 56.9), 1.6, -1], [Vector2(60.0, 86.6), 1.8, 1], [Vector2(104.5, 102.5), 1.6, 5]]:
		if q[2] >= 0:
			for k in P._mirrors.size():
				if k <= q[2] and P._mirrors[k]["turns"]:
					await _aim(k)
			await M._wait(1.6)
		await _at(q[0], q[1])
		n += 1
		await _snap("place%d" % n)
		print("PYRAMID   place %d: %d draw calls, %d MB" % [n, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6])


## THE KING AFTER A FALL.
func _again() -> void:
	# (as a player's hero comes down to it: check_boss_retry.gd _onto)
	M.set_class("warrior", true)
	load("res://scripts/save.gd").restore_run(M, M.trial_run("warrior", 24))
	M.loot.derive()
	M.hero_mode = "normal"
	M.in_endless = false
	M.loot.gold = 1000
	await M.go_to("pyramid_floor", "down")
	await M._wait(1.5)
	P = M.pyramid
	var g := Vector2(P.land["gold"][0], P.land["gold"][1])
	h.unhurt = true
	h.stays_down = true
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and m.world.distance_to(g) < 34.0:
			M._monsters.take_off(m)
	P.open_door("the check")
	await M._wait(2.2)
	for n in 2:
		h.world = g + Vector2(4.0, 7.6)
		h.home = h.world
		for k in 200:
			await M._wait(0.1)
			if P.king2.awake and P.king2.scene == null:
				break
		var K = P.king2
		var b = K.boss
		_is(K.awake and b != null and not b.dead and not M.retry.is_empty(), "time %d: he comes in, the king fights (awake %s, the fight noted %s, bars %d)" % [n + 1, K.awake, not M.retry.is_empty(), K._bars.size()])
		if b == null:
			return
		await M._wait(6.0)
		b.life = b.max_life * 0.4
		K.raise_dead(Vector2(3.0, 3.0))
		for c in K.coffins.slice(0, 5):
			K.smash(c)
		await M._wait(2.0)
		if n == 0:
			await _snap("again_1_fight")
		var stands: int = P.stands.get_child_count()
		h.unhurt = false
		h._invuln = 0.0
		h.life = 0.0
		h._fall()
		for k in 240:
			await M.get_tree().process_frame
			if M._mini.open == "death":
				break
		_is(M._mini.open == "death" and M.fall_retry, "time %d: he falls, and the screen says he fights again" % (n + 1))
		M._mini._press("death")
		await M._wait(0.8)
		h.unhurt = true
		var kings: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "pharaoh2" and not m.is_queued_for_deletion())
		var Q = P.king2
		_is(h.alive and not Q.come_in(h) and h.world.distance_to(g) > 9.0, "time %d: he is up, %.0f tiles from the throne" % [n + 1, h.world.distance_to(g)])
		_is(kings.size() == 1 and Q != K and Q.boss == kings[0] and kings[0].life == float(Q.LIFE) and kings[0].state == "sleep" and not Q.awake, "time %d: one king, his whole life (%d), waiting" % [n + 1, int(kings[0].life) if not kings.is_empty() else -1])
		_is(Q.coffins.size() == 20 and Q.coffins.all(func(c): return c["is"] == "shut") and Q.risen.is_empty() and Q._bars.is_empty() and M.map.fence == null, "time %d: his hall as it was: twenty coffins shut, none risen, the way in open" % (n + 1))
		_is(M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.pack_id == 7007 and not m.is_queued_for_deletion()).is_empty(), "time %d: none of his dead left" % (n + 1))
		_is(P.stands.get_child_count() <= stands, "time %d: nothing of the first fight left standing (%d things, %d in the fight)" % [n + 1, P.stands.get_child_count(), stands])
		var was: Vector2 = h.world
		h.world = g + Vector2(3.0, 10.6)
		h.home = h.world
		await M._wait(0.3)
		if n == 0:
			await _snap("again_2_waits")
		h.world = was


var _jars := {}
func _flood(from: Vector2, door: bool) -> Dictionary:
	var seen := {}
	var todo := [Vector2i(from.floor())]
	seen[todo[0]] = true
	while not todo.is_empty():
		var c: Vector2i = todo.pop_back()
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + d
			# (a jar is broken by a blow: no wall)
			if not seen.has(n) and (M.map.walkable(n.x, n.y) if door else M.map.passable(n.x, n.y)) or not seen.has(n) and _jars.has(n):
				seen[n] = true
				todo.append(n)
	return seen


func _rules() -> void:
	h.unhurt = true
	for p in M.map.props:
		if p["kind"] == "urn":
			_jars[Vector2i(int(p["tx"]), int(p["ty"]))] = true
	var S := _flood(M.map.start, true)
	var lost := 0
	var all := 0
	for i in M.map.w * M.map.h:
		if M.map.walk[i] != 0:
			all += 1
			if not S.has(Vector2i(i % M.map.w, i / M.map.w)):
				lost += 1
	_is(lost == 0, "%d tiles of floor, %d not reached" % [all, lost])
	var out := 0
	var stuck := 0
	for m in M._monsters.list:
		out += 0 if m.kind == "pharaoh2" or S.has(Vector2i(m.world.floor())) else 1
		# (the king sits on his throne, which is stone: he alone may)
		if m.kind != "pharaoh2" and not M.map.fits(m.world.x, m.world.y, m.r):
			stuck += 1
			print("PYRAMID   %s at %s, %.2f wide" % [m.kind, m.world, m.r])
	_is(out == 0 and stuck == 0, "%d monsters, %d out of reach, %d in a wall" % [M._monsters.list.size(), out, stuck])
	var far := 0
	for p in M.map.props:
		var near := false
		for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			near = near or S.has(Vector2i(int(p["tx"]), int(p["ty"])) + d)
		far += 0 if near else 1
	_is(far == 0, "%d jars and chests, %d out of reach" % [M.map.props.size(), far])
	var W: Array = P.land["way"]
	var clear := true
	var long := 0.0
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		long += a.distance_to(b)
		for k in 60:
			var p := a.lerp(b, k / 60.0)
			if not M.map.fits(p.x, p.y, 0.3) and absf(p.y - float(P.land["front"]["y"]) + 0.5) > 1.1:
				clear = false
				print("PYRAMID   the way is shut at %s" % p)
	_is(clear, "the way through is clear, %d tiles long" % int(long))
	# no lane under four tiles: every floor tile is in some four-by-four square of floor (mirrors and stumps not counted)
	var thin := 0
	for i in M.map.w * M.map.h:
		if M.map.tiles[i] != 1 or (absi(i % M.map.w - int(P.land["gold"][0])) < 11 and i / M.map.w < int(P.land["front"]["y"]) and i / M.map.w > int(P.land["front"]["y"]) - 26):
			continue
		var ok := false
		for b in 4:
			for a in 4:
				var all4 := true
				for y in 4:
					for x in 4:
						all4 = all4 and M.map.tile(i % M.map.w - a + x, i / M.map.w - b + y) == 1
				ok = ok or all4
		thin += 0 if ok else 1
	_is(thin == 0, "%d tiles in lanes under four wide" % thin)
	# the painted ones with pink eyes: as many as will come out
	var pink := 0
	var hid := 0
	for f in P._fig:
		pink += 1 if str(f["k"]).begins_with("guard") else 0
	for id in P._packs:
		if P._packs[id]["how"] in ["wall", "rank"]:
			hid += P._packs[id]["all"].size()
	_is(pink == hid, "%d painted guards with pink eyes, %d monsters in the walls" % [pink, hid])
	# the door is shut
	_is(not _flood(M.map.start, false).has(_gold_tile()), "the gold room is shut at first")
	# heads
	var had: int = P.told.get("heads", 0)
	var R: Dictionary = _pack("rank")
	var y: float = P._fig[int(R["figs"][0])]["at"] + 1.6
	for id in P._packs:
		if P._packs[id]["how"] == "rank":
			P._packs[id]["how"] = "wait"
	await _at(Vector2(R["at"].x + 4.0, y), 2.8)
	await _at(Vector2(R["at"].x - 4.0, y), 1.2)
	R["how"] = "rank"
	_is(int(P.told.get("heads", 0)) - had > 6, "%d heads turned as he went by" % (int(P.told.get("heads", 0)) - had))
	await _rules_walls()
	# the rank
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in:
			m.damage(999999.0)
	await _at(_past_rank(), 1.9)
	_is(int(P.told.get("stepped out", 0)) >= R["figs"].size(), "the rank: %d of %d stepped out at once behind him" % [int(P.told.get("stepped out", 0)), R["figs"].size()])
	# (the pyramid's own are one figure all through, tombfolk/in_pyramid.gd: with one taken away its picture is)
	# (nobody half out of the wall can be hurt yet; one taken away then leaves nothing standing in it)
	var Q: Dictionary = P._packs.values().filter(func(q): return q["how"] == "wall" and not q["out"])[0]
	h.world = M._free_near(Q["at"] + Vector2(1.0, 1.0) * 1.5)
	Q["out"] = true
	P._begin_coming(Q)
	await M._wait(0.3)
	var half: Array = Q["line"].filter(func(q): return q["is"] == 1 and (P._tomb != null or q["pic"] != null))
	for q in half:
		M._monsters.take_off(q["m"])
	await M._wait(0.2)
	_is(not half.is_empty() and half.all(func(q): return not is_instance_valid(q["m"]) if P._tomb != null else q["pic"] == null), "%d taken away half out of the wall: gone from it" % half.size())
	# the beam: it burns them and not him
	# (lifted off, not killed: a body that falls by a mirror turns it)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and not m.held_in:
			M._monsters.take_off(m)
	var G0: Dictionary = P._mirrors[0]
	var spot: Vector2 = G0["at"] + G0["way"] * 3.4
	h.world = spot + G0["way"] * 3.0
	h.home = h.world
	h.unhurt = false
	h.life = h.max_life
	var one = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind in ["skeleton", "tomb_mummy"] and m.world.distance_to(h.world) > 24.0:
			one = m
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and m != one and m.world.distance_to(h.world) < 22.0:
			M._monsters.take_off(m)
	one.held_in = false
	one.set_meta("row_hidden", false)
	var life0: float = one.life
	for k in 12:
		one.world = spot
		await M._wait(0.1)
	_is(one.life < life0 * 0.7 or one.dead, "one in the beam: %d of %d life left after 1.2 s" % [int(one.life), int(life0)])
	_is(h.life >= h.max_life, "he stands in it unhurt")
	h.unhurt = true
	# the mirrors: each blow a notch; the one that finds the next catches, and no blow turns it any more
	var turning: Array = range(P._mirrors.size()).filter(func(k): return P._mirrors[k]["turns"])
	h.world = G0["at"] + Vector2(1.1, 0.4)
	var i0: int = G0["i"]
	h._break_props(0, G0["at"] + Vector2(0.5, 0.2), 0.6)
	await M._wait(0.8)
	_is(int(G0["i"]) != i0, "his blow turns a mirror")
	i0 = G0["i"]
	if is_instance_valid(one) and not one.dead and not G0["caught"]:
		one.world = G0["at"] + Vector2(1.6, 1.0)
		one.damage(999999.0)
		await M._wait(0.8)
		_is(int(G0["i"]) != i0, "a body that falls by it turns it")
	await _rules_tempt(turning[0])
	# (the first set back to where it began, whatever the blow and the body made of it)
	for k in turning:
		var G: Dictionary = P._mirrors[k]
		G["caught"] = false
		G["i"] = int(P.land["mirrors"][k]["start"])
		G["way"] = G["outs"][G["i"]]
		G["swing"] = 1.0
	P._from = -1
	P._trace()
	# (the second set right before the first: nothing yet, for no light is on it)
	var B: Dictionary = P._mirrors[turning[1]]
	for n in 5:
		if int(B["i"]) != int(B["right"]):
			P.struck(B["at"], 0.5)
			await M._wait(0.7)
	_is(not B["caught"], "one with no light on it does not catch")
	for n in turning.size():
		var k: int = turning[n]
		for t in 6:
			if not P._mirrors[k]["caught"]:
				P.struck(P._mirrors[k]["at"], 0.5)
				await M._wait(0.75)
		await M._wait(1.4)
		_is(P._mirrors[k]["caught"] and int(P._mirrors[k]["i"]) == int(P._mirrors[k]["right"]), "mirror %d of three catches where it finds the next" % (n + 1))
		var had2: int = P._mirrors[k]["i"]
		P.struck(P._mirrors[k]["at"], 0.8)
		await M._wait(0.6)
		_is(int(P._mirrors[k]["i"]) == had2, "and no blow turns it any more")
		if n == 0:
			_is(B["lit"] and B["caught"], "the light springs on: the second, already right, catches by it")
		if n == 1:
			_is(not P._door_open, "the door still shut")
	_is(P._disc_lit and P._door_open and P.told.has("door by the sun"), "the disc blazes and the door opens by it")
	await M._wait(2.4)
	_is(_flood(M.map.start, false).has(_gold_tile()), "the gold room is open")
	_is(_flood(Vector2(_gold_tile()), false).has(Vector2i(M.map.start.floor())), "and he can come back out of it")
	_is(P.told.has("the king lit"), "the beam goes on to the king's disc")
	# the traps: a monster and he, on the plates and under the blade
	for where in [["the plates", Vector2(P.land["plates"][0]["x"] + 1.0, P.land["plates"][0]["y"] + 2.5)], ["the blade", Vector2(P.land["blades"][0]["x"], P.land["blades"][0]["y"])]]:
		await _at(where[1] + Vector2(3.6, 0), 0.2)
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 24.0:
				m.damage(99999.0)
		var K: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.kind in ["qgolem", "tomb_guardian", "tomb_scarab"])
		var q = K[-1]
		q.held_in = false
		q.set_meta("row_hidden", false)
		var was: float = q.life
		h.unhurt = false
		h.life = h.max_life
		var least: float = h.life
		for k in 40:
			q.world = where[1]
			h.world = where[1] + Vector2(0.0, 0.7 if where[0] == "the plates" else 0.4)
			await M._wait(0.08)
			least = minf(least, h.life)
			if (q.dead or q.life < was) and least < h.max_life:
				break
		_is((q.dead or q.life < was) and least < h.max_life, "%s: it lost %d of %d, he %d of %d" % [where[0], int(was - q.life), int(was), int(h.max_life - least), int(h.max_life)])
		h.unhurt = true
	await _at(Vector2(P.land["archers"]["at"] + 2.6, P.land["archers"]["along"][1] + 0.8), 2.6)
	_is(int(P.told.get("painted arrows", 0)) >= 4, "the painted archers loosed %d" % int(P.told.get("painted arrows", 0)))
	await _rules_pit()
	# the other way: a fresh floor, its last hall cleared
	M.go_to("pyramid_floor", "start")
	await M._wait(1.8)
	P = M.pyramid
	print("PYRAMID   come again: %s" % P.DIR.get_base_dir().get_file())
	_is(not P._door_open, "come again, the door is shut")
	for id in P._packs:
		if str(P._packs[id]["name"]).begins_with("hall3") or P._packs[id]["name"] == "guardian":
			for m in P._packs[id]["all"]:
				m.held_in = false
				m.set_meta("row_hidden", false)
				m.world = _hall()
	# (the great guardian falls only once he has been on his knees and up again: a quarter of a minute)
	for n in 80:
		if P._door_open:
			break
		await M._wait(0.2)
		for id in P._packs:
			if str(P._packs[id]["name"]).begins_with("hall3") or P._packs[id]["name"] == "guardian":
				for m in P._packs[id]["all"]:
					if is_instance_valid(m) and not m.dead:
						h.world = _hall() + Vector2(0, 4)
						m.damage(999999.0)
	_is(P._door_open and P.told.has("door by the hall cleared"), "the last hall cleared opens it too")


## The first mirror restless; its first notch through the pack that waits; the next glass's answer. (On a floor come to afresh.)
func _rules_tempt(k: int) -> void:
	M.go_to("pyramid_floor", "start")
	await M._wait(1.8)
	P = M.pyramid
	var G: Dictionary = P._mirrors[k]
	var n: int = G["outs"].size()
	_is(int(G["i"]) != int(G["right"]) and G["lit"], "come again, the first mirror is lit and not right")
	h.world = M._free_near(G["at"] - Vector2(1.2, 1.2))
	h.home = h.world
	var most := 0.0
	for t in 60:
		await M.get_tree().process_frame
		most = maxf(most, absf((G["way"] as Vector2).angle_to(G["outs"][G["i"]])))
	_is(most > 0.02 and most < 0.08, "it shivers: its beam swings %.1f degrees to and fro" % rad_to_deg(most))
	var id = P._packs.keys().filter(func(q): return P._packs[q]["bait"])[0]
	var B: Dictionary = P._packs[id]
	_is(not B["out"], "he by the mirror, the pack still waits")
	P.struck(G["at"], 0.5)
	await M._wait(1.2)
	_is(P.told.has("the first burned as they waited") and B["out"], "the first notch burns the pack that waits, and it comes (burnt %s, out %s, %d of them within half a tile of the beam)" % [B.has("burnt"), B["out"], B["all"].filter(func(m): return is_instance_valid(m) and P._segs.any(func(s): return s[2] and P._off(s, m.world) < 0.5)).size()])
	# (nobody left to fall against the mirror and turn it)
	for id2 in P._packs:
		for m in P._packs[id2]["all"].duplicate():
			if is_instance_valid(m) and not m.dead and not m.held_in:
				M._monsters.take_off(m)
	var had := int(P.told.get("glints", 0))
	for t in n:
		if (int(G["i"]) + 1) % n == int(G["right"]):
			break
		P.struck(G["at"], 0.5)
		await M._wait(0.75)
	await M._wait(1.6)
	_is(int(P.told.get("glints", 0)) == (had if had > 0 else 1) and not G["caught"], "a notch from right, the next glass glints, once (%d)" % int(P.told.get("glints", 0)))


## The pit: an ordinary one thrown in dies, its drops beside it; the guardian does not go; nor is one who walks.
func _rules_pit() -> void:
	if P.land["pits"].is_empty():
		return
	var q: Dictionary = P.land["pits"][0]
	var edge := Vector2(q["x"] - 0.9, q["y"] + q["h"] / 2.0)
	await _at(edge - Vector2(2.4, 0), 0.4)
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.kind in ["qgolem", "tomb_guardian", "tomb_scarab"])
	var a = L[-1]
	var g = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind in ["qgolem", "tomb_guardian"])[0]
	for m in [a, g]:
		m.held_in = false
		m.set_meta("row_hidden", false)
	var was: Vector2 = g.world
	g.world = edge + Vector2(-0.2, 1.6)
	g.throw_from(g.world - Vector2(1, 0), 3.0)
	a.world = edge
	a.throw_from(h.world, 2.0)
	var drops := []
	for t in 12:
		await M._wait(0.1)
	_is(a.dead and int(P.told.get("into the pit", 0)) == 1, "one thrown over the edge is gone")
	_is(M.map.tile(floori(a.world.x), floori(a.world.y)) == 1, "it died on the floor beside the pit, where its drops lie")
	_is(not g.dead and M.map.tile(floori(g.world.x), floori(g.world.y)) == 1, "the great guardian is not thrown in")
	g.world = was
	g.held_in = true
	M.loot._gold(a.world, 60)
	await M._wait(1.4)
	for d in M.loot._drops:
		drops.append(d)
	var inside := drops.filter(func(d): return M.map.tile(floori(d["at"].x), floori(d["at"].y)) == 3)
	_is(inside.is_empty(), "nothing dropped lies in the pit (%d drops)" % drops.size())
	_is(P._falling.is_empty(), "the thud has come")


func _hall() -> Vector2:
	return Vector2(P.land["last"][0] + 8.0, P.land["last"][1] + 8.0)


func _gold_tile() -> Vector2i:
	return Vector2i(int(P.land["gold"][0]) + 3, int(P.land["gold"][1]) + 6)


func _way(s: float) -> Vector2:
	var W: Array = P.land["way"]
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		var l := a.distance_to(b)
		if s <= l or i == W.size() - 2:
			return a.lerp(b, clampf(s / l, 0.0, 1.0))
		s -= l
	return Vector2.ZERO


func _long() -> float:
	var W: Array = P.land["way"]
	var l := 0.0
	for i in W.size() - 1:
		l += Vector2(W[i][0], W[i][1]).distance_to(Vector2(W[i + 1][0], W[i + 1][1]))
	return l


## A step of him walking to `p`, round what stands before him; at what is near, his blade. `fight`: how far off he goes for one.
var _stuck := 0.0
var _last := Vector2.ZERO
var _back := 0.0
func _go(p: Vector2, dt: float, fight: float, stand := true) -> void:
	var target = null
	var best := fight
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.held_in or not m.visible:
			continue
		var d: float = m.world.distance_to(h.world)
		if d < best and M._monsters.sees(m.world, h.world):
			best = d
			target = m
	# (who strikes from afar keeps off them: stands and strikes, and goes back a few steps when one is on him)
	if h.cls in ["mage", "ranger"]:
		_back = maxf(0.0, _back - dt)
		if target != null and best < 2.0 and _back <= 0.0:
			_back = 0.6
		if target != null and _back > 0.0:
			h.auto_attack = false
			h.auto_whirl = false
			var off: Vector2 = (h.world - target.world).normalized() if best > 0.05 else Vector2(1, 0)
			for a in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]:
				var v := off.rotated(a)
				if M.map.fits(h.world.x + v.x * 1.2, h.world.y + v.y * 1.2, 0.3):
					off = v
					break
			_push(off)
			return
	var close: bool = target != null and best < (6.5 if h.cls in ["mage", "ranger"] else 1.7 + float(target.r))
	h.auto_attack = close
	h.auto_whirl = close
	var go: Vector2 = p - h.world
	if target != null and stand:
		go = Vector2.ZERO if close else target.world - h.world
		if close:
			h._turn((target.world - h.world).normalized())
	if go.length() > 0.1:
		var w := go.normalized()
		for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
			var v := w.rotated(a if _stuck < 1.0 else a + 1.2)
			if M.map.fits(h.world.x + v.x * 0.7, h.world.y + v.y * 0.7, 0.3) and M.map.fits(h.world.x + v.x * 1.4, h.world.y + v.y * 1.4, 0.3):
				w = v
				break
		_push(w)
	else:
		_push(Vector2.ZERO)
	_stuck = _stuck + dt if go.length() > 0.1 and h.world.distance_to(_last) < 0.02 else maxf(0.0, _stuck - dt * 2.0)
	_last = h.world


func _play() -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	var long := _long()
	var s := 1.0
	var t := 0.0
	var worst := 0
	var pots := 0
	# (a check's hero cannot be hurt unless it says so)
	h.unhurt = false
	h.blow_log = []
	var lowest := 1.0
	var hurt := 0.0
	var was := 1.0
	var marks: Array = []
	var alone := 0.0
	var curious: bool = M._arg("curious") == "1"
	var sun := 0.0
	if M._arg("from") != "":
		s = float(M._arg("from"))
		h.world = M._free_near(_way(s))
		h.home = h.world
	while t < 900.0:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		lowest = minf(lowest, h.life / h.max_life)
		if h.life < h.max_life * 0.3:
			h.life = h.max_life
			pots += 1
		var awake := 0
		var seen := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead:
				if not m.held_in and m.state != "sleep":
					awake += 1
				if m.visible and m.world.distance_to(h.world) < 14.0:
					seen += 1
		worst = maxi(worst, awake)
		alone += dt if seen == 0 else 0.0
		var p := _way(s)
		while s < long and p.distance_to(h.world) < 1.6:
			s += 0.4
			p = _way(s)
		# (a fight has carried him further along it: on from there)
		if p.distance_to(h.world) > 5.0:
			for k in 40:
				if _way(s + k).distance_to(h.world) < 1.6:
					s += k
					p = _way(s)
					break
		if s >= long and p.distance_to(h.world) < 1.6:
			break
		# (the king is up: the walk is over, his fight is check_pharaoh2.gd's)
		if P.king2 != null and P.king2.awake:
			break
		# (at the door, shut: the last hall is fought out)
		if p.y < float(P.land["front"]["y"]) + 0.6 and absf(p.x - float(P.land["gold"][0])) < 6.0 and p.y > float(P.land["front"]["y"]) - 12.0 and not P._door_open:
			var left: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and Rect2(P.land["last"][0], P.land["last"][1], 23, 20).has_point(m.world))
			if not left.is_empty():
				left.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
				p = left[0].world
		# (a mirror with the sun on it, near his way: with nobody at him, he has a swing at it)
		var glass = null
		if curious and awake < 4:
			for G in P._mirrors:
				if G["lit"] and G["turns"] and not G["caught"] and G["at"].distance_to(h.world) < 9.0:
					glass = G
			# (whoever is awake and in sight first: the game's own aim turns his blow to them, not to the glass)
			if glass != null and M._monsters.list.any(func(m): return is_instance_valid(m) and not m.dead and not m.held_in and m.visible and m.state != "sleep" and m.world.distance_to(h.world) < 9.0 and M._monsters.sees(m.world, h.world)):
				glass = null
		if glass != null:
			sun += dt
			var to: Vector2 = glass["at"] - h.world
			if to.length() < 2.0:
				_push(Vector2.ZERO)
				h._turn(to.normalized())
				h.auto_attack = true
				h.auto_whirl = false
				_stuck = 0.0
				continue
			if to.length() < 3.0 and awake <= 1:
				_push(to)
				_stuck = 0.0
				continue
			_go(glass["at"], dt, 3.0)
		else:
			# (a careless hand: of what is marked on the floor he steps off every other one)
			var off := _off_marks(1.0 if M._arg("careful") == "1" else 0.5)
			if off != Vector2.ZERO:
				_push(off)
			else:
				_go(p, dt, 9.0 if curious else 8.0)
		if _stuck > 4.0:
			_is(false, "stuck at %s going for %s" % [h.world, p])
			await M._snap_plain(dir + "/stuck.png")
			_stuck = 0.0
			s += 2.0
		if M._arg("until") != "" and t > float(M._arg("until")):
			break
		hurt += maxf(0.0, was - h.life / h.max_life)
		was = h.life / h.max_life
		if int(t / 30.0) != int((t - dt) / 30.0):
			print("PYRAMID   %d s: flasks %d, least life %d%%, life lost in all %d%%, most awake %d; blows %s" % [int(t), pots, int(100.0 * lowest), int(100.0 * hurt), worst, _blows()])
		if int(t / 60.0) != int((t - dt) / 60.0):
			print("PYRAMID   %d s: flasks %d, at %s for %s, %d awake, told %s" % [int(t), pots, h.world, p, awake, P.told])
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and not m.held_in and m.world.distance_to(h.world) < 9.0:
					print("PYRAMID     by him: %s at %s, %s, life %d of %d, seen %s" % [m.kind, m.world, m.state, int(m.life), int(m.max_life), m.visible])
		if marks.size() < int(s / 50.0):
			marks.append("%d tiles at %d s" % [marks.size() * 50 + 50, int(t)])
			print("PYRAMID   %s" % marks[-1])
	_push(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var dead := 0
	for m in L:
		dead += 1 if not is_instance_valid(m) or m.dead else 0
	print("PYRAMID walked to the throne in %d s; %d of %d fallen; %d awake at once at most; nobody in sight %d%% of the time; flasks %d; level %d; told %s" % [int(t), dead, L.size(), worst, int(100.0 * alone / t), pots, int(h.level) if h.get("level") != null else 0, P.told])
	print("PYRAMID mirrors: %d struck, %d caught, %d s spent at them" % [int(P.told.get("mirrors struck", 0)), int(P.told.get("mirrors caught", 0)), int(sun)])
	_is(t < 899.0, "he came to the throne")


## THE FILM: seven pieces of the floor, each walked and fought as it is, the ways between them cut.
func _until(secs: float, p, fight := 2.6, stand := false) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if p is Array:
			var k: float = clampf(t / secs * p.size(), 0.0, p.size() - 1.0)
			_go(p[int(k)], dt, fight, stand)
		else:
			_go(p, dt, fight, stand)
	_push(Vector2.ZERO)


## (the fight may have knocked them round since: put back as they were struck)
func _set_right(which: Array) -> void:
	for k in which:
		var G: Dictionary = P._mirrors[k]
		G["i"] = G["right"]
		G["way"] = G["outs"][G["right"]]
		G["swing"] = 1.0
	P._trace()


func _kill_near(r: float, spare := "") -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < r and m.kind != spare:
			M._monsters.take_off(m)


## (the film's own frames, the phone's size: the movie writer's are the project's; it gives the sound)
var _n0 := -1
func _frame() -> void:
	if _n0 < 0:
		_n0 = Engine.get_process_frames()
		print("PYRAMID film from frame %d" % _n0)
	M.get_viewport().get_texture().get_image().save_jpg(dir + "/film/f%05d.jpg" % (Engine.get_process_frames() - _n0), 0.93)


func _film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	RenderingServer.frame_post_draw.connect(_frame)
	M.loot.msgs.clear()
	M._hud.floor_card_for("pyramid_floor")
	await _until(3.0, [Vector2(24, 18.5), Vector2(30, 18.5)])
	# the heads, and the rank behind him
	for id in P._packs:
		if P._packs[id]["name"] in ["a3", "a2", "a1", "a1b"]:
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	await _at(Vector2(44, 34.0), 0.2)
	await _until(4.6, Vector2(24.6, 34.2))
	await _until(1.0, Vector2(23.4, 35))
	await _until(6.5, Vector2(26, 35), 7.0, true)
	# the first hall: the mirror struck in the fight, the beam across them
	_kill_near(14.0)
	await _at(Vector2(21, 51), 0.1)
	await _until(3.0, Vector2(24.8, 57.0), 5.0, true)
	for k in 3:
		await _until(1.7, P._mirrors[0]["at"] + Vector2(0, 1.2), 2.2)
		h._turn(Vector2(0, -1))
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		if int(P._mirrors[0]["i"]) == int(P._mirrors[0]["right"]):
			break
		await _until(0.9, Vector2(27.5, 58.5), 4.0, true)
	await _aim(0)
	_set_right([0])
	await _until(2.0, Vector2(33, 56.6), 2.4)
	# along the beam, a pack coming down it
	await _until(4.5, Vector2(43, 57.4), 2.4)
	# the plates, a pack led over them
	_kill_near(16.0)
	await _at(Vector2(56.6, 104.5), 0.1)
	for id in P._packs:
		if P._packs[id]["name"] == "c4":
			var i := 0
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					m.world = Vector2(51.0 + i % 4, 103.0 + (i / 4) * 0.9)
					m.held_in = false
					m.wake_up()
				i += 1
			P._packs[id]["out"] = true
		elif P._packs[id]["name"] == "c4b":
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	await _until(3.4, [Vector2(62.0, 104.5), Vector2(66.0, 104.5)], 0.0)
	await _until(2.4, Vector2(66.4, 104.6), 1.6, true)
	# the blades
	_kill_near(16.0)
	await _at(Vector2(63.6, 87), 0.1)
	await _until(3.6, Vector2(52, 87), 1.8)
	# the last hall and the door
	_kill_near(16.0)
	_set_right([0, 1])
	await _at(Vector2(100, 103.6), 0.1)
	await _until(3.0, Vector2(103.8, 104), 5.0, true)
	for k in 4:
		if P._door_open:
			break
		await _until(1.0, P._mirrors[5]["at"] + Vector2(-0.6, 1.1), 2.0)
		h._turn(Vector2(0.4, -1).normalized())
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		await M._wait(0.3)
	await _aim(5)
	await _until(2.2, Vector2(106.8, 100), 2.0)
	_set_right([0, 1, 5])
	await _until(2.0, Vector2(107.2, 98), 2.0)
	_kill_near(9.0)
	await _until(5.5, [Vector2(105.5, 94), Vector2(105.5, 88), Vector2(106.5, 84), Vector2(108, 82), Vector2(108.6, 81.4)], 0.0)
	await M._wait(3.6)
	RenderingServer.frame_post_draw.disconnect(_frame)


## THE FLOOR IN A MINUTE, a player's hero on it: in, the river, the wall that steps down, the first mirror, the beam's passage and the crocodile, a hall
## with its pond, the gold door; then the salt flat with its true folk.
func _walk_film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	for id in P._packs:
		if P._packs[id]["name"] in ["a1b", "a4"]:
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	await _at(Vector2(19.5, 18.5), 0.1)
	RenderingServer.frame_post_draw.connect(_frame)
	M.loot.msgs.clear()
	M._hud.floor_card_for("pyramid_floor")
	print("PYRAMID film: in")
	await _until(4.2, [Vector2(24, 18.5), Vector2(27, 18.5)], 5.0, true)
	# round the corner where the paint begins, and down the river
	_kill_near(12.0)
	await _at(Vector2(48.3, 24.0), 0.05)
	for id in P._packs:
		if P._packs[id]["name"] in ["a2", "a3"]:
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	print("PYRAMID film: the river")
	await _until(8.6, [Vector2(48.3, 31), Vector2(48, 34.2), Vector2(41, 34.4), Vector2(34, 34.6), Vector2(27, 34.6), Vector2(23.4, 34.8)], 0.0)
	print("PYRAMID film: the wall steps down")
	await _until(1.6, Vector2(23.2, 35.2), 0.0)
	await _until(6.5, Vector2(26, 35), 8.0, true)
	# the first hall: its pond, the mirror struck in the fight, the beam across them
	_kill_near(16.0)
	await _at(Vector2(20.6, 49.6), 0.05)
	print("PYRAMID film: the first mirror")
	await _until(3.6, Vector2(24.6, 56.6), 5.0, true)
	for k in 3:
		await _until(1.5, P._mirrors[0]["at"] + Vector2(0, 1.2), 2.2)
		h._turn(Vector2(0, -1))
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		if int(P._mirrors[0]["i"]) == int(P._mirrors[0]["right"]):
			break
		await _until(0.9, Vector2(27.5, 58.5), 4.0, true)
	await _aim(0)
	_set_right([0])
	await _until(1.6, Vector2(33, 56.9), 2.4)
	# along the beam: the crocodile under him, then a pack coming down it
	for id in P._packs:
		if P._packs[id]["name"] in ["b1", "b1b", "hall1c"]:
			for m in P._packs[id]["all"]:
				if is_instance_valid(m):
					M._monsters.take_off(m)
	_kill_near(12.0)
	print("PYRAMID film: the crocodile")
	await _until(5.2, [Vector2(40, 57.4), Vector2(47, 57.4), Vector2(54, 57.2), Vector2(58, 57.2)], 0.0)
	print("PYRAMID film: a hall with its pond")
	await _until(6.4, [Vector2(62, 57.0), Vector2(67, 57.4), Vector2(69, 57.6)], 7.0, true)
	# the last hall and the door
	_kill_near(20.0)
	_set_right([0, 1])
	await _at(Vector2(99, 103.6), 0.05)
	print("PYRAMID film: the gold door")
	await _until(3.2, Vector2(103.8, 104), 5.0, true)
	for k in 4:
		if P._door_open:
			break
		await _until(1.0, P._mirrors[5]["at"] + Vector2(-0.6, 1.1), 2.0)
		h._turn(Vector2(0.4, -1).normalized())
		h.auto_attack = true
		await M._wait(0.45)
		h.auto_attack = false
		await M._wait(0.3)
	await _aim(5)
	await _until(1.4, Vector2(106.8, 100), 2.0)
	_set_right([0, 1, 5])
	_kill_near(9.0)
	await _until(3.4, [Vector2(105.5, 97), Vector2(105.5, 92.5)], 0.0)
	RenderingServer.frame_post_draw.disconnect(_frame)
	# the salt flat: a swarm, then the priests
	M.go_to("salt", "start")
	await M._wait(1.6)
	var S = M.desert
	h.unhurt = true
	for place in ["scarab", "priest"]:
		var id = S._packs.keys().filter(func(k): return S.land["waits"][str(k)].get("place", "") == place)[0]
		var w: Dictionary = S.land["waits"][str(id)]
		var c := Vector2(w["x"], w["y"])
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss and m.pack_id != id and m.world.distance_to(c) < 26.0:
				M._monsters.take_off(m)
		h.world = M._free_near(c + (Vector2(7, 1) if place == "scarab" else Vector2(5.5, 3.5)))
		h.home = h.world
		await M._wait(0.1)
		if place == "scarab":
			M.loot.msgs.clear()
		RenderingServer.frame_post_draw.connect(_frame)
		print("PYRAMID film: the salt flat's %s" % place)
		await _until(4.4, c, 5.0, true)
		RenderingServer.frame_post_draw.disconnect(_frame)
	print("PYRAMID film over at frame %d" % (Engine.get_process_frames() - _n0))


## THE MIRRORS CATCHING: he fights beside each till it has caught, the ways between them cut.
func _mirrors_film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	M.loot.msgs.clear()
	var turning: Array = range(P._mirrors.size()).filter(func(k): return P._mirrors[k]["turns"])
	for n in turning.size():
		var G: Dictionary = P._mirrors[turning[n]]
		var at: Vector2 = G["at"]
		await _at(at + Vector2(3.0, 3.0) if n < 2 else at + Vector2(2.6, 3.2), 0.15)
		if n == 0:
			RenderingServer.frame_post_draw.connect(_frame)
		await _until(1.3, at + Vector2(0.9, 0.9), 3.2, true)
		var t := 0.0
		while not G["caught"] and t < 9.0:
			await _until(0.55, at + Vector2(0.8, 0.8), 1.8, false)
			h._turn((at - h.world).normalized())
			h.auto_attack = true
			await M._wait(0.4)
			h.auto_attack = false
			t += 0.95
		_push(Vector2.ZERO)
		await _until(2.6 if n < 2 else 0.6, at + G["way"] * 3.0 + Vector2(1.4, 1.4) if n < 2 else at + Vector2(2.2, -3.0), 4.5, true)
	var f := float(P.land["front"]["y"])
	var x := float(P.land["gold"][0])
	await _until(2.4, Vector2(x + 2.4, f + 3.4), 1.6)
	_kill_near(7.0)
	await _until(4.6, [Vector2(x + 1.0, f + 1.6), Vector2(x + 0.6, f - 4.0), Vector2(x + 1.6, f - 8.0), Vector2(x + 2.6, f - 10.4)], 0.0)
	await M._wait(1.6)
	RenderingServer.frame_post_draw.disconnect(_frame)
	print("PYRAMID mirrors caught %d, door open %s" % [int(P.told.get("mirrors caught", 0)), P._door_open])


func _cost() -> void:
	h.unhurt = true
	for at in P._mirrors.map(func(q): return q["at"] + Vector2(2, 2)) + [_hall(), Vector2(_gold_tile())]:
		await _at(at, 1.5)
		var draws := 0.0
		for i in 30:
			await M.get_tree().process_frame
			draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		print("PYRAMID COST at %s: %d draw calls, %d ground blocks (%d MB), all pictures held %d MB" % [at, int(draws / 30.0), P._blocks.size(), P._blocks.size(), int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)])


## Ten seconds: a mirror that tempts. It shivers; struck, it burns those who waited; the next glass answers; struck again, it catches.
func _tempt_film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	M.loot.msgs.clear()
	var G: Dictionary = P._mirrors[0]
	var at: Vector2 = G["at"]
	await _at(at + Vector2(-2.6, 3.4), 0.1)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead and not P._packs.get(m.pack_id, {}).get("bait", false) and m.world.distance_to(at) < 14.0:
			M._monsters.take_off(m)
	await M._wait(4.0)
	RenderingServer.frame_post_draw.connect(_frame)
	await M._wait(2.8)
	await _until(1.4, at + Vector2(-0.8, 0.9), 0.0)
	_push(Vector2.ZERO)
	for n in 5:
		if G["caught"]:
			break
		h._turn((at - h.world).normalized())
		var i0 := int(G["i"])
		for t in 8:
			h.auto_attack = true
			await M._wait(0.1)
			if int(G["i"]) != i0:
				break
		h.auto_attack = false
		await M._wait(2.4 if n == 0 else 1.0)
	await M._wait(1.6)
	RenderingServer.frame_post_draw.disconnect(_frame)
	print("PYRAMID told %s" % P.told)


func _pit_film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	var q: Dictionary = P.land["pits"][0]
	var edge := Vector2(q["x"] - 0.9, q["y"] + q["h"] / 2.0)
	await _at(edge + Vector2(-2.0, 0.0), 0.1)
	_kill_near(16.0)
	await M._wait(4.5)
	_kill_near(16.0)
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and m.kind == "skeleton")
	RenderingServer.frame_post_draw.connect(_frame)
	for n in 3:
		var m = L[n]
		m.held_in = false
		m.set_meta("row_hidden", false)
		m.world = edge + Vector2(0.0, n * 0.9 - 0.9)
	await M._wait(0.7)
	for n in 3:
		if is_instance_valid(L[n]) and not L[n].dead:
			L[n].world = edge + Vector2(0.0, n * 0.9 - 0.9)
			L[n].throw_from(L[n].world - Vector2(1, 0), 2.0)
		await M._wait(0.18)
	await M._wait(2.4)
	RenderingServer.frame_post_draw.disconnect(_frame)
	print("PYRAMID told %s" % P.told)


func _statues() -> void:
	var from: String = M._arg("seated")
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(from + "/at.json"))
	# (the floor's name gone first)
	await M._wait(6.0)
	for i in P.land["statues"].size():
		var S: Dictionary = P.land["statues"][i]
		var w: String = S["wall"]
		for k in S["kings"]:
			var key: String = "%s_%s" % [k["who"], w]
			if not J.has(key):
				continue
			var tex := ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [from, key]))
			var p := Vector2(k["along"], S["at"] + S["off"]) if w == "y" else Vector2(S["at"] + S["off"], k["along"])
			P._stand(tex, [0, 0, tex.get_width(), tex.get_height(), -float(J[key][0]), -float(J[key][1])], Iso.to_screen(p.x, p.y), p.x + p.y)
		var mid := (float(S["from"]) + float(S["to"])) / 2.0
		await _at(Vector2(mid, S["at"] + 5.4) if w == "y" else Vector2(S["at"] + 5.4, mid), 0.1)
		_kill_near(16.0)
		await M._wait(0.8)
		await _snap("statues_%d" % i)


## The way off what is marked under him, of the pyramid's own: he heeds a mark or he does not, `heeds` of them. ZERO: nothing to step off.
func _off_marks(heeds: float) -> Vector2:
	for p in M._monsters.perils.list:
		var is_lane: bool = p["kind"] == "lane"
		if not is_lane and (not str(p.get("a1", "")) in ["tomb:hand", "tomb:sign"] or float(p["t"]) >= float(p["hit"])):
			continue
		if not p.has("heeded"):
			p["heeded"] = randf() < heeds
		if not p["heeded"]:
			continue
		if is_lane:
			var w: Vector2 = (p["b"] - p["a"]).normalized()
			var d: Vector2 = h.world - p["a"]
			var l := Vector2(-w.y, w.x)
			if absf(d.dot(l)) < 1.3 and d.dot(w) > -1.0 and d.dot(w) < p["a"].distance_to(p["b"]) + 1.0:
				return l * (1.0 if d.dot(l) > 0.0 else -1.0)
		else:
			var d: Vector2 = h.world - Vector2(p["x"], p["y"])
			if d.length() < float(p["a"]) + 0.5:
				return d.normalized() if d.length() > 0.1 else Vector2(0.8, 0.6)
	return Vector2.ZERO


## What came at him since it was last asked: how many landed, were blocked, dodged; how many of the monsters' acts began.
func _blows() -> String:
	var n := [0, 0, 0]
	var by := {}
	for lb in h.blow_log:
		n[1 if lb.get("blocked", false) else (2 if lb.get("dodged", false) else 0)] += 1
		var k: String = lb["by"].kind if lb["by"] != null and is_instance_valid(lb["by"]) else "?"
		by[k] = int(by.get(k, 0)) + 1
	h.blow_log.clear()
	return "%d landed, %d blocked, %d dodged, by %s; unhurt %s, invuln %.1f" % [n[0], n[1], n[2], by, h.unhurt, h._invuln]


## The paintings: before the pharaoh's, no two heads in three turn together, and his the last; in one hall nobody looks; by the last door
## all look to it.
func _rules_walls() -> void:
	for q in P._paint:
		if q["mode"] == "look" and q["heads"].is_empty():
			continue
		var mid := (float(q["from"]) + float(q["to"])) / 2.0
		if q["mode"] == "door":
			_is(q["heads"].all(func(H): return H["look"] in ["a", "b"]), "%s: all have turned to the door" % q["s"])
			continue
		await _at(Vector2(float(q["at"]) + 3.2, mid) if q["x"] else Vector2(mid, float(q["at"]) + 3.2), 0.1)
		h._turn(Vector2(1, 0) if q["x"] else Vector2(0, 1))
		var was: Array = q["heads"].map(func(H): return H["look"])
		var times := {}
		for t in 130:
			await M.get_tree().process_frame
			for i in was.size():
				if q["heads"][i]["look"] != was[i]:
					was[i] = q["heads"][i]["look"]
					if not times.has(i):
						times[i] = t / 6
		if q["mode"] == "none":
			_is(times.is_empty(), "%s: nobody looks" % q["s"])
			continue
		var most := 0
		for a in times.values():
			most = maxi(most, times.values().count(a))
		_is(times.size() >= mini(3, was.size() - 3) and most <= 2, "%s: %d of %d heads turned, at most %d at once" % [q["s"], times.size(), was.size(), most])
		if q["s"] == "envoys" and not times.is_empty():
			_is(str(q["heads"][times.find_key(times.values().min())]["key"]).begins_with("ape"), "envoys: the baboon is the first")
		for i in was.size():
			if q["heads"][i]["way"] == "last" and times.has(i):
				_is(times[i] == times.values().max(), "%s: the last is the last" % q["s"])


func _walls() -> void:
	h.unhurt = true
	await M._wait(5.5)
	for i in P._paint.size():
		var q: Dictionary = P._paint[i]
		var mid := (float(q["from"]) + float(q["to"])) / 2.0 + 1.0
		await _at(Vector2(float(q["at"]) + 3.4, mid) if q["x"] else Vector2(mid, float(q["at"]) + 3.4), 0.1)
		_kill_near(18.0)
		h._turn(Vector2(0, 1))
		await M._wait(2.4)
		await _snap("wall_%d_%s" % [i, q["s"]])


func _heads_film() -> void:
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	M.loot.msgs.clear()
	var shot := false
	for name in ["pharaoh", "boat"]:
		var q: Dictionary = P._paint.filter(func(p): return p["s"] == name)[0]
		var y: float = float(q["at"]) + 3.0
		var a: float = float(q["to"]) + 7.0
		var b: float = float(q["from"]) + 1.0
		await _at(Vector2(a, y), 0.1)
		_kill_near(26.0)
		await M._wait(5.0 if not shot else 0.6)
		_kill_near(26.0)
		if not shot:
			RenderingServer.frame_post_draw.connect(_frame)
			shot = true
		await _until(2.4, Vector2((float(q["from"]) + float(q["to"])) / 2.0 + 1.0, y), 0.0)
		_push(Vector2.ZERO)
		h._turn(Vector2(0, 1))
		await M._wait(3.6)
		h._turn(Vector2(0, -1))
		await M._wait(1.6)
		await _until(1.8, Vector2(b - 3.0, y), 0.0)
		_push(Vector2.ZERO)
		await M._wait(0.8)
	RenderingServer.frame_post_draw.disconnect(_frame)
	print("PYRAMID told %s" % P.told)
