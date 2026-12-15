## CHECKS: THE MELDS' THREE FAULTS (his pick, 15 Dec 2026: “Keep rule, mend faults (Recommended)”; words.gd AVALANCHE_REACH,
## VAST_PART; docs/audit/2026-12-15/meld-faults/), `--only=meldfaults --shots=<dir>` (on the words check's own pack, main.gd
## _words_shots). A line a step (OK or WRONG), then MELDFAULTS. The switches thrown here, both ways, and put back.
##   AVALANCHE: the Warrior's Strike with Avalanche in front on the held pack: off, what it struck pushed beyond the swing's reach;
##     on, none beyond it, and the next Strike strikes them; its card says so, on a melee attack only.
##   VAST: in a meld its softer hit at three quarters (Aegis), on the hit and on the card; Vast alone as it is.
##   FLICKER: its blink (mh_pierce.gd _flash): after one Strike he stands past the pack, his back to it: its design.
##   His rule of 22 Nov 2026 as it is (MELD_RANK2 on, MELD_PART 0.75).
## `--measure=1` (`--ids=a,b`): the launch audit's word test, the switches as the run has them: <shots>/meld_faults.tsv.
extends "res://scripts/check_ten_melds_dump.gd"

var _rows: Array = []
var _cur := ""
var _cur_why := ""
var _l8: Array = []
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MELDFAULTS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func run2(main, hero, dir: String) -> void:
	M = main
	h = hero
	if str(M._arg("measure")) == "1":
		await _measure(dir)
		return
	await _checks()
	print("MELDFAULTS: %d checks, %d wrong %s" % [n, bad.size(), bad])


func _d() -> Dictionary:
	return {"str": 120.0, "dex": 120.0, "int": 120.0, "aps": 1.0, "area": 0.0, "cdr": 0.0, "shield": 0.0, "shieldTime": 0.0, "ward": 0.0, "wardTime": 0.0}


func _line_of(r: Dictionary, start: String) -> String:
	for l in r["lines"]:
		if str(l).begins_with(start):
			return str(l)
	return ""


## (the held pack, one Strike with `id` in front: how many of it stand beyond the swing's reach after, and how many the next struck)
func _strike_test(id: String) -> Array:
	M.set_class("warrior", true)
	h.loadout.set_level(20, true)
	var r := _case(0, "front", id)
	var reach: float = float(h.STRIKE["reach"]) * float(r["size"])
	var l0: Array = M._w_lost().duplicate()
	h._land_strike()
	_steps(5)
	var first := 0
	var beyond := 0
	var l1: Array = M._w_lost()
	for k in l1.size():
		if float(l1[k]) > float(l0[k]) + 0.5:
			first += 1
			if P()[k].world.distance_to(h.world) > reach + float(P()[k].r):
				beyond += 1
	var before: Array = M._w_lost().duplicate()
	h._land_strike()
	_steps(5)
	var after: Array = M._w_lost()
	var struck := 0
	for k in after.size():
		if float(after[k]) > float(before[k]) + 0.5:
			struck += 1
	return [beyond, struck, P().size(), first, h.world]


func _checks() -> void:
	var was := [Words.fault_on("avalanche"), Words.fault_on("vast")]
	_line(Words.MELD_RANK2 and is_equal_approx(Words.MELD_PART, 0.75), "his rule of 22 Nov 2026 as it is: MELD_RANK2 %s, MELD_PART %.2f" % [Words.MELD_RANK2, Words.MELD_PART])
	# --- AVALANCHE ---
	Words.set_fault("avalanche", false)
	var off: Array = _strike_test("avalanche")
	Words.set_fault("avalanche", true)
	var on: Array = _strike_test("avalanche")
	_line(off[0] > 0 and off[1] < off[3] and on[0] == 0 and on[1] >= on[3] and on[1] > 0,
		"Avalanche in front of the Strike, the held pack of %d: off, the first Strike struck %d and pushed %d of them beyond its reach, the next struck %d; on, the first struck %d, %d beyond its reach, the next struck %d" % [off[2], off[3], off[0], off[1], on[3], on[0], on[1]])
	var c_on := _line_of(Words.resolve("strike", ["avalanche"], [], _d(), "warrior"), "Avalanche")
	var c_shot := _line_of(Words.resolve("shot", ["avalanche"], [], _d(), "ranger"), "Avalanche")
	Words.set_fault("avalanche", false)
	var c_off := _line_of(Words.resolve("strike", ["avalanche"], [], _d(), "warrior"), "Avalanche")
	_line(c_on.contains("no farther than the swing reaches") and not c_shot.contains("no farther") and not c_off.contains("no farther"),
		"Avalanche's card: on, the Strike's says \"%s\"; the Shot's (not melee) and the switch off as today" % c_on)
	# --- VAST ---
	for v in [false, true]:
		Words.set_fault("vast", v)
		var al: Dictionary = Words.resolve("strike", ["vast"], [], _d(), "warrior")
		var ae: Dictionary = Words.resolve("strike", ["aegis"], [], _d(), "warrior")
		var gu: Dictionary = Words.resolve("strike", ["guarding"], [], _d(), "warrior")
		var k_al: float = float(al["word_k"])
		var k_ae: float = float(ae["word_k"]) / maxf(0.0001, float(gu["word_k"]))
		var l_al := _line_of(al, "Vast")
		var l_ae := _line_of(ae, "Vast")
		var want: float = 1.0 - 0.15 * (0.75 if v else 1.0)
		_line(absf(k_al - 0.85) < 0.0005 and absf(k_ae - want) < 0.0005 and l_al.contains("15% less damage") and l_ae.contains("%s less damage" % ("11%" if v else "15%")),
			"Vast, the switch %s: alone on the hit x%.4f (\"%s\"); in Aegis x%.4f of Guarding's (asked x%.4f), its card \"%s\"" % ["on" if v else "off", k_al, l_al, k_ae, want, l_ae])
	# --- FLICKER ---
	Words.set_fault("avalanche", false)
	Words.set_fault("vast", false)
	var pi: Array = _strike_test("piercing")
	var w0: Vector2 = h.world
	var fl: Array = _strike_test("flicker")
	_line(fl[1] < fl[3] and pi[1] >= pi[3],
		"Flicker in front of the Strike, the held pack: the first Strike struck %d, then he blinked to the end of its line (mh_pierce.gd _flash) and the next struck %d; Piercing alone: the first %d, the next %d: its twist, not a number" % [fl[3], fl[1], pi[3], pi[1]])
	Words.set_fault("avalanche", was[0])
	Words.set_fault("vast", was[1])

func _measure(dir: String) -> void:
	var all: Array = ["_none"]
	for w in Words.data()["words"]:
		all.append(str(w))
	var only: String = str(M._arg("ids"))
	if only != "":
		var want := Array(only.split(","))
		all = all.filter(func(w): return want.has(w) or w == "_none")
	ids = all
	print("MELDFAULTS measure: %d words, the switch %s" % [ids.size(), "avalanche %s, vast %s" % [Words.fault_on("avalanche"), Words.fault_on("vast")]])
	_fight()
	var rows: Array = ["id\tkind\tof\tside\tlost\tlost8\tput"]
	rows.append_array(_rows)
	var fa := FileAccess.open("%s/meld_faults.tsv" % dir, FileAccess.WRITE)
	fa.store_string("\n".join(rows) + "\n")
	fa.close()
	print("MELDFAULTS measure done %d rows" % _rows.size())


func _case(i: int, side: String, id: String) -> Dictionary:
	var why := ""
	if id == "_none":
		M._w_put(h, i, side, [])
	else:
		M._w_put(h, i, side, [id])
		why = "in" if h.loadout.has(i, id) else "REFUSED"
	_fresh()
	seed(20261201)
	Mon.trace = {}
	Mon.tracing = false
	var w: Dictionary = Words.word(id) if id != "_none" else {}
	_cur = "%s\t%s\t%s\t%s" % [id, str(w.get("kind", "")), ",".join(w.get("of", [])) if w.get("of") is Array else "", "whirl" if i == 1 else side]
	_cur_why = why
	return h.loadout.r(i)


## (what the pack lost: the six through the first eight Strikes; then the four left, to the end)
func _say(what: String) -> void:
	if what.ends_with(" hurt strike 2"):
		_l8 = M._w_lost().duplicate()
	elif what.ends_with(" after"):
		var a: Array = M._w_lost()
		var s := float(_l8[0]) + float(_l8[1])
		for k in range(2, a.size()):
			s += float(a[k])
		var s8 := 0.0
		for x in _l8:
			s8 += float(x)
		_rows.append("%s\t%.0f\t%.0f\t%s" % [_cur, s, s8, _cur_why])
