## TWO HOLDS, FILMED (`--only=twoholds --cls=cannoneer|assassin --shots=<dir>`, with --write-movie; tools/two_holds_film.sh): ten seconds of him, nothing written in the picture. He breathes,
## near and large, facing us; runs one round, so that all eight sides are seen; his three taps and his hold on five who stand spread out; the roll; one blow taken. FILM <second> <what> on the log.
extends "res://scripts/film_gladiator_two.gd"

const US := Vector2(0.7071, 0.7071)
const CORNER := Vector2(1.0, 0.0)
## Where they stand, from the way he strikes: [tiles, degrees], for one who shoots and for one who stabs.
const FAR_ := [[3.5, 0.0], [4.1, -26.0], [4.3, 24.0], [5.3, -9.0], [5.4, 14.0]]
const NEAR_ := [[1.8, 0.0], [3.3, -30.0], [3.4, 26.0], [4.8, -12.0], [5.0, 14.0]]
var zoom := 3.0
var lean_ := Vector2(0.0, 30.0)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laying")}
	M.go_to(M._arg("floor"), "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(","))
	_all_off()
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	who = M._arg("cls")
	await ready(who, [])
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(2.5)
	M.get_tree().process_frame.connect(_still)
	M.get_tree().process_frame.connect(func() -> void:
		h.look_zoom_want = zoom
		h.lean = lean_)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.big.stop()
	h.kit._clear_own()
	h.fx.kit.clear()
	h.fx.clear()
	h.talents = []
	h.talents_changed()
	h.arm()
	h.world = room
	h._place()
	M._touch.set_process(false)
	h.unhurt = true
	# (the way they stand in: to the right of the picture, a little down)
	var way := CORNER.rotated(deg_to_rad(float(M._arg("way") if M._arg("way") != "" else "-52")))
	side = way
	var f0 := Engine.get_process_frames()
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	_no_habit()
	h._turn(US)
	await M._wait(1.6)
	_no_habit()
	black.visible = false
	told.call("stands")
	await _play(2.0)
	told.call("run")
	zoom = 2.0
	lean_ = Vector2(0.0, 20.0)
	# (one round: the way he runs is the screen's; from toward us right round to it again)
	await _play(2.1, func(t: float) -> void: h.auto_dir = Vector2.DOWN.rotated(-TAU * minf(1.0, t / 2.0)))
	h.auto_dir = Vector2.ZERO
	for q in (FAR_ if who == "cannoneer" else NEAR_):
		_call(h.world + way.rotated(deg_to_rad(float(q[1]))) * float(q[0]), 0.0)
	for m in foes_:
		m.max_life = 1.0e6
		m.life = m.max_life
	lean_ = Vector2(70.0, 6.0)
	h._turn(way)
	await _play(0.25)
	told.call("taps")
	var third := {"on": false}
	await _play(2.75 if who == "cannoneer" else 1.55, func(_t: float) -> void:
		if h.kit._shown[0] == "tap3" and not third["on"]:
			third["on"] = true
			for m in _by_far().slice(0, 2 if who == "cannoneer" else 1):
				m.life = 1.0
		# (the third fells them)
		h.auto_attack = not third["on"])
	h.auto_attack = false
	_no_habit()
	told.call("hold")
	for m in _by_far():
		m.life = 1.0
	_to_near()
	await _play(1.4 if who == "assassin" else 0.95, func(t: float) -> void: h.auto_whirl = t < (0.1 if who == "assassin" else 0.03))
	h.auto_whirl = false
	told.call("roll")
	h.auto_roll = h.world + -way.rotated(-0.25) * 2.4
	await _play(0.7)
	told.call("struck")
	h._turn(US)
	var n: Dictionary = h.art.lists["struck_f"]
	var long: float = float(n["n"]) / float(n["fps"])
	var by_ = _nearest()
	h.hurt_by(6.0, "phys", [], {}, by_)
	await _play(long, func(t: float) -> void: h.fling_pic = [46, clampf(t / long, 0.0, 0.999)])
	h.fling_pic = []
	_no_habit()
	h._turn(US)
	# (his keg goes up; and he stands)
	await _play(1.5 if who == "cannoneer" else 1.1)
	told.call("ends")
	black.visible = true
	M.get_tree().process_frame.disconnect(_still)


func _no_habit() -> void:
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}


## Whoever still stands, the nearest first.
func _by_far() -> Array:
	var on := foes_.filter(func(m): return is_instance_valid(m) and not m.dead)
	on.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	return on
