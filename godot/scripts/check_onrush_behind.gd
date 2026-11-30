## ONRUSH BEHIND A MOVE, HIS OWN (melds52.gd ONRUSH_QUICK; docs/gameplay/onrush_behind.md; his words, 29 Nov 2026: “Onrush, behind:
## On use, gain Speed Burst and Might.  While affected by Speed Burst, gain 3% action speed per stack of Might.”):
## `--only=onrushbehind --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots).
##   - the switch OFF: Onrush behind as the game has had it: its texts, no faster with Might in a Speed Burst, its hold of Might,
##     the enemy beside him bowled aside;
##   - the switch ON, the Warrior (hero.gd's own moves): its text his; the time between Strikes and a wait at 0, 1, 3 and 5 stacks
##     in a Speed Burst x1.00, 0.97, 0.91, 0.85; x1 without Speed Burst, without Might, without Onrush behind; every move of his
##     sped (the waits measured as they run), not only the one it is behind; six Strikes as they are made; Might from another
##     move's Power; Momentum's 7 stacks; the hold and his bowling aside gone; a monster with Onrush still rushes and bowls him
##     over; check_redo.gd's own cases, the switch off and on;
##   - the switch ON, the Ranger (heroes/kit.gd): the time between Shots, Volley's wait and his roll's; with Swift in front (words.gd
##     ACTION_SPEED on), 0.8 times those; by mana, the wait as it was and the mana 0.85 of its cost, a Volley paid for;
##   - the table for him; and, with a `--shots=` folder, the picture of the Strike's page with Onrush behind it, the switch on
##     (docs/mockups/onrush_behind/).
extends RefCounted

const Words := preload("res://scripts/words.gd")
const M52 := preload("res://scripts/melds52.gd")
const HIS := "On use, gain Speed Burst. On hit, gain Might. While affected by Speed Burst, gain 3% action speed per stack of Might."
const STACKS := [0, 1, 3, 5]
const WANT := [1.0, 0.97, 0.91, 0.85]

var M
var h
var n := 0
var bad: Array = []
var dex_speed := 0.5


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ONRUSHBEHIND %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _same(a: float, b: float) -> bool:
	return absf(a - b) < 1e-6


## A hero's numbers with no points: a weapon of one blow a second, no gear (check_action_speed.gd's).
func _d0() -> Dictionary:
	return {"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}


func _switch(on: bool) -> void:
	M52.set_onrush_quick(on, Words.data())
	h.loadout.refresh()


## His three moves emptied, and words set: [[move, side, word], ...].
func _put(sets: Array) -> void:
	M._w_put(h, 0, "front", [])
	for s in sets:
		var why: String = h.loadout.put(int(s[0]), str(s[1]), str(s[2]))
		if why != "":
			print("ONRUSHBEHIND: %s would not go %s of move %d: %s" % [s[2], s[1], s[0], why])
	h.loadout.refresh()


## So many stacks of Might on him, of the size move `i` gives, and a Speed Burst or none: as hits and a use would leave him.
func _buffs(stacks: int, burst: bool, i := 0) -> void:
	var each: float = float(h.loadout.r(i)["might"])
	if each <= 0.0:
		each = 4.5
	h.might_each = each
	h.might = each * stacks
	h.might_t = 5.0 if stacks > 0 else 0.0
	h.haste = 15.0 if burst else 0.0
	h.haste_t = 3.0 if burst else 0.0


func _clear() -> void:
	h.might = 0.0
	h.might_t = 0.0
	h.haste = 0.0
	h.haste_t = 0.0
	h.frenzy = 0
	h.frenzy_t = 0.0


## The time between his attacks now, over the same with nothing on him; a wait's the same; a move's mana the same.
func _swing_k(plain: float) -> float:
	return plain / h.attack_pace()


func _wait_k(plain: float) -> float:
	return plain / h.cd_pace()


## So much of a wait of his, run for real with the buffs held on him: how long it took. `left`: what is left of the wait now.
func _run_wait(start: Callable, left: Callable, stacks: int, burst: bool) -> float:
	start.call()
	var t := 0.0
	while t < 6.0:
		_buffs(stacks, burst)
		await M.get_tree().process_frame
		if float(left.call()) <= 0.0:
			break
		t += M.get_process_delta_time()
	_clear()
	return t


func _told(k: String) -> int:
	return int(h.m52.told.get(k, 0))


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	dex_speed = float(M.loot._attr["dexSpeed"])
	var was: bool = M52.ONRUSH_QUICK
	var was_as: bool = Words.ACTION_SPEED
	var regen: float = h.stats["life_regen"]
	h.stats["life_regen"] = 0.0
	var T: Dictionary = M52.T()
	var doc: String = T["words"]["onrush"]["behindText"]
	var redone: String = T["redo"]["onrush"]["behindText"]
	var pack: Array = M._w_pack
	var across := Vector2(-M._w_face.y, M._w_face.x)
	# (on at his yes, 29 Nov 2026, by 21:30; every line below sets the switch it needs itself)
	_line(was, "the switch as it is pushed: %s" % ("OFF" if not was else "ON"))

	# =============================================================== OFF: as the game has had it
	_switch(false)
	_put([[0, "behind", "onrush"]])
	M._w_reset(h)
	var page: Array = h.loadout.r(0)["lines"]
	var page_line := "of the Onrush: " + doc
	_line(str(Words.word("onrush")["behindText"]) == redone and redone.contains("bowled aside") and page.has(page_line) and doc.contains("doesn't fade"),
		"OFF, the texts as they were: the rune's \"%s\"; on the Strike's page \"%s\"" % [Words.word("onrush")["behindText"], page_line])
	var pa: float = h.attack_pace()
	var pc: float = h.cd_pace()
	_buffs(5, true)
	_line(_same(_swing_k(pa), 1.0) and _same(_wait_k(pc), 1.0) and h.might_stacks() == 5,
		"OFF, 5 stacks of Might in a Speed Burst: the time between Strikes x%.6f, a wait x%.6f: no faster" % [_swing_k(pa), _wait_k(pc)])
	# (the hold: a might that would run out in 0.3 s, a burst of 3 s: still there after 1 s)
	h.m52.told = {}
	_buffs(3, true)
	h.might_t = 0.3
	await M._wait(1.0)
	_line(h.might > 0.0 and _told("onrush:hold") > 0, "OFF, the hold: his Might, 0.3 s left of it in a Speed Burst, a second on: %.2f%% (held; onrush:hold told %d)" % [h.might, _told("onrush:hold")])
	# (the bowling aside: one beside him in a Speed Burst)
	M._w_reset(h)
	h.m52.told = {}
	h.m52._throttle = {}
	pack[1].world = M._w_home + across * 0.7
	var stood: Vector2 = pack[1].world
	_buffs(0, true)
	await M._wait(0.6)
	_line(_told("onrush:bowl") > 0 and pack[1].world.distance_to(stood) > 0.3, "OFF, his bowling aside: the enemy beside him in a Speed Burst thrown %.2f tiles (onrush:bowl told %d)" % [pack[1].world.distance_to(stood), _told("onrush:bowl")])
	var off_redo = preload("res://scripts/check_redo.gd").new(M, h)
	off_redo.dir = ""
	var off_seen: String = await off_redo._case("onrush", "behind", false)
	_line(off_seen == "onrush:bowl", "OFF, check_redo.gd's own case of Onrush behind: its moment seen, \"%s\"" % off_seen)

	# =============================================================== ON: his own, the Warrior
	_switch(true)
	_put([[0, "behind", "onrush"]])
	M._w_reset(h)
	var name0: String = h.loadout.r(0)["name"]
	page = h.loadout.r(0)["lines"]
	var wd: Dictionary = Words.word("onrush")
	_line(str(wd["behindText"]) == HIS and page.has("of the Onrush: " + HIS) and str(wd["frontText"]) == str(T["redo"]["onrush"]["frontText"]) and str(wd["monsterText"]) == str(T["redo"]["onrush"]["monsterText"]),
		"ON, the text behind, the rune's and on the page of \"%s\": \"%s\"; in front and on enemies as they were" % [name0, wd["behindText"]])
	_clear()
	pa = h.attack_pace()
	pc = h.cd_pace()
	var plain_rate: float = h.rate()
	var ks: Array = []
	var kw: Array = []
	var ok := true
	for j in STACKS.size():
		_buffs(STACKS[j], true)
		ks.append(_swing_k(pa))
		kw.append(_wait_k(pc))
		ok = ok and _same(ks[j], WANT[j]) and _same(kw[j], WANT[j]) and h.might_stacks() == STACKS[j] and _same(plain_rate / h.rate(), WANT[j])
	_line(ok, "ON, the Warrior, Onrush behind his Strike, 0, 1, 3 and 5 stacks in a Speed Burst: the time between Strikes x%.2f, %.2f, %.2f, %.2f; a wait x%.2f, %.2f, %.2f, %.2f (5 stacks: %.1f%% more uses a second)" % [
		ks[0], ks[1], ks[2], ks[3], kw[0], kw[1], kw[2], kw[3], (1.0 / float(ks[3]) - 1.0) * 100.0])
	_buffs(5, false)
	var no_burst: float = _swing_k(pa)
	var no_burst_w: float = _wait_k(pc)
	_buffs(0, true)
	var no_might: float = _swing_k(pa)
	var no_might_w: float = _wait_k(pc)
	_put([[0, "front", "onrush"]])
	_buffs(5, true)
	var front_only: float = _swing_k(pa)
	var front_only_w: float = _wait_k(pc)
	_line(_same(no_burst, 1.0) and _same(no_burst_w, 1.0) and _same(no_might, 1.0) and _same(no_might_w, 1.0) and _same(front_only, 1.0) and _same(front_only_w, 1.0),
		"ON, 5 stacks and no Speed Burst x%.2f, x%.2f; a Speed Burst and no Might x%.2f, x%.2f; both, Onrush in front only x%.2f, x%.2f: no faster" % [no_burst, no_burst_w, no_might, no_might_w, front_only, front_only_w])
	# (every move of his: Onrush behind the Strike alone, the Whirlwind's wait and the Lunge's run for real; behind the Whirlwind
	# alone, the Strike)
	_put([[0, "behind", "onrush"]])
	M._w_reset(h)
	var w0: float = await _run_wait(func() -> void: h._whirl_cd = 2.0, func() -> float: return h._whirl_cd, 0, true)
	var w5: float = await _run_wait(func() -> void: h._whirl_cd = 2.0, func() -> float: return h._whirl_cd, 5, true)
	var l5: float = await _run_wait(func() -> void: h._lunge_cd = 2.0, func() -> float: return h._lunge_cd, 5, true)
	_put([[1, "behind", "onrush"]])
	_buffs(5, true, 1)
	var strike_k: float = plain_rate / h.rate()
	_clear()
	_line(absf(w0 - 2.0) < 0.07 and absf(w5 - 1.7) < 0.07 and absf(l5 - 1.7) < 0.07 and _same(strike_k, 0.85),
		"ON, every move of his: Onrush behind the Strike alone, 2 s of the Whirlwind's wait run in %.2f s with no Might, %.2f s at 5 stacks, 2 s of the Lunge's in %.2f s (1.70); behind the Whirlwind alone, the time between Strikes x%.2f" % [w0, w5, l5, strike_k])
	# (six Strikes as they are made: Speed Burst on each use, a stack on each hit, each next blow sooner)
	_put([])
	M._w_reset(h)
	await M._w_strike(h)
	var plain_gap: float = await M._w_strike_again(h)
	await M._wait(1.2)
	_put([[0, "behind", "onrush"]])
	M._w_reset(h)
	await M._wait(0.2)
	var gaps: Array = []
	var seen: Array = []
	var bursts := true
	await M._w_strike(h)
	seen.append(h.might_stacks())
	for k in 5:
		bursts = bursts and h.haste_t > 0.0
		var g: float = await M._w_strike_again(h)
		gaps.append(g)
		seen.append(h.might_stacks())
	# (a Strike is begun on the first frame his time between blows is up: never sooner than it, two frames later at most)
	var due: float = 1.0 / plain_rate
	var gaps_ok: bool = plain_gap >= due - 0.001 and plain_gap <= due + 0.07
	var gaps_said: Array = []
	for k in 5:
		var want_g: float = due * (1.0 - 0.03 * mini(k + 1, 5))
		gaps_ok = gaps_ok and float(gaps[k]) >= want_g - 0.001 and float(gaps[k]) <= want_g + 0.07
		gaps_said.append("%.3f s (due %.3f)" % [gaps[k], want_g])
	_line(seen == [1, 2, 3, 4, 5, 5] and bursts and gaps_ok,
		"ON, six Strikes of the Onrush as they are made: his stacks after each %s, a Speed Burst on him throughout; each next Strike begun after %s; with no words, after %.3f s (due %.3f): none sooner than due, none more than two frames after" % [str(seen), ", ".join(PackedStringArray(gaps_said)), plain_gap, due])
	await M._wait(0.4)
	# (Might from another move: Power behind the Strike, Onrush behind the Whirlwind; three blows, and a Speed Burst)
	_put([[0, "behind", "power"], [1, "behind", "onrush"]])
	M._w_reset(h)
	await M._wait(0.2)
	await M._w_strike(h)
	await M._w_strike_again(h)
	await M._w_strike_again(h)
	var p_each: float = h.loadout.r(0)["might"]
	var p_might: float = h.might
	var p_stacks: int = h.might_stacks()
	var before: float = plain_rate / h.rate()
	h.haste = 15.0
	h.haste_t = 3.0
	var p_k: float = plain_rate / h.rate()
	var p_w: float = _wait_k(pc)
	_line(p_stacks == 3 and _same(before, 1.0) and _same(p_k, 0.91) and _same(p_w, 0.91),
		"ON, Might from another move: Power behind the Strike (+%.1f%% a stack), Onrush behind the Whirlwind, three blows: Might %.1f%%, %d stacks; no Speed Burst x%.2f; with one, the time between Strikes x%.2f, a wait x%.2f" % [p_each, p_might, p_stacks, before, p_k, p_w])
	_clear()
	await M._wait(0.4)
	# (Momentum behind another move: two more stacks)
	_put([[0, "behind", "onrush"], [1, "behind", "momentum"]])
	var most_m: int = roundi(h.m52.might_most(1))
	_buffs(7, true)
	var m_stacks: int = h.might_stacks()
	var m_k: float = _swing_k(pa)
	_put([[0, "behind", "onrush"]])
	_buffs(7, true)
	var c_stacks: int = h.might_stacks()
	var c_k: float = _swing_k(pa)
	_clear()
	_line(most_m == 7 and m_stacks == 7 and _same(m_k, 0.79) and c_stacks == 5 and _same(c_k, 0.85),
		"ON, Momentum behind another move (Might to %d stacks): seven stacks' worth of Might counted %d, x%.2f; without Momentum the same counted %d, x%.2f" % [most_m, m_stacks, m_k, c_stacks, c_k])
	# (the hold gone)
	_put([[0, "behind", "onrush"]])
	M._w_reset(h)
	h.m52.told = {}
	_buffs(3, true)
	h.might_t = 0.3
	await M._wait(1.0)
	_line(h.might == 0.0 and h.haste_t > 0.0 and _told("onrush:hold") == 0 and _told("onrush:quick") > 0,
		"ON, the hold gone: his Might, 0.3 s left of it in a Speed Burst, a second on: %.2f%% (run out; onrush:hold told %d, onrush:quick %d)" % [h.might, _told("onrush:hold"), _told("onrush:quick")])
	# (his bowling aside gone)
	M._w_reset(h)
	h.m52.told = {}
	h.m52._throttle = {}
	pack[1].world = M._w_home + across * 0.7
	stood = pack[1].world
	_buffs(3, true)
	await M._wait(0.6)
	_line(_told("onrush:bowl") == 0 and pack[1].world.distance_to(stood) < 0.01, "ON, his bowling aside gone: the enemy beside him in a Speed Burst moved %.2f tiles (onrush:bowl told %d)" % [pack[1].world.distance_to(stood), _told("onrush:bowl")])
	_clear()
	# (a monster with Onrush: its rush, and its blow after it bowling him over)
	M._w_reset(h)
	_put([])
	h.m52.told = {}
	var foe = pack[0]
	foe.words = ["onrush", "swift", "power"]
	foe.m52 = {}
	foe.world = h.world + M._w_face * 2.6
	var t := 0.0
	while t < 3.0 and _told("onrush:rush") == 0:
		await M._wait(0.1)
		t += 0.1
	var rushed_to: float = foe.world.distance_to(h.world)
	var he_was: Vector2 = h.world
	h.blow_by = foe
	h.hurt_by(20.0, "phys", foe.words, {}, foe, foe.world)
	h.blow_by = null
	await M._wait(0.3)
	_line(_told("onrush:rush") > 0 and rushed_to < 1.6 and _told("onrush:bowl") > 0 and h.world.distance_to(he_was) > 0.5,
		"ON, a monster with Onrush, as it was: from 2.6 tiles it rushed to %.1f (onrush:rush told %d); its blow then bowled him over %.2f tiles (onrush:bowl told %d)" % [rushed_to, _told("onrush:rush"), h.world.distance_to(he_was), _told("onrush:bowl")])
	foe.words = []
	foe.m52 = {}
	h.life = h.max_life
	# (check_redo.gd's own cases, the switch on: behind, and on a monster)
	var on_redo = preload("res://scripts/check_redo.gd").new(M, h)
	on_redo.dir = ""
	var on_seen: String = await on_redo._case("onrush", "behind", false)
	var foe_seen: String = await on_redo._foe("onrush", false)
	on_redo._fresh()
	_line(on_seen == "onrush:quick" and foe_seen == "onrush:rush", "ON, check_redo.gd's own cases of Onrush: behind, its moment seen, \"%s\"; carried by a monster, \"%s\"" % [on_seen, foe_seen])

	# =============================================================== ON: the Ranger (heroes/kit.gd)
	M.set_class("ranger", true)
	M._kit_look()
	var L = h.loadout
	L.set_level(20, true)
	L.limit = "cooldown"
	h.kit.limit_changed()
	_put([[0, "behind", "onrush"]])
	_clear()
	await M._wait(0.6)
	var kit = h.kit
	var at: Vector2 = h.world + M._w_face * 3.0
	pa = h.attack_pace()
	pc = h.cd_pace()
	kit.swing_t = 0.0
	kit._use_basic(at)
	var shot0: float = kit.swing_t
	await M._wait(shot0 + 0.5)
	_buffs(5, true)
	kit.swing_t = 0.0
	kit._use_basic(at)
	var shot5: float = kit.swing_t
	_clear()
	await M._wait(shot0 + 0.5)
	var top: int = kit.max_charges[2]
	var v_start := func() -> void:
		kit.charges[1] = 0
		kit.cd[1] = 2.0
	var v_left := func() -> float:
		return 0.0 if kit.charges[1] > 0 else maxf(kit.cd[1], 0.001)
	var r_start := func() -> void:
		kit.charges[2] = top - 1
		kit.cd[2] = 2.0
	var r_left := func() -> float:
		return 0.0 if kit.charges[2] >= top else maxf(kit.cd[2], 0.001)
	var v0: float = await _run_wait(v_start, v_left, 0, true)
	var v5: float = await _run_wait(v_start, v_left, 5, true)
	var r5: float = await _run_wait(r_start, r_left, 5, true)
	_line(_same(shot5 / shot0, 0.85) and absf(v0 - 2.0) < 0.07 and absf(v5 - 1.7) < 0.07 and absf(r5 - 1.7) < 0.07,
		"ON, the Ranger (the kit's moves), Onrush behind his Shot alone, 5 stacks in a Speed Burst: the time to his next Shot %.3f s, from %.3f s (x%.2f); 2 s of the Volley's wait run in %.2f s (%.2f s with no Might), 2 s of his roll's in %.2f s (1.70)" % [shot5, shot0, shot5 / shot0, v5, v0, r5])
	# (with Swift in front, the action speed switch on: 0.8 times those, at no points; the table's numbers)
	Words.ACTION_SPEED = true
	var table := {}
	var swift_ok := true
	for j in STACKS.size():
		_buffs(STACKS[j], true)
		var k: float = _swing_k(pa)
		var kc: float = _wait_k(pc)
		var s: Dictionary = Words.resolve("strike", [null], ["onrush"], _d0(), "warrior")
		var v: Dictionary = Words.resolve("volley", [null], ["onrush"], _d0(), "ranger")
		var ss: Dictionary = Words.resolve("strike", ["swift"], ["onrush"], _d0(), "warrior")
		var vs: Dictionary = Words.resolve("volley", ["swift"], ["onrush"], _d0(), "ranger")
		var row: Array = [k / float(s["rate"]), float(v["cooldown"]) * kc, k / float(ss["rate"]), float(vs["cooldown"]) * kc]
		table[STACKS[j]] = row
		swift_ok = swift_ok and _same(row[0], WANT[j]) and _same(row[1], 5.0 * WANT[j]) and _same(row[2], 0.8 * WANT[j]) and _same(row[3], 4.0 * WANT[j])
	_clear()
	_line(swift_ok, "ON, with Swift in front (action speed on), no points: Strike %.3f, %.3f, %.3f, %.3f s and Volley %.3f, %.3f, %.3f, %.3f s at 0, 1, 3 and 5 stacks: 0.8 times Onrush's alone, each" % [
		table[0][2], table[1][2], table[3][2], table[5][2], table[0][3], table[1][3], table[3][3], table[5][3]])
	# (in the game: Swift in front of his Volley too, the wait it begins and how fast it runs)
	_put([[0, "behind", "onrush"], [1, "front", "swift"]])
	var vol_swift: float = float(L.r(1)["cooldown"])
	_put([[0, "behind", "onrush"]])
	var vol_plain: float = float(L.r(1)["cooldown"])
	_buffs(5, true)
	var both: float = vol_swift * _wait_k(pc)
	_clear()
	_line(_same(both, vol_swift * 0.85) and vol_swift < vol_plain, "ON, in the game, this Ranger (Dexterity %d): his Volley's wait %.3f s; Swift in front %.3f s; at 5 stacks in a Speed Burst %.3f s (0.85 of Swift's)" % [int(L._d["dex"]), vol_plain, vol_swift, both])
	Words.ACTION_SPEED = was_as
	# (by mana: the wait as it was, the mana 0.85 of its cost; a Volley paid for)
	L.limit = "mana"
	L.refresh()
	kit.limit_changed()
	_put([[0, "behind", "onrush"]])
	_clear()
	await M._wait(0.3)
	var cost: float = float(L.r(1)["mana"])
	var moment: float = float(L.r(1)["cooldown"])
	var mregen: float = h.mana_regen
	h.mana_regen = 0.0
	var pm: float = h.cd_pace()
	_buffs(5, true)
	var mana_wait: float = pm / h.cd_pace()
	var mana_swing: float = pa / h.attack_pace()
	var asked: float = h.mana_of(1)
	_clear()
	var paid: Array = []
	for st in [0, 5]:
		h.mana = h.max_mana
		kit.charges[1] = 1
		kit.cd[1] = 0.0
		var uses0: int = h.uses[1]
		var m0: float = h.mana
		_buffs(st, true)
		kit._use_skill(1, at)
		var tt := 0.0
		while tt < 2.0 and h.uses[1] == uses0:
			_buffs(st, true)
			await M.get_tree().process_frame
			tt += M.get_process_delta_time()
		paid.append(m0 - h.mana)
		_clear()
		await M._wait(1.0)
	h.mana_regen = mregen
	_line(cost > 0.0 and _same(mana_wait, 1.0) and _same(mana_swing, 0.85) and _same(asked, cost * 0.85) and _same(paid[0], cost) and _same(paid[1], cost * 0.85),
		"ON, by mana, 5 stacks in a Speed Burst: the moment between uses (%.1f s) run x%.2f, as it was; the Volley's mana %.2f, from %.0f (x%.2f); a Volley made paid %.2f (with no Might %.2f); his Shots x%.2f" % [moment, mana_wait, asked, cost, asked / cost, paid[1], paid[0], mana_swing])
	L.limit = "cooldown"
	L.refresh()
	kit.limit_changed()

	# =============================================================== OFF again: today
	_switch(false)
	_put([[0, "behind", "onrush"]])
	_buffs(5, true)
	var again: float = _swing_k(pa)
	var again_w: float = _wait_k(pc)
	_clear()
	_line(_same(again, 1.0) and _same(again_w, 1.0) and str(Words.word("onrush")["behindText"]) == redone and (L.r(0)["lines"] as Array).has(page_line),
		"the switch off again: x%.2f, x%.2f, and the texts as they were (\"%s\")" % [again, again_w, Words.word("onrush")["behindText"]])

	# --- the table for him ---
	print("ONRUSHBEHIND TABLE (the time between uses, Speed Burst on him; no points, a weapon of one blow a second; Volley's own wait 5 s). Stacks of Might | Strike | Volley | Strike, Swift in front | Volley, Swift in front")
	for st in STACKS:
		print("ONRUSHBEHIND TABLE %d | %.2f s | %.2f s | %.2f s | %.2f s" % [st, table[st][0], table[st][1], table[st][2], table[st][3]])
	# --- the picture: the Warrior's Strike with Onrush behind it, its page, the switch on ---
	M.set_class("warrior", true)
	M._kit_look()
	if dir != "":
		await _picture(dir)
	M52.set_onrush_quick(was, Words.data())
	Words.ACTION_SPEED = was_as
	h.loadout.refresh()
	h.stats["life_regen"] = regen
	print("ONRUSHBEHIND: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func _picture(dir: String) -> void:
	_switch(true)
	M.loot.level = 20
	M.loot.points = 0
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.unhurt = true
	_clear()
	await M._wait(1.0)
	_put([[0, "behind", "onrush"]])
	M._inv.toggle()
	await M._wait(0.4)
	M._inv._page = "attacks"
	M._inv._focus = 0
	# (the rune pressed in its slot: its card, the move's name and the rune's own line of the move's)
	M._inv._look = [0, "behind", 0]
	M._inv.queue_redraw()
	await M._wait(0.4)
	await M._snap("%s/01_strike_of_the_onrush.png" % dir)
	_line((h.loadout.r(0)["lines"] as Array).has("of the Onrush: " + HIS) and M._inv._look != null, "the picture: the page of \"%s\", its rune pressed, the card's line \"of the Onrush: %s\"" % [h.loadout.r(0)["name"], HIS])
	M._inv._look = null
	M._inv.toggle()
	_switch(false)
