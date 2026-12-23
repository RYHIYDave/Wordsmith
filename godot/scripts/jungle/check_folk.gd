## WHO LIVES ON THE HERD, SHOWN (`--only=herd --herd=1 --place=herd --do=folkstill|folkposes|folkfilm`): stills of all five on one back in the
## morning, each blow's moment before and moment, and the film's scenes, `--scene=<name>` one at a time. check_herd.gd plays the floor itself.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")

var C
var W
var M
var h
var shot := 0
var dir := ""
var calf_ = null


func run(c, what: String, cls: String, to: String) -> void:
	C = c
	M = c.M
	dir = to
	await C._enter(cls)
	W = C.W
	h = C.h
	# (all of them, still on their backs, are the store the scenes are peopled from)
	M._monsters.list.clear()
	for m in W._waiting.keys():
		m.held_in = false
	W._waiting.clear()
	var store: Array = W._folk.duplicate()
	W._folk.clear()
	for m in store:
		m.visible = false
	if what == "folkfilm":
		await _film(store)
	else:
		await _stills(store, what)
	print("FOLK DONE")


## One of `kind` out of the store, set on back `b`.
func take(store: Array, kind: String, b: int, f: float, l: float, to := Vector2.ZERO, post := ""):
	for m in store:
		if m.h2.kind == kind and (kind != "herder" or m.h2.post == post or (post == "" and m.h2.post == "watch")):
			store.erase(m)
			m.set_meta("b", b)
			m.set_meta("set", true)
			m.set_meta("folk", true)
			m.set_meta("row_hidden", false)
			m.visible = true
			m.world = W.now_at(b, f, l)
			m.position = Iso.to_screen(m.world.x, m.world.y)
			m.h2.tied = Vector2.INF
			if to != Vector2.ZERO:
				m.face = to.normalized()
				m.h2.look(to, 0.0)
			W._folk.append(m)
			M._monsters.list.append(m)
			return m
	return null


func snap(name: String) -> void:
	for i in 3:
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## A way on the screen, as the floor has it.
func scr(x: float, y: float) -> Vector2:
	return Iso.to_world(Vector2(x, y)).normalized()


func _stills(store: Array, what: String) -> void:
	C.put_on(1)
	W.gait = 0.0
	W.u = 0.0
	h.world = W.now_at(1, -1.4, 1.9) if what != "folkposes" else W.now_at(1, -4.4, 3.5)
	for i in 190:
		await M.get_tree().process_frame
	if what == "folkposes":
		# (each before him at its own reach, first the moment before, then the moment)
		for q in [["louse", 0.8, ["bite", 0.14], ["bite", 0.21]], ["hornet", 2.6, ["wind", 0.45], ["sting", 0.0]], ["crab", 1.45, ["strike", 0.27], ["strike", 0.41]], ["herder", 2.3, ["goad", 0.27], ["goad", 0.41]], ["herder", 3.0, ["call", 0.35], ["call", 0.7]], ["calf", 4.4, ["sign", 0.4], ["charge", 0.07]]]:
			for k in [2, 3]:
				var near: float = q[1] if k == 2 or not q[0] in ["hornet", "calf"] else (0.7 if q[0] == "hornet" else 2.9)
				var v := scr(1, 0.0) if q[0] == "calf" else scr(1, 0.35)
				var m = take(store, q[0], 1, 0, 0, v) if q[0] != "calf" or k == 2 else calf_
				if q[0] == "calf":
					calf_ = m
					M._monsters.list.assign([m])
					W._folk.assign([m])
				m.world = h.world - v * near
				m.position = Iso.to_screen(m.world.x, m.world.y)
				m.h2.posed = q[k]
				m.state = "act"
				h.face = -v
				if q[0] == "hornet":
					m.h2.high = 44.0 if k == 2 else 16.0
				W.lie = 1.0 if q[0] == "calf" else 0.0
				W.lie_way = 1.0
				await snap("pose_%s_%s_%d" % [q[0], q[k][0], k - 2])
				M._monsters.list.clear()
				W._folk.clear()
				if q[0] != "calf":
					m.queue_free()
		return
	var say := func(kind: String, f: float, l: float, to: Vector2, pose: Array, high := 0.0):
		var m = take(store, kind, 1, f, l, to)
		m.state = "act"
		m.h2.posed = pose
		m.h2.high = high
		return m
	say.call("calf", -7.4, 0.2, scr(-1, 0.25), ["stand", 0.0])
	say.call("herder", 2.0, 0.4, scr(-0.2, 1), ["idle", 0.0])
	say.call("herder", 4.9, 3.4, scr(-1, 0.4), ["walk", 0.2])
	say.call("crab", 1.0, 3.2, scr(-1, 0.6), ["walk", 0.1])
	say.call("crab", 3.4, 2.4, scr(-1, 0.5), ["shut", 0.0])
	say.call("hornet", -2.9, 4.0, scr(1, -0.35), ["fly", 0.0], 34.0)
	say.call("hornet", 5.6, 0.2, scr(-1, 0.5), ["wind", 0.42], 44.0)
	for i in 9:
		say.call("louse", 5.6 - i * 0.62, 4.9 + 0.35 * sin(i * 0.9), scr(-1, -0.1 + 0.25 * cos(i * 0.9)), ["run", 0.05 * i])
	await snap("all")


# --- the film ---

func _play(secs: float, fight := true, each := Callable()) -> void:
	var life: float = h.life
	for i in int(secs * 30.0):
		h.auto_dir = Vector2.ZERO
		if fight:
			C._play()
		if each.is_valid():
			each.call(i / 30.0)
		await M.get_tree().process_frame
		await C._frame()
		if h.life < h.max_life * 0.25:
			h.life = h.max_life
		life = h.life


func _film(store: Array) -> void:
	var scene: String = M._arg("scene")
	var b := {"lice": 6, "hornets": 8, "crabs": 5, "herders": 4, "calf": 7, "over": 7, "home": 7, "pour": 1, "fire": 4, "rope": 9, "far": 9}.get(scene, 1) as int
	C.put_on(b)
	W.call_cd = 99.0
	W.u = float(M._arg("u")) if M._arg("u") != "" else 0.0
	h.world = W.now_at(b, 0.0, 1.0)
	for i in 190:
		await M.get_tree().process_frame
	h.life = h.max_life
	print("FOLKFILM %s from frame %d" % [scene, Engine.get_process_frames()])
	match scene:
		"pour":
			# (as the floor sends them: one after another over the same edge)
			h.world = W.now_at(1, -7.4, 0.6)
			for i in 14:
				var m = take(store, "louse", 1, -4.2 + 0.12 * (i % 3), W_edge(1, -4.2))
				m.h2.idx = i
				m.h2.post = ""
				m.h2.next = Vector2.ZERO
				m.pack_id = 901
				W._climb[m] = {"t": -0.9 - 0.15 * i, "how": "climb", "said": false}
				m.set_meta("row_hidden", true)
				m.h2.seen = 0.0
			await _play(3.6, false)
			await _play(5.4)
		"fire":
			h.world = W.now_at(4, 7.0, 0.8)
			for q in [[-4.6, -1.3, 30.0], [-2.8, 1.0, -90.0], [-1.4, -1.0, 180.0]]:
				var m = take(store, "herder", 4, q[0], q[1], Vector2.ZERO, "sit")
				var a := deg_to_rad(q[2])
				m.h2.look(W.now_at(4, q[0] + cos(a), q[1] + sin(a)) - m.world, 0.0)
				m.h2.play("sit")
				m.state = "sleep"
			await _play(1.6, false)
			await _play(2.0, false, func(_t): C._go(W.now_at(4, 1.8, 0.9), 0.3))
			await _play(5.0)
		"rope":
			# (the sleeper by the greatest's own road, at his own rib)
			h.world = W.now_at(9, 2.6, -0.4)
			var m = take(store, "herder", 9, -3.4, -1.2, scr(-1, 0.2), "sleep")
			m.h2.tied = W.now_at(9, -4.8, -1.8) - m.world
			m.h2.play("sleep")
			m.state = "sleep"
			await _play(1.4, false)
			await _play(1.2, false, func(_t): C._go(W.now_at(9, 0.6, -0.6), 0.3))
			await _play(5.4, false, func(t): C._go(W.now_at(9, 2.4, -0.2), 0.3) if t < 1.2 else null)
		"far":
			# (the calf everybody meets, on the greatest's long road)
			h.world = W.now_at(9, 4.2, 0.2)
			take(store, "calf", 9, 12.6, 0.2, scr(1, 0.0)).state = "sleep"
			await _play(2.9, false)
			await _play(1.0, false, func(t): h.auto_dir = Vector2(0.0, 1.0) if t > 0.1 and t < 0.75 else Vector2.ZERO)
			await _play(5.4, false)
		"lice":
			h.world = W.now_at(6, -5.6, 3.6)
			for i in 14:
				var m = take(store, "louse", 6, 7.4 - i * 0.56, W_lip(7.4 - i * 0.56))
				m.h2.idx = i
				m.h2.post = "last" if i == 13 else ""
				m.pack_id = 900
				m.state = "sleep"
				m.h2.next = W.now_at(6, 7.96 - i * 0.56, W_lip(7.96 - i * 0.56)) - m.world
			for m in M._monsters.list:
				m.h2.set_meta("still", true)
			await _play(3.4, false, func(_t): h.auto_dir = Vector2(0.0, 0.0))
			await _play(7.0)
		"hornets":
			h.world = W.now_at(8, 3.4, -0.2)
			for i in 3:
				var m = take(store, "hornet", 8, 0.2 - i * 0.9, -1.0 + 0.2 * i)
				m.state = "sleep"
			await _play(1.6, false)
			await _play(3.6, false, func(t): h.auto_dir = Vector2(sin(t * 2.4), 0.0) if t > 1.2 else Vector2.ZERO)
			await _play(4.6)
		"crabs":
			h.world = W.now_at(5, 4.6, 0.4)
			for q in [[0.2, 0.9], [-1.6, -0.9]]:
				var m = take(store, "crab", 5, q[0], q[1], scr(-1, 0.5))
				m.state = "sleep"
			await _play(2.6, false, func(_t): C._go(W.now_at(5, 2.1, 0.7), 0.3))
			await _play(2.2, false)
			await _play(4.8)
		"herders":
			h.world = W.now_at(4, 4.6, 2.0)
			for q in [[-1.2, 1.6], [-0.2, -1.4], [9.0, -1.0]]:
				var m = take(store, "herder", 4, q[0], q[1], scr(1, 0.3))
				m.state = "sleep"
			await _play(4.0, false)
			W.call_cd = 0.0
			await _play(4.6, false)
			await _play(5.0)
		"calf":
			h.world = W.now_at(7, 5.0, 0.6)
			take(store, "calf", 7, -3.2, -0.2, scr(-1, 0.0)).state = "sleep"
			await _play(2.4, false)
			await _play(1.4, false, func(t): h.auto_dir = Vector2(0.1, 1.0) if t > 0.35 and t < 1.0 else Vector2.ZERO)
			await _play(3.0)
		"over":
			# (he has gone over the root; the calf's line lies along it, and the two backs touch)
			await _over(store)
		"home":
			h.world = W.now_at(7, 3.0, 1.6)
			var m = take(store, "calf", 7, -0.6, -0.2, scr(-1, 0.2))
			m.life = 90.0
			m.h2.begin_act(m, "shake", "shake")
			await _play(16.0, false, func(t):
				if t < 1.3:
					h.face = (m.world - h.world).normalized()
					h.auto_attack = true
					if t > 0.8 and not m.h2.beaten:
						m.hurt(200.0)
				elif t > 5.2:
					C._go(W.now_at(7, -0.8, -2.2), 0.3))

func W_edge(i: int, f: float) -> float:
	var l := 0.0
	while W.inside(i, Vector2(f, l), 0.45):
		l += 0.05
	return l


func W_lip(f: float) -> float:
	var u := (f - 0.6) / 9.4
	return 0.2 + 0.55 * sin(f * 0.42 + 1.0) + 0.45 + 1.9 * pow(maxf(0.0, 1.0 - u * u), 0.7)


## He has gone over the root of the young one's back, onto the greatest; the calf's line lies along the root, and the two touch.
func _over(store: Array) -> void:
	var L: Dictionary = W.P["backs"][7]["far"][0]
	var g: Dictionary = W.P["backs"][9]["near"][1 if W.P["ways"][9][3] == 1 else 0]
	var m = take(store, "calf", 7, float(L["f"]), 1.4, scr(1, -1))
	m.state = "chase"
	m.h2.cd = 99.0
	h.world = W.now_at(7, float(L["f"]), -6.0)
	# (the two touch for a while yet)
	while not (W.touching(9) and W.way_at(9, W.u)["k"] < 0.1):
		W.u += 0.05
		W._move()
	h.world = W.now_at(7, float(L["f"]), float(L["end"]) + 2.0)
	print("OVER ", W.CLOCKS[9], " ", W.way_at(9, W.u))
	var to: Vector2 = W.now_at(9, float(g["f"]), 3.0)
	await _play(1.5, false, func(t):
		var d: Vector2 = to - h.world
		h.auto_dir = Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.4 else Vector2.ZERO
		if t > 0.05 and m.h2.act == "" and m.h2.cd > 50.0:
			m.h2.cd = 0.0)
	# (over he goes and along her back; it comes after him, and there it has room)
	await _play(9.5, false, func(t):
		var aim: Vector2 = to if t < 1.0 else W.now_at(9, float(g["f"]) + (9.0 if t < 7.2 else 9.4), 1.2 if t < 6.9 else 5.4)
		var d: Vector2 = aim - h.world
		h.auto_dir = Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.4 else Vector2.ZERO)
