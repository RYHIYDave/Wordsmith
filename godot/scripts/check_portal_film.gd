## THE PORTAL, ITS FILM (`--only=portal --part=film --portal=1 --townanew=1`, tools/portal_film.sh), 25 to 30 seconds in the castle hall, nothing over the picture: he comes from the
## forge, the wheel wakes and chooses, he looks in and is gone; it throws him home, his loot after him; he goes up to it once more, and it is a fifth.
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
	var spot := Vector2(P.at.x + P.LANDS.x, P.at.y + P.LANDS.y)
	_h.world = Vector2(18.5, 8.5)
	_h.home = _h.world
	_look(Vector2(1, 0))
	_h._place()
	# (the armourer at his iron, and nothing of this makes him look up)
	_act("armourer", 90.0)
	await _for(0.5)
	P.told.clear()
	print("PORTAL ZERO %.3f %d" % [P._clock, Engine.get_process_frames()])
	_began = P._clock
	_mark("portal")
	# (he looks on a while, then turns to the thing in the wall)
	await _for(1.5)
	_look(Vector2(-1, -0.3))
	await _for(0.5)
	await _to(Vector2(16.0, 9.3), false, 5.0)
	await _to(spot + Vector2(0.15, 0.1), false, 4.0)
	_look(Vector2(0.1, -1))
	await _for(0.6)
	P.holds = true
	P.begin(picks[0])
	_said(P, "it wakes")
	while P.state == "turning":
		await _frame()
	_said(P, "the wood")
	# he looks in; its leaves go past him
	await _for(2.8)
	P.holds = false
	while P.state != "gone":
		await _frame()
	_said(P, "gone")
	_curtain(true)
	await _for(0.5)
	_curtain(false)
	P._bits.clear()
	P.come_out()
	_said(P, "thrown home")
	await _for(4.2)
	# he has his breath back, goes after what has rolled away, and turns round to it again
	await _to(spot + Vector2(-1.5, 1.2), false, 3.0)
	await _for(0.7)
	_look(Vector2(0.7, -0.7))
	await _for(0.9)
	await _to(spot + Vector2(0.1, 0.1), false, 3.0)
	_look(Vector2(0.1, -1))
	await _for(0.3)
	P.holds = true
	P.begin(picks[4])
	_said(P, "once more")
	while P.state == "turning":
		await _frame()
	_said(P, "the Moth")
	await _for(4.8)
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
