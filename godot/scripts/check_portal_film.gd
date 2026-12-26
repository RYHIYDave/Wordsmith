## THE PORTAL, ITS FILM (`--only=portal --part=film --portal=1 --townanew=1`, tools/portal_film.sh), 25 to 30 seconds in the castle hall, nothing over the picture: he comes from the armourer past the
## mystic; the wheel wakes, chooses (`--leads=9`: to which place), and has him; it throws him home, his loot after him; he goes up to it once more, and it is a black stone: the opening is the swamp eye.
extends "res://scripts/check_town_film.gd"

var _dark: ColorRect
var _began := 0.0


func _curtain(on: bool) -> void:
	if _dark == null:
		var l := CanvasLayer.new()
		l.layer = 90
		_m.get_tree().root.add_child(l)
		_dark = ColorRect.new()
		_dark.color = Color("#05040c")
		_dark.set_anchors_preset(Control.PRESET_FULL_RECT)
		l.add_child(_dark)
	_dark.visible = on


func _look(to: Vector2) -> void:
	_h.face = to
	_h._turn(to)


## To that very spot (`_to` is content a tile short of it).
func _step(at: Vector2, most := 2.0) -> void:
	var t := 0.0
	while t < most and _h.world.distance_to(at) > 0.17:
		_go(_screen(at - _h.world))
		t += await _frame()
	_go(Vector2.ZERO)


func portal(M, hero, dir: String, P, picks: Array) -> void:
	_m = M
	_h = hero
	_dir = dir
	_h.unhurt = true
	_h.walked = 5.0
	_h.life = _h.max_life
	AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Music"), -10.0)
	for w in _folk_there():
		w["rounds"] = 99
	if M._arg("ways") == "1":
		# (which ways are open from the forge to the wheel, round the front of the mystic's stall)
		for a in [Vector2(18.9, 7.9), Vector2(19.6, 9.2), Vector2(18.4, 7.4), Vector2(20.4, 9.4)]:
			for b in [Vector2(16.6, 13.4), Vector2(17.6, 13.8), Vector2(19.4, 12.4), Vector2(15.6, 12.4)]:
				var L: Array = _way(a, b)
				print("WAY %s to %s: %d, %s" % [a, b, L.size(), L.map(func(q): return Vector2(q).snapped(Vector2(0.1, 0.1)))])
		for w in _folk_there():
			print("WHO ", w.get("kind", "?"), " ", w.get("at", w.get("world", "?")))
		return
	P.rest()
	P._bits.clear()
	P.pos = 6.0
	M.loot.wheel_met = {}
	var place := int(M._arg("leads")) if M._arg("leads") != "" else 9
	var spot := Vector2(P.at.x + P.LANDS.x, P.at.y + P.LANDS.y)
	_h.world = Vector2(18.9, 7.9)
	_h.home = _h.world
	_look(Vector2(1, -0.4))
	_h._place()
	# (the armourer at his iron, and nothing of this makes him look up)
	_act("armourer", 90.0)
	await _for(0.6)
	P.told.clear()
	print("PORTAL ZERO %.3f %d" % [P._clock, Engine.get_process_frames()])
	_began = P._clock
	_mark("portal")
	# 0 to 4: he turns from the forge and comes across the hall, past the mystic's counter
	await _for(2.2)
	await _to(Vector2(16.3, 9.6), false, 3.0)
	_act("mystic")
	await _to(Vector2(15.3, 11.0), false, 3.0)
	# 4 to 9: as he comes near it wakes; it rolls while he walks up to it and stands before it
	P.holds = true
	P.begin({"level": 7, "floor": place, "name": "", "big": false, "boss": ""})
	_said(P, "it wakes")
	await _step(spot + Vector2(0.15, 0.1), 3.0)
	_look(Vector2(0.1, -1))
	while P.state == "turning":
		await _frame()
	_said(P, "a place")
	await _for(1.5)
	# (he walks in; it has him before he is there)
	P.holds = false
	P.t = P.stays() - 0.32
	await _step(Vector2(P.at.x + 0.05, P.at.y + 1.6), 0.4)
	while P.state != "gone":
		await _frame()
	_said(P, "gone")
	_curtain(true)
	await _for(0.3)
	_curtain(false)
	P._bits.clear()
	# 9 to 14: home again
	P.come_out()
	_said(P, "thrown home")
	await _for(3.5)
	# (he goes after what lies there, and has it)
	await _step(Vector2(P.at.x - 1.75, P.at.y + 2.6))
	await _step(Vector2(P.at.x - 1.75, P.at.y + 4.1))
	await _step(Vector2(P.at.x - 0.7, P.at.y + 4.3))
	await _for(0.55)
	await _step(spot + Vector2(0.3, 0.0), 3.0)
	_look(Vector2(0.1, -1))
	# 14 to 27: once more
	P.holds = false
	P.begin({"level": 10, "floor": 10, "name": "", "big": true, "boss": "eye"})
	_said(P, "once more")
	while P.state == "turning":
		await _frame()
	_said(P, "the Eye")
	# (it opens, looks about, finds him: he steps back to the left, and to the right, and it goes with him)
	while P.t < 2.35:
		await _frame()
	await _step(spot + Vector2(-1.45, 0.1), 1.0)
	_look(Vector2(0.4, -1))
	await _for(0.55)
	await _step(spot + Vector2(1.45, 0.0), 1.5)
	_look(Vector2(-0.4, -1))
	while P.state != "gone":
		await _frame()
	_said(P, "through the slit")
	# (the lids shut; it stands; nothing)
	await _for(1.1)
	_mark("end")
	_on = false
	# (what sounds in it, and when, from the film's first picture)
	var L: Array = P.told.map(func(q): return {"at": snappedf(q[0] - _began, 0.01), "sound": q[1] + "_1" if not str(q[1]).contains("clack") else q[1]})
	var out := FileAccess.open(_dir + "/sounds.json", FileAccess.WRITE)
	out.store_string("[\n" + ",\n".join(L.map(func(q): return "  " + JSON.stringify(q))) + "\n]\n")
	out.close()
	for q in P.told:
		print("PORTAL SOUND %.3f %s" % q)
	print("PORTAL FILM DONE")


func _said(P, what: String) -> void:
	print("PORTAL MOMENT %.3f %s" % [P._clock, what])
