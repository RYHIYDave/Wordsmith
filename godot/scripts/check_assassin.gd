## CHECKS: THE ASSASSIN'S KIT (heroes/assassin.gd, heroes/assassin_class.gd), `--only=assassin`.
##   His switch ON (`--assassin=1 --cls=assassin`): his class and moves in the game's data with their numbers, his kit, his stand-in
##     body (the Brawler's pictures); on floor 11: ten stabs at one enemy, one dagger then the other; its marks one a stab up to 8 and
##     no further; still there 3.8 s after the last stab, gone by 4.2 s; five marks then the Execute: one blow of 5 x 60%, the enemy
##     struck, its marks gone; the Execute with no marks: nothing, nothing paid; the dash: still through its crouch, then across,
##     each of the three enemies in its way struck once, the one off to the side not, nothing reaching him; words in his moves (TWIN
##     and FIRE in the Stab, FROST in the Execute and the dash); a stab at the Muffled Bell rings it, one at a barrel breaks it.
##   His switch OFF (`--cls=assassin` alone): no Assassin anywhere: not in the classes nor the moves, not on the title's class cards,
##     not in the shop, the hero asked for played as the Warrior, his save the Warrior's, set_class refusing him.
## A line a case (ASSASSIN nn OK or WRONG: ...), then ASSASSIN: N checks, M wrong.
extends RefCounted

const AS := preload("res://scripts/heroes/assassin_class.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var n := 0
var bad: Array = []
var kind := ""
const LIFE := 1e6


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ASSASSIN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float, held: Array = []) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		M.loot.offer = ""
		for m in held:
			_hold(m)


static func _hold(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9


func _clear() -> void:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(_o): return false)


func _one(at: Vector2):
	var m = M._monsters.call_up(kind, at, 900, Vector2.LEFT)
	if m == null:
		return null
	m.xp = 0
	m.max_life = LIFE
	m.life = LIFE
	_hold(m)
	return m


func _open_spot(far: float) -> Vector2:
	var best := Vector2.INF
	for y in range(2, h.map.h - 2):
		for x in range(2, h.map.w - 2):
			var p := Vector2(x + 0.5, y + 0.5)
			var ok := true
			for k in 16:
				var u := Vector2(cos(k * TAU / 16.0), sin(k * TAU / 16.0))
				var d := 0.25
				while d <= far:
					if not h._clear(p.x + u.x * d, p.y + u.y * d) or not h.shot_clear(p.x + u.x * d, p.y + u.y * d):
						ok = false
						break
					d += 0.25
				if not ok:
					break
			if ok and (best == Vector2.INF or p.distance_to(h.world) < best.distance_to(h.world)):
				best = p
	return best


## The hero set at `spot` facing `way`, everything of his kit and the place's monsters cleared, his moves ready.
func _ready_at(K, spot: Vector2, way: Vector2) -> void:
	_clear()
	h.world = spot
	h._place()
	h._turn(way)
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]


## One tap at `at`: the stab it made (true) or not.
func _stab(K, at: Vector2, held: Array) -> bool:
	K.swing_t = 0.0
	K.windup = {}
	K.attack = {}
	var s0: int = K.stabs
	K._use_basic(at)
	var t := 0.0
	while K.stabs == s0 and t < 0.6:
		await _run(0.02, held)
		t += 0.02
	await _run(0.04, held)
	return K.stabs > s0


func run(main, hero, on: bool) -> void:
	M = main
	h = hero
	if on:
		await _on()
	else:
		await _off()
	print("ASSASSIN: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# =====================================================================================================================
# HIS SWITCH OFF

func _off() -> void:
	var D: Dictionary = Words.data()
	_line(not AS.on, "his switch is off (assassin_class.gd on: %s)" % AS.on)
	var skills: Array = AS.SKILLS.keys().filter(func(k): return (D["skills"] as Dictionary).has(k))
	_line(not (D["classes"] as Dictionary).has("assassin") and skills.is_empty(), "not in the game's classes (%s) nor its moves (%s found)" % [(D["classes"] as Dictionary).keys(), skills])
	var clips: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	var K: Dictionary = clips["cards"]
	var on_cards: bool = (K.get("order", []) as Array).has("assassin") or (K.get("classes", {}) as Dictionary).has("assassin")
	_line(not on_cards, "not on the title's class cards (their order: %s)" % [K.get("order", [])])
	var Shop := preload("res://scripts/shop.gd")
	_line(not Shop.FOR_SALE.has("assassin") and not str(Shop.PRODUCTS).contains("assassin"), "not in the shop (for sale: %s)" % [Shop.FOR_SALE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	_line(h.cls == "warrior" and not kit_path.contains("assassin"), "the hero asked for as an Assassin is played as %s (his kit %s)" % [h.cls, kit_path])
	var saved: Dictionary = preload("res://scripts/save.gd").run_of(M)
	_line(str(saved.get("cls", "")) == "warrior" and not JSON.stringify(saved).contains("assassin"), "his save is the %s's, no Assassin in it" % saved.get("cls", "?"))
	M.set_class("assassin", true)
	await _run(0.2)
	_line(h.cls == "warrior", "set_class(\"assassin\") makes him the %s" % h.cls)


# =====================================================================================================================
# HIS SWITCH ON

func _on() -> void:
	var D: Dictionary = Words.data()
	_line(AS.on and (D["classes"] as Dictionary).has("assassin"), "his switch is on, his class in the game's classes: %s" % [D["classes"].get("assassin", {}).get("moves", [])])
	var nums: Array = []
	var same := true
	for k in AS.SKILLS:
		var s: Dictionary = D["skills"].get(k, {})
		for f in ["dmg", "cooldown", "mana", "range", "radius", "windup", "follow"]:
			if s.get(f) != AS.SKILLS[k][f]:
				same = false
		nums.append("%s: dmg %s, cooldown %s, mana %s, range %s, radius %s, wind-up %s, follow %s" % [k, s.get("dmg"), s.get("cooldown"), s.get("mana"), s.get("range"), s.get("radius"), s.get("windup"), s.get("follow")])
	_line(same, "his moves' numbers in the game's data: %s; the kit's own: %s" % ["; ".join(nums), AS.TUNE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	var sheet: String = h.art.sheets[0].resource_path if h.art != null and not h.art.sheets.is_empty() else "(none)"
	_line(h.cls == "assassin" and kit_path.ends_with("heroes/assassin.gd") and sheet.get_file().begins_with("brawler"),
		"he is an %s, his kit %s, his stand-in body the Brawler's pictures (%s)" % [h.cls, kit_path, sheet.get_file()])
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	M.quest1115.clapper = "asked"
	await M.go_to("floor11", "down")
	await _run(1.0)
	var counts := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind):
			counts[m.kind] = int(counts.get(m.kind, 0)) + 1
	for k in counts:
		if kind == "" or counts[k] > counts[kind]:
			kind = k
	_clear()
	var spot := _open_spot(4.5)
	if spot == Vector2.INF:
		_line(false, "no spot with open floor 4.5 tiles all round on floor 11")
		return
	var K = h.kit
	print("ASSASSIN on floor 11 at %s, the enemies called up: %s" % [spot, kind])
	await _stabs(K, spot)
	await _execute(K, spot)
	await _dash(K, spot)
	await _words(K, spot)
	await _at_walls(K)


## TEN STABS: hands in turn, marks to 8 and no further; their fading
func _stabs(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.5)
	if foe == null:
		_line(false, "could not call up the enemy for the stabs (%s)" % kind)
		return
	var held := [foe]
	await _run(0.1, held)
	var hands: Array = []
	var counts: Array = []
	for k in 10:
		var hd: int = K.hand
		var ok: bool = await _stab(K, foe.world, held)
		hands.append(hd if ok else "none")
		counts.append(K.marks_on(foe))
	_line(hands == [0, 1, 0, 1, 0, 1, 0, 1, 0, 1], "ten stabs, one dagger then the other (0 his right, 1 his left): %s" % [hands])
	_line(counts == [1, 2, 3, 4, 5, 6, 7, 8, 8, 8], "the marks on it after each stab, one a stab up to %d and no further: %s; it struck (%.0f of %.0f life left)" % [AS.TUNE["most"], counts, foe.life, LIFE])
	await _run(float(AS.TUNE["last"]) - 0.2, held)
	var still: int = K.marks_on(foe)
	await _run(0.4, held)
	var gone: int = K.marks_on(foe)
	_line(still == AS.TUNE["most"] and gone == 0, "its marks %.1f s after the last stab: %d; %.1f s after: %d (they last %.1f s)" % [float(AS.TUNE["last"]) - 0.2, still, float(AS.TUNE["last"]) + 0.2, gone, AS.TUNE["last"]])


## THE EXECUTE: five marks cashed in for one blow of 5 x 60%; and with no marks, nothing
func _execute(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.5)
	if foe == null:
		_line(false, "could not call up the enemy for the Execute (%s)" % kind)
		return
	var held := [foe]
	await _run(0.1, held)
	# (a stab's damage, to weigh the Execute's against)
	var l0: float = foe.life
	var dealt := 0.0
	for k in 5:
		var before: float = foe.life
		await _stab(K, foe.world, held)
		dealt += before - foe.life
	var per_stab: float = dealt / 5.0
	var marks5: int = K.marks_on(foe)
	K.swing_t = 0.0
	var e0: int = K.executes
	var before_x: float = foe.life
	K._use_skill(1, foe.world)
	await _run(0.3, held)
	var hit: float = before_x - foe.life
	var X: Dictionary = K.last_execute
	var per_mark: float = float(AS.SKILLS["execute"]["dmg"])
	# (the blow carries the marks (the move's own 60% is laid on by hit_monster, as every move's damage is): 5 marks, 5 x 60%)
	_line(K.executes == e0 + 1 and int(X.get("marks", 0)) == marks5 and absf(float(X.get("frac", 0.0)) - marks5 * float(h.loadout.r(1)["count_dmg"])) < 0.001 and hit > 0.0,
		"five stabs (%.1f damage a stab on the average), %d marks; the Execute: one blow of %d marks x %.0f%% = %.0f%% of a hit, %.1f damage (%.1f stabs' worth; %.1f to be expected)" % [per_stab, marks5, int(X.get("marks", 0)), per_mark * 100.0, marks5 * per_mark * 100.0, hit, hit / maxf(0.01, per_stab), marks5 * per_mark])
	_line(K.marks_on(foe) == 0, "after the Execute its marks are gone (%d)" % K.marks_on(foe))
	# (no marks: nothing, nothing paid)
	var cd0: Array = K.cd.duplicate()
	var ch0: Array = K.charges.duplicate()
	var mana0: float = h.mana
	var l1: float = foe.life
	var e1: int = K.executes
	K._use_skill(1, foe.world)
	await _run(0.3, held)
	_line(K.executes == e1 and foe.life == l1 and K.cd == cd0 and K.charges == ch0 and h.mana >= mana0 - 0.001,
		"the Execute with no marks on the one in front: nothing struck (%.0f life before, %.0f after), nothing paid (its wait %s, charges %s)" % [l1, foe.life, K.cd, K.charges])


## THE DASH: still through its crouch, then through three enemies in its way, each struck once, the one to the side not
func _dash(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	var start: Vector2 = spot - way * 3.0
	await _ready_at(K, spot, way)
	h.world = start
	h._place()
	var line: Array = []
	for d in [1.5, 3.0, 4.5]:
		line.append(_one(start + way * d))
	var side = _one(start + way * 3.0 + Vector2(0, 2.5))
	if line.has(null) or side == null:
		_line(false, "could not call up the enemies for the dash (%s)" % kind)
		return
	var held: Array = line + [side]
	await _run(0.1, held)
	var lives: Array = held.map(func(m): return m.life)
	K._use_evasive(start + way * 6.0, way)
	var mv: Dictionary = K.move
	var crouch: float = float(AS.SKILLS["dash"]["crouch"])
	var still := true
	var safe := true
	var t := 0.0
	while not K.move.is_empty() and t < 2.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		for m in held:
			_hold(m)
		h.life = h.max_life
		if t < crouch - 0.04 and h.world.distance_to(start) > 0.01:
			still = false
		if h._invuln <= 0.0:
			safe = false
	var went: float = h.world.distance_to(start)
	_line(still and safe and went > 5.5, "the dash: still through its %.1f s crouch (%s), then %.2f tiles across, nothing reaching him all the way (%s)" % [crouch, still, went, safe])
	var hits: Array = mv.get("hit", [])
	var once := true
	for m in line:
		if hits.count(m) != 1:
			once = false
	var struck: Array = line.map(func(m): return m.life < lives[line.find(m)])
	_line(once and not struck.has(false) and not hits.has(side) and side.life == lives[3],
		"the three in his way at 1.5, 3 and 4.5 tiles each struck once (%s, %s times); the one 2.5 tiles to the side: %s" % [struck, line.map(func(m): return hits.count(m)), "untouched" if side.life == lives[3] else "STRUCK"])


## WORDSMITHING: TWIN and FIRE in the Stab, FROST in the Execute and the dash (main.gd _w_put sets them, as the words page does)
func _words(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.5)
	if foe == null:
		_line(false, "could not call up the enemy for the words (%s)" % kind)
		return
	var held := [foe]
	# (TWIN: two stabs a tap, a mark each)
	M._w_put(h, 0, "front", ["twin"])
	await _run(0.1, held)
	var s0: int = K.stabs
	K.swing_t = 0.0
	K._use_basic(foe.world)
	await _run(0.5, held)
	_line(K.stabs - s0 == 2 and K.marks_on(foe) == 2, "TWIN in front of the Stab: %d stabs from one tap, %d marks" % [K.stabs - s0, K.marks_on(foe)])
	# (FIRE: what a stab strikes burns)
	M._w_put(h, 0, "front", ["fire"])
	foe.burn_t = 0.0
	await _stab(K, foe.world, held)
	_line(foe.burn_t > 0.0, "FIRE in front of the Stab: what it struck burns (%.1f s)" % foe.burn_t)
	# (FROST in front of the Execute: what it strikes is chilled)
	M._w_put(h, 1, "front", ["frost"])
	K.marks.clear()
	foe.chill_t = 0.0
	foe.burn_t = 0.0
	for k in 3:
		await _stab(K, foe.world, held)
	foe.chill_t = 0.0
	K._use_skill(1, foe.world)
	await _run(0.2, held)
	_line(foe.chill_t > 0.0, "FROST in front of the Execute: what it struck is chilled (%.1f s)" % foe.chill_t)
	# (FROST in front of the dash: what it passes is chilled)
	M._w_put(h, 2, "front", ["frost"])
	await _ready_at(K, spot - way * 3.0, way)
	var on_way = _one(spot - way * 1.0)
	if on_way == null:
		_line(false, "could not call up the enemy for the dash's word")
	else:
		on_way.chill_t = 0.0
		K._use_evasive(spot + way * 3.0, way)
		await _run(1.0, [on_way])
		_line(on_way.chill_t > 0.0, "FROST in front of the dash: the one it passed is chilled (%.1f s)" % on_way.chill_t)
	M._w_put(h, 0, "front", [])


## A STAB AT THE MUFFLED BELL rings it; ONE AT A BARREL breaks it (the bell and barrel checks' own ways: check_bell_shots.gd,
## check_barrel_shots.gd)
func _at_walls(K) -> void:
	_clear()
	K.clear()
	var bs = load("res://scripts/check_bell_shots.gd").new()
	bs.M = M
	bs.h = h
	bs.B = M.bells
	if M.bells == null or not M.bells.on():
		_line(false, "floor 11: no Bells")
	else:
		var plan: Dictionary = M.bells.D["plan"]
		var mu := Vector2(plan["muffled"]["x"], plan["muffled"]["y"])
		var from := _beside(mu)
		if from == Vector2.INF:
			_line(false, "no spot beside the Muffled Bell")
		else:
			bs._sleep()
			h.world = from
			h._place()
			h._turn((mu - from).normalized())
			await _stab(K, mu, [])
			await _run(0.3)
			var rang: bool = M.bells.phase == "on"
			_line(rang, "a stab at the Muffled Bell (at %s, walkable %s) from %s: %s" % [mu, h._clear(mu.x, mu.y), from, "it rings" if rang else "NOTHING"])
			bs._sleep()
	var BB = load("res://scripts/check_barrel_shots.gd")
	var bb = BB.new()
	bb.M = M
	bb.h = h
	for p in bb._props():
		if (p["kind"] != "barrel" and p["kind"] != "urn") or int(p.get("state", 1)) != 0:
			continue
		var at := Vector2(p["x"], p["y"])
		var from := _beside(at)
		if from == Vector2.INF:
			continue
		h.world = from
		h._place()
		h._turn((at - from).normalized())
		await _stab(K, at, [])
		await _run(0.3)
		_line(int(p["state"]) != 0, "a stab at the %s at %s from %s: %s" % [p["kind"], at, from, "it breaks" if int(p["state"]) != 0 else "NOTHING"])
		return
	_line(false, "no barrel or urn with room beside it on floor 11")


## A spot 1.3 tiles from `at` he may stand on, in sight of it.
func _beside(at: Vector2) -> Vector2:
	for k in 8:
		var u := Vector2(cos(k * TAU / 8.0), sin(k * TAU / 8.0))
		var p: Vector2 = at + u * 1.3
		if h._clear(p.x, p.y):
			return p
	return Vector2.INF
