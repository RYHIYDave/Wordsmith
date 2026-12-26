## WIND, FOG AND DARK PAINTED (wind_anew.gd), LOOKED AT IN THE RUNNING GAME (`--only=windanew --newfights=queen --shots=<dir> --phone=1266x585 --touch=1`), as it was with `--windanew=0`:
##   `--what=eclipse`  her Eclipse once, whole, the same every time: she in the middle of her eyrie, the hero going round her, pictures at SECS of its own clock (`--secs=0.6,1.4`: others).
##                     `m_...`: the same moment with her taken out, for the count (tools/wind_count.py)
extends "res://scripts/check_queen_anew.gd"

const SECS := [0.5, 1.0, 1.4, 1.62, 1.72, 1.8, 1.88, 2.4, 3.4, 4.6, 5.8, 7.4, 9.4, 9.62, 9.75, 9.88, 10.0, 10.12, 10.4, 10.8]


func run(main, hero, d: String) -> void:
	if main._arg("what") in ["", "eclipse"]:
		await super(main, hero, d)


## (Only what is pictured is drawn: the clocks go on without it. It needs --fixed-fps, and goes the day a picture here hangs on the graphics card's own particles. `--every=1`: all of it.)
func _drawn(on: bool) -> void:
	RenderingServer.render_loop_enabled = on or M._arg("every") == "1"


func _poses() -> void:
	_drawn(false)
	await _still()
	var home: Vector2 = boss.world
	var off := Vector2(3.2, 1.0)
	_put(home)
	h.world = home + off
	h._place()
	await _calm_for(1.2)
	seed(11)
	boss.h2.start_act(boss, boss.h2.acts(), 4, h)
	var want: Array = SECS if M._arg("secs") == "" else Array(M._arg("secs").split(",")).map(func(s): return float(s))
	var p = null
	var t := 0.0
	var i := 0
	# (`--time=1`: how long each picture of the dark takes, drawn by the machine's own processor, all of them drawn; nothing else may run beside it)
	var timed: bool = M._arg("time") == "1"
	var took: Array = []
	var was := 0
	while i < want.size() and t < 14.0:
		await M.get_tree().process_frame
		if timed:
			_drawn(t > 2.3)
			var now := Time.get_ticks_usec()
			if t > 2.6 and t < 5.6:
				took.append((now - was) / 1000.0)
			was = now
		for k in boss.h2.cds.size():
			boss.h2.cds[k] = 99.0
		boss._cd = 99.0
		h.life = h.max_life
		if p == null:
			p = QN.eclipse_now(M._monsters.perils)
			if p == null:
				continue
			p["b"] = 7
		t += M.get_process_delta_time()
		# (he keeps moving, round her; and she turns after him)
		var a := 0.3 - t * 0.34
		var to: Vector2 = home + Vector2(cos(a), sin(a)) * (3.4 + 0.5 * sin(t * 1.3))
		_go(to - h.world if to.distance_to(h.world) > 0.12 else Vector2.ZERO)
		if not timed:
			_drawn(t >= float(want[i]) - 0.18)
		if t >= float(want[i]) - 0.001:
			await _snap("ecl_%05.2f" % want[i])
			if M._arg("masks") == "1":
				M.get_tree().paused = true
				boss.visible = false
				await _snap("m_ecl_%05.2f" % want[i])
				boss.visible = true
				M.get_tree().paused = false
			i += 1
	if timed:
		took.sort()
		print("WINDANEW TIME %d pictures of the dark, the middle one %.1f ms, a tenth of them over %.1f" % [took.size(), took[took.size() / 2], took[took.size() * 9 / 10]])
	print("WINDANEW ECLIPSE %d pictures of %d" % [i, want.size()])
