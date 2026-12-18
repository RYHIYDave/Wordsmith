## THE RED TROLL REDRAWN, CHECKED IN THE GAME (--only=guardian2 --shots=<dir>; act1/brute2.gd GUARDIAN_REDRAW, OFF until his yes;
## art/brute2_*.ts `guard`, baked by GUARD=1 tools/godot_bake_brute2.ts into assets/monsters/guardian4.*). On floor 1 (its two red
## trolls are champion brutes, figure "guardian"), at the phone's size:
##   THE SWITCH: off, drawn from the game's own figure (`guardian`), as he has always been; on, from the redrawn one (`guardian4`),
##     painted from four sides, every list the old guardian has, each as long on every side.
##   HIS BLOWS, the switch on and off, the same seconds: the hero (unhurt) set down on each of his four sides in turn (he turns to
##     him), then far off (his charge: its wind-up, run and stop), then close (his swing and his slam). Each blow's picture at the
##     moment the game lands it (its wind-up over): the swing's frame 18 (0.6 s), the slam's 25 or 26 (0.85 s); its list the one
##     monster_moves.gd PICTURE names. No frame of him without its picture. A picture of the screen every second frame (`film_*`).
extends RefCounted

const Brute2 := preload("res://scripts/act1/brute2.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func _guardians() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "brute" and m.champion and not m.dead:
			out.append(m)
	out.sort_custom(func(a, b): return a.words.size() < b.words.size())
	return out


func _floor1(on: bool, where := "floor1") -> Array:
	Brute2.GUARDIAN_REDRAW = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to(where, "down")
	await M._wait(1.0)
	return _guardians()


## (for his charge: where a red troll has a clear run at the hero as the game itself asks it, monster.gd _lane: of his floors, the
## first red troll with a straight run of 4 to 6 tiles from where he stands; the floor, and the hero's spot)
var lane_at := {}


func _lane_spot(m) -> Dictionary:
	for d in [4.0, 5.0, 6.0]:
		for a in 16:
			var f := Vector2.RIGHT.rotated(TAU * a / 16.0)
			var spot: Vector2 = m.world + f * d
			if not M._monsters.clear(spot.x, spot.y, 0.3):
				continue
			var was: Vector2 = h.world
			h.world = spot
			var ok: bool = not m._lane(d).is_empty()
			h.world = was
			if ok:
				return {"spot": spot, "d": d}
	return {}


func _find_lane(on: bool) -> Array:
	# (of his floors, the brightest place where a red troll has a clear run: the screen's middle measured with the hero there)
	if not lane_at.has("where"):
		var best := -1.0
		for where in ["floor1", "floor2", "floor7", "floor10"]:
			var gs := await _floor1(on, where)
			for m in gs:
				var at := _lane_spot(m)
				if at.is_empty():
					continue
				h.world = at["spot"]
				M.sight.see_all()
				await M._wait(0.4)
				await RenderingServer.frame_post_draw
				var img: Image = M.get_viewport().get_texture().get_image()
				var lum := 0.0
				var k := 0
				for y in range(int(img.get_height() * 0.3), int(img.get_height() * 0.7), 6):
					for x in range(int(img.get_width() * 0.35), int(img.get_width() * 0.65), 6):
						var c := img.get_pixel(x, y)
						lum += 0.3 * c.r + 0.59 * c.g + 0.11 * c.b
						k += 1
				lum /= maxf(1.0, k)
				print("  (a clear run on %s from %s: the screen's middle %.3f bright)" % [where, str(m.world.round()), lum])
				if lum > best:
					best = lum
					lane_at = {"where": where, "home": m.world, "d": at["d"], "bright": lum}
	if not lane_at.has("where"):
		return []
	var gs2 := await _floor1(on, lane_at["where"])
	gs2.sort_custom(func(a, b): return a.world.distance_to(lane_at["home"]) < b.world.distance_to(lane_at["home"]))
	for m in gs2:
		if not _lane_spot(m).is_empty():
			return [m]
	return []


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var gs := await _floor1(false)
	_line(not gs.is_empty() and gs.all(func(m): return m.art.name == "guardian"), "the switch off: %d red trolls on floor 1, drawn from the game's own figure (%s)" % [gs.size(), gs[0].art.name if not gs.is_empty() else "-"])
	gs = await _find_lane(false)
	print("  (his charge's run, the brightest found: %s, the hero %.0f tiles from him, %.3f bright)" % [lane_at.get("where", "none found"), lane_at.get("d", 0.0), lane_at.get("bright", 0.0)])
	if not gs.is_empty():
		await _fight(gs[0], dir, "off")
	gs = await _floor1(true)
	_line(not gs.is_empty() and gs.all(func(m): return m.art.name == Brute2.GUARD and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure (%s), painted from four sides" % [gs.size(), gs[0].art.name if not gs.is_empty() else "-"])
	print("  (of the old guardian's lists, not made yet: %s; ready %s)" % [Brute2.missing(Brute2.GUARD), Brute2.ready(Brute2.GUARD)])
	if gs.is_empty() or gs[0].art.name != Brute2.GUARD:
		_finish()
		return
	var art = gs[0].art
	var lists_ok := true
	var said := []
	for l in (Brute2.lists_of(Brute2.GUARD)["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				lists_ok = false
				said.append("%s side %d: %d frames" % [nm, v, art.count(v, nm)])
	_line(lists_ok, "every list he has, on each of his four sides, as long%s" % ("" if lists_ok else ": " + str(said)))
	_line(art.fps("idle") == 10.0 and art.fps("walk") == 16.0, "his stand at %d pictures a second, his walk at %d (the rulebook's 10 and 16)" % [art.fps("idle"), art.fps("walk")])
	var MMs = load("res://scripts/monster_moves.gd")
	_line(MMs.picture_of(Brute2.GUARD, "swing") == "swing" and MMs.picture_of(Brute2.GUARD, "slam") == "attack" and MMs.picture_of(Brute2.GUARD, "charge") == "chargeWind", "his swing shown as `swing`, his slam as `attack`, his charge's wind-up as `chargeWind` (monster_moves.gd PICTURE)")
	gs = await _find_lane(true)
	if gs.is_empty():
		gs = await _floor1(true)
	var seen: Dictionary = await _fight(gs[0], dir, "on")
	_line(seen.has("swing") and abs(int(seen["swing"]) - 18) <= 1, "his swing landed (the game's moment) on its blow's frame: %s (his 18)" % str(seen.get("swing", "-")))
	_line(seen.has("slam") and int(seen["slam"]) >= 24 and int(seen["slam"]) <= 26, "his slam landed on its blow's frame: %s (his 25 to 26)" % str(seen.get("slam", "-")))
	_line(seen.has("charge"), "his charge wound up, ran and stopped: %s" % str(seen.get("charge", "-")))
	_line(bool(seen.get("died", false)), "his death shown at the end of the film (`die`)")
	_line(int(seen.get("missing", 1)) == 0, "no frame of him shown without its picture (%s missing)" % str(seen.get("missing", "-")))
	_finish()


## One red troll, the rest out of the way: the hero on his four sides, then far, then close; his blows' frames as they land.
func _fight(m, dir: String, tag: String) -> Dictionary:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(m)
	m.max_life = 100000.0
	m.life = 100000.0
	M.sight.see_all()
	var home: Vector2 = m.world
	var spots := [Vector2(1.6, 0), Vector2(0, 1.6), Vector2(-1.6, 0), Vector2(0, -1.6)]
	h.world = M._free_near(home + spots[0])
	m.wake_up()
	var t := 0.0
	var k := 0
	var seen := {"missing": 0}
	var was_wind := ""
	var wind_list := ""
	var plan := 0
	var killed := false
	while t < 18.5:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		k += 1
		if not is_instance_valid(m):
			break
		# (at the end, his death: struck down where he stands, his fall shown)
		if t > 15.5 and not killed:
			killed = true
			m.life = 1.0
			m.hurt(1000.0)
			seen["died"] = m.dead
		# (the hero set about him: his four sides in turn, a second each; then far off; then close)
		var want := 0 if t < 1.0 else (1 if t < 2.0 else (2 if t < 3.0 else (3 if t < 4.0 else (4 if t < 9.0 else 5))))
		if want != plan:
			plan = want
			if plan < 4:
				h.world = M._free_near(m.world + spots[plan])
			elif plan == 4:
				# (where he has a clear run at the hero, found before: _find_lane; his charge's reach is 2.5 to 9 tiles)
				var at := _lane_spot(m)
				if not at.is_empty():
					h.world = at["spot"]
					print("  (%s: the hero %.0f tiles off, where he has a clear run, at %.1f s)" % [tag, at["d"], t])
				else:
					var f: Vector2 = m.face.normalized() if m.face.length() > 0.01 else Vector2(1, 0)
					h.world = M._free_near(m.world + f * 4.0)
			else:
				h.world = M._free_near(m.world + Vector2(1.4, 0.3))
		# (far off, and kept far off while he walks at him, till he charges: as a hero backing off would)
		if plan == 4 and not seen.has("charge") and m.state == "chase" and (h.world - m.world).length() < 3.2:
			var at2 := _lane_spot(m)
			if not at2.is_empty():
				h.world = at2["spot"]
		if plan == 4 and k % 30 == 0:
			var dd: float = (h.world - m.world).length()
			print("  (%s %.1f s: %s, the hero %.1f off, a clear run %s, sees %s, waits %s)" % [tag, t, m.state, dd, not m._lane(dd).is_empty(), M._monsters.sees(m.world, h.world), str(m._move_cd)])
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			seen["missing"] = int(seen["missing"]) + 1
		var rid: String = m._moves[m._move]["id"] if m._move >= 0 and m._move < m._moves.size() else ""
		if m.state == "windup":
			was_wind = rid
			wind_list = m._list
		elif was_wind != "":
			if was_wind == "charge":
				seen["charge"] = "wound up in `%s`, then `%s`" % [wind_list, m._list]
			elif not seen.has(was_wind):
				seen[was_wind] = fr
				print("  (%s: %s landed on its list `%s` frame %d, %.2f s in)" % [tag, was_wind, m._list, fr, t])
			was_wind = ""
		if k % 2 == 0 and dir != "":
			await _shot("%s/film_%s_%04d.png" % [dir, tag, k / 2])
	return seen


func _finish() -> void:
	Brute2.GUARDIAN_REDRAW = false
	h.unhurt = false
	print("GUARDIAN2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
