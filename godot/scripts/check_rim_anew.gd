## THE SHAFT'S RIM PAINTED ANEW, ITS STATES (`--only=townanew --town=rim --part=states --townanew=1 --shots=<dir>`; rim_anew.gd): a line a step (OK or WRONG), and the sum, RIMANEW; a
## picture of each: nobody's yet; Endless 12 come to, its notch burning; two shards held, and three; three words on the gate; all four shards, the tablet set, its shards catching one after
## another, the landing opening, open; come again, still open. And what one walks against: the pit, the stranger's post.
extends "res://scripts/check_town_anew.gd"

var _n := 0
var _bad: Array = []


func _line(ok: bool, what: String) -> void:
	_n += 1
	if not ok:
		_bad.append(_n)
	print("RIMANEW %02d %s: %s" % [_n, "OK" if ok else "WRONG", what])


## How many dots within `r` of a place change on the screen as a mover of the place is taken away.
func _changes(key: String, at: Vector2, z: float, r: int) -> int:
	var A = _m.prison_anew
	var was: int = A._movers[key]["shown"]
	var pics: Array = []
	for k in [was, 99]:
		A._show(key, k)
		await _m.get_tree().process_frame
		await RenderingServer.frame_post_draw
		pics.append(_m.get_viewport().get_texture().get_image())
	A._show(key, was)
	var p: Vector2 = _m.get_viewport().get_canvas_transform() * (_m.Iso.to_screen(at.x, at.y) - Vector2(0, z * 39.2))
	var n := 0
	for y in range(-r, r + 1):
		for x in range(-r, r + 1):
			if pics[0].get_pixel(int(p.x) + x, int(p.y) + y) != pics[1].get_pixel(int(p.x) + x, int(p.y) + y):
				n += 1
	return n


## Push him that way on the screen, as the thumb does where the phone's stick is up (it says where he goes, each frame).
func _push(d: Vector2) -> void:
	var T = _m._touch
	if T != null and T.on:
		T.stick["active"] = d != Vector2.ZERO
		T.stick["dx"] = d.x
		T.stick["dy"] = d.y
	else:
		_h.auto_dir = d


func states(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	_h.unhurt = true
	M.open_endless(20)
	M.endless = 0
	M.rim_seen = 0
	M.quarters = 0
	M.plan = []
	M.final_open = false
	await M.go_to("rim", "start")
	await M._wait(1.0)
	var A = M.prison_anew
	_line(M.town.anew == A and A != null and A.shows() == [0, 0, 0, 0] and M.town.folk != null, "come to it with nothing: no notch, no trophy, no shard, the landing shut: %s" % [A.shows() if A != null else "today's"])
	await _put(Vector2(8.5, 8.4))
	await _shot("r01_nothing")
	M.endless = 12
	M.quarters = 5
	await M.go_to("rim", "start")
	await M._wait(1.0)
	A = M.prison_anew
	_line(A.shows() == [12, 2, 2, 0] and A._cut[1] == true, "Endless 12, two of the shards: %s, the newest notch burning (%s)" % [A.shows(), A._cut[1]])
	await _shot("r02_twelve_two")
	M.endless = 70
	M.rim_seen = 70
	M.quarters = 7
	M.plan = M.loot.words.keys().slice(0, 3) if M.loot.words.size() >= 3 else ["fire", "swift", "power"]
	await M.go_to("rim", "start")
	await M._wait(1.0)
	A = M.prison_anew
	_line(A.shows() == [70, 3, 3, 0] and A._cut[1] == false and M.town.rim_node._gems.size() == 3, "Endless 70, three of them, three words on the gate: %s, words %d" % [A.shows(), M.town.rim_node._gems.size()])
	await _shot("r03_seventy_three")
	# (each of them really seen: the picture round its mount is not the same with it and without)
	var seen: Array = []
	for i in 3:
		seen.append(await _changes("trophy%d" % i, Vector2(11.5 + [-1.02, -0.34, 0.34][i], 5.63), 0.78, 14))
	_line(seen.all(func(v): return v > 60), "each trophy is seen on its mount (dots that change as it is taken away: %s)" % [seen])
	# WHAT ONE WALKS AGAINST
	var L: Dictionary = M.town.data
	var R := preload("res://scripts/rim.gd")
	_line(not R.holds(L, 12.0, 12.0, 0.2) and M.map.walk[11 * int(M.map.w) + 3] == 0 and M.map.walk[11 * int(M.map.w) + 5] == 1, "the pit holds him off; the stranger's post does; before him the floor is open")
	# THE TABLET
	M.quarters = 15
	await M.go_to("rim", "start")
	await M._wait(1.0)
	A = M.prison_anew
	_line(A.shows() == [70, 4, 4, 0] and M.tablet_due(), "all four: %s; the bench asks for them" % [A.shows()])
	await _put(Vector2(9.0, 13.6), 0.8)
	M.set_tablet()
	for s in [["r04_shards_catch", 0.6], ["r05_flares", 1.3], ["r06_landing_cross", 2.3], ["r07_plates_part", 3.6], ["r08_stands_open", 6.2]]:
		while float(M.town.rim_node.key["age"]) < float(s[1]):
			await M.get_tree().process_frame
		await _shot(s[0])
	_line(A.shows()[3] == 6 and M.town.rim_node.key["open"] and M.final_open, "the tablet set: the landing open (%s)" % [A.shows()])
	await M.go_to("rim", "start")
	await M._wait(1.2)
	A = M.prison_anew
	_line(A.shows()[3] == 6 and A.shows()[2] == 4 and A.shows()[1] == 0, "come again: open at once, the tablet burning in the bench, the mounts empty (%s)" % [A.shows()])
	await _shot("r09_come_again")
	var w0: int = A.grounds.piece("wheel0")
	await M._wait(1.0)
	_line(A.grounds.piece("wheel0") != w0, "the works' wheels turn (%d, then %d)" % [w0, A.grounds.piece("wheel0")])
	# WALKED ONTO: down through it
	_h.world = Vector2(9.0, 12.4)
	_h._place()
	var t := 0.0
	while t < 6.0 and M.place == "rim" and not M._going:
		_push(Vector2(45.8, 17.8).normalized()) # (the way on the screen)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_push(Vector2.ZERO)
	_line(M.place == "final" or M._going, "walked out onto the open landing: down it (%s)" % M.place)
	print("RIMANEW: %d of %d; WRONG: %s" % [_n - _bad.size(), _n, _bad])
