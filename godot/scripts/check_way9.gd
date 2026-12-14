## FLOOR 9'S WAYPOINT, LOOKED INTO (the owner's report, 13 Dec 2026: “Waypoint is broken in level 9”). `--only=way9 --shots=<dir>
## [--w9feather=none|given|lying]`. Each laying of floor 9 (new_floor.gd layings of floor9), laid as a kept visit; the ward-stone quest
## (act1/quest610.gd `feather`) as a player has it before (none) and once the mystic has given it (given). For each:
##   1. the waypoint: there, where (its point, the tile under it walkable, how far from where he comes in), a picture;
##   2. it wakes as he comes near; standing on it, its prompt and the HUD's use button (with a finger: hud.gd _use_button), pressed
##      as a finger presses it (Input "interact", as hud.gd does); a tap on the waypoint's picture (touch.gd _spot_at) found;
##   3. the warp: does he come to town, and what was said if not (quest_guard.gd refuse: refused, its line); the town's waypoint's
##      line and back down: the floor's laying then, where he comes out, whether he can move;
##   4. what can refuse: quest_guard's pieces at that moment (each, and its carrier). LYING: the quest given and a piece lying on
##      the floor: the waypoint home must refuse, and say so.
## WANTED (fix/waypoint9): home in "none" and "given" (a piece only carried by a foe holds no waypoint home), refused in "lying".
## One line a case, WAY9 ... OK or WRONG; the last line WAY9 DONE n WRONG.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")

var M
var h
var dir := ""
var wrong := 0


func _line(ok: bool, s: String) -> void:
	if not ok:
		wrong += 1
	print("WAY9 %s: %s" % ["OK" if ok else "WRONG", s])


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var feathers: Array = ["none", "given", "lying"]
	if M._arg("w9feather") in ["none", "given", "lying"]:
		feathers = [M._arg("w9feather")]
	var q6 = M.get("quest610")
	for nm in NewFloor.layings("floor9"):
		for fe in feathers:
			var tag := "%s_%s" % [nm, fe]
			# (to town first, as a player warps from it)
			M.go_to("town", "start")
			await M._wait(1.5)
			while M._going:
				await M._wait(0.1)
			M.way_depth = maxi(M.way_depth, 9)
			if q6 != null:
				q6.feather = "given" if fe in ["given", "lying"] else ""
			NewFloor.on = true
			NewFloor.last.erase("floor9")
			M.visit_keep = {"place": "floor9", "seed": 4242, "layout": nm}
			M._build("floor9", "way")
			M._arrived()
			await M._wait(1.5)
			var w = M._way
			var laid: String = NewFloor.pick.get("floor9", "")
			if w == null or not is_instance_valid(w):
				_line(false, "%s: no waypoint on the floor (laid %s)" % [tag, laid])
				continue
			var at: Vector2 = w.at
			var tile_ok: bool = M.map.walkable(floori(at.x), floori(at.y))
			var near_ok: bool = M._free_near(at).distance_to(at) < 0.75
			await _snap(tag + "_1_arrived")
			_line(w.awake, "%s: laid %s; the waypoint at %.1f,%.1f, the tile under it %s, he comes in %.1f tiles from it, awake on arriving: %s" % [
				tag, laid, at.x, at.y, "walkable" if tile_ok else "NOT walkable", h.world.distance_to(at), w.awake])
			# (standing on it: as near its point as he may stand)
			h.world = M._free_near(at)
			h._place()
			M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
			await M._wait(0.6)
			var p: Array = M.prompt()
			var btn: Rect2 = M._hud._use_button
			await _snap(tag + "_2_on_it")
			_line(w.here() and str(p[0]).contains("Waypoint") and btn.size.x > 0.0, "%s: standing %.2f from its point: here %s, prompt '%s', the use button %s" % [
				tag, h.world.distance_to(at), w.here(), p[0], "shown" if btn.size.x > 0.0 else "NOT shown"])
			# (a tap on its picture: what touch.gd finds there)
			var touch = M.get("_touch")
			if touch != null and touch.has_method("_spot_at"):
				var cam: Camera2D = M.get_viewport().get_camera_2d()
				var tl: Vector2 = cam.get_screen_center_position() - M.get_viewport().get_visible_rect().size / 2.0
				var s: Vector2 = preload("res://scripts/iso.gd").to_screen(at.x, at.y)
				var sp: Dictionary = touch._spot_at((s - tl) / 2.0 + Vector2(0, -10))
				_line(str(sp.get("kind", "")) == "way", "%s: a tap on the waypoint's picture finds %s" % [tag, str(sp.get("kind", "nothing"))])
			# (LYING: a ward-stone piece lying on the floor two tiles off, as a carrier's fall leaves it: the waypoint home must still
			# refuse, its line saying so)
			if fe == "lying" and q6 != null:
				# (beyond the reach that draws a piece to him, quest610.gd PULL 3.2 tiles; on ground he may walk to)
				q6._drop_piece(0, M._free_near(at + Vector2(6, 0)))
				await M._wait(1.2)
			# (what would refuse it now)
			var qg = M.get("quest_guard")
			var ps: Array = qg.pieces() if qg != null else []
			var what: Array = ps.map(func(x): return "%s%s" % [x["name"], (" carried by " + str(x["carrier"])) if str(x.get("carrier", "")) != "" else " lying"])
			var refused0: int = qg.refused if qg != null else 0
			# (pressed as a finger presses the use button: a press on the screen at the button's middle, put into Godot's input as the
			# phone's touch comes (a touch reaches hud.gd _input as a left press), so it is handled before the frame's processing)
			var ev := InputEventMouseButton.new()
			ev.button_index = MOUSE_BUTTON_LEFT
			ev.pressed = true
			ev.position = btn.get_center() * 2.0 + M._hud.position
			Input.parse_input_event(ev)
			var up := ev.duplicate()
			up.pressed = false
			await M.get_tree().process_frame
			Input.parse_input_event(up)
			await M.get_tree().process_frame
			await M._wait(1.5)
			while M._going:
				await M._wait(0.1)
			var went: bool = M.is_home(M.place)
			await _snap(tag + "_3_after_press")
			var want_go: bool = fe != "lying"
			_line(went == want_go and (want_go or (qg != null and qg.last_line.contains("lies"))), "%s: the use button pressed: %s%s; quest pieces at that moment: %s (wanted: %s)" % [
				tag, "warped to " + M.place if went else "STAYED on " + M.place,
				(", refused, it said: '%s'" % qg.last_line) if qg != null and qg.refused > refused0 else "", str(what),
				"home" if want_go else "refused, a piece lying"])
			if not went and fe == "lying":
				M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
				continue
			if not went:
				# (a control: the waypoint's own warp called as the button's press would, to tell the press's way in from the warp)
				var r1: int = qg.refused if qg != null else 0
				w.warp()
				await M._wait(1.5)
				while M._going:
					await M._wait(0.1)
				var went2: bool = M.is_home(M.place)
				_line(went2, "%s: (control) the waypoint's warp called: %s%s" % [tag, "warped to " + M.place if went2 else "STAYED on " + M.place,
					(", refused, it said: '%s'" % qg.last_line) if qg != null and qg.refused > r1 else ", nothing said"])
				if not went2:
					M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
					continue
			# (the town's waypoint, and back down)
			var tw = M._way
			h.world = M._free_near(tw.at)
			h._place()
			await M._wait(0.8)
			var tp: Array = M.prompt()
			_line(str(tp[0]).contains("dungeon 9"), "%s: in town, the waypoint says '%s'" % [tag, tp[0]])
			await M._wait(0.2)
			var ev2 := InputEventMouseButton.new()
			ev2.button_index = MOUSE_BUTTON_LEFT
			ev2.pressed = true
			ev2.position = M._hud._use_button.get_center() * 2.0 + M._hud.position
			Input.parse_input_event(ev2)
			var up2 := ev2.duplicate()
			up2.pressed = false
			await M.get_tree().process_frame
			Input.parse_input_event(up2)
			await M._wait(1.5)
			while M._going:
				await M._wait(0.1)
			var back: String = NewFloor.pick.get("floor9", "")
			var w2 = M._way
			var on_way: bool = w2 != null and h.world.distance_to(w2.at) < 2.5
			var p0: Vector2 = h.world
			M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
			h.auto_dir = Vector2(1, 0)
			await M._wait(0.6)
			h.auto_dir = Vector2.ZERO
			var moved: float = h.world.distance_to(p0)
			await _snap(tag + "_4_back_down")
			_line(M.place == "floor9" and on_way and moved > 0.3, "%s: back down: on %s, laid %s (left %s), %.1f tiles from its waypoint, moved %.1f tiles after" % [
				tag, M.place, back, laid, h.world.distance_to(w2.at) if w2 != null else -1.0, moved])
			M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
	NewFloor.on = false
	M.visit_keep = {}
	print("WAY9 DONE %d WRONG" % wrong)
