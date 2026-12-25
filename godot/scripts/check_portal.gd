## THE PORTAL, ITS PICTURES (`--only=portal --portal=1 --townanew=1 --shots=<dir> --phone=1266x585 --touch=1`; portal.gd): each a whole screen of the phone, nothing over it.
##   (no --part)   the hall: from where one comes in, before the wheel at rest, and at the lock with the wood in it
##   --part=spin   the turn, a picture every other frame: spin_<frame>.png, and its moments told (`PORTAL AT <frame> <seconds> <stones gone by>`)
##   --part=places the four places in the light, and the fifth: place_<floor>.png, fifth.png
##   --part=inout  he goes in, he is thrown out: in_<frame>.png, out_<frame>.png
##   --part=stills all of these in one run     --town=camp, --town=rim   the wheel in the other two towns, at rest and open
extends RefCounted

const PICKS := [
	{"level": 7, "floor": 9, "name": "THE HOLLOW WOOD", "big": false, "boss": ""}, {"level": 8, "floor": 10, "name": "THE SUNKEN FEN", "big": false, "boss": ""},
	{"level": 9, "floor": 16, "name": "THE SWAN GARDENS", "big": false, "boss": ""}, {"level": 11, "floor": 3, "name": "THE FOUNDRY", "big": false, "boss": ""},
	{"level": 20, "floor": 20, "name": "THE QUIET TOWER", "big": true, "boss": "moth"},
]
var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	var where: String = {"camp": "camp", "rim": "rim"}.get(M._arg("town"), "town")
	await M.go_to(where, "gate" if where == "town" else "start")
	var P = M.town.portal
	if P == null:
		print("PORTAL: none here")
		return
	print("PORTAL holds %.1f MB in the picture memory" % P.held())
	var before := Vector2(P.at.x - 0.1, P.at.y + 2.9)
	await _put(before, Vector2(0, -1), 1.2)
	if where != "town":
		await _shot("%s_rest" % where)
		await _open_now(P, PICKS[0])
		await _shot("%s_open" % where)
		await _put(Vector2(float(M.town.data["start"]["x"]), float(M.town.data["start"]["y"])), Vector2(0.7, 0.7), 0.6)
		P.rest()
		await _shot("%s_come_in" % where)
		print("PORTAL DONE")
		return
	var part: String = M._arg("part")
	if part == "" or part == "stills":
		await _shot("hall_rest")
		await _put(Vector2(12.9, 11.8), Vector2(0.7071, 0.7071), 0.8)
		await _shot("hall_come_in")
		await _put(before, Vector2(0, -1), 0.6)
		await _open_now(P, PICKS[0])
		await _shot("hall_lock")
	if part == "places" or part == "stills":
		for p in PICKS:
			await _open_now(P, p)
			await _shot("fifth" if p["big"] else "place_%d" % p["floor"])
	if part == "spin" or part == "stills":
		await _put(before, Vector2(0, -1), 0.4)
		P.rest()
		P.pos = 6.0
		P._bits.clear()
		P.begin(PICKS[0])
		var f := 0
		while P.state == "turning" or (P.state == "open" and P.t < 0.4):
			print("PORTAL AT %d %.3f %.2f" % [f, P.t, P.pos])
			await _shot("spin_%03d" % f)
			f += 1
	if part == "inout" or part == "stills":
		await _put(before, Vector2(0, -1), 0.4)
		await _open_now(P, PICKS[0], false)
		var f := 0
		while P.state != "gone":
			if P.state == "taking":
				print("PORTAL IN %d %.3f" % [f, P._taking])
				await _shot("in_%03d" % f)
				f += 1
			else:
				await _m.get_tree().process_frame
		await _m._wait(0.3)
		P.come_out()
		for k in 75:
			await _shot("out_%03d" % k, k < 40 or k % 5 == 0)
	print("PORTAL DONE")


## At the lock: the turn begun and gone through to where the light is open, and held there with its wind blowing.
func _open_now(P, p: Dictionary, hold := true) -> void:
	P.rest()
	P._bits.clear()
	P.begin(p)
	P.holds = hold
	while P.state == "turning":
		await _m.get_tree().process_frame
	if hold:
		await _m._wait(1.1)


func _bare() -> void:
	for n in _m.get_children():
		if n is CanvasLayer:
			n.visible = false
	if _m.town._names != null:
		_m.town._names.visible = false
	if _m.quest610 != null and _m.quest610._marks != null:
		_m.quest610._marks.modulate.a = 0.0
	if _m._touch != null:
		_m._touch.modulate.a = 0.0


func _put(at: Vector2, face: Vector2, secs := 0.4) -> void:
	_h.world = at
	_h.home = at
	_h._sprite.visible = true
	_h.face = face
	_h._turn(face)
	_h._place()
	await _m._wait(secs)


func _shot(name: String, keep := true) -> void:
	_bare()
	await _m.get_tree().process_frame
	await RenderingServer.frame_post_draw
	if keep:
		_m.get_viewport().get_texture().get_image().save_png(_dir + "/" + name + ".png")
