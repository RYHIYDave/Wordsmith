## CHECKS: THE SPELLSLINGER'S KIT (heroes/spellslinger.gd, heroes/spellslinger_class.gd), `--only=spellslinger`.
##   His switch ON (`--spellslinger=1 --cls=spellslinger`): his class and moves in the game's data with their numbers, his kit, his
##     stand-in body (the Ranger's pictures); on floor 11, six taps from his two wands in turn, a seventh refused while he reloads,
##     the reload's end (the cylinder full, the nova striking what is within 2.2 tiles of him and not what is 4 away); the hammer
##     fanned (six bullets, its price paid, the three enemies in front all struck, none behind; up close most strike the one in front); the quick-draw roll (he rolls,
##     nothing reaching him, and as he comes up a bullet goes to the nearest enemy and strikes it); a spell-shot stopped by the Muffled
##     Bell's tile rings it, and one stopped by a barrel's breaks it (kit.gd _step_shots, the same code as every hero's shots); and
##     words in his moves: FIRE in the Spell-Shot and in the roll's drawn bullet, TWIN in the Spell-Shot (a pair a tap) and in the fan.
##   His switch OFF (`--cls=spellslinger` alone): no Spellslinger anywhere: not in the classes nor the moves, not on the title's class
##     cards, not in the shop, the hero asked for played as the Warrior, his save the Warrior's, and set_class refusing him.
## A line a case (SPELLSLINGER nn OK or WRONG: ...), then SPELLSLINGER: N checks, M wrong.
extends RefCounted

const SS := preload("res://scripts/heroes/spellslinger_class.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var n := 0
var bad: Array = []
var kind := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SPELLSLINGER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A while of play: his life and mana kept full, nothing offered; the monsters of the check held where they are put.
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


## One of the floor's own plain monsters called up at `at`, held there, its life made long.
func _one(at: Vector2):
	var m = M._monsters.call_up(kind, at, 900, Vector2.LEFT)
	if m == null:
		return null
	m.xp = 0
	m.max_life = 1e6
	m.life = 1e6
	_hold(m)
	return m


## A spot he may stand on with open floor `far` tiles all round it (every eighth of the way), near where he is.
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


func run(main, hero, on: bool) -> void:
	M = main
	h = hero
	if on:
		await _on()
	else:
		await _off()
	print("SPELLSLINGER: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# =====================================================================================================================
# HIS SWITCH OFF

func _off() -> void:
	var D: Dictionary = Words.data()
	_line(not SS.on, "his switch is off (spellslinger_class.gd on: %s)" % SS.on)
	var skills: Array = SS.SKILLS.keys().filter(func(k): return (D["skills"] as Dictionary).has(k))
	_line(not (D["classes"] as Dictionary).has("spellslinger") and skills.is_empty(), "not in the game's classes (%s) nor its moves (%s found)" % [(D["classes"] as Dictionary).keys(), skills])
	# (the title's class cards: clips.json's `cards`, its order and its classes, as class_cards.gd reads them)
	var clips: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	var K: Dictionary = clips["cards"]
	var on_cards: bool = (K.get("order", []) as Array).has("spellslinger") or (K.get("classes", {}) as Dictionary).has("spellslinger")
	_line(not on_cards, "not on the title's class cards (their order: %s)" % [K.get("order", [])])
	var Shop := preload("res://scripts/shop.gd")
	var in_shop: bool = Shop.FOR_SALE.has("spellslinger") or str(Shop.PRODUCTS).contains("spellslinger")
	_line(not in_shop, "not in the shop (for sale: %s)" % [Shop.FOR_SALE])
	# (the hero asked for with --cls=spellslinger: played as the Warrior, his kit no Spellslinger's, his save the Warrior's)
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	_line(h.cls == "warrior" and not kit_path.contains("spellslinger"), "the hero asked for as a Spellslinger is played as %s (his kit %s)" % [h.cls, kit_path])
	var saved: Dictionary = preload("res://scripts/save.gd").run_of(M)
	_line(str(saved.get("cls", "")) == "warrior" and not JSON.stringify(saved).contains("spellslinger"), "his save is the %s's, no Spellslinger in it" % saved.get("cls", "?"))
	M.set_class("spellslinger", true)
	await _run(0.2)
	_line(h.cls == "warrior", "set_class(\"spellslinger\") makes him the %s" % h.cls)


# =====================================================================================================================
# HIS SWITCH ON

func _on() -> void:
	var D: Dictionary = Words.data()
	_line(SS.on and (D["classes"] as Dictionary).has("spellslinger"), "his switch is on, his class in the game's classes: %s" % [D["classes"].get("spellslinger", {}).get("moves", [])])
	var nums: Array = []
	var same := true
	for k in SS.SKILLS:
		var s: Dictionary = D["skills"].get(k, {})
		for f in ["dmg", "cooldown", "mana", "range", "radius", "speed", "windup", "follow"]:
			if s.get(f) != SS.SKILLS[k][f]:
				same = false
		nums.append("%s: dmg %s, cooldown %s, mana %s, range %s, radius %s, speed %s, wind-up %s, follow %s" % [k, s.get("dmg"), s.get("cooldown"), s.get("mana"), s.get("range"), s.get("radius"), s.get("speed"), s.get("windup"), s.get("follow")])
	_line(same, "his moves' numbers in the game's data: %s; the kit's own: %s" % ["; ".join(nums), SS.TUNE])
	var kit_path: String = h.kit.get_script().resource_path if h.kit != null else "(none)"
	var sheet: String = h.art.sheets[0].resource_path if h.art != null and not h.art.sheets.is_empty() else "(none)"
	_line(h.cls == "spellslinger" and kit_path.ends_with("heroes/spellslinger.gd") and sheet.get_file().begins_with("ranger"),
		"he is a %s, his kit %s, his stand-in body the Ranger's pictures (%s)" % [h.cls, kit_path, sheet.get_file()])
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	M.quest1115.clapper = "asked"
	await M.go_to("floor11", "down")
	await _run(1.0)
	# (the floor's most common plain kind, for the enemies the checks call up)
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
	print("SPELLSLINGER on floor 11 at %s, the enemies called up: %s" % [spot, kind])
	await _taps(K, spot)
	await _fan(K, spot)
	await _roll(K, spot)
	await _words(K, spot)
	await _at_walls(K)


## SIX TAPS, A SEVENTH REFUSED, THE RELOAD AND ITS NOVA
func _taps(K, spot: Vector2) -> void:
	_clear()
	h.world = spot
	h._place()
	K.clear()
	K.loaded = SS.TUNE["shots"]
	K.reload_t = 0.0
	var way := Vector2.RIGHT
	var wands: Array = []
	for k in 6:
		K.swing_t = 0.0
		var left: int = K.loaded
		K._use_basic(spot + way * 6.0)
		var t := 0.0
		while K.loaded == left and t < 1.0:
			await _run(0.02)
			t += 0.02
		# (the bullet just fired is the newest; its wand is the one whose turn it was)
		wands.append(K.shots.back()["wand"] if K.loaded < left and not K.shots.is_empty() else "none")
		await _run(0.05)
	_line(wands == [0, 1, 0, 1, 0, 1], "six taps, six spell-bullets from his wands in turn (0 his right, 1 his left): %s" % [wands])
	_line(K.loaded == 0 and K.reload_t > 0.0, "after the sixth he reloads: %d left, %.2f s of the reload to go" % [K.loaded, K.reload_t])
	# (a seventh, at once: nothing)
	K.swing_t = 0.0
	await _run(0.3)
	var before7: int = K.shots.size()
	K._use_basic(spot + way * 6.0)
	await _run(0.5)
	_line(K.shots.size() <= before7 and K.windup.is_empty(), "a seventh tap while he reloads fires nothing (%d bullets in flight before, %d after)" % [before7, K.shots.size()])
	# (the reload's end: two enemies behind him, one within the nova's 2.2 tiles, one 4 away)
	var near = _one(spot - way * 1.5)
	var far = _one(spot - way * 4.0)
	if near == null or far == null:
		_line(false, "could not call up the enemies for the nova (%s)" % kind)
		return
	var r0: int = K.reloads
	var t2 := 0.0
	while K.reloads == r0 and t2 < 3.0:
		h.world = spot
		await _run(0.05, [near, far])
		t2 += 0.05
	await _run(0.2, [near, far])
	var near_hit: bool = near.life < 1e6 or near.dead
	var far_hit: bool = far.life < 1e6 or far.dead
	_line(K.reloads == r0 + 1 and K.novas >= 1 and K.loaded == SS.TUNE["shots"], "the reload over (%.2f s after the seventh tap): %d shots in the cylinder again, %d nova" % [t2 + 0.5, K.loaded, K.novas])
	_line(near_hit and not far_hit, "the nova strikes the enemy 1.5 tiles from him (%s) and not the one 4 away (%s)" % ["struck" if near_hit else "NOT struck", "struck" if far_hit else "untouched"])
	# (and he fires again)
	K.swing_t = 0.0
	var b8: int = K.shots.size()
	K._use_basic(spot + way * 6.0)
	await _run(0.5)
	_line(K.shots.size() > b8 or K.loaded == SS.TUNE["shots"] - 1, "after the reload a tap fires again (%d left)" % K.loaded)


## FAN THE HAMMER
func _fan(K, spot: Vector2) -> void:
	_clear()
	h.world = spot
	h._place()
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	var way := Vector2.RIGHT
	var front: Array = []
	for a in [-0.3, 0.0, 0.3]:
		front.append(_one(spot + Vector2(cos(a), sin(a)) * 3.0))
	var behind = _one(spot - way * 3.0)
	if front.has(null) or behind == null:
		_line(false, "could not call up the enemies for the fan (%s)" % kind)
		return
	var held: Array = front + [behind]
	await _run(0.1, held)
	h.mana = h.max_mana
	var mana0: float = h.mana
	var cost: float = h.mana_of(1)
	var before: int = K.shots.size()
	K._use_skill(1, spot + way * 3.0)
	var paid := 0.0
	var count := 0
	var t := 0.0
	while t < 1.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for m in held:
			_hold(m)
		if paid == 0.0 and h.mana < mana0:
			paid = mana0 - h.mana
		count = maxi(count, K.shots.filter(func(p): return int(p["skill"]) == 1).size())
		h.life = h.max_life
	# (its price: its mana where mana is the limit (ABILITIES: MANA), else its wait begun)
	var priced: bool = absf(paid - cost) < 0.01 and (cost > 0.0 if h.by_mana() else float(K.cd[1]) > 0.0)
	_line(count == SS.TUNE["fanN"] and priced, "the hammer fanned: %d spell-bullets; %s" % [count, ("%.1f mana paid (its cost %.1f)" % [paid, cost]) if h.by_mana() else ("its wait begun, %.2f s of %.1f left (mana not the limit: %.1f paid)" % [K.cd[1], float(h.loadout.r(1)["cooldown"]), paid])])
	var struck: Array = front.map(func(m): return m.life < 1e6 or m.dead)
	var hb: bool = behind.life < 1e6 or behind.dead
	_line(not struck.has(false) and not hb, "the three enemies in front at 3 tiles, -0.3, 0 and 0.3 radians: struck %s; the one behind: %s" % [struck, "struck" if hb else "untouched"])
	# (up close, one enemy 1.2 tiles before him: most of the six strike it, each on its own)
	_clear()
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	var one = _one(spot + way * 1.2)
	if one == null:
		_line(false, "could not call up the enemy for the fan up close (%s)" % kind)
		return
	await _run(0.1, [one])
	K._use_skill(1, spot + way * 1.2)
	var seen: Array = []
	var close_n := 0
	t = 0.0
	while t < 1.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_hold(one)
		h.life = h.max_life
		for p in K.shots:
			if int(p["skill"]) == 1 and not seen.any(func(q): return is_same(q, p)):
				seen.append(p)
		for k in range(seen.size() - 1, -1, -1):
			var p: Dictionary = seen[k]
			if not K.shots.any(func(q): return is_same(q, p)):
				if (p["hit"] as Array).has(one):
					close_n += 1
				seen.remove_at(k)
	_line(close_n >= 4, "up close (1.2 tiles), %d of the six bullets strike the one enemy in front" % close_n)


## THE QUICK-DRAW ROLL
func _roll(K, spot: Vector2) -> void:
	_clear()
	h.world = spot
	h._place()
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	var way := Vector2.RIGHT
	var foe = _one(spot + Vector2(1.5, -3.0))
	if foe == null:
		_line(false, "could not call up the enemy for the roll (%s)" % kind)
		return
	await _run(0.1, [foe])
	var d0: int = K.draws
	var b: int = K.shots.size()
	K._use_evasive(spot + way * 3.4, way)
	var safe := false
	var t := 0.0
	var fired_at := Vector2.INF
	while t < 1.2:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_hold(foe)
		if not K.move.is_empty() and h._invuln > 0.0:
			safe = true
		if fired_at == Vector2.INF:
			for p in K.shots:
				if int(p["skill"]) == 2:
					fired_at = Vector2(p["vx"], p["vy"]).normalized()
	var went: float = h.world.distance_to(spot)
	_line(went > 3.0 and went < 3.5 and safe, "he rolled %.2f tiles (its reach 3.4), nothing reaching him as he rolled (%s)" % [went, safe])
	var want: Vector2 = (foe.world - (spot + way * went)).normalized()
	var hit: bool = foe.life < 1e6 or foe.dead
	_line(K.draws == d0 + 1 and fired_at != Vector2.INF and fired_at.dot(want) > 0.95 and hit,
		"as he came up, a spell-bullet to the nearest enemy (its way %s, to the enemy %s): %s" % [fired_at, want, "struck" if hit else "NOT struck"])


## WORDSMITHING: words set in his moves change what they fire, as in every hero's (main.gd _w_put sets them, as the words page does).
func _words(K, spot: Vector2) -> void:
	_clear()
	h.world = spot
	h._place()
	K.clear()
	var way := Vector2.RIGHT
	# (FIRE in front of the Spell-Shot: its bullet of fire)
	M._w_put(h, 0, "front", ["fire"])
	var b: Dictionary = await _tap(K, spot + way * 6.0)
	_line(str(b.get("element", "")) == "fire", "FIRE in front of the Spell-Shot: its bullet's element %s" % b.get("element", "(none fired)"))
	# (TWIN in front of the Spell-Shot: a pair from the wand, one shot of the six)
	M._w_put(h, 0, "front", ["twin"])
	K.loaded = SS.TUNE["shots"]
	var c0: int = _count(K, 0)
	K.swing_t = 0.0
	K._use_basic(spot + way * 6.0)
	var most := 0
	var t := 0.0
	while t < 0.8:
		await _run(0.02)
		t += 0.02
		most = maxi(most, _count(K, 0) - c0)
	_line(most == 2 and K.loaded == SS.TUNE["shots"] - 1, "TWIN in front of the Spell-Shot: %d bullets from one tap, %d of the six left" % [most, K.loaded])
	# (TWIN in front of Fan the Hammer: twice the bullets in the same fan)
	M._w_put(h, 1, "front", ["twin"])
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	K._use_skill(1, spot + way * 3.0)
	most = 0
	t = 0.0
	while t < 0.9:
		await _run(0.02)
		t += 0.02
		most = maxi(most, _count(K, 1))
	_line(most == int(SS.TUNE["fanN"]) * 2, "TWIN in front of Fan the Hammer: %d bullets (without it %d)" % [most, SS.TUNE["fanN"]])
	# (FIRE in front of the Quick-Draw Roll: the bullet he draws as he comes up, of fire)
	M._w_put(h, 2, "front", ["fire"])
	h.world = spot
	h._place()
	K.clear()
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	K._use_evasive(spot + way * 3.4, way)
	var el := ""
	t = 0.0
	while t < 0.8 and el == "":
		await _run(0.02)
		t += 0.02
		for p in K.shots:
			if int(p["skill"]) == 2:
				el = str(p["element"])
	_line(el == "fire", "FIRE in front of the Quick-Draw Roll: the drawn bullet's element %s" % (el if el != "" else "(none fired)"))
	M._w_put(h, 0, "front", [])


func _count(K, i: int) -> int:
	return K.shots.filter(func(p): return int(p["skill"]) == i).size()


## One tap of the Spell-Shot at `at`, the cylinder full: the bullet it fired, or {}.
func _tap(K, at: Vector2) -> Dictionary:
	K.loaded = SS.TUNE["shots"]
	K.reload_t = 0.0
	K.swing_t = 0.0
	K._use_basic(at)
	var t := 0.0
	while K.loaded == SS.TUNE["shots"] and t < 1.0:
		await _run(0.02)
		t += 0.02
	return K.shots.back() if K.loaded < SS.TUNE["shots"] and not K.shots.is_empty() else {}


## STOPPED AT A WALL: a spell-shot at the Muffled Bell (its tile no one may stand on) rings it; one at a barrel breaks it (the bell and
## barrel checks' own ways of aiming: check_bell_shots.gd, check_barrel_shots.gd).
func _at_walls(K) -> void:
	_clear()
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
			K.loaded = SS.TUNE["shots"]
			K.reload_t = 0.0
			var rang: bool = await bs._fire(0, from, mu, -1)
			_line(rang, "a spell-shot at the Muffled Bell (at %s, walkable %s) from %s: %s" % [mu, h._clear(mu.x, mu.y), from, "it rings" if rang else "NOTHING"])
			bs._sleep()
	var BB = load("res://scripts/check_barrel_shots.gd")
	var bb = BB.new()
	bb.M = M
	bb.h = h
	# (a barrel or an urn on a tile no one may stand on, a shot stopping at that tile: the case of yesterday's mend)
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
	K.loaded = SS.TUNE["shots"]
	K.reload_t = 0.0
	var walk: bool = h._clear(at.x, at.y)
	var broke: bool = await bb._fire(pick, from2, at)
	_line(broke and not walk, "a spell-shot at the %s at %s (its tile walkable %s: the shot stops there) from %s: %s" % [pick["kind"], at, walk, from2, "it breaks" if broke else "NOTHING"])
