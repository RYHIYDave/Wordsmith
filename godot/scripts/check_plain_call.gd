## A BOSS'S CALL THAT MADE NOTHING: THE PROOF (monsters.gd call_up, fresh_plain). The Glass Queen's reflections (floor 18), the
## Physician's patients (floor 14) and the Crier's hushed (floor 12) are each made as a copy of a plain one of that kind on the floor;
## on a visit where every one of the kind rolled words or a rank there was none to copy, and the call made nothing. Floor 12's file
## lays no plain Hushed at all, but no one calls them there: the Crier is fought on floor 11, whose file lays 34. `--only=plaincall --shots=<dir> --phone=1266x585`.
##   For each: the floor come into; whether a plain one was laid; the call made with none to copy (the floor's own plain one, where
##   there is one, put aside for the try): something made, no words, no rank, and its life, blows and pace those of the floor's own
##   plain one (where there is one) within a point of life.
## One line a kind, PLAINCALL <kind> ...: OK or WRONG; the last line PLAINCALL DONE: n, m WRONG.
extends RefCounted

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life


func run(main, hero, _out: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.level = 40
	M.loot.derive()
	var n := 0
	var wrong := 0
	# (floor 11: the Crier's own, his call there; floor 12: the Rat King's, whose file lays no plain Hushed and where no one calls them)
	for c in [["hushed", 11], ["hushed", 12], ["patient", 14], ["reflection", 18]]:
		var kind: String = c[0]
		var fl: int = c[1]
		M.way_depth = fl
		await M.go_to("floor%d" % fl, "down")
		var t := 0.0
		while M._going and t < 10.0:
			await _run(0.1)
			t += 0.1
		await _run(0.5)
		var Ms = M._monsters
		var had: bool = Ms._plain.has(kind)
		var real: Dictionary = (Ms._plain[kind] as Dictionary).duplicate(true) if had else {}
		# (a visit where every one of the kind rolled words or a rank: none to copy)
		Ms._plain.erase(kind)
		var at: Vector2 = M._spot_near(h.world, 4.0, h.world)
		var o = Ms.call_up(kind, at, -1, h.world - at)
		var made: bool = o != null
		# (CRIER_CALLS off: where the file lays no plain one of the kind, nothing, as on main; the rare case mended whatever the switch)
		var in_file: bool = Ms.file_plain == null or (Ms.file_plain as Dictionary).has(kind)
		var want: bool = in_file or Ms.CRIER_CALLS
		var ok := made == want
		var line := "the file lays a plain one %s; made %s, wanted %s" % [in_file, made, want]
		if made:
			var plain: bool = (o.words as Array).is_empty() and not o.elite and not o.champion and not o.boss
			ok = ok and plain
			line += ", plain %s (life %.0f, blows %.2f-%.2f, pace %.2f)" % [plain, o.max_life, o.dmg_min, o.dmg_max, o.speed]
			if had:
				var same: bool = absf(float(o.max_life) - float(real["maxLife"])) <= 1.0 and absf(float(o.dmg_min) - float(real["dmgMin"])) < 0.01 \
					and absf(float(o.speed) - float(real["speed"])) < 0.01
				ok = ok and same
				line += "; the floor's own plain one: life %.0f, blows %.2f-%.2f, pace %.2f: the same %s" % [real["maxLife"], real["dmgMin"], real["dmgMax"], real["speed"], same]
		n += 1
		if not ok:
			wrong += 1
		print("PLAINCALL %s (floor %d, a plain one laid: %s): %s: %s" % [kind, fl, had, line, "OK" if ok else "WRONG"])
	print("PLAINCALL DONE (CRIER_CALLS %s): %d, %d WRONG" % ["on" if M._monsters.CRIER_CALLS else "off", n, wrong])
