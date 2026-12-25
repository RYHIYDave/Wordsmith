## THE TOWN PAINTED ANEW, ITS FILM (`--only=townanew --part=film --townanew=1`, tools/town_film.sh): he comes in by the gate, walks past all four, and
## stands a while at the ring. Nothing over the picture: no buttons, no names, no words. (His walking is floor 19's film's own.)
extends "res://scripts/check_keep_anew.gd"


func film(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	_h.unhurt = true
	_h.walked = 5.0
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	M.way_depth = 6
	await M.go_to("town", "in_gate")
	_nothing_over()
	_h.life = _h.max_life
	for w in _folk_there():
		w["rounds"] = 99
	# (in the gate's mouth)
	_h.world = Vector2(14.5, 6.12)
	_h.home = _h.world
	_h.face = Vector2(0, 1)
	_h._place()
	await _for(0.4)
	_mark("town")
	await _for(0.5)
	await _to(Vector2(14.4, 8.9), false, 3.0)
	await _for(1.2)
	# the stranger: only his eyes go with him
	await _to(Vector2(12.4, 8.4), false, 4.0)
	await _to(Vector2(8.6, 8.4), false, 4.0)
	await _for(4.4)
	# the smith at his iron, from the coals to the third stroke; then close, and he looks up
	await _to(Vector2(16.4, 9.4), false, 5.0)
	_act("armourer")
	await _until("armourer", 0.72)
	await _to(Vector2(17.4, 9.4), false, 3.0)
	await _for(1.8)
	# the mystic: his lamp, his bottle
	await _to(Vector2(14.6, 14.9), false, 5.0)
	_act("mystic")
	await _until("mystic", 0.62)
	await _to(Vector2(17.6, 15.4), false, 3.0)
	await _for(1.6)
	# the ring: from its edge while a rune goes into it, then in, and he looks up
	await _to(Vector2(13.4, 15.0), false, 5.0)
	_h._turn(Vector2(-0.97, -0.2))
	await _for(1.6)
	_act("wordsmith")
	await _until("wordsmith", 0.97)
	await _to(Vector2(11.4, 15.8), false, 3.0)
	_h._turn(Vector2(-0.85, -0.5))
	await _for(6.0)
	_mark("end")
	print("TOWN FILM DONE")


## THE CAMP IN THE CITY, ITS FILM (`--town=camp`): in from the fen, the gate drops behind him; past the stranger and the fire to the mystic and the smith; the carts
## hauled off the street, and the way on wakes.
func camp(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	_h.unhurt = true
	_h.walked = 5.0
	var loot = M.loot
	for k in ["ring_lit", "taught", "quest_given", "meld_ask"]:
		loot.set(k, true)
	loot.quest = ""
	loot.furnace = "done"
	loot.meld = "open"
	loot.cleared = 9
	M.way_depth = 11
	loot.gate_dropped = false
	for k in ["city_water", "city_oven", "city_shutters"]:
		loot.set(k, "on")
	loot.city_carts = false
	M.go_to("camp", "in_gate")
	while M.place != "camp" or M.town == null or M.town.city_gate == null or M.town.city_gate.film == "":
		await M.get_tree().process_frame
	for w in _folk_there():
		w["rounds"] = 99
	while M.town.city_gate._wait > 0.05:
		await M.get_tree().process_frame
	_mark("camp")
	while M.town.city_gate.film != "":
		await _frame()
	await _for(0.5)
	await _to(Vector2(18.6, 20.6), false, 3.0)
	await _to(Vector2(23.4, 21.2), false, 3.0)
	_act("mystic")
	await _to(Vector2(26.6, 20.9), false, 2.0)
	_act("armourer", 90.0)
	await _to(Vector2(30.2, 18.6), false, 3.0)
	await _for(2.6)
	await _to(Vector2(32.0, 22.6), false, 3.0)
	while M.town.city_more.film != "":
		await _frame()
	await _for(2.6)
	_mark("end")
	print("TOWN FILM DONE")


## THE SHAFT'S RIM, ITS FILM (`--town=rim`): from the gate past the record stone and the stranger, round the pit past the smith and the mystic to the wordsmith; the tablet
## set in his bench, its shards catching, and the landing over the pit opens.
func rim(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	_h.unhurt = true
	_h.walked = 5.0
	var loot = M.loot
	for k in ["ring_lit", "taught", "quest_given", "meld_ask"]:
		loot.set(k, true)
	loot.quest = ""
	loot.furnace = "done"
	loot.meld = "open"
	loot.cleared = 20
	loot.level = 20
	loot.derive()
	M.open_endless(20)
	M.endless = 34
	M.rim_seen = 34
	M.quarters = 15
	M.plan = ["fire", "swift", "power"]
	M.final_open = false
	await M.go_to("rim", "start")
	_nothing_over()
	_h.life = _h.max_life
	for w in _folk_there():
		w["rounds"] = 99
	_h.world = Vector2(10.6, 6.9)
	_h.home = _h.world
	_h.face = Vector2(-0.7, 0.7)
	_h._place()
	await _for(0.5)
	_mark("rim")
	await _for(0.6)
	await _to(Vector2(7.2, 9.0), false, 3.0)
	await _to(Vector2(5.8, 11.3), false, 3.0)
	await _for(1.1)
	await _to(Vector2(7.6, 15.4), false, 3.0)
	_act("wordsmith")
	await _to(Vector2(10.9, 16.3), false, 3.0)
	_act("mystic")
	_act("armourer", 90.0)
	await _to(Vector2(14.6, 15.4), false, 3.0)
	await _for(1.0)
	await _to(Vector2(11.0, 16.4), false, 3.0)
	M.town._do("tablet")
	while M.town.rim_node.key.is_empty() or not M.town.rim_node.key["open"]:
		await _frame()
	await _for(0.6)
	await _to(Vector2(7.3, 13.6), false, 3.0)
	_h._turn(Vector2(0.9, -0.2))
	await _for(3.6)
	_mark("end")
	print("TOWN FILM DONE")


## (with the switch off nobody of them is painted anew: the same way is walked, nobody is told his part)
func _folk_there() -> Array:
	return _m.town.folk._who.values() if _m.town.folk != null else []


func _act(who: String, a := 0.0) -> void:
	if _m.town.folk != null:
		if a > 0.0:
			_m.town.folk._go(_m.town.folk._who[who], "act", a)
		else:
			_m.town.folk._go(_m.town.folk._who[who], "act")


func _until(who: String, part: float) -> void:
	if _m.town.folk == null:
		return
	var w: Dictionary = _m.town.folk._who[who]
	while w["list"] == "act" and w["f"] < part * w["lists"]["act"].size():
		await _frame()


func _nothing_over() -> void:
	_m.fx.floaters.clear()
	for n in _m.get_children():
		if n is CanvasLayer:
			n.visible = false
	if _m.town._names != null:
		_m.town._names.visible = false
	if _m._speech != null:
		_m._speech.visible = false
	if _m.quest610 != null and _m.quest610._marks != null:
		_m.quest610._marks.modulate.a = 0.0
	if _m._touch != null:
		_m._touch.modulate.a = 0.0


func _frame() -> float:
	_nothing_over()
	if _on:
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_dir, Engine.get_frames_drawn()], 0.95)
	else:
		await _m.get_tree().process_frame
	return _m.get_process_delta_time()
