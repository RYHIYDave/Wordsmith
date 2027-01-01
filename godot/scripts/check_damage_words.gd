## THE DAMAGE WORDS REWORKED TO HIS NEW DESCRIPTIONS (words.gd POWER_PHYS, BEHIND_PLAIN, POISON_KIND, SHOCK, GROUND_STATES;
## docs/gameplay/damage_words_rework.md part 7, docs/gameplay/power_in_front.md part 5): `--only=damagewords --shots=<dir>`, on
## floor 2's pack of six skeletons as the words check gathers it (A and B 1.2 tiles before him, C at 2.1, D at 3.8, E at 5.2, F at
## 9.5). Each line turns on the switches it names and no other, and holds the game with them ON against the game with them OFF,
## blow for blow: thirty blows wherever a number is held, the dice the same for both. `--part=1` to `--part=5`: one switch's lines
## alone; `--part=choices`: the four choices'; `--part=tables`: the tables for him; `--part=stills`: his pictures (_stills, not a check).
##   1 POWER_PHYS     the Power design's nine points.
##   2 BEHIND_PLAIN   the design's points 1 and 2: a Strike of Flame physical and as hard as a plain Strike; a Shot of Flame stops on
##                    the first enemy and leaves its ground along its way and where it ends; a Power Strike of Flame.
##   3 POISON_KIND    points 7 and 8: a Poison Strike; Blight, Fumes, Frostbite, Contagion half and half.
##   4 SHOCK          points 5, 10 (the bolts' melds) and 11 (the Mage's Forking and Overload).
##   5 GROUND_STATES  points 3, 4, 6, 10 (the grounds' melds) and 11 (Kindling).
##   and with all five on: point 9 (rank II of each, in front and behind) and point 12 (a monster carrying each of the five words:
##   every number on the hero as with the switches off).
##   THE FOUR CHOICES: each is one line in words.gd; that one value changed and nothing else, the game follows.
## The first line holds all five ON as they are pushed (on at his yes, 30 Nov 2026), or those a run turned with WS_<switch>=1.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Mon := preload("res://scripts/monster.gd")
const N := 30

var M
var h
var n := 0
var bad: Array = []
var _stats0 := {}


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("DAMAGEWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## The switches named on, every other of the five off; his moves made afresh.
func _on(names: Array) -> void:
	for k in Words.REWORK:
		Words.turn(k, names.has(k))
	h.loadout.refresh()


func _off() -> void:
	_on([])


## The pack gathered as the words check gathers it (main.gd _words_shots).
func _setup() -> bool:
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 5.0
	h.unhurt = true
	if not M._w_find():
		return false
	var first = M._nearest_kind(M._w_home, "skeleton", 0.0)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind == "skeleton" and not m.elite and not m.boss:
			near.append(m)
	if first == null or near.size() < M.W_FORM.size():
		return false
	near.sort_custom(func(a, b) -> bool: return a.world.distance_to(first.world) < b.world.distance_to(first.world))
	M._w_pack = near.slice(0, M.W_FORM.size())
	for o in M._monsters.list:
		if is_instance_valid(o) and not M._w_pack.has(o):
			o.queue_free()
	# (they may be the cell row's prisoners, shut in and out of his reach: let out)
	for m in M._w_pack:
		m.held_in = false
	M._w_reset(h)
	await M._wait(0.5)
	_stats0 = h.stats.duplicate(true)
	return true


## The words set on move `i` (0 the Strike, 1 the Whirlwind), nothing else on any move; everything whole. The move as resolved.
func _put(i: int, front: Array, behind: Array) -> Dictionary:
	M._w_put(h, i, "front", [])
	for w in front:
		var why: String = h.loadout.put(i, "front", w)
		if why != "":
			print("DAMAGEWORDS: %s would not go in front: %s" % [w, why])
	for w in behind:
		var why: String = h.loadout.put(i, "behind", w)
		if why != "":
			print("DAMAGEWORDS: %s would not go behind: %s" % [w, why])
	_whole()
	return h.loadout.r(i)


## Everything whole again: the pack where it stands with nothing on it, nothing on the floor, his own boosts gone, his gear's
## numbers as the check began (and `gear` on top), his roll `lo` to `hi`, no critical hits.
func _whole(gear := {}, lo := 100.0, hi := 100.0) -> void:
	M._w_reset(h)
	h.melds.forget()
	for k in _stats0:
		h.stats[k] = _stats0[k]
	for k in h.stats.keys():
		if not _stats0.has(k):
			h.stats.erase(k)
	for k in gear:
		h.stats[k] = gear[k]
	h.stats["dmg_min"] = lo
	h.stats["dmg_max"] = hi
	h.stats["crit_chance"] = 0.0
	h.might = 0.0
	h.might_t = 0.0


## What each blow of `count` Strikes at A took, by kind: [{kind: amount}, ...]; and what each of the pack lost in all ([A..F]) in
## `lost`. The pack made whole before each blow (nothing left on it by the last). His weapon's roll is set for each blow, from 80
## for the first evenly up to 120 for the last, so that thirty blows are thirty different ones and the same thirty with a switch on
## as off (the game's own dice are also what its looks throw, so a roll left to them is not the same twice). `alone`: A alone
## before him (the rest out of reach), so that what is counted is the blow on A. `direct`: the hit itself on A (hero.gd
## hit_monster), for a hero whose attack is not a blade's.
func _blows(gear := {}, count := N, i := 0, alone := true, lo := 80.0, hi := 120.0, direct := false) -> Dictionary:
	var out: Array = []
	var lost: Array = [0, 0, 0, 0, 0, 0]
	for b in count:
		var roll: float = lo + (hi - lo) * float(b) / maxf(1.0, float(count - 1))
		_whole(gear, roll, roll)
		if alone:
			_alone()
		seed(20261130 + b)
		Mon.trace = {}
		Mon.tracing = true
		if direct:
			h.hit_monster(M._w_pack[0], i, 1.0, false)
		elif i == 0:
			h._strike(0, M._w_home, M._w_face, 1.0)
		else:
			h._blast(i, M._w_home, 2.0 * float(h.loadout.r(i)["size"]), 1.0, "whirl", false, -20.0)
		Mon.tracing = false
		var got := {}
		for key in Mon.trace:
			if str(key).begins_with("move %d " % i) and not str(key).ends_with("(over time)"):
				got[str(key).trim_prefix("move %d " % i)] = Mon.trace[key]
		out.append(got)
		var l: Array = M._w_lost()
		for k in 6:
			lost[k] += int(l[k])
	Mon.trace = {}
	return {"blows": out, "lost": lost}


## A alone before him: the rest of the pack out of reach of anything.
func _alone() -> void:
	for k in range(1, M._w_pack.size()):
		M._w_pack[k].world = M._w_home - M._w_face * (40.0 + 3.0 * k)
	M._w_mark()


## The kinds a run of blows was made of, and how much of each in all.
func _kinds(run: Dictionary) -> Dictionary:
	var sum := {}
	for b in run["blows"]:
		for k in b:
			sum[k] = float(sum.get(k, 0.0)) + float(b[k])
	return sum


func _said_kinds(run: Dictionary) -> String:
	var s := _kinds(run)
	var keys: Array = s.keys()
	keys.sort()
	var parts: PackedStringArray = []
	for k in keys:
		parts.append("%s %d" % [k, int(s[k])])
	return ", ".join(parts) if not parts.is_empty() else "nothing"


## The first blows of a run, said.
func _first(run: Dictionary, k := 3) -> String:
	return str((run["blows"] as Array).slice(0, k))


## Are two runs the same, blow for blow and kind for kind?
func _same(a: Dictionary, b: Dictionary) -> bool:
	return str(a["blows"]) == str(b["blows"])


## One kind's amounts of a run, blow by blow.
func _of(run: Dictionary, kind: String) -> Array:
	return (run["blows"] as Array).map(func(b): return float(b.get(kind, 0.0)))


## Is every blow of `a` (its kind `ka`) `k` times the same blow of `b` (its kind `kb`), to the rounding of a blow (each is a whole
## number: half a point of the one, and half a point of the other made `k` times as much)?
func _times(a: Dictionary, ka: String, b: Dictionary, kb: String, k: float, tol := -1.0) -> bool:
	if tol < 0.0:
		tol = 0.51 + 0.5 * k
	var xa := _of(a, ka)
	var xb := _of(b, kb)
	for j in xa.size():
		if absf(float(xa[j]) - float(xb[j]) * k) > tol:
			return false
	return not xa.is_empty()


func _line_of(r: Dictionary, start: String) -> String:
	for l in r["lines"]:
		if str(l).begins_with(start):
			return str(l)
	return ""


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var pushed: Array = Words.REWORK.filter(func(k): return Words.is_on(k))
	if not await _setup():
		print("DAMAGEWORDS: floor 2 has no hall or no pack of skeletons")
		return
	var part: String = M._arg("part")
	_line(pushed.size() == Words.REWORK.size() or (not pushed.is_empty() and OS.has_environment("WS_" + str(pushed[0]))), "the five switches as they are pushed: %s; the four choices as they stand: a Poison attack %+d%%, the softer hit behind x%.2f, Lightning beside its target x%.1f, Shock's beat every %s s lasting %s s (each his answer of 29 Nov 2026, the design's pick)" % [
		"all OFF" if pushed.is_empty() else "ON " + str(pushed), int(Words.POISON_HIT), Words.BEHIND_SOFT, Words.LIGHT_SPLASH, str(Words.shock_beat()), str(Words.shock_secs())])
	if part in ["", "1"]:
		await _power_phys()
	if part in ["", "2"]:
		await _behind_plain()
	if part in ["", "3"]:
		await _poison_kind()
	if part in ["", "4"]:
		await _shock()
	if part in ["", "5"]:
		await _ground_states()
	if part in ["", "all"]:
		await _all_on()
	if part in ["", "tables"]:
		_tables()
	if part in ["", "choices"]:
		await _choices()
	if part == "stills":
		await _stills(dir)
	_off()
	M._w_put(h, 0, "front", [])
	_whole()
	for k in pushed:
		Words.turn(k, true)
	h.loadout.refresh()
	print("DAMAGEWORDS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


# =====================================================================================================================
# 1. POWER_PHYS: Power in front raises physical damage only (docs/gameplay/power_in_front.md, part 5: its nine points)

func _power_phys() -> void:
	var gear := {"phys_pct": 40.0, "fire_pct": 70.0}
	# 1. a Power Strike, plain
	_off()
	var r0 := _put(0, ["power"], [])
	var off := _blows(gear)
	var line0 := _line_of(r0, "Power")
	var dm0: float = r0["dmg_mult"]
	_on(["POWER_PHYS"])
	var r1 := _put(0, ["power"], [])
	var on := _blows(gear)
	_line(_same(off, on) and _kinds(on).keys() == ["phys"] and _line_of(r1, "Power").contains("physical damage") and is_equal_approx(float(r1["dmg_mult"]), dm0),
		"POWER_PHYS 1, a Power Strike: %d blows, every one physical and the same as with the switch off (%s; off %s; its share of the weapon x%.4f, off x%.4f); its line \"%s\" (off: \"%s\")" % [N, _said_kinds(on), _said_kinds(off), float(r1["dmg_mult"]), dm0, _line_of(r1, "Power"), line0])
	# 2. a Power Strike of Flame (a word behind still turns the hit here: BEHIND_PLAIN off): every blow fire, the same as a Strike of
	#    Flame with no Power; its size and its splash still Power's
	var rf := _put(0, [], ["fire"])
	var bare := _blows(gear)
	var rpf := _put(0, ["power"], ["fire"])
	var pf := _blows(gear)
	_off()
	var rpf0 := _put(0, ["power"], ["fire"])
	var pf0 := _blows(gear)
	_on(["POWER_PHYS"])
	_line(_times(pf, "fire", bare, "fire", 1.0) and _kinds(pf).keys() == ["fire"] and float(rpf["size"]) == float(rpf0["size"]) and float(rpf["splash"]) == 1.2 and float(rpf["splash_dmg"]) == 0.5 and float(rpf["size"]) > float(rf["size"]) \
			and _line_of(rpf, "Power").contains("(this attack does none)"),
		"POWER_PHYS 2, a Power Strike of Flame (BEHIND_PLAIN off: the word behind still turns it to fire): every blow fire and the same as a Strike of Flame with no Power (%s; with the switch off %s); its size x%.3f and its splash %.1f tiles for x%.1f still Power's; its line \"%s\"" % [
			_said_kinds(pf), _said_kinds(pf0), float(rpf["size"]), float(rpf["splash"]), float(rpf["splash_dmg"]), _line_of(rpf, "Power")])
	# 3. an Eruption Strike: its physical and its fire halves the same as with the switch off
	_off()
	_put(0, ["eruption"], [])
	var e0 := _blows(gear)
	_on(["POWER_PHYS"])
	var re := _put(0, ["eruption"], [])
	var e1 := _blows(gear)
	_line(_same(e0, e1) and _kinds(e1).size() == 2 and float(re.get("power_k", 0.0)) == 1.0, "POWER_PHYS 3, an Eruption Strike: its two halves the same as with the switch off, blow for blow (%s); its power_k %.3f" % [_said_kinds(e1), float(re.get("power_k", 0.0))])
	# 4. a Power Strike of Eruption: the physical half the same as off, the fire half smaller by Power's share
	_off()
	_put(0, ["power"], ["eruption"])
	var pe0 := _blows(gear)
	_on(["POWER_PHYS"])
	var rpe := _put(0, ["power"], ["eruption"])
	var pe1 := _blows(gear)
	var pk: float = float(rpe.get("power_k", 1.0))
	_line(_times(pe1, "phys", pe0, "phys", 1.0, 1.51) and _times(pe1, "fire", pe0, "fire", 1.0 / pk, 1.51) and pk > 1.2,
		"POWER_PHYS 4, a Power Strike of Eruption (half physical, half fire): the physical half the same as with the switch off, the fire half smaller by Power's share, 1 / %.3f (off: %s; on: %s)" % [pk, _said_kinds(pe0), _said_kinds(pe1)])
	# 5. a Power Strike with flat fire on his gear: the fire blow the same as with no Power on the Strike
	var flat := {"phys_pct": 40.0, "fire_pct": 70.0, "fire_min": 25.0, "fire_max": 25.0}
	_put(0, [], [])
	var plain := _blows(flat)
	_put(0, ["power"], [])
	var pw := _blows(flat)
	_off()
	_put(0, ["power"], [])
	var pw0 := _blows(flat)
	_on(["POWER_PHYS"])
	_line(_times(pw, "fire", plain, "fire", 1.0) and _times(pw, "phys", pw0, "phys", 1.0, 0.01) and not _times(pw0, "fire", plain, "fire", 1.0),
		"POWER_PHYS 5, a Power Strike with 25 flat fire on his gear: the fire blow beside it the same as beside a plain Strike (%s; plain %s), the physical blow the same as with the switch off (off: %s)" % [_said_kinds(pw), _said_kinds(plain), _said_kinds(pw0)])
	# 6. the Kindling Rod with Power in front: the same as with no Power
	await _kindling_rod()
	# 7. Power II in front, and Onrush (Power melded with Swift): as 1 and 2
	var said: PackedStringArray = []
	var ok := true
	for w in ["power2", "onrush"]:
		_off()
		_put(0, [w], [])
		var a0 := _blows(gear)
		_on(["POWER_PHYS"])
		var rr := _put(0, [w], [])
		var a1 := _blows(gear)
		_put(0, [w], ["fire"])
		var b1 := _blows(gear)
		var good: bool = _same(a0, a1) and _times(b1, "fire", bare, "fire", 1.0) and _kinds(b1).keys() == ["fire"]
		ok = ok and good
		said.append("%s: plain, the same as off (%s; off %s); of Flame, a Strike of Flame's with no Power (%s; that Strike's %s); \"%s\"%s" % [w, _said_kinds(a1), _said_kinds(a0), _said_kinds(b1), _said_kinds(bare), _line_of(rr, "Power"), "" if good else " NOT: " + _first(a0) + " / " + _first(a1) + " / " + _first(b1) + " / " + _first(bare)])
	_line(ok, "POWER_PHYS 7, Power II and Onrush in front: %s" % "; ".join(said))
	# 8. Power behind on a fire hit: might as with the switch off
	_off()
	var m0 := _put(0, ["fire"], ["power"])
	h._strike(0, M._w_home, M._w_face, 1.0)
	var might0: float = h.might
	_on(["POWER_PHYS"])
	var m1 := _put(0, ["fire"], ["power"])
	h._strike(0, M._w_home, M._w_face, 1.0)
	_line(float(m1["might"]) == float(m0["might"]) and h.might == might0 and might0 > 0.0, "POWER_PHYS 8, Power behind a Flame Strike: its might +%.1f%% a hit landed, %.1f%% after one, as with the switch off" % [float(m1["might"]), h.might])
	# 9. the splash of a Power Strike: half the hit on each enemy beside it
	_put(0, ["power"], [])
	_whole()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var lost: Array = M._w_lost()
	_line(int(lost[1]) == int(roundf(float(lost[0]) * 0.5)) and int(lost[2]) == int(lost[1]) and int(lost[0]) > 0 and int(lost[3]) == 0,
		"POWER_PHYS 9, a Power Strike's splash: A took %d, B and C beside it %d and %d, half of it; D, 2.6 tiles off, nothing" % [lost[0], lost[1], lost[2]])
	_off()


# =====================================================================================================================
# 2. BEHIND_PLAIN: a word behind leaves the damage alone, and nothing behind passes through

func _behind_plain() -> void:
	var gear := {"phys_pct": 40.0, "fire_pct": 70.0, "frost_pct": 55.0, "light_pct": 25.0}
	_off()
	_put(0, [], [])
	var plain := _blows(gear)
	for pair in [["fire", "Flame", "burn"], ["frost", "Frost", "ice"], ["lightning", "Lightning", "storm"]]:
		var w: String = pair[0]
		_off()
		var r0 := _put(0, [], [w])
		var off := _blows(gear)
		_on(["BEHIND_PLAIN"])
		var r1 := _put(0, [], [w])
		var on := _blows(gear)
		# (what it leaves: sized by the attack's hit with the ground's own kind's bonus from his gear in place of the attack's)
		_whole(gear)
		h._strike(0, M._w_home, M._w_face, 1.0)
		var z1: Dictionary = M.wakes.list[0] if not M.wakes.list.is_empty() else {}
		_off()
		_put(0, [], [w])
		_whole(gear)
		h._strike(0, M._w_home, M._w_face, 1.0)
		var z0: Dictionary = M.wakes.list[0] if not M.wakes.list.is_empty() else {}
		var soft: float = float(z1.get("dmg", 0.0)) / maxf(0.001, float(z0.get("dmg", 0.0)))
		_line(_kinds(off).keys() == [w] and _kinds(on).keys() == ["phys"] and _same(on, plain) and r1["element"] == "phys" and not bool(r1["pierce"]) and bool(r0["pierce"]) \
				and str(z1.get("kind", "")) == pair[2] and absf(soft - 1.0 / 0.7) < 0.001 and not _line_of(r1, "of " + pair[1]).contains("passes through"),
			"BEHIND_PLAIN, a Strike of %s: %d blows, every one physical and as hard as a plain Strike blow for blow (%s; off, all %s: %s); it does not pass through (off: it does); it leaves its ground (%s, off %s), %.1f a second against %.1f: the same hit with his %s damage bonus, without the 30%% softer hit; \"%s\"" % [
				pair[1], N, _said_kinds(on), w, _said_kinds(off), str(z1.get("kind", "none")), str(z0.get("kind", "none")), float(z1.get("dmg", 0.0)), float(z0.get("dmg", 0.0)), w, _line_of(r1, "of " + pair[1])])
	# (a melded word behind, the same: a Strike of Eruption, of Hailstorm)
	_on(["BEHIND_PLAIN"])
	var said: PackedStringArray = []
	var ok := true
	for w in ["eruption", "hailstorm", "scald", "rekindle", "permafrost", "tempest"]:
		var rr := _put(0, [], [w])
		var run := _blows(gear)
		ok = ok and _same(run, plain) and rr["element"] == "phys" and str(rr.get("element2", "")) == "" and not bool(rr["pierce"])
		said.append("%s %s" % [w, _said_kinds(run)])
	_line(ok, "BEHIND_PLAIN, a melded word behind a Strike never turns the hit nor makes it pass through: every blow a plain Strike's (%s)" % "; ".join(said))
	# (a word in front still decides: a Flame Strike of Frost is fire)
	var rff := _put(0, ["fire"], ["frost"])
	var ff := _blows(gear)
	_off()
	_put(0, ["fire"], [])
	var f0 := _blows(gear)
	_line(_kinds(ff).keys() == ["fire"] and _same(ff, f0) and rff["zone"] != null and rff["zone"]["kind"] == "ice", "BEHIND_PLAIN, a Flame Strike of Frost: fire, and as hard as a Flame Strike blow for blow (%s); it leaves ice" % _said_kinds(ff))
	# 2. a Power Strike of Flame: physical, with all of Power's bonus
	_on(["POWER_PHYS", "BEHIND_PLAIN"])
	var rp := _put(0, ["power"], ["fire"])
	var pf := _blows(gear)
	_put(0, ["power"], [])
	var pw := _blows(gear)
	_off()
	_put(0, ["power"], [])
	var pw0 := _blows(gear)
	_put(0, ["power"], ["fire"])
	var pf0 := _blows(gear)
	_line(_same(pf, pw) and _same(pw, pw0) and _kinds(pf).keys() == ["phys"] and not _line_of(rp, "Power").contains("does none"),
		"POWER_PHYS and BEHIND_PLAIN, a Power Strike of Flame: every blow physical, with all of Power's bonus: a Power Strike's blow for blow (%s; today, all fire and 30%% softer: %s)" % [_said_kinds(pf), _said_kinds(pf0)])
	await _shot_of_flame()
	_off()


## POWER_PHYS 6: the Kindling Rod (the Mage's: every hit of hers fire) with Power in front of her Wave: its hits on A the same as
## with no Power.
func _kindling_rod() -> void:
	var keep := _stats0
	M.set_class("mage", true)
	M._kit_look()
	await _wait(0.3)
	var was = M.loot.gear.get("mainhand")
	M.loot.gear["mainhand"] = M.loot.unique_piece("kindlingrod")
	M.loot.derive()
	_stats0 = h.stats.duplicate(true)
	_on(["POWER_PHYS"])
	_put(0, [], [])
	var rod0 := _blows({}, N, 0, true, 80.0, 120.0, true)
	var rrod := _put(0, ["power"], [])
	var rod1 := _blows({}, N, 0, true, 80.0, 120.0, true)
	_off()
	var rr0 := _put(0, ["power"], [])
	var rod_off := _blows({}, N, 0, true, 80.0, 120.0, true)
	_line(h.uniques.wears("kindlingrod") and _same(rod0, rod1) and _kinds(rod1).keys() == ["fire"] and float(rrod.get("power_k", 0.0)) == 1.0 and float(rr0["dmg_mult"]) > float(rrod["dmg_mult"]),
		"POWER_PHYS 6, the Mage with the Kindling Rod (every hit fire) and Power in front of her Wave: every blow fire and the same as with no Power (%s; without Power %s; with the switch off %s)" % [_said_kinds(rod1), _said_kinds(rod0), _said_kinds(rod_off)])
	M.loot.gear["mainhand"] = was
	M.loot.derive()
	M.set_class("warrior", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	M._w_reset(h)


## A Shot of Flame (the Ranger's): it stops on the first enemy it strikes, and leaves its ground along its way and where it ends.
func _shot_of_flame() -> void:
	M.set_class("ranger", true)
	M._kit_look()
	await _wait(0.3)
	var res := {}
	for on in [false, true]:
		_on(["BEHIND_PLAIN"] if on else [])
		_put(0, [], ["fire"])
		# (the pack in a line before him, the first four tiles off: an arrow that passes through strikes them all)
		for k in M._w_pack.size():
			var m = M._w_pack[k]
			m.world = M._w_home + M._w_face * (4.0 + 1.2 * k)
		M._w_mark()
		h.kit._deliver(0, M._w_home, M._w_home + M._w_face * 8.0, 1.0, true)
		await _wait(1.6)
		var lost: Array = M._w_lost()
		var struck := 0
		for x in lost:
			if int(x) > 0:
				struck += 1
		var burns: Array = M.wakes.list.filter(func(z): return z["kind"] == "burn")
		var far := 0.0
		for z in burns:
			far = maxf(far, Vector2(z["x"], z["y"]).distance_to(M._w_home))
		res[on] = {"struck": struck, "burns": burns.size(), "far": far, "pierce": bool(h.loadout.r(0)["pierce"]), "el": h.loadout.r(0)["element"]}
	_line(res[false]["struck"] >= 5 and res[true]["struck"] == 1 and res[true]["burns"] >= 1 and res[true]["burns"] >= 3 and res[true]["far"] > 3.5 and res[true]["far"] < 4.6 and res[true]["el"] == "phys",
		"BEHIND_PLAIN, the Ranger's Shot of Flame at six in a line: it strikes %d and stops (off: it passes through %d), physical; it leaves %d patches of burning ground along its way and where it ended, the farthest %.1f tiles off, at the first enemy (off: %d patches, out to %.1f tiles)" % [
			res[true]["struck"], res[false]["struck"], res[true]["burns"], res[true]["far"], res[false]["burns"], res[false]["far"]])
	M.set_class("warrior", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	M._w_reset(h)


# =====================================================================================================================
# 3. POISON_KIND: poison a fifth kind of damage; Poison in front converts as the other three do (the design's points 7 and 8)

## What Poison in front adds to the hit now (POISON_HIT, growing with his Dexterity), in hundredths.
func _poison_more(k := 1.0) -> float:
	return Words.POISON_HIT * k + 0.6 * Words.eff_attr(float(h.loadout._d["dex"]))


func _poison_kind() -> void:
	var gear := {"phys_pct": 40.0, "poison_pct": 90.0, "dmg_pct": 10.0}
	var a = M._w_pack[0]
	_off()
	_put(0, [], [])
	var plain := _blows(gear)
	var r0 := _put(0, ["poison"], [])
	var off := _blows(gear)
	_whole(gear)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var dose_off: float = a.poison_dps
	var hit_off: int = M._w_lost()[0]
	_on(["POISON_KIND"])
	var r1 := _put(0, ["poison"], [])
	var on := _blows(gear)
	# 7a. every blow poison damage, made more by his Poison Damage and not by his Physical Damage, as hard as his answer
	var harder: float = 1.0 + _poison_more() / 100.0
	var k: float = (1.0 + (10.0 + 90.0) / 100.0) / (1.0 + (10.0 + 40.0) / 100.0) * harder
	var on_phys := _blows({"phys_pct": 400.0, "poison_pct": 90.0, "dmg_pct": 10.0})
	var on_more := _blows({"phys_pct": 40.0, "poison_pct": 190.0, "dmg_pct": 10.0})
	_line(_kinds(off).keys() == ["phys"] and _kinds(on).keys() == ["poison"] and r1["element"] == "poison" and r0["element"] == "phys" and _times(on, "poison", plain, "phys", k) and _same(on, on_phys) and _times(on_more, "poison", on, "poison", 3.0 / 2.0),
		"POISON_KIND 7, a Poison Strike: %d blows, every one poison damage (%s; off, physical and 20%% softer: %s); each a plain Strike's with his Poison Damage (+90%%) in place of his Physical Damage (+40%%) and x%.3f for the word (%+d%% and Dexterity's), x%.4f in all (a plain Strike: %s); the same with Physical Damage +400%% (%s); half as much again with Poison Damage +190%% (%s); \"%s\"" % [
			N, _said_kinds(on), _said_kinds(off), harder, int(Words.POISON_HIT), k, _said_kinds(plain), _said_kinds(on_phys), _said_kinds(on_more), _line_of(r1, "Poison")])
	# 7b. its dose: its share of the hit as it landed, over 4 s, his Poison Damage in it once; its bites poison damage
	_whole(gear)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var hit_on: int = M._w_lost()[0]
	var dose_on: float = a.poison_dps
	var want_on: float = hit_on * float(r1["poison"])
	var want_off: float = hit_off * float(r0["poison"]) * (1.0 + (10.0 + 90.0) / 100.0) / (1.0 + (10.0 + 40.0) / 100.0)
	Mon.trace = {}
	Mon.tracing = true
	M._monsters._dot_t = 0.0
	M._monsters._dots(0.01)
	Mon.tracing = false
	var bite_keys: Array = Mon.trace.keys().filter(func(key): return str(key).contains("(over time)"))
	_line(absf(dose_on - want_on) < 0.01 and absf(dose_off - want_off) < 0.01 and a.poison_n == 1 and absf(a.poison_t - 4.0) < 0.1 and bite_keys.size() == 1 and str(bite_keys[0]).contains("poison"),
		"POISON_KIND 7, its dose: a hit of %d poisons for %.2f a second over 4 s, %.1f%% of the hit as it landed, his Poison Damage in it once, through the hit (formula %.2f; off: a hit of %d, %.2f a second, his Poison Damage put in place of his Physical: formula %.2f); its bites are poison damage (%s)" % [
			hit_on, dose_on, 100.0 * float(r1["poison"]) * 4.0, want_on, hit_off, dose_off, want_off, str(bite_keys)])
	# 7c. four deep
	_whole(gear)
	_alone()
	for b in 6:
		h._strike(0, M._w_home, M._w_face, 1.0)
	_line(a.poison_n == 4 and absf(a.poison_dps - 4.0 * want_on) < 0.05, "POISON_KIND 7, six Poison Strikes: %d doses deep, %.2f a second (four of %.2f)" % [a.poison_n, a.poison_dps, want_on])
	# 7d. flat poison from his gear inside the hit; beside a plain Strike a blow of poison of its own, and no dose
	var flat := {"phys_pct": 40.0, "poison_pct": 90.0, "dmg_pct": 10.0, "poison_min": 25.0, "poison_max": 25.0}
	var on_flat := _blows(flat)
	var more: float = float(_kinds(on_flat)["poison"]) - float(_kinds(on)["poison"])
	var want_more: float = float(_kinds(on)["poison"]) * 25.0 / 100.0
	_put(0, [], [])
	var plain_flat := _blows(flat)
	_whole(flat)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var dosed: float = a.poison_t
	var beside: float = float(_kinds(plain_flat).get("poison", 0.0)) / N
	var want_beside: float = 25.0 * float(h.loadout.r(0)["dmg_mult"]) * (1.0 + (10.0 + 90.0) / 100.0)
	_off()
	_put(0, [], [])
	var plain_flat_off := _blows(flat)
	_whole(flat)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var dosed_off: float = a.poison_t
	_on(["POISON_KIND"])
	_line(_kinds(on_flat).keys() == ["poison"] and absf(more - want_more) < N and absf(beside - want_beside) < 1.0 and dosed <= 0.0 and dosed_off > 0.0 and not _kinds(plain_flat_off).has("poison") and _times(plain_flat, "phys", plain, "phys", 1.0),
		"POISON_KIND 7, 25 flat poison on his gear: inside a Poison Strike (one blow, all poison: %s, %d more than without over %d blows, a quarter of a roll of 100: formula %d); beside a plain Strike a blow of poison of its own, %.1f each (formula 25 x its share x his Poison Damage = %.1f), the Strike itself as it was, and no dose on it (off: no such blow, %s, and a dose for %.1f s)" % [
			_said_kinds(on_flat), int(more), N, int(want_more), beside, want_beside, _said_kinds(plain_flat_off), dosed_off])
	await _venom()
	# 8. Blight, Fumes, Frostbite, Contagion: two blows, each half its own kind
	var g8 := {"phys_pct": 40.0, "fire_pct": 70.0, "frost_pct": 55.0, "light_pct": 25.0, "poison_pct": 90.0}
	var pct := {"phys": 40.0, "fire": 70.0, "frost": 55.0, "lightning": 25.0}
	var said: PackedStringArray = []
	var ok := true
	for pair in [["blight", "phys"], ["fumes", "fire"], ["frostbite", "frost"], ["contagion", "lightning"]]:
		_off()
		var q0 := _put(0, [pair[0]], [])
		var o0 := _blows(g8)
		_on(["POISON_KIND"])
		var q1 := _put(0, [pair[0]], [])
		var o1 := _blows(g8)
		var kinds: Array = _kinds(o1).keys()
		kinds.sort()
		var want_kinds: Array = [pair[1], "poison"]
		want_kinds.sort()
		# (each half half his weapon's roll, made more by its own kind's bonus: the one over the other)
		var ratio: float = float(_kinds(o1).get(pair[1], 0.0)) / maxf(1.0, float(_kinds(o1).get("poison", 0.0)))
		var want_ratio: float = (1.0 + float(pct[pair[1]]) / 100.0) / 1.9
		# (Fumes' fire half lands on what its own Flame has just set burning: burning's own quarter more from a fire hit)
		if pair[1] == "fire":
			want_ratio *= 1.0 + Words.burn_more(h)
		var good: bool = kinds == want_kinds and absf(ratio / want_ratio - 1.0) < 0.01 and _kinds(o0).size() == 1 and _line_of(q1, "Half its damage").contains("poison")
		ok = ok and good
		said.append("%s: %s, the one %.3f of the other (formula %.3f, each half by its own bonus); off, all one kind: %s; \"%s\"" % [pair[0], _said_kinds(o1), ratio, want_ratio, _said_kinds(o0), _line_of(q1, "Half its damage")])
	_line(ok, "POISON_KIND 8, the four melds of Poison with a damage word, two blows, each half its own kind: %s" % "; ".join(said))
	# (Blight with POWER_PHYS too: Power's part on its physical half alone)
	_on(["POWER_PHYS", "POISON_KIND"])
	var b1 := _put(0, ["blight"], [])
	var pk1: float = b1.get("power_k", 0.0)
	var o1b := _blows(g8)
	var ratio1: float = float(_kinds(o1b).get("phys", 0.0)) / maxf(1.0, float(_kinds(o1b).get("poison", 0.0)))
	# (each of a melded word's two three quarters of its own figure; Blight's Power grows with the meld's own attribute, its Poison
	# with Dexterity)
	var p_part: float = 25.0 * Words.MELD_PART + 0.6 * Words.eff_attr(float(h.loadout._d[Words.word_attr("blight")]))
	var q_part: float = _poison_more(Words.MELD_PART)
	var want_pk1: float = (1.0 + maxf(p_part, q_part) / 100.0) / (1.0 + q_part / 100.0)
	var keep: float = Words.POISON_HIT
	Words.POISON_HIT = 0.0
	h.loadout.refresh()
	var b2 := _put(0, ["blight"], [])
	var pk2: float = b2.get("power_k", 0.0)
	var o2 := _blows(g8)
	var ratio2: float = float(_kinds(o2).get("phys", 0.0)) / maxf(1.0, float(_kinds(o2).get("poison", 0.0)))
	Words.POISON_HIT = keep
	h.loadout.refresh()
	_line(absf(pk1 - want_pk1) < 0.0001 and absf(ratio1 / (1.4 / 1.9 * pk1) - 1.0) < 0.01 and pk2 > 1.1 and absf(ratio2 / (1.4 / 1.9 * pk2) - 1.0) < 0.01,
		"POISON_KIND with POWER_PHYS, Blight: Power's part is on its physical half alone, Poison's on its poison half: with his answer the physical half is made +%.1f%% bigger (Power's, growing with %s) and the poison half +%.1f%% (Poison's, with Dexterity): the one %.3f of the other (formula 1.4 / 1.9 x %.4f = %.3f); with Poison adding nothing (POISON_HIT 0), the physical half alone has Power's x%.3f: %.3f of the poison half (formula %.3f)" % [
			p_part, Words.word_attr("blight"), q_part, ratio1, want_pk1, 1.4 / 1.9 * want_pk1, pk2, ratio2, 1.4 / 1.9 * pk2])
	# (the Rot Axe is left as it is: a physical hit's; and the looks are told a poison hit as they were: words.gd look_el)
	_on(["POISON_KIND"])
	_put(0, ["poison"], [])
	_whole(gear)
	_alone()
	M.fx.last = {}
	h._strike(0, M._w_home, M._w_face, 1.0)
	var told_el: String = str(M.fx.last.get("hit", {}).get("el", "?"))
	var swing_el: String = str(M.fx.last.get("swing", {}).get("el", "?"))
	_line(told_el == "phys" and swing_el == "phys" and Words.look_el("poison") == "phys" and Words.look_el("fire") == "fire",
		"POISON_KIND, the looks: a Poison Strike's swing and its hit are told to the looks as they were (\"%s\", \"%s\"): poison's own look as a kind is Art's to make (words.gd POISON_LOOK)" % [swing_el, told_el])
	_off()


## A Ranger with Venom: his poison eight doses deep.
func _venom() -> void:
	M.set_class("ranger", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	_on(["POISON_KIND"])
	var deep: Array = []
	for tal in [[], ["venom"]]:
		h.talents = tal
		_put(0, ["poison"], [])
		_alone()
		for b in 10:
			h.hit_monster(M._w_pack[0], 0, 1.0, false)
		deep.append(int(M._w_pack[0].poison_n))
	var kinds: Array = []
	Mon.trace = {}
	Mon.tracing = true
	h.hit_monster(M._w_pack[0], 0, 1.0, false)
	Mon.tracing = false
	for key in Mon.trace:
		if str(key).begins_with("move 0 "):
			kinds.append(str(key).trim_prefix("move 0 "))
	Mon.trace = {}
	_line(deep == [4, 8] and kinds == ["poison"], "POISON_KIND 7, the Ranger's Poison Shot, ten hits: %d doses deep, with Venom %d; his hit %s damage" % [deep[0], deep[1], str(kinds)])
	h.talents = []
	_off()
	M.set_class("warrior", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	M._w_reset(h)


# =====================================================================================================================
# THE FOUR CHOICES: each one line in words.gd; that one value changed and nothing else, the game follows

func _choices() -> void:
	# CHOICE 1: how hard a Poison attack hits (words.gd POISON_HIT: 25, 0, -20)
	var bare := {"phys_pct": 0.0, "poison_pct": 0.0, "fire_pct": 0.0, "frost_pct": 0.0, "light_pct": 0.0, "dmg_pct": 0.0}
	_on(["POISON_KIND"])
	_put(0, [], [])
	var plain := _blows(bare)
	var keep1: float = Words.POISON_HIT
	var said: PackedStringArray = []
	var ok := true
	for v in [25.0, 0.0, -20.0]:
		Words.POISON_HIT = v
		h.loadout.refresh()
		var r := _put(0, ["poison"], [])
		var run := _blows(bare)
		var want: float = (1.0 + _poison_more() / 100.0) if v > 0.0 else (1.0 + v / 100.0)
		var rb := _put(0, ["blight"], [])
		var good: bool = _times(run, "poison", plain, "phys", want) and _kinds(run).keys() == ["poison"] and (_line_of(rb, "Blight").contains("not weakened") == (v < 0.0))
		ok = ok and good
		said.append("POISON_HIT %s: a Poison Strike x%.3f of a plain one (%s), \"%s\"" % [str(v), want, _said_kinds(run), _line_of(r, "Poison")])
	Words.POISON_HIT = keep1
	h.loadout.refresh()
	_line(ok and keep1 == 25.0, "CHOICE 1 (his: “25%% harder, like the other three (Recommended)”), the one line words.gd POISON_HIT changed and nothing else: %s (a plain Strike: %s)" % ["; ".join(said), _said_kinds(plain)])
	# CHOICE 2: the softer hit behind (words.gd BEHIND_SOFT: 1.0, 0.85, 0.7)
	_on(["BEHIND_PLAIN"])
	var keep2: float = Words.BEHIND_SOFT
	said = []
	ok = true
	for v in [1.0, 0.85, 0.7]:
		Words.BEHIND_SOFT = v
		h.loadout.refresh()
		var each: PackedStringArray = []
		for w in ["fire", "frost", "lightning"]:
			var r := _put(0, [], [w])
			var run := _blows(bare)
			var good: bool = _times(run, "phys", plain, "phys", v) and not bool(r["pierce"]) and (_line_of(r, "of ").contains("softer") == (v < 1.0))
			ok = ok and good
			each.append("%s %s" % [w, _said_kinds(run)])
		said.append("BEHIND_SOFT %s: a Strike of Flame, of Frost, of Lightning x%.2f of a plain one (%s), \"%s\"" % [str(v), v, ", ".join(each), _line_of(h.loadout.r(0), "of ")])
	Words.BEHIND_SOFT = keep2
	h.loadout.refresh()
	_line(ok and keep2 == 1.0, "CHOICE 2 (his: “It goes (Recommended)”), the one line words.gd BEHIND_SOFT changed and nothing else: %s (a plain Strike: %s)" % ["; ".join(said), _said_kinds(plain)])
	_choices_shock()
	_off()


# =====================================================================================================================
# 4. SHOCK: Lightning in front applies Shock; Shocked enemies send bolts to each other on one beat (the design's points 5, 10, 11)

## The rules' time made to pass by hand, a tenth of a second at a time (the game's own frames stand still meanwhile, so that a
## beat falls exactly where the check puts it): what he and his melds have to do later, the grounds, what burns and poisons,
## Shock's beat, and what is on each of the pack running down.
func _tick(secs: float) -> void:
	var steps := roundi(secs / 0.1)
	for k in steps:
		h._run_later(0.1)
		h.melds.step(0.1)
		h.m52.step(0.1)
		M.wakes._process(0.1)
		M._monsters._run_later(0.1)
		M._monsters._dots(0.1)
		M._monsters._shock_beat(0.1)
		for m in M._w_pack:
			if is_instance_valid(m) and not m.dead:
				m._afflicted(0.1)


## How many of the pack are Shocked, and each one's bolt.
func _shocked() -> Array:
	var out: Array = []
	for m in M._w_pack:
		if m.shock_t > 0.0 and m.shock_dmg > 0.0:
			out.append(int(m.shock_dmg))
	return out


## One Lightning Strike at the pack (A struck; B and C beside it; D, E, F out of its reach), the next beat `first` seconds off,
## then `secs` seconds watched: what the hit took of each, who was Shocked and how hard, how many bolts flew on each beat, what
## each of the pack lost to them, and what was still Shocked at the end. `alone`: A alone.
func _shock_run(first: float, secs: float, alone := false, front := ["lightning"]) -> Dictionary:
	var r := _put(0, front, [])
	if alone:
		_alone()
	M.fx.seen = {}
	M._monsters._shock_in = first
	h._strike(0, M._w_home, M._w_face, 1.0)
	var heard0: Dictionary = M.sfx.played.duplicate()
	var hit: Array = M._w_lost()
	var shocked := _shocked()
	var secs_on: float = M._w_pack[0].shock_t
	var arcs_at_hit: int = int(M.fx.seen.get("arc", 0))
	M._w_mark()
	var beats: Array = []
	var b0: int = M._monsters.shock_beats
	var t := 0.0
	while t < secs - 0.001:
		_tick(0.1)
		t += 0.1
		if M._monsters.shock_beats != b0:
			b0 = M._monsters.shock_beats
			beats.append(M._monsters.shock_bolts)
	return {"r": r, "hit": hit, "shocked": shocked, "secs": secs_on, "arcs_at_hit": arcs_at_hit, "beats": beats, "lost": M._w_lost(), "left": _shocked(),
		"beat_told": int(M.fx.seen.get("shockBeat", 0)), "on_told": int(M.fx.seen.get("shockOn", 0)), "off_told": int(M.fx.seen.get("shockOff", 0)), "arc_told": int(M.fx.seen.get("arc", 0)),
		"heard": _heard_since(heard0)}


## (THE SOUND CHAT'S: how many times each sound played since `was`, a copy of sfx.gd `played`)
func _heard_since(was: Dictionary) -> Dictionary:
	var out := {}
	for k in M.sfx.played:
		var d: int = int(M.sfx.played[k]) - int(was.get(k, 0))
		if d > 0:
			out[k] = d
	return out


func _sum(a: Array) -> int:
	var x := 0
	for v in a:
		x += int(v)
	return x


func _shock() -> void:
	var a = M._w_pack[0]
	# (today, for the line: a Lightning Strike's arcs at once)
	_off()
	var r0 := _put(0, ["lightning"], [])
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(1.0)
	var lost0: Array = M._w_lost()
	_on(["SHOCK"])
	# 5. a Lightning Strike at one of three enemies
	var q := _shock_run(1.0, 8.0)
	var r: Dictionary = q["r"]
	var hit: int = q["hit"][0]
	var bolt := int(maxf(1.0, roundf(hit * float(r["shock"]))))
	_line(q["hit"] == [hit, hit, hit, 0, 0, 0] and q["shocked"] == [bolt, bolt, bolt] and absf(float(q["secs"]) - Words.shock_secs()) < 0.01 and q["arcs_at_hit"] == 1 and int(r["arcs"]) == 0 and absf(float(r["shock"]) - float(r0["arc_dmg"])) < 0.0001,
		"SHOCK 5, a Lightning Strike at A, with B and C beside it: A took %d, B and C %d and %d (it hits those beside its target for %d%%, his answer), D E F nothing; no arc flew at the hit (the only one told is the bolt out of the sky on A; off, its arcs at once and jumping on took %s of A to F); A, B and C are Shocked for %.1f s, each one's bolt %d, %.0f%% of the hit that Shocked it (off: an arc %.0f%% of the hit, %d of them)" % [
			hit, q["hit"][1], q["hit"][2], int(Words.LIGHT_SPLASH * 100.0), str(lost0), float(q["secs"]), bolt, float(r["shock"]) * 100.0, float(r0["arc_dmg"]) * 100.0, int(r0["arcs"])])
	_line(q["beats"] == [3, 3, 0, 0] and q["lost"] == [4 * bolt, 2 * bolt, 0, 0, 0, 0] and q["left"].is_empty() and q["beat_told"] == 2 and q["on_told"] == 3 and q["off_told"] == 3,
		"SHOCK 5, the beats (every %s s; the next one set a second after the hit; 8 s watched): bolts on each %s: on each beat each of the three sends one bolt to the nearest other Shocked enemy (A to B, B to A, C to A), two beats in a Shock's %s s and none after it has run out; to the bolts A lost %d, B %d, C %d (formula %d, %d, 0: 4, 2 and 0 bolts of %d); D E F, never Shocked, nothing: a bolt Shocks no one and lengthens no Shock; told: shockBeat %d, shockOn %d, shockOff %d" % [
			str(Words.shock_beat()), str(q["beats"]), str(Words.shock_secs()), q["lost"][0], q["lost"][1], q["lost"][2], 4 * bolt, 2 * bolt, bolt, q["beat_told"], q["on_told"], q["off_told"]])
	# (SOUND, the sound chat's sixteenth batch: one `shock_beat` a beat on which bolts flew, however many; the stand-in `zap` gone)
	var hq: Dictionary = q["heard"]
	_line(int(hq.get("shock_beat", 0)) == 2 and int(hq.get("zap", 0)) == 0,
		"SHOCK 5, SOUND: on the two beats (three bolts each) `shock_beat` played %d times and `zap` %d (the stand-in gone: the Lightning hit keeps its own zap); heard after the hit: %s" % [
			int(hq.get("shock_beat", 0)), int(hq.get("zap", 0)), str(hq)])
	# (whenever in the beat it is laid, a Shock sends as many bolts)
	var counts: Array = []
	for first in [0.1, 0.5, 1.0, 1.5, 1.9, 2.0]:
		counts.append(_sum(_shock_run(first, 8.0)["beats"]))
	_line(counts == [6, 6, 6, 6, 6, 6], "SHOCK 5, the hit landing 0.1, 0.5, 1, 1.5, 1.9 and 2 s before a beat: bolts in all %s (two beats of three, whenever in the beat the Shock was laid)" % str(counts))
	# (a lone Shocked enemy sends none)
	var lone := _shock_run(1.0, 8.0, true)
	_line(lone["shocked"].size() == 1 and _sum(lone["beats"]) == 0 and _sum(lone["lost"]) == 0 and lone["arc_told"] == 1 and not lone["heard"].has("shock_beat"), "SHOCK 5, A alone: it is Shocked (its bolt %d) and no bolt flies in 8 s: it lost nothing after the hit of %d; no beat heard (%s)" % [lone["shocked"][0], lone["hit"][0], str(lone["heard"])])
	# (Shocked again while Shocked: the harder of the two, and its time begins again; the beat not disturbed)
	_put(0, ["lightning"], [])
	_alone()
	M._monsters._shock_in = 1.5
	h._strike(0, M._w_home, M._w_face, 1.0)
	var d1: float = a.shock_dmg
	_tick(1.0)
	var t1: float = a.shock_t
	h.stats["dmg_min"] = 50.0
	h.stats["dmg_max"] = 50.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	var d2: float = a.shock_dmg
	var t2: float = a.shock_t
	var in2: float = M._monsters._shock_in
	h.stats["dmg_min"] = 200.0
	h.stats["dmg_max"] = 200.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	_line(d2 == d1 and absf(t1 - 3.0) < 0.01 and absf(t2 - 4.0) < 0.01 and a.shock_dmg > d1 * 1.9 and absf(in2 - 0.5) < 0.01,
		"SHOCK 5, Shocked again while Shocked: after a second, %.1f s left; a hit half as hard: its bolt still %d and its time begun again (%.1f s); a hit twice as hard: its bolt %d; the beat not disturbed (%.1f s off, as it was)" % [t1, int(d2), t2, int(a.shock_dmg), in2])
	# 10. the melds whose twists rode the arcs ride the bolts: Conduit (a bolt heals), Wildfire (a bolt sets burning)
	var c := _put(0, ["conduit"], [])
	h.life = h.max_life * 0.5
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.9)
	var life0: float = h.life
	h.m52.told = {}
	_tick(0.2)
	var healed: float = h.life - life0
	var beads: int = int(h.m52.told.get("conduit:bead", 0))
	var want_heal: float = 3.0 * float(c["leech"]) * float(h.m52._tune("conduit")["share"])
	_line(beads == 3 and absf(healed - want_heal) < 0.01 and healed > 0.0, "SHOCK 10, Conduit in front: on the beat each of its Shock's three bolts heals him: %d beads, %.2f life (formula 3 x %.2f x %.2f)" % [beads, healed, float(c["leech"]), float(h.m52._tune("conduit")["share"])])
	_put(0, ["wildfire"], [])
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.9)
	var burn_before: float = a.burn_t
	_tick(0.2)
	_line(absf(burn_before - 2.1) < 0.05 and a.burn_t > burn_before + 0.5 and M._monsters.shock_bolts == 3, "SHOCK 10, Wildfire in front: a bolt of its Shock sets burning what it strikes: A, burning with %.1f s left before the beat, burns for %.1f s after it" % [burn_before, a.burn_t])
	# (Seeker: the bolts go to the Shocked enemy with the least life)
	_put(0, ["seeker"], [])
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	M._w_pack[2].life = 5000.0
	M._w_mark()
	_tick(1.1)
	var sk: Array = M._w_lost()
	_line(int(sk[2]) > 0 and int(sk[2]) == 2 * int(M._w_pack[0].shock_dmg) and int(sk[0]) + int(sk[1]) == int(M._w_pack[0].shock_dmg), "SHOCK 10, Seeker in front: its Shock's bolts go to the Shocked enemy with the least life: C, made the weakest, took both A's and B's (%d, two bolts), where the nearest would have had A's go to B and B's to A; A and B took only C's between them (%d and %d)" % [sk[2], sk[0], sk[1]])
	# (Lodestone: what a bolt strikes is dragged toward its sender; Smite: a bolt culls the weak enemy it strikes. Neither is seen in
	# the other checks' formation with SHOCK on, where the Shocked stand close and whole: seen here, a Shocked one set apart, one weak)
	_put(0, ["lodestone"], [])
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	var b_far: Vector2 = M._w_pack[0].world + M._w_face * 3.0
	M._w_pack[1].world = b_far
	h.m52.told = {}
	_tick(1.1)
	var tugs: int = int(h.m52.told.get("lodestone:tug", 0))
	var rs := _put(0, ["smite"], [])
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	var weak = M._w_pack[1]
	weak.life = weak.max_life * 0.02
	_tick(1.1)
	var culled: bool = weak.dead
	weak.dead = false
	weak._dead_for = 0.0
	weak.modulate.a = 1.0
	weak.visible = true
	_line(tugs >= 1 and culled and float(rs["cull"]) > 0.02, "SHOCK 10, Lodestone and Smite in front: a bolt of Lodestone's Shock drags what it strikes toward its sender, a Shocked enemy 3 tiles off (tug told %d); a bolt of Smite's Shock culls the weak enemy it strikes (B, at 2%% of its life, under Smite's %.0f%%: dead %s)" % [tugs, float(rs["cull"]) * 100.0, culled])
	# (Forking, the meld: its own fork at once, as today; its Lightning is Shock)
	_off()
	_put(0, ["forking"], [])
	M.fx.seen = {}
	h._strike(0, M._w_home, M._w_face, 1.0)
	var fork0: int = int(M.fx.seen.get("meld8", 0))
	var fl0: Array = M._w_lost()
	_on(["SHOCK"])
	var fq := _shock_run(1.0, 0.5, false, ["forking"])
	_line(fork0 >= 1 and int(M.fx.seen.get("meld8", 0)) >= fork0 and fq["shocked"].size() >= 1 and int(fl0[0]) == int(fq["hit"][0]),
		"SHOCK 10, Forking (the meld) in front: its own fork flies at the hit as today (told %d, off %d); what it strikes is Shocked (%d of the pack)" % [int(M.fx.seen.get("meld8", 0)), fork0, fq["shocked"].size()])
	# (the flagged ones' defaults: Thunder no Shock; Tempest twice as long and no web; Overcharge more bolts; Jolt spends the Shock)
	_off()
	_put(0, ["thunder"], [])
	var th0 := _blows()
	_on(["SHOCK"])
	var rt := _put(0, ["thunder"], [])
	var th1 := _blows()
	_whole()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var thunder_ok: bool = _same(th0, th1) and _shocked().is_empty() and not rt.has("shock") and float(rt["splash"]) == 1.2
	var rte := _put(0, ["tempest"], [])
	h._strike(0, M._w_home, M._w_face, 1.0)
	var tempest_secs: float = a.shock_t
	var tempest_ok: bool = absf(tempest_secs - Words.shock_secs() * float(rte["last"]) * 2.0) < 0.01 and h.m52.webs.is_empty()
	_put(0, ["overcharge"], [])
	h.frenzy = 0
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(1.1)
	var oc0: int = M._monsters.shock_bolts
	_put(0, ["overcharge"], [])
	h.frenzy = 2
	h.frenzy_t = 99.0
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(1.1)
	var oc2: int = M._monsters.shock_bolts
	h.frenzy = 0
	h.frenzy_t = 0.0
	var rj := _put(0, ["jolt"], [])
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var j1: float = a.shock_dmg
	var l1: int = M._w_lost()[0]
	h._strike(0, M._w_home, M._w_face, 1.0)
	var l2: int = int(M._w_lost()[0]) - l1
	var jolt_ok: bool = j1 > 0.0 and a.shock_dmg == 0.0 and a.shock_t <= 0.0 and l2 == l1 + int(maxf(1.0, roundf(l1 * float(h.m52._tune("jolt")["jolt"]))))
	_line(thunder_ok and tempest_ok and oc0 == 3 and oc2 == 6 and jolt_ok,
		"SHOCK 10, the flagged ones' defaults: Thunder applies no Shock, its hit as today blow for blow (%s) and its splash Power's; Tempest's Shock lasts twice as long (%.1f s) and its own web of arcs is gone; Overcharge: with no frenzy %d bolts a beat among three, two steps into its frenzy %d (each bolt to that many more); Jolt: a hit on a Shocked enemy jolts it for 150%% more (%d, then %d) and the Shock is spent" % [
			_said_kinds(th1), tempest_secs, oc0, oc2, l1, l2])
	# (whatever else Shocks gives this same Shock: a move turned to lightning with no Lightning in front, the Prism)
	_put(0, [], ["lightning"])
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var hit_b: int = M._w_lost()[0]
	_line(a.shock_dmg == maxf(1.0, roundf(hit_b * Words.SHOCK_SHARE)) and absf(a.shock_t - 2.0) < 0.01, "SHOCK, a Strike of Lightning (BEHIND_PLAIN off: the word behind turns the hit, as today): where the old mark was left it is Shocked: its bolt %d, 40%% of the blow of %d, for the mark's own %.1f s" % [int(a.shock_dmg), hit_b, a.shock_t])
	await _mage_shock()
	_off()


## 11. The Mage: Forking (each bolt of her Shock to three), Overload (a Shocked one dying passes its Shock on, bolts and all);
## and her own lightning (Stormcaller's bolt) leaves Shock.
func _mage_shock() -> void:
	M.set_class("mage", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	_on(["SHOCK"])
	var counts: Array = []
	for tal in [[], ["forking"]]:
		h.talents = tal
		_put(0, ["lightning"], [])
		M._monsters._shock_in = 1.0
		for k in 4:
			h.hit_monster(M._w_pack[k], 0, 1.0, true)
		_tick(1.1)
		counts.append(M._monsters.shock_bolts)
	_line(counts == [4, 12], "SHOCK 11, the Mage's Forking: four Shocked enemies send %d bolts on the beat without it, %d with it (each bolt to the three nearest others)" % [counts[0], counts[1]])
	# Overload
	h.talents = ["overload"]
	_put(0, ["lightning"], [])
	var a = M._w_pack[0]
	h.hit_monster(a, 0, 1.0, true)
	var mine: float = a.shock_dmg
	h.kit.on_kill(a)
	var got: Array = []
	for k in range(1, 6):
		got.append(int(M._w_pack[k].shock_dmg))
	var times: Array = [M._w_pack[1].shock_t, M._w_pack[2].shock_t, M._w_pack[3].shock_t]
	a.shock_end()
	a.world = M._w_home - M._w_face * 50.0
	M._monsters._shock_in = 1.0
	_tick(1.1)
	_line(mine > 0.0 and got == [int(mine), int(mine), int(mine), 0, 0] and absf(float(times[0]) - Words.shock_secs()) < 0.01 and M._monsters.shock_bolts == 3,
		"SHOCK 11, the Mage's Overload: A, Shocked (its bolt %d), dies: the three nearest are Shocked as it was (their bolts %s, for %.1f s), and on the next beat they send %d bolts among themselves" % [int(mine), str(got.slice(0, 3)), float(times[0]), M._monsters.shock_bolts])
	# her own lightning: a talent's bolt leaves Shock, 40% of the blow that did it, for its own time
	_put(0, [], [])
	var b = M._w_pack[1]
	b.shock_mark(2.0)
	var before: float = b.life
	b.damage(200.0, "lightning", false, false, [], false, false, -1)
	var blow: float = before - b.life
	_line(b.shock_dmg == maxf(1.0, roundf(200.0 * Words.SHOCK_SHARE)) and absf(b.shock_t - 2.0) < 0.01 and blow >= 200.0, "SHOCK 11, a bolt of her own (Stormcaller's, Charged's, Storm Warp's: where the old mark was left): a blow of 200 leaves Shock, its bolt %d (40%% of it), for the mark's own %.1f s" % [int(b.shock_dmg), b.shock_t])
	h.talents = []
	_off()
	M.set_class("warrior", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	M._w_reset(h)


## CHOICES 3 and 4 (SHOCK's): Lightning beside its target, and Shock's beat.
func _choices_shock() -> void:
	_on(["SHOCK"])
	var keep3: float = Words.LIGHT_SPLASH
	var said: PackedStringArray = []
	var ok := true
	for v in [1.0, 0.5, 0.0]:
		Words.LIGHT_SPLASH = v
		h.loadout.refresh()
		var q := _shock_run(1.0, 8.0)
		var hit: int = q["hit"][0]
		var side: int = int(maxf(1.0, roundf(hit * v))) if v > 0.0 else 0
		var good: bool = absi(int(q["hit"][1]) - side) <= 1 and q["hit"][1] == q["hit"][2] and q["hit"].slice(3) == [0, 0, 0] and q["shocked"].size() == (3 if v > 0.0 else 1) and _sum(q["beats"]) == (6 if v > 0.0 else 0)
		ok = ok and good
		said.append("LIGHT_SPLASH %s: A took %d, B and C %d and %d; %d Shocked (bolts %s); %d bolts in all, the pack lost %d to them; \"%s\"" % [str(v), hit, q["hit"][1], q["hit"][2], q["shocked"].size(), str(q["shocked"]), _sum(q["beats"]), _sum(q["lost"]), _line_of(q["r"], "Lightning")])
	Words.LIGHT_SPLASH = keep3
	h.loadout.refresh()
	_line(ok and keep3 == 1.0, "CHOICE 3 (his: “Yes, as Flame and Frost do (Recommended)”), the one line words.gd LIGHT_SPLASH changed and nothing else: %s" % "; ".join(said))
	var keep4: Array = Words.SHOCK_BEAT_SECS
	said = []
	ok = true
	for v in [[2.0, 4.0], [1.0, 3.0]]:
		Words.SHOCK_BEAT_SECS = v
		h.loadout.refresh()
		var counts: Array = []
		for first in [0.1, 0.5, 1.0]:
			counts.append(_sum(_shock_run(first, 8.0)["beats"]))
		var q := _shock_run(float(v[0]) * 0.5, 8.0)
		var n_bolts: int = roundi(float(v[1]) / float(v[0]))
		var good: bool = absf(float(q["secs"]) - float(v[1])) < 0.01 and counts == [3 * n_bolts, 3 * n_bolts, 3 * n_bolts] and q["beats"].slice(0, n_bolts) == Array([3, 3, 3]).slice(0, n_bolts) and _sum(q["beats"]) == 3 * n_bolts
		ok = ok and good
		said.append("SHOCK_BEAT_SECS %s: Shock lasts %.1f s, a beat every %s s: bolts on each beat over 8 s %s, %d from each Shock, whenever it is laid (%s); the pack lost %d to them; \"%s\"" % [str(v), float(q["secs"]), str(v[0]), str(q["beats"]), n_bolts, str(counts), _sum(q["lost"]), _line_of(q["r"], "Lightning")])
	Words.SHOCK_BEAT_SECS = keep4
	h.loadout.refresh()
	_line(ok and keep4 == [2.0, 4.0], "CHOICE 4 (his: “Every 2 seconds, lasting 4 (Recommended)”), the one line words.gd SHOCK_BEAT_SECS changed and nothing else: %s" % "; ".join(said))


# =====================================================================================================================
# 5. GROUND_STATES: Burning, Frozen and Shocked Ground apply Burn, Chill and Shock (the design's points 3, 4, 6, 10, 11)

## What A has taken since the trace was begun, by what did it: {"hit": the move's own blows, "ground": what a ground did of its
## own harm (told as the move's, over time), "burn": its burning's bites, "poison": its poison's, "bolt": lightning not over time}.
func _took() -> Dictionary:
	var out := {"hit": 0.0, "ground": 0.0, "burn": 0.0, "poison": 0.0}
	for key in Mon.trace:
		var k := str(key)
		var v: float = Mon.trace[key]
		if not k.begins_with("move "):
			continue
		var over: bool = k.ends_with("(over time)")
		var own: bool = not k.begins_with("move -1 ")
		if not over:
			out["hit"] += v
		elif own and (k.contains(" fire ") or k.contains(" frost ")):
			out["ground"] += v
		elif k.contains(" fire "):
			out["burn"] += v
		else:
			out["poison"] += v
	return out


func _trace_on() -> void:
	Mon.trace = {}
	Mon.tracing = true


func _zone(kind: String) -> Dictionary:
	for z in M.wakes.list:
		if z["kind"] == kind:
			return z
	return {}


func _ground_states() -> void:
	var a = M._w_pack[0]
	var gear := {"phys_pct": 40.0, "fire_pct": 70.0, "frost_pct": 55.0, "light_pct": 25.0}
	var away: Vector2 = M._w_home - M._w_face * 45.0
	# ---- 3. Burning Ground ----
	# (today, for the line)
	_off()
	_put(0, [], ["fire"])
	_whole(gear)
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var z0: Dictionary = _zone("burn").duplicate()
	_tick(4.2)
	var t0 := _took()
	var burning0: float = a.burn_t
	_on(["BEHIND_PLAIN", "GROUND_STATES"])
	var rf := Words.resolve("strike", ["fire"], [null], h.loadout._d, "warrior")
	var rb := _put(0, [], ["fire"])
	_whole(gear)
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var z1: Dictionary = _zone("burn").duplicate()
	var avg: float = h.avg_hit(0, 1.0, "fire")
	var want_dps: float = avg * float(rf["ignite"]) / 3.0
	_tick(0.3)
	var dps_in: float = a.burn_dps
	var t_in: float = a.burn_t
	_tick(0.7)
	# (it steps out a second after the Strike: bitten at 0.2 and 0.7 s; its Burn 3 s from the last bite)
	a.world = away
	_tick(2.4)
	var still: float = a.burn_t
	_tick(0.4)
	var out_t: float = a.burn_t
	var t1 := _took()
	Mon.tracing = false
	_line(absf(dps_in - want_dps) < 0.01 and t_in > 2.7 and t_in <= 3.0 and absf(float(z1["dmg"]) - want_dps) < 0.01 and absf(float(rb["zone"]["dps"]) * 3.0 - float(rf["ignite"])) < 0.0001 and t1["ground"] == 0.0 and t1["burn"] > 0.0 and still > 0.0 and out_t <= 0.0 \
			and t0["ground"] > 0.0 and t0["burn"] == 0.0 and burning0 <= 0.0,
		"GROUND_STATES 3, Burning Ground under a Strike of Flame (with BEHIND_PLAIN: a physical Strike): A in it burns %.2f a second, the Burn Flame in front of that Strike would give (%.1f%% of the attack's average hit over 3 s, with his Fire Damage in place of his Physical: formula %.2f), and takes nothing else from the ground (the Burn's bites %d; the ground's own harm %d); stepped out after a second, it burns on to 3 s after its last bite, at 0.7 s (%.1f s left at 3.4 s, out by 3.8 s). Today: the ground harms by itself, %.1f a second while it stands in it (%d in 4 s), and it is not burning (%s)" % [
			dps_in, float(rf["ignite"]) * 100.0, want_dps, int(t1["burn"]), int(t1["ground"]), still, float(z0["dmg"]), int(t0["ground"]), "burn_t %.1f" % burning0])
	# (a hotter Burn on it is neither replaced nor lengthened; once it has run out the ground's takes its place)
	_put(0, [], ["fire"])
	_whole(gear)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.3)
	a.set_alight(want_dps * 5.0, 3.0)
	_tick(1.0)
	var hot_dps: float = a.burn_dps
	var hot_t: float = a.burn_t
	_tick(2.9)
	_line(absf(hot_dps - want_dps * 5.0) < 0.01 and absf(hot_t - 2.0) < 0.01 and absf(a.burn_dps - want_dps) < 0.01 and a.burn_t > 2.0 and a.burn_ground,
		"GROUND_STATES 3, a hotter Burn on it (five times the ground's, from a hit): after a second in the ground still %.2f a second with %.1f s left, neither replaced nor lengthened; once it has run out the ground's own takes its place (%.2f a second)" % [hot_dps, hot_t, a.burn_dps])
	# ---- 4. Frozen Ground ----
	_off()
	_put(0, [], ["frost"])
	_whole(gear)
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var i0: Dictionary = _zone("ice").duplicate()
	_tick(1.0)
	var chill0: float = a.chill
	var f0 := _took()
	_on(["BEHIND_PLAIN", "GROUND_STATES"])
	var rfr := Words.resolve("strike", ["frost"], [null], h.loadout._d, "warrior")
	_put(0, [], ["frost"])
	_whole(gear)
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var i1: Dictionary = _zone("ice").duplicate()
	var frozen_most := 0.0
	for k in 10:
		_tick(0.1)
		frozen_most = maxf(frozen_most, a.frozen_t)
	var chill1: float = a.chill
	var chill_t1: float = a.chill_t
	a.world = away
	_tick(1.5)
	var chill_left: float = a.chill_t
	_tick(1.0)
	var chill_gone: float = a.chill_t
	var f1 := _took()
	Mon.tracing = false
	# (a Frost Strike on what the ground has Chilled freezes it at once)
	_put(0, [], ["frost"])
	_whole(gear)
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.3)
	var before_frozen: float = a.frozen_t
	M._w_put(h, 0, "front", ["frost"])
	h._strike(0, M._w_home, M._w_face, 1.0)
	_line(absf(chill1 - float(rfr["chill"])) < 0.0001 and absf(float(i1["slow"]) - float(rfr["chill"])) < 0.0001 and float(i1["dmg"]) == 0.0 and f1["ground"] == 0.0 and frozen_most == 0.0 and chill_t1 > 1.9 and chill_t1 <= 2.5 and chill_left > 0.0 and chill_gone <= 0.0 \
			and before_frozen == 0.0 and a.frozen_t > 0.0 and f0["ground"] > 0.0 and chill0 > chill1,
		"GROUND_STATES 4, Frozen Ground under a Strike of Frost: A on it is Chilled, slowed %.0f%% (Frost in front's own Chill: %.0f%%), takes no damage from it (%d) and is never frozen by it (%.1f); stepped off after a second it stays Chilled 2.5 s from its last bite, at 0.7 s (%.1f s left 1.5 s on, gone 2.5 s on); a Frost Strike on one the ground has Chilled freezes it at once (%.1f s). Today: slowed %.0f%% only while on it, and the ice harms %.1f a second (%d in a second)" % [
			chill1 * 100.0, float(rfr["chill"]) * 100.0, int(f1["ground"]), frozen_most, chill_left, a.frozen_t, chill0 * 100.0, float(i0["dmg"]), int(f0["ground"])])
	# ---- 6. Shocked Ground ----
	_off()
	_put(0, [], ["lightning"])
	_whole(gear)
	_alone()
	M.fx.seen = {}
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var s0: Dictionary = _zone("storm").duplicate()
	M._w_mark()
	_tick(4.2)
	var storm0: int = M._w_lost()[0]
	var arcs0: int = int(M.fx.seen.get("arc", 0))
	_on(["BEHIND_PLAIN", "SHOCK", "GROUND_STATES"])
	var rl := Words.resolve("strike", ["lightning"], [null], h.loadout._d, "warrior")
	_put(0, [], ["lightning"])
	_whole(gear)
	_alone()
	M.fx.seen = {}
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	var s1: Dictionary = _zone("storm").duplicate()
	var want_bolt: float = maxf(1.0, roundf(h.avg_hit(0, 1.0, "lightning") * float(rl["shock"])))
	M._w_mark()
	_tick(4.2)
	var lone_lost: int = M._w_lost()[0]
	var lone_bolt: float = a.shock_dmg
	var lone_arcs: int = int(M.fx.seen.get("arc", 0))
	# (three in it)
	_put(0, [], ["lightning"])
	_whole(gear)
	M.fx.seen = {}
	M._monsters._shock_in = 1.0
	h._strike(0, M._w_home, M._w_face, 1.0)
	var heard0: Dictionary = M.sfx.played.duplicate()
	M._w_mark()
	var beats: Array = []
	var b0: int = M._monsters.shock_beats
	for k in 100:
		# (the sounds' own clock goes with the ticks, a hundred of them in one frame: else sfx.gd's gap between two of a sound holds all but the first)
		M.sfx._clock += 0.1
		_tick(0.1)
		if M._monsters.shock_beats != b0:
			b0 = M._monsters.shock_beats
			beats.append(M._monsters.shock_bolts)
	var three: Array = M._w_lost()
	var heard: Dictionary = _heard_since(heard0)
	var took: int = int(M.fx.seen.get("groundState", 0))
	_line(int(heard.get("shock_ground", 0)) >= 1 and int(heard.get("shock_ground", 0)) <= took and int(heard.get("shock_beat", 0)) == 4 and int(heard.get("thunder", 0)) == 0,
		"GROUND_STATES 6, SOUND (the sound chat's sixteenth batch): Shocked Ground taking hold of A, B and C (told %d times) fizzed `shock_ground` %d times (no more than one each %s s, however many walk in), its four beats one `shock_beat` each (%d), no thunder; heard: %s" % [
			took, int(heard.get("shock_ground", 0)), str(M.wakes.GROUND_FIZZ[1]), int(heard.get("shock_beat", 0)), str(heard)])
	_line(absf(lone_bolt - want_bolt) < 0.01 and lone_lost == 0 and lone_arcs == 0 and beats == [3, 3, 3, 3, 0] and int(three[0]) + int(three[1]) + int(three[2]) == 12 * int(want_bolt) and int(three[3]) == 0 and storm0 > 0 and arcs0 >= 7,
		"GROUND_STATES 6, Shocked Ground under a Strike of Lightning (with SHOCK): A alone in it is Shocked (its bolt %d, Lightning in front's own %.0f%% of the attack's average hit, with his Lightning Damage) and in 4.2 s nothing else happens to it: it lost %d, no strike of the storm (arc told %d); A, B and C in it: three bolts on every beat while they are Shocked, the ground's 4 s and a Shock's 4 s after its last bite (bolts on each beat over 10 s: %s), %d lost to them in all (formula 12 x %d). Today: the storm strikes one enemy in it every half second for %.0f: A alone lost %d in 4 s (arc told %d)" % [
			int(lone_bolt), float(rl["shock"]) * 100.0, lone_lost, lone_arcs, str(beats), int(three[0]) + int(three[1]) + int(three[2]), int(want_bolt), float(s0["dmg"]), storm0, arcs0])
	# ---- 10. the melds' fire, ice and storms are the named grounds; the flagged ones' defaults ----
	_on(["BEHIND_PLAIN", "POISON_KIND", "SHOCK", "GROUND_STATES"])
	var said: PackedStringArray = []
	var ok := true
	# Permafrost behind: ice for the fight, no damage
	_put(0, [], ["permafrost"])
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var pz: Dictionary = _zone("ice").duplicate()
	_tick(5.0)
	var pt := _took()
	var good: bool = float(pz["dur"]) > 8.0 and pt["ground"] == 0.0 and a.chill_t > 0.0 and a.chill > 0.0
	ok = ok and good
	said.append("Permafrost behind: ice for %.0f s that Chills (%.0f%%) and does no damage (%d in 5 s)%s" % [float(pz["dur"]), a.chill * 100.0, int(pt["ground"]), "" if good else " NOT"])
	# Smoulder behind: Burning Ground that lasts much longer
	_put(0, [], ["smoulder"])
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var sz: Dictionary = _zone("burn").duplicate()
	_tick(1.0)
	var st := _took()
	good = float(sz["dur"]) > 5.0 and st["ground"] == 0.0 and a.burn_t > 0.0 and a.burn_ground
	ok = ok and good
	said.append("Smoulder behind: Burning Ground for %.1f s: A is Burned by it (%.1f a second), no harm of the ground's own%s" % [float(sz["dur"]), a.burn_dps, "" if good else " NOT"])
	# Tempest behind: Shocked Ground twice as long
	_put(0, [], ["tempest"])
	_alone()
	M.fx.seen = {}
	h._strike(0, M._w_home, M._w_face, 1.0)
	var tz: Dictionary = _zone("storm").duplicate()
	_tick(1.0)
	good = float(tz["dur"]) > 7.9 and a.shock_dmg > 0.0 and int(M.fx.seen.get("arc", 0)) == 0
	ok = ok and good
	said.append("Tempest behind: Shocked Ground for %.1f s: A is Shocked (its bolt %d), no strike%s" % [float(tz["dur"]), int(a.shock_dmg), "" if good else " NOT"])
	# Frostbite behind: the ice's old figure kept for its poison
	_put(0, [], ["frostbite"])
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var fz: Dictionary = _zone("ice").duplicate()
	_tick(0.3)
	var fpoison: float = a.poison_dps
	var ft := _took()
	good = fpoison > 0.0 and float(fz.get("was", 0.0)) > 0.0 and float(fz["dmg"]) == 0.0 and ft["ground"] == 0.0
	ok = ok and good
	said.append("Frostbite behind: its ice poisons what crosses it by the ice's old figure, kept as Frostbite's own (%.2f a second: A is poisoned, %.2f a second with its cloud's), the ice itself doing no damage%s" % [float(fz.get("was", 0.0)), fpoison, "" if good else " NOT"])
	# Fumes behind: only a Burn from a hit sets its cloud off
	_put(0, [], ["fumes"])
	_alone()
	M.fx.seen = {}
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(1.5)
	var cloud_still: bool = not _zone("venom").is_empty()
	var burning_g: bool = a.burn_t > 0.0 and a.burn_ground
	a.set_alight(5.0, 3.0)
	_tick(0.2)
	good = cloud_still and burning_g and _zone("venom").is_empty()
	ok = ok and good
	said.append("Fumes behind: A, Burned by its Burning Ground in its cloud, does not set the cloud off (after 1.5 s the cloud %s); a Burn from a hit does (%s)%s" % ["lies" if cloud_still else "is gone", "gone" if _zone("venom").is_empty() else "still there", "" if good else " NOT"])
	# Wildfire behind: its sparks keep the size of today's ground
	_put(0, [], ["wildfire"])
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var wz: Dictionary = _zone("burn").duplicate()
	good = wz.has("was") and float(wz["was"]) > float(wz["dmg"])
	ok = ok and good
	said.append("Wildfire behind: its sparks are sized by what the ground did a second before (%.1f), not by its Burn (%.1f)%s" % [float(wz.get("was", 0.0)), float(wz["dmg"]), "" if good else " NOT"])
	# Jolt behind: its burst as big as the storm's strikes were
	_put(0, [], ["jolt"])
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var jz: Dictionary = _zone("storm").duplicate()
	_trace_on()
	M._w_mark()
	_tick(float(jz["dur"]) + 0.3)
	var jl: int = M._w_lost()[0]
	var want_j: float = maxf(1.0, roundf(float(jz.get("was", 0.0)) * float(jz["dur"]) * 0.6))
	good = jz.has("was") and jl == int(want_j)
	ok = ok and good
	said.append("Jolt behind: its storm's burst at its end %d (formula the storm's old strike %.1f x its %.1f s x 0.6 = %d)%s" % [jl, float(jz.get("was", 0.0)), float(jz["dur"]), int(want_j), "" if good else " NOT"])
	# Hailstorm behind: Shocked Ground that also Chills; Scald behind: its steam keeps its harm, its slow is Chill
	_put(0, [], ["hailstorm"])
	_alone()
	M.fx.seen = {}
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.3)
	good = a.shock_dmg > 0.0 and a.chill_t > 2.0 and a.chill > 0.0 and int(M.fx.seen.get("arc", 0)) == 0
	ok = ok and good
	said.append("Hailstorm behind: Shocked Ground that also Chills (its bolt %d; slowed %.0f%% for %.1f s more), no strike%s" % [int(a.shock_dmg), a.chill * 100.0, a.chill_t, "" if good else " NOT"])
	_put(0, [], ["scald"])
	_alone()
	_trace_on()
	h._strike(0, M._w_home, M._w_face, 1.0)
	_tick(0.3)
	var sct := _took()
	good = sct["ground"] > 0.0 and a.chill_t > 2.0
	ok = ok and good
	said.append("Scald behind: its steam keeps its harm (%d in its first bite) and its slow is Chill (%.0f%% for %.1f s more)%s" % [int(sct["ground"]), a.chill * 100.0, a.chill_t, "" if good else " NOT"])
	# Eruption in front: no molten pool since its card says "Every 5th attack erupts" (words.gd ERUPTION_SWAP): A burns from the hit alone
	_put(0, ["eruption"], [])
	_alone()
	h._strike(0, M._w_home, M._w_face, 1.0)
	var hit_burn: float = a.burn_dps
	_trace_on()
	_tick(1.0)
	var et := _took()
	good = Words.ERUPTION_SWAP and _zone("burn").is_empty() and et["ground"] == 0.0 and hit_burn > 0.0 and absf(a.burn_dps - hit_burn) < 0.01
	ok = ok and good
	said.append("Eruption in front: no pool on the ground; A burns from the hit (%.1f a second) and takes nothing else%s" % [hit_burn, "" if good else " NOT"])
	Mon.tracing = false
	_line(ok, "GROUND_STATES 10, the melds' fire, ice and storms are the named grounds, and the flagged ones' defaults: %s" % "; ".join(said))
	await _kindling()
	_off()


## 11. The Mage's Kindling: her patch is Burning Ground: what stands in it burns.
func _kindling() -> void:
	M.set_class("mage", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	var res := {}
	for on in [false, true]:
		_on(["GROUND_STATES"] if on else [])
		h.talents = ["kindling"]
		_put(0, ["fire"], [])
		var b = M._w_pack[3]
		h.hit_monster(M._w_pack[0], 0, 1.0, false)
		var patch: Dictionary = {}
		for z in M.wakes.list:
			if z.get("from", "") == "kindling":
				patch = z
		# (D, which her hit did not touch, set down in the patch)
		if not patch.is_empty():
			b.world = Vector2(patch["x"], patch["y"])
		_trace_on()
		M._w_mark()
		_tick(1.0)
		res[on] = {"patch": not patch.is_empty(), "dmg": float(patch.get("dmg", 0.0)), "burn": b.burn_dps, "burn_t": b.burn_t, "ground": _took()["ground"], "bites": _took()["burn"], "lost": int(M._w_lost()[3])}
		Mon.tracing = false
	_line(res[true]["patch"] and absf(float(res[true]["burn"]) - float(res[true]["dmg"])) < 0.01 and res[true]["burn_t"] > 0.0 and res[false]["burn_t"] <= 0.0 and res[false]["lost"] > 0,
		"GROUND_STATES 11, the Mage's Kindling: the patch her fire hit leaves is Burning Ground: an enemy set down in it burns as hard a second as the patch burned a second (%.1f, of %.1f), by its Burn's bites alone (%d in a second). Today: the patch harms by itself (%d in a second) and it is not burning" % [
			float(res[true]["burn"]), float(res[true]["dmg"]), int(res[true]["lost"]), int(res[false]["lost"])])
	h.talents = []
	_off()
	M.set_class("warrior", true)
	M._kit_look()
	await _wait(0.3)
	_stats0 = h.stats.duplicate(true)
	M._w_reset(h)


# =====================================================================================================================
# ALL FIVE ON: rank II of each of the five (point 9), and a monster carrying each of the five words (point 12)

func _all_on() -> void:
	_on(Words.REWORK)
	# 9. Rank II: its word's own figure half as strong again (no attribute here, so that the figure stands alone)
	var d := {"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var said: PackedStringArray = []
	var ok := true
	var pairs := {}
	for w in ["power", "fire", "frost", "lightning", "poison"]:
		pairs[w] = [Words.resolve("strike", [w], [null], d, "warrior"), Words.resolve("strike", [w + "2"], [null], d, "warrior"), Words.resolve("strike", [null], [w], d, "warrior"), Words.resolve("strike", [null], [w + "2"], d, "warrior")]
	var bare: float = Words.resolve("strike", [null], [null], d, "warrior")["dmg_mult"]
	var half := func(a: float, b: float) -> bool: return absf(b - a * 1.5) < 0.0001 and a > 0.0
	for w in pairs:
		var q: Array = pairs[w]
		var hit1: float = float(q[0]["dmg_mult"]) / bare - 1.0
		var hit2: float = float(q[1]["dmg_mult"]) / bare - 1.0
		var good: bool = half.call(hit1, hit2)
		var more := ""
		match w:
			"power":
				good = good and half.call(float(q[0]["size"]) - 1.0, float(q[1]["size"]) - 1.0) and half.call(float(q[2]["might"]), float(q[3]["might"]))
				more = "size +%.0f%% and +%.0f%%; behind, Might +%.0f%% and +%.0f%% a hit" % [(float(q[0]["size"]) - 1.0) * 100.0, (float(q[1]["size"]) - 1.0) * 100.0, float(q[2]["might"]), float(q[3]["might"])]
			"fire":
				good = good and half.call(float(q[0]["ignite"]), float(q[1]["ignite"])) and half.call(float(q[2]["zone"]["dps"]), float(q[3]["zone"]["dps"]))
				more = "Burn %.0f%% and %.0f%% over 3 s; behind, Burning Ground whose Burn is %.0f%% and %.0f%% over 3 s" % [float(q[0]["ignite"]) * 100.0, float(q[1]["ignite"]) * 100.0, float(q[2]["zone"]["dps"]) * 300.0, float(q[3]["zone"]["dps"]) * 300.0]
			"frost":
				good = good and half.call(float(q[0]["chill"]), float(q[1]["chill"])) and half.call(float(q[2]["zone"]["slow"]), float(q[3]["zone"]["slow"])) and float(q[3]["zone"]["dps"]) == 0.0
				more = "Chill %.0f%% and %.0f%%; behind, Frozen Ground whose Chill is %.0f%% and %.0f%%" % [float(q[0]["chill"]) * 100.0, float(q[1]["chill"]) * 100.0, float(q[2]["zone"]["slow"]) * 100.0, float(q[3]["zone"]["slow"]) * 100.0]
			"lightning":
				good = good and half.call(float(q[0]["shock"]), float(q[1]["shock"])) and half.call(float(q[2]["zone"]["dps"]), float(q[3]["zone"]["dps"]))
				more = "Shock's bolts %.0f%% and %.0f%%; behind, Shocked Ground whose bolts are %.0f%% and %.0f%%" % [float(q[0]["shock"]) * 100.0, float(q[1]["shock"]) * 100.0, float(q[2]["zone"]["dps"]) * 100.0, float(q[3]["zone"]["dps"]) * 100.0]
			"poison":
				good = good and half.call(float(q[0]["poison"]), float(q[1]["poison"])) and half.call(float(q[2]["cloud"]), float(q[3]["cloud"]))
				more = "doses %.0f%% and %.0f%% over 4 s; behind, a cloud of %.1f%% and %.1f%% a second" % [float(q[0]["poison"]) * 400.0, float(q[1]["poison"]) * 400.0, float(q[2]["cloud"]) * 100.0, float(q[3]["cloud"]) * 100.0]
		# (behind, the hit itself is the plain attack's: nothing behind changes it)
		good = good and float(q[2]["dmg_mult"]) == bare and float(q[3]["dmg_mult"]) == bare and not bool(q[3]["pierce"]) and q[3]["element"] == "phys"
		ok = ok and good
		said.append("%s and %s II: the hit +%.1f%% and +%.1f%%; %s%s" % [str(Words.word(w)["name"]), str(Words.word(w)["name"]), hit1 * 100.0, hit2 * 100.0, more, "" if good else " NOT"])
	_line(ok, "ALL FIVE ON, 9, rank II of each of the five, in front and behind, its word's own figure half as strong again (no attribute points, so the figure stands alone; behind, the hit is the plain attack's): %s" % "; ".join(said))
	# 12. a monster carrying each of the five words: every number on the hero as with the switches off
	var f = M._w_pack[5]
	var keep := {"max_life": h.max_life, "life": h.life, "unhurt": h.unhurt, "words": f.words.duplicate(), "half": f.half.duplicate(), "dmin": f.dmg_min, "dmax": f.dmg_max, "world": f.world}
	said = []
	ok = true
	for w in ["power", "fire", "frost", "lightning", "poison"]:
		var got: Array = []
		for on in [false, true]:
			_on(Words.REWORK if on else [])
			f.words = [w]
			f.half = []
			f.world = M._w_home + M._w_face * 0.8
			var b: Dictionary = M._fw_hit(h, f)
			got.append("%s %s took %s burn %.3f/%.3f chill %.3f/%.3f shock %.3f poison %.3f/%.3f parts %s" % [str(b.get("el", "")), str(b.get("dmg", "")), str(b.get("took", "")), float(b["burn_dps"]), float(b["burn_t"]), float(b["chill_k"]), float(b["chill_t"]), float(b["shock_t"]), float(b["poison_dps"]), float(b["poison_t"]), str(b.get("parts", []))])
		var good: bool = got[0] == got[1] and f.word_share(w) > 0.0
		ok = ok and good
		said.append("%s: %s%s" % [w, got[1], "" if good else " NOT, off: " + got[0]])
	f.words = keep["words"]
	f.half = keep["half"]
	f.dmg_min = keep["dmin"]
	f.dmg_max = keep["dmax"]
	f.world = keep["world"]
	h.max_life = keep["max_life"]
	h.life = keep["life"]
	h.unhurt = keep["unhurt"]
	h.burn_t = 0.0
	h.chill_t = 0.0
	h.shock_t = 0.0
	h.poison_t = 0.0
	_line(ok, "ALL FIVE ON, 12, a monster carrying each of the five words, one blow of 40 on him: every number on the hero as with the switches off: %s" % "; ".join(said))
	_off()


# =====================================================================================================================
# THE TABLES FOR HIM: today beside new, a quick attack and an area attack, against one enemy and against a pack

## The pack as a knot round where A stands (all six within a tile of it), or A alone.
func _knot(alone: bool) -> void:
	var spots := [Vector2(0.0, 0.0), Vector2(0.5, 0.35), Vector2(-0.45, 0.4), Vector2(0.35, -0.5), Vector2(-0.5, -0.35), Vector2(0.0, 0.75)]
	var side := Vector2(-M._w_face.y, M._w_face.x)
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		if alone and k > 0:
			m.world = M._w_home - M._w_face * (40.0 + 3.0 * k)
		else:
			m.world = M._w_home + M._w_face * (1.2 + float(spots[k].x)) + side * float(spots[k].y)
	M._w_mark()


## STILLS FOR HIS LOOK (`--part=stills --shots=<dir>`, not run by the whole check): all five switches on, the pack in a knot before
## him, the game running as it plays (its frames, its looks): what of the new rules shows today. Nothing new is drawn: Shock's bolts
## are told as today's arcs are; a Shocked enemy shows nothing of its own yet; the grounds are today's grounds, the Burn and the
## Chill they put on what stands in them shown as Flame's and Frost's are.
func _stills(dir: String) -> void:
	_on(Words.REWORK)
	# (the fight's lesson taught: no HOW TO PLAY over the pictures)
	M.loot.taught = true
	var shots := [
		["1_lightning_strike_hit", ["lightning"], [], false],
		["2_lightning_strike_shock_beat", ["lightning"], [], true],
		["3_strike_of_flame_burning_ground", [], ["fire"], false],
		["4_strike_of_frost_frozen_ground", [], ["frost"], false],
		["5_strike_of_lightning_shocked_ground_beat", [], ["lightning"], true],
		["6_lightning_strike_of_frost_beat", ["lightning"], ["frost"], true],
	]
	for s in shots:
		# (the hit of shot 2 is shot 1's: shot 1 is its first moment)
		if s[0] == "2_lightning_strike_shock_beat":
			continue
		_put(0, s[1], s[2])
		# (spread so that a bolt between two reads as a line: Lightning in front, 1.4 tiles apart, within its burst; on a ground, closer, to stand in it)
		_spread(1.4 if (s[1] as Array).has("lightning") else 0.75)
		M._monsters._shock_in = 2.0
		var g0: int = M.fx.seen.get("groundState", 0)
		await M._w_strike(h)
		# (ART: the moment a ground first puts its state on one: fx_shock.gd groundState)
		if (s[2] as Array).size() > 0:
			await M._snap_when("%s/%sa_ground_takes_hold.png" % [dir, s[0].substr(0, 1)], func() -> bool: return M.fx.seen.get("groundState", 0) > g0, 1.5)
		if s[0] == "1_lightning_strike_hit":
			await M._snap("%s/%s.png" % [dir, s[0]])
			# (ART: the Shocked between beats, crackling: fx_shock.gd)
			await M._wait(0.5)
			await M._snap("%s/1b_lightning_strike_shocked_between_beats.png" % dir)
			s = shots[1]
		if s[3]:
			var b0: int = M._monsters.shock_beats
			await M._w_until(func() -> bool: return M._monsters.shock_beats > b0 and M._monsters.shock_bolts > 0, 3.0)
			await M._snap("%s/%s.png" % [dir, s[0]])
			print("DAMAGEWORDS STILL %s: the beat's bolts %d; Shocked %s" % [s[0], M._monsters.shock_bolts, str(_shocked())])
			# (ART: a moment after the beat, the Shocked ground and the Shocked between beats: fx_shock.gd)
			if s[0] == "5_strike_of_lightning_shocked_ground_beat":
				await M._wait(0.7)
				await M._snap("%s/5b_shocked_ground_between_beats.png" % dir)
		else:
			await M._wait(1.1)
			await M._snap("%s/%s.png" % [dir, s[0]])
			var on: Array = []
			for m in M._w_pack:
				on.append("burn %.1f chill %.2f" % [m.burn_t, m.chill if m.chill_t > 0.0 else 0.0])
			print("DAMAGEWORDS STILL %s: %s" % [s[0], ", ".join(PackedStringArray(on))])
	# (ART: a Poison Strike's hit, its number, with poison a kind of damage and as it is today: fx.gd _hit)
	for q in [["7a_poison_strike_hit_today", []], ["7b_poison_strike_hit_new", Words.REWORK]]:
		_on(q[1])
		_put(0, ["poison"], [])
		_spread(1.4)
		# (what rose off the last still gone first)
		await M._wait(1.6)
		await M._w_strike(h)
		await M._wait(0.45)
		await M._snap("%s/%s.png" % [dir, q[0]])
		print("DAMAGEWORDS STILL %s: told %s" % [q[0], str(M.fx.last.get("hit", {}).get("kind", "(no kind)"))])
	_off()


## (for the stills) The pack round A, 1.3 tiles before him: B and C to its sides, D and E beyond it, F further on; `k` tiles apart.
func _spread(k: float) -> void:
	var spots := [Vector2(0.0, 0.0), Vector2(0.0, 1.0), Vector2(0.0, -1.0), Vector2(0.85, 0.55), Vector2(0.85, -0.55), Vector2(1.8, 0.0)]
	var side := Vector2(-M._w_face.y, M._w_face.x)
	for j in M._w_pack.size():
		M._w_pack[j].world = M._w_home + M._w_face * (1.3 + float(spots[j].x) * k) + side * float(spots[j].y) * k
	M._w_mark()


## What the pack loses in all in `secs` seconds to move `i` with `front` and `behind`: the Strike used as often as it may be
## (i 0), or one use of the Whirlwind, its eight turns, and what it left (i 1). The rules' time by hand; his roll 100, no
## critical hits, no gear.
func _fight(i: int, front: Array, behind: Array, alone: bool, secs := 10.0) -> int:
	var r := _put(i, front, behind)
	_knot(alone)
	M._monsters._shock_in = 1.0
	var next := 0.0
	var turns := 0
	var t := 0.0
	while t < secs - 0.001:
		if i == 0 and t >= next - 0.0001:
			h._strike(0, M._w_home, M._w_face, 1.0)
			next += 1.0 / float(r["rate"])
		elif i == 1 and turns < 8 and t >= next - 0.0001:
			h._blast(1, M._w_home, 2.0 * float(r["size"]), 1.0, "whirl", true, -20.0)
			turns += 1
			next += 0.3
		_tick(0.1)
		t += 0.1
	return _sum(M._w_lost())


func _tables() -> void:
	var fx_h = h.fx
	var fx_m = M._monsters.fx
	var fx_w = M.wakes.fx
	h.fx = null
	M._monsters.fx = null
	M.wakes.fx = null
	var d0: Dictionary = h.loadout._d.duplicate()
	var heroes := [["a new Warrior (Strength 14, Dexterity 8, Intelligence 6)", {}], ["a Warrior with 100 points of each (Strength, Dexterity, Intelligence)", {"str": 100.0, "dex": 100.0, "int": 100.0}]]
	var others := {
		"poison front": [["POISON_HIT", 0.0, "neither"], ["POISON_HIT", -20.0, "20% softer"]],
		"fire behind": [["BEHIND_SOFT", 0.85, "15% softer"], ["BEHIND_SOFT", 0.7, "30% softer"]],
		"frost behind": [["BEHIND_SOFT", 0.85, "15% softer"], ["BEHIND_SOFT", 0.7, "30% softer"]],
		"lightning behind": [["BEHIND_SOFT", 0.85, "15% softer"], ["BEHIND_SOFT", 0.7, "30% softer"], ["SHOCK_BEAT_SECS", [1.0, 3.0], "beat 1 s, 3 s"]],
		"lightning front": [["LIGHT_SPLASH", 0.5, "beside for 50%"], ["LIGHT_SPLASH", 0.0, "not beside"], ["SHOCK_BEAT_SECS", [1.0, 3.0], "beat 1 s, 3 s"]],
	}
	print("DAMAGEWORDS TABLE: what the pack loses in all in 10 seconds (his weapon's roll 100, no critical hits, no gear; the rules' time by hand). QUICK: the Strike, as often as it may be used. AREA: one use of the Whirlwind, its eight turns, and what it leaves. ONE: one enemy; PACK: six in a knot. TODAY: the five switches off; NEW: all five on, his four answers. Then each of the other answers that were offered, where it changes the number.")
	for hero in heroes:
		h.loadout.set_stats(d0)
		h.loadout.set_stats(hero[1])
		_off()
		var bare: Array = [_fight(0, [], [], true), _fight(0, [], [], false), _fight(1, [], [], true), _fight(1, [], [], false)]
		print("DAMAGEWORDS TABLE %s | no word | quick, one %d | quick, pack %d | area, one %d | area, pack %d" % [hero[0], bare[0], bare[1], bare[2], bare[3]])
		for w in ["power", "fire", "frost", "lightning", "poison"]:
			for side in ["front", "behind"]:
				var f: Array = [w] if side == "front" else []
				var b: Array = [w] if side == "behind" else []
				var cells: PackedStringArray = []
				var k := 0
				for mv in [0, 1]:
					for alone in [true, false]:
						_off()
						var today := _fight(mv, f, b, alone)
						_on(Words.REWORK)
						var new := _fight(mv, f, b, alone)
						var cell := "%s, %s: today %d (x%.2f) | new %d (x%.2f)" % ["quick" if mv == 0 else "area", "one" if alone else "pack", today, float(today) / maxf(1.0, float(bare[k])), new, float(new) / maxf(1.0, float(bare[k]))]
						for o in others.get("%s %s" % [w, side], []):
							var was = Words.choice(o[0])
							Words.set_choice(o[0], o[1])
							h.loadout.refresh()
							var alt := _fight(mv, f, b, alone)
							Words.set_choice(o[0], was)
							h.loadout.refresh()
							if alt != new:
								cell += " | %s %d (x%.2f)" % [o[2], alt, float(alt) / maxf(1.0, float(bare[k]))]
						cells.append(cell)
						k += 1
				print("DAMAGEWORDS TABLE %s | %s %s || %s" % [hero[0], str(Words.word(w)["name"]), "in front" if side == "front" else "behind", " || ".join(cells)])
	h.loadout.set_stats(d0)
	_off()
	h.fx = fx_h
	M._monsters.fx = fx_m
	M.wakes.fx = fx_w


## WHICH WORDS ARE DAMAGE WORDS (words.gd is_damage; his words, 1 Dec 2026: “Twin is not a damage word”): `--only=damagewordkind`.
## A damage word (Power, Flame, Frost, Lightning, Poison), its rank II and a melded word with one of them in it take a side's one
## damage-word place; a shape word, its level 2 and a meld of two shape words never do. Every word the game knows held against
## that, from the five alone; the side's rule as the game asks it (socket_problem; the gear screen's own place, inventory.gd); a
## side filled under the old rule still whole; and a side of two melded words, each word at its own meld's three quarters.
func run_kind(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var FIVE := ["power", "fire", "frost", "lightning", "poison"]
	var D: Dictionary = Words.data()
	var want := func(w: String) -> bool:
		var k := str(Words.word(w)["kind"])
		if k == "damage":
			return FIVE.has(w)
		if k == "rank":
			return FIVE.has(str(D["melds"]["rankOf"][w]["word"]))
		if k == "meld":
			for p in D["melds"]["of"][w]:
				if FIVE.has(str(p)):
					return true
		return false
	for c in [["twin", false], ["twin2", false], ["swift2", false], ["bleeding", false], ["bleeding2", false], ["flurry", false], ["implode", false],
			["onslaught", true], ["eruption", true], ["forking", true], ["power", true], ["power2", true], ["fire2", true], ["poison2", true]]:
		var w: String = c[0]
		var of = D["melds"]["of"].get(w, D["melds"]["rankOf"].get(w, {}).get("word", w))
		_line(Words.is_damage(w) == c[1], "%s (%s, %s): %s" % [str(Words.word(w)["name"]), str(Words.word(w)["kind"]), str(of), "a damage word" if Words.is_damage(w) else "not a damage word"])
	var wrong: Array = []
	var count := {"damage": [0, 0], "shape": [0, 0], "meld": [0, 0], "rank": [0, 0]}
	for w in D["words"]:
		var k := str(Words.word(w)["kind"])
		var yes: bool = Words.is_damage(w)
		if yes != want.call(w):
			wrong.append(w)
		if count.has(k):
			count[k][0] += 1
			count[k][1] += 1 if yes else 0
	_line(wrong.is_empty(), "every word the game knows against the rule: %d wrong %s; damage words %d of %d, shape words %d of %d, melded words %d of %d, ranked words %d of %d" % [
		wrong.size(), str(wrong.slice(0, 8)), count["damage"][1], count["damage"][0], count["shape"][1], count["shape"][0], count["meld"][1], count["meld"][0], count["rank"][1], count["rank"][0]])
	# --- the side's rule as the game asks it
	for c in [[["fire", null], "twin2", ""], [["twin2", null], "fire", ""], [["power", null], "twin", ""], [["eruption", null], "twin2", ""],
			[["fire", null], "swift2", ""], [["fire", null], "flurry", ""], [["flurry", null], "eruption", ""], [["twin2", null], "swift2", ""],
			[["fire", null], "power2", "Each side of an attack holds one damage word at most"], [["fire", null], "onslaught", "Each side of an attack holds one damage word at most"],
			[["power2", null], "fire2", "Each side of an attack holds one damage word at most"], [["eruption", null], "frost", "Each side of an attack holds one damage word at most"]]:
		var why: String = Words.socket_problem(c[0], c[1])
		_line(why == c[2], "%s beside %s: %s" % [str(Words.word(c[1])["name"]), str(Words.word(c[0][0])["name"]), "'" + why + "'" if why != "" else "goes in"])
	_line(Words.socket_problem(["fire", null], "power2", 2) == "", "with two damage words a side (the Polyglot's Mantle): POWER II beside FLAME goes in")
	# --- on his own quick attack, through the gear screen as he presses it
	var L = h.loadout
	var was_p: bool = L.practice
	var was_f: Array = L.front[0].duplicate()
	var was_b: Array = L.behind[0].duplicate()
	L.practice = true
	L.set_level(L.level, L.ring)
	L.front[0] = [null, null]
	L.behind[0] = [null, null]
	L._r = [null, null, null]
	for w in ["fire", "twin2", "power2", "flurry", "eruption"]:
		M.loot.words[w] = int(M.loot.words.get(w, 0)) + 1
	var a: String = M._inv.place(0, "front", 0, "fire")
	var b: String = M._inv.place(0, "front", 1, "twin2")
	var named: String = L.r(0)["name"]
	_line(a == "" and b == "" and L.front[0] == ["fire", "twin2"], "his quick attack, FLAME pressed onto its first slot in front ('%s'), TWIN II onto its second: %s; it reads '%s'" % [a, "'" + b + "'" if b != "" else "it goes in", named])
	var c2: String = M._inv.place(0, "front", 1, "power2")
	_line(c2 == "Each side of an attack holds one damage word at most" and L.front[0] == ["fire", "twin2"], "POWER II pressed onto TWIN II's slot beside FLAME: '%s', the side still %s" % [c2, str(L.front[0])])
	var d1: String = M._inv.place(0, "behind", 0, "flurry")
	var d2: String = M._inv.place(0, "behind", 1, "eruption")
	_line(d1 == "" and d2 == "" and L.behind[0] == ["flurry", "eruption"], "behind it, FLURRY then ERUPTION: '%s', '%s', the side %s, %s" % [d1, d2, str(L.behind[0]), L.r(0)["name"]])
	# --- a side filled under the old rule (one melded or ranked word on it): still whole, nothing taken off it
	L.front[0] = ["twin2", null]
	L.behind[0] = ["eruption", null]
	L._r = [null, null, null]
	var back: Array = L.trim()
	_line(back.is_empty() and L.front[0] == ["twin2", null] and L.behind[0] == ["eruption", null], "an old side, TWIN II in front and ERUPTION behind, made up anew: %s taken off, the sides %s and %s" % [str(back), str(L.front[0]), str(L.behind[0])])
	# --- two melded words on a side: each word at its own meld's three quarters, wherever the meld stands
	var dd: Dictionary = L._d
	var one: Dictionary = Words.resolve("strike", ["flurry", "eruption"], [], dd)
	var two: Dictionary = Words.resolve("strike", ["eruption", "flurry"], [], dd)
	var full: Dictionary = Words.resolve("strike", ["flurry", "power", "fire"], [], dd)
	_line(is_equal_approx(float(one["dmg_mult"]), float(two["dmg_mult"])) and float(one["dmg_mult"]) < float(full["dmg_mult"]),
		"FLURRY and ERUPTION in front of a Strike, either way round: x%.3f and x%.3f; FLURRY with POWER and FLAME whole, x%.3f (ERUPTION's two at three quarters each, as alone)" % [float(one["dmg_mult"]), float(two["dmg_mult"]), float(full["dmg_mult"])])
	L.front[0] = was_f
	L.behind[0] = was_b
	L.practice = was_p
	L._r = [null, null, null]
	print("DAMAGEWORDKIND DONE: %d lines, %d wrong %s" % [n, bad.size(), str(bad)])
