## THE QUEEN OF GLASS'S NEW FIGHT IN THE RUNNING GAME (`--only=gqueenfight --gqueenfight=1 --placesanew=18 --shots=<dir> --phone=1266x585 --touch=1`):
##   `--what=train`  her train and her move: he goes round her, leads her about and along a wall, she combs, he stands on her hem, her line and her flight.
##                   GQF lines say which picture each begins at; `TRAIN` lines what was measured on every frame of it: how long and how bent it lay, how
##                   often a station lay off the floor.
##   `--what=moves`  each of her moves once, staged (`--pose=` some of them).
##   `--what=whole`  the fight itself to her end, played by a hand that is no machine (`--seed=`, `--life=` the share of her life she has in it: his film hero is slower than most): its sounds in
##                   <shots>/sounds.json, and MOVES lines: what she was at, from when, and how long she stood after it.
##   `--what=stills` eight moments of the drawn page staged in her hall, <dir>/m1..m8.png, and each sign at half its warning, <dir>/s_*.png; the same places, the same
##                   seeds every time, so that two states of her can be laid side by side (tools/gqueen_page_sheet.py). `--pose=` some of them. With `--barefilm=1`.
##   `--what=film`   the whole of it, bare, from his step into her hall to two seconds after her end: her entrance, the fight, her end (tools/gqueen_film.sh). `--cls=warrior`, he up
##                   close, played by `_play`; `--cls=ranger --rangedhand=far`, he from six to eight tiles off (check_gqueen_ranged.gd). GQWHOLE and MOVES lines at its end.
extends "res://scripts/check_gqueen_anew.gd"

const FT := preload("res://scripts/act3/gqueen_fight.gd")

var _bad := 0
var _n_seen := 0
var _bent := 0.0
var _long := 0.0


func run(main, hero, d: String) -> void:
	if main._arg("what") in ["", "train", "moves", "whole", "stills", "film"]:
		M = main
		h = hero
		dir = d
		seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
		_season()
		_taught()
		M.go_to("floor18", "down")
		await M._wait(1.5)
		h = M.hero
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
		if M._touch != null:
			M._touch.set_process(false)
		# (she as she is, with no words on her)
		if boss != null:
			boss.words = []
			boss.carries = []
			boss.half = []
			for k in ["title", "label", "shown_name", "full_name"]:
				if boss.get(k) is String and str(boss.get(k)).ends_with("Queen"):
					boss.set(k, "The Queen")
		_taught()
		if M._arg("what") == "moves":
			await _moves()
		elif M._arg("what") == "whole":
			await _whole()
		elif M._arg("what") == "stills":
			await _stills()
		elif M._arg("what") == "film":
			await _film()
		else:
			await _train()
		return
	await super(main, hero, d)


func _tell(what: String) -> void:
	print("GQF %s at frame %d" % [what, Engine.get_process_frames()])


## A frame, she calm but for what she is told to do; her train measured.
func _tick() -> void:
	_calm()
	# (no thumb is on the glass: nothing it aimed at before stays)
	h.touch_aim = {}
	await _frame()
	var T = boss.h2.train
	if T == null or not T._laid:
		return
	_n_seen += 1
	for i in range(1, T.left + 1):
		if not M.map.walkable(floori(T.P[i].x), floori(T.P[i].y)):
			_bad += 1
		_bent = maxf(_bent, absf(T.W[i - 1].angle_to(T.W[i])) if i > 1 else 0.0)
		_long = maxf(_long, T.P[i].distance_to(T.P[i - 1]) / T.LINK)


func _for(secs: float, way := Callable()) -> void:
	var t := 0.0
	while t < secs:
		_go(way.call(t) if way.is_valid() else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((boss.world - h.world).normalized())
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


func _to_spot(p: Vector2, most := 4.0) -> void:
	var t := 0.0
	while t < most and h.world.distance_to(p) > 0.25:
		_go(p - h.world)
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


func _act(i: int, during := Callable()) -> void:
	boss.h2.start_act(boss, boss.h2.acts(), i, h)
	var t := 0.0
	while boss.h2.act != null and t < 14.0:
		_go(during.call(t) if during.is_valid() else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((boss.world - h.world).normalized())
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO


## Each of her moves once, staged (`--pose=` some of them, by comma): GQF lines say which picture each begins at.
func _moves() -> void:
	await _still()
	h.unhurt = true
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	var right := Vector2(1, -1).normalized()
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
		await _for(1.0)
	_shot = 0
	print("GQFILM FROM %d" % Engine.get_process_frames())
	for q in (M._arg("pose") if M._arg("pose") != "" else "comb,lash,point,late,found,sail,sent,die").split(","):
		boss.world = mid + Vector2(-1.5, 1.0)
		h.world = boss.world + right * 3.2
		h._place()
		await _for(0.6)
		_tell(q)
		match q:
			"comb":
				h.world = boss.world + right * 1.9
				await _act(0)
				await _for(0.6)
			"lash":
				h.world = boss.world + right * 1.9
				for k in 2:
					await _act(11)
					await _for(0.5)
			"point":
				await _act(5)
				# (three more moves of hers, that they go on; he keeps where he is)
				for k in 4:
					await _for(0.3)
					await _act(0)
				await _for(2.0)
			"late":
				await _act(6)
				await _for(0.6)
			"found":
				await _act(6, func(_t): return _find())
				await _for(0.5)
			"sail":
				await _act(12)
				await _for(0.6)
			"sent":
				h.world = boss.world + right * 2.4
				await _act(12, func(t): return _send() if t > 2.4 else Vector2.ZERO)
				await _for(0.6)
			"die":
				boss.hurt(1e9)
				var t := 0.0
				while t < 8.0:
					await _frame()
					t += M.get_process_delta_time()
	_tell("done")


func _mark(name: String) -> Dictionary:
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == name:
			return p
	return {}


## (to the glass she is in, and at it)
func _find() -> Vector2:
	var p := _mark("gqueen:f_ring")
	h.auto_attack = false
	if p.is_empty() or float(p["left"]) >= 0.0 or float(p["t"]) < 1.6:
		return Vector2.ZERO
	var d: Vector2 = p["spots"][int(p["true"])] - h.world
	if d.length() < 1.2:
		h._turn(d.normalized())
		h.auto_attack = true
		return Vector2.ZERO
	return d


## (to the nearest glass the light goes over, and at it)
func _send() -> Vector2:
	var p := _mark("gqueen:f_sun")
	h.auto_attack = false
	if p.is_empty() or p.has("back") or float(p["left"]) >= 0.0:
		return Vector2.ZERO
	var best: Vector2 = p["way"][1]
	for i in [2, 3]:
		if (p["way"][i] as Vector2).distance_to(h.world) < best.distance_to(h.world):
			best = p["way"][i]
	var d: Vector2 = best - h.world
	if d.length() < 1.2:
		h._turn(d.normalized())
		h.auto_attack = true
		return Vector2.ZERO
	return d


func _train() -> void:
	await _still()
	h.unhurt = true
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	print("GQF hall middle %s" % mid)
	boss.world = mid + Vector2(-1.0, 0.0)
	h.world = boss.world + Vector2(2.4, 0.0)
	h._place()
	await _for(1.2)
	_shot = 0
	print("GQFILM FROM %d" % Engine.get_process_frames())
	_tell("round her")
	# (once round her, close: she turns on her heel after him)
	await _for(3.4, func(_t): var d: Vector2 = h.world - boss.world; return Vector2(-d.y, d.x).normalized() * 1.0 + d.normalized() * (2.2 - d.length()) * 1.5)
	_tell("she follows")
	for p in [Vector2(4.0, 0.5), Vector2(4.5, -3.5), Vector2(-1.0, -4.0), Vector2(-4.0, -1.0)]:
		await _to_spot(mid + p, 2.4)
	await _for(0.8)
	_tell("the comb")
	var right := Vector2(1, -1).normalized()
	await _beside(right, 2.1)
	await _act(0, func(t): return right if t > 0.35 and t < 0.8 else Vector2.ZERO)
	await _for(0.2)
	await _beside(-right, 2.1)
	await _act(0, func(t): return Vector2(1, 1) if t > 0.42 and t < 0.85 else Vector2.ZERO)
	await _for(0.3)
	_tell("on her train")
	await _beside(right, 2.3)
	await _for(0.5)
	# (as the comb goes up he leaps past her, onto her train)
	var went := [false]
	await _act(0, func(t):
		if t > 0.1 and not went[0]:
			went[0] = true
			h.auto_lunge = boss.h2.train.P[6]
		return Vector2.ZERO)
	await _for(0.6)
	for k in 3:
		_tell("her line %d" % k)
		await _off_her(k)
		var side: Vector2 = Vector2(1, -1) if k % 2 == 0 else Vector2(-1, 1)
		await _act(1, func(t): return side if t > 0.55 and t < 1.0 and k != 1 else Vector2.ZERO)
		await _for(0.4)
	_tell("done")
	print("TRAIN %d frames: stations off the floor %d; its longest link %.2f of its length; its sharpest bend %.0f degrees; %d of %d links left" % [_n_seen, _bad, _long, rad_to_deg(_bent), boss.h2.train.left, boss.h2.train.LINKS])


func _off_her(k: int) -> void:
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	var c := Vector2(FT.square(boss.world)) + Vector2(0.5, 0.5)
	var best := c + Vector2(4, 0)
	for w in ([[Vector2(-1, 1), 3], [Vector2(1, -1), 3]] if k == 0 else ([[Vector2(1, 0), 5], [Vector2(-1, 0), 5], [Vector2(0, 1), 5]] if k == 1 else [[Vector2(1, -1), 4], [Vector2(-1, 1), 4]])):
		var q: Vector2 = c + w[0] * w[1]
		if M.map.walkable(floori(q.x), floori(q.y)) and q.distance_to(mid) < 5.5 and true:
			best = q
			break
	await _to_spot(best, 2.2)
	await _for(0.15)


func _round() -> Vector2:
	var d: Vector2 = h.world - boss.world
	return Vector2(-d.y, d.x).normalized() + d.normalized() * (0.95 - d.length()) * 2.0


## Off her to the side `way`, `far` tiles, by a way round her if she stands between.
func _beside(way: Vector2, far: float) -> void:
	var t := 0.0
	while t < 3.5:
		var goal: Vector2 = boss.world + way * far
		var d: Vector2 = goal - h.world
		if d.length() < 0.2:
			break
		var her: Vector2 = boss.world - h.world
		if her.length() < 1.4 and d.normalized().dot(her.normalized()) > 0.5:
			var s := Vector2(-her.y, her.x).normalized()
			d = s if s.dot(d) >= 0.0 else -s
		_go(d)
		await _tick()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	await _for(0.3)


# --- EIGHT MOMENTS OF THE PAGE, AND HER SIGNS ---

## (from the middle of the hall: where she stands, where he does)
const HER_AT := Vector2(-1.6, 1.4)

func _stills() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	await _still()
	h.unhurt = true
	h.auto_attack = false
	var only: PackedStringArray = M._arg("pose").split(",") if M._arg("pose") != "" else PackedStringArray()
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	print("GQSTILLS hall middle %s, her glasses %s" % [mid, F["mirror"]])
	var right := Vector2(1, -1).normalized()
	for q in ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "lash", "aim", "fly", "into", "falls", "tug", "dark", "ringout", "row", "glasses", "m8", "byglass", "ownsun"]:
		if not only.is_empty() and not (q in only):
			continue
		seed(7)
		await _clear(mid, right)
		match q:
			"m1":
				# (she comes over the floor into the window's light, her train drawn after her: he stands before her)
				await _led(mid + Vector2(1.7, -1.3))
				await _keep(q)
			"m2":
				h.world = boss.world + right * 1.9
				await _at_act(0, {0.37: "s_comb", 0.62: "m2", 0.65: "e_comb"})
			"m3":
				# (he has stepped back out of it: her blow is to be seen)
				h.world = boss.world + right * 4.9
				await _at_act(0, {0.78: "m3", 1.12: "m3b"})
			"m4":
				h.world = Vector2(FT.square(boss.world)) + Vector2(0.5, 0.5) + Vector2(4, -4)
				await _at_act(1, {0.54: "s_line", 0.8: "e_line", 0.84: "m4"})
			"fly":
				h.world = Vector2(FT.square(boss.world)) + Vector2(0.5, 0.5) + Vector2(4, -4)
				await _at_act(1, {}, 0.0, {1.02: "m4b"})
			"m5":
				await _at_act(5, {}, 0.0, {1.35: "m5"})
				# (they come on till one leans over him: half way through its lean)
				var t := 0.0
				while t < 9.0:
					await _bare_frame()
					t += M.get_process_delta_time()
					if M._monsters.perils.list.any(func(p): return str(p.get("a1", "")) == "gqueen:f_pawn" and p["st"] == "lean" and float(p["s"]) >= 0.27):
						await _keep("s_pawn")
						for i in 5:
							await _bare_frame()
						await _keep("e_pawn")
						break
			"m6":
				await _at_act(6, {}, 0.0, {3.2: "m6"})
			"aim":
				await _at_act(6, {}, 0.0, {7.13: "s_ring", 7.32: "e_ring"})
			"m7":
				await _at_act(12, {}, 0.0, {0.5: "m7p"})
				var S := {1.1: "s_sun", 1.7: "e_sun", 2.75: "m7"}
				while boss.h2.act != null and not S.is_empty():
					await _bare_frame()
					for k in S.keys():
						if boss.h2._id() == "gqueen:sail" and float(boss.h2.act["t"]) >= k:
							await _keep(S[k])
							S.erase(k)
			"lash":
				h.world = boss.world + right * 1.9
				await _at_act(11, {0.28: "s_lash", 0.5: "e_lash", 0.7: "m9"})
			"into":
				await _at_act(6, {0.74: "m10"})
			"falls":
				boss.h2.train.burst_out(boss.world, -FT.side_way(boss.face))
				await _at_act(8, {0.5: "m11"})
			"tug":
				await _at_act(4, {0.4: "m12"})
			"dark":
				# (two of her hall's three windows out)
				for k in [0.6, 0.3]:
					boss.life = boss.max_life * k
					await _for(1.5)
				await _keep("dark")
				boss.life = boss.max_life
			"ringout":
				# (she is found: all six break)
				await _at_act(6, {}, 0.0, {3.0: "ro0"})
				boss.h2.found_out(boss, h)
				await _for(0.25)
				await _keep("ro1")
				await _for(0.85)
				await _keep("ro2")
			"row":
				# (her pieces come on, one after another: a picture every half second)
				h.world = boss.world + right * 4.4
				await _at_act(5, {}, 0.0, {0.8: "row0"})
				for i in 7:
					await _for(0.45)
					await _keep("row%d" % (i + 1))
			"glasses":
				# (every glass of her hall broken, she still there)
				QN.hall_of(boss)["broke"] = 12
				await _for(3.4)
				await _keep("glasses")
				boss.world = mid + Vector2(-5.0, -3.0)
				h.world = boss.world + Vector2(2.0, 0.5)
				await _for(2.2)
				await _keep("glasses2")
				QN.hall_of(boss)["broke"] = 0
			"ownsun":
				# (her own light sent back at her is the end of her)
				boss.life = boss.max_life * 0.02
				await _at_act(12, {}, 0.0, {0.4: "os0"})
				var t := 0.0
				var S := {1.6: "os1", 2.6: "os2", 4.4: "os3", 6.4: "os4"}
				while not S.is_empty() and t < 12.0:
					await _bare_frame()
					var p := _mark("gqueen:f_sun")
					if not p.is_empty() and boss.h2._id() == "gqueen:sail" and float(boss.h2.act["t"]) > 1.2 and not p.has("back"):
						p["back"] = 0
					t = t + M.get_process_delta_time() if boss.dead else 0.0
					for k in S.keys():
						if t >= k:
							await _keep(S[k])
							S.erase(k)
			"m8", "byglass":
				boss.world = mid + Vector2(0.4, 0.2) if q == "m8" else (F["mirror"] as Vector2) + Vector2(0.6, 0.0)
				h.world = boss.world + (right * 3.0 if q == "m8" else Vector2(2.0, 2.0))
				await _for(1.6)
				boss.hurt(1e9)
				var t := 0.0
				var S := {0.9: "m8a", 2.9: "m8", 5.6: "m8b"} if q == "m8" else {0.3: "bg0", 0.9: "bg1", 2.9: "bg2", 5.6: "bg3"}
				while t < 6.0:
					await _bare_frame()
					t += M.get_process_delta_time()
					for k in S.keys():
						if t >= k:
							await _keep(S[k])
							S.erase(k)
	print("GQSTILLS done")


func _bare_frame() -> void:
	h.touch_aim = {}
	h.auto_dir = Vector2.ZERO
	if not boss.dead:
		_calm()
	h._turn((boss.world - h.world).normalized())
	if M._speech != null:
		M._speech.set_process(false)
		M._speech.visible = false
	await _frame()


func _keep(name: String) -> void:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.save_png("%s/%s.png" % [dir, name])
	if name.begins_with("s_") or name.begins_with("e_"):
		# (`e_`: just before the blow)
		var key := name.trim_prefix("s_") if name.begins_with("s_") else name.trim_prefix("e_") + "2"
		# (and once more with nobody in it: is something going on in the room, or has somebody drawn a shape?)
		var all: Array = [h] + M._monsters.list + (M._monsters.perils.list.map(func(p): return p.get("node")).filter(func(n): return n is Sprite2D and is_instance_valid(n)))
		all = all.filter(func(n): return is_instance_valid(n) and n.visible)
		if boss.h2.train != null and is_instance_valid(boss.h2.train):
			all.append(boss.h2.train)
		# (the same instant: nothing goes on meanwhile)
		M.get_tree().paused = true
		for n in all:
			n.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/bare_%s.png" % [dir, key])
		# (and the bare floor under it, and where on the screen the blow will be: how much of what is struck does the sign cover? tools/gqueen_signs_cover.py)
		M._monsters.perils.visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/floor_%s.png" % [dir, key])
		M._monsters.perils.visible = true
		for n in all:
			n.visible = true
		M.get_tree().paused = false
		var hits: Callable = _struck(name)
		var C: Transform2D = M.get_viewport().get_canvas_transform()
		var pts := []
		for i in 440:
			for j in 380:
				var q := Vector2(132.0 + i * 0.05, 35.0 + j * 0.05)
				if hits.is_valid() and hits.call(q) and M.map.open_at(floori(q.x), floori(q.y)):
					var s: Vector2 = C * Iso.to_screen(q.x, q.y)
					pts.append([roundi(s.x), roundi(s.y)])
		var f := FileAccess.open("%s/struck_%s.json" % [dir, key], FileAccess.WRITE)
		f.store_string(JSON.stringify(pts))
		f.close()
	var X: Transform2D = M.get_viewport().get_canvas_transform()
	print("GQSTILL %s her %s him %s" % [name, X * Iso.to_screen(boss.world.x, boss.world.y), X * Iso.to_screen(h.world.x, h.world.y)])


## Where the blow whose sign is shown will strike him: its own numbers (act3/gqueen_fight.gd, gqueen_fight_marks.gd), nothing added.
func _struck(name: String) -> Callable:
	var w: Vector2 = boss.world
	var f: Vector2 = boss.face
	match "s_" + name.substr(2):
		"s_comb":
			# (she has gone this far when it lands)
			var c: Vector2 = (boss.h2.a1["from"] as Vector2) + f * float(FT.RK["lunge"]) * FT.smooth((float(FT.RK["hit"]) - float(FT.RK["go"])) / float(FT.RK["over"]))
			return func(q: Vector2) -> bool:
				var d := q - c
				return d.length() <= float(FT.RK["reach"]) and absf(f.angle_to(d)) <= float(FT.RK["half"]) * (1.0 if d.length() > 1.2 else 2.7)
		"s_lash":
			var p := _mark("gqueen:f_lash")
			var far: float = boss.h2.train.left * FT.Train.LINK + 0.35
			var c: Vector2 = p["ends"]
			return func(q: Vector2) -> bool:
				var d := q - c
				return d.length() <= far and d.length() > 0.4 and absf((-f).angle_to(d)) <= deg_to_rad(float(FT.LS["a"]))
		"s_line":
			var L: Array = _mark("gqueen:f_line")["line"]
			return func(q: Vector2) -> bool: return L.slice(1).any(func(s): return absf(q.x - s.x - 0.5) <= FT.SQUARE_HALF and absf(q.y - s.y - 0.5) <= FT.SQUARE_HALF)
		"s_pawn":
			for p in M._monsters.perils.list:
				if str(p.get("a1", "")) == "gqueen:f_pawn" and p["st"] in ["lean", "fall"]:
					var on: Vector2 = p["on"]
					return func(q: Vector2) -> bool: return absf(q.x - on.x) <= float(FK.PAWN["half"]) and absf(q.y - on.y) <= float(FK.PAWN["half"])
		"s_ring":
			var p := _mark("gqueen:f_ring")
			var a: Vector2 = p["spots"][int(p["true"])]
			var b: Vector2 = p["aim"] + ((p["aim"] as Vector2) - a).normalized() * 1.6
			return func(q: Vector2) -> bool: return FT._near(q, a, b) <= FT.FLY_HALF
		"s_sun":
			var W: Array = _mark("gqueen:f_sun")["way"]
			return func(q: Vector2) -> bool: return range(3).any(func(i): return FT._near(q, (W[i] as Vector2).lerp(W[i + 1], 0.12), W[i + 1]) <= float(FK.SUN["half"]))
	return Callable()


## (all that lies about gone, she whole and still, her train behind her, he before her)
func _clear(mid: Vector2, right: Vector2) -> void:
	if boss.h2.act != null:
		boss.h2.act = null
	for k in ["fly", "land", "tug"]:
		boss.h2.a1[k] = 0
	for k in ["glass_at", "to"]:
		boss.h2.a1.erase(k)
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")).begins_with("gqueen:f_"):
			FK.gone(M._monsters.perils, p)
	M._monsters.perils.list = M._monsters.perils.list.filter(func(p): return not str(p.get("a1", "")).begins_with("gqueen:f_"))
	boss.state = "chase" if boss.state == "act" else boss.state
	boss.world = mid + HER_AT + Vector2(-1.0, 1.0)
	h.world = boss.world + right * 3.4
	h._place()
	boss.face = Vector2(1, -1).normalized()
	if boss.h2.train != null:
		boss.h2.train.left = boss.h2.train.LINKS
		boss.h2.train.through = []
		boss.h2.train._laid = false
	var t := 0.0
	# (she glides a step or two after him, so that her train lies behind her)
	while t < 1.5:
		var d: Vector2 = mid + HER_AT - boss.world
		if d.length() > 0.05:
			boss.world += d.normalized() * minf(d.length(), 1.5 * M.get_process_delta_time())
		h.world = boss.world + right * 3.4
		boss.face = (h.world - boss.world).normalized()
		await _bare_frame()
		t += M.get_process_delta_time()


func _led(to: Vector2) -> void:
	var t := 0.0
	while t < 1.4:
		var d: Vector2 = to - boss.world
		if d.length() > 0.05:
			boss.world += d.normalized() * minf(d.length(), 2.0 * M.get_process_delta_time())
			boss.face = d.normalized()
		h.world = boss.world + Vector2(1, -1).normalized() * 2.0 + Vector2(0.7, 0.7)
		await _bare_frame()
		t += M.get_process_delta_time()


## Her move `i` begun; `at`: pictures by its own clock; `since`: by the seconds since it began, over all that comes of it.
func _at_act(i: int, at: Dictionary, _none := 0.0, since := {}) -> void:
	boss.face = (h.world - boss.world).normalized()
	boss.h2.start_act(boss, boss.h2.acts(), i, h)
	var its = boss.h2.act
	var t := 0.0
	while t < 9.0 and not (at.is_empty() and since.is_empty()):
		await _bare_frame()
		t += M.get_process_delta_time()
		for k in at.keys():
			if boss.h2.act == null or not is_same(boss.h2.act, its):
				at.erase(k)
			elif float(its["t"]) >= k:
				await _keep(at[k])
				at.erase(k)
		for k in since.keys():
			if t >= k:
				await _keep(since[k])
				since.erase(k)


# --- THE FIGHT ITSELF, TO HER END ---

const FK := preload("res://scripts/act3/gqueen_fight_marks.gd")

var _heard: Array = []
var _last_heard = null
var _now := 0.0


func _whole() -> void:
	var F := QN.hall_frame(M)
	var mid := Vector2(F["x"], F["y"])
	# (a floor cleared: none of its own monsters left but her)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	# (his plain blows, no word on them: she is to be seen, not what he does)
	M.loot.derive()
	_taught()
	if M.quest1620 != null:
		M.quest1620.bird = "mended"
		M.quest1620.bird_parts = 7
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	await _still()
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = float(FT.FACTS[k]["first"])
	boss._cd = 0.3
	h.unhurt = false
	boss.world = mid + Vector2(-1.5, 1.0)
	# (she begins where a window's light falls on the whole of her, and stands a second)
	var place = M.look.anew
	var near := INF
	for i in 25:
		for j in 25:
			var q: Vector2 = mid + Vector2(-3.0 + i * 0.2, -2.5 + j * 0.2)
			if float(place._light_at(q)) > 0.99 and float(place._light_at(q + Vector2(0.4, 0))) > 0.6 and q.distance_to(mid) < near and M._monsters.clear(q.x, q.y, 0.4, false):
				near = q.distance_to(mid)
				boss.world = q
	h.world = boss.world + Vector2(1, -1).normalized() * 4.6
	boss.face = Vector2(1, 1).normalized()
	h._place()
	boss._cd = 1.5
	if M._arg("life") != "":
		boss.max_life *= float(M._arg("life"))
		boss.life = boss.max_life
	for i in 20:
		boss._cd = 1.6
		boss.h2.a1["beats"] = 0
		h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
	_shot = 0
	print("GQFILM FROM %d" % Engine.get_process_frames())
	var log_: Array = []
	var last = null
	var stood := 0.0
	var flasks := 0
	var after := 0.0
	var walked := [0.0, 0.0]
	var was: Vector2 = boss.world
	var most := float(M._arg("secs")) if M._arg("secs") != "" else 130.0
	while _now < most and after < 7.3:
		await _frame()
		var dt: float = M.get_process_delta_time()
		_now += dt
		_listen()
		h.touch_aim = {}
		if _now < 1.2 and not boss.dead:
			boss._cd = maxf(boss._cd, 1.2 - _now)
			h.auto_attack = false
			h.auto_dir = Vector2.ZERO
			h._turn((boss.world - h.world).normalized())
			continue
		if boss.dead:
			after += dt
			h.auto_attack = false
			# (he steps back from her, up the hall, and watches)
			var back: Vector2 = h.world - boss.world
			_go(Vector2(0.9, -0.55) if back.length() < 2.9 and after < 1.3 else Vector2.ZERO)
			if h.auto_dir == Vector2.ZERO:
				h._turn((boss.world - h.world).normalized())
			M.loot.msgs.clear()
			# (her end by itself: nothing falls from her, and he holds his tongue)
			for d in M.loot._drops:
				if d.get("node") != null and is_instance_valid(d["node"]):
					d["node"].queue_free()
			M.loot._drops.clear()
			if M._speech != null:
				M._speech.set_process(false)
				M._speech.visible = false
			continue
		var a = boss.h2.act
		if a != null and not is_same(a, last):
			log_.append([boss.h2._id().trim_prefix("gqueen:"), snappedf(_now, 0.01), snappedf(stood, 0.01)])
			stood = 0.0
		elif a == null:
			stood += dt
			walked[0] += was.distance_to(boss.world)
			walked[1] += dt
		last = a
		was = boss.world
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			break
		_play()
	print("GQWHOLE %.1f s; dead %s, %d%% of her life left; the hero %d of %d; flasks %d; between her moves she goes %.2f tiles a second" % [_now, boss.dead, roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), h.life, h.max_life, flasks, walked[0] / maxf(0.01, walked[1])])
	print("MOVES " + JSON.stringify(log_))
	var f := FileAccess.open(dir + "/sounds.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(_heard, " "))
	f.close()


const Bare := preload("res://scripts/bare_film.gd")

func _season() -> void:
	var c: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(c, true)
	Save.restore_run(M, M.trial_run(c, 18))
	M.loot.derive()


## THE WHOLE OF IT IN ONE RUN.
func _film() -> void:
	var far: bool = M._arg("rangedhand") == "far"
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	Bare.plain(h, ["power"], ["fleet", "quickdraw"] if h.cls == "ranger" else [])
	Bare.wordless(M)
	M.loot.derive()
	_taught()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = true
	if M.quest1620 != null:
		M.quest1620.bird = "mended"
		M.quest1620.bird_parts = 7
	if M._arg("rangedhand") != "":
		# (`watch`: what happens is written down the same way, and he is left to `_play`)
		var ranged = load("res://scripts/check_gqueen_ranged.gd").new()
		ranged.begin(M, h, M._arg("rangedhand"), dir)
		M.add_child(ranged)
	# (he walks in at her door on his own feet, and her entrance plays)
	var way: Dictionary = load("res://scripts/boss_cines/gqueen_anew.gd").door(boss)
	h.world = (way["to"] as Vector2) + ((way["from"] as Vector2) - (way["to"] as Vector2)).normalized() * 8.5 if M._arg("skipway") != "0" else way["from"]
	h.world = M._spot_near(h.world, 0.0, h.world) if not M._monsters.clear(h.world.x, h.world.y, 0.3, false) else h.world
	h._place()
	await M._wait(0.8)
	Bare.hears(M, boss)
	Bare.mark("begin")
	var w := 0.0
	while w < 30.0 and (boss.cine == null or boss.cine.waiting):
		_go(way["to"] - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	while w < 45.0 and (boss.cine != null or boss.waits):
		await _frame()
		w += M.get_process_delta_time()
	Bare.mark("fight")
	print("GQFILM ENTRANCE done after %.1f s, she at %s, he at %s" % [w, boss.world, h.world])
	h.unhurt = false
	if M._arg("life") != "":
		boss.max_life *= float(M._arg("life"))
		boss.life = boss.max_life
	var log_: Array = []
	var last = null
	var stood := 0.0
	var flasks := 0
	var after := 0.0
	var most := float(M._arg("secs")) if M._arg("secs") != "" else 130.0
	var falls := false
	while _now < most and after < 7.8:
		await _frame()
		var dt: float = M.get_process_delta_time()
		_now += dt
		h.touch_aim = {}
		if boss.dead:
			if not falls:
				falls = true
				Bare.mark("falls")
			after += dt
			h.auto_attack = false
			h.auto_whirl = false
			var back: Vector2 = h.world - boss.world
			_go(Vector2(0.9, -0.55) if back.length() < 2.9 and after < 1.3 else Vector2.ZERO)
			if h.auto_dir == Vector2.ZERO:
				h._turn((boss.world - h.world).normalized())
			M.loot.msgs.clear()
			for d in M.loot._drops:
				if d.get("node") != null and is_instance_valid(d["node"]):
					d["node"].queue_free()
			M.loot._drops.clear()
			if M._speech != null:
				M._speech.set_process(false)
				M._speech.visible = false
			continue
		var a = boss.h2.act
		if a != null and not is_same(a, last):
			log_.append([boss.h2._id().trim_prefix("gqueen:"), snappedf(_now, 0.01), snappedf(stood, 0.01)])
			stood = 0.0
		elif a == null:
			stood += dt
		last = a
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			break
		if not far:
			_play()
	Bare.mark("end")
	Bare.heard(dir)
	print("GQWHOLE %.1f s; dead %s, %d%% of her life left; the hero %d of %d; flasks %d" % [_now, boss.dead, roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), h.life, h.max_life, flasks])
	print("MOVES " + JSON.stringify(log_))


## (what was played since the last frame)
func _listen() -> void:
	var S = M._monsters.sfx
	var L: Array = S.heard
	var from := L.size()
	while from > 0 and not is_same(L[from - 1], _last_heard):
		from -= 1
	for i in range(from, L.size()):
		var v = S._voices[posmod(S._next - (L.size() - i), S.VOICES)]
		var name: String = L[i][0]
		var who := "his"
		for k in range(FT.told.size() - 1, -1, -1):
			if FT.told[k][1] == name:
				name = FT.told[k][0]
				who = "hers"
				FT.told.remove_at(k)
				break
		_heard.append({"t": snappedf(_now, 0.01), "name": name, "file": L[i][1], "pitch": snappedf(v.pitch_scale, 0.01), "db": snappedf(v.volume_db, 0.1), "who": who})
	if not L.is_empty():
		_last_heard = L[-1]


## Whether (`p`) will be struck within `soon` seconds by what she is at in her new fight.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		match str(q.get("a1", "")):
			"gqueen:f_furrow":
				var d := p - Vector2(q["x"], q["y"])
				var f := Vector2(q["fx"], q["fy"])
				if float(q["t"]) < float(q["dur"]) - 0.5 and d.dot(f) > -0.4 and d.dot(f) < FK.RAKE_LONG + 0.2 and absf(d.x * f.y - d.y * f.x) < 0.75:
					return true
			"gqueen:f_line":
				var t: float = q["t"]
				if float(q["left"]) < 0.0 and t > 0.62 - soon:
					var L: Array = q["line"]
					if FT._near(p, Vector2(L[0]) + Vector2(0.5, 0.5), Vector2(L[-1]) + Vector2(0.5, 0.5)) < 1.0:
						return true
			"gqueen:f_pawn":
				if q["st"] in ["lean", "fall"] and float(q["s"]) > 0.5 - soon:
					var w: Vector2i = q["way"]
					if p.distance_to(FK._mid((q["sq"] as Vector2i) + w + Vector2i(-w.y, w.x) * int(q["side"]))) < 1.05:
						return true
			"gqueen:f_sun":
				if float(q["left"]) < 0.0 and float(q["t"]) > 1.7 - soon and not q.has("back"):
					for i in q["way"].size() - 1:
						if FT._near(p, q["way"][i], q["way"][i + 1]) < 0.75:
							return true
	if boss.h2.act == null or not boss.h2._id() in ["gqueen:rake", "gqueen:lash"]:
		return false
	var u: float = boss.h2.act["t"]
	var e: Vector2 = p - boss.world
	if boss.h2._id() == "gqueen:lash":
		return u > 0.6 - soon and u < 0.9 and e.length() < 3.0 and absf(boss.face.angle_to(e)) > 1.4
	return u < 0.78 and u > 0.7 - soon and e.length() < 3.3 and (e.length() < 0.2 or absf(boss.face.angle_to(e)) < 0.85)


## (in the ring: at one that is not hers first, then at hers; before the sun, now and then, at the nearest glass)
func _play() -> void:
	var r := _mark("gqueen:f_ring")
	if not r.is_empty() and float(r["left"]) < 0.0:
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if float(r["t"]) < 1.7:
			return
		_go(_find())
		return
	var s := _mark("gqueen:f_sun")
	if not s.is_empty() and float(s["left"]) < 0.0 and not s.has("back") and float(s["t"]) > 0.9 and int(boss.h2.a1.get("beats", 0)) % 2 == 0:
		_go(_send())
		return
	# (in at her for two or three blows, and off again: round her, four and a half tiles away, his eyes on her)
	# (in the film of the whole: longer at her, not so far off, and never off while she lies there or is busy with something that is not him)
	var film: bool = M._arg("what") == "film"
	var open_: bool = film and boss.h2._id() in ["gqueen:falls", "gqueen:tug", "gqueen:burnt", "gqueen:point", "gqueen:land"]
	if fmod(_now, 5.6) > (3.7 if film else 2.3) and not open_ and boss.h2.reachable(boss) and not _hot(h.world, 0.42):
		h.auto_attack = false
		var d: Vector2 = h.world - boss.world
		var F := QN.hall_frame(M)
		var mid := Vector2(F["x"], F["y"]) + (Vector2(-1.2, -2.2) if film else Vector2(-0.8, -1.6))
		var side := Vector2(-d.y, d.x).normalized()
		if side.dot(mid - h.world) < 0.0:
			side = -side
		var way: Vector2 = side * 0.7 + d.normalized() * clampf((3.3 if film else 4.6) - d.length(), -1.0, 1.0) * 1.7 + (mid - h.world) * (0.5 if film else 0.24)
		h._turn(-d.normalized())
		_go(way if not _hot(h.world + way.normalized() * 0.5, 0.3) else Vector2.ZERO)
		return
	super()


## (and no talent waiting to be picked: no button of it over the picture)
func _taught() -> void:
	super()
	var Tal: GDScript = load("res://scripts/talents.gd")
	while Tal.points(M.loot.talent_level()) > Tal.spent(h.cls, h.talents) and h.talents.size() < 60:
		h.talents.append("-")
