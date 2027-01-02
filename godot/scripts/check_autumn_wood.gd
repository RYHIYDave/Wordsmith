## THE HOLLOW WOOD IN AUTUMN, ITS PICTURE (`--only=autumnwood --autumnwood=1 --shots=<absolute dir> --phone=1266x585 --touch=1 --barefilm=1`; the same
## without `--autumnwood=1`: the same spot as it is today). The run through the portal is at level 9; he walks, by his own feet, past the little bridge at the wood's
## edge; four of those who live on this floor are set down near him, and come. Bare: nothing on the glass. `--at=x,y` where he is seen, `--from=x,y` where he sets out.
##   --part=fight   THIRTY OF THE FLOOR'S OWN ROUND HIM, awake, and he strikes: a picture every fifth of a second, <tag>_fight_<n>.png; how well each kind stands out
##   --part=film    its scenes one after another (`--scenes=walk,fight,clearing`), for --write-movie: what begins at which picture is printed (FILM <name> <picture>); he moves
##                  and strikes by himself; `--from=x,y` where he walks from. --part=stills: bare stills at `--spots=x,y;x,y;...`, nobody there
##                  (`--crowd=wolf:20,deer:5,firepot:5`, `--cls=warrior`, `--lay=floor9_n1`, `--at=x,y`, `--take=14`)
extends "res://scripts/check_all_places.gd"


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	hero.walked = 500.0
	M.loot.taught = true
	if M.quest610 != null:
		M.quest610.roll_taught = true
	M._touch.on = true
	NewFloor.on = true
	var tag := "wood" if Places.AUTUMN_WOOD else "today"
	M.portal = {"level": 9, "card": "pinewood", "deck": [], "last": "pinewood"}
	M.visit_keep = {"place": "floor9", "seed": 4242, "layout": M._arg("lay") if M._arg("lay") != "" else "floor9"}
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	if M.sight != null and M._arg("sight") != "1":
		M.sight.see_all()
	print("AUTUMNWOOD %s: %s, level %s; %s" % [tag, M.look.place if M.look != null else "?", M.portal.get("level"), M.prison_anew.get_script().resource_path.get_file() if M.prison_anew != null else "today's look"])
	if M._arg("part") == "fight":
		await _fight(tag)
		return
	if M._arg("part") == "film":
		await _film()
		return
	if M._arg("part") == "stills":
		await _spots(tag)
		return
	var at := _xy("at", Vector2(64.2, 48.6))
	var from := _xy("from", at + Vector2(-2.9, 2.9))
	var kinds := {}
	for m in M._monsters.list:
		if is_instance_valid(m):
			kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
	print("AUTUMNWOOD who lives here: %s" % kinds)
	# (nobody about but four of those who live here)
	var four: Array = []
	for want in (M._arg("who") if M._arg("who") != "" else "wolf,brute,wolf,dagger").split(","):
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss and m.kind == want and not four.has(m):
				four.append(m)
				break
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not four.has(m):
			M._monsters.take_off(m)
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	_h.world = from
	_h._turn((at - from).normalized())
	_h._place()
	_bare()
	await M._wait(1.6)
	var about := _spread([Vector2(-3.4, 5.6), Vector2(8.4, 4.8), Vector2(-6.6, 1.6), Vector2(-3.0, -1.4)])
	for i in four.size():
		var m = four[i]
		m.world = M._free_near(at + about[i])
		m.face = (at - m.world).normalized()
		m.state = "sleep"
		m._place()
		print("AUTUMNWOOD   %s at %s" % [m.kind, m.world])
	for i in 6:
		_calm()
		await M.get_tree().process_frame
	_go(_screen(at - from))
	var n := 0
	var shown := int(M._arg("shown")) if M._arg("shown") != "" else 15
	for i in 60:
		await RenderingServer.frame_post_draw
		_bare()
		if i % 2 == 1:
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%02d.png" % [_dir, tag, n])
			if n == shown:
				print("AUTUMNWOOD he is at %s; %d draws a frame; %s" % [_h.world, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), M.prison_anew.held() if M.prison_anew != null else ""])
				await _stand_out(four)
			n += 1
	_go(Vector2.ZERO)
	print("AUTUMNWOOD DONE %s, %d pictures" % [tag, n])


## (`--about=x,y;x,y;...`: where each of the four is set down, from the place he is seen at)
func _spread(as_told: Array) -> Array:
	var s: String = _m._arg("about")
	return Array(s.split(";")).map(func(q): return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))) if s != "" else as_told


func _xy(name: String, else_at: Vector2) -> Vector2:
	var s: String = _m._arg(name)
	return Vector2(float(s.get_slice(",", 0)), float(s.get_slice(",", 1))) if s != "" else else_at


## HOW WELL EACH BODY STANDS OUT: the same picture with it and without it; the middle lightness of its own dots, and of the ground round them (0 to 255).
func _stand_out(them: Array) -> void:
	_m.get_tree().paused = true
	# (their shades are no part of them)
	if _m.prison_anew != null and _m.prison_anew._cast != null:
		_m.prison_anew._cast.visible = false
	var whole := await _shot()
	for m in [_h] + them:
		if not is_instance_valid(m) or m._sprite == null:
			continue
		m._sprite.visible = false
		var without := await _shot()
		m._sprite.visible = true
		var mine: Array = []
		var floor_there: Array = []
		var at: Vector2 = m._sprite.get_global_transform_with_canvas().origin
		for y in range(maxi(0, int(at.y) - 120), mini(whole.get_height(), int(at.y) + 50)):
			for x in range(maxi(0, int(at.x) - 90), mini(whole.get_width(), int(at.x) + 90)):
				var a := whole.get_pixel(x, y)
				var b := without.get_pixel(x, y)
				if absf(a.r - b.r) + absf(a.g - b.g) + absf(a.b - b.b) > 0.03:
					mine.append(_light_of(a))
					floor_there.append(_light_of(b))
		if mine.size() < 40:
			continue
		mine.sort()
		floor_there.sort()
		print("AUTUMNWOOD   %s: %d dots, its middle %d (darkest fifth %d, lightest fifth %d), the ground behind it %d: %d apart" % [m.get("kind") if m != _h else "the hero", mine.size(), mine[mine.size() / 2], mine[mine.size() / 5], mine[mine.size() * 4 / 5], floor_there[floor_there.size() / 2], absi(mine[mine.size() / 2] - floor_there[floor_there.size() / 2])])
	if _m.prison_anew != null and _m.prison_anew._cast != null:
		_m.prison_anew._cast.visible = true
	_m.get_tree().paused = false


func _shot() -> Image:
	for i in 3:
		await RenderingServer.frame_post_draw
	return _m.get_viewport().get_texture().get_image()


static func _light_of(c: Color) -> int:
	return int((0.299 * c.r + 0.587 * c.g + 0.114 * c.b) * 255.0)


## THIRTY OF THEM AT ONCE, as a player has them: called up round him by the crowds' own hand, they close in, and he strikes.
func _fight(tag: String) -> void:
	var at := _xy("at", Vector2(70.0, 62.0))
	if _m._arg("cls") != "":
		_m.set_class(_m._arg("cls"), true)
	var mgr = _m._monsters
	for q in mgr.horde.crowds:
		q["state"] = "done"
	for m in mgr.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			mgr.take_off(m)
	_h.unhurt = true
	_h.world = _m._free_near(at)
	_h._place()
	await _m._wait(1.0)
	var all := _crowd()
	await _m._wait(1.2)
	var took := int(_m._arg("take")) if _m._arg("take") != "" else 14
	for k in took:
		_h.auto_attack = k % 4 != 3
		_h.auto_whirl = k % 4 == 3
		await _m._wait(0.2)
		_bare()
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/%s_fight_%02d.png" % [_dir, tag, k])
	_h.auto_attack = false
	_h.auto_whirl = false
	print("AUTUMNWOOD fight: %d standing, he is at %s, %d draws a frame; %s" % [all.filter(func(m): return is_instance_valid(m)).size(), _h.world, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), mgr.horde.crowds.size()])
	var some: Array = []
	for kind in ["wolf", "deer", "firepot"]:
		some.append_array(all.filter(func(m): return is_instance_valid(m) and m.kind == kind).slice(0, 3))
	await _stand_out(some)
	print("AUTUMNWOOD DONE %s fight, %d pictures" % [tag, took])


## The crowd of a fight, called up round him: who and how many by `--crowd=`.
func _crowd(hard := true) -> Array:
	var mgr = _m._monsters
	var told: String = _m._arg("crowd") if _m._arg("crowd") != "" else "wolf:20,deer:5,firepot:5"
	var all: Array = []
	var n := 0
	for part in told.split(","):
		var kind: String = part.get_slice(":", 0)
		var got := 0
		for i in 300:
			if got >= int(part.get_slice(":", 1)):
				break
			var far := (5.4 if kind == "firepot" else 3.6 if kind == "deer" else 2.2) + 0.36 * sqrt(float(i * 3))
			var p: Vector2 = _h.world + Vector2.from_angle((i + n * 7) * 2.39996) * far
			if mgr.clear(p.x, p.y, 0.3):
				var m = mgr.horde.one(kind, p, {"i": i})
				if m != null:
					if hard:
						m.life = 1e6
						m.max_life = 1e6
					m.state = "chase"
					all.append(m)
					got += 1
		n += got
		print("AUTUMNWOOD fight: %d of %s" % [got, kind])
	return all


func _alone() -> void:
	for q in _m._monsters.horde.crowds:
		q["state"] = "done"
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			_m._monsters.take_off(m)


func _set_down(at: Vector2) -> void:
	_h.world = _m._free_near(at)
	_h._place()
	await _for(0.8)
	_quiet()


## BARE STILLS of places nobody is at.
func _spots(tag: String) -> void:
	_alone()
	var n := 0
	for q in str(_m._arg("spots")).split(";"):
		await _set_down(Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
		_bare()
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_png("%s/%s_%s_%d.png" % [_dir, tag, _m.look.place if _m.look != null else "", n])
		n += 1
	print("AUTUMNWOOD DONE %s stills, %d pictures" % [tag, n])


## He fights by himself for so long: at whoever is nearest, a few steps one way and the other, now and then the held blow.
func _dance(secs: float, boss := false) -> void:
	var t := 0.0
	while t < secs:
		t += await _frame()
		var foe = null
		var bd := 30.0
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.dead and m.boss == boss and m.world.distance_to(_h.world) < bd:
				bd = m.world.distance_to(_h.world)
				foe = m
		if foe == null:
			_go(Vector2.ZERO)
			continue
		var to: Vector2 = foe.world - _h.world
		var beat := fposmod(t, 3.0)
		_h.auto_attack = beat < 2.2
		_h.auto_whirl = beat >= 2.2
		_go(_screen(to) if bd > 1.7 else _screen(to.rotated(1.4)) if fposmod(t, 1.4) < 0.4 else Vector2.ZERO)
	_h.auto_attack = false
	_h.auto_whirl = false
	_go(Vector2.ZERO)


func _film() -> void:
	var scenes: PackedStringArray = str(_m._arg("scenes") if _m._arg("scenes") != "" else "walk,fight,clearing").split(",")
	if _m._arg("cls") != "":
		_m.set_class(_m._arg("cls"), true)
	_h.unhurt = true
	if scenes.has("walk"):
		_alone()
		await _set_down(_xy("from", _m.map.start))
		_mark("walk")
		await _to(_xy("at", Vector2(62.0, 50.5)), false, 6.0)
		_go(Vector2.ZERO)
		_mark("walkend")
	if scenes.has("fight"):
		_alone()
		await _set_down(_xy("at", Vector2(62.0, 50.5)))
		for m in _crowd(false):
			m.life *= 3.0
			m.max_life *= 3.0
		_mark("fight")
		await _dance(9.0)
		_mark("fightend")
	if scenes.has("clearing"):
		_alone()
		var b := _boss_at()
		await _set_down(b + Vector2(5.5, -5.5))
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.boss:
				_m._monsters.wake(m)
		_mark("clearing")
		await _dance(14.0, true)
		_mark("clearingend")
	print("AUTUMNWOOD DONE film")
