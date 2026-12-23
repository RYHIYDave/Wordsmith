## THE SNOW'S FIVE OTHER MONSTERS on the floor itself: their rules, their pictures and their film. `--only=snowfolk --snow=1 --place=battle
## --shots=<dir> --phone=1266x585 --touch=1`, by `--folk=`:
##   rules    each does what folk.gd says of it (a line each, OK or WRONG)
##   stills   each frozen, awake and at its blow
##   film     all of them, about 80 s (with --write-movie; tools/snow_folk_film.sh); `--from=N --till=M`: scenes N to M alone
extends "res://scripts/snow/check_battle.gd"

const Talents := preload("res://scripts/talents.gd")
const Folk := preload("res://scripts/snow/folk.gd")
var _says: Label
var _field := Vector2.ZERO


func _say(t: String) -> void:
	if _says == null:
		var L := CanvasLayer.new()
		L.layer = 90
		M.add_child(L)
		_says = Label.new()
		_says.position = Vector2(300, 12)
		_says.size = Vector2(666, 30)
		_says.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_says.add_theme_font_size_override("font_size", 20)
		_says.add_theme_color_override("font_color", Color("#fff2ea"))
		_says.add_theme_color_override("font_outline_color", Color("#1a1230"))
		_says.add_theme_constant_override("outline_size", 6)
		L.add_child(_says)
	_says.text = t


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	h.unhurt = true
	if M.snow == null:
		await M._wait(0.3)
		M.go_to("battle", "start")
		await M._wait(1.0)
	D = M.snow
	if D == null:
		print("FOLK WRONG: the switch is off (--snow=1)")
		return
	# (the widest snow of the way: the last field is the Drummer's)
	_field = _way(70.0)
	match M._arg("folk"):
		"rules": await _rules5()
		"film": await _film()
		_: await _stills5()
	print("FOLK DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


## (his talent points spent: no NEW TALENT over the film; as check_foreman.gd)
func _spend() -> void:
	M.loot.points = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


## (over the screen's own ways: right, down)
func _off(x: float, y: float) -> Vector2:
	return Iso.to_world(Vector2(x, y))


func _clear() -> void:
	h.auto_attack = false
	_push(Vector2.ZERO)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.world.distance_to(_field) < 22.0:
			M._monsters.take_off(m)
	for c in D.stands.get_children():
		if c.get("kind") != null and c.world.distance_to(_field) < 9.0 and not c.is_queued_for_deletion():
			print("FOLK   left standing: ", c.kind, " ", c.world, " dead ", c.dead, " in the list ", M._monsters.list.has(c))
			c.queue_free()
	if D.folk != null:
		for q in D.folk.stuck:
			q["s"].queue_free()
		D.folk.stuck.clear()
		D.folk.ways.clear()


func _stand(p: Vector2, at_way := Vector2(1, 0)) -> void:
	_clear()
	h.world = M._free_near(p)
	h.home = h.world
	h._turn(at_way)
	D.ring = h.world
	for i in D._hist.size():
		D._hist[i] = h.world
	D._stream(true)
	await M._wait(0.25)


func _put(k: String, x: float, y: float, ice := false, look := Vector2.ZERO):
	var p: Vector2 = M._free_near(h.world + _off(x, y))
	var f: Vector2 = (h.world - p).normalized() if look == Vector2.ZERO else look
	var m = Folk.put(M._monsters, k, p, f, 900, ice)
	if m != null:
		# (one put out awake beyond the ring stays so)
		m.h2.angry = not ice
	return m


func _man(x: float, y: float):
	var p: Vector2 = h.world + _off(x, y)
	var m = Folk.call_man(M._monsters, M.map, p, (h.world - p).normalized(), 900)
	return m


## Walk to a place (off where he was as the scene began), at most so long.
func _go_to(p: Vector2, secs := 3.0) -> void:
	var t := 0.0
	while t < secs and h.world.distance_to(p) > 0.25:
		_push((p - h.world).normalized())
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_push(Vector2.ZERO)


## He strikes at whatever `m` is, going to it, for `secs` or till `done`.
func _fight(m, secs: float, done := Callable()) -> void:
	var t := 0.0
	while t < secs and is_instance_valid(m) and not m.dead and not (done.is_valid() and done.call()):
		var to: Vector2 = m.world - h.world
		var close: bool = to.length() < 1.25 + m.r
		h.auto_attack = close
		if close:
			h._turn(to.normalized())
			_push(Vector2.ZERO)
		else:
			_push(to.normalized())
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_attack = false
	_push(Vector2.ZERO)


## Waits till `f` says yes, at most `secs`; whether it did.
func _till(f: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		if f.call():
			return true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return false


func _in(m, clip: String, frame: float) -> Callable:
	return func() -> bool: return is_instance_valid(m) and m.h2.act != null and m.h2.acts()[int(m.h2.act["i"])]["clip"] == clip and float(m.h2.act["t"]) * 30.0 >= frame


func _rules5() -> void:
	# (all: ice, the thaw from the head, the waking into the blow, ice again)
	for k in Folk.KINDS:
		await _stand(_field)
		var m = _put(k, 190 if k != "engine" else 300, -40, true)
		m.h2.halted = 9.0
		await M._wait(0.1)
		_is(m != null and m.h2.frozen and m.state == "sleep", k + ": frozen it stands")
		m.h2.thaw(m)
		m.h2.angry = true
		var saw := [false, false]
		await _till(func() -> bool:
			saw[0] = saw[0] or (m.h2._thawing and m.h2.ice > 0.2 and m.h2.ice < 0.8)
			saw[1] = saw[1] or m.h2.waking > 0.1
			return m.h2.act != null, 2.5)
		_is(saw[0] and saw[1] and m.h2.act != null, k + ": thaws, breathes, and goes on into its blow")
		m.h2.freeze(m, 5.0)
		var i0: float = m.h2.ice
		await M._wait(0.25)
		_is(m.h2.frozen and i0 < 0.0 and m.h2.ice > 0.1 and m.h2.ice < 1.0, k + ": the frost climbs it")
	await _stand(_field)
	var a = _put("half", 260, 0)
	var man = _man(130, 4)
	man.h2.frozen = true
	man.h2.ice = 1.2
	man.state = "sleep"
	man.h2.halted = 9.0
	var life0: float = man.life
	_is(await _till(func() -> bool: return not a.h2._slide.is_empty(), 4.0), "half: slides")
	_is(await _till(func() -> bool: return not is_instance_valid(man) or man.life < life0, 2.0), "half: bowls over his own man")
	_is(await _till(func() -> bool: return a.h2._stop >= 0.0, 3.0), "half: comes to rest")
	a.h2.act = null
	a.hurt(5.0)
	await M._wait(0.1)
	_is(a.h2._crack > 0.0 and a.art.name == "snow_half", "half: the first blow cracks his block")
	a.hurt(5.0)
	await M._wait(0.1)
	_is(a.art.name == "snow_o" and not a.dead, "half: the second breaks it, and he has legs")
	await _stand(_field)
	var x = _put("xbow", 330, 0)
	for i in 22:
		# (one who does not stand still)
		await _go_to(h.world + _off(0, 60 if i % 2 else -60), 1.2)
		await M._wait(0.2)
	_is(D.folk != null and D.folk.stuck.size() >= 2, "xbow: what misses stands in the snow (%s)" % [D.folk.stats if D.folk != null else {}])
	D.struck(D.folk.stuck[0]["p"], 0.5)
	_is(D.folk.stats["broken"] > 0, "xbow: and breaks under a blow")
	await _stand(_field)
	var w = _put("wall", 230, 0)
	await M._wait(0.1)
	life0 = w.life
	w.hurt(30.0)
	_is(w.life == life0, "wall: nothing through its front")
	h.world = w.world - w.face * 1.6
	w.hurt(30.0)
	_is(w.life < life0, "wall: from behind it is hurt")
	await M._wait(0.1)
	w.hurt(w.max_life * 0.3)
	await M._wait(0.9)
	var five := _men(func(q): return q.kind == "snow_spear" and q.world.distance_to(_field) < 12.0)
	_is(five.size() == 5 and not is_instance_valid(w), "wall: broken from behind, it is %d men" % five.size())
	for k in ["wall", "high", "engine"]:
		await _stand(_field)
		var q = _put(k, 130 if k != "engine" else 150, 0)
		h.unhurt = false
		h.life = h.max_life
		var L0: float = h.life
		var least := [L0]
		await _till(func() -> bool:
			least[0] = minf(least[0], h.life)
			return least[0] < L0, 14.0)
		_is(least[0] < L0, "%s: struck the hero who stood still: %d%% of his life" % [k, int(100.0 * (L0 - least[0]) / L0)])
		h.unhurt = true
		h.life = h.max_life
	await _stand(_field)
	var e = _put("engine", 330, 30)
	var n0 := _men(func(q): return q.kind == "snow_spear").size()
	_is(await _till(func() -> bool: return D.folk.balls.size() > 0, 6.0), "engine: throws a man")
	_go_to(h.world + _off(-260, 60), 2.0)
	_is(await _till(func() -> bool: return _men(func(q): return q.kind == "snow_spear").size() > n0, 3.0), "engine: he gets up where he came down")
	for k in ["half", "xbow", "high", "engine"]:
		await _stand(_field)
		var q = _put(k, 200, 0)
		q.hurt(99999.0)
		await M._wait(0.3)
		_is(q.dead and q._sprite.visible, k + ": falls")


func _stills5() -> void:
	for k in Folk.KINDS:
		await _stand(_field)
		var m = _put(k, 230, -30, true)
		m.h2.halted = 1.2
		await M._wait(0.8)
		await _snap(k + "_1_ice")
		m.h2.thaw(m)
		m.h2.angry = true
		await _till(func() -> bool: return m.h2._thawing and m.h2.ice < 0.6, 2.5)
		await _snap(k + "_2_thaws")
		m.h2.angry = true
		await _till(func() -> bool: return m.h2.act != null and float(m.h2.act["t"]) >= float(m.h2.acts()[int(m.h2.act["i"])]["hit"]) + 0.03, 6.0)
		await _snap(k + "_3_blow")
		await M._wait(0.45)
		await _snap(k + "_4_after")


func _film() -> void:
	_spend()
	M.loot.msgs.clear()
	var from := int(M._arg("from")) if M._arg("from") != "" else 0
	var till := int(M._arg("till")) if M._arg("till") != "" else 9
	print("FOLK film")
	if from <= 0:
		# THE ARMY: he goes in among them, stands, and goes out again
		_say("Frozen, the thaw, and frozen again")
		_at(_way(3.0), 0.0)
		h.world = M._free_near(_way(5.5) + Vector2(-0.4, 0.4))
		D.ring = h.world
		await M._wait(0.4)
		await _go_to(_way(7.6), 1.6)
		await M._wait(2.3)
		await _go_to(_way(4.4) + Vector2(-1.5, 1.5), 2.6)
		await M._wait(1.4)
	if from <= 1 and till >= 1:
		_say("The Half-Thawed")
		await _stand(_field)
		var a = _put("half", 330, -70, true)
		var men := [_man(170, -44), _man(205, -8), _man(-190, 60)]
		for m in men:
			m.h2.halted = 0.0
			m._cd = 2.0
		a.h2.thaw(a)
		a.h2.angry = true
		await _till(func() -> bool: return not a.h2._slide.is_empty(), 4.0)
		await _till(func() -> bool: return a.h2._stop >= 0.0, 4.0)
		await _till(func() -> bool: return not a.h2._slide.is_empty(), 6.0)
		await _till(func() -> bool: return a.h2._stop >= 0.0, 4.0)
		await _fight(a, 6.0, func() -> bool: return is_instance_valid(a) and a.art.name == "snow_o")
		await _fight(a, 2.2)
	if from <= 2 and till >= 2:
		_say("The Crossbowman")
		await _stand(_field)
		var L := [_put("xbow", 250, -90, true), _put("xbow", 250, 80), _put("xbow", -270, -40)]
		L[0].h2.thaw(L[0])
		L[0].h2.angry = true
		# (up and down before them: what is aimed at him goes by, and stays standing)
		for r in 11:
			await _go_to(h.world + _off(18 if r % 4 < 2 else -18, 74 if r % 2 else -74), 1.0)
		h.auto_attack = true
		await M._wait(1.4)
		h.auto_attack = false
		await _fight(L[1], 3.2)
	if from <= 3 and till >= 3:
		_say("The Shield Wall")
		await _stand(_field + _off(-60, 110))
		var w = _put("wall", 200, -85, true)
		w.h2.thaw(w)
		w.h2.angry = true
		h._turn((w.world - h.world).normalized())
		await _till(_in(w, "slam", 33.0), 4.0)
		await _go_to(h.world + _off(-140, 50), 0.6)
		await _till(func() -> bool: return w.h2.act == null, 4.0)
		await _fight(w, 1.4)
		await _till(_in(w, "slam", 12.0), 3.0)
		var side := Vector2(-w.face.y, w.face.x)
		await _go_to(w.world + side * 2.5, 1.2)
		await _go_to(w.world - w.face * 1.6 + side, 1.2)
		await _fight(w, 5.0)
		await M._wait(1.6)
	if from <= 4 and till >= 4:
		_say("The High Horse")
		await _stand(_field)
		var g = _put("high", 270, -90, true)
		h._turn((g.world - h.world).normalized())
		g.h2.thaw(g)
		g.h2.angry = true
		await _till(_in(g, "drop", 28.0), 4.0)
		await _go_to(h.world + _off(-150, 10), 0.5)
		await _till(func() -> bool: return g.h2.act == null, 4.0)
		await _till(_in(g, "drop", 20.0), 6.0)
		await _go_to(h.world + _off(-20, 130), 0.7)
		await _fight(g, 2.0)
		g.life = 1.0
		await _fight(g, 3.0)
		await M._wait(1.7)
	if from <= 5 and till >= 5:
		_say("The Walking Catapult")
		await _stand(_field)
		var e = _put("engine", 330, -40, true)
		h._turn((e.world - h.world).normalized())
		await M._wait(0.6)
		e.h2.thaw(e)
		e.h2.angry = true
		await _till(func() -> bool: return D.folk != null and D.folk.balls.size() > 0, 4.0)
		await _go_to(h.world + _off(-150, 60), 0.9)
		await M._wait(1.0)
		await _till(_in(e, "throw", 40.0), 6.0)
		await _till(func() -> bool: return D.folk.balls.size() > 0, 4.0)
		await _go_to(h.world + _off(150, 40), 0.9)
		await M._wait(0.8)
		await _go_to(e.world + (h.world - e.world).normalized() * 2.4, 2.2)
		await _till(_in(e, "sweep", 45.0), 4.0)
		await _fight(e, 1.2)
		e.life = 1.0
		await _fight(e, 3.0)
		await M._wait(1.8)
	if till >= 6:
		_say("All five")
		await _stand(_field)
		var all := [_put("wall", 215, -30, true), _put("half", -230, -60, true), _put("xbow", -200, 90, true), _put("high", 160, 120, true), _put("engine", 330, -150, true)]
		for i in 7:
			var p := Vector2.from_angle(i * 0.9 + 0.3) * 5.2
			var m = Folk.call_man(M._monsters, M.map, h.world + p, -p.normalized(), 900)
			if m != null:
				m.h2.frozen = true
				m.h2.ice = 1.2
				m.state = "sleep"
				all.append(m)
		await M._wait(1.0)
		for m in all:
			if is_instance_valid(m) and m.h2.frozen:
				m.h2.thaw(m)
				m.h2.angry = true
				await M._wait(0.12)
		await M._wait(4.2)
		await _go_to(h.world + _off(-330, 120), 2.6)
		await M._wait(2.0)
	_say("")
