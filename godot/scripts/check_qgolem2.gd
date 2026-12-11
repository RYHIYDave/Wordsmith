## THE QUARRY GOLEM REDRAWN, CHECKED IN THE GAME (--only=qgolem2; act1/qgolem2.gd QG_REDRAW; art/qgolem2_*.ts, baked by
## tools/godot_bake_qgolem2.ts). On floor 6, at the phone's size:
##   THE SWITCH: off, its golems drawn from the game's own figure (`qgolem`); on, from the redrawn one (`qgolem4`), painted from four
##     sides, every list it has as long on each of them and as long as the old golem's.
##   ITS FIGHT, the switch on: one golem, the hero (unhurt) four tiles before it: its boulder roll and its hammer each shown as their
##     lists (`throw`, `attack`) from their first frame, its boulder drawn rolling down its lane (`rolling`, act1/marks.gd), no frame of
##     it shown without its picture. Pictures of it: standing, its boulder overhead, its boulder rolling, its hammer raised and landing.
extends RefCounted

const Qgolem2 := preload("res://scripts/act1/qgolem2.gd")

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


func _golems() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "qgolem" and not m.dead:
			out.append(m)
	# (a whole golem first, one with its boulder: not a half-cut one of the carvers', act1/quarry_carvers.gd half_cut; one with no words)
	out.sort_custom(func(a, b): return _rank(a) < _rank(b))
	return out


func _rank(m) -> int:
	var cut: bool = "carvers" in m and str(m.carvers) != ""
	return (100 if cut else 0) + (10 if m.elite or m.champion else 0) + m.words.size()


func _floor6(on: bool) -> Array:
	Qgolem2.QG_REDRAW = on
	Qgolem2.PARTIAL_OK = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor6", "down")
	await M._wait(1.0)
	return _golems()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 6)
	var gs := await _floor6(false)
	_line(not gs.is_empty() and gs.all(func(m): return m.art.name == "qgolem"), "the switch off: %d golems on floor 6, drawn from the game's own figure (%s)" % [gs.size(), gs[0].art.name if not gs.is_empty() else "-"])
	var old = gs[0].art if not gs.is_empty() else null
	gs = await _floor6(true)
	_line(not gs.is_empty() and gs.all(func(m): return m.art.name == Qgolem2.DRAWN and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure, painted from four sides" % gs.size())
	print("  (of the old golem's lists, not made yet: %s; ready %s)" % [Qgolem2.missing(), Qgolem2.ready()])
	if gs.is_empty() or gs[0].art.name != Qgolem2.DRAWN:
		_finish()
		return
	var art = gs[0].art
	var ok := true
	var said := []
	for l in (Qgolem2.lists_of()["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				ok = false
				said.append("%s side %d: %d" % [nm, v, art.count(v, nm)])
		if old != null and old.has(nm) and old.count(0, nm) != art.count(0, nm):
			ok = false
			said.append("%s %d, the old golem's %d" % [nm, art.count(0, nm), old.count(0, nm)])
	_line(ok, "every list it has, on each of its four sides, as long, and as long as the old golem's%s" % ("" if ok else ": " + str(said)))
	await _fight(gs[0], dir)
	_finish()


## ITS FIGHT: one golem, the rest out of the way, the hero four tiles before it.
func _fight(m, dir: String) -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(m)
	m.max_life = 100000.0
	m.life = 100000.0
	var f: Vector2 = m.face.normalized() if m.face.length() > 0.01 else Vector2(1, 0)
	h.world = M._free_near(m.world + f * 5.0)
	h.face = -f
	M.sight.see_all()
	m.wake_up()
	await M._wait(0.2)
	await _shot("%s/qgolem2_stand.png" % dir)
	var t := 0.0
	var lists := {}
	var first := {}
	var missing := 0
	var shots := {}
	var rolled := false
	while t < 16.0 and not (lists.has("throw") and lists.has("attack") and rolled and t > 3.0):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(m):
			break
		# (its boulder roll made at once if it has not chosen it by half a second in: where it stands may hide the hero from it)
		if t > 0.5 and not lists.has("throw") and m.state != "act" and m.h2 != null:
			m.h2.start_act(m, m.h2.acts(), 1, h)
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if not lists.has(m._list):
			lists[m._list] = true
			first[m._list] = fr
		if m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			missing += 1
		if m._list == "throw" and fr >= 26 and not shots.has("over"):
			shots["over"] = true
			await _shot("%s/qgolem2_overhead.png" % dir)
		if m._list == "throw" and fr >= 54 and not shots.has("roll"):
			shots["roll"] = true
			await _shot("%s/qgolem2_rolling.png" % dir)
		if m._list == "attack" and fr >= 22 and not shots.has("raised"):
			shots["raised"] = true
			await _shot("%s/qgolem2_raised.png" % dir)
		if m._list == "attack" and fr >= 30 and not shots.has("landed"):
			shots["landed"] = true
			await _shot("%s/qgolem2_landed.png" % dir)
		# (its boulder rolling: a mark of the boulder's with its picture shown, act1/marks.gd)
		for p in M._monsters.perils.list:
			if str(p.get("a1", "")) == "qgolem:boulder":
				var s = p.get("fx_stand")
				if s != null and is_instance_valid(s) and s.visible and s.texture != null:
					rolled = true
	print("  (lists shown: %s, each from frame %s; carvers %s)" % [lists.keys(), first, str(m.carvers) if "carvers" in m else "-"])
	_line(lists.has("throw") and int(first.get("throw", -1)) <= 1, "its boulder roll shown as `throw` from its first frame")
	_line(lists.has("attack") and int(first.get("attack", -1)) <= 1, "its hammer shown as `attack` from its first frame")
	_line(rolled, "its boulder drawn rolling down its lane from its own `rolling` list")
	_line(missing == 0, "no frame of it shown without its picture (%d missing)" % missing)


func _finish() -> void:
	Qgolem2.QG_REDRAW = false
	Qgolem2.PARTIAL_OK = false
	h.unhurt = false
	print("QGOLEM2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
