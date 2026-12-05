## FLOOR 4'S DIGGERS' BREACH, CHECKED AND FILMED (--only=breach; scripts/diggers_breach.gd, behind BREACH_LOOK, on since his yes). On floor 4, in
## rock east of its rooms, the check lays the breach's test room (the host room of the chapel with the breach in its wall, the drift,
## the pass-by, the drift turned, the gallery with the cut, the heap, the shaft) and films it in the game at the phone's size
## (--phone=1266x585), each frame a picture `<film>/NNNN.jpg` (made into films by tools: ffmpeg), and its stills. Run it with
## --cls=brawler: the hero beside everything is the Brawler, the measure (the art rulebook's rule 10).
##   THE SWITCH: on; floor 4 as the game lays it has the breach (LONGER 4); the test room laid on floor 4 as it was, that switch off.
##   THE PICTURES: every picture the place asks for is baked; both figures have every list from the front and the back.
##   still_NN_*.png: each of the sixteen pieces (2f) and its states, at the game's size; with --part=close, close_* stills of each.
##   walk: from the host room (the breach pulsing, one of the tide stumbling out), through the breach, down the drift (the grit
##     running from each set as he passes), round the pass-by, down the drift's second leg into the gallery: the lesser fleshmancer
##     at the heap raises two dead out of it, then slides it.
##   fm_phone, fm_phone_third: the lesser fleshmancer at the heap at the game's size: at work, the raising, the slide (the second at
##     a third of the speed).
##   fall_gallery, fall_breach: his fall seen in the gallery (his dead falling, the heap stilled, the strongbox opening) and at the
##     breach (its glow gone, the puff of bone dust out of its mouth).
##   golem (--part=golem): HIS RAISING CALLS ONE OSSUARY GOLEM UP OUT OF THE HEAP (4 Dec 2026, his words: “Isn't there a bigger ossuary
##     golem type guy we can put there?  Two skeletons isn't really substantial”): checked (its clip plays through, one golem and no
##     dead come up, it stands at the heap's foot, the game's golem's life and moves, the heap a step smaller, it comes for the hero)
##     and filmed at the game's camera, golem_phone and golem_phone_third, the Brawler in the gallery.
##   close (--part=close, check_breach_close.gd): the figures, the heap, the slide and the breach close.
extends RefCounted

const Breach := preload("res://scripts/diggers_breach.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var R
var dir := ""
var n := 0
var bad: Array = []
## (the test room's corner: east of floor 4's rooms, where its map is rock from x 84 to 125 and y 0 to 50)
const AT := Vector2i(108, 22)
var close = null


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _still(name: String) -> void:
	await M._wait(0.2)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_%s.png" % [dir, name])


## `frames` frames of the game as it plays, each a picture.
func _rec(name: String, frames: int, each := Callable()) -> void:
	DirAccess.make_dir_recursive_absolute("%s/%s" % [dir, name])
	for k in 2:
		await RenderingServer.frame_post_draw
	for i in frames:
		if each.is_valid():
			each.call(i)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/%s/%04d.jpg" % [dir, name, i], 0.92)
	print("  film %s: %d frames" % [name, frames])


func _at(x: float, y: float) -> Vector2:
	return Vector2(AT) + Vector2(x, y)


func _walk(d: Vector2) -> void:
	var s: Vector2 = Iso.to_screen(d.x, d.y).normalized() if d != Vector2.ZERO else Vector2.ZERO
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


## Floor 4's own look out of the way (the test room stands in its rock, far from its rooms; nothing of theirs in its pictures).
func _hide_floor() -> void:
	var L = M.look
	if L == null:
		return
	for layer in [L.back_layer, L.floor_layer, L.flat_layer, L._dark, L._glow_root, L._sky_node, L._grade, L._motes]:
		if layer != null and is_instance_valid(layer):
			layer.visible = false
	for c in L.stands.get_children():
		if c != h and not c.has_meta("breach") and not c is Breach.Puppet:
			c.visible = false
	for sk in L._skies:
		if is_instance_valid(sk):
			sk.visible = false
	for c in M._place.get_children():
		if c is Sprite2D:
			c.visible = false
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.visible = false
			m.set_process(false)
			m.set_physics_process(false)


## Whether the test room's ground (and a tile round it) is rock on floor 4 as it is laid.
func _rock_free() -> bool:
	var map: FloorMap = M.map
	for y in range(-22, 10):
		for x in range(-23, 13):
			var tx := AT.x + x
			var ty := AT.y + y
			if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
				return false
			if map.tiles[ty * map.w + tx] == FloorMap.FLOOR:
				return false
	return true


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	print("FLOOR 4'S DIGGERS' BREACH (scripts/diggers_breach.gd)")
	# (the look on since his yes, and floor 4 laid longer with the breach (main.gd LONGER 4): the test room is then laid on floor 4 as it
	# was before, its switch off for the check (main.gd longer_off), the breach's own rock clear of the floor's)
	_line(Breach.BREACH_LOOK, "the switch BREACH_LOOK is on")
	_line(M._place.find_child("BreachFloor", true, false) != null and M.breach != null, "floor 4 as the game lays it has the breach")
	M.longer_off.append(4)
	await M.go_to("floor4", "start")
	await M._wait(1.0)
	_line(M._place.find_child("BreachFloor", true, false) == null and M.breach == null, "floor 4 laid as before for the test room: nothing of the breach")
	_line(M.place == "floor4", "the check stands on floor 4 (%s)" % M.place)
	_line(_rock_free(), "the test room's ground is floor 4's rock (nothing of the floor's own under it)")
	R = Breach.new()
	R.load_art()
	_pictures()
	_hide_floor()
	R.rules = false
	M._place.add_child(R)
	R.lay(M, AT)
	h.world = _at(5.5, 5.0)
	h.face = Vector2(0, -1)
	_hide_floor()
	await M._wait(5.0)
	var parts: String = M._arg("part")
	var want := func(p: String) -> bool: return parts == "" or p in parts.split(",")
	close = preload("res://scripts/check_breach_close.gd").new()
	close.setup(self)
	R.rules = true
	if want.call("stills"):
		await _stills()
	if want.call("walk"):
		await _walk_film()
	if want.call("fm"):
		await _fm_phone()
	if want.call("fall"):
		await _fall()
	if want.call("golem"):
		await _golem()
	var closes: Array = []
	for c in ["close_stills", "close_fm", "close_heap", "close_slide", "close_dead", "close_breach", "close_golem"]:
		if c in parts.split(",") or "close" in parts.split(","):
			closes.append(c)
	if not closes.is_empty():
		await close.run(closes)
	close.teardown()
	print("DIGGERS' BREACH: %d checked, %s" % [n, "all ok" if bad.is_empty() else "NOT OK: %s" % [bad]])


func _pictures() -> void:
	var missing := 0
	for k in R.data["pics"]:
		var q: Array = R.data["pics"][k]
		if int(q[0]) >= R.sheets.size() or R.sheets[int(q[0])] == null:
			missing += 1
	_line(missing == 0 and R.data["pics"].size() > 500, "every picture of the place is on its sheet (%d pictures, %d sheets)" % [R.data["pics"].size(), R.sheets.size()])
	for kind in ["rock0", "rock1", "rock2", "lantern", "hook", "tally", "rack", "post", "postSplit", "chapel"]:
		var W: Dictionary = R.data["walls"].get(kind, {})
		_line(W.has("x") and W.has("y") and (W["x"] as Array).size() == 4 and (W["y"] as Array).size() == 4, "a wall's bay: %s, along x and along y, four tiles of a run" % kind)
	_line((R.data["walls"]["lantern"]["x"][0] as Array).size() == 4 and R.data["lights"].has(R.data["walls"]["lantern"]["x"][0][0]), "the miners' lantern: four frames of its flame, and its light")
	for kind in ["flags", "drift", "earth", "ore", "dust1", "dust2", "dust3", "rubble", "spill"]:
		_line((R.data["floors"].get(kind, []) as Array).size() == 16, "a floor: %s, sixteen tiles" % kind)
	for kind in ["x", "y", "bend", "endX", "endY"]:
		_line(R.data["rails"].has(kind), "the rails: %s" % kind)
	for ax in ["x", "y"]:
		var B: Dictionary = R.data["breach"][ax]
		_line((B["dark"] as Array).size() == 4 and (B["lit"] as Array).size() == 4 and (B["dark"][0] as Array).size() > 8 and (B["puff"] as Array).size() == 18,
			"the breach along %s: dark and lit, four frames, in %d strips; its puff in 18 frames" % [ax, (B["dark"][0] as Array).size()])
		_line((R.data["cut"][ax] as Array).size() > 10, "the cut along %s, in %d strips" % [ax, (R.data["cut"][ax] as Array).size()])
		var H: Dictionary = R.data["heap"][ax]
		var ok := (H["still"] as Array).size() == 3
		for sz in 3:
			ok = ok and (H["still"][sz] as Array).size() == 7 and (H["cracks"][sz] as Array).size() == 6 and (H["fire"][sz] as Array).size() == 6
		_line(ok, "the heap along %s: three sizes, still and its shake's six frames, its cracks, his fire on it" % ax)
		var S: Dictionary = R.data["slide"][ax]
		_line(R.has_pic(S["scree"]) and (S["wave"] as Array).size() == 3 and (S["roll"] as Array).size() == 12, "the slide along %s: its wave in three frames, its skulls rolling, the scree" % ax)
		var T: Dictionary = R.data["sets"][ax]
		_line((T["cap"] as Array).size() == 5 and (T["split"] as Array).size() == 5 and R.has_pic(T["post"]) and R.has_pic(T["postSplit"]), "the timber set along %s: its cap (and the grit's four frames), split, its far post" % ax)
	for name in ["shaft", "shaft stone", "cart x", "cart y", "strongbox x", "strongbox y", "sacks", "water barrel", "helmet", "fallen set", "rubble x", "rubble y", "candles", "pick"]:
		_line(R.data["pieces"].has(name), "a piece: %s" % name)
	for q in [[R.dead_art, ["idle", "walk", "attack", "die", "crawl", "out", "heapOut"]], [R.fm_art, ["idle", "walk", "attack", "die", "reel", "raise", "setOff", "halt", "atHeap", "heapRaise", "slide"]],
			[R.golem_art, ["idle", "walk", "attack", "die", "reel", "throw", "slam", "hurled", "heapRise"]]]:
		var art = q[0]
		var ok2: bool = art.sides == 2
		var say := ""
		for l in q[1]:
			for s in 2:
				ok2 = ok2 and art.count(s, l) > 0
			say += "%s %d, " % [l, art.count(0, l)]
		_line(ok2, "%s: from the front and the back, every list (%s)" % [art.name, say.trim_suffix(", ")])


# -------------------------------------------------------------------------------------------------
# THE STILLS: each of the sixteen pieces at the game's size (the Brawler beside them for scale)

func _put(x: float, y: float, face: Vector2) -> void:
	h.world = _at(x, y)
	h.face = face.normalized()
	_walk(Vector2.ZERO)


func _stills() -> void:
	R.clear_puppets()
	var fm = R.put_fm(Vector2(-10.7, -16.5))
	# 1. THE BREACH: dark; at the pulse's height; one of the tide stumbling out; going dark
	_put(5.5, 4.2, Vector2(0, -1))
	await _still("01_breach_dark")
	R.pulse_t = R.t - 0.3
	R.rules = false
	await _still("01_breach_pulse")
	R.rules = true
	await M._wait(1.2)
	var td = R.tide_out([Vector2(8.0, 3.0)])
	await M._wait(0.45)
	await _still("01_breach_tide_out")
	await M._wait(1.6)
	td.queue_free()
	R.puff_t = R.t - 0.35
	await _still("01_breach_puff")
	await M._wait(1.0)
	# 2. THE DRIFT'S WALLS, 3. THE TIMBER SETS (the grit running), 4. THE RAILS
	_put(6.2, -3.6, Vector2(-1, -1))
	await _still("02_drift_walls_and_04_rails")
	R.sets[1]["t"] = R.t - 0.1
	await M._wait(0.1)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_03_set_split_grit.png" % dir)
	await M._wait(1.0)
	# 5. THE PASS-BY'S TOOLS (and the fallen set, the rails' bend)
	_put(6.4, -10.8, Vector2(-1, -1))
	await _still("05_passby_tools_fallen_set_rail_bend")
	_put(-1.5, -11.2, Vector2(-1, 0))
	await _still("03_drift2_sets")
	# 6. THE GALLERY'S FLOOR, 7. THE CUT, 8. THE HEAP, 16. HIM AT IT
	_put(-11.0, -11.5, Vector2(0, -1))
	await _still("06_gallery_floor_07_cut_08_heap")
	_put(-9.2, -13.6, Vector2(-1, -1))
	for sz in 3:
		R.heap_sz = sz
		await _still("08_heap_size%d" % sz)
	R.heap_sz = 0
	R.shake_t = R.t - 0.25
	await M._wait(0.0)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_08_heap_shaking.png" % dir)
	await M._wait(1.0)
	R.raise_from_heap()
	await M._wait(1.1 + 0.7)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_08_heap_raising.png" % dir)
	await M._wait(3.0)
	for p in R.raised:
		if is_instance_valid(p):
			p.queue_free()
	R.raised = []
	# 9. THE SLIDE'S MARK; 10. THE SLIDE, THE SCREE
	R.slide()
	await M._wait(0.55)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_09_slide_mark.png" % dir)
	await M._wait(0.43)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_10_slide_wave.png" % dir)
	await M._wait(0.4)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_10_slide_rolling.png" % dir)
	await M._wait(1.2)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_10_scree.png" % dir)
	await M._wait(3.5)
	R.heap_sz = 0
	R.sl = {}
	# 11. THE SHAFT, 14. THE TALLY, 12. THE CART, 13. THE STRONGBOX
	_put(-15.2, -14.2, Vector2(-1, -1))
	await _still("11_shaft_14_tally")
	R.drop_stone()
	await M._wait(0.12)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_11_shaft_stone.png" % dir)
	_put(-6.0, -10.0, Vector2(-1, -1))
	await _still("12_cart")
	_put(-17.0, -13.4, Vector2(-1, 1))
	await _still("13_strongbox_shut")
	R.box_t = R.t - 0.14
	await _still("13_strongbox_opening")
	await M._wait(0.5)
	await _still("13_strongbox_open")
	R.box_t = -99.0
	# 15. THE TIDE'S DEAD beside the Brawler; 16. HIM, front and back, beside the Brawler
	var d1 = R.puppet(R.dead_art, Vector2(-9.2, -10.0), Vector2(1, 1), "look")
	var d2 = R.puppet(R.dead_art, Vector2(-6.4, -12.0), Vector2(-1, -1), "look")
	d1.play("idle")
	d2.play("walk")
	_put(-6.5, -9.0, Vector2(-1, 0))
	await _still("15_tide_dead_beside_the_brawler")
	d1.queue_free()
	d2.queue_free()
	var f1 = R.puppet(R.fm_art, Vector2(-10.6, -11.0), Vector2(1, 1), "look")
	var f2 = R.puppet(R.fm_art, Vector2(-7.4, -12.9), Vector2(-1, -1), "look")
	f1.play("atHeap")
	f2.play("atHeap")
	_put(-6.6, -9.4, Vector2(-1, 0))
	await _still("16_fm_front_back_beside_the_brawler")
	f1.queue_free()
	f2.queue_free()
	# (the whole gallery: him at the heap, his four daggers round him)
	var dg: Array = []
	for q in [[-12.0, -14.6], [-9.6, -15.4], [-13.6, -13.8], [-10.4, -13.4]]:
		var p = R.puppet(R.dagger_art, Vector2(q[0], q[1]), Vector2(0.4, 1.0), "dagger")
		p.play("idle")
		dg.append(p)
	_put(-8.0, -10.6, Vector2(-1, -1))
	await _still("16_gallery_him_at_the_heap_his_daggers")
	for p in dg:
		p.queue_free()
	R.clear_puppets()
	_line(true, "the stills of the sixteen pieces")


# -------------------------------------------------------------------------------------------------
# THE WALK: the host room, through the breach, down the drift, round the pass-by, into the gallery

func _walk_film() -> void:
	R.clear_puppets()
	R.heap_sz = 0
	R.heap_still = false
	R.gone_dark = false
	R.put_fm(Vector2(-10.7, -16.5))
	_put(5.5, 5.2, Vector2(0, -1))
	await M._wait(0.3)
	var way: Array = [_at(5.5, -0.5), _at(5.5, -11.6), _at(4.0, -12.1), _at(-6.0, -12.0), _at(-9.3, -13.0)]
	var st := {"leg": 0, "raised": false, "slid": false, "arrived": -1, "pulsed": false, "tide": false, "came": [false]}
	var start_walk := 135
	await _rec("walk", 600, func(i):
		if i == 18 and not st["pulsed"]:
			st["pulsed"] = true
			R.pulse()
		if i == 45 and not st["tide"]:
			st["tide"] = true
			R.tide_out([Vector2(7.6, 2.6), Vector2(10.2, 5.8)])
		if i < start_walk:
			_walk(Vector2.ZERO)
			return
		var leg: int = st["leg"]
		if leg >= way.size():
			_walk(Vector2.ZERO)
			h.face = (R.fm.world - h.world).normalized() if R.fm != null else h.face
			if st["arrived"] < 0:
				st["arrived"] = i
			var since: int = i - int(st["arrived"])
			if since == 15 and not st["slid"]:
				R.slide()
				st["slid"] = true
			return
		var to: Vector2 = way[leg] - h.world
		if to.length() < 0.25:
			st["leg"] = leg + 1
		else:
			_walk(to.normalized())
		if not st["raised"] and h.world.x < _at(-1.0, 0).x:
			st["raised"] = true
			R.raise_from_heap())
	_walk(Vector2.ZERO)
	_line(st["raised"] and st["slid"], "the walk: through the breach, down the drift, into the gallery; he raised from the heap and slid it")
	R.clear_puppets()
	R.heap_sz = 0
	R.sl = {}


# -------------------------------------------------------------------------------------------------
# HIM AT THE HEAP, AT THE GAME'S SIZE: at work, the raising, the slide; again at a third

func _fm_phone() -> void:
	for take in [["fm_phone", 1.0, 420], ["fm_phone_third", 1.0 / 3.0, 1110]]:
		R.clear_puppets()
		R.heap_sz = 0
		R.heap_still = false
		R.sl = {}
		R.put_fm(Vector2(-10.7, -16.5))
		_put(-9.0, -12.9, Vector2(-1, -1))
		await M._wait(0.3)
		Engine.time_scale = take[1]
		var k: float = take[1]
		await _rec(take[0], take[2], func(i):
			var s := float(i) / 30.0 * k
			if absf(s - 3.0) < 0.5 / 30.0 * k + 0.0001 and R.fm.list == "atHeap":
				R.raise_from_heap()
			if absf(s - 7.6) < 0.5 / 30.0 * k + 0.0001 and R.sl.is_empty():
				R.slide())
		Engine.time_scale = 1.0
	_line(R.heap_sz == 1, "the slide left the heap a step smaller (%d)" % R.heap_sz)
	R.clear_puppets()
	R.heap_sz = 0
	R.sl = {}


# -------------------------------------------------------------------------------------------------
# THE FALL

func _fall() -> void:
	R.clear_puppets()
	R.heap_sz = 1
	R.heap_still = false
	R.gone_dark = false
	R.sl = {}
	R.box_t = -99.0
	R.put_fm(Vector2(-10.7, -16.5))
	_put(-13.0, -11.6, Vector2(1, -1))
	R.raise_from_heap()
	await M._wait(3.6)
	await _rec("fall_gallery", 150, func(i):
		if i == 20:
			R.fall())
	_line(R.gone_dark and R.heap_still, "at his fall the heap stilled and the breach went dark")
	# (and at the breach: its glow, then gone, the puff out of its mouth)
	R.clear_puppets()
	R.heap_still = false
	R.gone_dark = false
	R.puff_t = -99.0
	R.put_fm(Vector2(-10.7, -16.5))
	_put(5.5, 4.0, Vector2(0, -1))
	await M._wait(0.5)
	await _rec("fall_breach", 120, func(i):
		if i == 10:
			R.pulse()
		if i == 50:
			R.fall())
	R.clear_puppets()
	R.heap_sz = 0
	R.heap_still = false
	R.gone_dark = false
	R.box_t = -99.0


# -------------------------------------------------------------------------------------------------
# THE GOLEM UP OUT OF THE HEAP, AT THE GAME'S SIZE: his raising, the golem hauled up, standing, coming for the Brawler; again at a third

func _golem() -> void:
	var art_ok: bool = R.golem_art.count(0, "heapRise") >= 55 and R.golem_art.count(1, "heapRise") >= 55 and absf(R.golem_art.length("heapRise") - 2.0) < 0.1
	_line(art_ok, "the golem's rise out of the heap: its own clip, from the front and the back (%d frames, %.2f s)" % [R.golem_art.count(0, "heapRise"), R.golem_art.length("heapRise")])
	var heap_foot: Vector2 = R.w(R.GOLEM_AT.x, R.GOLEM_AT.y)
	for take in [["golem_phone", 1.0, 200], ["golem_phone_third", 1.0 / 3.0, 560]]:
		R.clear_puppets()
		R.heap_sz = 0
		R.heap_still = false
		R.sl = {}
		R.put_fm(Vector2(-10.7, -16.5))
		_put(-14.8, -15.2, Vector2(0.57, -0.82))
		await M._wait(0.3)
		Engine.time_scale = take[1]
		var k: float = take[1]
		var st := {"t0": -1.0, "most": -1, "golems": 0, "dead": 0, "stood": Vector2.INF, "came": false, "from": INF, "near": INF, "shrank": -1.0, "rise_end": -1.0}
		await _rec(take[0], take[2], func(i):
			var s := float(i) / 30.0 * k
			if st["t0"] < 0.0 and s >= 0.5:
				st["t0"] = R.t
				R.raise_from_heap()
			var gs: Array = []
			var ds := 0
			for p in R.puppets:
				if is_instance_valid(p) and p.what == "golem":
					gs.append(p)
				elif is_instance_valid(p) and p.art == R.dead_art:
					ds += 1
			st["golems"] = maxi(int(st["golems"]), gs.size())
			st["dead"] = maxi(int(st["dead"]), ds)
			if R.heap_sz == 1 and float(st["shrank"]) < 0.0:
				st["shrank"] = R.t - float(st["t0"])
			if gs.size() == 1:
				var g = gs[0]
				if g.list == "heapRise":
					st["most"] = maxi(int(st["most"]), int(g.at * R.golem_art.fps("heapRise")))
				elif g.state == "come" and st["stood"] == Vector2.INF:
					st["stood"] = g.world
					st["from"] = g.world.distance_to(h.world)
					st["rise_end"] = R.t - float(st["t0"])
				if g.state == "come":
					st["near"] = minf(float(st["near"]), g.world.distance_to(h.world))
					st["came"] = st["came"] or g.list == "walk")
		Engine.time_scale = 1.0
		if take[1] == 1.0:
			var g = null
			for p in R.puppets:
				if is_instance_valid(p) and p.what == "golem":
					g = p
			var n_rise: int = R.golem_art.count(0, "heapRise")
			_line(int(st["most"]) >= n_rise - 2 and float(st["rise_end"]) > 2.6 and float(st["rise_end"]) < 3.1,
				"his raising: the golem's rise played through (to picture %d of %d), standing %.2f s after he began (his fire poured at 0.8, the rise 2.0 s)" % [int(st["most"]) + 1, n_rise, float(st["rise_end"])])
			_line(int(st["golems"]) == 1 and int(st["dead"]) == 0, "ONE golem came up out of the heap (%d), and none of the small dead (%d)" % [st["golems"], st["dead"]])
			var stood: Vector2 = st["stood"]
			var foot := stood - Vector2(R.o)
			_line(stood != Vector2.INF and stood.distance_to(heap_foot) < 0.05 and foot.x > R.HEAP_AT.x and foot.x < R.HEAP_AT.x + 3.0 and foot.y > R.HEAP_AT.y and foot.y < R.HEAP_AT.y + 2.0,
				"it stood where the heap is: at its foot, %s from the room's corner (the heap over x %d to %d, y %d to %d)" % [str(foot), int(R.HEAP_AT.x), int(R.HEAP_AT.x) + 3, int(R.HEAP_AT.y), int(R.HEAP_AT.y) + 2])
			var moves_ok: bool = g != null and g.moves.has("swing") and g.moves.has("throw")
			if moves_ok:
				for m in g.moves:
					moves_ok = moves_ok and R.golem_art.has(String(g.moves[m]))
			_line(g != null and g.life == 100.0 and g.max_life == 100.0 and moves_ok and absf(g.walk_pace - 1.3) < 0.01,
				"it has the game's golem's life and moves: life %s of %s, its moves %s, 1.3 tiles a second" % [str(g.life if g else -1), str(g.max_life if g else -1), str(g.moves if g else {})])
			_line(R.heap_sz == 1 and float(st["shrank"]) > 1.4 and float(st["shrank"]) < 1.7, "the heap a step smaller as its bones went into the golem (%.2f s in, the heap's size %d)" % [float(st["shrank"]), R.heap_sz])
			_line(st["came"] and float(st["near"]) < float(st["from"]) - 0.8, "standing, it came for the Brawler (%.1f tiles off as it stood, %.1f at the nearest)" % [float(st["from"]), float(st["near"])])
	R.clear_puppets()
	R.heap_sz = 0
	R.sl = {}
