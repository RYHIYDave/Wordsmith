## A HERO'S BIG MOVE UNDER A REAL THUMB (`--only=bigthumb --cls=<id> --shots=<dir> --touch=1`): swipe and hold by touch events, from rest: those ahead struck, the one behind not; the thumb slid
## round: the one behind struck; and asked right after a roll, sooner and later: it comes as soon as the roll is over, as long as the thumb stays down. A line each (BIGTHUMB OK or WRONG).
extends "res://scripts/check_swipehold.gd"

var ahead: Array = []
var behind = null
var thumb := Vector2.ZERO


func _ring_of(v: Vector2) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	ahead = []
	for a in [-0.25, 0.0, 0.25]:
		ahead.append(_stood(h.world + v.rotated(a) * 1.4))
	behind = _stood(h.world - v * 1.6)


func _stood(at: Vector2):
	var m = M._monsters.call_up(M._monsters._plain.keys()[0], at, 900, h.world - at)
	m.xp = 0
	m.max_life = 1e6
	m.life = 1e6
	m.stagger_t = 60.0
	m.stun_t = 60.0
	return m


## (the parent's gesture steps 10 ms a frame, a third of the game's own clock at --fixed-fps 30: here the two clocks go together)
func _frame(_ms := 10) -> void:
	await super(33)


## `path` as the parent's; a step a frame of 33 ms.
func _thumb_goes(path: Array, up: int, after := 300) -> Array:
	seen = []
	T.asked = []
	var was := Vector2.ZERO
	_ev(true, 0, thumb)
	for t in range(33, up, 33):
		await _frame()
		var to := Vector2(path[-1][1], path[-1][2])
		for i in range(1, path.size()):
			if t < int(path[i][0]):
				to = Vector2(path[i - 1][1], path[i - 1][2]).lerp(Vector2(path[i][1], path[i][2]), clampf(float(t - int(path[i - 1][0])) / float(int(path[i][0]) - int(path[i - 1][0])), 0.0, 1.0))
				break
		if to != was:
			_drag(0, thumb + to)
			was = to
	_ev(false, 0, thumb + was)
	for t in range(0, after, 33):
		await _frame()
	return seen


func _lost(m) -> float:
	return 1e6 - float(m.life)


func _again(at: Vector2, v: Vector2) -> void:
	h.world = at
	h._place()
	h.aim_hold.clear()
	_clear_waits()
	h.life = h.max_life
	h.mana = h.max_mana
	_ring_of(v)
	await _run(0.3)


func run(main, hero, d: String) -> void:
	# (needs --fixed-fps; nothing is drawn but the pictures: off again if the game gets GPU particles)
	# (the Tinkerer's clockwork dragons go by what is drawn: hers with the drawing on)
	RenderingServer.render_loop_enabled = str(hero.cls) == "tinkerer"
	M = main
	h = hero
	dir = d
	tag = "BIGTHUMB"
	T = M._touch
	T.fake_now = 100000
	Input.use_accumulated_input = false
	var c := str(h.cls)
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.set_class(c, true)
	_level(20)
	h.unhurt = true
	_open_ground()
	var at: Vector2 = h.world
	T.on = true
	T.set_mode("auto")
	var v: Vector2 = Iso.screen_dir_to_world(Vector2(1.0, 0.3).normalized())
	# (the aiming thumb's side, wherever it is set: thumbs may be swapped)
	var V: Vector2 = T.view_size()
	thumb = Vector2(V.x * (0.3 if T.stick_side(V.x * 0.7) else 0.7), V.y * 0.55)
	# FROM REST, KEPT DOWN
	await _again(at, v)
	var held := [0.0]
	var see := func() -> void: held[0] += M.get_process_delta_time() if h.big != null and h.big.held() else 0.0
	M.get_tree().process_frame.connect(see)
	var asked_: Array = await _thumb_goes([[0, 0, 0], [90, 60, 18]], 1500, 2400)
	if DisplayServer.get_name() != "headless":
		await _snap_big("rest")
	var got: Array = ahead.map(_lost)
	_line(held[0] > 0.2 and got.max() > 0.0, "%s: from rest, swiped and kept down %s: held %.1f s; ahead lost %s, behind %d" % [c, str(asked_), held[0], str(got.map(func(q): return int(q))), int(_lost(behind))])
	# THE THUMB SLID ROUND
	await _again(at, v)
	held[0] = 0.0
	await _thumb_goes([[0, 0, 0], [90, 60, 18], [500, 60, 18], [800, -90, -27]], 2000, 2400)
	_line(held[0] > 0.2 and _lost(behind) > 0.0, "%s: the thumb slid round: held %.1f s; ahead lost %s, behind %d" % [c, held[0], str(ahead.map(func(q): return int(_lost(q)))), int(_lost(behind))])
	# RIGHT AFTER A ROLL: the plain one; then, where a talent of his makes it a move of its own, that
	var twig: String = str((Talents.ROLL_TWIGS.get(c, {}) as Dictionary).get("id", ""))
	# (and with all of his tree at once)
	var all_: Array = Talents.tree(c)["talents"].map(func(q): return str(q["id"]))
	# (and THE BRAWLER'S LIGHT FEET: his roll a long jump, whose landing the big move waits for)
	var ways_: Array = [[], [twig], all_] if twig != "" else [[], all_]
	if c == "brawler":
		ways_.append(["vlightfeet"])
	for with_ in ways_:
		h.talents = with_.duplicate()
		h.talents_changed()
		var out: Array = []
		var none := false
		for gap in [30, 150, 300, 350, 400, 450, 500, 600, 1000]:
			await _again(at, v)
			held[0] = 0.0
			await _thumb_goes([[0, 0, 0], [80, -60, -18]], 90, gap)
			await _thumb_goes([[0, 0, 0], [90, 60, 18]], 1500, 700)
			none = none or held[0] < 0.2
			out.append("%d ms: %.1f s" % [gap, held[0]])
		_line(not none, "%s: asked after a roll%s, held %s" % [c, "" if with_.is_empty() else (" (%s)" % with_[0] if with_.size() == 1 else " (all his talents)"), ", ".join(PackedStringArray(out))])
	M.get_tree().process_frame.disconnect(see)
	print("BIGTHUMB DONE %s %d lines, wrong: %s" % [c, n, str(bad)])


func _snap_big(name: String) -> void:
	RenderingServer.render_loop_enabled = true
	for k in 3:
		await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, h.cls, name])
	RenderingServer.render_loop_enabled = h.cls == "tinkerer"
