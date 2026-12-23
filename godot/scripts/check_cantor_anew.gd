## THE CANTOR PAINTED AGAIN, PICTURED (act1/cantor_anew.gd): `--only=cantoranew --cantoranew=1` (or 0: him as he is today): on floor 8, the
## floor's test Warrior before him, the rest of the floor gone: each of his moves at its moments, from the running game, in <shots>/.
## `--at=<name,name>`: only those. A line a picture; then CANTORANEW DONE.
extends "res://scripts/check_boss_shapes.gd"

## name: [act (-1 none, 9 walk, 8 struck, 7 dead), the way he faces (screen, x right, y down), how far the hero stands, the moment]
const R := Vector2(1, 0)
const DR := Vector2(1, 0.5)
const DL := Vector2(-1, 0.5)
const LOOK := {
	"stand": [-1, DL, 2.2, 0.6], "walk": [9, DR, 7.0, 1.12], "strike_held": [0, R, 2.6, 0.86], "strike_fall": [0, R, 3.4, 1.0], "strike_blow": [0, R, 2.6, 1.05], "strike_dl": [0, DL, 2.4, 1.05], "strike_echo": [0, R, 3.4, 1.5],
	"shout_breath": [1, DR, 3.6, 0.88], "shout_let": [1, DR, 3.6, 1.07], "shout_front": [1, Vector2(0, 1), 3.4, 1.2], "shout_out": [1, DR, 4.2, 1.2], "shout_wall": [1, R, 4.2, 1.42], "shout_back": [1, DR, 3.0, 1.66],
	"copies_ring": [2, Vector2(0, 1), 3.4, 0.8], "copies_torn": [2, Vector2(0, 1), 3.4, 1.05], "rock_ram": [3, DR, 3.4, 0.44], "rock_sing": [3, DR, 3.4, 1.2], "rock_fall": [3, Vector2(0, 1), 3.4, 1.72],
	"copies_first": [2, Vector2(0, 1), 3.4, 0.72], "copies_out": [2, Vector2(0, 1), 3.4, 1.5], "strike_sweep": [0, R, 2.6, 1.02], "looks_back": [0, Vector2(0, -1), 2.4, 0.3], "shout_looks": [1, Vector2(0, -1), 3.0, 0.36],
	"struck": [8, DR, 1.6, 0.1], "death_note": [7, DR, 3.6, 0.75], "death_torn": [7, DR, 3.6, 1.26], "death_gone": [7, DR, 3.6, 1.5], "death_bell": [7, DR, 3.6, 2.4],
}


func run(main, hero, d: String, _w := "") -> void:
	M = main
	h = hero
	dir = d
	which = "cantor"
	HeroS.BOSS_HIT_HARDER = false
	if M._arg("film") == "1":
		await _film()
		return
	if M._arg("what") == "hall":
		await _hall()
		return
	Shapes.CANTOR = false
	M.loot.taught = true
	await _setup(8)
	_shown()
	boss.life = boss.max_life
	var only: String = M._arg("at")
	var home: Vector2 = hold
	var dead := false
	for name in LOOK:
		if only != "" and not only.split(",").has(name):
			continue
		var q: Array = LOOK[name]
		if q[0] == 7 and dead:
			# (a new one for each moment of his death)
			await _setup(8)
			_shown()
			home = hold
		var way: Vector2 = Iso.to_world(q[1]).normalized()
		boss.world = home
		h.world = M._free_near(home + way * float(q[2]))
		h._place()
		boss.h2.act = null
		boss.state = "chase"
		boss.face = way
		for i in 14:
			_hush()
			await M.get_tree().process_frame
		var A: Array = boss.h2.acts()
		if int(q[0]) in [0, 1, 2, 3]:
			boss.h2.start_act(boss, A, int(q[0]), h)
		elif q[0] == 8:
			boss.struck_t = 0.0
			boss.life -= boss.max_life * 0.06
		elif q[0] == 7:
			dead = true
			boss.hurt(1e9)
		var w := 0.0
		while w < 6.0:
			if q[0] < 4 and q[0] >= 0:
				if boss.h2.act == null or float(boss.h2.act["t"]) >= float(q[3]) - 0.07:
					break
			elif q[0] == 9:
				if boss.h2.mode == "walk" and fposmod(float(boss.h2.gt), 1.5) >= float(q[3]) or w > 4.0:
					break
			elif w >= float(q[3]):
				break
			if q[0] != 9:
				_hush()
			else:
				for k in boss.h2.cds.size():
					boss.h2.cds[k] = 9.0
				boss._cd = 9.0
			h.life = h.max_life
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
		await M._snap("%s/%s.png" % [dir, name])
		print("CANTORANEW %s at %.2f, facing %s" % [name, float(boss.h2.act["t"]) if boss.h2.act != null else w, boss.face])
		if q[0] == 8:
			boss.h2.a1.erase("split")
			boss.h2.a1.erase("life")
			boss.life = boss.max_life
	print("CANTORANEW DONE: him %.1f MB in memory" % (_held() / 1e6))


## THE EMPTY GORGE, for his fight drawn (`--what=hall [--zoom=<times>]`, tools/cantor_fight_drawn.py): his ground with nobody in it, from its
## middle, hall_0.png; where the middle is in it.
func _hall() -> void:
	# (`--lay=<name>`: the floor laid so, floor8v3 and its _n1 to _n3; the drawings are made over floor8v3_n2)
	if M._arg("lay") != "":
		M.visit_keep = {"place": "floor8", "layout": M._arg("lay")}
	await _setup(8)
	var c: Vector2 = boss.world
	var a = M.map.area("boss") if M.map.has_method("area") else null
	if a is Dictionary and a.has("blob"):
		c = Vector2(float(a["blob"]["x"]), float(a["blob"]["y"]))
	boss.set_process(false)
	M._monsters.set_process(false)
	M._monsters.perils.list.clear()
	# (gone with his ring and his shadow)
	boss.world = Vector2(-90, -90)
	boss.position = Vector2(-9000, -9000)
	boss.visible = false
	h.visible = false
	for o in M.get_children():
		if o is CanvasLayer:
			o.visible = false
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	if M._arg("zoom") != "":
		cam.zoom *= float(M._arg("zoom"))
	h.world = M._free_near(c)
	h._place()
	await M._wait(1.6)
	h.visible = false
	await M._snap(dir + "/hall_0.png")
	print("CANTORANEW HALL laid %s, the middle at %s, zoom %s" % [load("res://scripts/new_floor.gd").pick,M.get_viewport().get_canvas_transform() * h.get_parent().to_global(Iso.to_screen(c.x, c.y)), cam.zoom])


func _hush() -> void:
	boss._cd = 9.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 9.0


## What his pictures hold now, bytes (one a dot, or four).
func _held() -> int:
	var n := 0
	for s in boss.art.sheets:
		if s != null:
			n += s.get_width() * s.get_height() * (1 if s.get_image().get_format() == Image.FORMAT_L8 else 4)
	return n


const Iso := preload("res://scripts/iso.gd")


## (as the phone shows it to one who has played: the thumb's marks on, no lesson, no talent waiting)
func _shown() -> void:
	if M._touch != null:
		M._touch.on = true
	M.loot.taught = true
	M.loot.level = 4


## A REAL FIGHT, for a film (`--film=1`, run with --write-movie): the floor's test Warrior played as check_boss_profile.gd's good player plays,
## the Cantor's life his own and his fight as it is live; the frames where it begins and where it is over printed, for the cut.
func _film() -> void:
	var Pf = load("res://scripts/check_boss_profile.gd").new()
	Pf.M = M
	Pf.h = h
	Pf.dir = dir
	Pf.kind = "cantor"
	Pf.before_fight = func():
		_seasoned()
		print("CANTORANEW FILM FROM %d" % Engine.get_frames_drawn())
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 8)
	# (Godot's movie is of a size of its own: kept for its sound; every picture as the phone shows it in <shots>/frames/, named by its frame)
	DirAccess.make_dir_recursive_absolute(dir + "/frames")
	var said := {"v": "-"}
	RenderingServer.frame_post_draw.connect(func():
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_jpg("%s/frames/%05d.jpg" % [dir, Engine.get_frames_drawn()], 0.92)
		# (what he is doing, for the film's captions)
		var bs = Pf._boss
		var now := "" if bs == null or not is_instance_valid(bs) else ("dead" if bs.dead else ("" if bs.h2.act == null else str(bs.h2.acts()[bs.h2.act["i"]]["id"])))
		if bs != null and is_instance_valid(bs) and not bs.dead and now == "" and bs.h2.mode == "walk":
			now = "walk"
		if now != said["v"]:
			said["v"] = now
			print("CANTORANEW CAPTION %d %s" % [Engine.get_frames_drawn(), now]))
	# (the thumb's marks as the phone draws them, while the hands are the check's: on only as the frame is drawn)
	if M._touch != null:
		var off := func(): M._touch.on = false
		M.get_tree().process_frame.connect(off)
		M.get_tree().physics_frame.connect(off)
		var late := _Late.new()
		late.touch = M._touch
		late.process_priority = 100000
		M.add_child(late)
	var rec: Dictionary = await Pf._fight("warrior", 8, "good", float(M._arg("secs")) if M._arg("secs") != "" else 90.0)
	var bb = Pf._boss
	if is_instance_valid(bb):
		print("CANTORANEW FILM he falls facing %s on the screen, the hero %s from him" % [Iso.to_screen(bb.face.x, bb.face.y).normalized(), Iso.to_screen(h.world.x - bb.world.x, h.world.y - bb.world.y)])
	print("CANTORANEW FILM DEAD %d after %.1f s, his blows landed %d, moves %s" % [Engine.get_frames_drawn(), float(rec.get("t", 0.0)), rec.get("blows", []).size(), str(M._monsters.used)])
	# (he steps back from what he has done, as one does, and looks)
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2(-0.8, 0.6)
	await M._wait(0.55)
	h.auto_dir = Vector2.ZERO
	await M._wait(3.0)
	print("CANTORANEW FILM OVER %d" % Engine.get_frames_drawn())


class _Late extends Node:
	var touch
	func _process(_dt: float) -> void:
		touch.on = true
