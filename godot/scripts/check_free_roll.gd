## THE ROLL IS FREE, CHECKED (free_roll.gd; `--only=freeroll --swipeholdall=1 --shots=<dir>`; `--of=<hero>,<hero>` only those; `--frpart=<part>`). A line a step (FREEROLL nn OK or
## WRONG). The parts:
##   plain   every hero on a long bare floor: ten rolls in a row, and ten times a roll and a run on at once, against one who only runs as long; the same hasted and chilled; how
##           long from roll to roll, how much of it untouched, a swipe made early in a roll kept, and a blow rolled through counted as one dodged, once.
##   sheet   where he was, a picture a frame, as he ran, rolled, and rolled and ran on: <dir>/<hero>_way.json, for tools/free_roll_sheet.py; and his pictures along the way
##   strip   every second picture of a roll out of a run and of one out of a blow, at the phone's size, from two sides: <dir>/<hero>_roll.png
extends "res://scripts/check_big.gd"

const Free := preload("res://scripts/free_roll.gd")
const OLD := ["warrior", "ranger", "mage", "tinkerer", "demon", "brawler"]
const NEW := ["necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
var _bare: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FREEROLL %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func heroes() -> PackedStringArray:
	return M._arg("of").split(",") if M._arg("of") != "" else PackedStringArray(OLD + NEW)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	_line(RollT.FREE and SH.on and Aimed.ON, "one switch, --swipeholdall=1: the roll is free")
	var part: String = M._arg("frpart") if M._arg("frpart") != "" else "plain"
	for c in heroes():
		await call("_" + part, c)
	print("FREEROLL DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## A long bare floor through the middle of the place: the tiles of nine rows all plain floor, nothing standing on them.
func _bare_floor() -> void:
	var map = h.map
	var y0: int = map.h / 2
	for y in range(y0 - 6, y0 + 7):
		for x in range(1, map.w - 1):
			var i: int = y * map.w + x
			map.tiles[i] = 1
			map.shut[i] = 0
			if i < map.step.size():
				map.step[i] = 0
	h.world = Vector2(3.5, y0 + 0.5)
	h.face = Vector2(1, 0)


func _hero(c: String, talents: Array = []) -> void:
	await ready(c, talents)
	h.unhurt = false
	h.life = h.max_life
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	_home()
	await M.get_tree().process_frame


func _home() -> void:
	h.world = Vector2(4.5, h.map.h / 2 + 0.5)
	h.face = Vector2(1, 0)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_roll = Vector2.INF
	if h.roll != null:
		h.roll.stop()


const EAST := Vector2(1, 0)
func _run_on(on: bool) -> void:
	h.auto_dir = Iso.to_screen(1.0, 0.0).normalized() if on else Vector2.ZERO


func _tick() -> float:
	await M.get_tree().process_frame
	return M.get_process_delta_time()


## Ten rolls, `rest` seconds of running after each (less than 0: no stick at all); {far, secs, each, safe}.
func _ten(rest: float, times := 10) -> Dictionary:
	_home()
	await _tick()
	_run_on(rest >= 0.0)
	var from: Vector2 = h.world
	var r0: int = h.roll.rolls
	var t := 0.0
	var safe := 0.0
	var starts: Array = []
	var way: Array = []
	var pause := 0.0
	h.auto_roll = h.world + EAST * 3.0
	while t < 60.0:
		var was: int = h.roll.rolls
		var dt := await _tick()
		t += dt
		safe += minf(dt, h._invuln)
		way.append([snappedf(t, 0.0001), snappedf(h.world.x - from.x, 0.001), h.roll.busy()])
		if h.roll.rolls > was:
			starts.append([t, h.world.x - from.x])
		if h.roll.rolls - r0 >= times and not h.roll.busy():
			if rest <= 0.0 or pause >= rest:
				break
		if h.roll.rolls - r0 < times:
			if rest <= 0.0:
				h.auto_roll = h.world + EAST * 3.0
		if not h.roll.busy():
			pause += dt
			if rest > 0.0 and pause >= rest and h.roll.rolls - r0 < times:
				h.auto_roll = h.world + EAST * 3.0
				pause = 0.0
		else:
			pause = 0.0
	_run_on(false)
	return {"far": h.world.x - from.x, "secs": t, "each": (float(starts[-1][0]) - float(starts[0][0])) / maxf(1.0, starts.size() - 1.0), "safe": safe / maxf(0.001, t), "way": way}


func _runs(secs: float) -> Dictionary:
	_home()
	await _tick()
	_run_on(true)
	var from: Vector2 = h.world
	var t := 0.0
	var way: Array = []
	while t < secs - 0.0001:
		t += await _tick()
		way.append([snappedf(t, 0.0001), snappedf(h.world.x - from.x, 0.001), false])
	_run_on(false)
	return {"far": h.world.x - from.x, "secs": t, "way": way}


func _plain(c: String) -> void:
	_bare_floor()
	await _hero(c)
	var rows: Array = []
	var ok := true
	var said := ""
	for how in ["as he is", "hasted by half", "chilled by 30"]:
		h.haste = 50.0 if how == "hasted by half" else 0.0
		h.haste_t = 1e6 if how == "hasted by half" else 0.0
		h.chill_k = 0.3 if how.begins_with("chilled") else 0.0
		h.chill_t = 1e6 if how.begins_with("chilled") else 0.0
		var pace: float = h.walk_pace()
		var run_: Dictionary = await _runs(2.0)
		var ran: float = float(run_["far"]) / float(run_["secs"])
		var row: Array = []
		for rest in [-1.0, 0.0, 0.1, 0.3]:
			var got: Dictionary = await _ten(rest, 10 if how == "as he is" else 4)
			var pct: float = 100.0 * float(got["far"]) / (ran * float(got["secs"]))
			row.append(snappedf(pct, 0.1))
			ok = ok and pct <= 100.0
			if how == "as he is" and rest < 0.0:
				var each_far: float = float(got["far"]) / 10.0
				said = "%.2f tiles a roll, %.2f s from roll to roll, untouched %.0f of 100 of it" % [each_far, got["each"], 100.0 * float(got["safe"])]
				ok = ok and each_far >= 2.15 and each_far <= 2.65 and float(got["each"]) <= 0.62 and float(got["safe"]) <= 0.5
		rows.append("%s (%.2f tiles a second) %s" % [how, pace, str(row)])
	h.haste = 0.0
	h.haste_t = 0.0
	h.chill_t = 0.0
	_line(ok, "%s: %s; how far he comes for every 100 of one who only runs: ten rolls, ten with the stick held, ten with 0.1 and with 0.3 s of running after each: %s" % [c, said, "; ".join(rows)])
	# (a swipe kept, however early; the getting up; a blow rolled through)
	_home()
	await _tick()
	var r0: int = h.roll.rolls
	h.auto_roll = h.world + EAST * 3.0
	await _tick()
	await _tick()
	h.auto_roll = h.world - EAST * 3.0
	await _run(0.62)
	var kept: bool = h.roll.rolls == r0 + 2 and h.roll.busy() and (h.roll.mv["dir"] as Vector2).x < -0.9
	_run_on(true)
	while h.roll.busy() and h.roll.active():
		await _tick()
	var up := 0.0
	var stood: Vector2 = h.world
	while h.world.distance_to(stood) < 0.02 and up < 1.0:
		up += await _tick()
	_run_on(false)
	_home()
	await _tick()
	var a = _foe_at(h.world + Vector2(1.4, 1.2))
	var b = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != a and not m.boss and not m.elite:
			b = m
			break
	var k0: int = h.roll.through
	h.auto_roll = h.world + EAST * 3.0
	await _tick()
	await _tick()
	var life0: float = h.life
	h.hurt_by(20.0, "phys", [], {}, a)
	h.hurt_by(20.0, "phys", [], {}, a)
	h.hurt_by(20.0, "phys", [], {}, b)
	h.trap_by = "a spike trap"
	h.hurt(20.0, true)
	h.trap_by = ""
	var two: bool = h.roll.through == k0 + 2 and is_equal_approx(h.life, life0)
	while h.roll.busy() and float(h.roll.mv["t"]) < float(Free.PLAIN["safe"]) + 0.03:
		await _tick()
	h.hurt_by(20.0, "phys", [], {}, a)
	var late: bool = h.roll.busy() and h.life < life0 and h.roll.through == k0 + 2
	await _run(0.6)
	_line(kept and up <= 0.18 + 1.0 / 30.0 and two and late, "%s: a swipe made at the start of a roll is kept and made as he is up %s; he runs %.2f s after the roll (with the frame it takes); one struck at by two of them early in it: two blows rolled through (%s), the trap's no dodge; struck late in it he is hurt %s"
		% [c, str(kept), up, str(two), str(late)])
	for m in [a, b]:
		if m != null and is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	h.life = h.max_life


func _sheet(c: String) -> void:
	_bare_floor()
	await _hero(c)
	var out := {"hero": c, "pace": h.walk_pace()}
	var rolls_: Dictionary = await _ten(-1.0)
	out["rolls"] = rolls_
	out["rolls and runs"] = await _ten(0.25)
	out["runs"] = await _runs(maxf(float(rolls_["secs"]), float(out["rolls and runs"]["secs"])))
	var f := FileAccess.open("%s/%s_way.json" % [dir, c], FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	_line(true, "%s: his way kept" % c)
