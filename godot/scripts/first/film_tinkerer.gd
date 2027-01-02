## THE TINKERER WHOLE (`--only=firstfilm --of=tinkerer --heroesfirst=tinkerer`). `--plan=three`, with --write-movie (tools/first/tinkerer_film.sh): first each of her moves alone, close to, on a calm pale floor, a breath between
## them and from several sides; then a crowd, and a large one, and she goes on over the floor. FILM <second> <what> on the log.
##   `--act=check`: no film: what each move does is told: TRIED <move>: the lists she was shown in, and what came of it; the greatest jump of her foot point; a picture of every `--every=<n>`th frame.
extends "res://scripts/first/film_assassin.gd"

var _lists_seen := {}


## One fling at `at`; `goes`: she runs on that way.
func _fling(at: Vector2, secs: float, goes := Vector2.ZERO) -> void:
	h.kit.cd[0] = 0.0
	_fold(1)
	if goes == Vector2.ZERO:
		h._turn((at - h.world).normalized())
	var done := false
	_was_n = h.kit.contraptions.size() + h.kit._next_con
	await _play(secs, func(t: float) -> void:
		_clear()
		_note()
		h.touch_aim = {0: at}
		h.auto_dir = _on_screen(goes) if goes != Vector2.ZERO else Vector2.ZERO
		h.auto_attack = t < 0.12)
	h.auto_attack = false
	h.touch_aim = {}


var _was_n := 0


func _whistle(at: Vector2, secs: float) -> void:
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h._turn((at - h.world).normalized())
	await _play(secs, func(t: float) -> void:
		_clear()
		_note()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: at, 1: at}
		h.auto_whirl = t < 0.05)
	h.auto_whirl = false
	h.touch_aim = {}


## The laser swept over `who`, held, let go.
func _dragons(who: Array, held_: float, after: float, goes := Vector2.ZERO) -> void:
	h.mana = h.max_mana
	h.kit.cd[2] = 0.0
	h.kit.charges[2] = h.kit.max_charges[2]
	var mid: Vector2 = who[0].world if not who.is_empty() else h.world + h.face * 4.0
	h._turn((mid - h.world).normalized())
	h.aim_hold.start(h.face, "test", 9.0)
	await _play(held_, func(t: float) -> void:
		_clear()
		_note()
		var live := who.filter(func(m): return is_instance_valid(m) and not m.dead)
		var to: Vector2 = live[int(t / held_ * live.size() * 2.0) % live.size()].world if not live.is_empty() else mid
		if h.big.held():
			h.aim_hold.aim((to - h.world).normalized())
		h.auto_dir = _on_screen(goes) if goes != Vector2.ZERO else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.aim_hold.let_go()
	await _play(after, func(_t: float) -> void:
		_clear()
		_note())


## (pictures wanted of a list: every so many of its frames, `--act=check`)
var _look := {}
var _pictures := 0


func _note() -> void:
	if not _look.is_empty() and h.first != null and not h.first.now.is_empty() and int(h.first.now["i"]) % 4 == 2:
		_seen_now()
	if h.first != null and not h.first.now.is_empty():
		_lists_seen[h.first.now["name"]] = int(_lists_seen.get(h.first.now["name"], 0)) + 1


func _seen_now() -> void:
	var key := "%s_%02d" % [h.first.now["name"], h.first.now["i"]]
	if _look.has(key) or _pictures > 70 or str(h.first.now["name"]) in ["stand", "run"]:
		return
	_look[key] = true
	_pictures += 1
	RenderingServer.force_draw(false)
	var img: Image = M.get_viewport().get_texture().get_image()
	var at: Vector2 = h.get_global_transform_with_canvas().origin
	img.get_region(Rect2i(Vector2i(at) - Vector2i(230, 260), Vector2i(460, 340))).save_png(str(M._arg("shots")) + "/" + key + ".png")


func _begin() -> void:
	super()
	h.loadout.set_level(20, true)
	h.arm()


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	near = 3.0
	_begin()
	_still()
	h.unhurt = true
	if M._arg("act") == "open":
		_most_open()
		return
	if M._arg("act") == "places":
		await _places(black)
		return
	if M._arg("act") == "check":
		black.color.a = 0.0
		await _check()
		return
	var k: String = small[0]
	var home := room_
	h._turn(_w(-1, 0.55))
	await _go(0.4)
	black.color.a = 0.0
	print("FILM %.2f tinkerer" % ((Engine.get_process_frames() - f0) / 30.0))
	# --- each alone
	await _go(1.3)
	_put(k, _w(-1, 0.5), 3.6, 0.0, 14.0)
	await _fling(h.world + _w(-1, 0.5) * 2.6, 1.5)
	await _fling(h.world + _w(1, 0.0) * 2.8, 1.5)
	await _go(0.55, _w(1, -0.35))
	await _fling(h.world + _w(-1, 0.35) * 4.0, 0.8, _w(-1, 0.35))
	await _go(0.25, (home - h.world).normalized())
	await _whistle(h.world + _w(-1, 0.6) * 3.0, 2.2)
	_gone_with(foes_.duplicate())
	await _eight(k, _w(-1, 0.5))
	await _go(0.35, (home - h.world).normalized())
	await _eight(k, _w(1, 0.0))
	# --- the crowd
	print("FILM %.2f crowd" % ((Engine.get_process_frames() - f0) / 30.0))
	_fold(0)
	_crowd(k, 11, 3.8, 5.4, 16.0, 1.5)
	await _fling(h.world + _w(-1, 0.4) * 2.8, 0.9, (home - h.world).normalized())
	await _fling(h.world + _w(1, 0.4) * 2.8, 0.9)
	await _whistle(h.world + _w(-1, 0.5) * 3.2, 1.3)
	await _roll(_w(1, -0.4))
	await _dragons(foes_.filter(func(m): return is_instance_valid(m) and not m.dead), 1.5, 1.7, (home - h.world).normalized())
	# --- the large one (who is left of the crowd goes)
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			h.hit_monster(m, 0, 60.0, true)
	_fold(0)
	await _go(0.6, (home - h.world).normalized())
	print("FILM %.2f large" % ((Engine.get_process_frames() - f0) / 30.0))
	var big = _put(large, _w(-1, 0.45), 3.9, 0.0, 9000.0, 0.5)
	await _fling(h.world + _w(-1, 0.45) * 2.4, 0.9)
	await _whistle(big.world, 1.2)
	await _dragons([big], 2.1, 2.6)
	await _go(0.9)
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	black.visible = true
	black.color.a = 1.0
	await M._wait(0.2)
	M.get_tree().quit()


## Eight stand ahead of her, and eight dragons go.
func _eight(kind: String, way: Vector2) -> void:
	_fold(0)
	var now_ := []
	for i in 8:
		var m = _put(kind, way.rotated((i % 4 - 1.5) * 0.3), 3.4 + 0.8 * (i / 4), 0.0, 8.0)
		m.speed = 0.0
		_pace[m] = 0.0
		now_.append(m)
	h.kit.golems = []
	h._turn(way)
	await _dragons(now_, 1.45, 1.75)
	_gone_with(now_)


## Who still stands of them goes, with no more ado.
func _gone_with(who: Array) -> void:
	for m in who:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			foes_.erase(m)
			m.queue_free()


## (they keep further off her than the other heroes' crowds do: she is to be seen)
func _clear() -> void:
	super()
	for m in foes_:
		if is_instance_valid(m) and not m.dead and float(m.def.get("radius", 0.3)) <= 0.5 and m.world.distance_to(h.world) < 2.3:
			m.speed = 0.0


## No more than so many of her turrets stand, so that one sees her: the oldest fold up.
func _fold(most: int) -> void:
	var up: Array = h.kit.contraptions.filter(func(c): return float(c["broke"]) < 0.0)
	while up.size() > most:
		h.kit._break_contraption(up.pop_front())


func _roll(way: Vector2) -> void:
	h.auto_roll = h.world + way * 3.0
	h.auto_dir = _on_screen(way)
	await _play(0.45, func(_t: float) -> void: _note())
	h.auto_dir = Vector2.ZERO


func _tell(what: String, more := "") -> void:
	print("TRIED %s: %s %s" % [what, str(_lists_seen), more])
	_lists_seen = {}


## (only what is asked for is drawn: `--every`; it needs --fixed-fps)
func _check() -> void:
	RenderingServer.render_loop_enabled = false
	var m = _put("skeleton", _w(-1, 0.55), 3.4, 0.0, 9000.0)
	var n0: int = h.kit._next_con
	for q in ["tap1", "hold", "sv_aim", "sv_kick"]:
		_look[q] = []
	await _fling(m.world, 1.6)
	_tell("fling", "turrets thrown %d" % (h.kit._next_con - n0))
	n0 = h.kit._next_con
	for i in 3:
		await _fling(m.world, 0.5)
	_tell("three flings", "turrets thrown %d" % (h.kit._next_con - n0))
	n0 = h.kit._next_con
	for w in [0.0, PI / 2, PI, -PI / 2]:
		await _fling(h.world + h.face * 3.0, 1.5, h.face.rotated(w))
	_tell("flings running", "turrets thrown %d" % (h.kit._next_con - n0))
	await _whistle(m.world, 2.0)
	_tell("whistle", "golems %d" % h.kit.golems.size())
	var at: Vector2 = h.world
	var life: float = m.life
	await _dragons([m], 1.3, 2.5)
	_tell("dragons", "she was thrown back %.2f tiles; harm %.1f" % [at.distance_to(h.world), life - m.life])
	await _roll(_w(1, 0.2))
	await _play(0.8, func(_t: float) -> void: _note())
	_tell("roll")
	h.painted.struck(h.face)
	await _play(0.5, func(_t: float) -> void: _note())
	_tell("struck")
	print("CHECK END")
	M.get_tree().quit()


## `--act=places`: each wrench she may carry, her fall, the bag and the town: a picture of each.
func _places(black: ColorRect) -> void:
	black.color.a = 0.0
	RenderingServer.render_loop_enabled = false
	var shot := func(n: String) -> void:
		RenderingServer.render_loop_enabled = true
		await M.get_tree().process_frame
		await _shot(n)
		RenderingServer.render_loop_enabled = false
	h._turn(_w(-1, 0.55))
	for w in h.first.WRENCHES:
		var it = M.loot.unique_piece(w)
		if it == null:
			print("PLACES no %s" % w)
			continue
		M.loot.gear["mainhand"] = it
		M.loot.derive()
		h.dress(it)
		await _play(0.3, func(_t: float) -> void: pass)
		print("PLACES %s worn %s, dressed %s" % [w, h.uniques != null and h.uniques.wears(w), h.first._dress])
		await shot.call("wrench_" + w)
	h.alive = false
	for s in [0.5, 1.0, 1.9]:
		h._down_for = s
		await M.get_tree().process_frame
		h._down_for = s
		await shot.call("fall_%.1f" % s)
	print("PLACES falls in %s %d" % [h.first.now["name"], h.first.now["i"]])
	h.alive = true
	h._down_for = 0.0
	await _play(0.3, func(_t: float) -> void: pass)
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = true
	RenderingServer.render_loop_enabled = true
	M.get_tree().process_frame.disconnect(_still)
	M._inv.visible = true
	M._inv.toggle()
	M._inv.open_on(0)
	M._inv._page = "gear"
	await M._wait(0.5)
	await shot.call("bag")
	M._inv.toggle()
	# --- his card, and he chosen
	var layer := CanvasLayer.new()
	layer.layer = 130
	var cc = load("res://scripts/class_cards.gd").new()
	cc.main = M
	cc.sfx = M.sfx
	cc.one_life = true
	cc.no_mode = true
	layer.add_child(cc)
	M.add_child(layer)
	await M._wait(0.5)
	cc.chosen = "tinkerer"
	await M._wait(1.2)
	await shot.call("card")
	layer.queue_free()
	# --- in town
	await M.go_to("town", "start")
	await M._wait(0.6)
	h.look_zoom_want = 2.0
	h._turn(_w(-1, 0.4))
	await M._wait(0.4)
	print("PLACES in town he stands as in town: %s" % str(h.first.now.get("name", "")))
	await shot.call("town_stand")
	h.auto_dir = _on_screen(_w(-1, 0.4))
	for k in 12:
		h.auto_dir = _on_screen(_w(-1, 0.4))
		await M.get_tree().process_frame
	print("PLACES and runs as in town: %s" % str(h.first.now.get("name", "")))
	await shot.call("town_run")
	print("CHECK END")
	M.get_tree().quit()


## `--act=open`: where on this floor there is most open ground, nothing of it in the picture but flags: the best places of it.
func _most_open() -> void:
	var best := []
	for x in range(6, 200):
		for y in range(6, 200):
			if not h.map.fits(x, y, 0.5):
				continue
			var bad := 0
			for dx in range(-10, 11, 2):
				for dy in range(-10, 11, 2):
					if not h.map.fits(x + dx, y + dy, 0.5):
						bad += 1
			for q in h.map.props:
				if absf(float(q["x"]) - x) < 9.0 and absf(float(q["y"]) - y) < 9.0:
					bad += 1
			best.append([bad, x, y])
	best.sort_custom(func(a, b): return a[0] < b[0])
	print("OPEN a prop is %s" % str(h.map.props[0]).left(160))
	for q in best.slice(0, 200, 14):
		print("OPEN %d at %d,%d" % q)
	print("CHECK END")
	M.get_tree().quit()
