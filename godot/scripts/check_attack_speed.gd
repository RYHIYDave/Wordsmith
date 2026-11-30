## ATTACK SPEED, AND FRENZY ON HIT (words.gd ATTACK_SPEED, FRENZY_ON_HIT; docs/gameplay/attack_speed_and_frenzy.md; his words,
## 29 Nov 2026, by 19:37: “if i increase my attack speed, you better believe i want my attacks to come out faster”):
## `--only=attackspeed --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots).
## His moves are stepped by hand a sixtieth of a second at a time (hero.gd _process called with the step; his own clock stopped),
## so that every time below is to one step of a phone's screen:
##   - BOTH SWITCHES OFF: the greatsword Warrior's Strike and Whirlwind, the hammer's Smash and Earthquake, the Ranger's Shot and
##     Volley, at his attack speed x1, 1.25, 1.4, 2 and 3: each lands, ends and is pictured as the game has had it (a big move's own
##     wind-up whatever his speed; a tap attack's the lesser of its own and two fifths of the time between blows); the words make
##     nothing new; Frenzied in front a stack on use, behind a stack on a kill, the frenzy shortening a wait;
##   - ATTACK_SPEED ON: each lands at its own wind-up over his pace, to a step; THE PICTURE SHOWN AS THE BLOW LANDS IS ITS CLIP'S
##     BLOW PICTURE, to one picture, at every pace (the greatsword's Strike too); it is over at its follow-through over his pace; A
##     MOVE THAT LASTS A SET TIME (the Whirlwind, the Mage's Beam) KEEPS ITS WHOLE TIME AND CUTS MORE OFTEN WITHIN IT, his pace times
##     as many (his words, 30 Nov 2026, by 13:07: “Whirlwind is a duration move.  So it still needs to run for the entire duration of
##     the spin.  But attack speed increases the rate of hits in the whirlwind.”); a wait is the same; the Lunge's flight and an
##     arrow's speed the same; Swift in front (and a meld of it, Swift II) and Heavy in front: from one landing to the next 0.8 and
##     1.25 of the time without, a tap attack and a big move; a held move as many cuts again in its whole time, or fewer;
##   - FRENZY_ON_HIT ON: Frenzied behind the Strike, one stack a blow that lands however many it catches, none from a miss, a use or
##     a kill, 5 at most, held 5 s from the last and all gone together; 5 stacks 1.4 times his attack speed and his Earthquake that
##     much sooner; a wait no sooner; Frenzied II's 12%; Frenzied in front, his hit at full, half and low life; the 25 melds made with
##     Frenzied; the page's lines;
##   - the table for him.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const DT := 1.0 / 60.0
const PACES := [1.0, 1.25, 1.4, 2.0, 3.0]

var M
var h
var n := 0
var bad: Array = []
var table: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ATTACKSPEED %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _near(a: float, b: float, by: float = DT * 1.01) -> bool:
	return absf(a - b) <= by


## His attack speed from gear and Dexterity, `p` times as fast (a weapon of one blow a second), and nothing else on him.
func _pace(p: float) -> void:
	h.stats["as_k"] = p
	h.stats["aps"] = p
	h.stats["crit_chance"] = 0.0
	h.loadout.set_stats({"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": p, "cdr": 0.0})
	_calm()


func _calm() -> void:
	h.frenzy = 0
	h.frenzy_t = 0.0
	h.might = 0.0
	h.might_t = 0.0
	h.haste = 0.0
	h.haste_t = 0.0
	h.red_mist = 0
	h.red_mist_t = 0.0
	h.chill_t = 0.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h.life = h.max_life
	if h.kit != null:
		h.kit.cd = [0.0, 0.0, 0.0]
		h.kit.charges = h.kit.max_charges.duplicate()
		h.kit.swing_t = 0.0
		h.kit.attack = {}
		h.kit.windup = {}
		h.kit.channel = {}
		h.kit.queued = {}


func _step() -> void:
	h._process(DT)


## A move of a kit (the hammer's, the Ranger's) made and stepped to its end: {land: when its blow landed, pic: [list, frame] shown
## then, hit: that list's blow picture, end: when it was over, cd: its wait as it began}.
func _kit_move(i: int) -> Dictionary:
	var kit = h.kit
	_calm()
	var at: Vector2 = h.world + M._w_face * 3.0
	if i == 0:
		kit._use_basic(at)
	else:
		kit._use_skill(i, at)
	var out := {"land": -1.0, "pic": [], "hit": -1, "end": -1.0, "cd": 0.0, "n": 0}
	var t := 0.0
	while t < 4.0:
		var winding: bool = not kit.windup.is_empty()
		_step()
		t += DT
		if winding and kit.windup.is_empty() and float(out["land"]) < 0.0:
			out["land"] = t
			out["pic"] = kit.picture(h._side)
			var c = kit.C["lists"].get(str(out["pic"][0])) if not (out["pic"] as Array).is_empty() else null
			out["hit"] = floori(float(c["hit"]) * float(c["fps"]) + 1e-6) if c != null and c.get("hit") != null else -1
			out["n"] = int(c["n"]) if c != null else 0
			out["cd"] = float(kit.cd[i])
		if float(out["land"]) >= 0.0 and kit.attack.is_empty():
			out["end"] = t
			break
	return out


## The greatsword Warrior's Strike: when it landed, the picture shown then, its blow picture, when its clip was done.
func _gs_strike() -> Dictionary:
	_calm()
	h._turn(M._w_face)
	h._begin_strike()
	var out := {"land": -1.0, "pic": -1, "hit": 10, "end": -1.0}
	var t := 0.0
	while t < 4.0:
		var landed: bool = h._landed
		_step()
		t += DT
		h.world = M._w_home
		if not landed and h._landed:
			out["land"] = t
			out["pic"] = h._strike_frame() if Words.ATTACK_SPEED else mini(int(h._t * 30.0), h.art.count(h._side, h._list) - 1)
		if h._act != "strike":
			out["end"] = t
			break
	return out


## The greatsword Warrior's Whirlwind held to its end: its first cut, its cuts, how long it spun, his wait after it.
func _gs_whirl() -> Dictionary:
	_calm()
	h._begin_whirl()
	var out := {"first": -1.0, "cuts": 0, "spun": 0.0, "cd": 0.0, "end": -1.0}
	var t := 0.0
	while t < 5.0:
		h.auto_whirl = true
		var b0: int = h._bites
		var spinning: bool = not h._landed
		_step()
		t += DT
		h.world = M._w_home
		if b0 == 0 and h._bites > 0 and float(out["first"]) < 0.0:
			out["first"] = t
		# (his wait as the spin stops: it runs down from there, through the follow-through)
		if spinning and h._landed and h._spun >= 0.0:
			out["cd"] = h._whirl_cd
		if h._act != "whirl":
			out["end"] = t
			break
	h.auto_whirl = false
	out["cuts"] = h._bites
	out["spun"] = h._stopped_at
	return out


## The Mage's Beam held to its end (heroes/kit.gd _update_channel): its first bite, its bites, how long it was held, her wait.
func _kit_held() -> Dictionary:
	var kit = h.kit
	_calm()
	kit.hold_auto = true
	kit._use_skill(1, h.world + M._w_face * 4.0)
	var out := {"first": -1.0, "cuts": 0, "spun": 0.0, "cd": 0.0}
	var t := 0.0
	var began := false
	while t < 5.0:
		var was: Dictionary = kit.channel
		_step()
		t += DT
		h.world = M._w_home
		if not kit.channel.is_empty():
			began = true
			out["cuts"] = int(kit.channel["bites"])
			out["spun"] = float(kit.channel["t"])
			if float(out["first"]) < 0.0 and int(kit.channel["bites"]) > 0:
				out["first"] = t
		elif began:
			out["cd"] = float(kit.cd[1])
			break
	kit.hold_auto = false
	return out


func _put(i: int, side: String, words: Array) -> void:
	M._w_put(h, i, side, words)
	h.loadout.refresh()


## The Ranger, the hammer Warrior, the greatsword Warrior with his Whirlwind, at level 20 with the ring lit, no words.
func _hero(which: String) -> void:
	match which:
		"ranger":
			M.set_class("ranger", true)
		"hammer":
			M.set_class("warrior", true)
			h.talents = ["warhammer"]
			h.talents_changed()
		"beam":
			# (the Mage with her tree's Beam in her hold: check_talents.gd's way)
			M.set_class("mage", true)
			h.talents = ["charged", "beam"]
			h.picks["@hold"] = "beam"
			h.talents_changed()
			h.swap()
		_:
			M.set_class("warrior", true)
			h.talents = ["gswhirlwind"]
			h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_reset(h)
	_put(0, "front", [])


## Every move in the list at every pace, as the switches are now: [name, hero, move, own wind-up, own follow].
func _all(on: bool) -> Dictionary:
	var got := {}
	for hero in ["gs", "hammer", "ranger", "beam"]:
		_hero(hero)
		for p in PACES:
			_pace(p)
			if hero == "beam":
				var b := _kit_held()
				got["Beam %s" % p] = b
				var kb: float = p if on else 1.0
				var bw: int = ceili(2.0 / (0.2 / kb) - 1e-6)
				_line(h.loadout.id(1) == "beam" and _near(float(b["first"]), 0.14 / kb) and int(b["cuts"]) == bw and _near(float(b["spun"]), 2.0, 2.0 * DT) and absf(float(b["cd"]) - float(h.loadout.r(1)["cooldown"])) < 0.02,
					"%s, the Mage's Beam held at x%s: its first bite %.3f s in (%.3f wanted), %d bites (%d wanted) in %.3f s (its whole 2 s), then her whole wait %.2f s (%.2f)" % [
						"ON" if on else "OFF", p, b["first"], 0.14 / kb, b["cuts"], bw, b["spun"], b["cd"], h.loadout.r(1)["cooldown"]])
				continue
			if hero == "gs":
				var s := _gs_strike()
				var w := _gs_whirl()
				got["Strike %s" % p] = s
				got["Whirlwind %s" % p] = w
				var r0: Dictionary = h.loadout.r(0)
				var rate: float = float(r0["rate"])
				var want_s: float = minf(0.333 / (p if on else 1.0), 0.4 / rate)
				var clip_end: float = want_s + (37.0 / 30.0 - 1.0 / 3.0) / (p if on else 1.0)
				_line(_near(float(s["land"]), want_s) and (absi(int(s["pic"]) - int(s["hit"])) <= 1 or not on) and (_near(float(s["end"]), clip_end, 2.0 * DT) or not on),
					"%s, the greatsword's Strike at x%s: lands %.3f s after the press (%.3f wanted), the picture then %d (its blow's %d)%s" % [
						"ON" if on else "OFF", p, s["land"], want_s, s["pic"], s["hit"], (", its clip done at %.3f s (%.3f wanted)" % [s["end"], clip_end]) if on else ""])
				var k: float = p if on else 1.0
				var r1: Dictionary = h.loadout.r(1)
				var cuts_want: int = ceili(2.4 / (0.3 / k) - 1e-6)
				_line(_near(float(w["first"]), 0.12 / k) and int(w["cuts"]) == cuts_want and _near(float(w["spun"]), 2.4, 2.0 * DT) and absf(float(w["cd"]) - float(r1["cooldown"])) < 0.02,
					"%s, the Whirlwind held at x%s: its first cut %.3f s in (%.3f wanted), %d cuts (%d wanted) in %.3f s (its whole 2.4 s), then its whole wait %.2f s (%.2f)" % [
						"ON" if on else "OFF", p, w["first"], 0.12 / k, w["cuts"], cuts_want, w["spun"], w["cd"], r1["cooldown"]])
			else:
				for i in [0, 1]:
					var def: Dictionary = Words.skill(h.loadout.id(i))
					var o := _kit_move(i)
					var name: String = str(h.loadout.id(i))
					got["%s %s" % [name, p]] = o
					var k: float = p if on else 1.0
					var want: float = float(def["windup"]) / k
					if i == 0:
						want = minf(float(def["windup"]) / k, 0.4 / float(h.loadout.r(0)["rate"]))
					var end: float = want + float(def["follow"]) / k
					var pic: int = int((o["pic"] as Array)[1]) if not (o["pic"] as Array).is_empty() else -1
					var r: Dictionary = h.loadout.r(i)
					_line(_near(float(o["land"]), want) and absi(pic - int(o["hit"])) <= 1 and _near(float(o["end"]), end, 2.0 * DT) and (i == 0 or absf(float(o["cd"]) - float(r["cooldown"])) < 1e-6),
						"%s, the %s's %s at x%s: lands %.3f s after the press (%.3f wanted), the picture then %s (its blow's %d), over at %.3f s (%.3f wanted)%s" % [
							"ON" if on else "OFF", "hammer" if hero == "hammer" else "Ranger", name, p, o["land"], want, str(o["pic"]), o["hit"], o["end"], end,
							(", its wait %.2f s (%.2f)" % [o["cd"], r["cooldown"]]) if i == 1 else ""])
	return got


## From one landing to the next, a move used as soon as it may be: a tap attack, the time between blows; a big move, its wait and
## its wind-up; a held one, its wind-up, its length and its wait.
func _cycle(which: String, words: Array) -> float:
	_hero(which)
	_put(1 if which != "tap" else 0, "front", words)
	if which == "tap":
		_put(0, "front", words)
	_pace(1.0)
	match which:
		"tap":
			return 1.0 / h.rate()
		"gs":
			var w := _gs_whirl()
			return float(w["first"]) + float(w["spun"]) + float(w["cd"])
		_:
			var o := _kit_move(1)
			return float(o["land"]) + float(o["cd"])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var was_a: bool = Words.ATTACK_SPEED
	var was_b: bool = Words.FRENZY_ON_HIT
	h.stats["life_regen"] = 0.0
	h.set_process(false)
	_line(was_a and was_b, "the switches as they are pushed: ATTACK_SPEED %s, FRENZY_ON_HIT %s (both ON, at his yes, 30 Nov 2026)" % ["ON" if was_a else "OFF", "ON" if was_b else "OFF"])

	# =============================================================== BOTH OFF: as the game has had it
	Words.ATTACK_SPEED = false
	Words.FRENZY_ON_HIT = false
	h.loadout.refresh()
	var off := _all(false)
	var d0 := {"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var r_sw: Dictionary = Words.resolve("quake", ["swift"], [null], d0)
	var r_fr: Dictionary = Words.resolve("strike", ["frenzied"], ["frenzied"], d0)
	_line(not r_sw.has("act_k") and not r_fr.has("rage") and not r_fr.has("frenzy_each") and str(r_fr["lines"]).contains("each use makes the next 8% faster") and str(r_fr["lines"]).contains("each kill adds a stack"),
		"OFF, the words make nothing new: no action speed of a swing, no rage, no stack on hit; Frenzied's lines as they were")
	_hero("gs")
	_put(0, "front", ["frenzied"])
	_pace(1.0)
	h._land_strike()
	var f_use: int = h.frenzy
	_put(0, "behind", ["frenzied"])
	_calm()
	var pack: Array = M._w_pack
	pack[5].last_skill = 0
	h._land_strike()
	var f_hit: int = h.frenzy
	h.killed(pack[5])
	var f_kill: int = h.frenzy
	h.frenzy = 5
	h.frenzy_t = 3.0
	_line(f_use == 1 and f_hit == 0 and f_kill == 1 and absf(h.cd_pace() - 1.4) < 1e-6 and absf(h.play_pace(1) - 1.0) < 1e-9,
		"OFF, Frenzied as it was: in front a stack on use (%d); behind none on a hit (%d), one on a kill (%d); 5 stacks make a wait run x%.2f; no move played faster (x%.2f)" % [f_use, f_hit, f_kill, h.cd_pace(), h.play_pace(1)])
	_calm()

	# =============================================================== ATTACK_SPEED ON
	Words.ATTACK_SPEED = true
	h.loadout.refresh()
	var on := _all(true)
	# (the act_k of the words in front)
	var acts := {}
	for f in [["swift"], ["swift2"], ["heavy"], ["swift", "heavy"], ["onrush"], ["juggernaut"], [null]]:
		acts[str(f)] = float(Words.resolve("quake", f, [null], d0).get("act_k", -1.0))
	_line(absf(float(acts[str(["swift"])]) - 1.25) < 1e-9 and absf(float(acts[str(["swift2"])]) - 1.25 * 1.15) < 1e-9 and absf(float(acts[str(["heavy"])]) - 0.8) < 1e-9 \
			and absf(float(acts[str(["swift", "heavy"])]) - 1.0) < 1e-9 and absf(float(acts[str(["onrush"])]) - 1.25) < 1e-9 and absf(float(acts[str([null])]) - 1.0) < 1e-9,
		"ON, the words' action speed as a pace on the swing: %s" % str(acts))
	# (a wait the same whatever his speed; the Lunge's flight; what flies)
	_hero("gs")
	_pace(1.0)
	h._begin_lunge(h.world + M._w_face * 3.0)
	var dur1: float = float(h._lunge.get("dur", 0.0))
	h._end_act()
	_pace(3.0)
	h._begin_lunge(h.world + M._w_face * 3.0)
	var dur3: float = float(h._lunge.get("dur", 0.0))
	h._end_act()
	M._w_reset(h)
	var shot_on: float = float(Words.resolve("shot", ["swift"], [null], d0, "ranger")["proj_speed"])
	Words.ATTACK_SPEED = false
	var shot_off: float = float(Words.resolve("shot", ["swift"], [null], d0, "ranger")["proj_speed"])
	Words.ATTACK_SPEED = true
	_pace(3.0)
	var cdp3: float = h.cd_pace()
	_line(absf(dur1 - dur3) < 1e-9 and dur1 > 0.0 and shot_on == shot_off and absf(cdp3 - 1.0) < 1e-9,
		"ON, not sped: the Lunge's flight %.3f s at x1 and %.3f s at x3; Swift's arrow %.1f tiles a second, as with the switch off (%.1f); a wait runs x%.2f at x3" % [dur1, dur3, shot_on, shot_off, cdp3])
	# (Swift and Heavy in front: from one landing to the next)
	var rows: Array = []
	var ok_sw := true
	for which in ["tap", "hammer", "ranger"]:
		var plain: float = _cycle(which, [])
		var sw: float = _cycle(which, ["swift"])
		var hv: float = _cycle(which, ["heavy"])
		var name: String = {"tap": "the Strike", "hammer": "the Earthquake", "ranger": "the Volley", "gs": "the Whirlwind"}[which]
		var by: float = 2.0 * DT / plain
		ok_sw = ok_sw and absf(sw / plain - 0.8) <= by and absf(hv / plain - 1.25) <= by * 1.5
		rows.append("%s %.3f s, with Swift x%.3f, with Heavy x%.3f" % [name, plain, sw / plain, hv / plain])
	_line(ok_sw, "ON, from one landing to the next (a sixtieth of a second each way): " + "; ".join(rows))
	# (a move that lasts a set time: Swift and Heavy, as action speed, more cuts or fewer in its whole time)
	var held_rows: Array = []
	var ok_h := true
	for which in ["gs", "beam"]:
		for words in [["swift"], ["heavy"]]:
			_hero(which)
			_put(1, "front", words)
			_pace(1.0)
			var o: Dictionary = _gs_whirl() if which == "gs" else _kit_held()
			var k: float = 1.25 if words[0] == "swift" else 0.8
			var whole: float = 2.4 if which == "gs" else 2.0
			var want: int = ceili(whole / ((0.3 if which == "gs" else 0.2) / k) - 1e-6)
			ok_h = ok_h and int(o["cuts"]) == want and _near(float(o["spun"]), whole, 2.0 * DT)
			held_rows.append("%s with %s, %d cuts (%d wanted) in %.2f s" % ["the Whirlwind" if which == "gs" else "the Beam", words[0].capitalize(), o["cuts"], want, o["spun"]])
	_line(ok_h, "ON, a move that lasts a set time, with Swift or Heavy in front: " + "; ".join(held_rows))
	# (a Heavy Earthquake and a Swift one, as he will see them: his answer 2, Heavy the mirror of Swift)
	_hero("hammer")
	_put(1, "front", ["heavy"])
	_pace(1.0)
	var hq := _kit_move(1)
	_put(1, "front", ["swift"])
	_pace(1.0)
	var sq := _kit_move(1)
	var hpic: int = int((hq["pic"] as Array)[1]) if not (hq["pic"] as Array).is_empty() else -1
	var spic: int = int((sq["pic"] as Array)[1]) if not (sq["pic"] as Array).is_empty() else -1
	_line(_near(float(hq["land"]), 0.633 / 0.8) and _near(float(sq["land"]), 0.633 / 1.25) and absi(hpic - int(hq["hit"])) <= 1 and absi(spic - int(sq["hit"])) <= 1 \
			and _near(float(hq["end"]), 1.033 / 0.8, 2.0 * DT) and _near(float(sq["end"]), 1.033 / 1.25, 2.0 * DT),
		"ON, the Earthquake with Heavy in front lands %.3f s after the press (%.3f wanted), over at %.3f s; with Swift %.3f s (%.3f), over at %.3f s; the blow's picture as it lands in both (%d, %d of %d)" % [
			hq["land"], 0.633 / 0.8, hq["end"], sq["land"], 0.633 / 1.25, sq["end"], hpic, spic, hq["hit"]])
	_calm()

	# =============================================================== FRENZY_ON_HIT ON
	Words.FRENZY_ON_HIT = true
	_hero("gs")
	# (his tree's Sweeping Cut, that one blow catches several)
	h.talents = ["gswhirlwind", "sweepingcut"]
	h.talents_changed()
	_put(0, "behind", ["frenzied"])
	_pace(1.0)
	M._w_reset(h)
	_calm()
	M._w_mark()
	h._turn(M._w_face)
	h._land_strike()
	var lost: Array = M._w_lost()
	var caught := 0
	for x in lost:
		if int(x) > 0:
			caught += 1
	var one: int = h.frenzy
	var held: float = h.frenzy_t
	# (a miss: six tiles back from the pack, at the air)
	_calm()
	h.world = M._w_home - M._w_face * 6.0
	h._land_strike()
	var miss: int = h.frenzy
	h.world = M._w_home
	# (a kill gives nothing more)
	h.frenzy = 2
	h.frenzy_t = 4.0
	pack[5].last_skill = 0
	h.killed(pack[5])
	var after_kill: int = h.frenzy
	_line(one == 1 and caught >= 2 and absf(held - 5.0) < 1e-6 and miss == 0 and after_kill == 2,
		"FRENZY ON, Frenzied behind the Strike: one blow through %d of the pack, %d stack, held %.1f s; a blow at the air, %d; a kill, none more (%d)" % [caught, one, held, miss, after_kill])
	# (five at most, held from the last, all gone together)
	_calm()
	var counts: Array = []
	for k in 7:
		h._land_strike()
		counts.append(h.frenzy)
		for s in 30:
			_step()
	var t_left: float = h.frenzy_t
	var gone_at := -1.0
	var t := 0.0
	var dropped_by_one := false
	var last_n: int = h.frenzy
	while t < 6.0:
		_step()
		t += DT
		if h.frenzy != last_n and h.frenzy != 0:
			dropped_by_one = true
		last_n = h.frenzy
		if h.frenzy == 0:
			gone_at = t
			break
	_line(counts == [1, 2, 3, 4, 5, 5, 5] and absf(gone_at - t_left) <= 1.01 * DT and not dropped_by_one,
		"FRENZY ON, a Strike every half second: stacks %s; after the last, all %s gone together %.2f s later (%.2f left of the 5 s)" % [str(counts), "5", gone_at, t_left])
	# (no stack on a use, Frenzied in front)
	_put(0, "front", ["frenzied"])
	_calm()
	h._land_strike()
	var use_front: int = h.frenzy
	# (5 stacks: 1.4 times his attack speed; a wait no sooner; with ATTACK_SPEED on the Earthquake that much sooner)
	_hero("hammer")
	_pace(1.0)
	var plain_q := _kit_move(1)
	_calm()
	h.frenzy = 5
	h.frenzy_t = 99.0
	h.frenzy_each = Words.FRENZY_EACH
	var pk: float = h.play_pace(1)
	var cdp: float = h.cd_pace()
	h.kit._use_skill(1, h.world + M._w_face * 3.0)
	var fq_land := -1.0
	t = 0.0
	while t < 2.0 and fq_land < 0.0:
		var winding: bool = not h.kit.windup.is_empty()
		h.frenzy = 5
		h.frenzy_t = 99.0
		_step()
		t += DT
		if winding and h.kit.windup.is_empty():
			fq_land = t
	_calm()
	_line(use_front == 0 and absf(pk - 1.4) < 1e-9 and absf(cdp - 1.0) < 1e-9 and _near(fq_land, 0.633 / 1.4),
		"FRENZY ON: Frenzied in front gives no stack on use (%d); 5 stacks, his attack speed x%.2f, a wait x%.2f; the hammer's Earthquake lands %.3f s after the press (%.3f with none, %.3f wanted)" % [use_front, pk, cdp, fq_land, plain_q["land"], 0.633 / 1.4])
	# (Frenzied II: 12% a stack; in front, 90% at most)
	var two_b: Dictionary = Words.resolve("strike", [null], ["frenzied2"], d0)
	var two_f: Dictionary = Words.resolve("strike", ["frenzied2"], [null], d0)
	var one_f: Dictionary = Words.resolve("strike", ["frenzied"], ["frenzied"], d0)
	_line(absf(float(two_b.get("frenzy_each", 0.0)) - 0.12) < 1e-9 and absf(float(two_f.get("rage", 0.0)) - 0.9) < 1e-9 and absf(float(one_f.get("rage", 0.0)) - 0.6) < 1e-9 and absf(float(one_f.get("frenzy_each", 0.0)) - 0.08) < 1e-9,
		"FRENZY ON: Frenzied's stack %.0f%%, at most %.0f%% in front; Frenzied II's stack %.0f%%, at most %.0f%% in front; the lines: %s" % [
			float(one_f["frenzy_each"]) * 100.0, float(one_f["rage"]) * 100.0, float(two_b["frenzy_each"]) * 100.0, float(two_f["rage"]) * 100.0,
			" / ".join((one_f["lines"] as Array).filter(func(l): return str(l).contains("Frenz")))])
	# (Frenzied in front: his hit at full, half and low life)
	_hero("gs")
	_put(0, "front", ["frenzied"])
	_pace(1.0)
	var hits: Array = []
	for share in [1.0, 0.5, 0.1, 0.01]:
		M._w_reset(h)
		_calm()
		h.life = h.max_life * share
		M._w_mark()
		h.hit_monster(pack[3], 0, 1.0, true)
		hits.append(float(M._w_lost()[3]))
		h.life = h.max_life
	var k_half: float = hits[1] / hits[0]
	var k_low: float = hits[2] / hits[0]
	var k_end: float = hits[3] / hits[0]
	Words.FRENZY_ON_HIT = false
	h.loadout.refresh()
	M._w_reset(h)
	h.life = h.max_life * 0.1
	M._w_mark()
	h.hit_monster(pack[3], 0, 1.0, true)
	var off_low: float = float(M._w_lost()[3])
	h.life = h.max_life
	Words.FRENZY_ON_HIT = true
	h.loadout.refresh()
	_line(absf(k_half - 1.3) < 0.02 and absf(k_low - 1.54) < 0.02 and absf(k_end - 1.594) < 0.02 and absf(off_low - hits[0]) <= 1.0,
		"FRENZY ON, Frenzied in front of the Strike: a hit of %d at full life, %d at half (x%.3f), %d at a tenth (x%.3f), %d at the last of it (x%.3f); the switch off, %d at a tenth" % [
			int(hits[0]), int(hits[1]), k_half, int(hits[2]), k_low, int(hits[3]), k_end, int(off_low)])
	# (the 25 melds made with Frenzied: in front its rage, behind a stack on hit; off, neither)
	var of: Dictionary = Words.data()["melds"]["of"]
	var melds: Array = []
	var wrong: Array = []
	for w in of:
		if not (of[w] as Array).has("frenzied"):
			continue
		melds.append(w)
		var rf: Dictionary = Words.resolve("strike", [w], [null], d0)
		var rb: Dictionary = Words.resolve("strike", [null], [w], d0)
		Words.FRENZY_ON_HIT = false
		var rf0: Dictionary = Words.resolve("strike", [w], [null], d0)
		var rb0: Dictionary = Words.resolve("strike", [null], [w], d0)
		Words.FRENZY_ON_HIT = true
		if not (absf(float(rf.get("rage", 0.0)) - 0.6) < 1e-9 and bool(rb["frenzy_feed"]) and absf(float(rb.get("frenzy_each", 0.0)) - 0.08) < 1e-9 and not rf0.has("rage") and not rb0.has("frenzy_each")):
			wrong.append(w)
	_line(melds.size() == 25 and wrong.is_empty(), "FRENZY ON, the %d melds made with Frenzied: in front up to 60%% damage the lower his life, behind 8%% a stack on hit; off, as they were%s: %s" % [
		melds.size(), "" if wrong.is_empty() else " (NOT: %s)" % str(wrong), ", ".join(melds)])
	# (a meld behind gives its stack on hit in the fight: Berserk behind the Strike)
	_put(0, "behind", ["berserk"])
	M._w_reset(h)
	_calm()
	h._turn(M._w_face)
	h._land_strike()
	var berserk: int = h.frenzy
	_line(berserk == 1, "FRENZY ON, Berserk (Power and Frenzied) behind the Strike: one blow that lands, %d stack" % berserk)
	_calm()

	# =============================================================== the table for him
	print("ATTACKSPEED TABLE: the move, then today (the switch off) and new (on) at x1, x1.25, x1.4, x2, x3; the time from the press to the blow, s")
	for name in ["strike", "smash", "quake", "shot", "volley"]:
		var cells: Array = []
		for p in PACES:
			var key := ("Strike %s" % p) if name == "strike" else ("%s %s" % [name, p])
			cells.append("%.2f/%.2f" % [float(off[key]["land"]), float(on[key]["land"])])
		print("ATTACKSPEED TABLE %-8s %s" % [name, "  ".join(cells)])
	for nm in ["Whirlwind", "Beam"]:
		var wcells: Array = []
		for p in PACES:
			var a: Dictionary = off["%s %s" % [nm, p]]
			var b: Dictionary = on["%s %s" % [nm, p]]
			wcells.append("%d/%d in %.1f/%.1f s" % [int(a["cuts"]), int(b["cuts"]), float(a["spun"]), float(b["spun"])])
		print("ATTACKSPEED TABLE %-8s %s (its cuts in its time)" % [nm.to_lower(), "  ".join(wcells)])

	Words.ATTACK_SPEED = was_a
	Words.FRENZY_ON_HIT = was_b
	h.loadout.refresh()
	h.set_process(true)
	print("ATTACKSPEED DONE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " (%s)" % str(bad)])
