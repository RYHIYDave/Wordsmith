## THE MIST WOLF ON HIS FROZEN LAKE, IN THE RUNNING GAME (act1/wolf_hunt.gd; `--only=wolfseen --newfights=wolf --placesanew=9 --wolfice=1 --place=wolf_lake --shots=<dir> --phone=1266x585
## --touch=1`):
##   `--what=mist`    the mist on his lake, he before it and the hero before him, bare: for the still beside his drawn page
##   `--what=stills`  each of his moves, its sign at half its warning and its blow, and what comes of it (`--pose=a,b`: only these), bare
##   `--what=numbers` whole fights reckoned, nothing drawn (`--cls=a,b --hands=mid,never,far --n=12 --seed=`): WOLFNUM lines, one a fight, and one a hero
##   `--what=film`    one whole run for a film: he walks in, his arrival, the fight with a middling hand, his end (`--frames= --sounds=<file> --cls= --seed= --end=6`)
extends "res://scripts/check_wolf_anew.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	_season()
	M.go_to("wolf_lake", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "mistwolf":
			boss = m
	if boss == null or M.lake == null:
		print("WOLFSEEN WRONG: no wolf, or no lake")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match str(M._arg("what")):
		"mist":
			await _mist_still()


## He awake, his mist and his ice there; the hero of this class before him, unhurt.
func _on_the_ice(cls: String) -> void:
	await _as(cls)
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	M._speech = null
	h.world = M._free_near(M.lake.middle + Vector2(2.4, 1.4))
	h._place()
	boss.wake_up()
	await M._wait(0.4)
	home = boss.h2.ground.home


## Held where he is said to be, his face this way, his picture that one.
func _held(at: Vector2, face: Vector2, list := "", i := 0) -> void:
	var W = boss.h2
	W.ph = "held"
	W.held = {"list": list, "i": i}
	boss.world = home + at
	boss.face = face.normalized()
	boss._place()


## As his drawn page's first picture has it: he comes on slowly through it, low, the hero before him.
func _mist_still() -> void:
	await _on_the_ice("warrior")
	var W = boss.h2
	var G = W.ground
	h.world = home + Vector2(1.9, 0.7)
	h._place()
	var keep := func() -> bool:
		h.look_want = Vector2(-92, -34)
		h.look_zoom_want = 1.0
		h._turn(Vector2(-1, 0))
		G.fresh()
		for q in [[0, Vector2(-2.6, -0.6)], [3, Vector2(2.4, 3.4)], [1, Vector2(-0.4, -4.6)]]:
			G.banks[q[0]].at = home + q[1]
			G.banks[q[0]].v = Vector2.ZERO
		for x in [1.05, 0.0, -1.0]:
			G.part(boss.world + boss.face * x, 0.5, 0.8)
		_held(Vector2(-1.5, 0.35), Vector2(1, 0), "stalkL", int(M._arg("i")) if M._arg("i") != "" else 3)
		return false
	await _till(keep, 2.5)
	RenderingServer.render_loop_enabled = true
	for k in 3:
		keep.call()
		await M.get_tree().process_frame
		_nothing_over()
	await _snap("mist")
	print("WOLFSEEN mist: he %s, the hero %s, the banks %s" % [boss.position, h.position, G.banks.map(func(b): return (b.at - home).snapped(Vector2(0.1, 0.1)))])
