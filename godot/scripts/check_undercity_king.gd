## FLOOR 12 ANEW, HIS HALL AND THE GIANT IN IT, FILMED (`--only=undercityking --placesanew=12 --bosskind=ratking --bossintros=1 --ratkingintro=1
## --ratkinggiant=1`; tools/undercity_king_film.sh cuts it): in one run the walk past the whispering wall, then on foot into his ground, the whole entrance,
## and his fight against a hand that moves, strikes and gets out of the way (check_ratking_king.gd's own hand, and its run but for the first part).
extends "res://scripts/check_ratking_king.gd"

var _most := 0


func run(main, hero, d: String) -> void:
	M = main
	main.get_tree().process_frame.connect(func() -> void:
		var vp: Viewport = main.get_viewport()
		_most = maxi(_most, vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)))
	h = hero
	dir = d
	kind = "ratking"
	REACT = 0.2
	seed(int(OS.get_environment("WS_RK_SEED")) if OS.has_environment("WS_RK_SEED") else 5)
	B = Intro.new()
	B.M = M
	B.h = h
	B.dir = d
	var tidy := func() -> void:
		# (no lesson, no quests, no line of what has just happened over the film)
		M.loot.taught = true
		if h.talents.size() < 90 and M.loot.talent_level() > 0 and Talents.points(M.loot.talent_level()) > Talents.spent(h.cls, h.talents):
			for tl in Talents.tree(h.cls)["talents"]:
				var id: String = tl["id"]
				if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
					h.talents.append(id)
					break
	M.get_tree().process_frame.connect(tidy)
	var quiet := Quiet.new()
	quiet.loot = M.loot
	quiet.process_priority = 4000
	M.add_child(quiet)
	await B._onto(12)
	# (Power, not Flame: he is to be seen in his own colours)
	h.loadout.front[0] = ["power"]
	h.loadout.front[1] = ["power"]
	M.loot.derive()
	var boss = B._boss("ratking")
	M.trial = 1
	for w in 90:
		await M.get_tree().process_frame
	# (in by his cistern's own way in, on foot from some steps outside it)
	var way := _way(boss)
	print("RKKING walks in from %s, %d tiles" % [way[0], way.size()])
	# (nobody else on the floor: the walk past the whispering wall first)
	for q in range(boss.mgr.list.size() - 1, -1, -1):
		var m = boss.mgr.list[q]
		if is_instance_valid(m) and not m.boss:
			boss.mgr.list.remove_at(q)
			m.queue_free()
	h.world = Vector2(46.5, 60.5)
	h.face = Vector2(1, 0)
	h._place()
	h.unhurt = false
	await B._secs(3.0)
	_most = 0
	print("RKKING FILM FROM %d" % Engine.get_frames_drawn())
	await B._secs(0.5)
	await B._walk(Vector2(56.5, 60.5), 4.0, func() -> bool: return h.world.x > 56.0)
	B._stick(Vector2.ZERO)
	await B._secs(1.6)
	await B._walk(Vector2(66.5, 62.5), 4.0, func() -> bool: return h.world.x > 65.5)
	await B._secs(0.8)
	for q in [Vector2(75.5, 61.5), Vector2(75.5, 54.0), Vector2(71.5, 51.5), Vector2(71.5, 45.5)]:
		await B._walk(q, 4.0, func() -> bool: return h.world.distance_to(q) < 0.6)
	B._stick(Vector2.ZERO)
	await B._secs(0.8)
	print("RKKING CUT %d" % Engine.get_frames_drawn())
	h.world = way[0]
	h.face = (way[1] - way[0]).normalized()
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	await B._secs(1.2)
	print("RKKING ON %d" % Engine.get_frames_drawn())
	await B._secs(0.3)
	for p in way.slice(1):
		if M._doors._met:
			break
		await B._walk(p, 2.0, func() -> bool: return M._doors._met or h.world.distance_to(p) < 0.5)
	print("RKKING his entrance begins at frame %d (%s)" % [Engine.get_frames_drawn(), M._doors._met])
	while boss.cine != null or M._doors.intro_t > 0.0:
		await M.get_tree().process_frame
	_most = 0
	print("RKKING his fight begins at frame %d" % Engine.get_frames_drawn())
	await _fights(boss)
	print("RKKING he falls at frame %d" % Engine.get_frames_drawn())
	B._stick(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	await B._secs(5.9)
	print("RKKING FILM TO %d" % Engine.get_frames_drawn())
	print("RKKING most draw calls in the hall with him %d" % _most)
	print("RKKING done")
	await M.get_tree().process_frame
