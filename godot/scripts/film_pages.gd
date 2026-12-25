## THE PAGE BESIDE THE GAME (`--only=pagesgame --shots=<dir>`): each hero turned to the right of the picture as on his page, plain of any word, his three taps, his hold and his big move at folk
## who stand in a line. Every second picture is kept, cut round him: <dir>/<hero>_<move>_<nn>.jpg, nn thirtieths of a second since the move began (a big move's: since it was let go; `big0` while
## it is held). `--of=mage,ranger`; `--floor=`; `--spot=x,y`; `--talents=a,b`; `--moves=tap,hold,big`. tools/page_and_game.py lays them beside the pages.
extends "res://scripts/film_twelve.gd"

var _mv := ""
var _fn := 0
## (what the attack kit's script took, a frame, in microseconds)
var _cost: Array = []


func _shoots(secs: float, each := Callable()) -> void:
	for i in int(secs * 30.0):
		if each.is_valid():
			each.call(i / 30.0)
		await M.get_tree().process_frame
		_cost.append(h.fx.kit.spent)
		if i % 2 == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			var c: Vector2 = h.get_global_transform_with_canvas().origin
			var r := Rect2i(int(c.x) - 170, int(c.y) - 250, 760, 440).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
			img.get_region(r).save_jpg("%s/%s_%s_%03d.jpg" % [dir, who, _mv, _fn + i], 0.93)
	_fn += int(secs * 30.0)


func _from(what_: String) -> void:
	_mv = what_
	_fn = 0


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	stands = true
	side = Vector2(1, -1).normalized()
	# (`--way=x,y`: turned another way than his page's, on the floor's own measure)
	if M._arg("way") != "":
		side = Vector2(float(M._arg("way").get_slice(",", 0)), float(M._arg("way").get_slice(",", 1))).normalized()
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	var room := _place()
	await M._wait(2.0)
	M.get_tree().process_frame.connect(_still)
	var moves := Array((M._arg("moves") if M._arg("moves") != "" else "tap,hold,big").split(","))
	for c in TWELVE if M._arg("of") == "" else Array(M._arg("of").split(",")):
		who = c
		for w in moves:
			for m in M._monsters.list.duplicate():
				if is_instance_valid(m):
					M._monsters.list.erase(m)
					m.queue_free()
			foes_ = []
			_falls = {}
			h.big.stop()
			if h.kit != null and h.kit.has_method("_clear_own"):
				h.kit._clear_own()
			h.fx.kit.clear()
			h.fx.clear()
			await ready(c, [M._arg("arms")] if M._arg("arms") != "" else (["greatsword"] if c == "warrior" else []))
			M._kit_look()
			for i in 3:
				for s_ in ["front", "behind"]:
					for j in h.loadout.slots(i, s_).size():
						h.loadout.take(i, s_, j)
			if M._arg("word") != "":
				for i in 3:
					M._w_put(h, i, "front", [M._arg("word")])
			h.talents = Array(M._arg("talents").split(",")) if M._arg("talents") != "" else []
			h.talents_changed()
			h.arm()
			M.loot.points = 0
			h.world = room
			h._place()
			M._touch.set_process(false)
			h.unhurt = true
			h._turn(side)
			var far: bool = c in FAR
			if w == "big" and c == "spellslinger":
				_wave([[2.8, 0.0], [3.0, 1.9], [2.2, -2.0], [0.4, 2.8], [4.6, 0.6], [4.2, -1.6]], 0.0)
			elif w == "big":
				_wave([[2.6, 0.0], [3.7, 0.1], [4.8, -0.1], [5.9, 0.1], [7.0, 0.0]] if far or c in ["necromancer", "warrior", "demon", "gladiator"] else [[1.6, 0.0], [2.2, 0.4], [2.8, -0.4]], 0.0)
			else:
				_wave([[3.4, 0.0], [4.0, 0.6], [4.4, -0.5]] if far else [[1.35, 0.0], [1.9, 0.5], [2.0, -0.5]], 0.0)
				if w == "tap":
					for m in foes_:
						m.life = 1e6
						m.max_life = 1e6
			# (whom his ring burns lives till he tears it out of them)
			if c == "demon" and w == "hold":
				for m in foes_:
					m.life = 1e6
			await M._wait(1.2)
			h._turn(side)
			_from(w)
			if w == "tap":
				await _shoots(3.2, func(t: float) -> void:
					h._turn(side)
					h.auto_attack = t < 2.7)
				h.auto_attack = false
			elif w == "hold":
				if c == "gladiator":
					h.kit.favour = h.kit.full_at()
				if c == "demon":
					for m in foes_:
						m.burn_t = 3.0
						m.burn_dps = 0.01
				await _shoots(2.2, func(t: float) -> void:
					if c == "demon":
						for m in foes_:
							if is_instance_valid(m) and not m.dead:
								m.life = 1e6 if t < 0.6 else 1.0
								m.burn_t = 3.0
					h.auto_whirl = t < 0.6)
				h.auto_whirl = false
			else:
				_from("big0")
				h.aim_hold.start(side, "test")
				await _shoots(2.9, func(_t: float) -> void:
					if h.big.held():
						h.aim_hold.aim(side, -1.0, 4.4))
				h.aim_hold.let_go()
				_from("big")
				await _shoots(2.6)
				h.aim_hold.clear()
			var all := 0.0
			for q in _cost:
				all += float(q)
			_cost.sort()
			print("COST %s %s mean %.2f ms, worst %.2f, 95 in 100 under %.2f" % [c, w, all / _cost.size() / 1000.0, float(_cost[-1]) / 1000.0, float(_cost[int(_cost.size() * 0.95)]) / 1000.0])
			_cost = []
			await M._wait(0.6)
	M.get_tree().process_frame.disconnect(_still)
	print("PAGES DONE")
