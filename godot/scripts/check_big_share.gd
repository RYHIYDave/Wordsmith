## WHAT ONE WHOLE SWIPE AND HOLD TAKES (`--only=bigshare --heroes=<folder> --levels=5,10,20 --shots=<dir>`, WS_REAL=1): real heroes (tools/real_hero.sh: hero_<cls>_1_<level>.json in the folder, else
## checks/real_heroes_check.json), each on a floor of his level; his big move once by the hold itself, let go at its third step (a channel: held to its end; the Tinkerer's: her laser drawn over them till it has
## all the locks it can), at one middle-sized enemy of the place and at six close together, of the best of three distances, five times each: all they lose in seven seconds, words and burning with it, as a share
## of one such enemy's life there. A line each, BIGSHARE, and beside it his plain tap's hit, criticals counted.
extends "res://scripts/check_hits.gd"

const AT := {5: "canyon", 10: "canyon", 20: "canyon"}
const ALL := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
var _from := Vector2.ZERO
var _life := 1.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M._touch != null:
		M._touch.on = false
	for ns in M._arg("levels").split(",", false):
		var n := int(ns)
		for cls in (M._arg("cls").split(",", false) if M._arg("cls") != "" else PackedStringArray(ALL)):
			seed(77)
			await _ready_him(cls, n, AT.get(n, "canyon"))
			var file := "%s/hero_%s_1_%d.json" % [M._arg("heroes"), cls, n]
			var whose := "kept"
			if M._arg("heroes") != "" and FileAccess.file_exists(file):
				var was: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(file))
				was["real"] = true
				M.set_class(cls, true)
				SaveT.restore_run(M, was)
				await M.go_to(M.place, "down")
				await M._wait(1.0)
				whose = "played"
			M.loot.derive()
			M._kit_look()
			h.unhurt = true
			await _one(cls, n, whose)
	print("BIGSHARE DONE")


func _one(cls: String, n: int, whose: String) -> void:
	var mgr = M._monsters
	# (the middle-sized of the place: the middle one of them by life)
	var lives := {}
	for m in mgr.list:
		if is_instance_valid(m) and str(m.def.get("size", "")) == "medium" and not m.elite and not m.boss:
			lives[m.kind] = m.max_life
	var kinds: Array = lives.keys()
	kinds.sort_custom(func(a, b): return lives[a] < lives[b])
	if kinds.is_empty():
		print("BIGSHARE %s %d: no middle-sized one there: %s" % [cls, n, str(mgr.list.map(func(m): return [m.kind, m.def.get("size", "")]))])
		return
	var kind_: String = kinds[kinds.size() / 2]
	# (its hordes stay away: nobody else takes a shot meant for these)
	mgr.horde = null
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	_open()
	var crit: float = 1.0 + minf(1.0, float(h.stats["crit_chance"]) / 100.0) * float(h.stats["crit_mult"]) / 100.0
	var out := {}
	for many in [1, 6]:
		var best := 0.0
		var best_own := 0.0
		var said := ""
		for off in [1.5, 2.5, 4.0]:
			var sum := 0.0
			var own := 0.0
			var locks := 0
			for k in 5:
				var got: Array = await _swipe(kind_, many, off)
				sum += got[0] / 5.0
				own += got[2] / 5.0
				locks = maxi(locks, got[1])
			if sum > best:
				best = sum
				best_own = own
				said = "%.1f off%s" % [off, ", %d locks" % locks if locks > 0 else ""]
		out[many] = [best, said, best_own]
	var life: float = _life
	var tap: float = h.avg_hit(0, 1.0)
	print("BIGSHARE %s" % JSON.stringify({"cls": cls, "n": n, "hero": whose, "level": M.loot.level, "foe": kind_, "life": roundi(life), "one": snappedf(out[1][0] / life, 0.01), "six": snappedf(out[6][0] / life, 0.01),
		"one_own": snappedf(out[1][2] / life, 0.01), "six_own": snappedf(out[6][2] / life, 0.01), "crit": snappedf(crit, 0.01), "tap": roundi(tap * crit), "tap_plain": roundi(tap), "aps": snappedf(float(h.stats["aps"]), 0.01), "swipe_hit": roundi(h.avg_hit(2, preload("res://scripts/aimed.gd").of_tap(h))), "ones": out[1][1], "sixs": out[6][1],
		"words": [h.loadout.fronts(2), h.loadout.behinds(2)], "talents": h.talents, "key": h.big.key if h.big != null else ""}))


## Open floor for him, as near as there is any.
func _open() -> void:
	# (wide open first; a floor of narrow ways has a strip of it; the first rings alone left him at the stairs, the enemy in the rock)
	for wide in [2, 1]:
		for r in maxi(h.map.w, h.map.h):
			if _open_at(r, wide):
				return
	print("BIGSHARE no open floor")
	_from = h.world


func _open_at(r: int, wide: int) -> bool:
	var c0 := Vector2i(h.world.floor())
	for y in range(-r, r + 1):
		for x in range(-r, r + 1):
			if maxi(absi(x), absi(y)) != r:
				continue
			var c := c0 + Vector2i(x, y)
			var clear := true
			for yy in range(-wide, wide + 1):
				for xx in range(-1, 7):
					if clear and (not h.map.open_at(c.x + xx, c.y + yy) or not h._clear(c.x + xx + 0.5, c.y + yy + 0.5)):
						clear = false
			if clear:
				_from = Vector2(c) + Vector2(0.5, 0.5)
				print("BIGSHARE stands at %s, %d wide" % [_from, wide * 2 + 1])
				return true
	return false


## One swipe and hold; [what they all lost, how many locks].
func _swipe(kind_: String, many: int, off: float) -> Array:
	var mgr = M._monsters
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	if h.wakes != null:
		h.wakes.list.clear()
	h.world = _from
	h._place()
	h.aim_hold.clear()
	if h.kit != null:
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0
	h._lunge_cd = 0.0
	h.life = h.max_life
	h.mana = h.max_mana
	h._turn(Vector2.RIGHT)
	var foes: Array = []
	var spots: Array = []
	for k in many:
		var at: Vector2 = _from + Vector2.RIGHT * off + (Vector2.ZERO if k == 0 else Vector2.from_angle(TAU * k / 5.0 + 0.3) * 0.95)
		var m = mgr.call_up(kind_, at, 900, Vector2.LEFT)
		_life = m.max_life
		m.max_life = 1e8
		m.life = 1e8
		foes.append(m)
		spots.append(at)
	await M._wait(0.2)
	var Mon := preload("res://scripts/monster.gd")
	Mon.trace = {}
	Mon.tracing = true
	var uses0: Array = h.uses.duplicate()
	h.aim_hold.start(Vector2.RIGHT, "touch", off)
	var t := 0.0
	var locks := 0
	var held := true
	var over := 0.0
	while over < 7.0 and t < 16.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		for m in mgr.list.duplicate():
			if not foes.has(m):
				mgr.take_off(m)
		for k in many:
			foes[k].world = spots[k]
			foes[k]._cd = 9.0
			foes[k]._t = 0.0
		if held and h.big != null and h.big.held():
			var charge: bool = str(h.big.D["kind"]) == "charge"
			if h.big.get("locks") != null:
				# (the laser over them all, over and over)
				if many > 1:
					var a: Vector2 = spots[int(h.big.t / 0.22) % many] - _from
					h.aim_hold.aim(a, -1.0, a.length())
				locks = maxi(locks, h.big.locks.size())
				if h.big.t > 4.5 or locks >= 8:
					held = false
			elif charge and h.big.steps >= 3:
				held = false
			if not held:
				h.aim_hold.let_go()
		elif t > 0.6 and (h.big == null or not h.big.held()):
			over += dt
	var lost := 0.0
	for m in foes:
		if is_instance_valid(m):
			lost += 1e8 - m.life
	Mon.tracing = false
	if M._arg("say") != "":
		print("BIGTRACE %s %d off %.1f many %d lost %d uses %s: %s" % [h.cls, M.loot.level, off, many, int(lost), str(range(3).map(func(i): return h.uses[i] - uses0[i])), str(Mon.trace)])
	var own := 0.0
	for key in Mon.trace:
		if str(key).begins_with("move 2 ") and not str(key).ends_with("(over time)"):
			own += float(Mon.trace[key])
	return [lost, locks, own]
