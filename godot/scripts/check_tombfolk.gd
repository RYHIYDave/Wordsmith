## THE PYRAMID'S FIVE, THEIR STILLS stood in the running pyramid, beside the hero, under the real camera (`--only=tombfolk --desert=1
## --place=pyramid_floor --stills=<dir of tools/tomb_look.ts> --shots=<dir> --phone=1266x585 --touch=1 [--scene=mummies,...]`).
## Pictures only: nothing here fights. It needs the pyramid's floor (art/desert-pyramid) beside it: without it, it says so.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BUILDS := ["bare", "gilded", "onearm", "dragger", "shroud"]
var M
var h
var P
var dir := ""
var from := ""
var _tex := {}
var _at := {}
var _here: Array = []
var _blot: GradientTexture2D


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	from = M._arg("stills")
	M.loot.taught = true
	h.walked = 9999.0
	await M._wait(0.5)
	P = M.get("pyramid")
	if P == null or from == "":
		print("TOMBFOLK WRONG: no pyramid here (--desert=1 --place=pyramid_floor, with art/desert-pyramid), or no --stills")
		return
	_at = JSON.parse_string(FileAccess.get_file_as_string(from + "/stills.json"))
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
	g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.8), Color(1, 1, 1, 0)])
	_blot = GradientTexture2D.new()
	_blot.gradient = g
	_blot.fill = GradientTexture2D.FILL_RADIAL
	_blot.fill_from = Vector2(0.5, 0.5)
	_blot.fill_to = Vector2(1.0, 0.5)
	h.unhurt = true
	for id in P._packs:
		P._packs[id]["how"] = "wait"
	await M._wait(4.5)
	# (the first mirror put right: the sun lies through the second hall)
	for n in 5:
		if int(P._mirrors[0]["i"]) != int(P._mirrors[0]["right"]):
			P.struck(P._mirrors[0]["at"], 0.5)
			await M._wait(0.7)
	var only: PackedStringArray = str(M._arg("scene")).split(",", false)
	for s in ["mummies", "scarabs", "cobras", "priests", "brothers", "risen", "hand", "down", "behind", "forty"]:
		if only.is_empty() or s in only:
			await call("_" + s)
			await _snap(s)
	print("TOMBFOLK DONE")


func _snap(name: String) -> void:
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.visible = false
			m.world = Vector2(3, 3)
			m.position = Iso.to_screen(3.0, 3.0)
			m.process_mode = Node.PROCESS_MODE_DISABLED
	P._stream(true)
	h.life = h.max_life
	await M._wait(0.8)
	await M._snap_plain("%s/%s.png" % [dir, name])
	for s in _here:
		s.queue_free()
	_here = []


func _go(p: Vector2) -> void:
	h.world = p
	h.home = p


## One of them at `off` tiles from him (its shadow under it, `wide` tiles across); `low`: laid on the floor, under everybody.
func _put(name: String, off: Vector2, wide := 0.8, low := false) -> void:
	if not _tex.has(name):
		_tex[name] = ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [from, name]))
	var a: Dictionary = _at[name]
	var w: Vector2 = h.world + off
	var on := Iso.to_screen(w.x, w.y)
	if low:
		var f := Sprite2D.new()
		f.texture = _tex[name]
		f.centered = false
		f.position = on.round() - Vector2(a["ax"], a["ay"])
		P._ground.add_child(f)
		_here.append(f)
		return
	if wide > 0.0:
		var b := Sprite2D.new()
		b.texture = _blot
		b.position = on
		b.scale = Vector2(wide * 50.0, wide * 25.0) / 64.0
		b.modulate = Color(0.05, 0.02, 0.08, 0.6)
		P._ground.add_child(b)
		_here.append(b)
	_here.append(P._stand(_tex[name], [0, 0, a["w"], a["h"], -float(a["ax"]), -float(a["ay"])], on, w.x + w.y))


func _mummies() -> void:
	_go(Vector2(71.5, 60.2))
	for q in [["bare_lunge_f", -1.55, 0.1], ["gilded_lunge_b", 0.15, 1.6], ["onearm_lunge_fl", 0.0, -1.7], ["shroud_lunge_bl", 1.65, 0.0],
			["dragger_stand_f", -4.4, -0.6], ["gilded_stand_f", -3.4, 2.0], ["shroud_stand_f", -4.6, -3.0], ["bare_stand_fl", -1.4, -4.4], ["onearm_stand_fl", 1.0, -4.2], ["gilded_stand_fl", 3.2, -4.6],
			["bare_stand_bl", 4.4, -1.4], ["dragger_stand_b", -1.4, 4.6], ["shroud_stand_b", 1.2, 4.3], ["onearm_stand_bl", 4.4, 1.4], ["bare_stand_b", 3.6, 3.4]]:
		_put("mummy_" + q[0], Vector2(q[1], q[2]))


func _scarabs() -> void:
	_go(Vector2(71.5, 60.2))
	_put("scarabs_wave_f", Vector2(-1.5, 0.0), 1.7)
	_put("scarabs_wave_bl", Vector2(3.6, 0.4), 1.7)
	_put("scarabs_run_f", Vector2(-4.4, -2.6), 0.0)
	_put("scarabs_run_fl", Vector2(1.2, -4.4), 0.0)
	_put("scarabs_run_b", Vector2(-1.4, 4.2), 0.0)


func _cobras() -> void:
	_go(Vector2(71.5, 60.2))
	_put("cobra_out_f", Vector2(-3.1, 0.0), 1.0)
	_put("cobra_out_b", Vector2(0.3, 3.3), 1.0)
	_put("cobra_rear_f", Vector2(-3.4, -3.0), 1.0)
	_put("cobra_jar_fl", Vector2(-0.2, -4.6), 0.9)
	_put("cobra_rear_fl", Vector2(2.6, -4.0), 1.0)
	_put("cobra_rear_bl", Vector2(4.0, -0.4), 1.0)
	_put("cobra_jar_f", Vector2(-4.4, 0.6), 0.9)
	_put("cobra_rear_b", Vector2(3.0, 3.4), 1.0)


func _priests() -> void:
	_go(Vector2(71.5, 60.2))
	_put("sign", Vector2.ZERO, 0.0, true)
	_put("priest_call_f", Vector2(-4.2, -0.2), 0.9)
	_put("priest_stand_fl", Vector2(-1.4, -4.6), 0.9)
	_put("priest_raise_fl", Vector2(4.6, -3.0), 0.9)
	_put("priest_call_b", Vector2(-0.4, 4.0), 0.9)
	_put("priest_stand_b", Vector2(5.2, 2.2), 0.9)
	_put("priest_stand_f", Vector2(-4.4, 3.0), 0.9)


## He among his brothers along the painted wall, in the second hall; the hero just past him.
const ROW := [[62.6, 3], [65.9, 1], [69.2, 0], [72.5, 2], [75.8, 3]]
func _row(but := -1) -> void:
	for i in ROW.size():
		var w := Vector2(ROW[i][0], 48.0)
		if i == but:
			_put("throne_fl", w - h.world, 0.0)
		elif ROW[i][1] == 0:
			_put("guardian_wakes_fl", w - h.world, 0.0)
		else:
			_put("guardian_seat%d_fl" % ROW[i][1], w - h.world, 0.0)


func _brothers() -> void:
	_go(Vector2(71.6, 52.8))
	_row()


func _risen() -> void:
	_go(Vector2(70.6, 55.0))
	_row(2)
	_put("guardian_stand_fl", Vector2(69.2, 51.4) - h.world, 3.0)


func _hand() -> void:
	_go(Vector2(70.0, 55.6))
	_row(2)
	_put("guardian_top_f", Vector2(-3.4, -0.2), 3.0)


func _down() -> void:
	_go(Vector2(71.5, 60.2))
	_put("guardian_down_f", Vector2(-3.9, 0.9), 3.4)


func _behind() -> void:
	_go(Vector2(71.5, 60.2))
	_put("guardian_top_b", Vector2(0.5, 4.4), 3.0)


## FORTY IN A HALL: two dozen and two of the dead, five swarms, five cobras, three priests, and he. The near ones at him; the rest with floor
## between them, wherever there is room.
func _forty() -> void:
	_go(Vector2(71.5, 57.6))
	var taken: Array = [Vector2(1.8, -2.4), Vector2(-6.0, 3.9), Vector2(6.0, 3.9), Vector2(-6.0, -6.1)]
	for q in [["mummy_bare_lunge_f", -1.6, 0.1], ["mummy_shroud_lunge_bl", 1.7, 0.2], ["mummy_gilded_lunge_fl", 0.1, -1.8],
			["guardian_stand_f", -7.6, 4.6, 3.0], ["scarabs_run_f", -3.9, -1.9, 0.0], ["scarabs_wave_f", -3.7, 2.2, 0.0], ["scarabs_run_b", 1.0, 5.0, 0.0], ["scarabs_run_bl", 5.2, 0.6, 0.0], ["scarabs_run_fl", 3.6, -5.2, 0.0],
			["cobra_out_b", 0.3, 3.3], ["cobra_rear_f", -5.6, 0.4], ["cobra_jar_fl", -1.2, -5.6], ["cobra_rear_bl", 7.6, -0.8], ["cobra_rear_b", 3.6, 4.4], ["priest_call_f", -7.2, -2.4], ["priest_stand_fl", 1.4, -8.4], ["priest_call_bl", 8.0, 2.6]]:
		_put(q[0], Vector2(q[1], q[2]), q[3] if q.size() > 3 else 0.85)
		taken.append(Vector2(q[1], q[2]))
	var n := 0
	for i in 900:
		if n == 23:
			break
		# (outward from him by the golden angle)
		var o := Vector2.from_angle(i * 2.39996) * (2.9 + i * 0.045)
		if not Rect2(60.8, 47.2, 20.4, 18.0).has_point(h.world + o) or taken.any(func(t): return t.distance_to(o) < 1.75):
			continue
		taken.append(o)
		var side := ("bl" if o.x > 0.0 else "f") if absf(o.x) > absf(o.y) else ("b" if o.y > 0.0 else "fl")
		_put("mummy_%s_stand_%s" % [BUILDS[(n * 2 + n / 5) % 5], side], o)
		n += 1
	print("TOMBFOLK forty: %d of the dead, 40 in all: %s" % [n + 3, n == 23])
