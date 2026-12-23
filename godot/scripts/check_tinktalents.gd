## THE TINKERER'S NEW TALENTS, CHECKED, WEIGHED AND FILMED (heroes/tinkerer_rigs.gd; the switch: heroes/tinkerer_turrets.gd). What the rest
## of her turrets' check has (check_tinkturrets.gd) is used here.
##   --only=tinktalents --tinkturrets=1            each new talent at its work, and a save with ten points read back. OK or WRONG a line.
##   --only=tinkflav --tinkturrets=1 [--lv=20] [--of=totem,crossfire] [--n=1,8,30]   THE WEIGHING: her tap held and her hold as often as
##     it is ready, into so many held in a crowd: all their damage a second, with each talent alone, against none.
##   --only=tinkfilm4 --tinkturrets=1 --piece=totem --floor=8 --phone=1266x585 --touch=1   one piece of the film.
##   --only=tinkselect --tinkturrets=1 --phone=1266x585 --touch=1    the class cards, her left standing and chosen.
extends "res://scripts/check_tinkturrets.gd"


func _which() -> void:
	match M._arg("only"):
		"tinkflav":
			await _weigh()
		"tinkfilm4":
			await _film4()
		"tinkselect":
			await _select()
		_:
			await _talents()


func _throw(at: Vector2) -> void:
	h.kit._throw_contraption(0, h.world, at, 1.0, true)


func _talents() -> void:
	await _set_out()
	M._touch.set_process(false)
	_level(50)
	var K = h.kit
	var R = K.rigs
	var o: Vector2 = D.spot + D.way * 3.5
	var side := Vector2(D.way.y, -D.way.x)
	# --- a save with ten points, the five that went among them
	var had := {"cls": "tinkerer", "talents": ["bombsaway", "fortune", "cointoss", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "smokescreen"], "picks": {"contraptions": "bombs"}}
	M.slot_note = []
	M.restore_talents(had)
	var mended: bool = TK.mend_save(M, had)
	var free: int = Talents.points(50) - h.talents.size()
	var said: Array = M.slot_note.duplicate()
	var again := {"cls": "tinkerer", "talents": h.talents.duplicate(), "picks": h.picks.duplicate()}
	M.slot_note = []
	M.restore_talents(again)
	var twice: bool = TK.mend_save(M, again)
	_line(mended and not twice and M.slot_note.is_empty() and h.talents.size() + free == 10 and free >= 5 and not h.talents.any(func(q): return TK.NODES.has(q)), "a save of ten points: %s kept, %d back, told %s; its next loading: nothing told" % [h.talents, free, said])
	var way: Array = ["bombsaway", "assemblyline", "totem", "clustervials", "contraptions"]
	_line(Talents.clean("tinkerer", 50, way) == way, "%s can be bought one after the other" % [way])
	# --- Totem
	_take(["totem"])
	var held: Array = await _field(o)
	for k in 3:
		_throw(o + side * (0.4 * k))
		await _wait(0.3, held)
	await _wait(0.6, held)
	var tall: int = R.tower(_up()[0]).size()
	var b0: int = K.blown
	_throw(o)
	await _wait(0.6, held)
	_line(tall == 3 and _up().size() == 3 and R.tower(_up()[0]).size() == 3 and K.blown == b0 + 1 and int(R.told["drop"]) >= 1 and _up().map(func(q): return int(q["lvl"])) == [0, 1, 2], "Totem: three thrown together, %d high; the fourth, the lowest blown up (%d), the rest down a storey, %d high again" % [tall, K.blown - b0, R.tower(_up()[0]).size()])
	held = await _field(o)
	_throw(o)
	_throw(o + side * 2.2)
	await _wait(0.5, held)
	_line(R.tower(_up()[0]).size() == 1, "two thrown 2.2 tiles apart stand apart")
	# --- Assembly Line
	_take(["assemblyline"])
	held = await _field(o)
	for k in 5:
		_throw(o + side * (k - 2) * 1.1)
		await _wait(0.2, held)
	var five: int = _up().size()
	b0 = K.blown
	_throw(o - D.way * 1.2)
	await _wait(0.5, held)
	_line(five == 5 and _up().size() == 5 and K.blown == b0 + 1, "Assembly Line: %d stand; the sixth blows up the oldest" % five)
	_take(["assemblyline", "totem"])
	held = await _field(o)
	for k in 3:
		_throw(o)
		await _wait(0.2, held)
	_throw(o + side * 2.5)
	await _wait(0.2, held)
	b0 = K.blown
	_throw(o)
	await _wait(0.5, held)
	_line(_up().size() == 4 and K.blown == b0 + 1 and R.tower(_up()[0]).size() == 3, "with both: a totem of three and one beside it; the fourth on the totem blows up its lowest (%d stand)" % _up().size())
	# --- Saddle Guns
	_take(["saddleguns"])
	held = await _field(o)
	K._plant(1, o - side * 2.0, 1.0)
	await _wait(1.0, held)
	for k in 3:
		_throw(o - side * 2.0)
		await _wait(0.3, held)
	await _wait(0.5, held)
	var g: Dictionary = K.golems[0]
	var up2: int = _up().filter(func(q): return q.has("ride")).size()
	K._plant(1, o + side * 2.5, 1.0)
	for k in 90:
		await _wait(0.034, held)
		if g["act"] == "stand" and Vector2(g["x"], g["y"]).distance_to(o + side * 2.5) < 1.5:
			break
	var along: bool = _up().filter(func(q): return q.has("ride")).all(func(q): return Vector2(q["x"], q["y"]).distance_to(Vector2(g["x"], g["y"])) < 0.05)
	held[0][1] = Vector2(g["x"], g["y"]) - side * 1.0
	await _wait(0.1, held)
	var s0: int = R.told["shake"]
	_throw(o - side * 3.0)
	await _wait(0.1, held)
	_line(up2 == 2 and along and int(R.told["shake"]) == s0 + 1 and K._up().size() == 1 and K._up()[0]["act"] != "down", "Saddle Guns: three thrown on him, %d ride; his rocket jump takes them along (%s); one blows up on him: he shakes himself and stands" % [up2, along])
	# --- On the March
	_take(["onthemarch", "totem"])
	D._clear()
	h.kit.clear()
	await _wait(0.1)
	_throw(D.spot + D.way * 1.0)
	_throw(D.spot + D.way * 1.0)
	_throw(D.spot + D.way * 1.0 + side * 2.0)
	await _wait(1.0)
	var path: PackedVector2Array = _long_way(D.spot)
	var worst := 0.0
	var bad_at := 0
	var steps := 0
	for p in path:
		h.world = p
		h._place()
		await M.get_tree().process_frame
		for c in _up():
			steps += 1
			if not K._stands(Vector2(c["x"], c["y"])) and not h.map.fits(c["x"], c["y"], 0.25, true):
				bad_at += 1
		worst = maxf(worst, Vector2(_up()[0]["x"], _up()[0]["y"]).distance_to(h.world))
	await _wait(3.0)
	var gaps: Array = _up().map(func(c): return snappedf(Vector2(c["x"], c["y"]).distance_to(h.world), 0.1))
	_line(path.size() > 60 and not gaps.is_empty() and gaps.all(func(q): return q <= 4.1) and bad_at == 0 and R.tower(_up()[0]).size() == 2 and _up().all(func(q): return is_equal_approx(q["x"], R.tower(q)[0]["x"])), "On the March: she runs %.0f tiles round the floor's corners, they come (now %s tiles from her, %.1f at the most; %d hops), a totem of two among them, %d of %d steps off the floor" % [path.size() * 4.6 / 30.0, gaps, worst, R.told["hop"], bad_at, steps])
	# --- Crossfire: one more, one alone
	_take(["crossfire"])
	held = await _field(o)
	_throw(o - D.way * 1.5)
	await _wait(1.6, held)
	var k1: float = R.cross_k(held[0][0])
	_throw(o + side * 1.5)
	await _wait(1.6, held)
	var k2: float = R.cross_k(held[0][0])
	_throw(o - side * 1.5)
	await _wait(1.6, held)
	_line(k1 == 1.0 and k2 > 1.0 and R.cross_k(held[0][0]) > k2, "Crossfire: one turret x%.2f, two x%.2f, three x%.2f" % [k1, k2, R.cross_k(held[0][0])])
	# --- the pick, and what her tree does with flames
	_take(["contraptions"])
	h.picks = {}
	var am: Array = [K.ammo()]
	for q in ["flames", "bombs"]:
		h.picks["contraptions"] = q
		am.append(K.ammo())
	_line(am == ["energy", "flames", "bombs"], "Energy Turrets' pick: %s" % [am])
	h.picks["contraptions"] = "flames"
	_take(["contraptions", "tar", "madmixture", "clustervials", "thebigone"])
	held = await _field(o, 4)
	_throw(o - D.way * 1.5)
	h.fx.seen = {}
	await _wait(3.0, held)
	var m = held[0][0]
	_line(not K.tars.is_empty() and held.any(func(q): return q[0].chill_t > 0.0 or q[0].poison_t > 0.0) and held.any(func(q): return q[0].burn_t > 0.0) and int(h.fx.seen.get("contraptionBolt", 0)) > 0, "Flames with Tar, Mad Mixture and Cluster Bombs: tar under them, chilled or poisoned, burning, and it leaps on (%d)" % int(h.fx.seen.get("contraptionBolt", 0)))
	h.picks = {}
	print("TINKTALENTS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])


## A run of hers from `at` to the farthest spot she can walk to, a step a frame.
func _long_way(at: Vector2) -> PackedVector2Array:
	var T = M._touch
	var best := PackedVector2Array()
	var far := 0.0
	for a in 24:
		for r in [12.0, 18.0, 24.0]:
			var p: Vector2 = at + Vector2.from_angle(a / 24.0 * TAU) * r
			if not h._clear(p.x, p.y):
				continue
			h.world = at
			var q: PackedVector2Array = T._path_to(p)
			var long := 0.0
			for k in range(1, q.size()):
				long += q[k].distance_to(q[k - 1])
			if long > far:
				far = long
				best = q
	var out := PackedVector2Array()
	var p := at
	for q in best:
		while p.distance_to(q) > 0.16:
			p = p.move_toward(q, h.SPEED / 30.0)
			out.append(p)
	return out


# ------------------------------------------------------------------------------------------------------------- one against another

const FLAVOURS := [["none", []], ["totem", ["totem"]], ["assemblyline", ["assemblyline"]], ["crossfire", ["crossfire"]], ["saddleguns", ["saddleguns"]], ["onthemarch", ["onthemarch"]],
	["bolts", ["contraptions"], "energy"], ["flames", ["contraptions"], "flames"], ["bombs", ["contraptions"], "bombs"]]


## The `k`th of a crowd of `of` about `at`: a sunflower's seeds, half a tile apart.
func _seed_at(at: Vector2, k: int, of: int) -> Vector2:
	return at if of == 1 else at + Vector2.from_angle(k * 2.39996) * (0.42 * sqrt(k + 0.5))


func _weigh() -> void:
	await _set_out()
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 20
	_level(lv)
	var only: PackedStringArray = M._arg("of").split(",", false)
	var counts: PackedStringArray = (M._arg("n") if M._arg("n") != "" else "1,8,30").split(",")
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 16.0
	for F in FLAVOURS:
		if not only.is_empty() and not only.has(F[0]):
			continue
		var row: Array = []
		for c in counts:
			seed(7)
			_take(F[1])
			h.picks = {"contraptions": F[2]} if F.size() > 2 else {}
			_level(lv)
			row.append(snappedf(await _crowd_dps(int(c), secs), 0.1))
		print("TINKFLAV level %d %s: %s = %s" % [lv, F[0], ",".join(counts), row])


func _crowd_dps(count: int, secs: float) -> float:
	D._clear()
	h.kit.clear()
	await M._wait(0.6)
	D._clear()
	await M.get_tree().process_frame
	var at: Vector2 = D.spot + D.way * 4.0
	var ms: Array = []
	var spots: Array = []
	for k in count:
		var p := _seed_at(at, k, count)
		var m = D._one(p)
		m.max_life = 1e9
		m.life = 1e9
		m.seen = true
		ms.append(m)
		spots.append(p)
	h.world = D.spot
	h._place()
	h._turn(D.way)
	var t := 0.0
	var from := -1.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		h.auto_attack = true
		_hold_as_played()
		h.world = D.spot
		for k in count:
			ms[k].world = spots[k]
			D._hold(ms[k])
		if from < 0.0 and t >= 4.0:
			from = _left(ms)
	h.auto_attack = false
	return (from - _left(ms)) / (secs - 4.0)


# ------------------------------------------------------------------------------------------------------------------- the class cards

func _select() -> void:
	var cc = M.cards_up(M.place)
	cc.pointer = Vector2(2, 2)
	for k in 20:
		await M._wait(0.4)
		if M._arg("steps") != "":
			await M._snap("%s/select_%02d.png" % [dir, k])
	await M._snap("%s/select_standing.png" % dir)
	cc.chosen = "tinkerer"
	await M._wait(0.8)
	await M._snap("%s/select_chosen.png" % dir)


func _film4() -> void:
	pass
