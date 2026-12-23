## PICTURES CUT OFF AT THEIR OWN EDGE, AS THE PHONE SHOWS THEM (CUT PICTURES, 23 Dec 2026; tools/find_cut_pictures.py finds them):
## each boss that had some, in his own place, held on the very frames that were cut, the real camera and the real light:
##   --only=cutpictures --bosskind=<warchief|guardian|unfinished|eye> --shots=<ABS dir> --phone=1266x585 --touch=1
## Run before a mend and after it, the same moments: tools/cut_pictures_sheet.py sets the two side by side. Pictures only: none of his
## rules run while he is held. `CUTPICTURES <kind>: <n> moments pictured`, last.
extends RefCounted

const R := 0.7071
const F := preload("res://scripts/act1/colossus_fight.gd")
const FLOOR := {"warchief": "floor9", "guardian": "floor1", "unfinished": "floor6"}
## (list, the way he faces, the frame)
const HELD := {
	"warchief": [["slam", Vector2(0, 1), 27], ["slam", Vector2(1, 0), 40], ["walk", Vector2(1, 0), 6], ["attack", Vector2(0, 1), 56]],
	"guardian": [["swing", Vector2(0, 1), 17], ["swing", Vector2(0, 1), 19], ["swing", Vector2(1, 0), 18], ["swing", Vector2(0, -1), 18]],
	"unfinished": [["tearFree", Vector2(1, 0), 104], ["tearFree", Vector2(1, 0), 112], ["die", Vector2(-R, R), 76], ["die", Vector2(-R, R), 99], ["rockslide", Vector2(1, 0), 71]],
}

var M
var h
var n := 0


func _snap(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)
	n += 1


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var kind: String = M._arg("bosskind")
	if kind == "eye":
		await _eye(dir)
	else:
		await _figure(kind, dir)
	print("CUTPICTURES %s: %d moments pictured" % [kind, n])


## The nearest place to `from` with open ground all round it, furthest down the screen, where trees would stand before him.
func _open(from: Vector2) -> Vector2:
	for r in range(0, 90, 2):
		for k in 24:
			var p: Vector2 = from + Vector2.from_angle(TAU * k / 24.0) * r
			var ok := true
			for x in range(-7, 13, 2):
				for y in range(-7, 13, 2):
					ok = ok and h._clear(p.x + x, p.y + y)
				if not ok:
					break
			if ok:
				return p
	return Vector2.INF


func _figure(kind: String, dir: String, again := 8) -> void:
	M.way_depth = maxi(M.way_depth, 9)
	if again < 8:
		await M.go_to("town", "down")
		await M._wait(0.5)
	await M.go_to(FLOOR[kind], "down")
	await M._wait(1.0)
	var m = null
	for q in M._monsters.list:
		if is_instance_valid(q) and (q.kind == kind or q.art.name == "guardian4" and kind == "guardian"):
			m = q
			break
	if m == null:
		return
	for q in M._monsters.list.duplicate():
		if is_instance_valid(q) and q != m:
			q.visible = false
	# (out of the floor's list: none of his rules moving him)
	M._monsters.list.clear()
	M.sight.see_all()
	m.h2 = null
	var c: Vector2 = M._free_near(m.world)
	var off := Vector2(2.2, 0.6)
	if kind == "warchief":
		# (on the most open ground there is, clear of trees before him, the hero up the screen and aside, so that his club is seen
		# from end to end)
		# (floor 9 is laid anew each time it is come into: walked into again till it has such a place)
		c = _open(c)
		if c == Vector2.INF and again > 0:
			await _figure(kind, dir, again - 1)
			return
		off = Vector2(-2.5, -6.0)
	h.world = M._free_near(c + off)
	h.face = (c - h.world).normalized()
	# (long enough for the floor's name and quest line to go)
	await M._wait(9.0)
	for q in HELD[kind]:
		for i in 40:
			m.world = c
			m.visible = true
			m.seen = true
			m.face = q[1]
			m._list = q[0]
			m._anim_t = (float(q[2]) + 0.01) / m.art.fps(q[0])
			m._place()
			m._show()
			await M.get_tree().process_frame
		await _snap("%s/%s_%s_%d_%d.png" % [dir, kind, q[0], HELD[kind].find(q), q[2]])


func _eye(dir: String) -> void:
	await M.go_to("floor10", "down")
	await M._wait(1.8)
	var b = null
	for q in M._monsters.list:
		if is_instance_valid(q) and q.kind == "eye" and q.h2 != null and not q.h2.a1.has("arm"):
			b = q
	var S := Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	h.world = Vector2(float(M.map.landing["x"]), float(M.map.landing["y"]))
	await M._wait(4.0)
	h.world = F.stone_to_world(S, 8.5, 6.5)
	await M._wait(0.5)
	var f = b.h2.a1.get("fight")
	for i in 900:
		if f.wake_t < 0.0 and not f.arms.is_empty() and f.arms.all(func(a): return a.state == "stand"):
			break
		await M.get_tree().process_frame
	# (his fight held where it is: only what is set below is drawn of it)
	for q in M._monsters.list:
		if is_instance_valid(q):
			q.set_process(false)
	M._monsters.set_process(false)
	var a = f.arms[0]
	for turn in [30.0, 0.0]:
		a.state = "slam"
		a.turn = turn
		a.t = 32.0 / 30.0
		await M._wait(3.0)
		await _snap("%s/eye_slam_%d_32.png" % [dir, int(turn)])
	f.arms.clear()
	f.ph = 2
	f.body2 = F.BodyMove.new()
	f.body2.kind = "bile"
	f.body2.t = 22.01 / 30.0
	await M._wait(4.0)
	await _snap("%s/eye_bile_0_22.png" % dir)
	f.body2 = null
	f.ph = 3
	f.eye = F.EyeMove.new()
	f.eye.kind = "slam"
	f.eye.landed = true
	f.eye.pic = 10
	f.eye.t = 31.01 / 30.0
	await M._wait(4.0)
	await _snap("%s/eye_eyeslam_10_31.png" % dir)
