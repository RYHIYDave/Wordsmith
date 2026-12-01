## CHECKS: THE FLESHMANCER DROPS RUNEDUST (loot.gd FLESH_DUST, DUST_WAIT; act1/quest610.gd drop_dust with its wait;
## docs/gameplay/fleshmancer_runedust.md, part d). His words, 30 Nov 2026: “The fleshmancer boss should drop at least 1 runedust.”;
## his pick, 1 Dec 2026: “3, as the game had it (Recommended)”. The switch is off in the game: this check puts it on for itself and
## puts back what it found.
##   `--only=fleshdust --shots=<dir>` (with `--fixed-fps 30`): off, the Fleshmancer killed, no runedust, the Meldstone (today); on,
##   killed, a heap of 3 by where he fell, hidden and not taken while it waits though the hero stands on it, out at 2.75 s, taken
##   (+3, "+3 RUNEDUST"); killed again with melding open: 3, no Meldstone; an endless level of floor 5: 3; the practice room: none;
##   a minifm: none; in town, the Meldstone given and the 3: his class's two words melded at once. A line each, OK or WRONG; the
##   last line FLESHDUST: N checks, M wrong.
extends RefCounted

const Loot := preload("res://scripts/loot.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FLESHDUST %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A frame of the game's own time, the game kept running: a word the boss left and he walked over is not pressed on him (the gear
## screen opened on it would hold the game).
func _frame() -> void:
	M.loot.offer = ""
	if M._inv.visible:
		M._inv.toggle()
	await M.get_tree().process_frame


func _hold(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await _frame()
		t += M.get_process_delta_time()


## The runedust lying on this floor: quest610's things of "dust".
func _dust() -> Array:
	return M.quest610._things.filter(func(t): return t["what"] == "dust" and is_instance_valid(t["node"]))


func _stone():
	for d in M.loot._drops:
		if d["kind"] == "stone":
			return d
	return null


func _boss(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and str(m.kind) == kind:
			return m
	return null


## Down to floor 5 afresh, the hero set by its boss: the Fleshmancer, or null.
func _floor5() -> Object:
	await M.go_to("floor5", "down")
	await _hold(1.6)
	var fm = _boss("fleshmancer")
	if fm != null:
		h.world = M._free_near(fm.world + Vector2(2.5, 2.5))
		await _hold(0.6)
	return fm


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var loot = M.loot
	loot.taught = true
	loot.quest_given = true
	loot.ring_lit = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = ""
	h.walked = 5.0
	M.way_depth = 5
	if M.quest610 != null:
		M.quest610.city_seen = true
	var was: bool = Loot.FLESH_DUST
	var cost := int(Words.data()["melds"]["tune"]["fleshmancerDust"])

	# --- OFF: the game as today
	Loot.FLESH_DUST = false
	var fm = await _floor5()
	await M._d_kill(fm)
	await _hold(3.6)
	_line(fm != null and fm.dead and _dust().is_empty() and _stone() != null, "off: the Fleshmancer killed; no runedust lies (%d), the Meldstone does (%s)" % [_dust().size(), "yes" if _stone() != null else "no"])
	await M._snap(dir + "/f01_off_no_dust.png")

	# --- ON: killed, a heap of 3 by where he fell, waiting under the floor
	Loot.FLESH_DUST = true
	loot.meld = ""
	M.quest610.dust = 0
	fm = await _floor5()
	var fell: Vector2 = fm.world
	await M._d_kill(fm)
	await _hold(0.05)
	var ds: Array = _dust()
	var d: Dictionary = ds[0] if ds.size() == 1 else {}
	# (seconds since he fell, read off the heap's own clock: it was laid at -DUST_WAIT)
	var since_kill := func() -> float: return float(d["age"]) + Loot.DUST_WAIT
	_line(ds.size() == 1 and int(d.get("n", 0)) == cost and cost == 3 and Vector2(d.get("at", Vector2.INF)).distance_to(fell) < 2.0,
		"on: killed; %d heap of %d (words.json fleshmancerDust %d) by where he fell (%.2f tiles off)" % [ds.size(), int(d.get("n", 0)), cost, Vector2(d.get("at", Vector2.INF)).distance_to(fell) if not d.is_empty() else -1.0])
	if d.is_empty():
		_end(was)
		return
	# (the hero stands on it while it waits)
	h.world = d["at"]
	var waited: Array = []
	var frames := 0
	while float(d["age"]) < -0.1 and is_instance_valid(d["node"]) and frames < 200:
		frames += 1
		await _frame()
		if waited.is_empty() and float(d["age"]) > -1.0:
			waited = [since_kill.call(), d["node"]._pic.visible, M.quest610.dust]
			await M._snap(dir + "/f02_waiting_under_him.png")
	var lying: bool = _dust().size() == 1
	_line(not waited.is_empty() and not bool(waited[1]) and int(waited[2]) == 0 and lying and float(d["age"]) < 0.0,
		"hidden and not taken while it waits, the hero on it: %.2f s after the kill seen %s, runedust %d; still lying %.2f s after" % [float(waited[0]) if not waited.is_empty() else 0.0, str(waited[1]) if not waited.is_empty() else "?", int(waited[2]) if not waited.is_empty() else -1, since_kill.call()])
	# (he steps off it, out of its pull, to see it come up)
	h.world = M._free_near(d["at"] + Vector2(4.5, 0.0))
	var hidden_last := -1.0
	var first_seen := -1.0
	while is_instance_valid(d["node"]) and since_kill.call() < Loot.DUST_WAIT + 1.2:
		await _frame()
		var vis: bool = d["node"]._pic.visible
		if not vis and first_seen < 0.0:
			hidden_last = since_kill.call()
		if vis and first_seen < 0.0:
			first_seen = since_kill.call()
		if first_seen > 0.0 and since_kill.call() >= Loot.DUST_WAIT + 0.35 and since_kill.call() < Loot.DUST_WAIT + 0.35 + 0.034:
			await M._snap(dir + "/f03_bursting_up.png")
	await M._snap(dir + "/f04_heap_by_the_meldstone.png")
	# (its picture reads the age the heap had a frame before: a frame of the game's own, 1/30 s, either side)
	_line(first_seen >= Loot.DUST_WAIT and first_seen < Loot.DUST_WAIT + 0.07 and hidden_last < Loot.DUST_WAIT + 0.04 and _stone() != null,
		"out of the floor %.3f s after the kill (hidden still at %.3f s; DUST_WAIT %.2f, the Meldstone's %.2f), lying in its heap beside the Meldstone" % [first_seen, hidden_last, Loot.DUST_WAIT, Loot.STONE_WAIT])
	# (walked to: taken)
	h.world = M._free_near(d["at"] + Vector2(0.4, 0.4))
	await M._w_until(func(): return _dust().is_empty(), 3.0)
	await _hold(0.1)
	var told := false
	for f in M.fx.floaters:
		if str(f["text"]) == "+%d RUNEDUST" % cost:
			told = true
	await M._snap(dir + "/f05_taken.png")
	_line(_dust().is_empty() and M.quest610.dust == cost and told, "walked to: taken, runedust %d (+%d), \"+%d RUNEDUST\" told: %s" % [M.quest610.dust, cost, cost, told])

	# --- killed again, melding open: 3 again, no Meldstone
	loot.meld = "open"
	fm = await _floor5()
	await M._d_kill(fm)
	await _hold(3.4)
	ds = _dust()
	_line(ds.size() == 1 and int(ds[0]["n"]) == cost and _stone() == null, "killed again, the Meldstone given: %d heap of %d, Meldstone %s" % [ds.size(), int(ds[0]["n"]) if ds.size() == 1 else 0, "none" if _stone() == null else "lies"])

	# --- an endless level that is floor 5: 3
	M.endless = 1
	M.endless_floor = 5
	M.in_endless = true
	fm = await _floor5()
	if fm != null:
		await M._d_kill(fm)
	await _hold(0.2)
	ds = _dust()
	_line(fm != null and ds.size() == 1 and int(ds[0]["n"]) == cost, "an endless level, floor 5 (%s): %d heap of %d" % [fm.title if fm != null else "no Fleshmancer", ds.size(), int(ds[0]["n"]) if ds.size() == 1 else 0])
	M.in_endless = false
	M.endless = 0
	M.endless_floor = 0

	# --- the practice room (nothing drops there): none
	fm = await _floor5()
	M.practice = true
	await M._d_kill(fm)
	await _hold(0.2)
	M.practice = false
	_line(fm != null and fm.dead and _dust().is_empty(), "in the practice room (main.practice, on_kill's own return): %d heaps" % _dust().size())

	# --- a minifm killed: none
	fm = await _floor5()
	var mini = _boss("minifm")
	if mini != null:
		await M._d_kill(mini)
		await _hold(0.2)
	_line(mini != null and mini.dead and _dust().is_empty(), "a minifm (%s) killed: %d heaps" % [mini.title if mini != null else "none on the floor", _dust().size()])

	# --- in town, the Meldstone given and the 3: his class's two words melded at once
	loot.meld = "stone"
	for k in loot.words.keys():
		loot.words[k] = 0
	M.quest610.dust = cost
	await M.go_to("town", "gate")
	await _hold(1.0)
	h.world = M._spot_near(M.town.smith_at(), 1.4, h.world)
	await _hold(0.4)
	await M._key(KEY_E)
	await _hold(0.5)
	var pair: Array = loot.meldstone_words()
	var why: String = loot.meld_problem(pair[0], pair[1])
	var no: String = loot.meld_words(pair[0], pair[1], true)
	var m: String = str(loot.melded.get("word", ""))
	_line(loot.meld == "open" and why == "" and no == "" and m == Words.meld_of(pair[0], pair[1]) and int(loot.words.get(m, 0)) == 1 and M.quest610.dust == cost - 1,
		"in town, the Meldstone given (%s and %s) and his %d runedust: melded at once ('%s'): %s made, runedust %d" % [str(pair[0]).to_upper(), str(pair[1]).to_upper(), cost, why, m.to_upper(), M.quest610.dust])
	_end(was)


func _end(was: bool) -> void:
	Loot.FLESH_DUST = was
	print("FLESHDUST: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: %d" % b)
