## ACTION SPEED: SWIFT IN FRONT, ONE NUMBER FOR A WAIT AND FOR SWINGS (words.gd ACTION_SPEED; docs/gameplay/action_cooldown.md; his
## words, 29 Nov 2026: “lets make faster to use again a single descriptor that affects cooldown and attack speed equally.”):
## `--only=actionspeed`. A move that does not wait (Strike) and one that does (the Ranger's Volley), at 0, 50 and 100 points:
##   - the switch OFF: every number and line as the game has had them (the cut of 20% + 0.3% a point, 60% at most; +25% speed
##     and 0.5% a point; Swift II's x0.85 and x1.15);
##   - the switch ON: the wait's share is the swing time's share to six places, 0.8 of the time at no points; the mana's share
##     the same with the mana switch on, the moment between uses as it was; Swift II's 1.15 times that; Onrush, and every meld
##     made with Swift, the same on both; both page lines the same number; what flies named;
##   - the table for him, today beside new; and, with `--shots=`, the pictures of the move's page (the Ranger's Shot, his
##     Volley, his Volley by mana) with the switch on.
## `--dump=<file>`: every move with Swift, Swift II and each meld made with Swift in front, as the switch OFF resolves it,
## written out: the same from the game before this change must be the same file.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Melds52 := preload("res://scripts/melds52.gd")
const POINTS := [0.0, 50.0, 100.0]

var n := 0
var bad: Array = []
var dex_speed := 0.5


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ACTIONSPEED %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


## A hero's numbers with so many points (of Dexterity alone, or of all three): a weapon of one blow a second, no gear, Dexterity's
## own attack speed as loot.gd derive has it, no cooldown recovery.
func _d(p: float, all := false) -> Dictionary:
	return {"str": p if all else 0.0, "dex": p, "int": p if all else 0.0, "area": 1.0, "aps": 1.0 + Words.eff_attr(p) * dex_speed / 100.0, "cdr": 0.0}


func _res(id: String, front: Array, p: float, limit := "cooldown", all := false) -> Dictionary:
	return Words.resolve(id, front, [null], _d(p, all), "ranger" if id in ["volley", "shot"] else "warrior", limit)


## Swift's own line among a move's.
func _said(r: Dictionary) -> String:
	for l in r["lines"]:
		if str(l).begins_with("Swift"):
			return str(l)
	return ""


func _same(a: float, b: float) -> bool:
	return absf(a - b) < 1e-6


func run(M, h, dir: String) -> void:
	dex_speed = float(M.loot._attr["dexSpeed"])
	var was: bool = Words.ACTION_SPEED
	if M._arg("dump") != "":
		_dump(M._arg("dump"))
		return
	# (on at his yes, 29 Nov 2026, by 18:29; every line below sets the switch it needs itself)
	_line(was, "the switch as it is pushed: %s" % ("OFF" if not was else "ON"))
	var today := {}
	var new := {}
	# --- OFF: as the game has had it ---
	Words.ACTION_SPEED = false
	for p in POINTS:
		var a: float = Words.eff_attr(p)
		var aps: float = _d(p)["aps"]
		var cut: float = minf(60.0, 20.0 + 0.3 * a)
		var fast: float = 25.0 + 0.5 * a
		var s: Dictionary = _res("strike", ["swift"], p)
		var v: Dictionary = _res("volley", ["swift"], p)
		var vm: Dictionary = _res("volley", ["swift"], p, "mana")
		var s2: Dictionary = _res("strike", ["swift2"], p)
		var v2: Dictionary = _res("volley", ["swift2"], p)
		var ok: bool = is_equal_approx(s["rate"], aps * (1.0 + fast / 100.0)) and is_equal_approx(v["cooldown"], 5.0 * (1.0 - cut / 100.0)) \
				and is_equal_approx(vm["mana_exact"], 14.0 * 1.4 * (1.0 - cut / 100.0)) and is_equal_approx(vm["cooldown"], 0.5) \
				and is_equal_approx(s2["rate"], aps * (1.0 + fast / 100.0) * 1.15) and is_equal_approx(v2["cooldown"], 5.0 * (1.0 - cut / 100.0) * 0.85) \
				and _said(s) == "Swift: +%s attack speed." % Words._pct(fast) and _said(v) == "Swift: %s shorter cooldown." % Words._pct(cut) \
				and _said(vm) == "Swift: costs %s less mana." % Words._pct(cut) and _said(v2) == _said(v)
		_line(ok, "OFF, %d points: Strike %.4f blows a second (\"%s\"), Volley's wait %.4f s (\"%s\"), by mana %d mana and %.1f s (\"%s\"); Swift II %.4f blows, %.4f s: the game's own" % [
			int(p), s["rate"], _said(s), v["cooldown"], _said(v), vm["mana"], vm["cooldown"], _said(vm), s2["rate"], v2["cooldown"]])
		today[p] = [1.0 / float(s["rate"]), _said(s), float(v["cooldown"]), _said(v)]
	# --- ON: one number ---
	Words.ACTION_SPEED = true
	for p in POINTS:
		var s0: Dictionary = _res("strike", [null], p)
		var v0: Dictionary = _res("volley", [null], p)
		var m0: Dictionary = _res("volley", [null], p, "mana")
		var s: Dictionary = _res("strike", ["swift"], p)
		var v: Dictionary = _res("volley", ["swift"], p)
		var vm: Dictionary = _res("volley", ["swift"], p, "mana")
		Words.ACTION_SPEED = false
		var s_was: Dictionary = _res("strike", ["swift"], p)
		Words.ACTION_SPEED = true
		var swing: float = float(s0["rate"]) / float(s["rate"])
		var wait: float = float(v["cooldown"]) / float(v0["cooldown"])
		var cost: float = float(vm["mana_exact"]) / float(m0["mana_exact"])
		_line(_same(swing, wait) and (p > 0.0 or _same(wait, 0.8)) and s["rate"] == s_was["rate"],
			"ON, %d points: the time between Strikes x%.6f, Volley's wait x%.6f: the same%s; Strike as fast as with the switch off (%.4f blows a second)" % [int(p), swing, wait, ", 0.8" if p == 0.0 else "", s["rate"]])
		_line(_same(cost, wait) and vm["cooldown"] == m0["cooldown"],
			"ON, %d points, by mana: Volley's mana x%.6f (%d, from %d), the same share; its moment between uses %.1f s as it was" % [int(p), cost, vm["mana"], m0["mana"], vm["cooldown"]])
		var num := Words._pct(Words.action_share(1.0 / wait))
		_line(_said(s) == _said(v) and _said(s) == "Swift: +%s action speed." % num and _said(vm) == "Swift: +%s action speed: costs %s less mana." % [num, num],
			"ON, %d points, the page's lines: Strike \"%s\", Volley \"%s\", by mana \"%s\"" % [int(p), _said(s), _said(v), _said(vm)])
		new[p] = [1.0 / float(s["rate"]), _said(s), float(v["cooldown"]), _said(v)]
		# (Swift II: a further 1.15 of the same, on all three)
		var s2: Dictionary = _res("strike", ["swift2"], p)
		var v2: Dictionary = _res("volley", ["swift2"], p)
		var m2: Dictionary = _res("volley", ["swift2"], p, "mana")
		var sw2: float = float(s0["rate"]) / float(s2["rate"])
		var w2: float = float(v2["cooldown"]) / float(v0["cooldown"])
		var c2: float = float(m2["mana_exact"]) / float(m0["mana_exact"])
		var num2 := Words._pct(Words.action_share(1.0 / w2))
		_line(_same(sw2, w2) and _same(c2, w2) and _same(w2, wait / Melds52.SWIFT2_FAST) and m2["cooldown"] == m0["cooldown"] and _said(s2) == _said(v2) and _said(s2) == "Swift II: +%s action speed." % num2,
			"ON, %d points, Swift II: swings x%.6f, the wait x%.6f, the mana x%.6f: Swift's over 1.15 (%.6f); \"%s\" on both" % [int(p), sw2, w2, c2, wait / Melds52.SWIFT2_FAST, _said(s2)])
		# (Onrush: Swift and Power melded, Swift's whole)
		var so: Dictionary = _res("strike", ["onrush"], p)
		var vo: Dictionary = _res("volley", ["onrush"], p)
		var mo: Dictionary = _res("volley", ["onrush"], p, "mana")
		var swo: float = float(s0["rate"]) / float(so["rate"])
		var wo: float = float(vo["cooldown"]) / float(v0["cooldown"])
		var co: float = float(mo["mana_exact"]) / float(m0["mana_exact"])
		_line(_same(swo, wo) and _same(co, wo) and _same(wo, wait) and _said(so) == _said(vo) and _said(so) == _said(s),
			"ON, %d points, Onrush: swings x%.6f, the wait x%.6f, the mana x%.6f: Swift's own; \"%s\" on both" % [int(p), swo, wo, co, _said(so)])
	# (every meld made with Swift, each attribute at so many points: the same share on a wait as on swings)
	var melds: Array = []
	var off: Array = []
	var of: Dictionary = Words.data()["melds"]["of"]
	for w in of:
		if not (of[w] as Array).has("swift"):
			continue
		melds.append(w)
		for p in POINTS:
			var s0: Dictionary = _res("strike", [null], p, "cooldown", true)
			var v0: Dictionary = _res("volley", [null], p, "cooldown", true)
			var m0: Dictionary = _res("volley", [null], p, "mana", true)
			var s: Dictionary = _res("strike", [w], p, "cooldown", true)
			var v: Dictionary = _res("volley", [w], p, "cooldown", true)
			var vm: Dictionary = _res("volley", [w], p, "mana", true)
			var swing: float = float(s0["rate"]) / float(s["rate"])
			var wait: float = float(v["cooldown"]) / float(v0["cooldown"])
			var cost: float = float(vm["mana_exact"]) / float(m0["mana_exact"])
			if not (_same(swing, wait) and _same(cost, wait) and _said(s) == _said(v)):
				off.append("%s at %d (x%.4f, x%.4f, x%.4f)" % [w, int(p), swing, wait, cost])
	_line(off.is_empty() and melds.size() >= 25, "ON, the %d melds made with Swift, at 0, 50 and 100 points of their attribute: swings, the wait and the mana the same share, one line on both%s" % [melds.size(), "" if off.is_empty() else "; NOT: " + ", ".join(off)])
	# (what flies: 30% faster as it was, and said)
	var shot: Dictionary = _res("shot", ["swift"], 0.0)
	var shot0: Dictionary = _res("shot", [null], 0.0)
	var axe: Dictionary = Words.resolve("axethrow", ["swift"], [null], _d(0.0), "warrior", "mana")
	_line(_same(float(shot["proj_speed"]) / float(shot0["proj_speed"]), 1.3) and _said(shot) == "Swift: +20% action speed; its arrow flies 30% faster." and _said(axe) == "Swift: +20% action speed: costs 20% less mana; its axe flies 30% faster.",
		"ON, what flies: Shot's arrow x%.2f, \"%s\"; the Axe Throw by mana \"%s\"" % [float(shot["proj_speed"]) / float(shot0["proj_speed"]), _said(shot), _said(axe)])
	# --- the table for him ---
	print("ACTIONSPEED TABLE (a weapon of one blow a second, no gear; Volley's own wait 5 s). Dexterity | Strike today | Strike new | Volley today | Volley new")
	for p in POINTS:
		print("ACTIONSPEED TABLE %3d | %.3f s, \"%s\" | %.3f s, \"%s\" | %.3f s, \"%s\" | %.3f s, \"%s\"" % [int(p), today[p][0], today[p][1], new[p][0], new[p][1], today[p][2], today[p][3], new[p][2], new[p][3]])
	# --- the pictures: the Ranger's page, the switch on ---
	if dir != "":
		await _pictures(M, h, dir)
	Words.ACTION_SPEED = was
	h.loadout.refresh()
	print("ACTIONSPEED: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


func _pictures(M, h, dir: String) -> void:
	M.set_class("ranger", true)
	M._kit_look()
	M.loot.level = 20
	M.loot.points = 0
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.unhurt = true
	await M._wait(1.0)
	var L = h.loadout
	L.set_level(20, true)
	for k in 3:
		for s in ["front", "behind"]:
			for j in L.slots(k, s).size():
				L.take(k, s, j)
	var why: String = L.put(0, "front", "swift") + L.put(1, "front", "swift")
	L.refresh()
	M._inv.toggle()
	await M._wait(0.4)
	M._inv._page = "attacks"
	var got: Array = []
	for shot in [[0, "cooldown", "01_shot_no_cooldown"], [1, "cooldown", "02_volley_cooldown"], [1, "mana", "03_volley_by_mana"]]:
		L.limit = shot[1]
		L.refresh()
		M._inv._focus = shot[0]
		M._inv.queue_redraw()
		await M._wait(0.4)
		await M._snap("%s/%s.png" % [dir, shot[2]])
		got.append("%s: \"%s\"" % [L.r(shot[0])["name"], _said(L.r(shot[0]))])
	L.limit = "cooldown"
	L.refresh()
	var a: String = _said(L.r(0)).split(" action speed")[0]
	var b: String = _said(L.r(1)).split(" action speed")[0]
	_line(why == "" and a == b and a.begins_with("Swift: +"), "in the game, the Ranger (Dexterity %d), Swift in front of his Shot and his Volley, the page of each: %s" % [int(L._d["dex"]), "; ".join(got)])
	M._inv.toggle()


## Every move with Swift, Swift II and each meld made with Swift in front, the switch off, at 0, 50 and 100 points of every
## attribute, by cooldown and by mana: every number and line, written out.
func _dump(path: String) -> void:
	Words.ACTION_SPEED = false
	var fronts: Array = [["swift"], ["swift2"], ["swift", "heavy"]]
	var of: Dictionary = Words.data()["melds"]["of"]
	for w in of:
		if (of[w] as Array).has("swift"):
			fronts.append([w])
	var out: Array = []
	for id in Words.data()["skills"]:
		for f in fronts:
			for p in POINTS:
				for limit in ["cooldown", "mana"]:
					var d := _d(p, true)
					d["cdr"] = 0.1
					var r: Dictionary = Words.resolve(id, f, [null], d, "dex", limit)
					r.erase("mana_exact")
					out.append("%s %s %d %s %s" % [id, str(f), int(p), limit, JSON.stringify(r, "", true, true)])
	var file := FileAccess.open(path, FileAccess.WRITE)
	file.store_string("\n".join(out) + "\n")
	file.close()
	print("ACTIONSPEED DUMP: %d moves with their words, the switch off, to %s" % [out.size(), path])
