## THE EYESPAWN REDRAWN, CHECKED IN THE GAME (--only=spawn2; act1/spawn2.gd SPAWN_REDRAW; art/eyespawn2_*.ts, baked by
## tools/godot_bake_eyespawn2.ts). On floor 10, at the phone's size: THE SWITCH off, its eyespawn drawn from the game's own figure
## (`spawn`); on, from the redrawn one (`spawn4`), painted from four sides, every list as long on each and as long as the old one's.
## ITS LASH, the switch on: one eyespawn, the hero (unhurt) before it: shown as `attack` from its first frame, its arm across before
## it (the game's moment, 16/30 s: act1/spawn.gd) on its strike's frame (16). ITS GOLD GAZE: shown as `gaze` from its first frame,
## turned to one of the floor's four ways and drawn from the side whose pictures burn along that way (spawn.gd picture_way: its beam
## painted along its forward), its beam on the game's moment (1.0 s) on its frame (30), played through. No frame of it shown without
## its picture. Pictures: standing, lashing, gathering its gaze, burning.
extends RefCounted

const Spawn2 := preload("res://scripts/act1/spawn2.gd")
const SpawnRules := preload("res://scripts/act1/spawn.gd")

var M
var h
var dir_ := ""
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


func _spawns() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "spawn" and not m.dead and not m.champion:
			out.append(m)
	out.sort_custom(func(a, b): return a.words.size() < b.words.size() and not a.elite)
	return out


func _floor10(on: bool) -> Array:
	Spawn2.SPAWN_REDRAW = on
	Spawn2.PARTIAL_OK = on
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor10", "down")
	await M._wait(1.0)
	return _spawns()


func run(main, hero, dir: String) -> void:
	M = main
	dir_ = dir
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 10)
	var ws := await _floor10(false)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == "spawn"), "the switch off: %d eyespawn on floor 10, drawn from the game's own figure (%s)" % [ws.size(), ws[0].art.name if not ws.is_empty() else "-"])
	var old = ws[0].art if not ws.is_empty() else null
	ws = await _floor10(true)
	_line(not ws.is_empty() and ws.all(func(m): return m.art.name == Spawn2.DRAWN and m.art.sides == 4), "the switch on: %d of them, drawn from the redrawn figure, painted from four sides" % ws.size())
	if ws.is_empty() or ws[0].art.name != Spawn2.DRAWN:
		_finish()
		return
	var art = ws[0].art
	var ok := true
	var said := []
	for l in (Spawn2.lists_of()["lists"] as Array):
		var nm: String = l["name"]
		for v in 4:
			if art.count(v, nm) == 0 or art.count(v, nm) != art.count(0, nm):
				ok = false
				said.append("%s side %d: %d" % [nm, v, art.count(v, nm)])
		if old != null and old.has(nm) and old.count(0, nm) != art.count(0, nm):
			ok = false
			said.append("%s %d, the old eyespawn's %d" % [nm, art.count(0, nm), old.count(0, nm)])
	_line(ok, "every list it has, on each of its four sides, as long, and as long as the old eyespawn's%s" % ("" if ok else ": " + str(said)))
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
	await _shot("%s/spawn2_stand.png" % dir)
	var r := await _act(m, 0, "attack", 16.0 / 30.0, {6: "spawn2_rear", 16: "spawn2_lash"})
	_line(r["began"] and r["first"] <= 1, "its lash shown as `attack` from its first frame (%d)" % r["first"])
	_line(r["bit"] >= 15 and r["bit"] - int(r["step"]) <= 17, "its arm across before it (the game's moment) on its strike's frame: %d (of 16; the frame's step %d)" % [r["bit"], r["step"]])
	var missing: int = r["missing"]
	await M._wait(0.8)
	h.world = M._free_near(m.world + f * 1.5)
	r = await _act(m, 1, "gaze", 1.0, {18: "spawn2_gather", 40: "spawn2_beam"})
	_line(r["began"] and r["first"] <= 1, "its gaze shown as `gaze` from its first frame (%d)" % r["first"])
	var fc: Vector2 = r["face"]
	var way: Vector2 = SpawnRules.picture_way(fc)
	var want := {Vector2(1, 0): 0, Vector2(0, -1): 1, Vector2(0, 1): 2, Vector2(-1, 0): 3}
	var side: int = int(m.art.side_of(fc.x, fc.y)[0])
	_line(fc.distance_to(way) < 0.01 and want.has(way) and side == int(want[way]), "its gaze turned to one of the floor's four ways (%s), drawn from the side whose beam burns along it (%d)" % [str(fc), side])
	_line(r["bit"] >= 29 and r["bit"] - int(r["step"]) <= 31, "its beam (the game's moment, 1.0 s) on its frame: %d (of 30; the frame's step %d)" % [r["bit"], r["step"]])
	_line(r["last"] >= 60, "its gaze played through to its end: to frame %d of 67" % (r["last"] + 1))
	missing += int(r["missing"])
	_line(missing == 0, "no frame of it shown without its picture (%d missing)" % missing)
	_finish()


## Its act `i` made at once (if it has not chosen it), shown as list `list`: its first frame, the frame its pictures were at at the
## act's moment `HIT`, the last frame shown, frames shown without a picture, the way it faced; pictures at frames `shots`.
func _act(m, i: int, list: String, HIT: float, shots: Dictionary) -> Dictionary:
	var t := 0.0
	var began := false
	var first := -1
	var bit := -1
	var last := -1
	var missing := 0
	var face := Vector2.ZERO
	var step := 0
	var took := {}
	var was := [0.0, -1.0]
	while t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(m):
			break
		if not began and m.state != "act" and m.h2 != null and t > 0.3:
			m.h2.start_act(m, m.h2.acts(), i, h)
		var fr := int(m._anim_t * m.art.fps(m._list)) if m.art.has(m._list) else -1
		if t > 0.25 and m.visible and m._sprite != null and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
			missing += 1
		if began and (m.state != "act" or m._list != list):
			break
		if m.state == "act" and m._list == list:
			var at: float = float(m.h2.act["t"]) if m.h2 != null and m.h2.act != null else -1.0
			if not began:
				began = true
				first = fr
				face = m.face
			last = maxi(last, fr)
			if at >= HIT and was[1] < HIT and was[1] >= 0.0:
				# (the frame its pictures were at at the act's moment: their clock less how far past it the act's clock has run)
				bit = int(round((m._anim_t - (at - HIT)) * m.art.fps(list)))
				# (its picture clock may have run on by this frame's step past the act's on a slow machine: that step allowed)
				step = int(round(M.get_process_delta_time() * m.art.fps(list)))
			was = [m._anim_t, at]
			# (its pictures taken after: waiting for one lets the game run on)
			for k in shots:
				if fr >= int(k) and not took.has(k):
					took[k] = true
					await _shot("%s/%s.png" % [dir_, shots[k]])
					was = [m._anim_t, float(m.h2.act["t"]) if m.h2 != null and m.h2.act != null else -1.0]
	return {"began": began, "first": first, "bit": bit, "step": step, "last": last, "missing": missing, "face": face}


func _finish() -> void:
	Spawn2.SPAWN_REDRAW = false
	Spawn2.PARTIAL_OK = false
	h.unhurt = false
	print("SPAWN2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
