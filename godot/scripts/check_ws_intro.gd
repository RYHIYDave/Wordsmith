## THE WARPED WORDSMITH'S ENTRANCE, CHECKED (boss_cines/wsboss.gd, final_arena.gd). He is not come to through a door, so check_boss_intro.gd does not walk him.
##   --only=wsintro --wsintro=1 --shots=<dir> --phone=1266x585 --touch=1 [--wsword=power|none] [--cls=ranger] [--wsrun=look|cut|film|fight]
## `fight`: the first half minute after it. `look`: only a picture every so often (--wsat=1.2,3.4: at those moments); `cut`: the hero falls in the middle of it; `film`: the scene alone, 1.5 s of the fight.
extends RefCounted

const W := preload("res://scripts/boss_cines/wsboss.gd")
const Safe := preload("res://scripts/scene_safe.gd")
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("WSINTRO %d %s %s" % [n, "ok" if ok else "WRONG", what])


func _boss(main):
	for x in main._monsters.list:
		if is_instance_valid(x) and x.kind == "wsboss":
			return x
	return null


func run(main, hero, dir: String) -> void:
	var how: String = main._arg("wsrun")
	var tree: SceneTree = main.get_tree()
	await main._wait(0.6)
	hero.loadout.set_level(20, true)
	for i in 2:
		for side in ["front", "behind"]:
			while not hero.loadout.slots(i, side).filter(func(w): return w != null and str(w) != "").is_empty() and hero.loadout.take(i, side, 0) != "":
				pass
	var word: String = main._arg("wsword") if main._arg("wsword") != "" else "power"
	if word != "none":
		hero.loadout.put(0, "front", word)
	var words := str([hero.loadout.fronts(0), hero.loadout.behinds(0), hero.loadout.fronts(1), hero.loadout.behinds(1)])
	print("WSINTRO: %s, his words %s" % [hero.get("cls"), words])
	main.open_endless(20)
	main.final_open = true
	main.go_final()
	var b = null
	while b == null or main.place != "final":
		await tree.process_frame
		b = _boss(main)
	await tree.process_frame
	var on: bool = W.WS_INTRO
	var t0: float = main.arena.t
	print("WSINTRO FILM FROM %d" % Engine.get_frames_drawn())
	# (the film's pictures, every frame as the phone has it: a movie of Godot's own is not of the phone's shape, and gives the sound alone)
	if how == "film" and main._arg("wsframes") != "":
		var k := [0]
		RenderingServer.frame_post_draw.connect(func() -> void:
			main.get_viewport().get_texture().get_image().save_jpg("%s/f_%04d.jpg" % [dir, k[0]], 0.97)
			k[0] += 1)
	if not on:
		_line(W.scene_of(b) == null and not b.waits, "OFF: nothing of it is laid")
		while b.state == "sleep":
			await tree.process_frame
		_line(absf(main.arena.t - 2.5) < 0.1, "OFF: he wakes %.2f s after he has come down, as before" % main.arena.t)
		_end()
		return
	_line(W.scene_of(b) != null and b.waits and b.state == "sleep" and t0 < 0.3, "laid as he is first seen: him at his work, nothing reaches him")
	var life: float = hero.life
	var at_him: Vector2 = b.world
	var stood: Vector2 = hero.world
	var hurt_through := false
	var times: Array = Array(main._arg("wsat").split(",", false)).map(func(x): return float(x))
	var step := 0.0
	var held := 0
	var frames := 0
	var slow := 0.0
	var cut_done := false
	var mb0 := 0.0
	var last := -1.0
	for i in 2000:
		await tree.process_frame
		var c = b.cine if is_instance_valid(b) else null
		if c == null:
			if last > 0.0:
				break
			continue
		if last < 0.0:
			mb0 = _mb(W.scene_of(b))
		last = c.t
		frames += 1
		held += 1 if hero.scene_on and hero.untouched() else 0
		slow = maxf(slow, Performance.get_monitor(Performance.TIME_PROCESS))
		if how != "film" and frames == 60:
			_blow(hero, b)
			hurt_through = hero.life < life
		if how == "look":
			while (times.is_empty() and c.t >= step) or (not times.is_empty() and c.t >= float(times[0])):
				await RenderingServer.frame_post_draw
				main.get_viewport().get_texture().get_image().save_png("%s/wi_%05.2f.png" % [dir, c.t])
				print("WSINTRO AT %.2f hero %s" % [c.t, (hero.get_global_transform_with_canvas().origin * main.get_viewport().get_visible_rect().size.x / 1266.0).round()])
				if times.is_empty():
					step += 0.25
				else:
					times.pop_front()
					if times.is_empty():
						return
		if how == "cut" and c.t >= 5.0 and not cut_done:
			cut_done = true
			hero.unhurt = false
			hero.scene_on = false
			hero.scene_after = 0.0
			hero.life = 0.0
			hero.alive = false
	if how == "look":
		return
	for i in 4:
		await tree.process_frame
	if how == "cut":
		_line(cut_done and W.scene_of(b) == null and hero.visible and hero.z_index == 0 and hero.fling_pic.is_empty(), "CUT at 5 s, the hero fallen: nothing of it left, he is to be seen")
		_line(not Safe.on() and b._sprite.visible, "CUT: the hold let go, the boss's own picture back")
		_end()
		return
	print("WSINTRO FILM TO %d" % (Engine.get_frames_drawn() + 45))
	_line(last > W.LONG - 0.1 and W.LONG >= 8.0 and W.LONG <= 10.0, "it played whole: %.2f s of %.2f" % [last, W.LONG])
	_line(b.state != "sleep" and not b.waits and b.cine == null and W.scene_of(b) == null, "his fight has begun as it ended (%s)" % b.state)
	_line(b.world.distance_to(at_him) < 0.6 and hero.world.distance_to(stood) < 0.05 and hero.visible and hero.z_index == 0 and hero.fling_pic.is_empty(), "he is where his fight has him, the hero where he stood")
	_line(str([hero.loadout.fronts(0), hero.loadout.behinds(0), hero.loadout.fronts(1), hero.loadout.behinds(1)]) == words, "his words are as they were")
	_line(held == frames and frames > 200, "held and out of harm's way in every frame of it (%d of %d)" % [held, frames])
	_line(not hurt_through and hero.life >= life, "a blow in the middle of it does nothing (%.0f, %.0f)" % [life, hero.life])
	_line(mb0 > 5.0 and mb0 <= 60.0, "its pictures: %.1f MB in memory" % mb0)
	await main._wait(0.3)
	var held_still := 0
	for f in DirAccess.get_files_at("res://assets/ws_entrance"):
		var p := "res://assets/ws_entrance/" + f.trim_suffix(".import").trim_suffix(".remap")
		if p.ends_with(".png") and ResourceLoader.has_cached(p):
			held_still += 1
	_line(held_still == 0, "let go of as the fight begins (%d still held)" % held_still)
	if how == "fight":
		# HIS FIGHT'S FIRST HALF MINUTE: the hero stood before him, nothing hurting; what he does, move by move
		hero.unhurt = true
		var seen := {}
		var gone := 0.0
		var first := -1.0
		while gone < 30.0:
			await tree.process_frame
			gone += main.get_process_delta_time()
			if hero.world.distance_to(b.world) > 9.0:
				hero.world = main._free_near(b.world + Vector2(4.0, 2.0))
			if b.h2.act != null:
				var id: String = str(b.h2._id())
				if first < 0.0:
					first = gone
				if not seen.has(id):
					seen[id] = snappedf(gone, 0.1)
		print("WSINTRO FIGHT %s" % seen)
		_line(seen.size() >= 3 and first >= 0.3, "his fight's first half minute: %d of his moves seen, the first %.1f s in" % [seen.size(), first])
		_line(b._sprite.visible and b.modulate.a == 1.0 and not b.dead and hero.visible and not hero.held > 1.0 and b.h2.in_saddle(), "he is whole and in the saddle, the hero free")
		_end()
		return
	await main._wait(1.2)
	if how == "film":
		_end()
		return
	# AGAIN ON THE SAME RUN: up, and down once more
	main.go_to(main.home_place(), "start")
	await main._wait(1.5)
	main.final_open = true
	main.go_final()
	b = null
	while b == null or main.place != "final":
		await tree.process_frame
		b = _boss(main)
	await tree.process_frame
	_line(W.scene_of(b) == null and not b.waits, "met again on the same run: it does not play")
	while b.state == "sleep" and main.arena.t < 5.0:
		await tree.process_frame
	_line(absf(main.arena.t - 2.5) < 0.1, "and he wakes as before (%.2f s)" % main.arena.t)
	_end()


func _mb(sc) -> float:
	var s := 0.0
	for k in sc.sheets:
		var im: Texture2D = sc.sheets[k]
		s += im.get_width() * im.get_height() * (1.0 if k.ends_with("_lit") else 4.0) / 1048576.0
	return s


func _end() -> void:
	print("WSINTRO: %d checks, %d wrong" % [n, bad])


func _blow(hero, by) -> void:
	hero.unhurt = false
	hero.hurt_by(50.0, "phys", [], {}, by)
