## THE GLADIATOR'S TWO WAYS, one against the other (`--only=gladtwo --heroes6=1 --cls=gladiator --shots=<dir>`): the harm a second he does with sword and shield and with two swords, by the
## same hand: it strikes as often as it can, spends his favour when it is full, holds the big move to its last step whenever it is ready. At one, five, ten and one big one (a boss to the
## rules), who stand and have life without end; `--rounds=` of big moves each (3), whole ones. In shares of his attack damage a second: TWO WAYS <way> <scene> ...
extends "res://scripts/check_heroes6.gd"

const SCENES := {"one": [[1.6, 0.0]], "five": [[1.5, 0.0], [1.7, 0.9], [1.7, -0.9], [2.2, 0.45], [2.2, -0.45]],
	"ten": [[1.5, 0.0], [1.7, 0.9], [1.7, -0.9], [2.2, 0.45], [2.2, -0.45], [2.6, 1.7], [2.6, -1.7], [3.3, 0.0], [3.3, 0.9], [3.3, -0.9]], "boss": [[2.0, 0.0]]}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	if M._touch != null:
		M._touch.set_process(false)
	await _at("gladiator", 6)
	K = h.kit
	var rounds := int(M._arg("rounds")) if M._arg("rounds") != "" else 3
	var all := {}
	for w in [["shield", "Sword and Shield"], ["two", "Twin Swords"]]:
		if M._arg("way") != "" and M._arg("way") != w[0]:
			continue
		_arm(w[1])
		for s in (SCENES.keys() if M._arg("scene") == "" else [M._arg("scene")]):
			await _fresh()
			var them: Array = []
			var stood: Array = []
			for q in SCENES[s]:
				var m = _foe(Vector2(q[0], q[1]))
				them.append(m)
				# (one size, whatever kind the floor lends: how many a cut meets hangs on it)
				m.r = 0.4
				m.world = home + Vector2(q[0], q[1])
				stood.append(m.world)
				if s == "boss":
					m.boss = true
					m.r = 0.9
			var t := 0.0
			var by := [0.0, 0.0, 0.0]
			var had := 0.0
			var f0: int = K.finishes.size()
			var b0: int = K.bigs
			K.hold_for = 2.45
			h.unhurt = true
			# (whole rounds: from one big move to the next, `--rounds=` of them, so that no blow is cut off at the end)
			while t < 90.0:
				var busy: bool = h.big != null and h.big.active()
				if K.bigs - b0 >= rounds and not busy and K.charges[2] > 0 and K.attack.is_empty() and K.discs.is_empty():
					break
				h.touch_aim = {0: them[0].world, 1: them[0].world}
				h.auto_attack = not busy
				h.auto_whirl = not busy and K.is_full() and K.attack.is_empty()
				if not busy and K.charges[2] > 0 and K.attack.is_empty():
					h.auto_lunge = them[0].world
				await M.get_tree().process_frame
				var dt: float = M.get_process_delta_time()
				t += dt
				if not busy:
					h.world = home
				# (they stand where they stood: neither thrown nor pushed out of reach)
				for i in them.size():
					them[i].world = stood[i]
				var now := 0.0
				for m in them:
					now += _hit(m)
				by[2 if busy or not K.discs.is_empty() else (1 if not K.attack.is_empty() and int(K.attack["skill"]) == 1 else 0)] += (now - had) / _one(0)
				had = now
			h.auto_attack = false
			h.auto_whirl = false
			var sum := 0.0
			for m in them:
				sum += _hit(m) / _one(0)
			all[w[0] + s] = sum / t
			print("TWO WAYS %s %s: %.2f a second over %.1f s (taps %.2f, finishes %.2f, big %.2f; %d finishes, %d big)" % [w[0], s, sum / t, t, by[0] / t, by[1] / t, by[2] / t, K.finishes.size() - f0, K.bigs - b0])
			await _go(1.0)
	for s in SCENES if all.size() == 8 else {}:
		print("TWO WAYS %s: two swords %.0f%% of sword and shield" % [s, all["two" + s] / all["shield" + s] * 100.0])
