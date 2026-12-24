## THE HORDE'S CHECKS (horde.gd): `--only=hordes --hordes=1 --shots=<dir>`, WS_HORDES="moves words still" which of them, WS_CLS the heroes
## (all six), WS_FLOORS the floors ("2 9"). A line each, HORDES; the last, HORDES DONE, says how many were wrong.
##   moves: each hero's tap, hold and swipe at a dozen of the rabble round him: how many fell, how many of his blows left one standing.
##   words: every word and every meld, in front of and behind his tap and his hold: that they fall to it, and to what it leaves.
##   still: he stands and does nothing in the thick of the floor's biggest crowd: how long he lives.
extends RefCounted

const SaveT := preload("res://scripts/save.gd")
const NF := preload("res://scripts/new_floor.gd")
const Words := preload("res://scripts/words.gd")
const CLS := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]

var M
var h
var wrong := 0


func _env(k: String, d: String) -> String:
	return OS.get_environment(k) if OS.has_environment(k) else d


func ready_hero(cls: String, f: int) -> void:
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, f)
	r["front"] = [["fire"], [], []] if f <= 5 else [["fire"], ["power"], []]
	r["asked"] = true
	SaveT.restore_run(M, r)
	M.loot.taught = true
	h.walked = 1000.0
	if M._touch != null:
		M._touch.on = false


func place(f: int) -> void:
	M._build("floor%d" % f, "start")
	M._arrived()
	await M._wait(0.3)
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


## The floor's packs put away, he in an open place, nothing else going on.
func clearing(f: int) -> void:
	await place(f)
	var mgr = M._monsters
	for m in mgr.list.duplicate():
		if not m.boss:
			mgr.take_off(m)
	var best = null
	for c in mgr.horde.crowds:
		c["state"] = "done"
		if best == null or mgr.horde._open(c["at"]) > mgr.horde._open(best["at"]):
			best = c
	h.world = best["at"]
	h._place()
	mgr.horde._figure(best["kind"])
	await M._wait(0.6)


func ring(n: int, lo := 1.0, hi := 2.4) -> Array:
	var out: Array = []
	var H = M._monsters.horde
	var k := 0
	while out.size() < n and k < 900:
		k += 1
		var p: Vector2 = h.world + Vector2.from_angle(k * 2.39996) * lerpf(lo, hi, randf())
		if M._monsters.clear(p.x, p.y, 0.25):
			out.append(H.one(H.FOLK[int(M.map.depth)], p, {}))
	return out


func wipe() -> void:
	for m in M._monsters.list.duplicate():
		if m.rabble:
			M._monsters.take_off(m)
	M._monsters.horde._fell.clear()
	M._monsters.horde._resting.clear()


## What works without his hand on it: the ground a move left burning, a trap's spikes, and what he has called to his side.
func left(cls: String, f: int) -> void:
	await clearing(f)
	h.unhurt = true
	var L = h.loadout
	for i in 2:
		L.front[i] = [null, null, null]
		L.behind[i] = ["fire", null, null]
	L.refresh()
	# (one to strike at, so that the move lands and leaves its ground; then others set down on it, he doing nothing)
	# (a move may still be on its wait, its ground gone out before it is looked for: till there is some, five times at the most)
	var there: Array = []
	for k in 5:
		var first := ring(3, 0.9, 1.4)
		await press(k % 2 if cls != "tinkerer" else 0, 1.5, first, 1)
		wipe()
		there = h.wakes.list.duplicate()
		if not there.is_empty():
			break
		await M._wait(1.0)
	var on: Array = []
	for z in there:
		for k in 3:
			var p := Vector2(float(z["x"]), float(z["y"])) + Vector2.from_angle(k * 2.1) * 0.3
			if M._monsters.clear(p.x, p.y, 0.2):
				on.append(M._monsters.horde.one(M._monsters.horde.FOLK[f], p, {}))
	await M._wait(2.0)
	# (harmed, not always down: a young hero's bites are small, and they walk off it)
	var burnt := on.filter(func(m): return not is_instance_valid(m) or m.dead or m.life < m.max_life).size()
	wipe()
	var sp := ring(4)
	for m in sp:
		m.hurt(1.0)
	var spiked := sp.filter(func(m): return not is_instance_valid(m) or m.dead).size()
	wipe()
	var called := -1
	if cls == "tinkerer":
		h.auto_whirl = true
		await M._wait(1.0)
		h.auto_whirl = false
		var g := ring(8, 2.0, 4.0)
		await M._wait(8.0)
		called = g.filter(func(m): return not is_instance_valid(m) or m.dead).size()
		wipe()
	print("HORDES left  %-8s floor %d: %d of %d harmed or down on the ground he had left burning (%d patches), %d of 4 on spikes%s" % [cls, f, burnt, on.size(), there.size(), spiked, ", %d of 8 to his Golem in 8 s, he doing nothing" % called if called >= 0 else ""])
	if burnt == 0 or spiked < 4 or called == 0:
		wrong += 1
		print("HORDES WRONG: what %s leaves does not reach them" % cls)


## His move `i` pressed for `secs` at the nearest of them, or till `enough` are down.
func press(i: int, secs: float, them: Array, enough := 9999) -> int:
	var t := 0.0
	var again := 0.0
	while t < secs:
		var near = null
		for m in them:
			if is_instance_valid(m) and not m.dead and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
				near = m
		if near == null or them.filter(func(m): return not is_instance_valid(m) or m.dead).size() >= enough:
			break
		h.life = h.max_life
		var way: Vector2 = near.world - h.world
		if way.length() > 0.05 and i != 2:
			h._turn(way.normalized())
		match i:
			0: h.auto_attack = true
			1: h.auto_whirl = true
			2:
				if again <= 0.0:
					# (the Warrior's and the Mage's strike where they come down, the others' what they pass or leave)
					h.auto_lunge = h.world + (way.normalized() if way.length() > 0.05 else h.face) * (1.3 if h.cls in ["warrior", "mage"] else 3.0)
					again = 0.5
		again -= 1.0 / 30.0
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_whirl = false
	h.auto_attack = false
	return them.filter(func(m): return not is_instance_valid(m) or m.dead).size()


## WHERE THEY COME FROM AND HOW THEY STAND, floor by floor, to be looked at: he is set down in the middle of a crowd's place, unhurt, and does
## nothing; a picture as the first come and one as they stand round him. WS_CROWD the crowd (1), WS_SHAPE a shape for it, WS_KEEP=1 the packs left.
func look(f: int, dir: String) -> void:
	await place(f)
	h.unhurt = true
	var mgr = M._monsters
	var H = mgr.horde
	print("HORDES look floor %d: %s" % [f, " | ".join(H.lines())])
	if H.crowds.is_empty():
		wrong += 1
		print("HORDES WRONG: floor %d has no crowd" % f)
		return
	var c: Dictionary = H.crowds[mini(int(_env("WS_CROWD", "1")), H.crowds.size() - 1)]
	for o in H.crowds:
		o["state"] = "wait" if is_same(o, c) else "done"
	if _env("WS_SHAPE", "") != "":
		c["shape"] = _env("WS_SHAPE", "")
	if _env("WS_KEEP", "") == "":
		for m in mgr.list.duplicate():
			if is_instance_valid(m) and not m.boss and m.world.distance_to(c["at"]) < 18.0:
				mgr.take_off(m)
	H._figure(c["kind"])
	h.world = c["at"]
	h._place()
	var at: Array = _env("WS_AT", "1.9 9").split(" ")
	var t := 0.0
	for k in at.size():
		while t < float(at[k]):
			await M.get_tree().process_frame
			t += 1.0 / 30.0
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_jpg("%s/look_%02d_%d.jpg" % [dir, f, k], 0.9)
	# (how near any two of them stand, and how many right at him)
	var near := 99.0
	var tight := 0
	var by: Array = mgr.list.filter(func(m): return is_instance_valid(m) and m.rabble and not m.dead and m.state != "rise")
	for i in by.size():
		var mine := 99.0
		for j in by.size():
			if i != j:
				mine = minf(mine, by[i].world.distance_to(by[j].world))
		near = minf(near, mine)
		if mine < 0.4:
			tight += 1
	var at_him: int = by.filter(func(m): return m.world.distance_to(h.world) < 1.9).size()
	print("HORDES look floor %d: %s, %d stand, %d of them within 1.9 of him, the nearest two %.2f apart, %d nearer than 0.4 to another; came %s" % [f, c["shape"], by.size(), at_him, near, tight, H.seen["from"]])


## THE DEAD ARE NOT TO BE TAKEN FOR THE LIVING (horde.gd leave): twenty come and stand, fifteen fall at one blow (thrown from him), five live on;
## pictured as they fall, as they lie, and after. How many pieces lie, how many of one at the most, how long the last lies.
func dead(f: int, dir: String) -> void:
	await clearing(f)
	h.unhurt = true
	var H = M._monsters.horde
	var them: Array = []
	for k in 20:
		var at: Vector2 = h.world + Vector2.from_angle(k * 2.39996) * (1.5 + 0.14 * k)
		if M._monsters.clear(at.x, at.y, 0.25):
			var m = H.one(FOLK_OF(H), at, {})
			if m != null:
				them.append(m)
	await M._wait(0.8)
	var n := 0
	for k in them.size():
		if k % 4 != 3 and is_instance_valid(them[k]) and not them[k].dead:
			them[k].struck_t = 0.0
			them[k].hurt(9999.0)
			n += 1
	var most := 0
	var last := 0.0
	var t := 0.0
	var shots := [0.2, 1.1, 2.9]
	while t < 4.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		most = maxi(most, H._bits.size())
		if not H._bits.is_empty():
			last = t
		if not shots.is_empty() and t >= shots[0]:
			if DisplayServer.get_name() != "headless":
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_jpg("%s/dead_%02d_%d.jpg" % [dir, f, 3 - shots.size()], 0.93)
			shots.pop_front()
	var ok: bool = n >= 6 and most >= 1 and most <= mini(n * 3, int(H.LEFT["many"])) and last < 3.4
	wrong += 0 if ok else 1
	print("HORDES dead floor %d: %d fell, %d pieces lay at the most, the last gone %.1f s after the blow; cut in %s ms: %s" % [f, n, most, last, H.seen.get("cut_ms", 0), "OK" if ok else "WRONG"])


func FOLK_OF(H) -> String:
	return str(H.FOLK[H.depth])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	seed(int(_env("WS_SEED", "11")))
	if _env("WS_HORDES", "") == "look":
		for fs in _env("WS_FLOORS", "2").split(" ", false):
			ready_hero(_env("WS_CLS", "warrior"), int(fs))
			await look(int(fs), dir)
		print("HORDES DONE: %d wrong" % wrong)
		return
	var which := _env("WS_HORDES", "moves words still")
	for cls in _env("WS_CLS", " ".join(CLS)).split(" ", false):
		for fs in _env("WS_FLOORS", "2 9").split(" ", false):
			var f := int(fs)
			ready_hero(cls, f)
			if which.contains("moves") or which.contains("swipe"):
				await clearing(f)
				h.unhurt = true
				for i in ([2] if which.contains("swipe") else [0, 1, 2]):
					var H = M._monsters.horde
					H.seen["held"] = 0
					H.seen["best"] = 0
					var them := ring(14)
					if i == 2 and cls == "brawler":
						# (his swipe strikes with a globe lit: two punches first, at one that stands further off)
						await press(0, 0.7, them)
					var n: int = await press(i, 3.0, them)
					await M._wait(0.4)
					print("HORDES moves %-8s floor %d %-5s %2d of %d fell in 3 s, at most %d in one frame, %d blows left one standing (their life %d, his blow %s)" % [cls, f, ["tap", "hold", "swipe"][i], n, them.size(), H.seen["best"], H.seen["held"], them[0].max_life if is_instance_valid(them[0]) else 0, h.hit_span(i)])
					if n < (1 if cls == "tinkerer" and i == 1 else 3):
						wrong += 1
						print("HORDES WRONG: %s's %s hardly reaches them" % [cls, ["tap", "hold"][i]])
					wipe()
					await M._wait(0.3)
			if which.contains("kept"):
				await kept(f)
			if which.contains("dead"):
				await dead(f, dir)
			if which.contains("left"):
				await left(cls, f)
			if which.contains("words") and f == int(_env("WS_WORDS_FLOOR", "9")):
				await words(cls, f)
			if which.contains("still"):
				await still(cls, f)
	print("HORDES DONE: %d wrong" % wrong)


## A CROWD HALF BEATEN IS NOT PAID TWICE: some of a crowd put down, the floor kept as the app closing keeps it (floor_keep.gd), laid again and
## put back: what stands to come is what was left, and in the end no more are paid for than the crowd ever had. And a rift that is open: none
## begins, and one under way sends no more and strikes nobody.
func kept(f: int) -> void:
	# (the floor built just before by another check here is no visit of his: else this one is laid otherwise than the one it is held against)
	NF.last.clear()
	await place(f)
	var at := 1
	h.unhurt = true
	var Keep = load("res://scripts/floor_keep.gd")
	var H = M._monsters.horde
	H.crowds[0]["state"] = "done"
	var c: Dictionary = H.crowds[at]
	var all: int = c["size"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and m.world.distance_to(c["at"]) < 14.0:
			M._monsters.take_off(m)
	h.world = c["at"]
	h._place()
	var t := 0.0
	while t < 30.0 and int(c["fell"]) < all / 3:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		h.life = h.max_life
		h.auto_attack = true
		var by = M._monsters.nearest(h.world, 4.0)
		if by != null:
			h._turn((by.world - h.world).normalized())
	var down: int = c["fell"]
	var k: Dictionary = Keep.of(M)
	var told: Array = k.get("hordes", H.done())
	# (as it is written and read: through JSON)
	told = JSON.parse_string(JSON.stringify(told))
	M.visit_next = M.visit_seed
	NF.last.clear()
	M._build("floor%d" % f, "start")
	M._arrived()
	var H2 = M._monsters.horde
	var same: bool = str(H2.crowds[at]["shape"]) == str(c["shape"]) and int(H2.crowds[at]["size"]) == all and H2.crowds[at]["at"] == c["at"]
	H2.put_down(told)
	var c2: Dictionary = H2.crowds[at]
	h.unhurt = true
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and m.world.distance_to(c2["at"]) < 14.0:
			M._monsters.take_off(m)
	h.world = c2["at"]
	h._place()
	var born0: int = H2.seen["born"]
	await M._wait(0.3)
	if c2["state"] == "wait":
		H2._begin(c2, h)
	var coming: int = c2["births"].filter(func(b): return not b.get("shoots", false)).size() + int(H2.seen["born"]) - born0
	var ok: bool = down > 0 and int(c2["fell"]) >= down and coming <= int(c2["size"]) - down and same
	print("HORDES kept floor %d: %d of %d down as the app closed (%s); come back: %d counted down, %d still to come of %d: %s" % [f, down, all, told, c2["fell"], coming, c2["size"], "OK" if ok else "WRONG"])
	if not ok:
		wrong += 1
	# --- a rift
	var stand := Node2D.new()
	stand.set_script(_rift_like())
	M.add_child(stand)
	var was = M.rift
	await M._wait(4.0)
	M.rift = stand
	await M._wait(1.5)
	var b0: int = H2.seen["born"]
	var s0: int = H2.seen["blows"]
	await M._wait(4.0)
	var held: bool = H2.holds and int(H2.seen["born"]) == b0 and int(H2.seen["blows"]) - s0 == 0
	var far := 99.0
	for m in M._monsters.list:
		if is_instance_valid(m) and m.rabble and not m.dead:
			far = minf(far, m.world.distance_to(h.world))
	M.rift = was
	stand.queue_free()
	await M._wait(3.0)
	var on: bool = int(H2.seen["born"]) > b0 or int(H2.seen["blows"]) > s0 or c2["state"] == "done"
	print("HORDES rift floor %d: open 5 s: %s, the nearest of them %.1f tiles off; shut: it goes on %s: %s" % [f, "none came and none struck" if held else "THEY CAME ON", far, on, "OK" if held and on else "WRONG"])
	if not (held and on):
		wrong += 1


func _rift_like() -> GDScript:
	var g := GDScript.new()
	g.source_code = "extends Node2D\nvar phase := \"open\"\n"
	g.reload()
	return g


func words(cls: String, f: int) -> void:
	await clearing(f)
	h.unhurt = true
	var all: Array = []
	all.append_array(Words.data()["ids"])
	for k in Words.data()["words"]:
		if not all.has(k):
			all.append(k)
	for k in JSON.parse_string(FileAccess.get_file_as_string("res://assets/words/melds52.json"))["order"]:
		if not all.has(k):
			all.append(k)
	for k in JSON.parse_string(FileAccess.get_file_as_string("res://assets/words/class_melds.json"))["order"]:
		if not all.has(k):
			all.append(k)
	# (WS_PART=2/3: the second third of them, so that several runs share them)
	var part := _env("WS_PART", "1/1").split("/")
	all = range(all.size()).filter(func(k): return k % int(part[1]) == int(part[0]) - 1).map(func(k): return all[k])
	var none: Array = []
	var tried := 0
	var L = h.loadout
	for w in all:
		for side in ["front", "behind"]:
			for i in 2:
				L.front[i] = [null, null, null]
				L.behind[i] = [null, null, null]
				(L.front if side == "front" else L.behind)[i] = [w, null, null]
				L.refresh()
				if L.r(i).is_empty():
					continue
				tried += 1
				var them := ring(6)
				var n: int = await press(i, 1.0, them, 1)
				if n == 0:
					# (a move with a wait of its own: once more)
					n = await press(i, 3.0, them, 1)
				if n == 0:
					none.append("%s %s %s" % [w, side, ["tap", "hold"][i]])
				wipe()
				L.front[i] = [null, null, null]
				L.behind[i] = [null, null, null]
				L.refresh()
	print("HORDES words %-8s floor %d: %d words and melds, %d ways tried; none fell to: %s" % [cls, f, all.size(), tried, none])
	wrong += none.size()


func still(cls: String, f: int) -> void:
	await clearing(f)
	h.unhurt = false
	var H = M._monsters.horde
	var size := 0
	for c in H.crowds:
		size = maxi(size, int(c["size"]))
	ring(size, 2.0, 5.5)
	var t := 0.0
	while t < 32.0 and h.alive:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	print("HORDES still %-8s floor %d: in a crowd of %d he stands %.1f s (%d blows begun; life %d, barrier %d)" % [cls, f, size, t, H.seen["blows"], h.max_life, h.max_barrier])
	if t < 10.0:
		wrong += 1
		print("HORDES WRONG: %s falls in under ten seconds" % cls)
	if not h.alive:
		h.revive(4.0)
		h.life = h.max_life
	await M._wait(0.3)
	wipe()
