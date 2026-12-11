## THE RUBBLING REDRAWN, CHECKED IN THE GAME (--only=rubbling2; act1/rubbling2.gd RUBBLING_REDRAW; art/rubbling2_*.ts, baked by
## tools/godot_bake_rubbling2.ts). On floor 6, at the phone's size: THE SWITCH off, its rubblings drawn from the game's own figure
## (`rubbling`); on, from the redrawn one (`rubbling4`), painted from four sides, every list as long on each and as long as the old one's.
## ITS RISE AND ITS BITE, the switch on: one rubbling, the hero (unhurt) near it: woken, it rises out of its pile (`emerge` from its first
## frame); its bite shown as `attack` from its first frame, snapping shut (the game's moment, 0.42 s: act1/rubbling.gd) on its snap's
## frame (13 of 25); no frame of it shown without its picture. Pictures: its pile, rising, rearing, snapping.
extends RefCounted

const Rubbling2 := preload("res://scripts/act1/rubbling2.gd")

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


func _rubblings() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "rubbling" and not m.dead and not m.champion:
			out.append(m)
	out.sort_custom(func(a, b): return a.words.size() < b.words.size() and not a.elite)
	return out


func _floor6(on: bool) -> Array:
	Rubbling2.RUBBLING_REDRAW = on
	Rubbling2.PARTIAL_OK = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor6", "down")
	await M._wait(1.0)
	return _rubblings()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 6)
	var ws := await _floor6(false)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == "rubbling"), "the switch off: %d rubblings on floor 6, drawn from the game's own figure (%s)" % [ws.size(), ws[0].art.name if not ws.is_empty() else "-"])
	var old = ws[0].art if not ws.is_empty() else null
	ws = await _floor6(true)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == Rubbling2.DRAWN and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure, painted from four sides" % ws.size())
	if ws.is_empty() or ws[0].art.name != Rubbling2.DRAWN:
		_finish()
		return
	var art = ws[0].art
	var ok := true
	var said := []
	for l in (Rubbling2.lists_of()["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				ok = false
				said.append("%s side %d: %d" % [nm, v, art.count(v, nm)])
		if old != null and old.has(nm) and old.count(0, nm) != art.count(0, nm):
			ok = false
			said.append("%s %d, the old rubbling's %d" % [nm, art.count(0, nm), old.count(0, nm)])
	_line(ok, "every list it has, on each of its four sides, as long, and as long as the old rubbling's%s" % ("" if ok else ": " + str(said)))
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
	h.world = M._free_near(m.world + f * 0.8)
	h.face = -f
	M.sight.see_all()
	m.wake_up()
	await M._wait(0.1)
	await _shot("%s/rubbling2_pile.png" % dir)
	var t := 0.0
	var began := false
	var first := -1
	var bit := -1
	var missing := 0
	var shot := {}
	var was := [0.0, 0.0]
	const HIT := 0.42
	var rose := ""
	var rose_first := -1
	while t < 12.0 and bit < 0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(m):
			break
		# (what it shows first, woken: its rise out of its pile)
		if rose == "" and m.state == "act":
			rose = m._list
			rose_first = int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if m._list == "emerge" and int(m._anim_t * 30.0) >= 10 and not shot.has("rise"):
			shot["rise"] = true
			await _shot("%s/rubbling2_rise.png" % dir)
		# (its bite made at once if it has not chosen it by a second and a half in)
		if t > 1.5 and not began and m.state != "act" and m.h2 != null:
			m.h2.start_act(m, m.h2.acts(), 0, h)
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			missing += 1
		if m.state == "act" and m._list == "attack":
			var at: float = float(m.h2.act["t"]) if m.h2 != null and m.h2.act != null else -1.0
			if not began:
				began = true
				first = fr
			if fr >= 7 and not shot.has("rear"):
				shot["rear"] = true
				await _shot("%s/rubbling2_rear.png" % dir)
			if at >= HIT and was[1] < HIT and was[1] >= 0.0:
				# (the frame its pictures were at as the bite came: their clock less how far past it the act's clock has run)
				bit = int(round((m._anim_t - (at - HIT)) * 30.0))
				await _shot("%s/rubbling2_snap.png" % dir)
			was = [m._anim_t, at]
	_line(rose == "emerge" and rose_first <= 1, "woken, it rises out of its pile, `emerge` from its first frame (%s %d)" % [rose, rose_first])
	_line(began and first <= 1, "its bite shown as `attack` from its first frame (%d)" % first)
	_line(bit >= 12 and bit <= 14, "its bite (the game's moment) on its snap's frame: %d (of 13)" % bit)
	_line(missing == 0, "no frame of it shown without its picture (%d missing)" % missing)
	_finish()


func _finish() -> void:
	Rubbling2.RUBBLING_REDRAW = false
	Rubbling2.PARTIAL_OK = false
	h.unhurt = false
	print("RUBBLING2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
