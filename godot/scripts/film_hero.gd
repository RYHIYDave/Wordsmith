## ONE HERO, ONE FILM (`--only=herofilm --cls=cannoneer|assassin|necromancer|tinkerer --shots=<dir>`, with --write-movie; tools/hero_film.sh makes it): 18 to 24 seconds, the picture bare. He stands,
## near and large, facing us; runs one round, so that all eight sides are seen; his three taps, his hold, the roll, one blow taken; the great move charged through all its steps and seen
## whole; he stands. Each hero's own part is `_<cls>()` below, all of it played by the game's own rules. `--floor=`, `--laying=`, `--spot=x,y`, `--way=<degrees>`, `--kinds=a,b`.
## `--spots=<n>`: places to choose from, a picture of each. FILM <second> <what>, and SOUNDS FROM <picture> on the log; every sound is written down in <dir>/heard.json (sfx_log.gd).
extends "res://scripts/film_two_holds.gd"

const SfxLog := preload("res://scripts/sfx_log.gd")
var way := Vector2.ZERO
var ears
var f0 := 0
var _black: ColorRect
var _stops := {}
var _lean := Vector2(0.0, 30.0)
var _hurt := false
## Who else may strike him now (nobody, but for the one blow he takes).
var _striker = null
## (what each hero must have as the picture is made: called every frame)
var _keeps: Callable


func _told(s: String) -> void:
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])


func _still() -> void:
	_hurt = _hurt or h.life < h.max_life - 0.5
	super()
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and not (M._veil != null and n == M._veil.get_parent()):
			n.visible = false
	M.loot.points = 0
	M.loot.level = 10
	M.loot.xp = 0.0
	var dt: float = minf(0.05, M.get_process_delta_time())
	_lean = _lean.lerp(lean_, 1.0 - exp(-dt * 4.0))
	h.look_zoom_want = zoom
	h.lean = _lean
	# (each comes as near as he is told and stands there: never one heap)
	for m in _stops.keys():
		if not is_instance_valid(m) or m.dead:
			_stops.erase(m)
			continue
		m.speed = 0.0 if m.world.distance_to(h.world) <= float(_stops[m][0]) else float(_stops[m][1])
		m._cd = 1e9 if m != _striker else m._cd
	if _keeps.is_valid():
		_keeps.call()


## `how`: each [tiles off, degrees from the way they come, how near he comes]. `life`: in his taps.
func _send(how: Array, pace: float, life := 0.0) -> void:
	for q in how:
		var had := foes_.size()
		_call(h.world + way.rotated(deg_to_rad(float(q[1]))) * float(q[0]), pace)
		if foes_.size() > had:
			var m = foes_[-1]
			m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * life)
			m.life = m.max_life
			_stops[m] = [float(q[2]), pace]


func _no_habit() -> void:
	if "_habit" in h.kit:
		super()


func _living() -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead)


## Whoever still stands goes, the fallen lie.
func _off() -> void:
	for m in _living():
		M._monsters.list.erase(m)
		m.queue_free()
	foes_ = []


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laying") if M._arg("laying") != "" else M._arg("floor")}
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
	print("LIVES HERE ", M._monsters.file_plain.keys() if M._monsters.file_plain is Dictionary else M._monsters._defs.keys())
	_kinds = Array(M._arg("kinds").split(","))
	_all_off()
	way = CORNER.rotated(deg_to_rad(float(M._arg("way") if M._arg("way") != "" else "-52")))
	side = way
	if M._arg("spots") != "":
		h.unhurt = true
		M.get_tree().process_frame.connect(_still)
		zoom = 1.0
		lean_ = Vector2.ZERO
		await _look_round(int(M._arg("spots")))
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	who = M._arg("cls")
	await ready(who, [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(2.5)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.big.stop()
	if h.kit.has_method("_clear_own"):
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
	M.get_tree().process_frame.connect(_still)
	_no_habit()
	h._turn(US)
	print("SOUNDS FROM %d" % Engine.get_process_frames())
	ears = SfxLog.put_on(M, func() -> int: return Engine.get_process_frames())
	await M._wait(1.6)
	_no_habit()
	f0 = Engine.get_process_frames()
	print("FILM FROM %d" % f0)
	_black.visible = false
	_told("stands")
	await _play(2.1)
	_told("run")
	zoom = 2.0
	lean_ = Vector2(0.0, 20.0)
	# (one round: the way he runs is the screen's; from toward us right round to it again)
	await _play(2.1, func(t: float) -> void: h.auto_dir = Vector2.DOWN.rotated(-TAU * minf(1.0, t / 2.0)))
	h.auto_dir = Vector2.ZERO
	await call("_" + who)
	_told("ends")
	print("FILM TO %d" % Engine.get_process_frames())
	_black.visible = true
	ears.write(d + "/heard.json")
	M.get_tree().process_frame.disconnect(_still)


## One blow taken, as the game shows one who is thrown: `far` tiles off he stands, comes and strikes. His own picture of it is played out.
func _one_blow() -> void:
	_told("struck")
	var by_ = _nearest()
	h._turn((by_.world - h.world).normalized() if by_ != null else US)
	var n: Dictionary = h.art.lists.get("struck_f", {})
	var long: float = float(n["n"]) / float(n["fps"]) if not n.is_empty() else 0.45
	h.unhurt = false
	h._invuln = 0.0
	h.hurt_by(h.max_life * 0.12, "phys", [], {"knock": 0.6}, by_)
	h.unhurt = true
	# (the Tinkerer's own is among her painted moves: painted_moves.gd shows it by itself)
	await _play(long, func(t: float) -> void:
		if not n.is_empty():
			h.fling_pic = [46, clampf(t / long, 0.0, 0.999)])
	h.fling_pic = []
	_no_habit()


## The great move held for `secs`, put where `at` says (tiles), and let go.
func _great(secs: float, at: Callable) -> void:
	h.aim_hold.start(way, "test")
	await _play(secs, func(_t: float) -> void:
		if h.big.held():
			var to: Vector2 = at.call()
			if to.distance_to(h.world) > 0.3:
				h.aim_hold.aim(to - h.world, -1.0, to.distance_to(h.world)))
	h.aim_hold.let_go()


# =====================================================================================================================
## THE CANNONEER: three shots; the keg set down among those who come on, and he rolls away from it; struck; the keg goes up; another keg, and THE BIG ONE that takes it along.
func _cannoneer() -> void:
	lean_ = Vector2(80.0, 0.0)
	_send([[5.0, 0.0, 3.6], [6.2, -24.0, 4.2], [6.6, 24.0, 4.4], [8.0, -10.0, 5.2], [8.4, 13.0, 5.4]], 2.4, 1e6)
	h._turn(way)
	await _play(0.45)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	await _play(2.75, func(_t: float) -> void:
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
			if n["taps"] > 1:
				for m in _by_far().slice(0, 1):
					m.life = 1.0
		n["was"] = on
		h.auto_attack = n["taps"] < 3)
	h.auto_attack = false
	_no_habit()
	_told("hold")
	for m in _living():
		m.life = 1.0
		_stops[m] = [1.7, 2.0]
	_to_near()
	await _play(0.95, func(t: float) -> void: h.auto_whirl = t < 0.03)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(-0.2) * 2.6
	await _play(0.7)
	await _one_blow()
	h._turn(way)
	await _play(1.5)
	_off()
	_clear_waits()
	_told("the big one")
	zoom = 1.6
	lean_ = Vector2(190.0, -10.0)
	h._turn(way)
	_send([[7.4, 0.0, 5.2], [8.0, 16.0, 5.6], [8.0, -16.0, 5.6], [9.4, 7.0, 6.6], [9.4, -8.0, 6.7], [10.4, 20.0, 7.4], [10.4, -20.0, 7.4]], 1.0)
	await _play(0.4)
	await _great(2.5, _middle)
	_told("let go")
	await _play(1.7)
	zoom = 2.0
	lean_ = Vector2(60.0, 10.0)
	await _play(1.5)


# =====================================================================================================================
## THE ASSASSIN: three stabs into one, and again, so that he carries six cuts; THE LAST ONE; the cat's roll; struck; JUGGLING, nine knives let go into seven, they stick, he snaps his fingers.
func _assassin() -> void:
	lean_ = Vector2(60.0, 0.0)
	_send([[3.4, 0.0, 1.25], [5.4, -30.0, 3.2], [5.6, 28.0, 3.4], [7.2, -8.0, 4.8], [7.6, 12.0, 5.2]], 2.6, 1e6)
	h._turn(way)
	await _play(0.75)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	await _play(3.0, func(_t: float) -> void:
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
		n["was"] = on
		h.auto_attack = n["taps"] < 6 if _t < 2.9 else false)
	h.auto_attack = false
	_no_habit()
	await _play(0.25)
	_told("hold")
	var one = _nearest()
	if one != null:
		one.life = 1.0
	_to_near()
	await _play(1.5, func(t: float) -> void: h.auto_whirl = t < 0.1)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.35) * 2.4
	await _play(0.75)
	var by_ = _nearest()
	if by_ != null:
		_stops[by_] = [1.3, 3.2]
	await _play(0.9)
	await _one_blow()
	await _play(0.35)
	_off()
	_clear_waits()
	_told("juggling")
	zoom = 1.8
	lean_ = Vector2(150.0, -26.0)
	h._turn(way)
	_send([[6.4, -17.0, 4.3], [6.6, 0.0, 4.6], [6.4, 17.0, 4.3], [8.0, -9.0, 5.7], [8.0, 9.0, 5.7], [9.0, -20.0, 6.4], [9.0, 20.0, 6.4]], 1.1, 0.6)
	await _play(0.35)
	await _great(2.55, func() -> Vector2: return h.world + way * 5.0)
	_told("let go")
	await _play(2.4)
	zoom = 2.0
	lean_ = Vector2(60.0, 10.0)
	await _play(1.4)


# =====================================================================================================================
## THE NECROMANCER: three reaps into those who come two and two: whoever falls gets up as hers; her hand flung forward, they run and burst; the roll; struck; and THE HARVEST, her five round
## her, bone after bone up the blade, the scythe thrown through seven and back into her hand.
func _necromancer() -> void:
	lean_ = Vector2(60.0, 0.0)
	_send([[3.6, -10.0, 1.7], [4.0, 14.0, 1.8], [6.0, -14.0, 1.8], [6.4, 12.0, 1.8], [8.2, 0.0, 1.8]], 3.0, 0.4)
	h._turn(way)
	await _play(0.55)
	_told("taps")
	var n := {"taps": 0, "was": ""}
	await _play(2.6, func(t: float) -> void:
		var on := str(h.kit._shown[0])
		if on != n["was"] and on.begins_with("tap"):
			n["taps"] += 1
		n["was"] = on
		if h.kit.attack.is_empty() and h.kit.windup.is_empty():
			_to_near()
		h.auto_attack = n["taps"] < 3 and t < 2.4)
	h.auto_attack = false
	_no_habit()
	print("NOTE %d of hers stand" % h.kit.dead.size())
	for m in _living():
		m.life = 1.0
	_told("hold")
	_send([[6.4, 0.0, 5.0], [6.8, 11.0, 5.4], [6.8, -11.0, 5.4]], 2.0, 0.4)
	h._turn(way)
	await _play(0.7)
	await _play(1.7, func(t: float) -> void:
		h.touch_aim = {0: _middle(), 1: _middle()}
		h.auto_whirl = t < 0.25)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.3) * 2.4
	await _play(0.75)
	_off()
	_send([[2.6, 0.0, 1.3]], 2.6, 1e6)
	await _play(0.6)
	await _one_blow()
	_off()
	_clear_waits()
	_told("the harvest")
	zoom = 1.6
	lean_ = Vector2(190.0, -30.0)
	h._turn(way)
	for k in 5:
		h.kit.raise_at(h.world + h.kit.by_her(k, 5))
	_send([[7.0, 0.0, 4.8], [7.6, 6.0, 5.6], [7.8, -6.0, 5.8], [8.8, 2.0, 6.7], [9.2, -5.0, 7.2], [9.6, 5.0, 7.7], [10.2, 0.0, 8.4]], 0.9, 0.4)
	await _play(1.0)
	await _great(2.55, func() -> Vector2: return h.world + way * 6.0)
	_told("let go")
	await _play(2.2)
	zoom = 2.0
	lean_ = Vector2(60.0, 10.0)
	await _play(1.5)


# =====================================================================================================================
## THE TINKERER: two turrets thrown, they unfold and shoot; two fingers in her mouth, and the Roller goes in; the roll; struck; SALVO, the rack climbing out of her pack, a rocket for every mark.
func _tinkerer() -> void:
	lean_ = Vector2(90.0, 0.0)
	_told("taps")
	h._turn(way)
	_send([[7.6, 0.0, 5.4], [8.2, -18.0, 5.8], [8.2, 18.0, 5.8], [9.2, -8.0, 6.8], [9.4, 9.0, 7.0]], 1.8, 1e6)
	await _play(0.3)
	await _play(3.6, func(t: float) -> void:
		var to: Vector2 = h.world + way.rotated(deg_to_rad(-34.0 if t < 0.8 else 34.0 if t < 1.7 else 0.0)) * (2.6 if t < 1.7 else 4.6)
		h.touch_aim = {0: to, 1: to}
		h.auto_attack = t < 0.15 or (t > 0.9 and t < 1.05) or (t > 1.8 and t < 1.95))
	h.auto_attack = false
	_told("hold")
	for m in _living():
		m.max_life = h.avg_hit(0, 1.0) * 2.0
		m.life = m.max_life
	_to_near()
	await _play(3.0, func(t: float) -> void: h.auto_whirl = t < 0.1)
	h.auto_whirl = false
	_told("roll")
	h.auto_roll = h.world - way.rotated(0.35) * 2.4
	await _play(0.75)
	_off()
	_send([[2.6, 0.0, 1.3]], 2.6, 1e6)
	await _play(0.6)
	await _one_blow()
	_off()
	_clear_waits()
	_told("salvo")
	zoom = 1.6
	lean_ = Vector2(180.0, -20.0)
	h._turn(way)
	_send([[6.6, -22.0, 5.0], [7.2, -5.0, 5.6], [6.8, 14.0, 5.2], [8.6, 6.0, 7.0], [8.4, -14.0, 6.8]], 1.0, 0.6)
	await _play(0.4)
	var at := {"i": 0}
	await _great(2.6, func() -> Vector2:
		var on := _living()
		return h.world + way * 5.0 if on.is_empty() else on[mini(on.size() - 1, int(h.big.marks.size()))].world)
	_told("let go")
	await _play(2.0)
	zoom = 2.0
	lean_ = Vector2(60.0, 10.0)
	await _play(1.5)
