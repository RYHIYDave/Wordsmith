## CHECKS: THE NECROMANCER'S KIT (heroes/necromancer.gd, heroes/necromancer_class.gd), `--only=necromancer`.
##   Her switch ON (`--necromancer=1 --cls=necromancer`): her class and moves with their numbers, her kit, her stand-in body (the
##     Mage's pictures); on floor 11: what she kills rises as one of her dead, where it fell, a boss not; 5 at most; they are not in
##     the monsters' list (nothing that seeks enemies finds them); they follow her; they strike only when she strikes, each the enemy
##     near it, and wait otherwise; each is gone at 6 s; the dead's charge: each runs to the spot and bursts, what is there struck;
##     with none, nothing and nothing paid; the glide swaps her with one of them, nothing reaching her; with none, a plain glide;
##     words (TWIN in the scythe, her dead striking with both sweeps; FIRE in the charge); a burst beside the Muffled Bell rings it, a
##     sweep at a barrel breaks it; in a boss's picture they stand still and do not age; a save is the same with them or without;
##     her death, and a new place, and they are gone.
##   Her switch OFF (`--cls=necromancer` alone): no Necromancer anywhere (classes, moves, the title's cards, the shop, a save).
## A line a case (NECROMANCER nn OK or WRONG: ...), then NECROMANCER: N checks, M wrong.
extends RefCounted

const NC := preload("res://scripts/heroes/necromancer_class.gd")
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
	print("NECROMANCER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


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
	print("NECROMANCER: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# =====================================================================================================================
# HER SWITCH OFF

func _off() -> void:
	var D: Dictionary = Words.data()
	_line(not NC.on, "her switch is off (necromancer_class.gd on: %s)" % NC.on)
	var skills: Array = NC.SKILLS.keys().filter(func(k): return (D["skills"] as Dictionary).has(k))
	_line(not (D["classes"] as Dictionary).has("necromancer") and skills.is_empty(), "not in the game's classes (%s) nor its moves (%s found)" % [(D["classes"] as Dictionary).keys(), skills])
	var clips: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	var K: Dictionary = clips["cards"]
	var on_cards: bool = (K.get("order", []) as Array).has("necromancer") or (K.get("classes", {}) as Dictionary).has("necromancer")
	_line(not on_cards, "not on the title's class cards (their order: %s)" % [K.get("order", [])])
	var Shop := preload("res://scripts/shop.gd")
	_line(not Shop.FOR_SALE.has("necromancer") and not str(Shop.PRODUCTS).contains("necromancer"), "not in the shop (for sale: %s)" % [Shop.FOR_SALE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	_line(h.cls == "warrior" and not kit_path.contains("necromancer"), "the hero asked for as a Necromancer is played as %s (his kit %s)" % [h.cls, kit_path])
	var saved: Dictionary = preload("res://scripts/save.gd").run_of(M)
	_line(str(saved.get("cls", "")) == "warrior" and not JSON.stringify(saved).contains("necromancer"), "her save is the %s's, no Necromancer in it" % saved.get("cls", "?"))
	M.set_class("necromancer", true)
	await _run(0.2)
	_line(h.cls == "warrior", "set_class(\"necromancer\") makes her the %s" % h.cls)



# =====================================================================================================================
# HER SWITCH ON

func _on() -> void:
	var D: Dictionary = Words.data()
	_line(NC.on and (D["classes"] as Dictionary).has("necromancer"), "her switch is on, her class in the game's classes: %s" % [D["classes"].get("necromancer", {}).get("moves", [])])
	var nums: Array = []
	var same := true
	for k in NC.SKILLS:
		var s: Dictionary = D["skills"].get(k, {})
		for f in ["dmg", "cooldown", "mana", "range", "radius", "speed", "windup", "follow"]:
			if s.get(f) != NC.SKILLS[k][f]:
				same = false
		nums.append("%s: dmg %s, cooldown %s, mana %s, range %s, radius %s, speed %s, wind-up %s, follow %s" % [k, s.get("dmg"), s.get("cooldown"), s.get("mana"), s.get("range"), s.get("radius"), s.get("speed"), s.get("windup"), s.get("follow")])
	_line(same, "her moves' numbers in the game's data: %s; the kit's own: %s" % ["; ".join(nums), NC.TUNE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	var sheet: String = h.art.sheets[0].resource_path if h.art != null and not h.art.sheets.is_empty() else "(none)"
	_line(h.cls == "necromancer" and kit_path.ends_with("heroes/necromancer.gd") and sheet.get_file().begins_with("mage"),
		"she is a %s, her kit %s, her stand-in body the Mage's pictures (%s)" % [h.cls, kit_path, sheet.get_file()])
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
	print("NECROMANCER on floor 11 at %s, the enemies called up: %s" % [spot, kind])
	await _rise(K, spot)
	await _strikes(K, spot)
	await _charge(K, spot)
	await _glide(K, spot)
	await _words(K, spot)
	await _at_walls(K)
	await _ends(K, spot)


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


## RISING: what she kills rises where it fell; a boss not; 5 at most; not monsters; they follow her
func _rise(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.3)
	if foe == null:
		_line(false, "could not call up the enemy (%s)" % kind)
		return
	foe.life = 1.0
	var fell: Vector2 = foe.world
	var r0: int = K.risen
	await _tap(K, foe.world, [foe])
	var d0: Dictionary = K.dead[0] if not K.dead.is_empty() else {}
	_line(K.risen == r0 + 1 and K.dead.size() == 1 and Vector2(d0.get("x", 0), d0.get("y", 0)).distance_to(fell) < 1.6,
		"a sweep kills it: %d risen, one of her dead standing near where it fell (%s; it fell at %s)" % [K.risen - r0, Vector2(d0.get("x", 0), d0.get("y", 0)), fell])
	var boss = _one(spot + way * 2.0)
	boss.boss = true
	K.on_kill(boss)
	_line(K.dead.size() == 1, "a boss killed does not rise (%d standing)" % K.dead.size())
	boss.boss = false
	_clear()
	await _run(0.1)
	K.dead.clear()
	for k in 7:
		K.raise_at(spot + Vector2(k * 0.3, 1.0))
	_line(K.dead.size() == int(NC.TUNE["most"]) and int(K.dead[0]["id"]) == K._next - 4, "seven risen, %d standing (at most %d), the two oldest gone" % [K.dead.size(), NC.TUNE["most"]])
	var mine := 0
	for o in M._monsters.list:
		for d in K.dead:
			if is_same(o, d):
				mine += 1
	var seek = M._monsters.nearest(Vector2(K.dead[0]["x"], K.dead[0]["y"]), 2.0)
	var under = M._monsters.strike_target(h.world, Vector2(K.dead[0]["x"], K.dead[0]["y"]) - h.world, 3.0)
	_line(mine == 0 and seek == null and under == null, "her dead are not in the monsters' list (%d of them there): nothing that looks for an enemy finds them (the nearest enemy to one: %s; her blow's target with only them before her: %s)" % [mine, seek, under])
	h.world = spot - way * 3.0
	h._place()
	await _run(1.6)
	var far := 0.0
	for d in K.dead:
		far = maxf(far, Vector2(d["x"], d["y"]).distance_to(h.world))
	_line(far <= float(NC.TUNE["near"]) + 0.3, "she steps 3 tiles off: 1.6 s later all within %.2f tiles of her (they keep within %.1f)" % [far, NC.TUNE["near"]])


## THEY STRIKE WHEN SHE STRIKES, AND ONLY THEN; THEY ARE GONE AT 6 s
func _strikes(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.4)
	var held := [foe]
	for k in 3:
		K.raise_at(spot + way * 0.6 + Vector2(0, (k - 1) * 0.6))
	await _run(2.0, held)
	var still: bool = foe.life == LIFE
	var s0: int = K.dead_strikes
	var l0: float = foe.life
	await _tap(K, foe.world, held)
	_line(still and K.dead_strikes - s0 == 3 and foe.life < l0, "with her dead beside the enemy for 2 s, it untouched (%s); one sweep of hers, and %d of her 3 dead strike with her (%.0f damage in all)" % [still, K.dead_strikes - s0, l0 - foe.life])
	K.dead.clear()
	K.raise_at(spot + Vector2(0, 1.0))
	await _run(float(NC.TUNE["life"]) - 0.3)
	var there: int = K.dead.size()
	await _run(0.6)
	_line(there == 1 and K.dead.is_empty(), "one risen: still standing %.1f s after (%d), gone by %.1f s (%d)" % [float(NC.TUNE["life"]) - 0.3, there, float(NC.TUNE["life"]) + 0.3, K.dead.size()])


## THE DEAD'S CHARGE: each to the spot, bursting; what is there struck; with none, nothing and nothing paid
func _charge(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot - way * 2.0, way)
	var foe = _one(spot + way * 2.5)
	var held := [foe]
	for k in 3:
		K.raise_at(h.world + Vector2(0, (k - 1) * 0.8))
	await _run(0.2, held)
	var l0: float = foe.life
	var b0: int = K.bursts
	h.mana = h.max_mana
	K._use_skill(1, foe.world)
	await _run(1.5, held)
	_line(K.bursts - b0 == 3 and K.dead.is_empty() and foe.life < l0 and float(K.cd[1]) > 0.0,
		"the dead's charge at an enemy 4.5 tiles off: %d bursts, %d left standing, it struck (%.0f damage), its wait begun (%.1f s)" % [K.bursts - b0, K.dead.size(), l0 - foe.life, K.cd[1]])
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	var m0: float = h.mana
	var l1: float = foe.life
	K._use_skill(1, foe.world)
	await _run(0.6, held)
	_line(K.cd[1] == 0.0 and K.charges[1] == 1 and foe.life == l1 and h.mana >= m0 - 0.001, "with none standing the hold does nothing: nothing struck, nothing paid (its wait %.1f, its charge %d)" % [K.cd[1], K.charges[1]])


## THE GLIDE: swaps her with one of her dead; with none, a plain glide
func _glide(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot - way * 2.0, way)
	var x0: Vector2 = h.world
	K.raise_at(x0 + way * 4.0)
	var at := Vector2(K.dead[0]["x"], K.dead[0]["y"])
	K._use_evasive(at, way)
	var safe := true
	var t := 0.0
	while not K.move.is_empty() and t < 1.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		if h._invuln <= 0.0:
			safe = false
	var d := Vector2(K.dead[0]["x"], K.dead[0]["y"])
	_line(K.swaps == 1 and h.world.distance_to(at) < 0.05 and d.distance_to(x0) < 0.05 and safe,
		"the glide to her dead 4 tiles off: she at %s (it was at %s), it at %s (she was at %s); nothing reaching her (%s)" % [h.world, at, d, x0, safe])
	K.dead.clear()
	await _run(0.2)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	var x1: Vector2 = h.world
	K._use_evasive(x1 - way * 6.0, -way)
	await _run(0.6)
	var went: float = h.world.distance_to(x1)
	var n: Vector2 = h.world - way * 0.15
	var walled: bool = not h._clear(n.x, n.y)
	_line(K.swaps == 1 and (went >= 5.9 or (walled and went > 1.0)), "with none standing, a plain glide: %.2f tiles (as far as 6, %s)" % [went, "a wall stopping it" if walled else "no wall"])


## WORDS: TWIN in the scythe (her dead strike with both sweeps), FIRE in the dead's charge
func _words(K, spot: Vector2) -> void:
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var foe = _one(spot + way * 1.4)
	var held := [foe]
	M._w_put(h, 0, "front", ["twin"])
	for k in 2:
		K.raise_at(spot + way * 0.6 + Vector2(0, (k - 0.5) * 0.8))
	await _run(0.2, held)
	var s0: int = K.dead_strikes
	await _tap(K, foe.world, held)
	await _run(0.3, held)
	_line(K.dead_strikes - s0 == 4, "TWIN in front of the scythe: two sweeps, her 2 dead striking with each (%d strikes)" % (K.dead_strikes - s0))
	M._w_put(h, 1, "front", ["fire"])
	await _ready_at(K, spot - way * 2.0, way)
	var by = _one(spot + way * 2.5)
	K.raise_at(h.world + Vector2(0, 0.8))
	by.burn_t = 0.0
	K._use_skill(1, by.world)
	await _run(1.2, [by])
	_line(by.burn_t > 0.0, "FIRE in front of the dead's charge: what the burst struck burns (%.1f s)" % by.burn_t)
	M._w_put(h, 0, "front", [])


## A BURST BESIDE THE MUFFLED BELL rings it; A SWEEP AT A BARREL breaks it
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
			_line(false, "no spot near the Muffled Bell")
		else:
			bs._sleep()
			h.world = from
			h._place()
			K.cd = [0.0, 0.0, 0.0]
			K.charges = [1, 1, 1]
			K.raise_at(from)
			K._use_skill(1, mu)
			await _run(1.2)
			var rang: bool = M.bells.phase == "on"
			_line(rang, "her dead sent at the Muffled Bell (at %s, walkable %s) from %s, bursting at its foot: %s" % [mu, h._clear(mu.x, mu.y), from, "it rings" if rang else "NOTHING"])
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
		_line(int(p["state"]) != 0, "a sweep at the %s at %s from %s: %s" % [p["kind"], at, from, "it breaks" if int(p["state"]) != 0 else "NOTHING"])
		return
	_line(false, "no barrel or urn with room beside it on floor 11")


## A BOSS'S PICTURE, A SAVE, HER DEATH, A NEW PLACE
func _ends(K, spot: Vector2) -> void:
	await _ready_at(K, spot, Vector2.RIGHT)
	for k in 3:
		K.raise_at(spot + Vector2(k * 0.5, 1.0))
	await _run(0.3)
	var before: Array = K.dead.map(func(d): return [d["x"], d["y"], d["t"]])
	h.scene_pace = 1.0
	h.world = spot + Vector2(0, -3.0)
	await _run(0.5)
	var during: Array = K.dead.map(func(d): return [d["x"], d["y"], d["t"]])
	h.scene_pace = 0.0
	h.world = spot
	_line(before == during, "in a boss's picture (scene_pace on) her dead stand still and do not age (%d alike)" % during.size())
	var Save := preload("res://scripts/save.gd")
	var with_dead: String = JSON.stringify(Save.run_of(M))
	var keep: Array = K.dead.duplicate(true)
	K.dead.clear()
	var without: String = JSON.stringify(Save.run_of(M))
	K.dead = keep
	_line(with_dead == without, "a save with her dead standing is the save without them: they are never saved (%d characters each)" % with_dead.length())
	h.alive = false
	K._step_own(0.016)
	var after_death: int = K.dead.size()
	h.alive = true
	_line(after_death == 0, "her death: her dead gone (%d left)" % after_death)
	for k in 3:
		K.raise_at(spot + Vector2(k * 0.5, 1.0))
	await M.go_to("floor12", "down")
	await _run(0.5)
	_line(h.kit != null and h.kit.dead.is_empty(), "a new place (floor 12): her dead gone with the old one (%d)" % (h.kit.dead.size() if h.kit != null else -1))


func _beside(at: Vector2) -> Vector2:
	for k in 8:
		var u := Vector2(cos(k * TAU / 8.0), sin(k * TAU / 8.0))
		var p: Vector2 = at + u * 1.3
		if h._clear(p.x, p.y):
			return p
	return Vector2.INF
