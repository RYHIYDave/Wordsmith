## FLOOR 15 ANEW, LOOKED AT (`--only=faces --placesanew=15 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the same places as they are today):
##   --view=first,fight,rows,hall     the stills (all, if none is named)
##   --at=x,y;x,y                     any other places
##   --part=walk                      every screen of the way from where he comes in to the Censor, without the HUD; the most draw calls of any
##   --part=work                      what is alive: the stroke, a window struck blind, the crowd, his own bust (told in numbers and pictures)
##   --part=film                      the film's walk (its frames are written by --write-movie)
extends RefCounted

const VIEWS := {"first": Vector2(108.6, 180.6), "fight": Vector2(109.6, 160.4), "rows": Vector2(60.7, 122.7), "hall": Vector2(28.6, 28.4)}
const PACK := [["inkling", -2.0, 1.2], ["inkling", 0.4, 2.9], ["inkling", 2.6, 1.7], ["scribe", -4.6, -1.2], ["bookwarden", 1.2, -2.2], ["bookwarden", 3.9, -1.2], ["scribe", 4.8, 3.4], ["inkling", -3.2, 3.6]]
const UP := [[0.9, 2.9], [9.7, -0.9], [4.9, 0.8], [-7.2, -1.2], [0.7, 5.9]]

var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor15", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag: String = "new" if M.prison_anew != null else "today"
	match M._arg("part"):
		"walk":
			await _walk(tag)
			return
		"work":
			await _work()
			return
		"film":
			await _film()
			return
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if M._arg("view") != "" and not M._arg("view").split(",").has(v):
			continue
		await _still(v, spots[v], tag)
	print("FACES DONE (%s)" % tag)


func _kinds(k: String) -> Array:
	return _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and (m.kind == k or str(m.kind).contains(k)))


func _away(at: Vector2) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			if m.world.distance_to(at) < 26.0:
				m.world = Vector2(110.5, 160.5) if at.distance_to(Vector2(110.5, 160.5)) > 40.0 else Vector2(24.5, 57.5)
				m._place()


func _quiet() -> void:
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}
	if _m.guide != null:
		_m.guide._speak = {}


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


func _calls() -> int:
	var vp: Viewport = _m.get_viewport()
	return vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)


func _bare(on: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = not on


func _still(v: String, at: Vector2, tag: String) -> void:
	_h.world = at
	_h.face = Vector2(1, 0) if v != "hall" else Vector2(-0.7, -0.7)
	_h._place()
	_away(at)
	await _m._wait(1.6)
	_quiet()
	if v == "rows":
		var inks := _kinds("inkling")
		for i in mini(UP.size(), inks.size()):
			inks[i].world = at + Vector2(UP[i][0], UP[i][1])
			inks[i].face = (at - inks[i].world).normalized()
			inks[i].rise(3.0, "rise")
			inks[i]._place()
			await _m._wait(0.16)
		_h.world = at - Vector2(1.5, 0)
		_h._place()
		await _m._wait(0.12)
		if tag == "new":
			for r in _m.prison_anew._runs:
				if r["faces"].size() == 9 and absf(float(r["faces"][0][1]) - 121.7) < 0.5:
					for f in r["faces"].slice(0, 5):
						_m.prison_anew._show("face%d" % int(f[4]), 3)
					r["i"] = 5
					r["t"] = 8.9
		_go(Vector2(32, 16).normalized())
	elif v == "hall":
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.boss:
				m.world = at + Vector2(-2.3, -3.1)
				m.face = (at - m.world).normalized()
				m.state = "chase"
				m._cd = 9.0
				m._place()
	elif v == "fight":
		var used: Array = []
		for w in PACK:
			for m in _kinds(w[0]):
				if not used.has(m) and not m.boss:
					used.append(m)
					m.world = at + Vector2(w[1], w[2])
					m.face = (at - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		print("FACES the pack: %d" % used.size())
	for i in 6:
		await _m._wait(0.07)
		await _shot("%s_%s_%d" % [v, tag, i])
	_go(Vector2.ZERO)
	print("FACES %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
	_bare(true)
	await RenderingServer.frame_post_draw
	await _shot("%s_%s_bare" % [v, tag])
	_bare(false)


func _way(from: Vector2, to: Vector2) -> Array:
	var map = _m.map
	var a: int = int(from.y) * map.w + int(from.x)
	var b: int = int(to.y) * map.w + int(to.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size() and q[i] != b:
		var c: int = q[i]
		i += 1
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n >= 0 and n < map.walk.size() and not came.has(n) and map.tiles[n] == 1 and (map.walk[n] != 0 or n == b):
				came[n] = c
				q.append(n)
	if not came.has(b):
		return []
	var out: Array = []
	var c := b
	while c != a:
		out.push_front(Vector2(c % map.w + 0.5, c / map.w + 0.5))
		c = came[c]
	return out


func _walk(tag: String) -> void:
	var way := _way(_m.map.start, Vector2(33.5, 35.5))
	_bare(true)
	var most := 0
	var where := Vector2.ZERO
	var k := 0
	for i in range(0, way.size(), 12):
		_h.world = way[i]
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
		await _m._wait(0.45)
		await _shot("walk_%s_%02d" % [tag, k])
		if _calls() > most:
			most = _calls()
			where = way[i]
		k += 1
	print("FACES WALK %s: %d tiles, %d screens; most draw calls %d, at %s" % [tag, way.size(), k, most, where])


func _go(d: Vector2) -> void:
	var t = _m._touch
	t.stick["active"] = d != Vector2.ZERO
	t.stick["ox"] = 88.0
	t.stick["oy"] = 226.0
	t.stick["dx"] = d.x * 40.0
	t.stick["dy"] = d.y * 40.0
	_h.auto_dir = d


func _screen(d: Vector2) -> Vector2:
	return Vector2((d.x - d.y) * 32.0, (d.x + d.y) * 16.0).normalized()


func _place_him(at: Vector2) -> void:
	_h.world = at
	_h._place()
	_away(at)
	_quiet()


## WHAT IS ALIVE, each looked at where it happens.
func _work() -> void:
	var P = _m.prison_anew
	if P == null:
		print("FACES WORK: the switch is off")
		return
	# the stroke, one face after another, in the first room
	_place_him(Vector2(110.0, 180.5))
	var run = null
	var struck: Array = []
	var last := -1
	for i in 26 * 30:
		await _m.get_tree().process_frame
		if run == null:
			for r in P._runs:
				if r["t"] > 0.0:
					run = r
		elif run["i"] != last:
			last = run["i"]
			struck.append(snappedf(P._t, 0.1))
		if i in [120, 270, 288, 294, 300]:
			await _shot("work_stroke_%03d" % i)
	print("FACES WORK stroke: %d faces taken in 26 s, at %s" % [struck.size() - 1, struck])
	# a window struck blind behind him
	_place_him(Vector2(106.5, 178.0))
	await _m._wait(0.5)
	for i in 60:
		_h.world = Vector2(106.5 + i * 0.14, 180.0)
		_h._place()
		await _m.get_tree().process_frame
	P._next_blind = 0.0
	for i in 5:
		await _m._wait(0.6)
		await _shot("work_blind_%d" % i)
	print("FACES WORK windows: %d of %d blind" % [P._panes.filter(func(q): return q["k"] > 0.0).size(), P._panes.size()])
	# a crowd out of a row
	_place_him(Vector2(60.7, 122.7))
	await _m._wait(1.0)
	var inks := _kinds("inkling")
	for i in 9:
		inks[i].world = Vector2(56.5 + i * 1.6, 123.2)
		inks[i].rise(1.2, "rise")
		inks[i]._place()
	for i in 6:
		await _m._wait(0.12)
		await _shot("work_crowd_%d" % i)
	print("FACES WORK crowd: %d runs let go" % P._runs.filter(func(r): return r["i"] >= r["faces"].size()).size())
	# his own
	_place_him(Vector2(30.5, 54.5))
	await _m._wait(1.0)
	await _shot("work_own_0")
	_h.world = Vector2(P._own["at"].x + 1.6, P._own["at"].y + 3.4)
	_h._place()
	for i in 6:
		await _m._wait(0.45)
		await _shot("work_own_%d" % (i + 1))
	print("FACES WORK own: %s at %s, step %d" % [P._own["key"], P._own["at"], P._movers[P._own["key"]]["shown"]])
	print("FACES WORK DONE")


func _film() -> void:
	pass
