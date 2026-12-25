## CHECKS: THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR (town.gd CAGE_RISES, town_cage.gd; his words, from the queue's drop box,
## 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from the fleshmancer's lair.  have some sort
## of trap door slide open and the cage slides up then the character rides up and steps out.  until that time, i dont want a cage
## in the main town.”). The switch is off in the game: these put it on for themselves, and stand in for the Build lane's wiring
## (when the cage has come up, his arrival playing the film, the save).
##   `--only=towncage --shots=<dir>` (with `--fixed-fps 30`, so that each picture is of the frame named): off, the town as it is
##     today; on, the corner before (the hatch shut, no cage: by night, as the town is until the ride up), the film at its moments
##     with him in the cage, his step out, the corner after; and what must hold of each. Pictured for his yes.
##   `--only=towncage_film --shots=<dir>` (with `--fixed-fps 30`): the whole of it as it would be played, every frame the game
##     draws kept in <dir> as f_00000.png and on (for ffmpeg; at the window's own size, so `--phone=WxH` films it as a phone
##     shows it): the town before; down in the Fleshmancer's lair, he dead, the cage come down, walked into; up into town through
##     the hatch; out, and off across the hall, the cage standing behind him.
extends RefCounted

const Town := preload("res://scripts/town.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TOWNCAGE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _shaft_items() -> int:
	if M.look == null:
		return -1
	return (M.look.data["items"] as Array).filter(func(it): return str(it.get("what", "")) == "the shaft").size()


## The shaft head as it was before the cage rose: the look's two layers; in the town painted anew (`--townanew=1`) the place's own
## cage standing, its gate open.
func _today() -> bool:
	if M.town.anew != null:
		return _shaft_items() == 0 and M.town.anew.shown("cage") == 14 and M.town.anew.shown("hatch") == 5
	return _shaft_items() == 2


## The hatch lies shut in the floor: town_cage's picture of it, or the new place's own, no cage of its own shown.
func _hatch_alone(cage) -> bool:
	if M.town.anew != null:
		return M.town.anew.shown("hatch") == 0 and M.town.anew.shown("cage") == -1 and not cage._flat.visible
	return cage._flat.visible


func _frame() -> void:
	await M.get_tree().process_frame


## He walks the way `way` (the world's) until `until` holds or `secs` are gone, the player's hands off him.
## (By the hero's own hook for a film's walk, hero.gd ride_way: the touch controls, on for these pictures, say each frame where
## the stick would have him go.)
func _walk(way: Vector2, pace: float, secs: float, until: Callable) -> void:
	h.scene_pace = pace
	h.ride(0.0, PackedVector2Array())
	h.ride_way = way.normalized()
	var t := 0.0
	while t < secs and not until.call():
		await _frame()
		t += M.get_process_delta_time()
	if is_instance_valid(h):
		h.ride_end()
		h.scene_pace = 0.0


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	h.walked = 5.0
	await M._wait(0.8)
	var spot := Vector2(18.5, 18.5)
	var shaft := Vector2(20.5, 18.5)

	# OFF, as the game played before it: the look's own cage in the corner, nothing of ours
	# (the switch is on in the game since his yes, 29 Nov 2026: this check sets what it needs itself, and puts back what it found)
	var was := Town.CAGE_RISES
	if was:
		Town.CAGE_RISES = false
		await M.go_to("town", "gate")
		await M._wait(0.3)
	_line(not Town.CAGE_RISES and M.town != null and M.town.cage == null and _today(), "the switch off: no town_cage, the look's shaft head drawn (its layers: %d)" % _shaft_items())
	h.world = spot
	await M._wait(0.5)
	await M._snap(dir + "/0_today_switch_off.png")

	# ON: laid afresh. A hero who has been up (the Build agent's wiring, town_cage_ride.gd, decides it now by loot.cage_up; these
	# checks still show each state by their own hands): the cage stands, as it does now
	M.loot.cage_up = true
	Town.CAGE_RISES = true
	await M.go_to("town", "gate")
	await M._wait(0.3)
	var cage = M.town.cage
	_line(cage != null and cage.state == "after" and _shaft_items() == 0, "the switch on: town_cage on the shaft's tile, standing (%s); the look's shaft head not drawn (%d)" % [cage.state if cage != null else "none", _shaft_items()])
	if cage == null:
		Town.CAGE_RISES = was
		return

	# BEFORE: the hatch shut, no cage (by night: the town's until the ride up)
	cage.show_before()
	h.world = spot
	await M._wait(0.5)
	# (his word on the first pictures, 29 Nov 2026, by 14:18: “No cable before the ride”: nothing stands or hangs over the hatch)
	_line(cage.state == "before" and _hatch_alone(cage) and not cage._back.visible and not cage._front.visible and not cage._shadow.visible, "before: the hatch in the floor, and nothing standing or hanging over it (no cage, no cable)")
	await M._snap(dir + "/1_before.png")
	h.world = Vector2(17.5, 15.5)
	await M._wait(0.5)
	await M._snap(dir + "/1_before_from_the_hall.png")
	# (he may stand on the shut hatch: its tile is his, as the cage's is)
	h.world = shaft
	await M._wait(0.4)
	await M._snap(dir + "/1_before_on_the_hatch.png")

	# THE FILM: up from floor 5 (the morning come with him: ways.gd), the cage through the hatch with him in it
	M.loot.morning = true
	M._build("town", "cage")
	M._arrived()
	cage = M.town.cage
	cage.show_before()
	var jolts: Array = []
	var gate_at := [-1]
	var ended := [false]
	cage.jolt.connect(func(what, hard): jolts.append([cage.frame, what, hard]))
	cage.gate_open.connect(func(): gate_at[0] = cage.frame)
	cage.done.connect(func(): ended[0] = true)
	cage.play(h, 0.5)
	await _frame()
	_line(cage.state == "rising" and h.ride_lift < -100.0 and h.world.distance_to(shaft) < 0.01, "the film begun: he is in the cage, far down the shaft (lift %.0f), nothing of him seen" % h.ride_lift)
	await M._snap(dir + "/2_film_000_hatch_shut.png")
	var want := {15: "knock", 23: "bolt_back", 30: "leaves_sliding", 34: "leaves_strike", 37: "shaft_open", 44: "cage_comes", 50: "cage_rising", 58: "cage_rising", 66: "catches", 69: "lands", 71: "lands_dust", 76: "settling", 88: "gate_opening", 97: "gate_open"}
	var seen := {}
	var lift_seen := {}
	var guard := 0
	var mid_step := false
	while not ended[0] and guard < 900:
		await _frame()
		guard += 1
		var f: int = cage.frame
		if cage.state == "rising" and want.has(f) and not seen.has(f):
			seen[f] = true
			lift_seen[f] = h.ride_lift
			await M._snap(dir + "/2_film_%03d_%s.png" % [f, want[f]])
		if cage.state == "rising" and cage._stepping and not mid_step and h.world.y > shaft.y + 0.55:
			mid_step = true
			await M._snap(dir + "/3_steps_out.png")
	_line(ended[0], "the film ran to its end (%d frames of the game)" % guard)
	_line(seen.size() == want.size(), "every moment pictured (%d of %d)" % [seen.size(), want.size()])
	_line(jolts.size() == 8, "its eight jolts told, in order: %s" % [jolts.map(func(j): return "%d %s" % [j[0], j[1]])])
	_line(lift_seen.get(50, 0.0) < -1.0 and absf(lift_seen.get(76, 9.0)) < 0.01, "he rides with it: under the floor at frame 50 (lift %.1f), on it at 76 (%.1f)" % [lift_seen.get(50, 0.0), lift_seen.get(76, 9.0)])
	_line(gate_at[0] >= 98, "he steps out once the gate is open (frame %d)" % gate_at[0])
	_line(mid_step, "pictured as he steps out")
	await M._wait(0.3)
	_line(cage.state == "after" and h.ride_lift == 0.0 and h.scene_pace == 0.0 and absf(h.world.x - shaft.x) < 0.05 and h.world.y > shaft.y + 1.0 and h.world.y < shaft.y + 1.2,
		"after: the cage stands; he is out on the hall's edge row at (%.2f, %.2f), his own again (pace %.1f, lift %.1f)" % [h.world.x, h.world.y, h.scene_pace, h.ride_lift])
	_line(M.map.walkable(floori(h.world.x), floori(h.world.y)), "where he stands is floor he may walk")
	await M._snap(dir + "/4_after_stepped_out.png")
	h.world = spot
	await M._wait(0.5)
	await M._snap(dir + "/4_after.png")
	h.world = Vector2(17.5, 15.5)
	await M._wait(0.5)
	await M._snap(dir + "/4_after_from_the_hall.png")
	# (and in the cage again, as he would stand in it: between its layers)
	h.world = shaft
	h.face = Vector2(0, 1)
	await M._wait(0.4)
	await M._snap(dir + "/4_after_in_the_cage.png")

	# OFF AGAIN: the town as it plays today
	Town.CAGE_RISES = false
	await M.go_to("town", "gate")
	await M._wait(0.3)
	_line(M.town.cage == null and _today(), "the switch off again: the town as it was (the look's shaft head, %d layers)" % _shaft_items())
	Town.CAGE_RISES = was
	print("TOWNCAGE: %d checks, %d wrong %s" % [n, bad.size(), bad])


## The whole of it for Godot's own recording (`--write-movie`), as it would be played.
func film(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	h.walked = 5.0
	# (the film begun by this check's own hands, as before the Build agent's wiring: a hero the wiring holds to have been up)
	M.loot.cage_up = true
	var was := Town.CAGE_RISES
	Town.CAGE_RISES = true
	var shaft := Vector2(20.5, 18.5)
	# (every frame drawn from here on kept, in order)
	var shot := [0]
	var keep := func():
		M.get_viewport().get_texture().get_image().save_png(dir + "/f_%05d.png" % shot[0])
		shot[0] += 1
	RenderingServer.frame_post_draw.connect(keep)
	# THE TOWN BEFORE (by night): he walks by the corner; no cage, the hatch shut
	M._build("town", "start")
	M._arrived()
	M.town.cage.show_before()
	h.world = Vector2(16.6, 19.5)
	h.face = Vector2(1, 0)
	await M._wait(0.9)
	await _walk(Vector2(1, 0), 0.6, 1.4, func(): return h.world.x >= 19.4)
	await M._wait(1.3)
	# THE FLESHMANCER'S LAIR: he dead, the cage come down the shaft; walked into
	await M.go_to("floor5", "down")
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	var sh: Dictionary = M.map.ways["shaft"]
	var by := Vector2(float(sh["x"]) + 0.5, float(sh["y"]) + 2.9)
	h.world = M._free_near(by)
	h.face = Vector2(0, -1)
	if boss != null:
		await M._d_kill(boss)
	var t := 0.0
	while M.ways.state != "open" and t < 8.0:
		await _frame()
		t += M.get_process_delta_time()
	await M._wait(0.5)
	# (up to it, and in: ways.gd takes him up, the morning with him)
	await _walk(Vector2(float(sh["x"]) + 0.5 - h.world.x, 0.0), 0.7, 1.5, func(): return absf(h.world.x - (float(sh["x"]) + 0.5)) < 0.08)
	await _walk(Vector2(0, -1), 0.7, 3.0, func(): return M.place == "town" or M._going)
	# UP INTO TOWN: as the town is laid (the curtain still down), the hatch shut and the film begun
	t = 0.0
	while M.place != "town" and t < 4.0:
		await _frame()
		t += M.get_process_delta_time()
	var cage = M.town.cage
	cage.show_before()
	var ended := [false]
	cage.done.connect(func(): ended[0] = true)
	cage.play(h, 0.9)
	t = 0.0
	while not ended[0] and t < 12.0:
		await _frame()
		t += M.get_process_delta_time()
	await M._wait(1.1)
	# off across the hall, the cage standing behind him
	await _walk(Vector2(-1, 0), 0.6, 1.6, func(): return h.world.x <= shaft.x - 2.2)
	await _walk(Vector2(-0.6, -1), 0.6, 0.9, func(): return h.world.y <= shaft.y - 0.4)
	await M._wait(1.6)
	RenderingServer.frame_post_draw.disconnect(keep)
	print("TOWNCAGE FILM: %d frames" % shot[0])
	Town.CAGE_RISES = was
