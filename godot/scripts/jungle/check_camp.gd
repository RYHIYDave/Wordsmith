## THE CAMP'S PEOPLE, SHOWN AND COUNTED (`--only=logcamp --camp=1 --place=logcamp`): `--do=film` every kind alone, then the war with him in it and the tree;
## `--do=stills`; `--do=war` twelve wars without him; `--do=hands` he against each kind and against the war, by a good hand and by one that never dodges.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")
const Monster := preload("res://scripts/monster.gd")
var M
var W
var h
var dir := ""
var store: Array = []
var defs := {}
var good := true
var _dodge := 0.0


func run(main, _hero, to: String) -> void:
	M = main
	dir = to
	await _enter(M._arg("cls") if M._arg("cls") != "" else "warrior")
	match M._arg("do"):
		"film":
			await _film()
		"war":
			await _wars()
		"hands":
			await _hands()
		_:
			await _stills()
	print("KNOT: pictures with 0, 1, 2.. of them at him %s; the felled one between him and the eye in %d" % [_knot, _hid])
	print("CAMP DONE")


func _enter(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, int(M.Jungle.PLACES["logcamp"]["hero"])))
	M.loot.derive()
	await M.go_to("logcamp", "start")
	h = M.hero
	W = M.louse
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.derive()
	h.life = h.max_life
	h.walked = 9999.0
	h.unhurt = false
	if M._touch != null:
		M._touch.set_process(false)
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/logcamp/monsters.json"))
	defs = D["defs"]
	for r in D["monsters"]:
		if not store.any(func(q): return q["kind"] == r["kind"]):
			store.append(r)
	clear()


func clear() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.queue_free()
	M._monsters.list.clear()
	W._foes.clear()
	W._wants.clear()
	W.tree = {}
	W._tree_n.queue_redraw()
	W._shade_n.queue_redraw()


var _id := 100
## One of `kind` at a place of the screen (dots from the middle of the floor).
func one(kind: String, x: float, y: float, to := Vector2(1, 0), state := "chase"):
	var r: Dictionary = (store.filter(func(q): return q["kind"] == kind)[0] as Dictionary).duplicate(true)
	_id += 1
	r["id"] = _id
	var w := spot(x, y)
	r["x"] = w.x
	r["y"] = w.y
	r["state"] = state
	var m = Monster.new()
	m.mgr = M._monsters
	m.setup(r, defs[kind], M._monsters._figures["skeleton"])
	m.state = state
	m.face = Iso.to_world(to).normalized()
	M._monsters.stands.add_child(m)
	M._monsters.list.append(m)
	W.dress(m, _id)
	m.position = Iso.to_screen(m.world.x, m.world.y)
	return m


func spot(x: float, y: float) -> Vector2:
	return Vector2(W.map.w * 0.5, W.map.h * 0.5) + Iso.to_world(Vector2(x, y))


func scr(v: Vector2) -> Vector2:
	return Iso.to_screen(v.x, v.y).normalized()


## (`--frames=<dir>`: every picture at the phone's own size, for the film; its sound from --write-movie beside it)
var _shot := 0
## How many stood at him, meaning him, in each picture: [0, 1, 2, ...]; and pictures with the great one on the near side, right at him.
var _knot: Array = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
var _hid := 0
func _count() -> void:
	var c := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and W.KINDS.has(m.kind) and m.state != "sleep" and m.get_meta("at_him", false) and not m.get_meta("waits", false) and m.world.distance_to(h.world) < 2.6:
			c += 1
			if m.kind == "camp_felled" and (m.world - h.world).dot(Vector2(0.7071, 0.7071)) > 0.6:
				_hid += 1
	_knot[mini(c, 9)] += 1


func frame() -> void:
	await M.get_tree().process_frame
	if W != null and h != null:
		_count()
	if M._arg("frames") == "" or _shot < 0:
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.93)
	if _shot == 0:
		print("FRAMES from %d" % Engine.get_process_frames())
	_shot += 1


func snap(name: String) -> void:
	for i in 2:
		await frame()
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# ------------------------------------------------------------------------------------------------ A HAND

## What is about to strike him, and which way out of it.
func _threat() -> Vector2:
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or not W.KINDS.has(m.kind) or not m.get_meta("at_him", true):
			continue
		var f = m.h2
		var v: Vector2 = h.world - m.world
		var d := v.length()
		var side: Vector2 = f.way.orthogonal() * (1.0 if f.way.cross(v) >= 0.0 else -1.0)
		match f.act:
			"chop":
				if d < 2.3 and f.at > 0.44 and f.at < 0.8:
					return side
			"grab":
				if d < 3.2 and f.at > 0.48 and f.at < 0.87:
					return side
			"sweep":
				if d < 2.8 and f.at > 0.36 and f.at < 0.87:
					return v.normalized()
			"lash":
				if d < 2.6 and f.at > 0.42 and f.at < 0.77:
					return side
			"leap":
				if d < 2.8 and f.at > 0.2 and f.at < 0.4:
					return side
			"stamp":
				if d < 4.0 and f.at > 0.74 and f.at < 1.2:
					return side
			"heave", "roll":
				if d < 7.0 and (f.act == "roll" or f.at > 0.7) and v.dot(f.way) > -0.4 and absf(v.dot(f.way.orthogonal())) < 1.7:
					return side
			"wind", "sting":
				if d < 4.2 and (f.act == "sting" or f.at > 0.5) and v.dot(f.way) > 0.0:
					return side
	return Vector2.ZERO


## He steps aside, on foot (the game's plain roll is off as it is played now), and goes on till he is out of it.
var _to := Vector2.ZERO
func _aside() -> bool:
	if _dodge <= 0.0:
		_to = _threat()
		if _to != Vector2.ZERO:
			_dodge = 0.42
	if _dodge > 0.0 and _to != Vector2.ZERO:
		h.auto_dir = scr(_to)
		return true
	return false


func _hand(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	_dodge -= dt
	if good:
		if W.under(h.world, 0.5):
			var o: Vector2 = W.out_of(h.world)
			h.auto_dir = scr(o)
			return
		if _aside():
			return
	var foe = null
	var best := 99.0
	var near := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and W.KINDS.has(m.kind) and m.state != "sleep":
			var d: float = m.world.distance_to(h.world) - (2.0 if m.h2.act == "stuck" else 0.0)
			if d < 1.9:
				near += 1
			if d < best:
				best = d
				foe = m
	if foe == null:
		return
	var v: Vector2 = foe.world - h.world
	h.face = v.normalized()
	if near >= 3 and h.mana > 12.0 and good:
		h.auto_whirl = true
	if v.length() > 1.25 + foe.r:
		h.auto_dir = scr(v)
	else:
		h.auto_attack = true


## `secs` of play; `each` (seconds in) -> true: he is led by it now, not by the hand.
func play(secs: float, each := Callable()) -> void:
	var n := int(secs * 30.0)
	for i in n:
		h.auto_dir = Vector2.ZERO
		if not (each.is_valid() and each.call(i / 30.0) == true):
			_hand(1.0 / 30.0)
		await frame()


# ------------------------------------------------------------------------------------------------ STILLS

func _stills() -> void:
	h.world = spot(0, 30)
	for i in 100:
		await frame()
	var P: Array = [["camp_logger", -150, 20, ["chop", 0.27]], ["camp_logger", 130, 130, ["idle", 0.0]], ["camp_hookman", 210, 10, ["grab", 0.401]], ["camp_hound", 80, -70, ["run", 0.19]], ["camp_vine", -120, 130, ["lash", 0.401]], ["camp_vine", -260, 60, ["bush", 0.0]], ["camp_hornet", 0, -110, ["fly", 0.0]], ["camp_felled", -330, -60, ["stamp", 0.27]], ["camp_felled", 380, 170, ["walk", 0.3]]]
	for q in P:
		var m = one(q[0], q[1], q[2], Vector2(1, 0.2) if q[1] < 0 else Vector2(-1, 0.4))
		m.h2.posed = q[3]
		m.state = "act"
		if q[0] == "camp_hornet":
			m.h2.high = 34.0
	await snap("all")
	clear()


# ------------------------------------------------------------------------------------------------ THE WAR WITHOUT HIM, AND HIM IN IT

func army(shift := 0.0) -> void:
	for q in [["camp_logger", 300, -130], ["camp_logger", 340, -40], ["camp_logger", 300, 70], ["camp_logger", 400, -170], ["camp_logger", 360, 160], ["camp_hookman", 400, 0], ["camp_hookman", 340, 120], ["camp_hound", 260, 0], ["camp_hound", 260, 50], ["camp_vine", -260, -140], ["camp_vine", -330, -50], ["camp_vine", -260, 100], ["camp_vine", -330, 160], ["camp_felled", -400, 20], ["camp_hornet", -300, -170], ["camp_hornet", -300, 60], ["camp_hornet", -240, -90]]:
		one(q[0], q[1] - shift * signf(q[1]), q[2], Vector2(-signf(q[1]), 0))


func left(side: String) -> int:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and W.side_of(m) == side).size()


func _wars() -> void:
	var won := {"men": 0, "wood": 0, "none": 0}
	var secs := 0.0
	h.unhurt = true
	for k in 12:
		clear()
		h.world = spot(0, 370)
		army(60.0)
		var t := 0.0
		while t < 70.0 and left("men") > 0 and left("wood") > 0:
			h.world = spot(0, 370)
			W._wants.clear()
			await frame()
			t += 1.0 / 30.0
		var a := left("men")
		var b := left("wood")
		won["men" if b == 0 else "wood" if a == 0 else "none"] += 1
		secs += t
		print("WAR %d: %.0f s, men left %d, forest left %d" % [k, t, a, b])
	print("WARS DONE: loggers won %d, the forest %d, neither %d; %.0f s on average" % [won["men"], won["wood"], won["none"], secs / 12.0])


## (his life and the ward over it: a blow is felt by the ward first)
func whole() -> float:
	return h.life + h.barrier + h.shield


func _hands() -> void:
	var sets := {"logger x3": [["camp_logger", 3]], "hook man x2": [["camp_hookman", 2]], "hounds x2": [["camp_hound", 2]], "vine x3": [["camp_vine", 3]], "felled one": [["camp_felled", 1]], "the war": []}
	for hand in [true, false]:
		good = hand
		for s in sets:
			if M._arg("set") != "" and not s.contains(M._arg("set")):
				continue
			var fell := 0
			var lost := 0.0
			var most := 0.0
			var secs := 0.0
			var N := 4
			for k in N:
				clear()
				h.world = spot(0, 60)
				h.alive = true
				h.life = h.max_life
				h.unhurt = false
				if s == "the war":
					army(60.0)
				for q in sets[s]:
					for i in q[1]:
						one(q[0], 230 + 30 * i, -60 + 90 * i, Vector2(-1, 0))
				var t := 0.0
				var was: float = whole()
				while t < 60.0 and left("men") + left("wood") > 0:
					_hand(1.0 / 30.0)
					await frame()
					t += 1.0 / 30.0
					if M._arg("trace") == "1" and int(t * 30.0) % 10 == 0:
						for q in M._monsters.list:
							if is_instance_valid(q) and not q.dead:
								print("T %.1f %s d %.2f act %s %.2f state %s life %.0f him %.0f way %.2f stun %.1f" % [t, q.kind, q.world.distance_to(h.world), q.h2.act, q.h2.at, q.state, q.life, h.life, q.h2.way.angle_to(h.world - q.world), q.stun_t])
					if whole() < was - 0.5:
						lost += was - whole()
						most = maxf(most, was - whole())
					if h.life < h.max_life * 0.12:
						fell += 1
						h.life = h.max_life
						break
					was = whole()
				secs += t
			print("HAND %s, %s: down %d of %d, of his life lost, the ward's share too, %.0f%% a fight, the greatest blow %.0f%%, %.0f s" % ["good" if hand else "never dodges", s, fell, N, 100.0 * lost / N / h.max_life, 100.0 * most / h.max_life, secs / N])
	print("HANDS DONE")


# ------------------------------------------------------------------------------------------------ THE FILM

func say(name: String) -> void:
	print("SCENE %s at frame %d" % [name, Engine.get_process_frames()])


## Play till `done` says so (or `most` seconds), and a moment more.
func till(done: Callable, most: float, each := Callable(), after := 1.1) -> void:
	for i in int(most * 30.0):
		if done.call():
			break
		h.auto_dir = Vector2.ZERO
		if not (each.is_valid() and each.call(i / 30.0) == true):
			_hand(1.0 / 30.0)
		if h.life < h.max_life * 0.35:
			h.life = h.max_life
		await frame()
	# (and he is on his way again)
	var on: Vector2 = scr(h.face)
	await play(after, func(_t):
		h.auto_dir = on
		return true)


## He goes for it and round it, never still, without striking yet.
func _prowl(m, off := 2.0, straight := false) -> bool:
	var v: Vector2 = m.world - h.world
	var d := maxf(v.length(), 0.01)
	h.face = v / d
	h.auto_dir = scr((v / d * clampf((d - off) * 1.5, -1.0, 1.0) + v.orthogonal() / d * (0.0 if straight or d > off + 0.6 else 0.9)).normalized())
	return true


func _film() -> void:
	seed(7)
	var m = null
	var saw := {}
	h.world = spot(-60, 20)
	_shot = -1
	for i in 150:
		await frame()
	_shot = 0
	h.life = h.max_life
	say("war")
	h.world = spot(-20, 60)
	army(50.0)
	W.blows = {"hero": 0, "wood": 0, "men": 0}
	# (he goes in at once; the tree; he again)
	await till(func(): return false, 7.0, Callable(), 0.0)
	# (through the thick of them: the line that has most of them under it)
	var y := 0.0
	var k := -1
	var y0 := Iso.to_screen(h.world.x, h.world.y).y - Iso.to_screen(W.map.w * 0.5, W.map.h * 0.5).y
	for c in range(int(y0) - 100, int(y0) + 41, 20):
		var n_ := 0
		for q in M._monsters.list:
			if is_instance_valid(q) and not q.dead and absf(Iso.to_screen(q.world.x, q.world.y).y - Iso.to_screen(W.map.w * 0.5, W.map.h * 0.5).y - c) < 26.0:
				n_ += 0 if q.kind == "camp_felled" else (4 if q.h2.get("deaf") == true else 1)
		if n_ > k:
			k = n_
			y = c
	W.fell(spot(-480, y))
	say("tree")
	await till(func(): return false, 5.6, Callable(), 0.0)
	print("TREE took men %s, forest %s, him %s" % [W.tree.get("men", 0), W.tree.get("wood", 0), W.tree.get("him", false)])
	await till(func(): return left("men") + left("wood") == 0, 17.0)
	print("BLOWS in the war: on him %d, on loggers %d, on the forest %d; left: loggers %d, forest %d" % [W.blows["hero"], W.blows["men"], W.blows["wood"], left("men"), left("wood")])
	clear()
	say("logger")
	# (he steps aside from the first; the axe is fast; that is his moment)
	m = one("camp_logger", 200, -20, Vector2(-1, 0.2))
	await till(func(): return m.dead, 9.0, func(_t):
		if m.h2.act != "stuck" and m.life == m.max_life and m.h2.act != "free":
			_dodge -= 1.0 / 30.0
			return _aside() or _prowl(m, 1.5)
		return false)
	clear()
	say("hookman")
	h.world = spot(-140, 20)
	m = one("camp_hookman", 120, 0, Vector2(-1, 0))
	saw = {"n": 0, "was": ""}
	await till(func(): return m.dead, 11.0, func(_t):
		if m.h2.act != saw["was"]:
			saw["was"] = m.h2.act
			saw["n"] += 1 if m.h2.act != "" else 0
		return saw["n"] < 3 and not (saw["n"] == 2 and m.h2.act == "") and _prowl(m, 2.4, m.h2.act == "grab"))
	clear()
	say("hounds")
	h.world = spot(0, 20)
	var dog = one("camp_hound", 250, -60, Vector2(-1, 0))
	one("camp_hound", 280, 40, Vector2(-1, 0))
	await till(func(): return left("men") == 0, 9.0, func(t): return t < 3.4 and is_instance_valid(dog) and _prowl(dog, 1.2))
	clear()
	say("vine")
	h.world = spot(-190, 30)
	var v1 = one("camp_vine", 10, 20, Vector2(-1, 0), "sleep")
	var v2 = one("camp_vine", 200, -110, Vector2(-1, 0), "sleep")
	await till(func(): return v1.dead, 9.0, func(t):
		if v1.state == "sleep":
			h.auto_dir = Vector2(1, 0)
			h.face = (v1.world - h.world).normalized()
		return t < 4.2 and (v1.state == "sleep" or _prowl(v1, 1.7)), 1.6)
	v2.wake_up()
	await till(func(): return v2.dead, 7.0, func(_t):
		if v2.world.distance_to(h.world) < 2.4 and v2.burn_t <= 0.0:
			v2.set_alight(46.0, 6.0)
			h.sfx.play("fire", -4.0)
		return _prowl(v2, 2.0), 1.0)
	clear()
	say("hornets")
	h.world = spot(-40, 40)
	one("camp_hornet", 150, -40)
	one("camp_hornet", 190, 50)
	await till(func(): return left("wood") == 0, 5.0, Callable(), 0.6)
	clear()
	say("felled")
	h.world = spot(-190, 40)
	m = one("camp_felled", 120, 0, Vector2(-1, 0.1), "sleep")
	await play(0.9, func(_t): return _prowl(m, 2.6))
	m.wake_up()
	saw = {"roll": false, "stamp": 0, "was": ""}
	await till(func(): return m.dead, 14.0, func(_t):
		if m.h2.act != saw["was"]:
			saw["was"] = m.h2.act
			if m.h2.act == "roll":
				saw["roll"] = true
			if m.h2.act == "stamp":
				saw["stamp"] += 1
		if not saw["roll"] and m.h2.act == "":
			m.h2.cd = minf(m.h2.cd, 0.1)
		if saw["stamp"] >= 2 and m.h2.act == "" and m.life > 80.0:
			m.life = 80.0
		return false, 0.3)
	# (round the near side of it, so that what grows out of the cut is seen)
	await play(4.0, func(t):
		var to: Vector2 = m.world + Vector2(0.7071, 0.7071) * 2.2 + Vector2(-0.7071, 0.7071) * (2.4 - t) - h.world
		if to.length() > 0.25:
			h.auto_dir = scr(to)
			h.face = to.normalized()
		return true)
	clear()
	say("end")
