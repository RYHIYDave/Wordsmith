## THE WAY THROUGH THE JUNGLE TO THE TROLL CHIEFTAIN, IN THE RUNNING GAME (`--only=trollway --chiefjungle=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 9 as his switch lays it.
##   `--what=stills`  a picture of each of its places, empty but for what stands there: SPOTS (`--spot=<name>,..`: only those; `--at=x,y`: any place of it)
##   `--what=walk`    a walk along the whole of his path, from the first room to the street before his hall: does one get through, how long does it take (a film: `--write-movie`)
##   `--what=solid`   from a hundred places round every room one runs against what stands there: whoever ends inside something, or outside the open ground, is named
##   `--what=traps`   the cage struck in and its chest got; both logs let go with a monster in their lane and the hero in the other's; the net sprung by him and by a monster: what each did
##   `--what=shade`   the head of the stair as he goes by his fire
##   `--what=cost`    what a frame costs in each room and in the hall: the game's own work (ms), how many things are drawn, how long a frame takes here (no graphics card: only to compare)
##   `--what=gate`    chased up the last flight he walks on into the hall: who is there after him; and back again: whether they come on as before
##   `--what=page`    THE FOUR FOR THEIR PAGE (tools/troll_way_folk_page.py): all of them at the ford with the hero, a brute and a centipede; then each alone from two sides (`--hordes=1`; page_*.png; in
##                    page.json where the feet of each are in the picture). Nobody moves: they are set where they stand
##   `--what=centipede`  THE NEW CENTIPEDE for its first page (tools/jungle_centipede_page.py; baked first: tools/troll_way_beasts_bake.ts centipede): the last landing's own crowd comes at him, its centipedes in the new
##                    drawing; the game itself still shows the one it has. A picture every fifth of a second (`--hordes=1 --barefilm=1`)
##   `--what=long`    the longest frame of a fight with a place's own crowd (`--who=finback,ford,camp,stair,landing`; `--secs=`; `--drawn=0`: the game's own work alone)
##   `--what=life`    the frog as he comes near it, the flock that goes up out of the grass
##   `--what=folk`    the four beasts one by one (`--who=turtle,hunter,monkey,finback`): a picture every `--every=` frames (6) for `--secs=` (8) seconds; `--hand=still|round|fight`: what the hero does
##   `--barefilm=1`   no buttons, no map, no names and no life bars in the picture
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Chained := preload("res://scripts/chained.gd")
const Save := preload("res://scripts/save.gd")
## [name, where the hero stands (tiles of the map), which way he looks]
const SPOTS := [["0_wade", Vector2(52.6, 130.6), Vector2(1, 0)], ["1_ford", Vector2(47.2, 133.4), Vector2(1, 0)], ["2_grass", Vector2(82.4, 134.6), Vector2(1, -0.2)], ["3_camp", Vector2(78.2, 102.6), Vector2(-0.4, -0.9)], ["4_stair", Vector2(52.4, 99.0), Vector2(-0.1, -1)], ["5_top", Vector2(47.4, 73.6), Vector2(0, -1)]]

var M
var h
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	seed(7)
	RenderingServer.frame_pre_draw.connect(_bare)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.way_depth = maxi(M.way_depth, 9)
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 9))
	M.loot.derive()
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	h = M.hero
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	print("TROLLWAY he comes in at %s, %d monsters, %s" % [h.world, M._monsters.list.size(), M._monsters.perils.look.anew.held() if M._monsters.perils.look.get("anew") != null and M._monsters.perils.look.anew.has_method("held") else "-"])
	await M._wait(1.0)
	print("TROLLWAY memory: pictures %.1f MB, all the video memory %.1f MB, the game's own %.1f MB" % [Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0, OS.get_static_memory_usage() / 1048576.0])
	match M._arg("what") if M._arg("what") != "" else "stills":
		"stills": await _stills()
		"walk": await _walk()
		"solid": await _solid()
		"traps": await _traps()
		"shade": await _shade()
		"cost": await _cost()
		"long": await _long()
		"gate": await _gate()
		"page": await _page()
		"centipede": await _centipede()
		"life": await _life()
		"folk": await _folk()


func _bare() -> void:
	if M._arg("barefilm") != "1" or not is_instance_valid(h):
		return
	M._hud.visible = false
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	h.bar_off = true
	if M._touch != null:
		for n in M._touch.get_children():
			if n is CanvasItem:
				n.visible = false
	M.fx._text.visible = false
	for n in M._monsters.stands.get_children():
		if n is Chained.Word:
			n.visible = false
	# (of what falls only the gold is seen: a found thing has its name over it)
	for d in M.loot._drops:
		if d["kind"] in ["gear", "word"] and is_instance_valid(d["node"]):
			d["node"].visible = false


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _stand(at: Vector2, face: Vector2, secs := 1.6) -> void:
	h.world = at
	h.face = face.normalized()
	h._place()
	# (nothing is drawn while it waits: many times faster without a graphics card; needs --fixed-fps, and must go if the game ever gets GPU particles)
	RenderingServer.render_loop_enabled = false
	await M._wait(secs)
	RenderingServer.render_loop_enabled = true
	for i in 5:
		await M.get_tree().process_frame


func _stills() -> void:
	var L: Array = SPOTS
	if M._arg("at") != "":
		var q: PackedStringArray = M._arg("at").split(",")
		L = [["at", Vector2(float(q[0]), float(q[1])), Vector2(1, 0)]]
	for q in L:
		if M._arg("spot") != "" and not (str(q[0]) in M._arg("spot").split(",")):
			continue
		await _stand(q[1], q[2])
		await _snap(q[0])
		print("TROLLWAY %s: he stands at %s, a tile to walk on: %s" % [q[0], h.world, M.map.walk[int(h.world.y) * M.map.w + int(h.world.x)] == 1])


func _blow() -> void:
	h.auto_attack = true


func _swipe() -> void:
	h.auto_lunge = h.world + h.face * 3.0


# --- he walks ---

## (a thumb on the touch stick where there is one: check_chief_anew.gd _go; `straight`: against whatever is there)
func _go(way: Vector2, straight := false) -> void:
	if way.length() > 0.15 and not straight:
		for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]:
			var q: Vector2 = h.world + way.normalized().rotated(a) * 0.6
			if M.map.walkable(floori(q.x), floori(q.y)):
				way = way.rotated(a)
				break
	var s: Vector2 = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.15 else Vector2.ZERO
	var T = M._touch
	if T == null or not T.on or not T.is_processing():
		h.auto_dir = s
		return
	h.auto_dir = Vector2.ZERO
	if s == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
		return
	var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
	T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": s.x * 0.9, "dy": s.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


## The way on foot from one place of the map to another, tile by tile (the shortest there is, round what stands): an A* over the map's own ground.
func _route(from: Vector2, to: Vector2) -> PackedVector2Array:
	var A := AStarGrid2D.new()
	A.region = Rect2i(0, 0, M.map.w, M.map.h)
	A.cell_size = Vector2.ONE
	A.offset = Vector2(0.5, 0.5)
	A.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	A.update()
	for y in M.map.h:
		for x in M.map.w:
			if M.map.walk[y * M.map.w + x] == 0:
				A.set_point_solid(Vector2i(x, y))
	return A.get_point_path(Vector2i(from.floor()), Vector2i(to.floor()))


## He goes there; true once he is within `near` of it. `secs`: no longer than that.
func _to(at: Vector2, near := 0.8, secs := 12.0) -> bool:
	var L := _route(h.world, at)
	var i := 0
	var t := 0.0
	while t < secs and h.world.distance_to(at) > near:
		while i < L.size() - 1 and h.world.distance_to(L[i]) < 0.9:
			i += 1
		if L.is_empty():
			print("TROLLWAY no way from %s to %s" % [h.world, at])
			return false
		_go(L[i] - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return h.world.distance_to(at) <= near


## THE WHOLE WAY, as one goes who looks about: [where, what he does there]. The film of the place is this walk.
const WAY := [[Vector2(43.2, 134.6), ""], [Vector2(48.6, 134.2), ""], [Vector2(54.2, 129.6), ""], [Vector2(58.8, 134.4), ""], [Vector2(67.6, 135.2), ""], [Vector2(77.6, 131.4), ""], [Vector2(84.2, 135.2), ""], [Vector2(87.0, 130.4), ""], [Vector2(81.5, 119.5), "strike:80.5,119.5"], [Vector2(82.4, 119.9), "wait:1.7"], [Vector2(80.4, 111.4), ""],
	[Vector2(86.5, 103.5), "strike:86.4,102.0"], [Vector2(87.5, 102.5), "chest:2"], [Vector2(77.5, 97.5), "strike:76.5,96.5"], [Vector2(77.4, 100.4), "wait:1.5"], [Vector2(70.9, 106.0), "wait:0.7"], [Vector2(70.6, 103.6), "swipe"], [Vector2(64.6, 101.4), ""], [Vector2(55.6, 100.8), ""], [Vector2(47.6, 99.6), ""], [Vector2(50.6, 92.4), ""], [Vector2(48.2, 84.6), ""], [Vector2(47.0, 73.8), "wait:2.9"], [Vector2(46.4, 69.0), ""], [Vector2(46.0, 60.6), "wait:0.8"]]


func _walk() -> void:
	h.world = Vector2(M.map.start.x, M.map.start.y) if M._arg("from") == "" else WAY[int(M._arg("from"))][0]
	h._place()
	await M._wait(0.6)
	var t0: float = Time.get_ticks_msec() / 1000.0
	var f0 := Engine.get_process_frames()
	print("TROLLWAY the walk begins with picture %d" % Engine.get_frames_drawn())
	var from := int(M._arg("from")) if M._arg("from") != "" else 0
	var upto := int(M._arg("upto")) if M._arg("upto") != "" else WAY.size()
	for i in range(from, mini(upto, WAY.size())):
		var q: Array = WAY[i]
		var got: bool = await _to(q[0], 0.45 if str(q[1]).begins_with("strike") or str(q[1]).begins_with("chest") else 0.7)
		if M._arg("each") != "":
			await _snap("w%02d" % i)
		print("TROLLWAY %d: %s %s, %.1f s of the way, at %s" % [i, "there" if got else "NOT THERE", q[0], (Engine.get_process_frames() - f0) * M.get_process_delta_time(), h.world])
		var what: PackedStringArray = str(q[1]).split(":")
		match what[0]:
			"strike":
				_go(Vector2.ZERO)
				var p: PackedStringArray = what[1].split(",")
				h._turn((Vector2(float(p[0]), float(p[1])) - h.world).normalized())
				_blow()
				await M._wait(0.45)
				for w in M.map.props:
					if Vector2(w["x"], w["y"]).distance_to(Vector2(float(p[0]), float(p[1]))) < 0.1:
						print("TROLLWAY    he struck at %s: %s" % [what[1], "it broke" if int(w["state"]) == 1 else "MISSED"])
			"chest":
				_go(Vector2.ZERO)
				await M._wait(0.35)
				print("TROLLWAY    chest %s: %s" % [what[1], "open" if int(M.map.props[int(what[1])]["state"]) == 1 else "STILL SHUT"])
			"wait":
				_go(Vector2.ZERO)
				await M._wait(float(what[1]))
			"swipe":
				_swipe()
				await M._wait(0.3)
	_go(Vector2.ZERO)
	print("TROLLWAY the walk ends with picture %d" % Engine.get_frames_drawn())
	print("TROLLWAY the walk: %.1f s of the game, %.1f s here" % [(Engine.get_process_frames() - f0) * M.get_process_delta_time(), Time.get_ticks_msec() / 1000.0 - t0])


# --- what is solid ---

func _solid() -> void:
	RenderingServer.render_loop_enabled = false
	var hard: Array = M._monsters.perils.look.anew.way.head["hard"]
	# (all the ground one can reach from where he comes in; what cannot be reached is no ground)
	var seen := {}
	var open := [Vector2i(M.map.start.x, M.map.start.y)]
	seen[open[0]] = true
	while not open.is_empty():
		var p: Vector2i = open.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var q: Vector2i = p + d
			if not seen.has(q) and M.map.walkable(q.x, q.y):
				seen[q] = true
				open.append(q)
	var lost: Array = []
	var all := 0
	for y in M.map.h:
		for x in M.map.w:
			if M.map.walkable(x, y):
				all += 1
				if not seen.has(Vector2i(x, y)):
					lost.append(Vector2i(x, y))
	print("TROLLWAY ground: %d tiles, %d reached from where he comes in, not reached: %s" % [all, seen.size(), lost])
	# (he runs from the middles of the open ground against everything round it)
	var L: Array = seen.keys().filter(func(p): return p.y > 69 or p.x > 68)
	var many := int(M._arg("many")) if M._arg("many") != "" else 120
	var bad := 0
	var deepest := 0.0
	for i in many:
		var p: Vector2i = L[(i * 7919) % L.size()]
		h.world = Vector2(p) + Vector2(0.5, 0.5)
		h._place()
		var u := Vector2.from_angle(TAU * fposmod(i * 0.618, 1.0))
		var t := 0.0
		while t < 2.4:
			_go(u, true)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		var most := 0.0
		var what := -1
		for k in hard.size():
			var q: Array = hard[k]
			var on: float = float(q[2]) - h.world.distance_to(Vector2(q[0], q[1]))
			if on > most:
				most = on
				what = k
		deepest = maxf(deepest, most)
		if most > 0.35 or not M.map.walkable(floori(h.world.x), floori(h.world.y)):
			bad += 1
			print("TROLLWAY in something: from %s the way %s he ends at %s, %.2f deep in %s" % [p, u, h.world, most, hard[what] if what >= 0 else "the forest"])
	_go(Vector2.ZERO)
	RenderingServer.render_loop_enabled = true
	print("TROLLWAY solid: %d runs, %d ended inside something, the deepest %.2f of a tile" % [many, bad, deepest])


# --- what the hunters left ---

## (one of floor 9's own, as that floor lays it: the way has nobody on it yet)
func _foe(kind: String, at: Vector2):
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor9/monsters.json"))
	for q in all["monsters"]:
		if q["kind"] == kind:
			q["words"] = []
			q["shield"] = 0
			var m = M._monsters.call_up_as(q, at, 91, Vector2(1, 0))
			if m != null:
				return m
	print("TROLLWAY no %s to be had" % kind)
	return null

func _traps() -> void:
	var W = M._monsters.perils.look.anew.way
	var T = W.traps
	h.unhurt = false
	h.life = h.max_life
	# (a chest in a cage is nobody's)
	await _stand(Vector2(86.2, 103.2), Vector2(0.1, -1), 0.6)
	var P: Array = M.map.props
	print("TROLLWAY cage: its chest's state is %d, he stands %.1f from it" % [P[2]["state"], h.world.distance_to(Vector2(P[2]["x"], P[2]["y"]))])
	_blow()
	await M._wait(0.7)
	await _snap("t1_cage")
	print("TROLLWAY cage struck: %d; its chest's state is %d" % [P[4]["state"], P[2]["state"]])
	await _to(Vector2(87.4, 102.6), 0.5, 3.0)
	_go(Vector2.ZERO)
	await M._wait(0.6)
	await _snap("t2_chest")
	print("TROLLWAY its chest's state is %d, he stands at %s" % [P[2]["state"], h.world])
	# (the first log: a brute in its lane, he beside the stake)
	var foe = _foe("brute", Vector2(74.2, 100.4))
	foe.stun_for(6.0, "", true)
	await _stand(Vector2(77.3, 97.2), Vector2(-0.8, -0.5), 0.4)
	var was: float = foe.life
	P[5]["state"] = 1
	for i in 24:
		await M._wait(0.1)
		if i % 2 == 1:
			await _snap("t3_log%02d" % i)
	print("TROLLWAY the first log: stake %d, the brute's life %.0f of %.0f before, he now stands at %s" % [P[5]["state"], foe.life if is_instance_valid(foe) else 0.0, was, foe.world if is_instance_valid(foe) else "gone"])
	if is_instance_valid(foe):
		foe.hurt(99999.0)
	# (the second: he himself in its lane)
	await _stand(Vector2(82.6, 117.2), Vector2(-1, 0), 0.4)
	var mine: float = h.life
	P[6]["state"] = 1
	for i in 14:
		await M._wait(0.1)
		if i % 2 == 1:
			await _snap("t4_log%02d" % i)
	print("TROLLWAY the second log: his life %.0f of %.0f before, he stands at %s" % [h.life, mine, h.world])
	# (the net: he walks onto it, hangs, swipes)
	await _stand(Vector2(72.6, 106.2), Vector2(-1, 0), 0.4)
	await _to(Vector2(70.9, 106.0), 0.5, 3.0)
	_go(Vector2.ZERO)
	await M._wait(0.35)
	await _snap("t5_net")
	print("TROLLWAY the net: state %d, held %.1f s, lifted %.0f, at %s" % [T.net["state"], h.root_t, h.fling_lift, h.world])
	h._turn(Vector2(1, 0))
	_swipe()
	await M._wait(0.6)
	print("TROLLWAY he swiped: state %d, held %.1f s, lifted %.0f, at %s" % [T.net["state"], h.root_t, h.fling_lift, h.world])
	await _snap("t6_free")
	# (once more, for a monster)
	T.net = {"state": 0, "t": 0.0, "who": []}
	W.traps.city._show("net0", 0)
	var two = _foe("dagger", Vector2(70.9, 106.4))
	two.state = "chase"
	await M._wait(0.5)
	await _snap("t7_net")
	print("TROLLWAY a cultist in the net: state %d, stunned %.1f s, lifted %.0f" % [T.net["state"], two.stun_t, two.pop * 2.0])
	await M._wait(4.2)
	print("TROLLWAY after 4.7 s: state %d, stunned %.1f s, lifted %.0f" % [T.net["state"], two.stun_t, two.pop * 2.0])


func _shade() -> void:
	await _stand(Vector2(45.4, 74.2), Vector2(0, -1), 0.3)
	for i in 9:
		RenderingServer.render_loop_enabled = false
		await M._wait(0.4)
		RenderingServer.render_loop_enabled = true
		for k in 3:
			await M.get_tree().process_frame
		await _snap("s%d" % i)


func _cost() -> void:
	for q in SPOTS + [["6_hall", Vector2(46.5, 50.0), Vector2(0, -1)]]:
		if M._arg("spot") != "" and not (str(q[0]) in M._arg("spot").split(",")):
			continue
		await _stand(q[1], q[2], 1.0)
		for i in 10:
			await M.get_tree().process_frame
		var n := 90
		var t0 := Time.get_ticks_usec()
		for i in n:
			await M.get_tree().process_frame
		var all := (Time.get_ticks_usec() - t0) / 1000.0 / n
		var calls := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		# (the same with nothing drawn: what is left is the game's own work)
		RenderingServer.render_loop_enabled = false
		t0 = Time.get_ticks_usec()
		for i in 300:
			await M.get_tree().process_frame
		var own := (Time.get_ticks_usec() - t0) / 1000.0 / 300.0
		RenderingServer.render_loop_enabled = true
		print("TROLLWAY cost %s: the game's own work %.2f ms, %d draw calls, a whole frame here %.1f ms" % [q[0], own, calls, all])


## [who, where he stands (dots from the picture's middle), where he looks (tiles)]
const PAGE := [["jungle_turtle", Vector2(-22, -53), Vector2(0, 1)], ["hero", Vector2(-250, -90), Vector2(1, 0)], ["jungle_hunter", Vector2(238, 118), Vector2(0, 1)], ["jungle_monkey", Vector2(296, 96), Vector2(0, 1), 118.0],
	["jungle_finback", Vector2(130, 196), Vector2(0, 1)], ["brute", Vector2(-60, 180), Vector2(1, 0)], ["crawler", Vector2(-190, 190), Vector2(1, 0)]]
const PAGE_MID := Vector2(53.0, 132.5)


func _page() -> void:
	var L = M._monsters
	if M.sight != null:
		M.sight.all = true
	M._monsters.perils.look.anew.way.life.still = true
	var by := {}
	for m in L.list:
		if is_instance_valid(m) and not by.has(m.kind):
			by[m.kind] = m
		elif is_instance_valid(m):
			m.hide()
	for k in ["jungle_finback", "crawler"]:
		by[k] = L.horde.one(k, h.world, L.horde.crowds[1], {})
	var mid: Vector2 = Iso.to_screen(PAGE_MID.x, PAGE_MID.y)
	var told := {}
	for q in PAGE:
		var at: Vector2 = Iso.to_world(mid + q[1])
		if q[0] == "hero":
			h.world = at
			h.face = q[2].normalized()
			h._place()
			h.lean = mid - Iso.to_screen(at.x, at.y)
		else:
			_pose(by[q[0]], at, q[2])
		told[q[0]] = [q[1].x, q[1].y]
	# (their pictures come in while they stand and wait)
	for k in by:
		by[k].waits = true
	await M._wait(1.5)
	L.set_process(false)
	for m in L.list:
		if is_instance_valid(m) and by.get(m.kind) != m:
			m.world = Vector2(20, 20)
			m._place()
			m.hide()
	for i in 40:
		await M.get_tree().process_frame
		for q in PAGE:
			if q[0] != "hero":
				if q.size() > 3:
					by[q[0]].h2.a1.merge({"high": q[3], "lift": q[3]}, true)
				_pose(by[q[0]], Iso.to_world(mid + q[1]), q[2])
	await _snap("page_all")
	FileAccess.open(dir + "/page.json", FileAccess.WRITE).store_string(JSON.stringify(told))
	# (each alone, in the picture's middle, from before and from behind)
	for k in by:
		by[k].hide()
	var W = M._monsters.perils.look.anew.way
	var bare := Vector2(78.5, 131.5)
	for i in 900:
		var p: Vector2 = Vector2(79.0, 132.5) + Vector2.from_angle(i * 2.39996) * sqrt(i) * 0.25
		if range(8).all(func(a): return W.grass.stood(p + Vector2.from_angle(a * PI / 4.0) * 1.1) < 0.02):
			bare = p
			break
	for q in [["jungle_turtle", Vector2(51.0, 131.2)], ["jungle_monkey", Iso.to_world(mid + Vector2(296, 96))], ["jungle_finback", bare], ["jungle_hunter", Vector2(82.5, 103.0)]]:
		var at: Vector2 = q[1]
		var m = by[q[0]]
		h.world = at + Vector2(-3.4, 3.4) if q[0] != "jungle_turtle" else Vector2(46.0, 134.5)
		h._place()
		h.lean = Iso.to_screen(at.x, at.y) - Iso.to_screen(h.world.x, h.world.y) - Vector2(0, 16 if q[0] != "jungle_monkey" else 220)
		for side in 2:
			for i in 40:
				await M.get_tree().process_frame
				_pose(m, at, [Vector2(0, 1), Vector2(0, -1)][side])
			await _snap("page_%s_%d" % [q[0], side])
		m.hide()


## Somebody set down, standing, and drawn so.
func _pose(m, at: Vector2, face: Vector2) -> void:
	m.show()
	m.modulate = Color.WHITE
	m.seen = true
	m.world = at
	m.face = face.normalized()
	m.state = "chase"
	if m.kind == "jungle_turtle":
		m.h2.a1["how"] = "up"
	elif m.kind == "jungle_monkey":
		m.h2.a1["how"] = "sits"
	m._set_list("idle")
	m._anim_t = 0.0
	m._place()
	m._show()
	m._redraw()


func _gate() -> void:
	await _meet("stair")
	await M._wait(3.0)
	var told := func(what: String) -> void:
		var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind != "warchief")
		var inside: Array = L.filter(func(m): return m.world.y < 60.0)
		print("TROLLWAY gate, %s: he at %s, %d alive, awake %d, standing at the gate %d, in the hall %d %s" % [what, h.world.snapped(Vector2(0.1, 0.1)), L.size(), L.filter(func(m): return m.state != "sleep").size(),
				L.filter(func(m): return m.waits and m.kind != "warchief").size(), inside.size(), inside.map(func(m): return m.kind)])
	told.call("chased")
	for q in [[Vector2(46.5, 54.0), "gone in"], [Vector2(48.4, 73.0), "back again"]]:
		var t := 0.0
		while h.world.distance_to(q[0]) > 1.0 and t < 12.0:
			_go(q[0] - h.world)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_go(Vector2.ZERO)
		await M._wait(3.0)
		told.call(q[1])
		if DisplayServer.get_name() != "headless":
			await _snap("gate_" + str(q[1]).replace(" ", "_"))


func _long() -> void:
	for who in (M._arg("who") if M._arg("who") != "" else "finback,ford,camp,stair,landing").split(","):
		await _meet(who)
		var secs: float = float(M._arg("secs")) if M._arg("secs") != "" else 20.0
		RenderingServer.render_loop_enabled = M._arg("drawn") != "0"
		var all: Array = []
		var t := 0.0
		var most := 0
		var was := Time.get_ticks_usec()
		while t < secs:
			_fight(t, "fight")
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var now := Time.get_ticks_usec()
			var many := 0
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 12.0:
					many += 1
			most = maxi(most, many)
			all.append([(now - was) / 1000.0, t, many, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))])
			was = Time.get_ticks_usec()
		RenderingServer.render_loop_enabled = true
		_go(Vector2.ZERO)
		var sum := 0.0
		for a in all:
			sum += a[0]
		all.sort_custom(func(a, b): return a[0] > b[0])
		print("TROLLWAY memory after %s: pictures %.1f MB" % [who, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
		print("TROLLWAY long %s: %d frames, up to %d round him, mean %.1f ms, one in a hundred over %.1f, the longest %s" % [who, all.size(), most, sum / all.size(), all[all.size() / 100][0], all.slice(0, 5).map(func(a): return "%.0f ms at %.1f s (%d round him, %d calls)" % a)])


func _life() -> void:
	var W = M._monsters.perils.look.anew.way
	await _stand(W.life._f["at"] + Vector2(-3.2, 0.3), Vector2(1, 0), 0.4)
	await _snap("l0_frog")
	h.world += Vector2(1.2, 0)
	h._place()
	for i in 6:
		await M._wait(0.16)
		await _snap("l1_hop%d" % i)
	await _stand(Vector2(80.6, 133.6), Vector2(1, 0.2), 0.05)
	for i in 6:
		await M._wait(0.25)
		await _snap("l2_flock%d" % i)


# --- who lives there ---

const FOLK := {"turtle": [Vector2(48.2, 133.0), Vector2(1, -0.6)], "hunter": [Vector2(80.4, 100.8), Vector2(1, -0.4)], "monkey": [Vector2(50.0, 101.0), Vector2(0, -1)], "finback": [Vector2(84.0, 134.0), Vector2(1, 0)],
	"ford": [Vector2(57.6, 133.6), Vector2(1, 0)], "camp": [Vector2(76.4, 104.6), Vector2(0, -1)], "stair": [Vector2(48.4, 75.6), Vector2(0, -1)], "landing": [Vector2(52.6, 100.2), Vector2(0, -1)]}


## He stands in a place, and only its own crowd comes.
func _meet(who: String) -> void:
	var q: Array = FOLK[who]
	h.unhurt = true
	h.life = h.max_life
	h.world = q[0]
	h.face = q[1]
	h._place()
	if M._monsters.horde != null:
		for c in M._monsters.horde.crowds:
			if c["at"].distance_to(h.world) > 7.0 and c["state"] != "done":
				c["state"] = "done"
	await M._wait(0.2)
	# (`--awake=1`: the stone in the ford stands up at once, however far off he is)
	if M._arg("awake") == "1":
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "jungle_turtle":
				m.state = "chase"
				m.h2.a1["how"] = "up"


func _fight(t: float, hand: String) -> void:
	var near = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
			near = m
	if near == null or hand == "still":
		return
	var d: Vector2 = near.world - h.world
	if hand == "round":
		_go(Vector2(-d.y, d.x) if fposmod(t, 4.0) < 3.0 else Vector2.ZERO)
	elif d.length() > 1.5 + near.r * 0.6:
		_go(d)
	else:
		_go(Vector2.ZERO)
		h._turn(d.normalized())
		_blow()


func _folk() -> void:
	for who in (M._arg("who") if M._arg("who") != "" else "turtle,hunter,monkey,finback").split(","):
		await _meet(who)
		var secs: float = float(M._arg("secs")) if M._arg("secs") != "" else 8.0
		var every: int = int(M._arg("every")) if M._arg("every") != "" else 6
		var hand: String = M._arg("hand") if M._arg("hand") != "" else "still"
		var t := 0.0
		var n := 0
		while t < secs:
			_fight(t, hand)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			n += 1
			if n % every == 0:
				await _snap("%s_%03d" % [who, n / every])
		_go(Vector2.ZERO)
		var by := {}
		for m in M._monsters.list:
			if is_instance_valid(m):
				var k := "%s%s" % [m.kind, " dead" if m.dead else ""]
				by[k] = int(by.get(k, 0)) + 1
		print("TROLLWAY folk %s: %s, blows on him %d, his moves %s" % [who, by, h.blow_log.size() if h.get("blow_log") != null else -1, M._monsters.used])


func _centipede() -> void:
	var L = M._monsters
	L._figures["crawler"] = L.Junglefolk.figure("jungle_centipede")
	L._figures["crawler"].fetch()
	await _meet("stair")
	h.world = Vector2(47.6, 74.6)
	var n := 0
	var t := 0.0
	while t < 11.0:
		for m in L.list:
			# (painted as large as it is to be: not made smaller, as the old one is here)
			if is_instance_valid(m) and m.kind == "crawler":
				m.look = 1.0
		if t > 6.0:
			_blow()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		n += 1
		RenderingServer.render_loop_enabled = n % 6 >= 4 or n % 6 == 0
		if n % 6 == 0 and t > 1.5:
			await _snap("c_%03d" % (n / 6))
	RenderingServer.render_loop_enabled = true
