## THE SEVEN SMALL RULE CHANGES, THE CHECK (docs/gameplay/seven_small_rule_changes.md; the card change-the-shape-words-rules; words.gd
## WARD_ALLIES, STILL_ACTIONS, CHILL_FEET_ONLY, BUBBLE_SHOTS_FLY, THORNS_BLEED, PLUNDER_PULL, MIRROR_STANDS, DOOR_ROLL, SUNDER_STAGGER,
## ONE_STAGGER): `--only=shapewords --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots). It turns
## the switches itself, each part the ones it names, and puts back what it found. Everything is stepped by hand, within one frame.
##   1. WARD       the line; ward_at inside, at the edge and outside, the share his own blow takes; the ally hooks find nobody.
##   2. STILL      a Stilled skeleton walks as one not Stilled, its wind-up and its wait at 0.6 of the pace (1 / 0.6 as long); in a
##                 bubble the same at 0.4; a boss at half; Chilled it walks 30% slower and winds up in its own time; an arrow
##                 crosses a bubble at full speed; each switch off, today's.
##   3. THORNS     Bleeding's own figure; stood in them 3 s, nothing at a beat but the Bleed, its bites 15% of the average hit a second,
##                 twice that walked through; out of them its Bleed ends 4 s later; a harder Bleed keeps its strength and its end.
##   4. PLUNDER    20 elites killed with Plundering behind at Gold Find 0, at 50, and 50 with Plundering burned into the door: no gold on
##                 the floor a second after each kill, his purse up by the drop and a quarter of a full drop, times Gold Find and the
##                 door's gold; with Plundering in front too, by three quarters; a kill without it leaves its gold where it fell.
##   5. MIRROR     25% and 40%; it stands; ten Strikes in its 6 s, ten repeats of its share from where it stands, it there after each;
##                 a seventh second none; a Whirlwind's every cut; the hammer's Earthquake; within a tile its 6 s begin again and that
##                 attack is repeated too; 3 tiles off the old one breaks; an echo, a reflection, a spirit's rake, a rune not repeated;
##                 a repeat gives no shield, counts no use, leaves nothing; off, today's one repeat at 60% and the Mirror spent.
##   6. DOORS      the roll set by hand to 100, 125, 150, 175 and 200: each word's counts as the design's table (100 today's); two
##                 words roll apart; “Burned in” names each number; the rune says the range; a save keeps the words and no number.
##   7. STAGGER    Sunder on a skeleton Staggered (100 as 130, then 25% harder for 3 s), an elite held 0.25 s, a boss neither; behind,
##                 115 and no crack; Cracked Ground holds a skeleton 0.5 s and an elite 0.25 s, not again for 1.5 s; not over a stun.
##   And with all ten off, the written-out game (check_shape_words_dump.gd) is printed as the switches leave it.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const Dump := preload("res://scripts/check_shape_words_dump.gd")
const Save := preload("res://scripts/save.gd")
const DT := 1.0 / 30.0

var M
var h
var D
var n := 0
var bad: Array = []
var was := {}


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SHAPEWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _near(a: float, b: float, by: float) -> bool:
	return absf(a - b) <= by


## Only these of the ten on.
func _on(names: Array) -> void:
	for k in Words.SHAPE:
		Words.shape(k, names.has(k))
	if h.loadout != null:
		h.loadout.refresh()


func P() -> Array:
	return M._w_pack


func _hero(which: String) -> void:
	match which:
		"hammer":
			M.set_class("warrior", true)
			h.talents = ["warhammer"]
			h.talents_changed()
		_:
			M.set_class("warrior", true)
			h.talents = ["gswhirlwind"]
			h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 0, "front", [])
	h.loadout.refresh()
	D._calm()
	h.stats["life_regen"] = 0.0


func _seen(t: String) -> int:
	return int(M.fx.seen.get(t, 0))


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	D = Dump.new()
	D.M = M
	D.h = h
	for k in Words.SHAPE:
		was[k] = Words.shape_on(k)
	h.set_process(false)
	_line(was.values().all(func(v): return v == true), "the switches as they are pushed (all ten ON, at his yes, 30 Nov 2026): %s" % ", ".join(Words.SHAPE.map(func(k): return "%s %s" % [k, "ON" if was[k] else "OFF"])))
	_hero("gs")
	_ward()
	_still()
	_thorns()
	_plunder()
	_mirror()
	_doors()
	_stagger()
	# the written-out game as the switches leave it (all off: check_shape_words_dump.gd, the same file as the main line's)
	_on([])
	_hero("gs")
	var out: PackedStringArray = []
	D.write(M, h, out)
	print("SHAPEWORDS DUMP (all ten off): %d lines" % out.size())
	for k in Words.SHAPE:
		Words.shape(k, was[k])
	h.loadout.refresh()
	h.set_process(true)
	print("SHAPEWORDS: %d of %d%s" % [n - bad.size(), n, "" if bad.is_empty() else "; wrong: " + str(bad)])


# ============================================================================================================== 1. WARD

func _ward() -> void:
	_on([])
	var r0: Dictionary = M._w_set(h, 0, "behind", ["guarding"])
	_on(["WARD_ALLIES"])
	var r: Dictionary = h.loadout.r(0)
	_line(str(r0["lines"]).contains("inside it you take") and str(r["lines"]).contains("you and your allies inside it take") and _near(float(r0["ward"]), float(r["ward"]), 1e-9),
		"1. WARD_ALLIES: the line, “%s”, its share %.3f as with it off (%.3f)" % [str(r["lines"][-1]), float(r["ward"]), float(r0["ward"])])
	var home: Vector2 = M._w_home
	M.wakes.list.clear()
	M.wakes.add_ward(0, home, 1.5, 4.0, float(r["ward"]))
	h.unhurt = false
	var said := []
	var ok := true
	for d in [0.0, 1.45, 2.5]:
		h.world = home + Vector2(d, 0.0)
		h.life = h.max_life
		var wa: float = M.wakes.ward_at(h.world)
		h.hurt_by(40.0, "phys", [], {}, P()[0], P()[0].world, true)
		var took: float = h.max_life - h.life
		ok = ok and _near(took, roundf(40.0 * (1.0 - wa)), 1.0) and _near(wa, float(r["ward"]) if d < 1.5 else 0.0, 1e-9)
		said.append("%.2f off: ward_at %.3f, a blow of 40 took %d" % [d, wa, roundi(took)])
	h.world = home
	h.life = h.max_life
	h.unhurt = true
	M.wakes.list.clear()
	_line(ok, "1. ward_at is the share his own blow is made less by, inside, at the edge and outside: " + "; ".join(said))
	_line(not h.has_method("allies_shield") and not h.has_method("allies_heal") and not h.has_method("allies_haste"),
		"1. no ally can be harmed: Aegis's, Bloodtide's and Gale's ally hooks still find nobody (the day one does, this line says so)")


# ============================================================================================================== 2. STILL

func _still() -> void:
	_on(["STILL_ACTIONS", "CHILL_FEET_ONLY", "BUBBLE_SHOTS_FLY"])
	D._calm()
	var m = P()[5]
	var plain: Array = D._measure(m)
	m.still_t = 2.0
	m.still_k = 0.4
	var st: Array = D._measure(m)
	_line(_near(st[0], plain[0], 0.002) and _near(st[1], plain[1] * 0.6, 1e-5) and _near(st[2], plain[2] * 0.6, 1e-5),
		"2. STILL_ACTIONS: Stilled 40%%, a skeleton walks %.3f tiles in half a second as one not Stilled walks %.3f; its wind-up runs %.4f a step (%.4f, so 1 / 0.6 as long) and its wait %.4f (%.4f)" % [st[0], plain[0], st[1], plain[1], st[2], plain[2]])
	_line(_near(st[3], plain[0] * 0.0 + 0.5, 0.001), "2. its walking pictures run on the real clock: %.3f s of them in half a second" % st[3])
	m.still_t = 0.0
	M.wakes.add_zone("bubble", 0, m.world, 1.5, 4.0, 0.6)
	var bu: Array = D._measure(m)
	_line(_near(bu[0], plain[0], 0.002) and _near(bu[1], plain[1] * 0.4, 1e-5) and _near(bu[2], plain[2] * 0.4, 1e-5),
		"2. in a Time Bubble of 60%%: it walks %.3f (%.3f), winds up %.4f a step and waits %.4f (0.4 of the pace)" % [bu[0], plain[0], bu[1], bu[2]])
	M.wakes.list.clear()
	m.boss = true
	var bp: Array = D._measure(m)
	m.still_t = 2.0
	m.still_k = 0.4
	var bs: Array = D._measure(m)
	_line(_near(bs[0], bp[0], 0.002) and _near(bs[1], bp[1] * 0.8, 1e-5) and _near(m.time_of(), 0.8, 1e-6),
		"2. a boss by half: Stilled 40%%, its clock at %.2f, it winds up %.4f a step (%.4f) and walks %.3f (%.3f)" % [m.time_of(), bs[1], bp[1], bs[0], bp[0]])
	m.boss = false
	m.still_t = 0.0
	m.chill = 0.3
	m.chill_t = 2.5
	var ch: Array = D._measure(m)
	_line(_near(ch[0], plain[0] * 0.7, 0.002) and _near(ch[1], plain[1], 1e-6),
		"2. CHILL_FEET_ONLY: Chilled 30%%, it walks %.3f (0.7 of %.3f) and winds up in its own time (%.4f a step, %.4f)" % [ch[0], plain[0], ch[1], plain[1]])
	m.still_t = 2.0
	m.still_k = 0.4
	var cs: Array = D._measure(m)
	_line(_near(cs[0], plain[0] * 0.7, 0.002) and _near(cs[1], plain[1] * 0.6, 1e-5),
		"2. Stilled and Chilled: its feet the Chill's (%.3f), its wind-up the Still's (%.4f)" % [cs[0], cs[1]])
	_on(["STILL_ACTIONS", "BUBBLE_SHOTS_FLY"])
	m.still_t = 0.0
	var co: Array = D._measure(m)
	_line(_near(co[1], plain[1] * 0.88, 1e-5), "2. CHILL_FEET_ONLY off: a 30%% Chill winds it up by two fifths of it, as today (%.4f, 0.88 of %.4f)" % [co[1], plain[1]])
	_on([])
	m.still_t = 2.0
	m.chill_t = 0.0
	var off: Array = D._measure(m)
	_line(_near(off[0], plain[0] * 0.6, 0.002) and _near(off[1], plain[1] * 0.6, 1e-5), "2. STILL_ACTIONS off: Stilled, it walks as today, 0.6 of its pace (%.3f)" % off[0])
	D._calm()
	# an arrow through a bubble
	var flew := {}
	for sw in [true, false]:
		_on(["STILL_ACTIONS", "BUBBLE_SHOTS_FLY"] if sw else ["STILL_ACTIONS"])
		for bub in [false, true]:
			M.wakes.list.clear()
			var at: Vector2 = P()[5].world
			if bub:
				M.wakes.add_zone("bubble", 0, at, 1.5, 4.0, 0.6)
			var node := Node2D.new()
			M._monsters.stands.add_child(node)
			var a := {"pos": at, "dir": Vector2(0, 1), "speed": 8.0, "left": 20.0, "dmg": 1.0, "node": node, "r": 0.2, "pierce": false, "hit": false,
				"by": {"el": "phys", "words": [], "half": {}}, "walls": false, "src": P()[5]}
			var keep: Array = M._monsters._arrows
			M._monsters._arrows = [a]
			M._monsters._fly(DT)
			flew["%s%s" % [sw, bub]] = Vector2(a["pos"]).distance_to(at)
			M._monsters._arrows = keep
			node.queue_free()
	M.wakes.list.clear()
	_line(_near(flew["truetrue"], flew["truefalse"], 1e-6) and _near(flew["falsetrue"], flew["falsefalse"] * 0.4, 1e-4),
		"2. BUBBLE_SHOTS_FLY, his “No, shots fly at full speed (Recommended)”: an arrow flies %.4f a step in a bubble as out of one (%.4f); off, %.4f (0.4 of it, today's)" % [flew["truetrue"], flew["truefalse"], flew["falsetrue"]])
	# the lines
	_on(["STILL_ACTIONS", "BUBBLE_SHOTS_FLY"])
	var rf: Dictionary = M._w_set(h, 0, "front", ["stilling"])
	var rb: Dictionary = M._w_set(h, 0, "behind", ["stilling"])
	var lf := str(rf["lines"][-1])
	var lb := str(rb["lines"][-1])
	_line(lf.contains("reduced action speed") and lb.contains("reduced action speed") and not lb.contains("shots"), "2. the lines: “%s” / “%s”" % [lf, lb])
	_on([])
	D._calm()


# ============================================================================================================== 3. THORNS

## Stood (or walked) in Thorns of move 0 for `secs`, a tenth of a second at a time, the Bleed's bites as the game bites: [lost, lost
## at the first beat, its Bleed a second then, its time left then].
func _in_thorns(m, secs: float, walk: bool) -> Array:
	h.last._thorn_at = [-99.0, -99.0, -99.0]
	h.last.add_thorns(0, m.world, 1.4, 1.0)
	var home: Vector2 = m.world
	var life0: float = m.life
	M._monsters._dot_t = 0.5
	h.last.step(0.1)
	var first: float = life0 - m.life
	var k := 1
	while k * 0.1 < secs - 1e-6:
		if walk:
			m.world = home + Vector2(0.0, 0.25 if k % 2 == 1 else 0.0)
		h.last.step(0.1)
		M._monsters._dots(0.1)
		m.step(0.1, h)
		k += 1
	m.world = home
	return [life0 - m.life, first, m.bleed_dps, m.bleed_t]


func _thorns() -> void:
	_on(["THORNS_BLEED"])
	var rf: Dictionary = M._w_set(h, 0, "front", ["bleeding"])
	var r: Dictionary = M._w_set(h, 0, "behind", ["bleeding"])
	var avg: float = h.avg_hit(0, 1.0)
	var dps: float = avg * float(r["thorns"])
	_line(_near(float(r["thorns"]), float(rf["bleed"]), 1e-9) and str(r["lines"][-1]).contains("are Bleeding"),
		"3. THORNS_BLEED: Thorns' Bleed is Bleeding's own, %.3f of the hit a second (Bleeding in front %.3f): “%s”" % [float(r["thorns"]), float(rf["bleed"]), str(r["lines"][-1])])
	D._calm()
	h.last.fresh_place()
	var m = P()[0]
	var x: Array = _in_thorns(m, 3.0, false)
	_line(_near(x[1], 0.0, 1e-9) and _near(x[2], dps, 0.01) and _near(x[0], 3.0 * dps, dps * 0.5 + 1.0),
		"3. stood in them 3 s: nothing at a beat (%.0f), Bleeding %.1f a second (%.1f, 15%%+ of the average hit %.0f), %.0f lost in 3 s (%.0f, a bite either way)" % [x[1], x[2], dps, avg, x[0], 3.0 * dps])
	D._calm()
	h.last.fresh_place()
	var w: Array = _in_thorns(m, 3.0, true)
	_line(_near(w[0], 2.0 * x[0], dps * 0.5 + 1.0), "3. walked through them 3 s: %.0f lost, twice as much as stood (%.0f; its first bite, before it has moved, single)" % [w[0], 2.0 * x[0]])
	# out of them: its Bleed ends 4 s later
	D._calm()
	h.last.fresh_place()
	_in_thorns(m, 1.0, false)
	h.last.fresh_place()
	var t := 0.0
	while m.bleed_t > 0.0 and t < 8.0:
		m.step(0.1, h)
		t += 0.1
	_line(_near(t, 4.0, 0.55), "3. out of them its Bleed runs on %.1f s (4 s from the last beat)" % t)
	# one bleeding harder already
	D._calm()
	h.last.fresh_place()
	m.bleed_dps = 500.0
	m.bleed_t = 1.0
	var hd: Array = _in_thorns(m, 0.5, false)
	var held := [m.bleed_dps, m.bleed_t]
	h.last.fresh_place()
	var after: Array = _in_thorns(m, 1.6, false)
	_line(_near(float(held[0]), 500.0, 1e-6) and _near(float(held[1]), 0.5, 0.11) and _near(after[2], dps, 0.01),
		"3. one bleeding 500 a second from a hit, for 1 s: in Thorns it keeps its own (%.0f, %.1f s left after half a second); run out, the Thorns' own (%.1f)" % [held[0], held[1], after[2]])
	# the switch off: the cut
	_on([])
	M._w_set(h, 0, "behind", ["bleeding"])
	D._calm()
	h.last.fresh_place()
	var o: Array = _in_thorns(m, 0.1, false)
	_line(o[1] > 0.0, "3. THORNS_BLEED off: the thorns cut at the beat, as today (%.0f)" % o[1])
	h.last.fresh_place()
	D._calm()


# ============================================================================================================== 4. PLUNDER

func _clear_drops() -> void:
	var L = M.loot
	for d in L._drops.duplicate():
		if d["kind"] in ["gold", "gear", "orb", "word", "stone"]:
			d["node"].queue_free()
			L._drops.erase(d)


## Elites killed by move 0 as its words stand; [kills, purse, wanted, gold left a second after, the extra wanted, extras found, how
## many drops flew].
func _kills(count: int, gf: float, door: bool, elite := true) -> Array:
	var L = M.loot
	h.stats["gold_find"] = gf
	var was_w: Array = M.dungeon_words
	M.dungeon_words = ["plundering"] if door else []
	var k_gold: float = 1.0 + (gf + L.door_gold()) / 100.0
	var r: Dictionary = h.loadout.r(0)
	var got := 0
	var want := 0
	var left := 0
	var extra_ok := true
	var flew := 0
	for i in count:
		_clear_drops()
		D._calm()
		h.world = M._w_home
		seed(9000 + i)
		# (a kill's experience can lift him a level, his stats made afresh: his Gold Find set again each time)
		h.stats["gold_find"] = gf
		var o = D._foe(elite)
		var base: float = h.last._plunder_gold(o)
		var g0: int = L.gold
		o.damage(1000.0, "phys", false, false, [], false, false, 0)
		h.stats["gold_find"] = gf
		var amounts: Array = []
		for d in L._drops:
			if d["kind"] == "gold":
				amounts.append(int(d["amount"]))
				if d.get("fly", false):
					flew += 1
		for a in amounts:
			want += int(round(a * k_gold))
		var ex: Array = []
		if float(r["plunder"]) > 0.0:
			ex.append(maxi(1, roundi(base * float(r["plunder"]))))
		if float(r["plunder_burst"]) > 0.0:
			ex.append(maxi(1, roundi(base * float(r["plunder_burst"]))))
		for e in ex:
			extra_ok = extra_ok and amounts.has(e)
		for s in 30:
			L._process(DT)
			h.world = M._w_home
		for d in L._drops:
			if d["kind"] == "gold":
				left += 1
		got += L.gold - g0
		o.world = Vector2(-999.0, -999.0)
		o.visible = false
	_clear_drops()
	h.stats["gold_find"] = 0.0
	M.dungeon_words = was_w
	return [count, got, want, left, extra_ok, flew]


func _plunder() -> void:
	_on(["PLUNDER_PULL"])
	var r: Dictionary = M._w_set(h, 0, "behind", ["plundering"])
	var d0 := {"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var d9 := {"str": 0.0, "dex": 1000.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var a0: Dictionary = Words.resolve("strike", [null], ["plundering"], d0)
	var a9: Dictionary = Words.resolve("strike", [null], ["plundering"], d9)
	_line(_near(float(a0["plunder_burst"]), 0.25, 1e-9) and _near(float(a9["plunder_burst"]), 0.5, 1e-9) and str(r["lines"][-1]).contains("flies to you"),
		"4. PLUNDER_PULL: a quarter of a full drop more (%.2f at no Dexterity, %.2f at the most); “%s”" % [float(a0["plunder_burst"]), float(a9["plunder_burst"]), str(r["lines"][-1])])
	for c in [[0.0, false], [50.0, false], [50.0, true]]:
		var x: Array = _kills(20, c[0], c[1])
		_line(int(x[3]) == 0 and int(x[1]) == int(x[2]) and x[4] and int(x[5]) > 0,
			"4. 20 elites killed, Gold Find %d%s: no gold on the floor a second after each (%d pieces left), the purse +%d (wanted +%d: each drop and the quarter more, x %.2f), %d pieces flew" % [c[0], ", Plundering on the door" if c[1] else "", x[3], x[1], x[2], 1.0 + (c[0] + (50.0 if c[1] else 0.0)) / 100.0, x[5]])
	M._w_set(h, 0, "behind", ["plundering"])
	h.loadout.put(0, "front", "plundering")
	h.loadout.refresh()
	var rb: Dictionary = h.loadout.r(0)
	var y: Array = _kills(20, 0.0, false)
	_line(int(y[3]) == 0 and int(y[1]) == int(y[2]) and y[4] and _near(float(rb["plunder"]) + float(rb["plunder_burst"]), 0.75 + 0.0075 * 0.0, 0.2),
		"4. with Plundering in front too: %.2f + %.2f of a full drop more (three quarters and their Dexterity), all of it flying: purse +%d (wanted +%d), %d left" % [float(rb["plunder"]), float(rb["plunder_burst"]), y[1], y[2], y[3]])
	M._w_set(h, 0, "front", ["plundering"])
	var z: Array = _kills(5, 0.0, false)
	_line(int(z[5]) == 0 and int(z[3]) > 0, "4. Plundering in front alone: its gold lies where it fell (%d pieces on the floor, none flying)" % z[3])
	_on([])
	_clear_drops()


# ============================================================================================================== 5. MIRROR

func _noop(_a: Vector2, _w: Vector2, _f: float) -> void:
	pass


func _mirror() -> void:
	_on(["MIRROR_STANDS"])
	var d0 := {"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var d9 := {"str": 0.0, "dex": 0.0, "int": 1000.0, "area": 1.0, "aps": 1.0, "cdr": 0.0}
	var a0: Dictionary = Words.resolve("strike", [null], ["mirroring"], d0)
	var a9: Dictionary = Words.resolve("strike", [null], ["mirroring"], d9)
	_line(_near(float(a0["mirror_leave"]), 0.25, 1e-9) and _near(float(a9["mirror_leave"]), 0.4, 1e-9) and str(a0["lines"][-1]).contains("repeats every attack"),
		"5. MIRROR_STANDS: 25%% at no Intelligence, 40%% at the most (%.2f, %.2f); “%s”" % [float(a0["mirror_leave"]), float(a9["mirror_leave"]), str(a0["lines"][-1])])
	var home: Vector2 = M._w_home
	var face: Vector2 = M._w_face
	var side := Vector2(-face.y, face.x)
	var L = h.last
	# laid by move 1 (the Whirlwind's use, as it begins), struck by move 0 from a step and a half behind it
	var r1: Dictionary = M._w_set(h, 1, "behind", ["mirroring"])
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(1, home, face, 1.0, _noop, true)
	var z = L.mirror()
	_line(z != null and _near(float(z["dur"]), 6.0 * float(r1["last"]), 1e-6) and Vector2(z["x"], z["y"]).distance_to(home) < 1e-6,
		"5. the Mirror stands where he stood, for %.1f s, %.3f of attack damage" % [float(z["dur"]) if z != null else -1.0, float(z["dmg"]) if z != null else -1.0])
	h.world = home - face * 1.5
	var share: float = float(z["dmg"]) if z != null else 0.0
	var want: int = M._w_hit(h, 0, share)
	var c0 := _seen("mirrorCast")
	var lost: Array = []
	var stood := true
	for k in 10:
		var l0: float = P()[0].life
		h._deliver_strike(h.world, face, 1.0, true)
		lost.append(roundi(l0 - P()[0].life))
		stood = stood and L.mirror() == z
		L.step(0.5)
		h.world = home - face * 1.5
	_line(_seen("mirrorCast") - c0 == 10 and lost.all(func(v): return absi(v - want) <= 1) and stood,
		"5. ten Strikes in its 6 s: %d repeats, each from where it stands for its share (%s; %d wanted), the Mirror there after each: %s" % [_seen("mirrorCast") - c0, str(lost), want, stood])
	var b0 := _seen("mirrorBreak")
	L.step(1.1)
	var l1: float = P()[0].life
	var c1 := _seen("mirrorCast")
	h._deliver_strike(h.world, face, 1.0, true)
	_line(L.mirror() == null and _seen("mirrorBreak") - b0 == 1 and _seen("mirrorCast") == c1 and _near(l1, P()[0].life, 0.5),
		"5. its seventh second: it has broken (told once), and a Strike then is not repeated")
	# a Whirlwind's cuts, each repeated
	M._w_set(h, 0, "behind", ["mirroring"])
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(0, home, face, 1.0, _noop)
	var cw := _seen("mirrorCast")
	h.world = home - face * 1.5
	h._begin_whirl()
	var tt := 0.0
	while tt < 5.0:
		h.auto_whirl = true
		h._process(DT)
		tt += DT
		h.world = home - face * 1.5
		if h._act != "whirl":
			break
	h.auto_whirl = false
	var how: String = str(M.fx.last.get("mirrorCast", {}).get("how", ""))
	_line(_seen("mirrorCast") - cw == h._bites and h._bites >= 8 and how == "cut", "5. a Whirlwind: its %d cuts, each made again from the Mirror (%d repeats, told \"%s\")" % [h._bites, _seen("mirrorCast") - cw, how])
	# a big move: the hammer's Earthquake
	_hero("hammer")
	M._w_set(h, 1, "behind", ["mirroring"])
	D._calm()
	L.fresh_place()
	h.world = home
	h.kit._use_skill(1, home + face * 3.0)
	var ce := _seen("mirrorCast")
	var tq := 0.0
	while tq < 2.0 and L.mirror() == null:
		h._process(DT)
		h.world = home
		tq += DT
	while tq < 4.0 and not h.kit.attack.is_empty():
		h._process(DT)
		h.world = home
		tq += DT
	var laid: bool = L.mirror() != null
	h.world = home - face * 2.0
	h.kit.cd = [0.0, 0.0, 0.0]
	h.kit.charges = h.kit.max_charges.duplicate()
	h.kit.swing_t = 0.0
	h.kit.attack = {}
	h.kit.windup = {}
	h.kit.queued = {}
	h.kit._use_skill(1, home + face * 3.0)
	tq = 0.0
	while tq < 2.0 and _seen("mirrorCast") == ce:
		h._process(DT)
		h.world = home - face * 2.0
		tq += DT
	var hb: String = str(M.fx.last.get("mirrorCast", {}).get("how", ""))
	_line(laid and _seen("mirrorCast") - ce == 1 and hb == "big", "5. a big move, the hammer's Earthquake: its Mirror laid (%s), and the next made again from it (told \"%s\"); a tap attack is told \"tap\"" % [laid, hb])
	_hero("gs")
	# within a tile: its 6 s begun again, and that attack repeated too; 3 tiles off, a new one, the old broken
	M._w_set(h, 1, "behind", ["mirroring"])
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(1, home, face, 1.0, _noop, false)
	L.step(2.0)
	var made: Array = []
	var s0 := _seen("mirrorStand")
	h.world = home + face * 0.6
	L.cast(1, h.world, face, 1.0, func(a: Vector2, _w: Vector2, f: float) -> void: made.append([a, f]), false)
	var z2 = L.mirror()
	_line(made.size() == 1 and z2 != null and _near(float(z2["t"]), 0.0, 1e-9) and Vector2(z2["x"], z2["y"]).distance_to(home) < 1e-6 and _seen("mirrorStand") - s0 == 1,
		"5. an attack with the word within a tile of it: repeated by it (%d), and its 6 s begun again where it stands (told mirrorStand)" % made.size())
	var b1 := _seen("mirrorBreak")
	h.world = home + side * 3.0
	L.cast(1, h.world, face, 1.0, _noop, false)
	var ms: Array = L.zones.filter(func(q): return q["kind"] == "mirror")
	_line(ms.size() == 1 and Vector2(ms[0]["x"], ms[0]["y"]).distance_to(home + side * 3.0) < 1e-6 and _seen("mirrorBreak") - b1 == 1,
		"5. one at a time: laid 3 tiles off, the old one breaks (told once) and the new one stands where he is")
	# not repeated: an echo, a reflection, a spirit's rake, a rune
	M._w_set(h, 0, "front", ["mirroring"])
	h.loadout.put(1, "behind", "mirroring")
	h.loadout.refresh()
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(1, home, face, 1.0, _noop, true)
	h.world = home - face * 1.5
	var e0 := _seen("mirrorCast")
	h._deliver_strike(h.world, face, 1.0, false)
	var e1 := _seen("mirrorCast")
	h._deliver_strike(h.world, face, 1.0, true)
	var e2 := _seen("mirrorCast")
	L._raise_spirit(P()[3], 0, 0.5)
	for k in 15:
		L.step(0.1)
	M.wakes.add_rune(0, P()[1].world, 1.0, 50.0, "phys")
	for k in 20:
		M.wakes._process(0.1)
	var e3 := _seen("mirrorCast")
	_line(e1 == e0 and e2 - e1 == 1 and e3 == e2, "5. not repeated: an echo (%d), the reflection of Mirrored in front (his Strike with it, %d repeat), a spirit's rakes and a rune going off (%d)" % [e1 - e0, e2 - e1, e3 - e2])
	# a repeat gives nothing a use gives
	M._w_set(h, 0, "front", ["guarding"])
	h.loadout.put(0, "behind", "fire")
	h.loadout.put(1, "behind", "mirroring")
	h.loadout.refresh()
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(1, home, face, 1.0, _noop, true)
	h.world = home - face * 1.5
	h.shield = 0.0
	var u0: int = h.uses[0]
	var g0: int = M.wakes.list.size()
	L.mirror_repeat(h.world, face, 1.0, "tap", func(a: Vector2, w: Vector2, f: float) -> void: h._deliver_strike(a, w, f, false))
	# (what it leaves on the ground: as an echo's today, which leaves the move's ground where it lands (hero.gd _strike, _wake); the
	# design's rule 9 says a repeat leaves none: told to Design, not made here)
	_line(_near(h.shield, 0.0, 1e-9) and h.uses[0] == u0 and L.zones.filter(func(q): return q["kind"] == "mirror").size() == 1,
		"5. a repeat gives no shield (%.0f), counts no use, leaves no second Mirror; its ground as an echo's today (%d laid)" % [h.shield, M.wakes.list.size() - g0])
	# off: today's
	_on([])
	M._w_set(h, 1, "behind", ["mirroring"])
	var roff: Dictionary = h.loadout.r(1)
	D._calm()
	L.fresh_place()
	h.world = home
	L.cast(1, home, face, 1.0, _noop, false)
	made = []
	h.world = home - face * 1.5
	L.cast(0, h.world, face, 1.0, func(a: Vector2, _w: Vector2, f: float) -> void: made.append(f))
	_line(made.size() == 1 and _near(float(made[0]), float(roff["mirror_leave"]), 1e-9) and float(roff["mirror_leave"]) >= 0.6 and L.mirror() == null,
		"5. MIRROR_STANDS off: one repeat at %.3f (60%% and its Intelligence) and the Mirror spent, as today" % (float(made[0]) if not made.is_empty() else -1.0))
	L.fresh_place()
	D._calm()


# ============================================================================================================== 6. DOORS

func _doors() -> void:
	_on(["DOOR_ROLL"])
	var was_e: bool = M.in_endless
	var was_w: Array = M.dungeon_words
	var was_r: Dictionary = M.door_rolls
	M.in_endless = true
	M.dungeon_words = ["chains", "siege", "toll", "crown"]
	var AR := load("res://scripts/act1/altar_rooms.gd")
	var rows: Array = []
	var ok := true
	# (the design's table: from 2 and 3 chained rares; 2 gates; Toll with 4 calling bells, the tough ones in all; Crown's chance)
	var want := {100: [4, 6, 4, 8, 0.5], 125: [5, 7, 5, 9, 0.5625], 150: [5, 8, 5, 10, 0.625], 175: [6, 8, 6, 11, 0.6875], 200: [6, 9, 6, 12, 0.75]}
	for roll in [100, 125, 150, 175, 200]:
		M.door_rolls = {"chains": roll, "siege": roll, "toll": roll, "crown": roll}
		var c2: int = DoorWords.times(M, "chains", 2)
		var c3: int = DoorWords.times(M, "chains", 3)
		var g: int = AR.gates_for(M, "floor2")
		var tough := 0
		for k in range(1, 5):
			tough += DoorWords.toll_reps(M, k, 4)
		var cr: float = DoorWords.crown_share(M, false, 0.25)
		var own: float = DoorWords.crown_share(M, true, 0.25)
		var so: int = DoorWords.siege_own(M)
		var w: Array = want[roll]
		ok = ok and c2 == w[0] and c3 == w[1] and g == w[2] and tough == w[3] and _near(cr, w[4], 1e-9) and _near(own, 0.25 * roll / 100.0, 1e-9) and so == roundi(2.0 * roll / 100.0)
		rows.append("%d: chained rares %d / %d, gates %d, tough ones %d, royals %.0f%% (High City %.0f%%), beside floors 6 to 10's own %d" % [roll, c2, c3, g, tough, cr * 100.0, own * 100.0, so])
	_line(ok, "6. DOOR_ROLL, the roll set by hand, the design's table (100 is today's): " + "; ".join(rows))
	_line(int(want[100][1]) == 6 and AR.ROLL_MOST == 6, "6. the most strongholds raised from 4 to 6 (at 200, gates %d)" % int(want[200][2]))
	# the roll as the door opens: two words apart, the line naming each
	var apart := false
	var named := true
	var in_range := true
	for k in 30:
		M.plan = ["chains", "crown"]
		M._burn_plan()
		var a: int = int(M.door_rolls.get("chains", -1))
		var b: int = int(M.door_rolls.get("crown", -1))
		apart = apart or a != b
		in_range = in_range and a >= 100 and a <= 200 and b >= 100 and b <= 200
		var said := ""
		for msg in M.loot.msgs:
			if str(msg["text"]).begins_with("Burned in"):
				said = str(msg["text"])
		named = named and said.contains("Chains: %d%% more Chained Rares" % a) and said.contains("Crown: %d%% more Royal Packs" % b)
	var last_said := ""
	for msg in M.loot.msgs:
		if str(msg["text"]).begins_with("Burned in"):
			last_said = str(msg["text"])
	_line(apart and named and in_range, "6. as the door opens each word rolls its own whole number, 100 to 200 (30 doors: apart %s): “%s”" % [apart, last_said])
	_line(DoorWords.line("chains", true) == "100% to 200% more Chained Rares." and DoorWords.line("crown").contains("100% to 200% more"),
		"6. the rune and the door say the range, the same on every rune: “%s”" % DoorWords.line("chains", true))
	M.plan = ["siege", "toll"]
	var run: Dictionary = Save.run_of(M)
	var js := JSON.stringify(run)
	_line(run.get("plan", []) == ["siege", "toll"] and not js.contains("door_rolls") and not js.contains("147"), "6. a save made with words on the door keeps the words (%s) and no number" % str(run.get("plan")))
	_on([])
	M.door_rolls = {"chains": 200}
	_line(DoorWords.times(M, "chains", 3) == 6 and DoorWords.more(M, "chains") == 2.0, "6. DOOR_ROLL off: twice, whatever is kept (%d from 3)" % DoorWords.times(M, "chains", 3))
	M.plan = []
	M.in_endless = was_e
	M.dungeon_words = was_w
	M.door_rolls = was_r


# ============================================================================================================== 7. STAGGER

func _stagger() -> void:
	_on(["SUNDER_STAGGER", "ONE_STAGGER"])
	# Sunder on one Staggered by a Heavy hit
	var hold := {}
	for who in ["skeleton", "elite", "boss"]:
		D._calm()
		var m = P()[2]
		m.elite = who == "elite"
		m.boss = who == "boss"
		m.sunder = 0.3
		m.stun_for(0.8)
		var held: float = m.stagger_t
		var l0: float = m.life
		m.damage(100.0, "phys", false, false, [], false, false, -1)
		hold[who] = [held, l0 - m.life]
		m.boss = false
		m.elite = false
	_line(_near(hold["skeleton"][0], 0.5, 1e-6) and _near(hold["skeleton"][1], 130.0, 0.5) and _near(hold["elite"][0], 0.25, 1e-6) and _near(hold["elite"][1], 130.0, 0.5) and _near(hold["boss"][0], 0.0, 1e-9) and _near(hold["boss"][1], 100.0, 0.5),
		"7. SUNDER_STAGGER: a skeleton Staggered by a Heavy hit (held %.2f s) takes a blow of 100 as %.0f; an elite held %.2f s, %.0f; a boss never Staggered, %.0f" % [hold["skeleton"][0], hold["skeleton"][1], hold["elite"][0], hold["elite"][1], hold["boss"][1]])
	# a hit on one Staggered sunders its guard: his hits on it land 25% harder for 3 s (meldsredo2.gd)
	var r_line := "the sundering of the guard (meldsredo2.gd) asks held_still(): "
	var mred = P()[3]
	D._calm()
	mred.stagger_t = 0.5
	var src := FileAccess.get_file_as_string("res://scripts/meldsredo2.gd")
	_line(mred.held_still() and src.contains("m.held_still() if Words.SUNDER_STAGGER else m.stun_t > 0.0") and src.contains("not Words.SUNDER_STAGGER and m.stun_t > 0.0"),
		"7. " + r_line + "a Staggered skeleton is held still (%s); Sunder behind lays no crack while the switch is on" % str(mred.held_still()))
	# Sunder's crack shows on the sundered while it is held
	var M8: Dictionary = Words.data()["melds"]["eightTune"]
	var rs: Dictionary = M._w_set(h, 0, "front", ["sunder"])
	D._calm()
	var mc = P()[4]
	mc.stagger_t = 0.5
	mc.sunder_t = 0.0
	h.melds.struck8(mc, 0, false, false)
	var shown: float = mc.sunder_t
	_line(_near(shown, 0.5, 1e-6) and _near(mc.sunder, float(M8["sunder"]["more"]), 1e-6),
		"7. a Sunder hit (Sunder in front, its meld %s) on one Staggered: its crack shows for its stagger (%.2f s), %.0f%% more on it" % [str(rs.get("meld")), shown, mc.sunder * 100.0])
	# Cracked Ground: the one Stagger
	var g := {}
	for who in ["skeleton", "elite"]:
		D._calm()
		var m = P()[1]
		m.elite = who == "elite"
		m.stagger_from(m.world + Vector2(0.3, 0.0))
		var t0: float = m.stagger_t
		var cd: float = m.stagger_cd
		m.stagger_t = 0.0
		m.stagger_from(m.world + Vector2(0.3, 0.0))
		var again: float = m.stagger_t
		m.stagger_t = 0.0
		m.stagger_cd = 0.0
		m.stun_t = 1.0
		m.stagger_from(m.world + Vector2(0.3, 0.0))
		g[who] = [t0, cd - t0, again, m.stagger_t]
		m.elite = false
	_line(_near(g["skeleton"][0], 0.5, 1e-6) and _near(g["elite"][0], 0.25, 1e-6) and _near(g["skeleton"][1], 1.5, 1e-6) and _near(g["elite"][1], 1.5, 1e-6) and g["skeleton"][2] == 0.0 and g["skeleton"][3] == 0.0 and g["elite"][3] == 0.0,
		"7. ONE_STAGGER: Cracked Ground holds a skeleton %.2f s and an elite %.2f s, not again for %.1f s after (again at once: %.2f); one truly stunned is not Staggered (%.2f)" % [g["skeleton"][0], g["elite"][0], g["skeleton"][1], g["skeleton"][2], g["skeleton"][3]])
	_on([])
	D._calm()
	var m0 = P()[1]
	m0.elite = true
	m0.stagger_from(m0.world + Vector2(0.3, 0.0))
	var off_t: float = m0.stagger_t
	m0.elite = false
	D._calm()
	var ms = P()[2]
	ms.sunder = 0.3
	ms.stagger_t = 0.5
	var l1: float = ms.life
	ms.damage(100.0, "phys", false, false, [], false, false, -1)
	_line(_near(off_t, 0.55, 1e-6) and _near(l1 - ms.life, 100.0, 0.5), "7. both off: Cracked Ground holds an elite %.2f s, and Sunder does nothing on one Staggered (%.0f), as today" % [off_t, l1 - ms.life])
	D._calm()
