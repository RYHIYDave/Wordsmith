## THE TROLLS AND THE CULT'S TWO ANEW IN THE GAME (--only=smalltrolls; small_trolls.gd), by `--part=`, `--who=brute,guard,chief,firepot,chanter` (all five if not given):
##   stand  five of each round the hero on its own floor, a still as the phone shows it, the switch off and on
##   asleep fifteen of each not yet woken, a still
##   crowd  fifteen of each on its own floor, a still
##   rules  the switch: a fight of each, line for line the same with it off and on; its lists as long as the old; asleep, woken, struck, thrown,
##          dying: what is shown; how much of them is held
##   marks  what they leave: the paving given way on four floors (at its height, and lying), the ward, the pot coming down and burning; stills
##   burn   one of each burning, poisoned, chilled: a still
##   film   (with --write-movie) each asleep, waking, coming, striking, thrown and dying, in packs, on its own floor
extends RefCounted

const SmallTrolls := preload("res://scripts/small_trolls.gd")
const AT := {"brute": "floor3", "guard": "floor2", "chief": "floor4", "firepot": "floor7", "chanter": "floor6"}
var M
var h
var n := 0
var bad := 0
var _on := ""


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## The widest open floor: he stands at its middle.
func _open() -> Vector2:
	var best := Vector2.ZERO
	var most := -1
	for ty in range(8, M.map.h - 8, 3):
		for tx in range(8, M.map.w - 8, 3):
			if not M.map.walkable(tx, ty):
				continue
			var got := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4):
						got += 1
			got = got * 100 + absi(hash(tx * 31 + ty * 977 + int(_arg("spot", "0")))) % 100
			if got > most:
				most = got
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()


## (the red troll is a brute's kind, a champion, figure "guardian"; the Bannerman kind and figure "chieftain")
func _call(kind: String, at: Vector2, _i: int, face: Vector2):
	var G = M._monsters
	var k: String = {"guard": "brute", "chief": "chieftain"}.get(kind, kind)
	# (floors 3 and 4 lay one Bannerman in some of their layings only: his kind's own numbers, from one that has him)
	if not G._defs.has(k):
		G._defs[k] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor3v4/monsters.json"))["defs"][k]
	var d: Dictionary = G.fresh_plain(k)
	if d.is_empty():
		print("NO PLAIN ", k)
		return null
	d["figure"] = {"guard": "guardian", "chief": "chieftain"}.get(kind, k)
	d["champion"] = kind == "guard"
	d["a1"] = null
	return G.call_up_as(d, at, 900, face.normalized())


func _to(kind: String) -> Vector2:
	if _on != AT[kind]:
		_on = AT[kind]
		await M.go_to(_on, "down")
	await M._wait(0.6)
	M.sight.see_all()
	var c := _open()
	if M._monsters._plain.is_empty() and M._monsters._any.is_empty():
		print("NOTHING LAID ON ", _on)
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	h.life = h.max_life
	await M._wait(0.3)
	return c


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var who: PackedStringArray = _arg("who", "brute,guard,chief,firepot,chanter").split(",")
	if _arg("part") == "film":
		await _film(who)
	elif _arg("part") == "marks":
		await _marks(dir)
	else:
		for k in who:
			match _arg("part", "rules"):
				"stand":
					await _still(k, dir, 5, "stand")
				"crowd":
					await _still(k, dir, 15, "crowd")
				"asleep":
					await _still(k, dir, 15, "asleep")
				"burn":
					await _burn(k, dir)
				_:
					await _rules(k)
	print("SMALLTROLLS %s: %d checks, %d wrong" % [_arg("who", "all"), n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE STILLS
const LISTS := ["idle", "walk", "attack", "idle", "walk", "attack", "walk"]


func _still(kind: String, dir: String, many: int, name: String) -> void:
	seed(4242)
	for on in ([false] if _arg("off") == "1" else ([false, true] if name == "stand" else [true])):
		SmallTrolls.SMALL_TROLLS_ANEW = on
		var c := await _to(kind)
		var all := []
		for i in many:
			var a := i * 2.39996 + 0.5
			var r := 2.3 + 0.35 * (i % 2) if many < 8 else 1.9 + 1.0 * sqrt(float(i) * 1.15)
			var at := c + Vector2.from_angle(a) * r
			if not M.map.fits(at.x, at.y, 0.3):
				at = M._free_near(at)
			var m = _call(kind, at, i, c - at)
			if m != null:
				all.append([m, at])
		for i in 60:
			for a in all:
				a[0]._cd = 9.0
			await M.get_tree().process_frame
		M._monsters.set_process(false)
		h.world = c
		for i in all.size():
			var m = all[i][0]
			m.world = all[i][1]
			m.face = (c - m.world).normalized()
			if name == "crowd" and i % 4 == 3:
				m.face = m.face.rotated(1.2 * (1 if i % 8 < 4 else -1))
			var l: String = LISTS[i % 7]
			m.state = "chase" if name != "asleep" else "sleep"
			if name == "asleep":
				l = "idle"
				m.face = Vector2.from_angle(i * 1.9)
			m._set_list(l, true)
			var f: int = [2, 5, 12, 9, 13, 20, 16][i % 7]
			if l == "attack":
				f = {"brute": [18, 55], "guard": [25, 16], "chief": [31, 20], "firepot": [22, 30], "chanter": [29, 24]}[kind][i % 2]
			m._anim_t = float(f % m.art.count(0, l)) / m.art.fps(l) + 0.001
			m._place()
			m._show()
			m.queue_redraw()
		await M._wait(0.2)
		await _shot("%s/%s_%s_%s.png" % [dir, name, kind, "new" if on else "today"])
		M._monsters.set_process(true)
		print("STILL %s %s: %d" % [name, kind, all.size()])


func _marks(dir: String) -> void:
	SmallTrolls.SMALL_TROLLS_ANEW = true
	for f in _arg("floors", "floor1,floor2,floor3,floor4,floor5,floor6,floor7,floor8,floor9,floor10").split(","):
		if f == "ward":
			continue
		_on = f
		await M.go_to(f, "down")
		await M._wait(0.6)
		M.sight.see_all()
		var c := _open()
		_empty()
		h.world = c
		await M._wait(0.4)
		await _shot("%s/marks_%s_0.png" % [dir, f])
		var P = M._monsters.perils
		SmallTrolls.slam(P, c + Vector2(1.7, 0.0))
		for i in 4:
			await M.get_tree().process_frame
		await _shot("%s/marks_%s_a.png" % [dir, f])
		for i in 17:
			await M.get_tree().process_frame
		await _shot("%s/marks_%s_b.png" % [dir, f])
	if _arg("floors") != "" and not "ward" in _arg("floors"):
		return
	var c := await _to("firepot")
	var all := [_call("chanter", c + Vector2(0.4, -2.4), 0, Vector2(0, 1))]
	for i in 3:
		all.append(_call("firepot", c + [Vector2(-2.0, -0.6), Vector2(2.4, -1.0), Vector2(1.6, 1.6)][i], i, Vector2(-1, 0)))
	for i in 40:
		for m in all:
			m._cd = 9.0
		await M.get_tree().process_frame
	for i in 3:
		for j in 9:
			for m in all:
				m._cd = 9.0
			await M.get_tree().process_frame
		await _shot("%s/marks_ward_%d.png" % [dir, i])
	print("MARKS taken")


func _burn(kind: String, dir: String) -> void:
	SmallTrolls.SMALL_TROLLS_ANEW = true
	var c := await _to(kind)
	var all := []
	for i in 3:
		all.append(_call(kind, c + [Vector2(-1.9, 0.6), Vector2(0.4, -2.0), Vector2(1.9, 0.9)][i], i, Vector2(1, 0)))
	for i in 50:
		for k in 3:
			var m = all[k]
			m.max_life = 1e5
			m.life = 1e5
			m._cd = 9.0
			if i > 20:
				if k == 0:
					m.burn_t = 3.0
					m.burn_dps = 1.0
				elif k == 1:
					m.poison_t = 3.0
					m.poison_dps = 1.0
				else:
					m.chill_t = 3.0
					m.chill = 0.5
		await M.get_tree().process_frame
	await _shot("%s/burn_%s.png" % [dir, kind])


# ---------------------------------------------------------------------------------------------------------------- THE RULES
## What the rules do with one of `kind` in six seconds of it at him, a line a frame, the switch as it is.
func _fought(kind: String) -> Array:
	_on = "town"
	await M.go_to("town", "down")
	await M._wait(0.2)
	# (the floor laid the same both times: which of its layings comes is thrown for)
	M.visit_next = 4242
	preload("res://scripts/new_floor.gd").last = {}
	seed(4242)
	var c := await _to(kind)
	for i in 20:
		await M.get_tree().process_frame
	seed(77)
	var way := Vector2(1, 0)
	var m = _call(kind, c + way * float({"firepot": 6.0, "chanter": 6.0}.get(kind, 3.0)), 0, -way)
	m.max_life = 100000.0
	m.life = 100000.0
	m._cd = 0.5
	m._anim_t = 0.0
	m.own_seed = 0.4
	var out := []
	var none := 0
	var lists := {}
	# (the red troll long enough for his slam)
	var long := 330 if kind == "guard" else 200
	# (the dice thrown anew right before the monsters' step: the old burst's sparks draw from the same dice, the paving draws none)
	var dice := _Dice.new()
	M.add_child(dice)
	var was: int = M._monsters.process_priority
	M._monsters.process_priority = 50
	# (a blow's hold is counted on the real clock, so on a busy machine it lasts another number of frames: none in either fight)
	var held: bool = M._monsters.fx.holds
	M._monsters.fx.holds = false
	for i in long:
		seed(1000 + i)
		dice.n = 1000 + i
		if i % 41 == 12 and i < long - 30:
			m.damage(5.0)
		if i == long - 28:
			m.stagger_from(h.world)
		await M.get_tree().process_frame
		out.append("%s %d %s %.4f %.4f %.4f %.3f" % [m.state, m._move, m._list, m._anim_t, m.world.x, m.world.y, m.life])
		for q in M._monsters.perils.list:
			if q["kind"] == "ring":
				lists["the paving" if q.has("slab") else "the old ring"] = true
		none += 1 if m._sprite.texture == null and m._sprite.visible else 0
		if not m.trolls.is_empty():
			lists[SmallTrolls.shown(m, m.h2.shown(m) if m.h2 != null and m.h2.has_method("shown") else {}).get("list", m._list)] = true
	dice.queue_free()
	M._monsters.fx.holds = held
	M._monsters.process_priority = was
	m.life = 1.0
	m.hurt(50.0)
	for i in 60:
		await M.get_tree().process_frame
	out.append("%s %s" % [m.dead, m._list])
	if not m.trolls.is_empty():
		lists["down: " + str(SmallTrolls.shown(m, {}).get("list"))] = true
	return [out, none, lists, m.art, m]


func _rules(kind: String) -> void:
	SmallTrolls.SMALL_TROLLS_ANEW = false
	var a := await _fought(kind)
	var old = a[3]
	var plain: bool = a[4].trolls.is_empty() and preload("res://scripts/ink.gd").base(a[4]._sprite.material) == null
	SmallTrolls.SMALL_TROLLS_ANEW = true
	var b := await _fought(kind)
	var new = b[3]
	var off := -1
	for i in a[0].size():
		if a[0][i] != b[0][i]:
			off = i
			break
	_line(plain, "%s: with the switch off its old picture, nothing of the new about it" % kind)
	_line(off < 0, "%s: %d frames of a fight, its state, move, list, clock, place and life the same with the switch off and on%s" % [kind, a[0].size(), "" if off < 0 else ": at %d %s / %s" % [off, a[0][off], b[0][off]]])
	_line(new.has_meta("trolls") and new.name == old.name, "%s: drawn as %s, under the name it always had (%s)" % [kind, new.get_meta("trolls", "?"), new.name])
	_line(int(b[1]) <= 12, "%s: its pictures there from the first (%d frames without, as they come in)" % [kind, b[1]])
	_line((b[2].has("attack") or b[2].has("swing")) and (b[2].has("reel") or b[2].has("held")), "%s: shown %s" % [kind, b[2].keys()])
	if kind in ["brute", "guard", "chief"]:
		_line(b[2].has("the paving") and not b[2].has("the old ring") and not a[2].has("the paving"), "%s: where his club lands the ground gives, and nothing of the old ring; with the switch off none of it" % kind)
	var same := true
	for l in ["idle", "walk", "attack", "die", "reel", "swing", "chargeWind", "charge", "chargeStop"]:
		if old.has(l) and (not new.has(l) or absf(old.length(l) - new.length(l)) > 0.002):
			same = false
			print("    ", l, " ", old.length(l), " ", new.length(l) if new.has(l) else -1.0)
	_line(same and new.sides == (4 if kind in ["firepot", "chanter"] else 8), "%s: every list the old has, as long as the old, from its own true sides" % kind)
	# (asleep, and woken)
	var c: Vector2 = h.world
	_empty()
	var m = _call(kind, c + Vector2(3.0, 0.0), 0, Vector2(-1, 0))
	m.state = "sleep"
	for i in 12:
		await M.get_tree().process_frame
		m.state = "sleep"
	var asleep: String = SmallTrolls._alive(m, m.trolls, 0.2).get("list", "idle")
	m.state = "chase"
	m._set_list("walk")
	var woken: String = SmallTrolls._alive(m, m.trolls, 0.2).get("list", "walk")
	_line(asleep == "doze" and (woken == "wake" or not new.has("wake")), "%s: not yet woken %s, then %s" % [kind, asleep, woken])
	var held := 0.0
	for s in new.sheets:
		if s != null:
			held += s.get_width() * s.get_height() / 1048576.0
	_line(held > 0.1 and held < 3.0, "%s: %.2f MB of it held" % [kind, held])


# ---------------------------------------------------------------------------------------------------------------- THE FILM
func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


func _fight() -> void:
	var best = null
	var bd := 1e9
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
			bd = m.world.distance_to(h.world)
			best = m
	_go(Vector2.ZERO)
	h.auto_attack = false
	if best == null:
		return
	var to: Vector2 = best.world - h.world
	if bd > 1.6:
		_go(M.Iso.to_screen(to.x, to.y).normalized())
	if bd <= 2.0:
		h._turn(to.normalized())
		h.auto_attack = true


var _dir := ""


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [_dir, Engine.get_frames_drawn()], 0.94)


## [how many, asleep so long, they come till, he fights till, how far off the first of them is, and the rest]
const ACTS := {"brute": [6, 1.2, 5.0, 11.5, 3.0, 5.2], "chief": [3, 1.0, 4.6, 9.0, 3.0, 5.0], "guard": [2, 1.0, 5.6, 11.0, 3.2, 5.4], "firepot": [7, 1.0, 5.4, 10.4, 4.8, 5.6], "chanter": [7, 1.0, 5.4, 10.4, 4.6, 5.4]}


func _sweep() -> void:
	if M.loot._body != null:
		M.loot._body["searched"] = true
	for d in M.loot._drops:
		if d.get("node") != null and is_instance_valid(d["node"]):
			d["node"].queue_free()
	M.loot._drops.clear()


## (asleep where it was laid, whatever its rules made of it this frame, and drawn so)
func _sleeps(m, at: Vector2, t: float) -> void:
	m.world = at
	m.state = "sleep"
	m._set_list("idle")
	m._anim_t = t
	m.trolls["slept"] = true
	m.trolls["woke"] = -1.0
	m._place()
	m._show()


func _film(who: PackedStringArray) -> void:
	SmallTrolls.SMALL_TROLLS_ANEW = true
	_dir = "%s/film_%s" % [_arg("shots", "/tmp"), _arg("who", "all").replace(",", "_")]
	DirAccess.make_dir_recursive_absolute(_dir)
	for k in who:
		var A: Array = ACTS[k]
		var c := await _to(k)
		h.max_life = 9000.0
		h.life = h.max_life
		var all := []
		for i in int(A[0]):
			# (in an arc before him: the first of them alone and near, the rest behind it)
			var at := c + Vector2.from_angle(-0.35 if i == 0 else -0.8 - PI * 0.5 * 0.9 + (float(i) - 0.5) / float(A[0]) * 4.4) * (float(A[4]) if i == 0 else float(A[5]) + 1.1 * (i % 2))
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			# (one Chanter among the throwers: his ward under them)
			var m = _call("chanter" if k == "firepot" and i == 3 else k, at, i, c - at if i % 3 else Vector2.from_angle(i * 1.7))
			m.set_meta("at", at)
			m.xp = 0
			m.max_life = (60.0 if i % 3 else 90.0) * float({"guard": 3.6, "chief": 1.8}.get(k, 1.0))
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.state = "sleep"
			all.append(m)
		# (their pictures come in, and what the floor says as it is entered goes by)
		for i in 240:
			_sweep()
			for m in all:
				_sleeps(m, m.get_meta("at"), i / 30.0)
			await M.get_tree().process_frame
		var from := Engine.get_frames_drawn()
		RenderingServer.frame_post_draw.connect(_keep)
		var t := 0.0
		var threw := false
		while t < float(A[3]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			# (nothing lies about for him, and no word of the guide's stands over it)
			_sweep()
			if not all.any(func(o): return is_instance_valid(o) and not o.dead):
				break
			for i in all.size():
				var m = all[i]
				if not is_instance_valid(m) or m.dead:
					continue
				if t < float(A[1]) + (0.0 if i == 0 else 1.1 + 0.16 * i):
					_sleeps(m, m.get_meta("at"), 2.5 + t + 0.37 * i)
				elif m.state == "sleep":
					m.state = "chase"
			if t > float(A[2]):
				_fight()
			else:
				# (he does not stand and wait: a step aside, a step back, out of the first one's blow)
				var step := Vector2.ZERO
				if fmod(t, 1.7) < 0.55 and t > 1.0:
					step = [Vector2(-1, 0.4), Vector2(-0.3, -1), Vector2(1, 0.6)][int(t / 1.7) % 3]
				_go(step)
			# (one great blow of his, that throws three of them and is the end of two)
			if not threw and t > float(A[2]) + 1.0:
				threw = true
				var near := all.filter(func(o): return is_instance_valid(o) and not o.dead)
				near.sort_custom(func(p, q): return p.world.distance_to(h.world) < q.world.distance_to(h.world))
				for i in mini(3, near.size()):
					var m = near[i]
					m.throw_from(h.world, 2.4)
					if i < 2:
						m.life = 1.0
						m.hurt(20.0)
		_go(Vector2.ZERO)
		h.auto_attack = false
		for m in all:
			if is_instance_valid(m) and not m.dead:
				m.life = 1.0
				m.hurt(12.0)
				await M._wait(0.1)
				_sweep()
		for i in 36:
			await M.get_tree().process_frame
			_sweep()
		RenderingServer.frame_post_draw.disconnect(_keep)
		print("CUT %s %d %d" % [k, from, Engine.get_frames_drawn()])


class _Dice extends Node:
	var n := 0

	func _init() -> void:
		process_priority = 49

	func _process(_dt: float) -> void:
		seed(n)
