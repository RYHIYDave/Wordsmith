## WHAT THE SECOND GROUNDS OF SCALD AND WILDFIRE COST (`--only=groundscost --cls=mage --floor=floor9 --trial=9 --shots=<dir> --fixed-fps 30`): the Mage with Scald behind her WAVE and Wildfire behind her
## ORB among forty awake enemies, ten seconds of blows each time: the milliseconds of script a frame (every _process and _draw), in the middle, at 95 of 100 and at the worst, the patches on the floor and the
## draw calls; first without the second grounds (`with` taken out: as the ninth update had it), then with, three times over. A line each, GROUNDSCOST.
extends "res://scripts/check_horde_cost.gd"


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.set_class("mage", true)
	M._kit_look()
	RenderingServer.frame_pre_draw.connect(_drawn)
	M._build(M._arg("floor") if M._arg("floor") != "" else "floor9", "start")
	M._arrived()
	await M._wait(1.0)
	var mgr = M._monsters
	if mgr.horde != null:
		for c in mgr.horde.crowds:
			c["state"] = "done"
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	var foes: Array = []
	var tries := 0
	while foes.size() < 40 and tries < 20000:
		tries += 1
		var p: Vector2 = h.world + Vector2.from_angle(randf() * TAU) * randf_range(1.0, 5.0)
		if mgr.clear(p.x, p.y, 0.3) and mgr.sees(h.world, p):
			var m = mgr.call_up("dagger", p, -1, h.world - p)
			if m != null:
				m.max_life = 1e8
				m.life = 1e8
				foes.append(m)
	print("GROUNDSCOST %d awake, tries %d" % [foes.size(), tries])
	M._w_put(h, 0, "behind", ["scald"])
	print("GROUNDSCOST wildfire on the orb: '%s'" % h.loadout.put(1, "behind", "wildfire"))
	var home: Vector2 = h.world
	for go in [["warm", false], ["warm", true], ["before", false], ["after", true], ["before", false], ["after", true], ["before", false], ["after", true]]:
		# (nobody still burning from the time before)
		for q in foes:
			q.burn_t = 0.0
		h.wakes.list.clear()
		h.loadout.refresh()
		for i in 2:
			var z: Dictionary = h.loadout.r(i)["zone"]
			if not go[1]:
				z.erase("with")
			elif not z.has("with"):
				print("GROUNDSCOST WRONG: no second ground on move %d" % i)
		var all: Array = []
		var draws: Array = []
		var most := 0
		var frames := 300 if go[0] != "warm" else 150
		var next := 0
		for f in frames:
			await M.get_tree().process_frame
			_t0 = Time.get_ticks_usec()
			h.life = h.max_life
			h.world = home
			if f == next:
				next += 18
				h.kit._use_basic(foes[f % foes.size()].world)
			if f % 150 == 0:
				h.kit._deliver(1, h.world, foes[(f / 150) % foes.size()].world, 1.0, true)
			await RenderingServer.frame_post_draw
			all.append((_t1 - _t0) / 1000.0)
			draws.append(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
			most = maxi(most, h.wakes.list.size())
			if go[0] == "after" and f == 300 and dir != "":
				M.get_viewport().get_texture().get_image().save_png("%s/grounds.png" % dir)
		if go[0] == "warm":
			continue
		var s: Array = all.duplicate()
		s.sort()
		print("GROUNDSCOST %-6s %d awake | scripts %6.2f ms in the middle, %6.2f at 95 of 100, %6.2f at the worst | patches at most %d | draw calls %d" % [go[0], foes.size(), mid(all), s[int(s.size() * 0.95)], s[-1], most, int(mid(draws))])
	print("GROUNDSCOST DONE")
