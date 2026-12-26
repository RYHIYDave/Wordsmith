## THE PORTAL, ITS PICTURES (`--only=portal --portal=1 --townanew=1 --shots=<dir> --phone=1266x585 --touch=1`; portal.gd): each a whole screen of the phone, nothing over it.
##   (no --part)   the hall: from where one comes in, before the wheel at rest, and at the lock with the wood in it
##   --part=spin   the turn, a picture every other frame: spin_<frame>.png, and its moments told (`PORTAL AT <frame> <seconds> <stones gone by>`)
##   --part=places the four places in the light, and the fifth: place_<floor>.png, fifth.png
##   --part=all    every place in the light, and the four who look out of a fifth: all_<floor>.png
##   --part=steer --cls=<hero>   a stick held down all the while he is thrown home     --part=home --cls=<hero>   thrown home     --part=lists   a hero's own lists
##   --part=greats who looks out of a fifth, one after another     --part=drift   what drifts in it, and the hand
##   --part=inout  he goes in, he is thrown out: in_<frame>.png, out_<frame>.png
##   --part=sounds no picture: he comes from afar, an ordinary choice, in, out, a fifth; what sounded and when: `PORTAL SOUND <seconds> <name>`, moments: `PORTAL MOMENT` (tools/portal_ears.py measures the run's own wav)
##   --part=film   the film (check_portal_film.gd, tools/portal_film.sh)
##   --part=floors --spots=9:59.5,116.5|3 --placesanew=all   (`boss`: where its boss stands) floors as the light in it shows them: nobody about, not even him: <floor>.png (tools/portal_shared.ts cuts them out)
##   --part=stills all of these in one run     --town=camp, --town=rim   the wheel in the other two towns, at rest and open
extends RefCounted

const PICKS := [
	{"level": 7, "floor": 9, "name": "THE HOLLOW WOOD", "big": false, "boss": ""}, {"level": 8, "floor": 10, "name": "THE SUNKEN FEN", "big": false, "boss": ""},
	{"level": 9, "floor": 16, "name": "THE SWAN GARDENS", "big": false, "boss": ""}, {"level": 11, "floor": 3, "name": "THE FOUNDRY", "big": false, "boss": ""},
	{"level": 20, "floor": 20, "name": "THE QUIET TOWER", "big": true, "boss": "moth"},
]
const NewFloor := preload("res://scripts/new_floor.gd")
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
	if M._arg("part") == "floors":
		await _floors(M._arg("spots"))
		return
	var where: String = {"camp": "camp", "rim": "rim"}.get(M._arg("town"), "town")
	await M.go_to(where, "gate" if where == "town" else "start")
	var P = M.town.portal
	if P == null:
		print("PORTAL: none here")
		return
	P.nearer = part_moves()
	print("PORTAL holds %.1f MB in the picture memory" % P.held())
	var before := Vector2(P.at.x + 0.7, P.at.y + 2.7)
	await _put(before, Vector2(0, -1), 1.2)
	if where != "town":
		await _shot("%s_rest" % where)
		await _open_now(P, PICKS[0])
		await _shot("%s_open" % where)
		await _put(Vector2(float(M.town.data["start"]["x"]), float(M.town.data["start"]["y"])), Vector2(0.7, 0.7), 0.6)
		P.rest()
		P._bits.clear()
		await _shot("%s_come_in" % where)
		# (`--floors=5,25`: and who looks out here; then he is thrown home)
		if M._arg("floors") != "":
			await _greats(P, before)
			P.come_out()
			for k in 108:
				await _shot("%s_home_%03d" % [where, k], k % 6 == 0)
		print("PORTAL DONE")
		return
	var part: String = M._arg("part")
	if part == "" or part == "stills":
		await _shot("hall_rest")
		# (his own shape, for flat.png: he stands still, once all dark and once all bright: what differs is he, without his shadow)
		_h.process_mode = Node.PROCESS_MODE_DISABLED
		_m.get_tree().paused = true
		_h.modulate = Color(0, 0, 0)
		await _shot("he_dark")
		_h.modulate = Color(30, 30, 30)
		await _shot("he_bright")
		_h.modulate = Color.WHITE
		_m.get_tree().paused = false
		_h.process_mode = Node.PROCESS_MODE_INHERIT
		await _put(Vector2(12.9, 11.8), Vector2(0.7071, 0.7071), 0.8)
		await _shot("hall_come_in")
		await _put(before, Vector2(0, -1), 0.6)
		await _open_now(P, PICKS[0])
		await _shot("hall_lock")
	if part == "places" or part == "stills":
		for p in PICKS:
			await _open_now(P, p)
			await _shot("fifth" if p["big"] else "place_%d" % p["floor"])
	if part == "all":
		# (every place there is, and the great ones: all_<floor>.png)
		# (`--floors=6,11`: only these)
		for f in (Array(_m._arg("floors").split(",")).map(func(a): return int(a)) if _m._arg("floors") != "" else range(1, 24)):
			await _open_now(P, {"level": f, "floor": f, "name": "", "big": f % 5 == 0, "boss": ""})
			await _shot("all_%d" % f)
	if part == "home":
		# (thrown home, whoever he is (`--cls=`): a picture every third frame)
		P.rest()
		P.come_out()
		for k in 108:
			await _shot("home_%03d" % k, k % 3 == 0)
	if part == "steer":
		# (a stick held down from the first moment: in the air he goes nowhere, and walks as soon as he stands; and once more with none: he does all he does, to its end)
		for stick in [true, false]:
			P.rest()
			_h.world = before
			_h.visible = true
			await _m._wait(0.4)
			if stick:
				Input.action_press("move_down")
			P.come_out()
			var lands: Vector2 = Vector2(P.at.x, P.at.y) + P.LANDS
			var s := 0.0
			var unseen := 0.0
			var up := -1.0
			var later := 0.0
			while s < 4.0:
				await _m.get_tree().process_frame
				s += _m.get_process_delta_time()
				if up < 0.0 and s > 0.1 and _h.visible:
					up = s
				if up < 0.0 and s > 0.1:
					unseen = maxf(unseen, _h.world.distance_to(lands))
				elif up >= 0.0 and s < up + 0.5:
					later = _h.world.distance_to(lands)
			Input.action_release("move_down")
			print("PORTAL STEER %s, stick %s: himself after %.2f s; moved unseen %.2f tiles; half a second later %.2f tiles on; held still %s" % [_h.cls, "down" if stick else "up", up, unseen, later, _h.scene_pace > 0.0])
	if part == "saved":
		# (whom he has met in it goes with his run: written, read, and not written while there is nobody)
		var Save = load("res://scripts/save.gd")
		_m.loot.wheel_met = {}
		var none: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(_m)))
		_m.loot.wheel_met = {10: true, 25: true}
		var both: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(_m)))
		Save.restore_run(_m, none)
		var after_none: Dictionary = _m.loot.wheel_met.duplicate()
		Save.restore_run(_m, both)
		print("PORTAL SAVED %s: nobody met writes %s, two met write %s, read again %s and %s" % ["ok" if not none.has("wheelMet") and after_none.is_empty() and _m.loot.wheel_met == {10: true, 25: true} else "WRONG", none.get("wheelMet", "nothing"), both.get("wheelMet"), after_none, _m.loot.wheel_met])
		# (and to which stone each floor comes, the ones past the last too: every fifth a black one, no other)
		var wrong: Array = range(1, 101).filter(func(f): return (int(P._order[P.stone_of(f)]) % 5 == 0) != (f % 5 == 0))
		print("PORTAL ROUND %s: %d stones; 24 to 40 lead to %s" % ["ok" if wrong.is_empty() else "WRONG at %s" % [wrong], P.STONES, range(24, 41).map(func(f): return P.place_of(f))])
	if part == "cost":
		# (no picture: what its own work costs a frame, milliseconds of the script alone: at rest, with each who looks out, thrown home)
		var many := func(n: int) -> float:
			var a := Time.get_ticks_usec()
			for i in n:
				P._process(1.0 / 60.0)
			return (Time.get_ticks_usec() - a) / 1000.0 / n
		P.rest()
		print("PORTAL COST at rest %.2f ms" % many.call(300))
		for f in [9, 5, 10, 15, 20, 25]:
			P.rest()
			P.begin({"level": f, "floor": f, "name": "", "big": f % 5 == 0, "boss": ""})
			var a := Time.get_ticks_usec()
			P._process(1.0 / 60.0)
			var worst := 0.0
			var sum := 0.0
			var n := 0
			while P.state in ["turning", "open"]:
				a = Time.get_ticks_usec()
				P._process(1.0 / 60.0)
				var ms := (Time.get_ticks_usec() - a) / 1000.0
				worst = maxf(worst, ms)
				sum += ms
				n += 1
			print("PORTAL COST level %d: %.2f ms, at most %.2f" % [f, sum / n, worst])
		P.come_out()
		print("PORTAL COST thrown home %.2f ms" % many.call(250))
	if part == "greats":
		# (WHO LOOKS OUT, one after another, `--floors=5,25`: a picture every `--each` (5) frames: great<floor>_<frame>.png; he walks to the left and to the right before the eye)
		await _greats(P, before)
	if part == "drift":
		# (what drifts in it at rest, a picture every tenth frame, and the hand)
		P.rest()
		P._hand_in = 5.0
		for n in 330:
			await _shot("drift_%03d" % n, n % 10 == 0)
	if part == "spin" or part == "stills":
		await _put(before, Vector2(0, -1), 0.4)
		P.rest()
		P.pos = 6.0
		P._bits.clear()
		P.begin(PICKS[0])
		var f := 0
		while P.state == "turning" or (P.state == "open" and P.t < 0.3):
			print("PORTAL AT %d %.3f %.2f" % [f, P.t + (P.opens() if P.state == "open" else 0.0), P.pos])
			await _shot("spin_%03d" % f)
			f += 1
	if part == "sounds":
		await _put(Vector2(5.4, 13.0), Vector2(0.7, -0.7), 0.6)
		P.told.clear()
		print("PORTAL ZERO %.3f %d" % [P._clock, Engine.get_process_frames()])
		await _m._wait(1.0)
		await _put(before, Vector2(0, -1), 1.0)
		for p in [PICKS[0], PICKS[4]]:
			P.rest()
			P.begin(p)
			print("PORTAL MOMENT %.3f begins %s" % [P._clock, p["name"]])
			var was := "turning"
			while P.state != "gone":
				await _m.get_tree().process_frame
				if P.state != was:
					was = P.state
					print("PORTAL MOMENT %.3f %s" % [P._clock, was])
			await _m._wait(1.2)
			P.come_out()
			print("PORTAL MOMENT %.3f thrown" % P._clock)
			await _m._wait(2.4)
		for q in P.told:
			print("PORTAL SOUND %.3f %s" % q)
	if part == "film":
		await load("res://scripts/check_portal_film.gd").new().portal(_m, _h, _dir, P, PICKS)
	if part == "lists":
		# (what pictures a hero has: every list of his, how many; and twelve of each, one list under another, from the side `--side=`)
		var side := int(_m._arg("side"))
		for place in _h.arts:
			var a = _h.arts[place]
			print("PORTAL LISTS %s %s names %s" % [_h.cls, place, a._names])
			var rows: Array = []
			for l in (90 if a._names.is_empty() else 240):
				if a._names.is_empty() == false and not (str(a.name_of(l)) in ["roll", "struck_f", "struck_b", "fall", "stand2", "stand3", "reload", "town_stand", "hold", "tap3", "big_end"] and a.number(a.name_of(l)) == l):
					continue
				if side < a.sides() and a.count(side, l) > 0:
					rows.append(l)
			print("PORTAL LISTS %s %s side %d: %s" % [_h.cls, place, side, rows.map(func(l): return "%d:%d" % [l, a.count(side, l)] if a._names.is_empty() else "%s:%d" % [a.name_of(l), a.count(side, l)])])
			var sheet := Image.create(12 * 110, maxi(1, rows.size()) * 110, false, Image.FORMAT_RGBA8)
			for r in rows.size():
				for k in 12:
					var g: Dictionary = a.frame(side, rows[r], mini(k * a.count(side, rows[r]) / 12, a.count(side, rows[r]) - 1))
					var im: Image = preload("res://scripts/ink.gd").image(g["tex"])
					im.convert(Image.FORMAT_RGBA8)
					var z := float(g["scale"])
					if absf(z - 1.0) > 0.01:
						im.resize(maxi(1, roundi(im.get_width() * absf(z))), maxi(1, roundi(im.get_height() * absf(z))), Image.INTERPOLATE_NEAREST)
					sheet.blend_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), Vector2i(k * 110 + 55 + int(g["offset"].x * absf(z)), r * 110 + 90 + int(g["offset"].y * absf(z))))
			sheet.save_png(_dir + "/lists_%s_%s_%d.png" % [_h.cls, place, side])
	if part == "poses":
		# (his own pictures these moments are made of, side by side)
		for side in [0, 2, 4]:
			for l in [46, 57]:
				var a = _h._town_moves(side, l)
				var n: int = a.count(side, l)
				var row := Image.create(12 * 130, 130, false, Image.FORMAT_RGBA8)
				for k in 12 if n > 0 else 0:
					var g: Dictionary = a.frame(side, l, k * (n - 1) / 11)
					var im: Image = g["tex"].get_image()
					im.convert(Image.FORMAT_RGBA8)
					row.blend_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), Vector2i(k * 130 + 60 + int(g["offset"].x), 110 + int(g["offset"].y)))
				row.save_png(_dir + "/pose_%d_%d.png" % [side, l])
				print("PORTAL POSE side %d list %d: %d" % [side, l, n])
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
			await _shot("out_%03d" % k, k < 60 or k % 5 == 0)
	print("PORTAL DONE")


func _greats(P, before: Vector2) -> void:
	P.holds = false
	var each := maxi(1, int(_m._arg("each")))
	for f in (Array(_m._arg("floors").split(",")).map(func(a): return int(a)) if _m._arg("floors") != "" else [5, 10, 15, 20, 25]):
		await _put(before, Vector2(0, -1), 0.5)
		P.rest()
		P._bits.clear()
		# (`--brief=1`: as he sees it every time after the first)
		_m.loot.wheel_met = {f: true} if _m._arg("brief") == "1" else {}
		P.begin({"level": f, "floor": f, "name": "", "big": true, "boss": ""})
		var n := 0
		while P.state != "gone" or P.t < 0.7:
			if f == 10 and P.state == "open" and P.t > 2.0:
				# (as he walks: along the front of it)
				var w := Vector2(-1.9 * sin((P.t - 2.0) * 1.9), 0.0) + Vector2(P.at.x + 0.7, P.at.y + 2.7)
				_h.world = w
				_h._place()
			await _shot("great%d_%03d" % [f, n], n % each == 0 and (P.state != "turning" or P.t > (1.9 if f < 25 else 0.0)))
			n += 1
		print("PORTAL GREAT %d: %d frames" % [f, n])
		await _m._wait(0.2)
		_h.visible = true


## (the stills are the phone's whole picture, the camera where it always is)
func part_moves() -> bool:
	return _m._arg("part") == "film"


## Floors, bare. `--spots=1:90.3,74.8;88,70|2:23,72`: of each floor the spots asked for; a floor with none (`--spots=1|2`) from where it shows best.
func _floors(list: String) -> void:
	var All := load("res://scripts/check_all_places.gd")
	NewFloor.on = true
	_h.unhurt = true
	for q in list.split("|"):
		var f := int(q.get_slice(":", 0))
		var look: Array = All.LOOK[f]
		_m.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": look[0]}
		await _m.go_to("floor%d" % f, "down")
		await _m._wait(0.8)
		if _m.sight != null:
			_m.sight.see_all()
		_m._monsters.process_mode = Node.PROCESS_MODE_DISABLED
		var his: Vector2 = look[1]
		for m in _m._monsters.list.duplicate():
			if is_instance_valid(m):
				if m.boss:
					his = m.world
				m.queue_free()
		_m._monsters.list.clear()
		var spots: Array = [look[1]]
		if q.contains(":"):
			spots = Array(q.get_slice(":", 1).split(";")).map(func(a): return his if a == "boss" else Vector2(float(a.get_slice(",", 0)), float(a.get_slice(",", 1))))
		_h.visible = false
		for i in spots.size():
			_h.world = spots[i]
			_h._place()
			await _m._wait(1.2)
			_h.visible = false
			await _bare_shot("%d_%d" % [f, i] if spots.size() > 1 else "%d" % f)
			print("PORTAL FLOOR %d at %s: its picture's middle is %s" % [f, spots[i], _m.get_viewport().get_camera_2d().get_screen_center_position()])
	print("PORTAL DONE")


func _bare_shot(name: String) -> void:
	for n in _m.get_children():
		if n is CanvasLayer:
			n.visible = false
	if _m._touch != null:
		_m._touch.modulate.a = 0.0
	await _m.get_tree().process_frame
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png(_dir + "/" + name + ".png")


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
	_h.visible = true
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
