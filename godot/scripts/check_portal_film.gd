## THE PORTAL, ITS FILM (`--only=portal --part=film --portal=1 --townanew=1`, tools/portal_film.sh), 25 to 30 seconds in the castle hall, nothing over the picture: he comes from the armourer past the
## mystic; the wheel wakes, chooses (`--place=16`: which place), and has him; it throws him home, his loot after him; he goes up to it once more, and it is a black stone: the opening is the swamp eye.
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
	P.rest()
	P._bits.clear()
	P.pos = 6.0
	M.loot.wheel_met = {}
	var place := int(M._arg("place")) if M._arg("place") != "" else 16
	var spot := Vector2(P.at.x + P.LANDS.x, P.at.y + P.LANDS.y)
	_h.world = Vector2(18.2, 8.7)
	_h.home = _h.world
	_look(Vector2(1, -0.4))
	_h._place()
	# (the armourer at his iron, and nothing of this makes him look up)
	_act("armourer", 90.0)
	_act("mystic", 90.0)
	await _for(0.6)
	P.told.clear()
	print("PORTAL ZERO %.3f %d" % [P._clock, Engine.get_process_frames()])
	_began = P._clock
	_mark("portal")
	# 0 to 4: he turns from the forge and comes across the hall, past the mystic's counter
	await _for(0.55)
	await _to(Vector2(16.3, 9.7), false, 3.0)
	await _to(Vector2(14.9, 11.1), false, 3.0)
	# 4 to 9: as he comes near it wakes; it rolls while he walks up to it and stands before it
	P.holds = true
	P.begin({"level": 7, "floor": place, "name": "", "big": false, "boss": ""})
	_said(P, "it wakes")
	await _to(spot + Vector2(0.15, 0.1), false, 3.0)
	_look(Vector2(0.1, -1))
	while P.state == "turning":
		await _frame()
	_said(P, "a place")
	await _for(1.25)
	# (he walks in; it has him before he is there)
	P.holds = false
	P.t = P.stays() - 0.32
	await _to(Vector2(P.at.x + 0.05, P.at.y + 1.7), false, 0.4)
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
	await _for(3.1)
	# (he goes after what lies there, and has it)
	await _to(Vector2(P.at.x - 1.6, P.at.y + 2.75), false, 2.0)
	await _to(Vector2(P.at.x - 1.7, P.at.y + 3.9), false, 2.0)
	await _for(0.25)
	await _to(spot + Vector2(0.4, 0.0), false, 3.0)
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
	await _to(spot + Vector2(-0.75, 0.1), false, 1.0)
	_look(Vector2(0.4, -1))
	await _for(0.55)
	await _to(spot + Vector2(1.05, 0.1), false, 1.5)
	_look(Vector2(-0.4, -1))
	while P.state != "gone":
		await _frame()
	_said(P, "through the slit")
	# (the lids shut; it stands; nothing)
	await _for(1.05)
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
