## THE LAST HALL, LOOKED AT AND CHECKED (`--only=lasthall [--lastanew=1] --shots=<dir>`; last_hall.gd): the hall by day with the boss asleep across the floor, the hall as the fight
## begins, each word's answer at its height, two at once, the way up after; from the middle and from the floor's four ends nothing bare in the picture; what it holds, what it draws.
## With the switch off: today's hall from the same places. `--part=`: only that (words, ends, rules).
extends RefCounted

var M
var h
var wrong := 0
var n := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("LASTHALL %s %s" % ["ok   " if ok else "WRONG", what])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var part: String = M._arg("part")
	await M._wait(0.5)
	M.open_endless(20)
	M.final_open = true
	M.go_final()
	await M._wait(0.4)
	var b = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "wsboss":
			b = m
	var L = M.prison_anew
	var on: bool = load("res://scripts/last_hall.gd").LAST_ANEW
	_line(b != null and (L != null) == on, "at the bottom of the shaft; the new hall is %s" % ["laid" if L != null else "not there"])
	# (he sleeps on: the hall is looked at)
	M.arena.set_process(false)
	await M._wait(4.6 if part in ["", "day", "ends"] else 2.6)
	M.loot.msgs.clear()
	if part in ["", "day"]:
		await M._snap(dir + "/day.png")
	if part in ["", "ends"]:
		for q in [["back", Vector2(-5.2, -5.2)], ["left", Vector2(-5.2, 5.2)], ["right", Vector2(5.2, -5.2)], ["front", Vector2(5.2, 5.2)]]:
			h.world = Vector2(12, 12) + q[1]
			await M._wait(0.9)
			await M._snap(dir + "/%s.png" % q[0])
	if L == null:
		h.world = Vector2(12.6, 11.4)
		await M._wait(0.9)
		await M._snap(dir + "/fight.png")
		return
	if part in ["", "words", "wind"] and part != "x":
		# (awake and held where he stands: the light goes)
		h.world = Vector2(12.9, 11.6)
		b.state = "chase"
		b.set_process(false)
		b.set_physics_process(false)
		await M._wait(1.6)
		_line(L.day < 0.01, "the day is cut off as his fight begins (%.2f)" % L.day)
		await M._snap(dir + "/fight.png")
		for q in [["flame", 1.4], ["frost", 2.0], ["lightning", 0.2], ["lightning", 0.42], ["poison", 1.9], ["power", 0.8], ["power", 1.5]]:
			L.answer(q[0], 1.0, b.world)
			await M._wait(q[1])
			await M._snap(dir + "/%s_%d.png" % [q[0], int(float(q[1]) * 100.0)])
			var from := Time.get_ticks_msec()
			while not L.said.is_empty() and Time.get_ticks_msec() - from < 60000:
				await M._wait(0.1)
			_line(L.said.is_empty(), "%s: gone again" % q[0])
		L.answer("fire", 1.0, b.world)
		L.answer("frost", 1.0, b.world)
		await M._wait(1.5)
		_line(L._level("flame") > 0.5 and L._level("frost") > 0.5, "two words at once are both seen (%.2f, %.2f)" % [L._level("flame"), L._level("frost")])
		await M._snap(dir + "/two.png")
	print("LASTHALL %s; draw calls %d" % [L.held(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)])
	print("LASTHALL: %d checks, %d wrong" % [n, wrong])
