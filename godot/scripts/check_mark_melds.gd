## THE MELDS WITH PRECISE BEHIND, BY REAL BLOWS (`--only=markmelds --shots=<dir>`): one enemy struck again and again, how hard each hit is against a plain one ("!": critical). First every blow a use of its
## own, half a second apart; then one use marks and the rest do not, for 7 seconds. What the cards promise is held to (MARKMELDS OK or WRONG).
extends "res://scripts/check_damage_words.gd"


## `count` hits `gap` apart; `again`: each a use of its own (it may mark anew). [[times a plain hit, critical], ...]
func _seq(behind: Array, count: int, gap: float, again: bool, first := 1) -> Array:
	_put(0, [], behind)
	_whole({}, 100.0, 100.0)
	_alone()
	var m = M._w_pack[0]
	m.m52 = {}
	m.mark_t = 0.0
	var out: Array = []
	for k in count:
		if k < first or again:
			h.uses[0] = int(h.uses[0]) + 1
		_alone()
		m.life = m.max_life
		h.life = h.max_life
		h.might = 0.0
		h.might_t = 0.0
		h.stats["crit_chance"] = 0.0
		Mon.trace = {}
		Mon.tracing = true
		h.hit_monster(m, 0, 1.0, false)
		Mon.tracing = false
		var sum := 0.0
		for key in Mon.trace:
			if str(key).begins_with("move 0 ") and not str(key).ends_with("(over time)"):
				sum += float(Mon.trace[key])
		out.append(sum)
		await _wait(gap)
	return out


func _of_plain(a: Array, plain: float) -> Array:
	return a.map(func(v): return snappedf(v / plain, 0.01))


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	if not await _setup():
		print("MARKMELDS WRONG: no pack")
		return
	# (the pack may be the cell row's prisoners, shut in and out of reach: let out)
	for m in M._w_pack:
		m.max_life = 1e6
		m.held_in = false
	var plain: float = (await _seq([], 1, 0.1, true))[0]
	var crit: float = 1.0 + h.stats["crit_mult"] / 100.0
	var wrong := 0
	print("MARKMELDS a plain hit %d, a critical one %.2f times it" % [int(plain), crit])
	for w in ["precise", "duelist", "ambush", "vendetta", "needle", "brand", "seeker", "quickdraw", "lancet", "detonator", "rapier", "riposte", "bullseye", "doubletap", "evileye", "stillpoint", "pin", "artery", "deadeye", "mercy", "bodkin"]:
		var a := _of_plain(await _seq([w], 6, 0.5, true), plain)
		var b := _of_plain(await _seq([w], 14, 0.5, false), plain)
		var ok := true
		match w:
			"precise":
				ok = absf(a[1] - crit) < 0.02 and absf(a[2] - 1.0) < 0.02 and absf(b[1] - crit) < 0.02 and b.slice(2).all(func(v): return absf(v - 1.0) < 0.02)
			"duelist":
				# (marked at 0 s; the hits at 0.5 to 5.5 s harder, those at 6.5 s not)
				ok = absf(a[1] - crit * 1.25) < 0.02 and a.slice(2).all(func(v): return v > 1.23) and absf(b[1] - crit * 1.25) < 0.02 and b.slice(2, 12).all(func(v): return absf(v - 1.25) < 0.02) and absf(b[13] - 1.0) < 0.02
			"vendetta":
				ok = a.slice(1).all(func(v): return absf(v - crit) < 0.02) and b.slice(1).all(func(v): return absf(v - crit) < 0.02)
			"ambush":
				ok = absf(a[1] - crit * 2.0) < 0.02 and absf(b[1] - crit * 2.0) < 0.02 and absf(b[2] - 1.0) < 0.02
		wrong += 0 if ok else 1
		print("MARKMELDS %s %s: each blow a use %s; marked once %s" % ["OK" if ok else "WRONG", w, str(a), str(b)])
	# (the mark still there after 5.5 s with nothing struck: Duelist's; not Precise's)
	for w in [["duelist", crit * 1.25], ["precise", 1.0], ["vendetta", 1.0]]:
		var c := _of_plain(await _seq([w[0]], 2, 5.5, false), plain)
		var ok: bool = absf(c[1] - w[1]) < 0.02
		wrong += 0 if ok else 1
		print("MARKMELDS %s %s: struck again after 5.5 seconds: %s" % ["OK" if ok else "WRONG", w[0], str(c)])
	print("MARKMELDS %d wrong" % wrong)
