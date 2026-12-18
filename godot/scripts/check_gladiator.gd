## CHECKS: THE GLADIATOR'S BASE KIT (heroes/gladiator.gd, heroes/gladiator_class.gd), `--only=gladiator`.
##   His switch ON (`--gladiator=1 --cls=gladiator`): his class and moves with their numbers, his kit, his stand-in body (the
##     Warrior's pictures); on floor 11: the thrust strikes what is straight before him, not what is to the side; each hit wins 1 of
##     the crowd's favour, a hit just after a sidestep 3; not full, the hold does nothing and costs nothing; full, the finisher strikes
##     all within 2 tiles, not further, and spends the favour; the sidestep; words (FIRE in the thrust, FROST in the finisher); the
##     finisher beside the Muffled Bell rings it, a thrust at a barrel breaks it.
##   His switch OFF (`--cls=gladiator` alone): no Gladiator anywhere (classes, moves, the title's cards, the shop, a save).
## A line a case (GLADIATOR nn OK or WRONG: ...), then GLADIATOR: N checks, M wrong.
extends RefCounted

const GL := preload("res://scripts/heroes/gladiator_class.gd")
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
	print("GLADIATOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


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


func run(main, hero, on: bool) -> void:
	M = main
	h = hero
	if on:
		await _on()
	else:
		await _off()
	print("GLADIATOR: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# =====================================================================================================================
# HIS SWITCH OFF

func _off() -> void:
	var D: Dictionary = Words.data()
	_line(not GL.on, "his switch is off (gladiator_class.gd on: %s)" % GL.on)
	var skills: Array = GL.SKILLS.keys().filter(func(k): return (D["skills"] as Dictionary).has(k))
	_line(not (D["classes"] as Dictionary).has("gladiator") and skills.is_empty(), "not in the game's classes (%s) nor its moves (%s found)" % [(D["classes"] as Dictionary).keys(), skills])
	var clips: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	var K: Dictionary = clips["cards"]
	var on_cards: bool = (K.get("order", []) as Array).has("gladiator") or (K.get("classes", {}) as Dictionary).has("gladiator")
	_line(not on_cards, "not on the title's class cards (their order: %s)" % [K.get("order", [])])
	var Shop := preload("res://scripts/shop.gd")
	_line(not Shop.FOR_SALE.has("gladiator") and not str(Shop.PRODUCTS).contains("gladiator"), "not in the shop (for sale: %s)" % [Shop.FOR_SALE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	_line(h.cls == "warrior" and not kit_path.contains("gladiator"), "the hero asked for as a Gladiator is played as %s (his kit %s)" % [h.cls, kit_path])
	var saved: Dictionary = preload("res://scripts/save.gd").run_of(M)
	_line(str(saved.get("cls", "")) == "warrior" and not JSON.stringify(saved).contains("gladiator"), "his save is the %s's, no Gladiator in it" % saved.get("cls", "?"))
	M.set_class("gladiator", true)
	await _run(0.2)
	_line(h.cls == "warrior", "set_class(\"gladiator\") makes him the %s" % h.cls)



# =====================================================================================================================
# HIS SWITCH ON

func _on() -> void:
	var D: Dictionary = Words.data()
	_line(GL.on and (D["classes"] as Dictionary).has("gladiator"), "his switch is on, his class in the game's classes: %s" % [D["classes"].get("gladiator", {}).get("moves", [])])
	var nums: Array = []
	var same := true
	for k in GL.SKILLS:
		var s: Dictionary = D["skills"].get(k, {})
		for f in ["dmg", "cooldown", "mana", "range", "radius", "windup", "follow"]:
			if s.get(f) != GL.SKILLS[k][f]:
				same = false
		nums.append("%s: dmg %s, cooldown %s, mana %s, range %s, radius %s, wind-up %s, follow %s" % [k, s.get("dmg"), s.get("cooldown"), s.get("mana"), s.get("range"), s.get("radius"), s.get("windup"), s.get("follow")])
	_line(same, "his moves' numbers in the game's data: %s; the kit's own: %s" % ["; ".join(nums), GL.TUNE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	var sheet: String = h.art.sheets[0].resource_path if h.art != null and not h.art.sheets.is_empty() else "(none)"
	_line(h.cls == "gladiator" and kit_path.ends_with("heroes/gladiator.gd") and sheet.get_file().begins_with("warrior"),
		"he is a %s, his kit %s, his stand-in body the Warrior's pictures (%s)" % [h.cls, kit_path, sheet.get_file()])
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
	print("GLADIATOR on floor 11 at %s, the enemies called up: %s" % [spot, kind])
	await _thrust(K, spot)
	await _finisher(K, spot)
	await _side(K, spot)
	await _words(K, spot)
	await _at_walls(K)


func _tap(K, at: Vector2, held: Array) -> void:
	K.swing_t = 0.0
	K.windup = {}
	K.attack = {}
	var u0: int = h.uses[0]
	K._use_basic(at)
	var t := 0.0
	while h.uses[0] == u0 and t < 1.0:
		await _run(0.02, held)
		t += 0.02
	await _run(0.1, held)


## THE THRUST: straight before him, not to the side; each hit 1 of the favour; a stylish one 3
func _thrust(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var ahead = _one(spot + way * 1.4)
	var aside = _one(spot + Vector2(cos(1.05), sin(1.05)) * 1.5)
	var held := [ahead, aside]
	await _run(0.1, held)
	K.favour = 0.0
	for k in 3:
		await _tap(K, ahead.world, held)
		h._turn(way)
	_line(ahead.life < LIFE and aside.life == LIFE, "three thrusts: the one straight ahead struck (%.0f), the one 60 degrees aside untouched (%s)" % [LIFE - ahead.life, aside.life == LIFE])
	_line(absf(K.favour - 3.0 * float(GL.TUNE["hit"])) < 0.01, "the crowd's favour after three plain hits: %.0f of %.0f" % [K.favour, GL.TUNE["full"]])
	# (a sidestep, then a thrust at once: stylish)
	var f0: float = K.favour
	var st0: int = K.stylish_hits
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	h.world = spot - Vector2(0, 1.5)
	h._place()
	K._use_evasive(spot, Vector2(0, 1))
	while not K.move.is_empty():
		await _run(0.02, held)
	h._turn(way)
	await _tap(K, ahead.world, held)
	_line(K.stylish_hits == st0 + 1 and absf(K.favour - f0 - float(GL.TUNE["stylish"])) < 0.01, "a sidestep, then a thrust within %.0f s: a stylish hit, %.0f of the favour won" % [GL.TUNE["after"], K.favour - f0])


## THE FINISHER: not full, nothing; full, all within 2 struck, not further, the favour spent
func _finisher(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var near1 = _one(spot + way * 1.4)
	var near2 = _one(spot - way * 1.8)
	var far = _one(spot + Vector2(0, 3.0))
	var held := [near1, near2, far]
	await _run(0.1, held)
	K.favour = float(GL.TUNE["full"]) - 1.0
	var l0: float = near1.life
	K._use_skill(1, near1.world)
	await _run(1.2, held)
	_line(K.finishers == 0 and near1.life == l0 and K.favour == float(GL.TUNE["full"]) - 1.0, "the favour %.0f of %.0f: the hold does nothing (no finisher, nothing struck, nothing spent)" % [K.favour, GL.TUNE["full"]])
	await _tap(K, near1.world, held)
	var was_full: bool = K.is_full()
	var lives: Array = held.map(func(m): return m.life)
	K._use_skill(1, near1.world)
	await _run(1.3, held)
	var struck: Array = held.map(func(m): return m.life < lives[held.find(m)])
	_line(was_full and K.finishers == 1 and K.favour == 0.0 and struck == [true, true, false],
		"one more hit fills it (%s); the finisher: the ones 1.4 and 1.8 tiles off %s and %s, the one 3 off %s; the favour spent (%.0f)" % [was_full, "struck" if struck[0] else "UNTOUCHED", "struck" if struck[1] else "UNTOUCHED", "untouched" if not struck[2] else "STRUCK", K.favour])


## THE SIDESTEP
func _side(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot - way * 1.5, way)
	var x0: Vector2 = h.world
	K._use_evasive(x0 + way * 3.0, way)
	var early := true
	var t := 0.0
	while not K.move.is_empty() and t < 1.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t < float(GL.TUNE["safe"]) - 0.04 and h._invuln <= 0.0:
			early = false
	var went: float = h.world.distance_to(x0)
	_line(went > 2.8 and went < 3.2 and early and K.charges[2] == 0, "the sidestep: %.2f tiles in %.2f s, nothing touching him its first %.2f s (%s), its one charge spent" % [went, t, GL.TUNE["safe"], early])


## WORDS: FIRE in the thrust, FROST in the finisher
func _words(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.4)
	var held := [foe]
	M._w_put(h, 0, "front", ["fire"])
	await _run(0.1, held)
	foe.burn_t = 0.0
	await _tap(K, foe.world, held)
	_line(foe.burn_t > 0.0, "FIRE in front of the thrust: what it struck burns (%.1f s)" % foe.burn_t)
	M._w_put(h, 1, "front", ["frost"])
	K.favour = float(GL.TUNE["full"])
	foe.chill_t = 0.0
	K._use_skill(1, foe.world)
	await _run(1.3, held)
	_line(foe.chill_t > 0.0, "FROST in front of the finisher: what it struck is chilled (%.1f s)" % foe.chill_t)
	M._w_put(h, 0, "front", [])


## THE FINISHER BESIDE THE MUFFLED BELL rings it; A THRUST AT A BARREL breaks it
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
		var by := _beside(mu)
		if by == Vector2.INF:
			_line(false, "no spot beside the Muffled Bell")
		else:
			bs._sleep()
			h.world = by
			h._place()
			K.favour = float(GL.TUNE["full"])
			K._use_skill(1, mu)
			await _run(1.3)
			var rang: bool = M.bells.phase == "on"
			_line(rang, "the finisher %.1f tiles from the Muffled Bell (walkable %s): %s" % [by.distance_to(mu), h._clear(mu.x, mu.y), "it rings" if rang else "NOTHING"])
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
		await _tap(K, at, [])
		await _run(0.2)
		_line(int(p["state"]) != 0, "a thrust at the %s at %s from %s: %s" % [p["kind"], at, from, "it breaks" if int(p["state"]) != 0 else "NOTHING"])
		return
	_line(false, "no barrel or urn with room beside it on floor 11")


func _beside(at: Vector2) -> Vector2:
	for k in 8:
		var u := Vector2(cos(k * TAU / 8.0), sin(k * TAU / 8.0))
		var p: Vector2 = at + u * 1.3
		if h._clear(p.x, p.y):
			return p
	return Vector2.INF
