## THE PORTAL, ITS FILM (`--only=portal --part=film --portal=1 --townanew=1`, tools/portal_film.sh), 25 to 30 seconds in the castle hall, nothing over the picture: he comes from the
## forge, the wheel wakes and chooses, he looks in and is gone; it throws him home, his loot after him; he goes up to it once more, and it is a fifth.
extends "res://scripts/check_town_film.gd"

var _dark: ColorRect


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
	_h.world = Vector2(18.3, 9.7)
	_h.home = _h.world
	_look(Vector2(-1, 0))
	_h._place()
	# (the armourer at his iron, and nothing of this makes him look up)
	_act("armourer", 90.0)
	await _for(0.5)
	P.told.clear()
	print("PORTAL ZERO %.3f %d" % [P._clock, Engine.get_process_frames()])
	_mark("portal")
	await _for(0.7)
	await _to(Vector2(15.6, 9.75), false, 5.0)
	await _to(spot + Vector2(0.15, 0.1), false, 4.0)
	_look(Vector2(0.1, -1))
	await _for(0.35)
	P.holds = true
	P.begin(picks[0])
	_said(P, "it wakes")
	while P.state == "turning":
		await _frame()
	_said(P, "the wood")
	# he looks in; its leaves go past him
	await _for(1.9)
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
	await _for(3.1)
	# he has his breath back, goes after what has rolled away, and turns round to it again
	await _to(spot + Vector2(-1.5, 1.2), false, 3.0)
	await _for(0.45)
	_look(Vector2(0.7, -0.7))
	await _for(0.55)
	await _to(spot + Vector2(0.1, 0.1), false, 3.0)
	_look(Vector2(0.1, -1))
	await _for(0.3)
	P.holds = true
	P.begin(picks[4])
	_said(P, "once more")
	while P.state == "turning":
		await _frame()
	_said(P, "the Moth")
	await _for(3.0)
	_mark("end")
	_on = false
	for q in P.told:
		print("PORTAL SOUND %.3f %s" % q)
	print("PORTAL FILM DONE")


func _said(P, what: String) -> void:
	print("PORTAL MOMENT %.3f %s" % [P._clock, what])
