## THE GLADIATOR, TODAY AND DRAWN ANEW (`--only=gladfilm --first=1 --shots=<dir>`, with --write-movie; tools/first/gladiator_film.sh makes it of two runs, `--heroesfirst=0` and `=1`): the same hand, the
## same crowd, the same place. He runs in, goes through them with nothing but his plain blows, skeletons from three sides and a large one among them, and stands two seconds when it is done.
## FILM <second> <what> is told on the log; `--every=<n>`: pictures as well; `--stills=1`: a picture of each picture of the third blow, from the landing on.
extends "res://scripts/film_gladiator_two.gd"

## [kind, how far, how far round from the way they come (degrees), how near he comes at last, how many plain blows he stands]
const CROWD := [["skeleton", 4.6, -6.0, 1.3, 1.0], ["skeleton", 5.4, 16.0, 1.4, 1.0], ["skeleton", 5.9, -26.0, 1.4, 1.6], ["skeleton", 6.8, 4.0, 1.45, 1.6], ["skeleton", 7.4, 30.0, 1.45, 1.6],
	["skeleton", 7.9, -18.0, 1.5, 1.6], ["skeleton", 8.8, 12.0, 1.5, 1.6]]
const LATE := [["skeleton", 7.0, -34.0, 1.4, 1.6], ["skeleton", 7.6, 26.0, 1.4, 1.6], ["skeleton", 8.2, 0.0, 1.5, 1.6]]


func _comes(how: Array, pace: float) -> void:
	_pace = pace
	for q in how:
		var n := foes_.size()
		_kinds = [q[0]]
		_call(h.world + side.rotated(deg_to_rad(float(q[2]))) * float(q[1]), pace)
		if foes_.size() > n:
			var m = foes_[-1]
			_ends[m] = float(q[3])
			m.max_life = maxf(1.0, _one() * float(q[4]))
			m.life = m.max_life


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_all_off()
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	who = "gladiator"
	await ready("gladiator", [])
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(3.0)
	M.get_tree().process_frame.connect(_still)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	M.get_tree().process_frame.connect(_keep_apart)
	Arms._as(M.loot.gear["mainhand"], "Sword and Shield")
	M.loot.derive()
	h.dress(M.loot.gear["mainhand"])
	h.talents = []
	h.talents_changed()
	h.arm()
	M._touch.set_process(false)
	h.unhurt = true
	h.kit.favour = 0.0
	seed(77)
	# (he comes in running, from behind the place)
	h.world = room - side * 3.4
	h._place()
	h._turn(side)
	h.lean = Vector2.ZERO
	one_by_one = false
	_comes(CROWD, 2.0)
	var big := "brute" if M._arg("big") == "" else M._arg("big")
	_comes([[big, 7.0, -10.0, 1.7, 7.0]], 1.5)
	await M._wait(0.15)
	var f0 := Engine.get_process_frames()
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	h.sfx.told = []
	black.visible = false
	told.call("begins")
	var to := Vector2(side.x - side.y, (side.x + side.y) * 0.5).normalized()
	await _play(0.85, func(_t: float) -> void: h.auto_dir = to)
	h.auto_dir = Vector2.ZERO
	told.call("strikes")
	await _strikes(float(M._arg("secs")) if M._arg("secs") != "" else 5.6, 1.6, func() -> void: _comes(LATE, 2.4))
	told.call("rests")
	await _play(2.1)
	told.call("ends")
	print("FIRST ", h.first != null, "  answers ", h.first.answers.seen if h.first != null and h.first.answers != null else {}, "  stylish ", h.kit.stylish)
	black.visible = true
	M.get_tree().process_frame.disconnect(_keep_apart)
	M.get_tree().process_frame.disconnect(_still)
