## THE RANGER IS BOW AND TRAPS, CHECKED, MEASURED AND PICTURED (heroes/ranger_bow.gd):
##   --only=rangerbow --shots=<ABS dir> --phone=1266x585 --touch=1 [--part=rules|power|tree|film]   (rules when not given)
## rules: with the switch off, his tree as it was; on, the three in their places, no companion, no Pack Collar, a saved Ranger's points
##   back and told once; each of the three doing what its card says, on floor 3 among its own.
## power: how hard he hits, the switch off and on, the same points, the same playing (floor 10).
## tree: his tree and its three cards as the phone shows them. film: some 15 seconds of the three (with --write-movie).
## Lines RANGERBOW ...; the last RANGERBOW DONE: n, m WRONG.
extends "res://scripts/check_brawler2.gd"

const Words := preload("res://scripts/words.gd")
const RB := preload("res://scripts/heroes/ranger_bow.gd")
const OLD := ["huntcompanion", "wildcompanion", "rally"]


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("RANGERBOW %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _snap(name: String) -> void:
	await M._snap("%s/%s.png" % [dir, name])


func _switch(on: bool) -> void:
	RB.RANGER_BOW_TRAPS = on
	Talents.D = {}
	Talents.ready_up()


func _take(list: Array) -> void:
	h.talents = list.duplicate()
	h.talents_changed()
	h.swap()
	K = h.kit


func _ids() -> Array:
	return (Talents.tree("ranger")["talents"] as Array).map(func(t): return t["id"])


## A plain bow of so much damage, so that the numbers are not all roundings.
func _bow_of(lo: float, hi: float) -> void:
	var it: Dictionary = (M.loot._starters["ranger"] as Dictionary).duplicate(true)
	it["mods"] = [["dmgMin", lo], ["dmgMax", hi]]
	M.loot.gear["mainhand"] = it
	M.loot.derive()


func _floor(name: String) -> void:
	M.go_to(name, "down")
	await M._wait(1.6)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 50.0
	K = h.kit


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.set_class("ranger", true)
	M.loot.level = 50
	M.loot.taught = true
	M.loot.ring_lit = true
	M.loot.word_tried = true
	_bow_of(18.0, 30.0)
	K = h.kit
	var part: String = M._arg("part")
	if part == "power":
		await _power()
	elif part == "tree":
		await _tree_pics()
	elif part == "film":
		await _film()
	else:
		await _rules()
	print("RANGERBOW DONE: %d, %d WRONG %s" % [n, bad.size(), bad])


# --- THE RULES ---

func _room(count: int) -> void:
	await _floor("floor3")
	var best := -1
	home = h.world
	# (away from the boss's own place)
	var bosses: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss).map(func(m): return m.world)
	# (where there is the most open floor before him, among the rooms' middles)
	for r in M.map.rooms:
		var at := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		if not h._clear(at.x, at.y) or bosses.any(func(b): return b.distance_to(at) < 14.0):
			continue
		var open := 0
		for x in range(-7, 8):
			for y in range(-7, 8):
				if h._clear(at.x + x, at.y + y):
					open += 1
		if open > best:
			best = open
			home = at
	h.world = home
	h._place()
	way = Vector2(1, 0)
	var keep: Array = []
	var all: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.state != "rise" and m.h2 == null and not bool(m.def.get("ranged", false)))
	all.sort_custom(func(a, b) -> bool: return a.world.distance_to(home) < b.world.distance_to(home))
	keep = all.slice(0, count)
	for o in M._monsters.list:
		if is_instance_valid(o) and not keep.has(o):
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(o): return keep.has(o))
	pack = keep
	print("RANGERBOW floor 3: %s, open %d" % [pack.map(func(m): return m.kind), best])
	await M._wait(0.3)


## All set out afresh: him at the room's middle, each of the pack `at` (along his way, to its left), the rest far off.
func _lay_out(at: Array) -> void:
	h.world = home
	h._place()
	h._turn(way)
	K.clear()
	K.swing_t = 0.0
	K.bow.told = {"rip": 0, "leap": 0, "cross": 0, "carry": 0}
	var left := Vector2(way.y, -way.x)
	for i in pack.size():
		var m = pack[i]
		m.max_life = 1000000.0
		m.life = 1000000.0
		m.seen = true
		_put(m, home + (way * float(at[i][0]) + left * float(at[i][1]) if i < at.size() else -way * 30.0))
	await M.get_tree().process_frame


## One arrow of his from `from` toward `at`, as his Shot makes it.
func _loose(from: Vector2, at: Vector2) -> void:
	K._deliver(0, from, at, 1.0, true)


func _lost(i: int) -> float:
	return 1000000.0 - float(pack[i].life)


func _rules() -> void:
	# (the switch off: his tree as it was)
	_line(preload("res://scripts/heroes/ranger_bow.gd").RANGER_BOW_TRAPS == (M._arg("rangerbow") == "1"), "the switch RANGER_BOW_TRAPS is as this run was asked for, off unless --rangerbow=1")
	_switch(false)
	var off := _ids()
	_line(OLD.all(func(x): return off.has(x)) and not RB.IDS.any(func(x): return off.has(x)), "off: the companions and Rally in his tree, none of the three new")
	var at_off := {}
	for t in Talents.tree("ranger")["talents"]:
		at_off[t["id"]] = [t["at"], t["big"], t["path"]]
	_switch(true)
	var on := _ids()
	var same := on.size() == off.size()
	for o in OLD:
		var t: Dictionary = Talents.of("ranger", RB.NODES[o]["id"])
		same = same and not t.is_empty() and str([t["at"], t["big"], t["path"]]) == str(at_off[o])
	_line(same and not OLD.any(func(x): return on.has(x)), "on: %d talents as before, the three new where the three old stood, none of the old" % on.size())
	_line(Talents.take_problem("ranger", 50, ["fleet", "windrunner"], "leapingtraps") == "" and Talents.take_problem("ranger", 50, ["keeneye", "venom"], "barbedarrows") == ""
		and Talents.take_problem("ranger", 50, ["fleet", "windrunner", "leapingtraps"], "trapshot") == "" and Talents.take_problem("ranger", 50, ["fleet", "windrunner"], "trapshot") != "",
		"each can be taken after the one its line comes from, and not before")
	# (a saved Ranger)
	var saved := {"cls": "ranger", "talents": ["fleet", "windrunner", "wildcompanion", "rally", "keeneye", "venom", "huntcompanion"], "picks": {}}
	M.slot_note = []
	var mended := RB.mend_save(M, saved)
	M.restore_talents(saved)
	var note: Array = M.slot_note.duplicate()
	var again := RB.mend_save(M, {"cls": "ranger", "talents": h.talents.duplicate()})
	_line(mended and h.talents == ["fleet", "windrunner", "keeneye", "venom"] and Talents.points(50) - Talents.spent("ranger", h.talents) == 6 and not again and M.slot_note == note,
		"a saved Ranger with all three: %s kept, 6 points to spend (3 before); told \"%s\"; his next save, nothing told" % [h.talents, " ".join(note)])
	M.say_slot_note()
	_line(M.loot.msgs.any(func(x): return x["text"] == RB.TOLD) and M.slot_note.is_empty(), "the lines are in the feed, once")
	# (no companion, no Pack Collar)
	_line(M._companions.wanted().is_empty(), "no companion wanted")
	var collar := 0
	for q in 4000:
		var it = M.loot.make_pool_unique("amulet")
		if it != null and it.get("unique") == "packcollar":
			collar += 1
	_switch(false)
	var collar_off := 0
	for q in 4000:
		var it = M.loot.make_pool_unique("amulet")
		if it != null and it.get("unique") == "packcollar":
			collar_off += 1
	_take(["keeneye", "venom", "huntcompanion"])
	_line(collar == 0 and collar_off > 0 and M._companions.wanted().size() == 1, "of 4000 amulets the Pack Collar %d times on, %d off; off, his companion is wanted again" % [collar, collar_off])
	_switch(true)
	_take([])
	await _room(5)
	if pack.size() < 5:
		_line(false, "floor 3 has no five to set out (%d)" % pack.size())
		return
	seed(7)
	h.stats["crit_chance"] = 0.0
	# --- BARBED ARROWS: two in, the third rips them out; the one 1.5 beside struck by that alone; without it, neither
	var lost: Array = []
	for with in [[], ["keeneye", "venom", "barbedarrows"]]:
		_take(with)
		h.stats["crit_chance"] = 0.0
		await _lay_out([[4.0, 0.0], [4.0, 1.6], [4.0, -3.4]])
		var stuck := []
		for q in 3:
			_loose(h.world, pack[0].world)
			await _run(0.45)
			stuck.append(K.bow.barbs[0]["list"].size() if not K.bow.barbs.is_empty() else 0)
		await _run(0.3)
		lost.append([_lost(0), _lost(1), _lost(2), stuck, K.bow.told["rip"]])
	_line(lost[0][1] == 0.0 and lost[1][4] == 1 and lost[1][3] == [1, 2, 0] and lost[1][1] > 0.0 and lost[1][2] == 0.0 and lost[1][0] > lost[0][0] * 1.25,
		"Barbed Arrows: arrows in it after each %s; three arrows %d, with it %d; the one beside %d (0 without); one 3.4 tiles off %d" % [lost[1][3], lost[0][0], lost[1][0], lost[1][1], lost[1][2]])
	# --- LEAPING TRAPS: a trap by the first bursts, and leaps on the second, out of its reach
	lost = []
	for with in [[], ["fleet", "windrunner", "leapingtraps"]]:
		_take(with)
		h.stats["crit_chance"] = 0.0
		await _lay_out([[3.0, 0.0], [6.5, 1.0]])
		K._lay_trap(2, pack[0].world, 1.2)
		await _run(1.2)
		lost.append([_lost(0), _lost(1), K.bow.told["leap"]])
	_line(lost[0][0] > 0.0 and lost[0][1] == 0.0 and lost[1][1] > 0.0 and lost[1][2] == 1, "Leaping Traps: its burst %d on the first; the leap on the second %d (0 without), one leap" % [lost[1][0], lost[1][1]])
	_take(["fleet", "windrunner", "leapingtraps"])
	h.stats["crit_chance"] = 0.0
	await _lay_out([[3.0, 0.0]])
	K._lay_trap(2, pack[0].world, 1.2)
	await _run(1.2)
	_line(K.bow.told["leap"] == 1 and _lost(0) > lost[1][0] * 1.5, "one enemy alone: it leaps on that one (%d in all)" % _lost(0))
	# --- TRAP SHOT: an arrow over a trap with nobody on it: it bursts, wider, and the arrow bursts on what it hits
	lost = []
	for with in [[], ["fleet", "windrunner", "leapingtraps", "trapshot"]]:
		_take(with)
		h.stats["crit_chance"] = 0.0
		await _lay_out([[7.0, 0.0], [7.0, 1.7], [2.5, 2.7]])
		K._lay_trap(2, home + way * 2.5, 1.2)
		await _run(0.2)
		_loose(h.world, pack[0].world)
		await _run(1.4)
		lost.append([_lost(0), _lost(1), _lost(2), K.bow.told["cross"], K.bow.told["carry"], K.traps.size()])
	_line(lost[0][1] == 0.0 and lost[0][2] == 0.0 and lost[0][5] == 1 and lost[1][3] == 1 and lost[1][4] == 1 and lost[1][5] == 0 and lost[1][1] > 0.0 and lost[1][2] > 0.0,
		"Trap Shot: the trap set off by the arrow; one 2.7 from it, out of a trap's 2 tiles, %d; the one hit %d (%d without), the one beside it %d (0 without)" % [lost[1][2], lost[1][0], lost[0][0], lost[1][1]])


# --- HOW HARD HE HITS ---

## He plays the same way whatever he has: shoots the nearest as fast as he can, sends his hold up whenever it is ready, and rolls away
## from the nearest whenever a roll is ready. Six of floor 10's own, awake, after him, that cannot die. Damage a second over four times 30 s (`--rows=0,1`: those alone).
func _play(secs: float) -> float:
	for m in pack:
		m.max_life = 1e9
		m.life = 1e9
	h.world = home
	h._place()
	K.clear()
	K.charges[2] = K.max_charges[2]
	K.cd = [0.0, 0.0, 0.0]
	for i in pack.size():
		pack[i].world = home + Vector2(cos(i * TAU / 6.0), sin(i * TAU / 6.0)) * 5.0
		if not h._clear(pack[i].world.x, pack[i].world.y):
			pack[i].world = home + Vector2(1.5, 0)
		pack[i]._place()
	var t := 0.0
	var since := 0.0
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		since += dt
		h.life = h.max_life
		h.mana = h.max_mana
		var near = pack[0]
		for m in pack:
			if m.world.distance_to(h.world) < near.world.distance_to(h.world):
				near = m
		h.touch_aim[0] = near.world
		h.touch_aim[1] = near.world
		h.auto_attack = true
		h.auto_whirl = float(K.cd[1]) <= 0.0
		if int(K.charges[2]) > 0 and since > 1.2:
			since = 0.0
			# (away from the nearest, the way with the most floor)
			var best := Vector2.INF
			var bs := -1e9
			for a in 16:
				var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
				var go := 0.0
				while go < 3.4 and h._clear(h.world.x + w.x * go, h.world.y + w.y * go):
					go += 0.3
				var s: float = go - w.dot((near.world - h.world).normalized()) * 1.5 - (h.world + w * go).distance_to(home) * 0.3
				if s > bs:
					bs = s
					best = h.world + w * 3.4
			h.auto_lunge = best
	h.touch_aim.clear()
	h.auto_whirl = false
	var sum := 0.0
	for m in pack:
		sum += 1e9 - float(m.life)
	return sum / t


## One round of it: `many` fresh ones about him, his dice from `sd`.
func _round(kind: String, many: int, secs: float, sd: int) -> float:
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.queue_free()
	M._monsters.list.clear()
	pack = []
	# (nothing of the last round's left in the air: a volley still falling killed the next one's before it began)
	K.clear()
	for i in many:
		var m = M._monsters.call_up(kind, home + Vector2(cos(i * TAU / 6.0), sin(i * TAU / 6.0)) * 4.0, 900 + i, Vector2(1, 0))
		m.xp = 0
		m.max_life = 1e9
		m.life = 1e9
		m.seen = true
		pack.append(m)
	await M._wait(0.6)
	seed(sd)
	return await _play(secs)


func _power() -> void:
	# (four times over, each its own seed, and their middle: one alone swings by a fifth with where he happens to run)
	var secs := 30.0
	var seeds := [11, 12, 13, 14]
	await _floor("floor10")
	var kinds := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind):
			kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
	var kind := ""
	for k in kinds:
		if kind == "" or kinds[k] > kinds[kind]:
			kind = k
	# (the same one each run, where the floor has it: one that walks up and strikes)
	if M._monsters._plain.has("drowned"):
		kind = "drowned"
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	var big = null
	for r in M.map.rooms:
		var at := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		if h._clear(at.x, at.y) and (big == null or float(r["w"]) * float(r["h"]) > float(big["w"]) * float(big["h"])):
			big = r
			home = at
	h.world = home
	h._place()
	print("RANGERBOW POWER floor 10, %s, level 50, a bow of 18 to 30, no words, four times %d s each" % [kind, secs])
	var eye := ["keeneye", "venom"]
	var wind := ["fleet", "windrunner"]
	var rows := [
		["neither", eye + wind, eye + wind],
		["hunting / Barbed Arrows", eye + ["huntcompanion"], eye + ["barbedarrows"]],
		["wild / Leaping Traps", wind + ["wildcompanion"], wind + ["leapingtraps"]],
		["both companions / both", eye + wind + ["huntcompanion", "wildcompanion"], eye + wind + ["barbedarrows", "leapingtraps"]],
		["wild and Rally / Leaping, Trap Shot", wind + ["wildcompanion", "rally"], wind + ["leapingtraps", "trapshot"]],
		["all three / all three", eye + wind + OLD, eye + wind + RB.IDS],
		["ten points", eye + wind + OLD + ["quickdraw", "longshot", "lightstep"], eye + wind + RB.IDS + ["quickdraw", "longshot", "lightstep"]],
	]
	var ok := true
	var rows_asked: String = M._arg("rows")
	for ri in rows.size():
		if rows_asked != "" and not rows_asked.split(",").has(str(ri)):
			continue
		var r: Array = rows[ri]
		for many in [1, 6]:
			if M._arg("many") != "" and int(M._arg("many")) != many:
				continue
			var got: Array = []
			for on in [false, true]:
				_switch(on)
				_take(r[2] if on else r[1])
				var sum := 0.0
				for sd in seeds:
					sum += await _round(kind, many, secs, sd) / seeds.size()
				got.append(sum)
				if on:
					print("RANGERBOW POWER   (%s)" % K.bow.told)
			print("RANGERBOW POWER %s, %d enemies: %.0f a second before, %.0f after (%+.0f%%)" % [r[0], many, got[0], got[1], (got[1] / got[0] - 1.0) * 100.0])
			if r[0] != "neither" and got[1] < got[0] * 0.97:
				ok = false
	_line(ok, "with the three he hits at least as hard as with the companions, at every step")


# --- HIS TREE AS THE PHONE SHOWS IT ---

func _tree_pics() -> void:
	_switch(true)
	if not M.is_home(M.place):
		await _floor("town")
	_take(["fleet", "windrunner", "leapingtraps", "keeneye", "venom", "barbedarrows"])
	var inv = M._inv
	inv.open_on(0)
	await M._wait(0.4)
	inv._page = "talents"
	for id in RB.IDS:
		inv._tal.sel = id
		inv.queue_redraw()
		await M._wait(0.5)
		await _snap("tree_" + id)
	_line(inv._tal.lay["at"].has("trapshot"), "the tree and the three cards pictured")


# --- THE FILM ---

## A live fight on floor 3, every move his own, asked for as a finger asks: three groups come at him, one for each talent.
func _film() -> void:
	_switch(true)
	await _room(9)
	h.walked = 50.0
	# (seven points, all spent: no TALENT button flashing; nine of the floor's own plain skeletons, so that each run films the same)
	M.loot.level = 35
	for m in pack:
		m.queue_free()
	M._monsters.list.clear()
	pack = []
	for i in 9:
		var m = M._monsters.call_up("skeleton", home + Vector2(cos(i), sin(i)) * 2.0, 900 + i, Vector2(1, 0))
		m.xp = 0
		pack.append(m)
	_take(["keeneye", "venom", "barbedarrows", "fleet", "windrunner", "leapingtraps", "trapshot"])
	h.stats["crit_chance"] = 0.0
	way = _far_way(home)
	var left := Vector2(way.y, -way.x)
	for i in pack.size():
		_park(pack[i], i)
	M._inv.visible = false
	# (the floor's name come and gone)
	await _live(3.0)
	# (1: the bow. One comes with two at its shoulders: three arrows in, all torn out, twice)
	h.world = home - way * 2.0
	h._place()
	h._turn(way)
	_come(pack[0], home + way * 4.6, 330.0)
	_come(pack[1], home + way * 5.4 + left * 1.3, 215.0)
	_come(pack[2], home + way * 5.4 - left * 1.3, 215.0)
	await _live(0.5)
	_mark("barbed")
	await _shoot(4.4, [0, 1, 2])
	# (2: the traps. Two at his feet, two more behind them: he rolls away, the trap bursts under the first and leaps on the others)
	for i in 3:
		_park(pack[i], i)
	_come(pack[3], h.world + way * 2.6 + left * 0.5, 60.0)
	_come(pack[4], h.world + way * 6.4 - left * 0.4, 45.0)
	_come(pack[5], h.world + way * 7.2 + left * 0.9, 45.0)
	await _live(0.55)
	_mark("leaping")
	h.auto_lunge = h.world - way * 3.4
	await _live(2.2)
	await _shoot(1.0, [3, 4, 5])
	# (3: both. He rolls back from three still far off, and shoots them through the trap)
	for i in range(3, 6):
		_park(pack[i], i)
	h.world = home
	K.clear()
	K.charges[2] = 2
	h._turn(way)
	_come(pack[6], h.world + way * 6.6, 330.0)
	_come(pack[7], h.world + way * 7.4 + left * 1.2, 250.0)
	_come(pack[8], h.world + way * 7.4 - left * 1.2, 250.0)
	await _live(0.35)
	_mark("trapshot")
	h.auto_lunge = h.world - way * 3.4
	await _live(0.4)
	await _shoot(2.6, [6, 7, 8])
	# (and once more, the last of them)
	h.auto_lunge = h.world - way * 1.0 + left * 3.0
	await _live(0.45)
	await _shoot(2.2, [6, 7, 8])
	_mark("end")
	await _live(0.6)
	print("RANGERBOW FILM told %s" % K.bow.told)


func _mark(name: String) -> void:
	print("RANGERBOW FILM %s frame %d told %s" % [name, Engine.get_frames_drawn(), K.bow.told])


## The way with the most floor before and behind him.
func _far_way(at: Vector2) -> Vector2:
	var best := Vector2(1, 0)
	var most := -1.0
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var fore := 0.0
		while fore < 8.0 and h._clear(at.x + w.x * fore, at.y + w.y * fore):
			fore += 0.25
		var back := 0.0
		while back < 6.0 and h._clear(at.x - w.x * back, at.y - w.y * back):
			back += 0.25
		if fore + back > most:
			most = fore + back
			best = w
	return best


func _park(m, i: int) -> void:
	if is_instance_valid(m) and not m.dead:
		_put(m, home + Vector2(-60.0 - i, 0))


func _come(m, at: Vector2, life: float) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.world = at
	m._place()
	m.max_life = life
	m.life = life
	m.seen = true
	m.speed = 1.3
	m.state = "chase"
	m._t = 0.0
	m._cd = 0.0


func _live(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


func _shoot(secs: float, whom: Array) -> void:
	var t := 0.0
	while t < secs:
		var on = null
		for i in whom:
			if is_instance_valid(pack[i]) and not pack[i].dead:
				on = pack[i]
				break
		if on != null:
			h.touch_aim[0] = on.world
			h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	h.touch_aim.erase(0)
