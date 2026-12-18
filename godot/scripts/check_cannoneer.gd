## CHECKS: THE CANNONEER'S KIT (heroes/cannoneer.gd, heroes/cannoneer_class.gd), `--only=cannoneer`.
##   His switch ON (`--cannoneer=1 --cls=cannoneer`): his class and moves in the game's data with their numbers, his kit, his stand-in
##     body (the Warrior's pictures); on floor 11: the cannon shot slow to leave (its wind-up) and slow in flight (10 tiles a second),
##     striking the one aimed at and bursting on those within 1.6 tiles of it, not on one further; the keg put down at his feet,
##     nothing struck for its fuse, then going off: those within 1.6 struck, one 2.5 away not; four kegs put down, three lying; the
##     dodge: 3 tiles in 0.3 s, nothing touching him its first 0.22 s and then again, one charge, its 1.5 s wait; words in his moves
##     (TWIN and FROST in the shot, FIRE in the keg); a shot at the Muffled Bell rings it, a keg beside it rings it, a shot at a barrel
##     breaks it.
##   His switch OFF (`--cls=cannoneer` alone): no Cannoneer anywhere: not in the classes nor the moves, not on the title's class
##     cards, not in the shop, the hero asked for played as the Warrior (his kit none), his save the Warrior's, set_class refusing him.
## A line a case (CANNONEER nn OK or WRONG: ...), then CANNONEER: N checks, M wrong.
extends RefCounted

const CN := preload("res://scripts/heroes/cannoneer_class.gd")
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
	print("CANNONEER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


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
	print("CANNONEER: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# =====================================================================================================================
# HIS SWITCH OFF

func _off() -> void:
	var D: Dictionary = Words.data()
	_line(not CN.on, "his switch is off (cannoneer_class.gd on: %s)" % CN.on)
	var skills: Array = CN.SKILLS.keys().filter(func(k): return (D["skills"] as Dictionary).has(k))
	_line(not (D["classes"] as Dictionary).has("cannoneer") and skills.is_empty(), "not in the game's classes (%s) nor its moves (%s found)" % [(D["classes"] as Dictionary).keys(), skills])
	var clips: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	var K: Dictionary = clips["cards"]
	var on_cards: bool = (K.get("order", []) as Array).has("cannoneer") or (K.get("classes", {}) as Dictionary).has("cannoneer")
	_line(not on_cards, "not on the title's class cards (their order: %s)" % [K.get("order", [])])
	var Shop := preload("res://scripts/shop.gd")
	_line(not Shop.FOR_SALE.has("cannoneer") and not str(Shop.PRODUCTS).contains("cannoneer"), "not in the shop (for sale: %s)" % [Shop.FOR_SALE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	_line(h.cls == "warrior" and not kit_path.contains("cannoneer"), "the hero asked for as a Cannoneer is played as %s (his kit %s)" % [h.cls, kit_path])
	var saved: Dictionary = preload("res://scripts/save.gd").run_of(M)
	_line(str(saved.get("cls", "")) == "warrior" and not JSON.stringify(saved).contains("cannoneer"), "his save is the %s's, no Cannoneer in it" % saved.get("cls", "?"))
	M.set_class("cannoneer", true)
	await _run(0.2)
	_line(h.cls == "warrior", "set_class(\"cannoneer\") makes him the %s" % h.cls)


# =====================================================================================================================
# HIS SWITCH ON

func _on() -> void:
	var D: Dictionary = Words.data()
	_line(CN.on and (D["classes"] as Dictionary).has("cannoneer"), "his switch is on, his class in the game's classes: %s" % [D["classes"].get("cannoneer", {}).get("moves", [])])
	var nums: Array = []
	var same := true
	for k in CN.SKILLS:
		var s: Dictionary = D["skills"].get(k, {})
		for f in ["dmg", "cooldown", "mana", "range", "radius", "speed", "windup", "follow"]:
			if s.get(f) != CN.SKILLS[k][f]:
				same = false
		nums.append("%s: dmg %s, cooldown %s, mana %s, range %s, radius %s, speed %s, wind-up %s, follow %s" % [k, s.get("dmg"), s.get("cooldown"), s.get("mana"), s.get("range"), s.get("radius"), s.get("speed"), s.get("windup"), s.get("follow")])
	_line(same, "his moves' numbers in the game's data: %s; the kit's own: %s" % ["; ".join(nums), CN.TUNE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	var sheet: String = h.art.sheets[0].resource_path if h.art != null and not h.art.sheets.is_empty() else "(none)"
	_line(h.cls == "cannoneer" and kit_path.ends_with("heroes/cannoneer.gd") and sheet.get_file().begins_with("warrior"),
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
	print("CANNONEER on floor 11 at %s, the enemies called up: %s" % [spot, kind])
	await _cannon(K, spot)
	await _keg(K, spot)
	await _dodge(K, spot)
	await _words(K, spot)
	await _at_walls(K)


## THE CANNON SHOT: slow to leave, slow in flight; it bursts on those round the one it strikes
func _cannon(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var aim = _one(spot + way * 4.0)
	var near = _one(spot + way * 4.0 + Vector2(0, 1.2))
	var far = _one(spot + way * 4.0 + Vector2(0, -3.0))
	if aim == null or near == null or far == null:
		_line(false, "could not call up the enemies for the cannon shot (%s)" % kind)
		return
	var held: Array = [aim, near, far]
	await _run(0.1, held)
	var lives: Array = held.map(func(m): return m.life)
	K.swing_t = 0.0
	var f0: int = K.fired
	K._use_basic(aim.world)
	var t := 0.0
	while K.fired == f0 and t < 1.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for m in held:
			_hold(m)
	var speed := 0.0
	for p in K.shots:
		if p.get("cannon", false):
			speed = Vector2(p["vx"], p["vy"]).length()
	var wind: float = minf(float(CN.SKILLS["cannon"]["windup"]) / h.tap_pace(), 0.4 / maxf(0.3, float(h.loadout.r(0)["rate"])) / h.attack_pace())
	_line(K.fired == f0 + 1 and absf(speed - float(CN.SKILLS["cannon"]["speed"])) < 0.01 and t > wind - 0.05,
		"the cannon shot leaves %.2f s after the tap (its wind-up %.3f, at most two fifths of the time between shots: %.2f), at %.1f tiles a second" % [t, float(CN.SKILLS["cannon"]["windup"]), wind, speed])
	await _run(1.0, held)
	var struck: Array = held.map(func(m): return m.life < lives[held.find(m)])
	_line(struck == [true, true, false], "the one aimed at 4 tiles off: %s; the one 1.2 tiles beside it, by the burst: %s; the one 3 tiles from it: %s" % struck.map(func(b): return "struck" if b else "untouched"))


## THE POWDER KEG: at his feet; nothing for its fuse; then those within 1.6 struck, not further; three lying at most
func _keg(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var inn = _one(spot + way * 1.2)
	var out = _one(spot - way * 2.5)
	if inn == null or out == null:
		_line(false, "could not call up the enemies for the keg (%s)" % kind)
		return
	var held: Array = [inn, out]
	await _run(0.1, held)
	var l_in: float = inn.life
	var l_out: float = out.life
	K._use_skill(1, spot + way * 2.0)
	var t := 0.0
	while K.laid == 0 and t < 1.0:
		await _run(0.02, held)
		t += 0.02
	var at: Vector2 = Vector2(K.kegs[0]["x"], K.kegs[0]["y"]) if not K.kegs.is_empty() else Vector2.INF
	_line(at != Vector2.INF and at.distance_to(spot) < 0.05, "the keg put down at his feet (%s; he at %s)" % [at, spot])
	# (he steps off; the fuse burns)
	h.world = spot + Vector2(0, -3.5)
	h._place()
	await _run(float(CN.TUNE["fuse"]) - 0.25, held)
	var early: bool = inn.life < l_in or K.blown > 0
	await _run(0.5, held)
	_line(not early and K.blown == 1 and inn.life < l_in and out.life == l_out,
		"nothing struck for %.2f s of its %.1f s fuse (%s); then it goes off: the one 1.2 tiles from it struck (%s), the one 2.5 away untouched (%s)" % [float(CN.TUNE["fuse"]) - 0.25, CN.TUNE["fuse"], "nothing" if not early else "STRUCK EARLY", inn.life < l_in, out.life == l_out])
	# (four put down: three lie)
	await _ready_at(K, spot, way)
	var laid0: int = K.laid
	for k in 4:
		K.cd = [0.0, 0.0, 0.0]
		K.charges = [1, 1, 1]
		var l0: int = K.laid
		K._use_skill(1, spot + way)
		var tt := 0.0
		while K.laid == l0 and tt < 1.0:
			await _run(0.02)
			tt += 0.02
		await _run(0.6)
	_line(K.laid - laid0 == 4 and K.kegs.size() == int(CN.TUNE["most"]), "%d kegs put down, %d lying (at most %d)" % [K.laid - laid0, K.kegs.size(), CN.TUNE["most"]])
	K.kegs.clear()


## THE DODGE: 3 tiles in 0.3 s, nothing touching him its first 0.22 s; one charge; its wait
func _dodge(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot - way * 1.5, way)
	var x0: Vector2 = h.world
	K._use_evasive(x0 + way * 3.0, way)
	var safe_early := true
	var safe_late := false
	var t := 0.0
	var took := 0.0
	while not K.move.is_empty() and t < 1.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		if t < float(CN.TUNE["safe"]) - 0.04 and h._invuln <= 0.0:
			safe_early = false
		if t > float(CN.TUNE["safe"]) + 0.07 and h._invuln > 0.0:
			safe_late = true
		took = t
	var went: float = h.world.distance_to(x0)
	_line(went > 2.8 and went < 3.2 and absf(took - float(CN.TUNE["secs"])) < 0.07 and safe_early and not safe_late,
		"the dodge: %.2f tiles in %.2f s; nothing touching him its first %.2f s (%s), and after it as before (%s)" % [went, took, CN.TUNE["safe"], safe_early, not safe_late])
	var c1: int = K.charges[2]
	K._use_evasive(h.world + way * 3.0, way)
	var again: bool = not K.move.is_empty()
	_line(c1 == 0 and not again and absf(float(K.cd[2]) - float(CN.SKILLS["dodge"]["cooldown"])) < 0.35,
		"one charge: none left after it (%d), a second at once refused (%s); ready again in %.2f s (its wait %.1f s)" % [c1, "refused" if not again else "MADE", K.cd[2], CN.SKILLS["dodge"]["cooldown"]])
	await _run(0.5)


## WORDSMITHING: TWIN and FROST in the shot, FIRE in the keg (main.gd _w_put sets them, as the words page does)
func _words(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 3.0)
	if foe == null:
		_line(false, "could not call up the enemy for the words (%s)" % kind)
		return
	var held := [foe]
	M._w_put(h, 0, "front", ["twin"])
	await _run(0.1, held)
	K.swing_t = 0.0
	K._use_basic(foe.world)
	var most := 0
	var t := 0.0
	while t < 0.8:
		await _run(0.02, held)
		t += 0.02
		most = maxi(most, K.shots.filter(func(p): return p.get("cannon", false)).size())
	_line(most == 2, "TWIN in front of the cannon shot: %d balls from one tap" % most)
	M._w_put(h, 0, "front", ["frost"])
	foe.chill_t = 0.0
	K.swing_t = 0.0
	await _run(0.5, held)
	K._use_basic(foe.world)
	await _run(1.0, held)
	_line(foe.chill_t > 0.0, "FROST in front of the cannon shot: what it struck is chilled (%.1f s)" % foe.chill_t)
	M._w_put(h, 1, "front", ["fire"])
	await _ready_at(K, spot, way)
	var by = _one(spot + way * 1.0)
	if by == null:
		return
	by.burn_t = 0.0
	K._use_skill(1, spot + way)
	await _run(0.6, [by])
	h.world = spot + Vector2(0, -3.5)
	h._place()
	await _run(float(CN.TUNE["fuse"]), [by])
	_line(by.burn_t > 0.0, "FIRE in front of the keg: what it struck burns (%.1f s)" % by.burn_t)
	M._w_put(h, 0, "front", [])


## A SHOT AT THE MUFFLED BELL rings it; A KEG BESIDE IT rings it; A SHOT AT A BARREL breaks it (check_bell_shots.gd,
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
		var w: Vector2 = bs._axis_way(mu)
		var from: Vector2 = bs._stand(mu, w, 4.0) if w != Vector2.ZERO else Vector2.INF
		if from == Vector2.INF:
			_line(false, "no spot to shoot the Muffled Bell from")
		else:
			bs._sleep()
			var rang: bool = await bs._fire(0, from, mu, -1)
			_line(rang, "a cannon shot at the Muffled Bell (at %s, walkable %s) from %s: %s" % [mu, h._clear(mu.x, mu.y), from, "it rings" if rang else "NOTHING"])
		bs._sleep()
		var by := _beside(mu)
		if by != Vector2.INF:
			K.clear()
			h.world = by
			h._place()
			K.cd = [0.0, 0.0, 0.0]
			K.charges = [1, 1, 1]
			K._use_skill(1, mu)
			await _run(0.6)
			h.world = by + (by - mu).normalized() * 3.0
			if not h._clear(h.world.x, h.world.y):
				h.world = by
			h._place()
			await _run(float(CN.TUNE["fuse"]))
			var rang2: bool = M.bells.phase == "on"
			_line(rang2, "a keg put down %.1f tiles from the Muffled Bell: going off, %s" % [by.distance_to(mu), "it rings" if rang2 else "NOTHING"])
			bs._sleep()
	var BB = load("res://scripts/check_barrel_shots.gd")
	var bb = BB.new()
	bb.M = M
	bb.h = h
	var pick := {}
	var from2 := Vector2.INF
	for p in bb._props():
		if (p["kind"] != "barrel" and p["kind"] != "urn") or int(p.get("state", 1)) != 0 or h._clear(float(p["x"]), float(p["y"])):
			continue
		for w in BB.AXES + BB.ANGLES:
			var f: Vector2 = bb._stand(Vector2(p["x"], p["y"]), w, 4.0)
			if f != Vector2.INF:
				pick = p
				from2 = f
				break
		if not pick.is_empty():
			break
	if pick.is_empty():
		_line(false, "no barrel or urn on a tile no one may stand on, with a clear line to it, on floor 11")
		return
	var at := Vector2(pick["x"], pick["y"])
	var walk: bool = h._clear(at.x, at.y)
	var broke: bool = await bb._fire(pick, from2, at)
	_line(broke and not walk, "a cannon shot at the %s at %s (its tile walkable %s: the shot stops there) from %s: %s" % [pick["kind"], at, walk, from2, "it breaks" if broke else "NOTHING"])


func _beside(at: Vector2) -> Vector2:
	for k in 8:
		var u := Vector2(cos(k * TAU / 8.0), sin(k * TAU / 8.0))
		var p: Vector2 = at + u * 1.3
		if h._clear(p.x, p.y):
			return p
	return Vector2.INF
