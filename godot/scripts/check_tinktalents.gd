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
	var mended: bool = preload("res://scripts/tree_change.gd").mend_save(M, had)
	var free: int = Talents.points(50) - h.talents.size()
	var said: Array = M.slot_note.duplicate()
	var again := {"cls": "tinkerer", "talents": h.talents.duplicate(), "picks": h.picks.duplicate(), "trees": preload("res://scripts/tree_change.gd").marks("tinkerer")}
	M.slot_note = []
	M.restore_talents(again)
	var twice: bool = preload("res://scripts/tree_change.gd").mend_save(M, again)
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
	_throw(D.spot + D.way * 1.0 + side * 2.7)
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
	# (in the gear a test hero of about that level has: in her first gear a small hit is rounded up to 1, and says nothing)
	var Sv := preload("res://scripts/save.gd")
	Sv.restore_run(M, M.trial_run("tinkerer", 5 if lv <= 10 else (8 if lv <= 20 else 10)))
	h = M.hero
	_level(lv)
	print("TINKFLAV gear: weapon %.0f to %.0f, words %s %s" % [h.stats["dmg_min"], h.stats["dmg_max"], h.loadout.wfronts(0), h.loadout.wfronts(1)])
	var only: PackedStringArray = M._arg("of").split(",", false)
	var counts: PackedStringArray = (M._arg("n") if M._arg("n") != "" else "1,8,30").split(",")
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 22.0
	for F in FLAVOURS:
		if not only.is_empty() and not only.has(F[0]):
			continue
		var row: Array = []
		for c in counts:
			seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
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
	var was: Array = ms.map(func(m): return m.life)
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
			if ms[k].life < was[k] - 1e5:
				# (the hall's own trap, a share of the life of what stands on it: not hers, given back)
				ms[k].life = was[k]
			was[k] = ms[k].life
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


# ------------------------------------------------------------------------------------------------------------------------ the film
#   Each piece on its own, played by a thumb on the stick and a thumb that taps, holds and swipes, AUTO aim, her life her own. The talent's
#   name stands at the top in the film only.

const PIECES := {
	"totem": ["TOTEM", ["totem"], ""],
	"march": ["ON THE MARCH", ["onthemarch", "totem"], ""],
	"assembly": ["ASSEMBLY LINE", ["assemblyline"], ""],
	"saddle": ["SADDLE GUNS", ["saddleguns"], ""],
	"crossfire": ["CROSSFIRE", ["crossfire", "contraptions"], "energy"],
	"flames": ["FLAMES", ["contraptions", "totem"], "flames"],
}


class _Name extends Control:
	var says := ""

	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		preload("res://scripts/pixel_font.gd").draw(self, says, size.x / 4.0, 26.0, Color("#7af4ff"), {"align": "center", "scale": 2, "shadow": Color("#0a0a24")})


func _alive() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)


## `count` of the floor's own, plain, awake and coming, `life` each times their own, in a crowd about `at`.
func _horde(at: Vector2, count: int, life := 1.0, wide := 0.62) -> Array:
	var kinds: PackedStringArray = (M._arg("kinds") if M._arg("kinds") != "" else D.kind).split(",")
	var ms: Array = []
	# (no farther than the hall goes)
	while at.distance_to(h.world) > 3.0 and not h._clear(at.x, at.y):
		at = at.move_toward(h.world, 0.5)
	for k in count:
		var p: Vector2 = at + Vector2.from_angle(k * 2.39996) * (wide * sqrt(k + 0.5))
		if not h._clear(p.x, p.y):
			p = at
		var m = M._monsters.call_up(kinds[k % kinds.size()], p, 900 + k / 8, (h.world - at).normalized())
		if m == null:
			continue
		m.max_life *= life
		m.life = m.max_life
		m.seen = true
		m.wake_up()
		ms.append(m)
	print("TINKFILM horde of %d at %s" % [ms.size(), at])
	return ms


## A tap where the aim is, as a thumb makes it.
func _thumb() -> void:
	M._touch._tap = Vector2(430.0, 180.0)


var _hold_left := 0.0
func _hold() -> void:
	M._touch.aim.merge({"active": true, "id": 98, "x": 420.0, "y": 170.0, "sx": 420.0, "sy": 170.0, "held": true}, true)
	_hold_left = 0.45


## Frames till `t` of the piece, `each` asked every frame.
func _till(t: float, each := Callable()) -> void:
	while _film_t < t:
		M._touch.on = true
		if each.is_valid():
			each.call()
		await _frame()
		if _hold_left > 0.0:
			_hold_left -= M.get_process_delta_time()
			if _hold_left <= 0.0:
				M._touch.aim["active"] = false
				M._touch.aim["held"] = false


func _film4() -> void:
	var piece: String = M._arg("piece")
	var P: Array = PIECES[piece]
	var f := int(M._arg("floor")) if M._arg("floor") != "" else 8
	M.set_class("tinkerer", true)
	preload("res://scripts/save.gd").restore_run(M, M.trial_run("tinkerer", f))
	M.loot.level = int(M._arg("lv")) if M._arg("lv") != "" else 20
	M.loot.derive()
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.2)
	M._cards = null
	# (no word in her bag and no point unspent: the screen asks nothing of her)
	M.loot.words = {}
	_take(P[1] + ["lightningrod", "bodyguard", "shrapnel", "growthserum"].slice(0, 4 - (P[1] as Array).size()))
	h.picks = {"contraptions": P[2]} if P[2] != "" else {}
	h.talents_changed()
	h.arm()
	for g in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(g, true)
	var kinds := {}
	for m in M._monsters.list:
		kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
	print("TINKFILM kinds %s" % [kinds])
	await _set_out()
	if M._arg("kinds") == "":
		D.kind = kinds.keys()[0]
	var W: Vector2 = D.way
	var S := Vector2(W.y, -W.x)
	h.world = D.spot
	h._place()
	h._turn(W)
	var T = M._touch
	T.on = true
	T.mode = "auto"
	var lay := CanvasLayer.new()
	lay.layer = 90
	var nm := _Name.new()
	nm.says = P[0]
	nm.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	nm.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lay.add_child(nm)
	M.add_child(lay)
	h.life = h.max_life
	h.mana = h.max_mana
	# (no lessons over the picture)
	M.trial = 1
	await M._wait(2.2)
	h.unhurt = false
	D._clear()
	h.kit.clear()
	print("TINKFILM %s: way %s, spot %s, life %d" % [piece, W, D.spot, h.max_life])
	_mark("START")
	_film_t = 0.0
	match piece:
		"totem":
			await _piece_totem(W, S)
		"march":
			await _piece_march(W, S)
		"assembly":
			await _piece_assembly(W, S)
		"saddle":
			await _piece_saddle(W, S)
		"crossfire":
			await _piece_crossfire(W, S)
		"flames":
			await _piece_flames(W, S)
	_mark("END")
	print("TINKFILM life %d of %d, fell %s, %d left" % [h.life, h.max_life, not h.alive, _alive().size()])


func _piece_totem(W: Vector2, _S: Vector2) -> void:
	h.world = D.spot + W * 4.5
	h._place()
	h._turn(W)
	await _till(0.4)
	# (nobody near yet: three taps, three storeys; then she stands back from it)
	for k in 3:
		_thumb()
		await _till(1.15 + k * 0.85)
	_horde(D.spot + W * 13.0, 30, 1.3, 0.8)
	await _till(4.0, func() -> void: _stick(-W if h.world.distance_to(D.spot) > 0.4 else Vector2.ZERO))
	_stick(Vector2.ZERO)
	await _till(4.4)
	for k in 2:
		await _on_totem(_film_t + 1.2)
		_mark("one more on it")
		await _till(_film_t + 1.3)
	await _till(9.0)


## A tap once the one she is locked on stands by her totem.
func _on_totem(till: float) -> void:
	while _film_t < till:
		var up := _up()
		var m = M._touch.lock
		if not up.is_empty() and m != null and is_instance_valid(m) and m.world.distance_to(Vector2(up[0]["x"], up[0]["y"])) < 2.2:
			break
		await _till(_film_t + 0.03)
	_thumb()


func _near(r: float) -> bool:
	return M._monsters.nearest(h.world, r) != null


func _piece_march(W: Vector2, _S: Vector2) -> void:
	# (set up behind her, then off round the corners, a horde on her heels)
	var path := _long_way(D.spot)
	h.world = D.spot
	h._place()
	_throw(D.spot + (path[8] - D.spot) * 0.8)
	_throw(D.spot + (path[8] - D.spot) * 0.8)
	_throw(D.spot - (path[8] - D.spot).normalized() * 1.2)
	var back: Vector2 = W
	_film_t = 0.0
	await _till(0.7)
	_mark("START")
	_film_t = 0.0
	_horde(D.spot + back * 5.5, 16, 1.3)
	var at := {"k": 0}
	await _till(7.6, func() -> void:
		while at["k"] < path.size() - 1 and h.world.distance_to(path[at["k"]]) < 0.5:
			at["k"] += 1
		_stick(path[at["k"]] - h.world if at["k"] < path.size() - 1 else Vector2.ZERO))
	_stick(Vector2.ZERO)
	await _till(8.2)


func _piece_assembly(W: Vector2, S: Vector2) -> void:
	M._touch.mode = "tap"
	await _till(0.2)
	for k in 5:
		# (an arc of them before her, each thrown where her thumb points)
		await _press(0, D.spot + W.rotated((k - 2) * 0.5) * 3.2)
		await _till(0.2 + (k + 1) * 0.5)
		if k == 1:
			_horde(D.spot + W * 11.0, 26, 1.1, 0.85)
	M._touch.mode = "auto"
	_stick(Vector2.ZERO)
	await _till(5.6, func() -> void: _stick(-W if _near(1.8) else Vector2.ZERO))
	for k in 3:
		_thumb()
		await _till(6.4 + k * 0.8, func() -> void: _stick(-W if _near(1.8) else Vector2.ZERO))
	_stick(Vector2.ZERO)


func _piece_saddle(W: Vector2, _S: Vector2) -> void:
	_horde(D.spot + W * 13.0, 13, 2.2, 1.35)
	await _till(0.2)
	h.kit._plant(1, D.spot + W * 2.2, float(h.loadout.r(1)["count_dmg"]))
	await _till(1.1)
	for k in 2:
		h.kit._throw_contraption(0, h.world, D.spot + W * 2.2, float(h.loadout.r(0)["count_dmg"]))
		await _till(1.7 + k * 0.6)
	await _till(3.8)
	# (his rocket jump, into the thick of them, his guns along)
	h.kit.charges[1] = 1
	_hold()
	_mark("the jump")
	await _till(5.7)
	for k in 3:
		_thumb()
		await _till(6.4 + k * 0.7)
	await _till(8.6)


func _piece_crossfire(W: Vector2, S: Vector2) -> void:
	_horde(D.spot + W * 8.0, 3, 9.0, 1.4)
	await _till(0.4)
	for k in 3:
		_stick(S * (1.0 if k == 0 else -1.0))
		_thumb()
		await _till(1.4 + k * 0.95)
	_stick(Vector2.ZERO)
	await _till(8.4, func() -> void: _stick(-W if _near(2.2) else Vector2.ZERO))
	_stick(Vector2.ZERO)


func _piece_flames(W: Vector2, S: Vector2) -> void:
	# (a totem of three that breathes, she well back from it)
	await _piece_totem(W, S)
