## THE CHECKS' HAND AT THE PORTAL (warp_choice.gd): a check that goes through the wheel and is about something else says `plain(M)` as it touches it, without waiting: should
## the next floor be offered warped, GO TO THE PLAIN FLOOR is touched as a finger does it. Over as soon as he is off, or after `secs` of the clock on the wall.
extends RefCounted


static func plain(M, secs := 60.0) -> void:
	var tree: SceneTree = M.get_tree()
	var t0 := Time.get_ticks_msec()
	while M.is_home(M.place) and Time.get_ticks_msec() - t0 < secs * 1000.0:
		await tree.process_frame
		var P = M.talk
		if P == null or not is_instance_valid(P) or not "warped" in P or P.main == null:
			if M.town != null and is_instance_valid(M.town) and M.town.portal != null and M.town.portal.state in ["taking", "gone"]:
				return
			continue
		if P.t < 0.5 or P.plain.size == Vector2.ZERO:
			continue
		print("WARPHAND floor %d is offered as %s: the plain floor touched" % [P.level, P.id])
		var at: Vector2 = M.get_viewport().get_final_transform() * (P.plain.get_center() + P.position)
		for down in [true, false]:
			var e := InputEventScreenTouch.new()
			e.index = 0
			e.position = at
			e.pressed = down
			Input.parse_input_event(e)
			await tree.process_frame
		if M.talk != null and M.talk == P:
			print("WARPHAND the button did not answer")
		return
