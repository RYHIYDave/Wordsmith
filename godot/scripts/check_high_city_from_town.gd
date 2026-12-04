## THE WAY TO THE HIGH CITY FROM TOWN, CHECKED (--only=highcityfromtown). His words, 4 Dec 2026, on the iPhone build of ebbd3742:
## “There's no way to get to the high city from town after you've defeated level 15”. A line a step (OK or WRONG), and the sum,
## HIGHCITYFROMTOWN:
##   FLOOR 15: come in by its waypoint, its boss struck dead, its way on (the great doors) walked into: home to his town (the
##   camp), the way on to floor 16 his; the run saved and read back as the app opens again: in the camp, the waypoint lit,
##   "Waypoint: to ...16", taken: on floor 16, out of its waypoint's light (pictured: the camp's waypoint, at phone size).
##   FLOOR 15 LEFT ANOTHER WAY after its boss fell (by its own waypoint home, before the doors were walked into): the same.
##   FLOOR 10, as before: its boss struck dead, its way on walked into: into the camp, the waypoint to floor 11, taken: on floor 11.
extends RefCounted

const Save := preload("res://scripts/save.gd")

var M
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HIGHCITYFROMTOWN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.derive()
	M.loot.taught = true
	# FLOOR 15, ITS WAY ON WALKED INTO
	await _floor_beaten(hero, 15, true)
	await _saved_and_opened(hero)
	await _from_town(hero, 16, true)
	# FLOOR 15, LEFT BY ITS WAYPOINT ONCE ITS BOSS FELL
	await _floor_beaten(hero, 15, false)
	await _saved_and_opened(hero)
	await _from_town(hero, 16, false)
	# FLOOR 10, AS BEFORE
	await _floor_beaten(hero, 10, true)
	await _from_town(hero, 11, false)
	print("HIGHCITYFROMTOWN: %d of %d as they should be%s" % [n - bad.size(), n, ("; not: " + ", ".join(bad.map(func(i): return str(i)))) if not bad.is_empty() else ""])


## A hero come into floor `f` by its waypoint (the deepest he has reached), its bosses struck dead, its way on open; then walked
## into (`walk`), or left by the floor's own waypoint.
func _floor_beaten(h, f: int, walk: bool) -> void:
	M.way_depth = f
	M.endless = 0
	M.loot.cleared = f - 1
	await _go_warp("floor%d" % f)
	await M._wait(1.3)
	h.life = h.max_life
	for round in 4:
		var left: Array = []
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead:
				left.append(m)
		if left.is_empty():
			break
		for m in left:
			h.world = M._free_near(m.world + Vector2(2.5, 2.5))
			await M._d_kill(m)
		await M._wait(0.6)
	h.life = h.max_life
	# (he stands back from the way on while it opens, on his side of it: as the descent's check has him)
	var a1 = M.map.ways.get("a1") if M.map.ways is Dictionary else null
	if a1 != null:
		var back: Vector2i = M.ways.turn_ab(str(a1["way"]["dir"]), -3, 0)
		h.world = M._free_near(Vector2(float(a1["way"]["ref"]["x"]), float(a1["way"]["ref"]["y"])) + Vector2(back) + Vector2(0.5, 0.5))
	await M._w_until(func(): return M.ways != null and M.ways.state == "open", 15.0)
	_line(M.ways != null and M.ways.state == "open", "floor %d: its boss struck dead, its way on %s" % [f, M.ways.state if M.ways != null else "none"])
	if walk:
		var takes: Array = M.ways.onward_tiles("takes")
		var i0: int = takes[takes.size() / 2]
		h.world = Vector2(i0 % M.map.w + 0.5, i0 / M.map.w + 0.5)
		await M._w_until(func(): return M.place != "floor%d" % f and not M._going, 5.0)
		await M._wait(0.5)
		_line(M.place == "camp", "floor %d's way on walked into: in %s (the way on to floor %d %s)" % [f, M.place, f + 1, "his" if M.way_depth >= f + 1 else "NOT his: way_depth %d" % M.way_depth])
	else:
		h.world = Vector2(M.map.waypoint["x"], M.map.waypoint["y"])
		await M._wait(0.3)
		M._way.warp()
		await M._w_until(func(): return M.place != "floor%d" % f and not M._going, 3.0)
		await M._wait(0.5)
		_line(M.place == "camp", "floor %d left by its waypoint, its boss dead: in %s (the way on to floor %d %s)" % [f, M.place, f + 1, "his" if M.way_depth >= f + 1 else "NOT his: way_depth %d" % M.way_depth])


## The run as it is saved, read back as the app opens again: where the game opens him.
func _saved_and_opened(h) -> void:
	var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	M.way_depth = 1
	M.loot.cleared = 0
	Save.restore_run(M, s)
	var at: Array = M.open_at()
	await M.go_to(at[0], at[1])
	await M._wait(0.5)
	_line(M.place == "camp", "saved (way %s, cleared %s) and read back: the game opens him in %s" % [str(s.get("way")), str(s.get("cleared")), M.place])


## In his town: the waypoint lit, its words, taken: on floor `to`.
func _from_town(h, to: int, shot: bool) -> void:
	var w = M._way
	_line(w != null and w.in_town and w.awake, "in %s: its waypoint %s" % [M.place, "lit" if w != null and w.awake else "NOT lit"])
	if w == null:
		return
	h.world = w.at + Vector2(0.3, 0.3)
	await M._wait(0.4)
	var p: Array = w.prompt()
	_line(str(p[0]).ends_with("dungeon %d" % to) or str(p[0]).find("%d" % to) >= 0, "on it: \"%s\" (it takes him to floor %d)" % [p[0], w.target()])
	if shot:
		await M._snap(dir + "/high_city_from_town.png")
	w.warp()
	await M._w_until(func(): return M.place == "floor%d" % to and not M._going, 3.0)
	await M._wait(0.6)
	var on: bool = M.map != null and M.map.waypoint != null and h.world.distance_to(Vector2(M.map.waypoint["x"], M.map.waypoint["y"])) < 2.0
	_line(M.place == "floor%d" % to and on, "taken: on %s (%s), out of its waypoint's light (%s)" % [M.place, M.place_title(), on])


func _go_warp(where: String) -> void:
	await M._w_until(func(): return not M._going, 3.0)
	M.go_warp(where)
	await M._wait(0.2)
