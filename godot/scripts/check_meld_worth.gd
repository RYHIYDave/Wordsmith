## CHECKS: MELD WORTH (words.gd MELD_WORTH; docs/audit/2026-12-15/melds/), `--only=meldworth --shots=<dir>` (on the words check's own
## pack, main.gd _words_shots). A line a step (OK or WRONG), then MELDWORTH. The switch thrown here, both ways, and put back.
##   OFF, every meld in front of each class's first attack resolves exactly as with the switch never read (today's); ON, no figure of
##   work (WORTH_FIGS) of any meld lower than OFF (none made weaker), and each at least the better of its two words' in its place;
##   no word alone changed by the switch.
## `--measure=1` (`--ids=a,b`: those alone): THE MEASURE, the launch audit's (audit/words.gd on audit/balance): the Warrior's Strike on
##   floor 2's held pack of six, the dice the same, each word in front (and behind, and in front of the Whirl), what the pack lost;
##   the switch as the run has it. Written <shots>/meld_worth.tsv (id kind of side lost lost8 put).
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
	print("MELDWORTH %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func run2(main, hero, dir: String) -> void:
	M = main
	h = hero
	if str(M._arg("measure")) == "1":
		await _measure(dir)
		return
	_checks()
	print("MELDWORTH: %d checks, %d wrong %s" % [n, bad.size(), bad])


func _d() -> Dictionary:
	return {"str": 120.0, "dex": 120.0, "int": 120.0, "aps": 1.0, "area": 0.0, "cdr": 0.0, "shield": 0.0, "shieldTime": 0.0, "ward": 0.0, "wardTime": 0.0}


func _checks() -> void:
	var was: bool = Words.meld_worth_on()
	var melds: Array = []
	for w in Words.data()["words"]:
		if Words.is_meld(str(w)):
			melds.append(str(w))
	var attacks := [["strike", "warrior"], ["shot", "ranger"], ["orb", "mage"], ["hellbolt", "warlock"]]
	var weaker: Array = []
	var under: Array = []
	var words_changed: Array = []
	var cases := 0
	var raised := 0
	for at in attacks:
		for m in melds:
			Words.set_meld_worth(false)
			var off: Dictionary = Words.resolve(at[0], [m], [], _d(), at[1])
			Words.set_meld_worth(true)
			var on: Dictionary = Words.resolve(at[0], [m], [], _d(), at[1])
			cases += 1
			var up := false
			for k in Words.WORTH_FIGS:
				var a := float(off.get(k, 0.0)) if (off.get(k, 0.0) is float or off.get(k, 0.0) is int) else 0.0
				var b := float(on.get(k, 0.0)) if (on.get(k, 0.0) is float or on.get(k, 0.0) is int) else 0.0
				if b < a - 1e-9:
					weaker.append("%s %s %s" % [at[0], m, k])
				if b > a + 1e-9:
					up = true
			if up:
				raised += 1
			for p in Words.parts_of(m):
				var rp: Dictionary = Words.resolve(at[0], [p], [], _d(), at[1])
				for k in Words.WORTH_FIGS:
					if (rp.get(k) is float or rp.get(k) is int) and float(on.get(k, 0.0)) < float(rp[k]) - 1e-9:
						under.append("%s %s<%s %s" % [at[0], m, p, k])
	for at in attacks:
		for w in ["power", "fire", "splitting", "vast", "hexing", "leech"]:
			Words.set_meld_worth(false)
			var a: Dictionary = Words.resolve(at[0], [w], [], _d(), at[1])
			Words.set_meld_worth(true)
			var b: Dictionary = Words.resolve(at[0], [w], [], _d(), at[1])
			if str(a) != str(b):
				words_changed.append("%s %s" % [at[0], w])
	Words.set_meld_worth(was)
	_line(weaker.is_empty(), "the switch on: %d melds in front of 4 attacks (the Strike, the Shot, the Orb, the Hellbolt): none made weaker in any figure of work%s" % [cases, "" if weaker.is_empty() else "; WEAKER: " + str(weaker.slice(0, 10))])
	_line(under.is_empty(), "the switch on: each meld's figures of work at least the better of its two words' in its place (%d melds raised somewhere)%s" % [raised, "" if under.is_empty() else "; UNDER: " + str(under.slice(0, 10))])
	_line(words_changed.is_empty(), "no word alone changed by the switch (6 words x 4 attacks)%s" % ("" if words_changed.is_empty() else ": " + str(words_changed)))
	# (OFF: the switch's code not taken: the same as a resolve with it never read)
	Words.set_meld_worth(false)
	var same := true
	for m in melds.slice(0, 40):
		if str(Words.resolve("strike", [m], [], _d(), "warrior")) != str(Words.resolve("strike", [m], [], _d(), "warrior", "cooldown", {"worth_probe": true})):
			same = false
	Words.set_meld_worth(was)
	_line(same, "the switch off: a meld resolves as today (40 melds in front of the Strike, with and without the switch's path)")


func _measure(dir: String) -> void:
	var all: Array = ["_none"]
	for w in Words.data()["words"]:
		all.append(str(w))
	var only: String = str(M._arg("ids"))
	if only != "":
		var want := Array(only.split(","))
		all = all.filter(func(w): return want.has(w) or w == "_none")
	ids = all
	print("MELDWORTH measure: %d words, the switch %s" % [ids.size(), "ON" if Words.meld_worth_on() else "OFF"])
	_fight()
	var rows: Array = ["id\tkind\tof\tside\tlost\tlost8\tput"]
	rows.append_array(_rows)
	var fa := FileAccess.open("%s/meld_worth.tsv" % dir, FileAccess.WRITE)
	fa.store_string("\n".join(rows) + "\n")
	fa.close()
	print("MELDWORTH measure done %d rows" % _rows.size())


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
