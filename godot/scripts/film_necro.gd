## THE NECROMANCER DESIGNED NEW, IN THE RUNNING GAME (`--only=necrofilm --cls=necromancer --necronew=1 --shots=<dir>`; tools/necro_new_b_film.sh). The picture bare: no buttons, no names, no map.
## `--part=page`: she stands with her dead round her, every way she can face: pictures, for the page. `--part=crowd`: the same in the thick of a crowd. `--floor=`, `--laying=`, `--spot=x,y`,
## `--spots=<n>`: places to choose from; `--kinds=a,b`: who comes. FILM <second> <what> is told on the log.
extends "res://scripts/film_nun.gd"


## (for the page she stands in the middle of the picture, nobody comes, and her dead stand where they are put: [kind, along the picture, down it (tiles), the way he faces (degrees), how many
## went into him])
var _mid := false
var _alone := false
var _set: Array = []
func _still() -> void:
	super()
	if _mid:
		h.lean = Vector2(float(M._arg("lx")), -20.0 + float(M._arg("ly")))
		h._cam.zoom = Vector2.ONE * (float(M._arg("zoom")) if M._arg("zoom") != "" else 1.0)
	if _alone:
		_gone_all()
	for i in _set.size():
		if i < h.kit.dead.size():
			var q: Array = _set[i]
			var d: Dictionary = h.kit.dead[i]
			var p: Vector2 = h.world + Vector2(float(q[1]) + float(q[2]), float(q[2]) - float(q[1])) * 0.7071
			d.merge({"x": p.x, "y": p.y, "was": p, "way": Vector2.from_angle(deg_to_rad(float(q[3]))), "slot": ["rib", "wall", "lance"].find(q[0]), "still": 9.0, "n": int(q[4]), "t": 1e6, "age": 9.0}, true)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## So many of her dead, standing by her for good; `giant`: how many went into the one.
func _raise(n: int, giant := 0) -> void:
	h.kit.dead.clear()
	for i in n:
		h.kit.raise_at(h.world + h.kit.by_her(i, h.kit.most()))
		h.kit.dead[-1].merge({"t": 1e6, "age": 9.0, "slot": i}, true)
	if giant > 0:
		h.kit.raise_at(h.world)
		h.kit.dead[-1].merge({"t": 1e6, "age": 9.0, "slot": n, "n": giant}, true)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	NewFloor.on = false
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	Hud_.filmed = true
	print("KINDS ", M._monsters._defs.keys())
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else [M._monsters._defs.keys()[0]]
	_gone_all()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	var room := _place()
	who = "necromancer"
	await ready("necromancer", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	h.unhurt = true
	M._touch.set_process(false)
	if M._arg("spots") != "":
		M.get_tree().process_frame.connect(_still)
		_black.visible = false
		await _look_round(int(M._arg("spots")))
		return
	h.world = room
	h._place()
	h._turn(Vector2(1.0, 0.0))
	_alone = M._arg("part") == "page"
	M.get_tree().process_frame.connect(_still)
	await M._wait(4.0)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	_black.visible = false
	match M._arg("part"):
		"page":
			await _page(false)
		"crowd":
			await _page(true)
	M.get_tree().process_frame.disconnect(_still)


## Where a crowd stands round her: [along the picture, down it], tiles.
const RING := [[-4.4, 0.9], [-3.5, 2.6], [-1.9, 3.7], [0.2, 4.1], [2.2, 3.5], [3.9, 2.2], [4.7, 0.3], [4.3, -1.8], [2.8, -3.2], [0.5, -3.6], [-1.8, -3.3], [-3.6, -1.9], [-6.2, 1.8], [-5.4, 3.9], [6.4, 1.4], [5.8, 3.4], [6.0, -1.0], [-6.0, -0.8], [3.2, 5.0], [-0.8, 5.4]]


func _page(crowd: bool) -> void:
	_mid = true
	print("OWN %s, looks at %s, %s" % [h.kit.own(), h.world, h.art.lists.keys()])
	_alone = not crowd
	h.scene_pace = 0.0001
	h.kit.dead.clear()
	if not h.has("ncgiant"):
		h.talents.append("ncgiant")
	# (degrees on the floor: 0 is down to the right in the picture, 45 straight down, 90 down to the left)
	_set = [["rib", -1.75, 0.35, 5, 1], ["wall", 1.45, 0.45, 45, 1], ["lance", -1.05, -0.85, 45, 1], ["rib", 2.6, -0.6, 45, 5]] if crowd else [["rib", -2.35, 0.4, 45, 1], ["wall", 1.55, 0.6, 45, 1], ["lance", -1.2, -0.95, 45, 1], ["rib", 3.2, -0.8, 45, 5]]
	for q in _set:
		h.kit.dead.append({"id": h.kit.dead.size() + 1, "x": h.world.x, "y": h.world.y, "t": 1e6, "st": "follow", "slot": 0, "age": 9.0, "n": 1})
	for k in 8:
		if M._arg("only8") != "" and str(k) not in M._arg("only8").split(","):
			continue
		h._turn(Vector2.RIGHT.rotated(k * PI / 4.0))
		await M._wait(0.8)
		if crowd:
			# (they come at her from all sides, each with ground round him; taken as they come)
			_gone_all()
			await M._wait(0.2)
			for q in RING:
				_call(h.world + Vector2(float(q[0]) + float(q[1]), float(q[1]) - float(q[0])) * 0.7071, 1.2)
				foes_[-1].max_life = 1.0e6
				foes_[-1].life = 1.0e6
				_ends[foes_[-1]] = [2.2, 1.2]
			await M._wait(float(M._arg("after")) if M._arg("after") != "" else 0.7)
		await _snap("%s_%d" % ["crowd" if crowd else "page", k])
		print("SHOWN %d %s side %d zoom %s" % [k, h.kit._shown, h._side, h._cam.zoom])
	h.scene_pace = 0.0
