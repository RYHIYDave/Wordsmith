## THE CITY TOWN CLEARED, CHECKED (--only=citytown; main.gd CITY_TOWN_CLEAR). His words, 3 Dec 2026, by 21:15: “Also it's kind of
## hard to get around in the city town.  Just a lot of stuff in the way and you can't get between the guy on the log and the
## mystic's shop”; by 21:17: “And there's issues with the ceiling and walls which I think got fixed in floor 11 that didn't get
## fixed in the town.  And the second waypoint is super awkward.” A line a step (OK or WRONG), and the sum, CITYTOWN:
##   WITH IT ON (`--citytownclear=1` puts it on for the run, whatever the switch): into the camp from the Fen's gate, its cleared
##   files (assets/campclear: its layout, its look with the houses toward the eye standing whole, their bits marked); from where
##   he comes in, a way two tiles wide at least (a 2 by 2 block of walkable ground at every step, path-found) to within reach of
##   every service (the wordsmith, the armourer, the mystic, the stranger), the stash, the waypoint, the way on into the city and
##   back to the gate; the gap between the porter's log and the mystic's trestle two tiles wide; the hero WALKED (his own steps,
##   the walk grid's own slide) from the mystic through that gap to the log, on to the waypoint, and to the stash; a wall toward
##   the eye opened round him where he stands behind it; the waypoint used ("E: Waypoint: ..."); the way on walked onto: floor 11.
##   THE SWITCH: on since his yes (4 Dec 2026).
##   WITH IT OFF (main.gd city_town_clear_off, for the run): the camp as main had it (assets/camp, its walk grid that layout's own, its way on where it was, no wall bits).
## Pictures (`--shots`): before and after, the whole town from above with the walkable ground and the waypoints marked
## (ct_overview_*), the gap (ct_gap_*), the walls toward the eye (ct_walls_*), the way on (ct_way_*); `--film=1`: the frames of
## the hero walking the new lanes, mystic to log to waypoint (film/f_####.png, at 15 a second).
## (--survey=1: pictures only, the hero set at spots round the camp, `--at=x,y;x,y` for others)
extends RefCounted

const Hero := preload("res://scripts/hero.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var _film := false
var _film_n := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CITYTOWN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _into_camp(clear: bool) -> void:
	M.city_town_clear_arg = clear
	M.city_town_clear_off = not clear
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 20
	loot.derive()
	M.way_depth = 11
	loot.cleared = 10
	await M.go_to("camp", "in_gate")
	await M._wait(1.2)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	_film = M._arg("film") == "1"
	if M._arg("survey") == "1":
		await _into_camp(M.CITY_TOWN_CLEAR or M._arg("citytownclear") == "1")
		await _survey()
		return
	_line(M.CITY_TOWN_CLEAR, "the switch CITY_TOWN_CLEAR is on (his yes, 4 Dec 2026)")
	# --- BEFORE: the camp as main had it, the switch off for the run
	await _into_camp(false)
	var main_lay: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/camp/layout.json"))
	var same_walk := _walk_is(main_lay)
	var o0 = M.town.data.get("onward")
	_line(M.place == "camp" and M.files_of("camp") == "camp" and M.look != null and M.look.place == "camp" and same_walk and M.look._wb.is_empty()
		and o0 != null and Vector2(o0["x"], o0["y"]) == Vector2(40.5, 26.5),
		"OFF: the camp as main has it: its files %s, its look %s, its walk grid assets/camp's own (%s), no wall bits (%d), its way on at (%.1f, %.1f)"
		% [M.files_of("camp"), M.look.place if M.look != null else "-", same_walk, M.look._wb.size() if M.look != null else -1, o0["x"] if o0 != null else -1.0, o0["y"] if o0 != null else -1.0])
	var before := _lanes()
	print("CITYTOWN before: %s" % [before["summary"]])
	if dir != "":
		await _overview("ct_overview_before", before)
		await _pictures("before")
	# --- AFTER: CITY_TOWN_CLEAR on
	await _into_camp(true)
	var lay: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/campclear/layout.json"))
	_line(M.place == "camp" and M.files_of("camp") == "campclear" and M.look != null and M.look.place == "campclear" and _walk_is(lay) and (M.look._wb.size() > 0 or M.prison_anew != null),
		"ON: into the camp from the Fen's gate (%.1f, %.1f), its cleared files (%s), its look with the houses toward the eye standing whole: %d wall bits"
		% [h.world.x, h.world.y, M.files_of("camp"), M.look._wb.size() if M.look != null else -1])
	var after := _lanes()
	print("CITYTOWN after: %s" % [after["summary"]])
	for k in after["to"]:
		var r: Dictionary = after["to"][k]
		_line(r["ok"], "a way two tiles wide from where he comes in to within reach of %s at (%.1f, %.1f): %s" % [k, r["at"].x, r["at"].y,
			("%d steps, ends %.2f tiles from it" % [r["steps"], r["d"]]) if r["ok"] else "none"])
	# (the gap between the porter's log and the mystic's trestle)
	var gap := _gap()
	_line(gap["rows"] >= 2 and gap["wide"], "the gap between the porter's log (%.1f, %.1f) and the mystic's trestle (%.1f, %.1f): %d tiles of open ground between them, a 2 by 2 block in it: %s"
		% [gap["log"].x, gap["log"].y, gap["trestle"].x, gap["trestle"].y, gap["rows"], gap["wide"]])
	if dir != "":
		await _overview("ct_overview_after", after, true)
		await _overview("ct_overview_after_standing", after)
		await _pictures("after")
	# --- WALKED: mystic, through the gap to the log, the waypoint, the stash
	var at := {}
	for s in M.town.data["stations"]:
		at[str(s["kind"])] = Vector2(s["x"], s["y"])
	var way_at: Vector2 = M._way.at if M._way != null else Vector2.ZERO
	# (at the mystic's table, before her, on the side away from the log)
	h.world = at["mystic"] + Vector2(1.0, 1.3)
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.6)
	if _film:
		DirAccess.make_dir_recursive_absolute(dir + "/film")
		await _film_hold(1.2)
	var legs := [["through the gap between the mystic's trestle and the porter's log", gap["mid"], 0.4],
		["round the log, the fire's far side", gap["log"] + Vector2(-1.7, -0.9), 0.45],
		["the waypoint", way_at, 0.5]]
	var walked_ok := true
	var said: Array = []
	for leg in legs:
		var r := await _walk_to(leg[1], leg[2])
		said.append("%s %s (%.1f s)" % [leg[0], "reached" if r["ok"] else "NOT reached, stuck at (%.1f, %.1f)" % [r["end"].x, r["end"].y], r["secs"]])
		walked_ok = walked_ok and r["ok"]
	if _film:
		await _film_hold(1.2)
	_line(walked_ok, "walked from the mystic's table (%.1f, %.1f), his own steps: %s" % [at["mystic"].x + 1.0, at["mystic"].y + 1.3, "; ".join(said)])
	# (on the waypoint, it is his to use)
	var wp: String = M.prompt()[0]
	_line(M._way != null and M._way.here() and wp.begins_with("E: Waypoint"), "on the waypoint (%.1f, %.1f): '%s'" % [way_at.x, way_at.y, wp])
	# (on round the lanes: the wordsmith, the stash, to the way on's edge)
	var r1 := await _walk_to(at["wordsmith"] + Vector2(1.0, -0.5), 0.6)
	var ws_near: String = M.town.station_near()
	if _film:
		await _film_hold(0.6)
	var r2 := await _walk_to(at["stash"] + Vector2(-1.2, 0.0), 0.6)
	var st_near: String = M.town.station_near()
	if _film:
		await _film_hold(0.6)
	var o0n = M.town.data.get("onward")
	var r4 := await _walk_to(Vector2(o0n["x"], o0n["y"]) + Vector2(-1.8, 0.0), 0.5)
	if _film:
		await _film_hold(1.5)
	_film = false
	_line(r1["ok"] and ws_near == "wordsmith" and r2["ok"] and st_near == "stash" and r4["ok"],
		"walked on from the waypoint: to the wordsmith (%.1f s, '%s' in reach), the stash (%.1f s, '%s'), the way on's edge (%.1f s)" % [r1["secs"], ws_near, r2["secs"], st_near, r4["secs"]])
	# (behind a wall toward the eye: it opens round him)
	var behind := _behind_spot()
	h.world = behind
	h.position = M.Iso.to_screen(behind.x, behind.y)
	await M._wait(0.6)
	var open_n: int = M.look.windows_open()
	# (THE CAMP PAINTED ANEW: a terrace, no house toward the eye: there he is seen whole)
	_line(open_n > 0 if M.prison_anew == null else M.prison_anew._hid == 0.0, "behind the houses toward the eye at (%.1f, %.1f): %d of their bits opened round him" % [behind.x, behind.y, open_n])
	# (the way on into the city, walked onto: floor 11)
	var o = M.town.data.get("onward")
	var ow := Vector2(o["x"], o["y"])
	var r3 := await _walk_to(ow, 0.5)
	await M._w_until(func(): return M.place == "floor11" and not M._going, 5.0)
	_line(M.place == "floor11", "the way on into the city at (%.1f, %.1f), walked onto (%s): %s" % [ow.x, ow.y, "reached" if r3["ok"] else "not reached", M.place_title()])
	print("CITYTOWN: %d of %d as they should be%s" % [n - bad.size(), n, ("; not: " + ", ".join(bad.map(func(i): return str(i)))) if not bad.is_empty() else ""])


## Is the walk grid as laid the layout's own?
func _walk_is(lay: Dictionary) -> bool:
	var w: Array = lay["walk"]
	if w.size() != M.map.walk.size():
		return false
	for i in w.size():
		# (THE LEXICON IN THE STASH: the prison town's old tile freed; nothing else may differ)
		if bool(int(w[i])) != bool(M.map.walk[i]):
			return false
	return true


## THE LANES: every 2 by 2 block of walkable ground reached from where he comes in, block to block (a way two tiles wide); and for
## each place he must reach, the nearest block he can stand in within its reach (the services 1.9, town.gd USE; the waypoint, the
## way on and the gate 1.0: where he stands on them).
func _lanes() -> Dictionary:
	var map = M.map
	var W: int = map.w
	var ok_sq := func(x: int, y: int) -> bool:
		return map.walkable(x, y) and map.walkable(x + 1, y) and map.walkable(x, y + 1) and map.walkable(x + 1, y + 1)
	var start: Vector2 = M.map.start
	var seen := {}
	var prev := {}
	var q: Array = []
	for dy in [-1, 0]:
		for dx in [-1, 0]:
			var s := Vector2i(floori(start.x) + dx, floori(start.y) + dy)
			if ok_sq.call(s.x, s.y) and not seen.has(s):
				seen[s] = true
				q.append(s)
	var qi := 0
	while qi < q.size():
		var c: Vector2i = q[qi]
		qi += 1
		for dd in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nb: Vector2i = c + dd
			if not seen.has(nb) and ok_sq.call(nb.x, nb.y):
				seen[nb] = true
				prev[nb] = c
				q.append(nb)
	var want := {}
	for s in M.town.data["stations"]:
		var k := str(s["kind"])
		if k == "gate" or k == "lexicon":
			continue
		want[k] = [Vector2(s["x"], s["y"]), 1.9]
	if M._way != null:
		want["the waypoint"] = [M._way.at, 1.0]
	var o = M.town.data.get("onward")
	if o != null:
		want["the way on into the city"] = [Vector2(o["x"], o["y"]), 1.0]
	want["the gate, the way he came in"] = [start, 1.0]
	var to := {}
	var bits: Array = []
	for k in want:
		var p: Vector2 = want[k][0]
		var reach: float = want[k][1]
		var best = null
		var best_d := INF
		for c in seen:
			for dy in [0, 1]:
				for dx in [0, 1]:
					var dd: float = Vector2(c.x + dx + 0.5, c.y + dy + 0.5).distance_to(p)
					if dd < best_d:
						best_d = dd
						best = c
		var steps := 0
		if best != null:
			var c = best
			while prev.has(c):
				c = prev[c]
				steps += 1
		to[k] = {"ok": best != null and best_d <= reach, "at": p, "d": best_d, "steps": steps}
		bits.append("%s %s" % [k, "yes" if to[k]["ok"] else "NO (%.2f)" % best_d])
	return {"seen": seen, "to": to, "summary": ", ".join(bits)}


## The gap between the porter's log (the log north of the fire) and the mystic's trestle: the open tiles down the log's column
## between the trestle's last blocked tile and the log's first, and whether a 2 by 2 block of open ground lies in it.
func _gap() -> Dictionary:
	var fire := Vector2.ZERO
	var trestle := Vector2.ZERO
	var logs: Array = []
	for p in M.town.data["props"]:
		match str(p.get("name", "")):
			"the cooking fire":
				fire = Vector2(p["x"], p["y"])
			"the mystic's trestle":
				trestle = Vector2(p["x"], p["y"])
			"a log to sit on":
				logs.append(Vector2(p["x"], p["y"]))
	var lg: Vector2 = logs[0] if not logs.is_empty() else Vector2.ZERO
	for l in logs:
		if l.y < lg.y:
			lg = l
	var x := floori(lg.x)
	var top := floori(trestle.y)
	while M.map.walkable(x, top) == false and top < floori(lg.y):
		top += 1
	var rows := 0
	var y := top
	while y < floori(lg.y) and M.map.walkable(x, y):
		rows += 1
		y += 1
	var wide := false
	for yy in range(top - 1, floori(lg.y)):
		for xx in [x - 1, x, x + 1]:
			if M.map.walkable(xx, yy) and M.map.walkable(xx + 1, yy) and M.map.walkable(xx, yy + 1) and M.map.walkable(xx + 1, yy + 1):
				wide = true
	return {"log": lg, "trestle": trestle, "fire": fire, "rows": rows, "wide": wide, "mid": Vector2(lg.x, (top + floori(lg.y)) / 2.0)}


## His own steps toward `to` (the screen's way to it, as a stick would send him: hero.gd auto_dir), along the lanes' blocks
## (path-found, a block's middle at a time); true if he comes within `near` of it in time.
func _walk_to(to: Vector2, near: float) -> Dictionary:
	var path := _path(h.world, to)
	var t0 := Time.get_ticks_msec()
	var secs := 0.0
	var last: Vector2 = h.world
	var still := 0.0
	var i := 0
	while secs < 20.0:
		var goal: Vector2 = path[i] if i < path.size() else to
		if i < path.size() and h.world.distance_to(goal) < 0.35:
			i += 1
			continue
		if i >= path.size() and h.world.distance_to(to) < near:
			break
		var wv: Vector2 = goal - h.world
		var sd := Vector2(wv.x - wv.y, (wv.x + wv.y) * 0.5)
		_stick(sd.normalized())
		await M.get_tree().process_frame
		secs += 1.0 / 30.0
		if _film:
			_film_n += 1
			if _film_n % 2 == 0:
				await _film_frame()
		if h.world.distance_to(last) < 0.002:
			still += 1.0 / 30.0
			if still > 1.5:
				break
		else:
			still = 0.0
		last = h.world
	_stick(Vector2.ZERO)
	await M.get_tree().process_frame
	return {"ok": h.world.distance_to(to) < near + 0.05, "end": h.world, "secs": secs}


## His thumb on the stick the screen's way `s` (on a phone touch.gd writes the stick's way over auto_dir each frame), else auto_dir.
func _stick(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


## The middles of the lanes' blocks from `a` to `b` (a breadth-first search over 2 by 2 blocks of walkable ground; the last block
## the nearest to `b`), each block's middle its corner shared by its four tiles.
func _path(a: Vector2, b: Vector2) -> Array:
	var map = M.map
	var ok_sq := func(x: int, y: int) -> bool:
		return map.walkable(x, y) and map.walkable(x + 1, y) and map.walkable(x, y + 1) and map.walkable(x + 1, y + 1)
	# (from the nearest block to where he stands, within two tiles)
	var q: Array = []
	var prev := {}
	var seen := {}
	var first = null
	var first_d := INF
	for dy in range(-3, 3):
		for dx in range(-3, 3):
			var s := Vector2i(floori(a.x) + dx, floori(a.y) + dy)
			var dd := Vector2(s.x + 1, s.y + 1).distance_to(a)
			if ok_sq.call(s.x, s.y) and dd < first_d:
				first_d = dd
				first = s
	if first != null:
		seen[first] = true
		q.append(first)
	var best = null
	var best_d := INF
	var qi := 0
	while qi < q.size():
		var c: Vector2i = q[qi]
		qi += 1
		var dd := Vector2(c.x + 1, c.y + 1).distance_to(b)
		if dd < best_d:
			best_d = dd
			best = c
		for e in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nb: Vector2i = c + e
			if not seen.has(nb) and ok_sq.call(nb.x, nb.y):
				seen[nb] = true
				prev[nb] = c
				q.append(nb)
	var out: Array = []
	var c = best
	while c != null:
		out.push_front(Vector2(c.x + 1, c.y + 1))
		c = prev.get(c, null)
	# (straightened: a middle left out where the way from the one before to the one after is open ground two tiles wide)
	var lean: Array = []
	for p in out:
		if lean.size() >= 2 and _clear(lean[lean.size() - 2], p):
			lean[lean.size() - 1] = p
		else:
			lean.append(p)
	return lean


## Is the straight way from `a` to `b` open ground a body and a half wide (samples every tenth of a tile)?
func _clear(a: Vector2, b: Vector2) -> bool:
	var k := maxi(2, ceili(a.distance_to(b) * 10.0))
	for i in k + 1:
		var p: Vector2 = a.lerp(b, float(i) / k)
		if not M.map.fits(p.x, p.y, Hero.RADIUS * 2.2):
			return false
	return true


## A spot right behind the houses toward the eye along the camp's near edge (the yard's last row before them), as near the stash as
## can be: where a wall stands between him and the eye.
func _behind_spot() -> Vector2:
	var r: Dictionary = M.map.rooms[0] if not M.map.rooms.is_empty() else {"x": 16, "y": 14, "w": 20, "h": 18}
	var y := int(r["y"]) + int(r["h"]) - 1
	for x in range(28, int(r["x"]), -1):
		if M.map.walkable(x, y):
			return Vector2(x + 0.5, y + 0.5)
	return Vector2(27.5, y + 0.5)


func _film_frame() -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/film/f_%04d.png" % [dir, _film_n / 2])


func _film_hold(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		_film_n += 1
		if _film_n % 2 == 0:
			await _film_frame()


## The before and after pictures: the gap, the walls toward the eye, the way on (the hero standing at each).
func _pictures(tag: String) -> void:
	var gap := _gap()
	var spots := {
		"gap": gap["mid"] + Vector2(-0.6, 0.0),
		"walls": _behind_spot(),
		"way": Vector2(M.town.data["onward"]["x"], M.town.data["onward"]["y"]) + Vector2(-1.6, -0.6),
	}
	for k in spots:
		var p: Vector2 = spots[k]
		var keep: bool = M.map.walkable(floori(p.x), floori(p.y))
		h.world = p if keep else M._spot_near(p, 0.6, p)
		h.position = M.Iso.to_screen(h.world.x, h.world.y)
		await M._wait(0.8)
		await M._snap("%s/ct_%s_%s.png" % [dir, k, tag])
	h.world = M.map.start
	h.position = M.Iso.to_screen(h.world.x, h.world.y)
	await M._wait(0.3)


## THE WHOLE TOWN FROM ABOVE: the camera drawn back over the camp, nothing over it but the walkable ground (a faint green), the
## lanes two tiles wide he can walk (a brighter green), what stands in his way (red), the waypoint and the way on (cyan rings)
## and the services' names; written to <name>.png.
## `faint`: the houses toward the eye (the wall bits standing whole) drawn faint, so the ground behind them shows.
func _overview(name: String, lanes: Dictionary, faint := false) -> void:
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	var was := {"zoom": cam.zoom, "off": cam.offset}
	var hide: Array = []
	if M.look != null and M.look._dark != null and M.look._dark.visible:
		hide.append(M.look._dark)
	for c in M.get_children():
		if c is CanvasLayer and c.visible:
			hide.append(c)
	for c in hide:
		c.visible = false
	var hw: Vector2 = h.world
	h.world = Vector2(-400, -400)
	h.position = M.Iso.to_screen(-400, -400)
	var marks := _Marks.new()
	marks.map = M.map
	marks.lanes = lanes["seen"]
	marks.way = M._way.at if M._way != null else Vector2.INF
	var o = M.town.data.get("onward")
	marks.onward = Vector2(o["x"], o["y"]) if o != null else Vector2.INF
	# (on the ground, under all that stands: just after the floor's own layer)
	M._place.add_child(marks)
	M._place.move_child(marks, 2)
	cam.top_level = true
	cam.offset = Vector2.ZERO
	cam.zoom = Vector2(0.5, 0.5)
	cam.global_position = M.Iso.to_screen(26.5, 23.5) + Vector2(0, -30)
	await M._wait(0.6)
	var faded: Array = []
	if faint and M.look != null:
		for b in M.look._wb:
			var nd: CanvasItem = b["node"]
			faded.append([nd, nd.self_modulate])
			nd.self_modulate = Color(1, 1, 1, 0.22)
		await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])
	for f in faded:
		f[0].self_modulate = f[1]
	marks.queue_free()
	for c in hide:
		c.visible = true
	cam.top_level = false
	cam.position = Vector2.ZERO
	cam.zoom = was["zoom"]
	cam.offset = was["off"]
	h.world = hw
	h.position = M.Iso.to_screen(hw.x, hw.y)
	await M._wait(0.3)


class _Marks extends Node2D:
	var map
	var lanes := {}
	var way := Vector2.INF
	var onward := Vector2.INF

	func _draw() -> void:
		var lane_tiles := {}
		for c in lanes:
			for dy in [0, 1]:
				for dx in [0, 1]:
					lane_tiles[Vector2i(c.x + dx, c.y + dy)] = true
		for ty in range(10, 48):
			for tx in range(8, 52):
				var t: int = map.tile(tx, ty)
				if t != 1:
					continue
				var col: Color
				if lane_tiles.has(Vector2i(tx, ty)):
					col = Color(0.2, 1.0, 0.45, 0.42)
				elif map.walkable(tx, ty):
					col = Color(0.2, 0.75, 0.35, 0.18)
				else:
					col = Color(1.0, 0.2, 0.2, 0.45)
				var p := PackedVector2Array([Vector2((tx - ty) * 32.0, (tx + ty) * 16.0), Vector2((tx + 1 - ty) * 32.0, (tx + 1 + ty) * 16.0),
					Vector2((tx + 1 - ty - 1) * 32.0, (tx + ty + 2) * 16.0), Vector2((tx - ty - 1) * 32.0, (tx + ty + 1) * 16.0)])
				draw_colored_polygon(p, col)
		for at in [way, onward]:
			if at == Vector2.INF:
				continue
			var c := Vector2((at.x - at.y) * 32.0, (at.x + at.y) * 16.0)
			draw_set_transform(c, 0.0, Vector2(1.0, 0.5))
			draw_arc(Vector2.ZERO, 46.0, 0, TAU, 64, Color(0.35, 1.0, 1.0, 1.0), 7.0)
			draw_arc(Vector2.ZERO, 62.0, 0, TAU, 64, Color(0.35, 1.0, 1.0, 0.6), 4.0)
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Pictures for the work: the hero at each spot.
func _survey() -> void:
	var spots: Array = []
	if M._arg("at") != "":
		for s in M._arg("at").split(";"):
			var xy: PackedStringArray = s.split(",")
			spots.append(Vector2(float(xy[0]), float(xy[1])))
	else:
		spots = [Vector2(25.2, 19.5), Vector2(28.5, 31.3), Vector2(35.3, 22.5), Vector2(20.5, 31.5), Vector2(23.5, 33.5), Vector2(39.5, 27.3), Vector2(17.0, 30.5), Vector2(34.5, 15.0)]
	for p in spots:
		h.world = p
		h.position = M.Iso.to_screen(p.x, p.y)
		await M._wait(0.8)
		await M._snap("%s/s_%s_%s.png" % [dir, str(p.x), str(p.y)])
		print("CITYTOWN survey %s: windows open %d, wall bits %d" % [p, M.look.windows_open(), M.look._wb.size()])
