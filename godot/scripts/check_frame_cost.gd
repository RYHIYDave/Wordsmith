## WHAT THE FRAME IS SPENT ON (docs/audit/2026-12-23/frame/NUMBERS.md): `--only=framecost --shots=<dir>`, best on a watched copy
## (tools/frame_cost_copy.py --watch). A Warrior of the level select's, on each floor of WS_FRAME ("3 5 9 13 16 20"), in each scene of
## WS_FRAME_WHAT ("fight boss walk"):
##   fight: 35 of the floor's monsters awake round him on the most open ground there is, none can die, he strikes and whirls
##   boss:  the floor's boss at half his life, the hero at him
##   walk:  every monster gone, he walks to and fro along the longest empty stretch near the start
## WS_FRAME_SECS seconds each (1.5, at 30 frames a second by --fixed-fps), WS_FRAME_RUNS times (3). WS_FRAME_NODES=1: then the frame held
## still and what each kind of node has drawn taken away in turn, to count its draw calls. WS_FRAME_PICS=1: pictures instead (two of each
## scene, for a --still copy). Written to <shots>/framecost.txt.
extends RefCounted

const Watch := preload("res://scripts/check_frame_watch.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""
var lines: Array = []
var boss = null
var way: Array = []
var leg := 0


func _env(k: String, other: String) -> String:
	return OS.get_environment(k) if OS.has_environment(k) else other


func _put(s: String) -> void:
	lines.append(s)
	print("FRAME " + s)
	var f := FileAccess.open(dir + "/framecost.txt", FileAccess.WRITE)
	f.store_string("\n".join(lines) + "\n")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	for f in _env("WS_FRAME", "3 5 9 13 16 20").split(" ", false):
		for what in _env("WS_FRAME_WHAT", "fight boss walk").split(" ", false):
			seed(int(f) * 100 + 7)
			await _lay(int(f), what)
			if _env("WS_FRAME_PICS", "") == "1":
				for i in 2:
					for k in 20:
						await _frame(what)
					await RenderingServer.frame_post_draw
					M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_%d.png" % [dir, f, what, i])
				_put("floor %s %s pictured; he at %s, life sum %.2f, dice %d" % [f, what, h.world, _lives(), randi()])
				continue
			for k in 20:
				await _frame(what)
			for i in int(_env("WS_FRAME_RUNS", "3")):
				await _measure(f, what, i)
			if _env("WS_FRAME_NODES", "") == "1":
				await _nodes(f, what)
	print("FRAME DONE")


func _lives() -> float:
	var s := 0.0
	for m in M._monsters.list:
		if is_instance_valid(m):
			s += m.life + m.world.x + m.world.y
	return s


func _lay(f: int, what: String) -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.derive()
	await M.go_to("floor%d" % f, "down" if what == "boss" else "start")
	await M._wait(1.5)
	h.practice = true
	h.unhurt = true
	h.life = h.max_life
	boss = null
	var all: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	if what == "boss":
		boss = M._d_boss()
		h.world = M._free_near(boss.world + boss.face * 4.0)
		boss.wake_up()
		h._place()
		# (his entrance and his opening over before he is measured, whatever they are)
		for k in 30 * 30:
			await M.get_tree().process_frame
			if k > 240 and h.scene_pace <= 0.0 and (boss.cine == null or not is_instance_valid(boss.cine)):
				break
		if is_instance_valid(boss):
			boss.max_life *= 1000.0
			boss.life = boss.max_life * 0.5
	elif what == "fight":
		var at := _open_spot()
		h.world = at
		h._place()
		var them: Array = all.filter(func(m): return not m.boss and (m.h2 == null or m.speed > 0.0))
		them.sort_custom(func(a, b): return a.world.distance_squared_to(at) < b.world.distance_squared_to(at))
		var spots := _round(at)
		for i in mini(35, them.size()):
			var m = them[i]
			m.world = spots[(i * 7) % spots.size()] if spots.size() > 0 else at
			m.max_life *= 100000.0
			m.life = m.max_life
			m.seen = true
			m.wake_up()
		_put("floor %d fight: %d of the floor's %d monsters round him, %d spots, %d named" % [f, mini(35, them.size()), all.size(), spots.size(),
			them.slice(0, 35).filter(func(m): return m.named()).size()])
	else:
		for m in all:
			m.queue_free()
		way = _stretch()
		leg = 0
		h.world = way[0]
		h._place()
	# (his scarf's own clock begun anew, for pictures that are to be the same: it had run since the game came up)
	if h.tails != null:
		h.tails.reset()
		h.tails.clock = 0.0
		h.tails.left = 0.0
		h._tails_dt = 0.0
	for k in 30:
		await _frame(what)


## One frame of the scene, his hands as a plain player's.
func _frame(what: String) -> void:
	await M.get_tree().process_frame
	h.life = h.max_life
	_walk(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var goal = null
	if what == "walk":
		if h.world.distance_to(way[leg]) < 0.5:
			leg = 1 - leg
		var wd: Vector2 = (way[leg] - h.world).normalized()
		_walk(Iso.to_screen(wd.x, wd.y).normalized())
		return
	if what == "boss":
		goal = boss if is_instance_valid(boss) else null
		if goal != null:
			boss.life = maxf(boss.life, boss.max_life * 0.45)
	else:
		var best := INF
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(h.world) < best:
				best = m.world.distance_to(h.world)
				goal = m
	if goal == null:
		return
	var to: Vector2 = goal.world - h.world
	if to.length() > 1.5 + float(goal.r):
		_walk(Iso.to_screen(to.x, to.y).normalized())
	else:
		h._turn(to.normalized())
		h.auto_attack = true
		h.auto_whirl = true


## (his walking thumb pushed that way, on a phone: touch.gd would put any other walk out)
func _walk(d: Vector2) -> void:
	h.auto_dir = d
	var t = M._touch
	if t == null or not t.on:
		return
	t.stick["active"] = d != Vector2.ZERO
	t.stick["ox"] = 80.0
	t.stick["oy"] = 180.0
	t.stick["dx"] = d.x
	t.stick["dy"] = d.y


func _open(x: int, y: int) -> bool:
	return M.map.walkable(x, y)


## The tile with the most open floor in sight within six tiles.
func _open_spot() -> Vector2:
	var best := -1
	var at: Vector2 = h.world
	for y in range(3, M.map.h - 3, 2):
		for x in range(3, M.map.w - 3, 2):
			if not _open(x, y):
				continue
			var n := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if _open(x + dx, y + dy):
						n += 1
			if n > best:
				best = n
				at = Vector2(x + 0.5, y + 0.5)
	return at


func _round(at: Vector2) -> Array:
	var out: Array = []
	for dy in range(-5, 6):
		for dx in range(-5, 6):
			var p := at + Vector2(dx, dy)
			if p.distance_to(at) >= 1.5 and _open(int(p.x), int(p.y)) and M._monsters.sees(at, p):
				out.append(p)
	return out


## The longest straight open stretch along x or y within 25 tiles of where he came in: its two ends.
func _stretch() -> Array:
	var best: Array = [h.world, h.world]
	var c := Vector2i(h.world)
	for y in range(maxi(1, c.y - 25), mini(M.map.h - 1, c.y + 25)):
		for x in range(maxi(1, c.x - 25), mini(M.map.w - 1, c.x + 25)):
			for s in [Vector2i(1, 0), Vector2i(0, 1)]:
				var k := 0
				while k < 14 and _open(x + s.x * k, y + s.y * k):
					k += 1
				if k - 1 > best[0].distance_to(best[1]):
					best = [Vector2(x + 0.5, y + 0.5), Vector2(x + 0.5 + s.x * (k - 1), y + 0.5 + s.y * (k - 1))]
	return best


func _draws() -> Array:
	return [Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)]


func _measure(f: String, what: String, i: int) -> void:
	var secs := float(_env("WS_FRAME_SECS", "1.5"))
	Watch.sums = {}
	Watch.stack = []
	var n := int(secs * 30.0)
	var draws: Array = []
	var objs: Array = []
	var proc: Array = []
	Watch.run = true
	for k in n:
		await _frame(what)
		var d := _draws()
		draws.append(d[0])
		objs.append(d[1])
		proc.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
	Watch.run = false
	for a in [draws, objs, proc]:
		a.sort()
	var sum := 0.0
	var top: Array = []
	for key in Watch.sums:
		sum += Watch.sums[key][0]
		top.append([key, Watch.sums[key][0] / 1000.0 / n, float(Watch.sums[key][1]) / n])
	top.sort_custom(func(a, b): return a[1] > b[1])
	_put("RUN floor %s %s %d | watched script %.2f ms a frame | process %.2f (middle), %.2f (longest) | draw calls %d | commands %d" % [f, what, i, sum / 1000.0 / n,
		proc[n / 2], proc[n - 1], draws[n / 2], objs[n / 2]])
	for t in top.slice(0, int(_env("WS_FRAME_TOP", "25"))):
		_put("    %-52s %7.3f ms  %7.2f times" % t)


## The frame held still, and what each kind of node has drawn taken away in turn (its own commands alone, not its children's).
func _nodes(f: String, what: String) -> void:
	M.get_tree().paused = true
	for k in 4:
		await M.get_tree().process_frame
	var groups := {}
	_gather(M.get_tree().root, groups)
	var whole := _draws()
	var out: Array = []
	for key in groups:
		for c in groups[key]:
			if is_instance_valid(c):
				RenderingServer.canvas_item_clear(c.get_canvas_item())
		for k in 3:
			await M.get_tree().process_frame
		var d := _draws()
		out.append([key, groups[key].size(), whole[0] - d[0], whole[1] - d[1]])
		for c in groups[key]:
			if is_instance_valid(c):
				c.queue_redraw()
		for k in 2:
			await M.get_tree().process_frame
	out.sort_custom(func(a, b): return a[2] > b[2])
	_put("NODES floor %s %s | held still: draw calls %d, commands %d" % [f, what, whole[0], whole[1]])
	var kinds := {}
	for p in M._monsters.perils.list:
		var k := "%s %s" % [p["kind"], p.get("a1", p.get("what", p.get("look", "")))]
		kinds[k] = int(kinds.get(k, 0)) + 1
	_put("    marks lying: %s" % kinds)
	for o in out.slice(0, 14):
		_put("    %-52s %4d nodes  %5d draw calls  %6d commands" % o)
	M.get_tree().paused = false


func _gather(n: Node, into: Dictionary) -> void:
	if n is CanvasItem and (n as CanvasItem).is_visible_in_tree():
		var s = n.get_script()
		var key: String = s.resource_path.get_file() if s != null and s.resource_path != "" else n.get_class()
		if s == null or s.resource_path == "":
			var p = n.get_parent()
			var ps = p.get_script() if p != null else null
			key += " (of %s)" % (ps.resource_path.get_file() if ps != null else (str(p.name) if p != null else ""))
			# (one with no script but something that draws on it: whose hand that is)
			var cs: Array = n.get_signal_connection_list("draw")
			if not cs.is_empty():
				var o = (cs[0]["callable"] as Callable).get_object()
				var os = o.get_script() if o != null else null
				key += " drawn by %s" % (os.resource_path.get_file() if os != null else "?")
			elif n.get_class() == "Node2D" and n.get_child_count() > 0:
				key += " with children"
		if not into.has(key):
			into[key] = []
		into[key].append(n)
	for c in n.get_children():
		_gather(c, into)
