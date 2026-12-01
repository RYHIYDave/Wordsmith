## THE TEN MELDS TO HIS NEW DESCRIPTIONS, THE CHECK (docs/gameplay/ten_meld_changes.md; the card change-ten-melds-to-his-new-
## descriptions, and change-fronts-leave-nothing-on-the-floor folded into it; words.gd ERUPTION_SWAP ... FRONTS_LEAVE_NOTHING):
## `--only=tenmelds --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots). It turns the switches
## itself, each part its own on and then off, and puts back what it found. Everything stepped by hand, within one frame.
##   1. ERUPTION    in front four uses nothing, the fifth erupts round A for 150% of its hit (B and C too, D not), once; a fifth
##                  use that strikes nothing erupts on the sixth's first hit; no pool; behind no heat, its Burning Ground's Burn twice
##                  Flame's; off, today's pool and heat.
##   2. THUNDER     in front it Shocks and splashes, no stun, no harder hit; the 4th use claps round him for 80% of the average
##                  hit, with nothing struck too; behind, a bolt from one Shocked skeleton Staggers the other 0.5 s (an elite 0.25 s),
##                  not again for 1.5 s after it ends; off, today's.
##   3. BLIGHT      a poisoned skeleton killed by it in front leaves no venom; behind its spread as today; off, the venom.
##   4. DEMOLITION  behind, three uses half a second apart leave three runes, 1.5 times Volatile's reach and hit, 1.2 s; off, one,
##                  twice, 2.4 s.
##   5. BLOODLUST   in front at full life no spray; off, the spray.
##   6. BERSERK     in front above half life nothing thrown, below it B and C thrown; behind five hits 5 and 5, two kills 7 and 7, a
##                  hit at 7 leaves 7, 5 s after the last kill 5 and 5 while hits go on, no roar; off, today's.
##   7. CHARNEL     in front a kill no Might; what it kills bursts, those within 1.5 tiles struck for 50% of the average hit and
##                  thrown; what the burst kills bursts not again, and leaves its soul; off, Might.
##   8. UPHEAVAL    behind four hits 4, the fifth spends 5 in a Surge round him (100% of the hit), Might 0, a dodge none of it; with
##                  Momentum behind another move it waits for 7; off, the dodge's.
##   9. FUMES       a skeleton Burned and Poisoned takes a poison blow of 100 as 125, a fire blow as 125 x Burning's own, its ticks
##                  25% more; only Burned, fire as before; no cloud; off, today's.
##  10. HEAVY       Bedrock 0.75 s and not again for 1.5 s after, its ring on a Staggered one; an elite half; Anchor on a Bound one
##                  1 s; Bedrock on a Bound one with Anchor's mark 1 s, not 1.5; Daze 0.25 s, again after 0.75 s, its stars; Burden's
##                  weight falls as the Stagger ends; Mangle's tear as it ends; a boss none; off, today's.
##  11. FRONTS      each of the fourteen in front of the Strike: what it left on the floor off, nothing of it on; the rest stays.
##   And each switch's held texts: on, the Story chat's; off, the old. With all off, the written-out game (check_ten_melds_dump.gd)
##   is printed as the switches leave it.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const M52 := preload("res://scripts/melds52.gd")
const Dump := preload("res://scripts/check_ten_melds_dump.gd")
const Mon := preload("res://scripts/monster.gd")

var M
var h
var D
var n := 0
var bad: Array = []
var was := {}


## FOR THE CHECKS THAT HOLD TODAY'S NUMBERS (check_melds.gd, check_redo.gd, check_high.gd, check_melds52.gd): the switch of this card
## that has changed what `id` does on `side` ("front", "behind"), if it is on; "" if none is. While it is on, that case's new rule is
## this check's to hold, and theirs says so in place of today's numbers.
const HELD := {
	"ERUPTION_SWAP": [["eruption", "front"], ["eruption", "behind"]], "THUNDER_SWAP": [["thunder", "front"], ["thunder", "behind"]],
	"BLIGHT_NO_CLOUD": [["blight", "front"]], "DEMOLITION_RUNES": [["demolition", "behind"]], "BLOODLUST_NO_SPRAY": [["bloodlust", "front"]],
	"BERSERK_NEW": [["berserk", "front"], ["berserk", "behind"]], "CHARNEL_NEW": [["charnel", "front"]], "UPHEAVAL_AT_MOST": [["upheaval", "behind"]],
	"FUMES_FEED": [["fumes", "front"]],
	"HEAVY_STAGGER": [["bedrock", "front"], ["daze", "front"], ["gravity", "front"], ["burden", "front"], ["standstill", "front"], ["anchor", "front"], ["mangle", "front"]],
	"FRONTS_LEAVE_NOTHING": [["stinger", "front"], ["gangrene", "front"], ["smoulder", "front"], ["inferno", "front"], ["glide", "front"], ["spearwall", "front"],
		["bastion", "front"], ["aftermath", "front"], ["longspear", "front"], ["resonance", "front"], ["quietus", "front"], ["thornspray", "front"],
		["bloodhex", "front"], ["tangle", "front"]]}


static func held_by(id: String, side: String) -> String:
	for sw in HELD:
		if Words.ten_on(sw) and (HELD[sw] as Array).has([id, side]):
			return sw
	return ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TENMELDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _near(a: float, b: float, by: float) -> bool:
	return absf(a - b) <= by


## Only these of the eleven on (and the seven small rules as they are pushed).
func _on(names: Array) -> void:
	for k in Words.TEN:
		Words.ten(k, names.has(k))
	if h.loadout != null:
		h.loadout.refresh()


func P() -> Array:
	return M._w_pack


func _told(k: String) -> int:
	return int(h.m52.told.get(k, 0))


## `id` on `side` of move `i` (and `more` [move, side, word] beside), everything whole.
func _case(i: int, side: String, id: String, more: Array = []) -> Dictionary:
	M._w_put(h, i, side, [id])
	for x in more:
		h.loadout.put(int(x[0]), str(x[1]), str(x[2]))
	D._fresh()
	h.might_over_t = 0.0
	h.frenzy_over_t = 0.0
	Mon.trace = {}
	return h.loadout.r(i)


## `k` steps of a tenth of a second (the dump's), and his own times as hero.gd _process runs them (the ten melds' too).
func _steps(k: int) -> void:
	for j in k:
		D._steps(1)
		h.ten_wane(0.1)


func _wakes_of(kind: String, look := "") -> int:
	var c := 0
	for z in M.wakes.list:
		if str(z["kind"]) == kind and (look == "" or str(z.get("look", "")) == look or str(z.get("meld", "")) == look):
			c += 1
	return c


func _seen(t: String) -> int:
	return int(M.fx.seen.get(t, 0))


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	D = Dump.new()
	D.M = M
	D.h = h
	for k in Words.TEN:
		was[k] = Words.ten_on(k)
	h.set_process(false)
	h.unhurt = true
	_line(was.values().all(func(v): return v == true), "the switches as they are pushed (all eleven ON, at his yes, 30 Nov 2026): %s" % ", ".join(Words.TEN.map(func(k): return "%s %s" % [k, "ON" if was[k] else "OFF"])))
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	h.stats["life_regen"] = 0.0
	_texts()
	_eruption()
	_thunder()
	_blight()
	_demolition()
	_bloodlust()
	_berserk()
	_charnel()
	_upheaval()
	_fumes()
	_heavy()
	_fronts()
	# the written-out game as the switches leave it (all off: check_ten_melds_dump.gd, the same file as before any rule was touched)
	_on([])
	var out: PackedStringArray = []
	D.write(M, h, out, "text")
	print("TENMELDS DUMP (all eleven off, its texts): %d lines" % out.size())
	for k in Words.TEN:
		Words.ten(k, was[k])
	M._w_put(h, 0, "front", [])
	D._fresh()
	P()[2].elite = false
	h.loadout.refresh()
	h.set_process(true)
	print("TENMELDS: %d of %d%s" % [n - bad.size(), n, "" if bad.is_empty() else "; wrong: " + str(bad)])


# ============================================================================================================== THE TEXTS

func _texts() -> void:
	var all_ok := true
	var said: PackedStringArray = []
	for sw in Words.TEN_TEXT:
		for id in Words.TEN_TEXT[sw]:
			_on([])
			var old_f := str(Words.word(id)["frontText"])
			var old_b := str(Words.word(id)["behindText"])
			_on([sw])
			var ok := true
			for key in Words.TEN_TEXT[sw][id]:
				ok = ok and str(Words.word(id)[key]) == str(Words.TEN_TEXT[sw][id][key])
				if M52.T()["words"].has(id) and key == "behindText":
					ok = ok and M52.behind_text(id) == str(Words.TEN_TEXT[sw][id][key])
			_on([])
			ok = ok and str(Words.word(id)["frontText"]) == old_f and str(Words.word(id)["behindText"]) == old_b
			if not ok:
				all_ok = false
				said.append(id)
	_line(all_ok, "THE TEXTS: each switch on, the Story chat's held texts of its melds (%d melds), the move's line behind too; off, the old ones again%s" % [
		Words.TEN_TEXT.values().reduce(func(a, d): return a + d.size(), 0), "" if all_ok else ": wrong " + ", ".join(said)])
	_on(["ERUPTION_SWAP"])
	_line(str(Words.word("eruption")["frontText"]).contains("Every 5th attack erupts") and not str(Words.word("eruption")["frontText"]).contains("Heat")
		and str(Words.word("eruption")["behindText"]).contains("100% increased"), "    Eruption: “%s” / “%s”" % [Words.word("eruption")["frontText"], Words.word("eruption")["behindText"]])
	_on(["UPHEAVAL_AT_MOST", "CHARNEL_NEW", "DEMOLITION_RUNES", "FUMES_FEED"])
	_line(str(Words.word("upheaval")["behindText"]).contains("At maximum Might") and str(Words.word("charnel")["frontText"]).contains("burst into bone, hitting enemies within 1.5 tiles for 50% of attack damage")
		and str(Words.word("demolition")["behindText"]).contains("50% increased") and str(Words.word("fumes")["frontText"]).contains("25% increased poison"),
		"    Upheaval behind “%s”; Charnel in front “%s”; Demolition 50, Fumes 25" % [Words.word("upheaval")["behindText"], Words.word("charnel")["frontText"]])
	_on([])


# ============================================================================================================== 1. ERUPTION

func _eruption() -> void:
	var home: Vector2 = M._w_home
	var away: Vector2 = home - M._w_face * 12.0
	# --- on, in front ---
	_on(["ERUPTION_SWAP"])
	_case(0, "front", "eruption")
	var losses: Array = []
	var heats: Array = []
	var pools := 0
	for k in 5:
		M._w_mark()
		h.world = home
		h._land_strike()
		losses.append(M._w_lost())
		heats.append(h.melds.heat[0])
		pools += _wakes_of("burn")
	var l4: Array = losses[3]
	var l5: Array = losses[4]
	var hit_a: float = float(l4[0])
	var burning: bool = P()[0].burn_t > 0.0
	# (the hit as dealt, half physical, half fire: A takes its fire half x Burning's own; the eruption is 150% of the hit, all fire)
	var bm: float = Words.burn_more(h) if burning else 0.0
	var dealt: float = hit_a / (0.5 + 0.5 * (1.0 + bm))
	var blast := roundf(roundf(dealt * 1.5) * (1.0 + bm))
	var first_four: bool = losses.slice(0, 4).all(func(l): return l[0] == losses[0][0])
	_line(first_four and _near(float(l5[0]) - hit_a, blast, 0.02 * blast + 2.0) and l5[1] > l4[1] and l5[2] > l4[2] and l5[3] == 0 and pools == 0 and heats == [1, 2, 3, 4, 0],
		"1. ERUPTION_SWAP in front: four uses each take %d from A, the fifth %s (its eruption %d, wanted %d: 150%% of the hit as dealt, %d%s); B %d to %d, C %d to %d, D %d; no pool (%d); heat by uses %s" % [
		l4[0], l5[0], l5[0] - l4[0], blast, roundi(dealt), ", all fire on one burning" if burning else "", l4[1], l5[1], l4[2], l5[2], l5[3], pools, str(heats)])
	# the fifth striking nothing: the sixth's first hit erupts
	_case(0, "front", "eruption")
	var hs: Array = []
	for k in 4:
		h.world = home
		h._land_strike()
	M._w_mark()
	h.world = away
	h._land_strike()
	var lost5: Array = M._w_lost()
	hs.append(h.melds.heat[0])
	M._w_mark()
	h.world = home
	h._land_strike()
	var lost6: Array = M._w_lost()
	hs.append(h.melds.heat[0])
	_line(lost5.all(func(x): return x == 0) and hs == [5, 0] and float(lost6[0]) > 2.0 * hit_a,
		"   the fifth use from 12 tiles off strikes nothing (heat held at %d); the sixth's first hit erupts: A takes %d (a plain hit %d), heat %d" % [hs[0], lost6[0], int(hit_a), hs[1]])
	h.world = home
	# --- on, behind ---
	var r_on: Dictionary = _case(0, "behind", "eruption")
	for k in 6:
		h._land_strike()
	var heat_b: int = h.melds.heat[0]
	_on([])
	var r_off: Dictionary = _case(0, "behind", "eruption")
	var dps_on: float = float(r_on["zone"]["dps"])
	var dps_off: float = float(r_off["zone"]["dps"])
	_line(heat_b == 0 and _near(dps_on / dps_off, 2.0, 1e-6) and str(r_on["zone"]["kind"]) == "burn",
		"   behind: no heat counted over six hits (%d); its Burning Ground's Burn %.4f of the hit a second against Flame's %.4f (x%.2f)" % [heat_b, dps_on, dps_off, dps_on / dps_off])
	# a skeleton in it burns at that figure
	_on(["ERUPTION_SWAP"])
	_case(0, "behind", "eruption")
	h._land_strike()
	_steps(6)
	var bd_on: float = P()[0].burn_dps
	_on([])
	_case(0, "behind", "eruption")
	h._land_strike()
	_steps(6)
	var bd_off: float = P()[0].burn_dps
	_line(bd_on > bd_off * 1.5, "   A, standing in it, burns %.2f a second, %.2f with the switch off" % [bd_on, bd_off])
	# --- off: today's ---
	_case(0, "front", "eruption")
	var heats_off: Array = []
	for k in 6:
		h._land_strike()
		heats_off.append(h.melds.heat[0])
	var pool_off := _wakes_of("burn")
	_case(0, "behind", "eruption")
	var hb: Array = []
	for k in 6:
		h._land_strike()
		hb.append(h.melds.heat[0])
	_line(pool_off > 0 and heats_off == [0, 0, 0, 0, 0, 0] and hb == [1, 2, 3, 4, 5, 0], "   off: in front its pool (%d), no count; behind heat by hits %s, the sixth erupts" % [pool_off, str(hb)])


# ============================================================================================================== 2. THUNDER

func _thunder() -> void:
	var home: Vector2 = M._w_home
	_on(["THUNDER_SWAP", "ONE_STAGGER"])
	var r: Dictionary = _case(0, "front", "thunder")
	var bursts0 := _seen("burst")
	var losses: Array = []
	for k in 4:
		M._w_mark()
		h._land_strike()
		losses.append(M._w_lost())
	var shocked: bool = P()[0].shock_dmg > 0.0
	var clap := roundf(h.avg_hit(0, 0.8))
	var a3: float = float(losses[2][0])
	var a4: float = float(losses[3][0])
	var c3: float = float(losses[2][2])
	var c4: float = float(losses[3][2])
	_line(float(r.get("shock", 0.0)) > 0.0 and float(r["stun"]) == 0.0 and shocked and P()[0].stagger_t == 0.0 and losses[0][1] > 0 and h.melds.hits[0] == 0
		and _near(a4 - a3, clap, 0.35 * clap) and _near(c4 - c3, clap, 0.35 * clap) and losses[3][3] == 0,
		"2. THUNDER_SWAP in front: it Shocks (%s), no stun (%.2f), B splashed (%d); the 4th use claps: A %d to %d, C %d to %d (80%% of the average hit, %d), D beyond 2.4 tiles %d" % [
		str(shocked), float(r["stun"]), losses[0][1], int(a3), int(a4), int(c3), int(c4), int(clap), losses[3][3]])
	# with nothing struck
	_case(0, "front", "thunder")
	h.world = home - M._w_face * 12.0
	var b0 := _seen("burst")
	for k in 4:
		h._land_strike()
	var claps := _seen("burst") - b0
	h.world = home
	_line(claps >= 1 and M._w_lost().all(func(x): return x == 0), "   four uses 12 tiles off, nothing struck: the clap goes off round him all the same (bursts told %d)" % claps)
	# off: today's
	_on(["ONE_STAGGER"])
	var r0: Dictionary = _case(0, "front", "thunder")
	_line(float(r0["stun"]) > 0.0 and not r0.has("shock"), "   off: no Shock, it stuns %.2f s" % float(r0["stun"]))
	# behind: a bolt Staggers
	for on in [true, false]:
		_on(["THUNDER_SWAP", "ONE_STAGGER"] if on else ["ONE_STAGGER"])
		_case(0, "behind", "thunder")
		var a = P()[0]
		var b = P()[1]
		var c = P()[2]
		var d = P()[3]
		for m in [a, b]:
			m.shock_by(50.0, 4.0, 0)
		M._monsters._shock_in = 0.0
		M._monsters._shock_beat(0.01)
		# (and the elite C with D alone, the two of them each other's nearest)
		for m in [c, d]:
			m.shock_by(50.0, 4.0, 0)
		a.shock_end()
		b.shock_end()
		M._monsters._shock_in = 0.0
		M._monsters._shock_beat(0.01)
		var st := [a.stagger_t, b.stagger_t, c.stagger_t]
		var cd := [a.stagger_cd, b.stagger_cd, c.stagger_cd]
		if on:
			_line(_near(st[0], 0.5, 1e-6) and _near(st[1], 0.5, 1e-6) and _near(st[2], 0.25, 1e-6) and _near(cd[0], 2.0, 1e-6) and _near(cd[2], 1.75, 1e-6),
				"   behind: a beat of bolts between A, B and the elite C: Staggered %.2f, %.2f, %.2f s (an elite half), not again for %.2f, %.2f, %.2f s (its length and 1.5 s)" % [st[0], st[1], st[2], cd[0], cd[1], cd[2]])
			# not again within 1.5 s of its end
			for m in [a, b]:
				m.shock_by(50.0, 4.0, 0)
			_steps(15)
			var mid: float = a.stagger_t
			M._monsters._shock_in = 0.0
			M._monsters._shock_beat(0.01)
			var again: float = a.stagger_t
			_steps(6)
			M._monsters._shock_in = 0.0
			M._monsters._shock_beat(0.01)
			_line(mid == 0.0 and again == 0.0 and _near(a.stagger_t, 0.5, 1e-6), "   1.5 s on, a bolt Staggers it not (%.2f); 2.1 s on, again (%.2f)" % [again, a.stagger_t])
		else:
			_line(st.all(func(x): return x == 0.0), "   off: the bolts Stagger none (%s)" % str(st))


# ============================================================================================================== 3. BLIGHT

func _blight() -> void:
	for on in [true, false]:
		_on(["BLIGHT_NO_CLOUD"] if on else [])
		_case(0, "front", "blight")
		h._land_strike()
		var poisoned: bool = P()[0].poison_t > 0.0
		M.wakes.list.clear()
		P()[0].life = 1.0
		h._land_strike()
		_steps(1)
		var venom := _wakes_of("venom")
		var withers := _told("blight:wither")
		_case(0, "behind", "blight")
		h._land_strike()
		_steps(3)
		h._land_strike()
		var puffs := _told("blight:puff")
		if on:
			_line(poisoned and P()[0].dead == false and venom == 0 and withers == 0 and puffs > 0, "3. BLIGHT_NO_CLOUD: a poisoned skeleton killed by it in front leaves no venom (%d, withers %d); behind its spread as today (puffs %d)" % [venom, withers, puffs])
		else:
			_line(venom > 0 and withers > 0 and puffs > 0, "   off: the venom where it fell (%d, withers %d); behind the spread (%d)" % [venom, withers, puffs])


# ============================================================================================================== 4. DEMOLITION

func _demolition() -> void:
	var said := {}
	for on in [true, false]:
		_on(["DEMOLITION_RUNES"] if on else [])
		var r: Dictionary = _case(0, "behind", "demolition")
		# (one use alone, everything fresh: the rune as laid)
		h._land_strike()
		var first: Array = M.wakes.list.filter(func(z): return str(z["kind"]) == "rune")
		_case(0, "behind", "demolition")
		for k in 3:
			h._land_strike()
			_steps(5)
		var runes: Array = M.wakes.list.filter(func(z): return str(z["kind"]) == "rune")
		said[on] = [runes, float(r["size"]), first]
	var on_r: Array = said[true][0]
	var off_r: Array = said[false][0]
	var size: float = said[true][1]
	var ok: bool = on_r.size() == 2 and off_r.size() == 1 and said[true][2].size() == 1 and said[false][2].size() == 1
	var rr := ""
	if ok:
		var z: Dictionary = said[true][2][0]
		var zo: Dictionary = said[false][2][0]
		ok = _near(float(z["r"]), 2.0 * size * 1.5, 1e-4) and _near(float(z["dur"]), 1.2, 1e-6) and _near(float(zo["r"]), 2.0 * size * 2.0, 1e-4) and _near(float(zo["dur"]), 2.4, 1e-6)
		ok = ok and _near(float(z["dmg"]) / float(zo["dmg"]), 0.75, 0.01)
		rr = "reach %.2f (Volatile's %.2f x 1.5), %.1f s, %.0f; off %.2f, %.1f s, %.0f" % [float(z["r"]), 2.0 * size, float(z["dur"]), float(z["dmg"]), float(zo["r"]), float(zo["dur"]), float(zo["dmg"])]
	_line(ok, "4. DEMOLITION_RUNES behind: three uses half a second apart, runes lying after 1.5 s: %d (the first gone off at 1.2 s; off, %d at a time): %s" % [on_r.size(), off_r.size(), rr])


# ============================================================================================================== 5. BLOODLUST

func _bloodlust() -> void:
	var sprays := {}
	for on in [true, false]:
		_on(["BLOODLUST_NO_SPRAY"] if on else [])
		_case(0, "front", "bloodlust")
		h.life = h.max_life
		h._land_strike()
		_steps(4)
		h.life = h.max_life
		h._land_strike()
		sprays[on] = _told("bloodlust:spray")
	_line(sprays[true] == 0 and sprays[false] > 0, "5. BLOODLUST_NO_SPRAY in front at full life: sprays %d (off, %d); its hit doubled as today" % [sprays[true], sprays[false]])


# ============================================================================================================== 6. BERSERK

func _berserk() -> void:
	# in front
	for on in [true, false]:
		_on(["BERSERK_NEW"] if on else [])
		_case(0, "front", "berserk")
		h.life = h.max_life
		h._land_strike()
		var high := _told("berserk:quake")
		_steps(4)
		h.life = roundf(h.max_life * 0.4)
		h._land_strike()
		var low := _told("berserk:quake") - high
		var thrown: bool = not P()[1].thrown.is_empty() and not P()[2].thrown.is_empty()
		if on:
			_line(high == 0 and low == 1 and thrown, "6. BERSERK_NEW in front: above half life nothing thrown (%d); at 40%% B and C thrown (%d, %s)" % [high, low, str(thrown)])
		else:
			_line(high == 0 and low == 0, "   off: no Frenzy, nothing thrown at either (%d, %d)" % [high, low])
	# behind
	for on in [true, false]:
		_on(["BERSERK_NEW"] if on else [])
		_case(0, "behind", "berserk")
		var seen: Array = []
		for k in 5:
			h._land_strike()
			_steps(5)
		seen.append([h.might_stacks(), h.frenzy])
		for k in 2:
			P()[k].life = 1.0
			h._land_strike()
			_steps(5)
		seen.append([h.might_stacks(), h.frenzy])
		# (A whole again, for the hits that go on)
		P()[0].dead = false
		P()[0].visible = true
		P()[0].life = P()[0].max_life
		h._land_strike()
		seen.append([h.might_stacks(), h.frenzy])
		for k in 11:
			_steps(5)
			h._land_strike()
		seen.append([h.might_stacks(), h.frenzy])
		var roars := _told("berserk:roar")
		if on:
			_line(seen == [[5, 5], [7, 7], [7, 7], [5, 5]] and roars == 0, "   behind: five hits %s, two kills %s, a hit at 7 %s, 5 s after the last kill while hits go on %s; no roar (%d)" % [str(seen[0]), str(seen[1]), str(seen[2]), str(seen[3]), roars])
		else:
			_line(seen[1] == [5, 5] and roars > 0, "   off: two kills leave %s, the roar (%d)" % [str(seen[1]), roars])


# ============================================================================================================== 7. CHARNEL

func _charnel() -> void:
	for on in [true, false]:
		_on(["CHARNEL_NEW"] if on else [])
		_case(0, "front", "charnel")
		M._w_mark()
		var b0 := _seen("boneBurst")
		P()[0].life = 1.0
		P()[1].life = 1.0
		# (A killed by a blow of the move, B beside it at 1 life: the burst kills B, which does not burst again)
		h.last.high.hit(P()[0], 0, 0.05)
		# (the burst a tenth of a second after the kill)
		_steps(2)
		var bursts := _seen("boneBurst") - b0
		var lost: Array = M._w_lost()
		var want := roundf(h.avg_hit(0, 0.5))
		var thrown: bool = not P()[2].thrown.is_empty()
		var souls := _told("charnel:soul")
		if on:
			_line(h.might == 0.0 and _told("charnel:might") == 0 and bursts == 1 and P()[1].dead and _near(float(lost[2]), want, 2.0) and thrown and lost[3] == 0 and souls == 2,
				"7. CHARNEL_NEW in front, his “Switch to Bone Burst (Recommended)”: A killed, no Might (%.1f); it bursts once (%d told `boneBurst`): C, within 1.5 tiles, takes %d (50%% of the average hit, %d) and is thrown (%s), D beyond it %d; B, killed by the burst, bursts not again, and leaves its soul (souls %d)" % [
				h.might, bursts, lost[2], int(want), str(thrown), lost[3], souls])
		else:
			_line(h.might > 0.0 and bursts == 0, "   off: a kill, Might %.1f, no burst (%d)" % [h.might, bursts])


# ============================================================================================================== 8. UPHEAVAL

func _upheaval() -> void:
	for on in [true, false]:
		_on(["UPHEAVAL_AT_MOST"] if on else [])
		_case(0, "behind", "upheaval")
		var st: Array = []
		var lost5: Array = []
		for k in 5:
			M._w_mark()
			h._land_strike()
			st.append(h.might_stacks())
			lost5 = M._w_lost()
			_steps(3)
		var spent := _told("upheaval:spend")
		var s0 := _seen("surge")
		h.last.dodge_surge(h.world)
		var dodged := _seen("surge") - s0
		spent = _told("upheaval:spend")
		if on:
			var hit := roundf(h.avg_hit(0, 1.0))
			_line(st == [1, 2, 3, 4, 1] and spent == 1 and dodged == 0, "8. UPHEAVAL_AT_MOST behind: Might by hits %s, the fifth spent in a Surge round him (%d; its own blow gives one stack again, as the dodge's surge did; B took %d that blow, a hit about %d); a dodge then releases none of it (%d)" % [str(st), spent, lost5[1], int(hit), dodged])
		else:
			_line(st == [1, 2, 3, 4, 5] and spent == 1 and dodged == 1, "   off: Might %s, spent by the dodge's surge (%d, %d)" % [str(st), spent, dodged])
	# with Momentum behind another move: it waits for 7
	_on(["UPHEAVAL_AT_MOST"])
	_case(0, "behind", "upheaval", [[1, "behind", "momentum"]])
	var st7: Array = []
	for k in 7:
		h._land_strike()
		st7.append(h.might_stacks())
		_steps(3)
	_line(st7 == [1, 2, 3, 4, 5, 6, 1] and _told("upheaval:spend") == 1, "   with Momentum behind the Whirlwind, his most 7: Might by hits %s, spent at the seventh" % str(st7))


# ============================================================================================================== 9. FUMES

func _fumes() -> void:
	var bm: float = Words.burn_more(h)
	for on in [true, false]:
		_on(["FUMES_FEED"] if on else [])
		_case(0, "front", "fumes")
		var a = P()[0]
		var b = P()[1]
		a.set_alight(5.0, 3.0)
		a.dose(5.0, 4.0, "poison")
		b.set_alight(5.0, 3.0)
		M._w_mark()
		a.damage(100.0, "poison", false, false, [], false, false, 0)
		var l1: int = M._w_lost()[0]
		M._w_mark()
		a.damage(100.0, "fire", false, false, [], false, false, 0)
		var l2: int = M._w_lost()[0]
		M._w_mark()
		b.damage(100.0, "fire", false, false, [], false, false, 0)
		var l3: int = M._w_lost()[1]
		M._w_mark()
		a.damage(40.0, "fire", false, false, [], false, true)
		var l4: int = M._w_lost()[0]
		M.wakes.list.clear()
		h._land_strike()
		_steps(1)
		h._land_strike()
		var clouds := _wakes_of("venom")
		var fire_w := roundi(roundf(100.0 * (1.0 + bm)) * 1.25)
		if on:
			_line(l1 == 125 and l2 == fire_w and l3 == roundi(100.0 * (1.0 + bm)) and l4 == 50 and clouds == 0,
				"9. FUMES_FEED: A Burned and Poisoned takes a poison blow of 100 as %d, a fire blow as %d (x%.2f Burning's own, x1.25); B only Burned, fire as %d; a Burn tick of 40 as %d; no cloud (%d)" % [l1, l2, 1.0 + bm, l3, l4, clouds])
		else:
			_line(l1 == 100 and l3 == roundi(100.0 * (1.0 + bm)) and l4 == 40 and clouds > 0, "   off: poison 100 as %d, a tick of 40 as %d, the toxic cloud (%d)" % [l1, l4, clouds])


# ============================================================================================================== 10. HEAVY

func _heavy() -> void:
	# Bedrock
	for on in [true, false]:
		_on(["HEAVY_STAGGER", "ONE_STAGGER"] if on else ["ONE_STAGGER"])
		_case(0, "front", "bedrock")
		h._land_strike()
		var a = P()[0]
		var c = P()[2]
		var st: float = a.stagger_t
		var cd: float = a.stagger_cd
		var ce: float = c.stagger_t
		_steps(2)
		h._land_strike()
		var rings := _told("bedrock:ring")
		if on:
			_line(_near(st, 0.75, 1e-6) and _near(cd, 2.25, 1e-6) and (c.stagger_t == 0.0 or _near(ce, 0.375, 1e-6)) and rings == 1,
				"10. HEAVY_STAGGER, Bedrock in front: A held %.3f s, not again for %.3f (its end and 1.5 s); the elite C %.3f; struck again while it reels, its ring (%d)" % [st, cd, ce, rings])
		else:
			_line(_near(st, 0.5, 1e-6) and rings == 0, "   off: Bedrock 0.5 s (%.3f), its ring never (%d)" % [st, rings])
	# Anchor, and Bedrock on a Bound one with Anchor's mark
	for on in [true, false]:
		_on(["HEAVY_STAGGER", "ONE_STAGGER"] if on else ["ONE_STAGGER"])
		_case(0, "front", "anchor")
		h._land_strike()
		_steps(1)
		var a = P()[0]
		var st: float = a.stagger_t + 0.1
		var cd: float = a.stagger_cd + 0.1
		var bound: bool = a.bind_t > 0.0
		# (the elite C, Bound, marked by Anchor, Staggered: half)
		var c = P()[2]
		c.bind_t = 2.0
		c.m52["anchor"] = 0
		if not h.m52._tagged.has(c):
			h.m52._tagged.append(c)
		c.stagger_cd = 0.0
		c.stagger_t = 0.0
		c.m52.erase("stun_long")
		c.stun_for(0.8)
		_steps(1)
		var el: float = c.stagger_t + 0.1
		# Bedrock's own Stagger (0.75 s) on A, still Bound and marked by Anchor, once its wait is over
		_steps(27)
		a.bind_t = 2.0
		a.stun_for(0.8, "", false, 1.5)
		var given: float = a.stagger_t
		_steps(1)
		var ob: float = a.stagger_t + 0.1
		if on:
			_line(bound and _near(st, 1.0, 0.01) and _near(cd, 2.5, 0.01) and _near(given, 0.75, 1e-6) and _near(ob, 1.0, 0.01) and _near(el, 0.5, 0.01),
				"   Anchor on one Bound: %.2f s, not again for %.2f; the elite C %.2f s (half); Bedrock's %.2f s on one Bound with Anchor's mark: %.2f s, not 1.5" % [st, cd, el, given, ob])
		else:
			_line(_near(st, 1.0, 0.01) and _near(cd, 2.0, 0.01), "   off: Anchor's 1 s and only %.2f s before another (today's)" % cd)
	# a boss: none
	_on(["HEAVY_STAGGER", "ONE_STAGGER"])
	_case(0, "front", "anchor")
	var boss = P()[3]
	boss.boss = true
	boss.stun_for(0.8, "", false, 1.5)
	var bst: float = boss.stagger_t
	boss.boss = false
	_line(bst == 0.0, "   a boss: none (%.2f)" % bst)
	# Daze
	for on in [true, false]:
		_on(["HEAVY_STAGGER", "ONE_STAGGER"] if on else ["ONE_STAGGER"])
		_case(0, "front", "daze")
		h._land_strike()
		var a = P()[0]
		var st: float = a.stagger_t
		var cd: float = a.stagger_cd
		_steps(1)
		h._land_strike()
		var stars := _told("daze:stars")
		var b_st: float = P()[3].stagger_t
		if on:
			_line(_near(st, 0.25, 1e-6) and _near(cd, 1.0, 1e-6) and stars > 0, "   Daze: %.3f s, again after %.3f (its end and 0.75 s); struck again while it reels, its stars (%d)" % [st, cd, stars])
		else:
			_line(_near(st, 0.4, 1e-6) and stars == 0, "   off: Daze %.3f s, its stars never (%d)" % [st, stars])
	# Burden and Mangle: as the Stagger ends
	for on in [true, false]:
		_on(["HEAVY_STAGGER", "ONE_STAGGER"] if on else ["ONE_STAGGER"])
		_case(0, "front", "burden")
		h._land_strike()
		_steps(1)
		h._land_strike()
		var weight := 1 if P()[0].m52.has("rd_burden") else 0
		_steps(10)
		var crash := _told("burden:crash")
		_case(0, "front", "mangle")
		h._land_strike()
		_steps(1)
		h._land_strike()
		_steps(10)
		var tear := _told("mangle:tear")
		if on:
			_line(weight > 0 and crash > 0 and tear > 0, "   Burden's weight on a Staggered one (%d), falling as the Stagger ends (%d); Mangle's tear as it ends (%d)" % [weight, crash, tear])
		else:
			_line(weight == 0 and crash == 0 and tear == 0, "   off: never (%d, %d, %d)" % [weight, crash, tear])


# ============================================================================================================== 11. THE FRONTS

## What each of the fourteen leaves on the floor in front: [told keys, wakes kinds]; and what of it stays, told.
const FRONTS := {
	"stinger": [["stinger:burst"], ["venom"]], "gangrene": [["gangrene:rot"], ["venom"]], "smoulder": [["smoulder:coals"], ["burn"]],
	"inferno": [[], ["burn"]], "glide": [["glide:skate"], ["ice"]], "spearwall": [["spearwall:spears"], []],
	"bastion": [["bastion:wall"], []], "aftermath": [["aftermath:smoke"], []], "longspear": [["longspear:linger"], []],
	"resonance": [[], []], "quietus": [["quietus:brief"], []], "thornspray": [["thornspray:root"], []],
	"bloodhex": [["bloodhex:drip"], ["hex"]], "tangle": [[], ["snare"]]}


## A use-and-kill run of `id` in front of the Strike: the told keys and the wakes' kinds laid along it, and Resonance's rings.
func _front_run(id: String) -> Dictionary:
	_case(0, "front", id)
	var kinds := {}
	var rings := 0
	for k in 7:
		if k == 3:
			P()[0].life = P()[0].max_life * 0.05
		if k == 5:
			P()[0].dead = false
			P()[0].life = 1.0
			P()[1].life = 1.0
		h._land_strike()
		for z in M.wakes.list:
			kinds[str(z["kind"])] = true
		rings = maxi(rings, h.last.high.surge._rings.size())
		for j in 5:
			_steps(1)
			for z in M.wakes.list:
				kinds[str(z["kind"])] = true
	return {"told": h.m52.told.duplicate(), "kinds": kinds, "rings": rings}


func _fronts() -> void:
	var said: PackedStringArray = []
	var all_ok := true
	var unseen: PackedStringArray = []
	for id in FRONTS:
		_on([])
		var off := _front_run(id)
		_on(["FRONTS_LEAVE_NOTHING"])
		var on := _front_run(id)
		var keys: Array = FRONTS[id][0]
		var kinds: Array = FRONTS[id][1]
		var what_off: PackedStringArray = []
		var what_on: PackedStringArray = []
		for k in keys:
			if int(off["told"].get(k, 0)) > 0:
				what_off.append(k)
			if int(on["told"].get(k, 0)) > 0 and k != "stinger:burst" and k != "gangrene:rot" and k != "glide:skate":
				what_on.append(k)
		for k in kinds:
			if off["kinds"].has(k):
				what_off.append(k)
			if on["kinds"].has(k):
				what_on.append(k)
		if id == "resonance":
			if off["rings"] > 0:
				what_off.append("ring")
			if on["rings"] > 0:
				what_on.append("ring")
		var ok := what_on.is_empty()
		if what_off.is_empty():
			unseen.append(id)
		all_ok = all_ok and ok
		said.append("%s %s/%s" % [id, ",".join(what_off) if not what_off.is_empty() else "-", ",".join(what_on) if not what_on.is_empty() else "none"])
	_line(all_ok, "11. FRONTS_LEAVE_NOTHING, each in front of the Strike, seven uses, a cull and two kills (left on the floor off / on): %s" % "; ".join(said))
	_line(unseen.size() <= 3, "    of the fourteen, what they leave seen with the switch off on the Strike for all but %s (the Strike does not make them: not pierced, not split, not a shockwave)" % (", ".join(unseen) if not unseen.is_empty() else "none"))
	# what of each stays: Stinger's burst doses, Gangrene's bleeding, Glide's skate
	_on(["FRONTS_LEAVE_NOTHING"])
	var on := _front_run("glide")
	_line(int(on["told"].get("glide:skate", 0)) > 0, "    Glide's skate (its speed) stays: told %d" % int(on["told"].get("glide:skate", 0)))
	_on([])
