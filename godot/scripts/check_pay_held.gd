## THE FLOOR'S PAY HELD, ITS CHECK (`--only=payheld`; loot.gd PAY_HELD, main.gd LONGER; docs/gameplay/levels_and_experience.md part f).
## His pick, 2 Dec 2026, by pop-up, for experience on the bigger floors: “Keep levels on track (Recommended)”. No pictures (nothing on
## screen changes). A line a thing, OK or WRONG; then the sum, PAYHELD.
##   1  the rule: old 3,961 / new 7,684 is 0.593; 100 / 100 is 1.0 (never more than today); no `payHeld` 1.0; `--payheld=0` 1.0; the
##      switch off and no floor longer, off; a floor longer, on.
##   2  the files: every floor<N>v3 with `payHeld`: its `old` its `from` floor's pay, its `new` its own (the boss left out of both), and
##      new × factor is old × 1.15 to within 1.
##   3  off: floor 7 laid as today (floor7v2), every monster paying its file's pay.
##   4  laid, each longer floor (2, 3, 4, 5, 7, 8, 10: FLOORS; `--payfloors=4`, only those named): every laid monster but the boss pays its file's pay × the factor, the boss his file's; a
##      stronghold wave's monster its holds.json pay; an endless level of the floor, no factor.
## (every floor now on in main.gd LONGER: "today's floor" laid with main.gd `longer_off`, that floor's switch off for the run; and a
## floor's monsters as laid set against them as the visit dealt them (main.gd visit_mdata: A FLOOR'S PACKS LAID ANEW EACH VISIT and
## NEW KINDS EACH VISIT, a pack made anew paying its new kind's file pay), not against the file as it lies)
##   5  floor 2 laid with a `payHeld` given in memory: its monsters held, the chained rare his leader's file pay.
##   6  with XP_BY_LEVEL: in the band a kill pays `m.xp` (file × factor); one over the band's top × 0.7 more; two door words × 1.2 more.
##   7  the model as one sum, no fights: from level 1, each of floors 1 to 10 paid once as laid (its monsters at their held pay, its
##      strongholds' waves, its boss) through the band rule and the curve, every longer floor on: the level coming into each of floors
##      2 to 11 in that floor's band (whole levels); and the same with them off, for the record.
extends RefCounted

const Loot := preload("res://scripts/loot.gd")
const Main := preload("res://scripts/main.gd")
## (the longer floors: 7, 8 and 10, the remade floors made longer, their `from` floor<N>v2; 2, 3, 4 and 5, the Prison's and the Ossuary,
## from floor<N>; 6, the bigger quarry, from floor6)
const FLOORS := [2, 3, 4, 5, 6, 7, 8, 10]
## (those checked laid, part 4: all of them, or `--payfloors=4` (or any of them, comma separated): only what changed)
var floors: Array = FLOORS

var M
var h
var L
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("PAYHELD %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _go(place: String) -> void:
	M.go_to(place, "start")
	await _wait(0.3)
	var t := 0.0
	while M.place != place and t < 20.0:
		await _wait(0.2)
		t += 0.2
	await _wait(0.6)


func _json(path: String) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string(path))


## A place's monsters as this visit dealt them (main.gd visit_mdata), else its file `fd`'s.
func _dealt(place: String, fd: String) -> Dictionary:
	if M.visit_place == place and not (M.visit_mdata as Dictionary).is_empty():
		return M.visit_mdata
	return _json("res://assets/%s/monsters.json" % fd)


## The pay of a floor's file, the boss left out.
static func _pay(mons: Array) -> float:
	var s := 0.0
	for m in mons:
		if not bool(m.get("boss", false)):
			s += float(m.get("xp", 0.0))
	return s


## Each laid monster of the file (by its id) against what it pays now: {all, held, boss, wrong: [...]}.
func _laid_against(mdata: Dictionary, f: float) -> Dictionary:
	var by_id := {}
	for m in mdata["monsters"]:
		by_id[int(m["id"])] = m
	var out := {"all": 0, "held": 0, "boss": 0, "wrong": []}
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.summoned or not by_id.has(int(o.id)) or o.chained != 0:
			continue
		var rec: Dictionary = by_id[int(o.id)]
		if str(rec["kind"]) != str(o.kind):
			continue
		out["all"] += 1
		var want: float = float(rec["xp"]) * (1.0 if o.boss else f)
		if o.boss:
			out["boss"] += 1
		else:
			out["held"] += 1
		if absf(float(o.xp) - want) > 0.001:
			out["wrong"].append("%s %d: %.2f, wanted %.2f" % [o.kind, int(o.id), float(o.xp), want])
	return out


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	L = M.loot
	h.unhurt = true
	L.taught = true
	if M._arg("payfloors") != "":
		floors = Array(M._arg("payfloors").split(",")).map(func(x): return int(x))
	L.ring_lit = true
	M.dungeon_words = []
	var had_longer: Array = Main.longer_arg.duplicate()
	var had_off: Array = Main.longer_off.duplicate()
	var every: Array = Main.LONGER.keys()
	await _wait(0.6)

	# 1: THE RULE
	Main.longer_arg = []
	Main.longer_off = every.duplicate()
	Loot.pay_held_arg = -1
	var off_now := Loot.pay_held_on()
	Main.longer_off = []
	Main.longer_arg = [7]
	var on_now := Loot.pay_held_on()
	var a := Loot.held_factor({"payHeld": {"old": 3961, "new": 7684}})
	var b := Loot.held_factor({"payHeld": {"old": 100, "new": 100}})
	var c := Loot.held_factor({})
	Loot.pay_held_arg = 0
	var d := Loot.held_factor({"payHeld": {"old": 3961, "new": 7684}})
	Loot.pay_held_arg = -1
	_line(absf(a - 0.593) < 0.0005 and b == 1.0 and c == 1.0 and d == 1.0 and not off_now and on_now and not bool(Loot.PAY_HELD["on"]),
		"the rule: 3961/7684 -> %.4f, 100/100 -> %.2f, none -> %.2f, --payheld=0 -> %.2f; the switch %s; no floor longer: %s, floor 7 longer: %s" % [a, b, c, d, "off" if not bool(Loot.PAY_HELD["on"]) else "ON", "off" if not off_now else "ON", "on" if on_now else "OFF"])

	# 2: THE FILES
	var factors := {}
	for fl in floors:
		var dir := "res://assets/floor%dv3" % fl
		if not FileAccess.file_exists(dir + "/monsters.json"):
			_line(false, "floor %d: no %s" % [fl, dir])
			continue
		var md := _json(dir + "/monsters.json")
		var p: Dictionary = md.get("payHeld", {})
		if p.is_empty():
			_line(false, "floor %d: %s has no payHeld" % [fl, dir])
			continue
		var from_pay := _pay(_json("res://assets/%s/monsters.json" % str(p["from"]))["monsters"])
		var own_pay := _pay(md["monsters"])
		Loot.pay_held_arg = 1
		var f := Loot.held_factor(md)
		Loot.pay_held_arg = -1
		factors[fl] = f
		var held := own_pay * f
		_line(str(p["from"]) == ("floor%dv2" % fl if fl >= 7 else "floor%d" % fl) and absf(float(p["old"]) - from_pay) < 0.5 and absf(float(p["new"]) - own_pay) < 0.5 and (absf(held - from_pay * 1.15) <= 1.0 or (f == 1.0 and held <= from_pay * 1.15)),
			"floor %d: payHeld from %s, old %.0f (its file %.0f), new %.0f (its own %.0f): factor %.4f; held %.1f against old x 1.15 = %.1f" % [fl, p["from"], float(p["old"]), from_pay, float(p["new"]), own_pay, f, held, from_pay * 1.15])

	# 3: OFF: floor 7 as today
	Main.longer_arg = []
	Main.longer_off = [7]
	await _go("floor7")
	var f7: String = Main.files_of("floor7")
	var r3 := _laid_against(_dealt("floor7", f7), 1.0)
	Main.longer_off = []
	_line(f7 == "floor7v2" and (r3["wrong"] as Array).is_empty() and int(r3["all"]) > 100,
		"off: floor 7 laid from %s, %d monsters each paying its file's pay%s" % [f7, int(r3["all"]), "" if (r3["wrong"] as Array).is_empty() else ": " + ", ".join((r3["wrong"] as Array).slice(0, 4))])

	# 4: LAID, EACH LONGER FLOOR
	Main.longer_arg = floors.duplicate()
	for fl in floors:
		var place := "floor%d" % fl
		M.in_endless = false
		await _go(place)
		var fd: String = Main.files_of(place)
		var md := _dealt(place, fd)
		var f: float = factors.get(fl, -1.0)
		var r := _laid_against(md, f)
		# (floor 5: the packs of the room before the temple door taken off the floor for the keybearers, main.gd KEY_HOLDERS_AT_GATE)
		var gone: int = int(M.key_gate.removed) if fl == 5 and M.key_gate != null else 0
		_line(fd == place + "v3" and f > 0.0 and f < 1.0 and (r["wrong"] as Array).is_empty() and int(r["boss"]) == 1 and int(r["held"]) + gone == (md["monsters"] as Array).size() - 1,
			"floor %d longer, laid from %s: %d monsters at their file's pay x %.4f (%d taken off for the keybearers), the boss (%d) at his own%s" % [fl, fd, int(r["held"]), f, gone, int(r["boss"]), "" if (r["wrong"] as Array).is_empty() else ": " + ", ".join((r["wrong"] as Array).slice(0, 4))])
		# (a stronghold's first wave, risen: its holds.json pay)
		if M.holds != null and is_instance_valid(M.holds):
			var hj := _json("res://assets/%s/holds.json" % fd)
			var W: Array = hj["holds"][0]["waves"][0]["monsters"]
			var want := {}
			for m in W:
				want[int(m["id"])] = float(m["xp"])
			var before: int = M._monsters.list.size()
			M.holds.wave(0, 1)
			await _wait(4.0)
			var got: Array = []
			var ok := true
			for i in range(before, M._monsters.list.size()):
				var o = M._monsters.list[i]
				if is_instance_valid(o) and want.has(int(o.id)):
					got.append("%s %.0f" % [o.kind, float(o.xp)])
					ok = ok and absf(float(o.xp) - float(want[int(o.id)])) < 0.001
			_line(ok and got.size() == W.size(), "floor %d's stronghold, its first wave: %d of %d risen, each at its holds.json pay (%s)" % [fl, got.size(), W.size(), ", ".join(got)])
	# (an endless level of floor 8: its file's pay times the level's own strength, no factor)
	M.open_endless(20)
	M.endless_floor = 8
	M.delve = 1
	M.go_endless()
	await _wait(0.3)
	var te := 0.0
	while not (M.in_endless and M.place == "floor8") and te < 20.0:
		await _wait(0.2)
		te += 0.2
	await _wait(0.6)
	var sx: float = float(M._monsters.strength.get("xp", 1.0)) if not M._monsters.strength.is_empty() else 1.0
	var md8 := _dealt("floor8", Main.files_of("floor8"))
	var by := {}
	for m in md8["monsters"]:
		by[int(m["id"])] = m
	var e_ok: bool = M.in_endless
	var e_n := 0
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.summoned or o.boss or o.chained != 0 or not by.has(int(o.id)) or str(by[int(o.id)]["kind"]) != str(o.kind):
			continue
		e_n += 1
		e_ok = e_ok and absf(float(o.xp) - float(by[int(o.id)]["xp"]) * sx) < 0.01
	_line(e_ok and e_n > 100, "an endless level of floor 8 (in endless %s): %d monsters at their file's pay x the level's strength %.3f, no factor" % [M.in_endless, e_n, sx])
	M.in_endless = false

	# 5: FLOOR 2 WITH A payHeld GIVEN IN MEMORY: held, and the chained rare his leader's file pay (floor 2 as today, its own having none)
	Main.longer_arg = []
	Main.longer_off = [2]
	var md2 := _json("res://assets/%s/monsters.json" % Main.files_of("floor2"))
	var old2 := _pay(md2["monsters"])
	M.pay_held_given = {"floor2": {"from": "floor2", "old": old2, "new": roundf(old2 * 1.5)}}
	Loot.pay_held_arg = 1
	M.chained_seed = 11
	await _go("floor2")
	var f2 := Loot.held_factor({"payHeld": M.pay_held_given["floor2"]})
	var r5 := _laid_against(_dealt("floor2", Main.files_of("floor2")), f2)
	var cr = M.chained_rare
	var leaders := {}
	for m in md2["monsters"]:
		if str(m.get("rarity", "")) == "leader":
			leaders[float(m["xp"])] = true
	var cr_ok: bool = cr != null and cr.m != null and leaders.has(float(cr.m.xp))
	_line((r5["wrong"] as Array).is_empty() and int(r5["held"]) > 100 and cr_ok,
		"floor 2 with a payHeld given (factor %.4f): %d monsters held%s; the chained rare (%s) pays %s, his leader's file pay" % [f2, int(r5["held"]), "" if (r5["wrong"] as Array).is_empty() else ": " + ", ".join((r5["wrong"] as Array).slice(0, 4)), cr.m.kind if cr != null and cr.m != null else "none", "%.0f" % float(cr.m.xp) if cr != null and cr.m != null else "-"])
	M.pay_held_given = {}
	M.chained_seed = -1
	Loot.pay_held_arg = -1
	Main.longer_off = []

	# 6: WITH XP_BY_LEVEL, on floor 8 longer
	Main.longer_arg = floors.duplicate()
	Loot.xp_by_level_arg = 1
	await _go("floor8")
	var one = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.boss and not o.summoned and o.chained == 0 and float(o.xp) > 0.0:
			one = o
			break
	if one == null:
		_line(false, "floor 8: no plain monster")
	else:
		var band := Loot.level_band(8)
		var pay_at := func(lv: int) -> float:
			L.level = lv
			L.xp = 0.0
			L.on_kill(one)
			return L.xp if L.level == lv else -1.0
		var in_band: float = pay_at.call(band.y)
		var over: float = pay_at.call(band.y + 1)
		M.dungeon_words = ["siege", "toll"]
		var worded: float = pay_at.call(band.y + 1)
		M.dungeon_words = []
		var mx := float(one.xp)
		_line(absf(in_band - mx) < 0.001 and absf(over - mx * 0.7) < 0.001 and absf(worded - roundf(mx * 0.7 * 1.2)) < 0.001,
			"with XP_BY_LEVEL, floor 8 (band %s), a %s worth %.2f (its file's %.0f x the factor): level %d paid %.2f, %d paid %.2f (x0.7), two door words %.0f (x1.2 more)" % [band, one.kind, mx, mx / float(factors.get(8, 1.0)), band.y, in_band, band.y + 1, over, worded])
	Loot.xp_by_level_arg = -1

	# 7: THE MODEL AS ONE SUM
	var held_run := _model(true)
	var plain_run := _model(false)
	var row: Array = []
	var ok7 := true
	for i in held_run.size():
		var fl: int = i + 2
		var bd := Loot.level_band(fl)
		var lv: int = held_run[i]
		row.append("%d: %d (band %d-%d; off %d)" % [fl, lv, bd.x, bd.y, plain_run[i]])
		ok7 = ok7 and lv >= bd.x and lv <= bd.y
	_line(ok7, "the model, from level 1, floors 1 to 10 each paid once, the longer floors on: coming into %s" % ", ".join(row))

	Main.longer_arg = had_longer
	Main.longer_off = had_off
	print("PAYHELD: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


## From level 1, each of floors 1 to 10 paid once as laid, its kills through the band rule and the curve (XP_BY_LEVEL on): the level
## coming into each of floors 2 to 11. `longer`: the longer floors on (their monsters at their held pay).
func _model(longer: bool) -> Array:
	Main.longer_arg = floors.duplicate() if longer else []
	Main.longer_off = [] if longer else Main.LONGER.keys()
	Loot.pay_held_arg = 1 if longer else 0
	var lv := 1
	var xp := 0.0
	var into: Array = []
	for fl in range(1, 11):
		var fd: String = Main.files_of("floor%d" % fl)
		var md := _json("res://assets/%s/monsters.json" % fd)
		var f := Loot.held_factor(md)
		var pays: Array = []
		var boss := 0.0
		for m in md["monsters"]:
			if bool(m.get("boss", false)):
				boss = float(m.get("xp", 0.0))
			else:
				pays.append(float(m.get("xp", 0.0)) * f)
		var hp := "res://assets/%s/holds.json" % fd
		if FileAccess.file_exists(hp):
			for q in _json(hp).get("holds", []):
				for w in q.get("waves", []):
					for m in w.get("monsters", []):
						pays.append(float(m.get("xp", 0.0)))
		pays.append(boss)
		for p in pays:
			xp += float(p) * Loot.xp_scale_at(fl, lv)
			while xp >= L.xp_to_next(lv):
				xp -= L.xp_to_next(lv)
				lv += 1
		into.append(lv)
	Loot.pay_held_arg = -1
	Main.longer_off = []
	return into
