## THE WAY THROUGH THE JUNGLE TO THE TROLL CHIEFTAIN, IN THE RUNNING GAME (`--only=trollway --chiefjungle=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 9 as his switch lays it.
##   `--what=stills`  a picture of each of its places, empty but for what stands there: SPOTS (`--spot=<name>,..`: only those; `--at=x,y`: any place of it)
##   `--what=walk`    a walk along the whole of his path, from the first room to the street before his hall: does one get through, how long does it take (a film: `--write-movie`)
##   `--what=solid`   from a hundred places round every room one runs against what stands there: whoever ends inside something, or outside the open ground, is named
##   `--barefilm=1`   no buttons, no map, no names and no life bars in the picture
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Chained := preload("res://scripts/chained.gd")
const Save := preload("res://scripts/save.gd")
## [name, where the hero stands (tiles of the map), which way he looks]
const SPOTS := [["1_ford", Vector2(47.2, 133.4), Vector2(1, 0)], ["2_grass", Vector2(82.4, 134.6), Vector2(1, -0.2)], ["3_camp", Vector2(78.2, 102.6), Vector2(-0.4, -0.9)], ["4_stair", Vector2(52.4, 99.0), Vector2(-0.1, -1)], ["5_top", Vector2(47.4, 73.6), Vector2(0, -1)]]

var M
var h
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	seed(7)
	RenderingServer.frame_pre_draw.connect(_bare)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.way_depth = maxi(M.way_depth, 9)
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 9))
	M.loot.derive()
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	h = M.hero
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	print("TROLLWAY he comes in at %s, %d monsters, %s" % [h.world, M._monsters.list.size(), M._monsters.perils.look.anew.held()])
	match M._arg("what") if M._arg("what") != "" else "stills":
		"stills": await _stills()


func _bare() -> void:
	if M._arg("barefilm") != "1" or not is_instance_valid(h):
		return
	M._hud.visible = false
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	h.bar_off = true
	if M._touch != null:
		for n in M._touch.get_children():
			if n is CanvasItem:
				n.visible = false
	M.fx._text.visible = false
	for n in M._monsters.stands.get_children():
		if n is Chained.Word:
			n.visible = false


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _stand(at: Vector2, face: Vector2, secs := 1.6) -> void:
	h.world = at
	h.face = face.normalized()
	h._place()
	# (nothing is drawn while it waits: many times faster without a graphics card; needs --fixed-fps, and must go if the game ever gets GPU particles)
	RenderingServer.render_loop_enabled = false
	await M._wait(secs)
	RenderingServer.render_loop_enabled = true
	for i in 5:
		await M.get_tree().process_frame


func _stills() -> void:
	var L: Array = SPOTS
	if M._arg("at") != "":
		var q: PackedStringArray = M._arg("at").split(",")
		L = [["at", Vector2(float(q[0]), float(q[1])), Vector2(1, 0)]]
	for q in L:
		if M._arg("spot") != "" and not (str(q[0]) in M._arg("spot").split(",")):
			continue
		await _stand(q[1], q[2])
		await _snap(q[0])
		print("TROLLWAY %s: he stands at %s, a tile to walk on: %s" % [q[0], h.world, M.map.walk[int(h.world.y) * M.map.w + int(h.world.x)] == 1])
