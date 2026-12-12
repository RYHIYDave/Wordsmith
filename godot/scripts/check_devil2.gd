## THE DUST DEVIL REDRAWN, CHECKED IN THE GAME (--only=devil2; act1/devil2.gd DEVIL_REDRAW; art/devil2_*.ts, baked by
## tools/godot_bake_devil2.ts). On floor 8, at the phone's size: THE SWITCH off, its devils drawn from the game's own figure (`devil`);
## on, from the redrawn one (`devil4`), painted from four sides, every list as long on each and as long as the old one's.
## ITS TWISTER, the switch on: one devil, the hero (unhurt) before it: shown as `attack` from its first frame, bursting up (the game's
## moment, 0.867 s: act1/devil.gd) on its burst's frame (26), played through to its end, no frame of it shown without its picture.
## Pictures: standing, spinning up, the twister, its lightning.
extends RefCounted

const Devil2 := preload("res://scripts/act1/devil2.gd")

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


func _devils() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "devil" and not m.dead and not m.champion:
			out.append(m)
	out.sort_custom(func(a, b): return a.words.size() < b.words.size() and not a.elite)
	return out


func _floor8(on: bool) -> Array:
	Devil2.DEVIL_REDRAW = on
	Devil2.PARTIAL_OK = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor8", "down")
	await M._wait(1.0)
	return _devils()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 8)
	var ws := await _floor8(false)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == "devil"), "the switch off: %d devils on floor 8, drawn from the game's own figure (%s)" % [ws.size(), ws[0].art.name if not ws.is_empty() else "-"])
	var old = ws[0].art if not ws.is_empty() else null
	ws = await _floor8(true)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == Devil2.DRAWN and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure, painted from four sides" % ws.size())
	if ws.is_empty() or ws[0].art.name != Devil2.DRAWN:
		_finish()
		return
	var art = ws[0].art
	var ok := true
	var said := []
	for l in (Devil2.lists_of()["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				ok = false
				said.append("%s side %d: %d" % [nm, v, art.count(v, nm)])
		if old != null and old.has(nm) and old.count(0, nm) != art.count(0, nm):
			ok = false
			said.append("%s %d, the old devil's %d" % [nm, art.count(0, nm), old.count(0, nm)])
	_line(ok, "every list it has, on each of its four sides, as long, and as long as the old devil's%s" % ("" if ok else ": " + str(said)))
	var m = ws[0]
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != m:
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(m)
	m.max_life = 100000.0
	m.life = 100000.0
	var f: Vector2 = m.face.normalized() if m.face.length() > 0.01 else Vector2(1, 0)
	h.world = M._free_near(m.world + f * 1.0)
	h.face = -f
	M.sight.see_all()
	m.wake_up()
	await M._wait(0.1)
	await _shot("%s/devil2_stand.png" % dir)
	var t := 0.0
	var began := false
	var first := -1
	var bit := -1
	var last := -1
	var missing := 0
	var shot := {}
	var was := [0.0, 0.0]
	const HIT := 26.0 / 30.0
	while t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(m):
			break
		# (its twister made at once if it has not chosen it by a second in)
		if t > 1.0 and not began and m.state != "act" and m.h2 != null:
			m.h2.start_act(m, m.h2.acts(), 0, h)
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			missing += 1
		if began and (m.state != "act" or m._list != "attack"):
			break
		if m.state == "act" and m._list == "attack":
			var at: float = float(m.h2.act["t"]) if m.h2 != null and m.h2.act != null else -1.0
			if not began:
				began = true
				first = fr
			last = maxi(last, fr)
			if fr >= 18 and not shot.has("up"):
				shot["up"] = true
				await _shot("%s/devil2_spinup.png" % dir)
			if at >= HIT and was[1] < HIT and was[1] >= 0.0:
				# (the frame its pictures were at as it burst: their clock less how far past it the act's clock has run)
				bit = int(round((m._anim_t - (at - HIT)) * 30.0))
			if fr >= 34 and not shot.has("bolt"):
				shot["bolt"] = true
				await _shot("%s/devil2_bolt.png" % dir)
			if fr >= 70 and not shot.has("twister"):
				shot["twister"] = true
				await _shot("%s/devil2_twister.png" % dir)
			was = [m._anim_t, at]
	_line(began and first <= 1, "its twister shown as `attack` from its first frame (%d)" % first)
	_line(bit >= 25 and bit <= 27, "its burst (the game's moment) on its burst's frame: %d (of 26)" % bit)
	_line(last >= 150, "its twister played through to its end: to frame %d of 157" % (last + 1))
	_line(missing == 0, "no frame of it shown without its picture (%d missing)" % missing)
	_finish()


func _finish() -> void:
	Devil2.DEVIL_REDRAW = false
	Devil2.PARTIAL_OK = false
	h.unhurt = false
	print("DEVIL2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
