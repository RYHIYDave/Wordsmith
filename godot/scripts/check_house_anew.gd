## FLOOR 14 ANEW, THE HOUSE OF QUIET, ITS PICTURES (`--only=houseanew --placesanew=14 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the
## same places as they are today). `--view=first,fight,great,hall`; `--at=x,y;x,y`: other places. `--part=walk`: every screen of the way, bare, its numbers
## by tools/solid_numbers.py. `--part=boss`: his entrance and the first of his fight. `--part=fall`: his death and what the vein does. `--part=film`: with
## --write-movie (tools/house_film.sh). The way it walks, fights and films is check_prison.gd's.
extends "res://scripts/check_prison.gd"

const Places := preload("res://scripts/places_anew.gd")
const SPOTS := {"first": Vector2(41.5, 13.5), "fight": Vector2(45.5, 60.5), "great": Vector2(44.5, 153.5), "hall": Vector2(47.5, 177.5)}
const CROWD := {
	"fight": [["patient", -2.0, -1.2], ["patient", 0.8, 2.2], ["patient", 2.4, 1.0], ["patient", -1.4, 2.4], ["orderly", 3.4, -1.0], ["patient", 0.2, -2.8], ["orderly", -3.6, 0.8], ["patient", 2.0, -2.6]],
}


func run(M, hero, dir: String) -> void:
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor14", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Places.ON.has(14) else "today"
	_m = M
	_h = hero
	_dir = dir
	print("HOUSE %s: %s" % [tag, "made" if M.prison_anew != null else "today's look"])
	match M._arg("part"):
		"walk":
			await _walk("floor14", tag)
			return
		"film":
			await _film_house()
			return
		"boss":
			await _boss_out(tag)
			return
		"fall":
			await _fall_out(tag)
			return
	var spots: Dictionary = SPOTS.duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var only: Array = Array(M._arg("view").split(",", false))
	var used: Array = []
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(1, 0) if v != "hall" else Vector2(0, -1)
		hero._place()
		var k := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
				# (who lies in his bed lies on)
				if m.world.distance_to(hero.world) < 20.0 and not (m.h2 != null and int((m.h2.get("a1") if m.h2.get("a1") is Dictionary else {}).get("bed", 0)) == 1):
					m.visible = false
					m.world = Vector2(8.5 + k % 8, 300.5 + k / 8)
					k += 1
		await M._wait(1.6)
		_quiet()
		hero.world = spots[v]
		for w in CROWD.get(v, []):
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == w[0] and not used.has(m) and not m.boss and int((m.h2.get("a1") if m.h2.get("a1") is Dictionary else {}).get("bed", 0)) == 0:
					used.append(m)
					m.visible = true
					m.world = spots[v] + Vector2(w[1], w[2])
					m.face = (hero.world - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		if v == "hall":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss:
					m.world = spots[v] + Vector2(-2.6, -3.4)
					m.state = "sleep"
					m._place()
			await M._wait(1.2)
		await M._wait(0.2 if v == "fight" else 0.1)
		await _keep("%s_%s" % [v, tag])
		_layers(false)
		await RenderingServer.frame_post_draw
		await _keep("%s_%s_bare" % [v, tag])
		print("HOUSE %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		_layers(true)
		if M.prison_anew != null:
			print("HOUSE %s: %s" % [v, M.prison_anew.held()])
	print("HOUSE DONE (%s)" % tag)


func _layers(v: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = v


func _calls() -> int:
	var c := 0
	for ty in [Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_TYPE_CANVAS]:
		c += _m.get_viewport().get_render_info(ty, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
	return c


func _his():
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss:
			return m
	return null


func _jpg(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_jpg("%s/%s.jpg" % [_dir, name], 0.92)


## His entrance (`--physicianintro=1`) and the first of his fight, a picture each 0.4 s.
func _boss_out(tag: String) -> void:
	var b = _his()
	_h.world = b.world + Vector2(3.0, 9.0) if _m.map.walkable(int(b.world.x + 3.0), int(b.world.y + 9.0)) else Vector2(48.5, 182.5)
	_h._place()
	await _m._wait(1.2)
	_go(_screen(b.world - _h.world))
	var most := 0
	for i in 44:
		if i == 6:
			_go(Vector2.ZERO)
		await _m._wait(0.4)
		_h.life = _h.max_life
		most = maxi(most, _calls())
		await _jpg("boss_%s_%02d" % [tag, i])
	print("HOUSE BOSS (%s): most draw calls %d; cine %s" % [tag, most, b.get("cine")])


## His death, and what the vein does after it; then the way on.
func _fall_out(tag: String) -> void:
	var b = _his()
	_h.world = b.world + Vector2(1.6, 2.4)
	_h._place()
	await _m._wait(3.0)
	_h.unhurt = true
	for i in 40:
		if not is_instance_valid(b) or b.dead:
			break
		b.life = 1.0
		b.hurt(500.0)
		await _m._wait(0.1)
	for i in 26:
		await _m._wait(0.3)
		if i % 2 == 0 or (i > 7 and i < 16):
			await _jpg("fall_%s_%02d" % [tag, i])
	print("HOUSE FALL: dead %s, the bulb burst %s" % [not is_instance_valid(b) or b.dead, _m.prison_anew != null and _m.prison_anew._burst_at >= 0.0])
	_h.world = Vector2(54.5, 193.0)
	_h._place()
	await _m._wait(1.5)
	await _jpg("wayon_%s" % tag)


## Where within `r` tiles of a place he stands most in a pane's light, foot to head.
func _in_pane(at: Vector2, r: float) -> Vector2:
	var P = _m.prison_anew
	var best := at
	var most := -1.0
	for j in range(-int(r * 5.0), int(r * 5.0) + 1):
		for i in range(-int(r * 5.0), int(r * 5.0) + 1):
			var w := at + Vector2(i, j) * 0.2
			if not _m.map.walkable(int(w.x), int(w.y)):
				continue
			var k := 0.0
			for z in 8:
				k += P.at_floor(w + P._fall_at(w) * (z * 0.19)).r
			k -= w.distance_to(at) * 0.05
			if k > most:
				most = k
				best = w
	return best


func _still(at: Vector2, r: float) -> void:
	var k := 0
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and m.world.distance_to(at) < r and int((m.h2.get("a1") if m.h2 != null and m.h2.get("a1") is Dictionary else {}).get("bed", 0)) == 0:
			m.world = Vector2(8.5 + k % 30, 300.5 + k / 30)
			m.state = "sleep"
			m._place()
			k += 1


## THE FILM: he comes in out of the rain; the long ward, its sleepers and a pack; the vein overhead, he goes with its beads; the passage, a second pack;
## the Theatre: his entrance (`--physicianintro=1`), and the first of his fight.
func _film_house() -> void:
	_h.unhurt = false
	# (a hero made for the floor, as the trials make him)
	var Save := preload("res://scripts/save.gd")
	Save.restore_run(_m, _m.trial_run("warrior", 14))
	_m.loot.derive()
	_m.loot.taught = true
	_h.walked = 500.0
	_h.life = _h.max_life
	# (nothing opens over the film: a word found shows itself in the bag at once)
	var shut := func():
		if is_instance_valid(_m) and _m._inv.visible:
			_m._inv.toggle()
			print("HOUSE FILM: the bag shut at %d" % Engine.get_frames_drawn())
	RenderingServer.frame_pre_draw.connect(shut)
	_still(Vector2(50, 100), 400.0)
	_h.world = Vector2(39.6, 14.5)
	_h._place()
	await _for(5.0)
	_quiet()
	_mark("in")
	await _for(1.6)
	# (into the light of a window: the water runs over the floor and over him)
	await _to(_in_pane(Vector2(43.0, 15.5), 3.0), false)
	await _for(3.2)
	await _to(Vector2(45.5, 18.0), false)
	await _for(0.3)
	_mark("ward")
	_pack(Vector2(44.5, 62.0), [["patient", 0, 0], ["patient", 1.6, 1.4], ["patient", -1.4, 1.8], ["orderly", 2.4, -0.8], ["patient", 0.4, 3.0], ["patient", 2.6, 2.6], ["orderly", -0.6, 4.2], ["patient", -2.0, 0.2]])
	_h.world = Vector2(45.5, 53.5)
	await _for(0.4)
	await _to(Vector2(44.5, 64.0), true, 13.0)
	_mark("vein")
	_h.world = Vector2(40.0, 142.5)
	await _for(0.8)
	await _to(Vector2(45.5, 142.5), false)
	await _to(Vector2(45.5, 151.0), false)
	await _for(1.0)
	_mark("second")
	_pack(Vector2(46.5, 156.0), [["patient", 0, 0], ["orderly", 1.6, 0.8], ["patient", -1.4, 0.6], ["patient", 0.4, 1.8], ["orderly", 2.6, -0.8]])
	_h.world = Vector2(45.0, 151.5)
	await _for(0.3)
	await _to(Vector2(48.5, 157.5), true, 12.0)
	_mark("hall")
	_still(Vector2(46, 168), 40.0)
	var b = _his()
	_h.world = Vector2(48.5, 160.5)
	await _for(0.5)
	# (toward him till his entrance takes the hero, and through it)
	var w := 0.0
	while w < 8.0 and b.cine != null and b.cine.waiting:
		_go(_screen(Vector2(49.5, 166.0) - _h.world if _h.world.y < 164.5 else b.world - _h.world))
		w += await _frame()
	_go(Vector2.ZERO)
	while b.cine != null and w < 24.0:
		w += await _frame()
	var t := 0.0
	while t < 11.0:
		if not is_instance_valid(b) or b.dead:
			break
		var d: Vector2 = b.world - _h.world
		# (he steps in, strikes, and stands off when something comes)
		var off: bool = fposmod(t, 3.4) > 2.5
		_go(_screen(-d + Vector2(d.y, -d.x) * 0.5) if off and d.length() < 5.0 else (_screen(d) if d.length() > 2.4 else Vector2.ZERO))
		if d.length() <= 2.8 and not off:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 2.8 and not off
		t += await _frame()
	# (the end of the fight brought near for the film: all but the last of his life taken; the hero's own blow fells him)
	while is_instance_valid(b) and not b.dead and t < 24.0:
		b.life = minf(b.life, b.max_life * 0.004)
		var d: Vector2 = b.world - _h.world
		_go(_screen(d) if d.length() > 2.0 else Vector2.ZERO)
		if d.length() <= 2.6:
			_h._turn(d.normalized())
		_h.auto_attack = d.length() <= 2.6
		t += await _frame()
	_h.auto_attack = false
	_go(Vector2.ZERO)
	print("HOUSE FILM: his fall, dead %s" % (not is_instance_valid(b) or b.dead))
	await _for(8.0)
	_mark("end")
	RenderingServer.frame_pre_draw.disconnect(shut)
	print("HOUSE FILM DONE")
