## THE CRESTS THAT READ (monster.gd CREST_FEW, on at 2 by his pick of 14 Dec 2026): a whole touched pack on floor 17 (or 18), the
## hero four tiles from it, his aim locked on the one of it furthest from him; a picture at the screen's size, and how many crests
## are drawn whole, small or at the feet, and whether any name lies under a crest.
##   WS_CRESTS_FLOOR=<n> (17)
##   --only=crests --crestfew=0..3 --shots=<dir> [--phone=2424x1080 --android=1]      prints "CRESTS: ..." and right / wrong.
extends RefCounted

const Monster := preload("res://scripts/monster.gd")

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	# (the switch as this run found it: 2 with no argument, his pick; `--crestfew=0` today's way)
	var found: int = Monster.CREST_FEW
	print("CRESTS: the switch as this run found it: CREST_FEW %d (%s)" % [found, ["today", "near", "pack", "feet"][clampi(found, 0, 3)]])
	M.loot.level = 40
	M.loot.taught = true
	h.walked = 50.0
	var fl := int(OS.get_environment("WS_CRESTS_FLOOR")) if OS.has_environment("WS_CRESTS_FLOOR") else 17
	M.way_depth = maxi(M.way_depth, fl)
	# (the floor laid till a pack of it is touched: the biggest)
	var pack: Array = []
	for i in 4:
		await M.go_to("floor%d" % fl, "down")
		await _run(1.0)
		var by := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.royal != "" and not m.boss:
				if not by.has(m.pack_id):
					by[m.pack_id] = []
				by[m.pack_id].append(m)
		for k in by:
			if (by[k] as Array).size() > pack.size():
				pack = by[k]
		if pack.size() >= 4:
			break
	if pack.is_empty():
		print("CRESTS: no touched pack on floor %d" % fl)
		print("CRESTS: right 0 / wrong 1")
		return
	if M.sight != null:
		M.sight.see_all()
	var mid := Vector2.ZERO
	for m in pack:
		mid += m.world
	mid /= pack.size()
	h.world = M._free_near(mid + Vector2(3.5, 3.5))
	var far = pack[0]
	for m in pack:
		if m.world.distance_to(h.world) > far.world.distance_to(h.world):
			far = m
	if M._touch != null:
		M._touch.lock = far
	# (the floor's name gone; the pack kept asleep as laid meanwhile, so that it is a pack and not a crowd round him)
	var t := 0.0
	while t < 4.0:
		for m in pack:
			if is_instance_valid(m):
				m.state = "sleep"
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	# (WS_CRESTS_FIGHT=1: design 2 steady in a fight of WS_CRESTS_SECS (10 s), the hero in among the pack, awake: how often each pack's
	# crest passed to another, and how often today's way, the nearest each frame, would have; a film of it, every other frame)
	if OS.get_environment("WS_CRESTS_FIGHT") == "1":
		Monster.CREST_FEW = 2
		h.world = M._free_near(mid)
		var secs := float(OS.get_environment("WS_CRESTS_SECS")) if OS.has_environment("WS_CRESTS_SECS") else 10.0
		M._monsters.crest_hops = {}
		M._monsters.crest_hops_near = {}
		M._monsters.crest_was_near = {}
		M._monsters.crest_holder = {}
		var ft := 0.0
		var n := 0
		var fdir := dir.path_join("crest_fight")
		DirAccess.make_dir_recursive_absolute(fdir)
		while ft < secs:
			await M.get_tree().process_frame
			ft += M.get_process_delta_time()
			h.life = h.max_life
			if Engine.get_process_frames() % 2 == 0:
				M.get_viewport().get_texture().get_image().save_png(fdir.path_join("f%04d.png" % n))
				n += 1
		var lines: Array = []
		for pid in M._monsters.crest_hops_near:
			lines.append("pack %d: steady %d, the nearest each frame %d" % [int(pid), int(M._monsters.crest_hops.get(pid, 0)), int(M._monsters.crest_hops_near[pid])])
		var steady := 0
		var near := 0
		for pid in M._monsters.crest_hops_near:
			steady += int(M._monsters.crest_hops.get(pid, 0))
			near += int(M._monsters.crest_hops_near[pid])
		print("CRESTS FIGHT (floor %d, %.0f s, the pack %d strong, %d of it left): the crest passed on, steady %d times, today's way %d times; %s" % [fl, secs, pack.size(), pack.filter(func(m): return is_instance_valid(m) and not m.dead).size(), steady, near, "; ".join(PackedStringArray(lines))])
		print("CRESTS: right %d / wrong %d" % [1 if steady < near else 0, 0 if steady < near else 1])
		Monster.CREST_FEW = found
		return
	# (WS_CRESTS_NAMED=1, for the pictures: three of the pack made elites, their names and bars over them, to show a name and a crest
	# together; a staging, not the floor as laid)
	if OS.get_environment("WS_CRESTS_NAMED") == "1":
		for i in mini(3, pack.size()):
			pack[i].elite = true
			if pack[i].title == "":
				pack[i].title = "Masked Guard"
		# (the four, today and each design, on this one moment: the switch turned between pictures)
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	var oks := true
	for mode in 4:
		Monster.CREST_FEW = mode
		for m in pack:
			if is_instance_valid(m):
				m.state = "sleep"
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		var name := "crests_f%d_%dx%d_%d_%s%s.png" % [fl, int(size.x), int(size.y), mode, ["today", "near", "pack", "feet"][mode], "_named" if OS.get_environment("WS_CRESTS_NAMED") == "1" else ""]
		await M._snap(dir.path_join(name))
		var whole := 0
		var small := 0
		var named := 0
		for m in pack:
			if is_instance_valid(m) and not m.dead:
				if mode == 0 or (mode != 3 and m.crest_full):
					whole += 1
				else:
					small += 1
				if m.named():
					named += 1
		print("CRESTS (floor %d, %s, the view %s): the pack %d strong (%s): %d crests whole, %d small or at the feet (none: design 2's others); %d named; %s" % [fl, ["today", "near", "pack", "feet"][mode], size,
			pack.size(), pack[0].royal, whole, small, named, name])
		if mode == 1:
			oks = oks and whole <= Monster.CREST_NEAR + 1
	Monster.CREST_FEW = found
	print("CRESTS: right %d / wrong %d" % [1 if oks else 0, 0 if oks else 1])
