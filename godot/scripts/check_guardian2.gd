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
const Iso := preload("res://scripts/iso.gd")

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
	# (of his floors, the brightest place where a red troll has a clear run: floor 7, the Queen's Eyrie, out of doors, tried first
	# and again, as its lairs are laid anew each time it is entered; there he is filmed at once. Else the brightest of the rest, the
	# screen's middle measured with the hero there)
	lane_at = {}
	var best := -1.0
	for where in ["floor7", "floor7", "floor7", "floor7", "floor1", "floor2", "floor10"]:
		if where != "floor7" and lane_at.has("where") and lane_at["where"] == "floor7":
			break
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
			if where == "floor7":
				lane_at = {"where": where, "home": m.world, "d": at["d"], "bright": lum}
				return [m]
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


var off_seen := {}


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
		off_seen = await _fight(gs[0], dir, "off")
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
	# (FORCE: the swing's answer at its three strengths, from the game's own call (Brute2.landed), the hero stood free: held, kicked,
	# the knock asked of him)
	var hs: Array = []
	for k in [1, 2, 3]:
		Brute2.SWING_STRENGTH = k
		h._kick = 0.0
		h._knock = Vector2.ZERO
		Brute2.landed(gs[0], h, "swing", Vector2.RIGHT)
		var fxs = gs[0].mgr.fx
		var held_s: float = float(fxs.freeze) if fxs != null else 0.0
		hs.append(snappedf((h._knock as Vector2).length() * 20.0, 0.1))
		print("  (FORCE swing at strength %d, from the game: held %s s, kicked %s, the hero knocked %s game px)" % [k, str(snappedf(held_s, 0.001)), str(h._kick), str(hs[-1])])
		await M.get_tree().create_timer(0.5, true, false, true).timeout
	Brute2.SWING_STRENGTH = 3
	var hs_line: bool = hs.size() == 3 and hs[1] >= hs[0] * 1.2 - 0.05 and hs[2] >= hs[1] * 1.2 - 0.05
	Brute2.force_n = 0
	Brute2.last_force = {}
	var seen: Dictionary = await _fight(gs[0], dir, "on")
	_line(seen.has("swing") and abs(int(seen["swing"]) - 18) <= 1, "his swing landed (the game's moment) on its blow's frame: %s (his 18)" % str(seen.get("swing", "-")))
	_line(seen.has("slam") and int(seen["slam"]) >= 24 and int(seen["slam"]) <= 26, "his slam landed on its blow's frame: %s (his 25 to 26)" % str(seen.get("slam", "-")))
	_line(seen.has("charge"), "his charge wound up, ran and stopped: %s" % str(seen.get("charge", "-")))
	_line(bool(seen.get("died", false)), "his death shown at the end of the film (`die`)")
	_line(int(seen.get("missing", 1)) == 0, "no frame of him shown without its picture (%s missing)" % str(seen.get("missing", "-")))
	# (FORCE: his blows answered by the game, from what the game did: held, kicked, the hero knocked; 20 game px a tile)
	var F: Dictionary = seen.get("force", {})
	for b in ["swing", "slam", "charge"]:
		var f: Dictionary = F.get(b, {})
		var want: Dictionary = Brute2.FORCE[b]
		_line(not f.is_empty() and f["hold"] >= float(want["hold"]) - 0.001 and f["kick"] >= float(want["kick"]) - 0.01 and f["px"] >= float(want["throw"]) * 20.0 - 2.0,
			"FORCE %s on the hero: held %s s, kicked %s, knocked %s game px, went %s (wanted %.2f s, %.0f, %.0f px)" % [b, str(f.get("hold", "-")), str(f.get("kick", "-")), str(f.get("px", "-")), str(f.get("went", "-")), want["hold"], want["kick"], float(want["throw"]) * 20.0])
	_line(hs_line, "FORCE swing's throw at strengths 1, 2, 3: %s game px (each a fifth further at least)" % str(hs))
	_line(int(off_seen.get("forced", 0)) == 0, "with the switch off, none of his blows answered so (FORCE landed %d times)" % int(off_seen.get("forced", 0)))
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
	# (THE FILM STAGED SO HIS MOVES ARE SEEN, the dispatcher's word of 18 Dec: not the hero against him all the while. The hero
	# still, dead ahead of him at the edge of his reach, not striking, while he winds up and lands a swing and a slam on him; then
	# down a clear lane for one charge; then close, cutting him down; his death and the dropped club in view. Plans 0 to 3, the
	# hero on each of his four sides, are kept for a film that wants them)
	var reach: float = m._reach() + 0.3
	var near: float = clampf(reach - 0.15, 1.2, 1.9)
	var spots := [Vector2(near, 0), Vector2(0, near), Vector2(-near, 0), Vector2(0, -near)]
	# (he faces the hero before he wakes: the hero set dead ahead of him first; his four sides are in the big film)
	# (beside him on the screen, not above or below him there, where the two would overlap: world (1, -1) is the screen's right)
	var side := Vector2(1, -1).normalized()
	if not M._monsters.clear(home.x + side.x * near, home.y + side.y * near, 0.3):
		side = -side
	var ahead: Vector2 = M._free_near(home + side * near)
	h.world = ahead
	m.wake_up()
	var t := 0.0
	var k := 0
	var seen := {"missing": 0}
	var was_wind := ""
	var wind_list := ""
	var plan := 4
	var since := 0.0
	var killed := false
	var forced := Brute2.force_n
	var where: Array = []
	var thrown := {}
	seen["force"] = {}
	seen["forced"] = 0
	print("  (%s: the hero still, %.1f tiles off him, beside him on the screen, from the start)" % [tag, near])
	while t < 34.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		since += dt
		k += 1
		if not is_instance_valid(m):
			break
		var next := plan
		if plan < 4 and since > 0.8:
			next = plan + 1
		elif plan == 4 and ((seen.has("swing") and seen.has("slam") and m.state != "windup" and m.state != "recover") or since > 12.0):
			next = 5
		elif plan == 5 and ((seen.has("charge") and m.state != "charge" and m.state != "windup" and since > 1.0) or since > 10.0):
			next = 6
		elif plan == 6 and killed and since > 3.5:
			break
		if next != plan:
			plan = next
			since = 0.0
			if plan < 4:
				h.world = M._free_near(m.world + spots[plan])
			elif plan == 4:
				# (beside him on the screen, at the edge of his reach: still, not striking; he turns to face him)
				ahead = M._free_near(m.world + side * near)
				h.world = ahead
				print("  (%s: the hero still, %.1f tiles dead ahead of him, at %.1f s)" % [tag, near, t])
			elif plan == 5:
				var at := _lane_spot(m)
				if not at.is_empty():
					h.world = at["spot"]
					print("  (%s: the hero %.0f tiles off, where he has a clear run, at %.1f s)" % [tag, at["d"], t])
			else:
				h.world = M._free_near(m.world + side * 1.1)
				print("  (%s: the hero closes and cuts him down, at %.1f s)" % [tag, t])
		# (FORCE: a blow answered: what the game held and kicked, and how far the hero went from where he stood when it landed)
		if Brute2.force_n != forced:
			forced = Brute2.force_n
			seen["forced"] = int(seen["forced"]) + 1
			var L: Dictionary = Brute2.last_force
			var fxn = m.mgr.fx
			# (what was asked of the game, read where the game took it: its hold still running, the hero's kick still on the screen)
			var held: bool = fxn != null and (float(fxn.freeze) > 0.0 or bool(fxn.get("_held")))
			thrown = {"blow": L["blow"], "from": L["from"], "t": 0.0, "hold": float(L["hold"]) if held else 0.0, "kick": float(L["kick"]) if float(h._kick) > 0.0 else 0.0, "knock": snappedf((h._knock as Vector2).length() * 20.0, 0.1)}
		if not thrown.is_empty():
			thrown["t"] = float(thrown["t"]) + dt
			if float(thrown["t"]) >= 0.3:
				var px := snappedf((h.world - Vector2(thrown["from"])).length() * 20.0, 0.1)
				if not (seen["force"] as Dictionary).has(thrown["blow"]):
					seen["force"][thrown["blow"]] = {"hold": thrown["hold"], "kick": thrown["kick"], "px": thrown["knock"], "went": px}
					print("  (%s: FORCE %s: held %s s, kicked %s, the hero knocked %s game px; he went %s, as far as the floor let him)" % [tag, thrown["blow"], thrown["hold"], thrown["kick"], thrown["knock"], px])
				ahead = h.world
				thrown = {}
		# (still where he was set, while the blows come; let go while a blow throws him)
		if plan == 4 and thrown.is_empty():
			h.world = ahead
		# (far off, and kept far off while he walks at him, till he charges: as a hero backing off would)
		if plan == 5 and not seen.has("charge") and m.state == "chase" and (h.world - m.world).length() < 3.2:
			var at2 := _lane_spot(m)
			if not at2.is_empty():
				h.world = at2["spot"]
		# (his charge set off down its lane: the hero stood ON it, where the run reaches him, until it has struck; the main chat's of 19
		# Dec 2026: a first run missed twice, the hero beside the lane where he happened to stand. The game is not touched: only where
		# the check stands its hero)
		if plan == 5 and thrown.is_empty():
			var ch = m.get("_charge")
			if ch is Dictionary and not (ch as Dictionary).is_empty() and not bool(ch.get("hit", false)):
				var a0: Vector2 = ch["a"]
				var b0: Vector2 = ch["b"]
				var ab := b0 - a0
				if ab.length() > 0.01:
					var u := clampf((h.world - a0).dot(ab) / ab.length_squared(), 0.0, 1.0)
					h.world = a0 + ab * u
					# (once he runs: the hero just inside his reach along his run (monster.gd: struck within r + HERO_R + 0.15), so that a
					# run cut short, by a step the floor refuses or its time, still strikes; the second of today's misses was so)
					if m.state == "charge":
						var f := ab / ab.length()
						if (h.world - m.world).dot(f) > float(m.r) + 0.3:
							h.world = m.world + f * (float(m.r) + 0.3)
		# (cut down: struck till he falls; if the hero's blows have not felled him in two seconds, felled where he stands)
		if plan == 6 and not killed:
			h.auto_attack = true
			if since > 0.3 and m.life > 3.0:
				m.life = 3.0
			if m.dead or since > 2.0:
				if not m.dead:
					m.life = 1.0
					m.hurt(1000.0)
				killed = true
				seen["died"] = m.dead
				# (and steps back off him, so his fall and the dropped club are seen)
				h.world = M._free_near(m.world + side * 2.6)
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
				print("  (%s: %s landed on its list `%s` frame %d, %.2f s in, film frame %d)" % [tag, was_wind, m._list, fr, t, k])
				# (what the game does to the hero as it lands, today and with the switch: his flash, the screen's kick, the hold)
				var fxh = m.mgr.fx
				print("  (%s: %s on the hero: his flash %.2f s, the screen kicked %.2f, the game held %.3f s)" % [tag, was_wind, float(h._flash), float(h._kick), float(fxh.freeze) if fxh != null else 0.0])
			was_wind = ""
		# (every frame of the film with the switch on, for the full films of his attacks: docs/art/attacks/guardian)
		if dir != "" and (tag == "on" or k % 2 == 0):
			await _shot("%s/film_%s_%04d.png" % [dir, tag, k if tag == "on" else k / 2])
			if tag == "on":
				# (where he and the hero stand on the screen in each frame, and the canvas's zoom: to cut the films round them)
				var xf: Transform2D = M.get_viewport().get_canvas_transform()
				var ms: Vector2 = xf * Iso.to_screen(m.world.x, m.world.y)
				var hsn: Vector2 = xf * Iso.to_screen(h.world.x, h.world.y)
				where.append({"k": k, "troll": [ms.x, ms.y], "hero": [hsn.x, hsn.y], "zoom": xf.x.x, "list": m._list, "freeze": float(m.mgr.fx.freeze) if m.mgr.fx != null else 0.0})
	if dir != "" and tag == "on":
		var fw := FileAccess.open("%s/film_on.json" % dir, FileAccess.WRITE)
		fw.store_string(JSON.stringify(where))
		fw.close()
	return seen


func _finish() -> void:
	Brute2.GUARDIAN_REDRAW = false
	h.unhurt = false
	print("GUARDIAN2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
