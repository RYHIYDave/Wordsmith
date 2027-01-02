## THE MAGE WHOLE, ONE FILM (`--only=firstfilm --of=mage --plan=three`, with --write-movie; tools/first/mage_film.sh makes it): first each of her moves alone, close to, on a calm floor, from several sides, two or
## three of them before her; then a crowd of twelve to fifteen and a large one, and she is always on her way. The picture is twice as near as in the game (whole dots), and who has fallen fades soon.
##   --wears=all: no film: with each of her six unique staves she walks, sweeps and stands, a picture of each (<shots>/wears_*.png).
##   --part=crowd: the second half alone.   --look=1 --every=<n>: no film: each n-th picture of it into <shots>.   FILM <second> <what> on the log.
extends "res://scripts/first/film_first.gd"

var room := Vector2.ZERO
var _round := 1.0


## (twice as near as in the game, asked each frame: hero.gd look_zoom_want)
func _still() -> void:
	super()
	if M._arg("wears") == "":
		h.look_zoom_want = 2.0


func _near(within := 99.0, but = null):
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o != but and o.world.distance_to(h.world) < within and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	return m


func _up() -> int:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size()


## `n` of them round her, `near` to `far` tiles off, `life` in blows, over `arc` of a turn about the way `way`.
func _crowd(kinds: Array, n: int, near: float, far: float, life: float, pace: float, way: Vector2, arc: float) -> void:
	for i in n:
		var a := way.rotated(arc * TAU * ((i + 0.5) / n - 0.5) + randf_range(-0.1, 0.1))
		_comes(kinds[i % kinds.size()], h.world + a * lerpf(near, far, fposmod(i * 0.618, 1.0)), life, pace * randf_range(0.85, 1.15))


## She fights: always going, round the nearest at `off` tiles of it, striking. `stand`: she plants herself.
func _fights(off: float, stand := false) -> void:
	var m = _near()
	if m == null:
		h.auto_dir = _on_screen((room - h.world).normalized()) if h.world.distance_to(room) > 0.6 else Vector2.ZERO
		return
	var to: Vector2 = m.world - h.world
	var far := to.length()
	h.touch_aim = {0: m.world, 1: m.world}
	if stand:
		h.auto_dir = Vector2.ZERO
	else:
		var go := to.normalized().orthogonal() * _round + to.normalized() * clampf((far - off) * 0.9, -1.0, 1.0)
		var at: Vector2 = h.world + go.normalized() * 0.9
		if not M.map.open_at(floori(at.x), floori(at.y)) or h.world.distance_to(room) > 2.6 and go.dot(room - h.world) < 0.0:
			_round = -_round
			go = (room - h.world).normalized()
		h.auto_dir = _on_screen(go.normalized())
	if far < 6.0:
		h.auto_attack = true


func _hold_is(id: String) -> void:
	if id == "nova" and not h.talents.has("nova"):
		h.talents.append("nova")
	h.picks["@hold"] = id
	h.swap()
	h.kit.charges[1] = 1
	h.kit.cd[1] = 0.0


func _tap_is(id: String) -> void:
	if id != "wave" and not h.talents.has(id):
		h.talents.append(id)
	h.picks["@tap"] = id
	h.swap()


func _casts_hold(at: Vector2) -> void:
	h.kit.charges[1] = 1
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h.touch_aim = {0: at, 1: at}
	h.auto_whirl = true


func _mid() -> Vector2:
	var c := Vector2.ZERO
	var n := 0
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			c += m.world
			n += 1
	return c / n if n > 0 else h.world + side * 3.0


func _staves() -> void:
	for u in h.Skins.OF_UNIQUE["mage"]:
		M.loot.gear["mainhand"] = M.loot.unique_piece(u)
		h.dress(M.loot.gear["mainhand"])
		await _play(0.5)
		print("FILM 0 wears %s: %s, %s" % [u, h.skin, h.first.skin if h.first != null else "-"])
		for k in 3:
			h.touch_aim = {0: h.world + side * 4.0}
			h.auto_dir = _on_screen(side.rotated(1.2)) if k == 2 else Vector2.ZERO
			h.auto_attack = k == 1
			await _play(0.3 if k == 1 else 0.4)
			h.auto_attack = false
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/wears_%s_%d.png" % [dir, u, k])
		h.auto_dir = Vector2.ZERO
		await _play(0.8)
		print("FILM 0 held %.1f MB" % (h.first.file.held() if h.first != null else 0.0))
	M.get_tree().quit()


## `--part=places`: in the bag, on her card, standing and running in town (first/whole.gd has the Warrior's): <shots>/place_<where>.png
func _places() -> void:
	await M._wait(0.3)
	if M.get_tree().process_frame.is_connected(_still):
		M.get_tree().process_frame.disconnect(_still)
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = true
	M._inv.toggle()
	M._inv.open_on(0)
	M._inv._page = "gear"
	await M._wait(0.5)
	await _shot("place_bag")
	M._inv.toggle()
	await M._wait(0.1)
	M.cards_up("floor1")
	M._cards.get_child(0).pointer = Vector2(2, 2)
	await M._wait(0.6)
	await _shot("place_card")
	M._cards.queue_free()
	M._cards = null
	M.get_tree().paused = false
	M.go_to("town", "start")
	await M._wait(1.6)
	if M.talk_up():
		M.talk.hide()
	M.get_tree().paused = false
	h = M.hero
	await _play(0.3)
	await _shot("place_town")
	await _play(0.7, func(_t: float) -> void: h.auto_dir = Vector2(1.0, 0.25).normalized())
	await _shot("place_townrun")
	M.get_tree().quit()


## The way on the floor that goes so on the screen.
func _w(x: float, y: float) -> Vector2:
	return Vector2(x / 64.0 + y / 32.0, y / 32.0 - x / 64.0).normalized()


var _pace := {}
var _off_her := 2.3


## (the fallen leave the floor soon, so that she is seen)
func _clear() -> void:
	for m in foes_:
		if is_instance_valid(m) and m.dead and m._dead_for > 0.9 and m._dead_for < 20.0:
			m._dead_for = m.BODY_LIES - m.BODY_FADES + 0.5
		elif is_instance_valid(m) and not m.dead:
			# (and who lives keeps a step off her, the large one two)
			if not _pace.has(m):
				_pace[m] = m.speed
			m.speed = 0.0 if m.world.distance_to(h.world) < (2.7 if float(m.def.get("radius", 0.3)) > 0.5 else _off_her) else float(_pace[m])


## Two or three before her, the way `way`, `off` tiles away; they stand there, or come slowly.
func _few(kinds: Array, way: Vector2, off: float, n: int, life: float, pace := 0.5) -> void:
	for i in n:
		_comes(kinds[i % kinds.size()], h.world + way * (off + 0.35 * (i % 2)) + way.orthogonal() * (i - (n - 1) / 2.0) * 1.05, life, pace)


## (the next thing that strikes them fells them: each move clears its own)
func _weak() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			m.life = 1.0


func _go(secs: float, way := Vector2.ZERO) -> void:
	h.auto_attack = false
	h.touch_aim = {}
	await _play(secs, func(_t: float) -> void:
		_clear()
		h.auto_dir = _on_screen(way) if way != Vector2.ZERO else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO


## She stands and casts what is in the Wave's place at `way`, `secs` long.
func _casts(secs: float, way: Vector2) -> void:
	h._turn(way)
	await _play(secs, func(_t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: h.world + way * 3.0}
		h.auto_attack = true)
	h.auto_attack = false


func _holds(secs: float, way: Vector2, far: float) -> void:
	h._turn(way)
	var at: Vector2 = h.world + way * far
	await _play(secs, func(t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		if t < 0.15:
			_casts_hold(at))


func _beams(secs: float, way: Vector2, moves: Callable) -> void:
	h.mana = h.max_mana
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}
	await _play_till(1.0, func(_t: float) -> bool:
		_clear()
		return h.kit.attack.is_empty() and h.kit.windup.is_empty())
	h._turn(way)
	h.kit.cd[2] = 0.0
	h.kit.charges[2] = 1
	h.aim_hold.start(way, "test")
	await _play(secs, func(t: float) -> void:
		_clear()
		h.mana = h.max_mana
		if h.big.held():
			moves.call(t))
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	var right := _w(1, 0.0)
	var front := _w(1, 0.5)
	var toward := _w(0, 1)
	var left := _w(-1, 0.25)
	# (`--kinds=` of another floor than this one: what they are is read from the Ossuary's list)
	var others: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor4/monsters.json"))["defs"]
	for k in small + [large]:
		if not M._monsters._defs.has(k) and others.has(k):
			M._monsters._defs[k] = others[k]
			if M._monsters.file_plain is Dictionary:
				M._monsters.file_plain[k] = true
	h.look_zoom = 2.0
	h._cam.zoom = Vector2(2, 2)
	_hold_is("orb")
	h.world = M._free_near(room - right * 1.6)
	h._place()
	h._turn(right)
	if M._arg("part") == "tells":
		black.visible = false
		await _tells(front)
		return
	if M._arg("part") == "places":
		black.visible = false
		await _places()
		return
	if M._arg("part") == "finisher":
		await _finisher(front)
		return
	if M._arg("part") == "words":
		black.visible = false
		await _words(front)
		return
	if M._arg("wears") == "all":
		black.visible = false
		await _staves()
		return
	await M._wait(0.15)
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	if M._arg("part") != "crowd":
		_few(small, front, 5.5, 3, 2.9, 0.35)
		black.visible = false
		said.call("mage")
		await _go(0.6, right)
		said.call("sweeps")
		await _casts(1.65, front)
		_weak()
		await _casts(1.1, front)
		await _go(0.55, _w(-1, -0.4))
		said.call("orb")
		_few(small, left, 4.2, 3, 2.0, 0.6)
		await _go(0.25, left)
		await _holds(1.25, left, 2.9)
		_weak()
		await _go(0.45)
		said.call("roll")
		h.auto_roll = h.world + right * 2.0
		await _play(0.75, func(_t: float) -> void: _clear())
		said.call("nova")
		_hold_is("nova")
		for a in 5:
			_comes(small[a % small.size()], h.world + toward.rotated(TAU * (a + 0.5) / 5.0) * 1.9, 1.6, 0.5)
		await _go(0.3)
		await _holds(1.75, toward, 1.0)
		said.call("ball")
		_few(small, right, 4.4, 1, 0.5, 0.4)
		_tap_is("ball")
		await _go(0.3, right)
		await _casts(0.8, right)
		said.call("spear")
		_few(small, left, 4.4, 1, 0.5, 0.4)
		_tap_is("spear")
		await _go(0.45, left)
		await _casts(0.8, left)
		_tap_is("wave")
		said.call("beam")
		_few(small, right, 4.3, 3, 3.0, 0.5)
		await _go(0.3, right)
		await _beams(2.3, right, func(t: float) -> void:
			h.aim_hold.aim(right.rotated(0.28 * sin(t * 2.4)))
			h.auto_dir = Vector2.ZERO if t < 0.9 else _on_screen(_w(-1, 0.7)))
		await _go(0.5)
		await _go(0.9, _w(1, -0.15))
	# --- THE CROWD, always on her way over the floor
	black.visible = false
	if M._arg("part") == "crowd":
		said.call("mage")
	said.call("crowd")
	_off_her = 1.3
	_hold_is("orb")
	_crowd(small, 13, 3.6, 5.6, 1.1, 1.5, front, 0.4)
	var drawn := func(_t: float) -> void:
		_clear()
		_fights(2.7)
	await _play(2.3, drawn)
	said.call("orb in it")
	var at: Vector2 = h.world + (_mid() - h.world).limit_length(2.8)
	await _play(0.6, func(t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		if t < 0.15:
			_casts_hold(at))
	await _play(1.5, drawn)
	said.call("nova in it")
	_hold_is("nova")
	_crowd(small, 12, 2.6, 4.0, 1.7, 2.2, front, 1.0)
	await _play(0.8, func(_t: float) -> void:
		_clear()
		_fights(1.6, true))
	await _holds(1.3, toward, 1.0)
	said.call("large")
	var big_ = _comes(large, h.world + right * 6.4, 40.0, 0.8)
	_crowd(small, 9, 3.4, 5.0, 1.4, 1.5, front, 0.3)
	await _play(2.0, drawn)
	said.call("beam in it")
	var way: Vector2 = (_mid() - h.world).normalized()
	await _beams(2.6, way, func(t: float) -> void:
		var to: Vector2 = (big_.world - h.world).normalized() if is_instance_valid(big_) and not big_.dead else way
		h.aim_hold.aim(to.rotated(0.45 * sin(t * 2.8) * clampf(1.7 - t * 0.5, 0.0, 1.0)))
		h.auto_dir = Vector2.ZERO if t < 0.5 else _on_screen((room - h.world).normalized() if h.world.distance_to(room) > 1.2 else to.orthogonal()))
	await _go(0.45)
	said.call("end of it")
	if is_instance_valid(big_) and not big_.dead:
		big_.life = h.avg_hit(0, 1.0) * 2.6
	h.kit._sweep_till = -1.0
	await _casts(2.75, (big_.world - h.world).normalized() if is_instance_valid(big_) else front)
	await _go(0.9)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


## (`--part=words`: no film: each of these words before her Wave, Orb, Nova and Beam, a picture or two of each: <shots>/word_<word>_<move>_<n>.png; and the four beams of Prism, her tree's)
func _words(front: Vector2) -> void:
	h.loadout.set_level(20, true)
	h.world = M._free_near(room)
	h._place()
	for w in Array((M._arg("lay") if M._arg("lay") != "" else "frost,lightning,poison,power,fire+frost,prism").split(",")):
		for i in 3:
			for j in h.loadout.slots(i, "front").size():
				h.loadout.take(i, "front", j)
			for q in w.split("+"):
				if q != "prism":
					h.loadout.put(i, "front", q)
		if w == "prism":
			h.talents.append("bigprism")
		h.arm()
		for what: String in ["wave", "orb", "nova", "beam"]:
			if w == "prism" and what != "beam":
				continue
			for m in foes_:
				if is_instance_valid(m):
					m.queue_free()
			foes_ = []
			_few(["skeleton"], front, 2.6, 5, 9.0, 0.3)
			await _go(0.5)
			h._turn(front)
			if what in ["orb", "nova"]:
				_hold_is(what)
			if what == "beam":
				h.kit.cd[2] = 0.0
				h.kit.charges[2] = 1
				h.mana = h.max_mana
				h.aim_hold.start(front, "test")
			var till: float = {"wave": 0.33, "orb": 0.95, "nova": 0.5, "beam": 1.2}[what]
			await _play(till, func(t: float) -> void:
				_clear()
				if what == "wave":
					h.touch_aim = {0: h.world + front * 3.0}
					h.auto_attack = true
				elif what == "beam":
					h.mana = h.max_mana
					h.aim_hold.aim(front)
				elif t < 0.15:
					_casts_hold(h.world + front * 2.4))
			h.auto_attack = false
			await _shot("word_%s_%s" % [w.replace("+", "_"), what])
			if what == "beam":
				h.aim_hold.let_go()
			await _go(0.7)
	M.get_tree().quit()


## (`--part=finisher`: no film: twelve Waves with the word before them, four then a pause, four then a pause: on which sweep each is, and whether its hits land again: on the log)
func _finisher(front: Vector2) -> void:
	h.cw.forced = {"brawler": true}
	h.loadout.set_level(20, true)
	print("FILM put '%s' %s" % [h.loadout.put(0, "front", "finisher"), h.loadout.r(0).get("finisher")])
	h.arm()
	_few(["skeleton"], front, 2.6, 3, 900.0, 0.0)
	var was := -1
	var told := {"n": 0}
	for part in 3:
		for k in 130:
			h.touch_aim = {0: h.world + front * 3.0}
			h.auto_attack = told["n"] < 4 * (part + 1)
			await M.get_tree().process_frame
			var n := int(h.cw.fin_n.get(0, 0))
			if n != was and n > 0:
				was = n
				told["n"] += 1
				print("FILM use %d: sweep %d, lands again %s" % [n, int(h.kit.sweep) + 1, h.cw.fin_live.get(0)])
		h.auto_attack = false
		await _go(1.5)
	M.get_tree().quit()


## (`--part=tells`: no film: which picture of which list is shown in each thirtieth of a second, on the log: her casts one after another, standing and going, and how she comes to rest)
func _tells(front: Vector2) -> void:
	for how in (Array(M._arg("lay").split(",")) if M._arg("lay") != "" else ["wave", "wave going", "wave once", "wave going on", "orb going", "mixed going", "ball", "spear", "orb", "nova", "roll"]):
		var id: String = how.get_slice(" ", 0)
		_tap_is(id if id in ["ball", "spear"] else "wave")
		_hold_is(id if id in ["orb", "nova"] else "orb")
		await _go(0.8)
		var out := PackedStringArray()
		var was := ""
		for k in 150:
			h.touch_aim = {0: h.world + front * 3.0, 1: h.world + front * 3.0}
			h.auto_attack = id in ["wave", "ball", "spear"] and k < (88 if how != "wave once" else 3)
			if id in ["orb", "nova"] and k < 4:
				_casts_hold(h.world + front * 2.5)
			# (a Wave, the Orb, a Wave, the Nova, hard on each other)
			if id == "mixed":
				h.auto_attack = k < 15 or k > 40 and k < 60
				if k in [26, 80]:
					_hold_is("orb" if k == 26 else "nova")
					_casts_hold(h.world + front * 2.5)
			if id == "roll" and k == 1:
				h.auto_roll = h.world + front * 2.0
			h.auto_dir = _on_screen(front.rotated(0.5)) if how.contains("going") and k < (120 if how != "wave going on" else 150) else Vector2.ZERO
			await M.get_tree().process_frame
			var n: String = str(h.first.now.get("name", "(today's list %d, %s)" % [h._list, h.first.name_of(h.art, h._list)])) if h.first != null else "-"
			out.append(("%s:" % n if n != was else "") + str(h.first.now.get("i", -1)) + ("~%d/%d" % [h.kit._way_of(), h._list] if how.contains("going") else ""))
			was = n
			if id == "roll" and k in [17, 19, 24, 32, 39]:
				await _shot("roll_%d" % k)
		print("FILM 0 tells %s %s" % [how, " ".join(out)])
		print("FILM 0 held %.1f MB" % h.first.file.held())
		await _go(0.5)
	M.get_tree().quit()
