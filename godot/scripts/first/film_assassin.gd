## THE ASSASSIN, NOW AND NEW (`--only=heroes6 --part=firstfilm --who=assassin --cls=assassin --floors=4 --seeds=1 [--heroesfirst=1]`, with --write-movie; tools/first/assassin_film.sh): the same hand, the same
## crowd, the same dice, the same camera; only the pictures differ. The hand is a simple one: to the nearest, strike till he falls, on to the next; at last he stands for two seconds.
##   `--at=x,y` where; `--zoom=1.5`; `--secs=6.2` how long he fights; `--still=1`: no film, his pictures saved as he fights (every `--each=` pictures) into the shots' folder
extends "res://scripts/film_six_crowd.gd"

var _hand_t := 0.0


func _assassin(H) -> void:
	h.talents = []
	h.talents_changed()
	h.unhurt = true
	# (what is already up of the crowd's own is put away: these are his)
	crowd["state"] = "done"
	for m in M._monsters.list.duplicate():
		M._monsters.take_off(m)
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	zoom = float(M._arg("zoom")) if M._arg("zoom") != "" else 1.5
	h.look_zoom = zoom
	var on := RIGHT.rotated(deg_to_rad(float(M._arg("way")))) if M._arg("way") != "" else RIGHT
	var off := on.orthogonal()
	# [kind, ahead, aside, one of a crowd]: in a loose row along his way, a brute among them
	for q in [["skeleton", 3.2, 0.1, false], ["skeleton", 4.6, -0.9, true], ["skeleton", 5.0, 0.8, true], ["skeleton", 5.8, -0.1, false], ["skeleton", 6.4, 1.3, true], ["skeleton", 6.6, -1.4, true], ["brute", 7.6, 0.2, false], ["skeleton", 8.4, -1.0, true],
			["skeleton", 8.8, 1.1, true], ["skeleton", 9.4, 0.0, true]]:
		var at: Vector2 = h.world + on * float(q[1]) + off * float(q[2])
		if not M._monsters.clear(at.x, at.y, 0.3):
			print("FILM no room for one at %.1f, %.1f" % [at.x, at.y])
			continue
		var m = H.one(q[0], at, crowd) if q[3] else M._monsters.call_up(q[0], at, -1, h.world - at)
		if m != null and not q[3]:
			# (three or four of his blows each: one sees the chain)
			m.max_life = h.avg_hit(0, 1.0) * (2.6 if q[0] == "skeleton" else 7.5)
			m.life = m.max_life
	_told("runs in")
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 6.4
	await _fight(secs)
	_told("stands")
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			m.speed = 0.0
			m._cd = 1e9
	await _wait(2.2)


## To the nearest one, strike till he falls, on to the next.
func _fight(secs: float) -> void:
	var t := 0.0
	var on = null
	var each := int(M._arg("each")) if M._arg("each") != "" else 2
	var k := 0
	while t < secs:
		if on == null or not is_instance_valid(on) or on.dead:
			on = null
			var best := INF
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state != "rise" and m.world.distance_to(h.world) < best:
					best = m.world.distance_to(h.world)
					on = m
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if on != null:
			var to: Vector2 = on.world - h.world
			h.touch_aim = {0: on.world, 1: on.world}
			if to.length() > 1.25 + on.r:
				h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
			else:
				h.auto_attack = true
				if h.kit.attack.is_empty() and h.kit.windup.is_empty():
					h._turn(to.normalized())
		if M._arg("still") != "" and k % each == 0:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/f_%03d.png" % [dir, k])
		k += 1
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	print("FILM he went through %s and stood before %s" % [h.first.went if h.first != null and h.first.get("went") != null else "-", h.first.stood if h.first != null and h.first.get("stood") != null else "-"])
