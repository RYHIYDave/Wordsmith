## THE DAMAGE WORDS REWORKED TO HIS NEW DESCRIPTIONS (words.gd POWER_PHYS, BEHIND_PLAIN, POISON_KIND, SHOCK, GROUND_STATES;
## docs/gameplay/damage_words_rework.md part 7, docs/gameplay/power_in_front.md part 5): `--only=damagewords --shots=<dir>`, on
## floor 2's pack of six skeletons as the words check gathers it (A and B 1.2 tiles before him, C at 2.1, D at 3.8, E at 5.2, F at
## 9.5). Each line turns on the switches it names and no other, and holds the game with them ON against the game with them OFF,
## blow for blow: thirty blows wherever a number is held, the dice the same for both. `--part=1` to `--part=5`: one switch's lines
## alone; `--part=choices`: the four choices'; `--part=tables`: the tables for him.
##   1 POWER_PHYS     the Power design's nine points.
##   2 BEHIND_PLAIN   the design's points 1 and 2: a Strike of Flame physical and as hard as a plain Strike; a Shot of Flame stops on
##                    the first enemy and leaves its ground along its way and where it ends; a Power Strike of Flame.
##   3 POISON_KIND    points 7 and 8: a Poison Strike; Blight, Fumes, Frostbite, Contagion half and half.
##   4 SHOCK          points 5, 10 (the bolts' melds) and 11 (the Mage's Forking and Overload).
##   5 GROUND_STATES  points 3, 4, 6, 10 (the grounds' melds) and 11 (Kindling).
##   and with all five on: point 9 (rank II of each, in front and behind) and point 12 (a monster carrying each of the five words:
##   every number on the hero as with the switches off).
##   THE FOUR CHOICES: each is one line in words.gd; that one value changed and nothing else, the game follows.
## The first line holds all five OFF as they are pushed.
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


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var pushed: Array = Words.REWORK.filter(func(k): return Words.is_on(k))
	if not await _setup():
		print("DAMAGEWORDS: floor 2 has no hall or no pack of skeletons")
		return
	var part: String = M._arg("part")
	_line(pushed.is_empty() or OS.has_environment("WS_" + str(pushed[0])), "the five switches as they are pushed: %s; the four choices as they stand: a Poison attack %+d%%, the softer hit behind x%.2f, Lightning beside its target x%.1f, Shock's beat every %s s lasting %s s (each his answer of 29 Nov 2026, the design's pick)" % [
		"all OFF" if pushed.is_empty() else "ON " + str(pushed), int(Words.POISON_HIT), Words.BEHIND_SOFT, Words.LIGHT_SPLASH, str(Words.shock_beat()), str(Words.shock_secs())])
	if part in ["", "1"]:
		await _power_phys()
	if part in ["", "2"]:
		await _behind_plain()
	if part in ["", "3"]:
		await _poison_kind()
	if part in ["", "choices"]:
		await _choices()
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
	_off()
