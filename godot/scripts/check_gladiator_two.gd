## THE GLADIATOR'S TWO WAYS, one against the other (`--only=gladtwo --heroes6=1 --cls=gladiator --shots=<dir>`): the harm a second he does with sword and shield and with two swords, by the
## same hand: it strikes as often as it can, spends his favour when it is full, holds the big move to its last step whenever it is ready. At one, five, ten and one big one (a boss to the
## rules), who stand and have life without end; `--secs=` seconds each. In shares of his attack damage a second: TWO WAYS <way> <scene> ...
extends "res://scripts/check_heroes6.gd"

const SCENES := {"one": [[1.6, 0.0]], "five": [[1.5, 0.0], [1.7, 0.9], [1.7, -0.9], [2.5, 0.4], [2.5, -0.5]],
	"ten": [[1.5, 0.0], [1.7, 0.9], [1.7, -0.9], [2.5, 0.4], [2.5, -0.5], [2.4, 1.4], [2.4, -1.4], [3.3, 0.0], [3.3, 0.9], [3.3, -0.9]], "boss": [[2.0, 0.0]]}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	if M._touch != null:
		M._touch.set_process(false)
	await _at("gladiator", 6)
	K = h.kit
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 32.0
	var all := {}
	for w in [["shield", "Sword and Shield"], ["two", "Twin Swords"]]:
		_arm(w[1])
		for s in SCENES:
			await _fresh()
			var them: Array = []
			for q in SCENES[s]:
				var m = _foe(Vector2(q[0], q[1]))
				them.append(m)
				if s == "boss":
					m.boss = true
					m.r = 0.9
			var t := 0.0
			var by := [0, 0, 0]
			K.hold_for = 2.45
			h.unhurt = true
			while t < secs:
				var busy: bool = h.big != null and h.big.active()
				h.touch_aim = {0: them[0].world, 1: them[0].world}
				h.auto_attack = not busy
				h.auto_whirl = not busy and K.is_full() and K.attack.is_empty()
				if not busy and K.charges[2] > 0 and K.attack.is_empty():
					h.auto_lunge = them[0].world
					by[2] += 1
				await M.get_tree().process_frame
				var dt: float = M.get_process_delta_time()
				t += dt
				if not busy:
					h.world = home
			h.auto_attack = false
			h.auto_whirl = false
			var sum := 0.0
			for m in them:
				sum += _hit(m) / _one(0)
			all[w[0] + s] = sum / t
			print("TWO WAYS %s %s: %.2f a second (%d finishes, %d big)" % [w[0], s, sum / t, K.finishes.size(), by[2]])
			await _go(1.0)
	for s in SCENES:
		print("TWO WAYS %s: two swords %.0f%% of sword and shield" % [s, all["two" + s] / all["shield" + s] * 100.0])
