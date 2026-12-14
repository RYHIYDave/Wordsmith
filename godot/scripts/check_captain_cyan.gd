## THE KNIGHT-CAPTAIN IN A FRIEND'S CYAN (act3/quest1620.gd CAPTAIN_CYAN, on at his yes of 14 Dec 2026): floor 19, the knight-captain at his
## post with one of the King's knights stood beside him, the hero by them; a picture at the phone's size, and what of the captain's
## edge is drawn in which colour (the friends' cyan, the enemies' pink), read off the picture.
##   --only=captaincyan --captaincyan=0|1 --shots=<dir>      prints "CAPTAIN CYAN: ..." and "CAPTAIN CYAN: right <n> / wrong <n>":
##   with the switch on, his edge cyan and no pink on him, the knight beside him still pink; off, as today (pink on both).
extends RefCounted

const Q16 := preload("res://scripts/act3/quest1620.gd")

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


## How many dots of a box round a point on the screen are the friends' edge (cyan) and the enemies' (pink), as drawn.
func _count(img: Image, at: Vector2, half: Vector2) -> Dictionary:
	var c := {"cyan": 0, "pink": 0}
	var x0 := int(clampf(at.x - half.x, 0, img.get_width() - 1))
	var x1 := int(clampf(at.x + half.x, 0, img.get_width() - 1))
	var y0 := int(clampf(at.y - half.y * 1.6, 0, img.get_height() - 1))
	var y1 := int(clampf(at.y + half.y * 0.3, 0, img.get_height() - 1))
	for y in range(y0, y1):
		for x in range(x0, x1):
			var p := img.get_pixel(x, y)
			# (the edge, 110 of 255 over the floor: its hue tells it, cyan about 185 degrees, pink about 340)
			if p.s > 0.35 and p.v > 0.35:
				var hue := p.h * 360.0
				if hue > 170.0 and hue < 200.0:
					c["cyan"] += 1
				elif hue > 325.0 and hue < 345.0:
					c["pink"] += 1
	return c


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	# (the first lessons long learned, so that none is over the picture)
	M.loot.level = 40
	M.loot.taught = true
	M.way_depth = maxi(M.way_depth, 19)
	var Q = M.quest1620
	# (floor 19 laid again till its barracks, and he, are in it: not every laying has them)
	for i in 4:
		await M.go_to("floor19", "down")
		await _run(1.5)
		if Q.captain != null:
			break
	if M.sight != null:
		M.sight.see_all()
	var c = Q.captain
	if c == null or Q._captain_node == null:
		print("CAPTAIN CYAN: no knight-captain on floor 19")
		print("CAPTAIN CYAN: right 0 / wrong 1")
		return
	# (one of the King's knights stood beside him, kept still; the rest of the floor's monsters away)
	var knight = null
	for o in M._monsters.list.duplicate():
		if not is_instance_valid(o):
			continue
		if o.kind == "kknight" and knight == null:
			knight = o
			continue
		# (the rest sent far off and kept still, not freed: the floor as it is, only out of the picture)
		o.world = M._free_near(c + Vector2(30.0, 30.0))
		o.set_process(false)
		o.set_physics_process(false)
	if knight != null:
		knight.world = M._free_near(c + Vector2(4.5, -3.0))
		knight.face = Vector2(0.7, 0.7)
	h.world = M._spot_near(c + Vector2(2.2, 2.2), 1.0, h.world)
	await _run(0.6)
	if knight != null:
		knight.set_process(false)
		knight.set_physics_process(false)
	# (the floor's name gone from over him)
	await _run(4.0)
	# (the floor's recorded picture of him at his post: shown today, hidden with the switch on)
	var stand_seen := false
	for ch in Q._captain_node.get_parent().get_children():
		if ch is Sprite2D and ch != Q._captain_node and ch.position.distance_to(Q._captain_node.position) < 4.0 and ch.visible:
			stand_seen = true
	var on := Q16.CAPTAIN_CYAN
	var name := "captain_%s.png" % ("after" if on else "before")
	await M._snap(dir.path_join(name))
	var img: Image = M.get_viewport().get_texture().get_image()
	# (the picture is the screen's, larger than the game's own view by k)
	var k: float = float(img.get_width()) / M.get_viewport().get_visible_rect().size.x
	var cs: Vector2 = Q._captain_node.get_global_transform_with_canvas().origin * k
	var ks: Vector2 = knight.get_global_transform_with_canvas().origin * k if knight != null else Vector2(-999, -999)
	var cap := _count(img, cs, Vector2(60, 70) * k)
	var kn := _count(img, ks, Vector2(60, 70) * k) if knight != null else {}
	print("CAPTAIN CYAN (%s): the captain at %s on the screen, his edge %s; the floor's recorded picture of him under him shown %s; the knight beside him at %s, %s; %s" % ["on" if on else "off", cs, cap, stand_seen, ks, kn, name])
	var oks: Array = [knight != null]
	if on:
		oks.append(int(cap["cyan"]) > 50 and int(cap["pink"]) < 10 and not stand_seen)
	else:
		oks.append(int(cap["pink"]) > 50 and stand_seen)
	oks.append(knight != null and int(kn["pink"]) > 50)
	var right := 0
	var wrong := 0
	for ok in oks:
		if ok:
			right += 1
		else:
			wrong += 1
	print("CAPTAIN CYAN: right %d / wrong %d" % [right, wrong])
