## FLOOR 9'S WAYPOINT HOME AND THE WARD-STONE'S PIECES (his report, 13 Dec 2026: “Waypoint is broken in level 9”; quest_guard.gd
## WAYHOME_OPEN, his word of 13 Dec 2026: “No you should always be able to go to town”). `--only=way9 --shots=<dir> --touch=1
## --phone=1266x585 [--wayhomeopen=0|1] [--w9lay=floor9,floor9_n1]`.
## Every laying of floor 9 (new_floor.gd), the ward-stone quest given (act1/quest610.gd `feather`), each case come to fresh from town,
## the use button pressed as a finger presses it (a press put into Godot's input at the button's middle, as the phone's touch comes):
##   GIVEN    the carriers alive (the Hollow Stag, the Troll Chieftain, the Mist Wolf where the laying has her): OFF, the waypoint
##            home refused with today's line ("... still carries a WARD-STONE PIECE."); ON, it takes him home. Pictures of the line as
##            it shows on the screen 0.3, 2 and 4 s after the press. ON: the town's waypoint "to dungeon 9" and back down, and THE
##            LEDGER (each of the three pieces carried, lying or his) the same after as before: nothing lost, nothing doubled.
##   LYING    a carrier (not the Stag) felled 6 tiles off (past the 3.2 that draw a piece to him), his piece lying where he fell:
##            OFF, refused, its line said, brought to him only if he could not walk to it (quest_guard.gd NO TRAP); ON, it takes him
##            home, nothing said; with PIECES_COME (on) the piece, found, comes with him and is his; with it off, back down the piece
##            is not lost: carried again or lying again, not his, nothing doubled.
##   WAY ON   the floor's way on opened (ways.gd, as the Stag's fall opens it) and walked into, the other carriers alive: refused,
##            both ways.
##   TAKEN    the Troll Chieftain felled and his piece picked up; ON: home and back down: that piece still his, and not laid again
##            (in the ledger as his, carried by no one, lying nowhere).
## One line a case, WAY9 ... OK or WRONG; the last line WAY9 DONE (switch on|off): n cases, m WRONG.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const QG := preload("res://scripts/quest_guard.gd")

var M
var h
var dir := ""
var wrong := 0
var n := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("WAY9 %s: %s" % ["OK" if ok else "WRONG", s])


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _settle() -> void:
	while M._going:
		await M._wait(0.1)


## The use button pressed as a finger presses it.
func _press_use() -> void:
	await M._wait(0.2)
	var btn: Rect2 = M._hud._use_button
	# (a finger: a screen touch, as the phone sends it; Godot makes the press the HUD reads from it, emulate_mouse_from_touch)
	var ev := InputEventScreenTouch.new()
	ev.index = 0
	ev.pressed = true
	ev.position = btn.get_center() * 2.0 + M._hud.position
	Input.parse_input_event(ev)
	await M.get_tree().process_frame
	var up := ev.duplicate()
	up.pressed = false
	Input.parse_input_event(up)
	await M.get_tree().process_frame


## Each of the three pieces: "carried by <kind>", "lying", "his", or "nowhere".
func _ledger() -> Dictionary:
	var q6 = M.quest610
	var out := {}
	for k in 3:
		out[k] = "his" if (int(q6.pieces) & (1 << k)) != 0 else "nowhere"
	if M.place == "floor9":
		for t in q6._things:
			if t["what"] == "piece" and is_instance_valid(t["node"]):
				var k := int(t["n"])
				out[k] = "lying" if str(out[k]) == "nowhere" else str(out[k]) + "+lying"
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.has_meta("piece"):
				var k := int(m.get_meta("piece"))
				out[k] = ("carried by " + str(m.kind)) if str(out[k]) == "nowhere" else str(out[k]) + "+carried by " + str(m.kind)
	return out


## To town, then floor 9 laid as laying `nm`, he set on its waypoint, the monsters held still.
func _visit(nm: String) -> void:
	M.go_to("town", "start")
	await M._wait(1.2)
	await _settle()
	M.way_depth = maxi(M.way_depth, 9)
	NewFloor.on = true
	NewFloor.last.erase("floor9")
	M.visit_keep = {"place": "floor9", "seed": 4242, "layout": nm}
	M._build("floor9", "way")
	M._arrived()
	await M._wait(1.2)
	h.world = M._free_near(M._way.at)
	h._place()
	M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	await M._wait(0.5)


## From town, the town's waypoint pressed: back down to floor 9.
func _back_down() -> Dictionary:
	var tw = M._way
	h.world = M._free_near(tw.at)
	h._place()
	await M._wait(0.6)
	var says: String = str(M.prompt()[0])
	await _press_use()
	await M._wait(1.5)
	await _settle()
	M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	await M._wait(0.5)
	return {"says": says, "laid": str(NewFloor.pick.get("floor9", ""))}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var on: bool = QG.WAYHOME_OPEN
	var sw := "ON" if on else "OFF"
	var q6 = M.quest610
	var G = M.quest_guard
	var lays: Array = Array(M._arg("w9lay").split(",", false)) if M._arg("w9lay") != "" else NewFloor.layings("floor9")
	for nm in lays:
		q6.feather = "given"
		q6.pieces = 0
		# --- GIVEN: the carriers alive ---
		await _visit(nm)
		var before := _ledger()
		var r0: int = G.refused
		var tag := "%s_%s" % [nm, sw]
		await _press_use()
		await M._wait(0.3)
		await _snap(tag + "_given_0.3s")
		var gone_home: bool = M.is_home(M.place)
		if not gone_home:
			await M._wait(1.7)
			await _snap(tag + "_given_2s")
			await M._wait(2.0)
			await _snap(tag + "_given_4s")
		await M._wait(1.0)
		await _settle()
		gone_home = M.is_home(M.place)
		var said: String = G.last_line if G.refused > r0 else ""
		if on:
			_line(gone_home, "%s GIVEN, carriers alive %s: the use button %s" % [tag, str(before), "took him home to " + M.place if gone_home else "REFUSED: '" + said + "'"])
			if gone_home:
				await _snap(tag + "_given_home")
				var b := await _back_down()
				await _snap(tag + "_given_back_down")
				var after := _ledger()
				_line(b["says"].contains("dungeon 9") and M.place == "floor9" and str(after) == str(before),
					"%s GIVEN: the town's waypoint '%s'; back down on %s (laid %s); the ledger before %s, after %s" % [tag, b["says"], M.place, b["laid"], str(before), str(after)])
		else:
			_line(not gone_home and said.ends_with("still carries a WARD-STONE PIECE."), "%s GIVEN, carriers alive %s: the use button refused (today's): '%s'" % [tag, str(before), said])
		# --- LYING ---
		await _visit(nm)
		# (a carrier felled 6 tiles off, past the 3.2 that draw a piece to him: his piece lies where he fell)
		var spot: Vector2 = M._free_near(M._way.at + Vector2(6, 0))
		var felled = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.has_meta("piece") and str(m.kind) != "stag" and felled == null:
				felled = m
		var fk := int(felled.get_meta("piece")) if felled != null else -1
		if felled != null:
			felled.world = spot
			felled.dead = true
			q6.killed(felled)
		await M._wait(1.2)
		h.world = M._free_near(M._way.at)
		h._place()
		await M._wait(0.3)
		var lie0 := _ledger()
		var r1: int = G.refused
		var b0: int = G.brought.size()
		await _press_use()
		await M._wait(1.5)
		await _settle()
		var said1: String = G.last_line if G.refused > r1 else ""
		if on:
			var home1: bool = M.is_home(M.place)
			var b1 := {"says": "", "laid": ""}
			if home1:
				b1 = await _back_down()
			var after1 := _ledger()
			# (the felled carrier's piece: lying before, carried again (or lying again) after; not his, and in one place only)
			var k1 := fk
			var again: bool = k1 >= 0 and str(lie0[k1]) == "lying" and (str(after1[k1]).begins_with("carried by") or str(after1[k1]) == "lying") and not str(after1[k1]).contains("+")
			# (A FOUND PIECE COMES WITH HIM, quest_guard.gd PIECES_COME: felled by him, it is found, and his as he goes home)
			if QG.PIECES_COME:
				again = k1 >= 0 and str(lie0[k1]) == "lying" and str(after1[k1]) == "his"
			_line(home1 and said1 == "" and M.place == "floor9" and again,
				"%s LYING %s: the use button took him home (%s, nothing said '%s'); back down (laid %s): the ledger %s" % [tag, str(lie0), home1, said1, b1["laid"], str(after1)])
		else:
			_line(not M.is_home(M.place) and said1.contains("still lies"), "%s LYING %s: the use button refused: '%s'; brought to him: %s (he can walk to it: %s)" % [
				tag, str(lie0), said1, G.brought.size() > b0, G._reachable(spot, float(q6.PULL))])
			if lays.find(nm) == 0:
				await _snap(tag + "_lying_refused")
		# --- WAY ON ---
		q6.pieces = 0
		await _visit(nm)
		var ways = M.ways
		if ways != null and is_instance_valid(ways) and ways.way_kind() != "":
			var r2: int = G.refused
			ways._boss_dead = true
			ways._open()
			await M._wait(float(ways._secs) + 0.6)
			var tiles: Array = ways.onward_tiles("way") if ways.has_method("onward_tiles") else []
			var into: Vector2 = Vector2(float(tiles[0] % M.map.w) + 0.5, float(tiles[0] / M.map.w) + 0.5) if not tiles.is_empty() else Vector2(float(ways._w["onward"]["x"]), float(ways._w["onward"]["y"]))
			h.world = into
			h._place()
			await M._wait(1.0)
			await _settle()
			var said2: String = G.last_line if G.refused > r2 else ""
			_line(M.place == "floor9" and said2.ends_with("still carries a WARD-STONE PIECE."), "%s WAY ON (%s, %s): walked into it with carriers alive: %s, '%s'" % [
				tag, ways.way_kind(), ways.state, "still on " + M.place if M.place == "floor9" else "LEFT to " + M.place, said2])
		else:
			_line(false, "%s WAY ON: no way on here" % tag)
		# --- TAKEN ---
		q6.pieces = 0
		await _visit(nm)
		var chief = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.has_meta("piece") and int(m.get_meta("piece")) == 1:
				chief = m
		if chief == null:
			_line(false, "%s TAKEN: no carrier of the second piece here %s" % [tag, str(_ledger())])
			continue
		chief.world = M._spot_near(M._way.at, 5.0, chief.world)
		chief.dead = true
		q6.killed(chief)
		await M._wait(0.8)
		for t in q6._things:
			if t["what"] == "piece" and is_instance_valid(t["node"]):
				h.world = t["at"]
				h._place()
		await M._wait(2.0)
		var took := _ledger()
		var his: bool = str(took[1]) == "his"
		if on:
			h.world = M._free_near(M._way.at)
			h._place()
			await M._wait(0.4)
			await _press_use()
			await M._wait(1.5)
			await _settle()
			var home2: bool = M.is_home(M.place)
			var b2 := {"says": "", "laid": ""}
			if home2:
				b2 = await _back_down()
			var after2 := _ledger()
			_line(his and home2 and M.place == "floor9" and str(after2[1]) == "his", "%s TAKEN: the Troll Chieftain's piece picked up (%s); home %s and back down (laid %s): the ledger %s" % [
				tag, str(took), home2, b2["laid"], str(after2)])
		else:
			_line(his, "%s TAKEN: the Troll Chieftain's piece picked up: %s" % [tag, str(took)])
	NewFloor.on = false
	M.visit_keep = {}
	M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
	print("WAY9 DONE (switch %s): %d cases, %d WRONG" % [sw, n, wrong])
