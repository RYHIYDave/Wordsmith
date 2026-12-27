## THE SIX CLASS MELDS WITH AN ELEMENT WORD, BY REAL BLOWS (`--only=meldkind --shots=<dir> --paid=1 --shop=fake --classmelds=1`): each hits with its element, on the Tinkerer and
## the Warrior; and the two of Poison take as much, and poison as hard, as they did while they dealt physical damage. A line each (MELDKIND OK or WRONG).
## With --pics=1 (on a screen) four pictures each of Adder and Floe in front of the quick attack.
extends "res://scripts/check_damage_words.gd"

const SIX := {"adder": "poison", "chokedamp": "poison", "floe": "frost", "rimefog": "frost", "comet": "fire", "cinderhaze": "fire", "thunderstride": "lightning", "thunderhead": "lightning"}


## Twenty hits on one enemy, and the dose the last one left: [kinds, sum, dose a second, the kinds told to the looks].
func _hits(w: String) -> Array:
	_put(0, [w], [])
	var run := _blows({}, 20, 0, true, 80.0, 120.0, true)
	return [_kinds(run), (_kinds(run).values() as Array).reduce(func(a, b): return a + b, 0.0), float(M._w_pack[0].poison_dps), h.loadout.front[0]]


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	if not await _setup():
		print("MELDKIND WRONG: no pack")
		return
	var wrong := 0
	var W: Dictionary = Words.data()["words"]
	for cls in ["tinkerer", "warrior"]:
		main.set_class(cls, true)
		main._kit_look()
		await _wait(0.3)
		_stats0 = h.stats.duplicate(true)
		for w in SIX:
			var now := _hits(w)
			var ok: bool = (now[3] as Array).has(w) and (now[0] as Dictionary).keys() == [SIX[w]]
			var s := "%s, %s: %s" % [cls, w, str(now[0])]
			if SIX[w] == "poison":
				W[w]["element"] = null
				h.loadout.refresh()
				var was := _hits(w)
				W[w]["element"] = "poison"
				h.loadout.refresh()
				ok = ok and absf(now[1] - was[1]) <= 1.0 and absf(now[2] - was[2]) < 0.05 and now[2] > 0.0
				s += ", its poison %.2f a second; before: %s, %.2f" % [now[2], str(was[0]), was[2]]
			wrong += 0 if ok else 1
			print("MELDKIND %s %s" % ["OK" if ok else "WRONG", s])
		if main._arg("pics") == "1":
			for w in ["adder", "floe"]:
				_put(0, [w], [])
				h.unhurt = true
				h._turn((M._w_pack[0].world - h.world).normalized())
				if cls == "tinkerer":
					h.kit._use_basic(M._w_pack[0].world)
				else:
					h._begin_strike()
				for k in 4:
					await _wait(0.12)
					await main._snap("%s/mk_%s_%s_%d.png" % [dir, cls, w, k])
	print("MELDKIND %d wrong" % wrong)
